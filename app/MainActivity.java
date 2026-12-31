package com.moashouri.defenders;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;

// The secure origin gives Web Storage a stable namespace. Every request stays inside the APK.
public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://defenders.invalid/";
    private WebView game;
    private Market market;
    private Maps.Bridge maps;
    private Nearby nearby;

    private WebResourceResponse asset(String url) {
        if (url.startsWith(ORIGIN)) {
            String path = url.substring(ORIGIN.length());
            if (path.matches("index[.]html|(cards|link|honours|outposts|book|mapkit|local|party|duo|studio|workshop|mapdraw|mapbook|sagas|vanguard|seasonpass|boutique|checkpoint|replay|boons|seasons|commander|court|modes|arena|raid|capital|council|kingdom|city|regions|shop|game|world|sound|terrain|atlas|heroes|hall|rewards|vault|tactics|campaign|chronicle|motion|towers|effects)[.]js|art/[a-z]+[.](png|webp)|royal[.]ttf|(ballad|anthem|abyss|gears|aether|void|score|crown|jade|dunes|coral|night|sky|drums|siege|voices|foley)[.]ogg")) {
                boolean image = path.startsWith("art/") || path.endsWith(".ttf") || path.endsWith(".ogg");
                String type = path.endsWith(".ttf") ? "font/ttf" : path.endsWith(".ogg") ? "audio/ogg" :
                        path.endsWith(".webp") ? "image/webp" : image ? "image/png" : path.endsWith(".js") ? "text/javascript" : "text/html";
                try {
                    return new WebResourceResponse(type, image ? null : "UTF-8", getAssets().open(path));
                } catch (IOException ignored) { }
            }
        }
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Missing", null,
                new ByteArrayInputStream(new byte[0]));
    }

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(Color.rgb(5,23,43));
        game = new WebView(this);
        game.setBackgroundColor(Color.rgb(5,23,43));
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setVerticalScrollBarEnabled(false);
        game.setHorizontalScrollBarEnabled(false);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        maps=new Maps.Bridge(this,game);
        nearby=new Nearby(this,game);
        game.setWebViewClient(new WebViewClient(){
            @Override public void onPageFinished(WebView view,String url){
                if((ORIGIN+"index.html").equals(url))maps.ready();
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return asset(request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
        });
        frame.addView(game, new FrameLayout.LayoutParams(-1,-1));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((view,insets)->{
                android.graphics.Insets safe = insets.getInsets(WindowInsets.Type.displayCutout() | WindowInsets.Type.mandatorySystemGestures() | WindowInsets.Type.systemBars());
                view.setPadding(safe.left,safe.top,safe.right,safe.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        fullscreen();
        try { market=new Market(this,game); }
        catch(java.io.FileNotFoundException direct) { /* Offline distribution */ }
        catch(Exception invalid) { android.util.Log.w("Defenders","Store configuration unavailable"); }
        if(saved==null)maps.incoming(getIntent());
        game.loadUrl(ORIGIN+"index.html");
    }
    @Override protected void onNewIntent(android.content.Intent intent){
        super.onNewIntent(intent);
        maps.incoming(intent);
    }

    private void fullscreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if(controller != null) {
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) fullscreen();
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("window.goBack ? window.goBack() : false", result->{
            if (!"true".equals(result)) moveTaskToBack(true);
        });
    }
    @Override protected void onPause() {
        game.evaluateJavascript("window.backgroundGame && window.backgroundGame()",null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if(game!=null){
            game.onResume();
            game.evaluateJavascript("window.foregroundGame && window.foregroundGame()",null);
        }
    }
    @Override protected void onActivityResult(int code,int result,android.content.Intent data) {
        super.onActivityResult(code,result,data);
        if(code==Nearby.SCAN){nearby.result(result,data);return;}
        if(maps!=null)maps.result(code,result,data);
        if(market!=null)market.result(code);
    }
    @Override protected void onDestroy() {
        if(nearby!=null)nearby.close();
        if(maps!=null)maps.close();
        if(market!=null)market.close();
        if(game!=null) {
            ((FrameLayout)game.getParent()).removeView(game);
            game.destroy();
            game=null;
        }
        super.onDestroy();
    }
}
