package com.moashouri.defenders;

import com.google.zxing.*;
import com.google.zxing.common.*;
import com.google.zxing.qrcode.*;
import java.util.Collections;

final class InviteCode {
    static boolean valid(String s){
        if(s==null||s.length()>56||!s.matches("DF39/[0-9.]{7,15}/[0-9]{4,5}/[0-9]{6}"))return false;
        try{
            String[] p=s.split("/");
            LanPipe.address(p[1]);int n=Integer.parseInt(p[2]);
            return n>=1024&&n<=65535;
        }catch(Exception e){return false;}
    }
    static String encode(String code){
        if(!valid(code))return "";
        try{BitMatrix b=new QRCodeWriter().encode(code,BarcodeFormat.QR_CODE,1,1,
            Collections.singletonMap(EncodeHintType.ERROR_CORRECTION,com.google.zxing.qrcode.decoder.ErrorCorrectionLevel.M));
        StringBuilder bits=new StringBuilder();
        for(int y=0;y<b.getHeight();y++)for(int x=0;x<b.getWidth();x++)bits.append(b.get(x,y)?'1':'0');
        return bits.toString();}catch(WriterException e){return "";}
    }
    static String read(byte[] pixels,int w,int h){
        try{
            LuminanceSource src=new PlanarYUVLuminanceSource(pixels,w,h,0,0,w,h,false);
            Result r=new QRCodeReader().decode(new BinaryBitmap(new HybridBinarizer(src)));
            return valid(r.getText())?r.getText():"";
        }catch(Exception ignored){return "";}
    }
}
