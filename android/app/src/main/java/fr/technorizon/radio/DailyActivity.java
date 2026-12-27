package fr.technorizon.radio;

import android.app.Activity;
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
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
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
 * technoroscope-i18n.js, sans redirection ni lien externe). Météo complète
 * native dans l'onglet Météo (actuel, heures, 7 jours, Open-Meteo) et
 * titres complets dans l'onglet Infos, eux aussi sans bouton de redirection
 * (0.14.0, retour de Freddy). Rien d'autre : les 3 grands onglets restent
 * fixes en haut, le panneau choisi remplit le reste de l'écran, seules les
 * zones de contenu défilent dans leur propre zone.
 */
public final class DailyActivity extends Activity {
    private LinearLayout newsBox;
    private LinearLayout weatherBox;
    private TextView horoscopeIntro;
    private LinearLayout horoscopeBox;
    private LinearLayout[] signCells;
    private TextView[] signNames;
    private ZodiacView[] signMedals;
    private Technoroscope technoroscope;
    private String selectedSign = "";
    private String uiSignature;
    private boolean alive = true;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newFixedThreadPool(3);
    // Cache mémoire 10 min : revenir sur l'onglet Infos est instantané,
    // les données se rafraîchissent en arrière-plan sans écran d'attente.
    private static String[][] cachedNews;
    private static WeatherData cachedWeather;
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
        panels[0] = newsCard;

