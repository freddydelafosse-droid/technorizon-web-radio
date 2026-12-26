package fr.technorizon.radio;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.os.Build;
import android.view.View;
import android.view.WindowInsets;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

final class Ui {
    // Habillages 0.9.0 (pages un seul écran) : skins « premium » et « Bose » du site
    // Technorizon.fr, repris fidèlement depuis son code en ligne
    // (era-theme.css + index.html, lecture seule, site non touché).
    // Premium (défaut) : graphite/platine discret, fond #080a0e,
    // cartes dégradé 155deg #1b1f26 -> #101217 -> #0a0c11, rayon 18,
    // bordure argent #a6b0bd48, texte #edf1f5, secondaire #b8c2ce,
    // accent cyan pâle #a3d8df / #b6dce1, filet #9aaab9 -> #b6dce1
    // -> #95899c. Plus aucun doré cassette de la 0.7.0.
    // Bose « Black Edition » : même mise en page, couleurs vives et
    // panneaux bleus éliminés ; fond #020203, cartes #151516 ->
    // #080809 -> #040405, bordure #b5b5b544, texte #e7e7e9,
    // secondaire #d0d0d3, accent argent #dedfe0 / #8c8d90, châssis
    // enceinte noir mat #383a3c -> #111315, grille perforée, écran
    // #050607 bordure #5b5e60, molette à anneau argent.
    // Mutables : Prefs.applyUi applique skin + contraste avant
    // construction des écrans.
    static boolean BOSE = false;
    // 0.12.0 (retour testeur DJ, 26 décembre 2026) : meilleur rendu sur
    // Galaxy S20+ que sur Galaxy S26 Ultra. Sur très grand écran haut et
    // dense, les tailles fixes en dp restaient celles d'un écran moyen :
    // cartes étirées par les poids, zones vides, textes et boutons
    // relativement trop petits. SCALE grandit donc doucement toutes les
    // dimensions dp et les textes quand l'écran dépasse le format de
    // référence (~360 x 800 dp), plafonné pour ne jamais déborder.
    static float SCALE = 1f;

    static float scale() { return SCALE; }

    static void computeScale(Context c) {
        android.util.DisplayMetrics m = c.getResources().getDisplayMetrics();
        float widthDp = m.widthPixels / m.density;
        float heightDp = m.heightPixels / m.density;
        float byWidth = widthDp / 360f;
        float byHeight = heightDp / 800f;
        SCALE = Math.max(1f, Math.min(1.18f, Math.min(byWidth, byHeight)));
    }

    /** Largeur utile plafonnée : sur écran très large, le contenu reste
     *  centré avec des marges latérales plutôt que démesurément étiré. */
    static int sidePadding(Context c, int base) {
        android.util.DisplayMetrics m = c.getResources().getDisplayMetrics();
        float widthDp = m.widthPixels / m.density;
        float extra = Math.max(0f, (widthDp - 460f) / 2f);
        return dp(c, base + extra);
    }
    static int BACK = 0xff080a0e;
    static int PANEL = 0xff0a0c11;
    static int STROKE = 0x48a6b0bd;
    static int WHITE = 0xffedf1f5;
    static int SOFT = 0xffb8c2ce;
    static int CYAN = 0xffa3d8df;
    static int ACCENT = 0xffa3d8df;
    static int ACCENT_LIGHT = 0xffb6dce1;
    static int ACCENT_DEEP = 0xff9aaab9;
    static int MAGENTA = 0xff95899c;
    static int INK = 0xff080a0e;
    static int ACTIVE = 0xff101217;
    static int PANEL_HIGH = 0xff1b1f26;
    static int NAV_BACK = 0xff101217;

    /** Applique le skin du site (premium ou Bose) + contraste renforcé. */
    static void applySkin(boolean bose, boolean contrast) {
        BOSE = bose;
        if (bose) {
            BACK = 0xff020203; PANEL = 0xff040405; PANEL_HIGH = 0xff151516;
            ACTIVE = 0xff141415; NAV_BACK = 0xff080809;
            STROKE = 0x44b5b5b5; WHITE = 0xffe7e7e9; SOFT = 0xffd0d0d3;
            CYAN = 0xffd0d0d3; ACCENT = 0xffdedfe0; ACCENT_LIGHT = 0xffe7e7e9;
            ACCENT_DEEP = 0xff8c8d90; MAGENTA = 0xffafafb2; INK = 0xff020203;
        } else {
            BACK = 0xff080a0e; PANEL = 0xff0a0c11; PANEL_HIGH = 0xff1b1f26;
            ACTIVE = 0xff101217; NAV_BACK = 0xff101217;
            STROKE = 0x48a6b0bd; WHITE = 0xffedf1f5; SOFT = 0xffb8c2ce;
            CYAN = 0xffa3d8df; ACCENT = 0xffa3d8df; ACCENT_LIGHT = 0xffb6dce1;
            ACCENT_DEEP = 0xff9aaab9; MAGENTA = 0xff95899c; INK = 0xff080a0e;
        }
        if (contrast) {
            BACK = 0xff000000;
            STROKE = ACCENT;
            SOFT = WHITE;
        }
    }

