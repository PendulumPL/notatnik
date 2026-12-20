package pl.napozniej.app;

import android.Manifest;
import android.app.Activity;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    static final String WRITE = "pl.napozniej.app.WRITE";
    static final String SEARCH = "pl.napozniej.app.SEARCH";
    static final String OPEN_NOTE = "pl.napozniej.app.OPEN_NOTE";
    private static final String NOTE_ID = "note_id";
    private static final int REQUEST_NOTIFICATIONS = 14;
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/assets/index.html";
    private WebView web;
    private FrameLayout content;
    private boolean ready;
    private Intent pending;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        pending = getIntent();
        content = new FrameLayout(this);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            content.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets padding = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(padding.left, padding.top, padding.right, padding.bottom);
                return insets;
            });
        }
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new NotebookBridge(), "NotebookAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                String path = url.getPath();
                if (isLocal(url) && path != null && path.startsWith("/assets/")) {
                    String file = path.substring("/assets/".length());
                    String mime = switch (file) {
                        case "index.html" -> "text/html";
                        case "notebook.css" -> "text/css";
                        case "notebook.js", "paper.js" -> "text/javascript";
                        case "AtramentBeta.ttf", "caveat.ttf", "kalam.ttf", "patrickhand.ttf",
                             "DancingScript.ttf", "MarckScript.ttf", "Mali.ttf" -> "font/ttf";
                        default -> null;
                    };
                    if (mime != null) {
                        try {
                            return new WebResourceResponse(mime, mime.equals("font/ttf") ? null : "UTF-8", getAssets().open(file));
                        } catch (IOException exception) {
                            // Unavailable bundled assets are handled by the fallback response.
                        }
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }

            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (HOME.equals(url.toString())) return false;
                if (request.isForMainFrame() && !isLocal(url)
                        && ("https".equals(url.getScheme()) || "http".equals(url.getScheme()))) {
                    openExternal(url);
                }
                return true;
            }

            @Override public void onPageFinished(WebView view, String url) {
                if (!HOME.equals(url)) return;
                ready = true;
                refreshSystemStatus();
                dispatchIntent();
            }
        });
        content.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(content);
        applySystemColors();
        ReminderReceiver.makeChannel(this);
        web.loadUrl(HOME);
    }

    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost()) && uri.getPort() == -1;
    }

    private void openExternal(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (android.content.ActivityNotFoundException exception) {
            Toast.makeText(this, "Brak aplikacji do otwierania linków.", Toast.LENGTH_SHORT).show();
        }
    }

    private void applySystemColors() {
        boolean dark = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        int color = Color.parseColor(dark ? "#151D2B" : "#EDF2F8");
        content.setBackgroundColor(color);
        web.setBackgroundColor(color);
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            int lightBars = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            if (controller != null) controller.setSystemBarsAppearance(dark ? 0 : lightBars, lightBars);
        } else {
            getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }
        if (Build.VERSION.SDK_INT < 35) {
            getWindow().setStatusBarColor(color);
            getWindow().setNavigationBarColor(color);
        }
        refreshSystemStatus();
    }

    @Override public void onConfigurationChanged(Configuration configuration) {
        super.onConfigurationChanged(configuration);
        applySystemColors();
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        pending = intent;
        dispatchIntent();
    }

    @Override protected void onPause() {
        if (web != null && ready) web.evaluateJavascript("window.closePrivateNote?.()", null);
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        ReminderReceiver.rescheduleAll(this);
        refreshSystemStatus();
    }

    private void refreshSystemStatus() {
        boolean dark = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        if (ready) web.evaluateJavascript("if (window.notebookSystemChanged) window.notebookSystemChanged(" + dark + ")", null);
    }

    private void dispatchIntent() {
        if (!ready || pending == null) return;
        Intent intent = pending;
        pending = null;
        String action = intent.getAction();
        if (WRITE.equals(action)) {
            sendToPage("write", "");
        } else if (SEARCH.equals(action)) {
            sendToPage("search", "");
        } else if (OPEN_NOTE.equals(action)) {
            sendToPage("note", Integer.toString(intent.getIntExtra(NOTE_ID, 0)));
        } else if (Intent.ACTION_SEND.equals(action) && "text/plain".equals(intent.getType())) {
            CharSequence shared = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            if (shared != null && shared.length() > 0) {
                sendToPage("share", shared.subSequence(0, Math.min(shared.length(), 60000)).toString());
            }
        }
    }

    private void sendToPage(String action, String argument) {
        web.evaluateJavascript("window.notebookIntent(" + JSONObject.quote(action) + "," + JSONObject.quote(argument) + ")", null);
    }

    @Override public void onBackPressed() {
        if (!ready) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript("window.notebookBack()", result -> {
            if (!"true".equals(result)) super.onBackPressed();
        });
    }

    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == REQUEST_NOTIFICATIONS) {
            ReminderReceiver.rescheduleAll(this);
            refreshSystemStatus();
        }
    }

    static PendingIntent pendingOpen(android.content.Context context, String action, int id, int request) {
        Intent intent = new Intent(context, MainActivity.class).setAction(action).putExtra(NOTE_ID, id)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(context, request, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private final class NotebookBridge {
        @JavascriptInterface public String pinMaterial(String input) {
            try {
                String alias = "notatnik.private.v1";
                java.security.KeyStore keys = java.security.KeyStore.getInstance("AndroidKeyStore");
                keys.load(null);
                if (!keys.containsAlias(alias)) {
                    javax.crypto.KeyGenerator generator = javax.crypto.KeyGenerator.getInstance("HmacSHA256", "AndroidKeyStore");
                    generator.init(new android.security.keystore.KeyGenParameterSpec.Builder(alias,
                        android.security.keystore.KeyProperties.PURPOSE_SIGN).build());
                    generator.generateKey();
                }
                javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
                mac.init(keys.getKey(alias, null));
                return android.util.Base64.encodeToString(mac.doFinal(input.getBytes(java.nio.charset.StandardCharsets.UTF_8)), android.util.Base64.NO_WRAP);
            } catch (Exception failure) { return ""; }
        }
        @JavascriptInterface public void taskHaptic() {
            runOnUiThread(() -> {
                if (web != null) web.performHapticFeedback(android.view.HapticFeedbackConstants.LONG_PRESS);
            });
        }
        @JavascriptInterface public void privateView(boolean enabled) {
            runOnUiThread(() -> {
                int flag = android.view.WindowManager.LayoutParams.FLAG_SECURE;
                if (enabled) getWindow().addFlags(flag);
                else getWindow().clearFlags(flag);
            });
        }
        @JavascriptInterface public void cancelPreview(int id) {
            getSystemService(android.app.NotificationManager.class).cancel(id);
        }
        @JavascriptInterface public String load() { return NotebookStore.read(MainActivity.this); }

        @JavascriptInterface public boolean save(String json) { return NotebookStore.save(MainActivity.this, json); }

        @JavascriptInterface public String clipboard() {
            ClipboardManager manager = getSystemService(ClipboardManager.class);
            ClipData clip = manager.getPrimaryClip();
            if (clip == null || clip.getItemCount() == 0) return "";
            CharSequence text = clip.getItemAt(0).coerceToText(MainActivity.this);
            if (text == null) return "";
            return text.subSequence(0, Math.min(text.length(), 60000)).toString();
        }

        @JavascriptInterface public boolean canNotify() { return ReminderReceiver.notificationsEnabled(MainActivity.this); }

        @JavascriptInterface public boolean canScheduleExactly() { return ReminderReceiver.exactEnabled(MainActivity.this); }

        @JavascriptInterface public void requestNotificationsIfNeeded() {
            if (Build.VERSION.SDK_INT >= 33 && !NotebookStore.preferences(MainActivity.this).getBoolean("asked_notifications", false)) {
                requestNotifications();
            }
        }

        @JavascriptInterface public void requestNotifications() {
            runOnUiThread(() -> {
                if (ReminderReceiver.notificationsEnabled(MainActivity.this)) return;
                boolean asked = NotebookStore.preferences(MainActivity.this).getBoolean("asked_notifications", false);
                if (Build.VERSION.SDK_INT >= 33 && (!asked || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) {
                    NotebookStore.preferences(MainActivity.this).edit().putBoolean("asked_notifications", true).apply();
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQUEST_NOTIFICATIONS);
                } else {
                    startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
                }
            });
        }

        @JavascriptInterface public void requestExact() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 31 && !ReminderReceiver.exactEnabled(MainActivity.this)) {
                    startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getPackageName())));
                }
            });
        }

        @JavascriptInterface public void openLink(String value) {
            Uri uri = Uri.parse(value);
            if ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())) runOnUiThread(() -> openExternal(uri));
        }

        @JavascriptInterface public void addWidget() {
            runOnUiThread(() -> {
                AppWidgetManager manager = AppWidgetManager.getInstance(MainActivity.this);
                if (manager.isRequestPinAppWidgetSupported()) {
                    manager.requestPinAppWidget(new ComponentName(MainActivity.this, NotebookWidget.class), null, null);
                } else {
                    Toast.makeText(MainActivity.this, "Dodaj Notatnik z listy widżetów ekranu głównego.", Toast.LENGTH_LONG).show();
                }
            });
        }
    }
}
