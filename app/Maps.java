package com.moashouri.defenders;

import android.app.Activity;
import android.content.ClipData;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.os.Process;
import android.provider.OpenableColumns;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import org.json.JSONObject;

// Only random, read-only map and postcard files ever leave the app through this provider.
// The games database, WebView data and signing material are never addressable.
public final class Maps extends ContentProvider {
    private static final String AUTH="com.moashouri.defenders.maps";
    private static final String MIME="application/vnd.moashouri.defenders.map";
    private static final int LIMIT=24576;
    public boolean onCreate(){return true;}
    private File resolve(Uri uri)throws FileNotFoundException{
        String key=uri.getLastPathSegment();
        if(!AUTH.equals(uri.getAuthority())||uri.getPathSegments().size()!=1||key==null||
           !key.matches("[0-9a-f]{32}[.](dfmap|jpg)"))throw new FileNotFoundException();
        File file=new File(new File(getContext().getCacheDir(),"maps"),key);
        if(!file.isFile())throw new FileNotFoundException();
        return file;
    }
    @Override public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
        if(!"r".equals(mode))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(resolve(uri),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public String getType(Uri u){return u.getPath()!=null&&u.getPath().endsWith(".jpg")?"image/jpeg":MIME;}
    @Override public Cursor query(Uri uri,String[] projection,String sel,String[] args,String sort){
        String[] cols=projection==null?new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}:projection;
        MatrixCursor c=new MatrixCursor(cols,1);
        try{
            File f=resolve(uri);
            Object[] row=new Object[cols.length];
            for(int i=0;i<cols.length;i++){
                if(OpenableColumns.DISPLAY_NAME.equals(cols[i]))row[i]="Defenders-"+f.getName().substring(0,8)+f.getName().substring(32);
                if(OpenableColumns.SIZE.equals(cols[i]))row[i]=f.length();
            }
            c.addRow(row);
        }catch(FileNotFoundException ignored){}
        return c;
    }
    @Override public int delete(Uri u,String s,String[] a){return 0;}
    @Override public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
    @Override public Uri insert(Uri u,ContentValues v){return null;}