    static int dp(Context c, float n) {
        return Math.round(n * SCALE * c.getResources().getDisplayMetrics().density);
    }

    static GradientDrawable bg(Context c, int color, int radius, int stroke) {
        GradientDrawable out = new GradientDrawable();
        out.setColor(color);
        out.setCornerRadius(dp(c, radius));
        if (stroke != 0) out.setStroke(dp(c, 1), stroke);
        return out;
    }

    /** Dégradé vertical du skin (cartes, boutons principaux). */
    static GradientDrawable gradient(Context c, int top, int bottom, int radius, int stroke) {
        GradientDrawable out = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM, new int[]{top, bottom});
        out.setCornerRadius(dp(c, radius));
        if (stroke != 0) out.setStroke(dp(c, 1), stroke);
        return out;
    }

    /** Fond de carte du skin du site : dégradé graphite premium ou noir Bose, liseré argent. */
    static GradientDrawable cardBg(Context c, int radius) {
        return gradient(c, PANEL_HIGH, PANEL, radius, STROKE);
    }

    /** Bouton principal du skin du site : cyan pâle premium ou argent Bose, en dégradé. */
    static GradientDrawable accentBg(Context c, int radius) {
        return gradient(c, ACCENT_LIGHT, CYAN, radius, ACCENT_DEEP);
    }

    static TextView text(Context c, CharSequence content, float size, int color, boolean bold) {
        TextView t = new TextView(c);
        t.setText(content);
        t.setTextSize(size * SCALE * Prefs.textScale(c));
        t.setTextColor(color);
        t.setIncludeFontPadding(false);
        if (bold) t.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        return t;
    }

    static Button button(Context c, int label, boolean primary) {
        Button b = new Button(c);
        b.setText(label);
        b.setAllCaps(false);
        b.setTextSize(15 * SCALE * Prefs.textScale(b.getContext()));
        b.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        b.setMinHeight(dp(c, 48));
        b.setPadding(dp(c, 10), dp(c, 6), dp(c, 10), dp(c, 6));
        if (primary) decorateAccent(b);
        else decorate(b, PANEL, WHITE, STROKE);
        return b;
    }

    /**
     * Libellé toujours sur une ligne (0.13.0, capture de Freddy : « Horosco pe »
     * et « Program mes » coupés en deux) : taille adaptative qui rétrécit
     * juste assez pour tenir dans la largeur du bouton, jamais de coupure
     * de mot. maxLines vaut 1, ou 2 pour les grands onglets icône + libellé.
     */
    static void fitLabel(Button b, float maxSp, float minSp, int maxLines) {
        float scale = SCALE * Prefs.textScale(b.getContext());
        b.setSingleLine(maxLines == 1);
        b.setMaxLines(maxLines);
        b.setEllipsize(android.text.TextUtils.TruncateAt.END);
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        b.setAutoSizeTextTypeUniformWithConfiguration(
                Math.max(1, Math.round(minSp * scale)),
                Math.max(2, Math.round(maxSp * scale)), 1,
                android.util.TypedValue.COMPLEX_UNIT_SP);
    }

    static void decorate(Button b, int background, int text, int stroke) {
        b.setTextColor(text);
        GradientDrawable base = bg(b.getContext(), background, 15, stroke);
        b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33ffffff), base, null));
    }

    static void decorateAccent(Button b) {
        b.setTextColor(INK);
        b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33000000),
                accentBg(b.getContext(), 15), null));
    }

    static void add(LinearLayout parent, View child, int marginTop) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(parent.getContext(), marginTop);
        parent.addView(child, lp);
    }

    /** Ajoute un bloc qui prend une part fixe de la hauteur restante :
     *  la page entière tient ainsi dans un seul écran, sans défilement. */
    static void addWeighted(LinearLayout parent, View child, int marginTop, float weight) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, 0, weight);
        lp.topMargin = dp(parent.getContext(), marginTop);
        parent.addView(child, lp);
    }

    /** En-tête compact d'une page un seul écran : titre + sous-titre sur une zone courte. */
    static LinearLayout compactHeader(Context c, CharSequence title, CharSequence subtitle) {
        LinearLayout head = new LinearLayout(c);
        head.setOrientation(LinearLayout.VERTICAL);
        TextView t = text(c, title, 24, WHITE, true);
        t.setMaxLines(1);
        t.setEllipsize(android.text.TextUtils.TruncateAt.END);
        add(head, t, 0);
        if (subtitle != null) {
            TextView sub = text(c, subtitle, 12, ACCENT, false);
            sub.setMaxLines(1);
            sub.setEllipsize(android.text.TextUtils.TruncateAt.END);
            add(head, sub, 2);
        }
        return head;
    }

    // 0.11.1 (retour de test réel) : Android récent affiche l'application
    // en plein écran (edge-to-edge, targetSdk 36). Sans les marges système
    // en bas, la navigation basse passait sous la barre du téléphone et
    // était coupée ; sans la marge du clavier (IME), le champ de recherche
    // des titres à la demande restait masqué derrière le clavier.
    // applyInsets prend donc en compte barres système, encoche ET clavier.
    @SuppressWarnings("deprecation")
    static void applyInsets(View root, int h, int top, int bottom) {
        Context c = root.getContext();
        root.setPadding(sidePadding(c, h), dp(c, top), sidePadding(c, h), dp(c, bottom));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int[] m = insetValues(insets);
            v.setPadding(sidePadding(c, h) + m[0], dp(c, top) + m[1],
                    sidePadding(c, h) + m[2], dp(c, bottom) + m[3]);
            return insets;
        });
        root.requestApplyInsets();
    }

    /** Page avec navigation basse : les marges système et clavier vont sur
     *  la racine, pour que navigation, bandeau et Jaya restent entièrement
     *  visibles au-dessus de la barre du téléphone et du clavier, pendant
     *  que le corps pondéré se réduit dans la hauteur restante. */
    static void applyRootInsets(View root, View body, int h, int top, int bottom) {
        Context c = root.getContext();
        body.setPadding(sidePadding(c, h), dp(c, top), sidePadding(c, h), dp(c, bottom));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int[] m = insetValues(insets);
            v.setPadding(m[0], 0, m[2], m[3]);
            body.setPadding(sidePadding(c, h), dp(c, top) + m[1], sidePadding(c, h), dp(c, bottom));
            return insets;
        });
        root.requestApplyInsets();
    }

    @SuppressWarnings("deprecation")
    private static int[] insetValues(WindowInsets insets) {
        if (Build.VERSION.SDK_INT >= 30) {
            android.graphics.Insets s = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            int ime = insets.getInsets(WindowInsets.Type.ime()).bottom;
            return new int[]{s.left, s.top, s.right, Math.max(s.bottom, ime)};
        }
        return new int[]{insets.getSystemWindowInsetLeft(),
                insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(),
                insets.getSystemWindowInsetBottom()};
    }

    /** Transition légère et unique entre écrans : fondu court, aucun à-coup. */
    static void go(android.app.Activity a, android.content.Intent intent) {
        a.startActivity(intent);
        a.overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out);
    }

    static final int TAB_LIVE = 0, TAB_DAILY = 1, TAB_PROGRAMMES = 2, TAB_GAMES = 3, TAB_MORE = 4;

    /** Navigation basse : Direct, Infos, Programmes, Jeux, Plus (page dédiée Infos/Météo/Horoscope en page 2, juste après le Direct). */
    static LinearLayout bottomNav(android.app.Activity a, int active) {
        LinearLayout row = new LinearLayout(a);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setBackgroundColor(NAV_BACK);
        int pad = dp(a, 5);
        row.setPadding(pad, pad, pad, pad);
        row.setMinimumHeight(dp(a, 62));
        int[] labels = {R.string.tab_live, R.string.tab_daily, R.string.tab_programmes, R.string.tab_games, R.string.tab_more};
        Class<?>[] targets = {MainActivity.class, DailyActivity.class, ProgrammesActivity.class, GamesActivity.class, MoreActivity.class};
        for (int i = 0; i < labels.length; i++) {
            Button b = button(a, labels[i], false);
            // « Programmes » sur une seule ligne, taille adaptative si besoin.
            fitLabel(b, 11, 8, 1);
            b.setMinHeight(dp(a, 52));
            b.setPadding(dp(a, 1), dp(a, 5), dp(a, 1), dp(a, 5));
            if (i == active) {
                b.setSelected(true);
                decorateAccent(b);
            } else {
                final Class<?> target = targets[i];
                b.setOnClickListener(v -> {
                    android.content.Intent intent = new android.content.Intent(a, target);
                    intent.addFlags(android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP
                            | android.content.Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    go(a, intent);
                    if (!(a instanceof MainActivity)) a.finish();
                });
            }
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(a, 52), 1f);
            if (i > 0) lp.setMarginStart(dp(a, 5));
            row.addView(b, lp);
        }
        return row;
    }

    /** Carte cliquable titre + description, accent du skin premium/Bose du site. */
    static LinearLayout card(Context c, CharSequence title, CharSequence detail, Runnable onClick) {
        LinearLayout card = new LinearLayout(c);
        card.setOrientation(LinearLayout.VERTICAL);
        int h = dp(c, 13), v = dp(c, 8);
        card.setPadding(h, v, h, v);
        card.setGravity(android.view.Gravity.CENTER_VERTICAL);
        card.setBackground(cardBg(c, 18));
        // Sans action, une carte est une information, jamais un faux bouton.
        if (onClick != null) {
            card.setClickable(true);
            card.setFocusable(true);
            card.setOnClickListener(view -> onClick.run());
        }
        TextView titleView = text(c, title, 16, WHITE, true);
        titleView.setMaxLines(1);
        titleView.setEllipsize(android.text.TextUtils.TruncateAt.END);
        add(card, titleView, 0);
        if (detail != null) {
            TextView detailView = text(c, detail, 12, SOFT, false);
            detailView.setMaxLines(2);
            detailView.setEllipsize(android.text.TextUtils.TruncateAt.END);
            add(card, detailView, 2);
        }
        return card;
    }

    private Ui() {}
}
