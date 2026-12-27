package fr.technorizon.radio;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.annotation.OptIn;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;
import com.google.common.util.concurrent.ListenableFuture;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/**
 * Mode voiture (0.16.0) : très gros boutons, très lisible, aucune
 * distraction — lecture/pause, favori, demander ce titre, volume.
 * Pas de navigation basse, pas de bandeau, écran gardé allumé.
 * Accès unique : le bouton « Mode voiture » du Direct.
 */
@OptIn(markerClass = UnstableApi.class)
public final class CarActivity extends Activity {
    private Button play;
    private Button favourite;
    private TextView track;
    private String currentTrack = "";
    private ListenableFuture<MediaController> pending;
    private MediaController controller;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private boolean visible;
    private final Runnable ticker = new Runnable() {
        @Override public void run() {
            if (!visible) return;
            fetchTrack();
            handler.postDelayed(this, 25_000L);
        }
    };
    private final Player.Listener listener = new Player.Listener() {
        @OptIn(markerClass = UnstableApi.class)
        @Override public void onEvents(Player player, Player.Events events) { refresh(); }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Prefs.applyUi(this);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Ui.BACK);
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        Ui.applyRootInsets(root, body, 16, 8, 10);
        root.addView(body, new LinearLayout.LayoutParams(-1, 0, 1f));

        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(Gravity.CENTER_VERTICAL);
        TextView title = Ui.text(this, getString(R.string.car_mode), 22, Ui.WHITE, true);
        title.setMaxLines(1);
        head.addView(title, new LinearLayout.LayoutParams(0, -2, 1f));
        Button exit = Ui.button(this, R.string.car_exit, false);
        exit.setTextSize(15 * Prefs.textScale(this) * Ui.scale());
        exit.setMinHeight(Ui.dp(this, 56));
        exit.setOnClickListener(v -> finish());
        head.addView(exit, new LinearLayout.LayoutParams(Ui.dp(this, 110), Ui.dp(this, 56)));
        Ui.add(body, head, 0);

        track = Ui.text(this, getString(R.string.track_loading), 24, Ui.WHITE, true);
        track.setMaxLines(2);
        track.setEllipsize(android.text.TextUtils.TruncateAt.END);
        track.setGravity(Gravity.CENTER);
        Ui.addWeighted(body, track, 10, 0.8f);

        // Lecture/pause : le plus gros bouton de l'écran.
        play = Ui.button(this, R.string.play, true);
        play.setText("▶");
        play.setTextSize(56 * Prefs.textScale(this) * Ui.scale());
        play.setContentDescription(getString(R.string.play));
        play.setOnClickListener(v -> toggle());
        Ui.addWeighted(body, play, 8, 1.6f);

        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        favourite = bigButton("♡", R.string.favourite_add);
        favourite.setOnClickListener(v -> {
            Prefs.toggleFavourite(this, currentTrack);
            refreshFavourite();
        });
        row.addView(favourite, new LinearLayout.LayoutParams(0, -1, 1f));
        Button request = bigButton("♪", R.string.request_this);
        request.setOnClickListener(v -> {
            if (currentTrack.isEmpty()) return;
            Ui.go(this, new Intent(this, SectionActivity.class)
                    .putExtra(SectionActivity.KEY_SECTION,
                            Station.Section.DEDICATIONS.name())
                    .putExtra(SectionActivity.KEY_REQUEST_TRACK, currentTrack));
        });
        LinearLayout.LayoutParams requestLp = new LinearLayout.LayoutParams(0, -1, 1f);
        requestLp.setMarginStart(Ui.dp(this, 10));
        row.addView(request, requestLp);
        Ui.addWeighted(body, row, 10, 1f);

        LinearLayout volumeRow = new LinearLayout(this);
        volumeRow.setOrientation(LinearLayout.HORIZONTAL);
        Button down = bigButton("−", R.string.car_volume_down);
        down.setOnClickListener(v -> volume(AudioManager.ADJUST_LOWER));
        volumeRow.addView(down, new LinearLayout.LayoutParams(0, -1, 1f));
        Button up = bigButton("+", R.string.car_volume_up);
        up.setOnClickListener(v -> volume(AudioManager.ADJUST_RAISE));
        LinearLayout.LayoutParams upLp = new LinearLayout.LayoutParams(0, -1, 1f);
        upLp.setMarginStart(Ui.dp(this, 10));
        volumeRow.addView(up, upLp);
        Ui.addWeighted(body, volumeRow, 10, 1f);

