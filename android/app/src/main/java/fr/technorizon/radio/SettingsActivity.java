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
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.util.Locale;

/** Réglages utiles (0.3.0) : sommeil, réveil, rappels, accessibilité, flux. */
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
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        Ui.applyInsets(body, 19, 14, 24);
        scroll.addView(body, new ScrollView.LayoutParams(-1, -2));
        root.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1f));

        Button back = Ui.button(this, R.string.back, false);
        back.setOnClickListener(v -> finish());
        Ui.add(body, back, 0);
        Ui.add(body, Ui.text(this, getString(R.string.settings), 28, Ui.WHITE, true), 10);
        Ui.add(body, Ui.text(this, getString(R.string.settings_note), 13, Ui.SOFT, false), 3);

        // --- Minuteur de sommeil ---
        Ui.add(body, Ui.text(this, getString(R.string.sleep_timer), 18, Ui.GOLD, true), 20);
        sleepLine = Ui.text(this, "", 14, Ui.SOFT, false);
        Ui.add(body, sleepLine, 3);
        LinearLayout sleepRow = new LinearLayout(this);
        sleepRow.setOrientation(LinearLayout.HORIZONTAL);
        int[] minutes = {0, 15, 30, 60, 90};
        for (int m : minutes) {
            Button b = Ui.button(this, m == 0 ? R.string.sleep_off : R.string.sleep_minutes, false);
            if (m > 0) b.setText(getString(R.string.sleep_minutes, m));
            b.setTextSize(13 * Prefs.textScale(this));
            b.setOnClickListener(v -> {
                Prefs.setSleepUntil(this, m == 0 ? 0L
                        : System.currentTimeMillis() + m * 60_000L);
                refreshSleep();
            });
            addToRow(sleepRow, b);
        }
        Ui.add(body, sleepRow, 8);

        // --- Réveil radio ---
        Ui.add(body, Ui.text(this, getString(R.string.wake_radio), 18, Ui.GOLD, true), 22);
        wakeLine = Ui.text(this, "", 14, Ui.SOFT, false);
        Ui.add(body, wakeLine, 3);
        LinearLayout wakeRow = new LinearLayout(this);
        wakeRow.setOrientation(LinearLayout.HORIZONTAL);
        Button setWake = Ui.button(this, R.string.wake_set, false);
        setWake.setOnClickListener(v -> pickWake());
        Button clearWake = Ui.button(this, R.string.wake_disable, false);
        clearWake.setOnClickListener(v -> {
            Prefs.clearWake(this);
            Reminders.rescheduleWake(this);
            refreshWake();
        });
        addToRow(wakeRow, setWake);
        addToRow(wakeRow, clearWake);
        Ui.add(body, wakeRow, 8);

        // --- Rappels d'émission ---
        Ui.add(body, Ui.text(this, getString(R.string.show_notifications), 18, Ui.GOLD, true), 22);
        Ui.add(body, Ui.text(this, getString(R.string.show_notifications_detail), 13, Ui.SOFT, false), 3);
        Button toggleReminders = Ui.button(this, R.string.show_notifications, false);
        toggleReminders.setOnClickListener(v -> {
            boolean on = !Prefs.showReminders(this);
            Prefs.setShowReminders(this, on);
            if (on) ensureNotificationPermission();
            Reminders.rescheduleShows(this);
            refreshReminderButton(toggleReminders);
        });
        refreshReminderButton(toggleReminders);
        Ui.add(body, toggleReminders, 8);
        if (!Reminders.canExact(this)) {
            Button exact = Ui.button(this, R.string.exact_alarm_needed, false);
            exact.setOnClickListener(v -> {
                if (Build.VERSION.SDK_INT >= 31) {
                    startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                            Uri.parse("package:" + getPackageName())));
                }
            });
            Ui.add(body, exact, 8);
        }

        // --- Accessibilité ---
        Ui.add(body, Ui.text(this, getString(R.string.large_text), 18, Ui.GOLD, true), 22);
        LinearLayout textRow = new LinearLayout(this);
        textRow.setOrientation(LinearLayout.HORIZONTAL);
        float[] scales = {1f, 1.15f, 1.3f};
        int[] labels = {R.string.text_normal, R.string.text_large, R.string.text_xlarge};
        for (int i = 0; i < scales.length; i++) {
            Button b = Ui.button(this, labels[i], false);
            final float scale = scales[i];
            if (Math.abs(Prefs.textScale(this) - scale) < 0.01f) {
                Ui.decorate(b, Ui.ACTIVE, Ui.GOLD, Ui.GOLD);
            }
            b.setOnClickListener(v -> {
                Prefs.setTextScale(this, scale);
                recreate();
            });
            addToRow(textRow, b);
        }
        Ui.add(body, textRow, 8);
        Button contrast = Ui.button(this, R.string.contrast, false);
        contrast.setOnClickListener(v -> {
            Prefs.setHighContrast(this, !Prefs.highContrast(this));
            recreate();
        });
        if (Prefs.highContrast(this)) Ui.decorate(contrast, Ui.ACTIVE, Ui.GOLD, Ui.GOLD);
        Ui.add(body, contrast, 10);
        Ui.add(body, Ui.text(this, getString(R.string.contrast_detail), 13, Ui.SOFT, false), 3);

        // --- Flux ---
        Ui.add(body, Ui.text(this, getString(R.string.stream_info), 18, Ui.GOLD, true), 22);
        Ui.add(body, Ui.text(this, getString(R.string.stream_info_detail), 14, Ui.SOFT, false), 3);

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

    private void refreshReminderButton(Button b) {
        boolean on = Prefs.showReminders(this);
        b.setText(getString(R.string.show_notifications) + " : " + (on ? "✓" : "—"));
        if (on) Ui.decorate(b, Ui.ACTIVE, Ui.GOLD, Ui.GOLD);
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
