package ir.delta.strike;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebViewClient;
import org.json.JSONObject;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** بازی HTML را تمام‌صفحه اجرا می‌کند. اینترنت فقط برای دکمهٔ به‌روزرسانی لازم است. */
public class MainActivity extends Activity {
    private WebView web;
    private Updater updater;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xff000000);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        // ذخیرهٔ پیشرفت بازی (رکورد، قهرمان انتخابی، ادامهٔ بازی)
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        // هیچ صفحهٔ دیگری داخل برنامه باز نمی‌شود، تا پل جاوا فقط در دسترس خود بازی باشد
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) { return true; }
        });
        web.addJavascriptInterface(new Bridge(), "DeltaNative");
        try {
            updater = new Updater(this, getPackageManager().getPackageInfo(getPackageName(), 0).versionCode);
        } catch (android.content.pm.PackageManager.NameNotFoundException e) {
            throw new IllegalStateException(e);
        }
        setContentView(web);
        loadGame();
    }

    private void loadGame() {
        // اگر نسخهٔ دانلودشده دفعهٔ قبل بالا نیامده بود، دور ریخته می‌شود
        if (updater.isBooting()) updater.discard();
        String html = updater.downloadedGame();
        if (html == null) {
            web.loadUrl("file:///android_asset/index.html");
            return;
        }
        updater.setBooting(true);
        web.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null);
        web.postDelayed(new Runnable() {
            @Override
            public void run() { if (updater.isBooting()) loadGame(); }
        }, 8000);
    }

    private void send(final JSONObject result) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() { web.evaluateJavascript("window.Updater && Updater.onResult(" + result + ")", null); }
        });
    }

    private void sendState(String state, String message) {
        try {
            send(new JSONObject().put("state", state).put("message", message));
        } catch (org.json.JSONException e) {
            throw new IllegalStateException(e);
        }
    }

    private class Bridge {
        @JavascriptInterface
        public void ready() { updater.setBooting(false); }

        /** خواندن یک مقدار ذخیره‌شده (JSON بازی) */
        @JavascriptInterface
        public String kvGet(String key) {
            return getSharedPreferences("save", MODE_PRIVATE).getString(key, null);
        }

        /** نوشتن مقدار در حافظهٔ خصوصی برنامه */
        @JavascriptInterface
        public void kvSet(String key, String value) {
            getSharedPreferences("save", MODE_PRIVATE).edit().putString(key, value).commit();
        }

        @JavascriptInterface
        public void check() {
            new Thread() {
                @Override
                public void run() {
                    try { send(updater.check()); }
                    catch (Exception e) { sendState("error", describe(e)); }
                }
            }.start();
        }

        @JavascriptInterface
        public void download() {
            new Thread() {
                @Override
                public void run() {
                    try {
                        updater.download();
                        sendState("installed", "");
                        runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                web.postDelayed(new Runnable() {
                                    @Override
                                    public void run() { loadGame(); }
                                }, 1200);
                            }
                        });
                    } catch (Exception e) {
                        sendState("error", describe(e));
                    }
                }
            }.start();
        }
    }

    private static String describe(Exception e) {
        if (e instanceof java.net.UnknownHostException) return "اینترنت وصل نیست";
        return e.getMessage() == null ? "خطای ناشناخته" : e.getMessage();
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }
}
