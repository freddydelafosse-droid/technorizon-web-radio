package fr.technorizon.radio;

import android.net.Uri;
import androidx.annotation.OptIn;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.MimeTypes;

final class Station {
    static final String SITE = "https://www.technorizon.fr/";
    static final String STREAM = "https://radio.technorizon.fr/listen/technorizon/radio.mp3";

    enum Section {
        // Pas de sections Infos, Météo ni Technoroscope : les trois sont
        // natifs dans les onglets de la page 2, sans redirection
        // (horoscope 0.13.0, météo et infos 0.14.0).
        SPORTS("sports.html", R.string.sports),
        GAMES("jeux.html", R.string.games), MUSIC_GAMES("jeux-musicaux.html", R.string.tab_games),
        DEDICATIONS("dedicaces.html", R.string.dedications),
        ARCADE("techno-arcade.html", R.string.games_arcade_title),
        CONTACT("contact.html", R.string.contact);

        final String path;
        final int label;
        Section(String path, int label) { this.path = path; this.label = label; }
        static Section fromName(String name) {
            for (Section section : values()) if (section.name().equals(name)) return section;
            return null;
        }
    }

    static boolean isStationPage(Uri uri) {
        String host = uri.getHost();
        if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getUserInfo() != null
                || (uri.getPort() != -1 && uri.getPort() != 443)
                || (!"technorizon.fr".equalsIgnoreCase(host) && !"www.technorizon.fr".equalsIgnoreCase(host))) {
            return false;
        }
        String exactPath = uri.getEncodedPath();
        for (Section section : Section.values()) {
            if (("/" + section.path).equals(exactPath)) return true;
        }
        return "/jeux-musicaux.html".equals(exactPath) || "/techno-arcade.html".equals(exactPath);
    }

    @OptIn(markerClass = UnstableApi.class)
   /** Page Game Zone, seule page acceptée en lien profond https. */
   static boolean isGamesPage(Uri uri) {
       String host = uri.getHost();
       return "https".equalsIgnoreCase(uri.getScheme()) && uri.getUserInfo() == null
               && (uri.getPort() == -1 || uri.getPort() == 443)
               && ("technorizon.fr".equalsIgnoreCase(host)
                       || "www.technorizon.fr".equalsIgnoreCase(host))
               && "/jeux-musicaux.html".equals(uri.getEncodedPath());
   }

    static MediaItem liveItem(String labels) {
        return new MediaItem.Builder().setMediaId("technorizon-live")
                .setUri(STREAM).setMimeType(MimeTypes.AUDIO_MPEG)
                .setMediaMetadata(new MediaMetadata.Builder()
                        .setTitle("Technorizon.fr").setArtist(labels)
                        .setArtworkUri(Uri.parse(SITE + "Logo-Officiel-Technorizon.jpg"))
                        .setIsPlayable(true).setIsBrowsable(false).build())
                .build();
    }

    private Station() {}
}
