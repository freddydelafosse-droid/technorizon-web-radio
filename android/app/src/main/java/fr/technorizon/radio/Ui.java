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
    // Palette premium 0.4.0 : noir bleuté profond, doré champagne du logo,
    // bleu saphir du globe, ivoire. Mutables : le contraste renforcé (Prefs)
    // ajuste BACK/PANEL/STROKE/SOFT avant construction des écrans.
    static int BACK = 0xff05070d;
    static int PANEL = 0xff10141f;
    static int STROKE = 0xff3a3325;
    static final int WHITE = 0xfff7f1e3;
    static int SOFT = 0xffb3b8c4;
    static final int CYAN = 0xff7fb2e5;
    static final int PINK = 0xfff0d9a8;
    static final int GOLD = 0xffd4af6a;
    static final int GOLD_LIGHT = 0xfff0d9a8;
    static final int GOLD_DEEP = 0xff9a7b3f;
    static final int INK = 0xff1a1408;
    static final int ACTIVE = 0xff2a2113;
    static final int PANEL_HIGH = 0xff1a1f2c;
    static final int NAV_BACK = 0xff0a0d14;

    static int dp(Context c, float n) {
        return Math.round(n * c.getResources().getDisplayMetrics().density);
    }

    static GradientDrawable bg(Context c, int color, int radius, int stroke) {
        GradientDrawable out = new GradientDrawable();
        out.setColor(color);
        out.setCornerRadius(dp(c, radius));
        if (stroke != 0) out.setStroke(dp(c, 1), stroke);
        return out;
    }

    /** Dégradé vertical premium (cartes, boutons dorés). */
    static GradientDrawable gradient(Context c, int top, int bottom, int radius, int stroke) {
        GradientDrawable out = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM, new int[]{top, bottom});
        out.setCornerRadius(dp(c, radius));
        if (stroke != 0) out.setStroke(dp(c, 1), stroke);
        return out;
    }

    /** Fond de carte premium : graphite bleuté en dégradé, liseré doré mat. */
    static GradientDrawable cardBg(Context c, int radius) {
        return gradient(c, PANEL_HIGH, PANEL, radius, STROKE);
    }

    /** Bouton principal doré champagne en dégradé. */
    static GradientDrawable goldBg(Context c, int radius) {
        return gradient(c, GOLD_LIGHT, GOLD, radius, GOLD_DEEP);
    }

    static TextView text(Context c, CharSequence content, float size, int color, boolean bold) {
        TextView t = new TextView(c);
        t.setText(content);
        t.setTextSize(size * Prefs.textScale(c));
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        return t;
    }

    static Button button(Context c, int label, boolean primary) {
        Button b = new Button(c);
        b.setText(label);
        b.setAllCaps(false);
        b.setTextSize(15 * Prefs.textScale(b.getContext()));
        b.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        b.setMinHeight(dp(c, 50));
        b.setPadding(dp(c, 12), dp(c, 8), dp(c, 12), dp(c, 8));
        if (primary) decorateGold(b);
        else decorate(b, PANEL, WHITE, STROKE);
        return b;
    }

    static void decorate(Button b, int background, int text, int stroke) {
        b.setTextColor(text);
        GradientDrawable base = bg(b.getContext(), background, 15, stroke);
        b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33ffffff), base, null));
    }

    static void decorateGold(Button b) {
        b.setTextColor(INK);
        b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33000000),
                goldBg(b.getContext(), 15), null));
    }

    static void add(LinearLayout parent, View child, int marginTop) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(parent.getContext(), marginTop);
        parent.addView(child, lp);
    }

    @SuppressWarnings("deprecation")
    static void applyInsets(View root, int h, int top, int bottom) {
        Context c = root.getContext();
        root.setPadding(dp(c, h), dp(c, top), dp(c, h), dp(c, bottom));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int l, t, r, b;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets s = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                l = s.left; t = s.top; r = s.right; b = s.bottom;
            } else {
                l = insets.getSystemWindowInsetLeft(); t = insets.getSystemWindowInsetTop();
                r = insets.getSystemWindowInsetRight(); b = insets.getSystemWindowInsetBottom();
            }
            v.setPadding(dp(c, h) + l, dp(c, top) + t, dp(c, h) + r, dp(c, bottom) + b);
            return insets;
        });
        root.requestApplyInsets();
    }

    static LinearLayout primaryTabs(Context c, boolean showProgrammes, Runnable openOther) {
        LinearLayout row = new LinearLayout(c);
        row.setOrientation(LinearLayout.HORIZONTAL);
        int[] labels = {R.string.tab_live, R.string.tab_programmes};
        for (int i = 0; i < labels.length; i++) {
            boolean active = (i == 1) == showProgrammes;
            Button b = button(c, labels[i], false);
            b.setSelected(active);
            if (active) decorate(b, ACTIVE, GOLD, GOLD);
            else b.setOnClickListener(v -> openOther.run());
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
            if (i == 1) lp.setMarginStart(dp(c, 7));
            row.addView(b, lp);
        }
        return row;
    }

    static final int TAB_LIVE = 0, TAB_PROGRAMMES = 1, TAB_GAMES = 2, TAB_MORE = 3;

    /** Navigation basse permanente : Direct, Programmes, Jeux, Plus. */
    static LinearLayout bottomNav(android.app.Activity a, int active) {
        LinearLayout row = new LinearLayout(a);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setBackgroundColor(NAV_BACK);
        int pad = dp(a, 6);
        row.setPadding(pad, pad, pad, pad);
        int[] labels = {R.string.tab_live, R.string.tab_programmes, R.string.tab_games, R.string.tab_more};
        Class<?>[] targets = {MainActivity.class, ProgrammesActivity.class, GamesActivity.class, MoreActivity.class};
        for (int i = 0; i < labels.length; i++) {
            Button b = button(a, labels[i], false);
            b.setTextSize(13 * Prefs.textScale(a));
            if (i == active) {
                b.setSelected(true);
                decorateGold(b);
            } else {
                final Class<?> target = targets[i];
                b.setOnClickListener(v -> {
                    android.content.Intent intent = new android.content.Intent(a, target);
                    intent.addFlags(android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP
                            | android.content.Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    a.startActivity(intent);
                    if (!(a instanceof MainActivity)) a.finish();
                });
            }
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
            if (i > 0) lp.setMarginStart(dp(a, 5));
            row.addView(b, lp);
        }
        return row;
    }

    /** Carte cliquable titre + description, accent doré. */
    static LinearLayout card(Context c, CharSequence title, CharSequence detail, Runnable onClick) {
        LinearLayout card = new LinearLayout(c);
        card.setOrientation(LinearLayout.VERTICAL);
        int h = dp(c, 15), v = dp(c, 12);
        card.setPadding(h, v, h, v);
        card.setBackground(cardBg(c, 20));
        card.setClickable(true);
        card.setFocusable(true);
        if (onClick != null) card.setOnClickListener(view -> onClick.run());
        add(card, text(c, title, 17, WHITE, true), 0);
        if (detail != null) add(card, text(c, detail, 13, SOFT, false), 3);
        return card;
    }

    private Ui() {}
}
