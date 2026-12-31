// WebGLEngine/ai-bridge/routes/shield.js -- 2026-12-30 -- /shield ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { fs, geminiCommentator, path, sendJson }) {

    // v844 — /shield/screenshot — fetch a PNG screenshot from the Android TV Device.
    // GET /shield/screenshot?ip=192.168.10.114 → image/png bytes.
    // Browser can display directly in <img src> or save via download attr.
    // Errors come back as JSON (200 if success, 500 with JSON otherwise).
    if (req.method === "GET" && req.url.startsWith("/shield/screenshot")) {
        const url = new URL(req.url, "http://localhost");
        const ip = (url.searchParams.get("ip") || "").trim();
        const replyErr = (obj, code = 500) => {
            res.writeHead(code, { "Content-Type": "application/json" });
            res.end(JSON.stringify(obj));
        };
        if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
            return replyErr({ ok: false, error: `invalid IP: ${ip}` }, 400);
        }
        const target = `${ip}:5555`;
        try {
            const { spawnSync } = require("child_process");
            // `exec-out` returns the raw stdout binary (no LF translation
            // that `shell` does on Windows). screencap -p emits a PNG.
            const r = spawnSync("adb", ["-s", target, "exec-out", "screencap", "-p"],
                                { timeout: 8000, encoding: "buffer" });
            if (r.error) {
                if (r.error.code === "ENOENT") {
                    return replyErr({ ok: false, adbMissing: true, error: "adb not on PATH" }, 500);
                }
                return replyErr({ ok: false, error: r.error.message });
            }
            if (r.status !== 0) {
                return replyErr({
                    ok: false,
                    error: "screencap failed (status " + r.status + ")",
                    stderr: r.stderr ? r.stderr.toString("utf8").slice(0, 500) : "",
                });
            }
            const png = r.stdout;
            // Sanity: PNG magic = 89 50 4E 47 0D 0A 1A 0A
            if (!png || png.length < 8 ||
                png[0] !== 0x89 || png[1] !== 0x50 || png[2] !== 0x4E || png[3] !== 0x47) {
                return replyErr({
                    ok: false,
                    error: "screencap returned non-PNG bytes — device may not be connected",
                    bytes: png ? png.length : 0,
                });
            }
            res.writeHead(200, {
                "Content-Type": "image/png",
                "Content-Length": png.length,
                "Cache-Control": "no-store",
            });
            res.end(png);
        } catch (e) {
            return replyErr({ ok: false, error: e?.message || "spawn failed" });
        }
        return;
    }

    // v1109 — /shield/nowplaying-vision — screenshot the Android TV Device + ask Gemini for
    // the on-screen video title. Works for YouTube, where MediaSession is empty.
    if (req.method === "GET" && req.url.startsWith("/shield/nowplaying-vision")) {
        (async () => {
            const reply = (obj, code = 200) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
            const ip = ((new URL(req.url, "http://localhost")).searchParams.get("ip") || "").trim();
            if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return reply({ ok: false, error: `invalid IP: ${ip}` }, 400);
            const key = geminiCommentator.getKey() || (process.env.GEMINI_API_KEY || "").trim();
            if (!key) return reply({ ok: false, error: "no Gemini API key set (configure it in the AI settings)" });
            try {
                const { spawnSync } = require("child_process");
                const r = spawnSync("adb", ["-s", `${ip}:5555`, "exec-out", "screencap", "-p"], { timeout: 8000, encoding: "buffer" });
                if (r.error) return reply({ ok: false, error: r.error.code === "ENOENT" ? "adb not on PATH" : r.error.message });
                const png = r.stdout;
                if (!png || png.length < 8 || png[0] !== 0x89 || png[1] !== 0x50) return reply({ ok: false, error: "screencap returned non-PNG — is the Android TV Device connected?" });
                const model = (process.env.GEMINI_MODEL || "gemini-2.5-flash-lite").trim();
                const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
                const body = {
                    contents: [{ role: "user", parts: [
                        { text: "This is a screenshot of an Android TV screen. If a video is playing, reply with ONLY the video title (add the channel/creator in parentheses if visible). If it's a home screen/menu or you can't tell, reply exactly 'unknown'. No preamble, no quotes." },
                        { inline_data: { mime_type: "image/png", data: png.toString("base64") } },
                    ] }],
                    generationConfig: { temperature: 0.2, maxOutputTokens: 60 },
                };
                const resp = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
                const data = await resp.json().catch(() => ({}));
                if (!resp.ok) return reply({ ok: false, error: `gemini http_${resp.status}: ${(data && data.error && data.error.message || "").slice(0, 140)}` });
                let title = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text || "").trim();
                title = title.replace(/^["']|["']$/g, "").trim();
                if (!title || /^unknown$/i.test(title)) return reply({ ok: false, error: "couldn't read a title (a menu or unsupported screen?)" });
                return reply({ ok: true, title, model });
            } catch (e) { return reply({ ok: false, error: (e && e.message) || "vision failed" }); }
        })();
        return;
    }

    if (req.method === "POST" && req.url === "/shield/install-adb") {
        // v688 — one-click ADB install via winget. The Shield panel calls
        // this when /shield/exec returns adbMissing:true. winget runs as
        // the current user; no admin elevation needed for Platform Tools.
        // After this completes the user must restart the AI bridge so the
        // updated PATH propagates to spawnSync calls.
        const reply = (obj, code = 200) => {
            res.writeHead(code, { "Content-Type": "application/json" });
            res.end(JSON.stringify(obj));
        };
        try {
            const { spawnSync } = require("child_process");
            // First check whether winget itself is available.
            const probe = spawnSync("winget", ["--version"], { encoding: "utf8", timeout: 5000 });
            if (probe.error || probe.status !== 0) {
                return reply({
                    ok: false,
                    error: "winget not available on this system",
                    hint: "Download Platform Tools manually from the URL below, extract somewhere stable (e.g. C:\\platform-tools\\), and add that folder to your PATH. Then restart the AI bridge.",
                    manualDownload: "https://dl.google.com/android/repository/platform-tools-latest-windows.zip",
                });
            }
            // Run the install. --silent for non-interactive, --accept-* for licenses.
            const r = spawnSync("winget", [
                "install", "-e", "--id", "Google.PlatformTools",
                "--silent", "--accept-source-agreements", "--accept-package-agreements",
            ], { encoding: "utf8", timeout: 180000 });   // 3min ceiling
            if (r.error) {
                return reply({ ok: false, error: r.error.message || "winget spawn failed" });
            }
            const output = (r.stdout || "") + (r.stderr ? "\n[stderr]\n" + r.stderr : "");
            if (r.status !== 0) {
                return reply({
                    ok: false,
                    error: `winget exit ${r.status}`,
                    output: output.trim().slice(-1200),
                });
            }
            return reply({
                ok: true,
                output: output.trim().slice(-1200),
                note: "Platform Tools installed. RESTART THE AI BRIDGE (close this console + re-run Start_Everything.bat) so the new PATH propagates to spawn calls.",
            });
        } catch (e) {
            return reply({ ok: false, error: String(e.message || e) });
        }
        return;
    }

    // v1233 — list local .apk files the user can sideload to the Android TV Device. Scans
    // Downloads + the project folders, plus an optional ?dir=. Read-only.
    if (req.method === "GET" && req.url.startsWith("/shield/apks")) {
        try {
            const os = require("os");
            const u = new URL(req.url, "http://x");
            const extra = u.searchParams.get("dir");
            const dirs = [];
            if (extra && /^[A-Za-z]:[\\/]/.test(extra)) dirs.push(extra);
            const home = (os.homedir && os.homedir()) || process.env.USERPROFILE;
            if (home) dirs.push(path.join(home, "Downloads"));
            dirs.push(process.cwd());
            try { dirs.push(path.resolve(process.cwd(), "..", "..")); } catch {}
            const seen = new Set(), out = [];
            for (const d of dirs) {
                try {
                    for (const f of fs.readdirSync(d)) {
                        if (!/\.apk$/i.test(f)) continue;
                        const full = path.join(d, f);
                        if (seen.has(full)) continue; seen.add(full);
                        try { const st = fs.statSync(full); if (st.isFile()) out.push({ name: f, path: full, sizeMB: +(st.size / 1048576).toFixed(1), mtime: st.mtimeMs }); } catch {}
                    }
                } catch {}
            }
            out.sort((a, b) => b.mtime - a.mtime);
            sendJson({ ok: true, apks: out.slice(0, 50), scanned: dirs });
        } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        return;
    }
    // v1233 — sideload an APK to the Android TV Device: adb connect ip:5555, then install -r.
    // Accepts a local { path } (must be an existing .apk) or a { url } to download
    // first. Optional { launchPkg } monkey-launches it after a successful install.
    if (req.method === "POST" && req.url === "/shield/install-apk") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 8192) body = body.slice(0, 8192); });
        req.on("end", async () => {
            const reply = (obj, code = 200) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
            let j; try { j = body ? JSON.parse(body) : {}; } catch { return reply({ ok: false, error: "bad JSON body" }, 400); }
            const ip = String(j.ip || "").trim();
            if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return reply({ ok: false, error: `invalid IP: ${ip}` }, 400);
            const target = `${ip}:5555`;
            const { spawnSync } = require("child_process");
            const os = require("os");

            const safeApk = (p) => { p = String(p || "").trim(); if (!p || !/\.apk$/i.test(p)) return null; try { return fs.statSync(p).isFile() ? p : null; } catch { return null; } };
            const downloadApk = (url) => new Promise((resolve, reject) => {
                if (!/^https?:\/\//i.test(url)) return reject(new Error("bad url"));
                const mod = url.toLowerCase().startsWith("https") ? require("https") : require("http");
                const tmpDir = path.join(os.tmpdir(), "shield-apks");
                try { fs.mkdirSync(tmpDir, { recursive: true }); } catch {}
                const name = ((url.split("?")[0].split("/").pop() || "app").replace(/[^\w.\-]/g, "_").replace(/\.apk$/i, "")) + ".apk";
                const dest = path.join(tmpDir, name);
                const file = fs.createWriteStream(dest);
                mod.get(url, (resp) => {
                    if (resp.statusCode >= 300 && resp.statusCode < 400 && resp.headers.location) { file.close(); return downloadApk(resp.headers.location).then(resolve, reject); }
                    if (resp.statusCode !== 200) { file.close(); return reject(new Error("http " + resp.statusCode)); }
                    resp.pipe(file); file.on("finish", () => file.close(() => resolve(dest)));
                }).on("error", (e) => { try { fs.unlinkSync(dest); } catch {} reject(e); });
            });

            let apk = safeApk(j.path);
            if (!apk && j.url) { try { apk = await downloadApk(String(j.url)); } catch (e) { return reply({ ok: false, error: "download failed: " + String(e.message || e) }); } }
            if (!apk) return reply({ ok: false, error: "no valid .apk (local path not found, or no url)" }, 400);

            const conn = spawnSync("adb", ["connect", target], { encoding: "utf8", timeout: 8000 });
            if (conn.error) return reply({ ok: false, adbMissing: conn.error.code === "ENOENT", error: conn.error.code === "ENOENT" ? "adb not on PATH" : conn.error.message });
            const inst = spawnSync("adb", ["-s", target, "install", "-r", apk], { encoding: "utf8", timeout: 300000 });
            if (inst.error) return reply({ ok: false, error: inst.error.message, log: (conn.stdout || "").trim() });
            const success = /Success/i.test(inst.stdout || "");
            let launchLog = "";
            if (success && j.launchPkg && /^[a-z0-9_][a-z0-9_.\-]{0,127}$/.test(String(j.launchPkg).trim())) {
                const lp = spawnSync("adb", ["-s", target, "shell", "monkey", "-p", String(j.launchPkg).trim(), "-c", "android.intent.category.LAUNCHER", "1"], { encoding: "utf8", timeout: 10000 });
                launchLog = "\n[launch]\n" + [lp.stdout, lp.stderr].filter(Boolean).join("\n");
            }
            const log = [conn.stdout, conn.stderr, inst.stdout, inst.stderr].filter(Boolean).join("\n").trim() + launchLog;
            reply({ ok: success, installed: success, apk, log: log.slice(-2000) });
        });
        return;
    }

    if (req.method === "POST" && req.url === "/shield/exec") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            const reply = (obj, code = 200) => {
                res.writeHead(code, { "Content-Type": "application/json" });
                res.end(JSON.stringify(obj));
            };
            let j;
            try { j = body ? JSON.parse(body) : {}; }
            catch { return reply({ ok: false, error: "bad JSON body" }, 400); }

            const action = String(j.action || "");
            const ip = String(j.ip || "").trim();
            // Strict IP validation — only digits + dots, 7-15 chars.
            if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
                return reply({ ok: false, error: `invalid IP: ${ip}` }, 400);
            }
            const target = `${ip}:5555`;

            // Whitelisted action map. Each builds an adb argv array; never
            // accepts free-form shell.
            let args;
            switch (action) {
                case "connect":
                    args = ["connect", target];
                    break;
                case "openUrl": {
                    const url = String(j.url || "");
                    // v707 — also accept non-http schemes (blinkapp://,
                    // content://, intent://, smb://, etc.) so Tasker-
                    // captured deep-link intents can be re-fired on Shield.
                    // Strict regex: scheme must be 2..32 lowercase letters/
                    // digits/+- followed by :// or :, then a body that
                    // excludes shell metacharacters that aren't already
                    // URL-percent-encoded. Limits length to 1024.
                    if (!/^[a-z][a-z0-9+\-.]{1,31}:(\/\/)?[^\s\x60$;|&<>"'\\]{1,1024}$/i.test(url)) {
                        return reply({ ok: false, error: "openUrl: bad URL/URI" }, 400);
                    }
                    args = ["-s", target, "shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", url];
                    break;
                }
                case "blinkApp":
                    // Launches the Blink app at its main activity. Camera
                    // selection lives inside the app — Blink doesn't accept
                    // deep-link camera args so we open the app and the user
                    // taps the camera. (User's own note confirmed this.)
                    args = ["-s", target, "shell", "monkey", "-p", "com.immediasemi.blink", "-c", "android.intent.category.LAUNCHER", "1"];
                    break;
                case "launchApp": {
                    // v706 — generic app launcher. Whitelist guards against
                    // shell injection by enforcing a strict package regex
                    // (lowercase letters, digits, dots, dashes, underscores).
                    const pkg = String(j.pkg || "").trim();
                    if (!/^[a-z0-9_][a-z0-9_.\-]{0,127}$/.test(pkg)) {
                        return reply({ ok: false, error: "launchApp: bad package name" }, 400);
                    }
                    args = ["-s", target, "shell", "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1"];
                    break;
                }
                case "tap": {
                    // v706 — absolute tap at screen coords. Shield supports
                    // this via `input tap X Y` even outside mouse mode for
                    // most apps. Used by the phone trackpad's "mouse mode".
                    const x = parseInt(j.x, 10), y = parseInt(j.y, 10);
                    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > 8192 || y > 8192) {
                        return reply({ ok: false, error: "tap: bad coords" }, 400);
                    }
                    args = ["-s", target, "shell", "input", "tap", String(x), String(y)];
                    break;
                }
                case "swipe": {
                    // v706 — swipe gesture. Used by the phone trackpad for
                    // drag/scroll. Duration is in ms, clamped 10..5000.
                    const x1 = parseInt(j.x1, 10), y1 = parseInt(j.y1, 10);
                    const x2 = parseInt(j.x2, 10), y2 = parseInt(j.y2, 10);
                    const dur = Math.max(10, Math.min(5000, parseInt(j.duration || "120", 10)));
                    if (![x1,y1,x2,y2].every(v => Number.isFinite(v) && v >= 0 && v <= 8192)) {
                        return reply({ ok: false, error: "swipe: bad coords" }, 400);
                    }
                    args = ["-s", target, "shell", "input", "swipe",
                            String(x1), String(y1), String(x2), String(y2), String(dur)];
                    break;
                }
                case "logcat": {
                    const lines = Math.max(20, Math.min(2000, parseInt(j.lines || "200", 10)));
                    // Browser/Chromium tagged lines + general errors. -d = dump
                    // and exit, -t N = last N lines per spec, *:W = warn+.
                    args = ["-s", target, "logcat", "-d", "-t", String(lines), "*:W"];
                    break;
                }
                case "currentActivity":
                    args = ["-s", target, "shell", "dumpsys", "activity", "activities", "|", "grep", "mResumedActivity"];
                    // Note: pipe doesn't actually pipe through spawnSync without a shell;
                    // we'll run as a single shell command below for this case.
                    args = null;
                    break;
                // v1107 — now-playing metadata from the active MediaSession
                // (title/artist for apps that publish one). Runs as a single
                // piped shell command below.
                case "mediaSession":
                    args = null;
                    break;
                case "key": {
                    const kc = String(j.keycode || "").toUpperCase().replace(/[^A-Z_0-9]/g, "");
                    if (!kc) return reply({ ok: false, error: "key: missing keycode" }, 400);
                    args = ["-s", target, "shell", "input", "keyevent", `KEYCODE_${kc}`];
                    break;
                }
                // v733 — Picture-in-Picture toggle. KEYCODE_WINDOW (171)
                // toggles PIP on Android TV for apps that support it.
                // Same path as `key` but pre-bound for the UI.
                case "pipToggle": {
                    args = ["-s", target, "shell", "input", "keyevent", "171"];
                    break;
                }
                // v733 — Long-press HOME triggers system PIP UI on Shield
                // for the currently-foregrounded app (alternative path).
                case "pipHome": {
                    args = ["-s", target, "shell", "input", "keyevent", "--longpress", "KEYCODE_HOME"];
                    break;
                }
                // ─── v844 — System endpoint additions ────────────────
                // Screenshot saved to /sdcard/. Use the /shield/screenshot
                // GET endpoint instead if you want the PNG returned to the
                // browser; this case just fires the capture and returns ok.
                case "screenshotSave": {
                    const path = "/sdcard/voxelengine-screenshot.png";
                    args = ["-s", target, "shell", "screencap", "-p", path];
                    break;
                }
                // Start screen recording in the background. Shield's default
                // limit is 180 seconds; we set 60s explicitly so the file
                // doesn't grow forever. To stop early, fire screenrecordStop
                // (sends SIGINT to the screenrecord process).
                case "screenrecordStart": {
                    const path = "/sdcard/voxelengine-record.mp4";
                    const seconds = Math.max(5, Math.min(180,
                        parseInt(j.seconds, 10) || 60));
                    // Fire screenrecord into the background via & disown so
                    // adb returns immediately; the recording continues on
                    // device until time-limit or stop. nohup not always
                    // available on Shield, so use shell job control.
                    args = ["-s", target, "shell",
                            `screenrecord --time-limit ${seconds} ${path} > /dev/null 2>&1 &`];
                    break;
                }
                // Stop in-progress screen recording (sends SIGINT to the
                // screenrecord process by pkill name match).
                case "screenrecordStop": {
                    args = ["-s", target, "shell", "pkill", "-INT", "-f", "screenrecord"];
                    break;
                }
                // Universal media-record keyevent. Whether Shield's overlay
                // menu listens for this is app-dependent. Worth trying if
                // screenrecordStart's direct screenrecord call doesn't trigger
                // the visual UI you'd see from long-press PIP.
                case "mediaRecord": {
                    args = ["-s", target, "shell", "input", "keyevent", "130"];   // KEYCODE_MEDIA_RECORD
                    break;
                }
                // Mic mute toggle. `cmd audio set-mute-input` is Android 10+;
                // Shield mostly runs Android 11+ so this should work. If
                // your Android TV Device doesn't honor it, file a BACKLOG note.
                case "micToggleMute": {
                    args = ["-s", target, "shell", "cmd", "audio", "set-mute-input", "toggle"];
                    break;
                }
                case "micMute": {
                    args = ["-s", target, "shell", "cmd", "audio", "set-mute-input", "true"];
                    break;
                }
                case "micUnmute": {
                    args = ["-s", target, "shell", "cmd", "audio", "set-mute-input", "false"];
                    break;
                }
                // SPECULATIVE — Shield/Tegra instant replay. The actual
                // intent name varies by Shield software version; this is a
                // best-guess. If it doesn't trigger, mediaRecord above or
                // the long-press PIP path (pipHome) are alternatives.
                case "instantReplay": {
                    args = ["-s", target, "shell", "am", "broadcast",
                            "-a", "com.nvidia.tegrazone3.intent.action.INSTANT_REPLAY"];
                    break;
                }
                // SPECULATIVE — Shield broadcast/GameStream trigger.
                // Same caveat as instantReplay.
                case "shieldBroadcast": {
                    args = ["-s", target, "shell", "am", "broadcast",
                            "-a", "com.nvidia.tegrazone3.intent.action.BROADCAST"];
                    break;
                }
                default:
                    return reply({ ok: false, error: `unknown action: ${action}` }, 400);
            }

            try {
                const { spawnSync } = require("child_process");
                let r;
                if (action === "currentActivity") {
                    // Use shell:true for the pipe.
                    r = spawnSync("adb", ["-s", target, "shell", "dumpsys activity activities | grep -E 'mResumedActivity|topResumedActivity'"],
                                  { encoding: "utf8", timeout: 8000, shell: true });
                } else if (action === "mediaSession") {
                    // Pull the active media session's metadata. Apps that publish
                    // a MediaSession (most players) expose description=Title,Artist,…
                    r = spawnSync("adb", ["-s", target, "shell", "dumpsys media_session | grep -E 'description=|state=PlaybackState|package='"],
                                  { encoding: "utf8", timeout: 8000, shell: true });
                } else if (action === "screenrecordStart") {
                    // v844 — screenrecord backgrounded via shell `&`. Must
                    // use shell:true so the "&" is interpreted; without
                    // it, adb gets "&" as a literal argument. Short
                    // timeout because the shell returns immediately after
                    // launching screenrecord into the background.
                    r = spawnSync("adb", args, { encoding: "utf8", timeout: 5000, shell: true });
                } else {
                    r = spawnSync("adb", args, { encoding: "utf8", timeout: 12000 });
                }
                if (r.error) {
                    if (r.error.code === "ENOENT") {
                        // v688 — structured ENOENT response so the Android TV Device panel
                        // can render a one-click "Install ADB" button instead
                        // of just showing a bare error string.
                        return reply({
                            ok: false,
                            adbMissing: true,
                            error: "adb not found on PATH",
                            hint: "Android Platform Tools aren't installed (or aren't in PATH). The Shield panel has an Install ADB button that runs `winget install Google.PlatformTools` for you. After install, restart the AI bridge so the new PATH takes effect.",
                            installCmd: "winget install -e --id Google.PlatformTools",
                            manualDownload: "https://dl.google.com/android/repository/platform-tools-latest-windows.zip",
                        });
                    }
                    return reply({ ok: false, error: r.error.message });
                }
                const output = (r.stdout || "") + (r.stderr ? `\n[stderr]\n${r.stderr}` : "");
                // adb prints "error: device not found" / "error: device offline"
                // to stderr but exits 1. Surface that clearly.
                const lower = output.toLowerCase();
                if (r.status !== 0 || lower.includes("error: device") || lower.includes("cannot connect")) {
                    return reply({ ok: false, error: output.trim().slice(-400) || `adb exit ${r.status}` });
                }
                if (action === "mediaSession") {
                    // description=Title, Subtitle, Description — grab the title.
                    const m = /description=([^\n,]+)/.exec(output);
                    const title = m ? m[1].trim() : "";
                    return reply({ ok: true, action, output, title });
                }
                return reply({ ok: true, action, output });
            } catch (e) {
                return reply({ ok: false, error: String(e.message || e) });
            }
        });
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { __dirname, fs, path }) {

    // v707 — /shield/notifications. Receives notifications captured by
    // Tasker + AutoNotification on the user's phone, stores the last N
    // in a small JSON file, surfaces them to the phone control panel so
    // the user can re-fire a captured deep-link intent on the Android TV Device via
    // ADB (`am start -d <intent>`).
    //
    // POST body (from Tasker AutoNotification Intercept event):
    //   {
    //     app:       "Blink Home Monitor"     // package label, free-form
    //     title:     "Motion at Front Door"   // notification title
    //     text:      "..."                    // notification body
    //     intentUri: "blinkapp://camera/123"  // %antitle / %anintent.uri
    //     extras:    "..."                    // optional, raw extras dump
    //     ts:        1717182000               // optional, defaults to now
    //   }
    // No auth gate by default — designed for LAN-only use. Bind the bridge
    // to localhost or your LAN interface only, not 0.0.0.0 on the public
    // internet.
    //
    // GET returns: { items: [{ ts, app, title, text, intentUri, ... }, ...] }
    //              newest-first, capped at N items.
    if (req.method === "POST" && req.url === "/shield/notifications") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 32768) req.destroy(); });   // hard cap 32KB
        req.on("end", () => {
            const reply = (obj, code = 200) => {
                res.writeHead(code, { "Content-Type": "application/json" });
                res.end(JSON.stringify(obj));
            };
            let j;
            try { j = body ? JSON.parse(body) : {}; }
            catch { return reply({ ok: false, error: "bad JSON" }, 400); }
            // Validate + clamp string lengths
            const clean = {
                ts:        parseInt(j.ts, 10) || Date.now(),
                app:       String(j.app || "").slice(0, 80),
                title:     String(j.title || "").slice(0, 200),
                text:      String(j.text || "").slice(0, 500),
                intentUri: String(j.intentUri || "").slice(0, 500),
                extras:    String(j.extras || "").slice(0, 2000),
            };
            // Load + append + cap + save
            const NOTIF_FILE = path.join(__dirname, "shield-notifications.json");
            const MAX_KEEP = 50;
            let items = [];
            try {
                if (fs.existsSync(NOTIF_FILE)) {
                    items = JSON.parse(fs.readFileSync(NOTIF_FILE, "utf8"));
                    if (!Array.isArray(items)) items = [];
                }
            } catch {}
            items.unshift(clean);
            if (items.length > MAX_KEEP) items.length = MAX_KEEP;
            try { fs.writeFileSync(NOTIF_FILE, JSON.stringify(items)); }
            catch (e) { return reply({ ok: false, error: "write failed: " + e.message }, 500); }
            reply({ ok: true, stored: clean, total: items.length });
        });
        return;
    }
    if (req.method === "GET" && req.url === "/shield/notifications") {
        const NOTIF_FILE = path.join(__dirname, "shield-notifications.json");
        let items = [];
        try {
            if (fs.existsSync(NOTIF_FILE)) {
                items = JSON.parse(fs.readFileSync(NOTIF_FILE, "utf8"));
                if (!Array.isArray(items)) items = [];
            }
        } catch {}
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ items }));
        return;
    }
    if (req.method === "DELETE" && req.url === "/shield/notifications") {
        const NOTIF_FILE = path.join(__dirname, "shield-notifications.json");
        try { fs.unlinkSync(NOTIF_FILE); } catch {}
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
        return;
    }
    return NEXT;
};
