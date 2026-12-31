// WebGLEngine/ai-bridge/routes/assets.js -- 2026-12-30 -- /assets ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 4 places, so there are 4 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { __dirname, _bestHost, _DELEGATE_PREFIXES, _dirStats, _ensureSquad, _freeBytesAt, _isTrustedReq, _moveDirContents, _probeGpu, _selfCaps, _selfId, _selfLanIps, applyDiscovery, assetDiscovery, assetHeights, assetIngest, assetLibraryBridge, assetMigrate, assetSync, ENGINE_ROOT, externalAssetsDir, fs, haBridge, kaggleBridge, live, mdns, mpAiBrain, mpChess, mpOgre, os, path, peerIdentity, players, PORT, promoteAssetToAvatar, pushPsLog, readVbConfig, sampleCpuPct, sendFile, sendJson, sharedOgre, sheetsBridge, syncRoot, updateManifest, vmBridge, writeVbConfig }) {

    // v603 — one-tap setup for the HA info panel:
    //   POST /ha/config {url, token[, motionEntities]}  write creds (live + ha.config.json)
    //   POST /setup/install {package}                   npm-install an allowlisted optional dep
    {
        const sp = req.url.split("?")[0];
        const readJson = (cb) => {
            let b = "";
            // v628 — cap was 16KB, which silently 413'd any large POST with an
            // EMPTY body (no JSON), so the client's r.json() threw "Unexpected
            // end of JSON input". The Kaggle image→3D submit embeds a base64
            // image (a 365KB jpg ≈ 485KB base64), far over 16KB — that's the
            // failure the user hit. Raised to 32MB to accept input images, and
            // the overflow now returns a parseable JSON error instead of nothing.
            const MAX_BODY = 32 * 1024 * 1024;
            let aborted = false;
            req.on("data", c => { b += c; if (b.length > MAX_BODY) { aborted = true; res.writeHead(413, { "Content-Type": "application/json" }); res.end('{"ok":false,"error":"payload_too_large"}'); req.destroy(); } });
            req.on("end", () => { if (aborted) return; let d = {}; try { d = JSON.parse(b || "{}"); } catch { res.writeHead(400, { "Content-Type": "application/json" }); res.end('{"ok":false,"error":"invalid_json"}'); return; } cb(d); });
            req.on("error", () => { if (!aborted) { res.writeHead(500, { "Content-Type": "application/json" }); res.end('{"ok":false,"error":"request_error"}'); } });
        };
        const ok = (v) => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(v)); };
        const fail = (e) => { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String((e && e.message) || e) })); };
        const reply = (pr) => Promise.resolve(pr).then(ok).catch(fail);   // v609 — local promise -> response helper

        // v3006 -- A CALL THAT PROVES ITSELF. /ha/call reports whether HOME ASSISTANT ACCEPTED the request;
        // this reports whether the ENTITY MOVED. Those are different facts and a panel built on the first one
        // reports success while nothing in the house changed.
        if (req.method === "POST" && sp === "/ha/verified-call") {
            readJson(async (d) => {
                try {
                    const r = await haBridge.verifiedCall(d.domain, d.service, d.data || {},
                        { entityId: d.entityId, expect: d.expect === undefined ? null : d.expect, timeoutMs: d.timeoutMs });
                    sendJson(r);
                } catch (e) { fail(String((e && e.message) || e)); }
            });
            return;
        }

        if (req.method === "POST" && sp === "/ha/config") {
            readJson(async (d) => {
                try {
                    const r = haBridge.setConfig({ url: d.url, token: d.token, motionEntities: d.motionEntities });
                    if (!r.ok) return fail(r.error);
                    ok({ ok: true, status: await haBridge.status() });   // status never echoes the token
                } catch (e) { fail(e); }
            });
            return;
        }
        if (req.method === "POST" && sp === "/setup/install") {
            readJson((d) => {
                const ALLOW = ["bonjour-service", "openrgb-sdk"];     // fixed list — no arbitrary packages
                const pkg = String(d.package || "");
                if (!ALLOW.includes(pkg)) { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "package not allowed" })); return; }
                const { exec } = require("child_process");
                exec("npm install " + pkg, { cwd: __dirname, timeout: 180000, windowsHide: true }, (err, so, se) => {
                    if (err) return ok({ ok: false, package: pkg, error: String(err.message || err), output: String(se || so || "").slice(-800) });
                    if (pkg === "bonjour-service") { try { mdns.start(); } catch (e) {} }   // re-init discovery now that the dep exists
                    ok({ ok: true, package: pkg, output: String(so || "").slice(-400) });
                });
            });
            return;
        }

        // v608 — Kaggle bridge: submit notebooks, poll status, download outputs.
        if (req.method === "GET"  && sp === "/kaggle/status")    { reply(kaggleBridge.status()); return; }
        // v798 — Google Sheets bridge: full read/write/append via service-account.
        if (req.method === "GET"  && sp === "/sheets/status") { reply(sheetsBridge.status()); return; }
        if (req.method === "POST" && sp === "/sheets/config") { readJson(d => reply(Promise.resolve(sheetsBridge.setConfig(d)))); return; }
        // v1523 — VMware VM power control (vmrun). Start / stop / restart the Home Assistant VM.
        if (req.method === "GET"  && sp === "/vm/status")  { reply(vmBridge.status(new URL(req.url, "http://x").searchParams.get("vmx"), true)); return; }   // v1585 — probeGuest=true: include readiness phase
        if (req.method === "GET"  && sp === "/vm/list")    { reply(vmBridge.list()); return; }
        if (req.method === "GET"  && sp === "/vm/images")  { reply(Promise.resolve({ ok: true, images: vmBridge.listConfigured() })); return; }   // v1533 — named multi-image list (HA, Bliss Android, ...)
        if (req.method === "GET"  && sp === "/vm/discover") { reply(vmBridge.discover()); return; }   // v1559 — scan VMware's preferences.ini / favorites.vmls / vmrun list for .vmx paths
        if (req.method === "GET"  && sp === "/vm/config")  { reply(Promise.resolve(vmBridge.getConfig())); return; }
        if (req.method === "POST" && sp === "/vm/config")  { readJson(d => reply(Promise.resolve(vmBridge.setConfig(d)))); return; }
        if (req.method === "POST" && sp === "/vm/start")   { readJson(d => reply(vmBridge.start(d && d.vmx, d && d.gui))); return; }
        if (req.method === "POST" && sp === "/vm/stop")    { readJson(d => reply(vmBridge.stop(d && d.vmx, d && d.mode))); return; }
        if (req.method === "POST" && sp === "/vm/reset")   { readJson(d => reply(vmBridge.reset(d && d.vmx, d && d.mode))); return; }
        if (req.method === "POST" && sp === "/vm/restart") { readJson(d => reply(vmBridge.restart(d && d.vmx, d && d.mode))); return; }
        if (req.method === "GET"  && sp === "/sheets/read") {
            const u = new URL(req.url, "http://x");
            const id = u.searchParams.get("id");
            const range = u.searchParams.get("range");
            reply(sheetsBridge.read(id, range));
            return;
        }
        if (req.method === "POST" && sp === "/sheets/write") {
            readJson(d => reply(sheetsBridge.write(d.spreadsheetId, d.range, d.values, d.valueInputOption)));
            return;
        }
        if (req.method === "POST" && sp === "/sheets/append") {
            readJson(d => reply(sheetsBridge.append(d.spreadsheetId, d.range, d.values, d.valueInputOption)));
            return;
        }
        // v1433 — peer-to-peer asset sync. Assets root = external dir if set, else in-tree GPU_Assets.
        {
            const _syncRoot = () => (externalAssetsDir() || path.join(ENGINE_ROOT, "GPU_Assets"));
            const _rescan = (r) => { try { assetLibraryBridge.scanKaggleDir(_syncRoot()); } catch {} return r; };   // index newly-pulled models
            // hashDedup: ?hash=1/0 overrides the saved setting for this call
            const _hashOpt = (u) => { const q = u.searchParams.get("hash"); return q == null ? assetSync.getSettings().hashDedup : q === "1"; };
            if (req.method === "GET" && sp === "/sync/manifest") { const u = new URL(req.url, "http://x"); const wantHash = u.searchParams.get("hash") === "1"; reply(wantHash ? assetSync.manifestAsync(_syncRoot(), true) : Promise.resolve(assetSync.manifest(_syncRoot(), false))); return; }
            // v1839 — delete propagation. /sync/delete is the PEER receiver (a peer tells us it deleted
            // a file; we remove our copy + tombstone it). /sync/delete-asset is what our own asset
            // viewers call to delete locally AND push the delete to every peer BEFORE the next sync,
            // so a discarded model can't be resurrected from a peer that still had it.
            if (req.method === "POST" && sp === "/sync/delete") { readJson(d => reply(Promise.resolve(assetSync.applyRemoteDelete(_syncRoot(), d && d.name)))); return; }
            if (req.method === "POST" && sp === "/sync/delete-asset") { readJson(d => { assetSync.deleteAsset(_syncRoot(), d && d.name).then(r => { try { assetLibraryBridge.scanKaggleDir(_syncRoot()); } catch {} reply(Promise.resolve(r)); }).catch(e => reply(Promise.resolve({ ok: false, error: String(e && e.message || e) }))); }); return; }
            // v1840 — ASSET EDIT LOCK. Lock/unlock the assets for a staged reorganize (delete/move/
            // rename), enforced one-box-at-a-time across the LAN via a lease. Peers hold sync while
            // locked; on unlock the editor's deletes/moves propagate as tombstones (merge semantics).
            if (req.method === "GET" && sp === "/sync/lock/status") { reply(Promise.resolve(assetSync.lockState())); return; }
            // peer receiver: another box tells us it locked / released.
            if (req.method === "POST" && sp === "/sync/lock/note") { readJson(d => reply(Promise.resolve(assetSync.noteRemoteLock(d && d.owner, d && d.ownerName, !!(d && d.released))))); return; }
            if (req.method === "POST" && sp === "/sync/lock") {
                if (!_isTrustedReq(req)) { reply(Promise.resolve({ ok: false, error: "trusted only" })); return; }
                const owner = _selfId(); const ownerName = (() => { try { return _selfLanIps()[0] || "this box"; } catch { return "this box"; } })();
                const r = assetSync.lockAcquire(_syncRoot(), owner, ownerName);
                if (!r.ok) { reply(Promise.resolve(r)); return; }
                // broadcast the lock to peers (best-effort). If a peer refuses (it holds the lock), roll back.
                (async () => {
                    let peers = assetSync.loadPeers();
                    try { if (assetSync.getSettings().discover) for (const d of assetDiscovery.discovered()) if (d && d.url && !peers.includes(d.url)) peers = peers.concat(d.url); } catch {}
                    const refused = [];
                    await Promise.all(peers.map(async (pu) => {
                        try { const res = await fetch(pu.replace(/\/+$/, "") + "/sync/lock/note", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ owner, ownerName }), signal: AbortSignal.timeout(6000) }); const j = await res.json().catch(() => ({})); if (j && j.ok === false) refused.push({ peer: pu, error: j.error }); } catch {}
                    }));
                    if (refused.length) { assetSync.lockRelease(_syncRoot()); reply(Promise.resolve({ ok: false, error: "another box is already editing assets", refused })); }
                    else reply(Promise.resolve(Object.assign(r, { peers: peers.length })));
                })();
                return;
            }
            if (req.method === "POST" && sp === "/sync/unlock") {
                if (!_isTrustedReq(req)) { reply(Promise.resolve({ ok: false, error: "trusted only" })); return; }
                const rel = assetSync.lockRelease(_syncRoot());
                if (!rel.ok) { reply(Promise.resolve(rel)); return; }
                (async () => {
                    const owner = _selfId();
                    let peers = assetSync.loadPeers();
                    try { if (assetSync.getSettings().discover) for (const d of assetDiscovery.discovered()) if (d && d.url && !peers.includes(d.url)) peers = peers.concat(d.url); } catch {}
                    // 1) push each removed/moved-away file as a delete so peers drop their copies.
                    for (const name of rel.removed) { try { await assetSync.deleteAsset(_syncRoot(), name); } catch {} }
                    // 2) release the lock everywhere so peers resume sync (adds flow out normally after).
                    await Promise.all(peers.map(async (pu) => { try { await fetch(pu.replace(/\/+$/, "") + "/sync/lock/note", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ owner, released: true }), signal: AbortSignal.timeout(6000) }); } catch {} }));
                    try { assetLibraryBridge.scanKaggleDir(_syncRoot()); } catch {}
                    reply(Promise.resolve({ ok: true, removed: rel.removed, propagated: rel.removed.length, peers: peers.length }));
                })();
                return;
            }
            if (req.method === "GET" && sp === "/sync/status")   { reply(Promise.resolve().then(() => assetSync.status(_syncRoot(), PORT))); return; }
            // v3036 -- WHY DID /sync/status TIME OUT? status() calls listModels(root), which walks the asset
            // tree synchronously on this thread, uncached, on every single hit -- and peerRadar and settingsHub
            // both poll it. This route times that exact walk with the exact same function and reports where the
            // milliseconds went. It also reports WHICH root was walked, because the two branches of _syncRoot()
            // are very different machines: an external assets folder can live on a cloud-synced drive, and the
            // GPU_Assets default cannot.
            // v3037 -- BACKLOG.md is the real record and until now it was only readable by opening the file.
            // It is ~2 MB, so the browser never gets the whole thing: the server splits on the "## vNNNN"
            // headings and serves a LIST or ONE ENTRY. Read-only, no query reaches the filesystem -- the
            // version is matched against the parsed heading set, never used to build a path.
            if (req.method === "GET" && sp === "/changelog") {
                reply(Promise.resolve().then(() => {
                    const u = new URL(req.url, "http://x");
                    let text = "";
                    try { text = require("fs").readFileSync(require("path").join(ENGINE_ROOT, "..", "BACKLOG.md"), "utf8"); }
                    catch (e) { return { ok: false, error: "BACKLOG.md not readable beside the engine: " + (e && e.message) }; }
                    const parts = text.split(/^## /m).filter(Boolean);
                    const entries = parts.map((p) => {
                        const nl = p.indexOf("\n");
                        const head = (nl < 0 ? p : p.slice(0, nl)).trim();
                        return { version: (head.match(/^v\d+/) || [null])[0], title: head, body: nl < 0 ? "" : p.slice(nl + 1), chars: p.length };
                    }).filter((e) => e.version);
                    if (u.searchParams.get("list") === "1") {
                        return { ok: true, count: entries.length, entries: entries.map((e) => ({ version: e.version, title: e.title, chars: e.chars })) };
                    }
                    const want = u.searchParams.get("version");
                    const hit = want ? entries.find((e) => e.version === want) : entries[0];
                    if (!hit) return { ok: false, error: "no entry for " + want + " -- ask /changelog?list=1 for the versions that exist" };
                    return { ok: true, version: hit.version, title: hit.title, body: hit.body, newest: entries[0].version };
                }));
                return;
            }
            if (req.method === "GET" && sp === "/sync/walk-probe") {
                reply(Promise.resolve().then(() => {
                    const ext = externalAssetsDir();
                    return Object.assign({ rootSource: ext ? "externalAssetsDir" : "default GPU_Assets" }, assetSync.walkProbe(_syncRoot()));
                }));
                return;
            }
            if (req.method === "GET" && sp === "/sync/progress") { reply(Promise.resolve({ ok: true, progress: assetSync.progress(), lastAuto: assetSync.lastAuto(), lastBest: assetSync.lastBest() })); return; }
            if (req.method === "GET" && sp === "/sync/load") {
                // this machine's busyness for idle-aware peer selection. Double-sample CPU
                // (~220ms) so we report a real instantaneous delta regardless of other callers.
                sampleCpuPct();
                reply(new Promise(res => setTimeout(() => { const c = sampleCpuPct(); const pg = assetSync.progress(); res({ ok: true, cpuPct: c.utilPct, cores: c.cores, pulling: !!(pg && pg.active) }); }, 220)));
                return;
            }
            if (req.method === "GET" && sp === "/sync/pull-best") {
                const u = new URL(req.url, "http://x");
                const set = assetSync.getSettings();
                const wp = u.searchParams.get("wait");
                const waitMin = (wp != null) ? Math.max(0, Math.min(120, parseInt(wp, 10) || 0)) : set.syncWaitMin;
                let cands = assetSync.loadPeers();
                try { if (set.discover) for (const d of assetDiscovery.discovered()) if (d && d.url && !cands.includes(d.url)) cands = cands.concat(d.url); } catch {}
                // fire-and-forget — the wait can be up to 2h; progress comes from /sync/progress.
                assetSync.pullBest(_syncRoot(), { hashDedup: set.hashDedup }, cands, PORT, waitMin).catch(() => {});
                reply(Promise.resolve({ ok: true, started: true, candidates: cands.length, waitMin }));
                return;
            }
            // v1466 — one-call snapshot for the SweK Network Activity panel:
            // the gen/kaggle job queue, peer sync, and asset-ingest (zip extraction).
            if (req.method === "GET" && sp === "/activity") {
                const q = { queued: 0, running: 0, done: 0 };
                for (const j of live.genQueue.jobs) { if (j.status === "running") q.running++; else if (j.status === "done") q.done++; else q.queued++; }
                let ing = { watchDownloads: false, log: [] }; try { ing = assetIngest.status(); } catch {}
                const recent = (ing.log || []).slice(0, 8);
                const ingBusy = !!(recent.length && (Date.now() - (recent[0].t || 0) < 5000));
                let syn = {}; try { syn = assetSync.status(_syncRoot(), PORT); } catch {}
                reply(Promise.resolve({ ok: true,
                    queue: q,
                    ingest: { watching: !!ing.watchDownloads, recent, busy: ingBusy },
                    sync: { peers: (syn.peers || []).length, localCount: syn.localCount || 0, lastAuto: syn.lastAuto || 0, progress: assetSync.progress() },
                }));
                return;
            }
            if (req.method === "GET" && sp === "/sync/discovered") { reply(Promise.resolve({ ok: true, discovered: assetDiscovery.discovered() })); return; }
            if (req.method === "GET" && sp === "/sync/caps")       { reply(new Promise(res => _selfCaps(c => res({ ok: true, caps: Object.assign({ url: assetSync.selfUrl(PORT) }, c) })))); return; }
            if (req.method === "GET" && sp === "/sync/best")       { reply(new Promise(res => _bestHost(res))); return; }
            // v1461 — Phase 2: distributed enemy-AI worker protocol.
            if (req.method === "POST" && sp === "/mp/ai/register")  { readJson(d => { mpAiBrain.registerWorker(d || {}); reply(Promise.resolve({ ok: true, workers: mpAiBrain.liveWorkers().length })); }); return; }
            if (req.method === "POST" && sp === "/mp/ai/intent")    { readJson(d => { d = d || {}; mpAiBrain.recordIntent(d.enemyId, d.intent, d.worker); reply(Promise.resolve({ ok: true })); }); return; }
            if (req.method === "GET"  && sp === "/mp/ai/workers")   { reply(Promise.resolve(Object.assign({ ok: true }, mpAiBrain.status()))); return; }
            if (req.method === "GET"  && sp === "/mp/ai/flow")      { reply(Promise.resolve(Object.assign({ ok: true }, mpAiBrain.flow()))); return; }
            // v1473 — chess r4: host-authoritative distributed chess rooms.
            if (req.method === "POST" && sp === "/mp/chess/join")  { readJson(d => { d = d || {}; reply(mpChess.join(String(d.room || "main"), String(d.token || ""), d.side).catch(e => ({ ok: false, error: String((e && e.message) || e) }))); }); return; }
            if (req.method === "POST" && sp === "/mp/chess/move")  { readJson(d => { d = d || {}; reply(mpChess.move(String(d.room || "main"), String(d.token || ""), { from: +d.from, to: +d.to, promo: d.promo }).catch(e => ({ ok: false, error: String((e && e.message) || e) }))); }); return; }
            if (req.method === "POST" && sp === "/mp/chess/leave") { readJson(d => { d = d || {}; reply(mpChess.leave(String(d.room || "main"), String(d.token || "")).catch(e => ({ ok: false, error: String((e && e.message) || e) }))); }); return; }
            if (req.method === "POST" && sp === "/mp/chess/reset") { readJson(d => { d = d || {}; reply(mpChess.reset(String(d.room || "main")).catch(e => ({ ok: false, error: String((e && e.message) || e) }))); }); return; }
            if (req.method === "GET"  && sp === "/mp/chess/state") { const u = new URL(req.url, "http://x"); reply(mpChess.state(String(u.searchParams.get("room") || "main")).catch(e => ({ ok: false, error: String((e && e.message) || e) }))); return; }
            if (req.method === "GET"  && sp === "/mp/chess/list")  { reply(Promise.resolve({ ok: true, rooms: mpChess.list() })); return; }
            if (req.method === "POST" && sp === "/mp/ogre/join")     { readJson(d => { d = d || {}; reply(Promise.resolve(mpOgre.join(String(d.room || "main"), String(d.token || ""), d.role))); }); return; }
            if (req.method === "POST" && sp === "/mp/ogre/publish")  { readJson(d => { d = d || {}; reply(Promise.resolve(mpOgre.publish(String(d.room || "main"), String(d.token || ""), d.state))); }); return; }
            if (req.method === "POST" && sp === "/mp/ogre/command")  { readJson(d => { d = d || {}; reply(Promise.resolve(mpOgre.command(String(d.room || "main"), String(d.token || ""), d.order || d.command))); }); return; }
            if (req.method === "POST" && sp === "/mp/ogre/leave")    { readJson(d => { d = d || {}; reply(Promise.resolve(mpOgre.leave(String(d.room || "main"), String(d.token || "")))); }); return; }
            if (req.method === "POST" && sp === "/mp/ogre/reset")    { readJson(d => { d = d || {}; reply(Promise.resolve(mpOgre.reset(String(d.room || "main")))); }); return; }
            if (req.method === "GET"  && sp === "/mp/ogre/state")    { const u = new URL(req.url, "http://x"); reply(Promise.resolve(mpOgre.getState(String(u.searchParams.get("room") || "main"), u.searchParams.get("token") || ""))); return; }
            if (req.method === "GET"  && sp === "/mp/ogre/commands") { const u = new URL(req.url, "http://x"); reply(Promise.resolve(mpOgre.drainCommands(String(u.searchParams.get("room") || "main"), String(u.searchParams.get("token") || "")))); return; }
            if (req.method === "GET"  && sp === "/mp/ogre/list")     { reply(Promise.resolve({ ok: true, rooms: mpOgre.list() })); return; }
            if (req.method === "GET"  && sp === "/mp/ai/assignments") {
                const u = new URL(req.url, "http://x"); const worker = (u.searchParams.get("worker") || "").replace(/\/+$/, "");
                const roster = []; for (const [pid, p] of players.entries()) { if (p.pos && p.observerOnly !== true && p.alive !== false) roster.push({ id: pid, x: p.pos.x, z: p.pos.z }); }
                const nd = (x, z) => { let m = 1e9; for (const r of roster) { const d = Math.hypot(r.x - x, r.z - z); if (d < m) m = d; } return m; };
                let enemies = [], king = null; _ensureSquad();
                if (sharedOgre.active) {
                    king = { x: sharedOgre.pos.x, z: sharedOgre.pos.z };
                    enemies.push({ id: "ogre0", role: "king", x: king.x, z: king.z, dist: nd(king.x, king.z) });
                    for (const g of live._squad) enemies.push({ id: g.id, role: "grunt", x: g.x, z: g.z, dist: nd(g.x, g.z) });
                }
                const map = mpAiBrain.assignBrains(enemies, { smartN: 2 });
                mpAiBrain.noteAssignments(map);
                const mine = enemies.filter(e => map[e.id] === worker);
                reply(Promise.resolve({ ok: true, enemies: mine, players: roster, king, squad: live._squad.map(g => ({ id: g.id, x: g.x, z: g.z })) }));
                return;
            }
            if (req.method === "GET" && sp === "/sync/peers")    {
                // v1846 — annotate each saved peer URL with the identity id we know for it (if any), so the
                // UI can dedup multiple IPs of the SAME machine into one row (id = sha256(secret)[:16],
                // stable across IP changes). Falls back to just the URL when the id isn't known yet.
                const peers = assetSync.loadPeers().map((u) => {
                    let id = "", name = "";
                    try { const r = peerIdentity.regByUrl(u); if (r) { id = r.id || ""; name = r.name || ""; } } catch {}
                    return { url: u, id, name };
                });
                reply(Promise.resolve({ ok: true, peers }));
                return;
            }
            if (req.method === "GET" && sp === "/sync/settings") { reply(Promise.resolve({ ok: true, settings: assetSync.getSettings() })); return; }
            if (req.method === "POST" && sp === "/sync/settings"){ readJson(d => reply(Promise.resolve((() => { const r = assetSync.setSettings(d || {}); applyDiscovery(); return { ok: true, settings: r }; })()))); return; }
            if (req.method === "GET" && sp === "/sync/pull") {
                const u = new URL(req.url, "http://x"); const peer = u.searchParams.get("peer");
                reply(assetSync.pull(peer, _syncRoot(), { overwriteDiff: u.searchParams.get("overwrite") === "1", hashDedup: _hashOpt(u) }).then(_rescan)); return;
            }
            if (req.method === "GET" && sp === "/sync/mirror") {
                const u = new URL(req.url, "http://x"); const peer = u.searchParams.get("peer");
                reply(assetSync.mirror(peer, _syncRoot(), assetSync.selfUrl(PORT), { overwriteDiff: u.searchParams.get("overwrite") === "1", hashDedup: _hashOpt(u) }).then(_rescan)); return;
            }
            if (req.method === "GET" && sp === "/sync/now") {
                const u = new URL(req.url, "http://x");
                reply(assetSync.syncAll(_syncRoot(), assetSync.selfUrl(PORT), { hashDedup: _hashOpt(u) }).then(_rescan)); return;
            }
            if (req.method === "POST" && sp === "/sync/peers/add") {
                // v2545 -- THE ADD DIALS NOW. addPeer only ever validated the STRING: it returned {ok:true} for
                // any plausible address whether or not anything answered. A machine sat at the far end of a
                // tailnet for two weeks and never linked, and this button said "ok" the whole time.
                // A CONTROL THAT CANNOT FAIL IS DECORATION -- and an "ok" that never checked is worse than
                // silence: it is a wrong answer with a green light on it.
                //
                // It dials /sync/load because THAT IS WHAT THE REAL PROBE DIALS (assetSync.loadProbe). My first
                // draft invented "/ping", which does not exist -- the only match in this file was my own line.
                //
                // The add still SUCCEEDS when the probe fails: saving an unreachable peer is legitimate (bring
                // the laptop home and it links). NOT SAYING SO is not.
                readJson((d) => reply((async () => {
                    const url = String((d && d.url) || "").replace(/\/+$/, "");
                    const peers = assetSync.addPeer(url);
                    const saved = Array.isArray(peers) && peers.some((p) => String(p) === url);
                    if (!saved) return { ok: false, peers, saved: false, reachable: false,
                        detail: "address rejected -- not a LAN or tailnet peer. Set SWEK_DEBUG_PEERS=1 to see why." };
                    let reachable = false, detail = "";
                    try {
                        const r = await fetch(url + "/sync/load", { signal: AbortSignal.timeout(3000) });   // 3s: a tailnet hop across the internet fits; a button that hangs 6s does not. My own freshMachine gate caught the 6s version.
                        reachable = !!r.ok;
                        if (!r.ok) detail = "answered HTTP " + r.status;
                    } catch (e) {
                        detail = (e && e.name === "TimeoutError")
                            ? "no answer in 3s -- is SweK running there, and is the tailnet up on BOTH boxes?"
                            : String((e && e.message) || "unreachable").slice(0, 90);
                    }
                    return { ok: true, peers, saved: true, reachable, detail,
                        note: reachable ? "" : "SAVED BUT NOT ANSWERING. The periodic sync will pick it up the moment it answers." };
                })()));
                return;
            }
            if (req.method === "POST" && sp === "/sync/peers/remove") { readJson(d => reply(Promise.resolve({ ok: true, peers: assetSync.removePeer(d && d.url) }))); return; }
            // v1438 — GPU compute host
            if (req.method === "GET" && sp === "/compute/caps") {
                reply(new Promise((rs) => _probeGpu((gpu) => rs({ ok: true, platform: process.platform, hostname: os.hostname(), cpuCores: (os.cpus() || []).length, gpu })))); return;
            }
            if (req.method === "GET" && sp === "/compute/status") {
                const set = assetSync.getSettings();
                const host = set.computeHost || "";
                if (!host) { reply(Promise.resolve({ ok: true, host: "", reachable: false, llmHost: set.llmHost || "" })); return; }
                const base = host.replace(/\/+$/, "");
                reply((async () => {
                    let reachable = false, hostModels = null, caps = null, error = null;
                    try { const j = await fetch(base + "/sync/status", { signal: AbortSignal.timeout(8000) }).then(r => r.json()); reachable = true; hostModels = j && j.localCount; } catch (e) { error = e && e.message; }
                    if (reachable) { try { caps = await fetch(base + "/compute/caps", { signal: AbortSignal.timeout(8000) }).then(r => r.json()); } catch {} }
                    return { ok: true, host, reachable, hostModels, caps, llmHost: set.llmHost || "", error };
                })()); return;
            }
            if (req.method === "POST" && sp === "/compute/host") { readJson(d => reply(Promise.resolve({ ok: true, settings: assetSync.setSettings({ computeHost: (d && d.host) || "" }) }))); return; }
            if (req.method === "POST" && sp === "/compute/llm") { readJson(d => reply(Promise.resolve({ ok: true, settings: assetSync.setSettings({ llmHost: (d && d.host) || "" }) }))); return; }
            if (req.method === "GET" && sp === "/compute/routes") { reply(Promise.resolve({ ok: true, prefixes: _DELEGATE_PREFIXES })); return; }
        }
        // v799 — Universal Asset Library routes
        if (req.method === "GET" && sp === "/assets/status") { reply(Promise.resolve(assetLibraryBridge.status())); return; }
        // Two lists share this address. The engine's own, the model files in GPU_Assets/, is asked for with ?meshes=1 and
        // answered further down. Before that this one, the library's, answered for both, without the names and formats the
        // engine reads, so it took every model in the folder for missing.
        if (req.method === "GET" && sp === "/assets/list" && !/[?&]meshes=1(&|$)/.test(req.url)) {
            const u = new URL(req.url, "http://x");
            const filter = {
                source: u.searchParams.get("source") || undefined,
                type:   u.searchParams.get("type")   || undefined,
                tag:    u.searchParams.get("tag")    || undefined,
                loose:  u.searchParams.get("loose") === "1",
            };
            reply(Promise.resolve(assetLibraryBridge.list(filter)));
            return;
        }
        if (req.method === "GET" && sp === "/assets/get") {
            const u = new URL(req.url, "http://x");
            reply(Promise.resolve(assetLibraryBridge.get(u.searchParams.get("id"))));
            return;
        }
        // v811 — fetch sampled geometry (positions array) for thumbnail rendering
        if (req.method === "GET" && sp === "/assets/geom") {
            const u = new URL(req.url, "http://x");
            reply(Promise.resolve(assetLibraryBridge.getGeom(u.searchParams.get("id"))));
            return;
        }
        // v1843 — geomSample for a LOOSE GLB (extracted on demand with the same flattener). Powers
        // the point-cloud thumbnail for loose files shown by the "All files" view.
        if (req.method === "GET" && sp === "/assets/loose-geom") {
            const u = new URL(req.url, "http://x");
            reply(Promise.resolve(assetLibraryBridge.looseGeom(syncRoot(), u.searchParams.get("rel"))));
            return;
        }
        // v813 — regenerate geomSample for existing assets (one-time
        // migration after sampler upgrades). Optional ?type=mesh|splat filter.
        if (req.method === "POST" && sp === "/assets/regenerate-geom") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.regenerateGeomSamples(d || {}))));
            return;
        }
        if (req.method === "POST" && sp === "/assets/add") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.add(d))));
            return;
        }
        if (req.method === "POST" && sp === "/assets/remove") {
            readJson(d => {
                const id = d?.id || "";
                // v1842 — loose on-disk file (not a catalogued library asset): delete it by its
                // relative path, which tombstones + propagates to peers in one shot.
                if (String(id).startsWith("loose:")) {
                    const rel = String(id).slice("loose:".length);
                    assetSync.deleteAsset(syncRoot(), rel).then(r => { try { assetLibraryBridge.scanKaggleDir(syncRoot()); } catch {} reply(Promise.resolve(r)); }).catch(e => reply(Promise.resolve({ ok: false, error: String(e && e.message || e) })));
                    return;
                }
                const r = assetLibraryBridge.remove(id);
                // v1839 — propagate the delete: tombstone each removed file + push to peers BEFORE the
                // next sync, so a discarded asset can't be re-pulled from a peer that still has it.
                if (r && r.ok && Array.isArray(r.relFiles) && r.relFiles.length) {
                    try { assetSync.addTombstones(syncRoot(), r.relFiles); } catch {}
                    Promise.all(r.relFiles.map(rel => assetSync.deleteAsset(syncRoot(), rel).catch(() => {}))).catch(() => {});
                }
                reply(Promise.resolve(r));
            });
            return;
        }
        if (req.method === "POST" && sp === "/assets/rename") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.rename(d?.id, d?.name))));
            return;
        }
        // v1841 — move an asset into a subfolder (Tinder viewer). Old on-disk paths are tombstoned +
        // pushed to peers so they drop the old copies; the new paths sync out as normal adds.
        if (req.method === "POST" && sp === "/assets/move-folder") {
            readJson(d => {
                const id = d?.id || "";
                // v1842 — loose on-disk file: move it directly within the assets root + propagate.
                if (String(id).startsWith("loose:")) {
                    const rel = String(id).slice("loose:".length);
                    assetSync.moveLoose(syncRoot(), rel, d?.subfolder).then(r => { try { assetLibraryBridge.scanKaggleDir(syncRoot()); } catch {} reply(Promise.resolve(r)); }).catch(e => reply(Promise.resolve({ ok: false, error: String(e && e.message || e) })));
                    return;
                }
                const r = assetLibraryBridge.moveToFolder(id, d?.subfolder);
                if (r && r.ok && Array.isArray(r.oldRel) && r.oldRel.length) {
                    try { assetSync.addTombstones(syncRoot(), r.oldRel); } catch {}
                    Promise.all(r.oldRel.map(rel => assetSync.deleteAsset(syncRoot(), rel).catch(() => {}))).catch(() => {});
                }
                reply(Promise.resolve(r));
            });
            return;
        }
        if (req.method === "POST" && sp === "/assets/orient") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.orient(d?.id, d?.orientation))));
            return;
        }
        // v1337 — promote a generated mesh asset to the LIVE avatar (shared with the auto hook).
        if (req.method === "POST" && sp === "/assets/use-as-avatar") {
            readJson(d => reply(Promise.resolve(promoteAssetToAvatar(d?.id))));
            return;
        }
        // v802 — retroactive scan of the kaggle output directory
        if (req.method === "POST" && sp === "/assets/scan-kaggle") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.scanKaggleDir((d && d.dir) || externalAssetsDir() || undefined))));
            return;
        }
        // v1366 — asset ingest + Downloads watcher.
        if (sp === "/assets/ingest/status" && req.method === "GET") { reply(Promise.resolve(assetIngest.status())); return; }
        if (sp === "/assets/ingest/config" && req.method === "GET") { reply(Promise.resolve({ ok: true, config: assetIngest.getConfig() })); return; }
        if (sp === "/assets/ingest/config" && req.method === "POST") { readJson(d => reply(Promise.resolve({ ok: true, config: assetIngest.setConfig(d || {}) }))); return; }
        if (sp === "/assets/ingest/scan" && req.method === "POST") { reply(Promise.resolve(assetIngest.scanAndSort())); return; }
        if (sp === "/assets/ingest/import" && req.method === "POST") { reply(Promise.resolve(assetIngest.importFromDownloads())); return; }
        if (sp === "/assets/ingest/import-zips" && req.method === "POST") { const u = new URL(req.url, "http://x"); reply(Promise.resolve(assetIngest.importZipsFromDownloads({ force: u.searchParams.get("force") === "1" }))); return; }   // v1402 — detect+extract+sort kit zips (force re-imports)
        if (sp === "/assets/mods/list" && req.method === "GET") { reply(Promise.resolve(assetIngest.listMods())); return; }   // v2378 — whole-mod swipe view
        if (sp === "/assets/mods/delete" && req.method === "POST") { readJson(d => reply(Promise.resolve(assetIngest.deleteMod((d && d.name) || "")))); return; }   // v2378 — delete a whole mod set
        // v1371 — game ROLES: which library folders feed kaiju / dungeon / civ / NPC spawns.
        if (sp === "/assets/roles" && req.method === "GET") { const _r = assetIngest.getRoles(); const _m = {}; for (const _k in _r) { try { _m[_k] = assetIngest.listByRole(_k).models; } catch { _m[_k] = []; } } reply(Promise.resolve({ ok: true, roles: _r, summary: assetIngest.rolesSummary(), models: _m })); return; }
        if (sp === "/assets/roles" && req.method === "POST") { readJson(d => reply(Promise.resolve({ ok: true, config: assetIngest.setConfig({ roles: (d && d.roles) || {} }) }))); return; }
        if (sp === "/assets/roles/pick" && req.method === "GET") { let role = ""; try { role = new URL(req.url, "http://x").searchParams.get("role") || ""; } catch {} reply(Promise.resolve(assetIngest.pickForRole(role))); return; }
        // v1384 — per-model MOTION lookup (folder -> wheels/wings/tail) + the editable map.
        if (sp === "/assets/motion" && req.method === "GET") { let name = ""; try { name = new URL(req.url, "http://x").searchParams.get("name") || ""; } catch {} const folder = assetIngest.folderFor(name, assetIngest.getConfig().templates); reply(Promise.resolve({ ok: true, name, folder, motion: assetIngest.motionFor(folder) })); return; }
        if (sp === "/assets/motions" && req.method === "GET") { reply(Promise.resolve({ ok: true, motions: assetIngest.getMotions() })); return; }
        if (sp === "/assets/folder" && req.method === "GET") { let name = ""; try { name = new URL(req.url, "http://x").searchParams.get("name") || ""; } catch {} reply(Promise.resolve(assetIngest.listByFolder(name))); return; }
        if (sp === "/assets/motions" && req.method === "POST") { readJson(d => reply(Promise.resolve({ ok: true, config: assetIngest.setConfig({ motions: (d && d.motions) || {} }) }))); return; }
        // v1376 — HEIGHT normalisation: native (measured) + target (per role / asset / asset+role) -> spawn scale.
        if (sp === "/assets/heights" && req.method === "GET") { reply(Promise.resolve(Object.assign(assetHeights.status(), { config: assetHeights.getConfig() }))); return; }
        if (sp === "/assets/heights" && req.method === "POST") { readJson(d => { d = d || {}; if (d.roleTargets) for (const r in d.roleTargets) assetHeights.setRoleTarget(r, d.roleTargets[r]); if (d.asset) assetHeights.setAssetTarget(d.asset, d.target, d.role || null); reply(Promise.resolve(assetHeights.status())); }); return; }
        if (sp === "/assets/heights/measured" && req.method === "POST") { readJson(d => { const n = assetHeights.setMeasured((d && d.measured) || {}); reply(Promise.resolve({ ok: true, measured: n })); }); return; }
        if (sp === "/assets/heights/export" && req.method === "GET") { reply(Promise.resolve({ ok: true, export: assetHeights.exportJson() })); return; }
        // v978 — where the user's downloaded assets live (outside the engine folder).
        if (req.method === "GET" && sp === "/config/assets-dir") {
            reply(Promise.resolve({ ok: true, assetsDir: externalAssetsDir(),
                source: process.env.VOXEL_ASSETS_DIR ? "env" : (readVbConfig().assetsDir ? "config" : "default"),
                inTree: path.join(ENGINE_ROOT, "GPU_Assets") }));
            return;
        }
        if (req.method === "GET" && sp === "/config/assets-space") {
            const u = new URL(req.url, "http://x"); const dest = String(u.searchParams.get("dir") || "").trim();
            const oldDir = externalAssetsDir() || path.join(ENGINE_ROOT, "GPU_Assets");
            const cur = _dirStats(oldDir);
            let destFree = -1; if (dest) { try { destFree = _freeBytesAt(fs.existsSync(dest) ? dest : path.dirname(dest)); } catch {} }
            reply(Promise.resolve({ ok: true, currentDir: oldDir, currentBytes: cur.bytes, currentFiles: cur.files, destDir: dest, destFreeBytes: destFree, fits: (dest && destFree >= 0) ? (destFree >= cur.bytes * 1.03) : null }));
            return;
        }
        if (req.method === "POST" && sp === "/config/assets-dir") {
            readJson(d => {
                const newDir = String((d && d.dir) || "").trim();
                const wantMove = !!(d && d.move);
                const mkSubs = () => { const created = []; const base = externalAssetsDir(); if (base) { for (const sub of ["pipboy", "Your_Avatars", "characters", "city", "medieval", "nature", "screen", "video"]) { try { const p = path.join(base, sub); if (!fs.existsSync(p)) { fs.mkdirSync(p, { recursive: true }); created.push(sub); } } catch {} } } return created; };
                // v1554 — optional MOVE: pre-flight disk-space check, then relocate the current
                // assets folder's contents into the new folder before repointing the config.
                if (wantMove && newDir) {
                    const oldDir = externalAssetsDir() || path.join(ENGINE_ROOT, "GPU_Assets");
                    if (path.resolve(newDir) === path.resolve(oldDir)) { reply(Promise.resolve({ ok: false, error: "the new folder is the same as the current one" })); return; }
                    // v1588 — refuse to move a folder into its own child (or a child into its parent).
                    // If the current dir is e.g. /Users/me and the new one is /Users/me/GPU_Assets,
                    // moving "everything" would try to drag the whole parent (your HOME folder) into the
                    // subfolder. Set the new dir without Move and relocate the asset files yourself instead.
                    { const _ro = path.resolve(oldDir) + path.sep, _rn = path.resolve(newDir) + path.sep;
                      if (_rn.startsWith(_ro) || _ro.startsWith(_rn)) { reply(Promise.resolve({ ok: false, error: "the new folder is inside the current one (or vice-versa) - a move would pull the whole parent into a subfolder. Save the new path WITHOUT Move, then relocate just the asset files." })); return; } }
                    try { fs.mkdirSync(newDir, { recursive: true }); } catch (e) { reply(Promise.resolve({ ok: false, error: "can't create destination: " + ((e && e.message) || e) })); return; }
                    const cur = _dirStats(oldDir);
                    const free = _freeBytesAt(newDir);
                    if (free >= 0 && free < cur.bytes * 1.03) { reply(Promise.resolve({ ok: false, error: "not enough free space at the destination", neededBytes: cur.bytes, freeBytes: free, files: cur.files })); return; }
                    const mv = _moveDirContents(oldDir, newDir);
                    const c = readVbConfig(); c.assetsDir = newDir; const saved = writeVbConfig(c);
                    const created = mkSubs();
                    reply(Promise.resolve({ ok: saved && mv.errors.length === 0, assetsDir: externalAssetsDir(), moved: mv.moved, moveErrors: mv.errors, bytes: cur.bytes, files: cur.files, from: oldDir, created, note: process.env.VOXEL_ASSETS_DIR ? "VOXEL_ASSETS_DIR env is set and overrides this" : (mv.errors.length ? (mv.errors.length + " item(s) failed to move") : undefined) }));
                    return;
                }
                const c = readVbConfig(); c.assetsDir = newDir; const saved = writeVbConfig(c);
                const created = mkSubs();
                reply(Promise.resolve({ ok: saved, assetsDir: externalAssetsDir(), created, note: process.env.VOXEL_ASSETS_DIR ? "VOXEL_ASSETS_DIR env is set and overrides this" : undefined }));
            });
            return;
        }
        // v1556 — first-boot migration of a PRIOR version's user-added assets into this build.
        // The boot page (index.html / server.html), once fully loaded, calls /check; if pending
        // it shows a progress bar, POSTs /start, and polls /progress (same shape as peer sync).
        // /dismiss lets the user skip it for this version. Move semantics; skipped when an
        // external assets dir is set. start/dismiss are gated like other local config actions.
        if (req.method === "GET" && sp === "/assets/migrate/check") { reply(Promise.resolve(assetMigrate.check())); return; }
        if (req.method === "GET" && sp === "/assets/migrate/progress") { reply(Promise.resolve(Object.assign({ ok: true }, assetMigrate.progress()))); return; }
        if (req.method === "POST" && sp === "/assets/migrate/start") { if (!(_isTrustedReq(req))) { reply(Promise.resolve({ ok: false, error: "local only" })); return; } reply(Promise.resolve(assetMigrate.start())); return; }
        if (req.method === "POST" && sp === "/assets/migrate/dismiss") { if (!(_isTrustedReq(req))) { reply(Promise.resolve({ ok: false, error: "local only" })); return; } reply(Promise.resolve(assetMigrate.dismiss())); return; }
        // v1163 — list .glb/.gltf in a GPU_Assets subfolder, external dir first
        // (user models win), then in-tree. Powers the folder-driven pip-boy picker.
        // v1522 — raw GLB-by-id for a library mesh asset, so the stage (avatarStage.setAvatar
        // -> buildAvatarFrom fetches a URL) can load a "head"-tagged library asset WITHOUT
        // copying it into GPU_Assets. Streams the on-disk GLB via sendFile (sets model/gltf-binary).
        if (req.method === "GET" && sp === "/assets/glb") {
            const id = String(new URL(req.url, "http://x").searchParams.get("id") || "");
            const info = id ? assetLibraryBridge.glbPath(id) : null;
            if (!info || !info.ok || !info.path) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: (info && info.error) || "not a glb asset" }));
                return;
            }
            try { sendFile(info.path, res, req.method, req); }
            catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: String((e && e.message) || e) }));
            }
            return;
        }
        if (req.method === "GET" && sp === "/assets/sub-glb") {
            const sub = String(new URL(req.url, "http://x").searchParams.get("sub") || "").replace(/[^A-Za-z0-9_-]/g, "");
            if (!sub) { reply(Promise.resolve({ ok: false, error: "sub required" })); return; }
            const dirs = []; try { const ext = externalAssetsDir(); if (ext) dirs.push(path.join(ext, sub)); } catch {}
            dirs.push(path.join(ENGINE_ROOT, "GPU_Assets", sub));
            const seen = new Map();
            for (const d of dirs) { try { for (const f of fs.readdirSync(d)) { if (/\.(glb|gltf)$/i.test(f) && !seen.has(f.toLowerCase())) seen.set(f.toLowerCase(), f); } } catch {} }
            reply(Promise.resolve({ ok: true, sub, dirs, files: [...seen.values()].sort() }));
            return;
        }
        // v1254 (#12) — list imported avatar rigs: .glb/.gltf in the assets ROOT
        // (external dir first, then in-tree GPU_Assets). import-glb writes here; powers
        // the control avatar picker. Returns servable /GPU_Assets/<name> + current avatar.
        if (req.method === "GET" && sp === "/avatar/imported") {
            const dirs = []; try { const ext = externalAssetsDir(); if (ext) dirs.push(ext); } catch {}
            dirs.push(path.join(ENGINE_ROOT, "GPU_Assets"));
            const seen = new Map();
            for (const d of dirs) { try { for (const f of fs.readdirSync(d)) { if (/\.(glb|gltf)$/i.test(f) && !seen.has(f.toLowerCase())) seen.set(f.toLowerCase(), f); } } catch {} }
            const files = [...seen.values()].sort().map(n => ({ name: n, url: "/GPU_Assets/" + n }));
            reply(Promise.resolve({ ok: true, files, current: live.currentAvatarUrl }));
            return;
        }
        // v1167 — list images in a GPU_Assets subfolder (external dir first), for
        // the pip-boy "Photos (folder)" slideshow. Files serve via /GPU_Assets/<sub>/<f>.
        if (req.method === "GET" && sp === "/assets/sub-img") {
            const sub = String(new URL(req.url, "http://x").searchParams.get("sub") || "").replace(/[^A-Za-z0-9_-]/g, "");
            if (!sub) { reply(Promise.resolve({ ok: false, error: "sub required" })); return; }
            const dirs = []; try { const ext = externalAssetsDir(); if (ext) dirs.push(path.join(ext, sub)); } catch {}
            dirs.push(path.join(ENGINE_ROOT, "GPU_Assets", sub));
            const seen = new Map();
            for (const d of dirs) { try { for (const f of fs.readdirSync(d)) { if (/\.(png|jpe?g|gif|webp|bmp)$/i.test(f) && !seen.has(f.toLowerCase())) seen.set(f.toLowerCase(), f); } } catch {} }
            reply(Promise.resolve({ ok: true, sub, files: [...seen.values()].sort() }));
            return;
        }
        // v1168 — list videos in a GPU_Assets subfolder (external dir first), for
        // the pip-boy "Video" screen mode. Files serve via /GPU_Assets/<sub>/<f>.
        if (req.method === "GET" && sp === "/assets/sub-vid") {
            const sub = String(new URL(req.url, "http://x").searchParams.get("sub") || "").replace(/[^A-Za-z0-9_-]/g, "");
            if (!sub) { reply(Promise.resolve({ ok: false, error: "sub required" })); return; }
            const dirs = []; try { const ext = externalAssetsDir(); if (ext) dirs.push(path.join(ext, sub)); } catch {}
            dirs.push(path.join(ENGINE_ROOT, "GPU_Assets", sub));
            const seen = new Map();
            for (const d of dirs) { try { for (const f of fs.readdirSync(d)) { if (/\.(mp4|webm|mov|m4v|ogv)$/i.test(f) && !seen.has(f.toLowerCase())) seen.set(f.toLowerCase(), f); } } catch {} }
            reply(Promise.resolve({ ok: true, sub, files: [...seen.values()].sort() }));
            return;
        }
        // v804 — add/remove a tag on an asset (or many, when called per id)
        if (req.method === "POST" && sp === "/assets/tag") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.tag(d?.id, d?.tag, d?.op || "add"))));
            return;
        }
        // v807 — set free-text notes/description
        if (req.method === "POST" && sp === "/assets/note") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.note(d?.id, d?.notes))));
            return;
        }
        // v816 — bind a rig asset to a splat asset (or pass rigId=null to clear)
        if (req.method === "POST" && sp === "/assets/bind-rig") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.bindRig(d?.splatId, d?.rigId ?? null))));
            return;
        }
        // v818 — bind an animation clip to a splat (requires rigId set first)
        if (req.method === "POST" && sp === "/assets/bind-clip") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.bindClip(d?.splatId, d?.clipId ?? null))));
            return;
        }
        // v807 — duplicate (clone) an asset
        if (req.method === "POST" && sp === "/assets/duplicate") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.duplicate(d?.id, d?.newName))));
            return;
        }
        // v807 — fetch + ingest from an arbitrary URL
        if (req.method === "POST" && sp === "/assets/import-url") {
            readJson(d => reply(assetLibraryBridge.importFromUrl(d?.url, d?.opts || {})));
            return;
        }
        // v808 — cache rendered thumbnail base64 in meta (silent — no SSE emit)
        if (req.method === "POST" && sp === "/assets/thumb") {
            readJson(d => reply(Promise.resolve(assetLibraryBridge.setThumb(d?.id, d?.thumbBase64))));
            return;
        }
        // v810 — bulk export selected assets as a ZIP. Returns binary
        // application/zip, not JSON.
        // v814 — switched to streaming (streamZipToResponse).
        // v815 — async + reads data files via fs.createReadStream.
        if (req.method === "POST" && sp === "/assets/export-zip") {
            readJson(d => {
                Promise.resolve(assetLibraryBridge.streamZipToResponse(res, d?.ids || []))
                    .catch(e => {
                        console.warn("[export-zip] stream error:", e?.message);
                        try { res.destroy(e); } catch {}
                    });
            });
            return;
        }
        // v801 — Server-Sent Events stream of asset library mutations
        if (req.method === "GET" && sp === "/assets/events") {
            res.writeHead(200, {
                "Content-Type":      "text/event-stream",
                "Cache-Control":     "no-cache, no-transform",
                "Connection":        "keep-alive",
                "X-Accel-Buffering": "no",          // disable nginx buffering if proxied
            });
            // Greet
            res.write(`data: ${JSON.stringify({ event: "hello", ts: Date.now() })}\n\n`);
            // Subscribe + write each event
            const unsubscribe = assetLibraryBridge.subscribe((payload) => {
                try { res.write(`data: ${JSON.stringify(payload)}\n\n`); } catch {}
            });
            // Heartbeat every 25s
            const hb = setInterval(() => {
                try { res.write(": ping\n\n"); } catch {}
            }, 25000);
            const cleanup = () => {
                clearInterval(hb);
                try { unsubscribe(); } catch {}
                try { res.end(); } catch {}
            };
            req.on("close", cleanup);
            req.on("error", cleanup);
            return;
        }
        if (req.method === "POST" && sp === "/kaggle/config")    { readJson(d => reply(Promise.resolve(kaggleBridge.setConfig(d)))); return; }
        if (req.method === "GET"  && sp === "/kaggle/templates") {
            // expose templates with their param schemas so the panel can render a form
            const list = [];
            try {
                const path = require("path"), fs = require("fs");
                for (const f of fs.readdirSync(path.join(__dirname, "kaggle_templates"))) {
                    if (!f.endsWith(".js")) continue;
                    try {
                        const t = require(path.join(__dirname, "kaggle_templates", f));
                        list.push({ id: t.id, label: t.label, gpu: t.gpu, inputKind: t.inputKind || "image", paramsSchema: t.paramsSchema || [] });
                    } catch (e) {}
                }
            } catch (e) {}
            res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ templates: list })); return;
        }
        if (req.method === "POST" && sp === "/kaggle/submit")    { readJson(d => reply(kaggleBridge.submit(d))); return; }
        if (req.method === "GET"  && sp === "/kaggle/jobs")      { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ jobs: kaggleBridge.listJobs() })); return; }
        if (req.method === "GET"  && sp === "/kaggle/job")       { const u = new URL(req.url, "http://x"); reply(kaggleBridge.kernelStatus(u.searchParams.get("slug"))); return; }
        if (req.method === "GET"  && sp === "/updates/check")    { const u = new URL(req.url, "http://x"); reply(updateManifest.checkUpdates(u.searchParams.get("force") === "1")); return; }
        if (req.method === "POST" && sp === "/updates/apply")    { let b = ""; req.on("data", c => { b += c; if (b.length > 512) req.destroy(); }); req.on("end", () => { let d = {}; try { d = JSON.parse(b || "{}"); } catch {} reply(updateManifest.applyUpdate((d || {}).id)); }); return; }
        if (req.method === "GET"  && sp === "/kaggle/log")       { const u = new URL(req.url, "http://x"); reply(kaggleBridge.fetchLog(u.searchParams.get("slug"))); return; }
        if (req.method === "POST" && sp === "/kaggle/download")  { readJson(d => reply(kaggleBridge.downloadOutput(d.slug))); return; }
        if (req.method === "POST" && sp === "/kaggle/install")   {
            // pip install kaggle — own allowlisted route (output streams to PS Console).
            const { spawn } = require("child_process");
            const py = process.platform === "win32" ? "python" : "python3";
            const child = spawn(py, ["-m", "pip", "install", "--upgrade", "kaggle"], { stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
            const pump = (s) => { let b = ""; return (c) => { b += c.toString("utf8"); let i; while ((i = b.indexOf("\n")) !== -1) { const ln = b.slice(0, i).replace(/\r$/, ""); b = b.slice(i + 1); if (ln) pushPsLog(s, ln, "install"); } }; };
            child.stdout.on("data", pump("stdout")); child.stderr.on("data", pump("stderr"));
            child.on("exit", (code) => pushPsLog("system", `[pip install kaggle exited code=${code}]`, "install"));
            child.on("error", (e) => pushPsLog("system", `[pip install kaggle error: ${e.message || e}]`, "install"));
            res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, note: "installing kaggle — watch the PS Console" }));
            return;
        }
        // v696 — per-template Kaggle Dataset cache slugs. The user runs a
        // template once (full HF download), uploads the weights as a Kaggle
        // Dataset, then paste the slug here. submit() picks it up and
        // attaches the dataset to subsequent runs of that template, cutting
        // first-run 15-25min down to whatever it takes to mount the dataset
        // (typically 1-3 min).
        if (req.method === "GET" && sp === "/kaggle/datasets/cache") {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(kaggleBridge.getCachedDatasets()));
            return;
        }
        if (req.method === "POST" && sp === "/kaggle/datasets/cache") {
            readJson(d => reply(Promise.resolve(kaggleBridge.setCachedDataset(d || {}))));
            return;
        }
        // v699 — /sprite/generate-kaggle. Submits N z_image jobs with
        // {prompt, seed=base+i}, each tagged ["sprite", spriteName] so the
        // user (or a future auto-assemble flow) can tell which jobs belong
        // to which sprite. Returns the submitted slugs immediately;
        // first-run downloads still take 15-25 min per frame unless the
        // z_image template has a cached dataset configured (see v696 cache).
        if (req.method === "POST" && sp === "/sprite/generate-kaggle") {
            readJson(async (d) => {
                try {
                    const prompt = String(d?.prompt || "").trim();
                    if (!prompt) return reply(Promise.resolve({ ok: false, error: "prompt required" }));
                    const name = String(d?.name || "sprite").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
                    const frames = Math.max(1, Math.min(parseInt(d?.frames, 10) || 1, 16));
                    const baseSeed = parseInt(d?.seed, 10) || Math.floor(Math.random() * 100000);
                    const submits = [];
                    for (let i = 0; i < frames; i++) {
                        try {
                            const job = await kaggleBridge.submit({
                                template: "z_image",
                                params: {
                                    prompt,
                                    width:  parseInt(d?.width, 10)  || 512,
                                    height: parseInt(d?.height, 10) || 512,
                                    seed:   baseSeed + i,
                                    steps:  parseInt(d?.steps, 10) || undefined,
                                    tags:   ["sprite", `frame:${name}:${i}`],
                                    note:   `auto-gen sprite "${name}" frame ${i+1}/${frames}`,
                                },
                                title: `sprite-${name}-${i+1}of${frames}`,
                            });
                            submits.push({ ok: true, frame: i, slug: job.slug, url: job.url });
                        } catch (e) {
                            submits.push({ ok: false, frame: i, error: String(e.message || e) });
                        }
                    }
                    reply(Promise.resolve({ ok: true, name, frames, baseSeed, submits }));
                } catch (e) {
                    reply(Promise.resolve({ ok: false, error: String(e.message || e) }));
                }
            });
            return;
        }
        // v700 — /sprite/assemble-kaggle. Downloads each completed Kaggle
        // slug to a PER-SLUG tmp dir (so multiple output.png files don't
        // clobber each other in GPU_Assets/), reads the PNG bytes, returns
        // them as base64 data URLs. The client registers via the existing
        // registerFramesFromDataUrls helper.
        //
        // Body: { name, slugs: [...] }
        // Response: { ok, name, frames: [data_url, ...], errors: [...] }
        //
        // Why not GPU_Assets/: each z_image job writes output.png, so two
        // jobs landing in the same dir = collision. Per-slug subdirs sidestep
        // this entirely + the tmp gets cleaned up after read.
        if (req.method === "POST" && sp === "/sprite/assemble-kaggle") {
            readJson(async (d) => {
                try {
                    const name = String(d?.name || "sprite").replace(/[^a-zA-Z0-9_-]/g, "_");
                    const slugs = Array.isArray(d?.slugs) ? d.slugs : [];
                    if (!slugs.length) return reply(Promise.resolve({ ok: false, error: "slugs required" }));
                    const fs   = require("fs");
                    const os   = require("os");
                    const pjoin = require("path").join;
                    const frames = [];
                    const errors = [];
                    for (let i = 0; i < slugs.length; i++) {
                        const slug = String(slugs[i] || "");
                        if (!slug) { errors.push({ frame: i, error: "empty slug" }); continue; }
                        const tmpDir = pjoin(os.tmpdir(), `sprite-assemble-${name}-${i}-${Date.now()}`);
                        try {
                            fs.mkdirSync(tmpDir, { recursive: true });
                            // Reuse the bridge's existing kaggle CLI runner via raw spawn
                            // (downloadOutput would land things in GPU_Assets — not what we want here)
                            const { execFileSync } = require("child_process");
                            execFileSync(process.platform === "win32" ? "python" : "python3",
                                ["-m", "kaggle", "kernels", "output", slug, "-p", tmpDir],
                                { timeout: 300_000, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
                            // Find the PNG — z_image saves output.png; tolerate other names
                            const pngs = fs.readdirSync(tmpDir).filter(f => /\.png$/i.test(f));
                            if (!pngs.length) {
                                errors.push({ frame: i, slug, error: "no PNG in output" });
                                continue;
                            }
                            // Prefer output.png if multiple — that's z_image's canonical name
                            const pickName = pngs.find(f => /^output\.png$/i.test(f)) || pngs[0];
                            const buf = fs.readFileSync(pjoin(tmpDir, pickName));
                            frames.push("data:image/png;base64," + buf.toString("base64"));
                        } catch (e) {
                            errors.push({ frame: i, slug, error: String(e.message || e).slice(0, 200) });
                        } finally {
                            try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
                        }
                    }
                    reply(Promise.resolve({ ok: frames.length > 0, name, frames, errors }));
                } catch (e) {
                    reply(Promise.resolve({ ok: false, error: String(e.message || e) }));
                }
            });
            return;
        }
    }
    return NEXT;
};

