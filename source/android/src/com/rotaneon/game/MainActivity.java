package com.rotaneon.game;

import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.view.*;
import android.webkit.*;
import java.io.InputStream;

// Rota Neon (Android): so o jogo, tela cheia, controle DualSense ou teclado e mouse externos (sem botoes de toque, sem mods)
public class MainActivity extends Activity {
  WebView w;
  final float[] b = new float[18];
  final float[] ax = new float[4];
  boolean sent = false;

  @Override protected void onCreate(Bundle s) {
    super.onCreate(s);
    Window win = getWindow();
    win.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
    if (Build.VERSION.SDK_INT >= 28) win.getAttributes().layoutInDisplayCutoutMode = 1;
    w = new WebView(this);
    WebSettings ws = w.getSettings();
    ws.setJavaScriptEnabled(true);
    ws.setDomStorageEnabled(true);
    ws.setDatabaseEnabled(true);
    ws.setMediaPlaybackRequiresUserGesture(false);
    ws.setUseWideViewPort(true);
    ws.setLoadWithOverviewMode(true);
    ws.setSupportZoom(false);
    ws.setUserAgentString(ws.getUserAgentString().replace("Mobile ", "").replace("; wv", "") + " RotaNeonAPK");
    w.addJavascriptInterface(new Bridge(), "RNNative");
    w.setWebViewClient(new Client());
    w.setWebChromeClient(new WebChromeClient());
    w.setFocusable(true); w.setFocusableInTouchMode(true);
    setContentView(w);
    imm();
    w.loadUrl("https://rotaneon.app/index.html");
  }

