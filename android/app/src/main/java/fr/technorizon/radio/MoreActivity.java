package fr.technorizon.radio;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Écran Plus / Explorer (0.3.0) : météo 3 jours et derniers titres natifs,
 * rubriques décrites, historique/favoris, réglages, à propos, partenaires.
 */
public final class MoreActivity extends Activity {
    private TextView weatherLine;
    private TextView newsLine;
    private String uiSignature;
    private boolean alive = true;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newSingleThreadExecutor();

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Prefs.applyUi(this);
        uiSignature = Prefs.uiSignature(this);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Ui.BACK);
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        Ui.applyInsets(body, 19, 14, 24);
        scroll.addView(body, new ScrollView.LayoutParams(-1, -2));
        root.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1f));

        Ui.add(body, Ui.text(this, getString(R.string.more_title), 28, Ui.WHITE, true), 0);
        Ui.add(body, Ui.text(this, getString(R.string.sections_note), 14, Ui.SOFT, false), 3);

        // Météo détaillée native (Open-Meteo, Yerville) + titres d'actualité natifs
        weatherLine = infoCard(body, getString(R.string.more_weather_title),
                getString(R.string.weather_loading), () -> open(Station.Section.WEATHER), 18);
        newsLine = infoCard(body, getString(R.string.more_news_title),
                getString(R.string.news_loading), () -> open(Station.Section.NEWS), 10);

        Ui.add(body, Ui.card(this, getString(R.string.requests),
                getString(R.string.requests_detail), () -> open(Station.Section.DEDICATIONS)), 14);
        Ui.add(body, Ui.card(this, getString(R.string.history),
                getString(R.string.history_detail),
                () -> startActivity(new Intent(this, HistoryActivity.class))), 10);
        Ui.add(body, Ui.card(this, getString(R.string.settings),
                getString(R.string.settings_detail),
                () -> startActivity(new Intent(this, SettingsActivity.class))), 10);

        addSection(body, Station.Section.HOROSCOPE, R.string.section_horoscope_detail);
        addSection(body, Station.Section.SPORTS, R.string.section_sports_detail);
        addSection(body, Station.Section.DEDICATIONS, R.string.section_dedications_detail);
        addSection(body, Station.Section.CONTACT, R.string.section_contact_detail);

        Ui.add(body, Ui.card(this, getString(R.string.partners),
                getString(R.string.partners_detail), () -> open(Station.Section.CONTACT)), 10);
        Ui.add(body, Ui.card(this, getString(R.string.contact_email),
                "contact@technorizon.fr", this::writeToStation), 10);
        Ui.add(body, Ui.card(this, getString(R.string.about_title),
                getString(R.string.about_detail), null), 10);

        String version = "";
        try {
            PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
            version = info.versionName == null ? "" : info.versionName;
        } catch (Exception ignored) {}
        Ui.add(body, Ui.text(this, getString(R.string.version_label, version), 12, Ui.SOFT, false), 22);
        Ui.add(body, Ui.text(this, getString(R.string.slogan), 13, Ui.GOLD, true), 2);

        root.addView(Ui.bottomNav(this, Ui.TAB_MORE));
        setContentView(root);
        fetchWeatherAndNews();
    }

    @Override protected void onResume() {
        super.onResume();
        if (uiSignature != null && !uiSignature.equals(Prefs.uiSignature(this))) recreate();
    }

    @Override protected void onDestroy() {
        alive = false;
        io.shutdownNow();
        super.onDestroy();
    }

    private TextView infoCard(LinearLayout body, String title, String detail,
                              Runnable onClick, int marginTop) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        int h = Ui.dp(this, 15), v = Ui.dp(this, 12);
        card.setPadding(h, v, h, v);
        card.setBackground(Ui.cardBg(this, 20));
        card.setClickable(true);
        card.setFocusable(true);
        card.setOnClickListener(view -> onClick.run());
        Ui.add(card, Ui.text(this, title, 16, Ui.WHITE, true), 0);
        TextView line = Ui.text(this, detail, 13, Ui.SOFT, false);
        Ui.add(card, line, 4);
        Ui.add(body, card, marginTop);
        return line;
    }

    private void addSection(LinearLayout body, Station.Section section, int detail) {
        Ui.add(body, Ui.card(this, getString(section.label), getString(detail),
                () -> open(section)), 10);
    }

    private void writeToStation() {
        Intent mail = new Intent(Intent.ACTION_SENDTO,
                Uri.parse("mailto:contact@technorizon.fr"));
        try {
            startActivity(mail);
        } catch (Exception ignored) {
            open(Station.Section.CONTACT);
        }
    }

    private void open(Station.Section section) {
        startActivity(new Intent(this, SectionActivity.class)
                .putExtra(SectionActivity.KEY_SECTION, section.name()));
    }

    private void fetchWeatherAndNews() {
        io.execute(() -> {
            String weather = null;
            String news = null;
            try {
                JSONObject d = new JSONObject(httpGet(
                        "https://api.open-meteo.com/v1/forecast?latitude=49.6684&longitude=0.8955"
                        + "&current=temperature_2m,weather_code,wind_speed_10m"
                        + "&daily=temperature_2m_max,temperature_2m_min,weather_code"
                        + "&timezone=Europe%2FParis&forecast_days=3"));
                JSONObject cur = d.getJSONObject("current");
                JSONObject daily = d.getJSONObject("daily");
                JSONArray mins = daily.getJSONArray("temperature_2m_min");
                JSONArray maxs = daily.getJSONArray("temperature_2m_max");
                StringBuilder sb = new StringBuilder();
                sb.append(Math.round(cur.getDouble("temperature_2m"))).append(" °C · vent ")
                        .append(Math.round(cur.optDouble("wind_speed_10m"))).append(" km/h");
                String[] days = {"Aujourd'hui", "Demain", "Après-demain"};
                for (int i = 0; i < Math.min(3, mins.length()); i++) {
                    sb.append("\n").append(days[i]).append(" : ")
                            .append(Math.round(mins.getDouble(i))).append("° / ")
                            .append(Math.round(maxs.getDouble(i))).append("°");
                }
                weather = sb.toString();
            } catch (Exception ignored) {}
            try {
                JSONObject d = new JSONObject(httpGet(
                        "https://www.technorizon.fr/api/news?country=fr"));
                JSONArray items = d.optJSONArray("items");
                if (items != null && items.length() > 0) {
                    StringBuilder sb = new StringBuilder();
                    for (int i = 0; i < Math.min(3, items.length()); i++) {
                        String t = items.getJSONObject(i).optString("title").trim();
                        if (!t.isEmpty()) {
                            if (sb.length() > 0) sb.append("\n");
                            sb.append("• ").append(t);
                        }
                    }
                    news = sb.toString();
                }
            } catch (Exception ignored) {}
            String w = weather, n = news;
            handler.post(() -> {
                if (!alive) return;
                if (w != null && !w.isEmpty()) weatherLine.setText(w);
                if (n != null && !n.isEmpty()) newsLine.setText(n);
            });
        });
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
}