    static final class Bridge {
        private static final int READ=3701, WRITE=3702;
        private final Activity owner;
        private final WebView web;
        private final ExecutorService io=Executors.newSingleThreadExecutor();
        private final ArrayDeque<String> pending=new ArrayDeque<>();
        private String output;
        private boolean loaded=false;
        private volatile boolean closed=false;
        Bridge(Activity a, WebView w){owner=a;web=w;web.addJavascriptInterface(this,"MapFiles");}
        private void ui(Runnable task){
            owner.runOnUiThread(()->{
                if(!closed&&!owner.isFinishing()&&!owner.isDestroyed())task.run();
            });
        }
        private void send(String status,String content){
            ui(()->{
                String call="window.mapTransfer&&window.mapTransfer("+JSONObject.quote(status)+","+JSONObject.quote(content)+")";
                if(loaded)web.evaluateJavascript(call,null);
                else if(pending.size()<4)pending.add(call);
            });
        }
        void ready(){
            loaded=true;
            while(!pending.isEmpty())web.evaluateJavascript(pending.removeFirst(),null);
        }
        private void launch(Intent i,int request){
            try{
                if(request==0)owner.startActivity(Intent.createChooser(i,null));
                else owner.startActivityForResult(i,request);
            }catch(RuntimeException e){output=null;send("error","");}
        }
        private boolean valid(String code){
            return code!=null&&code.length()<=LIMIT&&code.matches("DF37[.][a-f0-9]{8}[.][0-9a-zA-Z_-]+");
        }
        @JavascriptInterface public void share(String code,String caption,boolean text){
            if(!valid(code)||caption==null||caption.length()>512){send("error","");return;}
            if(text){
                ui(()->launch(new Intent(Intent.ACTION_SEND).setType("text/plain")
                    .putExtra(Intent.EXTRA_TEXT,caption+"\n"+code),0));
                return;
            }
            ui(()->io.execute(()->{
                try{
                    File dir=new File(owner.getCacheDir(),"maps");
                    if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException();
                    File[] old=dir.listFiles();
                    if(old!=null)for(File f:old)if(f.lastModified()<System.currentTimeMillis()-7L*86400000)f.delete();
                    String id=UUID.randomUUID().toString().replace("-","")+".dfmap";
                    try(FileOutputStream os=new FileOutputStream(new File(dir,id))){
                        os.write(code.getBytes(StandardCharsets.US_ASCII));
                    }
                    Uri uri=Uri.parse("content://"+AUTH+"/"+id);
                    Intent i=new Intent(Intent.ACTION_SEND).setType(MIME)
                        .putExtra(Intent.EXTRA_STREAM,uri).putExtra(Intent.EXTRA_SUBJECT,caption)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    i.setClipData(ClipData.newRawUri("Defenders",uri));
                    ui(()->launch(i,0));
                }catch(Exception e){send("error","");}
            }));
        }
        private void cardError(){
            ui(()->web.evaluateJavascript("window.cardUnavailable&&window.cardUnavailable()",null));
        }
        @JavascriptInterface public void postcard(String data){
            if(data==null||data.length()>2200000||data.length()<100){cardError();return;}
            ui(()->io.execute(()->{
                try{
                    byte[] bytes=android.util.Base64.decode(data,android.util.Base64.NO_WRAP);
                    android.graphics.BitmapFactory.Options opt=new android.graphics.BitmapFactory.Options();
                    opt.inJustDecodeBounds=true;
                    android.graphics.BitmapFactory.decodeByteArray(bytes,0,bytes.length,opt);
                    if(!"image/jpeg".equals(opt.outMimeType)||opt.outWidth!=1080||opt.outHeight!=1350)
                        throw new IOException();
                    File dir=new File(owner.getCacheDir(),"maps");
                    if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException();
                    File[] old=dir.listFiles();
                    if(old!=null)for(File f:old)if(f.getName().endsWith(".jpg")&&
                            f.lastModified()<System.currentTimeMillis()-86400000L)f.delete();
                    String id=UUID.randomUUID().toString().replace("-","")+".jpg";
                    try(FileOutputStream out=new FileOutputStream(new File(dir,id))){out.write(bytes);}
                    Uri uri=Uri.parse("content://"+AUTH+"/"+id);
                    Intent intent=new Intent(Intent.ACTION_SEND).setType("image/jpeg")
                        .putExtra(Intent.EXTRA_STREAM,uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    intent.setClipData(ClipData.newRawUri("Defenders",uri));
                    ui(()->{
                        try{owner.startActivity(Intent.createChooser(intent,null));}
                        catch(RuntimeException e){cardError();}
                    });
                }catch(Exception e){cardError();}
            }));
        }
        @JavascriptInterface public void save(String code){
            if(!valid(code)){send("error","");return;}
            ui(()->{
                output=code;
                launch(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                  .setType(MIME).putExtra(Intent.EXTRA_TITLE,"Defenders-"+code.substring(5,13)+".dfmap"),WRITE);
            });
        }
        @JavascriptInterface public void open(){
            ui(()->launch(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("*/*").putExtra(Intent.EXTRA_LOCAL_ONLY,true),READ));
        }
        void result(int request,int result,Intent data){
            if(request!=READ&&request!=WRITE)return;
            final String code=output;output=null;
            if(result!=Activity.RESULT_OK||data==null)return;
            final Uri uri=data.getData();
            if(uri==null||!"content".equals(uri.getScheme())){send("error","");return;}
            if(request==READ)read(uri);
            else if(valid(code))io.execute(()->{
                try(OutputStream os=owner.getContentResolver().openOutputStream(uri,"wt")){
                    if(os==null)throw new IOException();
                    os.write(code.getBytes(StandardCharsets.US_ASCII));os.flush();
                }catch(Exception e){send("error","");return;}
                send("saved","");
            });
            else send("error","");
        }
        void incoming(Intent intent){
            if(intent==null)return;
            try{
                Uri uri=null;
                if(Intent.ACTION_VIEW.equals(intent.getAction()))uri=intent.getData();
                else if(Intent.ACTION_SEND.equals(intent.getAction())){
                    uri=intent.getParcelableExtra(Intent.EXTRA_STREAM);
                    if(uri==null&&intent.getClipData()!=null&&intent.getClipData().getItemCount()>0)
                        uri=intent.getClipData().getItemAt(0).getUri();
                    if(uri==null){
                        String s=intent.getStringExtra(Intent.EXTRA_TEXT);
                        if(s!=null&&s.length()<=LIMIT&&s.contains("DF37.")){send("import",s);return;}
                    }
                }else return;
                // Incoming shares require the sender to grant this particular URI.
                if(uri!=null&&"content".equals(uri.getScheme())&&!AUTH.equals(uri.getAuthority())&&
                  owner.checkUriPermission(uri,Process.myPid(),Process.myUid(),Intent.FLAG_GRANT_READ_URI_PERMISSION)==PackageManager.PERMISSION_GRANTED)
                    read(uri);
                else send("error","");
            }catch(RuntimeException bad){send("error","");}
        }
        private void read(Uri uri){
            io.execute(()->{
                try(InputStream in=owner.getContentResolver().openInputStream(uri)){
                    if(in==null)throw new IOException();
                    ByteArrayOutputStream buf=new ByteArrayOutputStream();
                    byte[] chunk=new byte[2048];int n;
                    while((n=in.read(chunk))>0){
                        if(buf.size()+n>LIMIT)throw new IOException();
                        buf.write(chunk,0,n);
                    }
                    String code=new String(buf.toByteArray(),StandardCharsets.UTF_8).trim();
                    if(!valid(code))throw new IOException();
                    send("import",code);
                }catch(Exception e){send("error","");}
            });
        }
        void close(){closed=true;io.shutdownNow();pending.clear();}
    }
}
