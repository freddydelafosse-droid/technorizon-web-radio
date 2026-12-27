package fr.technorizon.radio;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Technoroscope natif de l'onglet Horoscope (page 2), sans redirection.
 *
 * Source unique : le même fichier que la page Technoroscope du site,
 * https://www.technorizon.fr/technoroscope-i18n.js (lecture seule, site
 * non touché). Il n'existe pas d'API horoscope séparée : le site calcule
 * l'horoscope du jour de façon déterministe à partir de la date et du
 * signe (textes par langue, couches quotidiennes, indices Travail /
 * Amour / Santé). Ce fichier est donc chargé à distance, analysé, et le
 * même calcul est reproduit ici : si les textes changent sur le site,
 * l'application suit sans mise à jour. Langues du fichier : fr, en, es,
 * de, it, nl, pt, pl, ja ; toute autre langue de l'appareil (ru) retombe
 * sur l'anglais, comme les indices pl/ja du site sont déjà en anglais.
 */
final class Technoroscope {
    static final String SOURCE = "https://www.technorizon.fr/technoroscope-i18n.js";
    static final String[] KEYS = {"belier", "taureau", "gemeaux", "cancer", "lion",
            "vierge", "balance", "scorpion", "sagittaire", "capricorne", "verseau", "poissons"};
    static final String[] DATES = {"21.03 – 19.04", "20.04 – 20.05", "21.05 – 20.06",
            "21.06 – 22.07", "23.07 – 22.08", "23.08 – 22.09", "23.09 – 22.10",
            "23.10 – 21.11", "22.11 – 21.12", "22.12 – 19.01", "20.01 – 18.02",
            "19.02 – 20.03"};
    // U+FE0E force la présentation texte (jamais emoji) si un symbole est
    // réutilisé en texte ; l'écran Horoscope dessine ses glyphes en
    // vectoriel (DailyActivity.ZodiacView), donc aucun emoji violet
    // Android possible, capture DJ du 27 décembre 2026.
    static final String[] SYMBOLS = {"\u2648\uFE0E", "\u2649\uFE0E", "\u264A\uFE0E",
            "\u264B\uFE0E", "\u264C\uFE0E", "\u264D\uFE0E", "\u264E\uFE0E",
            "\u264F\uFE0E", "\u2650\uFE0E", "\u2651\uFE0E", "\u2652\uFE0E",
            "\u2653\uFE0E"};

    static final class Category {
        final String key;
        final String icon;
        final String label;
        final String ratingLabel;
        final int level;
        final String text;

        Category(String key, String icon, String label, String ratingLabel, int level, String text) {
            this.key = key;
            this.icon = icon;
            this.label = label;
            this.ratingLabel = ratingLabel;
            this.level = level;
            this.text = text;
        }
    }

    static final class Result {
        final String signKey;
        final String signName;
        final String symbol;
        final String trend;
        final String summary;
        final String note;
        final List<Category> categories;

        Result(String signKey, String signName, String symbol, String trend,
               String summary, String note, List<Category> categories) {
            this.signKey = signKey;
            this.signName = signName;
            this.symbol = symbol;
            this.trend = trend;
            this.summary = summary;
            this.note = note;
            this.categories = categories;
        }
    }

    private final Map<String, Object> data;
    private final Map<String, Object> pools;
    private final Map<String, Object> layers;
    private final Map<String, Object> ui;
    private final String lang;
    private final List<Object> frenchSummary;

    private Technoroscope(Map<String, Object> data, Map<String, Object> pools,
                          Map<String, Object> layers, Map<String, Object> ui, String lang,
                          List<Object> frenchSummary) {
        this.data = data;
        this.pools = pools;
        this.layers = layers;
        this.ui = ui;
        this.lang = lang;
        this.frenchSummary = frenchSummary;
    }

