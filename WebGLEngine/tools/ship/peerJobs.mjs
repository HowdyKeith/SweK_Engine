// WebGLEngine/tools/ship/peerJobs.mjs -- UNNUMBERED (the version is chosen at ship time) (the queue operations are tools/ship/peerJobsQueue.mjs; the command is tools/ship/peerJobsCmd.mjs; the gate is tools/ship/peerJobs-selfcheck.mjs)
//
// PEER JOBS: A GIT FOLDER AS THE QUEUE FOR LONG RUNS (Keith, 2026-11-23: "have the SweK Engine monitor a git repo folder for these pushed job runs, and then have whichever free SweK Engine peer ... pick it up, maybe queue it up if that peer was busy, and then when the
// peer was free check if the job was still needed ... run our job on just the GPU box, or the Intel CPU only box, as requested ... the results then pushed back to the git repo folder when completed").
// THIS FILE IS THE PURE HALF: what a job is, who may run it, whether this peer should, and in what order. It reads and writes nothing; the queue operations hand it the files.
//
//   THE FOLDER (a dedicated branch, `peer-jobs`, never the working branch):   jobs/<id>.json   a signed job      claims/<id>.json   who is running it, with a heartbeat      cancel/<id>.json   a request to stop wanting it      results/<id>/done.json (+ the result files)   finished
//   *** A JOB FILE IS NOT A COMMAND. *** Whoever can push to the branch could otherwise run anything on every peer. So a job names a KIND from a closed list (`rounds`: tools/ship/rigRunner.mjs --rounds ..., `selftest`, `study`: tools/ship/studyRunner.mjs --study <a name from tools/ship/studyJobs.mjs's registry>,
//   `gate`: one *-selfcheck.mjs of the engine, run with a time limit, or `verify`: tools/ship/verify.mjs, the ship's whole check), the round numbers (digits only), a target and a commit; THE PEER BUILDS THE
//   COMMAND LINE ITSELF from those fields (argvFor), refuses any field it does not know, and refuses a job whose HMAC-SHA256 signature (a secret each peer holds) does not verify. A job text is data.
//   THE CLAIM IS THE PUSH: two peers that both write claims/<id>.json and push cannot both succeed, so the one whose push is refused has lost and goes on to the next job. A claim carries a heartbeat; one that has missed STALE_BEATS beats is dead and may be taken over.
"use strict";
import crypto from "node:crypto";

export const VERSION = 1, QUEUE_BRANCH = "peer-jobs", BEAT_S = 600, STALE_BEATS = 3, MAX_ROUNDS = 8, MAX_AFTER = 8;
// A failed run is tried again (the runner resumes where it stopped) up to MAX_ATTEMPTS times, RETRY_S apart; a result file above RESULT_MAX_BYTES is left out (a git host refuses 100 MB); a saved state file above STATE_MAX_BYTES is not shared.
export const MAX_ATTEMPTS = 3, RETRY_S = 600, RESULT_MAX_BYTES = 90e6, STATE_MAX_BYTES = 40e6, PRESENCE_FRESH_S = 1800;
export const KINDS = Object.freeze(["rounds", "selftest", "study", "gate", "verify"]), GPU = Object.freeze(["any", "required", "forbidden"]);
const ID = /^[a-z0-9][a-z0-9-]{2,62}$/, STUDY = /^[a-z0-9][a-z0-9-]{2,62}$/, ROUND = /^\d{1,3}$/, SHA = /^[0-9a-f]{40}$/, ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/, PEER = /^[A-Za-z0-9][\w.-]{0,39}$/, TEXT = /^[\x20-\x7e]{0,200}$/, CPU = /^[\w .()@-]{1,40}$/;
const FIELDS = new Set(["version", "id", "kind", "rounds", "study", "gate", "timeoutS", "shipVersion", "afterVerdict", "freshClone", "workers", "zip", "target", "priority", "preempt", "created", "expires", "after", "commit", "by", "note", "sig"]), TARGET_FIELDS = new Set(["gpu", "minCores", "peers", "cpuMatch", "adapter", "platform"]);
// 2026-12-07 -- A GATE JOB, AND A REQUEST FOR ONE (Keith: "lets build the gate job kind for the peer runner"). A cloud session cannot see what a gate does on Keith's boxes (the 2026-12-07 publish went red on Windows
// only, where a symlink needs a right the account lacks), so a gate job runs ONE *-selfcheck.mjs of the engine at the job's commit, with a time limit, and its verdict is the result. A session holds no key: it pushes an
// UNSIGNED REQUEST (requests/<id>.json, only ever a gate), which runs nowhere until a holder of the key APPROVES it (signs it into jobs/<id>.json), except on a peer whose owner ticked "run gate requests without my
// approval" (off by default; such a peer trusts everyone who can push to the repo, and still runs only a commit that is on a branch of origin). `target.platform` lets a request ask for a Windows, Linux or Mac box.
export const GATE_TIMEOUT_S = 600, GATE_MAX_TIMEOUT_S = 3600, PLATFORMS = Object.freeze(["win32", "linux", "darwin"]);
// 2026-12-07 -- A VERIFY JOB (Keith: "could we also push a Verify request through the peer rig jobs?"): tools/ship/verify.mjs, the ship's whole hard-fail check, at the job's commit on the peer's box, with a time limit
// (VERIFY_TIMEOUT_S unless it names one, 60 to VERIFY_MAX_TIMEOUT_S) and, if it names one, the version it would ship as (`shipVersion`, passed as --version). Nothing else of verify's reaches its command line
// (never --skip-qa). Requested and approved exactly as a gate; its verdict is final too. Keith ("afterverdict too."): a verify that asks for it (`afterVerdict: true`) goes on to the ritual's next step,
// tools/ship/afterVerdict.mjs, IN THE SAME CHECKOUT and only after ALL GREEN: verify rewrites the timing record afterVerdict's gates read, so afterVerdict must see the tree verify left (v4815).
// One limit covers both (VERIFY_AFTER_TIMEOUT_S unless the job names one); afterVerdict gets what verify left of it. The defaults were 3600 and 7200 until Keith's Windows box (12 cores) took 3025 s
// for one verify (2026-12-07): 84% of an hour is too near the cap, and a verify killed at the limit is an hour thrown away, so 5400 and 9000.
// And (Keith: "we would also want to be able to initiate a new clone for the verdict and afterverdict to use.") a verify may run in a FRESH, FULL CLONE of the engine's origin (`freshClone: true`)
// instead of a worktree of the peer's checkout: its own .git and the whole history, whatever that checkout is.
export const VERIFY_TIMEOUT_S = 5400, VERIFY_AFTER_TIMEOUT_S = 9000, VERIFY_MAX_TIMEOUT_S = 14400, REQUEST_KINDS = Object.freeze(["gate", "verify"]), AFTER_VERDICT_ARGV = Object.freeze(["tools/ship/afterVerdict.mjs"]);
// 2026-12-07 (Keith: "are we able to do the verify and afterverdict on the publish we are still doing?" -- not yet: the job's checkout lacked two things the ship skill's Windows route (7b, 7c) gives a
// verified clone). LINKED_DIRS are what every job's checkout borrows from the peer's own engine checkout, paths under WebGLEngine/: node_modules, and tools/render-qa/node_modules, where Playwright
// is installed and the browser gates find it (without it v4819's clone-verify went DO NOT SHIP on 103 reds that were that one fact). VERIFY_BOX_FILES are the box's own sweep records a verify
// carries from one run to the next: both, not only the timings (v4935's verdict without them took 82 minutes, called 480 gates over budget and capped one).
export const LINKED_DIRS = Object.freeze(["node_modules", "tools/render-qa/node_modules"]), VERIFY_BOX_FILES = Object.freeze(["tools/ship/sweep-timings.local.json", "tools/ship/sweep-rotation.local.json"]);
const SHIP_VERSION = /^v\d{3,6}$/;
const GATE = /^(?:[A-Za-z0-9_][\w.-]{0,63}\/){0,7}[A-Za-z0-9_][\w.-]{0,79}-selfcheck\.mjs$/;
// 2026-12-05 -- A GPU CLASS, PROVEN AT CLAIM TIME (Keith: "Would we need the peer to report having a gpu before accepting a rig job that requires a gpu?"). `gpu` says only
// whether `nvidia-smi` lists a card, so the Intel box's integrated GPU reads as none, and a box with the card can still fail to run (the 1080's dxcompiler error 87). A target's
// `adapter` names a class, "vendor/architecture" as the engine's per-adapter tables key it (render/denoiseDevice.mjs: "intel/gen-9", "nvidia/pascal"), and a peer matches it only with
// a PROBE that ran a compute dispatch on that adapter and read back the right numbers within PROBE_FRESH_S (tools/ship/gpuProbe.mjs, in its own process). A software adapter never matches.
export const PROBE_FRESH_S = 900;
const ADAPTER = /^[a-z0-9][a-z0-9-]{0,23}\/[a-z0-9][a-z0-9-]{0,31}$/;
/** The engine's native adapter key, "platform/vendor/architecture", from a probe's adapter info; null without a vendor. */
export const adapterKey = (platform, info) => (info && info.vendor ? `${platform}/${String(info.vendor).toLowerCase()}/${String(info.architecture || "").toLowerCase()}` : null);
/** { ok, why }: whether a peer's probe (`caps.probe` = { ok, key, software, at }) shows a working adapter of class `want` ("vendor/architecture") at `now`. */
export function adapterMatches(probe, want, now) {
    if (!probe) return { ok: false, why: `needs a ${want} GPU, and this peer has not probed one` };
    if (probe.ok !== true) return { ok: false, why: `needs a ${want} GPU, and this peer's probe failed${probe.reason ? ": " + String(probe.reason).slice(0, 80) : ""}` };
    if (probe.software === true) return { ok: false, why: `needs a ${want} GPU, and this peer's adapter is a software one` };
    const at = typeof probe.at === "string" && ISO.test(probe.at) ? Date.parse(probe.at) : NaN;
    if (!(Number.isFinite(at) && Number.isFinite(now) && (now - at) / 1000 <= PROBE_FRESH_S && now >= at)) return { ok: false, why: `needs a ${want} GPU, and this peer's probe is not from the last ${PROBE_FRESH_S} s` };
    if (typeof probe.key !== "string" || !probe.key.toLowerCase().endsWith("/" + want)) return { ok: false, why: `needs a ${want} GPU, and this peer's is ${probe.key || "unnamed"}` };
    return { ok: true, why: "" };
}
const isInt = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
const limited = (kind) => kind === "gate" || kind === "verify";
/** The time limit a job runs under, in seconds (a verify's covers its afterVerdict too): its own timeoutS, else its kind's default (a gate GATE_TIMEOUT_S, a verify VERIFY_TIMEOUT_S, or VERIFY_AFTER_TIMEOUT_S
 *  when it goes on to afterVerdict); 0 (none) for the other kinds. */
