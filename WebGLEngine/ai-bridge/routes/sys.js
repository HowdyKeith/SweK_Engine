// WebGLEngine/ai-bridge/routes/sys.js -- 2026-12-30 -- /sys ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 5 places, so there are 5 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _armBlameNow, live, sendJson, SYS_LOG, SYS_LOG_MAX, sysadminBridge, sysLogClients, sysLogPush }) {
    // v1275 — Windows system admin. Firewall (UAC-gated), keep-awake, opt-in self-update.
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/firewall/status") { sysadminBridge.firewallStatus().then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); return; }
    if (req.method === "POST" && req.url === "/sys/firewall/allow")  { sysadminBridge.firewallAllow().then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); return; }
    if (req.method === "POST" && req.url === "/sys/firewall/remove") { sysadminBridge.firewallRemove().then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/keepawake/status") { sendJson(sysadminBridge.keepAwakeState()); return; }
    if (req.method === "POST" && req.url === "/sys/keepawake") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 512) req.destroy(); });
        req.on("end", () => { let d = {}; try { d = JSON.parse(body || "{}"); } catch { return sendJson({ ok: false, error: "invalid_json" }); }
            sendJson(sysadminBridge.keepAwake(!!d.on)); });
        return;
    }
    if (req.method === "POST" && req.url === "/sys/logs") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
        req.on("end", () => { let d = {}; try { d = JSON.parse(body || "{}"); } catch { return sendJson({ ok: false, error: "invalid_json" }); }
            if (d && d.msg) { const lvl = d.level === "error" ? "error" : d.level === "warn" ? "warn" : "log"; sysLogPush(lvl, ["[" + (d.src || "ext") + "] " + String(d.msg)]); }
            sendJson({ ok: true }); });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/logs") {
        const m = (req.url.split("?")[1] || "").match(/n=(\d+)/);
        const n = Math.min(parseInt((m && m[1]) || "200", 10), SYS_LOG_MAX);
        sendJson({ ok: true, lines: SYS_LOG.slice(-n) });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/logs/stream") {
        res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive" });
        try { for (const line of SYS_LOG.slice(-120)) res.write("data: " + JSON.stringify(line) + "\n\n"); } catch {}
        sysLogClients.add(res);
        req.on("close", () => sysLogClients.delete(res));
        return;
    }
    // v3412 -- ARM THE BLAME PROFILER AND RESTART, as one action, because the two halves are useless apart: a
    // flag nobody reboots into never fires, and a reboot without the flag is the boot Keith has already had
    // eight times. THE RESTART IS THE EXISTING ONE -- this route adds the arming and delegates, rather than
    // growing a second way to restart the server.
    // v3413 -- READ THE LAST REPORT. A GET beside the POST, so the answer outlives the console line that
    // announced it. `armed` and `report` are SEPARATE FIELDS: profiling with nothing caught yet and a finished
    // report are different states, and one field carrying both would make "armed and quiet" indistinguishable
    // from "never armed".
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/lagblame") {
        sendJson({ ok: true, armed: !!(live._blame && live._blame.running), fired: live._blamed,
                   report: live._lastBlame,
                   note: live._lastBlame ? "the frames that held the loop, worst SELF time first"
                       : (live._blame && live._blame.running ? "profiling -- nothing over 5s has stalled yet"
                                                   : "not profiling; arm it with POST /sys/lagblame") });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/sys/lagblame") {
        // MODE `now` NEEDS NO RESTART: the inspector attaches to THIS process. MODE `boot` arms a flag and
        // restarts, which is the ONLY way to catch a stall that happens before anybody can press a button --
        // and every stall in the Windows log is in the first two hundred seconds.
        const mode = /mode=boot/.test(req.url) ? "boot" : "now";
        if (mode === "now") { sendJson({ ..._armBlameNow(console.log), mode: "now" }); return; }
        let where;
        try { where = require("../lagBlame.js").armFlagFile(); }
        catch (e) { sendJson({ ok: false, error: "could not arm: " + ((e && e.message) || e) }, 500); return; }
        const r = sysadminBridge.restart();
        // *** IF THE RESTART FAILED THE FLAG IS STILL ARMED, AND SAYING SO IS THE POINT: the next boot by ANY
        // route will profile, so a user who then starts the server by hand still gets what they asked for.
        sendJson({ ...r, armed: true, mode: "boot", flag: where,
            note: (r && r.note ? r.note + " -- " : "") + "the next boot profiles once and prints the frame that held the loop" });
        return;
    }
    if (req.method === "POST" && req.url === "/sys/restart") { sendJson(sysadminBridge.restart()); return; }
    if (req.method === "POST" && req.url === "/sys/exit")    { sendJson(sysadminBridge.exitNow()); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/update/status") { sendJson(sysadminBridge.updateStatus()); return; }
    // v3377 -- LOCAL ONLY, like every /sys route: "/sysadmin" is already in _REMOTE_BLOCK and this sits under
    // the same prefix family. AWAITED, because patchScan crosses the CJS/ESM boundary with a dynamic import --
    // the thing v3376 declined to ship unexercised, now with a gate that drives it.
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/patchbase") {
        sysadminBridge.patchScan().then(sendJson).catch((e) => sendJson({ ok: false, why: String(e && e.message), rows: [] }));
        return;
    }
    // v1631 — preview / run the old-version-folder cleanup. GET = dry run (what would go), POST = remove now.
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/update/prune") { try { sendJson(sysadminBridge.pruneOldVersions({ apply: false })); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/sys/update/prune") { try { sendJson(sysadminBridge.pruneOldVersions({ apply: true })); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    // v3457 -- THE PARTIAL SWEEP SITS BESIDE THE VERSION PRUNE because it is the same job (reclaim disk left by
    // an interrupted update) and it must not become a second cleanup door. GET is the DRY RUN and POST applies,
    // mirroring the two lines above exactly; async because the decision lives in an ESM module this file loads
    // by dynamic import, which keeps ONE definition of "which partial is safe to delete". The PROMISE form
    // rather than await: this handler is not async, and making it async to suit one route would change the
    // control flow of every route above it.
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/update/prune-partials") { sysadminBridge.prunePartials({ apply: false }).then(r => sendJson(r), e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/sys/update/prune-partials") { sysadminBridge.prunePartials({ apply: true }).then(r => sendJson(r), e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    return NEXT;
};

exports.part2 = function (req, res, { _introduceSelfToReachable, assetDiscovery, assetSync, githubBridge, packagerBridge, readJson, sendJson, sysadminBridge }) {
    // v1599 — "check all peers for a new version" for server.html. Returns this box's version + every
    // discovered peer's version. caps.version (from the LAN beacon) is the baseline; we overlay a live
    // server-side GET /package/info per peer (no CORS, 3s timeout) for freshness + reachability.
    // v2149 — Deno runtime version, reported alongside the engine's GitHub version
    // check. Report-only by design: never auto-upgrades (see githubBridge comment).
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/deno-version") {
        githubBridge.denoVersionCheck()
            .then(sendJson)
            .catch(e => sendJson({ ok: false, error: String((e && e.message) || e) }));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/peer-versions") {
        _introduceSelfToReachable().catch(() => {});   // v1661 — checking also re-announces us to reachable peers
        let mine = null;
        try { mine = packagerBridge.engineVersion(); } catch {}
        const peers = [], seen = new Set();
        try { for (const d of assetDiscovery.discovered()) if (d && d.url) { const u = String(d.url).replace(/\/+$/, ""); if (!seen.has(u)) { seen.add(u); peers.push({ url: u, name: (d.caps && d.caps.name) || "", version: (d.caps && d.caps.version) || null, reachable: null }); } } } catch {}
        try { for (const u of assetSync.loadPeers()) { const b = String(u).replace(/\/+$/, ""); if (b && !seen.has(b)) { seen.add(b); peers.push({ url: b, name: "", version: null, reachable: null, saved: true }); } } } catch {}
        const _live = peers.map(async (p) => {
            const base = String(p.url).replace(/\/+$/, "");
            try {
                // v1603 — /health is always auth-public so we use it for reachability.
                // v1778 — also probe /package/info (also auth-public) to get the LIVE version from main.js.
                // Previously we relied on beacon caps (caps.version) which is stuck at the version the server
                // STARTED on — causing peers to always show the old version after an in-place update.
                const [hr, pr] = await Promise.allSettled([
                    fetch(base + "/health",       { signal: AbortSignal.timeout(4000) }),
                    fetch(base + "/package/info", { signal: AbortSignal.timeout(4000) }),
                ]);
                p.reachable = hr.status === "fulfilled" && !!(hr.value && hr.value.ok);
                if (pr.status === "fulfilled" && pr.value && pr.value.ok) {
                    try { const j = await pr.value.json(); if (j && j.version) p.version = j.version; } catch {}
                }
            } catch { p.reachable = false; }
            return p;
        });
        Promise.all(_live)
            .then((list) => sendJson({ ok: true, current: mine, peers: list, beaconOn: (function () { try { return assetDiscovery.isOn(); } catch { return null; } })() }))
            .catch((e) => sendJson({ ok: true, current: mine, peers, error: String(e && e.message || e) }));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/sys/update/check")  { sysadminBridge.updateCheck(false).then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); return; }
    // v4610 -- force is now the CALLER's claim, not a constant. ui/engineUpdate.js only sets `manual`
    // true from the Settings panel's own "Install & restart" button click; every automatic caller
    // (on-load auto-apply, peer-propagation prompt/auto-confirm, its no-toast fallback) leaves it
    // false, which lets ai-bridge/runBusy.js's defer-while-busy guard actually run for them instead
    // of being bypassed unconditionally the way this route bypassed it for every caller before.
    if (req.method === "POST" && req.url === "/sys/update/apply")  { readJson(d => { sysadminBridge.updateCheck(true, { force: !!(d && d.manual) }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); }); return; }
    if (req.method === "GET"  && req.url.split("?")[0] === "/sys/update/github") { sysadminBridge.githubStatus().then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); return; }
    if (req.method === "GET"  && req.url === "/sys/autostart") { sysadminBridge.loginAutostartStatus().then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); return; }
    if (req.method === "POST" && req.url === "/sys/autostart") { readJson(d => sysadminBridge.loginAutostartSet(!!(d && d.on)).then(sendJson).catch(e => sendJson({ ok: false, error: String(e) }))); return; }
    return NEXT;
};

