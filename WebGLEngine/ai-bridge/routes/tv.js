// WebGLEngine/ai-bridge/routes/tv.js -- 2026-12-30 -- /tv ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _isOwner, _isTrustedReq, _tvPeerDoor, _tvPeerNear, readJson, sendJson, tvPeers, tvs, webLive }) {
    if (req.url.split("?")[0].startsWith("/tv/") && !/\.\w+$/.test(req.url.split("?")[0])) {
        const p = req.url.split("?")[0];
        // 2026-12-29 -- /tv/peer/*: the first three are for the bridge of another SweK in the house, which has no password here and signs instead; never through a tunnel, never from a web page. The rest is the owner's.
        if (_tvPeerDoor.has(p)) {
            if (!_tvPeerNear(req)) { sendJson({ ok: false, error: "only for another SweK on the same network" }, 403); return; } const q9 = new URL(req.url, "http://x").searchParams;
            if (p === "/tv/peer/hello" && req.method === "GET") { sendJson(tvPeers.hello(q9.get("key"))); return; }
            if (p === "/tv/peer/ask" && req.method === "POST") { readJson((d) => sendJson(tvPeers.ask(d || {}, String(req.socket.remoteAddress || "").replace(/^::ffff:/, "")))); return; }
            if (p === "/tv/peer/devices" && req.method === "GET") { const who = tvPeers.known(req.headers["x-swek-tv"], "devices"); if (!who) { sendJson({ ok: false, error: "its owner has not said yes" }, 403); return; } tvPeers.offered(who).then(sendJson, (e) => sendJson({ ok: false, error: String((e && e.message) || e) })); return; }
            sendJson({ ok: false, error: "no such /tv/ route" }, 404); return;
        }
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only: this puts a picture on a television" }, 403); return; }
        if (p.startsWith("/tv/peer/")) {
            if (!_isOwner(req)) { sendJson({ ok: false, error: "only the owner of this engine, with the page opened on its own computer or in its own network" }, 403); return; } const fail = (e) => sendJson({ ok: false, error: String((e && e.message) || e) });
            if (p === "/tv/peer/status" && req.method === "GET") { sendJson(tvPeers.status()); return; }
            if (p === "/tv/peer/stands" && req.method === "GET") { tvPeers.stands(String(new URL(req.url, "http://x").searchParams.get("id"))).then(sendJson, fail); return; }
            if (p === "/tv/peer/request" && req.method === "POST") { readJson((d) => { tvPeers.request(String((d && d.id) || "")).then(sendJson, fail); }); return; }
            if (p === "/tv/peer/answer" && req.method === "POST") { readJson((d) => sendJson(tvPeers.answer(String((d && d.key) || ""), !!(d && d.yes === true)))); return; }
            if (p === "/tv/peer/forget" && req.method === "POST") { readJson((d) => sendJson(tvPeers.forget(String((d && d.key) || "")))); return; }
            sendJson({ ok: false, error: "no such /tv/ route" }, 404); return;
        }
        if (p === "/tv/status" && req.method === "GET") { sendJson(tvs.status()); return; }
        if (p === "/tv/devices" && req.method === "GET") { const t = new URL(req.url, "http://x").searchParams.get("timeout"); tvs.devices({ timeout: t ? Number(t) : undefined, others: new URL(req.url, "http://x").searchParams.get("others") === "1" && _isOwner(req) }).then(sendJson, (e) => sendJson({ ok: false, error: String((e && e.message) || e) })); return; }
        if (req.method === "POST" && (p === "/tv/share" || p === "/tv/play" || p === "/tv/pattern")) { readJson((d) => { tvs.start(p.slice(4), d || {}).then(sendJson, (e) => sendJson({ ok: false, error: String((e && e.message) || e) })); }); return; }
        if (req.method === "POST" && p === "/tv/stop") { readJson((d) => { tvs.stop(d && d.id).then((ids) => sendJson({ ok: true, stopped: ids }), (e) => sendJson({ ok: false, error: String((e && e.message) || e) })); }); return; }
        if (req.method === "POST" && p === "/tv/pin") { readJson((d) => sendJson(tvs.answerPin(d && d.id, d && d.pin))); return; }
        // 2026-12-25 -- the owner's keys for YouTube and Twitch: which are kept (never what they are), and one to keep or, when it is empty, to forget
        if (p === "/tv/web" && !_isOwner(req)) { sendJson({ ok: false, error: "only the owner of this engine may show something to everybody, with the page opened on its own computer or in its own network" }, 403); return; }
        if (p === "/tv/web" && req.method === "GET") { sendJson({ ok: true, services: webLive.services() }); return; }
        if (p === "/tv/web" && req.method === "POST") { readJson((d) => { const { id, key, server } = d || {}, r = webLive.keep({ id, key, server }); sendJson(r, r.ok ? 200 : 400); }); return; }
        sendJson({ ok: false, error: "no such /tv/ route" }, 404); return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { live, pushAvatarEvent, sendJson, TV_MQTT_TOPIC, TV_OVERLAY_URL, tvMqttPublish, tvNotifyBody, tvOverlayPost }) {
    // v937 — TvOverlay push. Engine (or phone, or curl) POSTs a notification;
    // we forward it to the TvOverlay REST API. /tv/notify = transient toast,
    // /tv/fixed = persistent corner badge. ok:false + configured:false if
    // TV_OVERLAY_URL isn't set. Same-origin from the engine page → no CORS.
    if (req.method === "POST" && (req.url === "/tv/notify" || req.url === "/tv/fixed")) {
        const fixed = req.url === "/tv/fixed";
        let body = "";
        req.on("data", c => { body += c; if (body.length > 8192) body = body.slice(0, 8192); });
        req.on("end", () => {
            let m = {};
            try { m = JSON.parse(body || "{}"); } catch {}
            const payload = tvNotifyBody(m);
            try { pushAvatarEvent({ kind: "toast", title: String(m.title || "").slice(0, 120), message: String(m.message || "").slice(0, 200), level: String(m.level || m.priority || "").toLowerCase() }); } catch (e) {}
            const restPath = fixed ? "/notify_fixed" : "/notify";
            const want = String(m.transport || "").toLowerCase();   // "rest" | "mqtt" | "" (auto)
            const mqttReady = !!(TV_MQTT_TOPIC && live.mqttClient);
            const useMqtt = want === "mqtt" || (want === "" && !TV_OVERLAY_URL && mqttReady);
            const useRest = want === "rest" || (want === "" && !!TV_OVERLAY_URL);
            if (useMqtt) {
                const topic = m.topic || TV_MQTT_TOPIC;
                tvMqttPublish(topic, payload, (err) => sendJson({ ok: !err, transport: "mqtt", topic: topic, error: err ? err.message : null, configured: mqttReady }));
            } else if (useRest) {
                tvOverlayPost(restPath, payload, (err, code) => sendJson({ ok: !err, transport: "rest", code: code || 0, error: err ? err.message : null, configured: !!TV_OVERLAY_URL }));
            } else {
                sendJson({ ok: false, transport: "none", error: "no transport configured — set TV_OVERLAY_URL (REST) and/or KPOP_MQTT + TV_MQTT_TOPIC (MQTT)", configured: false });
            }
        });
        return;
    }
    return NEXT;
};
