package fr.technorizon.radio;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.widget.LinearLayout;

/**
 * Écran Jeux (0.11.0, un seul écran, sans doublon) : trois grandes cartes,
 * un seul chemin par destination. Blind Test, Hit ou Intox, TechnoQuiz et
 * Top joueurs vivent sur la même page jeux musicaux : ils sont regroupés
 * dans une seule carte au lieu de quatre boutons vers la même adresse.
 */
public final class GamesActivity extends Activity {
    private String uiSignature;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Prefs.applyUi(this);
        uiSignature = Prefs.uiSignature(this);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Ui.BACK);
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        Ui.applyRootInsets(root, body, 16, 8, 8);
        root.addView(body, new LinearLayout.LayoutParams(-1, 0, 1f));

        Ui.add(body, Ui.compactHeader(this, getString(R.string.games_title),
                getString(R.string.games_note) + " · " + getString(R.string.slogan)), 0);

        String musicGames = getString(R.string.game_blind_title) + " · "
                + getString(R.string.game_hit_title) + " · "
                + getString(R.string.game_quiz_title) + " · "
                + getString(R.string.games_top_title);
        Ui.addWeighted(body, Ui.card(this, "♪  " + getString(R.string.tab_games),
                musicGames + "\n" + getString(R.string.game_blind_detail)
                        + " " + getString(R.string.games_modes),
                () -> open(Station.Section.MUSIC_GAMES)), 12, 1.35f);
        Ui.addWeighted(body, Ui.card(this, "🕹  " + getString(R.string.game_zone_title),
                getString(R.string.game_zone_detail),
                () -> open(Station.Section.GAMES)), 10, 1f);
        Ui.addWeighted(body, Ui.card(this, "🚀  " + getString(R.string.games_arcade_title),
                getString(R.string.games_arcade_detail),
                () -> open(Station.Section.ARCADE)), 10, 1f);

        root.addView(Ui.bottomNav(this, Ui.TAB_GAMES));
        setContentView(root);
    }

    @Override protected void onResume() {
        super.onResume();
        if (uiSignature != null && !uiSignature.equals(Prefs.uiSignature(this))) recreate();
    }

    private void open(Station.Section section) {
        Ui.go(this, new Intent(this, SectionActivity.class)
                .putExtra(SectionActivity.KEY_SECTION, section.name()));
    }
}
