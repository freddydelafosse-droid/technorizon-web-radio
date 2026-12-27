package fr.technorizon.radio;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

public final class SectionActivity extends Activity {
    static final String KEY_SECTION = "section";
    static final String KEY_REQUEST_TRACK = "request_track";
    private String requestTrack = "";
    private WebView web;
    private View problem;
    private ProgressBar progress;
    private String address;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Station.Section section = Station.Section.fromName(getIntent().getStringExtra(KEY_SECTION));
        if (section == null) { finish(); return; }
        address = Station.SITE + section.path;
        String extra = getIntent().getStringExtra(KEY_REQUEST_TRACK);
        requestTrack = extra == null ? "" : extra.trim();
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setBackgroundColor(Ui.BACK);
        Ui.applyInsets(body, 12, 6, 6);

        // En-tête fixe compact : la page intégrée remplit le reste de l'écran.
        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(android.view.Gravity.CENTER_VERTICAL);
        Button back = Ui.button(this, R.string.back, false);
        back.setText("‹");
        back.setTextSize(22 * Prefs.textScale(this) * Ui.scale());
        back.setContentDescription(getString(R.string.back));
        back.setOnClickListener(v -> finish());
        head.addView(back, new LinearLayout.LayoutParams(Ui.dp(this, 52), Ui.dp(this, 52)));
        TextView title = Ui.text(this, getString(section.label), 22, Ui.WHITE, true);
        title.setMaxLines(1);
        title.setEllipsize(android.text.TextUtils.TruncateAt.END);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(0, -2, 1f);
        titleLp.setMarginStart(Ui.dp(this, 10));
        head.addView(title, titleLp);
        Ui.add(body, head, 0);
        LinearLayout errorBox = new LinearLayout(this);
        errorBox.setOrientation(LinearLayout.VERTICAL);
        TextView detail = Ui.text(this, getString(R.string.page_error), 16, Ui.SOFT, false);
        Ui.add(errorBox, detail, 10);
        Button retry = Ui.button(this, R.string.retry, true);
        retry.setOnClickListener(v -> load());
        Ui.add(errorBox, retry, 6);
        Ui.add(body, errorBox, 6);
        problem = errorBox;
        problem.setVisibility(View.GONE);

        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setIndeterminate(true);
        Ui.add(body, progress, 4);
        web = new WebView(this);
        web.setBackgroundColor(Ui.BACK);
        configure(web);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, 0, 1f);
        lp.topMargin = Ui.dp(this, 6);
        body.addView(web, lp);
        setContentView(body);
        load();
    }

    @SuppressWarnings("SetJavaScriptEnabled")
    private void configure(WebView view) {
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true); // Required for the first-party Technorizon editorial pages.
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSupportMultipleWindows(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(view, false);
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                Uri target = request.getUrl();
                if (Station.isStationPage(target)) return false;
                if (request.isForMainFrame()) {
                    Toast.makeText(SectionActivity.this, R.string.external_blocked, Toast.LENGTH_SHORT).show();
                    return true;
                }
                return false;
            }
            @Override public void onPageFinished(WebView w, String url) {
                progress.setVisibility(View.GONE);
                // Demande en un toucher : le message est prérempli, jamais
                // envoyé tout seul — l'auditeur relit et envoie lui-même.
                if (!requestTrack.isEmpty()) {
                    String prefill = getString(R.string.request_prefill, requestTrack);
                    w.evaluateJavascript(
                            "(function(){var m=document.getElementById('message');"
                            + "if(m&&!m.value){m.value="
                            + org.json.JSONObject.quote(prefill)
                            + ";m.dispatchEvent(new Event('input',{bubbles:true}));}})();",
                            null);
                }
                // 0.11.1 : quand un champ (recherche des titres à la
                // demande) reçoit le focus, le faire défiler au centre de
                // la zone visible, au-dessus du clavier, pour pouvoir écrire.
                w.evaluateJavascript(
                        "document.addEventListener('focusin',function(e){"
                        + "var t=e.target;"
                        + "if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')){"
                        + "setTimeout(function(){t.scrollIntoView("
                        + "{block:'center',behavior:'smooth'});},350);}});",
                        null);
            }
            @Override public void onReceivedError(WebView w, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showError();
            }
            @Override public void onReceivedHttpError(WebView w, WebResourceRequest request, WebResourceResponse error) {
                if (request.isForMainFrame()) showError();
            }
        });
    }

    private void load() {
        progress.setVisibility(View.VISIBLE);
        problem.setVisibility(View.GONE);
        web.setVisibility(View.VISIBLE);
        web.loadUrl(address);
    }

    private void showError() {
        progress.setVisibility(View.GONE);
        problem.setVisibility(View.VISIBLE);
        web.setVisibility(View.GONE);
    }

    @Override protected void onDestroy() {
        if (web != null) {
            web.stopLoading();
            ((android.view.ViewGroup) web.getParent()).removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
