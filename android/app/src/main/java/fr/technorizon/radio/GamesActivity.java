package fr.technorizon.radio;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.widget.LinearLayout;
import android.widget.ScrollView;

/** Écran Jeux (0.3.0) : Blind Test, Hit ou Intox, TechnoQuiz, Top joueurs, arcade. */
public final class GamesActivity extends Activity {
    private String uiSignature;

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

        Ui.add(body, Ui.text(this, getString(R.string.games_title), 28, Ui.WHITE, true), 0);
        Ui.add(body, Ui.text(this, getString(R.string.games_note), 14, Ui.SOFT, false), 3);
        Ui.add(body, Ui.text(this, getString(R.string.slogan), 13, Ui.GOLD, true), 6);

        Ui.add(body, Ui.card(this, "♪  " + getString(R.string.game_blind_title),
                getString(R.string.game_blind_detail) + "\n" + getString(R.string.games_modes),
                () -> open(Station.Section.MUSIC_GAMES)), 18);
        Ui.add(body, Ui.card(this, "?  " + getString(R.string.game_hit_title),
                getString(R.string.game_hit_detail), () -> open(Station.Section.MUSIC_GAMES)), 10);
        Ui.add(body, Ui.card(this, "★  " + getString(R.string.game_quiz_title),
                getString(R.string.game_quiz_detail), () -> open(Station.Section.MUSIC_GAMES)), 10);
        Ui.add(body, Ui.card(this, "🏆  " + getString(R.string.games_top_title),
                getString(R.string.games_top_detail), () -> open(Station.Section.MUSIC_GAMES)), 10);
        Ui.add(body, Ui.card(this, "🕹  " + getString(R.string.game_zone_title),
                getString(R.string.game_zone_detail), () -> open(Station.Section.GAMES)), 10);
        Ui.add(body, Ui.card(this, "🚀  " + getString(R.string.games_arcade_title),
                getString(R.string.games_arcade_detail), () -> openArcade()), 10);

        root.addView(Ui.bottomNav(this, Ui.TAB_GAMES));
        setContentView(root);
    }

    @Override protected void onResume() {
        super.onResume();
        if (uiSignature != null && !uiSignature.equals(Prefs.uiSignature(this))) recreate();
    }

    private void open(Station.Section section) {
        startActivity(new Intent(this, SectionActivity.class)
                .putExtra(SectionActivity.KEY_SECTION, section.name()));
    }

    private void openArcade() {
        startActivity(new Intent(this, SectionActivity.class)
                .putExtra(SectionActivity.KEY_SECTION, Station.Section.ARCADE.name()));
    }
}
