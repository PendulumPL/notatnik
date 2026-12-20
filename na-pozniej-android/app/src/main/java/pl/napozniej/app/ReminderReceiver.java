package pl.napozniej.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.Map;

public final class ReminderReceiver extends BroadcastReceiver {
    private static final String ALARM = "pl.napozniej.app.REMINDER";
    private static final String CHANNEL = "notes";
    private static final String NOTE_ID = "note_id";
    private static final String STAMP = "stamp";

    @Override public void onReceive(Context context, Intent intent) {
        if (!ALARM.equals(intent.getAction())) {
            rescheduleAll(context);
            return;
        }
        synchronized (NotebookStore.class) {
            notifyReminder(context, intent);
        }
    }

    private static void notifyReminder(Context context, Intent intent) {
        int id = intent.getIntExtra(NOTE_ID, 0);
        String stamp = intent.getStringExtra(STAMP);
        JSONObject note = NotebookStore.findNote(NotebookStore.object(NotebookStore.read(context)), id);
        if (note == null || stamp == null || !stamp.equals(note.optString("reminder"))) return;
        if (!notificationsEnabled(context) || delivered(context, id, stamp)) return;
        makeChannel(context);

        PendingIntent open = MainActivity.pendingOpen(context, MainActivity.OPEN_NOTE, id, id);
        String title = NotebookStore.title(note);
        String text = NotebookStore.shorten(note.optString("text"), 500);
        Notification notification = new Notification.Builder(context, CHANNEL)
                .setSmallIcon(R.drawable.ic_reminder)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setCategory(Notification.CATEGORY_REMINDER)
                .setVisibility(Notification.VISIBILITY_PRIVATE)
                .setContentIntent(open)
                .setAutoCancel(true)
                .build();
        context.getSystemService(NotificationManager.class).notify(id, notification);
        NotebookStore.preferences(context).edit().putString("delivered_" + id, stamp).apply();
    }

    static void makeChannel(Context context) {
        NotificationChannel channel = new NotificationChannel(CHANNEL, "Przypomnienia o notatkach", NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription("Przypomnienia zaplanowane w aplikacji Notatnik");
        context.getSystemService(NotificationManager.class).createNotificationChannel(channel);
    }

    static boolean notificationsEnabled(Context context) {
        if (Build.VERSION.SDK_INT >= 33 && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return false;
        }
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        NotificationChannel channel = manager.getNotificationChannel(CHANNEL);
        return manager.areNotificationsEnabled() && (channel == null || channel.getImportance() != NotificationManager.IMPORTANCE_NONE);
    }

    static boolean exactEnabled(Context context) {
        return Build.VERSION.SDK_INT < 31 || context.getSystemService(AlarmManager.class).canScheduleExactAlarms();
    }

    static void onStateChanged(Context context, JSONObject before, JSONObject after) {
        Map<Integer, String> oldReminders = reminders(before);
        Map<Integer, String> newReminders = reminders(after);
        if (oldReminders.equals(newReminders)) return;
        for (Map.Entry<Integer, String> entry : oldReminders.entrySet()) {
            int id = entry.getKey();
            if (!entry.getValue().equals(newReminders.get(id))) cancel(context, id);
        }
        for (Map.Entry<Integer, String> entry : newReminders.entrySet()) {
            int id = entry.getKey();
            if (!entry.getValue().equals(oldReminders.get(id))) schedule(context, id, entry.getValue());
        }
    }

    static void rescheduleAll(Context context) {
        synchronized (NotebookStore.class) {
            for (Map.Entry<Integer, String> entry : reminders(NotebookStore.object(NotebookStore.read(context))).entrySet()) {
                schedule(context, entry.getKey(), entry.getValue());
            }
        }
    }

    private static Map<Integer, String> reminders(JSONObject state) {
        Map<Integer, String> result = new HashMap<>();
        JSONArray notes = NotebookStore.notes(state);
        for (int index = 0; index < notes.length(); index++) {
            JSONObject note = notes.optJSONObject(index);
            if (note == null) continue;
            int id = note.optInt("id");
            String stamp = note.optString("reminder");
            if (id > 0 && !stamp.isEmpty()) result.put(id, stamp);
        }
        return result;
    }

    private static PendingIntent alarm(Context context, int id, String stamp, int flag) {
        Intent intent = new Intent(context, ReminderReceiver.class).setAction(ALARM)
                .putExtra(NOTE_ID, id).putExtra(STAMP, stamp);
        return PendingIntent.getBroadcast(context, id, intent, flag | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void cancel(Context context, int id) {
        PendingIntent operation = alarm(context, id, "", PendingIntent.FLAG_NO_CREATE);
        if (operation != null) {
            context.getSystemService(AlarmManager.class).cancel(operation);
            operation.cancel();
        }
        SharedPreferences preferences = NotebookStore.preferences(context);
        preferences.edit().remove("delivered_" + id).apply();
        context.getSystemService(NotificationManager.class).cancel(id);
    }

    private static boolean delivered(Context context, int id, String stamp) {
        return stamp.equals(NotebookStore.preferences(context).getString("delivered_" + id, ""));
    }

    private static void schedule(Context context, int id, String stamp) {
        if (delivered(context, id, stamp)) return;
        long time;
        try {
            time = LocalDateTime.parse(stamp).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli();
        } catch (DateTimeParseException exception) {
            return;
        }
        long at = Math.max(time, System.currentTimeMillis() + 500);
        AlarmManager manager = context.getSystemService(AlarmManager.class);
        PendingIntent operation = alarm(context, id, stamp, PendingIntent.FLAG_UPDATE_CURRENT);
        if (exactEnabled(context)) {
            try {
                manager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, operation);
                return;
            } catch (SecurityException exception) {
                // Exact alarm access may change between the check and scheduling.
            }
        }
        manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, operation);
    }
}
