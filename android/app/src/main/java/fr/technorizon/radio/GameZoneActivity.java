package fr.technorizon.radio;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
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
import android.window.OnBackInvokedDispatcher;
import java.util.regex.Pattern;

/**
 * Chantier 9 (0.15.0) : Game Zone Technorizon intégrée à l'application.
 * La page jeux responsive du site (chantiers 1 à 8, Premium/Bose) est
 * chargée telle quelle depuis technorizon.fr : mêmes jeux, même profil
 * local (localStorage de la WebView), mêmes classements, aucun compte
 * obligatoire. L'application ajoute seulement : l'habillage Premium/Bose
 * choisi dans les Réglages, l'ouverture directe sur le bon onglet
 * (défi du jour, duel, classement, lots, radio), la synchronisation du
 * code joueur du chantier 8 et un repli hors ligne sur le cache.
 * Aucun pont JavaScript exposé à la page : les échanges passent par
 * evaluateJavascript, uniquement sur la page jeux de la station.
 * Le site en ligne, le flux radio et le lecteur principal ne changent pas.
 */
public final class GameZoneActivity extends Activity {
    static final String KEY_TARGET = "game_target";
    static final String TARGET_HOME = "home";
    static final String TARGET_DAILY = "daily";
    static final String TARGET_DUEL = "duel";
    static final String TARGET_RANKING = "ranking";
    static final String TARGET_LOTS = "lots";
    static final String TARGET_RADIO = "radio";

    private static final Pattern DUEL_FRAGMENT =
            Pattern.compile("duel=[A-Za-z0-9_-]+\\.[a-z0-9]+");
    private static final String[] TABS =
            {"blind", "intox", "quiz", "daily", "duel", "party", "radio", "lots"};

    private WebView web;
    private View problem;
    private ProgressBar progress;
    private String target = TARGET_HOME;
    private String duelFragment = "";
    private boolean profileImported;
    private boolean offlineTried;

