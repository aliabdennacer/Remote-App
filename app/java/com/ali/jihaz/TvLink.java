package com.ali.jihaz;

import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.math.BigInteger;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.security.MessageDigest;
import java.security.cert.CertificateException;
import java.security.cert.X509Certificate;
import java.security.interfaces.RSAPublicKey;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import javax.net.ssl.KeyManagerFactory;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Controls one TV over the home network. Config fields: k (atv, samsung, lg, roku), ip, token, mac, and
 * pin:PORT, the fingerprint of the TV's certificate saved while pairing. TVs use self-signed certificates,
 * so later connections must show the same one.
 */
abstract class TvLink {
    static final int CONNECT = 2500;
    final JSONObject cfg;
    final Cert me;
    boolean pairing;

    TvLink(JSONObject c, Cert m) { cfg = c; me = m; }

    static TvLink of(JSONObject c, Cert m) throws IOException {
        String k = c.optString("k");
        if ("atv".equals(k)) return new Atv(c, m);
        if ("samsung".equals(k)) return new Samsung(c, m);
        if ("lg".equals(k)) return new Lg(c, m);
        if ("roku".equals(k)) return new Roku(c, m);
        throw new IOException("Unknown TV type");
    }

    /** Returns true when the TV is now showing a code to pass to finishPair. */
    abstract boolean startPair() throws Exception;
    void finishPair(String code) throws Exception { }
    abstract void key(String role) throws Exception;
    abstract void close();

    String ip() { return cfg.optString("ip"); }

    int port(int p) { return cfg.optInt("port:" + p, p); }   // only tests set this

    Socket plain(int p) throws IOException {
        Socket s = new Socket();
        try {
            s.connect(new InetSocketAddress(ip(), port(p)), CONNECT);
            s.setTcpNoDelay(true);
            s.setSoTimeout(6000);
            return s;
        } catch (IOException e) { s.close(); throw e; }
    }

    SSLSocket tls(final int p) throws Exception {
        final String want = pairing ? "" : cfg.optString("pin:" + p);
        SSLContext x = SSLContext.getInstance("TLS");
        KeyManagerFactory kf = KeyManagerFactory.getInstance(KeyManagerFactory.getDefaultAlgorithm());
        kf.init(me.store(), new char[0]);
        x.init(kf.getKeyManagers(), new TrustManager[] {new X509TrustManager() {
            @Override public void checkClientTrusted(X509Certificate[] c, String a) throws CertificateException { throw new CertificateException(); }
            @Override public void checkServerTrusted(X509Certificate[] c, String a) throws CertificateException {
                if (c == null || c.length == 0) throw new CertificateException("No certificate");
                if (want.length() > 0 && !want.equals(print(c[0]))) throw new CertificateException("This is not the TV you paired");
            }
            @Override public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
        }}, null);
        Socket raw = plain(p);
        try {
            SSLSocket s = (SSLSocket) x.getSocketFactory().createSocket(raw, ip(), port(p), true);
            s.setUseClientMode(true);
            s.startHandshake();
            if (want.length() == 0) cfg.put("pin:" + p, print((X509Certificate) s.getSession().getPeerCertificates()[0]));
            return s;
        } catch (Exception e) { raw.close(); throw e; }
    }

    static String print(X509Certificate c) throws CertificateException {
        try {
            byte[] d = MessageDigest.getInstance("SHA-256").digest(c.getEncoded());
            StringBuilder o = new StringBuilder();
            for (byte b : d) o.append(String.format("%02x", b & 255));
            return o.toString();
        } catch (java.security.NoSuchAlgorithmException e) { throw new CertificateException(e); }
    }

