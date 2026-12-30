package com.moashouri.defenders;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.File;

// Decode the actual scaled QR painted by the JS canvas with the phone decoder.
public class DialTest {
    public static void main(String[] args)throws Exception{
        if("encode".equals(args[0])){System.out.print(InviteCode.encode(args[1]));return;}
        BufferedImage im=ImageIO.read(new File(args[0]));
        int w=im.getWidth(),h=im.getHeight();
        byte[] data=new byte[w*h];
        for(int y=0;y<h;y++)for(int x=0;x<w;x++){
            int rgb=im.getRGB(x,y);
            data[y*w+x]=(byte)((((rgb>>16)&255)+((rgb>>8)&255)+(rgb&255))/3);
        }
        String s=InviteCode.read(data,w,h);
        if(!InviteCode.valid(s)||args.length>1&&!s.equals(args[1]))throw new AssertionError("Missing room QR");
        System.out.println("Rendered invitation decoded successfully");
    }
}
