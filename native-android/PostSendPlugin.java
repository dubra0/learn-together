package com.learntogether.live;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.NetworkCapabilities;
import android.net.NetworkRequest;
import android.os.Build;
import android.os.IBinder;
import android.util.Base64;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * A post is sent by the phone itself (used by post-send.js): it goes on when the person leaves the app, and the notification
 * shade shows how much has gone. Android 14+: a "user-initiated data transfer" job. Older: a foreground service.
 */
@CapacitorPlugin(name = "PostSend")
public class PostSendPlugin extends Plugin {

    @Override
    public void load() {
        PostSender.seen = true;
    }

    @Override
    protected void handleOnResume() {
        PostSender.seen = true;
    }

    @Override
    protected void handleOnPause() {
        PostSender.seen = false;
    }

    @Override
    protected void handleOnDestroy() {
        PostSender.seen = false;
        PostSender.get(getContext()).unhold();
    }

    /** One piece of a file: { job, key, data (base64), first }. */
    @PluginMethod
    public void write(PluginCall call) {
        try {
            PostSender.get(getContext()).write(call.getString("job"), call.getString("key"), call.getString("data", ""), Boolean.TRUE.equals(call.getBoolean("first", false)));
            call.resolve();
        } catch (Exception e) {
            call.reject("write: " + e.getMessage());
        }
    }

    /** What to send: { job, plan } (plan = JSON text with auth, files, row, words; each call adds to what is there). */
    @PluginMethod
    public void go(PluginCall call) {
        try {
            PostSender.get(getContext()).go(call.getString("job"), new JSONObject(call.getString("plan", "{}")));
            call.resolve();
        } catch (Exception e) {
            call.reject("go: " + e.getMessage());
        }
    }

    /** The film is still being made lighter in the page: stay awake until it comes. */
    @PluginMethod
    public void hold(PluginCall call) {
        PostSender.get(getContext()).hold(call.getObject("words", new JSObject()));
        call.resolve();
    }

    @PluginMethod
    public void state(PluginCall call) {
        try {
            call.resolve(PostSender.get(getContext()).state(call.getString("job")));
        } catch (Exception e) {
            call.reject("state: " + e.getMessage());
        }
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        PostSender.get(getContext()).cancel(call.getString("job"));
        call.resolve();
    }

    /** Android 14 and newer. */
    public static class KeepJob extends JobService {

        @Override
        public boolean onStartJob(final JobParameters params) {
            if (Build.VERSION.SDK_INT < 34) return false;
            PostSender.get(this).keep(
                new PostSender.Keeper() {
                    @Override
                    public void show(Notification n) {
                        if (Build.VERSION.SDK_INT >= 34) setNotification(params, PostSender.NID, n, JobService.JOB_END_NOTIFICATION_POLICY_REMOVE);
                    }

                    @Override
                    public void finish() {
                        jobFinished(params, false);
                    }
                }
            );
            return true;
        }

        @Override
        public boolean onStopJob(JobParameters params) {
            PostSender s = PostSender.get(this);
            s.lose();
            return s.unfinished();
        }
    }

    /** Android 13 and older. */
    public static class KeepService extends Service {

        @Override
        public IBinder onBind(Intent intent) {
            return null;
        }

        @Override
        public int onStartCommand(Intent intent, int flags, int startId) {
            PostSender.get(this).keep(
                new PostSender.Keeper() {
                    @Override
                    public void show(Notification n) {
                        startForeground(PostSender.NID, n);
                    }

                    @Override
                    public void finish() {
                        stopForeground(Service.STOP_FOREGROUND_REMOVE);
                        stopSelf();
                    }
                }
            );
            return START_STICKY;
        }

        @Override
        public void onDestroy() {
            PostSender.get(this).lose();
            super.onDestroy();
        }
    }
}

/** The sending itself. Everything is written down in files/postsend/(job)/plan.json, so it goes on even after the phone ended the app. */
final class PostSender {

    interface Keeper {
        void show(Notification n);

        void finish();
    }

    /** The server said no: another try would not help. */
    static final class Refused extends Exception {

        Refused(String m) {
            super(m);
        }
    }

    static final class Job {

