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
import java.time.DayOfWeek;
import java.time.format.TextStyle;
import java.util.Locale;

/**
 * Écran Confort (0.16.0, un seul écran, cartes courtes alignées à gauche) :
 * réveil radio (heure, jours, volume progressif), minuteur de sommeil
 * (15/30/45/60 min, fondu) et notifications opt-in uniquement — émissions
 * en direct, défi du jour, Back In Time. Tout est désactivé par défaut,
 * tout se coupe en un toucher, tout est 100 % local (aucun serveur).
 * Accès unique : Réglages, là où vivaient déjà réveil et minuteur.
 */
public final class ComfortActivity extends Activity {
    private TextView wakeLine;
    private TextView sleepLine;
    private Button[] dayButtons;
    private Button wakeFadeButton;
    private Button sleepFadeButton;
    private Button showsButton;
    private Button dailyButton;
    private Button backButton;
    private String pendingCategory;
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

        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(android.view.Gravity.CENTER_VERTICAL);
        Button back = Ui.button(this, R.string.back, false);
        back.setText("‹");
        back.setTextSize(22 * Prefs.textScale(this) * Ui.scale());
        back.setContentDescription(getString(R.string.back));
        back.setOnClickListener(v -> finish());
        head.addView(back, new LinearLayout.LayoutParams(Ui.dp(this, 52), Ui.dp(this, 52)));
        LinearLayout headTexts = Ui.compactHeader(this, getString(R.string.comfort_title),
                getString(R.string.comfort_detail));
        LinearLayout.LayoutParams headLp = new LinearLayout.LayoutParams(0, -2, 1f);
        headLp.setMarginStart(Ui.dp(this, 10));
        head.addView(headTexts, headLp);
        Ui.add(body, head, 0);

        Ui.addWeighted(body, wakeCard(), 9, 1.35f);
        Ui.addWeighted(body, sleepCard(), 8, 1f);
        Ui.addWeighted(body, notificationsCard(), 8, 1.25f);