    /** Intent interne vers un onglet de la Game Zone. */
    static Intent intent(Activity from, String target) {
        return new Intent(from, GameZoneActivity.class).putExtra(KEY_TARGET, target);
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBackOrFinish);
        }
        Prefs.applyUi(this);
        readIntent(getIntent());
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setBackgroundColor(Ui.BACK);
        Ui.applyInsets(body, 12, 6, 6);

        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(android.view.Gravity.CENTER_VERTICAL);
        Button back = Ui.button(this, R.string.back, false);
        back.setText("‹");
        back.setTextSize(22 * Prefs.textScale(this) * Ui.scale());
        back.setContentDescription(getString(R.string.back));
        back.setOnClickListener(v -> goBackOrFinish());
        head.addView(back, new LinearLayout.LayoutParams(Ui.dp(this, 52), Ui.dp(this, 52)));
        TextView title = Ui.text(this, getString(R.string.game_zone_title)
                + " · " + getString(R.string.slogan), 18, Ui.WHITE, true);
        title.setMaxLines(1);
        title.setEllipsize(android.text.TextUtils.TruncateAt.END);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(0, -2, 1f);
        titleLp.setMarginStart(Ui.dp(this, 10));
        head.addView(title, titleLp);
        Ui.add(body, head, 0);

        LinearLayout errorBox = new LinearLayout(this);
        errorBox.setOrientation(LinearLayout.VERTICAL);
        Ui.add(errorBox, Ui.text(this, getString(R.string.games_offline_note), 15, Ui.SOFT, false), 10);
        Button retry = Ui.button(this, R.string.retry, true);
        retry.setOnClickListener(v -> load(false));
        Ui.add(errorBox, retry, 6);
        Button cached = Ui.button(this, R.string.games_offline_cached, false);
        cached.setOnClickListener(v -> load(true));
        Ui.add(errorBox, cached, 6);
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
        load(false);
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        readIntent(intent);
        load(false);
    }

    /**
     * Liens profonds acceptés, et eux seuls :
     * - interne : extra KEY_TARGET ;
     * - https://www.technorizon.fr/jeux-musicaux.html (ou sans www),
     *   avec ?jeu=daily|duel|ranking|lots|radio|blind|intox|quiz|party
     *   et/ou #duel=… (lien de duel du chantier 5) ;
     * - technorizon://jeux/daily|duel|ranking|lots|radio, #duel=… accepté.
     * Tout le reste retombe sur l'accueil de la Game Zone.
     */
    private void readIntent(Intent intent) {
        target = TARGET_HOME;
        duelFragment = "";
        if (intent == null) return;
        String extra = intent.getStringExtra(KEY_TARGET);
        if (extra != null && isKnownTarget(extra)) target = extra;
        Uri data = intent.getData();
        if (data == null) return;
        String fragment = data.getFragment() == null ? "" : data.getFragment();
        if (fragment.length() < 600 && DUEL_FRAGMENT.matcher(fragment).matches()) {
            duelFragment = fragment;
            target = TARGET_DUEL;
        }
        if ("technorizon".equalsIgnoreCase(data.getScheme())
                && "jeux".equalsIgnoreCase(data.getHost())) {
            String segment = data.getLastPathSegment();
            if (segment != null && isKnownTarget(segment)) target = segment;
            return;
        }
        if (Station.isGamesPage(data)) {
            String jeu = data.getQueryParameter("jeu");
            if (jeu != null && isKnownTarget(jeu) && duelFragment.isEmpty()) target = jeu;
        }
    }

    private boolean isKnownTarget(String value) {
        if (TARGET_HOME.equals(value) || TARGET_RANKING.equals(value)) return true;
        for (String tab : TABS) if (tab.equals(value)) return true;
        return false;
    }

    private String address() {
        String url = Station.SITE + "jeux-musicaux.html";
        return duelFragment.isEmpty() ? url : url + "#" + duelFragment;
    }

    @SuppressWarnings("SetJavaScriptEnabled")
    private void configure(WebView view) {
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true); // Page jeux première partie de la station.
        settings.setDomStorageEnabled(true); // Profil, points, badges, code joueur.
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSupportMultipleWindows(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        CookieManager.getInstance().setAcceptThirdPartyCookies(view, false);
        view.setDownloadListener((url, userAgent, disposition, mime, length) -> {
            // Image de résultat et liens de partage : le navigateur ou
            // l'application choisie prend le relais, jamais de fichier local.
            if (url != null && (url.startsWith("https://") || url.startsWith("http://"))) {
                openExternal(Uri.parse(url));
            } else {
                Toast.makeText(this, R.string.games_share_hint, Toast.LENGTH_LONG).show();
            }
        });
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (Station.isStationPage(uri) || Station.isGamesPage(uri)) return false;
                if (!request.isForMainFrame()) return false;
                // Partages Facebook / Messenger / WhatsApp, dédicaces externes,
                // e-mail : ouverts dans l'application de l'utilisateur.
                openExternal(uri);
                return true;
            }
            @Override public void onPageFinished(WebView w, String url) {
                progress.setVisibility(View.GONE);
                if (url == null || !url.contains("jeux-musicaux.html")) return;
                applySkinAndTarget(w);
                syncProfile(w);
                // Champ de pseudo / code au-dessus du clavier, comme en 0.11.1.
                w.evaluateJavascript(
                        "document.addEventListener('focusin',function(e){"
                        + "var t=e.target;"
                        + "if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')){"
                        + "setTimeout(function(){t.scrollIntoView("
                        + "{block:'center',behavior:'smooth'});},350);}});",
                        null);
            }
            @Override public void onReceivedError(WebView w, WebResourceRequest request,
                                                  WebResourceError error) {
                if (request.isForMainFrame()) showError();
            }
            @Override public void onReceivedHttpError(WebView w, WebResourceRequest request,
                                                      WebResourceResponse error) {
                if (request.isForMainFrame()) showError();
            }
        });
    }

    /** Habillage Premium/Bose de l'application + onglet demandé. */
    private void applySkinAndTarget(WebView w) {
        String skin = Prefs.boseSkin(this) ? "bose" : "premium";
        StringBuilder js = new StringBuilder();
        js.append("try{localStorage.setItem('technorizon-games-theme','").append(skin).append("');")
          .append("document.documentElement.dataset.gamesTheme='").append(skin).append("';}catch(e){}");
        if (TARGET_RANKING.equals(target)) {
            js.append("document.getElementById('open-full-ranking')?.click();")
              .append("document.getElementById('full-ranking')?.scrollIntoView({block:'start'});");
        } else if (!TARGET_HOME.equals(target) && duelFragment.isEmpty()) {
            js.append("document.querySelector('.game-tab[data-game=\"").append(target)
              .append("\"]')?.click();")
              .append("document.getElementById('game-").append(target)
              .append("')?.scrollIntoView({block:'start'});");
        }
        w.evaluateJavascript(js.toString(), null);
    }

    /**
     * Code joueur du chantier 8 : si un code a été collé dans l'écran
     * Jeux, il est fusionné une fois dans le profil local de la page
     * (points et badges de l'appareil conservés), puis le profil relu
     * est gardé côté application pour l'affichage masqué. Le code ne
     * quitte jamais l'appareil, sauf joint aux envois de score comme
     * sur le site, où le serveur n'en conserve qu'une empreinte.
     */
    private void syncProfile(WebView w) {
        String pendingCode = Prefs.pendingPlayerCode(this);
        if (!profileImported && GameProfile.isValidCode(pendingCode)) {
            profileImported = true;
            String pendingName = Prefs.pendingPlayerName(this);
            String js = "(function(){try{"
                    + "var k='technorizon-games-v1';"
                    + "var p=JSON.parse(localStorage.getItem(k)||'{}');"
                    + "p.identity=p.identity||{};"
                    + "p.identity.code=" + jsString(pendingCode) + ";"
                    + (pendingName.isEmpty() ? "" : "p.name=" + jsString(pendingName) + ";")
                    + "localStorage.setItem(k,JSON.stringify(p));"
                    + "return 'ok';}catch(e){return 'err';}})()";
            w.evaluateJavascript(js, value -> {
                Prefs.clearPendingPlayer(this);
                Toast.makeText(this, R.string.games_profile_synced, Toast.LENGTH_LONG).show();
                load(false);
            });
            return;
        }
        String read = "(function(){try{"
                + "var p=JSON.parse(localStorage.getItem('technorizon-games-v1')||'{}');"
                + "return JSON.stringify({name:p.name||'',"
                + "code:(p.identity&&p.identity.code)||'',points:p.points||0});"
                + "}catch(e){return '{}';}})()";
        w.evaluateJavascript(read, value -> {
            if (value == null) return;
            try {
                org.json.JSONObject profile =
                        new org.json.JSONObject(new org.json.JSONTokener(value).nextValue().toString());
                String code = profile.optString("code", "");
                if (GameProfile.isValidCode(code)) {
                    Prefs.setPlayerProfile(this, profile.optString("name", ""), code);
                }
            } catch (Exception ignored) {
                // Profil illisible : la partie reste jouable, rien n'est perdu.
            }
        });
    }

    private static String jsString(String value) {
        return org.json.JSONObject.quote(value == null ? "" : value);
    }

    private void openExternal(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (Exception ignored) {
            Toast.makeText(this, R.string.external_blocked, Toast.LENGTH_SHORT).show();
        }
    }

    private void load(boolean offlineCache) {
        progress.setVisibility(View.VISIBLE);
        problem.setVisibility(View.GONE);
        web.setVisibility(View.VISIBLE);
        web.getSettings().setCacheMode(offlineCache
                ? WebSettings.LOAD_CACHE_ELSE_NETWORK : WebSettings.LOAD_DEFAULT);
        if (offlineCache) offlineTried = true;
        web.loadUrl(address());
    }

    private void showError() {
        progress.setVisibility(View.GONE);
        problem.setVisibility(View.VISIBLE);
        web.setVisibility(View.GONE);
        if (!offlineTried) {
            // Hors ligne partiel : une tentative sur le cache, sans boucle.
            offlineTried = true;
            load(true);
        }
    }

    private void goBackOrFinish() {
        if (web != null && web.canGoBack()) web.goBack();
        else finish();
    }

    @SuppressLint("GestureBackNavigation")
    @Override public void onBackPressed() {
        goBackOrFinish();
    }

    @Override protected void onPause() {
        // Les extraits et le mini-lecteur de la page se taisent quand on
        // quitte l'écran ; le direct natif, lui, continue via son service.
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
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
