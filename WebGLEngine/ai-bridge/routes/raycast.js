// WebGLEngine/ai-bridge/routes/raycast.js -- 2026-12-30 -- /raycast ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _isTrustedReq, _knownPeerReq, _peerJSON, _RAY_MAKE_APPS, _rayExtStart, _rayExtStatus, _rayExtStop, _rayMake, _rayPeerAction, assetDiscovery, assetSync, fs, os, path, readJson, sendJson, tunnelRegistry }) {
    if (req.method === "POST" && req.url === "/raycast/ext/dev")  { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(_rayExtStart()); return; }
    // v2194c — "Make SweK Engine": checkbox list source + the generator.
    //   GET  /raycast/make/apps  → the checkable app set
    //   POST /raycast/make       { apps:[ids], dev:true } → generate ~/swek-raycast-engine from the
    //                            selection; dev:true chains straight into npm install + ray develop
    //                            (darwin). On a non-Mac it generates the folder and stops — or push
    //                            the same selection to a Mac peer via the relay's "make" action.
    if (req.method === "GET" && req.url === "/raycast/make/apps") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson({ ok: true, apps: _RAY_MAKE_APPS.map(a => ({ id: a.id, title: a.title, hint: a.hint || "", rich: !!a.rich, path: a.path || "" })) }); return; }
    if (req.method === "POST" && req.url === "/raycast/make") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        readJson((d) => {
            const ids = Array.isArray(d && d.apps) ? d.apps.map(String) : [];
            const g = _rayMake(ids);
            if (!g.ok) { sendJson(g); return; }
            if (d && d.dev) {
                if (process.platform !== "darwin") { sendJson(Object.assign(g, { note: "generated only — dev-run is macOS; push the set to a Mac peer via the Remote card" })); return; }
                sendJson(Object.assign(g, _rayExtStart({ dir: g.dir })));
            } else sendJson(g);
        });
        return;
    }
    if (req.method === "POST" && req.url === "/raycast/ext/stop") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(_rayExtStop()); return; }
    if (req.method === "GET"  && req.url === "/raycast/ext/status") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(_rayExtStatus()); return; }
    if (req.method === "POST" && req.url === "/raycast/peer-exec") {
        if (!_isTrustedReq(req) && !_knownPeerReq(req)) { sendJson({ ok: false, error: "trusted or known mesh peer only" }, 403); return; }
        readJson((d) => { _rayPeerAction(String((d && d.action) || ""), String((d && d.id) || "")).then(sendJson).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) }, 500)); });
        return;
    }
    if (req.method === "POST" && req.url === "/raycast/relay") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        readJson((d) => {
            (async () => {
                const peer = String((d && d.peer) || "").replace(/\/+$/, "");
                const known = new Set();
                try { for (const u of assetSync.loadPeers()) known.add(String(u).replace(/\/+$/, "")); } catch {}
                try { for (const dd of assetDiscovery.discovered()) if (dd && dd.url) known.add(String(dd.url).replace(/\/+$/, "")); } catch {}
                try { for (const u of tunnelRegistry.aliveUrls()) known.add(String(u).replace(/\/+$/, "")); } catch {}
                if (!known.has(peer)) { sendJson({ ok: false, error: "peer not in the known mesh (pair it first — LAN discovery or /net/peer/external)", knownCount: known.size }); return; }
                const r = await _peerJSON(peer, "/raycast/peer-exec", "POST", { action: (d && d.action) || "", id: (d && d.id) || "" }, 15000);
                sendJson(r || { ok: false, error: "peer did not answer" });
            })().catch(e => sendJson({ ok: false, error: String((e && e.message) || e) }, 500));
        });
        return;
    }
    if (req.method === "GET" && req.url === "/raycast/status") {
        (async () => {
            const st = { ok: true, platform: process.platform, mac: process.platform === "darwin", raycastInstalled: false, ollamaUp: false, models: [] };
            try { st.raycastInstalled = st.mac && (fs.existsSync("/Applications/Raycast.app") || fs.existsSync(path.join(os.homedir(), "Applications", "Raycast.app"))); } catch {}
            try {
                const r = await fetch("http://127.0.0.1:11434/api/tags", { signal: AbortSignal.timeout(2500) });
                if (r.ok) { const j = await r.json(); st.ollamaUp = true; st.models = ((j && j.models) || []).map(m => m && m.name).filter(Boolean).slice(0, 32); }
            } catch {}
            sendJson(st);
        })().catch(e => sendJson({ ok: false, error: String((e && e.message) || e) }, 500));
        return;
    }
    if (req.method === "POST" && req.url === "/raycast/launch") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        if (process.platform !== "darwin") { sendJson({ ok: false, gated: "darwin", error: "Raycast is macOS — open this panel on your Mac SweK peer and launch from there" }); return; }
        readJson((d) => {
            const target = String((d && d.target) || "").trim();
            // ai-chat deep-links straight into Raycast's AI chat (works with free local models)
            const arg = target === "ai-chat" ? "raycast://extensions/raycast/raycast-ai/ai-chat" : null;
            const { execFile } = require("child_process");
            const args = arg ? ["-g", arg] : ["-a", "Raycast"];
            execFile("open", args, { timeout: 8000 }, (err) => {
                sendJson(err ? { ok: false, error: String(err.message || err) } : { ok: true, launched: arg || "Raycast", note: arg ? "opened Raycast AI chat" : "Raycast launched (⌘Space / its hotkey brings it up)" });
            });
        });
        return;
    }
    return NEXT;
};