    /** Analyse le fichier du site et choisit la langue de l'appareil si elle y est. */
    static Technoroscope parse(String js, String deviceLang) {
        Map<String, Object> data = objectField(js, "data");
        Map<String, Object> pools = objectField(js, "astroPools");
        Map<String, Object> layers = objectField(js, "dailyLayers");
        Map<String, Object> ui = objectField(js, "astroUi");
        String lang = data.containsKey(deviceLang) ? deviceLang : "en";
        if (!pools.containsKey(lang) || !layers.containsKey(lang) || !ui.containsKey(lang)) {
            lang = "en";
        }
        // Résumé français spécial du site (3 réservoirs de 16 phrases) :
        // lu dans le même fichier, absent = repli sur l'ancien calcul.
        List<Object> frenchSummary = null;
        try {
            List<Object> poolsFr = arrayField(js, "frenchDailySummary");
            if (poolsFr.size() == 3) frenchSummary = poolsFr;
        } catch (Exception ignored) {
            frenchSummary = null;
        }
        return new Technoroscope(data, pools, layers, ui, lang, frenchSummary);
    }

    String intro() { return str(obj(data.get(lang)).get("intro")); }

    String choose() { return str(obj(data.get(lang)).get("choose")); }

    String signName(String key) {
        List<Object> sign = list(obj(obj(data.get(lang)).get("signs")).get(key));
        return sign.isEmpty() ? key : str(sign.get(0));
    }

    /** Horoscope du jour du signe, même calcul déterministe que le site. */
    Result result(String key, LocalDate date) {
        int signIndex = 0;
        for (int i = 0; i < KEYS.length; i++) if (KEYS[i].equals(key)) signIndex = i;
        List<Object> sign = list(obj(obj(data.get(lang)).get("signs")).get(key));
        String name = sign.isEmpty() ? key : str(sign.get(0));
        String base = sign.size() > 1 ? str(sign.get(1)) : "";
        Map<String, Object> copy = obj(ui.get(lang));
        List<Category> categories = new ArrayList<>();
        categories.add(category("work", "", copy, date, signIndex, key));
        categories.add(category("love", "", copy, date, signIndex, key));
        categories.add(category("health", "", copy, date, signIndex, key));
        return new Result(key, name, SYMBOLS[signIndex], str(copy.get("trend")),
                summaryText(base, date, signIndex), str(copy.get("note")), categories);
    }

    private Category category(String catKey, String icon, Map<String, Object> copy,
                              LocalDate date, int signIndex, String signKey) {
        List<Object> messages = list(obj(pools.get(lang)).get(catKey));
        int level = 2 + dailyValue(date, signKey, catKey, 4);
        String rating = str(copy.get("rating")) + " : " + level + "/5";
        return new Category(catKey, icon, str(copy.get(catKey)), rating, level,
                composeDaily(catKey, messages, date, signIndex));
    }

    // --- Même algorithme que technoroscope-i18n.js du site ---

    private long dayNumber(LocalDate date) {
        return date.atStartOfDay(ZoneOffset.UTC).toEpochSecond() / 86400L;
    }

    private int cycleValue(String key, int total, LocalDate date, int signIndex) {
        int offset = "work".equals(key) ? 71 : "love".equals(key) ? 149
                : "health".equals(key) ? 227 : 0;
        return (int) ((dayNumber(date) + signIndex * 31L + offset) % total);
    }

    private int dailyValue(LocalDate date, String signKey, String category, int modulo) {
        String value = date.getYear() + "-" + date.getMonthValue() + "-"
                + date.getDayOfMonth() + "-" + signKey + "-" + category;
        int h = 0x811c9dc5; // 2166136261, même valeur signée qu'en JavaScript
        for (int i = 0; i < value.length(); i++) {
            h ^= value.charAt(i);
            h *= 16777619;
        }
        return (int) (Integer.toUnsignedLong(h) % modulo);
    }

