package fr.technorizon.radio;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.io.InputStreamReader;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import java.util.List;

/**
 * Rappels d'émission et réveil radio, 100 % locaux (AlarmManager),
 * sans aucun serveur. Les alarmes exactes demandent l'autorisation
 * système sur Android 12+ ; sinon on retombe sur une alarme approchée.
 */
final class Reminders {
    static final String ACTION_SHOW = "fr.technorizon.radio.SHOW_REMINDER";
    static final String ACTION_WAKE = "fr.technorizon.radio.WAKE_RADIO";
    static final String ACTION_GAME_DAILY = "fr.technorizon.radio.GAME_DAILY_REMINDER";
    static final String ACTION_BACK_IN_TIME = "fr.technorizon.radio.BACK_IN_TIME";
    private static final int BACK_IN_TIME_ID = 900003;
    static final String CHANNEL_GAMES = "technorizon_games";
    private static final int GAME_DAILY_ID = 900002;
    static final String EXTRA_TITLE = "title";
    static final String CHANNEL = "technorizon_shows";
    private static final int WAKE_ID = 900001;

    static void ensureChannel(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm != null && nm.getNotificationChannel(CHANNEL) == null) {
            nm.createNotificationChannel(new NotificationChannel(
                    CHANNEL, c.getString(R.string.show_notifications),
                    NotificationManager.IMPORTANCE_DEFAULT));
        }
    }

    static void ensureGamesChannel(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm != null && nm.getNotificationChannel(CHANNEL_GAMES) == null) {
            nm.createNotificationChannel(new NotificationChannel(
                    CHANNEL_GAMES, c.getString(R.string.games_reminder_channel),
                    NotificationManager.IMPORTANCE_DEFAULT));
        }
    }

    static boolean canExact(Context c) {
        if (Build.VERSION.SDK_INT < 31) return true;
        AlarmManager am = c.getSystemService(AlarmManager.class);
        return am != null && am.canScheduleExactAlarms();
    }

    private static void schedule(Context c, long atMs, PendingIntent pi) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (am == null) return;
        if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, atMs, pi);
        } else {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, atMs, pi);
        }
    }

    private static PendingIntent showIntent(Context c, ProgrammeSchedule.Entry e) {
        Intent intent = new Intent(c, ReminderReceiver.class)
                .setAction(ACTION_SHOW)
                .putExtra(EXTRA_TITLE, e.title);
        int id = 100000 + Math.floorMod(
                (e.title + e.startsAt.toEpochSecond()).hashCode(), 700000);
        return PendingIntent.getBroadcast(c, id, intent,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static String entryKey(ProgrammeSchedule.Entry e) {
        return e.startsAt.toLocalDate() + "_" + e.title.hashCode();
    }

    /** (Re)programme les rappels des 7 prochains jours selon les réglages. */
    static void rescheduleShows(Context c) {
        ensureChannel(c);
        boolean all = Prefs.showReminders(c);
        try (Reader source = new InputStreamReader(
                c.getAssets().open("programmes.txt"), StandardCharsets.UTF_8)) {
            ZonedDateTime now = ZonedDateTime.now(ProgrammeSchedule.PARIS);
            List<ProgrammeSchedule.Entry> entries = ProgrammeSchedule.from(source)
                    .between(LocalDate.now(ProgrammeSchedule.PARIS), 8);
            AlarmManager am = c.getSystemService(AlarmManager.class);
            for (ProgrammeSchedule.Entry e : entries) {
                if (!e.startsAt.isAfter(now)) continue;
                PendingIntent pi = showIntent(c, e);
                if (all || Prefs.entryReminder(c, entryKey(e))) {
                    schedule(c, e.startsAt.toInstant().toEpochMilli(), pi);
                } else if (am != null) {
                    am.cancel(pi);
                }
            }
        } catch (Exception ignored) {
            // Grille illisible : aucun rappel, l'application reste utilisable.
        }
    }

    /** Programme le prochain réveil radio (demain si l'heure est passée). */
    static void rescheduleWake(Context c) {
        ensureChannel(c);
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (am == null) return;
        Intent intent = new Intent(c, ReminderReceiver.class).setAction(ACTION_WAKE);
        PendingIntent pi = PendingIntent.getBroadcast(c, WAKE_ID, intent,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        int hour = Prefs.wakeHour(c);
        if (hour < 0) {
            am.cancel(pi);
            return;
        }
        ZonedDateTime now = ZonedDateTime.now(ProgrammeSchedule.PARIS);
        int mask = Prefs.wakeDays(c);
        ZonedDateTime at = null;
        for (int add = 0; add < 8; add++) {
            ZonedDateTime candidate = now.toLocalDate().plusDays(add)
                    .atTime(LocalTime.of(hour, Prefs.wakeMinute(c)))
                    .atZone(ProgrammeSchedule.PARIS);
            int bit = 1 << (candidate.getDayOfWeek().getValue() - 1);
            if ((mask & bit) != 0 && candidate.isAfter(now)) {
                at = candidate;
                break;
            }
        }
        if (at != null) schedule(c, at.toInstant().toEpochMilli(), pi);
    }

    /** Rappel du défi du jour, seulement si activé : prochain 10 h Paris, 100 % local. */
    static void rescheduleGameDaily(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (am == null) return;
        Intent intent = new Intent(c, ReminderReceiver.class).setAction(ACTION_GAME_DAILY);
        PendingIntent pi = PendingIntent.getBroadcast(c, GAME_DAILY_ID, intent,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        if (!Prefs.gameDailyReminder(c)) {
            am.cancel(pi);
            return;
        }
        ensureGamesChannel(c);
        ZonedDateTime now = ZonedDateTime.now(ProgrammeSchedule.PARIS);
        ZonedDateTime at = now.toLocalDate().atTime(LocalTime.of(10, 0))
                .atZone(ProgrammeSchedule.PARIS);
        if (!at.isAfter(now)) at = at.plusDays(1);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,
                at.toInstant().toEpochMilli(), pi);
    }

    /**
     * Back In Time (opt-in uniquement) : notification locale au début de
     * l'émission, lundi-vendredi 18 h, heure de Paris. Aucune détection
     * titre par titre côté serveur : c'est un rappel d'émission, honnête.
     */
    static void rescheduleBackInTime(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (am == null) return;
        Intent intent = new Intent(c, ReminderReceiver.class).setAction(ACTION_BACK_IN_TIME);
        PendingIntent pi = PendingIntent.getBroadcast(c, BACK_IN_TIME_ID, intent,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        if (!Prefs.backInTimeNotif(c)) {
            am.cancel(pi);
            return;
        }
        ensureChannel(c);
        ZonedDateTime now = ZonedDateTime.now(ProgrammeSchedule.PARIS);
        for (int add = 0; add < 8; add++) {
            ZonedDateTime at = now.toLocalDate().plusDays(add)
                    .atTime(LocalTime.of(18, 0)).atZone(ProgrammeSchedule.PARIS);
            if (at.getDayOfWeek().getValue() <= 5 && at.isAfter(now)) {
                schedule(c, at.toInstant().toEpochMilli(), pi);
                return;
            }
        }
    }

    static void rescheduleAll(Context c) {
        rescheduleShows(c);
        rescheduleWake(c);
        rescheduleGameDaily(c);
        rescheduleBackInTime(c);
    }

    private Reminders() {}
}
