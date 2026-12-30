package com.ali.jihaz;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONException;

/** Home screen widget with up to four remote buttons. */
public class KeysWidget extends AppWidgetProvider {
    static final int[] IDS = {R.id.w0, R.id.w1, R.id.w2, R.id.w3};

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, views(c));
    }

    static JSONArray keys(Context c) {
        try {
            return new JSONArray(c.getSharedPreferences("w", 0).getString("keys", "[]"));
        } catch (JSONException e) { return new JSONArray(); }
    }

    static void refresh(Context c) {
        AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, KeysWidget.class), views(c));
    }

    private static RemoteViews views(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        JSONArray a = keys(c);
        v.setViewVisibility(R.id.we, a.length() == 0 ? View.VISIBLE : View.GONE);
        v.setOnClickPendingIntent(R.id.we, PendingIntent.getActivity(c, 90, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        for (int i = 0; i < IDS.length; i++) {
            if (i >= a.length()) { v.setViewVisibility(IDS[i], View.GONE); continue; }
            v.setViewVisibility(IDS[i], View.VISIBLE);
            v.setTextViewText(IDS[i], a.optJSONObject(i).optString("l"));
            Intent t = new Intent(c, WidgetTap.class).putExtra("i", i);
            v.setOnClickPendingIntent(IDS[i], PendingIntent.getBroadcast(c, 100 + i, t,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        }
        return v;
    }
}
