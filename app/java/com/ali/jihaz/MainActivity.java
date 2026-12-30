package com.ali.jihaz;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.view.HapticFeedbackConstants;
import android.view.KeyEvent;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Locale;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final int IMPORT = 1, EXPORT = 2;
    private WebView web;
    private volatile boolean volKeys;
    private String exportText;
    /** One sender thread. While a key is held, extra repeats are dropped instead of piling up. */
    private final ThreadPoolExecutor sender = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS,
            new ArrayBlockingQueue<Runnable>(3), new ThreadPoolExecutor.DiscardPolicy());

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#dcdde8"));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
        });
        web.addJavascriptInterface(new Bridge(), "Native");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    private void js(final String s) {
        runOnUiThread(new Runnable() { @Override public void run() { web.evaluateJavascript(s, null); } });
    }

    @Override protected void onResume() { super.onResume(); js("window.onShow&&onShow()"); }

    @Override protected void onDestroy() { sender.shutdown(); web.destroy(); super.onDestroy(); }

    @Override public void onBackPressed() {
        web.evaluateJavascript("onBack()", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
        });
    }

    @Override public boolean onKeyDown(int k, KeyEvent e) {
        if (volKeys && (k == KeyEvent.KEYCODE_VOLUME_UP || k == KeyEvent.KEYCODE_VOLUME_DOWN)) {
            js("window.onVol&&onVol(" + (k == KeyEvent.KEYCODE_VOLUME_UP ? 1 : -1) + ")");
            return true;
        }
        return super.onKeyDown(k, e);
    }

    @Override public boolean onKeyUp(int k, KeyEvent e) {
        if (volKeys && (k == KeyEvent.KEYCODE_VOLUME_UP || k == KeyEvent.KEYCODE_VOLUME_DOWN)) return true;
        return super.onKeyUp(k, e);
    }

    private static String read(InputStream in, int max) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) {
                o.write(buf, 0, n);
                if (o.size() > max) throw new IOException("File too large");
            }
            return o.toString("UTF-8");
        } finally { in.close(); }
    }

    @Override protected void onActivityResult(int req, int res, Intent d) {
        if (res != RESULT_OK || d == null || d.getData() == null) return;
        Uri u = d.getData();
        try {
            if (req == IMPORT) {
                String name = "";
                Cursor c = getContentResolver().query(u, null, null, null, null);
                if (c != null) {
                    int i = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                    if (i >= 0 && c.moveToFirst()) name = c.getString(i);
                    c.close();
                }
                String t = read(getContentResolver().openInputStream(u), 6000000);
                js("onImport(" + JSONObject.quote(t) + "," + JSONObject.quote(name) + ")");
            } else if (req == EXPORT && exportText != null) {
                OutputStream o = getContentResolver().openOutputStream(u);
                o.write(exportText.getBytes("UTF-8"));
                o.close();
                js("onExported()");
            }
        } catch (IOException | RuntimeException e) {
            js("onImport('','')");
        }
    }

    /** Called from the app's screens (assets/app.js). */
    private final class Bridge {
        @JavascriptInterface public boolean hasIr() { return Ir.has(MainActivity.this); }

        @JavascriptInterface public void tx(final int freq, final String csv) {
            sender.execute(new Runnable() {
                @Override public void run() { if (!Ir.send(MainActivity.this, freq, csv)) js("onTxFail()"); }
            });
        }

        @JavascriptInterface public String asset(String p) {
            try { return read(getAssets().open(p), 30000000); } catch (IOException e) { return ""; }
        }

        @JavascriptInterface public String load(String k) { return getSharedPreferences("s", 0).getString(k, ""); }

        @JavascriptInterface public void save(String k, String v) {
            getSharedPreferences("s", 0).edit().putString(k, v).apply();
        }

        @JavascriptInterface public String locale() { return Locale.getDefault().getLanguage(); }

        @JavascriptInterface public void vibrate() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    web.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
                }
            });
        }

        @JavascriptInterface public void volKeys(boolean on) { volKeys = on; }

        @JavascriptInterface public void bars(final boolean dark) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    int c = Color.parseColor(dark ? "#211d33" : "#dcdde8");
                    web.setBackgroundColor(c);
                    getWindow().setStatusBarColor(c);
                    getWindow().setNavigationBarColor(Color.parseColor("#211d33"));
                    getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
                }
            });
        }

        private PendingIntent timer(int id, Intent i) {
            return PendingIntent.getBroadcast(MainActivity.this, id, i,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        }

        @JavascriptInterface public void setTimer(int id, String at, String label, int f, String p) {
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            PendingIntent pi = timer(id, new Intent(MainActivity.this, TimerReceiver.class).putExtra("f", f).putExtra("p", p));
            long t = Long.parseLong(at);
            try {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
            } catch (SecurityException e) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
            }
        }

        @JavascriptInterface public void cancelTimer(int id) {
            ((AlarmManager) getSystemService(Context.ALARM_SERVICE))
                    .cancel(timer(id, new Intent(MainActivity.this, TimerReceiver.class)));
        }

        @JavascriptInterface public void widget(String json) {
            getSharedPreferences("w", 0).edit().clear().putString("keys", json).commit();
            KeysWidget.refresh(MainActivity.this);
        }

        @JavascriptInterface public void importFile() {
            open(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), IMPORT);
        }

        @JavascriptInterface public void exportFile(String name, String text) {
            exportText = text;
            open(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE, name), EXPORT);
        }

        private void open(final Intent i, final int code) {
            runOnUiThread(new Runnable() { @Override public void run() {
                try { startActivityForResult(i, code); } catch (RuntimeException e) { js("onImport('','')"); }
            } });
        }
    }
}
