package com.ali.jihaz;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.hardware.Camera;
import android.os.Bundle;
import android.view.Gravity;
import android.view.HapticFeedbackConstants;
import android.view.SurfaceHolder;
import android.view.SurfaceView;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.io.IOException;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Full-screen camera that reads a shared remote. */
@SuppressWarnings("deprecation")
public class ScanActivity extends Activity implements SurfaceHolder.Callback, Camera.PreviewCallback {
    private final Qr qr = new Qr();
    private final ExecutorService ex = Executors.newSingleThreadExecutor();
    private Camera cam;
    private SurfaceView view;
    private TextView text;
    private volatile boolean busy, done;
    private int w, h;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        FrameLayout f = new FrameLayout(this);
        f.setBackgroundColor(Color.BLACK);
        view = new SurfaceView(this);
        f.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT, Gravity.CENTER));
        text = new TextView(this);
        text.setTextColor(Color.WHITE);
        text.setBackgroundColor(0xCC231F3D);
        text.setTextSize(17);
        text.setGravity(Gravity.CENTER);
        int p = (int) (20 * getResources().getDisplayMetrics().density);
        text.setPadding(p, p, p, p + p / 2);
        text.setText(R.string.scan);
        text.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        f.addView(text, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM));
        setContentView(f);
        view.getHolder().addCallback(this);
    }

    @Override public void surfaceCreated(SurfaceHolder s) {
        try {
            int id = 0;
            Camera.CameraInfo i = new Camera.CameraInfo();
            for (int n = 0; n < Camera.getNumberOfCameras(); n++) {
                Camera.getCameraInfo(n, i);
                if (i.facing == Camera.CameraInfo.CAMERA_FACING_BACK) { id = n; break; }
            }
            Camera.getCameraInfo(id, i);
            cam = Camera.open(id);
            Camera.Parameters p = cam.getParameters();
            Camera.Size best = null;
            for (Camera.Size z : p.getSupportedPreviewSizes())
                if (z.width <= 1920 && (best == null || z.width * z.height > best.width * best.height)) best = z;
            if (best != null) p.setPreviewSize(best.width, best.height);
            List<String> m = p.getSupportedFocusModes();
            if (m != null && m.contains(Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE)) p.setFocusMode(Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE);
            cam.setParameters(p);
            Camera.Size z = cam.getParameters().getPreviewSize();
            w = z.width;
            h = z.height;
            cam.setDisplayOrientation(i.orientation);
            cam.setPreviewDisplay(s);
            // keep the picture's proportions (the phone is held upright, so width and height swap)
            View root = (View) view.getParent();
            int rw = root.getWidth();
            view.setLayoutParams(new FrameLayout.LayoutParams(rw, i.orientation % 180 == 0 ? rw * h / w : rw * w / h, Gravity.CENTER));
            for (int n = 0; n < 2; n++) cam.addCallbackBuffer(new byte[w * h * 3 / 2]);
            cam.setPreviewCallbackWithBuffer(this);
            cam.startPreview();
        } catch (IOException | RuntimeException e) { setResult(RESULT_FIRST_USER); finish(); }
    }

    @Override public void onPreviewFrame(final byte[] d, final Camera c) {
        if (busy || done) { c.addCallbackBuffer(d); return; }
        busy = true;
        ex.execute(new Runnable() { @Override public void run() {
            final int before = qr.have;
            final String r = qr.add(Qr.decode(d, w, h));
            runOnUiThread(new Runnable() { @Override public void run() {
                busy = false;
                if (cam != null) cam.addCallbackBuffer(d);
                if (qr.have != before) {
                    view.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
                    if (qr.total > 1) text.setText(getString(R.string.scanned, qr.have, qr.total));
                }
                if (r != null && !done) { done = true; setResult(RESULT_OK, new Intent().putExtra("t", r)); finish(); }
            } });
        } });
    }

    @Override public void surfaceChanged(SurfaceHolder s, int f, int a, int b) { }

    @Override public void surfaceDestroyed(SurfaceHolder s) {
        if (cam != null) { cam.setPreviewCallbackWithBuffer(null); cam.stopPreview(); cam.release(); cam = null; }
    }

    @Override protected void onDestroy() { ex.shutdown(); super.onDestroy(); }
}
