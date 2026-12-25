package fr.technorizon.radio;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.widget.ImageView;
import android.widget.LinearLayout;

/** Écran de démarrage : nouveau logo officiel + slogan, puis le Direct. */
public final class SplashActivity extends Activity {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable go = () -> {
        startActivity(new Intent(this, MainActivity.class));
        finish();
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Prefs.applyUi(this);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Ui.BACK);
        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.logo_officiel);
        logo.setAdjustViewBounds(true);
        logo.setContentDescription(getString(R.string.app_name));
        root.addView(logo, new LinearLayout.LayoutParams(Ui.dp(this, 300), -2));
        // Slogan intégré au logo officiel actuel.
        Ui.add(root, Ui.text(this, getString(R.string.live_badge), 12, Ui.GOLD, true), 8);
        root.setOnClickListener(v -> {
            handler.removeCallbacks(go);
            go.run();
        });
        setContentView(root);
        Reminders.rescheduleAll(this);
        handler.postDelayed(go, 1100L);
    }

    @Override protected void onDestroy() {
        handler.removeCallbacks(go);
        super.onDestroy();
    }
}
