package com.moashouri.defenders;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.*;
import android.os.*;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.android.vending.billing.IInAppBillingService;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

// Store editions only. No unlock comes from a client-supplied purchase flag.
// A live purchase and a restore both go through a full signature-checked inventory.
final class Market {
    private static final int CHECKOUT = 3071;
    private static final String[] ITEMS = {"founders_banner","aurora_heroes","ember_towers","royal_court",
        "royal_bundle","supporter_pack","season_bundle","pass_yule","pass_nowruz","pass_sun","pass_moon",
        "hero_epic","hero_legendary","hero_voices","hero_fx","hero_saga"};
    private final Activity activity;
    private final WebView view;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final Handler ui=new Handler(Looper.getMainLooper());
    private final SharedPreferences cache;
    private final String vendor, pkg, action, app;
    private final PublicKey key;
    private volatile IInAppBillingService service;
    private boolean closed, bound, busy, waiting;
    private int ticket;
    private final ServiceConnection link=new ServiceConnection(){
        public void onServiceConnected(ComponentName name,IBinder binder){
            if(closed)return;
            service=IInAppBillingService.Stub.asInterface(binder);busy=false;
            sync();
        }
        public void onServiceDisconnected(ComponentName name){service=null;fail();}
        public void onBindingDied(ComponentName name){reset();}
        public void onNullBinding(ComponentName name){reset();}
    };

