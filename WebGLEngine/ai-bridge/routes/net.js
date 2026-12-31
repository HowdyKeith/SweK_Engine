// WebGLEngine/ai-bridge/routes/net.js -- 2026-12-30 -- /net ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 4 places, so there are 4 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { cloudLink, live, mdnsAd, os, PORT }) {
    if (req.method === "GET" && req.url.split("?")[0] === "/net/info") {        const ifs = os.networkInterfaces();
        const isVirtual = (name, addr) => {
            const n = String(name || "").toLowerCase();
            const vn = /(vethernet|virtualbox|vmware|hyper-?v|\bwsl\b|loopback|default switch|tailscale|zerotier|tap-|tun|npcap|docker|bluetooth|awdl|llw|bridge\d|p2p|anpi)/.test(n);
            return vn || /\.1$/.test(addr) || /^169\.254\./.test(addr);   // .1 host-only subnets + link-local (incl. macOS AWDL)
        };
        const list = [];
        for (const nm of Object.keys(ifs)) for (const a of (ifs[nm] || [])) {
            if (a && a.family === "IPv4" && !a.internal) list.push({ address: a.address, iface: nm, virtual: isVirtual(nm, a.address) });
        }
        list.sort((a, b) => (a.virtual === b.virtual) ? 0 : (a.virtual ? 1 : -1));   // real adapters first
        const real = list.filter(x => !x.virtual);
        const pick = real[0] || list[0];
        const adSt = (typeof mdnsAd !== "undefined" && mdnsAd.status) ? mdnsAd.status() : null;
        let _cloudUrl = ""; try { _cloudUrl = ((cloudLink && cloudLink.getConfig && cloudLink.getConfig()) || {}).url || ""; } catch {}   // v1740 - URL only, NEVER the token
        const info = {
            port: PORT, hostname: os.hostname(),
            service: "swek-engine",   // v1621 — positive signature for the active LAN peer sweep (/net/sweep)
            lanIps: list.map(x => x.address),
            interfaces: list,
            urls: list.map(x => `http://${x.address}:${PORT}/`),
            // `recommended` answers "how does ANOTHER machine reach this box" -- it is consumed by the phone QR,
            // connect.html, hub.html, presence.html and macrodroid.html, all of which are handing an address to
            // a different device. It is NOT the answer to "what should a browser ON THIS BOX open", and two
            // launchers read it as if it were, which put the machine that owns the GPU on a LAN-IP origin where
            // WebGPU does not exist (v3981). Naming the second question separately so the two cannot be
            // confused again: localUrl is always a secure context, and is what a local launcher wants.
            recommended: pick ? `http://${pick.address}:${PORT}/` : null,
            localUrl: `http://localhost:${PORT}/`,
            // v680 — prefer the bonjour-published name (e.g. voxelengine.local)
            // over the raw OS hostname. mdnsAdvertise sets adSt.url when the
            // multicast publish succeeded; falls back to the legacy os.hostname
            // form if advertising isn't available so the field is never blank.
            mdns: (adSt && adSt.url) || `http://${os.hostname()}.local:${PORT}/`,
            mdnsAdvertise: adSt || { available: false, lastError: "mdnsAdvertise module unavailable" },
            lastExternalClient: live.lastExternalClient,
            location: live._selfLocation,   // v1734 - shared so a location-less peer can inherit it (#9)
            pubkey: live._selfPubkey,       // v1739 - this box's public key so peers can seal chat/keys to us (#1)
            config: live._selfConfig,       // v1740 - non-secret prefs a peer can inherit (#2)
            cloudUrl: _cloudUrl,       // v1740 - rendezvous URL a peer can inherit (NEVER the token) (#2)
        };
        res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(info)); return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { _externalSelfUrl, _isExternalPeerUrl, _isTrustedReq, _nudgeRemoteGossip, _peerJSON, _peerSweep, _wanCheck, assetDiscovery, assetSync, live, nameRegistry, os, packagerBridge, peerIdentity, PORT, readJson, sendJson, tunnelRegistry }) {
    // v1616 — resolve table for the browser radar/panel: ip -> friendly name (gossiped across the block).
    if (req.method === "GET" && req.url.split("?")[0] === "/net/names") { sendJson({ ok: true, names: nameRegistry.all() }); return; }
    // v1909 — reachability / AP-isolation diagnostic. For every peer we KNOW about (live UDP beacon +
    // saved roster), report: are we hearing its beacon? can we actually reach its HTTP? The tell-tale of
    // AP/client isolation is a peer we HEAR (beacon arrives) but CANNOT reach over HTTP — the router lets
    // broadcast through but blocks client-to-client traffic. That exactly explains "detects an update but
    // never receives it".
    if (req.method === "GET" && req.url.split("?")[0] === "/net/reachability") {
        (async () => {
            const map = new Map();   // url -> { url, name, version, beacon, saved }
            try { for (const d of (assetDiscovery.discovered() || [])) { if (d && d.url) { const u = String(d.url).replace(/\/+$/, ""); map.set(u, { url: u, name: (d.caps && d.caps.name) || "", version: (d.caps && d.caps.version) || null, beacon: true, saved: false }); } } } catch {}
            try { for (const u of (assetSync.loadPeers() || [])) { const full = /^https?:/.test(u) ? String(u).replace(/\/+$/, "") : ("http://" + String(u).replace(/\/+$/, "")); const e = map.get(full); if (e) e.saved = true; else map.set(full, { url: full, name: "", version: null, beacon: false, saved: true }); } } catch {}
            const peers = Array.from(map.values());
            await Promise.all(peers.map(async (p) => {
                const t0 = Date.now();
                try {
                    const [hr, pr] = await Promise.allSettled([
                        fetch(p.url + "/health", { signal: AbortSignal.timeout(4000) }),
                        fetch(p.url + "/package/info", { signal: AbortSignal.timeout(4000) }),
                    ]);
                    p.httpReachable = hr.status === "fulfilled" && !!(hr.value && hr.value.ok);
                    p.ms = Date.now() - t0;
                    if (pr.status === "fulfilled" && pr.value && pr.value.ok) { try { const j = await pr.value.json(); if (j && j.version) p.version = j.version; } catch {} }
                } catch { p.httpReachable = false; p.ms = Date.now() - t0; }
                // per-peer diagnosis
                if (p.beacon && !p.httpReachable) p.diagnosis = "isolated";        // hear it, can't reach it = AP/client isolation
                else if (!p.beacon && p.httpReachable) p.diagnosis = "no-beacon";   // reachable but no beacon = UDP broadcast blocked (still usable via saved roster)
                else if (p.httpReachable) p.diagnosis = "ok";
                else p.diagnosis = "offline";                                       // neither = off, or a different subnet/firewall
            }));
            const isolated = peers.filter(p => p.diagnosis === "isolated").length;
            const noBeacon = peers.filter(p => p.diagnosis === "no-beacon").length;
            let verdict = "ok";
            if (isolated > 0) verdict = "isolation-likely";
            else if (noBeacon > 0) verdict = "broadcast-blocked";
            else if (!peers.length) verdict = "no-peers";
            sendJson({ ok: true, verdict, beaconOn: (function () { try { return assetDiscovery.isOn(); } catch { return null; } })(), self: assetSync.selfUrl(PORT), peers });
        })();
        return;
    }
    // v1621 — active LAN peer sweep on demand (the radar's "still lonely?" ping calls this).
    if (req.method === "GET" && req.url.split("?")[0] === "/net/sweep") { _peerSweep().then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: String(e && e.message || e), found: [] })); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/net/sweep-progress") { sendJson({ ok: true, busy: live._sweepBusy, done: live._sweepDone, total: live._sweepTotal }); return; }   // v1692 — radar rings one ping per probed IP
    if (req.method === "GET" && req.url.split("?")[0] === "/net/online") { _wanCheck().then(up => sendJson({ ok: true, online: up, at: live._wanCache.at })).catch(() => sendJson({ ok: true, online: live._wanCache.up })); return; }   // v1935 — is the INTERNET (WAN) up? drives the avatar's dead-X eyes
    // v1661 — a peer that CAN reach us introduces itself here, so we list it even when our :8787 is firewalled /
    // AP-isolated to it (it can't be reached back). LAN-public (in AUTH_PUBLIC). Body { url, name, version }.
    // v2194 — EXTERNAL PEER PAIRING. POST { url: "https://xyz.trycloudflare.com" } (a friend's
    // cloudflared/tunnel URL). One call does the whole exchange:
    //   1. probe its /net/info and verify it's a real SweK engine (service: "swek-engine");
    //   2. store it in OUR tunnel registry as a manual entry (survives updates + dead strikes);
    //   3. introduce OURSELVES to it with OUR tunnel URL, so it stores us back.
    // Both boxes now persist each other. From then on the normal machinery treats it as a peer:
    // the 25s gossip tick (names/peer-lists/remotes) fans out to it, announces reach it, and the
    // 5-min version check pulls newer builds through /update/offer + /update/zip over https.
    // Trusted-only (local/authed/LAN-exempt): pairing is a deliberate local action.
    if (req.method === "POST" && req.url.split("?")[0] === "/net/peer/external") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => {
            (async () => {
                try {
                    let url = String((d && d.url) || "").trim().replace(/\/+$/, "");
                    if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;   // pasting the bare hostname is fine
                    if (!/^https:\/\/[\w.-]+(?::\d+)?$/.test(url)) { sendJson({ ok: false, error: "bad url (want https://host)" }); return; }
                    if (!_isExternalPeerUrl(url)) { sendJson({ ok: false, error: "that's a LAN address - use the normal peer list for local boxes" }); return; }
                    let extSelf = ""; try { extSelf = _externalSelfUrl(); } catch {}
                    if (extSelf && url === extSelf) { sendJson({ ok: false, error: "that is this box's own tunnel" }); return; }
                    // (1) verify it's a SweK engine before storing anything
                    const info = await _peerJSON(url, "/net/info", "GET", null, 9000);
                    if (!info || info.service !== "swek-engine") { sendJson({ ok: false, error: (info && info.unreachable) ? "peer unreachable" : "not a SweK engine (/net/info)", raw: info || null }); return; }
                    // (2) store it (manual: never auto-forgotten)
                    const add = tunnelRegistry.addManual(url, info.name || info.hostname || "");
                    if (!add.ok) { sendJson(add); return; }
                    // (3) mutual: hand it OUR tunnel URL so it stores us back
                    let mutual = { ok: false, error: "this box has no tunnel of its own (start cloudflared in Hosting) - the peer can't dial back; gossip/updates still flow one-way from here" };
                    if (extSelf) {
                        let version = 0; try { version = packagerBridge.engineVersion(); } catch {}
                        let name = ""; try { name = peerIdentity.self().name || os.hostname(); } catch { try { name = os.hostname(); } catch {} }
                        mutual = await _peerJSON(url, "/net/introduce", "POST", { url: extSelf, name, version }, 9000);
                    }
                    try { (0, live._requestPeerPull)("external peer paired: " + url); } catch {}          // version check now
                    try { _nudgeRemoteGossip(); } catch {}                                       // first gossip round now
                    console.log("[net] external peer paired: " + url + (mutual && mutual.ok ? " (mutual - it stored our tunnel " + extSelf + ")" : " (one-way)"));
                    sendJson({ ok: true, peer: url, peerName: info.name || info.hostname || "", stored: true, mutual: !!(mutual && mutual.ok), mutualDetail: mutual, selfTunnel: extSelf || null });
                } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
            })();
        });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/net/introduce") {
        readJson((d) => {
            try {
                const url = String((d && d.url) || "").replace(/\/+$/, "");
                // v2194 — the port is now OPTIONAL: a cloudflared URL is https://xyz.trycloudflare.com
                // (implicit :443), and the old :\d+ requirement rejected every external introduction.
                if (!/^https?:\/\/[\w.-]+(?::\d+)?$/.test(url)) { sendJson({ ok: false, error: "bad url" }); return; }
                let self = ""; try { self = (assetSync.selfUrl(PORT) || "").replace(/\/+$/, ""); } catch {}
                let extSelf = ""; try { extSelf = _externalSelfUrl(); } catch {}
                if (url === self || (extSelf && url === extSelf)) { sendJson({ ok: true, added: false, self: true }); return; }
                // v2194 — an EXTERNAL peer (tunnel URL) introducing itself lands in the tunnel registry,
                // not the LAN peer file (addPeer would reject it). This is the mutual-store half of the
                // handshake: we dialed their tunnel, they now dial ours back with THEIR url, both persist.
                if (_isExternalPeerUrl(url)) {
                    if (!/^https:/.test(url)) { sendJson({ ok: false, error: "external peers must be https" }); return; }
                    tunnelRegistry.recordTunnel((d && d.name) || "", "", url);
                    console.log("[net] EXTERNAL peer introduced itself: " + url + ((d && d.version) ? (" v" + d.version) : "") + ((d && d.name) ? (" (" + d.name + ")") : "") + " \u2014 stored in tunnel registry");
                    try { (0, live._requestPeerPull)("/net/introduce (external) from " + url); } catch {}
                    sendJson({ ok: true, added: true, external: true });
                    return;
                }
                const before = assetSync.loadPeers().length;
                assetSync.addPeer(url);
                const added = assetSync.loadPeers().length > before;
                if (added) console.log("[net] peer introduced itself: " + url + ((d && d.version) ? (" v" + d.version) : "") + ((d && d.name) ? (" (" + d.name + ")") : "") + " \u2014 added to peer list (it may be inbound-blocked to us)");
                // v1989 — check-on-connect: an introduce IS a connect. Run the version check + auto-pull
                // now (debounced) instead of waiting up to 5 min for the interval tick. Triggered even when
                // the peer was already on the roster (added=false) — a reconnecting peer may have updated.
                try { (0, live._requestPeerPull)("/net/introduce from " + url); } catch {}
                sendJson({ ok: true, added, peers: assetSync.loadPeers().length });
            } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }); }
        });
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { mdnsAd, os, PORT, readJson, sendJson }) {

    // v1610 — read / set the mDNS advertised name (Settings -> Network / mDNS). The name persists in
    // ai-bridge/mdns.config.json and republishes immediately. POST { name } ("" clears -> brand default).
    if (req.url.split("?")[0] === "/net/mdns/config") {
        const _pack = (st) => ({ ok: true, name: (st && st.configuredName) || "", default: (st && st.defaultName) || "", advertising: !!(st && st.available), host: (st && st.host) || null, url: (st && st.url) || null, error: (st && st.lastError) || null });
        if (req.method === "GET") { sendJson(_pack((mdnsAd && mdnsAd.status) ? mdnsAd.status() : null)); return; }
        if (req.method === "POST") {
            readJson((d) => { try { sendJson(_pack(mdnsAd.setName(d && d.name))); } catch (e) { sendJson({ ok: false, error: e && e.message }, 500); } });
            return;
        }
    }

    // v1153 — POST-free mDNS self-diagnosis for the "Diagnose mDNS" button.
    if (req.method === "GET" && req.url.split("?")[0] === "/net/mdns/diagnose") {
        const ifs = os.networkInterfaces();
        const isVirtual = (name, addr) => { const n = String(name || "").toLowerCase(); const vn = /(vethernet|virtualbox|vmware|hyper-?v|\bwsl\b|loopback|default switch|tailscale|zerotier|tap-|tun|npcap|docker|bluetooth|awdl|llw|bridge\d|p2p|anpi)/.test(n); return vn || /\.1$/.test(addr) || /^169\.254\./.test(addr); };
        const list = [];
        for (const nm of Object.keys(ifs)) for (const a of (ifs[nm] || [])) if (a && a.family === "IPv4" && !a.internal) list.push({ address: a.address, iface: nm, virtual: isVirtual(nm, a.address) });
        list.sort((a, b) => (a.virtual === b.virtual) ? 0 : (a.virtual ? 1 : -1));
        const real = list.filter(x => !x.virtual);
        const lanIp = (real[0] || list[0] || {}).address || null;
        const isBun = typeof Bun !== "undefined" || !!(process.versions && process.versions.bun);
        const adSt = (typeof mdnsAd !== "undefined" && mdnsAd.status) ? mdnsAd.status() : null;
        const findings = [];
        const add = (level, msg, fix) => findings.push({ level, msg, fix: fix || null });
        if (isBun) add("warn", "You're running under Bun, where mDNS is intentionally OFF (a workaround for a Bun-on-Windows crash). voxelengine.local only advertises on the Node run.", "Pick Node at the launcher prompt, or let it fall back to Node.");
        else {
            if (adSt && adSt.available) add("ok", "mDNS advertiser is up, announcing " + (adSt.host || "voxelengine.local") + ":" + (adSt.port || PORT) + (adSt.boundInterface ? (" on " + adSt.boundInterface) : "") + ".");
            else add("error", "The mDNS advertiser isn't running" + (adSt && adSt.lastError ? (": " + adSt.lastError) : "."), "Allow inbound UDP 5353 and make sure nothing else holds port 5353.");
            if (list.length > 1 && !(adSt && adSt.boundInterface)) add("warn", "You have " + list.length + " network adapters" + (list.some(x => x.virtual) ? " (" + list.map(x => x.address + (x.virtual ? "\u2009*virtual" : "")).join(", ") + ")" : "") + ". mDNS may announce one a phone/TV can't route to.", lanIp ? ("Pin it to your real LAN: set MDNS_INTERFACE=" + lanIp + " before launching.") : "Set MDNS_INTERFACE to your real LAN IP before launching.");
            if (adSt && adSt.boundInterface) add("ok", "Advertiser is pinned to " + adSt.boundInterface + ".");
        }
        add("info", process.platform === "win32" ? "Firewall: allow inbound UDP 5353 once (admin): netsh advfirewall firewall add rule name=\"mDNS 5353\" dir=in action=allow protocol=UDP localport=5353" : "Make sure UDP 5353 is allowed through the firewall.");
        if (lanIp) add("info", "Many Android TVs (incl. the Android TV Device) can't resolve .local at all \u2014 on those, use the IP URL: http://" + lanIp + ":" + PORT + "/");
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, runtime: isBun ? "bun" : "node", advertiser: adSt, adapters: list, recommendedInterface: lanIp, findings }));
        return;
    }
    return NEXT;
};

exports.part4 = function (req, res, { __dirname, _isBunRuntime, fs, mdns, path }) {

    // v601 — true mDNS/Zeroconf discovery. GET /net/mdns[?type=x][&scan=1]
    //   -> { available, lastError, count, types[], ha[], services[] }
    if (req.method === "GET" && req.url.split("?")[0] === "/net/mdns") {
        const mu = new URL(req.url, "http://localhost");
        if (mu.searchParams.get("scan")) mdns.rescan();
        const out = Object.assign({}, mdns.status(), { ha: mdns.haInstances(), services: mdns.list(mu.searchParams.get("type")) });
        if (_isBunRuntime && (!out.services || !out.services.length)) { try { const cache = JSON.parse(fs.readFileSync(path.join(__dirname, "discovery-cache.json"), "utf8")); if (cache && Array.isArray(cache.mdns) && (Date.now() - (cache.ts || 0) < 30 * 60 * 1000)) { const tf = mu.searchParams.get("type"); out.services = tf ? cache.mdns.filter(s => s.type === tf) : cache.mdns; out.primed = true; out.primedAt = cache.ts; } } catch {} }
        res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(out)); return;
    }
    return NEXT;
};
