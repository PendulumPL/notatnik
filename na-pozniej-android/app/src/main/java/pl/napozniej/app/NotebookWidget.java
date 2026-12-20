package pl.napozniej.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.widget.RemoteViews;
import org.json.JSONObject;

public final class NotebookWidget extends AppWidgetProvider {
    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        JSONObject state = NotebookStore.object(NotebookStore.read(context));
        manager.updateAppWidget(ids, widget(context, state));
    }

    static void onStateChanged(Context context, JSONObject previous, JSONObject state) {
        JSONObject earlier = NotebookStore.findNote(previous, previous.optInt("pinned"));
        JSONObject now = NotebookStore.findNote(state, state.optInt("pinned"));
        if (earlier == null && now == null) return;
        if (earlier != null && now != null && earlier.optInt("id") == now.optInt("id")
                && NotebookStore.title(earlier).equals(NotebookStore.title(now))) return;
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        manager.updateAppWidget(new ComponentName(context, NotebookWidget.class), widget(context, state));
    }

    private static RemoteViews widget(Context context, JSONObject state) {
        JSONObject note = NotebookStore.findNote(state, state.optInt("pinned"));
        int id = note != null ? note.optInt("id") : 0;
        RemoteViews view = new RemoteViews(context.getPackageName(), R.layout.notebook_widget);
        view.setTextViewText(R.id.widget_note, note != null ? NotebookStore.title(note) : context.getString(R.string.widget_empty));
        view.setOnClickPendingIntent(R.id.widget_note, MainActivity.pendingOpen(context, MainActivity.OPEN_NOTE, id, 0));
        view.setOnClickPendingIntent(R.id.widget_write, MainActivity.pendingOpen(context, MainActivity.WRITE, 0, 0));
        view.setOnClickPendingIntent(R.id.widget_search, MainActivity.pendingOpen(context, MainActivity.SEARCH, 0, 0));
        return view;
    }
}