exports.part4 = function (req, res, { _isTrustedReq, sendJson, sysadminBridge }) {
    // v1800 — debug: show exactly what's saved on disk vs in memory (trusted only)
    if (req.method === "GET" && req.url === "/sys/update/config-debug") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        const fs2 = require("fs"), os2 = require("os"), path2 = require("path");
        const cfgPath = path2.join(os2.homedir(), ".voxelbridge", "sysadmin.json");
        let onDisk = null, diskErr = null;
        try { onDisk = JSON.parse(fs2.readFileSync(cfgPath, "utf8")); } catch(e) { diskErr = String(e.message); }
        sendJson({ ok: true, cfgPath, onDisk, diskErr, inMemory: sysadminBridge.getConfig() });
        return;
    }
    return NEXT;
};

exports.part5 = function (req, res, { sendJson, sysadminBridge }) {
    if (req.method === "POST" && req.url === "/sys/update/config") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 2048) req.destroy(); });
        req.on("end", () => { let d = {}; try { d = JSON.parse(body || "{}"); } catch { return sendJson({ ok: false, error: "invalid_json" }); }
            sendJson({ ok: true, config: sysadminBridge.setConfig(d) }); });
        return;
    }
    return NEXT;
};

exports.part6 = function (req, res, { _blameReport, _lagReport, _slowReport, sendJson }) {

    if (req.method === "GET" && req.url === "/sys/slow") { return sendJson(_slowReport()); }
    if (req.method === "GET" && req.url === "/sys/lag") { return sendJson(_lagReport()); }
    if (req.method === "GET" && req.url === "/sys/blame") { return sendJson(_blameReport()); }
    return NEXT;
};
