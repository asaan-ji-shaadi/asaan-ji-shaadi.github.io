package com.sarkaar.shereen;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

/** Checks the couple's inbox every 30 seconds and shows a notification for new hearts and notes. */
public class PollService extends Service {
    static final String PREFS = "ss";
    static final String KEY = "AIzaSyAMP2EHZy777Hg8W1ZkFx0eMtb-YnIrxHw";
    static final String BASE = "https://firestore.googleapis.com/v1/projects/sarkaar-shereen/databases/(default)/documents/couples/";
    static final long EVERY_MS = 30000;
    Handler handler;
    HandlerThread thread;
    final Runnable tick = new Runnable() {
        @Override public void run() {
            try { poll(); } catch (Exception e) { /* try again next time */ }
            if (handler != null) handler.postDelayed(this, EVERY_MS);
        }
    };

    static void start(Context c) {
        Intent i = new Intent(c, PollService.class);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
    }

    static void channels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        NotificationChannel love = new NotificationChannel("love", "Hearts and notes", NotificationManager.IMPORTANCE_HIGH);
        love.setDescription("When your partner misses you or leaves a note");
        love.enableVibration(true);
        nm.createNotificationChannel(love);
        NotificationChannel bg = new NotificationChannel("bg", "Staying connected", NotificationManager.IMPORTANCE_MIN);
        bg.setDescription("Keeps the app listening for hearts. You can hide this one.");
        bg.setShowBadge(false);
        nm.createNotificationChannel(bg);
    }

    PendingIntent openApp() {
        Intent i = new Intent(this, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    @SuppressWarnings("deprecation")
    Notification.Builder builder(String channel) {
        return Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, channel) : new Notification.Builder(this);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        channels(this);
        Notification n = builder("bg")
                .setSmallIcon(R.drawable.ic_stat_heart)
                .setContentTitle("Listening for hearts 💜")
                .setContentText("You'll get a ping when your love sends one.")
                .setContentIntent(openApp())
                .setOngoing(true)
                .build();
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
            else startForeground(1, n);
        } catch (Exception e) {
            stopSelf();
            return;
        }
        thread = new HandlerThread("ss-poll");
        thread.start();
        handler = new Handler(thread.getLooper());
        handler.post(tick);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (handler != null) { handler.removeCallbacks(tick); handler.post(tick); }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        if (handler != null) handler.removeCallbacks(tick);
        if (thread != null) thread.quitSafely();
        handler = null;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    static long num(JSONObject v) {
        if (v == null) return 0;
        if (v.has("integerValue")) return Long.parseLong(v.optString("integerValue", "0"));
        if (v.has("doubleValue")) return (long) v.optDouble("doubleValue", 0);
        return 0;
    }

    static String str(JSONObject v) { return v == null ? "" : v.optString("stringValue", ""); }

    void poll() throws Exception {
        SharedPreferences p = getSharedPreferences(PREFS, 0);
        String code = p.getString("code", null), me = p.getString("me", null);
        if (code == null || me == null) { stopSelf(); return; }
        HttpURLConnection c = (HttpURLConnection) new URL(BASE + code + "/ping/" + me + "?key=" + KEY).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(15000);
        if (c.getResponseCode() != 200) { c.disconnect(); return; }
        StringBuilder sb = new StringBuilder();
        BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"));
        for (String line; (line = r.readLine()) != null; ) sb.append(line);
        r.close();
        c.disconnect();
        JSONObject f = new JSONObject(sb.toString()).optJSONObject("fields");
        if (f == null) return;
        long at = num(f.optJSONObject("at"));
        boolean test = f.optJSONObject("test") != null && f.optJSONObject("test").optBoolean("booleanValue", false);
        long seen = p.getLong("seen", 0);
        if (at <= seen) return;
        p.edit().putLong("seen", at).apply();
        if (MainActivity.visible && !test) return;
        Notification n = builder("love")
                .setSmallIcon(R.drawable.ic_stat_heart)
                .setColor(0xFFFF4F87)
                .setContentTitle(str(f.optJSONObject("title")))
                .setContentText(str(f.optJSONObject("body")))
                .setStyle(new Notification.BigTextStyle().bigText(str(f.optJSONObject("body"))))
                .setAutoCancel(true)
                .setPriority(Notification.PRIORITY_HIGH)
                .setDefaults(Notification.DEFAULT_ALL)
                .setContentIntent(openApp())
                .build();
        ((NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE)).notify((int) (at % 1000000) + 10, n);
    }
}
