// FILE: ai-bridge/peerJobsBridge.js
//
// UNNUMBERED -- THE BRAIN JOB REPO REPORT RUNNER: the SweK server's front door and service for tools/ship/peerJobsCmd.mjs (docs/PEER_JOBS.md).
//
// A peer that turns this on watches a git branch for signed training jobs, claims one when it is free and fits the job's target (a GPU box, the Intel CPU box), runs it in a clean checkout of the job's commit, and
// pushes the result back to the same branch. Keith (2026-11-23): "there can be a default off checkbox in the Server.html Boot-Up Options, something like 'Brain Job Repo Report Runner'".
//
// *** IT DRIVES THE COMMAND AND REIMPLEMENTS NOTHING *** -- the queue, the signature check, the claim protocol and the command line of a job are tools/ship/peerJobs*.mjs, graded by their own gate. This bridge starts and
// stops `peerJobsCmd.mjs watch` as a child process, keeps its output, and runs the one-shot commands (`submit`, `cancel`, `status`) with an ARGUMENT LIST (no shell), after validating every field it was handed.
// *** OFF BY DEFAULT, AND OFF MEANS NO PROCESS AND NO NETWORK *** -- nothing starts at boot unless the saved config says enabled. *** EVERY ROUTE IS TRUSTED-ONLY ***: the queue address, the peer's name and the run log belong to the
// owner, and a submit or a start is code that runs on this machine; `isTrusted` is handed in by server.js so the bridge cannot authorise itself. The signing key is WRITE-ONLY: a route stores it, none returns it.
"use strict";

const path = require("path");
const fs = require("fs");
const os = require("os");
const cp = require("child_process");

const PREFIX = "/peerjobs";
const ENGINE = path.join(__dirname, "..");
const STUDY = /^[a-z0-9][a-z0-9-]{2,62}$/, PEER = /^[A-Za-z0-9][\w.-]{0,39}$/, URLRE = /^[A-Za-z0-9_\/~.\\][\w.\/:@~+\\-]{0,299}$/, JOBID = /^[a-z0-9][a-z0-9-]{2,62}$/, ROUND = /^\d{1,3}$/, TEXT = /^[\x20-\x7e]{0,200}$/, CPU = /^[\w .()@-]{1,40}$/, SHA = /^[0-9a-f]{40}$/;
const ADAPTER = /^[a-z0-9][a-z0-9-]{0,23}\/[a-z0-9][a-z0-9-]{0,31}$/;
// 2026-12-11 -- the panel's gate and verify jobs (for its RUN NOW tick): a gate path as tools/ship/peerJobs.mjs takes it, and a ship version
const GATE = /^(?:[A-Za-z0-9_][\w.-]{0,63}\/){0,7}[A-Za-z0-9_][\w.-]{0,79}-selfcheck\.mjs$/, SHIP_VERSION = /^v\d{3,6}$/;
const GPUS = ["auto", "yes", "no"], TARGETS = ["any", "required", "forbidden"];
// 2026-12-07: runRequests -- run the gate and verify REQUESTS cloud sessions push (unsigned; tools/ship/peerJobs.mjs) without waiting for Keith to approve each. OFF by default: on, this box trusts everyone who can push to the repo.
const DEFAULTS = Object.freeze({ enabled: false, url: "", name: "", gpu: "auto", intervalS: 120, engineUrl: "", runRequests: false });
const LOG_MAX = 65536, RESTART_MS = 30000, MAX_FAST_FAILS = 5;
// 2026-12-08 -- THE DOCK'S CARD (Keith: "a popup window notification that there was a request waiting for approval ... with approve and reject buttons on the popup"; ui/peerRequestNotify.js asks).
// GET /requests: the waiting requests as `approve` shows them (`pending --json --no-sync`: the queue checkout as the watcher last left it, so no network), only while the runner is on, has a queue address
// and holds the key (a box that cannot sign has nothing to offer), and at most once per REQ_TTL_MS whoever asks (every open page asks; pages that ask together share one run).
// 2026-12-09: POST /approve { id, digest, session: true } also leaves a SESSION APPROVAL (peerJobsCmd approve --session; tools/ship/peerJobs.mjs makeGrant); GET /requests carries the
// grants in force; POST /revoke ends them all.
// POST /approve { id, digest }: signs that ONE request, and only while it still hashes to the digest the card showed (`approve --yes --id --digest`). POST /reject { id }: rejects it. Both drop the cached list.
const REQ_TTL_MS = 20000, DIGEST = /^[0-9a-f]{64}$/;

