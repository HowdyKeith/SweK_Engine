// WebGLEngine/ai-bridge/routes/api.js -- 2026-12-30 -- /api ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { applyBombDamage, FRAME_MAX_BYTES, FRAME_MAX_HEIGHT, FRAME_MAX_WIDTH, FRAME_TTL_MS, getFrameLines, getMultiplayerStateLines, getMultiplayerStateSnapshot, live, loadLevel }) {

    // ---------------------------------------------------------------
    // Round 152 — Excel commander HTTP endpoints
    //
    // GET  /api/multiplayer/state        → JSON snapshot of all state
    // GET  /api/multiplayer/state.txt    → line-oriented format for VBA
    // POST /api/multiplayer/bomb         → drop a bomb at (x,z)
    //
    // The Excel spectator polls state.txt at ~1Hz, renders a minimap
    // in a worksheet, and POSTs to /bomb when the user clicks the
    // "DROP BOMB" button. Round 151's WS broadcasts (ogre:state,
    // ogre:bombed) are separate — Excel doesn't need them because
    // it polls.
    // ---------------------------------------------------------------
    if (req.method === "GET" && req.url === "/api/multiplayer/state") {
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(getMultiplayerStateSnapshot()));
        return;
    }
    if (req.method === "GET" && req.url === "/api/multiplayer/state.txt") {
        res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
        res.end(getMultiplayerStateLines());
        return;
    }
    // Round 153 — software-rendered perspective frame. Width and
    // height are query params; sensible caps to prevent abuse.
    //   GET /api/multiplayer/frame.txt?w=50&h=35
    if (req.method === "GET" && req.url.startsWith("/api/multiplayer/frame.txt")) {
        const u = new URL(req.url, "http://localhost");
        const w = Math.max(10, Math.min(120, parseInt(u.searchParams.get("w") || "50", 10)));
        const h = Math.max(10, Math.min(80,  parseInt(u.searchParams.get("h") || "35", 10)));
        res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
        res.end(getFrameLines(w, h));
        return;
    }
    if (req.method === "POST" && req.url === "/api/multiplayer/bomb") {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
            // 4KB cap on body to avoid silly inputs
            if (body.length > 4096) {
                res.writeHead(413); res.end("body too large");
                req.destroy();
            }
        });
        req.on("end", () => {
            let data;
            try { data = JSON.parse(body || "{}"); }
            catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid_json" }));
                return;
            }
            const result = applyBombDamage({
                x:      +data.x      || 0,
                z:      +data.z      || 0,
                radius: +data.radius || 8,
                damage: +data.damage || 40,
                source:  data.source || "anon_commander",
            });
            const status = result.ok ? 200
                         : result.error === "cooldown" ? 429
                         : result.error === "no_active_wave" ? 409
                         : 400;
            res.writeHead(status, { "Content-Type": "application/json" });
            res.end(JSON.stringify(result));
        });
        req.on("error", () => {
            res.writeHead(500); res.end("error");
        });
        return;
    }

    // ---------------------------------------------------------------
    // Round 153 — frame streaming
    //
    // POST /api/multiplayer/frame   — WebGL pushes a captured frame.
    //   Headers: X-Frame-Width, X-Frame-Height, X-Frame-Source
    //   Body:    raw RGB bytes (width × height × 3)
    //   Caps:    width ≤ 128, height ≤ 96, body ≤ 36KB
    //
    // GET /api/multiplayer/frame.bin — Excel pulls latest frame.
    //   Returns 204 if no frame exists or last frame is older than 5s.
    //   Otherwise returns raw RGB bytes with X-Frame-Width/Height
    //   headers so the caller knows the dimensions.
    //
    // GET /api/multiplayer/frame.info — diagnostic JSON about the
    //   current latest frame without transferring the bytes.
    // ---------------------------------------------------------------
    if (req.method === "POST" && req.url === "/api/multiplayer/frame") {
        const w = parseInt(req.headers["x-frame-width"], 10);
        const h = parseInt(req.headers["x-frame-height"], 10);
        const source = String(req.headers["x-frame-source"] || "anon").slice(0, 32);
        if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0
            || w > FRAME_MAX_WIDTH || h > FRAME_MAX_HEIGHT) {
            res.writeHead(400); res.end("invalid frame dimensions");
            return;
        }
        const expectedBytes = w * h * 3;
        const chunks = [];
        let received = 0;
        req.on("data", (chunk) => {
            received += chunk.length;
            if (received > FRAME_MAX_BYTES) {
                res.writeHead(413); res.end("frame too large");
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on("end", () => {
            const buf = Buffer.concat(chunks);
            if (buf.length !== expectedBytes) {
                res.writeHead(400);
                res.end(`expected ${expectedBytes} bytes, got ${buf.length}`);
                return;
            }
            live.latestFrame = {
                width:  w,
                height: h,
                bytes:  buf,
                t:      Date.now(),
                source,
            };
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, bytes: buf.length }));
        });
        req.on("error", () => {
            res.writeHead(500); res.end("error");
        });
        return;
    }
    if (req.method === "GET" && req.url === "/api/multiplayer/frame.bin") {
        if (!live.latestFrame || (Date.now() - live.latestFrame.t > FRAME_TTL_MS)) {
            res.writeHead(204); res.end();
            return;
        }
        res.writeHead(200, {
            "Content-Type":   "application/octet-stream",
            "Content-Length": live.latestFrame.bytes.length,
            "X-Frame-Width":  String(live.latestFrame.width),
            "X-Frame-Height": String(live.latestFrame.height),
            "X-Frame-Source": live.latestFrame.source,
            "X-Frame-Age-Ms": String(Date.now() - live.latestFrame.t),
        });
        res.end(live.latestFrame.bytes);
        return;
    }
    if (req.method === "GET" && req.url === "/api/multiplayer/frame.info") {
        res.writeHead(200, { "Content-Type": "application/json" });
        if (!live.latestFrame) {
            res.end(JSON.stringify({ ok: true, hasFrame: false }));
        } else {
            res.end(JSON.stringify({
                ok: true,
                hasFrame: true,
                width:  live.latestFrame.width,
                height: live.latestFrame.height,
                source: live.latestFrame.source,
                bytes:  live.latestFrame.bytes.length,
                ageMs:  Date.now() - live.latestFrame.t,
                stale:  (Date.now() - live.latestFrame.t) > FRAME_TTL_MS,
            }));
        }
        return;
    }

    // ---------------------------------------------------------------
    // Round 154 — Option A: WAD level geometry endpoints
    //
    // GET /api/wad/info       — metadata about the loaded level
    // GET /api/wad/geometry   — full level geometry as JSON
    //                            (vertices base64-encoded for speed)
    // ---------------------------------------------------------------
    if (req.method === "GET" && req.url === "/api/wad/info") {
        res.writeHead(200, { "Content-Type": "application/json" });
        if (!live.levelGeometry) {
            res.end(JSON.stringify({ ok: true, hasLevel: false }));
        } else {
            res.end(JSON.stringify({
                ok: true,
                hasLevel: true,
                maps:       live.levelMaps,
                name:       live.levelGeometry.name,
                source:     live.levelGeometry.info.source,
                bounds:     live.levelGeometry.bounds,
                scale:      live.levelGeometry.scale,
                sectorCount:   live.levelGeometry.info.sectorCount,
                linedefCount:  live.levelGeometry.info.linedefCount,
                wallCount:     live.levelGeometry.collisionWalls.length,
                playerStarts:  live.levelGeometry.playerStarts,
                floorTriCount: live.levelGeometry.floorTriCount,
                ceilingTriCount: live.levelGeometry.ceilingTriCount,
                wallTriCount:    live.levelGeometry.wallTriCount,
            }));
        }
        return;
    }
    if (req.method === "POST" && req.url === "/api/wad/select") {
        let body = "";
        req.on("data", (c) => body += c);
        req.on("end", () => {
            let map = null;
            try { map = JSON.parse(body || "{}").map || null; } catch {}
            try {
                loadLevel(map);     // rebuilds levelGeometry/JSON/walls/starts/textures
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, name: live.levelGeometry && live.levelGeometry.name, maps: live.levelMaps }));
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) }));
            }
        });
        return;
    }
    if (req.method === "GET" && req.url === "/api/wad/geometry") {
        if (!live.levelGeometryJSON) {
            res.writeHead(503); res.end("no level loaded"); return;
        }
        res.writeHead(200, {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "public, max-age=60",
        });
        res.end(live.levelGeometryJSON);
        return;
    }

    // ---------------------------------------------------------------
    // Round 155 — Option B: WAD texture endpoints
    //
    // GET /api/wad/textures/info       — JSON {wall:{name,w,h}, floor:{name,w,h}, source}
    // GET /api/wad/textures/wall.bin   — raw RGBA bytes + X-Texture-Width/Height/Name
    // GET /api/wad/textures/floor.bin  — raw RGBA bytes + same headers
    //
    // Binary delivery so the WebGL renderer can stuff bytes straight
    // into ImageData and upload to a GL texture without a PNG decode
    // round-trip.
    // ---------------------------------------------------------------
    if (req.method === "GET" && req.url === "/api/wad/textures/info") {
        res.writeHead(200, { "Content-Type": "application/json" });
        if (!live.levelTextures) {
            res.end(JSON.stringify({ ok: true, hasTextures: false }));
        } else {
            res.end(JSON.stringify({
                ok: true,
                hasTextures: true,
                source: live.levelTextures.source,
                wall:  live.levelTextures.wall  ? {
                    name:   live.levelTextures.wall.name,
                    width:  live.levelTextures.wall.width,
                    height: live.levelTextures.wall.height,
                } : null,
                floor: live.levelTextures.floor ? {
                    name:   live.levelTextures.floor.name,
                    width:  live.levelTextures.floor.width,
                    height: live.levelTextures.floor.height,
                } : null,
            }));
        }
        return;
    }
    if (req.method === "GET" &&
        (req.url === "/api/wad/textures/wall.bin" || req.url === "/api/wad/textures/floor.bin")) {
        const which = req.url.endsWith("wall.bin") ? "wall" : "floor";
        const tex = live.levelTextures?.[which];
        if (!tex) { res.writeHead(404); res.end("no texture"); return; }
        res.writeHead(200, {
            "Content-Type":     "application/octet-stream",
            "Content-Length":   tex.rgba.length,
            "X-Texture-Width":  String(tex.width),
            "X-Texture-Height": String(tex.height),
            "X-Texture-Name":   tex.name,
            "X-Texture-Source": live.levelTextures.source,
            "Cache-Control":    "public, max-age=60",
        });
        res.end(tex.rgba);
        return;
    }
    return NEXT;
};
