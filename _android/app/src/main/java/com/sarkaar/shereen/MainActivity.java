package com.sarkaar.shereen;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    static final String HOST = "asaan-ji-shaadi.github.io";
    static final String HOME = "https://" + HOST + "/ss-app/";
    static volatile boolean visible = false;
    WebView web;

    /** Called from the app page: remembers who this phone belongs to and starts the background checker. */
    class Bridge {
        @JavascriptInterface
        public void setup(String code, String me) {
            android.content.SharedPreferences p = getSharedPreferences(PollService.PREFS, 0);
            boolean changed = !code.equals(p.getString("code", "")) || !me.equals(p.getString("me", ""));
            android.content.SharedPreferences.Editor e = p.edit().putString("code", code).putString("me", me);
            if (changed) e.putLong("seen", System.currentTimeMillis());
            e.apply();
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 7);
                }
                try { PollService.start(MainActivity.this); } catch (Exception x) { /* ignore */ }
            });
        }

        @JavascriptInterface
        public void stop() {
            getSharedPreferences(PollService.PREFS, 0).edit().clear().apply();
            stopService(new Intent(MainActivity.this, PollService.class));
        }

        @JavascriptInterface
        public void keepAwake() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()));
                    startActivity(i);
                } catch (Exception x) {
                    try { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); } catch (Exception y) { /* ignore */ }
                }
            });
        }

        @JavascriptInterface
        public String version() { return "2"; }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#3B1758"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " SarkaarShereenApp/1");
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "SSNative");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if ("https".equals(u.getScheme()) && HOST.equals(u.getHost())
                        && u.getPath() != null && u.getPath().startsWith("/ss-app/")
                        && !u.getPath().endsWith(".apk")) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Exception e) {
                    // no app can open this link
                }
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame()) {
                    view.loadData("<html><body style='background:#3B1758;color:#fff;font-family:sans-serif;"
                            + "display:flex;align-items:center;justify-content:center;height:90vh;text-align:center'>"
                            + "<div><h2>No internet</h2><p>Connect to the internet and reopen the app.</p>"
                            + "<p><a style='color:#ff8fb3' href='" + HOME + "'>Try again</a></p></div></body></html>",
                            "text/html", "utf-8");
                }
            }
        });
        setContentView(web);
        if (state != null) {
            web.restoreState(state);
        } else {
            web.loadUrl(HOME);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        visible = true;
    }

    @Override
    protected void onPause() {
        visible = false;
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}
