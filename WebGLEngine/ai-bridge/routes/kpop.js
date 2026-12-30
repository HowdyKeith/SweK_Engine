// WebGLEngine/ai-bridge/routes/kpop.js -- 2026-12-30 -- /kpop ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 4 places, so there are 4 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { broadcastAll, discordVoice, ENGINE_ROOT, fs, haSpeak, KPOP_PIPE, KPOP_SENTINEL, kpopPipeConnect, kpopPolicy, kpopQueuePush, kpopQueueSave, live, path, sendJson }) {
    // KPOP_SENTINEL is defined at module scope (cross-platform, v1576).

    // v1226 — engine -> listener control. The shim polls %TEMP%/KPopListener/
    // KPopShimControl.txt every 1s and dispatches the command (previously only
    // the PS dashboard wrote it). This lets the web UI / any device drive it.
    // v1230 — engine-owned listener policy. GET returns it (the listener polls +
    // obeys); POST merges a new policy (engine FPS watcher / settings / phone).
    if (req.method === "GET" && req.url === "/kpop/policy") { sendJson({ ok: true, policy: kpopPolicy }); return; }
    if (req.method === "POST" && req.url === "/kpop/policy") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 4096) body = body.slice(0, 4096); });
        req.on("end", () => {
            let d = {}; try { d = JSON.parse(body || "{}") || {}; } catch {}
            if (typeof d.enabled === "boolean") kpopPolicy.enabled = d.enabled;
            if (typeof d.quiet === "boolean") kpopPolicy.quiet = d.quiet;
            if (typeof d.maxEventsPerSec === "number") kpopPolicy.maxEventsPerSec = Math.max(1, Math.min(200, d.maxEventsPerSec));
            if (typeof d.reason === "string") kpopPolicy.reason = d.reason.slice(0, 200);
            if (d.features && typeof d.features === "object") { ["mqtt", "discord", "websocket", "tts", "toasts", "clipboard"].forEach(k => { if (typeof d.features[k] === "boolean") kpopPolicy.features[k] = d.features[k]; }); }
            kpopPolicy.ts = Date.now();
            sendJson({ ok: true, policy: kpopPolicy });
        });
        return;
    }
    if (req.method === "POST" && req.url === "/kpop/control") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 1024) body = body.slice(0, 1024); });
        req.on("end", () => {
            let cmd = "", arg = ""; try { const d = JSON.parse(body || "{}"); cmd = String(d.cmd || "").trim().toLowerCase(); arg = String(d.arg || "").replace(/[\r\n]/g, " ").trim().slice(0, 120); } catch {}
            const OK = { rawstream_on:1, rawstream_off:1, raiseevent_on:1, raiseevent_off:1, restart_pipes:1, "speak-test":1, "set-voice":1, "reload-config":1 };
            if (!OK[cmd]) { sendJson({ ok: false, error: "unknown command", allowed: Object.keys(OK) }); return; }
            if (cmd === "set-voice" && !arg) { sendJson({ ok: false, error: "set-voice requires arg (voice name)" }); return; }
            try {
                const dir = path.dirname(KPOP_SENTINEL);
                try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
                const payload = arg ? (cmd + ":" + arg) : cmd;   // verb:arg — verb matched case-insensitively, arg preserves case
                fs.writeFileSync(path.join(dir, "KPopShimControl.txt"), payload, "utf8");
                sendJson({ ok: true, cmd, arg: arg || undefined });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        });
        return;
    }
    if (req.method === "GET" && req.url === "/kpop/status") {
        let running = false;
        let stale   = false;
        try {
            const stat = fs.statSync(KPOP_SENTINEL);
            const ageMs = Date.now() - stat.mtimeMs;
            running = ageMs < 10000;     // 10s freshness window
            stale   = !running && ageMs < 5 * 60 * 1000;
        } catch (e) {
            // Sentinel doesn't exist → listener not running
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ running, stale, pipe: "KPopListenerPipe" }));
        return;
    }
    // v1085 — clipboard queue endpoints
    if (req.method === "GET" && req.url.split("?")[0] === "/kpop/queue") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify({ ok: true, count: live.kpopClipQueue.length, items: live.kpopClipQueue.slice(-40).reverse() }));
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/kpop/clip") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 64000) req.destroy(); });
        req.on("end", () => { let d = {}; try { d = JSON.parse(body || "{}"); } catch {} kpopQueuePush(d); res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, count: live.kpopClipQueue.length })); });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/kpop/queue/clear") {
        live.kpopClipQueue = []; kpopQueueSave();
        res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true }));
        return;
    }

    if (req.method === "POST" && req.url === "/kpop/toast") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            let payload;
            try { payload = JSON.parse(body); }
            catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                return;
            }
            // Validate required fields. Listener tolerates missing
            // ToastType/Progress (uses defaults) but Title is essential.
            if (!payload || typeof payload.Title !== "string" || payload.Title.length === 0) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "Title required" }));
                return;
            }
            // Connect to the named pipe and write the payload. On
            // Windows, net.connect with a pipe path works. On other
            // OSes this will fail — KPopListener is Windows-only.
            // Best-effort: short timeout so a missing listener doesn't
            // hang the engine.
            const pipeJson = JSON.stringify(payload);
            const client = kpopPipeConnect(KPOP_PIPE);
            let settled = false;
            const finish = (code, obj) => {
                if (settled) return;
                settled = true;
                try { client.destroy(); } catch {}
                res.writeHead(code, { "Content-Type": "application/json" });
                res.end(JSON.stringify(obj));
            };
            client.setTimeout(1500, () => finish(503, { ok: false, error: "pipe timeout" }));
            client.on("error", (err) => finish(503, { ok: false, error: err.code || err.message }));
            client.on("connect", () => {
                try {
                    client.write(pipeJson, "utf8", () => {
                        // Half-close so the listener's ReadToEnd returns.
                        // The v9.3 reader calls ReadToEnd() which blocks
                        // until EOF — without end() it would hang.
                        client.end();
                        finish(200, { ok: true });
                    });
                } catch (e) {
                    finish(503, { ok: false, error: String(e) });
                }
            });
        });
        return;
    }

    // ---------------------------------------------------------------
    // Round 100 — POST /kpop/speak
    //
    // Voiced speech via the v26 shim's Speak-Voiced (System.Speech).
    // Body: { Voice: "M1"|"M2", Text: "..." }
    // The listener routes Voice+Text payloads to Speak-Voiced and
    // skips the toast path (unless Title is also present).
    //
    // PalChat uses this for both lines of an M1/M2 exchange — engine
    // posts twice with different Voice values; listener queues the
    // utterances on each character's SpeechSynthesizer.
    //
    // Note: this is a pipe write just like /kpop/toast. The body
    // schema differs (no Title required) but the listener's
    // Process-Message handles both shapes via field-presence checks.
    // ---------------------------------------------------------------
    if (req.method === "POST" && req.url === "/kpop/speak") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            let payload;
            try { payload = JSON.parse(body); }
            catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                return;
            }
            // Both fields required — different from /kpop/toast
            if (!payload || typeof payload.Voice !== "string" || typeof payload.Text !== "string") {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "Voice + Text required" }));
                return;
            }
            if (payload.Text.length === 0) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "Text empty" }));
                return;
            }
            // v991 — tell WS clients (the phone big-view, etc.) that speech is
            // starting, so they can zoom the talking head. Mirrors the speak:end
            // broadcast; text length lets clients estimate the zoom duration.
            try { broadcastAll({ type: "kpop:speak", voice: payload.Voice, text: payload.Text, ts: Date.now() }); } catch {}
            const pipeJson = JSON.stringify(payload);
            const client = kpopPipeConnect(KPOP_PIPE);
            let settled = false;
            const finish = (code, obj) => {
                if (settled) return;
                settled = true;
                try { client.destroy(); } catch {}
                res.writeHead(code, { "Content-Type": "application/json" });
                res.end(JSON.stringify(obj));
            };
            client.setTimeout(1500, () => finish(503, { ok: false, error: "pipe timeout" }));
            client.on("error", (err) => finish(503, { ok: false, error: err.code || err.message }));
            client.on("connect", () => {
                try {
                    client.write(pipeJson, "utf8", () => {
                        client.end();
                        finish(200, { ok: true });
                    });
                } catch (e) {
                    finish(503, { ok: false, error: String(e) });
                }
            });
        });
        return;
    }

    // v715 — POST /kpop/speak-end
    //
    // The Listener PowerShell's Initialize-VoiceSynths hooks SpeakCompleted
    // on M1Synth and M2Synth; on each SpeakAsync prompt completion, it
    // POSTs {Voice, ts} here. We broadcast a WS message to every connected
    // client so the engine + phone iframes can early-release their head-
    // focus locks (avatar's `kpop:speak:end` postMessage handler).
    if (req.method === "POST" && req.url === "/kpop/speak-end") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 1024) req.destroy(); });
        req.on("end", () => {
            let voice = "M1";
            let ts = Date.now();
            try {
                const p = JSON.parse(body || "{}");
                if (typeof p.Voice === "string") voice = p.Voice;
                if (typeof p.ts === "number") ts = p.ts;
            } catch {}
            try {
                broadcastAll({ type: "kpop:speak:end", voice, ts });
            } catch {}
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true }));
        });
        return;
    }

    // ---------------------------------------------------------------
    // Round 272 — POST /kpop/speak-wav
    //
    // Synth speech to a WAV file (NOT the audio device), then return
    // a URL the browser can fetch. The frontend's AudioAnalyser plays
    // the WAV via an Audio element and reads its amplitude in real
    // time, driving lip-sync from the actual audio envelope (Path C).
    //
    // Body: { Voice: "M1"|"M2", Text: "..." }
    // Reply: { ok: true, url: "/kpop/wav/spk_<id>.wav", durationMs }
    //
    // Implementation: spawns a one-shot powershell that imports the
    // KPopShim module and calls Speak-Voiced-ToWav. The output path
    // is under ENGINE_ROOT/.kpop-wav/, served by the /kpop/wav/:file
    // handler below. We sweep stale files (>5min old) on each request
    // so the directory doesn't grow unbounded.
    // ---------------------------------------------------------------
    if (req.method === "POST" && req.url === "/kpop/speak-wav") {
        let body = "";
        req.on("data", (c) => body += c);
        req.on("end", async () => {
            let payload;
            try { payload = JSON.parse(body); }
            catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid JSON" }));
                return;
            }
            const voice = (typeof payload?.Voice === "string") ? payload.Voice : "M1";
            const text  = (typeof payload?.Text  === "string") ? payload.Text  : "";
            if (!text) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "Text empty" }));
                return;
            }
            const wavDir = path.join(ENGINE_ROOT, ".kpop-wav");
            try { if (!fs.existsSync(wavDir)) fs.mkdirSync(wavDir, { recursive: true }); }
            catch {}
            // Sweep files > 5 min old. Cheap O(n) on a small directory.
            try {
                const cutoff = Date.now() - 5 * 60 * 1000;
                for (const f of fs.readdirSync(wavDir)) {
                    const full = path.join(wavDir, f);
                    try {
                        const st = fs.statSync(full);
                        if (st.mtimeMs < cutoff) fs.unlinkSync(full);
                    } catch {}
                }
            } catch {}
            const fileName = `spk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.wav`;
            const outPath  = path.join(wavDir, fileName);
            // PowerShell command: import the shim, call the WAV emitter
            const psScript = `
                $ErrorActionPreference = 'Stop'
                Import-Module '${path.join(ENGINE_ROOT, "KPopupListener", "KPopShim.psm1").replace(/\\/g, "\\\\")}' -Force
                Speak-Voiced-ToWav -Voice '${voice}' -Text @'
${text.replace(/'/g, "''")}
'@ -OutputPath '${outPath.replace(/\\/g, "\\\\")}'
            `;
            const { spawn } = require("child_process");
            const shell = process.platform === "win32" ? "powershell.exe" : "pwsh";
            const t0 = Date.now();
            const child = spawn(shell, ["-NoLogo", "-NoProfile", "-Command", psScript], { windowsHide: true });
            let stderr = "";
            child.stderr.on("data", (d) => stderr += d.toString());
            child.on("error", (err) => {
                res.writeHead(503, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: err.message }));
            });
            child.on("close", () => {
                if (!fs.existsSync(outPath)) {
                    res.writeHead(503, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "WAV not written", stderr: stderr.trim() }));
                    return;
                }
                try { if (live.discordVoiceMirror && discordVoice.status().joined) discordVoice.play(outPath); } catch {} try { haSpeak(text, null); } catch {}
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    ok: true,
                    url: `/kpop/wav/${fileName}`,
                    durationMs: Date.now() - t0,
                }));
            });
        });
        return;
    }

    // ---------------------------------------------------------------
    // Round 272 — GET /kpop/wav/:filename
    //
    // Static-ish serve of WAV files written by /kpop/speak-wav.
    // Strict path validation: filename must match spk_<digits>_<alnum>.wav
    // so a request can't traverse out of the .kpop-wav directory.
    // ---------------------------------------------------------------
    if (req.method === "GET" && req.url.startsWith("/kpop/wav/")) {
        const fname = req.url.slice("/kpop/wav/".length);
        if (!/^spk_\d+_[a-z0-9]+\.wav$/.test(fname)) {
            res.writeHead(400, { "Content-Type": "text/plain" });
            res.end("bad filename");
            return;
        }
        const full = path.join(ENGINE_ROOT, ".kpop-wav", fname);
        if (!fs.existsSync(full)) {
            res.writeHead(404, { "Content-Type": "text/plain" });
            res.end("not found");
            return;
        }
        fs.readFile(full, (err, data) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                res.end("read failed");
                return;
            }
            res.writeHead(200, {
                "Content-Type": "audio/wav",
                "Content-Length": data.length,
            });
            res.end(data);
        });
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { __dirname, ENGINE_ROOT, fs, isPidAlive, live, os, path, psLogBuffer, pushPsLog, readJson, sendJson }) {

    // ---------------------------------------------------------------
    // Round 117 — KPopListener spawn control from the engine UI.
    //
    // POST /kpop/launch  → spawn KPopListener.ps1 hidden, return PID
    // POST /kpop/stop    → kill the tracked PID (if any)
    // GET  /kpop/spawn-state → { running: bool, pid: number|null }
    //
    // The motivation: the tray icon's right-click menu is currently
    // unresponsive (spinning cursor on Windows). Until that's fixed
    // PowerShell-side, the engine needs its own way to start and
    // stop the listener — a Stop button in the UI bypasses the
    // unreachable Exit menu item.
    //
    // We track a single spawned PID at module scope. If you spawn
    // twice, the second call returns the existing PID rather than
    // doubling up. Stop kills whatever we last spawned.
    // ---------------------------------------------------------------
    // v1621 — KPop "start minimized" preference. Minimized is now OPT-IN: the launchers check for this flag
    // file and only add /MIN when it exists, so the default is a normal visible window. GET returns the state;
    // POST { on } writes/removes the flag.
    if (req.url.split("?")[0] === "/kpop/minimize") {
        // v2089 -- the minimize flag USED to live only at ai-bridge/kpop_minimize.flag,
        // which is INSIDE the versioned WebGLEngine tree -- so every engine update
        // replaced the tree and wiped the flag, silently reverting "start minimized"
        // to off (the listener then opened un-minimized after each update). Persist
        // it in the stable KPopListener temp dir (same place the listener keeps its
        // update-surviving state) so the preference sticks across updates. We still
        // read/clear the legacy in-tree flag for back-compat.
        const flag = path.join(__dirname, "kpop_minimize.flag");
        const stableDir = path.join(os.tmpdir(), "KPopListener");
        const stableFlag = path.join(stableDir, "kpop_minimize.flag");
        const isOn = () => { try { return fs.existsSync(stableFlag) || fs.existsSync(flag); } catch { return false; } };
        if (req.method === "GET") { sendJson({ ok: true, on: isOn() }); return; }
        if (req.method === "POST") { readJson((d) => { try {
            if (d && d.on) {
                try { fs.mkdirSync(stableDir, { recursive: true }); } catch {}
                fs.writeFileSync(stableFlag, "1");
                try { fs.writeFileSync(flag, "1"); } catch {}   // keep legacy in sync for older launchers
            } else {
                try { fs.unlinkSync(stableFlag); } catch {}
                try { fs.unlinkSync(flag); } catch {}
            }
            sendJson({ ok: true, on: !!(d && d.on) });
        } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } }); return; }
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/kpop/launch") {
        // v606 — engine select: /kpop/launch?engine=powershell|python (default powershell)
        const _engine = (((req.url.split("?")[1] || "").match(/engine=([a-z]+)/) || [])[1] === "python") ? "python" : "powershell";
        if (live.spawnedListenerPid && isPidAlive(live.spawnedListenerPid)) {
            if (live.spawnedListenerEngine === _engine) {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, pid: live.spawnedListenerPid, engine: _engine, note: "already running" }));
                return;
            }
            // switching engines — stop the current one first
            try { process.kill(live.spawnedListenerPid); } catch (e) {}
            pushPsLog("system", `[switching ${live.spawnedListenerEngine} -> ${_engine}; stopped pid=${live.spawnedListenerPid}]`);
            live.spawnedListenerPid = null; live.spawnedListenerChild = null; live.spawnedListenerEngine = null;
        }
        const scriptPath = _engine === "python"
            ? path.join(ENGINE_ROOT, "..", "KPop Listener", "KPopListener.py")
            : path.join(ENGINE_ROOT, "KPopupListener", "KPopListener.ps1");
        if (!fs.existsSync(scriptPath)) {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: `not found: ${scriptPath}` }));
            return;
        }
        try {
            const { spawn } = require("child_process");
            const isWin = process.platform === "win32";
            const cmd  = _engine === "python" ? (isWin ? "python" : "python3") : (isWin ? "powershell.exe" : "pwsh");
            const args = _engine === "python"
                ? [scriptPath]
                : ["-NoLogo", "-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File", scriptPath];
            // Round 118 — capture stdio so the engine UI streams log output to
            // the console panel; v606 — identical pipe path for the python listener.
            const child = spawn(cmd, args, {
                stdio: ["pipe", "pipe", "pipe"],
                windowsHide: true,
                cwd: path.dirname(scriptPath),
            });
            live.spawnedListenerPid = child.pid;
            live.spawnedListenerChild = child;
            live.spawnedListenerEngine = _engine;
            // Line-buffer stdout. PowerShell emits raw bytes; we split
            // on newlines and broadcast each line. Carries across chunks
            // via the `pending` accumulator.
            let pendingOut = "";
            child.stdout.on("data", (chunk) => {
                pendingOut += chunk.toString("utf8");
                let i;
                while ((i = pendingOut.indexOf("\n")) !== -1) {
                    const line = pendingOut.slice(0, i).replace(/\r$/, "");
                    pendingOut = pendingOut.slice(i + 1);
                    if (line) pushPsLog("stdout", line);
                }
            });
            let pendingErr = "";
            child.stderr.on("data", (chunk) => {
                pendingErr += chunk.toString("utf8");
                let i;
                while ((i = pendingErr.indexOf("\n")) !== -1) {
                    const line = pendingErr.slice(0, i).replace(/\r$/, "");
                    pendingErr = pendingErr.slice(i + 1);
                    if (line) pushPsLog("stderr", line);
                }
            });
            child.on("exit", (code, signal) => {
                pushPsLog("system", `[child exited code=${code} signal=${signal ?? "-"}]`);
                if (live.spawnedListenerPid === child.pid) {
                    live.spawnedListenerPid = null;
                    live.spawnedListenerChild = null;
                    live.spawnedListenerEngine = null;
                }
            });
            child.on("error", (err) => {
                pushPsLog("system", `[child error: ${err.message || err}]`);
            });
            pushPsLog("system", `[launched pid=${child.pid}]`);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, pid: child.pid }));
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
        }
        return;
    }
    if (req.method === "POST" && req.url === "/kpop/stop") {
        if (!live.spawnedListenerPid) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, note: "nothing to stop" }));
            return;
        }
        try {
            process.kill(live.spawnedListenerPid);
            const pid = live.spawnedListenerPid;
            live.spawnedListenerPid = null;
            live.spawnedListenerChild = null;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, killed: pid }));
        } catch (e) {
            // Process may already be dead — clear the tracker either way
            live.spawnedListenerPid = null;
            live.spawnedListenerChild = null;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, note: "already gone", error: String(e.message || e) }));
        }
        return;
    }
    // Round 118 — write a line to the spawned listener's stdin. Useful
    // for poking at the runtime from the engine UI without touching
    // the listener console. Most lines won't do anything (the
    // listener loop doesn't read stdin), but if you run a script that
    // does (e.g. an interactive REPL), it'll receive your input.
    if (req.method === "POST" && req.url === "/kpop/stdin") {
        if (!live.spawnedListenerChild || !live.spawnedListenerChild.stdin || live.spawnedListenerChild.stdin.destroyed) {
            res.writeHead(409, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: "no live child stdin" }));
            return;
        }
        let body = "";
        req.on("data", (c) => { body += c.toString(); if (body.length > 32 * 1024) req.destroy(); });
        req.on("end", () => {
            try {
                const j = JSON.parse(body || "{}");
                const text = String(j.text ?? "");
                if (!text) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "no text" }));
                    return;
                }
                // Append newline so cmdlets that read line-by-line work
                live.spawnedListenerChild.stdin.write(text.endsWith("\n") ? text : text + "\n");
                pushPsLog("system", `→ stdin: ${text}`);
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true }));
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
            }
        });
        return;
    }
    // Round 118 — return the recent stdout/stderr ring so a UI that
    // opens after the listener started can show backlog.
    if (req.method === "GET" && req.url === "/kpop/log-history") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ lines: psLogBuffer }));
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { fs, os, path, sendJson }) {

    // ---- v1554 KPop listener crash file (written by KPopListener.ps1's trap) ----
    if (req.method === "GET" && req.url.split("?")[0] === "/kpop/crash") {
        try {
            const dir = path.join(os.tmpdir(), "KPopLogs");
            const crashF = path.join(dir, "KPop_last_crash.txt");
            let crash = null, crashAt = 0;
            if (fs.existsSync(crashF)) { crash = fs.readFileSync(crashF, "utf8").slice(-4000); try { crashAt = fs.statSync(crashF).mtimeMs; } catch {} }
            let logName = null, logTail = null;
            try { const logs = fs.readdirSync(dir).filter(f => /^KPop_.*\.log$/i.test(f)).map(f => ({ f, m: (() => { try { return fs.statSync(path.join(dir, f)).mtimeMs; } catch { return 0; } })() })).sort((a, b) => b.m - a.m); if (logs.length) { logName = logs[0].f; logTail = fs.readFileSync(path.join(dir, logs[0].f), "utf8").slice(-3000); } } catch {}
            sendJson({ ok: true, dir, crash, crashAt, logName, logTail });
        } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }); }
        return;
    }
    return NEXT;
};

