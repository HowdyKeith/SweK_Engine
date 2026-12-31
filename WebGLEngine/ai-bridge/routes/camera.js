// WebGLEngine/ai-bridge/routes/camera.js -- 2026-12-30 -- /camera ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part2 = function (req, res, { assetSync, autoInstall, go2rtcBridge, readJson, sendJson }) {
    // v1443 — expose THIS machine's webcam as a go2rtc stream (Mac avfoundation /
    // Win dshow / Linux v4l2). Ensures go2rtc is installed + running, returns the
    // RTSP URL a peer engine can pull. Needs ffmpeg on PATH for device capture.
    if (req.url === "/camera/expose-webcam" && req.method === "POST") {
        readJson(async (d) => {
            d = d || {}; const name = (d.name && String(d.name).replace(/[^a-zA-Z0-9_-]/g, "")) || "webcam";
            try {
                try { const st = await go2rtcBridge.status(); if (!st.vendored && !st.onPath) await go2rtcBridge.install().catch(() => {}); } catch {}
                const r = go2rtcBridge.addLocalWebcam(name, d.device);
                try { if (!(await go2rtcBridge.detectRunning())) go2rtcBridge.start(); } catch {}
                const ip = assetSync.lanIp();
                sendJson(Object.assign({}, r, { name, platform: process.platform,
                    rtsp: ip ? ("rtsp://" + ip + ":" + go2rtcBridge.RTSP_PORT + "/" + name) : null,
                    webrtc: ip ? ("http://" + ip + ":" + go2rtcBridge.apiPort + "/webrtc.html?src=" + name) : null,
                    note: "device capture needs ffmpeg on PATH (mac: brew install ffmpeg)" }));
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        });
        return;
    }
    // v1443 — advertise this engine's camera streams + how to reach them, so a peer
    // SweK Engine can discover + restream them.
    if (req.url === "/camera/streams" && req.method === "GET") {
        const ip = assetSync.lanIp();
        go2rtcBridge.streamsList((sl) => {
            const names = (sl && sl.streams) || [];
            sendJson({ ok: true, lanIp: ip, rtspPort: go2rtcBridge.RTSP_PORT, apiPort: go2rtcBridge.apiPort, webrtcPort: go2rtcBridge.WEBRTC_PORT, live: !!(sl && sl.live),
                streams: names.map(n => ({ name: n, rtsp: ip ? ("rtsp://" + ip + ":" + go2rtcBridge.RTSP_PORT + "/" + n) : null })) });
        });
        return;
    }
    // v1443 — add a PEER engine's camera(s) by restreaming them through our local
    // go2rtc. POST { peerUrl, stream? } — fetches the peer's /camera/streams and
    // adds rtsp://<peer-lan>:8554/<name> as a local stream (named peer_<host>_<name>).
    if (req.url === "/camera/peer-add" && req.method === "POST") {
        readJson(async (d) => {
            d = d || {}; const peer = String(d.peerUrl || "").replace(/\/+$/, "");
            if (!peer) { sendJson({ ok: false, error: "peerUrl required" }); return; }
            // v1897 — self-heal go2rtc: viewing a peer's cameras needs a LOCAL go2rtc running. If
            // it's not, bring it up: start it if installed-but-stopped; if missing and the global
            // auto-install toggle is on, autoInstall.ensure installs + autoRun-starts it.
            try {
                if (!(await go2rtcBridge.detectRunning())) {
                    if (go2rtcBridge.binPath()) { try { go2rtcBridge.start(); } catch {} }
                    else {
                        const en = autoInstall.ensure("go2rtc");
                        if (en && en.need) { sendJson({ ok: false, error: "go2rtc isn't installed. Turn on Auto-Install (Settings \u2192 Auto-Install) or install go2rtc from camera setup, then click again." }); return; }
                    }
                    for (let i = 0; i < 12; i++) { if (await go2rtcBridge.detectRunning(1000)) break; await new Promise(r => setTimeout(r, 1000)); }
                    if (!(await go2rtcBridge.detectRunning())) { sendJson({ ok: false, error: "go2rtc is starting \u2014 give it a few seconds and click the camera again." }); return; }
                }
            } catch (e) { /* fall through; the restream below surfaces a clear error if still down */ }
            try {
                const info = await fetch(peer + "/camera/streams", { signal: AbortSignal.timeout(8000) }).then(r => r.json());
                const ip = info && info.lanIp; const rport = (info && info.rtspPort) || go2rtcBridge.RTSP_PORT;
                if (!ip) { sendJson({ ok: false, error: "peer did not report a LAN IP (is its webcam exposed?)" }); return; }
                let list = (info && info.streams) || [];
                if (d.stream) list = list.filter(s => s.name === d.stream);
                if (!list.length) { sendJson({ ok: false, error: "no matching streams on peer" }); return; }
                let host = "peer"; try { host = new URL(peer).hostname.replace(/[^a-zA-Z0-9]/g, ""); } catch {}
                const added = [];
                for (const sObj of list) {
                    const src = sObj.rtsp || ("rtsp://" + ip + ":" + rport + "/" + sObj.name);
                    const local = "peer_" + host + "_" + String(sObj.name).replace(/[^a-zA-Z0-9_-]/g, "");
                    try { go2rtcBridge.addStream(local, src); added.push({ name: local, src }); } catch (e) { /* keep going */ }
                }
                try { if (!(await go2rtcBridge.detectRunning())) go2rtcBridge.start(); } catch {}
                sendJson({ ok: true, peer, added });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        });
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { __dirname, cameraDiscoverBridge, cameraVisionBridge, fs, path, readJson, sendJson }) {

    // v1048 — IP camera source. /camera/config stores the camera URL+type;
    // /camera/mjpeg serves a same-origin MJPEG stream the engine can texture
    // onto the screen wall (sidesteps CORS + http-camera-on-https-tunnel mixed
    // content). MJPEG cameras are piped through as-is (no dependency); RTSP is
    // transcoded with ffmpeg's mpjpeg muxer (clean error if ffmpeg is absent).
    {
        const _camPath = path.join(__dirname, "camera.json");
        const _camRead = () => { try { return JSON.parse(fs.readFileSync(_camPath, "utf8")); } catch { return {}; } };

        if (req.method === "POST" && req.url === "/camera/config") {
            let body = ""; req.on("data", c => { body += c; if (body.length > 2048) req.destroy(); });
            req.on("end", () => {
                let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
                const cur = _camRead();
                if (j.url !== undefined) cur.url = String(j.url).trim();
                if (j.type !== undefined) cur.type = String(j.type).trim().toLowerCase();
                if (j.name !== undefined) cur.name = String(j.name).trim();
                let ok = true; try { fs.writeFileSync(_camPath, JSON.stringify(cur, null, 2)); } catch { ok = false; }
                res.writeHead(ok ? 200 : 500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok }));
            });
            return;
        }
        if (req.method === "GET" && req.url === "/camera/config") {
            const c = _camRead();
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, url: c.url || "", type: c.type || "auto", name: c.name || "" }));
            return;
        }
        if (req.method === "GET" && req.url.startsWith("/camera/discover")) {
            cameraDiscoverBridge.discover().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }));
            return;
        }
        // v1962 — ONVIF auto-detect the exact RTSP path (GetStreamUri). Body: { ip, pass, user?, xaddr?, onvifPort? }.
        if (req.method === "POST" && req.url === "/camera/onvif-uri") {
            readJson(d => { cameraDiscoverBridge.onvifStreamUri(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); });
            return;
        }
        if (req.method === "GET" && req.url.startsWith("/camera/describe")) {
            // v1193 — grab a still from a go2rtc camera + ask a local Ollama vision model what it sees.
            const q = new URL(req.url, "http://localhost").searchParams;
            cameraVisionBridge.describe({ base: q.get("base"), src: q.get("src"), model: q.get("model"), prompt: q.get("prompt") })
                .then(r => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(r)); })
                .catch(e => { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); });
            return;
        }
        if (req.method === "GET" && req.url.startsWith("/camera/streams")) {
            // v1152 — list cameras from a go2rtc server (GET <base>/api/streams),
            // so the UI can let you pick one by name instead of hand-building URLs.
            const q = new URL(req.url, "http://localhost").searchParams;
            const base = (q.get("base") || "http://localhost:1984").trim().replace(/\/+$/, "");
            const target = base + "/api/streams";
            const lib = require(target.toLowerCase().startsWith("https") ? "https" : "http");
            try {
                const up = lib.get(target, (cr) => {
                    let data = ""; cr.on("data", d => { data += d; if (data.length > 300000) cr.destroy(); });
                    cr.on("end", () => {
                        let names = [];
                        try { const j = JSON.parse(data); names = Object.keys(j || {}); } catch {}
                        res.writeHead(200, { "Content-Type": "application/json" });
                        res.end(JSON.stringify({ ok: true, base, cameras: names }));
                    });
                });
                up.on("error", (e) => { if (!res.headersSent) { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "go2rtc unreachable at " + base + ": " + e.message })); } });
                up.setTimeout(5000, () => { try { up.destroy(); } catch {} });
            } catch (e) { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); }
            return;
        }
        if (req.method === "GET" && req.url.startsWith("/camera/mjpeg")) {
            const q = new URL(req.url, "http://localhost").searchParams;
            const c = _camRead();
            const url = (q.get("url") || c.url || "").trim();
            let type = (q.get("type") || c.type || "auto").toLowerCase();
            if (!url) { res.writeHead(400, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "no camera URL configured" })); }
            if (type === "auto") type = url.toLowerCase().startsWith("rtsp") ? "rtsp" : "mjpeg";
            if (type === "rtsp") {
                const { spawn } = require("child_process");
                let ff; try { ff = spawn("ffmpeg", ["-rtsp_transport", "tcp", "-i", url, "-an", "-f", "mpjpeg", "-q:v", "6", "-r", "12", "pipe:1"], { stdio: ["ignore", "pipe", "ignore"] }); }
                catch { res.writeHead(500, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "ffmpeg not available" })); }
                let started = false;
                const fail = (code, msg) => { if (!started && !res.headersSent) { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: msg })); } try { ff.kill("SIGKILL"); } catch {} };
                ff.on("error", () => fail(500, "ffmpeg not found — install ffmpeg for RTSP, or use an MJPEG camera URL"));
                ff.stdout.once("data", (chunk) => { started = true; res.writeHead(200, { "Content-Type": "multipart/x-mixed-replace;boundary=ffmpeg", "Cache-Control": "no-cache", "Connection": "close" }); res.write(chunk); ff.stdout.pipe(res); });
                const to = setTimeout(() => fail(504, "no frames in 9s — check the RTSP URL (and that the camera exposes RTSP)"), 9000);
                ff.stdout.once("data", () => clearTimeout(to));
                req.on("close", () => { try { ff.kill("SIGKILL"); } catch {} });
            } else {
                const lib = require(url.toLowerCase().startsWith("https") ? "https" : "http");
                let up;
                try { up = lib.get(url, (cr) => { res.writeHead(cr.statusCode || 200, { "Content-Type": cr.headers["content-type"] || "multipart/x-mixed-replace", "Cache-Control": "no-cache" }); cr.pipe(res); }); }
                catch (e) { res.writeHead(502, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); }
                up.on("error", (e) => { if (!res.headersSent) { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "camera unreachable: " + e.message })); } });
                up.setTimeout(9000, () => { try { up.destroy(); } catch {} });
                req.on("close", () => { try { up.destroy(); } catch {} });
            }
            return;
        }
    }
    return NEXT;
};
