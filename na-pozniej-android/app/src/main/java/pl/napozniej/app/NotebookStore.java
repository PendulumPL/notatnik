package pl.napozniej.app;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

final class NotebookStore {
    private static final String STATE = "state";

    static SharedPreferences preferences(Context context) {
        return context.getSharedPreferences("notebook", Context.MODE_PRIVATE);
    }

    static String read(Context context) {
        return preferences(context).getString(STATE, "{}");
    }

    static JSONObject object(String json) {
        try {
            return new JSONObject(json);
        } catch (JSONException exception) {
            return new JSONObject();
        }
    }

    static synchronized boolean save(Context context, String json) {
        if (json == null) return false;
        JSONObject next = object(json);
        if (!next.has("notes") || !next.has("categories")) return false;
        JSONObject previous = object(read(context));
        if (!preferences(context).edit().putString(STATE, json).commit()) return false;
        ReminderReceiver.onStateChanged(context, previous, next);
        NotebookWidget.onStateChanged(context, previous, next);
        return true;
    }

    static JSONArray notes(JSONObject state) {
        JSONArray notes = state.optJSONArray("notes");
        return notes != null ? notes : new JSONArray();
    }

    static JSONObject findNote(JSONObject state, int id) {
        JSONArray notes = notes(state);
        for (int index = 0; index < notes.length(); index++) {
            JSONObject note = notes.optJSONObject(index);
            if (note != null && note.optInt("id") == id) return note;
        }
        return null;
    }

    static String title(JSONObject note) {
        String title = note.optString("title").trim();
        if (!title.isEmpty()) return title;
        String text = note.optString("text").trim();
        int newline = text.indexOf('\n');
        if (newline >= 0) text = text.substring(0, newline);
        return shorten(text.isEmpty() ? "Notatka" : text, 88);
    }

    static String shorten(String text, int limit) {
        return text.length() <= limit ? text : text.substring(0, limit - 1) + "…";
    }

    private NotebookStore() {}
}
