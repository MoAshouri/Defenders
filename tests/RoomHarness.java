package com.moashouri.defenders;
import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;

/** The runner is isolated. Exercise the production TCP implementation on loopback only. */
public final class RoomHarness {
    static LanPipe[] peers=new LanPipe[3];
    static final String IP="192.168.43.1";
    static void ensure(boolean ok){if(!ok)throw new AssertionError();}
    static LanPipe make(int side){
        return new LanPipe((k,v)->System.out.println(side+" "+k+" "+v)){
            @Override boolean accepts(InetAddress a){return a.isLoopbackAddress();}
            @Override InetAddress target(String ip)throws IOException{
                ensure(IP.equals(ip));return InetAddress.getByName("127.0.0.1");
            }
        };
    }
    static void qr(){
        String code="DF39/"+IP+"/39435/335677";
        String bits=InviteCode.encode(code);int n=(int)Math.sqrt(bits.length());
        int width=n*9;
        byte[] pix=new byte[width*width];
        for(int y=0;y<width;y++)for(int x=0;x<width;x++)
            pix[y*width+x]=(byte)(bits.charAt(y/9*n+x/9)=='1'?0:255);
        ensure(code.equals(InviteCode.read(pix,width,width)));
        for(String invalid:new String[]{"127.0.0.1","0.0.0.0","8.8.8.8","10.1.0.256","localhost","192.168.1.255"}){
            ensure(!InviteCode.valid(code.replace(IP,invalid)));
        }
        ensure(!InviteCode.valid(code.replace("39435","80")));
        ensure(!InviteCode.valid(code.replace("335677","wrong")));
        System.out.println("0 bits "+bits);
    }
    public static void main(String[] args)throws Exception{
        qr();
        BufferedReader lines=new BufferedReader(new InputStreamReader(System.in,"UTF-8"));
        for(String line;(line=lines.readLine())!=null;){
            String[] a=line.split(" ",3);
            int n=Integer.parseInt(a[0]);
            switch(a[1]){
                case "host":peers[n]=make(n);peers[n].host();break;
                case "join":
                    String[] dest=a[2].split("/");
                    peers[n]=make(n);peers[n].join(IP,Integer.parseInt(dest[0]),dest[1]);break;
                case "send":peers[n].send(a[2]);break;
                case "drop":peers[n].disconnect();break;
                case "leave":if(peers[n]!=null)peers[n].close();break;
                default:throw new AssertionError();
            }
        }
        for(LanPipe p:peers)if(p!=null)p.close();
    }
}
