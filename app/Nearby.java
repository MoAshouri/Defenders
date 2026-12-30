package com.moashouri.defenders;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.nsd.NsdManager;
import android.net.nsd.NsdServiceInfo;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import org.json.JSONObject;
import java.util.*;

final class Nearby {
    static final int SCAN=3909;
    private static final String TYPE="_defenders39._tcp.";
    private final Activity owner;
    private final WebView web;
    private final NsdManager nsd;
    private NsdManager.DiscoveryListener browsing;
    private NsdManager.RegistrationListener registered;
    private final ArrayDeque<NsdServiceInfo> pending=new ArrayDeque<>();
    private boolean resolving;
    private volatile LanPipe pipe;
    private volatile int epoch;
    private boolean closed;
    Nearby(Activity a,WebView v){
        owner=a;web=v;nsd=(NsdManager)a.getSystemService(Context.NSD_SERVICE);
        v.addJavascriptInterface(this,"Nearby");
    }
    private void event(String key,String value){
        if(closed||owner.isDestroyed())return;
        web.evaluateJavascript("window.onNearby&&window.onNearby("+JSONObject.quote(key)+","+JSONObject.quote(value)+")",null);
    }
    private void dispatch(int id,String key,String value){
        owner.runOnUiThread(()->{
            if(id!=epoch||closed)return;
            if("host".equals(key)){
                String port=value.split("/")[0];
                List<String> ips=LanPipe.addresses();
                if(ips.isEmpty()){stop();event("error","wifi");return;}
                publish(Integer.parseInt(port));
                valueHost(value,ips);return;
            }
            event(key,value);
        });
    }
    private void valueHost(String value,List<String> ips){
        event("host",value+"/"+android.text.TextUtils.join(",",ips));
    }
    private void publish(int port){
        NsdServiceInfo info=new NsdServiceInfo();
        info.setServiceName("Defenders-"+port);info.setServiceType(TYPE);info.setPort(port);
        registered=new NsdManager.RegistrationListener(){
            public void onServiceRegistered(NsdServiceInfo s){}
            public void onRegistrationFailed(NsdServiceInfo s,int e){}
            public void onServiceUnregistered(NsdServiceInfo s){}
            public void onUnregistrationFailed(NsdServiceInfo s,int e){}
        };
        try{nsd.registerService(info,NsdManager.PROTOCOL_DNS_SD,registered);}catch(RuntimeException ignored){}
    }
    private void resolve(int id){
        if(resolving||pending.isEmpty()||id!=epoch)return;
        resolving=true;
        NsdServiceInfo a=pending.poll();
        try{
            nsd.resolveService(a,new NsdManager.ResolveListener(){
                private void done(String room){
                    owner.runOnUiThread(()->{
                        if(id!=epoch)return;
                        resolving=false;
                        if(room!=null)event("found",room);
                        resolve(id);
                    });
                }
                public void onResolveFailed(NsdServiceInfo s,int e){done(null);}
                public void onServiceResolved(NsdServiceInfo s){
                    done(LanPipe.local(s.getHost())?s.getHost().getHostAddress()+":"+s.getPort():null);
                }
            });
        }catch(RuntimeException e){resolving=false;resolve(id);}
    }
    @JavascriptInterface public void discover(){
        owner.runOnUiThread(()->{
            if(closed)return;stop();final int id=epoch;
            browsing=new NsdManager.DiscoveryListener(){
                public void onDiscoveryStarted(String t){}
                public void onDiscoveryStopped(String t){}
                public void onStopDiscoveryFailed(String t,int e){}
                public void onStartDiscoveryFailed(String t,int e){dispatch(id,"browseError","");}
                public void onServiceFound(NsdServiceInfo s){
                    if(!s.getServiceName().startsWith("Defenders-"))return;
                    owner.runOnUiThread(()->{
                        if(epoch==id&&pending.size()<16){pending.add(s);resolve(id);}
                    });
                }
                public void onServiceLost(NsdServiceInfo s){dispatch(id,"lost",s.getServiceName());}
            };
            try{nsd.discoverServices(TYPE,NsdManager.PROTOCOL_DNS_SD,browsing);}
            catch(RuntimeException e){event("browseError","");}
        });
    }
    private void stop(){
        epoch++;
        if(pipe!=null){pipe.finish();pipe=null;}
        if(registered!=null)try{nsd.unregisterService(registered);}catch(RuntimeException ignored){}
        if(browsing!=null)try{nsd.stopServiceDiscovery(browsing);}catch(RuntimeException ignored){}
        browsing=null;registered=null;pending.clear();resolving=false;
    }
    private LanPipe start(){
        stop();final int id=epoch;
        pipe=new LanPipe((key,value)->dispatch(id,key,value));return pipe;
    }
    @JavascriptInterface public void host(){owner.runOnUiThread(()->{if(!closed)start().host();});}
    @JavascriptInterface public void join(String ip,int port,String pin){
        owner.runOnUiThread(()->{if(!closed)start().join(ip,port,pin);});
    }
    @JavascriptInterface public void send(String packet){LanPipe p=pipe;if(p!=null)p.send(packet);}
    @JavascriptInterface public String qr(String code){return InviteCode.encode(code);}
    @JavascriptInterface public void scan(boolean fa){
        owner.runOnUiThread(()->{
            if(closed)return;
            try{owner.startActivityForResult(new Intent(owner,ScanRoom.class).putExtra("fa",fa),SCAN);}
            catch(RuntimeException ignored){event("error","camera");}
        });
    }
    void result(int result,Intent data){
        if(result==Activity.RESULT_FIRST_USER)event("error","camera");
        if(result==Activity.RESULT_OK&&data!=null)event("scan",data.getStringExtra("room"));
    }
    @JavascriptInterface public void leave(){owner.runOnUiThread(this::stop);}
    void close(){closed=true;stop();}
}
