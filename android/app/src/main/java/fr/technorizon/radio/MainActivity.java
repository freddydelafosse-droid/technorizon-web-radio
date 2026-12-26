package fr.technorizon.radio;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.annotation.OptIn;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;
import com.google.common.util.concurrent.ListenableFuture;
import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.Reader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/**
 * Écran Direct (0.9.0, un seul écran, skins premium/Bose du site) : le lecteur est condensé dans la carte
 * « titre en cours » — pochette, titre/artiste/titre suivant (API AzuraCast
 * réelle) et bouton lecture/pause rond du skin du site (cyan pâle premium, argent Bose) sur la droite de la carte.
 * Skins du site : premium graphite/platine (fond #080a0e, cartes
 * #1b1f26 vers #0a0c11, accent #a3d8df, texte #edf1f5) ou Bose noir
 * mat (fond #020203, cartes #151516 vers #040405, argent #dedfe0).
 * Sans doublon (0.11.0) : un seul chemin par fonction. La navigation basse
 * est le seul accès aux cinq pages ; le Direct garde le lecteur, les titres
 * à la demande (seul accès dédicaces), le condensé Infos·Météo en lecture
 * seule, Partager, le bandeau des émissions en affichage seul et Jaya.
 * Aucun défilement de page : chaque bloc prend une part pondérée de la
 * hauteur restante, tout est visible d'un coup dans l'écran du téléphone.
 */
@OptIn(markerClass = UnstableApi.class)
public final class MainActivity extends Activity {
    private static final String NOW_PLAYING_URL =
            "https://radio.technorizon.fr/api/nowplaying/technorizon";
    private static final long REFRESH_MS = 25_000L;
    private static final DateTimeFormatter CLOCK =
            DateTimeFormatter.ofPattern("HH:mm", Locale.ROOT);

