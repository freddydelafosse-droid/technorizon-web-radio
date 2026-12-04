package fr.technorizon.radio;

import android.app.Activity;
import android.content.res.Configuration;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.util.List;
import java.util.Locale;

public final class ProgrammesActivity extends Activity {
    private static final int WINDOW_DAYS = 7;
    private static final DateTimeFormatter CLOCK = DateTimeFormatter.ofPattern("HH:mm", Locale.ROOT);
    private LinearLayout agenda;
    private LocalDate shownDate;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Ui.BACK);
        Ui.applyInsets(root, 19, 12, 12);
        Ui.add(root, Ui.primaryTabs(this, true, this::finish), 0);

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        agenda = new LinearLayout(this);
        agenda.setOrientation(LinearLayout.VERTICAL);
        scroll.addView(agenda, new ScrollView.LayoutParams(-1, -2));
        LinearLayout.LayoutParams scrollParams = new LinearLayout.LayoutParams(-1, 0, 1f);
        scrollParams.topMargin = Ui.dp(this, 5);
        root.addView(scroll, scrollParams);
        setContentView(root);
    }

    @Override protected void onResume() {
        super.onResume();
        LocalDate today = LocalDate.now(ProgrammeSchedule.PARIS);
        if (!today.equals(shownDate)) render(today);
    }

    private void render(LocalDate first) {
        shownDate = first;
        agenda.removeAllViews();
        TextView title = Ui.text(this, getString(R.string.tab_programmes), 28, Ui.WHITE, true);
        if (android.os.Build.VERSION.SDK_INT >= 28) title.setAccessibilityHeading(true);
        Ui.add(agenda, title, 13);
        Ui.add(agenda, Ui.text(this, getString(R.string.programmes_window), 14, Ui.SOFT, false), 3);
        Ui.add(agenda, Ui.text(this, getString(R.string.live_badge), 12, Ui.CYAN, true), 8);

        List<ProgrammeSchedule.Entry> entries;
        try (Reader source = new InputStreamReader(getAssets().open("programmes.txt"), StandardCharsets.UTF_8)) {
            entries = ProgrammeSchedule.from(source).between(first, WINDOW_DAYS);
        } catch (IOException e) {
            Ui.add(agenda, Ui.text(this, getString(R.string.programmes_unavailable), 15,
                    Ui.SOFT, false), 18);
            return;
        }
        Configuration config = getResources().getConfiguration();
        Locale locale = config.getLocales().get(0);
        DateTimeFormatter date = DateTimeFormatter.ofLocalizedDate(FormatStyle.FULL).withLocale(locale);
        for (int i = 0; i < WINDOW_DAYS; i++) {
            LocalDate day = first.plusDays(i);
            String dateLabel = day.format(date);
            String heading = i == 0 ? getString(R.string.programmes_today, dateLabel) : dateLabel;
            TextView dayView = Ui.text(this, heading, 15, i == 0 ? Ui.PINK : Ui.SOFT, true);
            if (android.os.Build.VERSION.SDK_INT >= 28) dayView.setAccessibilityHeading(true);
            Ui.add(agenda, dayView, 18);
            boolean filled = false;
            for (ProgrammeSchedule.Entry entry : entries) {
                if (!entry.startsAt.toLocalDate().equals(day)) continue;
                Ui.add(agenda, row(entry), 6);
                filled = true;
            }
            if (!filled) Ui.add(agenda, Ui.text(this, getString(R.string.programmes_no_slot), 14,
                    Ui.SOFT, false), 6);
        }
        Ui.add(agenda, Ui.text(this, getString(R.string.programmes_notice), 13, Ui.SOFT, false), 17);
    }

    private View row(ProgrammeSchedule.Entry entry) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER_VERTICAL);
        int h = Ui.dp(this, 13), v = Ui.dp(this, 8);
        card.setPadding(h, v, h, v);
        card.setBackground(Ui.bg(this, Ui.PANEL, 15, Ui.STROKE));
        String times = getString(R.string.programmes_range, CLOCK.format(entry.startsAt), CLOCK.format(entry.endsAt));
        Ui.add(card, Ui.text(this, times, 13, Ui.CYAN, true), 0);
        Ui.add(card, Ui.text(this, entry.title, 16, Ui.WHITE, true), 3);
        return card;
    }
}
