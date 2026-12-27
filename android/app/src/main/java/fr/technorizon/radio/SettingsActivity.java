package fr.technorizon.radio;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * Réglages (0.16.0, un seul écran) : accès unique au Confort (réveil,
 * minuteur, notifications), accessibilité, habillage, flux.
 * Aucun défilement de page, aucun doublon de fonction.
 */
public final class SettingsActivity extends Activity {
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

        // En-tête compact : retour + titre sur la même ligne.
        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(android.view.Gravity.CENTER_VERTICAL);
        Button back = Ui.button(this, R.string.back, false);
        back.setText("‹");
        back.setTextSize(22 * Prefs.textScale(this) * Ui.scale());
        back.setContentDescription(getString(R.string.back));
        back.setOnClickListener(v -> finish());
        head.addView(back, new LinearLayout.LayoutParams(Ui.dp(this, 52), Ui.dp(this, 52)));
        LinearLayout headTexts = Ui.compactHeader(this, getString(R.string.settings),
                getString(R.string.settings_note));
        LinearLayout.LayoutParams headLp = new LinearLayout.LayoutParams(0, -2, 1f);
        headLp.setMarginStart(Ui.dp(this, 10));
        head.addView(headTexts, headLp);
        Ui.add(body, head, 0);

        // --- Confort : réveil, minuteur, notifications (écran dédié) ---
        LinearLayout comfortCard = sectionCard(getString(R.string.comfort_title));
        TextView comfortDetail = Ui.text(this, getString(R.string.comfort_detail),
                12, Ui.SOFT, false);
        comfortDetail.setMaxLines(2);
        comfortDetail.setEllipsize(android.text.TextUtils.TruncateAt.END);
        Ui.add(comfortCard, comfortDetail, 2);
        Button openComfort = Ui.button(this, R.string.comfort_title, false);
        openComfort.setText(getString(R.string.comfort_title) + "  ›");
        openComfort.setTextSize(14 * Prefs.textScale(this) * Ui.scale());
        openComfort.setMinHeight(Ui.dp(this, 52));
        Ui.fitLabel(openComfort, 14, 11, 1);
        openComfort.setOnClickListener(v ->
                Ui.go(this, new Intent(this, ComfortActivity.class)));
        Ui.add(comfortCard, openComfort, 8);
        Ui.addWeighted(body, comfortCard, 9, 1.1f);

        // --- Accessibilité : taille du texte + contraste ---
        LinearLayout accessCard = sectionCard(getString(R.string.large_text));
        LinearLayout textRow = new LinearLayout(this);
        textRow.setOrientation(LinearLayout.HORIZONTAL);
        float[] scales = {1f, 1.15f, 1.3f};
        int[] labels = {R.string.text_normal, R.string.text_large, R.string.text_xlarge};
        for (int i = 0; i < scales.length; i++) {
            Button b = Ui.button(this, labels[i], false);
            b.setTextSize(12 * Prefs.textScale(this) * Ui.scale());
            b.setMinHeight(Ui.dp(this, 48));
            final float scale = scales[i];
            if (Math.abs(Prefs.textScale(this) - scale) < 0.01f) {
                Ui.decorate(b, Ui.ACTIVE, Ui.ACCENT, Ui.ACCENT);
            }
            b.setOnClickListener(v -> {
                Prefs.setTextScale(this, scale);
                recreate();
            });
            addToRow(textRow, b);
        }
        Ui.add(accessCard, textRow, 6);
        Button contrast = Ui.button(this, R.string.contrast, false);
        contrast.setTextSize(12 * Prefs.textScale(this) * Ui.scale());
        contrast.setMinHeight(Ui.dp(this, 48));
        contrast.setOnClickListener(v -> {
            Prefs.setHighContrast(this, !Prefs.highContrast(this));
            recreate();
        });
        if (Prefs.highContrast(this)) Ui.decorate(contrast, Ui.ACTIVE, Ui.ACCENT, Ui.ACCENT);
        Ui.add(accessCard, contrast, 6);
        Ui.addWeighted(body, accessCard, 7, 1.25f);

        // --- Habillage premium / Bose du site ---
        LinearLayout skinCard = sectionCard(getString(R.string.skin_title));
        TextView skinDetail = Ui.text(this, getString(R.string.skin_detail), 11, Ui.SOFT, false);
        skinDetail.setMaxLines(1);
        skinDetail.setEllipsize(android.text.TextUtils.TruncateAt.END);
        Ui.add(skinCard, skinDetail, 2);
        LinearLayout skinRow = new LinearLayout(this);
        skinRow.setOrientation(LinearLayout.HORIZONTAL);
        Button skinPremium = Ui.button(this, R.string.skin_premium, false);
        Button skinBose = Ui.button(this, R.string.skin_bose, false);
        skinPremium.setMinHeight(Ui.dp(this, 48));
        skinBose.setMinHeight(Ui.dp(this, 48));
        skinPremium.setOnClickListener(v -> {
            Prefs.setBoseSkin(this, false);
            Prefs.applyUi(this);
            recreate();
        });
        skinBose.setOnClickListener(v -> {
            Prefs.setBoseSkin(this, true);
            Prefs.applyUi(this);
            recreate();
        });
        if (Prefs.boseSkin(this)) Ui.decorate(skinBose, Ui.ACTIVE, Ui.ACCENT, Ui.ACCENT);
        else Ui.decorate(skinPremium, Ui.ACTIVE, Ui.ACCENT, Ui.ACCENT);
        skinRow.addView(skinPremium, new LinearLayout.LayoutParams(0, -2, 1f));
        LinearLayout.LayoutParams skinLp = new LinearLayout.LayoutParams(0, -2, 1f);
        skinLp.setMarginStart(Ui.dp(this, 7));
        skinRow.addView(skinBose, skinLp);
        Ui.add(skinCard, skinRow, 6);
        Ui.addWeighted(body, skinCard, 7, 1.05f);

        // --- Flux, une seule bande compacte ---
        LinearLayout streamCard = sectionCard(getString(R.string.stream_info));
        TextView streamDetail = Ui.text(this, getString(R.string.stream_info_detail),
                12, Ui.SOFT, false);
        streamDetail.setMaxLines(2);
        streamDetail.setEllipsize(android.text.TextUtils.TruncateAt.END);
        Ui.add(streamCard, streamDetail, 2);
        Ui.addWeighted(body, streamCard, 7, 0.72f);

        root.addView(Ui.bottomNav(this, Ui.TAB_MORE));
        setContentView(root);
    }

    @Override protected void onResume() {
        super.onResume();
        if (uiSignature != null && !uiSignature.equals(Prefs.uiSignature(this))) recreate();
    }

    /** Section compacte des Réglages, skin premium/Bose du site. */
    private LinearLayout sectionCard(String title) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(android.view.Gravity.CENTER_VERTICAL);
        int h = Ui.dp(this, 13), v = Ui.dp(this, 9);
        card.setPadding(h, v, h, v);
        card.setBackground(Ui.cardBg(this, 18));
        TextView titleView = Ui.text(this, title, 16, Ui.ACCENT, true);
        titleView.setMaxLines(1);
        titleView.setEllipsize(android.text.TextUtils.TruncateAt.END);
        Ui.add(card, titleView, 0);
        return card;
    }

    private void addToRow(LinearLayout row, android.view.View v) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
        if (row.getChildCount() != 0) lp.setMarginStart(Ui.dp(this, 7));
        row.addView(v, lp);
    }
}