function owns(url) { return typeof url === "string" && (url === PREFIX || url.startsWith(PREFIX + "/") || url.startsWith(PREFIX + "?")); }

/** The reasons a config patch is refused (an empty list: it is fine). Strict: an unknown field is refused. */
function validatePatch(p) {
    const e = [];
    if (!p || typeof p !== "object" || Array.isArray(p)) return ["the config is not an object"];
    for (const k of Object.keys(p)) if (!(k in DEFAULTS)) e.push("unknown field " + JSON.stringify(k));
    if (p.enabled !== undefined && typeof p.enabled !== "boolean") e.push("enabled must be true or false");
    if (p.url !== undefined && !(p.url === "" || (typeof p.url === "string" && URLRE.test(p.url)))) e.push("url must be a git address or path (letters, digits and . / \\ : @ ~ + -, no spaces, not starting with -)");
    if (p.engineUrl !== undefined && !(p.engineUrl === "" || (typeof p.engineUrl === "string" && URLRE.test(p.engineUrl)))) e.push("engineUrl must be a git address or path (letters, digits and . / \\ : @ ~ + -, no spaces, not starting with -)");
    if (p.name !== undefined && !(p.name === "" || (typeof p.name === "string" && PEER.test(p.name)))) e.push("name must be a short name (letters, digits, . _ -)");
    if (p.gpu !== undefined && !GPUS.includes(p.gpu)) e.push("gpu must be one of " + GPUS.join(", "));
    if (p.intervalS !== undefined && !(Number.isInteger(p.intervalS) && p.intervalS >= 30 && p.intervalS <= 3600)) e.push("intervalS must be a whole number of seconds from 30 to 3600");
    if (p.runRequests !== undefined && typeof p.runRequests !== "boolean") e.push("runRequests must be true or false");
    return e;
}
/** The argument list of a `submit` from a request body, or { error }: every field is checked before it can reach the command line. */
function submitArgs(b) {
    if (!b || typeof b !== "object") return { error: "the body is not an object" };
    if (typeof b.id !== "string" || !JOBID.test(b.id)) return { error: "id must be 3 to 63 characters of a-z, 0-9 and -" };
    const a = ["--id", b.id];
    if (b.kind === "selftest") a.push("--selftest");
    // 2026-12-11 (Keith: "a RUN NOW tick on the server panel's submit form"): a gate or a verify, the two kinds a run-now job may be
    else if (b.kind === "gate") {
        if (typeof b.gate !== "string" || b.gate.length > 200 || !GATE.test(b.gate)) return { error: "gate must be a path under WebGLEngine/ ending in -selfcheck.mjs, like tools/ship/peerJobs-selfcheck.mjs" };
        if (b.rounds !== undefined || b.study !== undefined) return { error: "a gate takes no rounds and no study" };
        a.push("--gate", b.gate);
    } else if (b.kind === "verify") {
        if (b.rounds !== undefined || b.study !== undefined) return { error: "a verify takes no rounds and no study" };
        a.push("--verify");
        if (b.shipVersion !== undefined && b.shipVersion !== "") { if (typeof b.shipVersion !== "string" || !SHIP_VERSION.test(b.shipVersion)) return { error: "shipVersion must be v and 3 to 6 digits, like v4942" }; a.push("--ship-version", b.shipVersion); }
        if (b.afterVerdict !== undefined) { if (typeof b.afterVerdict !== "boolean") return { error: "afterVerdict must be true or false" }; if (b.afterVerdict) a.push("--after-verdict"); }
    }
    else if (b.kind === "study") {   // 2026-11-26: a study names one entry of tools/ship/studyJobs.mjs (the runner at the job's commit refuses a name it does not hold)
        if (typeof b.study !== "string" || !STUDY.test(b.study)) return { error: "study must be 3 to 63 characters of a-z, 0-9 and -, starting with a letter or digit" };
        if (b.rounds !== undefined) return { error: "a study takes no rounds" };
        a.push("--study", b.study);
    } else {
        if (!Array.isArray(b.rounds) || b.rounds.length < 1 || b.rounds.length > 8 || !b.rounds.every((r) => typeof r === "string" && ROUND.test(r))) return { error: "rounds must be 1 to 8 strings of 1 to 3 digits" };
        a.push("--rounds", b.rounds.join(","));
    }
    if (b.gpu !== undefined) { if (!TARGETS.includes(b.gpu)) return { error: "gpu must be one of " + TARGETS.join(", ") }; a.push("--gpu", b.gpu); }
    if (b.minCores !== undefined) { if (!Number.isInteger(b.minCores) || b.minCores < 1 || b.minCores > 256) return { error: "minCores must be a whole number from 1 to 256" }; a.push("--min-cores", String(b.minCores)); }
    if (b.cpuMatch !== undefined && b.cpuMatch !== "") { if (typeof b.cpuMatch !== "string" || !CPU.test(b.cpuMatch) || b.cpuMatch.startsWith("--")) return { error: "cpuMatch must be 1 to 40 plain characters" }; a.push("--cpu-match", b.cpuMatch); }
    // 2026-12-05: a GPU class ("vendor/architecture", as tools/ship/peerJobs.mjs's target.adapter takes it); an empty box is left out
    if (b.adapter !== undefined && b.adapter !== "") { if (typeof b.adapter !== "string" || !ADAPTER.test(b.adapter)) return { error: "adapter must be vendor/architecture in lower case, like intel/gen-9" }; a.push("--adapter", b.adapter); }
    if (b.peers !== undefined) { if (!Array.isArray(b.peers) || b.peers.length < 1 || b.peers.length > 16 || !b.peers.every((x) => typeof x === "string" && PEER.test(x))) return { error: "peers must be 1 to 16 peer names" }; a.push("--peers", b.peers.join(",")); }
    if (b.priority !== undefined) { if (!Number.isInteger(b.priority) || b.priority < -9 || b.priority > 9) return { error: "priority must be a whole number from -9 to 9" }; a.push("--priority", String(b.priority)); }
    if (b.after !== undefined) { if (!Array.isArray(b.after) || b.after.length < 1 || b.after.length > 8 || !b.after.every((x) => typeof x === "string" && JOBID.test(x))) return { error: "after must be 1 to 8 job ids" }; a.push("--after", b.after.join(",")); }
    if (b.note !== undefined && b.note !== "") { if (typeof b.note !== "string" || !TEXT.test(b.note) || b.note.startsWith("--")) return { error: "note must be up to 200 printable ASCII characters" }; a.push("--note", b.note); }
    if (b.commit !== undefined && b.commit !== "") { if (typeof b.commit !== "string" || !SHA.test(b.commit)) return { error: "commit must be 40 lowercase hex characters" }; a.push("--commit", b.commit); }
    if (b.preempt !== undefined) {
        if (typeof b.preempt !== "boolean") return { error: "preempt must be true or false" };
        if (b.preempt && b.kind !== "gate" && b.kind !== "verify") return { error: "RUN NOW is only for a gate or a verify job" };
        if (b.preempt) a.push("--preempt");
    }
    return { args: a };
}

