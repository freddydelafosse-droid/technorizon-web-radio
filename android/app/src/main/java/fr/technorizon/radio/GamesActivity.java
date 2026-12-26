package fr.technorizon.radio;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/**
 * Écran Jeux (0.15.0, chantier 9, un seul écran, sans doublon) :
 * la Game Zone du site intégrée à l'application (Blind Test, Hit ou
 * Intox, TechnoQuiz, défi du jour, duels, soirée, radio, lots,
 * classements, niveaux et badges, Premium/Bose), des raccourcis
 * directs, le profil joueur par code personnel et le rappel du défi
 * du jour, uniquement si l'utilisateur l'active. L'arcade reste un
 * chemin séparé, en bas. Aucun compte obligatoire.
 */
public final class GamesActivity extends Activity {
    private static final int REQUEST_NOTIFICATIONS = 15;
    private String uiSignature;
    private Button reminderButton;
    private TextView profileLine;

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

        Ui.add(body, Ui.compactHeader(this, getString(R.string.games_title),
                getString(R.string.games_note) + " · " + getString(R.string.slogan)), 0);

        String musicGames = getString(R.string.game_blind_title) + " · "
                + getString(R.string.game_hit_title) + " · "
                + getString(R.string.game_quiz_title);
        Ui.addWeighted(body, Ui.card(this, "🎮  " + getString(R.string.game_zone_title),
                musicGames + "\n" + getString(R.string.games_zone_detail),
                () -> openGame(GameZoneActivity.TARGET_HOME)), 10, 1.25f);

        Ui.addWeighted(body, shortcutRow(
                "🏆  " + getString(R.string.games_daily_title),
                () -> openGame(GameZoneActivity.TARGET_DAILY),
                "⚔️  " + getString(R.string.games_duel_title),
                () -> openGame(GameZoneActivity.TARGET_DUEL)), 8, 0.62f);
        Ui.addWeighted(body, shortcutRow(
                "🥇  " + getString(R.string.games_top_title),
                () -> openGame(GameZoneActivity.TARGET_RANKING),
                "🎁  " + getString(R.string.games_lots_title),
                () -> openGame(GameZoneActivity.TARGET_LOTS)), 8, 0.62f);
        Ui.addWeighted(body, shortcutRow(
                "🎧  " + getString(R.string.games_radio_title),
                () -> openGame(GameZoneActivity.TARGET_RADIO),
                "🚀  " + getString(R.string.games_arcade_title),
                () -> Ui.go(this, new Intent(this, SectionActivity.class)
                        .putExtra(SectionActivity.KEY_SECTION,
                                Station.Section.ARCADE.name()))), 8, 0.62f);

        // Profil joueur + rappel du défi : deux boutons, un seul endroit.
        LinearLayout tools = new LinearLayout(this);
        tools.setOrientation(LinearLayout.VERTICAL);
        tools.setPadding(Ui.dp(this, 13), Ui.dp(this, 8), Ui.dp(this, 13), Ui.dp(this, 8));
        tools.setBackground(Ui.cardBg(this, 18));
        Ui.add(tools, Ui.text(this, "🔐  " + getString(R.string.games_profile_title),
                16, Ui.WHITE, true), 0);
        profileLine = Ui.text(this, "", 12, Ui.SOFT, false);
        profileLine.setMaxLines(2);
        profileLine.setEllipsize(android.text.TextUtils.TruncateAt.END);
        Ui.add(tools, profileLine, 2);
        LinearLayout toolRow = new LinearLayout(this);
        toolRow.setOrientation(LinearLayout.HORIZONTAL);
        Button profileButton = Ui.button(this, R.string.games_profile_button, false);
        Ui.fitLabel(profileButton, 13, 9, 1);
        profileButton.setOnClickListener(v -> showProfileDialog());
        toolRow.addView(profileButton, new LinearLayout.LayoutParams(0, -2, 1f));
        reminderButton = Ui.button(this, R.string.games_reminder_button, false);
        Ui.fitLabel(reminderButton, 13, 9, 1);
        reminderButton.setOnClickListener(v -> toggleDailyReminder());
        LinearLayout.LayoutParams reminderLp = new LinearLayout.LayoutParams(0, -2, 1f);
        reminderLp.setMarginStart(Ui.dp(this, 7));
        toolRow.addView(reminderButton, reminderLp);
        Ui.add(tools, toolRow, 6);
        Ui.addWeighted(body, tools, 8, 1f);