        String id;
        File dir;
        JSONObject plan;
        final Map<String, Double> sent = new HashMap<>();
        final Set<String> busy = new HashSet<>();
        volatile boolean off;
        boolean waiting;
    }

    static final int NID = 7301;
    private static final int DONE_ID = 7302;
    private static final int PART = 6 * 1024 * 1024;
    private static final String CHANNEL = "lt_send";
    private static final String TAG = "PostSend";
    static volatile boolean seen;
    private static PostSender one;

    static synchronized PostSender get(Context c) {
        if (one == null) one = new PostSender(c.getApplicationContext());
        return one;
    }

    private final Context app;
    private final File root;
    private final ExecutorService pool = Executors.newCachedThreadPool();
    private final Map<String, Job> jobs = new HashMap<>();
    private Keeper keeper;
    private boolean held;
    private boolean asked;
    private JSONObject words = new JSONObject();
    private int shown = -1;
    private long shownAt;

    private PostSender(Context c) {
        app = c;
        root = new File(c.getFilesDir(), "postsend");
    }

    /* ---------- what the page asks for ---------- */

    private static String clean(String s) throws IOException {
        if (s == null || !s.matches("[A-Za-z0-9_-]{1,64}")) throw new IOException("name");
        return s;
    }

    private synchronized Job job(String id, boolean make) throws IOException {
        Job j = jobs.get(clean(id));
        if (j != null) return j;
        File d = new File(root, id);
        File p = new File(d, "plan.json");
        if (!p.exists() && !make) return null;
        if (!d.isDirectory() && !d.mkdirs()) throw new IOException("folder");
        j = new Job();
        j.id = id;
        j.dir = d;
        try {
            j.plan = p.exists() ? new JSONObject(new String(read(new FileInputStream(p)), StandardCharsets.UTF_8)) : new JSONObject();
        } catch (JSONException e) {
            j.plan = new JSONObject();
        }
        jobs.put(id, j);
        return j;
    }

    private synchronized void save(Job j) {
        if (j.off) return;
        File t = new File(j.dir, "plan.tmp");
        try (FileOutputStream o = new FileOutputStream(t)) {
            o.write(j.plan.toString().getBytes(StandardCharsets.UTF_8));
        } catch (IOException e) {
            Log.w(TAG, "save", e);
            return;
        }
        if (!t.renameTo(new File(j.dir, "plan.json"))) Log.w(TAG, "save: rename");
    }

    void write(String id, String key, String data, boolean first) throws IOException {
        Job j = job(id, true);
        try (FileOutputStream o = new FileOutputStream(new File(j.dir, clean(key) + ".bin"), !first)) {
            o.write(Base64.decode(data, Base64.DEFAULT));
        }
    }

    void go(String id, JSONObject add) throws IOException, JSONException {
        Job j = job(id, true);
        boolean row = false;
        synchronized (this) {
            for (Iterator<String> it = add.keys(); it.hasNext(); ) {
                String k = it.next();
                if (!k.equals("files")) {
                    j.plan.put(k, add.get(k));
                    continue;
                }
                JSONObject all = j.plan.optJSONObject("files");
                if (all == null) j.plan.put("files", all = new JSONObject());
                JSONObject files = add.getJSONObject("files");
                for (Iterator<String> f = files.keys(); f.hasNext(); ) {
                    String n = clean(f.next());
                    all.put(n, files.getJSONObject(n));
                }
            }
            if (add.has("words")) words = add.getJSONObject("words");
            if (add.has("row")) {
                row = true;
                held = false;
            }
            save(j);
        }
        if (row) begin();
        step(j);
        update();
    }

    void hold(JSONObject w) {
        synchronized (this) {
            words = w;
            held = true;
        }
        begin();
    }

    void unhold() {
        synchronized (this) {
            held = false;
        }
        update();
    }