function createBridge(deps) {
    const d = Object.assign({ spawn: cp.spawn, home: process.env.SWEK_PEERJOBS_HOME || path.join(os.homedir(), ".voxelbridge"), now: Date.now, setTimeout, clearTimeout, platform: process.platform, kill: (pid, sig) => process.kill(pid, sig), isGit: null }, deps || {});
    const cfgFile = path.join(d.home, "peerjobs.json"), keyFile = path.join(d.home, "peerjobs.key"), queueDir = path.join(d.home, "peerjobs", "queue"), engineClone = path.join(d.home, "peerjobs", "engine");
    const cli = path.join(ENGINE, "tools", "ship", "peerJobsCmd.mjs");
    const S = { child: null, startedAt: 0, exit: null, log: "", stopping: false, fastFails: 0, timer: null, phase: "off", req: null, reqP: null };
    const push = (t) => { S.log = (S.log + String(t)).slice(-LOG_MAX); };
    const load = () => { try { const j = JSON.parse(fs.readFileSync(cfgFile, "utf8")); return Object.assign({}, DEFAULTS, validatePatch(j).length ? {} : j); } catch (e) { return Object.assign({}, DEFAULTS); } };
    const save = (c) => { fs.mkdirSync(d.home, { recursive: true }); fs.writeFileSync(cfgFile + ".tmp", JSON.stringify(c, null, 1) + "\n"); fs.renameSync(cfgFile + ".tmp", cfgFile); };
    const keySet = () => { try { return fs.statSync(keyFile).size > 0; } catch (e) { return false; } };
    const isGit = () => { if (typeof d.isGit === "function") return !!d.isGit(); try { return fs.existsSync(path.join(ENGINE, "..", ".git")); } catch (e) { return false; } };
    const engineArgs = (c) => (isGit() ? [] : ["--engine-dir", engineClone, ...(c.engineUrl ? ["--engine-url", c.engineUrl] : [])]);
    const common = (c) => ["--dir", queueDir, "--key-file", keyFile, ...(c.name ? ["--name", c.name] : []), ...engineArgs(c)];
    /** Runs the command once with an argument list and gives { code, out } (no shell; a timeout kills it). */
    const once = (args, ms) => new Promise((resolve) => {
        let out = "", done = false, ch;
        const fin = (code) => { if (done) return; done = true; d.clearTimeout(t); resolve({ code, out: out.slice(-LOG_MAX) }); };
        try { ch = d.spawn(process.execPath, [cli, ...args], { cwd: ENGINE, windowsHide: true }); } catch (e) { return resolve({ code: -1, out: String(e && e.message) }); }
        const t = d.setTimeout(() => { try { ch.kill(); } catch (e) {} fin(-2); }, ms || 60000);
        if (ch.stdout) ch.stdout.on("data", (x) => { out += x; }); if (ch.stderr) ch.stderr.on("data", (x) => { out += x; });
        ch.on("error", (e) => { out += String(e && e.message); fin(-1); }); ch.on("close", (c) => fin(c === null ? 1 : c));
    });
    const killTree = (ch) => { try { if (d.platform === "win32") d.spawn("taskkill", ["/pid", String(ch.pid), "/T", "/F"], { windowsHide: true }); else d.kill(-ch.pid, "SIGTERM"); } catch (e) { try { ch.kill(); } catch (e2) {} } };
    async function start() {
        const c = load();
        if (S.child) return { ok: false, error: "running", message: "the runner is already running" };
        if (!c.url) return { ok: false, error: "no-url", message: "set the queue repo address first" };
        if (!keySet()) return { ok: false, error: "no-key", message: "save the signing key first (the same secret on every peer)" };
        S.phase = "starting"; S.stopping = false; S.exit = null;
        const ini = await once(["init", "--url", c.url, "--dir", queueDir], 120000);
        push("[peerjobs] init: " + ini.out.trim() + "\n");
        if (ini.code !== 0) { S.phase = "off"; return { ok: false, error: "init", message: "could not open the queue branch: " + ini.out.trim().slice(-200) }; }
        let ch;
        try { ch = d.spawn(process.execPath, [cli, "watch", "--interval", String(c.intervalS), ...(c.gpu === "yes" ? ["--gpu"] : c.gpu === "no" ? ["--no-gpu"] : []), ...(c.runRequests === true ? ["--run-requests"] : []), ...common(c)], { cwd: ENGINE, windowsHide: true, detached: d.platform !== "win32" }); }
        catch (e) { S.phase = "off"; return { ok: false, error: "spawn", message: String(e && e.message) }; }
        S.child = ch; S.startedAt = d.now(); S.phase = "watching"; S.runRequests = c.runRequests === true;
        if (ch.stdout) ch.stdout.on("data", push); if (ch.stderr) ch.stderr.on("data", push);
        ch.on("error", (e) => { push("[peerjobs] error: " + (e && e.message) + "\n"); });
        ch.on("close", (code) => {
            const life = d.now() - S.startedAt; S.child = null; S.exit = code; S.phase = "off";
            push("[peerjobs] the watcher exited " + code + "\n");
            if (S.stopping || !load().enabled) return;
            S.fastFails = life < 10000 ? S.fastFails + 1 : 0;
            if (S.fastFails >= MAX_FAST_FAILS) { push("[peerjobs] it keeps stopping at once; not restarting. Look at the log above.\n"); return; }
            S.timer = d.setTimeout(() => { S.timer = null; start().catch(() => {}); }, RESTART_MS);
        });
        return { ok: true, started: true };
    }
    function stop() {
        S.stopping = true; if (S.timer) { d.clearTimeout(S.timer); S.timer = null; }
        if (S.child) { killTree(S.child); push("[peerjobs] stop requested\n"); }
        S.phase = "off";
        return { ok: true, stopped: true };
    }
    function status() {
        const c = load();
        // 2026-12-07: `restartNeeded` -- the watcher reads runRequests when it starts, so a change while it runs applies at the next start (it is not restarted for you: that would kill a run in progress)
        return { ok: true, config: c, keySet: keySet(), running: !!S.child, phase: S.child ? S.phase : "off", pid: S.child ? S.child.pid : 0, startedAt: S.startedAt, exit: S.exit, engineIsGit: isGit(), queueDir, home: d.home,
                 restartNeeded: !!S.child && S.runRequests !== (c.runRequests === true),
                 note: "Off by default. On: this peer watches the queue branch for signed jobs, runs one at a time in a clean checkout of the job's commit, and pushes the result back. Gate and verify requests from sessions (unsigned) run only once approved, unless runRequests is on. docs/PEER_JOBS.md." };
    }
    /** The waiting requests for the dock's card: { ok, active, ... }. Inactive (nothing is run) while the runner is off, has no queue address or no key; otherwise one `pending --json --no-sync`, kept REQ_TTL_MS. */
    async function requests() {
        const c = load(), why = !c.enabled ? "the runner is off" : !c.url ? "no queue address" : !keySet() ? "no signing key on this box" : "";
        if (why) return { ok: true, active: false, requests: [], why };
        if (S.req && d.now() - S.req.at < REQ_TTL_MS) return S.req.body;
        if (!S.reqP) S.reqP = once(["pending", "--json", "--no-sync", ...common(c)], 30000).then((r) => {
            let j = null; try { j = JSON.parse(r.out.split("\n").filter((l) => l.startsWith("{")).pop()); } catch (e) { j = null; }
            const body = r.code === 0 && j && Array.isArray(j.requests) ? { ok: true, active: true, asOf: j.asOf || null, requests: j.requests, grants: Array.isArray(j.grants) ? j.grants : [] } : { ok: false, active: true, error: "pending", message: r.out.trim().slice(-200) };
            S.req = { at: d.now(), body }; S.reqP = null; return body;
        });
        return S.reqP;
    }
    function readBody(req, limit) {
        return new Promise((resolve) => { let s = ""; req.on("data", (x) => { s += x; if (s.length > (limit || 16384)) { s = s.slice(0, limit || 16384); req.destroy(); } }); req.on("end", () => { try { resolve(s ? JSON.parse(s) : {}); } catch (e) { resolve({ __bad: true }); } }); req.on("error", () => resolve({ __bad: true })); });
    }
    async function handle(req, res, ctx) {
        const { sendJson, isTrusted } = ctx || {};
        if (typeof isTrusted !== "function" || !isTrusted(req)) return sendJson({ ok: false, error: "forbidden", message: "the peer job runner is for this machine's owner" }, 403);
        const url = new URL(req.url, "http://x"), route = url.pathname.slice(PREFIX.length) || "/", post = req.method === "POST";
        if (route === "/status" || route === "/") return sendJson(status());
        if (route === "/log") return sendJson({ ok: true, running: !!S.child, log: S.log });
        if (route === "/queue") { const c = load(); const r = await once(["status", ...common(c)], 90000); return sendJson({ ok: r.code === 0, out: r.out }); }
        if (route === "/requests") { const r = await requests(); return sendJson(r, r.ok ? 200 : 502); }
        if (!["/config", "/key", "/start", "/stop", "/submit", "/cancel", "/approve", "/reject", "/revoke"].includes(route)) return sendJson({ ok: false, error: "unknown-route", route }, 404);
        if (!post) return sendJson({ ok: false, error: "method", message: "POST to " + PREFIX + route }, 405);
        const body = await readBody(req);
        if (body.__bad) return sendJson({ ok: false, error: "bad-json" }, 400);
        if (route === "/config") {
            const errs = validatePatch(body); if (errs.length) return sendJson({ ok: false, error: "config", message: errs[0] }, 400);
            const before = load(), next = Object.assign({}, before, body); save(next);
            if (body.enabled === true && !S.child) { const r = await start(); if (!r.ok) save(Object.assign({}, load(), { enabled: false })); return sendJson(Object.assign({}, status(), { start: r })); }
            if (body.enabled === false) stop();
            return sendJson(status());
        }
        if (route === "/key") {
            if (typeof body.key !== "string" || body.key.length < 8 || body.key.length > 200 || /[\r\n\0]/.test(body.key)) return sendJson({ ok: false, error: "key", message: "the key is 8 to 200 characters on one line" }, 400);
            fs.mkdirSync(d.home, { recursive: true }); fs.writeFileSync(keyFile, body.key + "\n", { mode: 0o600 });
            return sendJson({ ok: true, keySet: true });
        }
        if (route === "/start") { const r = await start(); return sendJson(r, r.ok ? 200 : 400); }
        if (route === "/stop") return sendJson(stop());
        if (route === "/submit") { const a = submitArgs(body); if (a.error) return sendJson({ ok: false, error: "submit", message: a.error }, 400); const r = await once(["submit", ...a.args, ...common(load())], 90000); return sendJson({ ok: r.code === 0, out: r.out.trim() }, r.code === 0 ? 200 : 400); }
        if (route === "/approve" || route === "/reject") {
            const approve = route === "/approve", c = load();
            if (typeof body.id !== "string" || !JOBID.test(body.id)) return sendJson({ ok: false, error: route.slice(1), message: "id must be a request id" }, 400);
            if (approve && body.session !== undefined && body.session !== true) return sendJson({ ok: false, error: "approve", message: "session must be true when it is given" }, 400);
            // 2026-12-11: the card's RUN NOW tick (approve --preempt)
            if (approve && body.preempt !== undefined && body.preempt !== true) return sendJson({ ok: false, error: "approve", message: "preempt must be true when it is given" }, 400);
            if (approve && (typeof body.digest !== "string" || !DIGEST.test(body.digest))) return sendJson({ ok: false, error: "approve", message: "digest must be the 64 hex characters the card was given" }, 400);
            if (approve && !keySet()) return sendJson({ ok: false, error: "approve", message: "no signing key on this box: save it in the Brain Job Runner panel" }, 400);
            const r = await once(approve ? ["approve", "--yes", "--id", body.id, "--digest", body.digest, ...(body.session === true ? ["--session"] : []), ...(body.preempt === true ? ["--preempt"] : []), ...common(c)] : ["reject", "--id", body.id, ...common(c)], 120000);
            S.req = null;
            return sendJson({ ok: r.code === 0, out: r.out.trim() }, r.code === 0 ? 200 : 409);
        }
        // 2026-12-09: POST /revoke {} ends every session approval on this box (the card's Revoke); nothing else of the grants is reachable from a page
        if (route === "/revoke") { const r = await once(["revoke", "--all", ...common(load())], 30000); S.req = null; return sendJson({ ok: r.code === 0, out: r.out.trim() }, r.code === 0 ? 200 : 409); }
        if (route === "/cancel") { if (typeof body.id !== "string" || !JOBID.test(body.id)) return sendJson({ ok: false, error: "cancel", message: "id must be a job id" }, 400); const r = await once(["cancel", "--id", body.id, ...common(load())], 90000); return sendJson({ ok: r.code === 0, out: r.out.trim() }, r.code === 0 ? 200 : 400); }
        return sendJson({ ok: false, error: "unknown-route", route }, 404);
    }
    /** At boot: starts the watcher ONLY when the saved config says enabled (the default is off). */
    function startIfEnabled() { if (load().enabled) return start().catch((e) => ({ ok: false, error: String(e && e.message) })); return Promise.resolve({ ok: true, started: false, reason: "disabled" }); }
    return { owns, handle, status, start, stop, startIfEnabled, load, validatePatch, submitArgs, requests, _state: S, PREFIX };
}
const bridge = createBridge();
module.exports = Object.assign({}, bridge, { createBridge, validatePatch, submitArgs, DEFAULTS, PREFIX, owns });
