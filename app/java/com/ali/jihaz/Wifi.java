package com.ali.jihaz;

import android.content.Context;
import android.util.AtomicFile;
import android.util.Base64;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONException;
import org.json.JSONObject;

/** Paired TVs and their open connections. Pairing keys stay in a file that Android never backs up. */
final class Wifi {
    private static Wifi one;
    static synchronized Wifi get(Context c) { if (one == null) one = new Wifi(c.getApplicationContext()); return one; }

    private final AtomicFile file;
    private final Map<String, TvLink> open = new HashMap<String, TvLink>();
    private JSONObject all;
    private Cert me;
    private TvLink pairing;
    private String pairId;

    private Wifi(Context c) {
        file = new AtomicFile(new File(c.getNoBackupFilesDir(), "tvs.json"));
        try { all = new JSONObject(new String(file.readFully(), "UTF-8")); }
        catch (IOException | JSONException e) { all = new JSONObject(); }
    }

    private void save() {
        FileOutputStream o = null;
        try { o = file.startWrite(); o.write(all.toString().getBytes("UTF-8")); file.finishWrite(o); }
        catch (IOException e) { if (o != null) file.failWrite(o); }
    }

    private Cert me() throws Exception {
        if (me == null) {
            String k = all.optString("key"), d = all.optString("cert");
            if (k.length() > 0 && d.length() > 0) me = Cert.load(Base64.decode(k, 0), Base64.decode(d, 0));
            else {
                me = Cert.create();
                all.put("key", Base64.encodeToString(me.key.getEncoded(), Base64.NO_WRAP)).put("cert", Base64.encodeToString(me.cert.getEncoded(), Base64.NO_WRAP));
                save();
            }
        }
        return me;
    }

    /** "code" when the TV shows a code, "ok" when paired, "fail" otherwise. Blocks while the TV asks for permission. */
    synchronized String pair(String id, String kind, String ip) {
        cancel();
        if (!ip.matches("\\d{1,3}(\\.\\d{1,3}){3}")) return "fail";
        try {
            JSONObject c = new JSONObject().put("k", kind).put("ip", ip);
            pairing = TvLink.of(c, me());
            pairId = id;
            if (pairing.startPair()) return "code";
            keep();
            return "ok";
        } catch (Exception e) { cancel(); return "fail"; }
    }

    synchronized String code(String code) {
        if (pairing == null) return "fail";
        try { pairing.finishPair(code.trim()); keep(); return "ok"; }
        catch (TvLink.WrongCode e) { return "wrong"; }
        catch (Exception e) { cancel(); return "fail"; }
    }

    private void keep() throws JSONException {
        TvLink old = open.put(pairId, pairing);
        if (old != null) old.close();
        all.put("tv:" + pairId, pairing.cfg);
        save();
        pairing = null;
    }

    private void cancel() { if (pairing != null) pairing.close(); pairing = null; }

    synchronized void forget(String id) {
        TvLink l = open.remove(id);
        if (l != null) l.close();
        all.remove("tv:" + id);
        save();
    }

    synchronized boolean key(String id, String role) {
        try {
            TvLink l = open.get(id);
            if (l == null) {
                JSONObject c = all.optJSONObject("tv:" + id);
                if (c == null) return false;
                open.put(id, l = TvLink.of(c, me()));
            }
            try { l.key(role); }
            catch (IOException e) { l.close(); if (l instanceof TvLink.Roku) return false; l.key(role); }   // stale connection: reconnect once
            return true;
        } catch (Exception e) { return false; }
    }

    synchronized void closeAll() { for (TvLink l : open.values()) l.close(); open.clear(); }
}
