package com.ali.jihaz;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

/** Sends a widget button. Alternates between its two stored signals (on/off, or toggle bit). */
public class WidgetTap extends BroadcastReceiver {
    @Override public void onReceive(final Context c, Intent in) {
        final int i = in.getIntExtra("i", 0);
        final PendingResult r = goAsync();
        final Context app = c.getApplicationContext();
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    JSONObject k = KeysWidget.keys(app).optJSONObject(i);
                    JSONArray s = k == null ? null : k.optJSONArray("s");
                    if (s == null || s.length() == 0) return;
                    SharedPreferences sp = app.getSharedPreferences("w", 0);
                    int n = sp.getInt("n" + i, 0);
                    JSONObject x = s.optJSONObject(n % s.length());
                    sp.edit().putInt("n" + i, (n + 1) % s.length()).commit();
                    Ir.send(app, x.optInt("f"), x.optString("p"));
                } finally { r.finish(); }
            }
        }).start();
    }
}
