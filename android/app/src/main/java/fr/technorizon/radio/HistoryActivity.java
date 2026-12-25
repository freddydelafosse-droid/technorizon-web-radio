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

/** Historique réel (API AzuraCast song_history) + favoris locaux. */
public final class HistoryActivity extends Activity {
    private LinearLayout body;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private boolean alive = true;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Prefs.applyUi(this);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Ui.BACK);
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        Ui.applyInsets(body, 19, 14, 24);
        scroll.addView(body, new ScrollView.LayoutParams(-1, -2));
        root.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1f));
        root.addView(Ui.bottomNav(this, Ui.TAB_MORE));
        setContentView(root);
        render(null, true);
        fetch();
    }

    private void render(JSONArray history, boolean loading) {
        body.removeAllViews();
        Button back = Ui.button(this, R.string.back, false);
        back.setOnClickListener(v -> finish());
        Ui.add(body, back, 0);
        Ui.add(body, Ui.text(this, getString(R.string.history_title), 28, Ui.WHITE, true), 10);

        Ui.add(body, Ui.text(this, getString(R.string.favourites), 18, Ui.GOLD, true), 18);
        List<String> favourites = Prefs.favourites(this);
        if (favourites.isEmpty()) {
            Ui.add(body, Ui.text(this, getString(R.string.no_favourites), 14, Ui.SOFT, false), 6);
        } else {
            for (String track : favourites) Ui.add(body, trackCard(track, true), 8);
        }

        Ui.add(body, Ui.text(this, getString(R.string.recent_tracks), 18, Ui.GOLD, true), 22);
        if (loading) {
            Ui.add(body, Ui.text(this, getString(R.string.history_loading), 14, Ui.SOFT, false), 6);
        } else if (history == null || history.length() == 0) {
            Ui.add(body, Ui.text(this, getString(R.string.history_error), 14, Ui.SOFT, false), 6);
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
                Ui.add(body, trackCard(label, Prefs.isFavourite(this, label)), 8);
            }
        }
    }

    private LinearLayout trackCard(String track, boolean favourite) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(android.view.Gravity.CENTER_VERTICAL);
        int p = Ui.dp(this, 12);
        row.setPadding(p, p, p, p);
        row.setBackground(Ui.gradient(this, Ui.PANEL_HIGH, Ui.PANEL, 20, favourite ? Ui.GOLD : Ui.STROKE));
        TextView label = Ui.text(this, track, 15, Ui.WHITE, false);
        row.addView(label, new LinearLayout.LayoutParams(0, -2, 1f));
        Button heart = Ui.button(this, favourite ? R.string.favourite_remove : R.string.favourite_add, false);
        heart.setText(favourite ? "♥" : "♡");
        heart.setContentDescription(getString(
                favourite ? R.string.favourite_remove : R.string.favourite_add));
        heart.setOnClickListener(v -> {
            Prefs.toggleFavourite(this, track);
            render(lastHistory, lastHistory == null && loadingHistory);
        });
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2);
        lp.setMarginStart(Ui.dp(this, 8));
        row.addView(heart, lp);
        row.setClickable(true);
        row.setFocusable(true);
        row.setOnClickListener(v -> startActivity(new Intent(this, SectionActivity.class)
                .putExtra(SectionActivity.KEY_SECTION, Station.Section.DEDICATIONS.name())));
        return row;
    }

    private JSONArray lastHistory;
    private boolean loadingHistory = true;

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
                lastHistory = result;
                loadingHistory = false;
                render(result, false);
            });
        });
    }

    @Override protected void onDestroy() {
        alive = false;
        io.shutdownNow();
        super.onDestroy();
    }
}