export const limitOf = (spec) => (!spec || !limited(spec.kind) ? 0 : spec.timeoutS || (spec.kind === "gate" ? GATE_TIMEOUT_S : spec.afterVerdict === true ? VERIFY_AFTER_TIMEOUT_S : VERIFY_TIMEOUT_S));
/** Whether `x` is a job id (3 to 63 characters of a-z, 0-9 and -, starting with a letter or digit): what a command checks before it makes a file name of it. */
export const isId = (x) => typeof x === "string" && ID.test(x);
/** JSON with the keys of every object sorted, so a signature does not depend on the order a file was written in. */
export function canonical(v) {
    if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
    if (v && typeof v === "object") return "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical(v[k])).join(",") + "}";
    return JSON.stringify(v);
}
const body = (spec) => { const { sig, ...rest } = spec || {}; return canonical(rest); };
/** HMAC-SHA256 (hex) of the job without its `sig`. */
export const sign = (spec, key) => crypto.createHmac("sha256", String(key)).update(body(spec)).digest("hex");
// 2026-12-08 -- THE DOCK'S CARD (Keith: "a popup window notification that there was a request waiting for approval ... with approve and reject buttons on the popup"). The card shows a request in one
// process and its Approve signs it in another, so what was SHOWN travels as one hash: specDigest of the request exactly as read (canonical, so the order a file was written in does not matter).
// `approve --digest <it>` signs only while the waiting request still hashes to it; Q.approve then refuses one that changes between that read and the signature.
/** SHA-256 (hex) of a request exactly as read: what an approver was shown, as one value a page can send back. */
export const specDigest = (spec) => crypto.createHash("sha256").update(canonical(spec)).digest("hex");
/** A digest's shape: 64 lower-case hex characters. */
export const DIGEST = /^[0-9a-f]{64}$/;
// 2026-12-08 -- Keith, of a watcher's "request <id>: NOT RUN (waiting for approval ...)" line: "it could also include the dos command to copy and run, to approve it". The lines a waiting
// request's row carries: the folder of the checkout this command runs from (an approval needs a checkout whose peerJobsCmd has `approve`: Keith's first try was an older folder whose had not),
// then `approve --id` for that ONE request -- interactive, so it still shows the request and asks y/r -- one line each, to copy. `id` is a request id the queue already checked (P.isId).
export function approveHint(id, engDir, platform = process.platform) {
    const dir = String(engDir), win = platform === "win32";
    const quoted = win ? (/[\s"&()^%!<>|]/.test(dir) ? '"' + dir.replace(/"/g, "") + '"' : dir) : (/^[\w@%+=:,./-]+$/.test(dir) ? dir : "'" + dir.replace(/'/g, "'\\''") + "'");
    return ["to approve it, copy and run these two lines (this runner's own checkout):", (win ? "cd /d " : "cd ") + quoted, "node tools/ship/peerJobsCmd.mjs approve --id " + id];
}
/** The words `approve` shows for a request, one line each (the dock's card shows the same): what runs, the commit, who asked and when, the target, and the note when there is one. */
export function approvalLines(s) {
    const what = s.kind === "gate" ? "gate     " + s.gate
        : "verify   tools/ship/verify.mjs" + (s.shipVersion ? " --version " + s.shipVersion : "") + (s.afterVerdict ? ", then tools/ship/afterVerdict.mjs in the same checkout if ALL GREEN" : "") + (s.freshClone ? ", in a fresh full clone of origin" : "");
    return [what + (s.timeoutS ? `, killed after ${s.timeoutS} s` : `, killed after ${limitOf(s)} s (the default)`), `commit   ${s.commit}`, `asked by ${s.by} at ${s.created}`, `target   ${JSON.stringify(s.target)}`, ...(s.note ? ["note     " + s.note] : []), ...(s.preempt === true ? ["run now  yes: a peer running a long job pauses it for this one"] : [])];
}
/** The requests waiting for an approver, from a queue read (peerJobsQueue's read): every request file without a result, in file order, each with its id (null when it has none), its digest, its
 *  first three refusals, and whether it may be approved (valid, not cancelled). A request that is not JSON is listed (it can still be rejected by its file's id) with a null digest. */
