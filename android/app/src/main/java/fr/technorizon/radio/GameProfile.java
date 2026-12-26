package fr.technorizon.radio;

import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Code joueur du chantier 8 (TZ-XXXX-XXXX-XXXX), partagé entre le site
 * et l'application : il prouve le pseudo dans les classements et les
 * futurs lots, sans compte ni mot de passe. Il reste sur l'appareil ;
 * le serveur n'en conserve qu'une empreinte. À garder privé.
 */
final class GameProfile {
    private static final Pattern CODE =
            Pattern.compile("TZ-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}");

    /** Normalise un code collé (espaces, minuscules) ; "" si invalide. */
    static String normalize(String raw) {
        if (raw == null) return "";
        String value = raw.trim().toUpperCase(Locale.ROOT).replaceAll("\\s+", "");
        return CODE.matcher(value).matches() ? value : "";
    }

    static boolean isValidCode(String code) {
        return code != null && CODE.matcher(code).matches();
    }

    /** Affichage masqué : TZ-••••-••••-AB12 (derniers caractères seulement). */
    static String masked(String code) {
        if (!isValidCode(code)) return "TZ-••••-••••-••••";
        return "TZ-••••-••••-" + code.substring(code.length() - 4);
    }

    private GameProfile() {}
}