    private Button play;
    private TextView status;
    private ImageView artwork;
    private TextView trackTitle;
    private TextView trackArtist;
    private TextView nextTrack;
        private TextView showsBanner;
    private TextView weatherLine;
    private TextView newsLine;
    private int tickCount;
    private String lastArtUrl = "";
    private String lastBannerText = "";
    private List<ProgrammeSchedule.Entry> cachedEntries;
    private LocalDate cachedEntriesDay;
    private Button favourite;
    private String currentTrack = "";
    private String uiSignature;
    private ListenableFuture<MediaController> pending;
    private MediaController controller;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newFixedThreadPool(2);
    private boolean visible;
    private final Runnable ticker = new Runnable() {
        @Override public void run() {
            if (!visible) return;
            fetchNowPlaying();
            updateProgramme();
            if (tickCount++ % 12 == 0) fetchWeatherAndNews();
            handler.postDelayed(this, REFRESH_MS);
        }
    };
    private final Player.Listener listener = new Player.Listener() {
        @OptIn(markerClass = UnstableApi.class)
        @Override public void onEvents(Player player, Player.Events events) { refresh(); }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Prefs.applyUi(this);
        uiSignature = Prefs.uiSignature(this);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Ui.BACK);
        // Page fixe d'un seul écran : pas de ScrollView, blocs pondérés.
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setGravity(Gravity.CENTER_HORIZONTAL);
        Ui.applyRootInsets(root, body, 16, 2, 6);
        root.addView(body, new LinearLayout.LayoutParams(-1, 0, 1f));

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.logo_officiel);
        logo.setAdjustViewBounds(true);
        logo.setContentDescription(getString(R.string.app_name));
        LinearLayout.LayoutParams logoLp = new LinearLayout.LayoutParams(Ui.dp(this, 128), -2);
        logoLp.topMargin = Ui.dp(this, 0);
        body.addView(logo, logoLp);
        // Le slogan « La musique sans frontières » est intégré au logo officiel.
        TextView badge = Ui.text(this, "●  " + getString(R.string.live_badge), 11, Ui.ACCENT_LIGHT, true);
        badge.setLetterSpacing(.14f);
        badge.setPadding(Ui.dp(this, 10), Ui.dp(this, 3), Ui.dp(this, 10), Ui.dp(this, 3));
        badge.setBackground(Ui.bg(this, Ui.ACTIVE, 999, Ui.ACCENT_DEEP));
        Ui.add(body, badge, 4);

        // --- Lecteur condensé dans la carte titre en cours (lecture/pause à droite) ---
        // Parts pondérées : la somme remplit exactement la hauteur restante.
        Ui.addWeighted(body, nowPlayingCard(), 6, 2.6f);
        Ui.addWeighted(body, requestsCard(), 6, 1f);
        Ui.addWeighted(body, dailyCard(), 6, 1.7f);
        Ui.addWeighted(body, shareButton(), 6, 0.75f);

        root.addView(showsBanner());
        root.addView(jayaBar());
        root.addView(Ui.bottomNav(this, Ui.TAB_LIVE));
        setContentView(root);
        updateProgramme();
        refresh();
    }

    /** Carte condensée premium : pochette + titre en cours + lecture/pause à droite. */
    private LinearLayout nowPlayingCard() {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        int p = Ui.dp(this, 11);
        card.setPadding(p, Ui.dp(this, 8), p, Ui.dp(this, 7));
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setBackground(Ui.gradient(this, Ui.PANEL_HIGH, Ui.PANEL, 24, Ui.ACCENT_DEEP));

        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);

        artwork = new ImageView(this);
        artwork.setImageResource(R.drawable.logo_officiel);
        artwork.setScaleType(ImageView.ScaleType.CENTER_CROP);
        artwork.setContentDescription(getString(R.string.now_track));
        artwork.setBackground(Ui.bg(this, Ui.BACK, 14, Ui.ACCENT_DEEP));
        artwork.setClipToOutline(true);
        row.addView(artwork, new LinearLayout.LayoutParams(Ui.dp(this, 56), Ui.dp(this, 56)));

        LinearLayout texts = new LinearLayout(this);
        texts.setOrientation(LinearLayout.VERTICAL);
        TextView label = Ui.text(this, getString(R.string.now_track), 11, Ui.ACCENT, true);
        label.setLetterSpacing(.14f);
        Ui.add(texts, label, 0);
        trackTitle = Ui.text(this, getString(R.string.track_loading), 16, Ui.WHITE, true);
        trackTitle.setMaxLines(2);
        trackTitle.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        Ui.add(texts, trackTitle, 2);
        trackArtist = Ui.text(this, "", 13, Ui.ACCENT_LIGHT, false);
        trackArtist.setMaxLines(1);
        Ui.add(texts, trackArtist, 1);
        nextTrack = Ui.text(this, "", 11, Ui.SOFT, false);
        nextTrack.setMaxLines(1);
        Ui.add(texts, nextTrack, 3);
        LinearLayout.LayoutParams tp = new LinearLayout.LayoutParams(0, -2, 1f);
        tp.setMarginStart(Ui.dp(this, 12));
        row.addView(texts, tp);

        // Colonne droite : lecture/pause rond cyan (fonction principale), favori dessous.
        LinearLayout controls = new LinearLayout(this);
        controls.setOrientation(LinearLayout.VERTICAL);
        controls.setGravity(Gravity.CENTER_HORIZONTAL);
        play = Ui.button(this, R.string.play, true);
        play.setText("▶");
        play.setTextSize(24 * Prefs.textScale(this));
        play.setContentDescription(getString(R.string.play));
        play.setMinHeight(0);
        play.setPadding(0, 0, 0, 0);
        play.setBackground(new android.graphics.drawable.RippleDrawable(
                android.content.res.ColorStateList.valueOf(0x33000000),
                Ui.gradient(this, Ui.ACCENT_LIGHT, Ui.ACCENT, 999, Ui.ACCENT_DEEP), null));
        play.setOnClickListener(v -> toggle());
        controls.addView(play, new LinearLayout.LayoutParams(Ui.dp(this, 54), Ui.dp(this, 54)));
        favourite = Ui.button(this, R.string.favourite_add, false);
        favourite.setText("♡");
        favourite.setTextSize(17 * Prefs.textScale(this));
        favourite.setMinHeight(0);
        favourite.setPadding(0, Ui.dp(this, 2), 0, Ui.dp(this, 2));
        favourite.setContentDescription(getString(R.string.favourite_add));
        favourite.setOnClickListener(v -> {
            Prefs.toggleFavourite(this, currentTrack);
            refreshFavourite();
        });
        LinearLayout.LayoutParams fp = new LinearLayout.LayoutParams(Ui.dp(this, 54), Ui.dp(this, 42));
        fp.topMargin = Ui.dp(this, 4);
        controls.addView(favourite, fp);
        LinearLayout.LayoutParams cp = new LinearLayout.LayoutParams(-2, -2);
        cp.setMarginStart(Ui.dp(this, 10));
        row.addView(controls, cp);
        card.addView(row, new LinearLayout.LayoutParams(-1, -2));

        // Ligne d'état du lecteur, intégrée à la carte.
        LinearLayout foot = new LinearLayout(this);
        foot.setOrientation(LinearLayout.HORIZONTAL);
        foot.setGravity(Gravity.CENTER_VERTICAL);
        status = Ui.text(this, "", 12, Ui.SOFT, false);
        status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        status.setMaxLines(1);
        foot.addView(status, new LinearLayout.LayoutParams(0, -2, 1f));
        TextView genres = Ui.text(this, getString(R.string.genres), 10, Ui.CYAN, true);
        genres.setLetterSpacing(.04f);
        genres.setMaxLines(1);
        foot.addView(genres, new LinearLayout.LayoutParams(-2, -2));
        LinearLayout.LayoutParams footLp = new LinearLayout.LayoutParams(-1, -2);
        footLp.topMargin = Ui.dp(this, 5);
        card.addView(foot, footLp);
        return card;
    }


    /** Partager la station : seule action de ce type, grande zone tactile. */
    private Button shareButton() {
        Button share = Ui.button(this, R.string.share, false);
        share.setTextSize(16 * Prefs.textScale(this));
        share.setOnClickListener(v -> shareStation());
        return share;
    }

    /** Titres à la demande, promus dans la place libérée par la condensation. */
    private LinearLayout requestsCard() {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.HORIZONTAL);
        card.setGravity(Gravity.CENTER_VERTICAL);
        int h = Ui.dp(this, 14), v = Ui.dp(this, 8);
        card.setPadding(h, v, h, v);
        card.setBackground(Ui.gradient(this, Ui.ACTIVE, Ui.PANEL, 18, Ui.ACCENT));
        card.setClickable(true);
        card.setFocusable(true);
        card.setOnClickListener(view -> openSection(Station.Section.DEDICATIONS));
        LinearLayout texts = new LinearLayout(this);
        texts.setOrientation(LinearLayout.VERTICAL);
        TextView requestTitle = Ui.text(this, "♪  " + getString(R.string.requests), 16, Ui.WHITE, true);
        requestTitle.setMaxLines(1);
        Ui.add(texts, requestTitle, 0);
        TextView requestDetail = Ui.text(this, getString(R.string.requests_detail), 12, Ui.SOFT, false);
        requestDetail.setMaxLines(1);
        requestDetail.setEllipsize(android.text.TextUtils.TruncateAt.END);
        Ui.add(texts, requestDetail, 2);
        card.addView(texts, new LinearLayout.LayoutParams(0, -2, 1f));
        card.addView(Ui.text(this, "›", 26, Ui.ACCENT, true),
                new LinearLayout.LayoutParams(-2, -2));
        return card;
    }




    /** Condensé réel météo Yerville / dernier titre d'infos, en lecture seule :
     *  l'accès à la page dédiée se fait uniquement par l'onglet Infos. */
    private LinearLayout dailyCard() {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        int h = Ui.dp(this, 14), v = Ui.dp(this, 9);
        card.setPadding(h, v, h, v);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setBackground(Ui.gradient(this, Ui.ACTIVE, Ui.PANEL, 18, Ui.ACCENT));
        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(Gravity.CENTER_VERTICAL);
        Ui.add(head, Ui.text(this, getString(R.string.daily_title), 16, Ui.WHITE, true), 0);
        Ui.add(card, head, 0);
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        weatherLine = miniColumn(row, getString(R.string.weather_yerville),
                getString(R.string.weather_loading));
        newsLine = miniColumn(row, getString(R.string.news_headline),
                getString(R.string.news_loading));
        LinearLayout.LayoutParams rp = new LinearLayout.LayoutParams(-1, -2);
        rp.topMargin = Ui.dp(this, 7);
        card.addView(row, rp);
        return card;
    }

    private TextView miniColumn(LinearLayout row, String title, String detail) {
        LinearLayout column = new LinearLayout(this);
        column.setOrientation(LinearLayout.VERTICAL);
        TextView miniLabel = Ui.text(this, title, 11, Ui.ACCENT, true);
        miniLabel.setLetterSpacing(.12f);
        Ui.add(column, miniLabel, 0);
        TextView line = Ui.text(this, detail, 12, Ui.WHITE, false);
        line.setMaxLines(2);
        line.setEllipsize(android.text.TextUtils.TruncateAt.END);
        Ui.add(column, line, 3);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
        if (row.getChildCount() != 0) lp.setMarginStart(Ui.dp(this, 12));
        row.addView(column, lp);
        return line;
    }

    private void fetchWeatherAndNews() {
        io.execute(() -> {
            String weather = null;
            String news = null;
            try {
                JSONObject d = new JSONObject(httpGet(
                        "https://api.open-meteo.com/v1/forecast?latitude=49.6684&longitude=0.8955"
                        + "&current=temperature_2m,weather_code,wind_speed_10m"
                        + "&daily=temperature_2m_max,temperature_2m_min"
                        + "&timezone=Europe%2FParis&forecast_days=1"));
                JSONObject cur = d.getJSONObject("current");
                JSONObject daily = d.getJSONObject("daily");
                weather = Math.round(cur.getDouble("temperature_2m")) + " °C · "
                        + weatherIcon(cur.optInt("weather_code")) + "\n"
                        + Math.round(daily.getJSONArray("temperature_2m_min").getDouble(0)) + "° / "
                        + Math.round(daily.getJSONArray("temperature_2m_max").getDouble(0)) + "° · "
                        + Math.round(cur.optDouble("wind_speed_10m")) + " km/h";
            } catch (Exception ignored) {}
            try {
                JSONObject d = new JSONObject(httpGet(
                        "https://www.technorizon.fr/api/news?country=fr"));
                org.json.JSONArray items = d.optJSONArray("items");
                if (items != null && items.length() > 0) {
                    news = items.getJSONObject(0).optString("title").trim();
                }
            } catch (Exception ignored) {}
            String w = weather, n = news;
            handler.post(() -> {
                if (!visible) return;
                if (w != null && !w.isEmpty()) weatherLine.setText(w);
                if (n != null && !n.isEmpty()) newsLine.setText(n);
            });
        });
    }

    private String weatherIcon(int code) {
        if (code == 0) return "☀";
        if (code <= 2) return "⛅";
        if (code == 3 || code == 45 || code == 48) return "☁";
        if (code >= 71 && code <= 86) return "❄";
        if (code >= 95) return "⛈";
        return "🌧";
    }

    /**
     * Bandeau dynamique défilant des émissions, en bas de la page Direct,
     * juste au-dessus de Jaya : émission en cours et émissions à venir
     * (grille embarquée, heure de Paris), couleurs premium du site.
     * Affichage seul : l'accès Programmes se fait par la navigation basse.
     * Le texte défile en boucle (marquee) et se rafraîchit avec le ticker.
     */
    private LinearLayout showsBanner() {
        LinearLayout banner = new LinearLayout(this);
        banner.setOrientation(LinearLayout.HORIZONTAL);
        banner.setGravity(Gravity.CENTER_VERTICAL);
        banner.setBackground(Ui.gradient(this, Ui.ACCENT_LIGHT, Ui.CYAN, 0, Ui.ACCENT_DEEP));
        int hp = Ui.dp(this, 14), vp = Ui.dp(this, 5);
        banner.setPadding(hp, vp, hp, vp);
        banner.setContentDescription(getString(R.string.tab_programmes));
        banner.addView(Ui.text(this, "●", 13, Ui.INK, true));
        showsBanner = Ui.text(this, getString(R.string.programme_none), 15, Ui.INK, true);
        showsBanner.setSingleLine(true);
        showsBanner.setEllipsize(android.text.TextUtils.TruncateAt.MARQUEE);
        showsBanner.setMarqueeRepeatLimit(-1);
        showsBanner.setHorizontallyScrolling(true);
        showsBanner.setSelected(true);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
        lp.setMarginStart(Ui.dp(this, 10));
        banner.addView(showsBanner, lp);
        return banner;
    }

    private LinearLayout jayaBar() {
        LinearLayout jayaRow = new LinearLayout(this);
        jayaRow.setOrientation(LinearLayout.HORIZONTAL);
        jayaRow.setGravity(Gravity.CENTER_VERTICAL);
        jayaRow.setBackgroundColor(Ui.NAV_BACK);
        int jp = Ui.dp(this, 5);
        jayaRow.setPadding(jp, jp, jp, jp);
        ImageView jaya = new ImageView(this);
        jaya.setImageResource(R.drawable.jaya);
        jaya.setScaleType(ImageView.ScaleType.CENTER_CROP);
        jaya.setContentDescription(getString(R.string.jaya_name));
        jayaRow.addView(jaya, new LinearLayout.LayoutParams(Ui.dp(this, 34), Ui.dp(this, 34)));
        LinearLayout jayaText = new LinearLayout(this);
        jayaText.setOrientation(LinearLayout.VERTICAL);
        Ui.add(jayaText, Ui.text(this, getString(R.string.jaya_name), 14, Ui.MAGENTA, true), 0);
        Ui.add(jayaText, Ui.text(this, getString(R.string.jaya_tagline), 12, Ui.SOFT, false), 1);
        LinearLayout.LayoutParams jt = new LinearLayout.LayoutParams(0, -2, 1f);
        jt.setMarginStart(Ui.dp(this, 10));
        jayaRow.addView(jayaText, jt);
        return jayaRow;
    }

    private void openSection(Station.Section section) {
        Ui.go(this, new Intent(this, SectionActivity.class)
                .putExtra(SectionActivity.KEY_SECTION, section.name()));
    }

    private void shareStation() {
        Intent send = new Intent(Intent.ACTION_SEND);
        send.setType("text/plain");
        send.putExtra(Intent.EXTRA_TEXT, getString(R.string.share_text));
        startActivity(Intent.createChooser(send, getString(R.string.share)));
    }


    // --- Titre en cours via l'API AzuraCast publique de la station ---
    private void fetchNowPlaying() {
        io.execute(() -> {
            try {
                JSONObject data = new JSONObject(httpGet(NOW_PLAYING_URL));
                JSONObject song = data.getJSONObject("now_playing").getJSONObject("song");
                String title = song.optString("title").trim();
                String artist = song.optString("artist").trim();
                String art = song.optString("art").trim();
                String next = "";
                JSONObject nextSong = data.optJSONObject("playing_next");
                if (nextSong != null && nextSong.optJSONObject("song") != null) {
                    JSONObject ns = nextSong.getJSONObject("song");
                    next = (ns.optString("artist").trim() + " — " + ns.optString("title").trim()).trim();
                }
                Bitmap cover = art.equals(lastArtUrl) ? null : loadArtwork(art);
                if (cover != null) lastArtUrl = art;
                String nextLabel = next;
                handler.post(() -> {
                    if (!visible) return;
                    if (!title.isEmpty()) trackTitle.setText(title);
                    currentTrack = artist.isEmpty() ? title : artist + " — " + title;
                    refreshFavourite();
                    trackArtist.setText(artist);
                    nextTrack.setText(nextLabel.isEmpty() ? ""
                            : getString(R.string.next_track, nextLabel));
                    if (cover != null) artwork.setImageBitmap(cover);
                });
            } catch (Exception ignored) {
                // Hors ligne ou API muette : on garde le dernier titre affiché,
                // ou le repli station + slogan posé par refresh().
            }
        });
    }

    private Bitmap loadArtwork(String art) {
        try {
            URL url = new URL(art);
            if (!"https".equalsIgnoreCase(url.getProtocol())
                    || !"radio.technorizon.fr".equalsIgnoreCase(url.getHost())) return null;
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(6000);
            conn.setReadTimeout(6000);
            try (InputStream in = conn.getInputStream()) {
                Bitmap bmp = BitmapFactory.decodeStream(in);
                if (bmp == null) return null;
                int size = Ui.dp(this, 152);
                return Bitmap.createScaledBitmap(bmp, size, size, true);
            }
        } catch (Exception e) {
            return null;
        }
    }

    private String httpGet(String address) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(address).openConnection();
        conn.setConnectTimeout(6000);
        conn.setReadTimeout(6000);
        conn.setRequestProperty("Accept", "application/json");
        StringBuilder out = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) out.append(line);
        }
        return out.toString();
    }

    // --- Émission en cours / à suivre depuis la grille embarquée ---
    // Grille lue une fois par jour et gardée en mémoire : le ticker de 25 s
    // ne relit plus le fichier sur le fil principal, et le bandeau ne
    // redémarre son défilement que si son texte change vraiment.
    private void updateProgramme() {
        try {
            LocalDate today = LocalDate.now(ProgrammeSchedule.PARIS);
            if (cachedEntries == null || !today.equals(cachedEntriesDay)) {
                try (Reader source = new InputStreamReader(
                        getAssets().open("programmes.txt"), StandardCharsets.UTF_8)) {
                    cachedEntries = ProgrammeSchedule.from(source)
                            .between(today.minusDays(1), 3);
                }
                cachedEntriesDay = today;
            }
            ZonedDateTime now = ZonedDateTime.now(ProgrammeSchedule.PARIS);
            ProgrammeSchedule.Entry current = null;
            int shown = 0;
            StringBuilder banner = new StringBuilder();
            banner.append(getString(R.string.tab_programmes).toUpperCase(Locale.ROOT));
            for (ProgrammeSchedule.Entry e : cachedEntries) {
                if (!now.isBefore(e.startsAt) && now.isBefore(e.endsAt)) current = e;
            }
            if (current != null) {
                banner.append("  ◆  ").append(getString(R.string.now_on_air))
                        .append(" · ").append(CLOCK.format(current.startsAt))
                        .append(" – ").append(CLOCK.format(current.endsAt))
                        .append(" · ").append(current.title);
            }
            for (ProgrammeSchedule.Entry e : cachedEntries) {
                if (e.startsAt.isAfter(now) && shown < 6) {
                    banner.append("  ◆  ")
                            .append(getString(R.string.programme_next,
                                    CLOCK.format(e.startsAt) + " · " + e.title));
                    shown++;
                }
            }
            if (current == null && shown == 0) {
                banner.append("  ◆  ").append(getString(R.string.programme_none));
            }
            banner.append("  ◆  ");
            setBannerText(banner.toString());
        } catch (Exception ignored) {
            setBannerText(getString(R.string.tab_programmes)
                    + "  ◆  " + getString(R.string.programme_none) + "  ◆  ");
        }
    }

    private void setBannerText(String text) {
        if (showsBanner == null || text.equals(lastBannerText)) return;
        lastBannerText = text;
        showsBanner.setText(text);
        showsBanner.setSelected(true);
    }

    private void refreshFavourite() {
        if (favourite == null) return;
        boolean fav = Prefs.isFavourite(this, currentTrack);
        favourite.setText(fav ? "♥" : "♡");
        favourite.setContentDescription(getString(
                fav ? R.string.favourite_remove : R.string.favourite_add));
        if (fav) Ui.decorate(favourite, Ui.ACTIVE, Ui.MAGENTA, Ui.MAGENTA);
        else Ui.decorate(favourite, Ui.PANEL, Ui.WHITE, Ui.STROKE);
    }

    @Override protected void onResume() {
        super.onResume();
        if (uiSignature != null && !uiSignature.equals(Prefs.uiSignature(this))) recreate();
    }

    @Override protected void onStart() {
        super.onStart();
        visible = true;
        connect();
        handler.removeCallbacks(ticker);
        handler.post(ticker);
    }

    @OptIn(markerClass = UnstableApi.class)
    private void connect() {
        if (pending != null) return;
        SessionToken token = new SessionToken(this, new ComponentName(this, RadioService.class));
        ListenableFuture<MediaController> attempt = new MediaController.Builder(this, token).buildAsync();
        pending = attempt;
        refresh();
        attempt.addListener(() -> onControllerReady(attempt),
                command -> new Handler(getMainLooper()).post(command));
    }

    @OptIn(markerClass = UnstableApi.class)
    private void onControllerReady(ListenableFuture<MediaController> attempt) {
        if (pending != attempt) return;
        try {
            controller = attempt.get();
            controller.addListener(listener);
        } catch (ExecutionException | java.util.concurrent.CancellationException ignored) {
            pending = null;
        } catch (InterruptedException ignored) {
            Thread.currentThread().interrupt();
            pending = null;
        }
        refresh();
    }

    @OptIn(markerClass = UnstableApi.class)
    @Override protected void onStop() {
        visible = false;
        handler.removeCallbacks(ticker);
        if (controller != null) controller.removeListener(listener);
        if (pending != null) MediaController.releaseFuture(pending);
        controller = null;
        pending = null;
        super.onStop();
    }

    @Override protected void onDestroy() {
        io.shutdownNow();
        super.onDestroy();
    }

    @OptIn(markerClass = UnstableApi.class)
    private void toggle() {
        if (controller == null) { connect(); return; }
        if (controller.getPlayWhenReady() && controller.getPlayerError() == null
                && controller.getPlaybackState() != Player.STATE_ENDED) {
            controller.pause();
        } else {
            if (controller.getPlaybackState() == Player.STATE_ENDED) {
                controller.stop();
                controller.prepare();
            } else if (controller.getPlaybackState() == Player.STATE_IDLE) {
                controller.prepare();
            }
            controller.play();
        }
        refresh();
    }

    @OptIn(markerClass = UnstableApi.class)
    private void refresh() {
        boolean active = controller != null && controller.isPlaying();
        play.setEnabled(controller != null || pending == null);
        int label = R.string.play;
        int detail = R.string.ready;
        if (controller == null) {
            label = R.string.retry;
            detail = pending == null ? R.string.player_error : R.string.connecting;
        } else if (controller.getPlayerError() != null || controller.getPlaybackState() == Player.STATE_ENDED) {
            label = R.string.retry;
            detail = R.string.unavailable;
        } else if (active) {
            label = R.string.pause; detail = R.string.playing;
        } else if (controller.getPlayWhenReady()) {
            label = R.string.cancel_play; detail = R.string.buffering;
        } else if (controller.getPlaybackState() != Player.STATE_IDLE) {
            detail = R.string.paused;
        }
        play.setText(label == R.string.pause ? "❚❚"
                : label == R.string.retry ? "↻"
                : label == R.string.cancel_play ? "…" : "▶");
        play.setContentDescription(getString(label));
        status.setText(detail);
    }
}
