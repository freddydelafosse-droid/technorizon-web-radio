package fr.technorizon.radio;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.InsetDrawable;
import android.os.Handler;
import android.os.Looper;
import android.util.LruCache;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.time.DayOfWeek;
import java.time.format.TextStyle;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Bandeau dynamique « Nos émissions & nos partenaires » (0.12.0) :
 * exactement le carrousel d'affiches du site Technorizon.fr, relevé en
 * lecture seule sur la page d'accueil le 26 décembre 2026 — même titre,
 * même cadre arrondi, même scène 16/9, mêmes 13 affiches dans le même
 * ordre (émissions, Infos, Météo, Technoroscope et le partenaire
 * Spirit Road en 12e position), mêmes couleurs d'accent, fondu de
 * 0,55 s et points de navigation cyan vers rose.
 *
 * Les affiches sont chargées à distance depuis le site
 * (https://www.technorizon.fr/assets/promos/official-v1/…) : si Freddy
 * change une affiche sur le site, l'application suit sans mise à jour.
 * Cache mémoire seulement (rechargé à chaque ouverture, donc toujours
 * à jour), préchargement de l'affiche suivante, repli texte hors ligne.
 * Légende jour/horaire masquée en français comme sur le site (l'affiche
 * contient déjà le texte), visible dans les autres langues.
 * Toucher : pause/reprise ; glisser : affiche suivante/précédente ;
 * points : aller directement à une affiche.
 */
final class PromoCarousel {
    private static final String BASE =
            "https://www.technorizon.fr/assets/promos/official-v1/";
    private static final long ROTATE_MS = 5_000L;
    private static final long FADE_MS = 550L;

    /** Une affiche du site : fichier, nom, jour (code site), horaire, accent. */
    private static final class Slide {
        final String file, name, time;
        final int day;      // 0=lundi … 6=dimanche, 7=jeu+ven, 8=lun-ven, 9=tous les jours, 10=partenaire
        final int accent;
        Slide(String file, String name, int day, String time, int accent) {
            this.file = file; this.name = name; this.day = day;
            this.time = time; this.accent = accent;
        }
    }

    // Ordre exact relevé dans le DOM du site (section tz-promo-zone).
    private static final Slide[] SLIDES = {
        new Slide("back-in-time-80.jpg", "Back In Time 80’s", 0, "18:00–20:00", 0xffff8a16),
        new Slide("back-in-time-90.jpg", "Back In Time 90’s", 1, "18:00–20:00", 0xfffe159a),
        new Slide("infos.jpg", "Technorizon Infos", 8,
                "07:00 • 09:00 • 11:00 • 12:30 • 13:30 • 15:30 • 17:30 • 18:30", 0xff41b6ff),
        new Slide("back-in-time-2000.jpg", "Back In Time 2000’s", 2, "18:00–20:00", 0xff00ceff),
        new Slide("back-in-time-2010.jpg", "Back In Time 2010’s", 3, "18:00–20:00", 0xffcf35e9),
        new Slide("back-in-time-2020.jpg", "Back In Time 2020’s", 4, "18:00–20:00", 0xff04cfff),
        new Slide("meteo.jpg", "Technorizon Météo", 8,
                "07:00 • 09:00 • 11:00 • 12:30 • 17:30 • 18:30", 0xff64eaff),
        new Slide("club.jpg", "Technorizon Club", 7, "20:00–00:00", 0xfff822a8),
        new Slide("furax.jpg", "Technorizon Furax", 5, "20:00–00:00", 0xffff4528),
        new Slide("anthologie.jpg", "Technorizon Anthologie", 5, "14:00–17:00", 0xffe9bc57),
        new Slide("technoroscope.jpg", "Technoroscope", 9, "07:15 • 08:15", 0xffe7bc65),
        new Slide("spirit-road.jpg", "Spirit Road Yerville", 10, "", 0xffff2a2a),
        new Slide("back-in-time-mix.jpg", "Back In Time Mix", 6, "17:00–20:00", 0xfff237db),
    };

    private final Activity activity;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final LruCache<String, Bitmap> cache = new LruCache<>(13);
    private final boolean french;
    private ImageView front, back;
    private TextView captionDay, captionTime, fallback;
    private View captionBox, captionLine;
    private LinearLayout dots;
    private int index;
    private boolean paused, running, frontOnTop = true;
    private float downX;
    private final Runnable rotate = new Runnable() {
        @Override public void run() {
            if (!running) return;
            if (!paused) show((index + 1) % SLIDES.length, true);
            handler.postDelayed(this, ROTATE_MS);
        }
    };

    PromoCarousel(Activity activity) {
        this.activity = activity;
        french = "fr".equals(Locale.getDefault().getLanguage());
    }

    /** Zone complète du site : titre, scène 16/9, points. */
    View build() {
        LinearLayout zone = new LinearLayout(activity);
        zone.setOrientation(LinearLayout.VERTICAL);
        // Cadre du site : bordure cyan translucide (argent en Bose), rayon 16,
        // fond bleu nuit très sombre (noir mat en Bose).
        int border = Ui.BOSE ? 0xff77777b : 0x4700eaff;
        int bgTop = Ui.BOSE ? 0xff0a0a0b : 0xff030e1e;
        int bgBottom = Ui.BOSE ? 0xff0a0a0b : 0xff080718;
        zone.setBackground(Ui.gradient(activity, bgTop, bgBottom, 16, border));
        zone.setClipToOutline(true);
        int pad = Ui.dp(activity, 7);
        zone.setPadding(pad, Ui.dp(activity, 5), pad, Ui.dp(activity, 4));

        // Titre du site : point rose lumineux + majuscules espacées.
        LinearLayout head = new LinearLayout(activity);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(Gravity.CENTER_VERTICAL);
        head.setPadding(Ui.dp(activity, 6), 0, Ui.dp(activity, 6), Ui.dp(activity, 4));
        TextView dot = Ui.text(activity, "●", 8, 0xffff2097, true);
        head.addView(dot);
        TextView title = Ui.text(activity,
                activity.getString(R.string.promo_title).toUpperCase(Locale.ROOT),
                11, 0xfff5fbff, true);
        title.setLetterSpacing(.1f);
        title.setMaxLines(1);
        LinearLayout.LayoutParams tp = new LinearLayout.LayoutParams(0, -2, 1f);
        tp.setMarginStart(Ui.dp(activity, 7));
        head.addView(title, tp);
        zone.addView(head, new LinearLayout.LayoutParams(-1, -2));

        // Scène : fond #02050a, bordure claire translucide, rayon 11.
        FrameLayout stage = new FrameLayout(activity);
        stage.setBackground(Ui.bg(activity, 0xff02050a, 11, 0x17ffffff));
        stage.setClipToOutline(true);
        back = posterView();
        front = posterView();
        stage.addView(back, new FrameLayout.LayoutParams(-1, -1));
        stage.addView(front, new FrameLayout.LayoutParams(-1, -1));
        fallback = Ui.text(activity, "", 15, 0xfff5fbff, true);
        fallback.setGravity(Gravity.CENTER);
        fallback.setPadding(Ui.dp(activity, 16), Ui.dp(activity, 8),
                Ui.dp(activity, 16), Ui.dp(activity, 8));
        stage.addView(fallback, new FrameLayout.LayoutParams(-1, -1));

        // Légende bas d'affiche (site) : filet couleur d'accent, jour + horaire.
        captionBox = new LinearLayout(activity);
        ((LinearLayout) captionBox).setOrientation(LinearLayout.VERTICAL);
        captionBox.setBackground(Ui.gradient(activity, 0xf2080b11, 0xf211141a, 0, 0));
        captionLine = new View(activity);
        ((LinearLayout) captionBox).addView(captionLine,
                new LinearLayout.LayoutParams(-1, Ui.dp(activity, 2)));
        captionDay = Ui.text(activity, "", 13, 0xffffffff, true);
        captionDay.setGravity(Gravity.CENTER);
        captionTime = Ui.text(activity, "", 13, 0xffffffff, true);
        captionTime.setGravity(Gravity.CENTER);
        captionTime.setMaxLines(2);
        ((LinearLayout) captionBox).addView(captionDay,
                new LinearLayout.LayoutParams(-1, -2));
        ((LinearLayout) captionBox).addView(captionTime,
                new LinearLayout.LayoutParams(-1, -2));
        FrameLayout.LayoutParams capLp = new FrameLayout.LayoutParams(-1, -2);
        capLp.gravity = Gravity.BOTTOM;
        stage.addView(captionBox, capLp);
        captionBox.setVisibility(french ? View.GONE : View.VISIBLE);

        stage.setContentDescription(activity.getString(R.string.promo_title));
        stage.setOnTouchListener((v, e) -> {
            if (e.getAction() == MotionEvent.ACTION_DOWN) { downX = e.getX(); return true; }
            if (e.getAction() == MotionEvent.ACTION_UP) {
                float dx = e.getX() - downX;
                if (Math.abs(dx) > Ui.dp(activity, 42)) {
                    show((index + (dx < 0 ? 1 : SLIDES.length - 1)) % SLIDES.length, true);
                    restartTimer();
                } else {
                    paused = !paused;   // toucher : pause / reprise
                }
                v.performClick();
                return true;
            }
            return false;
        });
        zone.addView(stage, new LinearLayout.LayoutParams(-1, 0, 1f));

        // Points du site : gris, actif allongé dégradé cyan → rose.
        dots = new LinearLayout(activity);
        dots.setOrientation(LinearLayout.HORIZONTAL);
        dots.setGravity(Gravity.CENTER);
        dots.setPadding(0, Ui.dp(activity, 4), 0, 0);
        for (int i = 0; i < SLIDES.length; i++) {
            final int target = i;
            View d = new View(activity);
            d.setContentDescription(SLIDES[i].name);
            d.setOnClickListener(v -> { show(target, true); restartTimer(); });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                    Ui.dp(activity, 18), Ui.dp(activity, 16));
            dots.addView(d, lp);
        }
        zone.addView(dots, new LinearLayout.LayoutParams(-1, -2));
        show(0, false);
        return zone;
    }

    private ImageView posterView() {
        ImageView iv = new ImageView(activity);
        iv.setScaleType(ImageView.ScaleType.FIT_CENTER);   // object-fit: contain du site
        iv.setAdjustViewBounds(false);
        return iv;
    }

    private void show(int target, boolean fade) {
        index = target;
        Slide s = SLIDES[index];
        captionDay.setText(dayLabel(s));
        captionTime.setText(s.day == 10
                ? activity.getString(R.string.promo_opening_soon) : s.time);
        captionTime.setTextColor(s.accent);
        captionLine.setBackgroundColor(s.accent);
        fallback.setText(s.name + "\n" + dayLabel(s) + "  ·  "
                + (s.day == 10 ? activity.getString(R.string.promo_opening_soon) : s.time));
        paintDots();
        Bitmap bmp = cache.get(s.file);
        if (bmp != null) {
            display(bmp, fade);
        } else {
            fallback.setVisibility(View.VISIBLE);
            load(s.file, loaded -> {
                if (loaded != null && SLIDES[index].file.equals(s.file)) display(loaded, fade);
            });
        }
        // Précharge l'affiche suivante pour un fondu sans attente.
        String next = SLIDES[(index + 1) % SLIDES.length].file;
        if (cache.get(next) == null) load(next, null);
    }

    private void display(Bitmap bmp, boolean fade) {
        fallback.setVisibility(View.GONE);
        ImageView incoming = frontOnTop ? back : front;
        ImageView outgoing = frontOnTop ? front : back;
        incoming.setImageBitmap(bmp);
        incoming.setContentDescription(SLIDES[index].name);
        incoming.bringToFront();
        captionBox.bringToFront();
        if (fade && outgoing.getDrawable() != null) {
            incoming.setAlpha(0f);
            incoming.animate().alpha(1f).setDuration(FADE_MS).start();
            outgoing.animate().alpha(0f).setDuration(FADE_MS).start();
        } else {
            incoming.setAlpha(1f);
            outgoing.setAlpha(0f);
        }
        frontOnTop = !frontOnTop;
    }

    private void paintDots() {
        for (int i = 0; i < dots.getChildCount(); i++) {
            View d = dots.getChildAt(i);
            GradientDrawable g = new GradientDrawable();
            int w;
            if (i == index) {
                g.setOrientation(GradientDrawable.Orientation.LEFT_RIGHT);
                g.setColors(new int[]{0xff00eaff, 0xffff2097});
                g.setCornerRadius(Ui.dp(activity, 4));
                w = 26;
            } else {
                g.setShape(GradientDrawable.OVAL);
                g.setColor(0xff75818d);
                w = 18;
            }
            d.setLayoutParams(new LinearLayout.LayoutParams(
                    Ui.dp(activity, w), Ui.dp(activity, 16)));
            // Point visuel fin, centré dans sa zone tactile.
            int visualW = Ui.dp(activity, i == index ? 18 : 7);
            int visualH = Ui.dp(activity, 7);
            int insetX = (Ui.dp(activity, w) - visualW) / 2;
            int insetY = (Ui.dp(activity, 16) - visualH) / 2;
            d.setBackground(new InsetDrawable(g, insetX, insetY, insetX, insetY));
        }
    }

    private String dayLabel(Slide s) {
        Locale locale = Locale.getDefault();
        switch (s.day) {
            case 7: return activity.getString(R.string.promo_thu_fri);
            case 8: return activity.getString(R.string.promo_weekdays);
            case 9: return activity.getString(R.string.promo_daily);
            case 10: return "";
            default:
                String name = DayOfWeek.of(s.day + 1)
                        .getDisplayName(TextStyle.FULL, locale);
                return name.isEmpty() ? name
                        : Character.toUpperCase(name.charAt(0)) + name.substring(1);
        }
    }

    private interface Loaded { void done(Bitmap bmp); }

    private void load(String file, Loaded callback) {
        io.execute(() -> {
            Bitmap bmp = null;
            try {
                HttpURLConnection conn = (HttpURLConnection) new URL(BASE + file).openConnection();
                conn.setConnectTimeout(6000);
                conn.setReadTimeout(8000);
                try (InputStream in = conn.getInputStream()) {
                    Bitmap raw = BitmapFactory.decodeStream(in);
                    if (raw != null) {
                        int w = Math.min(raw.getWidth(), 720);
                        int h = Math.max(1, raw.getHeight() * w / raw.getWidth());
                        bmp = (w == raw.getWidth()) ? raw
                                : Bitmap.createScaledBitmap(raw, w, h, true);
                        cache.put(file, bmp);
                    }
                }
            } catch (Exception ignored) {
                // Hors ligne : le repli texte reste affiché, rotation continue.
            }
            if (callback != null) {
                Bitmap result = bmp;
                handler.post(() -> { if (running) callback.done(result); });
            }
        });
    }

    void start() {
        running = true;
        handler.removeCallbacks(rotate);
        handler.postDelayed(rotate, ROTATE_MS);
    }

    void stop() {
        running = false;
        handler.removeCallbacks(rotate);
    }

    void destroy() {
        stop();
        io.shutdownNow();
    }

    private void restartTimer() {
        handler.removeCallbacks(rotate);
        if (running) handler.postDelayed(rotate, ROTATE_MS);
    }
}