  class Buzz implements Runnable { final int ms; Buzz(int m) { ms = m; } public void run() { buzz(ms); } }
  class Bridge {
    // versao do app (APK) + abrir link no navegador (update automatico do APK)
    @JavascriptInterface public int vc() { try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Throwable e) { return 0; } }
    @JavascriptInterface public void open(String u) { try { startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(u))); } catch (Throwable e) {} }
    @JavascriptInterface public void rumble(int ms) { runOnUiThread(new Buzz(ms)); }
    // IP da rede local (multiplayer LAN por IP), sem permissao extra
    @JavascriptInterface public String ip() {
      try { for (java.net.NetworkInterface n : java.util.Collections.list(java.net.NetworkInterface.getNetworkInterfaces())) {
        if (!n.isUp() || n.isLoopback()) continue;
        for (java.net.InetAddress a : java.util.Collections.list(n.getInetAddresses())) if (a instanceof java.net.Inet4Address && a.isSiteLocalAddress()) return a.getHostAddress(); } } catch (Throwable e) {}
      return "";
    }
    @JavascriptInterface public String cpu() {
      String m = Build.HARDWARE;
      try { if (Build.VERSION.SDK_INT >= 31) m = Build.SOC_MANUFACTURER + " " + Build.SOC_MODEL; } catch (Throwable e) {}
      int n = Runtime.getRuntime().availableProcessors();
      return "{\"m\":\"" + String.valueOf(m).replace("\"", "").replace("\\", "") + "\",\"c\":" + n + ",\"t\":" + n + "}";
    }
  }
  class Client extends WebViewClient {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, String url) {
        // o jogo vem de dentro do APK, num endereco https de verdade (save e IndexedDB funcionam normal)
        if (url.startsWith("https://rotaneon.app/")) {
          String p = url.substring(21); int q = p.indexOf('?'); if (q >= 0) p = p.substring(0, q); int h = p.indexOf('#'); if (h >= 0) p = p.substring(0, h);
          if (p.length() == 0) p = "index.html";
          try {
            InputStream in = getAssets().open(p);
            String mt = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "application/javascript" : p.endsWith(".png") ? "image/png" : "application/octet-stream";
            return new WebResourceResponse(mt, "utf-8", in);
          } catch (Exception e) { return null; }
        }
        return null;
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith("https://rotaneon.app/"); }
  }

  void imm() {
    w.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
      | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) imm(); }
  @Override protected void onPause() { super.onPause(); if (w != null) { w.onPause(); w.evaluateJavascript("try{window.__rnApkPause&&__rnApkPause(1)}catch(e){}", null); } }
  @Override protected void onResume() { super.onResume(); if (w != null) { w.onResume(); w.evaluateJavascript("try{window.__rnApkPause&&__rnApkPause(0)}catch(e){}", null); } }

  void buzz(int ms) {
    try {
      int[] ids = InputDevice.getDeviceIds();
      for (int id : ids) { InputDevice d = InputDevice.getDevice(id); if (d == null) continue;
        if ((d.getSources() & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD) { android.os.Vibrator v = d.getVibrator(); if (v != null && v.hasVibrator()) v.vibrate(ms); } }
    } catch (Exception e) {}
  }

  static boolean pad(int src) {
    return (src & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD || (src & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK || (src & InputDevice.SOURCE_DPAD) == InputDevice.SOURCE_DPAD;
  }
  static int btn(int k) {
    switch (k) {
      case KeyEvent.KEYCODE_BUTTON_A: return 0; case KeyEvent.KEYCODE_BUTTON_B: return 1; case KeyEvent.KEYCODE_BACK: return 1;
      case KeyEvent.KEYCODE_BUTTON_X: return 2; case KeyEvent.KEYCODE_BUTTON_Y: return 3;
      case KeyEvent.KEYCODE_BUTTON_L1: return 4; case KeyEvent.KEYCODE_BUTTON_R1: return 5;
      case KeyEvent.KEYCODE_BUTTON_L2: return 6; case KeyEvent.KEYCODE_BUTTON_R2: return 7;
      case KeyEvent.KEYCODE_BUTTON_SELECT: return 8; case KeyEvent.KEYCODE_BUTTON_START: return 9;
      case KeyEvent.KEYCODE_BUTTON_THUMBL: return 10; case KeyEvent.KEYCODE_BUTTON_THUMBR: return 11;
      case KeyEvent.KEYCODE_DPAD_UP: return 12; case KeyEvent.KEYCODE_DPAD_DOWN: return 13;
      case KeyEvent.KEYCODE_DPAD_LEFT: return 14; case KeyEvent.KEYCODE_DPAD_RIGHT: return 15;
      case KeyEvent.KEYCODE_BUTTON_MODE: return 16;
    }
    return -1;
  }

  void push() {
    StringBuilder s = new StringBuilder("window.__np&&__np([");
    for (int i = 0; i < 18; i++) { if (i > 0) s.append(','); s.append(b[i]); }
    s.append("],[").append(ax[0]).append(',').append(ax[1]).append(',').append(ax[2]).append(',').append(ax[3]).append("])");
    w.evaluateJavascript(s.toString(), null);
  }

  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    int k = e.getKeyCode();
    // teclado fisico (USB/Bluetooth): vai direto pro jogo, igual no PC (setas, WASD, Esc...)
    InputDevice d = e.getDevice();
    if (d != null && d.getKeyboardType() == InputDevice.KEYBOARD_TYPE_ALPHABETIC && !KeyEvent.isGamepadButton(k) && k != KeyEvent.KEYCODE_BACK) return super.dispatchKeyEvent(e);
    // clique direito do mouse vira "voltar" no Android: ignora (nao pausa o jogo)
    if (k == KeyEvent.KEYCODE_BACK && (e.getSource() & InputDevice.SOURCE_MOUSE) == InputDevice.SOURCE_MOUSE) return true;
    if (pad(e.getSource()) || KeyEvent.isGamepadButton(k)) {
      int i = btn(k);
      if (i >= 0) {
        if (e.getAction() == KeyEvent.ACTION_DOWN) b[i] = 1; else if (e.getAction() == KeyEvent.ACTION_UP) b[i] = 0;
        push(); return true;
      }
    }
    if (k == KeyEvent.KEYCODE_BACK) { // voltar do celular = Esc (pausa)
      String t = e.getAction() == KeyEvent.ACTION_DOWN ? "keydown" : "keyup";
      w.evaluateJavascript("dispatchEvent(new KeyboardEvent('" + t + "',{key:'Escape',code:'Escape',keyCode:27,bubbles:true}))", null);
      return true;
    }
    return super.dispatchKeyEvent(e);
  }

  static float dz(float v) { return Math.abs(v) < 0.08f ? 0 : v; }

  @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
    if ((e.getSource() & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK && e.getAction() == MotionEvent.ACTION_MOVE) {
      ax[0] = dz(e.getAxisValue(MotionEvent.AXIS_X)); ax[1] = dz(e.getAxisValue(MotionEvent.AXIS_Y));
      ax[2] = dz(e.getAxisValue(MotionEvent.AXIS_Z)); ax[3] = dz(e.getAxisValue(MotionEvent.AXIS_RZ));
      float l2 = Math.max(e.getAxisValue(MotionEvent.AXIS_LTRIGGER), e.getAxisValue(MotionEvent.AXIS_BRAKE));
      float r2 = Math.max(e.getAxisValue(MotionEvent.AXIS_RTRIGGER), e.getAxisValue(MotionEvent.AXIS_GAS));
      b[6] = Math.max(l2, 0); b[7] = Math.max(r2, 0);
      float hx = e.getAxisValue(MotionEvent.AXIS_HAT_X), hy = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
      b[12] = hy < -0.5f ? 1 : 0; b[13] = hy > 0.5f ? 1 : 0; b[14] = hx < -0.5f ? 1 : 0; b[15] = hx > 0.5f ? 1 : 0;
      push(); return true;
    }
    return super.dispatchGenericMotionEvent(e);
  }
}
