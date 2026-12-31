// WebGLEngine/ai-bridge/routes/update.js -- 2026-12-30 -- /update ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 3 places, so there are 3 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _applyIncremental, _currentVersion, _driveCheck, _driveConfig, _isTrustedReq, _selfId, assetSync, driveOauth, driveSync, live, peerIdentity, readJson, sendJson }) {
    // v1749 - incremental self-update. Body is the package JSON (or { file:"<path>" } / { package:{...} }), optional restart.
    if (req.method === "POST" && req.url.split("?")[0] === "/update/apply") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(async (d) => {
            let pkg = d, restart = !(d && d.restart === false);
            try { if (d && d.file) pkg = JSON.parse(require("fs").readFileSync(String(d.file), "utf8")); else if (d && d.package) pkg = d.package; }
            catch (e) { sendJson({ ok: false, error: "could not read package: " + (e && e.message) }); return; }
            const r = await _applyIncremental(pkg, { restart });
            sendJson(r);
        });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/update/status") { sendJson({ ok: true, current: _currentVersion(), last: live._lastUpdate }); return; }
    // v1750 - Drive auto-pull: manual check + status (status never returns the service-account key)
    if (req.method === "POST" && req.url.split("?")[0] === "/update/drive/check") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        _driveCheck().then((r) => sendJson(r)).catch((e) => sendJson({ ok: false, error: String(e && e.message) }, 500));
        return;
    }
    // v1860 — RECEIVE a pushed update package from a credentialed peer (Galaxina detects a new Drive
    // update and fans it out). Dedup by fileId so a re-push doesn't re-apply / restart-loop. The receiver
    // does NOT re-push (no fan-out here) — only the credentialed poller fans out, so pushes never cascade.
    if (req.method === "POST" && req.url.split("?")[0] === "/update/drive/receive-push") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(async (d) => {
            try {
                const pkg = d && d.package, fileId = String((d && d.fileId) || "");
                const fromName = String((d && d.fromName) || "a peer");
                if (!pkg) { sendJson({ ok: false, error: "no package" }); return; }
                // dedup: if we already applied this exact Drive fileId, skip (prevents restart loops).
                if (fileId && fileId === live._driveLastFileId && live._driveLastApplied) { sendJson({ ok: true, skipped: "already applied", fileId }); return; }
                const result = await _applyIncremental(pkg, { restart: true });
                if (result && result.ok && fileId) { live._driveLastFileId = fileId; live._driveLastApplied = true; }
                console.log("[drive] applied pushed update from " + fromName + (result && result.toVersion ? (" (" + result.toVersion + ")") : ""));
                sendJson({ ok: !!(result && result.ok), applied: !!(result && result.ok), fileId, result });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        });
        return;
    }
    // v1859 — SERVE the newest Drive update package to a peer that lacks Drive credentials. This peer
    // pulls from Drive with ITS OWN token (which never leaves this box) and returns just the package
    // JSON; the requesting peer applies it locally. Only serves if this box actually has creds. LAN-only
    // (trusted) so a random remote can't harvest your update stream.
    if (req.method === "GET" && req.url.split("?")[0] === "/update/drive/serve") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        (async () => {
            const c = _driveConfig();
            if (!c.folderId || (!c.saKey && !c.oauth)) { sendJson({ ok: false, reason: "no drive creds on this peer" }); return; }
            const deps = { folderId: c.folderId };
            if (c.oauth) deps.getToken = () => driveOauth.refreshAccessToken(c.oauth); else deps.saKey = c.saKey;
            // capture the package instead of applying it locally.
            let captured = null;
            deps.applyPackage = (pkg) => { captured = pkg; return { ok: true, served: true }; };
            try {
                const r = await driveSync.checkOnce(deps);
                if (!r || !r.found) { sendJson({ ok: true, found: false, servedBy: _selfId() }); return; }
                if (!captured) { sendJson({ ok: true, found: true, fileId: r.fileId, name: r.name, package: null, note: "already-current on server side", servedBy: _selfId() }); return; }
                sendJson({ ok: true, found: true, fileId: r.fileId, name: r.name, package: captured, servedBy: _selfId(), servedName: (function(){try{return peerIdentity.self().name}catch{return ""}})() });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        })();
        return;
    }
    // v1859 — pull the update THROUGH a peer that holds Drive creds (when this box has none). Asks known LAN
    // peers who advertise driveCreds (via /self/whoami), then hits credentialed peers' /update/drive/serve and
    // takes the FIRST that returns a package ("most idle answers first"), applying it locally. The credential
    // never crosses the wire — the credentialed peer does the Drive pull and hands back only the update JSON.
    if (req.method === "POST" && req.url.split("?")[0] === "/update/drive/via-peer") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        (async () => {
            // if THIS box has creds, just use them directly.
            try { const c = _driveConfig(); if (c.folderId && (c.oauth || c.saKey)) { const r = await _driveCheck(); sendJson(Object.assign({ ok: true, via: "self" }, r)); return; } } catch {}
            let peers = []; try { peers = assetSync.loadPeers(); } catch {}
            if (!peers.length) { sendJson({ ok: false, error: "no peers to ask (and this box has no Drive creds)" }); return; }
            // find credentialed peers by asking whoami in parallel; keep the ones that report driveCreds.
            const cred = (await Promise.all(peers.map(async (u) => {
                const base = String(u || "").replace(/\/+$/, ""); const url = /^https?:/.test(base) ? base : ("http://" + base);
                try { const w = await fetch(url + "/self/whoami", { signal: AbortSignal.timeout(2500) }).then(r => r.json()); return (w && w.driveCreds) ? { url, name: w.name || base } : null; } catch { return null; }
            }))).filter(Boolean);
            if (!cred.length) { sendJson({ ok: false, error: "no peer has Drive credentials — connect Drive on one box (e.g. Galaxina) first" }); return; }
            // ask them all at once; take the FIRST that returns a package (idle boxes answer first).
            let served = null, lastErr = "";
            await new Promise((resolve) => {
                let pending = cred.length, settled = false;
                for (const p of cred) {
                    const url = /^https?:/.test(p.url) ? p.url : ("http://" + p.url);
                    fetch(url + "/update/drive/serve", { signal: AbortSignal.timeout(20000) }).then(r => r.json()).then((j) => {
                        if (!settled && j && j.ok && j.found && j.package) { settled = true; served = { from: p, j }; resolve(); }
                        else { if (j && j.error) lastErr = j.error; else if (j && !j.found) lastErr = "peer reports no newer update"; if (--pending === 0 && !settled) { settled = true; resolve(); } }
                    }).catch((e) => { lastErr = String(e && e.message || e); if (--pending === 0 && !settled) { settled = true; resolve(); } });
                }
                if (pending === 0 && !settled) resolve();
            });
            if (!served) { sendJson({ ok: true, found: false, note: "asked " + cred.length + " credentialed peer(s); none had a newer update" + (lastErr ? (" (" + lastErr + ")") : ""), askedPeers: cred.map(c => c.name) }); return; }
            // apply the package this peer fetched from Drive on our behalf.
            try {
                const result = await _applyIncremental(served.j.package, { restart: true });
                sendJson({ ok: !!(result && result.ok), via: "peer", servedBy: served.from.name, fileName: served.j.name, result });
            } catch (e) { sendJson({ ok: false, via: "peer", servedBy: served.from.name, error: "apply failed: " + String(e && e.message || e) }); }
        })();
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { __dirname, _currentVersion, _driveConfig, _driveVaultSet, _isTrustedReq, driveOauth, driveSync, fs, live, path, readJson, sendJson }) {
    // v1814 — create a Drive folder from the engine and save its ID into drive.json.
    // Needs a WRITE-capable credential (service-account with drive.file/drive scope).
    // The default auto-update creds are read-only, so this surfaces a clear error if
    // the key can't write — it does NOT silently widen the auto-update scope.
    if (req.method === "POST" && req.url.split("?")[0] === "/update/drive/create-folder") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => {
            (async () => {
                try {
                    const c = _driveConfig();
                    if (!c.saKey && !c.oauth) { sendJson({ ok: false, error: "no service-account key or oauth set — add one in Settings first" }, 400); return; }
                    const deps = {};
                    if (c.saKey) deps.saKey = c.saKey;
                    // OAuth refresh tokens carry a FIXED scope (readonly here), so the scope arg is ignored;
                    // creation will only succeed via a write-capable service-account key.
                    else if (c.oauth) deps.getToken = () => driveOauth.refreshAccessToken(c.oauth);
                    const name = (d && d.name && String(d.name).trim()) || "SweK Engine Updates";
                    const parentId = (d && d.parentId && String(d.parentId).trim()) || null;
                    const r = await driveSync.createFolder(deps, name, parentId);
                    if (!r.ok) { sendJson(r, 200); return; }   // ok:false with a clear error message
                    // success — persist the new folder ID into drive.json
                    try {
                        const fp = path.join(__dirname, "drive.json");
                        let cfg = {}; try { cfg = JSON.parse(fs.readFileSync(fp, "utf8")); } catch (e) {}
                        cfg.folderId = r.id;
                        fs.writeFileSync(fp, JSON.stringify(cfg, null, 2));
                    } catch (e) {}
                    sendJson({ ok: true, id: r.id, name: r.name, saved: true });
                } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
            })();
        });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/update/drive/verify-folder") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        (async () => {
            try {
                const c = _driveConfig();
                if (!c.folderId) { sendJson({ ok: false, error: "no folderId configured" }, 400); return; }
                if (!c.saKey && !c.oauth) { sendJson({ ok: false, error: "no credentials configured" }, 400); return; }
                const deps = {};
                if (c.saKey) deps.saKey = c.saKey;
                else if (c.oauth) deps.getToken = () => driveOauth.refreshAccessToken(c.oauth);
                const r = await driveSync.verifyFolder(deps, c.folderId);
                sendJson(r);
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        })();
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/update/drive/status") {
        const c = _driveConfig();
        const mode = c.oauth ? "oauth" : (c.saKey ? "service-account" : "none");
        sendJson({ ok: true, configured: !!((c.saKey || c.oauth) && c.folderId), mode: mode, enabled: c.enabled, pushToPeers: c.pushToPeers, folderId: c.folderId || null, current: _currentVersion(), last: live._driveStatus });
        return;
    }
    // v1767 - set the Drive auto-update folder + enabled flag from the UI (merges into ai-bridge/drive.json, keeps the key/oauth)
    // v1857 — connect a personal Google Drive via the loopback OAuth flow (Desktop-app client). Takes
    // the clientId + clientSecret the user pasted, runs the consent (opens a browser on THIS machine,
    // catches the redirect on a 127.0.0.1 port), and saves { clientId, clientSecret, refreshToken } into
    // drive.json under "oauth". _driveOauthPending holds the in-flight consent + the URL to open.
    if (req.method === "POST" && req.url.split("?")[0] === "/update/drive/oauth-connect") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => {
            const clientId = String((d && d.clientId) || "").trim();
            const clientSecret = String((d && d.clientSecret) || "").trim();
            if (!clientId || !clientSecret) { sendJson({ ok: false, error: "clientId and clientSecret are both required" }); return; }
            // v1859 — reply INSTANTLY. Previous version awaited runConsent's startup before responding,
            // which could stall past the client's timeout (and no browser opened). Now: start the consent
            // in the background (it sets _driveOauthPending.url via onUrl the moment its loopback server is
            // listening), and return right away. The UI polls /oauth-status to pick up the authUrl + result.
            live._driveOauthPending = { url: "", done: false, error: "", startedAt: Date.now() };
            try {
                driveOauth.runConsent({ clientId, clientSecret }, {
                    timeoutMs: 300000,
                    onUrl: (u) => { try { live._driveOauthPending.url = u; } catch {} }
                }).then(async (tok) => {
                    try {
                        const refreshToken = tok.refresh_token || "";
                        if (!refreshToken) throw new Error("Google didn't return a refresh token — revoke SweK under your Google account's third-party access, then reconnect.");
                        // v1861 — vault the secret + refresh token; keep only the (non-secret) clientId + a marker in drive.json.
                        const v = await _driveVaultSet(clientSecret, refreshToken);
                        const fp = path.join(__dirname, "drive.json");
                        let cfg = {}; try { cfg = JSON.parse(fs.readFileSync(fp, "utf8")); } catch (e) {}
                        if (v && v.ok) { cfg.oauth = { clientId, vaulted: true }; live._driveOauthPending.vaultWhere = v.where; }
                        else { cfg.oauth = { clientId, clientSecret, refreshToken }; }   // fallback: store inline if vault failed
                        fs.writeFileSync(fp, JSON.stringify(cfg, null, 2));
                        live._driveOauthPending.done = true;
                        live._driveOauthLast = { ok: true, error: "", at: Date.now() };
                    } catch (e) { live._driveOauthPending.error = String(e && e.message || e); live._driveOauthLast = { ok: false, error: live._driveOauthPending.error, at: Date.now() }; }
                }).catch((e) => { live._driveOauthPending.error = String(e && e.message || e); live._driveOauthLast = { ok: false, error: live._driveOauthPending.error, at: Date.now() }; });
            } catch (e) { live._driveOauthPending.error = String(e && e.message || e); }
            // don't await — respond now; the client polls /oauth-status for the URL (ready in a few ms).
            sendJson({ ok: true, note: "Starting Google sign-in… poll /update/drive/oauth-status for the link + result." });
        });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/update/drive/oauth-status") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        const p = live._driveOauthPending || null;
        const c = _driveConfig();
        const lastErr = (p && p.error) || (live._driveOauthLast && !live._driveOauthLast.ok ? live._driveOauthLast.error : "");
        sendJson({ ok: true, connected: !!c.oauth, pending: !!(p && !p.done && !p.error), authUrl: (p && p.url) || "", done: !!(p && p.done), error: lastErr, vaultWhere: (p && p.vaultWhere) || "" });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/update/drive/config") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => {
            try {
                const fp = path.join(__dirname, "drive.json");
                let cfg = {}; try { cfg = JSON.parse(fs.readFileSync(fp, "utf8")); } catch (e) {}
                if (d && typeof d.folderId === "string") cfg.folderId = d.folderId.trim();
                if (d && typeof d.enabled === "boolean") cfg.enabled = d.enabled;
                if (d && typeof d.pushToPeers === "boolean") cfg.pushToPeers = d.pushToPeers;   // v1860
                if (d && d.pollMs) cfg.pollMs = Math.max(60000, +d.pollMs || 300000);
                fs.writeFileSync(fp, JSON.stringify(cfg, null, 2));
                const c = _driveConfig();
                sendJson({ ok: true, configured: !!((c.saKey || c.oauth) && c.folderId), enabled: c.enabled, pushToPeers: c.pushToPeers, folderId: c.folderId || null, mode: c.oauth ? "oauth" : (c.saKey ? "service-account" : "none") });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message) }, 500); }
        });
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { assetDiscovery, assetSync, fs, path, readJson, sendJson, sysadminBridge }) {
    // v1499 — fleet propagation: offer/serve the newest local zip; pull a newer one from a peer.
    if (req.method === "GET" && req.url.split("?")[0] === "/update/offer") { sendJson(sysadminBridge.updateOffer()); return; }
    // v3249 -- *** THE DIGEST OF THE ZIP THIS BOX IS OFFERING. ***
    // v3248 made a TRUNCATED pull impossible to mistake for a good one, and said plainly what it did not do:
    // a transfer that arrives COMPLETE AND CORRUPT still passed. chunkVerify.mjs already answers that -- its
    // own header says "THE SIZE CHECK ANSWERS 'DID IT ALL ARRIVE', NOT 'IS IT THE SAME FILE'" -- and it has been
    // guarding the peer Grab since v3143 while the UPDATER, which replaces the engine itself, used none of it.
    //
    // SERVED FROM THE SAME updateZipPath() THE ZIP ROUTE USES, so the manifest cannot describe a different file
    // than the one the next request downloads.
    if (req.method === "GET" && req.url.split("?")[0] === "/update/zip/manifest") {
        const zp = sysadminBridge.updateZipPath();
        if (!zp || !fs.existsSync(zp)) return sendJson({ ok: false, error: "no update zip available" }, 404);
        return import("../chunkVerify.mjs").then((cv) => {
            const buf = fs.readFileSync(zp);
            const m = cv.chunkManifest(buf);
            // `whole` is the one a puller needs; the chunk list rides along so a future RESUMING pull has the
            // same manifest shape the Grab path already speaks.
            sendJson({ ok: true, name: path.basename(zp), ...m });
        }).catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500));
    }

    if (req.method === "GET" && req.url.split("?")[0] === "/update/zip") {
        const zp = sysadminBridge.updateZipPath();
        if (!zp || !fs.existsSync(zp)) { res.writeHead(404, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "no update zip available" })); return; }
        try { const st = fs.statSync(zp); res.writeHead(200, { "Content-Type": "application/zip", "Content-Length": st.size, "Content-Disposition": 'attachment; filename="' + require("path").basename(zp) + '"' }); fs.createReadStream(zp).pipe(res); }
        catch (e) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); }
        return;
    }
    if (req.method === "POST" && req.url === "/update/pull") { readJson(d => sysadminBridge.pullFrom((d || {}).url).then(sendJson).catch(e => sendJson({ ok: false, error: String(e) }))); return; }
    // v1532 — pull the engine from the NEWEST newer discovered peer, on demand
    // (the same selector the 5-min auto-loop uses). Ignores cfg gating when called
    // explicitly so a manual press always tries.
    if (req.method === "POST" && req.url === "/update/pull-peers") {
        // v1909 — build the candidate list from BOTH live UDP discovery AND the saved roster, and probe
        // each peer's LIVE version. Previously this used only assetDiscovery.discovered(); on wireless
        // boxes that don't reliably receive the UDP broadcast beacon, that list is empty, so the pull
        // silently found "no newer peer" even though the CHECK (which also reads the saved roster) had
        // just shown an update. Now the pull sees the same peers the check does.
        (async () => {
            try {
                const merged = new Map();
                try { for (const d of (assetDiscovery.discovered() || [])) { if (d && d.url) { const u = String(d.url).replace(/\/+$/, ""); merged.set(u, { url: u, caps: d.caps || {} }); } } } catch {}
                try { for (const u of (assetSync.loadPeers() || [])) { const b = String(u).replace(/^https?:\/\//, "").replace(/\/+$/, ""); const full = /^https?:/.test(u) ? String(u).replace(/\/+$/, "") : ("http://" + b); if (!merged.has(full)) merged.set(full, { url: full, caps: {} }); } } catch {}
                const list = Array.from(merged.values());
                // probe live version per peer (auth-public /package/info), so caps.version is fresh even
                // when the beacon is stale or absent.
                await Promise.all(list.map(async (p) => {
                    try {
                        const r = await fetch(p.url + "/package/info", { signal: AbortSignal.timeout(4000) });
                        if (r.ok) { const j = await r.json(); if (j && j.version) { p.caps = p.caps || {}; p.caps.version = (String(j.version).match(/(\d+)/) || [])[1] | 0; } }
                    } catch {}
                }));
                const r = await sysadminBridge.pullNewestPeer(list, { force: true });
                sendJson(r);
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        })();
        return;
    }
    return NEXT;
};
