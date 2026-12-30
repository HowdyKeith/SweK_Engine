// WebGLEngine/ai-bridge/routes/self.js -- 2026-12-30 -- /self ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 3 places, so there are 3 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { live, readJson, sendJson }) {

    // v600 — network info for phone-reachability checks (validates the QR target).
    //   GET /net/info  -> { port, hostname, lanIps[], urls[], mdns, lastExternalClient }
    // v1734 - the browser publishes its weather location here so peers can read it via /net/info and inherit it (#9).
    if (req.method === "POST" && req.url.split("?")[0] === "/self/location") {
        readJson((d) => {
            const lat = Number(d && d.lat), lon = Number(d && d.lon);
            if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) { sendJson({ ok: false, error: "need valid lat & lon" }, 400); return; }
            live._selfLocation = { lat, lon }; sendJson({ ok: true, location: live._selfLocation });
        }); return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/self/location") { sendJson({ ok: true, location: live._selfLocation }); return; }
    // v1739 - the browser publishes its PUBLIC key here (private key stays in the browser); peers read it from /net/info to seal to us.
    if (req.method === "POST" && req.url.split("?")[0] === "/self/pubkey") {
        readJson((d) => {
            const pk = d && d.publicJwk;
            if (!pk || pk.kty !== "EC" || pk.crv !== "P-256" || !pk.x || !pk.y) { sendJson({ ok: false, error: "need an EC P-256 public JWK" }, 400); return; }
            live._selfPubkey = { publicJwk: { kty: pk.kty, crv: pk.crv, x: pk.x, y: pk.y }, fp: String((d && d.fp) || "").slice(0, 64) };
            sendJson({ ok: true, fp: live._selfPubkey.fp });
        }); return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/self/pubkey") { sendJson({ ok: true, pubkey: live._selfPubkey }); return; }
    // v1740 - the browser publishes its NON-SECRET prefs here; served via /net/info so a peer can inherit blanks. Filtered to
    // voxelengine.* keys with short string values (defence in depth - this is only ever set by the local browser anyway).
    if (req.method === "POST" && req.url.split("?")[0] === "/self/config") {
        readJson((d) => {
            const c = (d && d.config && typeof d.config === "object") ? d.config : {};
            const clean = {}; let i = 0;
            for (const k of Object.keys(c)) { if (i++ >= 30) break; if (/^voxelengine\.[a-zA-Z]+$/.test(k) && c[k] != null) clean[k] = String(c[k]).slice(0, 200); }
            live._selfConfig = clean; sendJson({ ok: true, config: live._selfConfig });
        }); return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/self/config") { sendJson({ ok: true, config: live._selfConfig }); return; }
    return NEXT;
};

exports.part2 = function (req, res, { fs, packagerBridge }) {
    if (req.method === "GET" && req.url.split("?")[0] === "/self/zip") {
        // v4012 -- *** "SELF" NAMED A BUTTON, NOT WHAT IT SERVED. *** See packagerBridge.selfZipCandidate()'s
        // header for why: this used to pick the HIGHEST-numbered zip in Downloads regardless of whether it
        // matched what was actually running. Keith caught it live -- a box whose own header read "running
        // v3995" served v3940 from this route, correctly named in the Content-Disposition and unnoticed anyway.
        (async () => {
            try {
                const r = await packagerBridge.selfZipCandidate();
                if (!r.ok) { res.writeHead(500, { "Content-Type": "text/plain" }); res.end(r.error); return; }
                const stt = fs.statSync(r.path);
                res.writeHead(200, { "Content-Type": "application/zip", "Content-Length": stt.size, "Content-Disposition": 'attachment; filename="' + r.name + '"' });
                fs.createReadStream(r.path).pipe(res);
            } catch (e) { try { res.writeHead(500, { "Content-Type": "text/plain" }); res.end(String((e && e.message) || e)); } catch {} }
        })();
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { _driveConfig, _isLocalReq, _isRemoteReq, _remoteCount, _selfId, _selfLanIps, _sessionName, authEnabled, hostingBridge, peerIdentity, sendJson }) {
    if (req.method === "GET" && req.url.split("?")[0] === "/self/whoami") {
        let name = ""; try { name = peerIdentity.self().name; } catch {}
        let authOn = false; try { authOn = authEnabled(); } catch {}
        let tunnelUrl = ""; try { tunnelUrl = require("../tunnelHealth.js").shareableTunnelUrl(hostingBridge.tunnelStatus()); } catch {}
        // v1859 — advertise whether this box holds working Drive credentials, so a peer without them can
        // route its update-pull to a peer that does (the token never leaves the credentialed box).
        let driveCreds = false; try { const dc = _driveConfig(); driveCreds = !!(dc && (dc.oauth || dc.saKey) && dc.folderId); } catch {}
        sendJson({ ok: true, remote: _isRemoteReq(req), local: _isLocalReq(req), lanIp: (_selfLanIps()[0] || ""), name: name, requesterId: _selfId(), remotes: _remoteCount(), sessionName: _sessionName(req), authEnabled: authOn, tunnel: tunnelUrl, driveCreds: driveCreds });
        return;
    }
    return NEXT;
};