        TextView note = Ui.text(this, getString(R.string.car_note), 12, Ui.SOFT, false);
        note.setMaxLines(1);
        note.setGravity(Gravity.CENTER);
        Ui.add(body, note, 10);

        setContentView(root);
        refresh();
    }

    private Button bigButton(String glyph, int description) {
        Button b = Ui.button(this, description, false);
        b.setText(glyph);
        b.setTextSize(40 * Prefs.textScale(this) * Ui.scale());
        b.setContentDescription(getString(description));
        b.setMinHeight(Ui.dp(this, 84));
        return b;
    }

    private void volume(int direction) {
        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
            am.adjustStreamVolume(AudioManager.STREAM_MUSIC, direction,
                    AudioManager.FLAG_SHOW_UI);
        }
    }

    private void fetchTrack() {
        io.execute(() -> {
            try {
                HttpURLConnection conn = (HttpURLConnection) new URL(
                        "https://radio.technorizon.fr/api/nowplaying/technorizon")
                        .openConnection();
                conn.setConnectTimeout(6000);
                conn.setReadTimeout(6000);
                conn.setRequestProperty("Accept", "application/json");
                StringBuilder out = new StringBuilder();
                try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                        conn.getInputStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) out.append(line);
                }
                JSONObject song = new JSONObject(out.toString())
                        .getJSONObject("now_playing").getJSONObject("song");
                String title = song.optString("title").trim();
                String artist = song.optString("artist").trim();
                String label = artist.isEmpty() ? title : artist + " — " + title;
                handler.post(() -> {
                    if (!visible || label.isEmpty()) return;
                    currentTrack = label;
                    track.setText(label);
                    refreshFavourite();
                });
            } catch (Exception ignored) {
                // Hors ligne : on garde le dernier titre affiché.
            }
        });
    }

    private void refreshFavourite() {
        boolean fav = Prefs.isFavourite(this, currentTrack);
        favourite.setText(fav ? "♥" : "♡");
        favourite.setContentDescription(getString(
                fav ? R.string.favourite_remove : R.string.favourite_add));
        if (fav) Ui.decorate(favourite, Ui.ACTIVE, Ui.MAGENTA, Ui.MAGENTA);
        else Ui.decorate(favourite, Ui.PANEL, Ui.WHITE, Ui.STROKE);
    }

    @Override protected void onStart() {
        super.onStart();
        visible = true;
        connect();
        handler.removeCallbacks(ticker);
        handler.post(ticker);
    }

    @OptIn(markerClass = UnstableApi.class)
    private void connect() {
        if (pending != null) return;
        SessionToken token = new SessionToken(this,
                new ComponentName(this, RadioService.class));
        ListenableFuture<MediaController> attempt =
                new MediaController.Builder(this, token).buildAsync();
        pending = attempt;
        attempt.addListener(() -> {
            if (pending != attempt) return;
            try {
                controller = attempt.get();
                controller.addListener(listener);
            } catch (ExecutionException | java.util.concurrent.CancellationException ignored) {
                pending = null;
            } catch (InterruptedException ignored) {
                Thread.currentThread().interrupt();
                pending = null;
            }
            refresh();
        }, command -> new Handler(getMainLooper()).post(command));
    }

    @OptIn(markerClass = UnstableApi.class)
    @Override protected void onStop() {
        visible = false;
        handler.removeCallbacks(ticker);
        if (controller != null) controller.removeListener(listener);
        if (pending != null) MediaController.releaseFuture(pending);
        controller = null;
        pending = null;
        super.onStop();
    }

    @Override protected void onDestroy() {
        io.shutdownNow();
        super.onDestroy();
    }

    @OptIn(markerClass = UnstableApi.class)
    private void toggle() {
        if (controller == null) { connect(); return; }
        if (controller.getPlayWhenReady() && controller.getPlayerError() == null
                && controller.getPlaybackState() != Player.STATE_ENDED) {
            controller.pause();
        } else {
            if (controller.getPlaybackState() == Player.STATE_ENDED) {
                controller.stop();
                controller.prepare();
            } else if (controller.getPlaybackState() == Player.STATE_IDLE) {
                controller.prepare();
            }
            controller.play();
        }
        refresh();
    }

    @OptIn(markerClass = UnstableApi.class)
    private void refresh() {
        if (play == null) return;
        boolean active = controller != null && controller.isPlaying();
        int label = active ? R.string.pause : R.string.play;
        play.setText(active ? "❚❚" : "▶");
        play.setContentDescription(getString(label));
    }
}