export function pendingOf(st) {
    const out = [];
    for (const r of (st && st.requests) || []) {
        const id = r.spec && isId(r.spec.id) ? r.spec.id : null;
        if (id && st.done && st.done[id]) continue;
        const errors = (r.errors || []).slice(0, 3), cancelled = !!(id && st.cancels && st.cancels[id]);
        out.push({ id, file: r.file, digest: r.spec ? specDigest(r.spec) : null, errors, approvable: !!id && errors.length === 0 && !cancelled, ...(cancelled ? { cancelled: true } : {}), spec: r.spec });
    }
    return out;
}
/** True only for a 64-hex signature equal to the HMAC of the job under `key` (a missing or empty key never verifies). */
export function verify(spec, key) {
    if (!spec || typeof spec.sig !== "string" || !/^[0-9a-f]{64}$/.test(spec.sig) || typeof key !== "string" || key.length === 0) return false;
    return crypto.timingSafeEqual(Buffer.from(spec.sig, "hex"), Buffer.from(sign(spec, key), "hex"));
}
/** The reasons a job is not acceptable (an empty list: it is). Strict: an unknown field is a reason, so nothing rides along. */
export function validateJob(spec) {
    const e = [];
    if (!spec || typeof spec !== "object" || Array.isArray(spec)) return ["the job is not an object"];
    for (const k of Object.keys(spec)) if (!FIELDS.has(k)) e.push(`unknown field ${JSON.stringify(k)}`);
    if (spec.version !== VERSION) e.push(`version must be ${VERSION}`);
    if (typeof spec.id !== "string" || !ID.test(spec.id)) e.push("id must be 3 to 63 characters of a-z, 0-9 and -, starting with a letter or digit");
    if (!KINDS.includes(spec.kind)) e.push(`kind must be one of ${KINDS.join(", ")}`);
    if (spec.kind === "rounds") {
        if (!Array.isArray(spec.rounds) || spec.rounds.length < 1 || spec.rounds.length > MAX_ROUNDS || !spec.rounds.every((r) => typeof r === "string" && ROUND.test(r)) || new Set(spec.rounds).size !== spec.rounds.length) e.push(`rounds must be 1 to ${MAX_ROUNDS} different strings of 1 to 3 digits`);
    } else if (spec.kind === "selftest" && spec.rounds !== undefined && !(Array.isArray(spec.rounds) && spec.rounds.length === 0)) e.push("a selftest takes no rounds");
    // 2026-11-26 -- a STUDY names one entry of tools/ship/studyJobs.mjs's closed registry; the name is all it carries, and the runner at the job's commit refuses a name its registry does not hold
    if (spec.kind === "study") {
        if (typeof spec.study !== "string" || !STUDY.test(spec.study)) e.push("study must be 3 to 63 characters of a-z, 0-9 and -, starting with a letter or digit");
        if (spec.rounds !== undefined && !(Array.isArray(spec.rounds) && spec.rounds.length === 0)) e.push("a study takes no rounds");
    } else if (spec.study !== undefined) e.push("only a study job names a study");
    // 2026-12-07 -- a GATE names one *-selfcheck.mjs as a plain path under WebGLEngine/ (no "." or ".." part, nothing starting with "-" or "/", no "\\"); it takes no rounds, workers or zip; only it has a time limit
    if (spec.kind === "gate") {
        if (typeof spec.gate !== "string" || spec.gate.length > 200 || !GATE.test(spec.gate)) e.push("gate must be a path under WebGLEngine/ ending in -selfcheck.mjs, like tools/ship/peerJobs-selfcheck.mjs (no . or .. part, no leading / or -, no \\)");
        if (spec.rounds !== undefined && !(Array.isArray(spec.rounds) && spec.rounds.length === 0)) e.push("a gate takes no rounds");
        if (spec.workers !== undefined || spec.zip !== undefined) e.push("a gate takes no workers and no zip");
        if (spec.timeoutS !== undefined && !isInt(spec.timeoutS, 10, GATE_MAX_TIMEOUT_S)) e.push(`timeoutS must be an integer from 10 to ${GATE_MAX_TIMEOUT_S}`);
    } else if (spec.gate !== undefined) e.push("only a gate job names a gate");
    if (spec.kind === "verify") {
        if (spec.rounds !== undefined && !(Array.isArray(spec.rounds) && spec.rounds.length === 0)) e.push("a verify takes no rounds");
        if (spec.workers !== undefined || spec.zip !== undefined) e.push("a verify takes no workers and no zip");
        if (spec.timeoutS !== undefined && !isInt(spec.timeoutS, 60, VERIFY_MAX_TIMEOUT_S)) e.push(`a verify's timeoutS must be an integer from 60 to ${VERIFY_MAX_TIMEOUT_S}`);
        if (spec.shipVersion !== undefined && !(typeof spec.shipVersion === "string" && SHIP_VERSION.test(spec.shipVersion))) e.push("shipVersion must be v and 3 to 6 digits, like v4942");
        if (spec.afterVerdict !== undefined && typeof spec.afterVerdict !== "boolean") e.push("afterVerdict must be true or false");
        if (spec.freshClone !== undefined && typeof spec.freshClone !== "boolean") e.push("freshClone must be true or false");
    } else {
        if (spec.shipVersion !== undefined) e.push("only a verify job names a ship version");
        if (spec.afterVerdict !== undefined) e.push("only a verify job runs afterVerdict after it");
        if (spec.freshClone !== undefined) e.push("only a verify job runs in a fresh clone");
    }
    if (spec.timeoutS !== undefined && !limited(spec.kind)) e.push("only a gate or verify job has a time limit (timeoutS)");
    if (spec.workers !== undefined && !isInt(spec.workers, 1, 64)) e.push("workers must be an integer from 1 to 64");
    if (spec.zip !== undefined && typeof spec.zip !== "boolean") e.push("zip must be true or false");
    const t = spec.target;
    if (!t || typeof t !== "object" || Array.isArray(t)) e.push("target is required: { gpu, minCores, peers, cpuMatch }");
    else {
        for (const k of Object.keys(t)) if (!TARGET_FIELDS.has(k)) e.push(`unknown target field ${JSON.stringify(k)}`);
        if (!GPU.includes(t.gpu)) e.push(`target.gpu must be one of ${GPU.join(", ")}`);
        if (t.minCores !== undefined && !isInt(t.minCores, 1, 256)) e.push("target.minCores must be an integer from 1 to 256");
        if (t.peers !== undefined && t.peers !== null && !(Array.isArray(t.peers) && t.peers.length >= 1 && t.peers.length <= 16 && t.peers.every((p) => typeof p === "string" && PEER.test(p)))) e.push("target.peers must be null or 1 to 16 peer names");
        if (t.cpuMatch !== undefined && !(typeof t.cpuMatch === "string" && CPU.test(t.cpuMatch))) e.push("target.cpuMatch must be 1 to 40 plain characters");
        if (t.adapter !== undefined && !(typeof t.adapter === "string" && ADAPTER.test(t.adapter))) e.push("target.adapter must be vendor/architecture in lower case, like intel/gen-9");
        if (t.platform !== undefined && !PLATFORMS.includes(t.platform)) e.push(`target.platform must be one of ${PLATFORMS.join(", ")}`);
    }
    if (spec.priority !== undefined && !isInt(spec.priority, -9, 9)) e.push("priority must be an integer from -9 to 9");
    // 2026-12-11 -- RUN NOW (Keith: "if a new rig job came in with a RUN Now priority, such as a publish verify, could it pause current job and pick up the new RUN now job?"): only a gate or a verify may
    // pre-empt -- a short run under a time limit, so what it pauses waits a bounded time; a rounds or study job pausing another long job for itself would gain nothing
    if (spec.preempt !== undefined && typeof spec.preempt !== "boolean") e.push("preempt must be true or false");
    else if (spec.preempt === true && !limited(spec.kind)) e.push("only a gate or verify job may pre-empt (preempt): a run-now job is short and has a time limit");
    if (typeof spec.created !== "string" || !ISO.test(spec.created) || !Number.isFinite(Date.parse(spec.created))) e.push("created must be an ISO UTC time like 2026-11-23T12:00:00Z");
    if (spec.expires !== undefined && (typeof spec.expires !== "string" || !ISO.test(spec.expires) || !Number.isFinite(Date.parse(spec.expires)) || !(Date.parse(spec.expires) > Date.parse(spec.created)))) e.push("expires must be an ISO UTC time after created");
    if (spec.after !== undefined && !(Array.isArray(spec.after) && spec.after.length <= MAX_AFTER && spec.after.every((a) => typeof a === "string" && ID.test(a) && a !== spec.id) && new Set(spec.after).size === spec.after.length)) e.push(`after must be up to ${MAX_AFTER} other job ids`);
    if (typeof spec.commit !== "string" || !SHA.test(spec.commit)) e.push("commit must be a 40-character lowercase hex commit id");
    if (typeof spec.by !== "string" || !PEER.test(spec.by)) e.push("by must be a short name");
    if (spec.note !== undefined && !(typeof spec.note === "string" && TEXT.test(spec.note))) e.push("note must be up to 200 printable ASCII characters");
    return e;
}
/** The command line a peer runs for a job, built here from validated fields only (argv for `node`, relative to the checkout of the job's commit). `workers` is capped at the peer's cores. */
export function argvFor(spec, caps) {
    const bad = validateJob(spec);
    if (bad.length) throw new Error("peerJobs.argvFor: " + bad[0]);
    const workers = Math.max(1, Math.min(spec.workers || caps.cores, caps.cores));
    if (spec.kind === "selftest") return ["tools/ship/rigRunner.mjs", "--selftest"];
    if (spec.kind === "study") return ["tools/ship/studyRunner.mjs", "--study", spec.study, "--workers", String(workers)];
    if (spec.kind === "gate") return [spec.gate];   // (a gate always runs in a worktree of the peer's checkout; only a verify may ask for a fresh clone)
    if (spec.kind === "verify") return ["tools/ship/verify.mjs", ...(spec.shipVersion ? ["--version", spec.shipVersion] : [])];
    return ["tools/ship/rigRunner.mjs", "--rounds", spec.rounds.join(","), "--workers", String(workers), ...(spec.zip === false ? [] : ["--zip"])];
}
/** { ok, why }: whether a peer with `caps` = { name, cores, gpu, cpu, platform?, probe? } is one the target asks for; a target's `adapter` is read against the probe at `now` (adapterMatches). */
export function matches(caps, target, now) {
    if (!caps || !target) return { ok: false, why: "no peer or no target" };
    if (target.gpu === "required" && caps.gpu !== true) return { ok: false, why: "needs a GPU" };
    if (target.gpu === "forbidden" && caps.gpu === true) return { ok: false, why: "wants a box without a GPU" };
    if (target.minCores !== undefined && !(caps.cores >= target.minCores)) return { ok: false, why: `needs ${target.minCores} cores` };
    if (target.peers && !target.peers.includes(caps.name)) return { ok: false, why: "names other peers" };
    if (target.cpuMatch && !String(caps.cpu || "").toLowerCase().includes(target.cpuMatch.toLowerCase())) return { ok: false, why: `needs a CPU matching ${target.cpuMatch}` };
    if (target.adapter) { const a = adapterMatches(caps.probe, target.adapter, now); if (!a.ok) return a; }
    if (target.platform && caps.platform !== target.platform) return { ok: false, why: `needs a ${target.platform} box` };
    return { ok: true, why: "" };
}
/** The reasons an unsigned REQUEST (requests/<id>.json) is not acceptable: a job's reasons, and a request is only ever a gate or a verify and carries no signature (approving it is what signs it). */
export function validateRequest(spec) {
    const e = validateJob(spec);
    if (spec && typeof spec === "object" && !Array.isArray(spec)) {
        if (!REQUEST_KINDS.includes(spec.kind)) e.push("a request is only for a gate or verify job");
        if (spec.sig !== undefined) e.push("a request carries no signature (approving it signs it)");
    }
    return e;
}
/**
 * Whether this peer may run one entry of the folder, `entry` = { from: "jobs" | "requests", spec, errors }: { ok, why }. A JOB only when it is valid and its signature verifies under `key`. An unsigned REQUEST only
 * when it is a valid gate request, no job of its id exists (an approved request runs as its signed job), and this peer opted in (`runRequests` true: off by default).
 */