        // Onglet Météo : météo complète native, directement dans l'onglet
        // (0.14.0) : actuel, prochaines heures et 7 jours en cartes, sans
        // bouton « Ouvrir la Météo complète » ni redirection.
        LinearLayout weatherCard = sectionCard("");
        weatherBox = new LinearLayout(this);
        weatherBox.setOrientation(LinearLayout.VERTICAL);
        Ui.add(weatherBox, Ui.text(this, getString(R.string.weather_loading),
                14, Ui.SOFT, false), 6);
        ScrollView weatherScroll = new ScrollView(this);
        weatherScroll.setFillViewport(true);
        weatherScroll.addView(weatherBox, new ScrollView.LayoutParams(-1, -2));
        Ui.addWeighted(weatherCard, weatherScroll, 0, 1f);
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
        signCells = new LinearLayout[Technoroscope.KEYS.length];
        signNames = new TextView[Technoroscope.KEYS.length];
        signMedals = new ZodiacView[Technoroscope.KEYS.length];
        for (int row = 0; row < 4; row++) {
            LinearLayout signRow = new LinearLayout(this);
            signRow.setOrientation(LinearLayout.HORIZONTAL);
            for (int col = 0; col < 3; col++) {
                int index = row * 3 + col;
                // Médaillon professionnel (27 décembre 2026) : glyphe centré
                // dans un double anneau fin, nom et dates dessous, comme
                // l'aperçu site. Premium platine / Bose noir mat selon skin.
                LinearLayout cell = new LinearLayout(this);
                cell.setOrientation(LinearLayout.VERTICAL);
                cell.setGravity(android.view.Gravity.CENTER);
                cell.setPadding(Ui.dp(this, 2), Ui.dp(this, 6), Ui.dp(this, 2), Ui.dp(this, 5));
                cell.setClickable(true);
                cell.setFocusable(true);
                // Glyphe dessiné en vectoriel, jamais un caractère :
                // Android rendait les symboles zodiacaux en emojis
                // violets (capture DJ 27/12/2026), couleur ignorée.
                ZodiacView medal = new ZodiacView(this, index, Ui.ACCENT_LIGHT);
                medal.setImportantForAccessibility(android.view.View.IMPORTANT_FOR_ACCESSIBILITY_NO);
                int medalSize = Ui.dp(this, 38);
                cell.addView(medal, new LinearLayout.LayoutParams(medalSize, medalSize));
                TextView name = Ui.text(this, "", 12, Ui.WHITE, true);
                name.setGravity(android.view.Gravity.CENTER);
                name.setMaxLines(1);
                name.setEllipsize(android.text.TextUtils.TruncateAt.END);
                Ui.add(cell, name, 4);
                TextView dates = Ui.text(this, Technoroscope.DATES[index], 9, Ui.SOFT, false);
                dates.setGravity(android.view.Gravity.CENTER);
                dates.setImportantForAccessibility(android.view.View.IMPORTANT_FOR_ACCESSIBILITY_NO);
                Ui.add(cell, dates, 1);
                final String key = Technoroscope.KEYS[index];
                cell.setOnClickListener(v -> selectSign(key));
                signCells[index] = cell;
                signNames[index] = name;
                signMedals[index] = medal;
                LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                        0, Ui.dp(this, 84), 1f);
                if (col > 0) lp.setMarginStart(Ui.dp(this, 6));
                signRow.addView(cell, lp);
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
        if (cachedWeather != null) showWeather(cachedWeather);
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
        for (int i = 0; i < signCells.length; i++) {
            String key = Technoroscope.KEYS[i];
            if (technoroscope != null) {
                signNames[i].setText(technoroscope.signName(key));
                signCells[i].setContentDescription(
                        technoroscope.signName(key) + ", " + Technoroscope.DATES[i]);
            }
            boolean active = key.equals(selectedSign);
            signCells[i].setSelected(active);
            signCells[i].setBackground(Ui.gradient(this, Ui.PANEL_HIGH, Ui.PANEL, 16,
                    active ? Ui.ACCENT : Ui.ACCENT_DEEP));
            signMedals[i].setBackground(medalBackground(active));
            signMedals[i].setGlyphColor(active ? Ui.ACCENT_LIGHT : Ui.ACCENT);
            signNames[i].setTextColor(active ? Ui.ACCENT_LIGHT : Ui.WHITE);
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
        LinearLayout headRow = new LinearLayout(this);
        headRow.setOrientation(LinearLayout.HORIZONTAL);
        headRow.setGravity(android.view.Gravity.CENTER);
        int resultIndex = java.util.Arrays.asList(Technoroscope.KEYS).indexOf(selectedSign);
        ZodiacView headMedal = new ZodiacView(this, Math.max(0, resultIndex), Ui.ACCENT_LIGHT);
        headMedal.setBackground(medalBackground(true));
        headMedal.setImportantForAccessibility(android.view.View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        int headSize = Ui.dp(this, 52);
        headRow.addView(headMedal, new LinearLayout.LayoutParams(headSize, headSize));
        TextView head = Ui.text(this, result.signName, 22, Ui.WHITE, true);
        LinearLayout.LayoutParams headLp = new LinearLayout.LayoutParams(-2, -2);
        headLp.setMarginStart(Ui.dp(this, 12));
        headRow.addView(head, headLp);
        Ui.add(horoscopeBox, headRow, 2);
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

    /** Médaillon double anneau fin : ovale dégradé du skin + anneau intérieur. */
    private android.graphics.drawable.Drawable medalBackground(boolean active) {
        android.graphics.drawable.GradientDrawable outer =
                new android.graphics.drawable.GradientDrawable(
                        android.graphics.drawable.GradientDrawable.Orientation.TL_BR,
                        new int[]{Ui.PANEL_HIGH, Ui.PANEL});
        outer.setShape(android.graphics.drawable.GradientDrawable.OVAL);
        outer.setStroke(Ui.dp(this, 1), active ? Ui.ACCENT_LIGHT : Ui.ACCENT_DEEP);
        android.graphics.drawable.GradientDrawable inner =
                new android.graphics.drawable.GradientDrawable();
        inner.setShape(android.graphics.drawable.GradientDrawable.OVAL);
        inner.setColor(android.graphics.Color.TRANSPARENT);
        inner.setStroke(Ui.dp(this, 1), Ui.ACCENT_DEEP);
        android.graphics.drawable.LayerDrawable layers =
                new android.graphics.drawable.LayerDrawable(
                        new android.graphics.drawable.Drawable[]{outer, inner});
        int inset = Ui.dp(this, 4);
        layers.setLayerInset(1, inset, inset, inset, inset);
        return layers;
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
        TextView label = Ui.text(this, category.label,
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
            WeatherData weather = fetchWeather();
            handler.post(() -> {
                if (!alive) return;
                if (weather != null) { cachedWeather = weather; cachedAt = System.currentTimeMillis(); }
                if (weather != null || cachedWeather == null) showWeather(weather);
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
            int count = Math.min(12, items.length());
            String[][] out = new String[count][3];
            for (int i = 0; i < count; i++) {
                JSONObject item = items.getJSONObject(i);
                out[i][0] = item.optString("title").trim();
                out[i][1] = item.optString("source").trim();
                out[i][2] = newsTime(item.optString("publishedAt").trim());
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

    /** Titres complets directement dans l'onglet Infos, en cartes natives,
     *  sans bouton de redirection (0.14.0, même esprit que Météo/Horoscope). */
    private void showNews(String[][] news) {
        newsBox.removeAllViews();
        if (news == null) {
            Ui.add(newsBox, Ui.text(this, getString(R.string.daily_error),
                    14, Ui.SOFT, false), 6);
            Button retry = Ui.button(this, R.string.daily_refresh, true);
            retry.setOnClickListener(v -> {
                newsBox.removeAllViews();
                Ui.add(newsBox, Ui.text(this, getString(R.string.news_loading),
                        14, Ui.SOFT, false), 6);
                fetchAll();
            });
            Ui.add(newsBox, retry, 10);
            return;
        }
        boolean first = true;
        for (String[] item : news) {
            if (item[0].isEmpty()) continue;
            LinearLayout card = innerCard();
            String meta = item.length > 2 ? item[2] : "";
            if (!item[1].isEmpty()) {
                meta = meta.isEmpty() ? item[1] : meta + " · " + item[1];
            }
            if (!meta.isEmpty()) {
                Ui.add(card, Ui.text(this, meta, 12, Ui.ACCENT, true), 0);
            }
            TextView headline = Ui.text(this, item[0], 15, Ui.WHITE, false);
            headline.setLineSpacing(0, 1.35f);
            Ui.add(card, headline, meta.isEmpty() ? 0 : 5);
            Ui.add(newsBox, card, first ? 0 : 8);
            first = false;
        }
    }

    /** Heure de publication lisible depuis le champ publishedAt de l'API. */
    private String newsTime(String publishedAt) {
        if (publishedAt == null || publishedAt.isEmpty()) return "";
        try {
            ZonedDateTime when = ZonedDateTime.parse(publishedAt,
                    DateTimeFormatter.RFC_1123_DATE_TIME);
            return when.format(DateTimeFormatter.ofPattern("HH:mm", Locale.getDefault()));
        } catch (Exception ignored) {
            return "";
        }
    }

    /** Petite carte native dans un panneau (Infos, Météo, Horoscope). */
    private LinearLayout innerCard() {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        int h = Ui.dp(this, 13), v = Ui.dp(this, 10);
        card.setPadding(h, v, h, v);
        card.setBackground(Ui.gradient(this, Ui.PANEL_HIGH, Ui.PANEL, 16, Ui.ACCENT_DEEP));
        return card;
    }

    /** Données météo complètes de Yerville (Open-Meteo). */
    private static final class WeatherData {
        int temp, feels, humidity, wind, pressure, code;
        final List<String[]> hours = new ArrayList<>(); // heure, temp, code, pluie %, vent
        final List<String[]> days = new ArrayList<>();  // date ISO, min, max, code, pluie %, lever, coucher, vent max
    }

    /** Météo complète réelle de Yerville (Open-Meteo, même source que le
     *  site et le Direct) : actuel, 12 prochaines heures, 7 jours. */
    private WeatherData fetchWeather() {
        try {
            JSONObject d = new JSONObject(httpGet(
                    "https://api.open-meteo.com/v1/forecast?latitude=49.6684&longitude=0.8955"
                    + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,"
                    + "weather_code,wind_speed_10m,pressure_msl"
                    + "&hourly=temperature_2m,weather_code,precipitation_probability,wind_speed_10m"
                    + "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,"
                    + "precipitation_probability_max,wind_speed_10m_max"
                    + "&timezone=Europe%2FParis&forecast_days=7"));
            JSONObject cur = d.getJSONObject("current");
            WeatherData w = new WeatherData();
            w.temp = (int) Math.round(cur.getDouble("temperature_2m"));
            w.feels = (int) Math.round(cur.optDouble("apparent_temperature"));
            w.humidity = (int) Math.round(cur.optDouble("relative_humidity_2m"));
            w.wind = (int) Math.round(cur.optDouble("wind_speed_10m"));
            w.pressure = (int) Math.round(cur.optDouble("pressure_msl"));
            w.code = cur.optInt("weather_code");
            JSONObject hourly = d.optJSONObject("hourly");
            if (hourly != null) {
                JSONArray times = hourly.getJSONArray("time");
                JSONArray temps = hourly.getJSONArray("temperature_2m");
                JSONArray codes = hourly.getJSONArray("weather_code");
                JSONArray rain = hourly.optJSONArray("precipitation_probability");
                JSONArray winds = hourly.optJSONArray("wind_speed_10m");
                String now = cur.optString("time");
                int start = 0;
                while (start < times.length() && times.getString(start).compareTo(now) < 0) {
                    start++;
                }
                for (int i = start; i < Math.min(start + 12, times.length()); i++) {
                    String time = times.getString(i);
                    String hour = time.length() >= 16 ? time.substring(11, 16) : time;
                    w.hours.add(new String[]{hour,
                            String.valueOf(Math.round(temps.getDouble(i))),
                            String.valueOf(codes.optInt(i)),
                            rain == null || rain.isNull(i) ? "" : String.valueOf(rain.optInt(i)),
                            winds == null || winds.isNull(i) ? ""
                                    : String.valueOf(Math.round(winds.optDouble(i)))});
                }
            }
            JSONObject daily = d.getJSONObject("daily");
            JSONArray times = daily.getJSONArray("time");
            JSONArray mins = daily.getJSONArray("temperature_2m_min");
            JSONArray maxs = daily.getJSONArray("temperature_2m_max");
            JSONArray codes = daily.getJSONArray("weather_code");
            JSONArray rain = daily.optJSONArray("precipitation_probability_max");
            JSONArray sunrise = daily.optJSONArray("sunrise");
            JSONArray sunset = daily.optJSONArray("sunset");
            JSONArray windMax = daily.optJSONArray("wind_speed_10m_max");
            for (int i = 0; i < times.length(); i++) {
                w.days.add(new String[]{times.getString(i),
                        String.valueOf(Math.round(mins.getDouble(i))),
                        String.valueOf(Math.round(maxs.getDouble(i))),
                        String.valueOf(codes.optInt(i)),
                        rain == null || rain.isNull(i) ? "" : String.valueOf(rain.optInt(i)),
                        sunrise == null ? "" : shortTime(sunrise.optString(i)),
                        sunset == null ? "" : shortTime(sunset.optString(i)),
                        windMax == null || windMax.isNull(i) ? ""
                                : String.valueOf(Math.round(windMax.optDouble(i)))});
            }
            return w;
        } catch (Exception ignored) {
            return null;
        }
    }

    private String shortTime(String iso) {
        return iso != null && iso.length() >= 16 ? iso.substring(11, 16) : "";
    }

    /** Météo complète en cartes natives, directement dans l'onglet. */
    private void showWeather(WeatherData w) {
        weatherBox.removeAllViews();
        if (w == null) {
            Ui.add(weatherBox, Ui.text(this, getString(R.string.daily_error),
                    14, Ui.SOFT, false), 6);
            Button retry = Ui.button(this, R.string.daily_refresh, true);
            retry.setOnClickListener(v -> {
                weatherBox.removeAllViews();
                Ui.add(weatherBox, Ui.text(this, getString(R.string.weather_loading),
                        14, Ui.SOFT, false), 6);
                fetchAll();
            });
            Ui.add(weatherBox, retry, 10);
            return;
        }
        // Actuel
        LinearLayout now = innerCard();
        LinearLayout nowTop = new LinearLayout(this);
        nowTop.setOrientation(LinearLayout.HORIZONTAL);
        nowTop.setGravity(android.view.Gravity.CENTER_VERTICAL);
        TextView icon = Ui.text(this, weatherIcon(w.code), 44, Ui.ACCENT, false);
        nowTop.addView(icon);
        LinearLayout nowText = new LinearLayout(this);
        nowText.setOrientation(LinearLayout.VERTICAL);
        Ui.add(nowText, Ui.text(this, w.temp + " °C", 40, Ui.WHITE, true), 0);
        Ui.add(nowText, Ui.text(this,
                getString(conditionLabel(w.code)) + " · Yerville", 15, Ui.ACCENT, true), 3);
        LinearLayout.LayoutParams nowLp = new LinearLayout.LayoutParams(0, -2, 1f);
        nowLp.setMarginStart(Ui.dp(this, 14));
        nowTop.addView(nowText, nowLp);
        Ui.add(now, nowTop, 0);
        String[][] details = {
                {getString(R.string.weather_feels, String.valueOf(w.feels)),
                 getString(R.string.weather_wind, String.valueOf(w.wind))},
                {getString(R.string.weather_humidity, String.valueOf(w.humidity)),
                 getString(R.string.weather_pressure, String.valueOf(w.pressure))}};
        for (String[] row : details) {
            LinearLayout line = new LinearLayout(this);
            line.setOrientation(LinearLayout.HORIZONTAL);
            for (int i = 0; i < 2; i++) {
                TextView cell = Ui.text(this, row[i], 14, Ui.SOFT, false);
                LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
                if (i > 0) lp.setMarginStart(Ui.dp(this, 10));
                line.addView(cell, lp);
            }
            Ui.add(now, line, 8);
        }
        Ui.add(weatherBox, now, 0);
        // Prochaines heures
        if (!w.hours.isEmpty()) {
            Ui.add(weatherBox, Ui.text(this, getString(R.string.weather_hourly),
                    17, Ui.ACCENT_LIGHT, true), 14);
            for (String[] hour : w.hours) {
                LinearLayout card = innerCard();
                LinearLayout line = new LinearLayout(this);
                line.setOrientation(LinearLayout.HORIZONTAL);
                line.setGravity(android.view.Gravity.CENTER_VERTICAL);
                line.addView(Ui.text(this, hour[0], 15, Ui.WHITE, true),
                        new LinearLayout.LayoutParams(Ui.dp(this, 62), -2));
                line.addView(Ui.text(this, weatherIcon(Integer.parseInt(hour[2])),
                        20, Ui.ACCENT, false),
                        new LinearLayout.LayoutParams(Ui.dp(this, 42), -2));
                TextView main = Ui.text(this, hour[1] + "° · "
                        + getString(conditionLabel(Integer.parseInt(hour[2]))),
                        14, Ui.WHITE, false);
                line.addView(main, new LinearLayout.LayoutParams(0, -2, 1f));
                String extra = "";
                if (!hour[3].isEmpty()) {
                    extra = getString(R.string.weather_rain_chance, hour[3]);
                }
                if (!hour[4].isEmpty()) {
                    extra = extra.isEmpty() ? getString(R.string.weather_wind, hour[4])
                            : extra + "\n" + getString(R.string.weather_wind, hour[4]);
                }
                if (!extra.isEmpty()) {
                    TextView side = Ui.text(this, extra, 12, Ui.SOFT, false);
                    side.setGravity(android.view.Gravity.END);
                    line.addView(side);
                }
                Ui.add(card, line, 0);
                Ui.add(weatherBox, card, 7);
            }
        }
        // 7 jours
        if (!w.days.isEmpty()) {
            Ui.add(weatherBox, Ui.text(this, getString(R.string.weather_next_days),
                    17, Ui.ACCENT_LIGHT, true), 14);
            for (int i = 0; i < w.days.size(); i++) {
                String[] day = w.days.get(i);
                LinearLayout card = innerCard();
                String label = i == 0 ? getString(R.string.weather_today)
                        : dayLabel(day[0]);
                LinearLayout line = new LinearLayout(this);
                line.setOrientation(LinearLayout.HORIZONTAL);
                line.setGravity(android.view.Gravity.CENTER_VERTICAL);
                TextView name = Ui.text(this, label, 15, Ui.WHITE, true);
                name.setMaxLines(1);
                name.setEllipsize(android.text.TextUtils.TruncateAt.END);
                line.addView(name, new LinearLayout.LayoutParams(0, -2, 1f));
                line.addView(Ui.text(this, weatherIcon(Integer.parseInt(day[3])),
                        20, Ui.ACCENT, false));
                TextView range = Ui.text(this, day[1] + "° / " + day[2] + "°",
                        16, Ui.WHITE, true);
                LinearLayout.LayoutParams rangeLp = new LinearLayout.LayoutParams(-2, -2);
                rangeLp.setMarginStart(Ui.dp(this, 10));
                line.addView(range, rangeLp);
                Ui.add(card, line, 0);
                StringBuilder sub = new StringBuilder(
                        getString(conditionLabel(Integer.parseInt(day[3]))));
                if (!day[4].isEmpty()) {
                    sub.append(" · ").append(getString(R.string.weather_rain_chance, day[4]));
                }
                if (!day[7].isEmpty()) {
                    sub.append(" · ").append(getString(R.string.weather_wind, day[7]));
                }
                Ui.add(card, Ui.text(this, sub.toString(), 13, Ui.SOFT, false), 5);
                if (!day[5].isEmpty() && !day[6].isEmpty()) {
                    Ui.add(card, Ui.text(this,
                            getString(R.string.weather_sunrise_sunset, day[5], day[6]),
                            12, Ui.ACCENT, false), 3);
                }
                Ui.add(weatherBox, card, 7);
            }
        }
    }

    /** Jour de la semaine localisé, première lettre en majuscule. */
    private String dayLabel(String isoDate) {
        try {
            String day = LocalDate.parse(isoDate).getDayOfWeek()
                    .getDisplayName(TextStyle.FULL, Locale.getDefault());
            return day.isEmpty() ? isoDate
                    : day.substring(0, 1).toUpperCase(Locale.getDefault()) + day.substring(1);
        } catch (Exception ignored) {
            return isoDate;
        }
    }

    /** Icône du code météo Open-Meteo (WMO), comme le condensé du Direct. */
    private String weatherIcon(int code) {
        if (code == 0) return "\u2600";
        if (code <= 2) return "\u26c5";
        if (code == 3 || code == 45 || code == 48) return "\u2601";
        if ((code >= 71 && code <= 77) || code == 85 || code == 86) return "\u2744";
        if (code >= 95) return "\u26c8";
        return "\ud83c\udf27";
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

    /**
     * Glyphe zodiacal dessiné au trait (Canvas), jamais un caractère
     * Unicode : Android affiche les signes en emojis couleur violets et ignore
     * la couleur du texte (capture DJ du 27 décembre 2026, 0.16.1).
     * Trait teinté par le skin : Premium platine / cyan pâle
     * (Ui.ACCENT_LIGHT / Ui.ACCENT), Bose argent. Coordonnées 0–100.
     */
    static final class ZodiacView extends android.view.View {
        private final int signIndex;
        private final android.graphics.Paint paint = new android.graphics.Paint(
                android.graphics.Paint.ANTI_ALIAS_FLAG);

        ZodiacView(android.content.Context context, int signIndex, int color) {
            super(context);
            this.signIndex = signIndex;
            paint.setStyle(android.graphics.Paint.Style.STROKE);
            paint.setStrokeCap(android.graphics.Paint.Cap.ROUND);
            paint.setStrokeJoin(android.graphics.Paint.Join.ROUND);
            paint.setColor(color);
        }

        void setGlyphColor(int color) {
            paint.setColor(color);
            invalidate();
        }

        @Override protected void onDraw(android.graphics.Canvas canvas) {
            super.onDraw(canvas);
            float size = Math.min(getWidth(), getHeight());
            float inset = size * 0.24f;
            float scale = (size - inset * 2f) / 100f;
            paint.setStrokeWidth(Math.max(1.6f, size * 0.045f));
            canvas.save();
            canvas.translate((getWidth() - size) / 2f + inset,
                    (getHeight() - size) / 2f + inset);
            canvas.scale(scale, scale);
            android.graphics.Path p = new android.graphics.Path();
            switch (signIndex) {
                case 0: // Bélier : cornes + trait central
                    p.moveTo(50, 84); p.lineTo(50, 46);
                    p.moveTo(50, 46); p.cubicTo(38, 46, 25, 38, 25, 26);
                    p.cubicTo(25, 15, 37, 11, 43, 18);
                    p.moveTo(50, 46); p.cubicTo(62, 46, 75, 38, 75, 26);
                    p.cubicTo(75, 15, 63, 11, 57, 18);
                    break;
                case 1: // Taureau : cercle + cornes
                    p.addCircle(50, 63, 19, android.graphics.Path.Direction.CW);
                    p.moveTo(27, 40); p.cubicTo(33, 20, 67, 20, 73, 40);
                    break;
                case 2: // Gémeaux : deux montants, arcs haut et bas
                    p.moveTo(35, 28); p.lineTo(35, 72);
                    p.moveTo(65, 28); p.lineTo(65, 72);
                    p.moveTo(24, 28); p.quadTo(50, 16, 76, 28);
                    p.moveTo(24, 72); p.quadTo(50, 84, 76, 72);
                    break;
                case 3: // Cancer : deux cercles et courbes
                    p.addCircle(35, 35, 10, android.graphics.Path.Direction.CW);
                    p.moveTo(45, 29); p.cubicTo(62, 18, 79, 29, 77, 45);
                    p.addCircle(65, 65, 10, android.graphics.Path.Direction.CW);
                    p.moveTo(55, 71); p.cubicTo(38, 82, 21, 71, 23, 55);
                    break;
                case 4: // Lion : cercle + boucle
                    p.addCircle(37, 64, 17, android.graphics.Path.Direction.CW);
                    p.moveTo(51, 56); p.cubicTo(65, 50, 60, 30, 72, 24);
                    p.cubicTo(83, 19, 88, 32, 80, 40);
                    p.cubicTo(74, 46, 66, 41, 69, 33);
                    break;
                case 5: // Vierge : M + boucle
                    p.moveTo(20, 80); p.lineTo(20, 28);
                    p.cubicTo(20, 44, 30, 52, 36, 40);
                    p.cubicTo(41, 30, 48, 28, 48, 42);
                    p.lineTo(48, 64);
                    p.cubicTo(56, 80, 76, 78, 78, 62);
                    p.cubicTo(79, 49, 63, 47, 62, 60);
                    break;
                case 6: // Balance : dôme + socle
                    p.moveTo(30, 60); p.cubicTo(30, 42, 42, 34, 50, 34);
                    p.cubicTo(58, 34, 70, 42, 70, 60);
                    p.moveTo(20, 60); p.lineTo(80, 60);
                    p.moveTo(20, 76); p.lineTo(80, 76);
                    break;
                case 7: // Scorpion : M + queue en flèche
                    p.moveTo(20, 80); p.lineTo(20, 28);
                    p.cubicTo(20, 44, 30, 52, 36, 40);
                    p.cubicTo(41, 30, 48, 28, 48, 42);
                    p.lineTo(48, 62);
                    p.cubicTo(58, 78, 76, 74, 79, 56);
                    p.moveTo(66, 53); p.lineTo(79, 56); p.lineTo(77, 69);
                    break;
                case 8: // Sagittaire : flèche diagonale barrée
                    p.moveTo(26, 74); p.lineTo(74, 26);
                    p.moveTo(48, 26); p.lineTo(74, 26); p.lineTo(74, 52);
                    p.moveTo(36, 46); p.lineTo(54, 64);
                    break;
                case 9: // Capricorne : V + boucle
                    p.moveTo(24, 24); p.lineTo(42, 64); p.lineTo(56, 26);
                    p.cubicTo(72, 22, 82, 38, 74, 54);
                    p.cubicTo(66, 69, 47, 65, 49, 50);
                    break;
                case 10: // Verseau : double vague
                    p.moveTo(16, 40); p.lineTo(30, 29); p.lineTo(44, 40);
                    p.lineTo(58, 29); p.lineTo(72, 40); p.lineTo(86, 29);
                    p.moveTo(16, 66); p.lineTo(30, 55); p.lineTo(44, 66);
                    p.lineTo(58, 55); p.lineTo(72, 66); p.lineTo(86, 55);
                    break;
                default: // Poissons : deux arcs + trait central
                    p.moveTo(38, 20); p.cubicTo(22, 38, 22, 62, 38, 80);
                    p.moveTo(62, 20); p.cubicTo(78, 38, 78, 62, 62, 80);
                    p.moveTo(50, 22); p.lineTo(50, 78);
                    break;
            }
            canvas.drawPath(p, paint);
            canvas.restore();
        }
    }
}