    private String composeDaily(String key, List<Object> baseMessages,
                                LocalDate date, int signIndex) {
        Map<String, Object> layer = obj(layers.get(lang));
        List<Object> focus = list(layer.get("focus"));
        List<Object> advice = list(layer.get("advice"));
        int total = baseMessages.size() * focus.size() * advice.size();
        int value = cycleValue(key, total, date, signIndex);
        String base = str(baseMessages.get(value % baseMessages.size()));
        value /= baseMessages.size();
        String focusText = str(focus.get(value % focus.size()));
        value /= focus.size();
        return base + " " + focusText + " " + str(advice.get(value % advice.size()));
    }

    private String summaryText(String base, LocalDate date, int signIndex) {
        // Alignement site (27 décembre 2026) : en français, le site ignore
        // la phrase fixe du signe et compose le résumé depuis
        // frenchDailySummary, 3 réservoirs de 16 phrases, indices
        // jour x 1/3/5 + signe x 5/7/11 + rang x 3, modulo 16.
        // Même formule ici : application et site affichent le même résumé
        // le même jour pour le même signe.
        if ("fr".equals(lang) && frenchSummary != null) {
            long day = dayNumber(date);
            int[] dayFactors = {1, 3, 5};
            int[] signFactors = {5, 7, 11};
            StringBuilder out = new StringBuilder();
            for (int i = 0; i < 3; i++) {
                List<Object> pool = list(frenchSummary.get(i));
                if (pool.isEmpty()) break;
                long raw = day * dayFactors[i] + (long) signIndex * signFactors[i] + i * 3L;
                int index = (int) ((raw % pool.size() + pool.size()) % pool.size());
                if (out.length() > 0) out.append(' ');
                out.append(str(pool.get(index)));
            }
            if (out.length() > 0) return out.toString();
        }
        Map<String, Object> layer = obj(layers.get(lang));
        List<Object> pulse = list(layer.get("pulse"));
        List<Object> focus = list(layer.get("focus"));
        List<Object> advice = list(layer.get("advice"));
        int total = pulse.size() * focus.size() * advice.size();
        int value = cycleValue("summary", total, date, signIndex);
        String pulseText = str(pulse.get(value % pulse.size()));
        value /= pulse.size();
        String focusText = str(focus.get(value % focus.size()));
        value /= focus.size();
        return base + " " + pulseText + " " + focusText + " "
                + str(advice.get(value % advice.size()));
    }

    // --- Analyse des littéraux JavaScript du fichier du site ---

    @SuppressWarnings("unchecked")
    private static Map<String, Object> obj(Object value) {
        return value instanceof Map ? (Map<String, Object>) value : new LinkedHashMap<>();
    }

    @SuppressWarnings("unchecked")
    private static List<Object> list(Object value) {
        return value instanceof List ? (List<Object>) value : new ArrayList<>();
    }

    private static String str(Object value) {
        return value == null ? "" : String.valueOf(value);
    }

    private static Map<String, Object> objectField(String js, String name) {
        int at = js.indexOf("const " + name + "=");
        if (at < 0) at = js.indexOf("const " + name + " =");
        if (at < 0) throw new IllegalArgumentException("missing " + name);
        int brace = js.indexOf('{', at);
        if (brace < 0) throw new IllegalArgumentException("missing " + name);
        Object value = new LiteralParser(js, brace).parseValue();
        Map<String, Object> out = obj(value);
        if (out.isEmpty()) throw new IllegalArgumentException("empty " + name);
        return out;
    }

    private static List<Object> arrayField(String js, String name) {
        int at = js.indexOf("const " + name + "=");
        if (at < 0) at = js.indexOf("const " + name + " =");
        if (at < 0) throw new IllegalArgumentException("missing " + name);
        int bracket = js.indexOf('[', at);
        if (bracket < 0) throw new IllegalArgumentException("missing " + name);
        List<Object> out = list(new LiteralParser(js, bracket).parseValue());
        if (out.isEmpty()) throw new IllegalArgumentException("empty " + name);
        return out;
    }

    /** Petit analyseur de littéraux JS : objets, tableaux, chaînes, nombres. */
    private static final class LiteralParser {
        private final String s;
        private int i;

        LiteralParser(String s, int start) {
            this.s = s;
            this.i = start;
        }

