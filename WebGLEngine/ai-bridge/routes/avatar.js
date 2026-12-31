// WebGLEngine/ai-bridge/routes/avatar.js -- 2026-12-30 -- /avatar ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 3 places, so there are 3 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { live, sendJson }) {
    // v927 — current avatar URL channel: the engine publishes its resolved avatar
    // (POST /avatar/set) so the phone phone.html mini-avatar mirrors the PC's
    // current view (GET /avatar/current). Plain in-memory KV, like the gauge bag.
    if (req.method === "GET" && req.url === "/avatar/current") {
        sendJson({ ok: true, url: live.currentAvatarUrl || null, ts: live.avatarTs });
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { avatarMood, broadcastAll, live, pushAvatarEvent, sendJson }) {
    // v1224 — avatar MOOD bus. GET returns the current mood + DRAINS the quip
    // queue + any tama nudge (so the moose applies it once). POST merges a new
    // mood and/or pushes a quip and/or a tama delta. Any device can drive this.
    // v1284 — avatar event stream (SSE). Standalone avatar pages subscribe here.
    if (req.method === "GET" && req.url.split("?")[0] === "/avatar/events") {
        res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", "Connection": "keep-alive", "X-Accel-Buffering": "no" });
        res.write("data: " + JSON.stringify({ kind: "hello", ts: Date.now() }) + "\n\n");
        live.avatarEventClients.push(res);
        const hb = setInterval(() => { try { res.write(": ping\n\n"); } catch (e) {} }, 25000);
        const cleanup = () => { clearInterval(hb); live.avatarEventClients = live.avatarEventClients.filter(r => r !== res); try { res.end(); } catch (e) {} };
        req.on("close", cleanup); req.on("error", cleanup);
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/avatar/mood") {
        const peek = /[?&]peek=/.test(req.url);   // peek = read mood WITHOUT draining quips/tama (for the FPS watcher)
        if (peek) { sendJson({ ok: true, mood: avatarMood.mood, score: avatarMood.score, reason: avatarMood.reason, style: avatarMood.style, cheer: avatarMood.cheer, talking: avatarMood.talking, ts: avatarMood.ts, quips: [], tama: null }); return; }
        const quips = live.avatarQuipQueue; live.avatarQuipQueue = [];
        const nudge = (live.tamaNudge.hunger || live.tamaNudge.happiness || live.tamaNudge.energy) ? live.tamaNudge : null;
        if (nudge) live.tamaNudge = { hunger: 0, happiness: 0, energy: 0, ts: 0 };
        sendJson({ ok: true, mood: avatarMood.mood, score: avatarMood.score, reason: avatarMood.reason, style: avatarMood.style, cheer: avatarMood.cheer, talking: avatarMood.talking, ts: avatarMood.ts, quips, tama: nudge });
        return;
    }
    if (req.method === "POST" && req.url === "/avatar/mood") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 16384) body = body.slice(0, 16384); });
        req.on("end", () => {
            let d = {}; try { d = JSON.parse(body || "{}") || {}; } catch {}
            const VALID = { support: 1, souring: 1, alarm: 1 };
            if (typeof d.mood === "string" && VALID[d.mood]) avatarMood.mood = d.mood;
            if (typeof d.score === "number") avatarMood.score = Math.max(0, Math.min(1, d.score));
            if (typeof d.cheer === "boolean") avatarMood.cheer = d.cheer;            // v1393 — avatar->world expression sync
            if (typeof d.talking === "boolean") avatarMood.talking = d.talking;
            if (typeof d.reason === "string") avatarMood.reason = d.reason.slice(0, 200);
            if (typeof d.style === "string") avatarMood.style = d.style.slice(0, 40);
            avatarMood.ts = Date.now();
            if (typeof d.quip === "string" && d.quip.trim()) { live.avatarQuipQueue.push({ text: d.quip.slice(0, 400), ts: Date.now() }); if (live.avatarQuipQueue.length > 12) live.avatarQuipQueue.shift(); }
            if (d.tama && typeof d.tama === "object") { ["hunger", "happiness", "energy"].forEach(k => { if (typeof d.tama[k] === "number") live.tamaNudge[k] = Math.max(-100, Math.min(100, (live.tamaNudge[k] || 0) + d.tama[k])); }); live.tamaNudge.ts = Date.now(); }
            try { broadcastAll({ type: "avatar:mood", mood: avatarMood.mood, score: avatarMood.score, reason: avatarMood.reason, style: avatarMood.style }); } catch (e) {}
            try {
                pushAvatarEvent({ kind: "mood", mood: avatarMood.mood, score: avatarMood.score, reason: avatarMood.reason });
                if (typeof d.quip === "string" && d.quip.trim()) pushAvatarEvent({ kind: "quip", text: d.quip.slice(0, 200) });
            } catch (e) {}
            sendJson({ ok: true, mood: avatarMood });
        });
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { _ollamaQuip, broadcast, ENGINE_ROOT, externalAssetsDir, fs, live, os, path, pushAvatarEvent, sendJson }) {
    // v1225 — Ollama-generated quip. POST {mood} -> {ok, line} using the local
    // LLM (localhost:11434); short timeout + graceful {ok:false} so the avatar
    // falls back to its built-in lines whenever Ollama isn't running.
    if (req.method === "POST" && req.url === "/avatar/quip") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 2048) body = body.slice(0, 2048); });
        req.on("end", async () => {
            let mood = "support"; try { const d = JSON.parse(body || "{}"); if (d && /^(support|souring|alarm)$/.test(d.mood)) mood = d.mood; } catch {}
            const line = await _ollamaQuip(mood).catch(() => null);
            if (line) sendJson({ ok: true, line });
            else sendJson({ ok: false });
        });
        return;
    }
    if (req.method === "POST" && req.url === "/avatar/set") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 8192) body = body.slice(0, 8192); });
        req.on("end", () => {
            let u = "";
            try { const d = JSON.parse(body || "{}"); u = (d && d.url != null) ? String(d.url).slice(0, 400) : ""; } catch {}
            live.currentAvatarUrl = u || null; live.avatarTs = Date.now();
            try { pushAvatarEvent({ kind: "avatar", url: live.currentAvatarUrl }); } catch {}   // v1334 — live hot-swap: SSE so surfaces swap in place
            try { broadcast({ type: "avatar:set", url: live.currentAvatarUrl }); } catch {}
            sendJson({ ok: true, url: live.currentAvatarUrl });
        });
        return;
    }
    // v1469 — save the engine-rendered avatar PNG so the KPop Listener can use it as
    // the toast thumbnail (-AppLogo). Body: { dataURL: "data:image/png;base64,..." }.
    // Written to ~/.voxelbridge/kpop-avatar.png (a fixed path the PowerShell side reads).
    if (req.method === "POST" && req.url === "/avatar/thumb") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 4 * 1024 * 1024) req.destroy(); });
        req.on("end", () => {
            try {
                const d = JSON.parse(body || "{}");
                const m = /^data:image\/png;base64,(.+)$/.exec(String(d.dataURL || ""));
                if (!m) { sendJson({ ok: false, error: "expected png dataURL" }); return; }
                const dir = path.join(os.homedir(), ".voxelbridge");
                try { fs.mkdirSync(dir, { recursive: true }); } catch {}
                const dest = path.join(dir, "kpop-avatar.png");
                fs.writeFileSync(dest, Buffer.from(m[1], "base64"));
                sendJson({ ok: true, path: dest, bytes: fs.statSync(dest).size });
            } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }); }
        });
        return;
    }
    // v1235 — import a rigged/animated GLB (e.g. exported from Mesh2Motion) into
    // GPU_Assets so it becomes a usable avatar. Raw GLB bytes in the body;
    //   POST /avatar/import-glb?name=foo.glb&set=1
    // Validates the glTF magic, sanitizes the name, writes to the external assets
    // dir (or in-tree GPU_Assets), and optionally sets it as the current avatar.
    if (req.method === "POST" && req.url.split("?")[0] === "/avatar/import-glb") {
        const u = new URL(req.url, "http://x");
        let name = (u.searchParams.get("name") || "imported.glb").trim();
        const setIt = /^(1|true|yes)$/i.test(u.searchParams.get("set") || "");
        name = path.basename(name).replace(/[^\w.\-]/g, "_");
        if (!/\.glb$/i.test(name)) name += ".glb";
        const chunks = []; let total = 0; let tooBig = false;
        req.on("data", c => { total += c.length; if (total > 64 * 1024 * 1024) { tooBig = true; req.destroy(); return; } chunks.push(c); });
        req.on("error", () => { try { sendJson({ ok: false, error: "request_error" }); } catch {} });
        req.on("end", () => {
            if (tooBig) return sendJson({ ok: false, error: "GLB too large (>64MB)" });
            const buf = Buffer.concat(chunks);
            if (buf.length < 12 || buf.slice(0, 4).toString("ascii") !== "glTF") return sendJson({ ok: false, error: "not a binary .glb (missing glTF magic)" });
            try {
                const dir = externalAssetsDir() || path.join(ENGINE_ROOT, "GPU_Assets");
                try { fs.mkdirSync(dir, { recursive: true }); } catch {}
                const dest = path.join(dir, name);
                fs.writeFileSync(dest, buf);
                const url = "/GPU_Assets/" + name;
                if (setIt) { live.currentAvatarUrl = url; live.avatarTs = Date.now(); }
                sendJson({ ok: true, url, bytes: buf.length, dir, set: setIt });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        });
        return;
    }
    return NEXT;
};
