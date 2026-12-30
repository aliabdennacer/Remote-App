package com.ali.jihaz;

import com.google.zxing.BinaryBitmap;
import com.google.zxing.PlanarYUVLuminanceSource;
import com.google.zxing.ReaderException;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;

/** Collects a remote shared as one or more QR codes: "JZ:share id:part:parts:data". */
final class Qr {
    private String id;
    private String[] parts;
    int have, total;

    static String decode(byte[] gray, int w, int h) {
        try {
            return new QRCodeReader().decode(new BinaryBitmap(new HybridBinarizer(new PlanarYUVLuminanceSource(gray, w, h, 0, 0, w, h, false)))).getText();
        } catch (ReaderException | RuntimeException e) { return null; }
    }

    /** Returns the whole text once every part has been seen, otherwise null. */
    String add(String t) {
        if (t == null || !t.startsWith("JZ:")) return null;
        String[] x = t.split(":", 5);
        if (x.length != 5 || !x[2].matches("\\d{1,3}") || !x[3].matches("\\d{1,3}")) return null;
        int i = Integer.parseInt(x[2]), n = Integer.parseInt(x[3]);
        if (n < 1 || i < 1 || i > n) return null;
        if (!x[1].equals(id) || parts.length != n) { id = x[1]; parts = new String[n]; have = 0; total = n; }
        if (parts[i - 1] == null) { parts[i - 1] = x[4]; have++; }
        if (have < n) return null;
        StringBuilder o = new StringBuilder();
        for (String p : parts) o.append(p);
        return o.toString();
    }
}
