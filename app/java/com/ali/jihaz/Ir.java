package com.ali.jihaz;

import android.content.Context;
import android.hardware.ConsumerIrManager;

/** Sends one infrared signal through the phone's IR LED. */
final class Ir {
    static boolean has(Context c) {
        ConsumerIrManager m = (ConsumerIrManager) c.getSystemService(Context.CONSUMER_IR_SERVICE);
        return m != null && m.hasIrEmitter();
    }

    static synchronized boolean send(Context c, int freq, String csv) {
        try {
            ConsumerIrManager m = (ConsumerIrManager) c.getSystemService(Context.CONSUMER_IR_SERVICE);
            if (m == null || !m.hasIrEmitter()) return false;
            String[] s = csv.split(",");
            int[] p = new int[s.length];
            for (int i = 0; i < p.length; i++) p[i] = Integer.parseInt(s[i]);
            m.transmit(clamp(m, freq), p);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    /** Some phones only support certain carrier ranges; use the closest one. */
    private static int clamp(ConsumerIrManager m, int f) {
        ConsumerIrManager.CarrierFrequencyRange[] rs = m.getCarrierFrequencies();
        if (rs == null || rs.length == 0) return f;
        int best = f, d = Integer.MAX_VALUE;
        for (ConsumerIrManager.CarrierFrequencyRange r : rs) {
            int x = Math.max(r.getMinFrequency(), Math.min(r.getMaxFrequency(), f));
            if (Math.abs(x - f) < d) { d = Math.abs(x - f); best = x; }
        }
        return best;
    }

    private Ir() { }
}
