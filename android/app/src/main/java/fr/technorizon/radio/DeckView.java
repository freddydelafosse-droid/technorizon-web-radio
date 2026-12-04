package fr.technorizon.radio;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.LinearGradient;
import android.graphics.RadialGradient;
import android.graphics.Shader;
import android.os.SystemClock;
import android.graphics.Typeface;
import android.graphics.RectF;
import android.view.View;

final class DeckView extends View {
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF rect = new RectF();
    private int skin;
    private boolean playing;
    private static final Shader CASE = new LinearGradient(0, 0, 360, 180,
            new int[] {0xff1d2b40, 0xff0a1221, 0xff211529}, new float[] {0f, .52f, 1f}, Shader.TileMode.CLAMP);
    private static final Shader HALO = new RadialGradient(326, 132, 170,
            new int[] {0x31ff45bb, 0x1042dff7, 0x0042dff7}, new float[] {0, .48f, 1}, Shader.TileMode.CLAMP);

    DeckView(Context c) {
        super(c);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
    }
    void render(int selected, boolean active) {
        if (skin == selected && playing == active) return;
        skin = selected;
        playing = active;
        invalidate();
    }
    private void fill(int color) { p.setStyle(Paint.Style.FILL); p.setColor(color); }
    private void round(Canvas c, float l, float t, float r, float b, float radius, int color) {
        rect.set(l, t, r, b);
        fill(color); c.drawRoundRect(rect, radius, radius, p);
    }
    private void label(Canvas c, String text, float x, float y, float size, int color) {
        fill(color); p.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
        p.setTextSize(size);
        c.drawText(text, x, y, p);
    }
    private void groove(Canvas c, float x, float y, float radius, int color) {
        p.setColor(color); p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(1);
        c.drawCircle(x,y,radius,p); p.setStyle(Paint.Style.FILL);
    }
    @Override protected void onDraw(Canvas c) {
        super.onDraw(c);
        float scale = Math.min(getWidth() / 360f, getHeight() / 180f);
        c.save(); c.translate((getWidth() - 360 * scale) / 2f, (getHeight() - 180 * scale) / 2f);
        c.scale(scale, scale);
        int accent = skin == 1 ? Ui.GOLD : skin == 2 ? Ui.PINK : Ui.CYAN;
        round(c, 0, 0, 360, 180, 22, 0xff10192a);
        round(c, 1, 1, 359, 179, 22, 0xff162236);
        rect.set(2, 2, 358, 178);
        p.setShader(CASE); c.drawRoundRect(rect, 21, 21, p);
        p.setShader(HALO); c.drawRoundRect(rect, 21, 21, p);
        p.setShader(null);
        for (int x = 13; x <= 347; x += 334) {
            fill(0xff4b5c72); c.drawCircle(x, 12, 1.5f, p); c.drawCircle(x, 168, 1.5f, p);
        }
        boolean animate = playing && isShown() && hasWindowFocus() && ValueAnimator.areAnimatorsEnabled();
        double time = animate ? SystemClock.uptimeMillis() / 190.0 : 0;
        if (skin == 1) {
            round(c, 40, 37, 320, 143, 13, 0xff38323a);
            round(c, 49, 45, 311, 102, 9, 0xff483a36);
            round(c, 106, 62, 254, 94, 8, 0xff171822);
            fill(accent); c.drawCircle(130, 78, 10, p); c.drawCircle(230, 78, 10, p);
            fill(0xff171822); c.drawCircle(130, 78, 4, p); c.drawCircle(230, 78, 4, p);
            label(c,"TECHNORIZON  •  C90", 114,128,14,accent);
        } else if (skin == 2) {
            fill(0xff080b14); c.drawCircle(123,90,66,p);
            for (int i=32;i<65;i+=6) groove(c,123,90,i,0xff29374b);
            fill(accent); c.drawCircle(123,90,22,p);
            fill(0xff10192a); c.drawCircle(123,90,4,p);
            fill(0xffc7d7e8); p.setStrokeWidth(5); c.drawLine(245,44,198,120,p);
            p.setStrokeWidth(0); c.drawCircle(245,44,9,p);
            label(c,"33 ⅓", 236,127,18,accent);
        } else if (skin == 3) {
            round(c, 35, 29, 325, 83, 8, 0xff252f3f);
            round(c, 35, 88, 325, 151, 8, 0xff252f3f);
            round(c, 51, 41, 214, 70, 5, 0xff090e1b);
            label(c,"TECHNORIZON • LIVE", 60,60,12,accent);
            fill(0xff152033); c.drawCircle(269,119,23,p);
            groove(c,269,119,21,0xff607389);
            round(c, 54, 113, 198, 124, 4, 0xff0e1520);
            round(c, 56, 115, playing ? 174 : 64, 122, 3, accent);
        } else {
            label(c,"TECHNORIZON", 25,46,20,Ui.WHITE);
            label(c,"24/7  •  STEREO", 27,65,10,Ui.SOFT);
            round(c, 24, 81, 336, 145, 12, 0xff080e1a);
            for (int y = 96; y <= 130; y += 17) {
                round(c, 32, y, 328, y+1, 1, 0xff19273c);
            }
            for (int i=0;i<40;i++) {
                float height = 5 + (float)(Math.abs(Math.sin(i * .49 + time)
                        * Math.cos(i * .12 - time * .38)) * 47);
                float mid=113, x=34+i*7.42f;
                round(c,x,mid-height/2,x+3.1f,mid+height/2,1.55f,i<27?accent:Ui.PINK);
            }
            label(c,"TECHNO   /   EURODANCE   /   HOUSE", 25,160,9,Ui.SOFT);
        }
        fill(playing ? 0xff83ffc4 : 0xff607389);
        c.drawCircle(332,27,4,p);
        c.restore();
        if (animate && skin == 0) postInvalidateDelayed(55);
    }
}