export function mayRun(entry, { key, runRequests = false, jobIds = new Set() } = {}) {
    if (!entry || !entry.spec || (entry.errors && entry.errors.length)) return { ok: false, why: (entry && entry.errors && entry.errors[0]) || "unreadable" };
    if (entry.from === "requests") {
        const bad = validateRequest(entry.spec);
        if (bad.length) return { ok: false, why: bad[0] };
        if (jobIds.has(entry.spec.id)) return { ok: false, why: "approved: it runs as the signed job" };
        if (runRequests !== true) return { ok: false, why: "waiting for approval (this peer runs no unsigned request)" };
        return { ok: true, why: "" };
    }
    if (!verify(entry.spec, key)) return { ok: false, why: "the signature does not verify under this peer's key" };
    return { ok: true, why: "" };
}
/**
 * 2026-12-07 (verify-a7a5c0b5-tpp2r3 on Greener: git's CRLF warning filled the 200 characters kept, and its fatal line, the reason, was cut off): git's own words on one line, at most `n`
 * characters, its "warning:" lines left out unless nothing else was said.
 */
export function gitWords(text, n = 300) {
    const lines = String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean), said = lines.filter((l) => !/^warning:/i.test(l));
    return (said.length ? said : lines).join(" | ").slice(0, n);
}
/**
 * 2026-12-07 (the same job: its fresh clone filled the disk, the checkout failed, and the queue's own git could not then write its index): whether there is room for a fresh clone where it goes.
 * It needs the peer checkout's packed history (`packBytes`; the clone borrows it and keeps its own copy), the commit's files (`treeBytes`), and FRESH_CLONE_SPARE_BYTES for what the verify
 * writes and for the queue. A size that could not be measured (not a number, or below 0) blocks nothing and is said. { ok, why }.
 */
