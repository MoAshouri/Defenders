import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.File;
class Icon {
    public static void main(String[] args) throws Exception {
        BufferedImage atlas=ImageIO.read(new File("art/sprites.png"));
        BufferedImage img=new BufferedImage(256,256,BufferedImage.TYPE_INT_ARGB);
        Graphics2D g=img.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION,RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON);
        g.setPaint(new GradientPaint(0,5,new Color(255,236,130),0,245,new Color(196,102,18)));
        g.fillRoundRect(0,0,256,256,64,64);
        g.setPaint(new GradientPaint(0,0,new Color(54,161,237),0,256,new Color(2,19,50)));
        g.fillRoundRect(8,8,240,240,54,54);
        g.drawImage(atlas,32,15,224,236,749,360,1065,718,null);
        g.dispose();
        ImageIO.write(img,"png",new File("out/res/drawable-nodpi/crest.png"));
    }
}
