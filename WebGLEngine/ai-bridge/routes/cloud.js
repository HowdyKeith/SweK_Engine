// WebGLEngine/ai-bridge/routes/cloud.js -- 2026-12-30 -- /cloud ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _isTrustedReq, _pooledRemotes, _remoteList, cloudLink, mdnsAd, os, readJson, sendJson }) {

    // v1617 — cloud link control + signaling proxy. Config/status/directory drive the panel's Cloud section;
    // signal send/poll forward WebRTC SDP/ICE to the rendezvous server WITHOUT exposing the token to the browser.
    {
        const _csp = req.url.split("?")[0];
        if (_csp === "/cloud/config") {
            if (req.method === "GET") { sendJson(Object.assign({ ok: true }, cloudLink.getConfig())); return; }
            if (req.method === "POST") { readJson((d) => { try { sendJson(Object.assign({ ok: true }, cloudLink.setConfig(d || {}))); } catch (e) { sendJson({ ok: false, error: e && e.message }, 500); } }); return; }
        }
        if (_csp === "/cloud/status" && req.method === "GET") { const _rl = _remoteList(), _rp = _pooledRemotes(); sendJson(Object.assign({ ok: true }, cloudLink.status(), { remotes: _rl.length + _rp.length, remotesLocal: _rl.length, remoteList: _rl, remotePool: _rp })); return; }   // v1938b — remotes = local + pooled (fleet-wide) so the SweK REMOTES gauge matches the panel
        // v1700 — rendezvous url+token for the EV admin spectator's BROWSER P2P join. Host/LAN/trusted only (the token never leaves a trusted request).
        if (_csp === "/cloud/p2p-token" && req.method === "GET") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "host/trusted only" }, 403); return; } sendJson({ ok: true, url: (cloudLink.getConfig().url || ""), token: cloudLink.rawToken() }); return; }

        // v1625 — live reachability probe of the rendezvous (+ round-trip latency) for the status panel.
        if (_csp === "/cloud/health" && req.method === "GET") { cloudLink.health().then(r => sendJson(Object.assign({ ok: true }, r))).catch(e => sendJson({ ok: false, reachable: false, error: String(e && e.message || e) })); return; }
        if (_csp === "/cloud/directory" && req.method === "GET") { sendJson({ ok: true, peers: cloudLink.directory() }); return; }
        if (_csp === "/cloud/signal/send" && req.method === "POST") { readJson(async (d) => { try { const r = await cloudLink.sendSignal(d && d.to, d && d.from, (d && d.kind) || "sdp", d && d.data); sendJson(r || { ok: false }); } catch (e) { sendJson({ ok: false, error: e && e.message }, 500); } }); return; }
        if (_csp === "/cloud/signal/poll" && req.method === "GET") { (async () => { try { const r = await cloudLink.pollSignal(req.url.split("id=")[1] ? decodeURIComponent((req.url.split("id=")[1] || "").split("&")[0]) : ""); sendJson(r || { ok: false, msgs: [] }); } catch (e) { sendJson({ ok: false, error: e && e.message, msgs: [] }, 500); } })(); return; }
        // v1622 — wave to a specific cloud peer: a targeted announce that fires only THAT peer's avatar cameo.
        if (_csp === "/cloud/wave" && req.method === "POST") {
            readJson((d) => { try {
                d = d || {}; const to = String(d.to || "").trim();
                if (!to) { sendJson({ ok: false, error: "to required" }, 400); return; }
                const name = (() => { try { const st = mdnsAd && mdnsAd.status && mdnsAd.status(); return (st && st.configuredName) || os.hostname(); } catch { return os.hostname(); } })();
                const ann = { id: "wave-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), fromName: name, kind: "info", text: String(d.text || (name + " waves hello \uD83D\uDC4B")).slice(0, 200), gestures: ["wave", "speak"], to };
                cloudLink.publishAnnounce(ann);
                sendJson({ ok: true, to });
            } catch (e) { sendJson({ ok: false, error: e && e.message }, 500); } });
            return;
        }
        // v1624 — send art to a REMOTE peer's HA frame. The browser hands us the image bytes (base64); we upload
        // them to the cloud blob relay (a public TTL'd URL the peer's cast device can fetch) and relay a "frame"
        // message addressed to that peer, which casts the URL to its own media_player.
        if (_csp === "/cloud/frame" && req.method === "POST") {
            readJson(async (d) => { try {
                d = d || {}; const to = String(d.to || "").trim();
                if (!to) { sendJson({ ok: false, error: "to required" }, 400); return; }
                let publicUrl = "";
                if (d.imageData) {
                    const up = await cloudLink.uploadBlob(String(d.imageData), String(d.type || "image/jpeg"));
                    if (!up || !up.ok || !up.url) { sendJson({ ok: false, error: (up && up.error) || "upload failed" }, 200); return; }
                    publicUrl = up.url;
                } else if (/^https?:\/\//i.test(String(d.imageUrl || ""))) { publicUrl = String(d.imageUrl).trim(); }
                else { sendJson({ ok: false, error: "imageData or a public imageUrl required" }, 400); return; }
                const ann = { id: "frame-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: "frame", to, frame: { url: publicUrl, entity_id: String(d.entity_id || ""), title: String(d.title || "SweK Art") } };
                cloudLink.publishAnnounce(ann);
                sendJson({ ok: true, to, url: publicUrl });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 200); } });
            return;
        }
    }
    return NEXT;
};
