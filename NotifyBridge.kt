package de.pushup.app

import android.Manifest
import android.app.Activity
import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.webkit.JavascriptInterface

/** Trainings-Erinnerungen: Die Web-App plant pro Trainingstag einen wöchentlich wiederkehrenden Alarm. */
class NotifyBridge(private val act: Activity) {

    companion object {
        fun pending(ctx: Context, id: Int, at: Long, title: String, text: String): PendingIntent {
            val i = Intent(ctx, AlarmReceiver::class.java)
                .putExtra("id", id)
                .putExtra("at", at)
                .putExtra("title", title)
                .putExtra("text", text)
            return PendingIntent.getBroadcast(
                ctx, id, i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }
    }

    private fun alarms(): AlarmManager = act.getSystemService(Context.ALARM_SERVICE) as AlarmManager

    @JavascriptInterface
    fun hasPermission(): Boolean =
        Build.VERSION.SDK_INT < 33 ||
            act.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED

    @JavascriptInterface
    fun requestPermission() {
        if (Build.VERSION.SDK_INT >= 33) {
            act.runOnUiThread { act.requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 4) }
        }
    }

    @JavascriptInterface
    fun schedule(id: Int, at: String, title: String, text: String) {
        val t = at.toLongOrNull() ?: return
        alarms().setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pending(act, id, t, title, text))
    }

    @JavascriptInterface
    fun cancelAll() {
        for (id in 1..7) alarms().cancel(pending(act, id, 0L, "", ""))
    }
}

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, i: Intent) {
        val id = i.getIntExtra("id", 1)
        val at = i.getLongExtra("at", System.currentTimeMillis())
        val title = i.getStringExtra("title") ?: "OIXII"
        val text = i.getStringExtra("text") ?: ""

        val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.createNotificationChannel(
            NotificationChannel("plan", "Trainingserinnerung", NotificationManager.IMPORTANCE_DEFAULT)
        )
        val open = PendingIntent.getActivity(
            ctx, 0,
            Intent(ctx, MainActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        val n = Notification.Builder(ctx, "plan")
            .setSmallIcon(R.drawable.ic_notif)
            .setContentTitle(title)
            .setContentText(text)
            .setContentIntent(open)
            .setAutoCancel(true)
            .build()
        try {
            if (Build.VERSION.SDK_INT < 33 ||
                ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
            ) {
                nm.notify(id, n)
            }
        } catch (e: Exception) {
        }

        // Nächsten Wochentermin planen
        val week = 7 * 24 * 3600 * 1000L
        var next = at + week
        while (next <= System.currentTimeMillis()) next += week
        (ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager)
            .setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, NotifyBridge.pending(ctx, id, next, title, text))
    }
}
