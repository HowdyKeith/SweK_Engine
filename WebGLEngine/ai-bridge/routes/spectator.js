// WebGLEngine/ai-bridge/routes/spectator.js -- 2026-12-30 -- /spectator ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { JSONH, live, sendJson }) {

    // ---------------------------------------------------------------
    // Round 182 — spectatorCast HTTP endpoints. The WS path covers
    // browser-to-browser; these two cover dumb HTTP clients (VBA/Excel,
    // curl, image-tag polling).
    //
    //   GET /spectator/latest.jpg → most recent JPEG frame (image/jpeg)
    //                               with Cache-Control: no-store so the
    //                               browser/Excel always grabs the fresh
    //                               one. 404 if no frame has arrived yet.
    //   GET /spectator/info       → { hasFrame, ageMs, bytes, fromId }
    //                               cheap status for "is anyone casting?"
    //                               polling without pulling the JPEG body.
    // ---------------------------------------------------------------
    // v1219 — full-resolution one-shot grab. The engine captures its canvas at
    // native size as PNG and POSTs the raw bytes here; the remote then GETs it.
    if (req.method === "POST" && req.url === "/spectator/fullshot") {
        const chunks = []; let total = 0; const CAP = 40 * 1024 * 1024; let aborted = false;
        req.on("data", c => { total += c.length; if (total > CAP) { aborted = true; res.writeHead(413, JSONH); res.end('{"ok":false,"error":"too_large"}'); req.destroy(); return; } chunks.push(c); });
        req.on("end", () => { if (aborted) return; const buffer = Buffer.concat(chunks); live.latestFullShot = { buffer, mime: (req.headers["content-type"] || "image/png"), ts: Date.now(), bytes: buffer.length }; sendJson({ ok: true, bytes: buffer.length }); });
        req.on("error", () => { if (!aborted) sendJson({ ok: false, error: "recv_error" }); });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/spectator/fullshot.png") {
        if (!live.latestFullShot) { res.writeHead(404, JSONH); res.end('{"ok":false,"error":"no_shot","note":"tap Full-res on the remote (or window.spectatorCast.shot()) — the engine must be open"}'); return; }
        res.writeHead(200, { "Content-Type": live.latestFullShot.mime || "image/png", "Content-Length": live.latestFullShot.buffer.length, "Cache-Control": "no-store", "Content-Disposition": "inline; filename=engine-shot.png" });
        res.end(live.latestFullShot.buffer);
        return;
    }
    if (req.method === "GET" && req.url === "/spectator/latest.jpg") {
        if (!live.latestSpectatorFrame) {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: "no_frame", note: "no spectator frame received yet — start casting from the engine UI" }));
            return;
        }
        res.writeHead(200, {
            "Content-Type":  live.latestSpectatorFrame.mime || "image/jpeg",
            "Content-Length": live.latestSpectatorFrame.buffer.length,
            "Cache-Control": "no-store",
        });
        res.end(live.latestSpectatorFrame.buffer);
        return;
    }
    // v1060 — LIVE engine view as an MJPEG stream (multipart/x-mixed-replace) of
    // the spectator frames. Any browser / Google TV / Nest Hub can show it live by
    // opening this URL. Needs the engine to be casting (spectatorCast.start()).
    if (req.method === "GET" && req.url.split("?")[0] === "/spectator/mjpeg") {
        const boundary = "swekframe";
        res.writeHead(200, {
            "Content-Type": "multipart/x-mixed-replace; boundary=" + boundary,
            "Cache-Control": "no-store, no-cache, must-revalidate",
            "Connection": "close",
            "Pragma": "no-cache",
        });
        let lastTs = 0, alive = true;
        const push = () => {
            if (!alive) return;
            const f = live.latestSpectatorFrame;
            if (f && f.buffer && f.ts !== lastTs) {
                lastTs = f.ts;
                try {
                    res.write("--" + boundary + "\r\n");
                    res.write("Content-Type: " + (f.mime || "image/jpeg") + "\r\n");
                    res.write("Content-Length: " + f.buffer.length + "\r\n\r\n");
                    res.write(f.buffer);
                    res.write("\r\n");
                } catch (e) { alive = false; }
            }
        };
        const timer = setInterval(push, 150);   // up to ~6.7fps, capped by cast rate
        const stop = () => { alive = false; clearInterval(timer); try { res.end(); } catch {} };
        req.on("close", stop); req.on("error", stop);
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { live, spectatorViewers }) {
    if (req.method === "GET" && req.url === "/spectator/info") {
        res.writeHead(200, { "Content-Type": "application/json" });
        if (!live.latestSpectatorFrame) {
            res.end(JSON.stringify({
                hasFrame: false,
                viewers:  spectatorViewers.size,   // Round 184
            }));
        } else {
            res.end(JSON.stringify({
                hasFrame: true,
                ageMs:    Date.now() - live.latestSpectatorFrame.ts,
                bytes:    live.latestSpectatorFrame.bytes,
                fromId:   live.latestSpectatorFrame.fromId,
                viewers:  spectatorViewers.size,   // Round 184
            }));
        }
        return;
    }
    return NEXT;
};