export const FRESH_CLONE_SPARE_BYTES = 2e9;
export function cloneRoom(freeBytes, packBytes, treeBytes, spare = FRESH_CLONE_SPARE_BYTES) {
    const gb = (b) => (b / 1e9).toFixed(1) + " GB", fine = (x) => Number.isFinite(x) && x >= 0;
    if (![freeBytes, packBytes, treeBytes].every(fine)) return { ok: true, why: `not measured (free ${fine(freeBytes) ? gb(freeBytes) : "unknown"}, history ${fine(packBytes) ? gb(packBytes) : "unknown"}, files ${fine(treeBytes) ? gb(treeBytes) : "unknown"}): the clone goes ahead` };
    const need = packBytes + treeBytes + spare;
    if (freeBytes >= need) return { ok: true, why: `${gb(freeBytes)} free, ${gb(need)} needed` };
    return { ok: false, why: `only ${gb(freeBytes)} free where the clone goes, and a fresh clone needs ${gb(need)} (${gb(packBytes)} of history, ${gb(treeBytes)} of files, ${gb(spare)} to spare): make room and it is tried again` };
}
/**
 * 2026-12-12 (Keith, the v4945 rig: two gate requests and a verify each failed on Greener with "No space left on device", each spent an attempt of its three, and the half-made folders took more of the
 * disk: "we will need to have the disk space checker skip the report if not enough disk space and report that, and allow it to re-run, if possible"). cloneRoom above guarded a fresh clone only, and
 * its answer was a FAILED attempt. These three make a shortage a WAIT: roomFor says whether the job's folder fits (a fresh clone by cloneRoom; every other job, a checkout of the commit, by
 * checkoutRoom: its files plus WORKTREE_SPARE_BYTES, the objects being the peer's own), `reserve` is a floor the peer keeps free beyond that (its --min-free-gb), and noRoom reads git's and the
 * system's own words for a disk that filled in the middle. decide() turns a short answer into `wait`, and the runner releases a claim it already holds without counting an attempt.
 */
export const WORKTREE_SPARE_BYTES = 1e9;
export function checkoutRoom(freeBytes, treeBytes, spare = WORKTREE_SPARE_BYTES) {
    const gb = (b) => (b / 1e9).toFixed(1) + " GB", fine = (x) => Number.isFinite(x) && x >= 0;
    if (![freeBytes, treeBytes].every(fine)) return { ok: true, why: `not measured (free ${fine(freeBytes) ? gb(freeBytes) : "unknown"}, files ${fine(treeBytes) ? gb(treeBytes) : "unknown"}): the checkout goes ahead` };
    const need = treeBytes + spare;
    if (freeBytes >= need) return { ok: true, why: `${gb(freeBytes)} free, ${gb(need)} needed` };
    return { ok: false, why: `only ${gb(freeBytes)} free where the job's folder goes, and a checkout of the commit needs ${gb(need)} (${gb(treeBytes)} of files, ${gb(spare)} to spare)` };
}
export function roomFor(spec, freeBytes, sizes, reserve = 0) {
    const sz = sizes || {}, keep = Number.isFinite(reserve) && reserve > 0 ? reserve : 0, fresh = !!spec && spec.kind === "verify" && spec.freshClone === true;
    const base = fresh ? cloneRoom(freeBytes, sz.packBytes, sz.treeBytes) : checkoutRoom(freeBytes, sz.treeBytes);
    if (!keep || !Number.isFinite(freeBytes) || freeBytes < 0) return base;
    const need = (fresh ? (sz.packBytes + sz.treeBytes + FRESH_CLONE_SPARE_BYTES) : (sz.treeBytes + WORKTREE_SPARE_BYTES)) + keep;
    if (!base.ok || !Number.isFinite(need) || freeBytes >= need) return base;
    const gb = (b) => (b / 1e9).toFixed(1) + " GB";
    return { ok: false, why: `only ${gb(freeBytes)} free where the job's folder goes, and this peer keeps ${gb(keep)} free beyond the ${gb(need - keep)} the job needs (--min-free-gb)` };
}
export const NO_ROOM_WORDS = /no space left on device|not enough space on the disk|there is not enough space|disk full|out of disk ?space|\bENOSPC\b/i;
export const noRoom = (text) => NO_ROOM_WORDS.test(String(text || ""));
/**
 * 2026-12-28 -- WHAT KIND OF TROUBLE THE QUEUE'S GIT IS IN, from its own words, because each kind has another answer (a peer's watcher died on "Invalid username or token"):
 *   "auth"     the host refused the sign-in: only a person can mend it; the peer waits                 "network"  the host cannot be reached: the peer waits
 *   "disk"     no room                                                                                "lock"     another git holds this checkout, or one that was killed left its lock behind
 *   "corrupt"  THIS checkout is damaged: it is only a copy, so a new one is made beside it            "other"    none of these words
 * What the remote says about itself ("remote: ...") never makes this checkout "corrupt".
 */
