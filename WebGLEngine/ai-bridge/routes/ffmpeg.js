// WebGLEngine/ai-bridge/routes/ffmpeg.js -- 2026-12-30 -- /ffmpeg ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { autoInstall, ffmpegStatic, go2rtcBridge, readJson, sendJson }) {
    // v1900 — ffmpeg status + self-heal (some go2rtc streams use ffmpeg: sources for transcoding).
    if (req.url === "/ffmpeg/status" && req.method === "GET") {
        try {
            const installed = autoInstall.detect("ffmpeg") === "installed";
            const st = autoInstall.status("ffmpeg");
            // v1907 — surface an in-flight install as installing:true. v1917 — but ONLY if it's genuinely
            // our brew install still running, not any stray "install ffmpeg" text in some process line.
            if (!installed && !st.installing && autoInstall.installRunning("ffmpeg")) st.installing = true;
            sendJson({ ok: true, installed, state: st });
        }
        catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        return;
    }
    // v1917 — ground-truth ffmpeg diagnostic: what does the box ACTUALLY see? Reports the binary on disk
    // at each known path, `which ffmpeg`, `ffmpeg -version` head, what pgrep matches, and detect()'s verdict
    // — so "why does it keep saying installing" is answerable instead of guessed.
    if (req.url === "/ffmpeg/diagnose" && req.method === "GET") {
        (async () => {
            const out = { ok: true, platform: process.platform };
            const { spawnSync } = require("child_process");
            const fsx = require("fs");
            try {
                const paths = ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/usr/bin/ffmpeg", "/bin/ffmpeg", "/opt/local/bin/ffmpeg"];
                out.onDisk = paths.filter(p => { try { return fsx.existsSync(p); } catch { return false; } });
                try { const w = spawnSync(process.platform === "win32" ? "where" : "which", ["ffmpeg"], { timeout: 4000 }); out.which = (w.stdout || "").toString().trim() || null; } catch {}
                try { const bin = out.onDisk[0] || "ffmpeg"; const v = spawnSync(bin, ["-version"], { timeout: 5000 }); out.version = (v.stdout || "").toString().split("\n")[0] || null; out.versionOk = v.status === 0; } catch {}
                try { const pg = spawnSync("pgrep", ["-fl", "install ffmpeg"], { timeout: 3000 }); out.pgrepInstall = (pg.stdout || "").toString().trim() || "(none)"; } catch {}
                try { out.detect = autoInstall.detect("ffmpeg"); } catch (e) { out.detect = "err:" + (e && e.message); }
                try { out.installRunning = autoInstall.installRunning("ffmpeg"); } catch {}
                out.verdict = out.onDisk.length ? "ffmpeg IS installed at " + out.onDisk[0] + (out.detect !== "installed" ? " — but detect() disagrees (BUG)" : " — detected OK") : "ffmpeg NOT found on disk";
            } catch (e) { out.ok = false; out.error = String(e && e.message || e); }
            sendJson(out);
        })();
        return;
    }
    if (req.url === "/ffmpeg/ensure" && req.method === "POST") {
        readJson((d) => {
            try {
                if (autoInstall.detect("ffmpeg") === "installed") { sendJson({ ok: true, installed: true }); return; }
                // don't kick off a competing install if one is already running (manual or prior click)
                if (autoInstall.installRunning("ffmpeg")) { sendJson({ ok: true, installing: true, external: true }); return; }
                // v1917 — on macOS, prefer the direct STATIC binary download over the brew compile (macOS 12
                // Tier 3 has no bottles -> a 30-45 min source build that keeps failing). Fast, no sudo/brew.
                if (process.platform === "darwin") {
                    if (ffmpegStatic.installed()) { sendJson({ ok: true, installed: true }); return; }
                    ffmpegStatic.install(fetch).then(r => {
                        if (r && r.ok) { try { go2rtcBridge.start(); } catch {} sendJson({ ok: true, installed: true, via: "static", version: r.version }); }
                        else sendJson({ ok: false, error: (r && r.error) || "static download failed", via: "static" });
                    }).catch(e => sendJson({ ok: false, error: String(e && e.message || e), via: "static" }));
                    return;
                }
                if (d && d.force) { const r = autoInstall.run("ffmpeg", { force: true }); sendJson({ ok: !!r.ok, installing: true, forced: true, error: r.error }); return; }
                sendJson(autoInstall.ensure("ffmpeg"));   // installs + tracks if Auto-Install is on, else {need:"ffmpeg"}
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        });
        return;
    }
    // v1917 — explicit static-binary download (macOS). Bypasses brew entirely.
    if (req.url === "/ffmpeg/static-install" && req.method === "POST") {
        (async () => {
            try {
                if (ffmpegStatic.installed()) { sendJson({ ok: true, already: true, path: ffmpegStatic.binPath() }); return; }
                const r = await ffmpegStatic.install(fetch);
                if (r && r.ok) { try { go2rtcBridge.start(); } catch {} }
                sendJson(r);
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        })();
        return;
    }
    if (req.url === "/ffmpeg/static-status" && req.method === "GET") { sendJson(Object.assign({ ok: true }, ffmpegStatic.status())); return; }
    return NEXT;
};
