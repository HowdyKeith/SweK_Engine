// WebGLEngine/ai-bridge/routes/hosting.js -- 2026-12-30 -- /hosting ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 6 places, so there are 6 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { hostingBridge, PORT, readJson, sendJson }) {
    // v963 — remote hosting: detect/install cloudflared+tailscale, run quick tunnel.
    // v3819 -- the tunnel preflight: cloudflared's version and platform (already known) PLUS an independent
    // TLS handshake from Node's own stack, which is what separates a stale binary from an intercepted network.
    if (req.method === "GET" && req.url === "/hosting/tunnel/preflight") {
        hostingBridge.tunnelPreflight().then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500));
        return;
    }
    if (req.method === "GET" && req.url === "/hosting/detect") {
        hostingBridge.detect().then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500));
        return;
    }
    if (req.method === "POST" && req.url === "/hosting/install") {
        readJson(d => { hostingBridge.install(String(d && d.tool || "")).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); });
        return;
    }
    if (req.method === "GET" && req.url === "/hosting/install/status") { sendJson(hostingBridge.installStatus()); return; }
    if (req.method === "POST" && req.url === "/hosting/tunnel") {
        readJson(d => {
            const action = String(d && d.action || "");
            if (action === "start") sendJson(hostingBridge.tunnelStart(d && d.port || PORT));
            else if (action === "stop") sendJson(hostingBridge.tunnelStop());
            else sendJson({ ok: false, error: "action must be start or stop" }, 400);
        });
        return;
    }
    if (req.method === "GET" && req.url === "/hosting/tunnel/status") { sendJson(hostingBridge.tunnelStatus()); return; }
    return NEXT;
};

exports.part2 = function (req, res, { hostingBridge, PORT, readJson, sendJson }) {
    // v2277 — endgame: if no external URL is verified-live, make a fresh one (which verifies + emails itself).
    if (req.method === "POST" && req.url === "/hosting/tunnel/ensure-live") {
        readJson(d => { hostingBridge.ensureLiveTunnel((d && d.port) || PORT).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); });
        return;
    }
    return NEXT;
};

exports.part4 = function (req, res, { _isTrustedReq, hostingBridge, PORT, readJson, sendJson, tunnelRegistry }) {
    if (req.method === "POST" && req.url === "/hosting/tailscale/expose") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => { d = d || {}; hostingBridge.tailscaleExpose(d.mode || "serve", d.port || PORT, d.on !== false).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); });
        return;
    }
    // v1767 - aggregate this node + every known peer's cloudflare tunnel url (peers share it via /self/whoami; fetched server-side, no CORS)
    // v1797 — tunnel registry: persisted peer tunnel URLs
    if (req.method === "GET" && req.url.split("?")[0] === "/hosting/tunnel-registry") {
        sendJson({ ok: true, tunnels: tunnelRegistry.list() }); return;
    }
    if (req.method === "POST" && req.url === "/hosting/tunnel-registry/remove") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => sendJson(tunnelRegistry.remove((d || {}).tunnelUrl))); return;
    }
    // v3809 — forget saved peer tunnels in one action (dead-link cleanup). Learned entries repopulate from any
    // peer still actually serving a tunnel on the next /hosting/peers/tunnels poll, so this keeps the live ones
    // and only the dead ones stay gone. {all:true} additionally sweeps manual (typed-in) entries.
    if (req.method === "POST" && req.url === "/hosting/tunnel-registry/clear") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => sendJson(tunnelRegistry.clear(d || {}))); return;
    }
    return NEXT;
};

exports.part5 = function (req, res, { _isTrustedReq, readJson, sendJson, tunnelRegistry }) {
    if (req.method === "POST" && req.url === "/hosting/tunnel-registry/probe") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(async d => { await tunnelRegistry.probeOne((d || {}).tunnelUrl).catch(() => {}); sendJson({ ok: true, tunnels: tunnelRegistry.list() }); }); return;
    }
    return NEXT;
};

exports.part6 = function (req, res, { assetSync, hostingBridge, ocisBinaryBridge, sendJson, tunnelRegistry }) {
    if (req.method === "GET" && req.url.split("?")[0] === "/hosting/peers/tunnels") {
        let selfTunnel = ""; try { selfTunnel = require("../tunnelHealth.js").shareableTunnelUrl(hostingBridge.tunnelStatus()); } catch {}
        let peers = []; try { peers = assetSync.loadPeers(); } catch {}
        // v1851 — is THIS box's oCIS up? (task running OR 9200 serving). If so, report its 9200 URL so the
        // Peer Tunnels list can link straight to it. Then probe each peer's whoami + oCIS in parallel.
        const selfOcisP = ocisBinaryBridge.statusLive().then(o => (o && (o.serving || o.running)) ? (o.url || "https://localhost:9200") : "").catch(() => "");
        const peersP = Promise.all(peers.map(async (u) => {
            const base = String(u || "").replace(/\/+$/, ""); const url = /^https?:/.test(base) ? base : ("http://" + base);
            const out = { url: base, name: base, tunnel: "", ocis: "" };
            // probe whoami + oCIS in parallel so a peer with oCIS doesn't add a second round-trip of latency.
            const [who, ocis] = await Promise.all([
                fetch(url + "/self/whoami", { signal: AbortSignal.timeout(2500) }).then(r => r.json()).catch(() => null),
                fetch(url + "/ocis/status", { signal: AbortSignal.timeout(2500) }).then(r => r.json()).catch(() => null),
            ]);
            if (who) {
                out.name = who.name || base;
                out.tunnel = who.tunnel || "";
                if (out.tunnel) try { tunnelRegistry.recordTunnel(out.name, base, out.tunnel); } catch {}   // v1797
            } else { out.offline = true; }
            // v1851 — if the peer answered AND its oCIS is up, its web UI is at that peer's :9200
            // (same host as the peer's :8787, port swapped).
            if (!out.offline && ocis && (ocis.serving || ocis.running)) {
                const host = base.replace(/^https?:\/\//, "").replace(/:\d+$/, "");
                out.ocis = "https://" + host + ":9200";
            }
            return out;
        }));
        Promise.all([selfOcisP, peersP])
            .then(([selfOcis, list]) => sendJson({ ok: true, self: selfTunnel, selfOcis: selfOcis, peers: list }))
            .catch(e => sendJson({ ok: false, error: String(e && e.message) }, 500));
        return;
    }
    return NEXT;
};

exports.part7 = function (req, res, { hostingBridge, readJson, sendJson }) {
    // v1682 — which SweK page the Cloudflare tunnel serves at its root (default server.html).
    if (req.url.split("?")[0] === "/hosting/landing") {
        if (req.method === "GET") { let lp = "server.html"; try { lp = (hostingBridge.getLanding && hostingBridge.getLanding()) || "server.html"; } catch {} sendJson({ ok: true, page: lp }); return; }
        if (req.method === "POST") { readJson(d => { let r = { ok: false }; try { r = hostingBridge.setLanding && hostingBridge.setLanding((d && d.page) || "server.html"); } catch (e) { r = { ok: false, error: String((e && e.message) || e) }; } sendJson(r || { ok: true }); }); return; }
    }
    return NEXT;
};