    synchronized JSObject state(String id) throws IOException, JSONException {
        Job j = job(id, false);
        JSObject o = new JSObject();
        o.put("found", j != null);
        if (j == null) return o;
        JSArray ok = new JSArray();
        JSObject sent = new JSObject();
        JSONObject files = j.plan.optJSONObject("files");
        if (files != null) {
            for (Iterator<String> it = files.keys(); it.hasNext(); ) {
                String k = it.next();
                if (files.getJSONObject(k).optBoolean("ok")) ok.put(k);
                Double d = j.sent.get(k);
                if (d != null) sent.put(k, d.doubleValue());
            }
        }
        o.put("ok", ok);
        o.put("sent", sent);
        o.put("waiting", j.waiting);
        o.put("posted", j.plan.optBoolean("posted"));
        o.put("dead", j.plan.optString("dead", ""));
        // (the page asks with s.row if the last part, the post itself, was handed over)
        o.put("row", j.plan.optBoolean("posted") ? j.plan.optString("answer", "") : j.plan.has("row") ? "1" : "");
        return o;
    }

    void cancel(String id) {
        try {
            Job j = job(id, false);
            if (j == null) return;
            synchronized (this) {
                j.off = true;
                held = false;
                jobs.remove(id);
                wipe(j.dir);
            }
        } catch (IOException e) {
            Log.w(TAG, "cancel", e);
        }
        update();
    }

    private static void wipe(File d) {
        File[] all = d.listFiles();
        if (all != null) for (File f : all) if (!f.delete()) Log.w(TAG, "left " + f.getName());
        if (!d.delete()) Log.w(TAG, "left " + d.getName());
    }

    /* ---------- staying awake ---------- */

