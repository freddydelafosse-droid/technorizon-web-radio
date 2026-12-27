package fr.technorizon.radio;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/** Historique (0.9.0, un seul écran) : en-tête fixe, favoris et titres récents
 *  dans deux zones internes défilantes, aucun défilement de page entière. */
public final class HistoryActivity extends Activity {
    private LinearLayout favouritesBox;
    private LinearLayout recentBox;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private boolean alive = true;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Prefs.applyUi(this);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Ui.BACK);
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        Ui.applyRootInsets(root, body, 16, 8, 8);
        root.addView(body, new LinearLayout.LayoutParams(-1, 0, 1f));

        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(android.view.Gravity.CENTER_VERTICAL);
        Button back = Ui.button(this, R.string.back, false);
        back.setText("‹");
        back.setTextSize(22 * Prefs.textScale(this) * Ui.scale());
        back.setContentDescription(getString(R.string.back));
        back.setOnClickListener(v -> finish());
        head.addView(back, new LinearLayout.LayoutParams(Ui.dp(this, 52), Ui.dp(this, 52)));
        TextView title = Ui.text(this, getString(R.string.history_title), 24, Ui.WHITE, true);
        title.setMaxLines(1);
        title.setEllipsize(android.text.TextUtils.TruncateAt.END);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(0, -2, 1f);
        titleLp.setMarginStart(Ui.dp(this, 10));
        head.addView(title, titleLp);
        Ui.add(body, head, 0);

        Ui.add(body, Ui.text(this, getString(R.string.favourites), 16, Ui.ACCENT, true), 10);
        favouritesBox = new LinearLayout(this);
        favouritesBox.setOrientation(LinearLayout.VERTICAL);
        ScrollView favouritesScroll = new ScrollView(this);
        favouritesScroll.setFillViewport(true);
        favouritesScroll.addView(favouritesBox, new ScrollView.LayoutParams(-1, -2));
        Ui.addWeighted(body, favouritesScroll, 5, 1f);

        Ui.add(body, Ui.text(this, getString(R.string.recent_tracks), 16, Ui.ACCENT, true), 10);
        recentBox = new LinearLayout(this);
        recentBox.setOrientation(LinearLayout.VERTICAL);
        ScrollView recentScroll = new ScrollView(this);
        recentScroll.setFillViewport(true);
        recentScroll.addView(recentBox, new ScrollView.LayoutParams(-1, -2));
        Ui.addWeighted(body, recentScroll, 5, 2.2f);

        root.addView(Ui.bottomNav(this, Ui.TAB_MORE));
        setContentView(root);
        if (cachedHistory != null) {
            lastHistory = cachedHistory;
            loadingHistory = false;
            render(cachedHistory, false);
        } else {
            render(null, true);
        }
        if (System.currentTimeMillis() - cachedAt > 120_000L) fetch();
    }

    private void render(JSONArray history, boolean loading) {
        favouritesBox.removeAllViews();
        recentBox.removeAllViews();
        List<String> favourites = Prefs.favourites(this);
        if (favourites.isEmpty()) {
            Ui.add(favouritesBox, Ui.text(this, getString(R.string.no_favourites),
                    13, Ui.SOFT, false), 4);
        } else {
            for (String track : favourites) Ui.add(favouritesBox, trackCard(track, true), 6);
        }
        if (loading) {
            Ui.add(recentBox, Ui.text(this, getString(R.string.history_loading),
                    13, Ui.SOFT, false), 4);
        } else if (history == null || history.length() == 0) {
            // Repli simple et honnête : l'historique gardé sur cet appareil.
            java.util.List<String> local = Prefs.localHistory(this);
            if (local.isEmpty()) {
                Ui.add(recentBox, Ui.text(this, getString(R.string.history_error),
                        13, Ui.SOFT, false), 4);
            } else {
                Ui.add(recentBox, Ui.text(this, getString(R.string.history_local_note),
                        12, Ui.SOFT, false), 4);
                for (String track : local) {
                    Ui.add(recentBox, trackCard(track, Prefs.isFavourite(this, track)), 6);
                }
            }
        } else {
            for (int i = 0; i < history.length(); i++) {
                JSONObject song = history.optJSONObject(i);
                if (song == null) continue;
                JSONObject s = song.optJSONObject("song");
                if (s == null) continue;
                String artist = s.optString("artist").trim();
                String title = s.optString("title").trim();
                if (title.isEmpty()) continue;
                String label = artist.isEmpty() ? title : artist + " — " + title;
                Ui.add(recentBox, trackCard(label, Prefs.isFavourite(this, label)), 6);
            }
        }
    }

    private LinearLayout trackCard(String track, boolean favourite) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(android.view.Gravity.CENTER_VERTICAL);
        int p = Ui.dp(this, 10);
        row.setPadding(p, Ui.dp(this, 7), p, Ui.dp(this, 7));
        row.setBackground(Ui.gradient(this, Ui.PANEL_HIGH, Ui.PANEL, 20, favourite ? Ui.ACCENT : Ui.STROKE));
        TextView label = Ui.text(this, track, 14, Ui.WHITE, false);
        label.setMaxLines(2);
        label.setEllipsize(android.text.TextUtils.TruncateAt.END);
        row.addView(label, new LinearLayout.LayoutParams(0, -2, 1f));
        // Demander ce titre en un toucher, prérempli, sans envoi automatique.
        Button request = Ui.button(this, R.string.request_this, false);
        request.setText("♪");
        request.setContentDescription(getString(R.string.request_this));
        request.setMinHeight(Ui.dp(this, 48));
        request.setOnClickListener(v -> Ui.go(this, new Intent(this, SectionActivity.class)
                .putExtra(SectionActivity.KEY_SECTION, Station.Section.DEDICATIONS.name())
                .putExtra(SectionActivity.KEY_REQUEST_TRACK, track)));
        LinearLayout.LayoutParams requestLp =
                new LinearLayout.LayoutParams(Ui.dp(this, 52), Ui.dp(this, 48));
        requestLp.setMarginStart(Ui.dp(this, 8));
        row.addView(request, requestLp);
        Button heart = Ui.button(this, favourite ? R.string.favourite_remove : R.string.favourite_add, false);
        heart.setText(favourite ? "♥" : "♡");
        heart.setContentDescription(getString(
                favourite ? R.string.favourite_remove : R.string.favourite_add));
        heart.setOnClickListener(v -> {
            Prefs.toggleFavourite(this, track);
            render(lastHistory, lastHistory == null && loadingHistory);
        });
        heart.setMinHeight(Ui.dp(this, 48));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(Ui.dp(this, 52), Ui.dp(this, 48));
        lp.setMarginStart(Ui.dp(this, 8));
        row.addView(heart, lp);
        // Deux actions par ligne : demander ce titre (♪) et favori (♥).
        return row;
    }

    private JSONArray lastHistory;
    private boolean loadingHistory = true;
    private static JSONArray cachedHistory;
    private static long cachedAt;

    private void fetch() {
        io.execute(() -> {
            JSONArray history = null;
            try {
                HttpURLConnection conn = (HttpURLConnection) new URL(
                        "https://radio.technorizon.fr/api/nowplaying/technorizon").openConnection();
                conn.setConnectTimeout(6000);
                conn.setReadTimeout(6000);
                conn.setRequestProperty("Accept", "application/json");
                StringBuilder out = new StringBuilder();
                try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                        conn.getInputStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) out.append(line);
                }
                history = new JSONObject(out.toString()).optJSONArray("song_history");
            } catch (Exception ignored) {}
            JSONArray result = history;
            handler.post(() -> {
                if (!alive) return;
                if (result != null) { cachedHistory = result; cachedAt = System.currentTimeMillis(); }
                lastHistory = result != null ? result : cachedHistory;
                loadingHistory = false;
                render(lastHistory, false);
            });
        });
    }

    @Override protected void onDestroy() {
        alive = false;
        io.shutdownNow();
        super.onDestroy();
    }
}
