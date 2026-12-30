package com.moashouri.defenders;

import java.io.*;
import java.net.*;
import java.security.SecureRandom;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicReference;

// One LAN room, one peer. The WebView never gets a socket or arbitrary URL access.
// Game traffic is local plaintext. No account data, files, receipts or device IDs.
public class LanPipe implements Closeable {
    public interface Events { void on(String key,String value); }
    private static final String VER="D39/";
    private static final SecureRandom RANDOM=new SecureRandom();
    private static final int LIMIT=32768;
    private final Events events;
    private final AtomicReference<Socket> link=new AtomicReference<>();
    private volatile boolean closed;
    private volatile ServerSocket server;
    private volatile Socket handshake;
    private volatile String resume="";
    private volatile BlockingQueue<String> queue;
    private long lastUp;
    public LanPipe(Events e){events=e;}
    static void thread(Runnable r){
        Thread t=new Thread(r,"Defenders LAN");t.setDaemon(true);t.start();
    }
    static boolean local(InetAddress a){
        return a instanceof Inet4Address&&a.isSiteLocalAddress()&&!a.isLoopbackAddress();
    }
    static InetAddress address(String raw)throws IOException{
        if(raw==null||!raw.matches("[0-9]{1,3}([.][0-9]{1,3}){3}"))throw new IOException();
        String[] parts=raw.split("[.]");byte[] ip=new byte[4];
        for(int i=0;i<4;i++){
            int n=Integer.parseInt(parts[i]);
            if(n>255||i==3&&(n==0||n==255))throw new IOException();
            ip[i]=(byte)n;
        }
        InetAddress a=InetAddress.getByAddress(ip);if(!local(a))throw new IOException();
        return a;
    }
    boolean accepts(InetAddress a){return local(a);}
    InetAddress target(String ip)throws IOException{return address(ip);}
    static List<String> addresses(){
        List<String> result=new ArrayList<>();
        try{
            Enumeration<NetworkInterface> all=NetworkInterface.getNetworkInterfaces();
            if(all!=null)for(NetworkInterface ni:Collections.list(all)){
                String name=ni.getName();
                if(!ni.isUp()||ni.isLoopback()||name.matches("^(rmnet|ccmni|tun|vpn|pdp).*"))continue;
                for(InetAddress a:Collections.list(ni.getInetAddresses()))if(local(a)){
                    if(name.matches("^(wlan|swlan|ap|softap|wifi).*"))result.add(0,a.getHostAddress());
                    else result.add(a.getHostAddress());
                }
            }
        }catch(Exception ignored){}
        return result;
    }
    private static void drop(Closeable s){if(s!=null)try{s.close();}catch(IOException ignored){}}
    private void fire(String name,String value){if(!closed)events.on(name,value);}
    private static void sleep(int ms){try{Thread.sleep(ms);}catch(InterruptedException ignored){Thread.currentThread().interrupt();}}
    public void host(){
        thread(()->{
            String pin=String.valueOf(100000+RANDOM.nextInt(900000));
            try(ServerSocket ss=new ServerSocket()){
                server=ss;if(closed)return;
                ss.bind(new InetSocketAddress(0),3);
                fire("host",ss.getLocalPort()+"/"+pin);
                while(!closed){
                    Socket s=ss.accept();handshake=s;
                    boolean taken=false;
                    try{
                        if(closed||!accepts(s.getInetAddress()))continue;
                        s.setSoTimeout(3000);s.setTcpNoDelay(true);
                        DataInputStream in=new DataInputStream(s.getInputStream());
                        DataOutputStream out=new DataOutputStream(s.getOutputStream());
                        String request=read(in,90);
                        boolean first=resume.isEmpty();
                        if(!request.equals(VER+(first?pin:resume))){
                            write(out,first?"badpin":"busy");sleep(350);continue;
                        }
                        Socket old=link.get();
                        if(old!=null){
                            if(first){write(out,"busy");continue;}
                            drop(old);
                            for(int tries=0;tries<40&&link.get()!=null;tries++)sleep(15);
                            if(link.get()!=null){write(out,"busy");continue;}
                        }
                        String key=first?UUID.randomUUID().toString():resume;
                        write(out,VER+key);
                        if(!"OK".equals(read(in,4)))continue;
                        resume=key;handshake=null;taken=true;
                        thread(()->pump(s,in,out));
                    }catch(IOException ignored){}finally{handshake=null;if(!taken)drop(s);}
                }
            }catch(IOException e){fire("error","listen");}
        });
    }
    public void join(String ip,int port,String pin){
        thread(()->{
            InetAddress target;
            try{target=target(ip);if(port<1024||port>65535||!pin.matches("[0-9]{6}"))throw new IOException();}
            catch(Exception e){fire("error","address");return;}
            while(!closed){
                try(Socket s=new Socket()){
                    handshake=s;
                    s.connect(new InetSocketAddress(target,port),3500);
                    s.setTcpNoDelay(true);s.setSoTimeout(4000);
                    DataOutputStream out=new DataOutputStream(s.getOutputStream());
                    DataInputStream in=new DataInputStream(s.getInputStream());
                    write(out,VER+(resume.isEmpty()?pin:resume));
                    String response=read(in,90);
                    if(!response.matches("D39/[a-f0-9-]{36}")){
                        if("busy".equals(response)&&!resume.isEmpty())throw new IOException();
                        fire("error","badpin".equals(response)?"badpin":"busy");return;
                    }
                    if(!resume.isEmpty()&&!response.equals(VER+resume))throw new IOException();
                    resume=response.substring(VER.length());write(out,"OK");handshake=null;
                    pump(s,in,out);lastUp=System.nanoTime();
                }catch(IOException e){
                    if(resume.isEmpty()){fire("error","connect");return;}
                }finally{handshake=null;}
                if(closed)return;
                if(System.nanoTime()-lastUp>90000000000L){fire("error","expired");return;}
                sleep(1100);
            }
        });
    }
    private static String read(DataInputStream in,int max)throws IOException{
        int length=in.readInt();if(length<1||length>max)throw new IOException();
        byte[] body=new byte[length];in.readFully(body);
        return new String(body,"UTF-8");
    }
    private static void write(DataOutputStream out,String msg)throws IOException{
        byte[] data=msg.getBytes("UTF-8");if(data.length>LIMIT)throw new IOException();
        out.writeInt(data.length);out.write(data);out.flush();
    }
    private void pump(Socket s,DataInputStream in,DataOutputStream out){
        if(closed||!link.compareAndSet(null,s)){drop(s);return;}
        final BlockingQueue<String> q=new LinkedBlockingQueue<>(64);
        queue=q;
        try{
            if(closed)return;
            s.setSoTimeout(5600);fire("up","");
            thread(()->{
                try{
                    while(!closed&&link.get()==s){
                        String msg=q.poll(1350,TimeUnit.MILLISECONDS);
                        if(link.get()!=s)break;
                        if("!".equals(msg)){write(out,"!");close();break;}
                        write(out,msg==null?"~":msg);
                    }
                }catch(Exception ignored){}finally{drop(s);}
            });
            long reset=System.nanoTime();int messages=0;
            while(!closed&&link.get()==s){
                String msg=read(in,LIMIT);
                if(System.nanoTime()-reset>=1000000000L){reset=System.nanoTime();messages=0;}
                if(++messages>120)throw new IOException();
                if("!".equals(msg)){fire("left","");close();return;}
                if(!"~".equals(msg))fire("data",msg);
            }
        }catch(IOException ignored){}finally{
            drop(s);queue=null;fire("down","");link.compareAndSet(s,null);
        }
    }
    public void send(String msg){
        BlockingQueue<String> q=queue;
        if(!closed&&q!=null&&msg!=null&&msg.length()<=LIMIT&&!q.offer(msg))drop(link.get());
    }
    public void finish(){
        // Let the writer drain the departure message before closing the socket.
        BlockingQueue<String> q=queue;
        drop(server);drop(handshake);
        if(q==null||!q.offer("!")){close();return;}
        thread(()->{sleep(220);close();});
    }
    public void disconnect(){drop(link.get());}
    @Override public void close(){closed=true;drop(server);drop(handshake);disconnect();}
}
