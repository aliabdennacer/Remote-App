package com.ali.jihaz;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Fires when a timer ends and sends the stored signal. */
public class TimerReceiver extends BroadcastReceiver {
    @Override public void onReceive(final Context c, final Intent i) {
        final PendingResult r = goAsync();
        final Context app = c.getApplicationContext();
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    String p = i.getStringExtra("p");
                    if (p != null) Ir.send(app, i.getIntExtra("f", 38000), p);
                } finally { r.finish(); }
            }
        }).start();
    }
}
