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
    static final int BACK = 0xff080d19;
    static final int PANEL = 0xff121b2c;
    static final int STROKE = 0xff2a3c53;
    static final int WHITE = 0xffeff8ff;
    static final int SOFT = 0xffabc1d5;
    static final int CYAN = 0xff64f4ff;
    static final int PINK = 0xffff58c2;
    static final int GOLD = 0xffefc27b;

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

    static TextView text(Context c, CharSequence content, float size, int color, boolean bold) {
        TextView t = new TextView(c);
        t.setText(content);
        t.setTextSize(size);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        return t;
    }

    static Button button(Context c, int label, boolean primary) {
        Button b = new Button(c);
        b.setText(label);
        b.setAllCaps(false);
        b.setTextSize(15);
        b.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        b.setMinHeight(dp(c, 50));
        b.setPadding(dp(c, 12), dp(c, 8), dp(c, 12), dp(c, 8));
        decorate(b, primary ? CYAN : PANEL, primary ? BACK : WHITE, primary ? CYAN : STROKE);
        return b;
    }

    static void decorate(Button b, int background, int text, int stroke) {
        b.setTextColor(text);
        GradientDrawable base = bg(b.getContext(), background, 15, stroke);
        b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33ffffff), base, null));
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
            if (active) decorate(b, 0xff1d3448, CYAN, CYAN);
            else b.setOnClickListener(v -> openOther.run());
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
            if (i == 1) lp.setMarginStart(dp(c, 7));
            row.addView(b, lp);
        }
        return row;
    }

    private Ui() {}
}