        root.addView(Ui.bottomNav(this, Ui.TAB_MORE));
        setContentView(root);
        refresh();
    }

    // --- Réveil radio : heure, jours, volume progressif ---
    private LinearLayout wakeCard() {
        LinearLayout card = sectionCard(getString(R.string.wake_radio));
        wakeLine = Ui.text(this, "", 12, Ui.SOFT, false);
        wakeLine.setMaxLines(1);
        Ui.add(card, wakeLine, 2);

        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        Button setWake = smallButton(R.string.wake_set);
        setWake.setOnClickListener(v -> pickWake());
        addToRow(row, setWake);
        Button clearWake = smallButton(R.string.wake_disable);
        clearWake.setOnClickListener(v -> {
            Prefs.clearWake(this);
            Reminders.rescheduleWake(this);
            refresh();
        });
        addToRow(row, clearWake);
        Ui.add(card, row, 6);

        // Jours de la semaine, lettre locale (lundi = bit 0).
        LinearLayout days = new LinearLayout(this);
        days.setOrientation(LinearLayout.HORIZONTAL);
        dayButtons = new Button[7];
        for (int i = 0; i < 7; i++) {
            final int bit = 1 << i;
            Button day = smallButton(R.string.wake_days);
            day.setText(DayOfWeek.of(i + 1).getDisplayName(
                    TextStyle.NARROW, Locale.getDefault()));
            day.setContentDescription(DayOfWeek.of(i + 1).getDisplayName(
                    TextStyle.FULL, Locale.getDefault()));
            day.setOnClickListener(v -> {
                int mask = Prefs.wakeDays(this);
                int next = mask ^ bit;
                if (next == 0) return; // au moins un jour, jamais zéro
                Prefs.setWakeDays(this, next);
                Reminders.rescheduleWake(this);
                refresh();
            });
            dayButtons[i] = day;
            addToRow(days, day);
        }
        Ui.add(card, days, 6);

        wakeFadeButton = smallButton(R.string.wake_fade);
        wakeFadeButton.setOnClickListener(v -> {
            Prefs.setWakeFade(this, !Prefs.wakeFade(this));
            refresh();
        });
        Ui.add(card, wakeFadeButton, 6);

        if (!Reminders.canExact(this)) {
            Button exact = smallButton(R.string.exact_alarm_needed);
            exact.setTextSize(11 * Prefs.textScale(this) * Ui.scale());
            exact.setOnClickListener(v -> {
                if (Build.VERSION.SDK_INT >= 31) {
                    startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                            Uri.parse("package:" + getPackageName())));
                }
            });
            Ui.add(card, exact, 6);
        }
        return card;
    }

    // --- Minuteur de sommeil : 15/30/45/60, fondu ou arrêt net ---
    private LinearLayout sleepCard() {
        LinearLayout card = sectionCard(getString(R.string.sleep_timer));
        sleepLine = Ui.text(this, "", 12, Ui.SOFT, false);
        sleepLine.setMaxLines(1);
        Ui.add(card, sleepLine, 2);
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        int[] minutes = {0, 15, 30, 45, 60};
        for (int m : minutes) {
            Button b = smallButton(m == 0 ? R.string.sleep_off : R.string.sleep_minutes);
            if (m > 0) b.setText(getString(R.string.sleep_minutes, m));
            b.setOnClickListener(v -> {
                Prefs.setSleepUntil(this, m == 0 ? 0L
                        : System.currentTimeMillis() + m * 60_000L);
                refresh();
            });
            addToRow(row, b);
        }
        Ui.add(card, row, 6);
        sleepFadeButton = smallButton(R.string.sleep_fade);
        sleepFadeButton.setOnClickListener(v -> {
            Prefs.setSleepFade(this, !Prefs.sleepFade(this));
            refresh();
        });
        Ui.add(card, sleepFadeButton, 6);
        return card;
    }

    // --- Notifications : opt-in uniquement, désactivées par défaut ---
    private LinearLayout notificationsCard() {
        LinearLayout card = sectionCard(getString(R.string.notif_title));
        TextView detail = Ui.text(this, getString(R.string.notif_detail), 11, Ui.SOFT, false);
        detail.setMaxLines(2);
        detail.setEllipsize(android.text.TextUtils.TruncateAt.END);
        Ui.add(card, detail, 2);

        showsButton = smallButton(R.string.notif_shows);
        showsButton.setOnClickListener(v -> toggleCategory("shows",
                !Prefs.showReminders(this)));
        Ui.add(card, showsButton, 6);

        dailyButton = smallButton(R.string.notif_daily);
        dailyButton.setOnClickListener(v -> toggleCategory("daily",
                !Prefs.gameDailyReminder(this)));
        Ui.add(card, dailyButton, 6);

        backButton = smallButton(R.string.notif_back);
        backButton.setOnClickListener(v -> toggleCategory("back",
                !Prefs.backInTimeNotif(this)));
        Ui.add(card, backButton, 6);
        return card;
    }

    private void toggleCategory(String category, boolean on) {
        setCategory(category, on);
        if (on) ensureNotificationPermission(category);
        Reminders.rescheduleAll(this);
        refresh();
    }

    private void setCategory(String category, boolean on) {
        if ("shows".equals(category)) Prefs.setShowReminders(this, on);
        else if ("daily".equals(category)) Prefs.setGameDailyReminder(this, on);
        else Prefs.setBackInTimeNotif(this, on);
    }

    private void pickWake() {
        int hour = Prefs.wakeHour(this);
        new TimePickerDialog(this, (view, h, m) -> {
            Prefs.setWake(this, h, m);
            ensureNotificationPermission("wake");
            Reminders.rescheduleWake(this);
            refresh();
            Toast.makeText(this, getString(R.string.wake_active,
                    String.format(Locale.ROOT, "%02d:%02d", h, m)), Toast.LENGTH_SHORT).show();
        }, hour < 0 ? 7 : hour, Prefs.wakeMinute(this), true).show();
    }

    private void ensureNotificationPermission(String category) {
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
            pendingCategory = category;
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7);
        }
    }

    @Override public void onRequestPermissionsResult(int requestCode,
            String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        boolean granted = grantResults.length > 0
                && grantResults[0] == PackageManager.PERMISSION_GRANTED;
        if (!granted && pendingCategory != null && !"wake".equals(pendingCategory)) {
            // Refus = la catégorie reste désactivée, message clair.
            setCategory(pendingCategory, false);
            Reminders.rescheduleAll(this);
            Toast.makeText(this, R.string.games_reminder_denied, Toast.LENGTH_LONG).show();
        }
        pendingCategory = null;
        refresh();
    }

    @Override protected void onResume() {
        super.onResume();
        if (uiSignature != null && !uiSignature.equals(Prefs.uiSignature(this))) recreate();
        refresh();
    }

    private void refresh() {
        if (wakeLine == null) return;
        int hour = Prefs.wakeHour(this);
        wakeLine.setText(hour < 0 ? getString(R.string.wake_none)
                : getString(R.string.wake_active,
                        String.format(Locale.ROOT, "%02d:%02d", hour, Prefs.wakeMinute(this))));
        int mask = Prefs.wakeDays(this);
        for (int i = 0; i < 7; i++) {
            boolean on = (mask & (1 << i)) != 0;
            dayButtons[i].setSelected(on);
            if (on) Ui.decorate(dayButtons[i], Ui.ACTIVE, Ui.ACCENT, Ui.ACCENT);
            else Ui.decorate(dayButtons[i], Ui.PANEL, Ui.WHITE, Ui.STROKE);
        }
        refreshToggle(wakeFadeButton, R.string.wake_fade, Prefs.wakeFade(this));
        long remaining = Prefs.sleepUntil(this) - System.currentTimeMillis();
        sleepLine.setText(remaining > 0
                ? getString(R.string.sleep_active, (int) Math.ceil(remaining / 60_000.0))
                : getString(R.string.sleep_off));
        refreshToggle(sleepFadeButton, R.string.sleep_fade, Prefs.sleepFade(this));
        refreshToggle(showsButton, R.string.notif_shows, Prefs.showReminders(this));
        refreshToggle(dailyButton, R.string.notif_daily, Prefs.gameDailyReminder(this));
        refreshToggle(backButton, R.string.notif_back, Prefs.backInTimeNotif(this));
    }

    private void refreshToggle(Button b, int label, boolean on) {
        if (b == null) return;
        b.setText(getString(label) + " : " + (on ? "✓" : "—"));
        b.setSelected(on);
        if (on) Ui.decorate(b, Ui.ACTIVE, Ui.ACCENT, Ui.ACCENT);
        else Ui.decorate(b, Ui.PANEL, Ui.WHITE, Ui.STROKE);
    }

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

    private Button smallButton(int label) {
        Button b = Ui.button(this, label, false);
        b.setTextSize(12 * Prefs.textScale(this) * Ui.scale());
        b.setMinHeight(Ui.dp(this, 48));
        b.setPadding(Ui.dp(this, 2), Ui.dp(this, 4), Ui.dp(this, 2), Ui.dp(this, 4));
        Ui.fitLabel(b, 12, 9, 1);
        return b;
    }

    private void addToRow(LinearLayout row, android.view.View v) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
        if (row.getChildCount() != 0) lp.setMarginStart(Ui.dp(this, 7));
        row.addView(v, lp);
    }
}