    /** One small HTTP request. Returns the body, or throws if the status isn't 200-299. */
    static String http(Socket s, String host, String method, String path) throws IOException {
        try {
            s.getOutputStream().write((method + " " + path + " HTTP/1.1\r\nHost: " + host + ":" + s.getPort()
                    + "\r\nConnection: close\r\nContent-Length: 0\r\n\r\n").getBytes("US-ASCII"));
            s.getOutputStream().flush();
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            int n, end = -1, want = -1;
            while ((end < 0 || want < 0 || o.size() < end + want) && (n = s.getInputStream().read(b)) > 0) {
                o.write(b, 0, n);
                if (o.size() > 300000) break;
                if (end < 0) {
                    String t = o.toString("ISO-8859-1");
                    int i = t.indexOf("\r\n\r\n");
                    if (i >= 0) {
                        end = i + 4;
                        java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?i)\r\ncontent-length: *(\\d{1,7})").matcher(t.substring(0, i));
                        if (m.find()) want = Integer.parseInt(m.group(1));
                    }
                }
            }
            String t = o.toString("UTF-8");
            if (!t.matches("(?s)HTTP/1\\.[01] 2\\d\\d.*")) throw new IOException("The TV refused the request");
            int i = t.indexOf("\r\n\r\n");
            return i < 0 ? "" : t.substring(i + 4);
        } finally { s.close(); }
    }

    /** Wakes a sleeping TV with a Wake-on-LAN packet. */
    boolean wake() {
        String mac = cfg.optString("mac").replaceAll("[^0-9a-fA-F]", "");
        if (mac.length() != 12 || mac.matches("0+")) return false;
        try {
            byte[] m = Cert.hex(mac), p = new byte[102];
            for (int i = 0; i < 6; i++) p[i] = -1;
            for (int i = 6; i < 102; i++) p[i] = m[i % 6];
            DatagramSocket s = new DatagramSocket();
            s.setBroadcast(true);
            String[] to = {"255.255.255.255", ip().replaceAll("\\d+$", "255"), ip()};
            for (String t : to) try { s.send(new DatagramPacket(p, p.length, InetAddress.getByName(t), port(9))); } catch (IOException ignored) { }
            s.close();
            return true;
        } catch (IOException e) { return false; }
    }

    static Map<String, String> map(String s) {
        Map<String, String> m = new HashMap<String, String>();
        for (String x : s.split(" ")) m.put(x.substring(0, x.indexOf('=')), x.substring(x.indexOf('=') + 1));
        return m;
    }

    static String need(Map<String, String> m, String role) throws IOException {
        String v = m.get(role);
        if (v == null) throw new IOException("This TV has no such button");
        return v;
    }

    // ---- Google TV and Android TV (remote protocol v2) ----
    static final class Atv extends TvLink {
        private static final Map<String, String> K = map("POWER=26 VU=24 VD=25 MUTE=164 CU=166 CD=167 UP=19 DOWN=20 LEFT=21 RIGHT=22 OK=23 RET=4 HOME=3 MENU=82 INFO=165 SOURCE=178 SETTINGS=176 PLAYPAUSE=85 STOP=86 NEXT=87 PREV=88 REW=89 FF=90 RED=183 GREEN=184 YELLOW=185 BLUE=186 0=7 1=8 2=9 3=10 4=11 5=12 6=13 7=14 8=15 9=16");
        private SSLSocket pair, s;
        private volatile boolean up;

        Atv(JSONObject c, Cert m) { super(c, m); }

        private static byte[] vi(long v) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            do { int b = (int) (v & 127); v >>>= 7; o.write(v != 0 ? b | 128 : b); } while (v != 0);
            return o.toByteArray();
        }
        private static byte[] num(int f, long v) { return Cert.cat(vi(f << 3), vi(v)); }
        private static byte[] len(int f, byte[] v) { return Cert.cat(vi(f << 3 | 2), vi(v.length), v); }
        private static byte[] str(int f, String v) throws IOException { return len(f, v.getBytes("UTF-8")); }

        private static synchronized void write(SSLSocket s, byte[] m) throws IOException {
            OutputStream o = s.getOutputStream();
            o.write(Cert.cat(vi(m.length), m));
            o.flush();
        }
        private static long rd(DataInputStream in) throws IOException {
            long v = 0;
            for (int i = 0; i < 64; i += 7) { int b = in.readUnsignedByte(); v |= (long) (b & 127) << i; if (b < 128) return v; }
            throw new IOException("Bad number");
        }
        private static byte[] read(SSLSocket s) throws IOException {
            DataInputStream in = new DataInputStream(s.getInputStream());
            long n = rd(in);
            if (n < 0 || n > 1000000) throw new IOException("Bad message");
            byte[] b = new byte[(int) n];
            in.readFully(b);
            return b;
        }
        /** Top-level fields of a protobuf message: numbers as Long, everything else as byte[]. */
        private static Map<Integer, Object> parse(byte[] b) throws IOException {
            Map<Integer, Object> m = new HashMap<Integer, Object>();
            DataInputStream in = new DataInputStream(new java.io.ByteArrayInputStream(b));
            while (in.available() > 0) {
                int t = (int) rd(in), f = t >>> 3;
                if ((t & 7) == 0) m.put(f, rd(in));
                else {
                    long n = (t & 7) == 2 ? rd(in) : (t & 7) == 1 ? 8 : 4;
                    if (n < 0 || n > in.available()) throw new IOException("Bad field");
                    byte[] v = new byte[(int) n];
                    in.readFully(v);
                    m.put(f, v);
                }
            }
            return m;
        }

        private void polo(byte[] body) throws IOException { write(pair, Cert.cat(num(1, 2), num(2, 200), body)); }
        private void expect(int f) throws IOException {
            Map<Integer, Object> m = parse(read(pair));
            Object st = m.get(2);
            if (!(st instanceof Long) || (Long) st != 200 || !m.containsKey(f)) throw new IOException("Pairing refused");
        }

        @Override boolean startPair() throws Exception {
            close();
            pairing = true;
            cfg.remove("pin:6466");
            pair = tls(6467);
            byte[] enc = Cert.cat(num(1, 3), num(2, 6));
            polo(len(10, Cert.cat(str(1, "atvremote"), str(2, "Jihaz"))));
            expect(11);
            polo(len(20, Cert.cat(len(1, enc), num(3, 1))));
            expect(20);
            polo(len(30, Cert.cat(len(1, enc), num(2, 1))));
            expect(31);
            pair.setSoTimeout(15000);
            return true;
        }

        private static byte[] big(BigInteger v) {
            byte[] b = v.toByteArray();
            return b.length > 1 && b[0] == 0 ? java.util.Arrays.copyOfRange(b, 1, b.length) : b;
        }

        @Override void finishPair(String code) throws Exception {
            if (pair == null || !code.matches("[0-9a-fA-F]{6}")) throw new WrongCode();
            byte[] c = Cert.hex(code);
            RSAPublicKey a = (RSAPublicKey) me.cert.getPublicKey();
            RSAPublicKey b = (RSAPublicKey) pair.getSession().getPeerCertificates()[0].getPublicKey();
            MessageDigest d = MessageDigest.getInstance("SHA-256");
            d.update(big(a.getModulus())); d.update(big(a.getPublicExponent()));
            d.update(big(b.getModulus())); d.update(big(b.getPublicExponent()));
            d.update(c, 1, 2);
            byte[] h = d.digest();
            if (h[0] != c[0]) throw new WrongCode();
            polo(len(40, len(1, h)));
            expect(41);
            pair.close();
            pair = null;
            connect();
            pairing = false;
        }

        private void connect() throws Exception {
            final SSLSocket t = tls(6466);
            t.setSoTimeout(30000);
            final CountDownLatch ready = new CountDownLatch(1);
            s = t;
            up = true;
            Thread r = new Thread(new Runnable() {
                @Override public void run() {
                    int feat = 1 | 2 | 32 | 64 | 512;
                    try {
                        while (true) {
                            Map<Integer, Object> m = parse(read(t));
                            if (m.get(1) instanceof byte[]) {
                                Object f = parse((byte[]) m.get(1)).get(1);
                                if (f instanceof Long) feat &= (int) (long) (Long) f;
                                write(t, len(1, Cert.cat(num(1, feat), len(2, Cert.cat(num(3, 1), str(4, "1"), str(5, "atvremote"), str(6, "1.0.0"))))));
                            } else if (m.containsKey(2)) write(t, len(2, num(1, feat)));
                            else if (m.get(8) instanceof byte[]) {
                                Object v = parse((byte[]) m.get(8)).get(1);
                                write(t, len(9, num(1, v instanceof Long ? (Long) v : 0)));
                            } else if (m.containsKey(40)) ready.countDown();
                        }
                    } catch (Exception e) {
                        if (s == t) up = false;
                        ready.countDown();
                        try { t.close(); } catch (IOException ignored) { }
                    }
                }
            }, "tv-reader");
            r.setDaemon(true);
            r.start();
            ready.await(5, TimeUnit.SECONDS);
            if (!up) { s = null; throw new IOException("The TV closed the connection"); }
        }

        @Override void key(String role) throws Exception {
            if (s == null || !up) connect();
            byte[] m = "YOUTUBE".equals(role) ? len(90, str(1, "https://www.youtube.com"))
                    : "NETFLIX".equals(role) ? len(90, str(1, "https://www.netflix.com/title"))
                    : len(10, Cert.cat(num(1, Integer.parseInt(need(K, role))), num(2, 3)));
            write(s, m);
        }

        @Override void close() {
            try { if (pair != null) pair.close(); } catch (IOException ignored) { }
            try { if (s != null) s.close(); } catch (IOException ignored) { }
            pair = null; s = null; up = false;
        }
    }

    static final class WrongCode extends IOException { WrongCode() { super("Wrong code"); } }

    // ---- Samsung (2016 and newer) ----
    static final class Samsung extends TvLink {
        private static final Map<String, String> K = map("POWER=POWER VU=VOLUP VD=VOLDOWN MUTE=MUTE CU=CHUP CD=CHDOWN UP=UP DOWN=DOWN LEFT=LEFT RIGHT=RIGHT OK=ENTER RET=RETURN HOME=HOME MENU=MENU INFO=INFO SOURCE=SOURCE SETTINGS=MENU PLAYPAUSE=PLAY_BACK STOP=STOP REW=REWIND FF=FF RED=RED GREEN=GREEN YELLOW=YELLOW BLUE=CYAN 0=0 1=1 2=2 3=3 4=4 5=5 6=6 7=7 8=8 9=9");
        private Ws ws;
        private volatile boolean up;

        Samsung(JSONObject c, Cert m) { super(c, m); }

        private void connect(int wait) throws Exception {
            String q = "/api/v2/channels/samsung.remote.control?name=" + Ws.b64("Jihaz".getBytes("UTF-8"));
            Socket s;
            try {
                s = tls(8002);
                String t = cfg.optString("token");
                if (t.matches("[0-9A-Za-z]+")) q += "&token=" + t;
            } catch (java.net.ConnectException e) { s = plain(8001); }
            s.setSoTimeout(wait);
            final Ws w = new Ws(s, ip(), q);
            try {
                while (true) {
                    JSONObject m = new JSONObject(w.read());
                    String ev = m.optString("event");
                    if ("ms.channel.connect".equals(ev)) {
                        JSONObject d = m.optJSONObject("data");
                        if (d != null && d.has("token")) cfg.put("token", d.optString("token"));
                        break;
                    }
                    if ("ms.channel.unauthorized".equals(ev) || "ms.channel.timeOut".equals(ev)) throw new IOException("Not allowed on the TV");
                }
            } catch (Exception e) { w.close(); throw e; }
            s.setSoTimeout(0);
            ws = w;
            up = true;
            drain(w);
        }

        private void drain(final Ws w) {
            Thread t = new Thread(new Runnable() { @Override public void run() {
                try { while (true) w.read(); } catch (IOException e) { if (ws == w) up = false; w.close(); }
            } }, "tv-reader");
            t.setDaemon(true);
            t.start();
        }

        @Override boolean startPair() throws Exception {
            close();
            pairing = true;
            cfg.remove("token");
            try {
                JSONObject d = new JSONObject(http(plain(8001), ip(), "GET", "/api/v2/")).optJSONObject("device");
                if (d != null) cfg.put("mac", d.optString("wifiMac"));
            } catch (IOException | JSONException ignored) { }
            connect(40000);
            pairing = false;
            return false;
        }

        @Override void key(String role) throws Exception {
            String k = need(K, role);
            if (ws == null || !up) {
                try { connect(8000); }
                catch (Exception e) { if ("POWER".equals(role) && wake()) return; throw e; }
                Thread.sleep(150);
            }
            ws.send(new JSONObject().put("method", "ms.remote.control").put("params", new JSONObject().put("Cmd", "Click")
                    .put("DataOfCmd", "KEY_" + k).put("Option", "false").put("TypeOfRemote", "SendRemoteKey")).toString());
        }

        @Override void close() { if (ws != null) ws.close(); ws = null; up = false; }
    }

    // ---- LG webOS ----
    static final class Lg extends TvLink {
        private static final Map<String, String> K = map("VU=VOLUMEUP VD=VOLUMEDOWN MUTE=MUTE CU=CHANNELUP CD=CHANNELDOWN UP=UP DOWN=DOWN LEFT=LEFT RIGHT=RIGHT OK=ENTER RET=BACK HOME=HOME MENU=MENU INFO=INFO SOURCE=INPUT_HUB SETTINGS=MENU PLAY=PLAY PAUSE=PAUSE STOP=STOP REW=REWIND FF=FASTFORWARD RED=RED GREEN=GREEN YELLOW=YELLOW BLUE=BLUE 0=0 1=1 2=2 3=3 4=4 5=5 6=6 7=7 8=8 9=9");
        /** Public test manifest from LG's open source Connect SDK. TVs that reject it get the same request without it. */
        private static final String SIGNED = "{\"created\":\"20140509\",\"appId\":\"com.lge.test\",\"vendorId\":\"com.lge\",\"localizedAppNames\":{\"\":\"LG Remote App\",\"ko-KR\":\"\\ub9ac\\ubaa8\\ucee8 \\uc571\",\"zxx-XX\":\"\\u041b\\u0413 R\\u044d\\u043cot\\u044d A\\u041f\\u041f\"},\"localizedVendorNames\":{\"\":\"LG Electronics\"},\"permissions\":[\"TEST_SECURE\",\"CONTROL_INPUT_TEXT\",\"CONTROL_MOUSE_AND_KEYBOARD\",\"READ_INSTALLED_APPS\",\"READ_LGE_SDX\",\"READ_NOTIFICATIONS\",\"SEARCH\",\"WRITE_SETTINGS\",\"WRITE_NOTIFICATION_ALERT\",\"CONTROL_POWER\",\"READ_CURRENT_CHANNEL\",\"READ_RUNNING_APPS\",\"READ_UPDATE_INFO\",\"UPDATE_FROM_REMOTE_APP\",\"READ_LGE_TV_INPUT_EVENTS\",\"READ_TV_CURRENT_TIME\"],\"serial\":\"2f930e2d2cfe083771f68e4fe7bb07\"}";
        private static final String SIG = "eyJhbGdvcml0aG0iOiJSU0EtU0hBMjU2Iiwia2V5SWQiOiJ0ZXN0LXNpZ25pbmctY2VydCIsInNpZ25hdHVyZVZlcnNpb24iOjF9.hrVRgjCwXVvE2OOSpDZ58hR+59aFNwYDyjQgKk3auukd7pcegmE2CzPCa0bJ0ZsRAcKkCTJrWo5iDzNhMBWRyaMOv5zWSrthlf7G128qvIlpMT0YNY+n/FaOHE73uLrS/g7swl3/qH/BGFG2Hu4RlL48eb3lLKqTt2xKHdCs6Cd4RMfJPYnzgvI4BNrFUKsjkcu+WD4OO2A27Pq1n50cMchmcaXadJhGrOqH5YmHdOCj5NSHzJYrsW0HPlpuAx/ECMeIZYDh6RMqaFM2DXzdKX9NmmyqzJ3o/0lkk/N97gfVRLW5hA29yeAwaCViZNCP8iC9aO0q9fQojoa7NQnAtw==";
        private static final String PERMS = "LAUNCH CONTROL_AUDIO CONTROL_INPUT_MEDIA_PLAYBACK CONTROL_INPUT_TV CONTROL_POWER CONTROL_INPUT_TEXT CONTROL_MOUSE_AND_KEYBOARD READ_NETWORK_STATE";
        private Ws ws, pad;
        private int n;

        Lg(JSONObject c, Cert m) { super(c, m); }

        private Ws open(String path) throws Exception {
            Socket s;
            try { s = tls(3001); } catch (java.net.ConnectException e) { s = plain(3000); }
            return new Ws(s, ip(), path);
        }

        private JSONObject reg(boolean signed) throws JSONException {
            JSONObject mf = new JSONObject().put("manifestVersion", 1).put("appVersion", "1.1").put("permissions", new JSONArray(java.util.Arrays.asList(PERMS.split(" "))));
            if (signed) mf.put("signed", new JSONObject(SIGNED)).put("signatures", new JSONArray().put(new JSONObject().put("signatureVersion", 1).put("signature", SIG)));
            JSONObject p = new JSONObject().put("forcePairing", false).put("pairingType", "PROMPT").put("manifest", mf);
            if (cfg.optString("token").length() > 0) p.put("client-key", cfg.optString("token"));
            return new JSONObject().put("type", "register").put("id", "register_0").put("payload", p);
        }

        private void connect(int wait) throws Exception {
            close();
            boolean signed = true;
            ws = open("/");
            try {
                ws.send(reg(true).toString());
                long end = System.currentTimeMillis() + wait;
                while (true) {
                    JSONObject m;
                    try { m = new JSONObject(ws.read()); }
                    catch (java.net.SocketTimeoutException e) { throw e; }
                    String t = m.optString("type");
                    JSONObject p = m.optJSONObject("payload");
                    if ("registered".equals(t)) { if (p != null && p.optString("client-key").length() > 0) cfg.put("token", p.optString("client-key")); break; }
                    if ("error".equals(t)) {
                        if (!signed) throw new IOException("Not allowed on the TV");
                        signed = false;
                        ws.send(reg(false).toString());
                    } else if (!pairing && p != null && "PROMPT".equals(p.optString("pairingType"))) throw new IOException("Pair this TV again");
                    if (System.currentTimeMillis() > end) throw new IOException("No answer on the TV");
                }
                JSONObject r = ask("ssap://com.webos.service.networkinput/getPointerInputSocket", null);
                String u = r.optString("socketPath");
                java.util.regex.Matcher x = java.util.regex.Pattern.compile("wss?://[^/]+(/[!-~]*)").matcher(u);
                if (!x.matches()) throw new IOException("The TV didn't open its remote channel");
                pad = open(x.group(1));
            } catch (Exception e) { close(); throw e; }
        }

        private JSONObject ask(String uri, JSONObject p) throws Exception {
            String id = "j" + (++n);
            ws.send(new JSONObject().put("type", "request").put("id", id).put("uri", uri).put("payload", p == null ? new JSONObject() : p).toString());
            for (int i = 0; i < 20; i++) {
                JSONObject m = new JSONObject(ws.read());
                if (id.equals(m.optString("id"))) { JSONObject r = m.optJSONObject("payload"); return r == null ? new JSONObject() : r; }
            }
            throw new IOException("No answer");
        }

        @Override boolean startPair() throws Exception {
            close();
            pairing = true;
            cfg.remove("token");
            wait = 60000;
            connect(60000);
            wait = 6000;
            pairing = false;
            try {
                JSONObject r = ask("ssap://com.webos.service.connectionmanager/getinfo", null);
                JSONObject i = r.optJSONObject("wifiInfo");
                if (i == null || i.optString("macAddress").length() < 12) i = r.optJSONObject("wiredInfo");
                if (i != null) cfg.put("mac", i.optString("macAddress"));
            } catch (Exception ignored) { }
            return false;
        }
        private int wait = 6000;
        @Override Socket plain(int p) throws IOException { Socket s = super.plain(p); s.setSoTimeout(wait); return s; }

        @Override void key(String role) throws Exception {
            boolean app = "YOUTUBE".equals(role) || "NETFLIX".equals(role), power = "POWER".equals(role);
            String k = app || power ? null : need(K, role);
            if (pad == null) try { connect(8000); } catch (Exception e) { if (power && wake()) return; throw e; }
            try {
                if (power) { ask("ssap://system/turnOff", null); close(); }
                else if (app) ask("ssap://system.launcher/launch", new JSONObject().put("id", "YOUTUBE".equals(role) ? "youtube.leanback.v4" : "netflix"));
                else pad.send("type:button\nname:" + k + "\n\n");
            } catch (Exception e) { close(); throw e; }
        }

        @Override void close() { if (ws != null) ws.close(); if (pad != null) pad.close(); ws = null; pad = null; }
    }

    // ---- Roku ----
    static final class Roku extends TvLink {
        private static final Map<String, String> K = map("POWER=keypress/Power VU=keypress/VolumeUp VD=keypress/VolumeDown MUTE=keypress/VolumeMute CU=keypress/ChannelUp CD=keypress/ChannelDown UP=keypress/Up DOWN=keypress/Down LEFT=keypress/Left RIGHT=keypress/Right OK=keypress/Select RET=keypress/Back HOME=keypress/Home INFO=keypress/Info SOURCE=keypress/InputHDMI1 PLAYPAUSE=keypress/Play REW=keypress/Rev FF=keypress/Fwd NETFLIX=launch/12 YOUTUBE=launch/837");

        Roku(JSONObject c, Cert m) { super(c, m); }
        @Override boolean startPair() throws Exception { http(plain(8060), ip(), "GET", "/query/device-info"); return false; }
        @Override void key(String role) throws Exception { http(plain(8060), ip(), "POST", "/" + need(K, role)); }
        @Override void close() { }
    }
}
