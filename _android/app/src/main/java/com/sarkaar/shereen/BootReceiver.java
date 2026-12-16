package com.sarkaar.shereen;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (ctx.getSharedPreferences(PollService.PREFS, 0).getString("code", null) != null) {
            try { PollService.start(ctx); } catch (Exception e) { /* ignore */ }
        }
    }
}