        Object parseValue() {
            skip();
            if (i >= s.length()) throw new IllegalArgumentException("eof");
            char c = s.charAt(i);
            if (c == '{') return parseObject();
            if (c == '[') return parseArray();
            if (c == '\'' || c == '"') return parseString();
            return parseBare();
        }

        private Map<String, Object> parseObject() {
            Map<String, Object> out = new LinkedHashMap<>();
            i++;
            skip();
            if (peek('}')) { i++; return out; }
            while (true) {
                skip();
                String key;
                char c = s.charAt(i);
                if (c == '\'' || c == '"') key = parseString();
                else {
                    int start = i;
                    while (i < s.length() && (Character.isLetterOrDigit(s.charAt(i))
                            || s.charAt(i) == '_' || s.charAt(i) == '$')) i++;
                    key = s.substring(start, i);
                }
                skip();
                expect(':');
                out.put(key, parseValue());
                skip();
                if (peek(',')) {
                    i++;
                    skip();
                    if (peek('}')) { i++; return out; } // virgule finale, comme en JS
                    continue;
                }
                expect('}');
                return out;
            }
        }

        private List<Object> parseArray() {
            List<Object> out = new ArrayList<>();
            i++;
            skip();
            if (peek(']')) { i++; return out; }
            while (true) {
                out.add(parseValue());
                skip();
                if (peek(',')) {
                    i++;
                    skip();
                    if (peek(']')) { i++; return out; } // virgule finale, comme en JS
                    continue;
                }
                expect(']');
                return out;
            }
        }

        private String parseString() {
            char quote = s.charAt(i++);
            StringBuilder out = new StringBuilder();
            while (i < s.length()) {
                char c = s.charAt(i++);
                if (c == quote) return out.toString();
                if (c == '\\' && i < s.length()) {
                    char e = s.charAt(i++);
                    switch (e) {
                        case 'n': out.append('\n'); break;
                        case 'r': out.append('\r'); break;
                        case 't': out.append('\t'); break;
                        case 'b': out.append('\b'); break;
                        case 'f': out.append('\f'); break;
                        case 'u':
                            if (i + 4 <= s.length()) {
                                out.append((char) Integer.parseInt(s.substring(i, i + 4), 16));
                                i += 4;
                            }
                            break;
                        default: out.append(e); break;
                    }
                } else {
                    out.append(c);
                }
            }
            throw new IllegalArgumentException("unterminated string");
        }

        private Object parseBare() {
            int start = i;
            while (i < s.length() && ",}]".indexOf(s.charAt(i)) < 0) i++;
            String raw = s.substring(start, i).trim();
            if ("true".equals(raw)) return Boolean.TRUE;
            if ("false".equals(raw)) return Boolean.FALSE;
            if ("null".equals(raw) || "undefined".equals(raw)) return null;
            try {
                return Double.parseDouble(raw);
            } catch (NumberFormatException e) {
                return raw;
            }
        }

        private void skip() {
            while (i < s.length()) {
                char c = s.charAt(i);
                if (Character.isWhitespace(c)) { i++; continue; }
                if (c == '/' && i + 1 < s.length() && s.charAt(i + 1) == '/') {
                    while (i < s.length() && s.charAt(i) != '\n') i++;
                    continue;
                }
                if (c == '/' && i + 1 < s.length() && s.charAt(i + 1) == '*') {
                    int end = s.indexOf("*/", i + 2);
                    i = end < 0 ? s.length() : end + 2;
                    continue;
                }
                return;
            }
        }

        private boolean peek(char c) {
            return i < s.length() && s.charAt(i) == c;
        }

        private void expect(char c) {
            skip();
            if (!peek(c)) throw new IllegalArgumentException("expected " + c + " at " + i);
            i++;
        }
    }

    private Technoroscope() {
        this.data = null;
        this.pools = null;
        this.layers = null;
        this.ui = null;
        this.lang = "fr";
        this.frenchSummary = null;
    }
}
