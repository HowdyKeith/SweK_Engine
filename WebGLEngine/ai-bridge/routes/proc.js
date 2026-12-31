// WebGLEngine/ai-bridge/routes/proc.js -- 2026-12-30 -- /proc ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { processBridge }) {
    // v1070 — process control endpoints (allow-list registry in processes.json).
    if (req.method === "GET" && req.url.split("?")[0] === "/proc/list") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify({ ok: true, processes: processBridge.list(), gate: processBridge.getGate() }));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/proc/gate") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify({ ok: true, gate: processBridge.getGate() }));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/proc/tail") {
        const q = new URL(req.url, "http://x").searchParams;
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(processBridge.tail(q.get("id") || "", +(q.get("n") || 40))));
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/proc/gate") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 4000) req.destroy(); });
        req.on("end", () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            const out = processBridge.setGate(j);
            res.writeHead(out.ok ? 200 : (out.code || 400), { "Content-Type": "application/json" });
            res.end(JSON.stringify(out));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    if (req.method === "POST" && /^\/proc\/(start|stop|restart|send|config)$/.test(req.url.split("?")[0])) {
        const action = req.url.split("?")[0].split("/")[2];
        const hdrPin = req.headers["x-proc-pin"];
        let body = ""; req.on("data", c => { body += c; if (body.length > 64000) req.destroy(); });
        req.on("end", async () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            const pin = hdrPin != null ? hdrPin : (j.pin || "");
            const gate = action === "config" ? processBridge.checkConfig(pin) : processBridge.checkAction(pin);
            if (!gate.ok) { res.writeHead(gate.code || 403, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: gate.error })); }
            try {
                let out;
                if (action === "config") out = processBridge.setConfig(j);
                else if (action === "start") out = processBridge.start(j.id);
                else if (action === "stop") out = processBridge.stop(j.id);
                else if (action === "restart") out = await processBridge.restart(j.id);
                else if (action === "send") out = processBridge.send(j.id, j.text != null ? j.text : "");
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify(out));
            } catch (e) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); }
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    return NEXT;
};
