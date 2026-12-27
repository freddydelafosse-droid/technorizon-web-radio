package fr.technorizon.radio;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

/** Notifications locales d'émission, réveil radio et reprogrammation au démarrage. */
public final class ReminderReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent intent) {
        String action = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            Reminders.rescheduleAll(c);
            return;
        }
        Reminders.ensureChannel(c);
        Intent open = new Intent(c, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
        PendingIntent tap = PendingIntent.getActivity(c, 42, open,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        String title;
        String text;
        String channel = Reminders.CHANNEL;
        if (Reminders.ACTION_WAKE.equals(action)) {
            title = c.getString(R.string.notif_wake_title);
            text = c.getString(R.string.notif_wake_text);
            // Lance le direct via le service média (volume progressif si
            // activé), puis reprogramme le prochain jour choisi.
            Intent play = new Intent(c, RadioService.class).setAction(
                    Prefs.wakeFade(c) ? RadioService.ACTION_PLAY_FADE : RadioService.ACTION_PLAY);
            try {
                if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(play);
                else c.startService(play);
            } catch (Exception ignored) {
                // Démarrage refusé en arrière-plan : la notification reste le réveil.
            }
            Reminders.rescheduleWake(c);
        } else if (Reminders.ACTION_BACK_IN_TIME.equals(action)) {
            if (!Prefs.backInTimeNotif(c)) return;
            title = c.getString(R.string.notif_back_title);
            text = c.getString(R.string.notif_back_text);
            Reminders.rescheduleBackInTime(c);
        } else if (Reminders.ACTION_GAME_DAILY.equals(action)) {
            if (!Prefs.gameDailyReminder(c)) return;
            Reminders.ensureGamesChannel(c);
            Intent openGame = new Intent(c, GameZoneActivity.class)
                    .putExtra(GameZoneActivity.KEY_TARGET, GameZoneActivity.TARGET_DAILY)
                    .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP
                            | Intent.FLAG_ACTIVITY_NEW_TASK);
            tap = PendingIntent.getActivity(c, 43, openGame,
                    PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            title = c.getString(R.string.games_reminder_title);
            text = c.getString(R.string.games_reminder_text);
            channel = Reminders.CHANNEL_GAMES;
            Reminders.rescheduleGameDaily(c);
        } else {
            String show = intent.getStringExtra(Reminders.EXTRA_TITLE);
            title = c.getString(R.string.notif_show_title, show == null ? "" : show);
            text = c.getString(R.string.notif_show_text);
            Reminders.rescheduleShows(c);
        }
        Notification notification = new Notification.Builder(c, channel)
                .setSmallIcon(R.drawable.ic_station)
                .setContentTitle(title)
                .setContentText(text)
                .setContentIntent(tap)
                .setAutoCancel(true)
                .build();
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        boolean allowed = Build.VERSION.SDK_INT < 33
                || c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                        == PackageManager.PERMISSION_GRANTED;
        if (nm != null && allowed) {
            nm.notify((int) (System.currentTimeMillis() % 100000), notification);
        }
    }
}
