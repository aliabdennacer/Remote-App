package com.ali.jihaz;

import java.nio.file.Files;
import java.nio.file.Paths;
import org.json.JSONObject;

public class TvTest {
    static JSONObject cfg(String k) throws Exception {
        JSONObject c = new JSONObject().put("k", k).put("ip", "127.0.0.1");
        for (int p : new int[] {6466, 6467, 8001, 8002, 8060, 3000, 3001, 9}) c.put("port:" + p, 10000 + p);
        return c;
    }
    static void ok(boolean b, String s) { System.out.println((b ? "ok   " : "FAIL ") + s); if (!b) System.exit(1); }
    interface F { void run() throws Exception; }
    static void fails(String s, F f) { try { f.run(); } catch (Exception e) { ok(true, s + " (" + e.getClass().getSimpleName() + ": " + e.getMessage() + ")"); return; } ok(false, s); }

    public static void main(String[] a) throws Exception {
        Cert m0 = Cert.create();
        final Cert me = Cert.load(m0.key.getEncoded(), m0.cert.getEncoded());
        final JSONObject c = cfg("atv");
        final TvLink t = TvLink.of(c, me);
        ok(t.startPair(), "Google TV shows a code");
        Thread.sleep(300);
        final String code = new String(Files.readAllBytes(Paths.get("build/code")));
        fails("wrong code refused", () -> t.finishPair("00" + "FFFF"));
        t.finishPair(code);
        for (String k : new String[] {"VU", "OK", "0", "9", "YOUTUBE", "STOP"}) t.key(k);
        Thread.sleep(400);
        t.key("HOME");
        ok(true, "Google TV keys, and reconnect after the TV dropped us");
        t.close();
        final TvLink t2 = TvLink.of(new JSONObject(c.toString()), me);
        t2.key("POWER"); Thread.sleep(100); t2.close();
        ok(true, "Google TV after app restart");
        final TvLink evil = TvLink.of(new JSONObject(c.toString()).put("port:6466", 26466), me);
        fails("a different TV with the same address is refused", () -> evil.key("OK"));
        final TvLink other = TvLink.of(new JSONObject(c.toString()), Cert.create());
        fails("unpaired phone is refused", () -> other.key("OK"));

        JSONObject s = cfg("samsung");
        TvLink sm = TvLink.of(s, me);
        ok(!sm.startPair() && s.getString("token").equals("12345678") && s.getString("mac").startsWith("11:22"), "Samsung pairs");
        sm.key("VU"); sm.key("7"); sm.close();
        sm = TvLink.of(new JSONObject(s.toString()), me); sm.key("HOME"); Thread.sleep(100); sm.close();
        TvLink off = TvLink.of(new JSONObject(s.toString()).put("port:8002", 1).put("port:8001", 1), me);
        off.key("POWER");
        ok(true, "Samsung keys, token reuse, wake when off");
        final TvLink off2 = off;
        fails("other keys report a TV that is off", () -> off2.key("VU"));

        JSONObject l = cfg("lg");
        TvLink lg = TvLink.of(l, me);
        lg.startPair();
        ok(l.getString("token").equals("KEY1") && l.getString("mac").startsWith("aa:bb"), "LG pairs");
        lg.key("VU"); lg.key("OK"); lg.key("NETFLIX"); lg.close();
        lg = TvLink.of(new JSONObject(l.toString()), me); lg.key("RET"); lg.key("POWER");
        ok(true, "LG keys, app launch, power off");
        fails("unknown button", () -> TvLink.of(cfg("lg"), me).key("NOPE"));

        TvLink r = TvLink.of(cfg("roku"), me);
        r.startPair(); long t0 = System.currentTimeMillis(); r.key("VD"); r.key("YOUTUBE");
        ok(System.currentTimeMillis() - t0 < 1000, "Roku keys are quick");
        TvScan.run("127.0.77."); ok(true, "scan of an empty network finishes");
        Thread.sleep(300);
    }
}
