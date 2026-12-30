package com.ali.jihaz;
import java.awt.image.BufferedImage; import java.io.File; import java.util.*; import javax.imageio.ImageIO;
public class QrSchedTest {
    public static void main(String[] a) throws Exception {
        Qr q = new Qr(); String got = null; int n = 0;
        File[] fs = new File("build/qr").listFiles(); Arrays.sort(fs);
        for (int round = 0; round < 2 && got == null; round++) for (File f : fs) {
            BufferedImage i = ImageIO.read(f); int w = i.getWidth(), h = i.getHeight(); byte[] g = new byte[w * h * 3 / 2];
            for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) g[y * w + x] = (byte) ((i.getRGB(x, y) >> 8) & 255);
            String t = Qr.decode(g, w, h); if (t == null) { System.out.println("unreadable " + f); continue; }
            n++; if (got == null) got = q.add(t);
        }
        String want = new String(java.nio.file.Files.readAllBytes(new File("build/qr.txt").toPath()), "UTF-8");
        String out = got.charAt(0) == '1' ? Zip.unpack(Base64.getDecoder().decode(got.substring(1))) : null;
        System.out.println("QR frames " + fs.length + " read " + n + ", same remote: " + want.equals(out)); if (!want.equals(out)) System.exit(1);
        if (a.length > 0) return;
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Qatar"));
        Calendar c = Calendar.getInstance(); c.set(2026, 11, 30, 14, 4, 0); c.set(Calendar.MILLISECOND, 0); // Wednesday
        String[][] t = {{"127", "6", "0", "Thu Dec 31 06:00"}, {"127", "18", "30", "Wed Dec 30 18:30"}, {"8", "14", "4", "Wed Jan 06 14:04"}, {"1", "6", "0", "Sun Jan 03 06:00"}, {"0", "6", "0", "none"}};
        for (String[] x : t) { long r = Sched.next(c, Integer.parseInt(x[0]), Integer.parseInt(x[1]), Integer.parseInt(x[2]));
            String s = r < 0 ? "none" : new java.text.SimpleDateFormat("EEE MMM dd HH:mm", Locale.US).format(new Date(r));
            if (!s.equals(x[3])) { System.out.println("FAIL " + s + " want " + x[3]); System.exit(1); } }
        System.out.println("schedule times ok");
    }
}
