package com.neh.ogrencihayati;

import android.app.Activity;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {
  private static final String LOCAL_HOST = "appassets.androidplatform.net";

  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    WebView view = new WebView(this);
    view.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView webView, WebResourceRequest request) {
        Uri uri = request.getUrl();
        if (!"https".equals(uri.getScheme()) || !LOCAL_HOST.equals(uri.getHost())) return super.shouldInterceptRequest(webView, request);
        String path = Uri.decode(uri.getPath());
        if (path == null || !path.startsWith("/assets/") || path.contains("..")) return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", new HashMap<String, String>(), new java.io.ByteArrayInputStream(new byte[0]));
        String assetName = path.substring("/assets/".length());
        try {
          Map<String, String> headers = new HashMap<>();
          headers.put("Access-Control-Allow-Origin", "*");
          headers.put("Cache-Control", "public, max-age=31536000, immutable");
          InputStream input;
          try {
            AssetFileDescriptor descriptor = getAssets().openFd(assetName);
            input = descriptor.createInputStream();
            headers.put("Content-Length", Long.toString(descriptor.getLength()));
          } catch (Exception compressed) {
            input = getAssets().open(assetName);
          }
          String mime = mimeType(assetName);
          return new WebResourceResponse(mime, "UTF-8", 200, "OK", headers, input);
        } catch (Exception error) {
          return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", new HashMap<String, String>(), new java.io.ByteArrayInputStream(new byte[0]));
        }
      }

      @Override public boolean shouldOverrideUrlLoading(WebView webView, WebResourceRequest request) {
        Uri uri = request.getUrl();
        if (LOCAL_HOST.equals(uri.getHost())) return false;
        if ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())) {
          startActivity(new Intent(Intent.ACTION_VIEW, uri));
          return true;
        }
        return true;
      }
    });
    WebSettings settings = view.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setAllowFileAccess(false);
    settings.setAllowContentAccess(false);
    settings.setBuiltInZoomControls(false);
    settings.setDisplayZoomControls(false);
    view.loadUrl("https://" + LOCAL_HOST + "/assets/index.html");
    setContentView(view);
  }

  private static String mimeType(String path) {
    String lower = path.toLowerCase();
    if (lower.endsWith(".html")) return "text/html";
    if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "text/javascript";
    if (lower.endsWith(".css")) return "text/css";
    if (lower.endsWith(".json")) return "application/json";
    if (lower.endsWith(".wasm")) return "application/wasm";
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".svg")) return "image/svg+xml";
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
    if (lower.endsWith(".gif")) return "image/gif";
    if (lower.endsWith(".mp3")) return "audio/mpeg";
    if (lower.endsWith(".wav")) return "audio/wav";
    if (lower.endsWith(".mp4")) return "video/mp4";
    return "application/octet-stream";
  }
}
