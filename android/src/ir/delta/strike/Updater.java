package ir.delta.strike;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import org.json.JSONObject;

/** دریافت نسخهٔ جدید بازی (فقط فایل HTML) از یک آدرس ثابت HTTPS و نگه‌داشتن آن در حافظهٔ خصوصی برنامه. */
final class Updater {
    // مخزن باید عمومی باشد؛ هیچ رمز یا توکنی داخل برنامه گذاشته نمی‌شود
    static final String BASE = "https://raw.githubusercontent.com/mohammadmahdi12121382-boop/Delta/main/update/";
    private static final int MAX_BYTES = 8 * 1024 * 1024;

    private final Context context;
    private final SharedPreferences prefs;
    private final int appVersion;

    Updater(Context context, int appVersion) {
        this.context = context;
        this.appVersion = appVersion;
        this.prefs = context.getSharedPreferences("update", Context.MODE_PRIVATE);
    }

    private File gameFile() { return new File(context.getFilesDir(), "game.html"); }

    /** نسخه‌ای که الان باید اجرا شود: دانلودشده اگر جدیدتر باشد، وگرنه همان داخل APK */
    int currentVersion() {
        int v = gameFile().exists() ? prefs.getInt("version", 0) : 0;
        return Math.max(v, appVersion);
    }

    /** متن بازی دانلودشده، یا null برای استفاده از نسخهٔ داخل APK */
    String downloadedGame() {
        if (!gameFile().exists() || prefs.getInt("version", 0) <= appVersion) return null;
        try (InputStream in = new FileInputStream(gameFile())) {
            return new String(readAll(in), "UTF-8");
        } catch (IOException e) {
            return null;
        }
    }

    void discard() {
        gameFile().delete();
        prefs.edit().clear().commit();
    }

    boolean isBooting() { return prefs.getBoolean("booting", false); }
    void setBooting(boolean value) { prefs.edit().putBoolean("booting", value).commit(); }

    JSONObject check() throws Exception {
        JSONObject remote = new JSONObject(new String(fetch("version.json"), "UTF-8"));
        JSONObject result = new JSONObject();
        int version = remote.getInt("version");
        result.put("version", version);
        result.put("notes", remote.optString("notes"));
        if (version <= currentVersion()) result.put("state", "latest");
        else if (remote.optInt("minApp", 0) > appVersion) result.put("state", "needsApk");
        else result.put("state", "available");
        return result;
    }

    void download() throws Exception {
        JSONObject remote = new JSONObject(new String(fetch("version.json"), "UTF-8"));
        byte[] data = fetch("game.html");
        StringBuilder hex = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(data)) hex.append(String.format("%02x", b & 0xff));
        if (data.length != remote.getInt("size") || !hex.toString().equals(remote.getString("sha256")))
            throw new IOException("فایل ناقص است؛ چند دقیقه بعد دوباره امتحان کن");
        File tmp = new File(context.getFilesDir(), "game.tmp");
        try (FileOutputStream out = new FileOutputStream(tmp)) { out.write(data); }
        if (!tmp.renameTo(gameFile())) throw new IOException("ذخیره نشد");
        prefs.edit().putInt("version", remote.getInt("version")).putBoolean("booting", false).commit();
    }

    private byte[] fetch(String name) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(BASE + name + "?t=" + System.currentTimeMillis()).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(15000);
        try {
            int code = c.getResponseCode();
            if (code != 200) throw new IOException("سرور آپدیت در دسترس نیست (" + code + ")");
            try (InputStream in = c.getInputStream()) { return readAll(in); }
        } finally {
            c.disconnect();
        }
    }

    private static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        for (int n; (n = in.read(buf)) > 0; ) {
            out.write(buf, 0, n);
            if (out.size() > MAX_BYTES) throw new IOException("فایل بیش از حد بزرگ است");
        }
        return out.toByteArray();
    }
}
