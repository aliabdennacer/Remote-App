package com.ali.jihaz;

import android.content.Context;

/** Sends a stored signal: infrared timings, or "w|TV id|BUTTON" for a TV on Wi-Fi. */
final class Send {
    static boolean go(Context c, int freq, String p) {
        if (p == null) return false;
        if (!p.startsWith("w|")) return Ir.send(c, freq, p);
        String[] x = p.split("\\|");
        return x.length == 3 && Wifi.get(c).key(x[1], x[2]);
    }
    private Send() { }
}
