package com.ali.jihaz;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.zip.DataFormatException;
import java.util.zip.Deflater;
import java.util.zip.Inflater;

final class Zip {
    static byte[] pack(String t) throws IOException {
        Deflater d = new Deflater(9, true);
        d.setInput(t.getBytes("UTF-8"));
        d.finish();
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[4096];
        while (!d.finished()) o.write(b, 0, d.deflate(b));
        d.end();
        return o.toByteArray();
    }

    static String unpack(byte[] z) throws IOException {
        Inflater f = new Inflater(true);
        f.setInput(z);
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[4096];
        try {
            while (!f.finished()) {
                int n = f.inflate(b);
                if (n == 0 && (f.needsInput() || f.needsDictionary())) throw new IOException("Incomplete");
                o.write(b, 0, n);
                if (o.size() > 3000000) throw new IOException("Too large");
            }
        } catch (DataFormatException e) { throw new IOException(e); } finally { f.end(); }
        return o.toString("UTF-8");
    }
    private Zip() { }
}