exports.part2 = function (req, res, { __dirname, fs, path }) {

    // v736 — saved voxel models storage. Phone's voxel viewer saves "liked"
    // models here; gallery view shows them with swipe-to-delete.
    // POST { action: "save", name, prompt, voxels } -> appends entry
    // GET  /assets/saved -> { items: [{id, name, prompt, voxels, ts}, ...] }
    // POST { action: "delete", id } -> removes by id
    if ((req.url === "/assets/saved" || req.url === "/assets/saved/list") && req.method === "GET") {
        const file = path.join(__dirname, "saved-models.json");
        let items = [];
        try { items = JSON.parse(fs.readFileSync(file, "utf8")); } catch {}
        if (!Array.isArray(items)) items = [];
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, count: items.length, items }));
        return;
    }
    if (req.url === "/assets/saved" && req.method === "POST") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 5500000) { req.destroy(); } });
        req.on("end", () => {
            let j; try { j = JSON.parse(body); }
            catch { res.writeHead(400, {"Content-Type":"application/json"}); res.end('{"ok":false,"error":"invalid_json"}'); return; }
            const file = path.join(__dirname, "saved-models.json");
            let items = []; try { items = JSON.parse(fs.readFileSync(file, "utf8")); } catch {}
            if (!Array.isArray(items)) items = [];
            if (j.action === "save") {
                // v738 — accept image entries (kind:"image" with image base64)
                // OR voxel entries (default kind:"voxel" with voxels[]).
                // Plus optional thumbnail field (data:image/jpeg base64) for
                // gallery preview.
                const kind = (j.kind === "image") ? "image" : "voxel";
                if (kind === "voxel" && (!Array.isArray(j.voxels) || j.voxels.length === 0)) {
                    res.writeHead(400, {"Content-Type":"application/json"});
                    res.end('{"ok":false,"error":"no_voxels"}'); return;
                }
                if (kind === "image" && typeof j.image !== "string") {
                    res.writeHead(400, {"Content-Type":"application/json"});
                    res.end('{"ok":false,"error":"no_image"}'); return;
                }
                const entry = {
                    id: "m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
                    kind,
                    name: String(j.name || (kind === "image" ? "image" : "model")).slice(0, 60),
                    prompt: String(j.prompt || "").slice(0, 400),
                    ts: Date.now(),
                };
                if (kind === "voxel") {
                    entry.voxels = j.voxels.slice(0, 800);
                    if (typeof j.thumbnail === "string" && j.thumbnail.length < 200000) {
                        entry.thumbnail = j.thumbnail;
                    }
                    // v887 — persist the front-view orientation override so it
                    // travels with the voxel (gallery re-open + future in-world
                    // forward-facing read it back).
                    if (j.orientation && typeof j.orientation === "object") {
                        entry.orientation = {
                            yaw:   +j.orientation.yaw   || 0,
                            pitch: +j.orientation.pitch || 0,
                            roll:  +j.orientation.roll  || 0,
                        };
                    }
                } else {
                    // Cap base64 image at ~3MB to keep saved-models.json manageable
                    if (j.image.length > 4000000) {
                        res.writeHead(400, {"Content-Type":"application/json"});
                        res.end('{"ok":false,"error":"image_too_large"}'); return;
                    }
                    entry.image = j.image;
                    entry.mime  = String(j.mime || "image/png").slice(0, 32);
                }
                items.unshift(entry);
                if (items.length > 300) items.length = 300;
                try {
                    fs.writeFileSync(file, JSON.stringify(items));
                    res.writeHead(200, {"Content-Type":"application/json"});
                    res.end(JSON.stringify({ ok: true, id: entry.id, count: items.length }));
                } catch (e) {
                    res.writeHead(500, {"Content-Type":"application/json"});
                    res.end(JSON.stringify({ ok: false, error: e.message }));
                }
                return;
            }
            if (j.action === "delete") {
                const before = items.length;
                items = items.filter(it => it.id !== String(j.id));
                try {
                    fs.writeFileSync(file, JSON.stringify(items));
                    res.writeHead(200, {"Content-Type":"application/json"});
                    res.end(JSON.stringify({ ok: true, removed: before - items.length, count: items.length }));
                } catch (e) {
                    res.writeHead(500, {"Content-Type":"application/json"});
                    res.end(JSON.stringify({ ok: false, error: e.message }));
                }
                return;
            }
            res.writeHead(400, {"Content-Type":"application/json"});
            res.end('{"ok":false,"error":"unknown_action"}');
        });
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { ENGINE_ROOT, fs, path }) {

    // GET /assets/list?meshes=1 — enumerate GPU_Assets/ for available meshes.
    // Three lookup paths in order of precedence:
    //   1. <name>.glb  (round 17 — direct GLB with embedded textures)
    //   2. <name>/mesh.json  (folder format — VBA-exported JSON+BIN)
    //   3. <name>.json  (older flat format)
    // Returns the union, deduplicated. The client passes names directly
    // to assetLoader.loadAsset() which tries .glb first internally.
    if (req.method === "GET" && req.url === "/assets/list?meshes=1") {
        const assetsDir = path.join(ENGINE_ROOT, "GPU_Assets");
        const found = new Set();
        // Round 193 — also return a per-asset formats map so the client
        // can skip HEAD probes for formats it knows are absent. Each
        // entry has explicit true/false for every checked format, so
        // "absent from map" means "asset not seen at startup, try
        // probing legacy-style".
        const formats = {};
        const _ensure = (name) => {
            if (!formats[name]) formats[name] = { glb: false, obj: false, json: false, folder: false };
            return formats[name];
        };
        try {
            if (fs.existsSync(assetsDir)) {
                const entries = fs.readdirSync(assetsDir, { withFileTypes: true });
                for (const ent of entries) {
                    if (ent.isFile()) {
                        if (ent.name.toLowerCase().endsWith(".glb")) {
                            const base = ent.name.slice(0, -4);
                            found.add(base);
                            _ensure(base).glb = true;
                        } else if (ent.name.toLowerCase().endsWith(".obj")) {
                            // Round 49 — also pick up Ollama-saved OBJ files
                            // so they auto-load at boot.
                            const base = ent.name.slice(0, -4);
                            found.add(base);
                            _ensure(base).obj = true;
                        } else if (ent.name.toLowerCase().endsWith(".json")) {
                            const base = ent.name.slice(0, -5);
                            found.add(base);
                            _ensure(base).json = true;
                        }
                    } else if (ent.isDirectory()) {
                        // Folder format — must contain mesh.json
                        const meshJson = path.join(assetsDir, ent.name, "mesh.json");
                        if (fs.existsSync(meshJson)) {
                            found.add(ent.name);
                            _ensure(ent.name).folder = true;
                        }
                    }
                }
                // v726 — also scan "merge" subfolders (Your_Avatars,
                // characters) and surface their .glb/.gltf files as if they
                // were top-level. Static-serve fallback resolves their URLs.
                // Pack folders (city/, medieval/, nature/) are NOT merged.
                const MERGE_SUBFOLDERS = ["Your_Avatars", "characters"];
                for (const sub of MERGE_SUBFOLDERS) {
                    const subDir = path.join(assetsDir, sub);
                    if (!fs.existsSync(subDir)) continue;
                    try {
                        const subEntries = fs.readdirSync(subDir, { withFileTypes: true });
                        for (const ent of subEntries) {
                            if (!ent.isFile()) continue;
                            const lf = ent.name.toLowerCase();
                            if (lf.endsWith(".glb")) {
                                const base = ent.name.slice(0, -4);
                                found.add(base);
                                _ensure(base).glb = true;
                                _ensure(base).subfolder = sub;
                            } else if (lf.endsWith(".gltf")) {
                                const base = ent.name.slice(0, -5);
                                found.add(base);
                                _ensure(base).glb = true;   // GLB parser handles both
                                _ensure(base).subfolder = sub;
                            }
                        }
                    } catch {}
                }
            }
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: e.message }));
            return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, assets: [...found], formats }));
        return;
    }
    return NEXT;
};