export function queueTrouble(text) {
    const t = String(text || ""), own = t.split(/\r?\n| \| /).filter((l) => !/^\s*remote:/i.test(l)).join("\n");
    if (/authentication failed|invalid username or token|invalid credentials|could not read (?:username|password)|terminal prompts disabled|interactivity has been disabled|permission denied \(publickey|repository not found|returned error: 40[134]\b|authentication required/i.test(t)) return "auth";
    if (noRoom(t)) return "disk";
    if (/\.lock'?: File exists|another git process seems to be running|unable to create '[^']*\.lock'|cannot lock ref/i.test(own)) return "lock";
    if (/not a git repository|index file (?:corrupt|smaller than expected|open failed)|bad signature|bad index file|loose object [0-9a-f]+ .*is corrupt|object file .* is empty|bad object|unable to read (?:tree|sha1 file)|could not parse object|invalid sha1 pointer|unable to resolve reference|appears to be broken|bad (?:numeric )?config|packfile .* (?:cannot be accessed|does not match|is far too short)|bad pack|did not send all necessary objects|inflate: data stream error|missing (?:blob|tree|commit)|no such remote|'[\w.-]+' does not appear to be a git repository|No such file or directory: .*\.git|unable to unpack/i.test(own)) return "corrupt";
    if (/could not resolve host|failed to connect|couldn't connect|connection (?:timed out|refused|reset|was reset)|operation timed out|returned error: \d{3}|unable to access|rpc failed|early eof|unexpected disconnect|ssl|tls|remote end hung up|could not read from remote repository|does not appear to be a git repository/i.test(t)) return "network";
    return "other";
}
/**
 * A gate job's verdict from how its process ended: { status: "ok" | "red" | "timeout", note }. `code` is the exit code, `timedOut` whether the time limit killed it, `log` its output (its FAIL rows are counted and the first
 * quoted). Exit 0 is ok whatever the log says (a gate's exit code is its verdict). A gate's verdict is FINAL: a red gate is the answer, not a run to try again.
 */
export function gateOutcome(code, timedOut, timeoutS, log, what = "the gate") {
    // 2026-12-07: verify's own rows are "[verify] FAIL  ...": those count too
    const fails = String(log || "").split("\n").filter((l) => /^\s*(?:\[verify\]\s+)?FAIL\s/.test(l)), first = fails.length ? fails[0].trim().replace(/\s+/g, " ").slice(0, 120) : "";
    if (timedOut) return { status: "timeout", note: `no end in ${timeoutS} s: killed${fails.length ? `; ${fails.length} FAIL row(s) before it, the first: ${first}` : ""}` };
    if (code === 0) return { status: "ok", note: "" };
    return { status: "red", note: `${what} exited ${code}${fails.length ? `; ${fails.length} FAIL row(s), the first: ${first}` : "; no FAIL row in its output"}` };
}
/**
 * The verdict of a verify that asked for afterVerdict: `v` is gateOutcome's answer for verify; `code`, `timedOut` and `log` are afterVerdict's (`code` null when it did not run). A verify that is not ok is
 * the answer, and afterVerdict was not run. Else afterVerdict's exit decides: 0 ok; 3 "not-graded" (a shallow clone cannot grade the gates that read history: never a pass, its own words kept);
 * any other exit red, counting its RED rows; killed at the limit, "timeout".
 */
export function afterVerdictOutcome(v, code, timedOut, log) {
    if (v.status !== "ok") return { status: v.status, note: `afterVerdict not run (it runs only after ALL GREEN); ${v.note}` };
    const lines = String(log || "").split("\n"), reds = lines.filter((l) => /^\s*RED\s/.test(l)), last = lines.filter((l) => l.startsWith("[afterVerdict] ")).pop() || "";
    const first = reds.length ? `; ${reds.length} RED row(s), the first: ${reds[0].trim().replace(/\s+/g, " ").slice(0, 100)}` : "";
    if (timedOut) return { status: "timeout", note: `verify ALL GREEN; afterVerdict had no end within the limit: killed${first}` };
    if (code === 0) return { status: "ok", note: "verify ALL GREEN; afterVerdict green" };
    if (code === 3) return { status: "not-graded", note: `verify ALL GREEN; afterVerdict NOT GRADED: ${last.slice(15, 200)}` };
    return { status: "red", note: `verify ALL GREEN; afterVerdict exited ${code}${first || "; no RED row in its output"}` };
}
/** A verify request's id when none is given: verify-<the commit's first 8>-<the time in seconds, base 36>. */
export const verifyId = (commit, now) => `verify-${String(commit).slice(0, 8)}-${Math.floor(now / 1000).toString(36)}`;
/** A request's id when none is given: gate-<the gate's name in lower case, up to 30>-<the commit's first 8>-<the time in seconds, base 36>. */
export function gateId(gate, commit, now) {
    const name = String(gate).split("/").pop().replace(/-selfcheck\.mjs$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "gate";
    return `gate-${name}-${String(commit).slice(0, 8)}-${Math.floor(now / 1000).toString(36)}`;
}
/** A claim record. */
export const makeClaim = (peer, job, now) => ({ version: VERSION, id: job.id, peer: peer.name, host: peer.host || "", commit: job.commit, since: new Date(now).toISOString(), beat: new Date(now).toISOString() });
/** Seconds since a claim's last beat (Infinity for a claim that has none or an unreadable one). */
export function claimAge(claim, now) { const t = claim && typeof claim.beat === "string" && ISO.test(claim.beat) ? Date.parse(claim.beat) : NaN; return Number.isFinite(t) ? (now - t) / 1000 : Infinity; }
/** A claim is alive while it has not missed STALE_BEATS beats. */
export const claimFresh = (claim, now) => claimAge(claim, now) <= STALE_BEATS * BEAT_S;
/**
 * What this peer should do with one job: { action: "run" | "wait" | "skip", reason }. `state` = { claims: { id: claim }, done: { id: { status } }, cancels: { id: true }, busy: bool, now }.
 * THE ORDER IS THE POINT: a job that is done, cancelled or expired is never run, and is checked before anything about this peer, so a peer that has been busy for a day finds out a job is no longer needed before it asks whether it is free.
 */
export function decide(job, caps, state) {
    const { claims = {}, done = {}, cancels = {}, busy = false, now, room = null } = state || {};
    if (cancels[job.id]) return { action: "skip", reason: "cancelled" };
    if (done[job.id]) return { action: "skip", reason: "already done" };
    if (job.expires && now > Date.parse(job.expires)) return { action: "skip", reason: "expired" };
    const m = matches(caps, job.target, now);
    if (!m.ok) return { action: "skip", reason: "not for this peer: " + m.why };
    const after = job.after || [], failed = after.filter((a) => done[a] && done[a].status !== "ok"), unmet = after.filter((a) => !done[a]);
    if (failed.length) return { action: "skip", reason: "a job it comes after failed: " + failed.join(", ") };
    if (unmet.length) return { action: "wait", reason: "comes after " + unmet.join(", ") };
    const at = (state && state.attempts && state.attempts[job.id]) || null;
    if (at && at.n >= MAX_ATTEMPTS) return { action: "skip", reason: `failed ${at.n} times` };
    if (at && Number.isFinite(Date.parse(at.at)) && now < Date.parse(at.at) + RETRY_S * 1000) return { action: "wait", reason: `retrying after a failure (attempt ${at.n + 1} of ${MAX_ATTEMPTS})` };
    const c = claims[job.id];
    if (c && c.peer !== caps.name && claimFresh(c, now)) return { action: "skip", reason: "claimed by " + c.peer };
    // 2026-12-12: a job whose folder does not fit here WAITS: nothing is claimed and no attempt is counted, and the next pass asks again (see roomFor)
    if (room && room.ok === false) return { action: "wait", reason: "not enough disk space: " + room.why + " (not claimed, no attempt counted: it is looked at again every pass)" };
    if (c && c.peer === caps.name) return { action: "run", reason: "resuming this peer's own claim" };
    if (busy) return { action: "wait", reason: "this peer is busy" };
    return { action: "run", reason: c ? "taking over a stale claim from " + c.peer : "free" };
}
/** The job to run next out of `items` = [{ job, decision }]: those whose action is run, a run-now job (preempt) first, then the highest priority, then the oldest created, then the smaller id; null when there is none. */
export function pick(items) {
    const runs = items.filter((x) => x.decision.action === "run");
    runs.sort((a, b) => (b.job.preempt === true) - (a.job.preempt === true) || (b.job.priority || 0) - (a.job.priority || 0) || Date.parse(a.job.created) - Date.parse(b.job.created) || (a.job.id < b.job.id ? -1 : a.job.id > b.job.id ? 1 : 0));
    return runs.length ? runs[0] : null;
}

// 2026-12-11 -- PRE-EMPTION. While a peer runs a long job it looks at the queue every watch interval; a run-now job (preempt: a gate or verify) that this peer would run makes it STOP the long job (its whole
// process tree: running both would skew the run-now job's timings, and suspending a process is fragile on Windows), PAUSE it on the queue (the claim released, no attempt counted: peerJobsQueue.pause) and
// run the run-now job; the paused job is then free, and is taken again from where its saved state lets it resume. A gate or a verify is never paused itself (it would start again from nothing).
/** Seconds an idle peer that may take a run-now job is given to take it before a busy peer pauses its own job for it. */
export const PREEMPT_GRACE_S = 300;
/** Whether a running job of this kind may be paused for a run-now job: every kind but a gate and a verify. */
export const preemptible = (kind) => KINDS.includes(kind) && !limited(kind);
/**
 * The run-now job to pause `current` for, out of `items` = [{ job, decision }] as this peer sees the queue, or null. Only when `current` is preemptible; only a job that is preempt, a gate or verify, not
 * `current`, and that this peer would run now (its decision is run). When another peer is fresh and idle (`peers`, the presence records) and the job's target does not rule it out, that peer is given
 * PREEMPT_GRACE_S from the moment this peer first saw the job (`seen`, a Map this function keeps: id -> ms) before this one pauses for it. The choice among several is pick's.
 */
export function preemptFor(current, items, { peers = {}, self = null, seen = new Map(), now } = {}) {
    if (!current || !preemptible(current.kind)) return null;
    const urgent = (items || []).filter((x) => x && x.job && x.job.preempt === true && limited(x.job.kind) && x.job.id !== current.id && x.decision && x.decision.action === "run");
    const idle = Object.values(peers || {}).filter((r) => r && r.name !== self && presenceFresh(r, now) && !r.doing);
    const ready = urgent.filter((x) => {
        if (!seen.has(x.job.id)) seen.set(x.job.id, now);
        const other = idle.some((r) => matches(r, { ...x.job.target, adapter: undefined }, now).ok);
        return !other || now - seen.get(x.job.id) >= PREEMPT_GRACE_S * 1000;
    });
    return pick(ready);
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// WHAT SURVIVES AN INTERRUPTION, WHAT THE PEERS SEE, AND THE ORDER A PLAN ASKS FOR (Keith, 2026-11-23: peers "keep resuming if interrupted, and return results on their own"; "the peers could see what is running, and on which peers")
/** Whether a file of the runner's data folder belongs to a job that runs `rounds`: head-to-head<round> then a dash or a dot (so round 7 never takes round 70's files), a plain name, not an archive. */
export function isStateFile(name, rounds) {
    if (typeof name !== "string" || !Array.isArray(rounds) || /[\\/]/.test(name) || /\.(zip|gz|tar)$/i.test(name)) return false;
    const m = /^head-to-head(\d{1,3})[-.][\w.-]*$/.exec(name);
    return !!m && rounds.includes(m[1]);
}
const lines = (t) => String(t).split("\n").filter((l) => l.trim()).length;
/** Which of two copies of one data file is further on: "a" or "b". Texts (null is no copy). A search file (.jsonl) by its lines, a state file (-state-<seed>.json) by its `iter`, any other file by its length; a tie keeps "a". */
export function betterFile(name, a, b) {
    if (a === null || a === undefined) return b === null || b === undefined ? "a" : "b";
    if (b === null || b === undefined) return "a";
    if (/\.jsonl$/.test(name)) return lines(b) > lines(a) ? "b" : "a";
    if (/-state-[\w.-]*\.json$/.test(name)) {
        const it = (t) => { try { const v = JSON.parse(t).iter; return Number.isInteger(v) ? v : -1; } catch (e) { return -1; } };
        return it(b) > it(a) ? "b" : "a";
    }
    return String(b).length > String(a).length ? "b" : "a";
}
/**
 * 2026-11-30 -- WHAT A FINISHED ROUNDS JOB MUST HAND BACK. rig-h84 came back "ok" with only its log: the runner, resumed from a saved state that held the
 * finished flight, skipped the round and zipped nothing, and the result then deleted the state the data was in. For each of the job's rounds: its zip
 * (`rig-out/H<n>.zip` or `.tar.gz`) is the data; with no zip, the round's data files in brain/rig-results (`head-to-head<n>.json` among them) are attached
 * as they are; with neither, the round has NO DATA and the job is not ok. `outNames` and `rrNames` are file names; returns { attach: [rr names], missing: [rounds] }.
 */
export function roundData(rounds, outNames, rrNames) {
    const attach = [], missing = [], out = new Set(outNames || []), rr = (rrNames || []).slice().sort();
    for (const n of rounds || []) {
        if (out.has(`H${n}.zip`) || out.has(`H${n}.tar.gz`)) continue;
        if (!rr.includes(`head-to-head${n}.json`)) { missing.push(n); continue; }
        for (const f of rr) if (isStateFile(f, [n])) attach.push(f);
    }
    return { attach, missing };
}
/** What a peer is doing, from the tail of the runner's output: { round, phase } of the last "[rig] ... H<round> <search|fly|read>:" line, or null. */
export function progressOf(logTail) {
    const all = [...String(logTail || "").matchAll(/\[rig\] \S+ H(\d{1,3}) (search|fly|read):/g)];
    if (!all.length) return null;
    const m = all[all.length - 1]; return { round: m[1], phase: m[2] };
}
/** A peer's presence record, one file per peer: who it is and what it is doing (`doing` null when idle, else { job, round, phase, rounds }). */
export const makePresence = (caps, doing, now, extra = {}) => ({ version: VERSION, name: caps.name, host: caps.host || "", cores: caps.cores, cpu: caps.cpu || "", gpu: caps.gpu === true, ...(caps.platform ? { platform: caps.platform } : {}), doing: doing || null, since: extra.since || new Date(now).toISOString(), seen: new Date(now).toISOString(),
    // 2026-12-05: what the peer's last GPU probe found, so `status` shows which class each peer can run (absent for a peer that has not probed)
    ...(caps.probe ? { probe: { ok: caps.probe.ok === true, key: caps.probe.key || null, software: caps.probe.software === true, at: caps.probe.at || null } } : {}) });
/** A presence record is fresh while it was seen within PRESENCE_FRESH_S seconds. */
export function presenceFresh(rec, now) { const t = rec && typeof rec.seen === "string" && ISO.test(rec.seen) ? Date.parse(rec.seen) : NaN; return Number.isFinite(t) && (now - t) / 1000 <= PRESENCE_FRESH_S; }
/** The lines that say what is running and where, from the folder's state ({ jobs: [{ spec }], claims, done, peers }): one per claim (job, peer, how long ago its last beat) and one per peer (idle, or what it runs; a stale one says so). */
export function whoLines(st, now) {
    const out = [];
    for (const [id, c] of Object.entries(st.claims || {})) out.push(`running ${id}: on ${c.peer}${c.host ? " (" + c.host + ")" : ""}, since ${c.since}, last beat ${Math.round(claimAge(c, now))} s ago (${claimFresh(c, now) ? "alive" : "STALE"})`);
    for (const [name, r] of Object.entries(st.peers || {}).sort()) {
        const fresh = presenceFresh(r, now), d = r.doing;
        out.push(`peer ${name}: ${r.platform ? r.platform + ", " : ""}${r.cores} cores${r.gpu ? ", GPU" : ""}${r.probe ? (r.probe.ok && !r.probe.software ? `, probed ${r.probe.key}` : r.probe.ok ? `, software adapter ${r.probe.key}` : ", GPU probe failed") : ""}, ${fresh ? (d ? `running ${d.job}${d.round ? " H" + d.round + " " + d.phase : ""}` : "idle") : "NOT SEEN for " + Math.round((now - Date.parse(r.seen)) / 60000) + " min"}`);
    }
    return out;
}
/**
 * The jobs a plan asks for, in the order it asks for them. A plan = { prefix, jobs: [{ round | rounds, priority, target?, workers?, note? }] }; every job becomes ONE signed `rounds` job `<prefix>-h<round>` so
 * that free peers take different rounds at once, and the order is the priority (highest first; then the order written). `ctx` = { commit, by, now }. Throws a message on a bad plan; an id or priority repeated, a priority outside
 * -9 to 9 and a job that would not validate are all refused.
 */
export function planJobs(plan, ctx) {
    if (!plan || typeof plan !== "object" || !Array.isArray(plan.jobs) || plan.jobs.length < 1) throw new Error("planJobs: a plan is { prefix, jobs: [..] } with at least one job");
    const prefix = plan.prefix === undefined ? "rig" : plan.prefix;
    if (typeof prefix !== "string" || !/^[a-z0-9][a-z0-9-]{0,30}$/.test(prefix)) throw new Error("planJobs: the prefix is 1 to 31 characters of a-z, 0-9 and -");
    const seen = new Set(), out = [];
    plan.jobs.forEach((j, i) => {
        const rounds = j.rounds !== undefined ? j.rounds : [j.round];
        if (!Array.isArray(rounds) || rounds.length < 1 || !rounds.every((r) => typeof r === "string" && ROUND.test(r))) throw new Error(`planJobs: job ${i + 1} needs a round (digits as a string)`);
        const id = `${prefix}-h${rounds.join("-h")}`;
        if (seen.has(id)) throw new Error(`planJobs: job ${id} is in the plan twice`);
        seen.add(id);
        const spec = { version: VERSION, id, kind: "rounds", rounds, target: j.target || { gpu: "any" }, priority: j.priority === undefined ? 0 : j.priority, created: new Date(ctx.now + i * 1000).toISOString().replace(/\.\d+Z$/, "Z"), commit: ctx.commit, by: ctx.by, ...(j.workers !== undefined ? { workers: j.workers } : {}), ...(j.note !== undefined ? { note: j.note } : {}) };
        const bad = validateJob(spec);
        if (bad.length) throw new Error(`planJobs: job ${id}: ${bad[0]}`);
        out.push(spec);
    });
    return out;
}
/** The ids in the order the peers will take them (priority, then created, then id: `pick`'s order) for a list of specs. */
export const orderOf = (specs) => [...specs].sort((a, b) => (b.preempt === true) - (a.preempt === true) || (b.priority || 0) - (a.priority || 0) || Date.parse(a.created) - Date.parse(b.created) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map((x) => x.id);

// 2026-12-09 -- A SESSION APPROVAL (Keith: "could the rig runner ... request a rig run approval and then instead of just y/n approval, also have a 'Session Approval'?"; scope chosen:
// the same branch, 8 hours). Approving a request WITH a session grant signs it as Approve does and leaves a GRANT on this box (never on the queue branch, where anyone who can push
// could write one): later gate and verify requests asked by the same `by`, for a commit on one of the same branches of origin, are signed by this box's watcher until the grant
// expires or is revoked. *** A REQUEST IS UNSIGNED, SO ITS `by` CAN BE COPIED BY ANYONE WHO CAN PUSH TO THE REPO. *** The branch is what narrows that: such a request still has to name
// a commit on the granted branch, i.e. code somebody pushed there. main is never a granted branch (every commit reaches it): a commit on main alone is not covered, while main's
// earlier commits that the granted branch also holds are (that code is on the branch). A request whose commit is on main alone leaves no grant either.
export const GRANT_HOURS = 8, GRANT_KINDS = Object.freeze(["gate", "verify"]), GRANT_SKIP_BRANCHES = Object.freeze(["origin/main", "origin/master", "origin/HEAD", "origin/peer-jobs"]);
/** The grant an approval of `spec` leaves, or { error }: `branches` are the branches of origin holding its commit (refname short, "origin/x"). */
export function makeGrant(spec, branches, now) {
    if (!spec || !GRANT_KINDS.includes(spec.kind)) return { error: "only a gate or verify request can carry a session approval" };
    if (typeof spec.by !== "string" || !spec.by) return { error: "the request names no asker" };
    const b = [...new Set((branches || []).filter((x) => typeof x === "string" && x.startsWith("origin/") && !GRANT_SKIP_BRANCHES.includes(x)))].sort();
    if (!b.length) return { error: "its commit is on no branch but main: a session approval is for a working branch" };
    if (!Number.isFinite(now)) return { error: "no clock" };
    return { by: spec.by, branches: b, kinds: [...GRANT_KINDS], from: spec.id, at: new Date(now).toISOString(), expires: new Date(now + GRANT_HOURS * 3600e3).toISOString() };
}
/** { ok, why }: whether `grant` covers request `spec`, whose commit is on `branches`, at `now`. */
export function grantCovers(grant, spec, branches, now) {
    if (!grant || !spec) return { ok: false, why: "no grant" };
    const exp = Date.parse(grant.expires);
    if (!(Number.isFinite(exp) && Number.isFinite(now) && now < exp)) return { ok: false, why: "the grant has expired" };
    if (!GRANT_KINDS.includes(spec.kind) || !(grant.kinds || []).includes(spec.kind)) return { ok: false, why: `a ${spec.kind} request is not covered` };
    if (spec.by !== grant.by) return { ok: false, why: `asked by ${spec.by}, the grant is for ${grant.by}` };
    const on = new Set(branches || []);
    if (!(grant.branches || []).some((b) => on.has(b))) return { ok: false, why: `its commit is not on ${(grant.branches || []).join(", ")}` };
    return { ok: true, why: "" };
}
/** The grants still in force at `now` (an expired one is dropped when the file is next written). */
export const liveGrants = (grants, now) => (Array.isArray(grants) ? grants : []).filter((g) => g && Number.isFinite(Date.parse(g.expires)) && now < Date.parse(g.expires));
