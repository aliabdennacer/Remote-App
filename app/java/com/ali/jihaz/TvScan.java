package com.ali.jihaz;

import java.io.IOException;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.Socket;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Looks for controllable TVs on the phone's own Wi-Fi network. */
final class TvScan {
    static String localPrefix() {
        String any = null;
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!n.isUp() || n.isLoopback()) continue;
                for (InterfaceAddress a : n.getInterfaceAddresses()) {
                    InetAddress i = a.getAddress();
                    if (!(i instanceof Inet4Address) || !i.isSiteLocalAddress()) continue;
                    String p = i.getHostAddress().replaceAll("\\d+$", "");
                    if (n.getName().startsWith("wlan")) return p;
                    if (n.getName().startsWith("eth") || n.getName().startsWith("ap")) any = p;
                }
            }
        } catch (IOException ignored) { }
        return any;
    }

    private static Socket open(String ip, int port, int ms) {
        Socket s = new Socket();
        try { s.connect(new InetSocketAddress(ip, port), ms); s.setSoTimeout(2000); return s; }
        catch (IOException e) { try { s.close(); } catch (IOException ignored) { } return null; }
    }

    private static boolean up(String ip, int port, int ms) {
        Socket s = open(ip, port, ms);
        if (s == null) return false;
        try { s.close(); } catch (IOException ignored) { }
        return true;
    }

    private static String get(String ip, int port, String path) {
        Socket s = open(ip, port, 800);
        if (s == null) return "";
        try { return TvLink.http(s, ip, "GET", path); } catch (IOException e) { return ""; }
    }

    static JSONObject probe(String ip) throws JSONException {
        if (up(ip, 6466, 700)) {
            String n = "Google TV";
            try { n = new JSONObject(get(ip, 8008, "/setup/eureka_info")).optString("name", n); } catch (JSONException ignored) { }
            return tv("atv", ip, n);
        }
        if (up(ip, 8001, 700)) {
            String b = get(ip, 8001, "/api/v2/");
            if (b.contains("Samsung")) try { return tv("samsung", ip, new JSONObject(b).getJSONObject("device").optString("name", "Samsung TV")); }
            catch (JSONException e) { return tv("samsung", ip, "Samsung TV"); }
        }
        if (up(ip, 8060, 700)) {
            String b = get(ip, 8060, "/query/device-info");
            if (b.contains("<device-info>")) return tv("roku", ip, b.replaceAll("(?s).*<user-device-name>([^<]{1,60})<.*", "$1").replaceAll("(?s)^.*[<>].*$", "Roku"));
        }
        if (up(ip, 3001, 700) && up(ip, 3000, 700)) return tv("lg", ip, "LG TV");
        return null;
    }

    private static JSONObject tv(String k, String ip, String n) throws JSONException {
        return new JSONObject().put("k", k).put("ip", ip).put("name", n.trim().length() == 0 ? "TV" : n);
    }

    static JSONArray run(final String prefix) {
        JSONArray out = new JSONArray();
        if (prefix == null) return out;
        ExecutorService ex = Executors.newFixedThreadPool(64);
        List<Future<JSONObject>> l = new ArrayList<Future<JSONObject>>();
        for (int i = 1; i < 255; i++) {
            final String ip = prefix + i;
            l.add(ex.submit(new Callable<JSONObject>() { @Override public JSONObject call() throws Exception { return probe(ip); } }));
        }
        for (Future<JSONObject> f : l) try { JSONObject o = f.get(); if (o != null) out.put(o); } catch (Exception ignored) { }
        ex.shutdownNow();
        return out;
    }

    private TvScan() { }
}
