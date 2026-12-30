// WebGLEngine/ai-bridge/routes/cam.js -- 2026-12-30 -- /cam ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _camIsInternal, _camShareAllowed, _isRemoteReq, _isTrustedReq, _loadCamShares, _saveCamShares, go2rtcBridge, http, readJson, sendJson }) {
    // v1918 — camera share management (host/trusted). List each stream with: shared-for-remote? + is it an
    // internal capture device (laptop/webcam)? Toggle sharing; sharing an INTERNAL camera requires confirm:true.
    if (req.url === "/cam/shares" && req.method === "GET") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        go2rtcBridge.streamsList((s) => {
            const names = (s && (s.streams || s.names)) || [];
            const list = (Array.isArray(names) ? names : Object.keys(names || {})).map(n => { const nm = typeof n === "string" ? n : (n && n.name); return { name: nm, shared: _camShareAllowed(nm), internal: _camIsInternal(nm) }; });
            sendJson({ ok: true, cameras: list });
        });
        return;
    }
    if (req.url === "/cam/share" && req.method === "POST") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => {
            d = d || {}; const name = String(d.name || "").trim(); const on = !!d.on;
            if (!name) { sendJson({ ok: false, error: "name required" }); return; }
            if (on && _camIsInternal(name) && !d.confirm) {
                // permission gate: this is a laptop/internal camera — require an explicit confirm
                sendJson({ ok: false, needConfirm: true, internal: true, message: "\u201c" + name + "\u201d looks like an internal/laptop camera (a live capture device, not an IP camera). Sharing it lets remote visitors see through it. Re-send with confirm:true to allow." });
                return;
            }
            const set = _loadCamShares();
            if (on) set.add(name); else set.delete(name);
            _saveCamShares();
            sendJson({ ok: true, name, shared: on, internal: _camIsInternal(name) });
        });
        return;
    }
    // v1918 — CAMERA PROXY. go2rtc listens on :1984, which the Cloudflare tunnel does NOT expose (only
    // SweK's 8787). So remote viewers couldn't see cameras at all. This proxies the JPEG snapshot + MJPEG
    // stream endpoints through 8787, same-origin, so they work through the tunnel. Only the image endpoints
    // are proxied (snapshot + mjpeg) — WebRTC/MSE need their own transport and aren't tunnelable this way.
    // Gated: a REMOTE viewer can only see a camera the host has marked shareable (see /cam/share). LAN
    // viewers proxy freely.
    {
        const _camPath = req.url.split("?")[0];
        if (_camPath === "/cam/snapshot" || _camPath === "/cam/mjpeg") {
            const q = new URLSearchParams(req.url.split("?")[1] || "");
            const src = q.get("src") || "";
            if (!src) { sendJson({ ok: false, error: "src required" }, 400); return; }
            // remote gating: through-tunnel viewers only get cameras explicitly shared, and NEVER an
            // internal/laptop capture device unless the host approved it.
            if (_isRemoteReq(req) && !_camShareAllowed(src)) { sendJson({ ok: false, error: "this camera isn't shared for remote viewing" }, 403); return; }
            const isSnap = _camPath === "/cam/snapshot";
            const upstreamPath = isSnap
                ? "/api/frame.jpeg?src=" + encodeURIComponent(src)
                : "/api/stream.mjpeg?src=" + encodeURIComponent(src);
            const preq = http.request({ host: "127.0.0.1", port: 1984, path: upstreamPath, method: "GET", timeout: isSnap ? 8000 : 0 }, (pres) => {
                res.writeHead(pres.statusCode || 200, { "Content-Type": pres.headers["content-type"] || (isSnap ? "image/jpeg" : "multipart/x-mixed-replace"), "Cache-Control": "no-store" });
                pres.pipe(res);
            });
            preq.on("error", () => { try { res.writeHead(502); res.end("camera upstream unavailable"); } catch {} });
            req.on("close", () => { try { preq.destroy(); } catch {} });
            preq.end();
            return;
        }
    }
    return NEXT;
};