    private void begin() {
        synchronized (this) {
            if (keeper != null || asked) return;
            asked = true;
        }
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                JobInfo i = new JobInfo.Builder(NID, new ComponentName(app, PostSendPlugin.KeepJob.class))
                    .setUserInitiated(true)
                    .setRequiredNetwork(new NetworkRequest.Builder().addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET).build())
                    .setEstimatedNetworkBytes(1024L * 1024L, 30L * 1024L * 1024L)
                    .build();
                int r = ((JobScheduler) app.getSystemService(Context.JOB_SCHEDULER_SERVICE)).schedule(i);
                if (r != JobScheduler.RESULT_SUCCESS) asked = false;
            } else {
                ContextCompat.startForegroundService(app, new Intent(app, PostSendPlugin.KeepService.class));
            }
        } catch (RuntimeException e) {   // not allowed now: it is still sent while the app is open
            Log.w(TAG, "begin", e);
            asked = false;
        }
    }

    void keep(Keeper k) {
        synchronized (this) {
            keeper = k;
            asked = false;
            shown = -1;
        }
        resume();
        k.show(card(false));
        update();
    }

    synchronized void lose() {
        keeper = null;
        asked = false;
    }

    synchronized boolean unfinished() {
        for (Job j : jobs.values()) if (active(j)) return true;
        return false;
    }

    private static boolean active(Job j) {
        return !j.off && j.plan.has("row") && !j.plan.optBoolean("posted") && j.plan.optString("dead", "").isEmpty();
    }

    /** After the phone ended the app: the posts that were handed over completely go on. */
    private void resume() {
        File[] all = root.listFiles();
        if (all == null) return;
        for (File d : all) {
            try {
                Job j = job(d.getName(), false);
                if (j == null || !active(j)) continue;
                synchronized (this) {
                    if (words.length() == 0 && j.plan.has("words")) words = j.plan.optJSONObject("words");
                }
                step(j);
            } catch (IOException e) {
                Log.w(TAG, "resume", e);
            }
        }
    }

    /* ---------- the files, then the post ---------- */

    private synchronized void step(final Job j) {
        if (j.off || j.plan.optBoolean("posted") || !j.plan.optString("dead", "").isEmpty()) return;
        JSONObject files = j.plan.optJSONObject("files");
        boolean all = true;
        if (files != null) {
            for (Iterator<String> it = files.keys(); it.hasNext(); ) {
                final String k = it.next();
                JSONObject f = files.optJSONObject(k);
                if (f == null || f.optBoolean("ok") || f.optBoolean("skip")) continue;
                all = false;
                if (j.busy.add(k)) pool.execute(() -> work(j, k));
            }
        }
        if (all && j.plan.has("row") && j.busy.add("_row")) pool.execute(() -> work(j, "_row"));
    }

    private void work(Job j, String k) {
        boolean row = k.equals("_row");
        int n = 0;
        while (!j.off) {
            double was = done(j, k);
            try {
                if (row) post(j);
                else file(j, k);
                synchronized (this) {
                    j.waiting = false;
                    if (!row) j.plan.getJSONObject("files").getJSONObject(k).put("ok", true);
                    save(j);
                }
                break;
            } catch (Refused | JSONException e) {
                Log.w(TAG, "refused " + k, e);
                synchronized (this) {
                    try {
                        JSONObject f = row ? null : j.plan.getJSONObject("files").getJSONObject(k);
                        if (f != null && f.optBoolean("opt")) f.put("skip", true);
                        else j.plan.put("dead", String.valueOf(e.getMessage()));
                    } catch (JSONException x) {
                        Log.w(TAG, "refused", x);
                    }
                    save(j);
                }
                break;
            } catch (IOException e) {   // the internet: again after a moment
                Log.i(TAG, "again " + k + ": " + e.getMessage());
                j.waiting = true;
                update();
                n = done(j, k) > was ? 0 : n + 1;
                try {
                    Thread.sleep(Math.min(20000L, 1000L << Math.min(n, 5)));
                } catch (InterruptedException x) {
                    return;
                }
            }
        }
        synchronized (this) {
            j.busy.remove(k);
        }
        if (!row) step(j);
        else if (j.plan.optBoolean("posted")) tell(j, "done");
        else if (!j.off) tell(j, "bad");
        if (!row && !j.plan.optString("dead", "").isEmpty()) tell(j, "bad");
        update();
    }

    private synchronized double done(Job j, String k) {
        Double d = j.sent.get(k);
        return d == null ? 0 : d;
    }

    private void gone(Job j, String k, long n, long size) {
        synchronized (this) {
            j.sent.put(k, size > 0 ? Math.min(1.0, (double) n / size) : 1.0);
            j.waiting = false;
        }
        update();
    }

    private HttpURLConnection open(Job j, String method, String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        JSONObject a;
        synchronized (this) {
            a = j.plan.optJSONObject("auth");
        }
        c.setRequestMethod(method);
        c.setConnectTimeout(20000);
        c.setReadTimeout(60000);
        c.setUseCaches(false);
        if (a != null) {
            c.setRequestProperty("Authorization", "Bearer " + a.optString("key"));
            c.setRequestProperty("apikey", a.optString("apikey"));
        }
        return c;
    }

    private static byte[] read(InputStream in) throws IOException {
        if (in == null) return new byte[0];
        try (InputStream i = in) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
            return o.toByteArray();
        }
    }

    private static String text(HttpURLConnection c, int code) throws IOException {
        return new String(read(code >= 400 ? c.getErrorStream() : c.getInputStream()), StandardCharsets.UTF_8);
    }

    /** true = arrived. Otherwise an IOException (try again) or Refused. */
    private static boolean judge(int code, String s) throws IOException, Refused {
        String low = s.toLowerCase(java.util.Locale.ROOT);
        if (code >= 200 && code < 300) return true;
        if (low.contains("already exists") || low.contains("duplicate")) return true;   // it arrived before, only the answer was lost
        if (code == 408 || code == 409 || code == 423 || code == 429 || code >= 500) throw new IOException("answer " + code);
        if (code == 401 || low.contains("jwt") || low.contains("jws") || low.contains("claim timestamp") || low.contains("expired")) throw new Refused("jwt");   // the page goes on with a new pass
        String m = "error " + code;
        try {
            m = new JSONObject(s).optString("message", m);
        } catch (JSONException e) {
            Log.i(TAG, m);
        }
        throw new Refused(m);
    }

    private void body(Job j, String k, HttpURLConnection c, File file, long from, long count, long size) throws IOException {
        c.setDoOutput(true);
        c.setFixedLengthStreamingMode(count);
        try (RandomAccessFile in = new RandomAccessFile(file, "r"); OutputStream o = c.getOutputStream()) {
            in.seek(from);
            byte[] b = new byte[65536];
            long left = count;
            while (left > 0) {
                if (j.off) throw new IOException("stopped");
                int n = in.read(b, 0, (int) Math.min(b.length, left));
                if (n < 0) throw new IOException("short file");
                o.write(b, 0, n);
                left -= n;
                gone(j, k, from + count - left, size);
            }
        }
    }

    private void file(Job j, String k) throws IOException, Refused, JSONException {
        JSONObject f;
        synchronized (this) {
            f = j.plan.getJSONObject("files").getJSONObject(k);
        }
        File file = new File(j.dir, k + ".bin");
        long size = file.length();
        if (size <= 0) throw new Refused("the file is not on the phone any more");
        if (size <= PART) {
            HttpURLConnection c = open(j, "POST", f.getString("url"));
            try {
                c.setRequestProperty("Content-Type", f.getString("type"));
                c.setRequestProperty("Cache-Control", "max-age=604800");
                c.setRequestProperty("x-upsert", "false");
                body(j, k, c, file, 0, size, size);
                int code = c.getResponseCode();
                judge(code, text(c, code));
            } finally {
                c.disconnect();
            }
            return;
        }
        // a big film: in parts of 6 MB (the "tus" way), so a broken connection never starts it again from the beginning
        String at = f.optString("at", "");
        long off = 0;
        if (!at.isEmpty()) {
            HttpURLConnection c = open(j, "HEAD", at);
            try {
                c.setRequestProperty("Tus-Resumable", "1.0.0");
                int code = c.getResponseCode();
                if (code >= 200 && code < 300) off = Long.parseLong(c.getHeaderField("Upload-Offset"));
                else if (code >= 500) throw new IOException("answer " + code);
                else at = "";
            } catch (NumberFormatException e) {
                at = "";
            } finally {
                c.disconnect();
            }
        }
        if (at.isEmpty()) {
            String[][] meta = { { "bucketName", f.getString("bucket") }, { "objectName", f.getString("path") }, { "contentType", f.getString("type") }, { "cacheControl", "604800" } };
            StringBuilder m = new StringBuilder();
            for (String[] p : meta) m.append(m.length() > 0 ? "," : "").append(p[0]).append(' ').append(Base64.encodeToString(p[1].getBytes(StandardCharsets.UTF_8), Base64.NO_WRAP));
            String base = f.getString("tus");
            HttpURLConnection c = open(j, "POST", base);
            try {
                c.setRequestProperty("Tus-Resumable", "1.0.0");
                c.setRequestProperty("Upload-Length", String.valueOf(size));
                c.setRequestProperty("Upload-Metadata", m.toString());
                c.setRequestProperty("x-upsert", "false");
                c.setDoOutput(true);
                c.setFixedLengthStreamingMode(0);
                c.getOutputStream().close();
                int code = c.getResponseCode();
                judge(code, text(c, code));
                String to = c.getHeaderField("Location");
                if (code != 201 || to == null) return;   // (it is there already)
                at = new URL(new URL(base), to).toString();
            } finally {
                c.disconnect();
            }
            synchronized (this) {
                f.put("at", at);
                save(j);
            }
        }
        while (off < size) {
            long n = Math.min(PART, size - off);
            HttpURLConnection c = open(j, "PATCH", at);
            try {
                c.setRequestProperty("Tus-Resumable", "1.0.0");
                c.setRequestProperty("Upload-Offset", String.valueOf(off));
                c.setRequestProperty("Content-Type", "application/offset+octet-stream");
                body(j, k, c, file, off, n, size);
                int code = c.getResponseCode();
                if (code == 404 || code == 410) {
                    synchronized (this) {
                        f.put("at", "");
                    }
                    throw new IOException("the upload was forgotten");
                }
                judge(code, text(c, code));
                off += n;
            } finally {
                c.disconnect();
            }
        }
    }

    private void post(Job j) throws IOException, Refused, JSONException {
        JSONObject r;
        boolean again;
        synchronized (this) {
            r = j.plan.getJSONObject("row");
            again = j.plan.optBoolean("tried");
        }
        if (again) {   // tried before and no answer came: maybe it is there already
            HttpURLConnection c = open(j, "GET", r.getString("check"));
            try {
                int code = c.getResponseCode();
                String s = text(c, code);
                judge(code, s);
                if (new JSONArray(s).length() > 0) {
                    posted(j, s);
                    return;
                }
            } finally {
                c.disconnect();
            }
        }
        synchronized (this) {
            j.plan.put("tried", true);
            save(j);
        }
        byte[] b = r.getString("body").getBytes(StandardCharsets.UTF_8);
        HttpURLConnection c = open(j, "POST", r.getString("url"));
        try {
            c.setRequestProperty("Content-Type", "application/json");
            c.setRequestProperty("Prefer", "return=representation");
            c.setDoOutput(true);
            c.setFixedLengthStreamingMode(b.length);
            try (OutputStream o = c.getOutputStream()) {
                o.write(b);
            }
            int code = c.getResponseCode();
            String s = text(c, code);
            if (s.contains("slow_down")) throw new IOException("slow_down");
            judge(code, s);
            posted(j, s);
        } finally {
            c.disconnect();
        }
    }

    private synchronized void posted(Job j, String answer) throws JSONException {
        j.plan.put("posted", true);
        j.plan.put("answer", answer);
        save(j);
        File[] all = j.dir.listFiles();   // (the files are not needed any more)
        if (all != null) for (File f : all) if (f.getName().endsWith(".bin") && !f.delete()) Log.w(TAG, "left " + f.getName());
    }

    /* ---------- the notification shade ---------- */

    private String say(String k) {
        String s = words.optString(k, "");
        return s.isEmpty() ? (k.equals("gone") ? "{n}%" : "Learn Together") : s;
    }

    private synchronized int percent() {
        double a = 0;
        double b = 0;
        for (Job j : jobs.values()) {
            JSONObject files = j.plan.optJSONObject("files");
            if (!active(j) || files == null) continue;
            for (Iterator<String> it = files.keys(); it.hasNext(); ) {
                String k = it.next();
                JSONObject f = files.optJSONObject(k);
                if (f == null || f.optBoolean("skip")) continue;
                double z = Math.max(1, f.optDouble("size", 1));
                b += z;
                a += z * (f.optBoolean("ok") ? 1 : done(j, k));
            }
        }
        return b > 0 ? (int) Math.min(99, Math.floor((a / b) * 99)) : 0;
    }

    private NotificationCompat.Builder card() {
        NotificationManager m = (NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel c = new NotificationChannel(CHANNEL, say("title"), NotificationManager.IMPORTANCE_LOW);
            c.setShowBadge(false);
            m.createNotificationChannel(c);
        }
        Intent i = app.getPackageManager().getLaunchIntentForPackage(app.getPackageName());
        NotificationCompat.Builder n = new NotificationCompat.Builder(app, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_lt)
            .setColor(ContextCompat.getColor(app, R.color.lt_gold))
            .setOnlyAlertOnce(true);
        if (i != null) n.setContentIntent(PendingIntent.getActivity(app, NID, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        try {
            byte[] b = Base64.decode(words.optString("thumb", ""), Base64.DEFAULT);
            Bitmap p = b.length > 0 ? BitmapFactory.decodeByteArray(b, 0, b.length) : null;
            if (p != null) n.setLargeIcon(p);
        } catch (IllegalArgumentException e) {
            Log.i(TAG, "no picture");
        }
        return n;
    }

    private Notification card(boolean waiting) {
        int p = percent();
        return card()
            .setContentTitle(say("title"))
            .setContentText(waiting ? say("net") + " · " + p + "%" : say("gone").replace("{n}", String.valueOf(p)))
            .setProgress(100, p, false)
            .setOngoing(true)
            .setSilent(true)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
            .build();
    }

    // (all of it under one lock, so a late percent can never come back after the end)
    private synchronized void update() {
        Keeper k = keeper;
        if (k == null) return;
        if (!held && !unfinished()) {
            keeper = null;
            k.finish();
            return;
        }
        boolean waiting = false;
        for (Job j : jobs.values()) waiting = waiting || (active(j) && j.waiting);
        int p = percent() + (waiting ? 1000 : 0);
        long now = System.currentTimeMillis();
        if (p == shown || now - shownAt < 700) return;
        shown = p;
        shownAt = now;
        notify(NID, card(waiting));
    }

    private void notify(int id, Notification n) {
        try {
            ((NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE)).notify(id, n);
        } catch (RuntimeException e) {
            Log.w(TAG, "notify", e);
        }
    }

    /** It is over, and the person is somewhere else: say so. */
    private void tell(Job j, String k) {
        if (seen || j.off) return;
        if (k.equals("bad") && "jwt".equals(j.plan.optString("dead"))) k = "net";   // (it goes on when the app is opened)
        notify(DONE_ID, card().setContentTitle(say(k)).setAutoCancel(true).build());
    }
}
