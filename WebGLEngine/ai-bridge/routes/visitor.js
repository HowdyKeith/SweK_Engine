// WebGLEngine/ai-bridge/routes/visitor.js -- 2026-12-30 -- /visitor ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _chatPush, _isRemoteReq, _isTrustedReq, _remoteSeen, _visitorAdd, _visitorRateOk, _visitorThread, _visitorThreads, _visitorThreadsList, live, peerIdentity, readJson, remoteVisitors, sendJson }) {
    // ── v1915 VISITOR CHAT ────────────────────────────────────────────────────
    // v1922 — a remote visitor's OWN coarse geo (city + lat/lon), for the welcome-map greeting. Remote-only.
    if (req.url.split("?")[0] === "/visitor/geo" && req.method === "GET") {
        if (!_isRemoteReq(req)) { sendJson({ ok: true, remote: false }); return; }
        const ip = req.headers["cf-connecting-ip"] || req.headers["cf-ray"] || "remote";
        (async () => {
            let g = null; try { g = remoteVisitors.geoFor(ip) || await remoteVisitors.lookupGeo(ip, fetch); } catch {}
            let label = ""; try { label = remoteVisitors.geoLabel(g); } catch {}
            let name = ""; try { name = remoteVisitors.nameFor(ip); } catch {}
            // v1971 — returning-visitor recognition: expose whether we've seen this IP before + how many
            // times, so the welcome can say "welcome back, <name>" instead of asking again.
            let visits = 0; try { const lg = (remoteVisitors.visitLog() || []).find(e => e.ip === ip); visits = lg ? (lg.visits || 0) : 0; } catch {}
            sendJson({ ok: true, remote: true, geo: g ? { lat: g.lat, lon: g.lon, city: g.city, region: g.region, country: g.country } : null, label, name, returning: visits > 1 || !!name, visits });
        })();
        return;
    }
    // Whether visitor chat is available (a remote viewer's widget checks this to show/hide itself).
    if (req.url.split("?")[0] === "/visitor/chat/config" && req.method === "GET") {
        sendJson({ ok: true, enabled: !!live._visitorChatOn, remote: _isRemoteReq(req) }); return;
    }
    // VISITOR -> HOST. Only real remote (through-tunnel) sessions may post; rate-limited; lands in the
    // visitor's own thread AND is mirrored into the host chat log tagged as a visitor message.
    if (req.url.split("?")[0] === "/visitor/chat/send" && req.method === "POST") {
        if (!live._visitorChatOn) { sendJson({ ok: false, error: "visitor chat is off" }, 403); return; }
        if (!_isRemoteReq(req)) { sendJson({ ok: false, error: "visitor chat is for remote (tunnel) visitors" }, 403); return; }
        const ip = req.headers["cf-connecting-ip"] || req.headers["cf-ray"] || "remote";
        readJson(d => {
            d = d || {}; const text = String(d.text || "").trim().slice(0, 300);
            let name = String(d.name || "").trim().slice(0, 40);
            if (!name) { try { name = remoteVisitors.nameFor(ip); } catch {} }
            if (!text) { sendJson({ ok: false, error: "empty" }); return; }
            const t = _visitorThread(ip);
            if (!_visitorRateOk(t)) { sendJson({ ok: false, error: "slow down a moment" }, 429); return; }
            if (name) { try { if (!remoteVisitors.nameFor(ip)) remoteVisitors.setName(ip, name); } catch {} }
            const m = _visitorAdd(ip, "visitor", text, name);
            // surface in the host's chat log so it's visible alongside peer chat
            let label = ""; try { const g = remoteVisitors.geoFor(ip); label = remoteVisitors.geoLabel(g); } catch {}
            _chatPush({ from: "", fromName: (t.name || name || "visitor") + " \uD83C\uDF10" + (label ? (" (" + label + ")") : ""), text, ts: Date.now(), scope: "in", visitor: ip });
            try { const e = _remoteSeen.get(ip); if (e) { e.name = t.name || name || e.name; e.hasChat = true; } } catch {}
            sendJson({ ok: true, id: m.tid });
        });
        return;
    }
    // VISITOR poll: returns ONLY this visitor's own thread (host replies), never the internal chat log.
    if (req.url.split("?")[0] === "/visitor/chat/poll" && req.method === "GET") {
        if (!_isRemoteReq(req)) { sendJson({ ok: true, msgs: [], enabled: !!live._visitorChatOn }); return; }
        const ip = req.headers["cf-connecting-ip"] || req.headers["cf-ray"] || "remote";
        const since = parseInt(new URLSearchParams(req.url.split("?")[1] || "").get("since") || "0", 10) || 0;
        const t = _visitorThreads.get(ip);
        const msgs = t ? t.msgs.filter(m => m.tid > since).map(m => ({ id: m.tid, from: m.from, text: m.text, ts: m.ts })) : [];
        sendJson({ ok: true, enabled: !!live._visitorChatOn, msgs, name: (t && t.name) || "" });
        return;
    }
    // HOST side (trusted): list visitor threads, reply to one, toggle the feature.
    if (req.url.split("?")[0] === "/visitor/chat/threads" && req.method === "GET") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        sendJson({ ok: true, enabled: !!live._visitorChatOn, threads: _visitorThreadsList() }); return;
    }
    if (req.url.split("?")[0] === "/visitor/chat/reply" && req.method === "POST") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => {
            d = d || {}; const ip = String(d.ip || "").trim(); const text = String(d.text || "").trim().slice(0, 300);
            if (!ip || !text) { sendJson({ ok: false, error: "ip + text required" }); return; }
            let myName = "SweK"; try { myName = peerIdentity.self().name; } catch {}
            const m = _visitorAdd(ip, "host", text, null);
            const t = _visitorThreads.get(ip);
            _chatPush({ from: "", fromName: myName, text: "\u2192 " + (t && t.name ? t.name : "visitor") + ": " + text, ts: Date.now(), scope: "out", visitor: ip });
            sendJson({ ok: true, id: m.tid });
        });
        return;
    }
    if (req.url.split("?")[0] === "/visitor/chat/toggle" && req.method === "POST") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => { live._visitorChatOn = !!(d && d.on); sendJson({ ok: true, enabled: live._visitorChatOn }); });
        return;
    }
    return NEXT;
};
