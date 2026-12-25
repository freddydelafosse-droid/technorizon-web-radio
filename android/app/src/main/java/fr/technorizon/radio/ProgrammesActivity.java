package fr.technorizon.radio;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;

/**
 * Programmes (0.3.0) : émission en cours avec progression, à suivre,
 * sélecteur de jour sur 7 jours, descriptions et rappel par émission.
 */
public final class ProgrammesActivity extends Activity {
    private static final int WINDOW_DAYS = 7;
    private static final DateTimeFormatter CLOCK = DateTimeFormatter.ofPattern("HH:mm", Locale.ROOT);
    private LinearLayout agenda;
    private int selectedDay;
    private String uiSignature;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Prefs.applyUi(this);
        uiSignature = Prefs.uiSignature(this);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Ui.BACK);
        Ui.applyInsets(root, 19, 12, 0);
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        agenda = new LinearLayout(this);
        agenda.setOrientation(LinearLayout.VERTICAL);
        scroll.addView(agenda, new ScrollView.LayoutParams(-1, -2));
        LinearLayout.LayoutParams scrollParams = new LinearLayout.LayoutParams(-1, 0, 1f);
        scrollParams.topMargin = Ui.dp(this, 5);
        root.addView(scroll, scrollParams);
        root.addView(Ui.bottomNav(this, Ui.TAB_PROGRAMMES));
        setContentView(root);
        render();
    }

    @Override protected void onResume() {
        super.onResume();
        if (uiSignature != null && !uiSignature.equals(Prefs.uiSignature(this))) {
            recreate();
            return;
        }
        render();
    }

    private void render() {
        agenda.removeAllViews();
        TextView title = Ui.text(this, getString(R.string.tab_programmes), 28, Ui.WHITE, true);
        if (Build.VERSION.SDK_INT >= 28) title.setAccessibilityHeading(true);
        Ui.add(agenda, title, 13);
        Ui.add(agenda, Ui.text(this, getString(R.string.programmes_window), 14, Ui.SOFT, false), 3);

        LocalDate first = LocalDate.now(ProgrammeSchedule.PARIS);
        List<ProgrammeSchedule.Entry> entries;
        try (Reader source = new InputStreamReader(getAssets().open("programmes.txt"), StandardCharsets.UTF_8)) {
            entries = ProgrammeSchedule.from(source).between(first.minusDays(1), WINDOW_DAYS + 1);
        } catch (IOException e) {
            Ui.add(agenda, Ui.text(this, getString(R.string.programmes_unavailable), 15, Ui.SOFT, false), 18);
            return;
        }

        ZonedDateTime now = ZonedDateTime.now(ProgrammeSchedule.PARIS);
        ProgrammeSchedule.Entry current = null;
        ProgrammeSchedule.Entry upcoming = null;
        for (ProgrammeSchedule.Entry e : entries) {
            if (!now.isBefore(e.startsAt) && now.isBefore(e.endsAt)) current = e;
            else if (e.startsAt.isAfter(now) && upcoming == null) upcoming = e;
        }
        if (current != null) Ui.add(agenda, currentCard(current, now), 14);
        if (upcoming != null) {
            Ui.add(agenda, Ui.card(this,
                    getString(R.string.programmes_next_show) + " · " + CLOCK.format(upcoming.startsAt)
                            + " · " + upcoming.title,
                    description(upcoming.title), null), 10);
        }

        // Sélecteur de jour
        Configuration config = getResources().getConfiguration();
        Locale locale = config.getLocales().get(0);
        LinearLayout days = new LinearLayout(this);
        days.setOrientation(LinearLayout.HORIZONTAL);
        for (int i = 0; i < WINDOW_DAYS; i++) {
            LocalDate day = first.plusDays(i);
            String label = i == 0 ? getString(R.string.day_today)
                    : day.getDayOfWeek().getDisplayName(TextStyle.SHORT, locale);
            Button b = Ui.button(this, R.string.day_today, false);
            b.setText(label);
            b.setTextSize(12 * Prefs.textScale(this));
            if (i == selectedDay) Ui.decorate(b, Ui.ACTIVE, Ui.GOLD, Ui.GOLD);
            final int index = i;
            b.setOnClickListener(v -> {
                selectedDay = index;
                render();
            });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
            if (i > 0) lp.setMarginStart(Ui.dp(this, 4));
            days.addView(b, lp);
        }
        Ui.add(agenda, days, 18);

        LocalDate day = first.plusDays(selectedDay);
        DateTimeFormatter date = DateTimeFormatter.ofLocalizedDate(FormatStyle.FULL).withLocale(locale);
        String heading = selectedDay == 0
                ? getString(R.string.programmes_today, day.format(date)) : day.format(date);
        TextView dayView = Ui.text(this, heading, 16, Ui.PINK, true);
        if (Build.VERSION.SDK_INT >= 28) dayView.setAccessibilityHeading(true);
        Ui.add(agenda, dayView, 14);
        boolean filled = false;
        for (ProgrammeSchedule.Entry entry : entries) {
            if (!entry.startsAt.toLocalDate().equals(day)) continue;
            Ui.add(agenda, row(entry, now), 8);
            filled = true;
        }
        if (!filled) {
            Ui.add(agenda, Ui.text(this, getString(R.string.programmes_no_slot), 14, Ui.SOFT, false), 8);
        }
        Ui.add(agenda, Ui.text(this, getString(R.string.programmes_notice), 13, Ui.SOFT, false), 17);
        Ui.add(agenda, Ui.text(this, getString(R.string.live_badge), 12, Ui.CYAN, true), 6);
    }

    private View currentCard(ProgrammeSchedule.Entry entry, ZonedDateTime now) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        int h = Ui.dp(this, 15), v = Ui.dp(this, 12);
        card.setPadding(h, v, h, v);
        card.setBackground(Ui.bg(this, Ui.PANEL_HIGH, 16, Ui.GOLD));
        Ui.add(card, Ui.text(this, getString(R.string.programmes_current) + " · "
                + CLOCK.format(entry.startsAt) + " – " + CLOCK.format(entry.endsAt),
                13, Ui.GOLD, true), 0);
        Ui.add(card, Ui.text(this, entry.title, 20, Ui.WHITE, true), 4);
        String desc = description(entry.title);
        if (desc != null) Ui.add(card, Ui.text(this, desc, 13, Ui.SOFT, false), 3);
        long total = entry.endsAt.toEpochSecond() - entry.startsAt.toEpochSecond();
        long done = now.toEpochSecond() - entry.startsAt.toEpochSecond();
        ProgressBar bar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        bar.setMax(100);
        bar.setProgress(total > 0 ? (int) (100 * done / total) : 0);
        bar.setContentDescription(getString(R.string.programmes_remaining, CLOCK.format(entry.endsAt)));
        Ui.add(card, bar, 10);
        Ui.add(card, Ui.text(this,
                getString(R.string.programmes_remaining, CLOCK.format(entry.endsAt)),
                12, Ui.SOFT, false), 4);
        return card;
    }

    private View row(ProgrammeSchedule.Entry entry, ZonedDateTime now) {
        boolean current = !now.isBefore(entry.startsAt) && now.isBefore(entry.endsAt);
        boolean past = !entry.endsAt.isAfter(now);
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.HORIZONTAL);
        card.setGravity(Gravity.CENTER_VERTICAL);
        int h = Ui.dp(this, 13), v = Ui.dp(this, 10);
        card.setPadding(h, v, h, v);
        card.setBackground(Ui.bg(this, current ? Ui.PANEL_HIGH : Ui.PANEL, 15,
                current ? Ui.GOLD : Ui.STROKE));
        LinearLayout texts = new LinearLayout(this);
        texts.setOrientation(LinearLayout.VERTICAL);
        String times = getString(R.string.programmes_range,
                CLOCK.format(entry.startsAt), CLOCK.format(entry.endsAt));
        if (current) times = getString(R.string.now_on_air) + " · " + times;
        Ui.add(texts, Ui.text(this, times, 13, current ? Ui.GOLD : Ui.CYAN, true), 0);
        Ui.add(texts, Ui.text(this, entry.title, 16, past ? Ui.SOFT : Ui.WHITE, true), 3);
        String desc = description(entry.title);
        if (desc != null) Ui.add(texts, Ui.text(this, desc, 12, Ui.SOFT, false), 2);
        card.addView(texts, new LinearLayout.LayoutParams(0, -2, 1f));
        if (!past && !current) {
            String key = Reminders.entryKey(entry);
            boolean on = Prefs.entryReminder(this, key) || Prefs.showReminders(this);
            Button bell = Ui.button(this, on ? R.string.reminder_on : R.string.reminder_off, false);
            bell.setText(on ? "🔔" : "🔕");
            bell.setContentDescription(getString(on ? R.string.reminder_on : R.string.reminder_off));
            if (on) Ui.decorate(bell, Ui.ACTIVE, Ui.GOLD, Ui.GOLD);
            bell.setOnClickListener(view -> {
                boolean nowOn = !Prefs.entryReminder(this, key);
                Prefs.setEntryReminder(this, key, nowOn);
                if (nowOn && Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                                != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7);
                }
                Reminders.rescheduleShows(this);
                Toast.makeText(this, nowOn
                        ? getString(R.string.reminder_set_toast, entry.title)
                        : getString(R.string.reminder_cancelled_toast), Toast.LENGTH_SHORT).show();
                render();
            });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2);
            lp.setMarginStart(Ui.dp(this, 8));
            card.addView(bell, lp);
        }
        return card;
    }

    /** Descriptions factuelles des émissions de la grille. */
    private String description(String title) {
        if (title == null) return null;
        if (title.startsWith("Back In Time 80")) return "Les tubes dance des années 1980.";
        if (title.startsWith("Back In Time 90")) return "Eurodance et dance des années 1990.";
        if (title.startsWith("Back In Time 2000")) return "Les hits dance des années 2000.";
        if (title.startsWith("Back In Time 2010")) return "Les hits dance des années 2010.";
        if (title.startsWith("Back In Time 2020")) return "Les hits dance des années 2020.";
        if (title.startsWith("Back In Time Mix")) return "Le meilleur des décennies dance, en mix.";
        if (title.contains("Club")) return "Le club à la maison, en direct le soir.";
        if (title.contains("Anthologie")) return "Les classiques dance et électro.";
        if (title.contains("Furax")) return "Le samedi soir en mode furax, techno et électro.";
        return null;
    }
}
