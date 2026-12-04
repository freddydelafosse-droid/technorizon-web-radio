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
import android.widget.TextView;
import android.widget.Toast;

public final class SectionActivity extends Activity {
    static final String KEY_SECTION = "section";
    private WebView web;
    private View problem;
    private String address;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Station.Section section = Station.Section.fromName(getIntent().getStringExtra(KEY_SECTION));
        if (section == null) { finish(); return; }
        address = Station.SITE + section.path;
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setBackgroundColor(Ui.BACK);
        Ui.applyInsets(body, 12, 6, 8);

        Button back = Ui.button(this, R.string.back, false);
        back.setOnClickListener(v -> finish());
        Ui.add(body, back, 0);
        Ui.add(body, Ui.text(this, getString(section.label), 23, Ui.WHITE, true), 6);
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
            @Override public void onReceivedError(WebView w, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showError();
            }
            @Override public void onReceivedHttpError(WebView w, WebResourceRequest request, WebResourceResponse error) {
                if (request.isForMainFrame()) showError();
            }
        });
    }

    private void load() {
        problem.setVisibility(View.GONE);
        web.setVisibility(View.VISIBLE);
        web.loadUrl(address);
    }

    private void showError() {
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