    Market(Activity a,WebView v) throws Exception {
        activity=a;view=v;app=a.getPackageName();
        try(BufferedReader f=new BufferedReader(new InputStreamReader(a.getAssets().open("market.cfg"),StandardCharsets.UTF_8))){
            vendor=f.readLine();
            key=KeyFactory.getInstance("RSA").generatePublic(
                new X509EncodedKeySpec(Base64.decode(f.readLine(),Base64.DEFAULT)));
        }
        boolean bazaar=vendor.equals("bazaar");
        pkg=bazaar?"com.farsitel.bazaar":"ir.mservices.market";
        action=bazaar?"ir.cafebazaar.pardakht.InAppBillingService.BIND":"ir.mservices.market.InAppBillingService.BIND";
        cache=a.getSharedPreferences("inventory."+vendor,Context.MODE_PRIVATE);
        view.addJavascriptInterface(this,"DefendersMarket");
    }
    private boolean valid(String sku){return Arrays.asList(ITEMS).contains(sku);}
    private String verify(String raw,String signed) throws Exception {
        Signature sig=Signature.getInstance("SHA1withRSA"); // Required by v3 store receipts.
        sig.initVerify(key);sig.update(raw.getBytes(StandardCharsets.UTF_8));
        if(!sig.verify(Base64.decode(signed,Base64.DEFAULT)))throw new SecurityException();
        JSONObject p=new JSONObject(raw);
        if(!app.equals(p.getString("packageName"))||p.getInt("purchaseState")!=0||
            p.optString("purchaseToken",p.optString("token")).isEmpty())throw new SecurityException();
        return p.getString("productId");
    }
    private JSONArray owned(){
        JSONArray items=new JSONArray();
        try{
            JSONArray list=new JSONArray(cache.getString("receipts","[]"));
            for(int i=0;i<list.length();i++){
                JSONArray pair=list.getJSONArray(i);
                String sku=verify(pair.getString(0),pair.getString(1));
                if(valid(sku))items.put(sku);
            }
        }catch(Exception invalid){return new JSONArray();}
        return items;
    }
    private void publish(String status,JSONObject prices){publish(status,prices,null);}
    private void publish(String status,JSONObject prices,JSONObject amounts){
        if(closed)return;
        view.evaluateJavascript("window.marketUpdate&&window.marketUpdate("+JSONObject.quote(vendor)+","+
            JSONObject.quote(status)+","+owned()+","+(prices==null?"null":prices.toString().replace("<","\\u003c"))+","+
            (amounts==null?"null":amounts.toString().replace("<","\\u003c"))+")",null);
    }
    private void reset(){
        if(bound){activity.unbindService(link);bound=false;}
        service=null;fail();
    }
    private void fail(){ticket++;busy=false;publish("unavailable",null);}
    @JavascriptInterface public void restore(){ui.post(this::sync);}
    @JavascriptInterface public void purchase(String sku){if(valid(sku))ui.post(()->run(sku));}
    private void sync(){run(null);}
    private static void check(Bundle b) throws IOException{
        if(b==null||b.getInt("RESPONSE_CODE",-1)!=0)throw new IOException();
    }
    private void run(String sku){
        if(closed||busy||waiting)return;
        int id=++ticket;
        busy=true;
        publish("loading",null);
        ui.postDelayed(()->{if(!closed&&id==ticket&&busy)reset();},15000);
        if(service==null){
            busy=false;
            try{
                if(!bound)bound=activity.bindService(new Intent(action).setPackage(pkg),link,Context.BIND_AUTO_CREATE);
                if(!bound)fail();else busy=true;
            }catch(RuntimeException ex){fail();}
            return;
        }
        IInAppBillingService api=service;
        worker.execute(()->{
            try{
                if(api.isBillingSupported(3,app,"inapp")!=0)throw new IOException();
                if(sku!=null){
                    Bundle b=api.getBuyIntent(3,app,sku,"inapp",UUID.randomUUID().toString());
                    check(b);
                    PendingIntent intent=b.getParcelable("BUY_INTENT");
                    if(intent==null||!pkg.equals(intent.getCreatorPackage()))throw new SecurityException();
                    ui.post(()->{
                        if(closed||id!=ticket)return;
                        try{
                            busy=false;waiting=true;
                            activity.startIntentSenderForResult(intent.getIntentSender(),CHECKOUT,new Intent(),0,0,0);
                        }catch(Exception error){waiting=false;fail();}
                    });
                    return;
                }
                JSONArray receipts=new JSONArray();
                String token=null;
                Set<String> seen=new HashSet<>();
                do{
                    Bundle b=api.getPurchases(3,app,"inapp",token);check(b);
                    ArrayList<String> data=b.getStringArrayList("INAPP_PURCHASE_DATA_LIST");
                    ArrayList<String> signs=b.getStringArrayList("INAPP_DATA_SIGNATURE_LIST");
                    if(data==null||signs==null||data.size()!=signs.size())throw new IOException();
                    for(int i=0;i<data.size();i++){
                        String raw=data.get(i),sig=signs.get(i);
                        if(valid(verify(raw,sig)))receipts.put(new JSONArray().put(raw).put(sig));
                    }
                    token=b.getString("INAPP_CONTINUATION_TOKEN");
                    if(!seen.add(token)||seen.size()>100)throw new IOException();
                }while(token!=null&&!token.isEmpty());
                JSONObject prices=new JSONObject(),amounts=new JSONObject();
                try{
                    Bundle req=new Bundle();req.putStringArrayList("ITEM_ID_LIST",new ArrayList<>(Arrays.asList(ITEMS)));
                    Bundle b=api.getSkuDetails(3,app,"inapp",req);check(b);
                    for(String item:b.getStringArrayList("DETAILS_LIST")){
                        JSONObject p=new JSONObject(item);
                        String product=p.optString("productId"),label=p.optString("price","").trim();
                        if(!valid(product)||label.isEmpty()||"null".equals(label))continue;
                        prices.put(product,label);
                        long micros=p.optLong("price_amount_micros",0);
                        String currency=p.optString("price_currency_code","");
                        if(micros>0&&currency.matches("[A-Z]{3}"))
                            amounts.put(product,new JSONArray().put(currency).put(micros));
                    }
                }catch(Exception ignored){} // Restore is independent of product availability.
                ui.post(()->{
                    if(closed||id!=ticket)return;
                    cache.edit().putString("receipts",receipts.toString()).apply();
                    busy=false;publish("ready",prices,amounts);
                });
            }catch(Exception ex){ui.post(()->{if(id==ticket)fail();});}
        });
    }
    void result(int code){if(code==CHECKOUT){waiting=false;sync();}}
    void close(){
        closed=true;ticket++;worker.shutdownNow();ui.removeCallbacksAndMessages(null);
        if(bound)activity.unbindService(link);
        view.removeJavascriptInterface("DefendersMarket");
    }
}
