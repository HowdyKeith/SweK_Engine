// WebGLEngine/ai-bridge/routes/bridge.js -- 2026-12-30 -- /bridge ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { bridgeState, fs, KPOP_SENTINEL, lanBaseUrl, PORT, sendJson, wss }) {
    if (req.method === "GET" && req.url === "/bridge/health") {
        const isBun = typeof Bun !== "undefined" || !!(process.versions && process.versions.bun);
        const mem = (process.memoryUsage && process.memoryUsage()) || {};
        sendJson({
            ok: true,
            runtime: isBun ? "bun" : "node",
            version: isBun ? (process.versions.bun || "?") : (process.versions.node || "?"),
            node: process.versions.node || null,
            pid: process.pid,
            uptimeSec: Math.round((process.uptime && process.uptime()) || 0),
            rssMB: mem.rss ? Math.round(mem.rss / 1048576) : null,
            heapMB: mem.heapUsed ? Math.round(mem.heapUsed / 1048576) : null,
            port: PORT,
            lanUrl: lanBaseUrl(),
            platform: process.platform,
            arch: process.arch,
            clients: (typeof wss !== "undefined" && wss.clients) ? wss.clients.size : 0,
        });
        return;
    }
    // v1342 — multi-runtime link view: which runtimes are connected to the bridge,
    // last-seen freshness, and what state/intents flow over each link. Read-only,
    // derived from existing trackers (bridgeState ticks, KPop sentinel, WS clients).
    if (req.method === "GET" && req.url === "/bridge/runtimes") {
        const now = Date.now();
        const isBun = typeof Bun !== "undefined" || !!(process.versions && process.versions.bun);
        const band = (age) => age == null ? "never" : (age < 10000 ? "online" : (age < 5 * 60 * 1000 ? "stale" : "offline"));
        const runtimes = [];

        // hub — this bridge process
        runtimes.push({
            id: "bridge", label: isBun ? "Bun bridge" : "Node bridge", kind: "hub",
            role: "router · owns the intents / directives queue", state: "online", ageMs: 0,
            detail: { runtime: isBun ? "bun" : "node", version: isBun ? (process.versions.bun || "?") : (process.versions.node || "?"), pid: process.pid, uptimeSec: Math.round((process.uptime && process.uptime()) || 0), port: PORT }
        });

        // VBA / Excel — authoritative game state, posts /bridge/game_tick
        const vbaAge = bridgeState.lastTickMs > 0 ? now - bridgeState.lastTickMs : null;
        runtimes.push({
            id: "vba", label: "VBA / Excel engine", kind: "runtime",
            role: "owns authoritative game state — positions · physics · collision", state: band(vbaAge), ageMs: vbaAge,
            detail: { totalTicks: bridgeState.totalTicks || 0, queuedDirectives: (bridgeState.directives || []).length, link: "POST /bridge/game_tick ⇄ directives drained back" }
        });

        // PowerShell · KPop Listener — sentinel freshness
        let kAge = null;
        try { const st = fs.statSync(KPOP_SENTINEL); kAge = now - st.mtimeMs; } catch {}
        runtimes.push({
            id: "kpop", label: "PowerShell · KPop Listener", kind: "runtime",
            role: "audio / voice listener (Python + PS) — pushes clips & gauges", state: band(kAge), ageMs: kAge,
            detail: { link: "sentinel %TEMP%/KPopListener/Listener_Alive.txt" }
        });

        // WebGL clients — browsers / Shield over WebSocket
        let cnt = 0, newest = null; const by = { pc: 0, phone: 0, shield: 0 };
        try { for (const c of wss.clients) { if (c.readyState !== 1) continue; cnt++; const dev = c._clientDevice || c._clientRole || "pc"; if (by[dev] != null) by[dev]++; const age = now - (c._connectedAt || now); if (newest == null || age < newest) newest = age; } } catch {}
        runtimes.push({
            id: "webgl", label: "WebGL clients", kind: "runtime",
            role: "browser / Shield renderers — own intents, receive state", state: cnt > 0 ? "online" : "offline", ageMs: newest,
            detail: { count: cnt, pc: by.pc, phone: by.phone, shield: by.shield, link: "WebSocket :" + PORT + " · bridge:state broadcast" }
        });

        sendJson({ ok: true, runtimes, ts: now });
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { bridgeState, broadcast }) {

    // ---------------------------------------------------------------
    // Round 51 — VBA AI bridge endpoints.
    //
    // The Excel/VBA OpenGL FPS POSTs game state at ~10Hz to
    // /bridge/game_tick and reads back any AI directives queued by
    // browser-side "AI brain" clients. Brains are just normal web pages
    // (browser windows) that subscribe to /bridge/state via WS or poll
    // it via GET, decide what enemies should do, and POST directives
    // to /bridge/directive. The relay holds directives in a queue
    // drained by /bridge/game_tick on the VBA tick.
    //
    // Format:
    //   POST /bridge/game_tick   { tick, t_ms, player, enemies, events }
    //     -> { ok, directives: [...] }
    //
    //   POST /bridge/directive   { cmd, ... }
    //     -> { ok, queued: N }
    //
    //   GET  /bridge/state
    //     -> { ok, state, lastTickMs, queuedDirectives, brains: N }
    //
    // The queue is per-process; directives are drained when handed to
    // VBA so they fire at most once. Brains can push the same directive
    // multiple times to repeat it.
    // ---------------------------------------------------------------
    if (req.method === "POST" && req.url === "/bridge/game_tick") {
        let body = "";
        req.on("data", chunk => { body += chunk.toString(); });
        req.on("end", () => {
            let state;
            try { state = JSON.parse(body); }
            catch (e) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "bad json" }));
                return;
            }
            // Stash latest state for dashboards. Also broadcast over WS
            // so AI brain windows can react in real time. Tag as bridge:state
            // so subscribers can filter the firehose.
            bridgeState.latest = state;
            bridgeState.lastTickMs = Date.now();
            bridgeState.totalTicks++;
            broadcast({ type: "bridge:state", state });
            // Drain the directive queue. Empty array if nobody's pushed
            // anything since the last tick. VBA's modHTTPBridge then runs
            // ExecuteAIDirective on each.
            const drained = bridgeState.directives.splice(0, bridgeState.directives.length);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, directives: drained }));
        });
        return;
    }

    if (req.method === "POST" && req.url === "/bridge/directive") {
        let body = "";
        req.on("data", chunk => { body += chunk.toString(); });
        req.on("end", () => {
            let directive;
            try { directive = JSON.parse(body); }
            catch (e) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "bad json" }));
                return;
            }
            if (!directive || typeof directive !== "object" || !directive.cmd) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "directive must have a cmd field" }));
                return;
            }
            // Cap the queue so a misbehaving brain can't OOM us before
            // VBA drains it. If a tick is missed and 200 directives pile
            // up something else is wrong.
            if (bridgeState.directives.length >= 256) {
                bridgeState.directives.shift();    // drop oldest
            }
            bridgeState.directives.push(directive);
            // Also broadcast so other brains can see what's been queued.
            broadcast({ type: "bridge:directive", directive });
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, queued: bridgeState.directives.length }));
        });
        return;
    }

    if (req.method === "GET" && req.url === "/bridge/state") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            ok: true,
            state: bridgeState.latest,
            lastTickMs: bridgeState.lastTickMs,
            tickAgeMs: bridgeState.lastTickMs > 0 ? Date.now() - bridgeState.lastTickMs : null,
            totalTicks: bridgeState.totalTicks,
            queuedDirectives: bridgeState.directives.length,
        }));
        return;
    }
    return NEXT;
};
