package com.moashouri.defenders;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.hardware.Camera;
import android.os.Bundle;
import android.view.*;
import android.widget.*;
import java.util.concurrent.atomic.AtomicBoolean;

// Frames are decoded in memory only. No images are stored or sent to WebView.
@SuppressWarnings("deprecation")
public final class ScanRoom extends Activity implements SurfaceHolder.Callback {
    private SurfaceHolder holder;
    private Camera camera;
    private boolean active,fa;
    private final AtomicBoolean decoding=new AtomicBoolean();
    @Override public void onCreate(Bundle b){
        super.onCreate(b);fa=getIntent().getBooleanExtra("fa",true);
        FrameLayout f=new FrameLayout(this);f.setBackgroundColor(Color.BLACK);
        SurfaceView view=new SurfaceView(this);view.getHolder().addCallback(this);
        f.addView(view);
        TextView label=new TextView(this);
        label.setText(fa?"کد روی گوشی میزبان را روبه‌روی دوربین بگیر":"Point at the host’s room QR code");
        label.setGravity(Gravity.CENTER);label.setTextSize(17);label.setTextColor(Color.WHITE);
        label.setBackgroundColor(0xcc122343);label.setPadding(24,48,24,48);
        f.addView(label,new FrameLayout.LayoutParams(-1,-2,Gravity.TOP));
        Button back=new Button(this);back.setText(fa?"بازگشت به ورود دستی":"Back to manual entry");back.setOnClickListener(v->finish());
        f.addView(back,new FrameLayout.LayoutParams(-1,-2,Gravity.BOTTOM));setContentView(f);
        if(checkSelfPermission(Manifest.permission.CAMERA)!=PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.CAMERA},39);
    }
    @Override public void onRequestPermissionsResult(int code,String[] p,int[] result){
        if(code==39&&(result.length==0||result[0]!=PackageManager.PERMISSION_GRANTED))fail();
        else begin();
    }
    private void fail(){setResult(RESULT_FIRST_USER);finish();}
    @Override public void surfaceCreated(SurfaceHolder h){holder=h;begin();}
    @Override public void surfaceDestroyed(SurfaceHolder h){holder=null;releaseCamera();}
    @Override public void surfaceChanged(SurfaceHolder h,int format,int w,int height){}
    @Override protected void onResume(){super.onResume();active=true;begin();}
    @Override protected void onPause(){active=false;releaseCamera();super.onPause();}
    private void releaseCamera(){
        if(camera==null)return;
        try{camera.setPreviewCallback(null);camera.stopPreview();}catch(RuntimeException ignored){}
        camera.release();camera=null;
    }
    private void begin(){
        if(camera!=null||!active||holder==null||isFinishing()||checkSelfPermission(Manifest.permission.CAMERA)!=PackageManager.PERMISSION_GRANTED)return;
        try{
            int index=0;
            Camera.CameraInfo info=new Camera.CameraInfo();
            for(;index<Camera.getNumberOfCameras();index++){
                Camera.getCameraInfo(index,info);if(info.facing==Camera.CameraInfo.CAMERA_FACING_BACK)break;
            }
            camera=Camera.open(index);
            Camera.Parameters params=camera.getParameters();
            Camera.Size best=params.getPreviewSize();
            double delta=Double.MAX_VALUE;
            for(Camera.Size sz:params.getSupportedPreviewSizes()){
                double diff=Math.abs(sz.width-1280)+Math.abs(sz.height-720);
                if(diff<delta){best=sz;delta=diff;}
            }
            final int w=best.width,h=best.height;
            params.setPreviewSize(w,h);
            if(params.getSupportedFocusModes().contains(Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE))
                params.setFocusMode(Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE);
            camera.setParameters(params);camera.setDisplayOrientation(info.orientation);
            camera.setPreviewDisplay(holder);
            camera.setPreviewCallback((data,c)->{
                if(data==null||!decoding.compareAndSet(false,true))return;
                byte[] y=java.util.Arrays.copyOf(data,w*h);
                LanPipe.thread(()->{
                    String code=InviteCode.read(y,w,h);
                    runOnUiThread(()->{
                        decoding.set(false);
                        if(active&&camera==c&&!isFinishing()&&!code.isEmpty()){
                            setResult(RESULT_OK,new Intent().putExtra("room",code));finish();
                        }
                    });
                });
            });
            camera.startPreview();
        }catch(Exception e){releaseCamera();fail();}
    }
}
