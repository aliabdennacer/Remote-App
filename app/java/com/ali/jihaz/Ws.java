package com.ali.jihaz;

import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.net.Socket;
import java.security.SecureRandom;

/** Minimal WebSocket client: text messages, pings and close. */
final class Ws {
    private final Socket s;
    private final DataInputStream in;
    private final OutputStream out;
    private final SecureRandom rnd = new SecureRandom();

    Ws(Socket socket, String host, String path) throws IOException {
        s = socket;
        in = new DataInputStream(s.getInputStream());
        out = s.getOutputStream();
        byte[] k = new byte[16];
        rnd.nextBytes(k);
        out.write(("GET " + path + " HTTP/1.1\r\nHost: " + host + ":" + s.getPort() + "\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: "
                + b64(k) + "\r\nSec-WebSocket-Version: 13\r\n\r\n").getBytes("US-ASCII"));
        out.flush();
        StringBuilder h = new StringBuilder();
        while (h.indexOf("\r\n\r\n") < 0) {
            h.append((char) in.readUnsignedByte());
            if (h.length() > 16384) throw new IOException("Bad WebSocket reply");
        }
        if (!h.toString().startsWith("HTTP/1.1 101")) throw new IOException("WebSocket refused");
    }

    static String b64(byte[] b) {
        String a = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        StringBuilder o = new StringBuilder();
        for (int i = 0; i < b.length; i += 3) {
            int n = (b[i] & 255) << 16 | (i + 1 < b.length ? (b[i + 1] & 255) << 8 : 0) | (i + 2 < b.length ? b[i + 2] & 255 : 0);
            o.append(a.charAt(n >> 18)).append(a.charAt(n >> 12 & 63))
                    .append(i + 1 < b.length ? a.charAt(n >> 6 & 63) : '=').append(i + 2 < b.length ? a.charAt(n & 63) : '=');
        }
        return o.toString();
    }

    void send(String text) throws IOException { frame(1, text.getBytes("UTF-8")); }

    private synchronized void frame(int op, byte[] d) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        o.write(0x80 | op);
        if (d.length < 126) o.write(0x80 | d.length);
        else if (d.length < 65536) { o.write(0x80 | 126); o.write(d.length >> 8); o.write(d.length); }
        else throw new IOException("Message too large");
        byte[] m = new byte[4];
        rnd.nextBytes(m);
        o.write(m, 0, 4);
        for (int i = 0; i < d.length; i++) o.write(d[i] ^ m[i & 3]);
        out.write(o.toByteArray());
        out.flush();
    }

    /** Next text message. Answers pings on the way; throws when the TV closes the connection. */
    String read() throws IOException {
        ByteArrayOutputStream msg = new ByteArrayOutputStream();
        while (true) {
            int a = in.readUnsignedByte(), b = in.readUnsignedByte();
            long n = b & 127;
            if (n == 126) n = in.readUnsignedShort();
            else if (n == 127) n = in.readLong();
            if (n < 0 || n + msg.size() > 2000000) throw new IOException("Message too large");
            byte[] m = new byte[4];
            if ((b & 128) != 0) in.readFully(m);
            byte[] d = new byte[(int) n];
            in.readFully(d);
            if ((b & 128) != 0) for (int i = 0; i < d.length; i++) d[i] ^= m[i & 3];
            int op = a & 15;
            if (op == 8) throw new IOException("Closed by the TV");
            if (op == 9) { frame(10, d); continue; }
            if (op == 10) continue;
            msg.write(d, 0, d.length);
            if ((a & 128) != 0) return msg.toString("UTF-8");
        }
    }

    void close() { try { s.close(); } catch (IOException ignored) { } }
}
