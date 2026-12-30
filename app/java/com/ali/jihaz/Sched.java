package com.ali.jihaz;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Weekly schedules. Each one has a single alarm for its next time, set again after it fires and after a restart. */
public class Sched extends BroadcastReceiver {
    private static final String FIRE = "com.ali.jihaz.FIRE";

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("sched", 0); }

    static JSONArray list(Context c) {
        try { return new JSONArray(prefs(c).getString("list", "[]")); } catch (JSONException e) { return new JSONArray(); }
    }

    /** Next time after now on one of the days (bit 0 = Sunday), or -1. */
    static long next(Calendar now, int days, int h, int m) {
        for (int i = 0; i < 8; i++) {
            Calendar c = (Calendar) now.clone();
            c.add(Calendar.DAY_OF_MONTH, i);
            c.set(Calendar.HOUR_OF_DAY, h);
            c.set(Calendar.MINUTE, m);
            c.set(Calendar.SECOND, 0);
            c.set(Calendar.MILLISECOND, 0);
            if (c.after(now) && (days >> (c.get(Calendar.DAY_OF_WEEK) - 1) & 1) == 1) return c.getTimeInMillis();
        }
        return -1;
    }

    private static PendingIntent alarm(Context c, int id) {
        return PendingIntent.getBroadcast(c, id, new Intent(c, Sched.class).setAction(FIRE).putExtra("id", id),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void arm(Context c, JSONObject s) {
        long t = s.optBoolean("on") ? next(Calendar.getInstance(), s.optInt("d"), s.optInt("h"), s.optInt("m")) : -1;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = alarm(c, s.optInt("id"));
        if (t < 0) { am.cancel(p); return; }
        try { am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p); }
        catch (SecurityException e) { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p); }
    }

    static void armAll(Context c) {
        JSONArray a = list(c);
        for (int i = 0; i < a.length(); i++) arm(c, a.optJSONObject(i));
    }

    static void replace(Context c, String json) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        JSONArray old = list(c);
        for (int i = 0; i < old.length(); i++) am.cancel(alarm(c, old.optJSONObject(i).optInt("id")));
        prefs(c).edit().putString("list", json).commit();
        armAll(c);
    }

    @Override public void onReceive(Context c, final Intent in) {
        final Context app = c.getApplicationContext();
        if (!FIRE.equals(in.getAction())) { armAll(app); return; }
        final PendingResult r = goAsync();
        new Thread(new Runnable() { @Override public void run() {
            try {
                JSONArray a = list(app);
                for (int i = 0; i < a.length(); i++) {
                    JSONObject s = a.optJSONObject(i);
                    if (s.optInt("id") != in.getIntExtra("id", -1)) continue;
                    arm(app, s);
                    if (!s.optBoolean("on")) return;
                    if (Send.go(app, s.optInt("f"), s.optString("p")))
                        prefs(app).edit().putLong("fired" + s.optInt("id"), System.currentTimeMillis()).commit();
                }
            } finally { r.finish(); }
        } }).start();
    }
}
