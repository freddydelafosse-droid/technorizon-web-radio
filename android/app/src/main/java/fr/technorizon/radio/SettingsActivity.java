package fr.technorizon.radio;

import android.Manifest;
import android.app.Activity;
import android.app.TimePickerDialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.util.Locale;

/** Réglages (0.9.0, un seul écran) : sections compactes pondérées, aucun défilement de page. */
public final class SettingsActivity extends Activity {
    private TextView sleepLine;
    private TextView wakeLine;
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

        // --- Minuteur de sommeil ---
        LinearLayout sleepCard = sectionCard(getString(R.string.sleep_timer));
        sleepLine = Ui.text(this, "", 12, Ui.SOFT, false);
        sleepLine.setMaxLines(1);
        Ui.add(sleepCard, sleepLine, 2);
        LinearLayout sleepRow = new LinearLayout(this);
        sleepRow.setOrientation(LinearLayout.HORIZONTAL);
        int[] minutes = {0, 15, 30, 60, 90};
        for (int m : minutes) {
            Button b = Ui.button(this, m == 0 ? R.string.sleep_off : R.string.sleep_minutes, false);
            if (m > 0) b.setText(getString(R.string.sleep_minutes, m));
            b.setTextSize(12 * Prefs.textScale(this) * Ui.scale());
            b.setMinHeight(Ui.dp(this, 48));
            b.setPadding(Ui.dp(this, 2), Ui.dp(this, 4), Ui.dp(this, 2), Ui.dp(this, 4));
            b.setOnClickListener(v -> {
                Prefs.setSleepUntil(this, m == 0 ? 0L
                        : System.currentTimeMillis() + m * 60_000L);
                refreshSleep();
            });
            addToRow(sleepRow, b);
        }
        Ui.add(sleepCard, sleepRow, 6);
        Ui.addWeighted(body, sleepCard, 9, 1f);

        // --- Réveil radio + rappels, côte à côte ---
        LinearLayout wakeRemindRow = new LinearLayout(this);
        wakeRemindRow.setOrientation(LinearLayout.HORIZONTAL);
        LinearLayout wakeCard = sectionCard(getString(R.string.wake_radio));
        wakeLine = Ui.text(this, "", 12, Ui.SOFT, false);
        wakeLine.setMaxLines(2);
        Ui.add(wakeCard, wakeLine, 2);
        Button setWake = Ui.button(this, R.string.wake_set, false);
        setWake.setTextSize(12 * Prefs.textScale(this) * Ui.scale());
        setWake.setMinHeight(Ui.dp(this, 48));
        setWake.setOnClickListener(v -> pickWake());
        Ui.add(wakeCard, setWake, 6);
        Button clearWake = Ui.button(this, R.string.wake_disable, false);
        clearWake.setTextSize(12 * Prefs.textScale(this) * Ui.scale());
        clearWake.setMinHeight(Ui.dp(this, 48));
        clearWake.setOnClickListener(v -> {
            Prefs.clearWake(this);
            Reminders.rescheduleWake(this);
            refreshWake();
        });
        Ui.add(wakeCard, clearWake, 6);
        wakeRemindRow.addView(wakeCard, new LinearLayout.LayoutParams(0, -1, 1f));

        LinearLayout remindCard = sectionCard(getString(R.string.show_notifications));
        TextView remindDetail = Ui.text(this, getString(R.string.show_notifications_detail),
                11, Ui.SOFT, false);
        remindDetail.setMaxLines(3);
        remindDetail.setEllipsize(android.text.TextUtils.TruncateAt.END);
        Ui.add(remindCard, remindDetail, 2);
        Button toggleReminders = Ui.button(this, R.string.show_notifications, false);
        toggleReminders.setTextSize(12 * Prefs.textScale(this) * Ui.scale());
        toggleReminders.setMinHeight(Ui.dp(this, 48));
        toggleReminders.setOnClickListener(v -> {
            boolean on = !Prefs.showReminders(this);
            Prefs.setShowReminders(this, on);
            if (on) ensureNotificationPermission();
            Reminders.rescheduleShows(this);
            refreshReminderButton(toggleReminders);
        });
        refreshReminderButton(toggleReminders);
        Ui.add(remindCard, toggleReminders, 6);
        if (!Reminders.canExact(this)) {
            Button exact = Ui.button(this, R.string.exact_alarm_needed, false);
            exact.setTextSize(11 * Prefs.textScale(this) * Ui.scale());
            exact.setMinHeight(Ui.dp(this, 48));
            exact.setOnClickListener(v -> {
                if (Build.VERSION.SDK_INT >= 31) {
                    startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                            Uri.parse("package:" + getPackageName())));
                }
            });
            Ui.add(remindCard, exact, 6);
        }
        LinearLayout.LayoutParams remindLp = new LinearLayout.LayoutParams(0, -1, 1f);
        remindLp.setMarginStart(Ui.dp(this, 7));
        wakeRemindRow.addView(remindCard, remindLp);
        Ui.addWeighted(body, wakeRemindRow, 7, 1.55f);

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
        refreshSleep();
        refreshWake();
    }

    @Override protected void onResume() {
        super.onResume();
        if (uiSignature != null && !uiSignature.equals(Prefs.uiSignature(this))) recreate();
        refreshSleep();
        refreshWake();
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

    private void refreshReminderButton(Button b) {
        boolean on = Prefs.showReminders(this);
        b.setText(getString(R.string.show_notifications) + " : " + (on ? "✓" : "—"));
        if (on) Ui.decorate(b, Ui.ACTIVE, Ui.ACCENT, Ui.ACCENT);
        else Ui.decorate(b, Ui.PANEL, Ui.WHITE, Ui.STROKE);
    }

    private void refreshSleep() {
        if (sleepLine == null) return;
        long until = Prefs.sleepUntil(this);
        long remaining = until - System.currentTimeMillis();
        sleepLine.setText(remaining > 0
                ? getString(R.string.sleep_active, (int) Math.ceil(remaining / 60_000.0))
                : getString(R.string.sleep_off));
    }

    private void refreshWake() {
        if (wakeLine == null) return;
        int hour = Prefs.wakeHour(this);
        wakeLine.setText(hour < 0 ? getString(R.string.wake_none)
                : getString(R.string.wake_active,
                        String.format(Locale.ROOT, "%02d:%02d", hour, Prefs.wakeMinute(this))));
    }

    private void pickWake() {
        int hour = Prefs.wakeHour(this);
        new TimePickerDialog(this, (view, h, m) -> {
            Prefs.setWake(this, h, m);
            ensureNotificationPermission();
            Reminders.rescheduleWake(this);
            refreshWake();
            Toast.makeText(this, getString(R.string.wake_active,
                    String.format(Locale.ROOT, "%02d:%02d", h, m)), Toast.LENGTH_SHORT).show();
        }, hour < 0 ? 7 : hour, Prefs.wakeMinute(this), true).show();
    }

    private void ensureNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7);
        }
    }

    private void addToRow(LinearLayout row, android.view.View v) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
        if (row.getChildCount() != 0) lp.setMarginStart(Ui.dp(this, 7));
        row.addView(v, lp);
    }
}
