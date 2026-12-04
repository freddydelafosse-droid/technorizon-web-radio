package fr.technorizon.radio;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;
import com.google.common.util.concurrent.ListenableFuture;
import java.util.concurrent.ExecutionException;

@UnstableApi
public final class MainActivity extends Activity {
    private static final String SKIN = "player_skin_v1";
    private static final int[] SKIN_LABELS = {
        R.string.skin_original, R.string.skin_cassette, R.string.skin_vinyl, R.string.skin_hifi
    };
    private final Button[] skinButtons = new Button[SKIN_LABELS.length];
    private SharedPreferences prefs;
    private int chosenSkin;
    private Button play;
    private TextView status;
    private TextView nowPlaying;
    private DeckView deck;
    private ListenableFuture<MediaController> pending;
    private MediaController controller;
    private final Player.Listener listener = new Player.Listener() {
        @Override public void onEvents(Player player, Player.Events events) { refresh(); }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences("technorizon_player", MODE_PRIVATE);
        chosenSkin = Math.max(0, Math.min(SKIN_LABELS.length - 1, prefs.getInt(SKIN, 0)));
        ScrollView root = new ScrollView(this);
        root.setFillViewport(true);
        root.setBackgroundColor(Ui.BACK);
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setGravity(Gravity.CENTER_HORIZONTAL);
        Ui.applyInsets(body, 19, 12, 24);
        root.addView(body, new ScrollView.LayoutParams(-1, -2));

        Ui.add(body, Ui.primaryTabs(this, false, () ->
                startActivity(new Intent(this, ProgrammesActivity.class))), 0);

        TextView brand = Ui.text(this, getString(R.string.app_name).toUpperCase(java.util.Locale.ROOT), 29, Ui.WHITE, true);
        brand.setLetterSpacing(.035f);
        Ui.add(body, brand, 14);
        Ui.add(body, Ui.text(this, getString(R.string.slogan), 15, Ui.SOFT, false), 0);
        TextView badge = Ui.text(this, getString(R.string.live_badge), 12, Ui.CYAN, true);
        badge.setLetterSpacing(.12f);
        Ui.add(body, badge, 20);

        deck = new DeckView(this);
        LinearLayout.LayoutParams deckLp = new LinearLayout.LayoutParams(-1, Ui.dp(this, 178));
        deckLp.topMargin = Ui.dp(this, 8);
        body.addView(deck, deckLp);
        Ui.add(body, Ui.text(this, getString(R.string.live_title), 22, Ui.WHITE, true), 10);
        Ui.add(body, Ui.text(this, getString(R.string.genres), 14, Ui.SOFT, false), 2);
        play = Ui.button(this, R.string.play, true);
        play.setOnClickListener(v -> toggle());
        Ui.add(body, play, 13);
        status = Ui.text(this, "", 13, Ui.SOFT, false);
        status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        Ui.add(body, status, 5);
        nowPlaying = Ui.text(this, "", 14, Ui.WHITE, true);
        nowPlaying.setVisibility(View.GONE);
        nowPlaying.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        Ui.add(body, nowPlaying, 6);

        Ui.add(body, Ui.text(this, getString(R.string.skin_label), 15, Ui.WHITE, true), 19);
        for (int i = 0; i < skinButtons.length; i += 2) {
            LinearLayout row = row();
            for (int c = i; c < i + 2; c++) {
                final int skin = c;
                Button b = Ui.button(this, SKIN_LABELS[c], false);
                b.setOnClickListener(v -> {
                    chosenSkin = skin;
                    prefs.edit().putInt(SKIN, skin).apply();
                    refresh();
                });
                skinButtons[c] = b;
                addToRow(row, b);
            }
            Ui.add(body, row, 5);
        }

        Ui.add(body, Ui.text(this, getString(R.string.sections), 22, Ui.WHITE, true), 19);
        Ui.add(body, Ui.text(this, getString(R.string.sections_note), 13, Ui.SOFT, false), 3);
        Station.Section[] all = Station.Section.values();
        for (int i = 0; i < all.length; i += 2) {
            LinearLayout row = row();
            for (int c = i; c < Math.min(all.length, i + 2); c++) {
                Station.Section section = all[c];
                Button b = Ui.button(this, section.label, false);
                b.setOnClickListener(v -> startActivity(new Intent(this, SectionActivity.class)
                        .putExtra(SectionActivity.KEY_SECTION, section.name())));
                addToRow(row, b);
            }
            Ui.add(body, row, 6);
        }
        setContentView(root);
        refresh();
    }

    private LinearLayout row() {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.HORIZONTAL);
        return l;
    }

    private void addToRow(LinearLayout row, View v) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
        if (row.getChildCount() != 0) lp.setMarginStart(Ui.dp(this, 7));
        row.addView(v, lp);
    }

    @Override protected void onStart() {
        super.onStart();
        connect();
    }

    private void connect() {
        if (pending != null) return;
        SessionToken token = new SessionToken(this, new ComponentName(this, RadioService.class));
        ListenableFuture<MediaController> attempt = new MediaController.Builder(this, token).buildAsync();
        pending = attempt;
        refresh();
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
        }, command -> new android.os.Handler(getMainLooper()).post(command));
    }

    @Override protected void onStop() {
        if (controller != null) controller.removeListener(listener);
        if (pending != null) MediaController.releaseFuture(pending);
        controller = null;
        pending = null;
        super.onStop();
    }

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

    private void refresh() {
        for (int i = 0; i < skinButtons.length; i++) {
            boolean selected = i == chosenSkin;
            skinButtons[i].setSelected(selected);
            Ui.decorate(skinButtons[i], selected ? 0xff1d3448 : Ui.PANEL,
                    selected ? Ui.CYAN : Ui.WHITE, selected ? Ui.CYAN : Ui.STROKE);
        }
        boolean active = controller != null && controller.isPlaying();
        deck.render(chosenSkin, active);
        play.setEnabled(controller != null || pending == null);
        int label = R.string.play;
        int detail = R.string.ready;
        if (controller == null) {
            label = R.string.retry;
            detail = pending == null ? R.string.player_error : R.string.connecting;
        } else if (controller.getPlayerError() != null || controller.getPlaybackState() == Player.STATE_ENDED) {
            label = R.string.retry;
            detail = R.string.unavailable;
        } else if (active) {
            label = R.string.pause; detail = R.string.playing;
        } else if (controller.getPlayWhenReady()) {
            label = R.string.cancel_play; detail = R.string.buffering;
        } else if (controller.getPlaybackState() != Player.STATE_IDLE) {
            detail = R.string.paused;
        }
        play.setText(label);
        status.setText(detail);
        CharSequence title = controller == null ? null : controller.getMediaMetadata().title;
        boolean hasTrack = active && title != null && !title.toString().trim().isEmpty()
                && !"Technorizon.fr".equalsIgnoreCase(title.toString().trim());
        if (hasTrack) nowPlaying.setText(title);
        nowPlaying.setVisibility(hasTrack ? View.VISIBLE : View.GONE);
    }
}
