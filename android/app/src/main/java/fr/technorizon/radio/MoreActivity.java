package fr.technorizon.radio;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Bundle;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * Écran Plus (0.11.0, un seul écran, sans doublon) : uniquement les
 * fonctions qui ne vivent nulle part ailleurs — Historique & favoris,
 * Réglages, Sports, Partenaires & contact, écrire à la station, à propos.
 * Infos, Météo et Horoscope vivent sur la page 2 ; les titres à la demande
 * sur le Direct ; aucun raccourci ne répète la navigation basse.
 * Aucun chargement réseau ici : l'écran s'ouvre instantanément.
 */
public final class MoreActivity extends Activity {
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

        Ui.add(body, Ui.compactHeader(this, getString(R.string.more_title),
                getString(R.string.sections_note)), 0);

        LinearLayout row1 = tileRow();
        addTile(row1, getString(R.string.history), getString(R.string.history_detail),
                () -> Ui.go(this, new Intent(this, HistoryActivity.class)));
        addTile(row1, getString(R.string.settings), getString(R.string.settings_detail),
                () -> Ui.go(this, new Intent(this, SettingsActivity.class)));
        Ui.addWeighted(body, row1, 12, 1f);

        LinearLayout row2 = tileRow();
        addSectionTile(row2, Station.Section.SPORTS, R.string.section_sports_detail);
        // Partenaires et contact : une seule tuile, une seule page.
        addTile(row2, getString(R.string.partners), getString(R.string.partners_detail),
                () -> open(Station.Section.CONTACT));
        Ui.addWeighted(body, row2, 10, 1f);

        LinearLayout row3 = tileRow();
        addTile(row3, getString(R.string.contact_email), "contact@technorizon.fr",
                this::writeToStation);
        // À propos : information, pas un faux bouton.
        addTile(row3, getString(R.string.about_title), getString(R.string.about_detail), null);
        Ui.addWeighted(body, row3, 10, 1f);

        String version = "";
        try {
            PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
            version = info.versionName == null ? "" : info.versionName;
        } catch (Exception ignored) {}
        TextView foot = Ui.text(this, getString(R.string.version_label, version)
                + " · " + getString(R.string.slogan), 11, Ui.ACCENT, true);
        foot.setGravity(android.view.Gravity.CENTER);
        foot.setMaxLines(1);
        Ui.add(body, foot, 10);

        root.addView(Ui.bottomNav(this, Ui.TAB_MORE));
        setContentView(root);
    }

    @Override protected void onResume() {
        super.onResume();
        if (uiSignature != null && !uiSignature.equals(Prefs.uiSignature(this))) recreate();
    }

    private LinearLayout tileRow() {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        return row;
    }

    private void addTile(LinearLayout row, String title, String detail, Runnable onClick) {
        LinearLayout card = Ui.card(this, title, detail, onClick);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -1, 1f);
        if (row.getChildCount() != 0) lp.setMarginStart(Ui.dp(this, 10));
        row.addView(card, lp);
    }

    private void addSectionTile(LinearLayout row, Station.Section section, int detail) {
        addTile(row, getString(section.label), getString(detail), () -> open(section));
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
        Ui.go(this, new Intent(this, SectionActivity.class)
                .putExtra(SectionActivity.KEY_SECTION, section.name()));
    }
}
