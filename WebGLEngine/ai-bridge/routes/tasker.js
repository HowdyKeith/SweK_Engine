// WebGLEngine/ai-bridge/routes/tasker.js -- 2026-12-30 -- /tasker ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { fs, live, pushTaskerEvent, readJson, saveTaskerState, sendJson, TASKER_EVENTS_FILE, taskerDispatch }) {
    // v939 — Tasker trigger. Engine POSTs {transport, creds, command, params};
    // the bridge dispatches to Tasker on the phone/Android VM via the chosen
    // transport. Stateless — config travels with each call (from Settings).
    if (req.method === "POST" && req.url === "/tasker/trigger") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 16384) body = body.slice(0, 16384); });
        req.on("end", () => {
            let m = {};
            try { m = JSON.parse(body || "{}"); } catch {}
            taskerDispatch(m, (err, code) => sendJson({ ok: !err, transport: m.transport || "tasker_http", code: code || 0, error: err ? err.message : null }));
        });
        return;
    }
    // v940 — Tasker R2: cached config + macro registry. The PC pushes config+macros
    // here so the phone can fire by id without the PC's localStorage.
    if (req.method === "POST" && req.url === "/tasker/config") {
        readJson((m) => {
            if (m && typeof m === "object") {
                if (m.config && typeof m.config === "object") live.taskerState.config = m.config;
                if (Array.isArray(m.macros)) live.taskerState.macros = m.macros;
                const ok = saveTaskerState();
                sendJson({ ok, macros: live.taskerState.macros.length });
            } else sendJson({ ok: false, error: "bad body" }, 400);
        });
        return;
    }
    if (req.method === "GET" && req.url === "/tasker/state") {
        const c = live.taskerState.config || {};
        sendJson({
            ok: true,
            transport: c.transport || "tasker_http",
            configured: {
                httpUrl: !!c.httpUrl, joinKey: !!c.joinKey, joinDevice: !!c.joinDevice,
                autoremoteKey: !!c.autoremoteKey, mqttTopic: !!c.mqttTopic,
            },
            macros: (live.taskerState.macros || []).map(x => ({ id: x.id, label: x.label, command: x.command, params: x.params || {} })),
        });
        return;
    }
    if (req.method === "POST" && req.url === "/tasker/fire") {
        readJson((m) => {
            const id = m && m.id;
            const macro = (live.taskerState.macros || []).find(x => x.id === id);
            if (!macro) { sendJson({ ok: false, error: "no such macro: " + id }, 404); return; }
            const c = live.taskerState.config || {};
            const params = Object.assign({}, macro.params || {}, (m && m.params) || {});
            const dispatchMsg = Object.assign({}, c, { transport: macro.transport || c.transport || "tasker_http", command: macro.command, params });
            taskerDispatch(dispatchMsg, (err, code) => sendJson({ ok: !err, transport: dispatchMsg.transport, code: code || 0, error: err ? err.message : null }));
        });
        return;
    }
    // v941 (R3) — INBOUND: Tasker (AutoNotification/AutoVoice/task) POSTs an event;
    // the engine polls GET /tasker/event and reacts on a new seq. /tasker/events =
    // recent log (newest first); DELETE clears it.
    if (req.method === "POST" && req.url === "/tasker/event") {
        readJson((m) => { const rec = pushTaskerEvent(m || {}); sendJson({ ok: true, seq: rec.seq }); });
        return;
    }
    if (req.method === "GET" && req.url === "/tasker/event") {
        sendJson({ ok: true, event: live.taskerEvents.length ? live.taskerEvents[live.taskerEvents.length - 1] : null });
        return;
    }
    if (req.method === "GET" && req.url === "/tasker/events") {
        sendJson({ ok: true, events: live.taskerEvents.slice().reverse() });
        return;
    }
    if (req.method === "DELETE" && req.url === "/tasker/events") {
        live.taskerEvents = [];
        try { fs.writeFileSync(TASKER_EVENTS_FILE, "[]"); } catch {}
        sendJson({ ok: true });
        return;
    }
    return NEXT;
};
