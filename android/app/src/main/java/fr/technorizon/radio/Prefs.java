package fr.technorizon.radio;

import android.content.Context;
import android.content.SharedPreferences;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;

/** Réglages locaux de l'application (aucun serveur). */
final class Prefs {
    private static final String NAME = "technorizon_app";

    static SharedPreferences get(Context c) {
        return c.getSharedPreferences(NAME, Context.MODE_PRIVATE);
    }

    // --- Accessibilité ---
    static float textScale(Context c) {
        return get(c).getFloat("text_scale", 1f);
    }

    static void setTextScale(Context c, float scale) {
        get(c).edit().putFloat("text_scale", scale).apply();
    }

    static boolean highContrast(Context c) {
        return get(c).getBoolean("contrast", false);
    }

    static void setHighContrast(Context c, boolean on) {
        get(c).edit().putBoolean("contrast", on).apply();
    }

    // --- Habillage du site : premium (défaut) ou Bose ---
    static boolean boseSkin(Context c) {
        return "bose".equals(get(c).getString("skin", "premium"));
    }

    static void setBoseSkin(Context c, boolean bose) {
        get(c).edit().putString("skin", bose ? "bose" : "premium").apply();
    }

    // --- Signe du Technoroscope (onglet Horoscope, page 2) ---
    static String horoscopeSign(Context c) {
        return get(c).getString("horoscope_sign", "");
    }

    static void setHoroscopeSign(Context c, String sign) {
        get(c).edit().putString("horoscope_sign", sign).apply();
    }

    /** Signature visuelle : si elle change, les écrans se reconstruisent. */
    static String uiSignature(Context c) {
        return textScale(c) + "|" + highContrast(c) + "|" + boseSkin(c);
    }

    /** Applique l'habillage du site (premium/Bose) et le contraste à Ui. */
    static void applyUi(Context c) {
        Ui.computeScale(c);
        Ui.applySkin(boseSkin(c), highContrast(c));
    }

    // --- Minuteur de sommeil ---
    static long sleepUntil(Context c) {
        return get(c).getLong("sleep_until", 0L);
    }

    static void setSleepUntil(Context c, long epochMs) {
        get(c).edit().putLong("sleep_until", epochMs).apply();
    }

    // --- Réveil radio ---
    static int wakeHour(Context c) { return get(c).getInt("wake_hour", -1); }
    static int wakeMinute(Context c) { return get(c).getInt("wake_minute", 0); }

    static void setWake(Context c, int hour, int minute) {
        get(c).edit().putInt("wake_hour", hour).putInt("wake_minute", minute).apply();
    }

    static void clearWake(Context c) {
        get(c).edit().putInt("wake_hour", -1).apply();
    }

    // --- Rappels d'émission ---
    static boolean showReminders(Context c) {
        return get(c).getBoolean("show_reminders", false);
    }

    static void setShowReminders(Context c, boolean on) {
        get(c).edit().putBoolean("show_reminders", on).apply();
    }

    static boolean entryReminder(Context c, String key) {
        return get(c).getBoolean("reminder_" + key, false);
    }

    static void setEntryReminder(Context c, String key, boolean on) {
        get(c).edit().putBoolean("reminder_" + key, on).apply();
    }

    // --- Favoris (artiste — titre) ---
    static List<String> favourites(Context c) {
        List<String> out = new ArrayList<>();
        try {
            JSONArray arr = new JSONArray(get(c).getString("favourites", "[]"));
            for (int i = 0; i < arr.length(); i++) out.add(arr.optString(i));
        } catch (Exception ignored) {}
        return out;
    }

    static boolean isFavourite(Context c, String track) {
        return track != null && !track.trim().isEmpty() && favourites(c).contains(track.trim());
    }

    /** Bascule un favori ; renvoie true s'il est maintenant favori. */
    static boolean toggleFavourite(Context c, String track) {
        String value = track == null ? "" : track.trim();
        if (value.isEmpty()) return false;
        List<String> list = favourites(c);
        boolean now;
        if (list.contains(value)) {
            list.remove(value);
            now = false;
        } else {
            list.add(0, value);
            while (list.size() > 100) list.remove(list.size() - 1);
            now = true;
        }
        JSONArray arr = new JSONArray();
        for (String item : list) arr.put(item);
        get(c).edit().putString("favourites", arr.toString()).apply();
        return now;
    }

   // --- Game Zone (chantier 9) : code joueur du chantier 8 ---
   // Le code reste sur l'appareil, jamais envoyé ailleurs que joint
   // aux scores comme sur le site. Aucun compte obligatoire.
   static String playerName(Context c) {
       return get(c).getString("game_player_name", "");
   }

   static String playerCode(Context c) {
       return get(c).getString("game_player_code", "");
   }

   static void setPlayerProfile(Context c, String name, String code) {
       get(c).edit().putString("game_player_name", name == null ? "" : name)
               .putString("game_player_code", code == null ? "" : code).apply();
   }

   /** Code collé dans l'écran Jeux, à fusionner à la prochaine ouverture. */
   static String pendingPlayerName(Context c) {
       return get(c).getString("game_pending_name", "");
   }

   static String pendingPlayerCode(Context c) {
       return get(c).getString("game_pending_code", "");
   }

   static void setPendingPlayer(Context c, String name, String code) {
       get(c).edit().putString("game_pending_name", name == null ? "" : name)
               .putString("game_pending_code", code == null ? "" : code).apply();
   }

   static void clearPendingPlayer(Context c) {
       get(c).edit().remove("game_pending_name").remove("game_pending_code").apply();
   }

   // --- Rappel du défi du jour : désactivé par défaut, opt-in explicite ---
   static boolean gameDailyReminder(Context c) {
       return get(c).getBoolean("game_daily_reminder", false);
   }

   static void setGameDailyReminder(Context c, boolean on) {
       get(c).edit().putBoolean("game_daily_reminder", on).apply();
   }

    private Prefs() {}
}