exports.part4 = function (req, res, { ENGINE_ROOT, fs, isPidAlive, live, path, pushPsLog }) {
    // Round 119 — REPL mode. Spawns a fresh PowerShell that reads
    // commands from stdin (-NoExit + -Command -), giving the engine
    // an interactive prompt independent of the listener. Each line
    // typed in the PS Console (REPL tab) is forwarded to this process's
    // stdin; its stdout/stderr stream back as { source: "repl" } log
    // lines. Killed via /kpop/repl-stop or when the relay shuts down.
    if (req.method === "POST" && req.url === "/kpop/repl-start") {
        if (live.replPid && live.replChild && !live.replChild.killed) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, pid: live.replPid, note: "already running" }));
            return;
        }
        try {
            const { spawn } = require("child_process");
            const shell = process.platform === "win32" ? "powershell.exe" : "pwsh";
            const child = spawn(shell, [
                "-NoLogo", "-NoProfile",
                "-ExecutionPolicy", "Bypass",
                "-NoExit",
                "-Command", "-",
            ], {
                stdio: ["pipe", "pipe", "pipe"],
                windowsHide: true,
            });
            live.replChild = child;
            live.replPid   = child.pid;
            let pendingOut = "";
            child.stdout.on("data", (chunk) => {
                pendingOut += chunk.toString("utf8");
                let i;
                while ((i = pendingOut.indexOf("\n")) !== -1) {
                    const line = pendingOut.slice(0, i).replace(/\r$/, "");
                    pendingOut = pendingOut.slice(i + 1);
                    if (line) pushPsLog("stdout", line, "repl");
                }
            });
            let pendingErr = "";
            child.stderr.on("data", (chunk) => {
                pendingErr += chunk.toString("utf8");
                let i;
                while ((i = pendingErr.indexOf("\n")) !== -1) {
                    const line = pendingErr.slice(0, i).replace(/\r$/, "");
                    pendingErr = pendingErr.slice(i + 1);
                    if (line) pushPsLog("stderr", line, "repl");
                }
            });
            child.on("exit", (code, signal) => {
                pushPsLog("system", `[REPL exited code=${code} signal=${signal ?? "-"}]`, "repl");
                if (live.replChild === child) { live.replChild = null; live.replPid = null; }
            });
            child.on("error", (err) => {
                pushPsLog("system", `[REPL error: ${err.message || err}]`, "repl");
            });
            pushPsLog("system", `[REPL launched pid=${child.pid}]`, "repl");
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, pid: child.pid }));
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
        }
        return;
    }
    if (req.method === "POST" && req.url === "/kpop/repl-stop") {
        if (!live.replPid || !live.replChild) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, note: "nothing to stop" }));
            return;
        }
        try {
            // Polite first — exit cmdlet — then kill if still alive
            try { live.replChild.stdin?.write("exit\n"); } catch {}
            setTimeout(() => { try { live.replChild?.kill(); } catch {} }, 200);
            const pid = live.replPid;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, killed: pid }));
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
        }
        return;
    }
    if (req.method === "POST" && req.url === "/kpop/repl-stdin") {
        if (!live.replChild || !live.replChild.stdin || live.replChild.stdin.destroyed) {
            res.writeHead(409, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: "REPL not running — start it first" }));
            return;
        }
        let body = "";
        req.on("data", (c) => { body += c.toString(); if (body.length > 32 * 1024) req.destroy(); });
        req.on("end", () => {
            try {
                const j = JSON.parse(body || "{}");
                const text = String(j.text ?? "");
                if (!text) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "no text" }));
                    return;
                }
                live.replChild.stdin.write(text.endsWith("\n") ? text : text + "\n");
                pushPsLog("system", `> ${text}`, "repl");
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true }));
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
            }
        });
        return;
    }
    if (req.method === "GET" && req.url === "/kpop/repl-state") {
        const running = !!(live.replPid && live.replChild && !live.replChild.killed);
        if (!running) { live.replPid = null; live.replChild = null; }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ running, pid: live.replPid }));
        return;
    }
    // v606 — install the python listener's optional libs (toasts/pipe/ws/mqtt/tts).
    // Runs `python KPopListener.py --install-deps`; output streams to the console.
    if (req.method === "POST" && req.url === "/kpop/install-deps") {
        const py = path.join(ENGINE_ROOT, "..", "KPop Listener", "KPopListener.py");
        if (!fs.existsSync(py)) { res.writeHead(404, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "KPopListener.py not found" })); return; }
        try {
            const { spawn } = require("child_process");
            const cmd = process.platform === "win32" ? "python" : "python3";
            const child = spawn(cmd, [py, "--install-deps"], { stdio: ["ignore", "pipe", "pipe"], windowsHide: true, cwd: path.dirname(py) });
            const pump = (s) => { let buf = ""; return (c) => { buf += c.toString("utf8"); let i; while ((i = buf.indexOf("\n")) !== -1) { const ln = buf.slice(0, i).replace(/\r$/, ""); buf = buf.slice(i + 1); if (ln) pushPsLog(s, ln, "install"); } }; };
            child.stdout.on("data", pump("stdout"));
            child.stderr.on("data", pump("stderr"));
            child.on("exit", (code) => pushPsLog("system", `[install-deps exited code=${code}]`, "install"));
            child.on("error", (e) => pushPsLog("system", `[install-deps error: ${e.message || e}]`, "install"));
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, note: "installing — watch the console" }));
        } catch (e) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); }
        return;
    }

    if (req.method === "GET" && req.url === "/kpop/spawn-state") {
        const running = !!(live.spawnedListenerPid && isPidAlive(live.spawnedListenerPid));
        if (!running) { live.spawnedListenerPid = null; live.spawnedListenerEngine = null; }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ running, pid: live.spawnedListenerPid, engine: live.spawnedListenerEngine }));
        return;
    }
    return NEXT;
};