        root.addView(Ui.bottomNav(this, Ui.TAB_GAMES));
        setContentView(root);
        refreshTools();
    }

    @Override protected void onResume() {
        super.onResume();
        if (uiSignature != null && !uiSignature.equals(Prefs.uiSignature(this))) {
            recreate();
            return;
        }
        refreshTools();
    }

    private LinearLayout shortcutRow(String leftTitle, Runnable leftAction,
                                     String rightTitle, Runnable rightAction) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        LinearLayout left = Ui.card(this, leftTitle, null, leftAction);
        row.addView(left, new LinearLayout.LayoutParams(0, -1, 1f));
        LinearLayout right = Ui.card(this, rightTitle, null, rightAction);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -1, 1f);
        lp.setMarginStart(Ui.dp(this, 8));
        row.addView(right, lp);
        return row;
    }

    private void openGame(String target) {
        Ui.go(this, GameZoneActivity.intent(this, target));
    }

    private void refreshTools() {
        if (profileLine != null) {
            String name = Prefs.playerName(this);
            String code = Prefs.playerCode(this);
            profileLine.setText(GameProfile.isValidCode(code)
                    ? getString(R.string.games_profile_line,
                            name.isEmpty() ? getString(R.string.games_profile_no_name) : name,
                            GameProfile.masked(code))
                    : getString(R.string.games_profile_none));
        }
        if (reminderButton != null) {
            boolean on = Prefs.gameDailyReminder(this);
            reminderButton.setText(getString(R.string.games_reminder_button)
                    + " : " + (on ? "✓" : "—"));
            if (on) Ui.decorate(reminderButton, Ui.ACTIVE, Ui.ACCENT, Ui.ACCENT);
            else Ui.decorate(reminderButton, Ui.PANEL, Ui.WHITE, Ui.STROKE);
        }
    }

    /**
     * Profil par code personnel : afficher/copier son code, ou coller
     * celui du site pour retrouver le même pseudo vérifié ici. Le code
     * reste privé ; les points et badges restent ceux de l'appareil.
     */
    private void showProfileDialog() {
        String code = Prefs.playerCode(this);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        int pad = Ui.dp(this, 18);
        box.setPadding(pad, Ui.dp(this, 6), pad, 0);
        Ui.add(box, Ui.text(this, getString(R.string.games_profile_detail),
                13, Ui.SOFT, false), 0);
        if (GameProfile.isValidCode(code)) {
            Ui.add(box, Ui.text(this, GameProfile.masked(code), 16, Ui.WHITE, true), 8);
        }
        EditText nameInput = new EditText(this);
        nameInput.setHint(R.string.games_profile_name_hint);
        nameInput.setSingleLine(true);
        nameInput.setText(Prefs.playerName(this));
        Ui.add(box, nameInput, 8);
        EditText codeInput = new EditText(this);
        codeInput.setHint(R.string.games_profile_code_hint);
        codeInput.setSingleLine(true);
        Ui.add(box, codeInput, 6);

        AlertDialog.Builder builder = new AlertDialog.Builder(this)
                .setTitle(R.string.games_profile_title)
                .setView(box)
                .setNegativeButton(R.string.back, null)
                .setPositiveButton(R.string.games_profile_import, (dialog, which) -> {
                    String imported = GameProfile.normalize(codeInput.getText().toString());
                    if (imported.isEmpty()) {
                        Toast.makeText(this, R.string.games_profile_bad_code,
                                Toast.LENGTH_LONG).show();
                        return;
                    }
                    Prefs.setPendingPlayer(this,
                            nameInput.getText().toString().trim(), imported);
                    openGame(GameZoneActivity.TARGET_HOME);
                });
        if (GameProfile.isValidCode(code)) {
            builder.setNeutralButton(R.string.games_profile_copy, (dialog, which) -> {
                ClipboardManager clipboard =
                        (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                if (clipboard != null) {
                    clipboard.setPrimaryClip(ClipData.newPlainText(
                            getString(R.string.games_profile_title), code));
                }
                Toast.makeText(this, R.string.games_profile_copied,
                        Toast.LENGTH_LONG).show();
            });
        }
        builder.show();
    }

    /**
     * Rappel du défi du jour : désactivé par défaut, activé seulement
     * par ce toucher, avec la permission notifications d'Android.
     * Une notification locale par jour à 10 h (heure de Paris).
     */
    private void toggleDailyReminder() {
        boolean on = !Prefs.gameDailyReminder(this);
        if (on && Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},
                    REQUEST_NOTIFICATIONS);
            return;
        }
        applyDailyReminder(on);
    }

    @Override public void onRequestPermissionsResult(int requestCode,
                                                     String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode != REQUEST_NOTIFICATIONS) return;
        boolean granted = results.length > 0
                && results[0] == PackageManager.PERMISSION_GRANTED;
        if (granted) {
            applyDailyReminder(true);
        } else {
            Toast.makeText(this, R.string.games_reminder_denied, Toast.LENGTH_LONG).show();
            refreshTools();
        }
    }

    private void applyDailyReminder(boolean on) {
        Prefs.setGameDailyReminder(this, on);
        Reminders.rescheduleGameDaily(this);
        Toast.makeText(this, on ? R.string.games_reminder_on : R.string.games_reminder_off,
                Toast.LENGTH_LONG).show();
        refreshTools();
    }
}
