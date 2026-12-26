package fr.technorizon.radio;

import android.app.PendingIntent;
import android.content.Intent;
import androidx.annotation.OptIn;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;

@OptIn(markerClass = UnstableApi.class)
public final class RadioService extends MediaSessionService {
    static final String ACTION_PLAY = "fr.technorizon.radio.PLAY";
    private MediaSession session;
    private final android.os.Handler handler =
            new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable sleepCheck = new Runnable() {
        @OptIn(markerClass = UnstableApi.class)
        @Override public void run() {
            long until = Prefs.sleepUntil(RadioService.this);
            if (until > 0 && System.currentTimeMillis() >= until) {
                Prefs.setSleepUntil(RadioService.this, 0L);
                if (session != null) session.getPlayer().pause();
            }
            handler.postDelayed(this, 20_000L);
        }
    };

    @OptIn(markerClass = UnstableApi.class)
    @Override public void onCreate() {
        super.onCreate();
        ExoPlayer player = new ExoPlayer.Builder(this)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(C.USAGE_MEDIA)
                        .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC).build(), true)
                .setHandleAudioBecomingNoisy(true).setWakeMode(C.WAKE_MODE_NETWORK).build();
        // Queue one fixed station, but don't prepare or connect until the user presses Play.
        player.setMediaItem(Station.liveItem(getString(R.string.live_badge)));
        Intent open = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent activity = PendingIntent.getActivity(this, 0, open,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        session = new MediaSession.Builder(this, player).setSessionActivity(activity)
                .setCallback(new MediaSession.Callback() {
                    @OptIn(markerClass = UnstableApi.class)
                    @Override public MediaSession.ConnectionResult onConnect(
                            MediaSession s, MediaSession.ControllerInfo controller) {
                        if (controller.getUid() != android.os.Process.myUid()
                                && !controller.isTrusted()
                                && !s.isMediaNotificationController(controller)) {
                            return MediaSession.ConnectionResult.reject();
                        }
                        Player.Commands commands = s.getPlayer().getAvailableCommands().buildUpon()
                                .remove(Player.COMMAND_SET_MEDIA_ITEM)
                                .remove(Player.COMMAND_CHANGE_MEDIA_ITEMS)
                                .remove(Player.COMMAND_SEEK_IN_CURRENT_MEDIA_ITEM)
                                .remove(Player.COMMAND_SEEK_TO_DEFAULT_POSITION)
                                .remove(Player.COMMAND_SEEK_TO_MEDIA_ITEM)
                                .remove(Player.COMMAND_SEEK_TO_PREVIOUS)
                                .remove(Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM)
                                .remove(Player.COMMAND_SEEK_TO_NEXT)
                                .remove(Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM)
                                .remove(Player.COMMAND_SEEK_BACK)
                                .remove(Player.COMMAND_SEEK_FORWARD).build();
                        return new MediaSession.ConnectionResult.AcceptedResultBuilder(s)
                                .setAvailablePlayerCommands(commands).build();
                    }
                }).build();
        handler.post(sleepCheck);
    }

    @OptIn(markerClass = UnstableApi.class)
    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        int result = super.onStartCommand(intent, flags, startId);
        if (intent != null && ACTION_PLAY.equals(intent.getAction()) && session != null) {
            Player player = session.getPlayer();
            if (player.getPlaybackState() == Player.STATE_IDLE
                    || player.getPlaybackState() == Player.STATE_ENDED) {
                player.prepare();
            }
            player.play();
        }
        return result;
    }

    @OptIn(markerClass = UnstableApi.class)
    @Override public MediaSession onGetSession(MediaSession.ControllerInfo controller) {
        return session;
    }

    @OptIn(markerClass = UnstableApi.class)
    @Override public void onDestroy() {
        if (session != null) {
            session.getPlayer().release();
            session.release();
            session = null;
        }
        super.onDestroy();
    }
}
