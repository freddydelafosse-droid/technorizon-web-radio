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
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Page dédiée Infos / Météo / Horoscope (un seul écran), en page 2 de la
 * navigation basse (Direct, Infos, Programmes, Jeux, Plus), juste après le Direct.
 * Uniquement trois GRANDS onglets internes en haut de cette page —
 * Infos, Météo, Horoscope, pleine largeur — chacun avec ses données réelles : titres via l'API news
 * de technorizon.fr, météo de Yerville via Open-Meteo, Technoroscope
 * natif affiché directement dans l'onglet Horoscope (signes cliquables,
 * horoscope du jour calculé comme sur le site depuis son fichier
 * technoroscope-i18n.js, sans redirection ni lien externe). Rien d'autre :
 * les 3 grands onglets restent fixes en haut, le panneau choisi remplit le
 * reste de l'écran, seule la liste des titres défile dans sa propre zone.
 */
public final class DailyActivity extends Activity {
    private LinearLayout newsBox;
    private TextView weatherLine;
    private TextView horoscopeIntro;
    private LinearLayout horoscopeBox;
    private Button[] signButtons;
    private Technoroscope technoroscope;
    private String selectedSign = "";
    private String uiSignature;
    private boolean alive = true;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newFixedThreadPool(3);
    // Cache mémoire 10 min : revenir sur l'onglet Infos est instantané,
    // les données se rafraîchissent en arrière-plan sans écran d'attente.
    private static String[][] cachedNews;
    private static String cachedWeather;
    private static long cachedAt;
    // Technoroscope du site analysé une fois par jour et par langue.
    private static Technoroscope cachedHoroscope;
    private static LocalDate cachedHoroscopeDate;
    private static String cachedHoroscopeLang;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Prefs.applyUi(this);
        uiSignature = Prefs.uiSignature(this);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Ui.BACK);
        // Page fixe d'un seul écran : onglets fixes + panneau pondéré.
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        Ui.applyRootInsets(root, body, 16, 8, 8);
        root.addView(body, new LinearLayout.LayoutParams(-1, 0, 1f));

        // --- Uniquement 3 onglets internes : Infos, Météo, Technoroscope ---
        LinearLayout tabs = new LinearLayout(this);
        tabs.setOrientation(LinearLayout.HORIZONTAL);
        int[] tabLabels = {R.string.daily_tab_news, R.string.daily_tab_weather, R.string.daily_tab_horoscope};
        String[] tabIcons = {"\u2630", "\u2601", "\u2726"};
        Button[] tabButtons = new Button[3];
        LinearLayout[] panels = new LinearLayout[3];

        // Onglet Infos : derniers titres réels (API news du site)
        LinearLayout newsCard = sectionCard("");
        newsBox = new LinearLayout(this);
        newsBox.setOrientation(LinearLayout.VERTICAL);
        Ui.add(newsBox, Ui.text(this, getString(R.string.news_loading), 14, Ui.SOFT, false), 6);
        // Seule cette liste défile, dans sa zone ; la page reste fixe.
        ScrollView newsScroll = new ScrollView(this);
        newsScroll.setFillViewport(true);
        newsScroll.addView(newsBox, new ScrollView.LayoutParams(-1, -2));
        Ui.addWeighted(newsCard, newsScroll, 0, 1f);
        Button openNews = Ui.button(this, R.string.daily_open_news, true);
        openNews.setOnClickListener(v -> open(Station.Section.NEWS));
        Ui.add(newsCard, openNews, 10);
        panels[0] = newsCard;

        // Onglet Météo : Yerville, données réelles Open-Meteo, 3 jours
        LinearLayout weatherCard = sectionCard("");
        weatherLine = Ui.text(this, getString(R.string.weather_loading), 17, Ui.WHITE, false);
        weatherLine.setLineSpacing(0, 1.35f);
        weatherLine.setGravity(android.view.Gravity.CENTER_VERTICAL);
        Ui.addWeighted(weatherCard, weatherLine, 6, 1f);
        Button openWeather = Ui.button(this, R.string.daily_open_weather, false);
        openWeather.setOnClickListener(v -> open(Station.Section.WEATHER));
        Ui.add(weatherCard, openWeather, 10);
        panels[1] = weatherCard;

        // Onglet Horoscope : Technoroscope natif, directement dans l'onglet.
        // Grille des 12 signes fixe en haut du panneau, horoscope du jour
        // affiché dessous dans sa propre zone défilante. Aucune redirection,
        // aucun bouton qui ouvre un lien : le signe choisi est mémorisé et
        // réaffiché directement à la prochaine ouverture.
        LinearLayout horoscopeCard = sectionCard("");
        horoscopeCard.setBackground(Ui.gradient(this, Ui.PANEL_HIGH, Ui.PANEL, 20, Ui.ACCENT_DEEP));
        horoscopeIntro = Ui.text(this,
                getString(R.string.section_horoscope_detail), 13, Ui.ACCENT, true);
        horoscopeIntro.setMaxLines(1);
        horoscopeIntro.setEllipsize(android.text.TextUtils.TruncateAt.END);
        Ui.add(horoscopeCard, horoscopeIntro, 0);
        selectedSign = Prefs.horoscopeSign(this);
        signButtons = new Button[Technoroscope.KEYS.length];
        for (int row = 0; row < 4; row++) {
            LinearLayout signRow = new LinearLayout(this);
            signRow.setOrientation(LinearLayout.HORIZONTAL);
            for (int col = 0; col < 3; col++) {
                int index = row * 3 + col;
                Button sign = Ui.button(this, R.string.horoscope, false);
                sign.setText(Technoroscope.SYMBOLS[index]);
                Ui.fitLabel(sign, 14, 10, 2);
                sign.setMinHeight(Ui.dp(this, 50));
                sign.setPadding(Ui.dp(this, 2), Ui.dp(this, 4), Ui.dp(this, 2), Ui.dp(this, 4));
                final String key = Technoroscope.KEYS[index];
                sign.setOnClickListener(v -> selectSign(key));
                signButtons[index] = sign;
                LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                        0, Ui.dp(this, 50), 1f);
                if (col > 0) lp.setMarginStart(Ui.dp(this, 6));
                signRow.addView(sign, lp);
            }
            Ui.add(horoscopeCard, signRow, row == 0 ? 8 : 6);
        }
        horoscopeBox = new LinearLayout(this);
        horoscopeBox.setOrientation(LinearLayout.VERTICAL);
        Ui.add(horoscopeBox, Ui.text(this, getString(R.string.horoscope_loading),
                14, Ui.SOFT, false), 4);
        // Seule la zone horoscope défile ; la page reste un seul écran.
        ScrollView horoscopeScroll = new ScrollView(this);
        horoscopeScroll.setFillViewport(true);
        horoscopeScroll.addView(horoscopeBox, new ScrollView.LayoutParams(-1, -2));
        Ui.addWeighted(horoscopeCard, horoscopeScroll, 10, 1f);
        panels[2] = horoscopeCard;

        for (int i = 0; i < 3; i++) {
            final int index = i;
            Button tab = Ui.button(this, tabLabels[i], false);
            // GRAND onglet pleine largeur : icône au-dessus, libellé en gros.
            tab.setText(tabIcons[i] + "\n" + getString(tabLabels[i]));
            // « Horoscope » sur une ligne, jamais « Horosco pe » : taille adaptative.
            Ui.fitLabel(tab, 18, 12, 2);
            tab.setMinHeight(Ui.dp(this, 104));
            tab.setPadding(Ui.dp(this, 2), Ui.dp(this, 10), Ui.dp(this, 2), Ui.dp(this, 10));
            tab.setOnClickListener(v -> selectTab(tabButtons, panels, index));
            tabButtons[i] = tab;
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, Ui.dp(this, 104), 1f);
            if (i > 0) lp.setMarginStart(Ui.dp(this, 6));
            tabs.addView(tab, lp);
        }
        Ui.add(body, tabs, 0);
        for (LinearLayout panel : panels) Ui.addWeighted(body, panel, 10, 1f);
        selectTab(tabButtons, panels, 0);

        root.addView(Ui.bottomNav(this, Ui.TAB_DAILY));
        setContentView(root);
        if (cachedNews != null) showNews(cachedNews);
        if (cachedWeather != null) weatherLine.setText(cachedWeather);
        String lang = Locale.getDefault().getLanguage();
        if (cachedHoroscope != null && LocalDate.now().equals(cachedHoroscopeDate)
                && lang.equals(cachedHoroscopeLang)) {
            technoroscope = cachedHoroscope;
            showHoroscope();
        } else {
            fetchHoroscope();
        }
        if (System.currentTimeMillis() - cachedAt > 600_000L) fetchAll();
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

    /** Affiche un seul des 3 onglets internes et marque l'onglet actif. */
    private void selectTab(Button[] tabButtons, LinearLayout[] panels, int index) {
        for (int i = 0; i < panels.length; i++) {
            panels[i].setVisibility(i == index ? android.view.View.VISIBLE : android.view.View.GONE);
            tabButtons[i].setSelected(i == index);
            if (i == index) Ui.decorateAccent(tabButtons[i]);
            else Ui.decorate(tabButtons[i], Ui.ACTIVE, Ui.WHITE, Ui.ACCENT_DEEP);
        }
    }

    /** Carte de contenu sous les 3 grands onglets, skin premium/Bose du site. */
    private LinearLayout sectionCard(String title) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        int h = Ui.dp(this, 15), v = Ui.dp(this, 12);
        card.setPadding(h, v, h, v);
        card.setBackground(Ui.gradient(this, Ui.PANEL_HIGH, Ui.PANEL, 20, Ui.ACCENT_DEEP));
        if (!title.isEmpty()) Ui.add(card, Ui.text(this, title, 18, Ui.ACCENT_LIGHT, true), 0);
        return card;
    }

    private void open(Station.Section section) {
        Ui.go(this, new Intent(this, SectionActivity.class)
                .putExtra(SectionActivity.KEY_SECTION, section.name()));
    }


    /** Choix du signe dans l'onglet : mémorisé, affiché sans quitter la page. */
    private void selectSign(String key) {
        selectedSign = key;
        Prefs.setHoroscopeSign(this, key);
        showHoroscope();
    }

    /** Charge le Technoroscope depuis le même fichier que le site. */
    private void fetchHoroscope() {
        io.execute(() -> {
            Technoroscope loaded = null;
            try {
                loaded = Technoroscope.parse(httpGet(Technoroscope.SOURCE),
                        Locale.getDefault().getLanguage());
            } catch (Exception ignored) {
                loaded = null;
            }
            final Technoroscope result = loaded;
            handler.post(() -> {
                if (!alive) return;
                technoroscope = result;
                if (result != null) {
                    cachedHoroscope = result;
                    cachedHoroscopeDate = LocalDate.now();
                    cachedHoroscopeLang = Locale.getDefault().getLanguage();
                }
                showHoroscope();
            });
        });
    }

    /** Affiche signes et horoscope du jour directement dans l'onglet. */
    private void showHoroscope() {
        for (int i = 0; i < signButtons.length; i++) {
            String key = Technoroscope.KEYS[i];
            if (technoroscope != null) {
                signButtons[i].setText(Technoroscope.SYMBOLS[i] + "\n"
                        + technoroscope.signName(key));
            }
            boolean active = key.equals(selectedSign);
            signButtons[i].setSelected(active);
            if (active) Ui.decorateAccent(signButtons[i]);
            else Ui.decorate(signButtons[i], Ui.ACTIVE, Ui.WHITE, Ui.ACCENT_DEEP);
        }
        horoscopeBox.removeAllViews();
        if (technoroscope == null) {
            Ui.add(horoscopeBox, Ui.text(this, getString(R.string.daily_error),
                    14, Ui.SOFT, false), 4);
            Button retry = Ui.button(this, R.string.daily_refresh, true);
            retry.setOnClickListener(v -> {
                horoscopeBox.removeAllViews();
                Ui.add(horoscopeBox, Ui.text(this, getString(R.string.horoscope_loading),
                        14, Ui.SOFT, false), 4);
                fetchHoroscope();
            });
            Ui.add(horoscopeBox, retry, 10);
            return;
        }
        horoscopeIntro.setText(technoroscope.intro());
        if (selectedSign == null || selectedSign.isEmpty()) {
            TextView choose = Ui.text(this, technoroscope.choose(), 15, Ui.SOFT, false);
            choose.setLineSpacing(0, 1.35f);
            Ui.add(horoscopeBox, choose, 6);
            return;
        }
        Technoroscope.Result result = technoroscope.result(selectedSign, LocalDate.now());
        TextView head = Ui.text(this, result.symbol + "  " + result.signName,
                22, Ui.WHITE, true);
        head.setGravity(android.view.Gravity.CENTER);
        Ui.add(horoscopeBox, head, 2);
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern(
                "EEEE d MMMM", Locale.getDefault()));
        TextView trend = Ui.text(this, result.trend + " · " + date, 12, Ui.ACCENT, true);
        trend.setGravity(android.view.Gravity.CENTER);
        Ui.add(horoscopeBox, trend, 4);
        TextView summary = Ui.text(this, result.summary, 15, Ui.WHITE, false);
        summary.setLineSpacing(0, 1.4f);
        Ui.add(horoscopeBox, summary, 10);
        for (Technoroscope.Category category : result.categories) {
            Ui.add(horoscopeBox, categoryCard(category), 10);
        }
        TextView note = Ui.text(this, result.note, 11, Ui.SOFT, false);
        note.setGravity(android.view.Gravity.CENTER);
        Ui.add(horoscopeBox, note, 10);
    }

    /** Carte Travail / Amour / Santé du site : indice sur 5 et texte du jour. */
    private LinearLayout categoryCard(Technoroscope.Category category) {
        int color = Ui.BOSE ? Ui.ACCENT
                : "love".equals(category.key) ? 0xfff044cd
                : "health".equals(category.key) ? 0xff64dcb4 : Ui.ACCENT;
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        int h = Ui.dp(this, 13), v = Ui.dp(this, 10);
        card.setPadding(h, v, h, v);
        card.setBackground(Ui.gradient(this, Ui.PANEL_HIGH, Ui.PANEL, 16, Ui.ACCENT_DEEP));
        LinearLayout top = new LinearLayout(this);
        top.setOrientation(LinearLayout.HORIZONTAL);
        TextView label = Ui.text(this, category.icon + "  " + category.label,
                15, Ui.WHITE, true);
        top.addView(label, new LinearLayout.LayoutParams(0, -2, 1f));
        top.addView(Ui.text(this, category.ratingLabel, 12, color, true));
        Ui.add(card, top, 0);
        LinearLayout meter = new LinearLayout(this);
        meter.setOrientation(LinearLayout.HORIZONTAL);
        for (int i = 1; i <= 5; i++) {
            android.view.View segment = new android.view.View(this);
            segment.setBackground(Ui.bg(this, i <= category.level ? color : 0x22ffffff, 2, 0));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                    0, Ui.dp(this, 4), 1f);
            if (i > 1) lp.setMarginStart(Ui.dp(this, 4));
            meter.addView(segment, lp);
        }
        Ui.add(card, meter, 8);
        TextView text = Ui.text(this, category.text, 14, Ui.SOFT, false);
        text.setLineSpacing(0, 1.4f);
        Ui.add(card, text, 8);
        return card;
    }

    private void fetchAll() {
        // Infos et météo en parallèle : le panneau le plus rapide s'affiche
        // sans attendre l'autre, état de chargement déjà visible à l'écran.
        io.execute(() -> {
            String[][] news = fetchNews();
            handler.post(() -> {
                if (!alive) return;
                if (news != null) { cachedNews = news; cachedAt = System.currentTimeMillis(); }
                if (news != null || cachedNews == null) showNews(news);
            });
        });
        io.execute(() -> {
            String weather = fetchWeather();
            handler.post(() -> {
                if (!alive) return;
                if (weather != null) { cachedWeather = weather; cachedAt = System.currentTimeMillis(); }
                if (weather != null || cachedWeather == null) {
                    weatherLine.setText(weather == null
                            ? getString(R.string.daily_error) : weather);
                }
            });
        });
    }

    /** Titres réels de l'API news du site, dans la langue de l'appareil si disponible. */
    private String[][] fetchNews() {
        try {
            JSONObject d = new JSONObject(httpGet(
                    "https://www.technorizon.fr/api/news?country=" + newsCountry()));
            JSONArray items = d.optJSONArray("items");
            if (items == null || items.length() == 0) return null;
            int count = Math.min(6, items.length());
            String[][] out = new String[count][2];
            for (int i = 0; i < count; i++) {
                JSONObject item = items.getJSONObject(i);
                out[i][0] = item.optString("title").trim();
                out[i][1] = item.optString("source").trim();
            }
            return out;
        } catch (Exception ignored) {
            return null;
        }
    }

    /** Pays de l'API news du site correspondant à la langue de l'appareil. */
    private String newsCountry() {
        String lang = Locale.getDefault().getLanguage();
        switch (lang) {
            case "de": return "de";
            case "es": return "es";
            case "it": return "it";
            case "pt": return "pt";
            case "nl": return "nl";
            case "pl": return "pl";
            case "ja": return "jp";
            case "en": return "gb";
            default: return "fr";
        }
    }

    private void showNews(String[][] news) {
        newsBox.removeAllViews();
        if (news == null) {
            Ui.add(newsBox, Ui.text(this, getString(R.string.daily_error),
                    14, Ui.SOFT, false), 6);
            return;
        }
        for (String[] item : news) {
            if (item[0].isEmpty()) continue;
            TextView headline = Ui.text(this, "•  " + item[0], 15, Ui.WHITE, false);
            headline.setMaxLines(3);
            headline.setEllipsize(android.text.TextUtils.TruncateAt.END);
            Ui.add(newsBox, headline, 8);
            if (!item[1].isEmpty()) {
                Ui.add(newsBox, Ui.text(this, item[1], 12, Ui.ACCENT, false), 1);
            }
        }
    }

    /** Météo réelle de Yerville (Open-Meteo, même source que le site et le Direct). */
    private String fetchWeather() {
        try {
            JSONObject d = new JSONObject(httpGet(
                    "https://api.open-meteo.com/v1/forecast?latitude=49.6684&longitude=0.8955"
                    + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,"
                    + "weather_code,wind_speed_10m"
                    + "&daily=weather_code,temperature_2m_max,temperature_2m_min"
                    + "&timezone=Europe%2FParis&forecast_days=3"));
            JSONObject cur = d.getJSONObject("current");
            JSONObject daily = d.getJSONObject("daily");
            StringBuilder sb = new StringBuilder();
            sb.append(Math.round(cur.getDouble("temperature_2m"))).append(" °C · ")
                    .append(getString(conditionLabel(cur.optInt("weather_code"))));
            sb.append("\n").append(getString(R.string.weather_feels,
                    String.valueOf(Math.round(cur.optDouble("apparent_temperature")))));
            sb.append(" · ").append(getString(R.string.weather_wind,
                    String.valueOf(Math.round(cur.optDouble("wind_speed_10m")))));
            sb.append("\n").append(getString(R.string.weather_humidity,
                    String.valueOf(Math.round(cur.optDouble("relative_humidity_2m")))));
            JSONArray times = daily.getJSONArray("time");
            JSONArray mins = daily.getJSONArray("temperature_2m_min");
            JSONArray maxs = daily.getJSONArray("temperature_2m_max");
            JSONArray codes = daily.getJSONArray("weather_code");
            for (int i = 0; i < Math.min(3, times.length()); i++) {
                String day = LocalDate.parse(times.getString(i)).getDayOfWeek()
                        .getDisplayName(TextStyle.FULL, Locale.getDefault());
                if (!day.isEmpty()) {
                    day = day.substring(0, 1).toUpperCase(Locale.getDefault()) + day.substring(1);
                }
                sb.append("\n").append(getString(R.string.weather_range, day,
                        String.valueOf(Math.round(mins.getDouble(i))),
                        String.valueOf(Math.round(maxs.getDouble(i)))))
                        .append(" · ").append(getString(conditionLabel(codes.optInt(i))));
            }
            return sb.toString();
        } catch (Exception ignored) {
            return null;
        }
    }

    /** Libellé localisé du code météo Open-Meteo (WMO). */
    private int conditionLabel(int code) {
        if (code == 0) return R.string.weather_clear;
        if (code <= 2) return R.string.weather_partly;
        if (code == 3) return R.string.weather_cloudy;
        if (code == 45 || code == 48) return R.string.weather_fog;
        if ((code >= 71 && code <= 77) || code == 85 || code == 86) return R.string.weather_snow;
        if (code >= 95) return R.string.weather_storm;
        return R.string.weather_rain;
    }

    private String httpGet(String address) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(address).openConnection();
        conn.setConnectTimeout(6000);
        conn.setReadTimeout(6000);
        conn.setRequestProperty("Accept", "application/json, text/javascript, */*");
        StringBuilder out = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) out.append(line);
        }
        return out.toString();
    }
}