exports.part4 = function (req, res, { ENGINE_ROOT, fs, path }) {

    // Round 45 — POST /assets/save-obj — write an Ollama-generated OBJ
    // mesh to GPU_Assets/<name>.obj. Body: { name, obj }. Filename
    // sanitized to a-z0-9_- (no dots/slashes). Refuses paths escaping
    // GPU_Assets/. Caps body at 256KB to prevent abuse.
    if (req.method === "POST" && req.url === "/assets/save-obj") {
        let body = "";
        let aborted = false;
        req.on("data", chunk => {
            body += chunk.toString();
            if (body.length > 256 * 1024) {
                aborted = true;
                res.writeHead(413, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "body > 256KB" }));
                req.destroy();
            }
        });
        req.on("end", () => {
            if (aborted) return;
            let msg;
            try { msg = JSON.parse(body); }
            catch (e) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "request body not JSON" }));
                return;
            }
            const name = (msg.name || "").trim();
            const obj = msg.obj;
            if (!name || !/^[a-z0-9_\-]+$/i.test(name)) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid name (a-z0-9_- only)" }));
                return;
            }
            if (typeof obj !== "string" || !obj.includes("v ") || !obj.includes("f ")) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "obj must be string with v/f directives" }));
                return;
            }
            const targetDir = path.join(ENGINE_ROOT, "GPU_Assets");
            const target = path.join(targetDir, `${name}.obj`);
            if (!target.startsWith(targetDir + path.sep)) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "path escapes GPU_Assets/" }));
                return;
            }
            try {
                fs.mkdirSync(targetDir, { recursive: true });
                fs.writeFileSync(target, obj, "utf8");
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: e.message }));
                return;
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, path: `/GPU_Assets/${name}.obj` }));
        });
        return;
    }
    return NEXT;
};
