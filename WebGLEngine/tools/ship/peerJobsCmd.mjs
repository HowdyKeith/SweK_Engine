// WebGLEngine/tools/ship/peerJobsCmd.mjs -- the command for tools/ship/peerJobs.mjs and tools/ship/peerJobsQueue.mjs (export-free on purpose). SweK PEER JOBS: a git branch as the queue for long runs.
//   node tools/ship/peerJobsCmd.mjs init   --url <git url of the repo that holds the queue branch> [--dir <this peer's queue checkout>]
//   node tools/ship/peerJobsCmd.mjs submit --id <job-id> --rounds 69,70 [--gpu any|required|forbidden] [--adapter intel/gen-9] [--platform win32|linux|darwin] [--min-cores N] [--peers a,b] [--cpu-match Intel] [--priority N] [--after id,id] [--expires ISO] [--workers N] [--no-zip] [--commit <sha>] [--note "..."] | --selftest | --study <name> | --gate <path>-selfcheck.mjs [--timeout-s N] | --verify [--ship-version v4942] [--after-verdict] [--fresh-clone] [--timeout-s N]   (a study is one entry of tools/ship/studyJobs.mjs: node tools/ship/studyRunner.mjs --list)
//   node tools/ship/peerJobsCmd.mjs plan --file tools/ship/rigOrder.json [--dry-run] [--commit <sha>] [--replace-unverified: re-sign, from the plan, jobs this key cannot verify]     submit a whole ORDERED plan: one job per round, priority = the order (peers take the highest priority first, free peers take different rounds at once)
//   node tools/ship/peerJobsCmd.mjs status                  every job with what this peer would do with it, WHAT IS RUNNING AND ON WHICH PEER (claims and every peer's presence), the attempts, the results
//   node tools/ship/peerJobsCmd.mjs cancel --id <job-id>    ask the peers to stop wanting it
// 2026-12-11 -- RUN NOW: `submit` or `request` of a gate or a verify with --preempt makes it a run-now job. A peer running a long job (rounds, selftest, study) looks at the queue every --interval s, and for
//   a run-now job it would run (an idle peer that could is given 300 s to take it first) it CLAIMS that job, stops the long job's whole tree, PAUSES it on the queue (paused/<id>.json, its claim
//   released, NO attempt counted), runs the run-now job, and goes on; the paused job is taken again from its saved state. A gate or a verify is never paused.
//   `approve --preempt` signs a waiting request as a run-now job though it did not ask to be one (the dock card's RUN NOW tick, 2026-12-11).
// 2026-12-12 -- A FULL DISK IS A WAIT, NOT A FAILED ATTEMPT (Keith: "skip the report if not enough disk space and report that, and allow it to re-run"): before a job is claimed the runner asks whether its folder fits
//   in %TEMP% (P.roomFor: the commit's files plus 1 GB for a checkout, a fresh clone's history plus files plus 2 GB, plus this peer's own `watch --min-free-gb N` floor); if not, the job WAITS
//   ("WAITING FOR DISK SPACE" in the log, the numbers in its `status` line), nothing is claimed, no attempt is counted, and the next pass asks again. A disk that fills in the middle (git's "No space left
//   on device") is DEFERRED: the half-made folder is removed, the claim is released (Q.release: no attempt, no result) and the job is tried again; it is never a result.
//   node tools/ship/peerJobsCmd.mjs watch [--once] [--dry-run] [--interval 120] [--name <peer>] [--gpu] [--no-gpu] [--run-requests] [--min-free-gb N] [--engine-dir <git clone of the engine> [--engine-url <url>]]     find a job this peer should run, claim it, run it, push the result, then look again
// 2026-12-28 -- WHEN GITHUB CANNOT BE REACHED, OR THE QUEUE CHECKOUT IS DAMAGED (a watcher died on "Invalid username or token"):
//   `watch` does not end: it says what is wrong and what mends it, waits, and looks again every --interval. A finished job's result is written to the OUTBOX (peerjobs/outbox/<id>/, beside the queue
//   checkout) before it is pushed, and is sent by a later pass if the push fails; the job is not run again. A damaged queue checkout is made again by itself (Q.rebuild): nothing has to be deleted by
//   hand, and the old folder is kept as <queue>.broken-<time>. Only the first look may open git's sign-in window; the later ones never do.
//   node tools/ship/peerJobsCmd.mjs run --id <id> [--yes]     run one gate or verify HERE AND NOW without the queue: a job or request this box's queue checkout already knows. It is shown first and runs on "y"
//   node tools/ship/peerJobsCmd.mjs run --gate <path>-selfcheck.mjs [--commit <sha, default HEAD>] [--timeout-s N] [--yes]     the same for any gate at a commit this checkout has. The result waits in the outbox
//   node tools/ship/peerJobsCmd.mjs send     send what waits in the outbox now (`watch` does it on every pass)
//   node tools/ship/peerJobsCmd.mjs watch --bundles [<folder, default your Downloads>] ...     (2026-12-28) also looks for *.bundle files there on every pass, shows what each would add to GitHub and asks: "y" and
//        Enter pushes it, "n" leaves it (tools/ship/peerJobsBundle.mjs: claude/ branches only, forward only, never asked twice for the same commit). The runner does not wait for the answer
//   node tools/ship/peerJobsCmd.mjs bundle [--file <x.bundle>] [--bundles <folder>]     the same once, now
// 2026-12-07 -- GATE REQUESTS (a gate job runs one *-selfcheck.mjs at its commit, with a time limit; its verdict ok, red or timeout is the result and is never retried):
//   node tools/ship/peerJobsCmd.mjs request --gate <path under WebGLEngine/>-selfcheck.mjs [--platform win32] [--peers a,b] [--timeout-s 600] [--id <id>] [--commit <sha, default HEAD>] [--note "..."] [--by <name>]
//        NEEDS NO KEY (a cloud session runs it): writes an UNSIGNED request to requests/ on the queue branch. The gate must be at the commit and the commit on a branch of origin (push it first).
//   node tools/ship/peerJobsCmd.mjs request --verify [--ship-version v4942] [--after-verdict] [--fresh-clone] [--platform win32] [--timeout-s 5400] [...]     the same for tools/ship/verify.mjs, the ship's whole check
//        (2026-12-07); --after-verdict goes on to tools/ship/afterVerdict.mjs in the same checkout, only after ALL GREEN, under one limit for both (9000 s unless --timeout-s);
//        --fresh-clone runs them in a NEW FULL CLONE of the engine's origin at the commit (not a worktree of the peer's checkout), removed afterwards
//   node tools/ship/peerJobsCmd.mjs approve [--id <id> | --all] [--yes]     shows each waiting request (gate, commit and its subject, branches, who asked) and on "y" signs it into a job; "r" rejects it
//   node tools/ship/peerJobsCmd.mjs approve --session ...     (2026-12-09) also leaves a SESSION APPROVAL on this box: the asker's later gate and verify requests for a commit on the same branch are
//        signed by this box's watcher for 8 hours (P.makeGrant). `grants` lists them; `revoke --all | --by <asker>` ends them.
//   node tools/ship/peerJobsCmd.mjs reject --id <id> [--note "..."]           the request's result becomes "rejected"
// 2026-12-08 -- THE DOCK'S CARD (Keith: "a popup window notification that there was a request waiting for approval ... with approve and reject buttons on the popup"; ai-bridge/peerJobsBridge.js, ui/peerRequestNotify.js):
//   node tools/ship/peerJobsCmd.mjs pending [--json] [--no-sync]     the waiting requests as approve shows them, each with its digest (P.specDigest); --no-sync reads the queue checkout as the watcher last left it
//        (no network: nothing is fetched, nothing is cloned); --json is one line of JSON for the bridge
//   node tools/ship/peerJobsCmd.mjs approve --yes --id <id> --digest <64 hex>     signs that request ONLY while it still hashes to the digest that was shown (exit 1 otherwise, and whenever nothing was signed)
//   node tools/ship/peerJobsCmd.mjs result --id <id> [--wait [--wait-s 3600]] [--full]     the verdict, the log's FAIL rows and its end; exit 0 ok, 1 not ok, 3 no result yet
//   A request runs nowhere until it is approved, except on a peer that watches with --run-requests (the Brain Job Runner's "run gate requests without my approval" box, off by default), which runs a valid gate
//   request of a commit on a branch of origin unsigned. request, approve, reject, result, status and watch make a queue checkout of their own when --dir has none (from --url, else from the engine's origin).
// An engine that was installed from a zip is not a git checkout: such a peer gives --engine-dir (and --engine-url to have it cloned there) so a job can run in a worktree of its commit.
// Shared: [--dir ~/.swek/peerjobs/queue] [--key-file ~/.swek/peerjobs.key] (or SWEK_PEERJOBS_KEY; with neither, the Brain Job Runner's key in ~/.voxelbridge). The key is the secret every peer holds; a job whose signature does not verify under it is listed and never run.
// A job with --adapter <vendor/architecture> runs only on a peer whose GPU PROBE (tools/ship/gpuProbe.mjs: one compute dispatch, read back and checked, in its own process) found that class, not a
// software one, within the last 15 minutes; the probe runs when the watch starts, when it is stale, and again just before such a job is claimed.
// A peer is a GPU box when --gpu is given, SWEK_PEER_GPU=1 is set, or `nvidia-smi -L` lists a card; --no-gpu says it is not. A job runs in a clean checkout (git worktree) of the commit it names, and its result files (rig-out/) go back to results/<id>/ on the queue branch.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import readline from "node:readline";
import * as P from "./peerJobs.mjs";
import * as Q from "./peerJobsQueue.mjs";
import { startCard } from "./cardState.mjs";
import * as B from "./peerJobsBundle.mjs";
const args = process.argv.slice(2), cmd = args[0], val = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] !== undefined && !args[i + 1].startsWith("--") ? args[i + 1] : d; }, has = (k) => args.includes(k);
const home = process.env.SWEK_HOME || path.join(os.homedir(), ".swek");
const dir = path.resolve(val("--dir", path.join(home, "peerjobs", "queue"))), keyFile = path.resolve(val("--key-file", path.join(home, "peerjobs.key")));
// 2026-12-28: `quiet` = git may not ask anybody anything (no sign-in window, no prompt). A watcher is quiet after its first look: a window nobody sees would hold it, and every timer of a running job, for good
let quiet = false;
const io = { fs, git: (a, o = {}) => { const r = spawnSync("git", a, { cwd: o.cwd, encoding: "utf8", ...(quiet ? { env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never" } } : {}) }); return { status: r.status === null ? 1 : r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; } };
const q = Q.queueOf({ dir });
// 2026-12-07: with no key file of its own (and no --key-file), the command reads the Brain Job Runner's (ai-bridge/peerJobsBridge.js keeps it in ~/.voxelbridge, or SWEK_PEERJOBS_HOME), so `approve` works on a box the runner is set up on
const bridgeKeyFile = path.join(process.env.SWEK_PEERJOBS_HOME || path.join(os.homedir(), ".voxelbridge"), "peerjobs.key");
const key = () => (process.env.SWEK_PEERJOBS_KEY || (fs.existsSync(keyFile) ? fs.readFileSync(keyFile, "utf8").trim() : !has("--key-file") && fs.existsSync(bridgeKeyFile) ? fs.readFileSync(bridgeKeyFile, "utf8").trim() : ""));
const engine = (mayClone = true) => {   // 2026-12-08: `pending --no-sync` passes false: it reads, and a read never clones
    const given = val("--engine-dir", null), url = val("--engine-url", null);
    if (given) { const d = path.resolve(given); if (mayClone && url && !fs.existsSync(path.join(d, ".git"))) { fs.mkdirSync(path.dirname(d), { recursive: true }); io.git(["clone", "-q", url, d]); } return fs.existsSync(path.join(d, ".git")) ? d : ""; }
    const r = io.git(["rev-parse", "--show-toplevel"], { cwd: path.dirname(fileURLToPath(import.meta.url)) }); return r.status === 0 ? r.stdout.trim() : "";
};
const gpuHere = () => { if (has("--no-gpu")) return false; if (has("--gpu") || process.env.SWEK_PEER_GPU === "1") return true; const r = spawnSync("nvidia-smi", ["-L"], { encoding: "utf8" }); return r.status === 0 && /GPU \d/.test(r.stdout || ""); };
// 2026-12-05: the GPU probe (tools/ship/gpuProbe.mjs) in its own process, with a time limit, so a driver crash is a failed probe and not a dead peer. --no-gpu skips it (a failed probe).
const PROBE_MS = 120000;
// v4942 -- tools/ship/runnerBudget-selfcheck found this runner SILENT at the v4942 verdict (a time limit picked, the table neither read
// nor refused in words). It refuses, and this is why. Not exported: this file is the command and has no exports on purpose.
const budgetIsOwn =
    "peerJobsCmd runs a JOB on a peer, not a gate on this host, so gateBudget's table -- per-gate times measured on the box that " +
    "owns the record -- has nothing to say to it: a gate job's limit is the request's own timeoutS or P.GATE_TIMEOUT_S (600 s), a " +
    "verify's covers the whole ship's check (P.VERIFY_TIMEOUT_S, or P.VERIFY_AFTER_TIMEOUT_S with afterVerdict), all through " +
    "P.limitOf, and each is a SIGKILL ceiling on the process group whose stop is reported as `timeout`, never as red. PROBE_MS " +
    "(120 s) bounds the GPU probe, which is not a gate.";
void budgetIsOwn;
function probeGpu() {
    const at = () => new Date().toISOString().replace(/\.\d+Z$/, "Z");
    if (has("--no-gpu")) return { ok: false, key: null, software: false, reason: "--no-gpu", at: at() };
    const r = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), "gpuProbe.mjs")], { encoding: "utf8", timeout: PROBE_MS });
    const line = String(r.stdout || "").trim().split("\n").filter((l) => l.startsWith("{")).pop();
    let v = null; try { v = line ? JSON.parse(line) : null; } catch (e) { v = null; }
    if (v && typeof v.ok === "boolean") return { ok: v.ok, key: v.key || null, software: v.software === true, reason: v.reason || "", at: v.at || at() };
    return { ok: false, key: null, software: false, reason: r.error ? String(r.error.code || r.error.message) : `the probe exited ${r.status === null ? "on signal " + r.signal : r.status} with no verdict`, at: at() };
}
let probe = null;
const reprobe = () => { probe = probeGpu(); say(`[peerjobs] GPU probe: ${probe.ok ? (probe.software ? "software adapter " : "") + probe.key : "FAILED (" + probe.reason + ")"}`); return probe; };
const probeStale = (now) => !probe || !(now - Date.parse(probe.at) <= P.PROBE_FRESH_S * 1000);
const caps = () => ({ name: val("--name", os.hostname().replace(/[^\w.-]/g, "-").slice(0, 40)), host: os.hostname(), cores: os.cpus().length, cpu: (os.cpus()[0] || {}).model || "", gpu: gpuHere(), platform: process.platform, ...(probe ? { probe } : {}) });
const say = (s) => console.log(s);
const SELF_ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");   // the WebGLEngine folder of THIS checkout: where an approval of what this runner lists is run from
const kindOf = (s) => ` [${s.kind}${s.rounds ? " " + s.rounds.join(",") : ""}${s.gate ? " " + s.gate + " at " + String(s.commit).slice(0, 10) : ""}${s.kind === "verify" ? (s.shipVersion ? " " + s.shipVersion : "") + " at " + String(s.commit).slice(0, 10) : ""}, priority ${s.priority || 0}${s.preempt ? ", RUN NOW" : ""}, by ${s.by}]`;
// 2026-12-07: the jobs AND the requests; P.mayRun says which this peer may run (a job whose signature verifies; a request only with --run-requests), and only those are decided
const table = (st, c, now, busy, runRequests = false) => {
    const jobIds = new Set(st.jobs.filter((j) => j.spec && P.isId(j.spec.id)).map((j) => j.spec.id));
    return [...st.jobs.map((j) => ({ ...j, from: "jobs" })), ...(st.requests || []).map((j) => ({ ...j, from: "requests" }))].map((j) => {
        const tag = j.from === "requests" ? "request " : "";
        if (!j.spec || j.errors.length) return { file: j.file, ok: false, line: `${tag}${j.file}: NOT RUN (${j.errors[0]})` };
        const m = P.mayRun(j, { key: key(), runRequests, jobIds });
        // 2026-12-08 (Keith): a request still waiting for approval carries the two lines that approve it, from this runner's own checkout (P.approveHint)
        const waits = tag && !st.done[j.spec.id] && /^waiting for approval/.test(m.why), hint = waits ? "\n      " + P.approveHint(j.spec.id, SELF_ENG).join("\n      ") : "";
        if (!m.ok) return { file: j.file, ok: false, line: `${tag}${j.spec.id}: ${tag && st.done[j.spec.id] ? "DONE (" + st.done[j.spec.id].status + ")" : "NOT RUN (" + m.why + ")"}${tag ? kindOf(j.spec) : ""}${hint}` };
        let d = P.decide(j.spec, c, { claims: st.claims, done: st.done, cancels: st.cancels, attempts: st.attempts, busy, now });
        // 2026-12-12: only a job this peer would RUN is measured (a done, cancelled or foreign one costs no git call); a folder that does not fit makes it WAIT (P.decide's `room`), with the numbers in the line
        if (d.action === "run") { const rm = roomOf(j.spec); if (rm && rm.ok === false) d = P.decide(j.spec, c, { claims: st.claims, done: st.done, cancels: st.cancels, attempts: st.attempts, busy, now, room: rm }); }
        return { file: j.file, ok: true, unsigned: j.from === "requests", job: j.spec, decision: d, line: `${tag}${j.spec.id}: ${d.action.toUpperCase()} (${d.reason})${kindOf(j.spec)}` };
    });
};
const isoNow = (now) => new Date(now).toISOString().replace(/\.\d+Z$/, "Z");
const targetOf = () => ({ gpu: val("--gpu", "any"), ...(val("--min-cores") ? { minCores: Number(val("--min-cores")) } : {}), ...(val("--peers") ? { peers: val("--peers").split(",") } : {}), ...(val("--cpu-match") ? { cpuMatch: val("--cpu-match") } : {}), ...(val("--adapter") ? { adapter: val("--adapter") } : {}), ...(val("--platform") ? { platform: val("--platform") } : {}) });
/** 2026-12-07: a command a session or an approver runs needs a queue checkout of its own; one is made from --url, or else from the engine's origin (the queue branch lives in the engine's repository). */
function ensureQueue() {
    if (fs.existsSync(path.join(dir, ".git"))) return;
    const e = engine(), o = e ? io.git(["remote", "get-url", "origin"], { cwd: e }) : null, url = val("--url", null) || (o && o.status === 0 ? o.stdout.trim() : "");
    if (!url) { console.error(`no queue checkout at ${dir}: give --url <the repo that holds the ${P.QUEUE_BRANCH} branch>`); process.exit(2); }
    say(`[peerjobs] a queue checkout made at ${dir}: ${JSON.stringify(Q.init(io, q, url))}`);
}
// 2026-12-28 -- the queue out of reach or damaged. The outbox lies beside the queue checkout, so making that again never touches a result
const box = path.join(path.dirname(dir), "outbox"), memo = {};
const engineUrl = () => { const e = engine(false), o = e ? io.git(["remote", "get-url", "origin"], { cwd: e }) : null; return val("--url", null) || (o && o.status === 0 ? o.stdout.trim() : ""); };
const helpFor = (t) => ({
    auth: ["GitHub refused this box's sign-in. To sign in again, in any command window:", `  git -C "${dir}" fetch origin ${P.QUEUE_BRANCH}`, "  (Git for Windows opens its sign-in window. This is the box's own sign-in, not a chat's GitHub connector.)"],
    network: ["GitHub cannot be reached from this box just now. Nothing to do here but wait, or look at the network."],
    disk: ["The disk is full: make room."],
    lock: [`Another git command holds ${dir}, or one that was stopped left its lock; a lock older than ${Q.LOCK_STALE_S / 60} minutes is cleared by itself.`],
    corrupt: ["The queue checkout is damaged and could not be made again yet; the next pass tries again. Nothing has to be deleted by hand."],
}[t] || ["If it goes on, the queue checkout is made again by itself after a few passes."]);
const troubleLines = (r) => [`[peerjobs] THE QUEUE CANNOT BE USED (${r.trouble}): ${r.words}`, ...helpFor(r.trouble).map((l) => "[peerjobs]   " + l), `[peerjobs]   A gate can run without it: node tools/ship/peerJobsCmd.mjs run --id <id>`];
/** The queue made equal to the remote, mended where it can be; says what it did. Returns settle's answer. */
const reach = () => { const r = Q.settle(io, q, { url: engineUrl(), now: Date.now(), memo }); for (const d of r.did) say("[peerjobs] " + d); return r; };
/** For a one-shot command: the queue, or the reason and exit 1. */
const mustReach = () => { ensureQueue(); const r = reach(); if (!r.ok) { for (const l of troubleLines(r)) console.error(l); process.exit(1); } };
// a queue error that nothing above caught ends a one-shot command in words, not in a stack trace; any other error keeps its stack
process.on("uncaughtException", (e) => { if (e && e.queue) for (const l of troubleLines(e)) console.error(l); else console.error(e && e.stack ? e.stack : String(e)); process.exit(1); });
/** Sends what waits in the outbox; returns how many still wait. Every one is said. */
function sendKept() {
    let left = 0;
    for (const { id, outcome } of Q.kept(io, box)) {
        let r; try { r = Q.deliver(io, q, box, id); } catch (e) { if (!e.queue) throw e; r = { ok: false, why: e.words }; }
        say(r.ok ? `[peerjobs] ${id}: ${outcome.status}, its kept result is pushed` : `[peerjobs] ${id}: ${r.dup ? "" : "its result still waits here (" + path.join(box, id) + "): "}${r.why}`);
        if (!r.ok && !r.dup) left++;
    }
    return left;
}
// 2026-12-28 -- BUNDLES (peerJobsBundle.mjs). What was answered is kept beside the queue checkout, by commit
const bundleDir = path.resolve(val("--bundles", path.join(os.homedir(), "Downloads"))), answersFile = path.join(path.dirname(dir), "bundles.json");
const answers = () => { try { return JSON.parse(fs.readFileSync(answersFile, "utf8")) || {}; } catch (e) { return {}; } };
const answered = (o, a) => { fs.mkdirSync(path.dirname(answersFile), { recursive: true }); fs.writeFileSync(answersFile, JSON.stringify({ ...answers(), [`${o.branch} ${o.sha}`]: a }, null, 1) + "\n"); };
const offerLines = (file, o) => [`[peerjobs] A BUNDLE: ${B.plain(file, 300)}`, ...o.lines.map((l) => "  " + l)];
/** Acts on an answer; returns true when the bundle is dealt with. */
const answerBundle = (o, a) => {
    if (a !== "y") { answered(o, "no"); say(`[peerjobs] ${o.branch}: not pushed (to be asked again: node tools/ship/peerJobsCmd.mjs bundle)`); return true; }
    const r = B.send(io, engine(false), o); if (r.ok) answered(o, "pushed");
    say(r.ok ? `[peerjobs] ${o.branch}: PUSHED to GitHub (${o.sha.slice(0, 10)}). The file can be deleted` : `[peerjobs] ${o.branch}: NOT pushed: ${r.why}`); return r.ok;
};
/** The branches of origin that hold a commit (refs/remotes/origin/*), as this checkout knows them. */
// 2026-12-09: session grants live BESIDE the queue checkout (never in it: nothing here is pushed), one JSON list. See P.makeGrant.
const grantsFile = path.join(path.dirname(dir), "grants.json");
const readGrants = () => { try { return JSON.parse(fs.readFileSync(grantsFile, "utf8")); } catch (e) { return []; } };
const writeGrants = (g) => { fs.mkdirSync(path.dirname(grantsFile), { recursive: true }); fs.writeFileSync(grantsFile, JSON.stringify(P.liveGrants(g, Date.now()), null, 1) + "\n"); };
const grantLine = (g) => `${g.by} on ${g.branches.join(", ")} (${g.kinds.join(" and ")}), until ${g.expires}, from ${g.from}`;
/** Signs every waiting request a live grant covers; returns how many. Runs in the watcher and after a session approval. */
function autoApprove(st, k) {
    const live = P.liveGrants(readGrants(), Date.now()); if (!live.length || !k) return 0;
    const eng0 = engine(); if (!eng0) return 0;
    const cands = P.pendingOf(st).filter((p) => p.approvable && p.id).map((p) => st.requests.find((r) => r.spec && r.spec.id === p.id)).filter(Boolean);
    if (!cands.length) return 0;
    io.git(["fetch", "-q", "origin"], { cwd: eng0 });
    let n = 0;
    for (const r of cands) {
        const s = r.spec, on = branchesWith(eng0, s.commit), g = live.find((x) => P.grantCovers(x, s, on, Date.now()).ok);
        if (!g) continue;
        const a = Q.approve(io, q, s.id, k, s);
        say(a.ok ? `[peerjobs] AUTO-APPROVED ${s.id} under the session approval for ${grantLine(g)}` : `[peerjobs] session approval: ${s.id} NOT signed: ${a.why}`);
        if (a.ok) n++;
    }
    return n;
}
const branchesWith = (eng, commit) => { const r = io.git(["for-each-ref", "--contains", commit, "--format=%(refname:short)", "refs/remotes/origin"], { cwd: eng }); return r.status === 0 ? r.stdout.trim().split("\n").filter(Boolean) : []; };
/** 2026-12-08: what this checkout knows of a request's commit, one line each, as approve shows it and the dock's card repeats it (local git only: its subject, the branches of origin that hold it, whether what it runs is there, the change since origin/main). */
const commitLines = (eng, s) => {
    const lg = io.git(["log", "-1", "--date=short", "--format=%h by %an, %ad: %s", s.commit], { cwd: eng }), on = branchesWith(eng, s.commit), at = io.git(["cat-file", "-e", `${s.commit}:WebGLEngine/${s.kind === "gate" ? s.gate : "tools/ship/verify.mjs"}`], { cwd: eng }).status === 0, df = io.git(["diff", "--shortstat", `origin/main...${s.commit}`], { cwd: eng });
    return [`that is  ${lg.status === 0 ? lg.stdout.trim() : "NOT IN THIS CHECKOUT"}`, `on       ${on.length ? on.slice(0, 4).join(", ") + (on.length > 4 ? ` and ${on.length - 4} more` : "") : "NO BRANCH OF ORIGIN"}`, `${s.kind === "gate" ? "the gate" : "verify  "} ${at ? "is at that commit" : "is NOT at that commit"}`, ...(df.status === 0 ? [`since it left origin/main: ${df.stdout.trim() || "no change"}`] : [])];
};
/** Kills a process and every process it started: taskkill /T on Windows, the process group elsewhere (a gate is started as the leader of its own group). */
const killTree = (ch) => { try { if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(ch.pid), "/T", "/F"], { windowsHide: true }); else process.kill(-ch.pid, "SIGKILL"); } catch (e) { try { ch.kill("SIGKILL"); } catch (e2) {} } };
/** Up to `max` bytes of a file from its start. */
const readHead = (f, max) => { try { const n = Math.min(fs.statSync(f).size, max), b = Buffer.alloc(n), fd = fs.openSync(f, "r"); fs.readSync(fd, b, 0, n, 0); fs.closeSync(fd); return b.toString("utf8"); } catch (e) { return ""; } };
const ENG_HOME = path.join(home, "peerjobs", "state");
/** What a restart must not lose: the data files of the job's rounds (searches, states, results) are mirrored on this machine and shared on the queue branch, and a run starts from the furthest copy of each. */
function stageState(job, rr) {
    const names = new Map();
    const shared = Q.loadState(io, q, job.id), mirror = path.join(ENG_HOME, job.id);
    const mine = fs.existsSync(mirror) ? fs.readdirSync(mirror).map((n) => ({ name: n, from: path.join(mirror, n) })) : [];
    for (const f of [...shared, ...mine]) {
        if (!P.isStateFile(f.name, job.rounds)) continue;
        const cur = names.get(f.name), text = fs.readFileSync(f.from, "utf8");
        if (!cur || P.betterFile(f.name, cur.text, text) === "b") names.set(f.name, { text, from: f.from });
    }
    fs.mkdirSync(rr, { recursive: true });
    for (const [n, v] of names) fs.writeFileSync(path.join(rr, n), v.text);
    return names.size;
}
/** Copies the job's data files out of the checkout to the mirror and shares them on the queue branch. */
function saveStateOf(job, rr) {
    if (!fs.existsSync(rr)) return { files: 0 };
    const files = fs.readdirSync(rr).filter((n) => P.isStateFile(n, job.rounds) && fs.statSync(path.join(rr, n)).isFile() && fs.statSync(path.join(rr, n)).size <= P.STATE_MAX_BYTES).map((n) => ({ name: n, from: path.join(rr, n) }));
    const mirror = path.join(ENG_HOME, job.id); fs.mkdirSync(mirror, { recursive: true });
    for (const f of files) fs.copyFileSync(f.from, path.join(mirror, f.name));
    const r = files.length ? Q.saveState(io, q, job.id, files, Date.now()) : { ok: true, changed: 0 };
    return { files: files.length, ...r };
}
/** Takes the links a job's checkout borrowed (P.LINKED_DIRS) out of it before the checkout is removed, so no removal can follow one into the peer's own folders (2026-12-07: a junction is
 *  unlinked as a link by node; this does not leave it to git's or the removal's handling of one). */
function unlinkBorrowed(work) { for (const rel of P.LINKED_DIRS) { const to = path.join(work, "WebGLEngine", ...rel.split("/")); try { if (fs.lstatSync(to).isSymbolicLink()) fs.unlinkSync(to); } catch (e) {} } }
/** 2026-12-07 (verify-a7a5c0b5-tpp2r3): the free bytes where `dir` is (NaN where they cannot be measured); the peer checkout's packed history in bytes; the commit's files in bytes (its own git call: the listing outgrows spawnSync's 1 MB default). */
const freeAt = (dir) => { try { const st = fs.statfsSync(dir); return Number(st.bavail) * Number(st.bsize); } catch (e) { return NaN; } };
const freeSaid = () => { const f = freeAt(os.tmpdir()); return Number.isFinite(f) ? ` (${(f / 1e9).toFixed(1)} GB free there now)` : ""; };
const packOf = (eng) => { const m = io.git(["count-objects", "-v"], { cwd: eng }).stdout.match(/^size-pack: (\d+)\s*$/m); return m ? Number(m[1]) * 1024 : NaN; };
const treeOf = (eng, commit) => { const r = spawnSync("git", ["ls-tree", "-r", "-l", commit], { cwd: eng, encoding: "utf8", maxBuffer: 512e6 }); if (r.status !== 0) return NaN; let b = 0; for (const l of String(r.stdout).split("\n")) { const m = l.match(/^\d+ blob [0-9a-f]+ +(\d+)\t/); if (m) b += Number(m[1]); } return b; };
// 2026-12-12 -- THE ROOM A JOB NEEDS, ASKED BEFORE IT IS CLAIMED (P.roomFor): the sizes are kept per commit (the files' bytes from git ls-tree, the checkout's packed history), the free bytes are read every
// time, and this peer's own floor (--min-free-gb N: kept free beyond what the job needs) is added. null where there is no checkout to measure; a size that cannot be measured blocks nothing.
const reserveBytes = Number(val("--min-free-gb", 0)) > 0 ? Number(val("--min-free-gb", 0)) * 1e9 : 0, sizeMemo = new Map();
const roomOf = (spec) => {
    const eng = engine(false); if (!eng || !spec || typeof spec.commit !== "string") return null;
    const k = eng + "|" + spec.commit; let sz = sizeMemo.get(k);
    if (!sz) { const have = io.git(["cat-file", "-e", spec.commit + "^{commit}"], { cwd: eng }).status === 0; sz = { treeBytes: have ? treeOf(eng, spec.commit) : NaN, packBytes: packOf(eng) }; sizeMemo.set(k, sz); }
    return P.roomFor(spec, freeAt(os.tmpdir()), sz, reserveBytes);
};
async function runJob(job, c, opts = {}) {
    const eng = engine(), work = path.join(os.tmpdir(), (opts.alone ? "swek-runhere-" : "swek-peerjob-") + job.id), t0 = Date.now();
    // 2026-12-12 (Keith: "skip the report if not enough disk space and report that, and allow it to re-run"): a failure whose words (the note, or the raw `said` it was cut from) are a full disk is a
    // DEFERRAL -- `deferred: true`, which the watch loop answers by releasing the claim and counting NO attempt; a checkout that a full disk half-made is removed first, since it was taking the room.
    const fail = (note, final = false, said = "") => { const full = !final && P.noRoom(note + " " + said); if (full) { try { fs.rmSync(work, { recursive: true, force: true }); io.git(["worktree", "prune"], { cwd: eng }); } catch (e) {} } return { status: "failed", ...(final ? { final: true } : {}), ...(full ? { deferred: true } : {}), exit: -1, seconds: (Date.now() - t0) / 1000, files: [], note }; };
    if (!eng) return fail("this peer has no engine checkout (a git clone): give --engine-dir, and --engine-url to clone it");
    if (io.git(["cat-file", "-e", job.commit + "^{commit}"], { cwd: eng }).status !== 0) io.git(["fetch", "-q", "origin", job.commit], { cwd: eng });
    if (io.git(["cat-file", "-e", job.commit + "^{commit}"], { cwd: eng }).status !== 0) return fail("the job's commit is not in this checkout");
    // 2026-12-07: an UNSIGNED request runs only a commit on a branch of origin: a commit fetched by its id alone could come from anywhere the host keeps objects (a fork's, on GitHub)
    if (opts.unsigned) { io.git(["fetch", "-q", "origin"], { cwd: eng }); if (!branchesWith(eng, job.commit).length) return fail(`an unsigned request runs only a commit on a branch of origin, and ${job.commit.slice(0, 10)} is on none`, true); }
    if (fs.existsSync(work)) { unlinkBorrowed(work); io.git(["worktree", "remove", "--force", work], { cwd: eng }); fs.rmSync(work, { recursive: true, force: true }); }
    const fresh = job.kind === "verify" && job.freshClone === true;
    if (fresh) {
        // 2026-12-07 (Keith: "we would also want to be able to initiate a new clone for the verdict and afterverdict to use."): a NEW, FULL clone of this checkout's origin at the job's commit, not a
        // worktree: its own .git, the whole history whatever this checkout is (afterVerdict grades the gates that read history only on a full clone), nothing of this folder's own state. When this
        // checkout is itself full, its objects are borrowed (--reference, then --dissociate: the clone keeps its own copy and needs nothing of this one), so nothing is downloaded twice.
        const url = io.git(["remote", "get-url", "origin"], { cwd: eng }).stdout.trim(), full = io.git(["rev-parse", "--is-shallow-repository"], { cwd: eng }).stdout.trim() === "false";
        if (!url) return fail("a fresh clone needs this checkout's origin, and it has none", true);
        // 2026-12-07 (verify-a7a5c0b5-tpp2r3 on Greener: its clone filled the disk): the room first, where the clone goes; too little is a failure to try again (room can be made), not final
        const room = P.cloneRoom(freeAt(os.tmpdir()), packOf(eng), treeOf(eng, job.commit));
        say(`[peerjobs] room for a fresh clone: ${room.why}`);
        if (!room.ok) return { ...fail(room.why), deferred: true };
        say(`[peerjobs] a fresh clone of ${url} for ${job.id}${full ? " (borrowing this checkout's objects)" : ""}`);
        let cl = io.git(["clone", "--quiet", "--no-checkout", "--config", "core.longpaths=true", ...(full ? ["--reference", eng, "--dissociate"] : []), url, work], { cwd: os.tmpdir() });
        // 2026-12-26 (verify-fba107ee-tqk71d on Greener, v4952: "bad packed object CRC", three tries, 22 s): ONE damaged object in this checkout, there an old result on the queue branch that no gate reads, fails every
        // clone that borrows from it, however often the job is tried, while origin's own copy is whole. So a clone that borrowed and failed is made once more with nothing borrowed, and the log says why.
        if (cl.status !== 0 && full) {
            say(`[peerjobs] the clone that borrowed this checkout's objects failed (${P.gitWords(cl.stderr || cl.stdout, 150)}): once more, with nothing borrowed`);
            fs.rmSync(work, { recursive: true, force: true });
            cl = io.git(["clone", "--quiet", "--no-checkout", "--config", "core.longpaths=true", url, work], { cwd: os.tmpdir() });
        }
        if (cl.status !== 0) { fs.rmSync(work, { recursive: true, force: true }); return fail("git clone failed: " + P.gitWords(cl.stderr || cl.stdout, 150) + freeSaid(), false, String(cl.stderr || cl.stdout)); }
        let co = io.git(["checkout", "--quiet", "--detach", job.commit], { cwd: work }), first = "";
        // 2026-12-09 (verify-67e39f9f-tpsd79 on Greener): a first checkout that fails PART WAY leaves the files it wrote (".claude/..." sorts first), and the second then failed on those
        // ("untracked working tree files would be overwritten"), which was all the note kept. The clone is this job's own and holds nothing else, so the second try is forced, and the
        // first try's words are kept in the note whenever both fail.
        if (co.status !== 0) { first = P.gitWords(co.stderr || co.stdout, 150); io.git(["fetch", "--quiet", "origin", job.commit], { cwd: work }); co = io.git(["checkout", "--quiet", "--force", "--detach", job.commit], { cwd: work }); }
        if (co.status !== 0 && first) co = { ...co, stderr: `first try: ${first}; forced retry: ${P.gitWords(co.stderr || co.stdout, 150)}` };
        // 2026-12-07: final only when the commit is not in the clone; a checkout that failed with the commit there (a full disk, a name Windows refuses) is tried again, with git's words and the room left
        if (co.status !== 0) return { res: io.git(["cat-file", "-e", job.commit + "^{commit}"], { cwd: work }).status === 0 ? fail(`git checkout of ${job.commit.slice(0, 10)} failed in the fresh clone: ${P.gitWords(co.stderr || co.stdout, 150)}${freeSaid()}`, false, String(co.stderr || co.stdout)) : fail(`commit ${job.commit.slice(0, 10)} is not in a fresh clone of origin`, true), work, eng };
    } else {
        // 2026-11-30: rig-h85's first attempt failed here with no reason kept. A worktree whose folder is gone but whose entry git still holds (a machine that went
        // down mid-run) refuses the add; so prune the stale entries and try once more, and keep git's own words in the note when it still fails.
        let wa = io.git(["worktree", "add", "--detach", work, job.commit], { cwd: eng });
        if (wa.status !== 0) { io.git(["worktree", "prune"], { cwd: eng }); fs.rmSync(work, { recursive: true, force: true }); wa = io.git(["worktree", "add", "--detach", work, job.commit], { cwd: eng }); }
        if (wa.status !== 0) return fail("git worktree add failed: " + String(wa.stderr || wa.stdout || "").trim().split("\n").pop().slice(0, 150), false, String(wa.stderr || wa.stdout || ""));
    }
    // 2026-12-07: a JUNCTION on Windows (a directory symlink there needs a right an ordinary account lacks: the 2026-12-07 publish's EPERM), and a link that cannot be made is said, not thrown.
    // Every one of P.LINKED_DIRS the peer's checkout has, into a checkout whose commit has its parent folder: node_modules and tools/render-qa/node_modules (Playwright, for the browser gates).
    for (const rel of P.LINKED_DIRS) { const from = path.join(eng, "WebGLEngine", ...rel.split("/")), to = path.join(work, "WebGLEngine", ...rel.split("/")); if (fs.existsSync(from) && fs.existsSync(path.dirname(to)) && !fs.existsSync(to)) { try { fs.symlinkSync(from, to, process.platform === "win32" ? "junction" : "dir"); } catch (e) { say(`[peerjobs] ${rel} not linked into the checkout: ` + e.message); } } }
    // 2026-12-07: a GATE job runs its one gate with a time limit (P.GATE_TIMEOUT_S unless it names one); a gate that is not at the commit is a final failure, not a run to try again
    const gate = job.kind === "gate" || job.kind === "verify", limitS = P.limitOf(job);
    // 2026-12-11 -- PRE-EMPTION: a job of a preemptible kind run by `watch` (opts.urgentOf) leads its own process group too, so a run-now job can stop its whole tree
    const urgentOf = !gate && P.preemptible(job.kind) && typeof opts.urgentOf === "function" ? opts.urgentOf : null, group = !!limitS || !!urgentOf;
    const script = path.join(work, "WebGLEngine", ...P.argvFor(job, c)[0].split("/"));
    if (gate && !fs.existsSync(script)) return { res: fail(`${job.kind === "gate" ? "the gate " + job.gate : "tools/ship/verify.mjs"} is not at commit ${job.commit.slice(0, 10)}`, true), work, eng };
    const andAfter = job.kind === "verify" && job.afterVerdict === true;
    if (andAfter && !fs.existsSync(path.join(work, "WebGLEngine", ...P.AFTER_VERDICT_ARGV[0].split("/")))) return { res: fail(`tools/ship/afterVerdict.mjs is not at commit ${job.commit.slice(0, 10)}`, true), work, eng };
    // 2026-12-07: a verify keeps THIS box's sweep records (P.VERIFY_BOX_FILES, not tracked) from one run to the next, as a verify in one folder does: a gate it killed alone stays known to the next.
    // Each comes from the box's store, or, while the store has none, from the peer's own engine checkout (the last verify run there: the skill's "copy from the last verified clone"); the log says which.
    const boxFiles = job.kind === "verify" ? P.VERIFY_BOX_FILES.map((rel) => ({ name: path.basename(rel), mine: path.join(home, "peerjobs", "box", path.basename(rel)), seed: path.join(eng, "WebGLEngine", ...rel.split("/")), tree: path.join(work, "WebGLEngine", ...rel.split("/")) })) : [];
    const boxSaid = boxFiles.map((b) => { const src = fs.existsSync(b.mine) ? b.mine : fs.existsSync(b.seed) ? b.seed : null; if (src) fs.copyFileSync(src, b.tree); return `[peerjobs] ${b.name}: ${src === b.mine ? "this box's record" : src ? "seeded from " + b.seed : "NONE on this box: the sweep starts without it"}`; });
    const rr = path.join(work, "WebGLEngine", "brain", "rig-results"), argv = P.argvFor(job, c), logf = work + ".log", out = fs.openSync(logf, "w");   // 2026-12-07 (verify-a7a5c0b5-tpp2r3: rootLayout's NEW RED, "UNJUSTIFIED IN ROOT: peerjob.log"): BESIDE the checkout, never in it
    for (const l of boxSaid) { say(l); fs.writeSync(out, l + "\n"); }
    let staged = 0; if (!gate) try { staged = stageState(job, rr); } catch (e) { say("[peerjobs] could not stage saved state: " + e.message); }
    say(`[peerjobs] running ${job.id}${opts.unsigned ? " (an unsigned request)" : ""}: node ${argv.join(" ")}${andAfter ? ", then node tools/ship/afterVerdict.mjs if ALL GREEN," : ""} in ${work}/WebGLEngine${fresh ? " (a fresh clone)" : ""}${staged ? ` (resuming from ${staged} saved file(s))` : ""}${limitS ? `, killed after ${limitS} s` : ""}`);
    const doing = () => { let tail = ""; try { const st = fs.statSync(logf); const fd = fs.openSync(logf, "r"), n = Math.min(st.size, 8192), b = Buffer.alloc(n); fs.readSync(fd, b, 0, n, st.size - n); fs.closeSync(fd); tail = b.toString("utf8"); } catch (e) {} const pr = P.progressOf(tail); return { job: job.id, rounds: job.rounds, ...(pr ? { round: pr.round, phase: pr.phase } : {}) }; };
    const tick = () => { try { const r = Q.beat(io, q, job.id, c, Date.now()); if (!r.ok) say(`[peerjobs] heartbeat not pushed: ${r.why}`); const sv = gate ? { ok: true } : saveStateOf(job, rr); if (sv.ok === false) say(`[peerjobs] state not shared: ${sv.why}`); Q.presence(io, q, c, doing(), Date.now(), 60); } catch (e) { say("[peerjobs] heartbeat failed: " + e.message); } };
    if (!opts.alone) try { Q.presence(io, q, c, doing(), Date.now(), 60); } catch (e) {}
    // 2026-12-08 (verify-e6a8de5e-tpppjo on Greener: verify's first row RED, "1 branch head(s) moved on the remote since this clone fetched (peer-jobs)"): the claim and the presence this peer pushes to
    // peer-jobs come AFTER its checkout is made, so verify's version check read a stale view of the peer's own making. A verify's checkout fetches every branch head again after those pushes, right before
    // it runs (every head, as versionPreflight's FETCH_ALL: a refspec, so a narrowed clone gets them too; no --depth, which would cut a shallow worktree's history further).
    if (job.kind === "verify") { const fr = io.git(["fetch", "--quiet", "origin", "+refs/heads/*:refs/remotes/origin/*"], { cwd: work }), l = fr.status === 0 ? "[peerjobs] every branch head fetched again, after this peer's own pushes to peer-jobs" : "[peerjobs] could NOT fetch the branch heads again (verify's version check may see a stale view): " + P.gitWords(fr.stderr || fr.stdout, 150); say(l); fs.writeSync(out, l + "\n"); }
    const timer = opts.alone ? null : setInterval(tick, P.BEAT_S * 1000);   // 2026-12-28: `run` holds no claim and never speaks to the queue
    // 2026-12-11 -- PRE-EMPTION: every watch interval the queue is looked at again; when opts.urgentOf hands back a run-now job (claimed for this peer already), this job's whole tree is stopped and it is
    // handed back PAUSED (watch releases its claim with no attempt counted, then runs the run-now job)
    let paused = null;
    const poll = urgentOf ? setInterval(() => { if (paused || !ch) return; try { const u = urgentOf(job); if (u) { paused = u; say(`[peerjobs] ${job.id}: stopping it for the run-now job ${u.job.id}`); killTree(ch); } } catch (e) { say("[peerjobs] the run-now check failed: " + e.message); } }, Math.max(1000, opts.pollMs || 120000)) : null;
    // a gate leads its own process group (Windows: taskkill /T), so the time limit, or a stop of this watcher, kills it with every process it started
    let ch = null, killer = null, timedOut = false;
    const onStop = () => { if (ch) killTree(ch); process.exit(143); };
    if (group) { process.on("SIGTERM", onStop); process.on("SIGINT", onStop); }
    const runNode = (args, ms) => new Promise((resolve) => { ch = spawn(process.execPath, args, { cwd: path.join(work, "WebGLEngine"), stdio: ["ignore", out, out], ...(group ? { windowsHide: true, detached: process.platform !== "win32" } : {}) }); if (limitS) killer = setTimeout(() => { timedOut = true; killTree(ch); }, Math.max(1, ms)); ch.on("close", (x) => { clearTimeout(killer); resolve(x === null ? 1 : x); }); ch.on("error", () => { clearTimeout(killer); resolve(1); }); });
    // brain/CARD_STATE_2026-12-22.md: a gate can time the card too; a rounds job's runner reads it round by round
    const card = job.kind === "gate" ? await startCard() : null, tRun = Date.now(), code = await runNode(argv, limitS * 1000);
    if (card) { const l = "[peerjobs] " + (await card.end()).line; say(l); fs.writeSync(out, l + "\n"); }
    // 2026-12-07 (Keith: "afterverdict too."): a verify that asks for it goes on to afterVerdict in THIS checkout (the timing record as verify left it), only after ALL GREEN, in what is left of the one limit
    let after = null;
    if (andAfter && code === 0 && !timedOut) { fs.writeSync(out, "\n[peerjobs] verify ALL GREEN: tools/ship/afterVerdict.mjs next, in this checkout\n"); after = { code: await runNode([...P.AFTER_VERDICT_ARGV], limitS * 1000 - (Date.now() - tRun)), timedOut }; }
    if (killer) clearTimeout(killer); if (group) { process.off("SIGTERM", onStop); process.off("SIGINT", onStop); }
    clearInterval(timer); if (poll) clearInterval(poll); fs.closeSync(out);
    for (const b of boxFiles) if (fs.existsSync(b.tree)) { fs.mkdirSync(path.dirname(b.mine), { recursive: true }); fs.copyFileSync(b.tree, b.mine); }
    if (gate) { const lg = readHead(logf, 16e6), g0 = P.gateOutcome(code, after ? false : timedOut, limitS, lg, job.kind === "gate" ? "the gate" : "verify"), g = andAfter ? P.afterVerdictOutcome(g0, after ? after.code : null, after ? after.timedOut : false, lg) : g0; return { res: { status: g.status, final: true, exit: after ? after.code : code, seconds: (Date.now() - t0) / 1000, files: [{ from: logf, to: "peerjob.log" }, ...(job.kind === "gate" ? rigOut(work) : [])], note: g.note }, work, eng }; }
    try { const sv = saveStateOf(job, rr); say(`[peerjobs] saved ${sv.files} data file(s)${sv.ok === false ? ", NOT shared: " + sv.why : ""}`); } catch (e) { say("[peerjobs] final state save failed: " + e.message); }
    // 2026-12-11: stopped for a run-now job, it is no result: handed back paused. (One that ended by itself, exit 0, before the stop reached it is its result as ever, and the run-now job runs after.)
    if (paused && code !== 0) return { paused, work, eng };
    const files = [{ from: logf, to: "peerjob.log" }, ...rigOut(work)], ro = path.join(work, "WebGLEngine", "rig-out");
    // 2026-11-30: a rounds job is ok only when every round handed back data (P.roundData): a round with no zip has its data files attached as they are, and a
    // round with neither is a failure, not an "ok" with only the log (rig-h84).
    let note = code === 0 ? "" : "the runner exited " + code, status = code === 0 ? "ok" : "failed";
    if (code === 0 && job.kind === "rounds") {
        const rd = P.roundData(job.rounds, fs.existsSync(ro) ? fs.readdirSync(ro) : [], fs.existsSync(rr) ? fs.readdirSync(rr) : []);
        for (const n of rd.attach) files.push({ from: path.join(rr, n), to: "data/" + n });
        if (rd.missing.length) { status = "failed"; note = "no data for " + rd.missing.map((n) => "H" + n).join(", ") + " (no zip and no head-to-head<n>.json)"; }
    }
    const res = { status, exit: status === "ok" ? code : (code || 1), seconds: (Date.now() - t0) / 1000, files, note };
    return { res, work, eng, paused };
}
/** What a run left in its checkout's rig-out/, for its result. A gate job's too, since 2026-12-25: the first gate that took pictures (engineCardRun) came back with its log alone. */
function rigOut(work) { const ro = path.join(work, "WebGLEngine", "rig-out"); return fs.existsSync(ro) ? fs.readdirSync(ro).filter((f) => fs.statSync(path.join(ro, f)).isFile()).map((f) => ({ from: path.join(ro, f), to: "rig-out/" + f })) : []; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (cmd === "init") {
    const url = val("--url", null); if (!url) { console.error("init needs --url"); process.exit(2); }
    say(JSON.stringify(Q.init(io, q, url)) + ` queue checkout: ${dir}`);
} else if (cmd === "submit") {
    const k = key(); if (!k) { console.error(`no signing key: put one in ${keyFile} or SWEK_PEERJOBS_KEY`); process.exit(2); }
    const c = caps(), head = io.git(["rev-parse", "HEAD"], { cwd: engine() }).stdout.trim();
    const spec = { version: P.VERSION, id: val("--id", ""), kind: has("--selftest") ? "selftest" : val("--study") ? "study" : val("--gate") ? "gate" : has("--verify") ? "verify" : "rounds", target: targetOf(), created: isoNow(Date.now()), commit: val("--commit", head), by: c.name };
    if (spec.kind === "rounds") spec.rounds = val("--rounds", "").split(",").filter(Boolean);
    if (spec.kind === "study") spec.study = val("--study");
    if (spec.kind === "gate") spec.gate = val("--gate");
    if (spec.kind === "verify" && val("--ship-version")) spec.shipVersion = val("--ship-version");
    if (spec.kind === "verify" && has("--after-verdict")) spec.afterVerdict = true;
    if (spec.kind === "verify" && has("--fresh-clone")) spec.freshClone = true;
    if ((spec.kind === "gate" || spec.kind === "verify") && val("--timeout-s")) spec.timeoutS = Number(val("--timeout-s"));
    if (val("--priority")) spec.priority = Number(val("--priority")); if (val("--after")) spec.after = val("--after").split(","); if (val("--expires")) spec.expires = val("--expires"); if (val("--workers")) spec.workers = Number(val("--workers")); if (has("--no-zip")) spec.zip = false; if (val("--note")) spec.note = val("--note");
    if (has("--preempt")) spec.preempt = true;   // 2026-12-11: a run-now gate or verify (P.preemptFor)
    const r = Q.submit(io, q, spec, k); say(r.ok ? `submitted ${spec.id} at commit ${spec.commit.slice(0, 10)}` : `NOT submitted: ${r.why}`); process.exitCode = r.ok ? 0 : 1;
} else if (cmd === "plan") {
    const k = key(); if (!k) { console.error(`no signing key: put one in ${keyFile} or SWEK_PEERJOBS_KEY`); process.exit(2); }
    const file = val("--file", null); if (!file) { console.error("plan needs --file <plan.json>"); process.exit(2); }
    const eng0 = engine(), head = val("--commit", null) || io.git(["rev-parse", "HEAD"], { cwd: eng0 }).stdout.trim(), c = caps();
    let specs; try { specs = P.planJobs(JSON.parse(fs.readFileSync(path.resolve(file), "utf8")), { commit: head, by: c.name, now: Date.now() }); } catch (e) { console.error("NOT submitted: " + e.message); process.exit(1); }
    say(`plan: ${specs.length} job(s) at commit ${head.slice(0, 10)}, in this order: ${P.orderOf(specs).join(" > ")}`);
    if (has("--dry-run")) { for (const sp of specs) say(`  ${sp.id}: rounds ${sp.rounds.join(",")}, priority ${sp.priority}`); }
    else for (const sp of specs) {
        const r = Q.submit(io, q, sp, k);
        if (r.ok) { say(`  submitted ${sp.id} (priority ${sp.priority})`); continue; }
        // 2026-11-30 -- --replace-unverified: a job of this id that this key cannot verify (signed under a key no peer holds) is replaced by the plan's job, signed
        // here. The new job is built from the tracked plan file, never copied from the unverified one; a job that verifies, a result and a fresh claim are kept.
        if (/exists/.test(r.why) && has("--replace-unverified")) { const rp = Q.replace(io, q, sp, k, Date.now()); say(rp.ok ? `  re-signed ${sp.id} (priority ${sp.priority}): the old job did not verify under this key` : `  ${sp.id}: kept (${rp.why})`); if (!rp.ok && !/kept|result|claimed/.test(rp.why)) process.exitCode = 1; continue; }
        say(`  ${sp.id}: not submitted: ${r.why}`); if (!/exists/.test(r.why)) process.exitCode = 1;
    }
} else if (cmd === "status") {
    mustReach(); reprobe(); const st = Q.read(io, q), c = caps(), now = Date.now();
    say(`this peer: ${c.name}, ${c.cores} cores, ${c.cpu}, GPU ${c.gpu ? "yes" : "no"}`);
    for (const t of table(st, c, now, false, has("--run-requests"))) say("  " + t.line);
    for (const l of P.whoLines(st, now)) say("  " + l);
    for (const [id, z] of Object.entries(st.paused || {})) say(`  paused ${id}: by ${z.peer} at ${z.at}, for the run-now job ${z.for} (no attempt counted; the next peer to take it resumes it)`);
    for (const [id, a] of Object.entries(st.attempts || {})) say(`  attempts ${id}: ${a.n} of ${P.MAX_ATTEMPTS}, last by ${a.peer} (exit ${a.exit}) at ${a.at}`);
    for (const k of Q.kept(io, box)) say(`  kept here, not sent yet ${k.id}: ${k.outcome.status} (${path.join(box, k.id)})`);
    for (const [id, d] of Object.entries(st.done)) say(`  result ${id}: ${d.status} by ${d.peer} in ${Math.round(d.seconds)} s, ${d.files.length} files`);
} else if (cmd === "cancel") {
    const id = val("--id", ""); const r = Q.cancel(io, q, id, caps().name, Date.now()); say(r.ok ? `cancel requested for ${id}` : `NOT cancelled: ${r.why}`); process.exitCode = r.ok ? 0 : 1;
} else if (cmd === "request") {
    // 2026-12-07 -- A GATE REQUEST, needing no key. The gate must be at the commit and the commit on a branch of origin, so a peer can fetch what it is asked to run (and an opted-in peer runs no other).
    const eng0 = engine(); if (!eng0) { console.error("request: run it in a git checkout of the engine (or give --engine-dir)"); process.exit(2); }
    const isV = has("--verify"), gate = val("--gate", ""), commit = val("--commit", null) || io.git(["rev-parse", "HEAD"], { cwd: eng0 }).stdout.trim(), now = Date.now();
    if (isV === !!gate) { console.error("request needs --gate <path>-selfcheck.mjs or --verify (one of them)"); process.exit(2); }
    const spec = { version: P.VERSION, id: val("--id", "") || (isV ? P.verifyId(commit, now) : P.gateId(gate, commit, now)), kind: isV ? "verify" : "gate", ...(isV ? {} : { gate }), target: targetOf(), created: isoNow(now), commit, by: val("--by", caps().name) };
    if (isV && val("--ship-version")) spec.shipVersion = val("--ship-version");
    if (isV && has("--after-verdict")) spec.afterVerdict = true;
    if (isV && has("--fresh-clone")) spec.freshClone = true;
    if (val("--timeout-s")) spec.timeoutS = Number(val("--timeout-s")); if (val("--priority")) spec.priority = Number(val("--priority")); if (val("--expires")) spec.expires = val("--expires"); if (val("--note")) spec.note = val("--note");
    if (has("--preempt")) spec.preempt = true;   // 2026-12-11: a run-now request (P.preemptFor), once it is approved or runs on an opted-in peer
    const bad = P.validateRequest(spec); if (bad.length) { console.error("NOT requested: " + bad[0]); process.exit(1); }
    const what = isV ? "tools/ship/verify.mjs" : gate;
    for (const w of [what, ...(spec.afterVerdict ? P.AFTER_VERDICT_ARGV : [])]) if (io.git(["cat-file", "-e", `${commit}:WebGLEngine/${w}`], { cwd: eng0 }).status !== 0) { console.error(`NOT requested: ${w} is not at commit ${commit.slice(0, 10)}`); process.exit(1); }
    const on = branchesWith(eng0, commit); if (!on.length) { console.error(`NOT requested: commit ${commit.slice(0, 10)} is on no branch of origin (push it first)`); process.exit(1); }
    ensureQueue();
    const r = Q.request(io, q, spec);
    say(r.ok ? `requested ${spec.id}: ${isV ? "verify" + (spec.shipVersion ? " " + spec.shipVersion : "") + (spec.afterVerdict ? " then afterVerdict" : "") + (spec.freshClone ? " in a fresh clone" : "") : gate} at ${commit.slice(0, 10)} (on ${on[0]}). It runs once approved (node tools/ship/peerJobsCmd.mjs approve), or on a peer that runs requests.\nIts answer: node tools/ship/peerJobsCmd.mjs result --id ${spec.id} --wait` : `NOT requested: ${r.why}`);
    process.exitCode = r.ok ? 0 : 1;
} else if (cmd === "approve") {
    // 2026-12-07 -- THE APPROVAL: each waiting request is shown (the gate, the commit with its subject and the branches that hold it, the change since it left origin/main, who asked, the limit, the target, the note) and
    // signed into a job only on "y". Q.approve signs exactly what was shown: a request that changed in between is refused.
    const k = key(); if (!k) { console.error(`no signing key: put one in ${keyFile} or SWEK_PEERJOBS_KEY`); process.exit(2); }
    const want = val("--id", null), yes = has("--yes"); if (yes && !want && !has("--all")) { console.error("approve --yes needs --id <id> (or --all)"); process.exit(2); }
    // 2026-12-08: --digest, the dock's Approve: what the card showed, as P.specDigest; nothing is signed unless the waiting request still hashes to it, and the exit is 1 whenever nothing was signed
    const digest = val("--digest", null); if (digest !== null && !(want && yes && P.DIGEST.test(digest))) { console.error("approve --digest needs --yes, --id <id> and 64 lower-case hex characters"); process.exit(2); }
    let signed = 0;
    mustReach(); const st = Q.read(io, q), eng0 = engine(), list = st.requests.filter((x) => !want || (x.spec && x.spec.id === want));
    if (!list.length) say(want ? `no request ${want} is waiting` : "no request is waiting");
    if (eng0 && list.length) io.git(["fetch", "-q", "origin"], { cwd: eng0 });
    const rl = yes || !list.length ? null : readline.createInterface({ input: process.stdin, output: process.stdout }), ask = (t) => new Promise((res) => { rl.once("close", () => res("")); rl.question(t, (a) => res(String(a || "").trim().toLowerCase())); });
    for (const x of list) {
        const s = x.spec;
        if (!s || x.errors.length) { say(`request ${x.file}: NOT approvable (${x.errors[0]})`); continue; }
        say(`\nrequest ${s.id}\n  ${P.approvalLines(s).join("\n  ")}`);
        if (st.done[s.id]) { say(`  it has a result already (${st.done[s.id].status}): nothing to approve`); continue; }
        if (eng0) say("  " + commitLines(eng0, s).join("\n  "));
        if (digest !== null && P.specDigest(s) !== digest) { say("  NOT approved: this is not the request that was shown (it changed since, or another was shown): nothing signed"); continue; }
        const a = yes ? "y" : await ask("  approve it (sign it into a job any peer may run)? [y approve / r reject / N leave it] ");
        if (a === "y") {
            // 2026-12-11: --preempt, the card's RUN NOW tick: signed as a run-now job (preempt: true) though the request did not ask for it
            const runNow = has("--preempt"), r = Q.approve(io, q, s.id, k, s, { preempt: runNow }); say(r.ok ? `  APPROVED: jobs/${s.id}.json, signed${runNow ? ", RUN NOW" : ""}` : `  NOT approved: ${r.why}`); if (!r.ok) process.exitCode = 1; else signed++;
            // 2026-12-09: --session, the card's "Approve for this session": the same signature, and a grant for the asker's later requests on this branch (P.makeGrant)
            if (r.ok && has("--session")) {
                const g = P.makeGrant(s, eng0 ? branchesWith(eng0, s.commit) : [], Date.now());
                if (g.error) say(`  NO session approval: ${g.error} (this request is approved; later ones still wait)`);
                else { writeGrants([...readGrants().filter((x) => !(x.by === g.by && x.branches.join() === g.branches.join())), g]); say(`  SESSION APPROVED: ${grantLine(g)}`); }
            }
        }
        else if (a === "r") { const r = Q.reject(io, q, s.id, caps().name, "rejected by " + caps().name, Date.now()); say(r.ok ? "  rejected" : `  NOT rejected: ${r.why}`); }
        else say("  left waiting");
    }
    if (rl) rl.close();
    if (digest !== null && !signed) process.exitCode = 1;
    if (signed && has("--session")) autoApprove(Q.read(io, q), k);   // anything else already waiting that the new grant covers
} else if (cmd === "pending") {
    // 2026-12-08 -- THE DOCK'S CARD: the waiting requests as approve shows them, each with its digest. --no-sync reads the queue checkout as the watcher last left it and the engine checkout as it is:
    // nothing fetched, nothing cloned, so a page that asks every minute costs a read; the Approve that follows syncs, and signs only the request the card showed (--digest).
    const nosync = has("--no-sync"), there = fs.existsSync(path.join(dir, ".git"));
    if (!there && nosync) { if (has("--json")) console.log(JSON.stringify({ ok: true, asOf: null, requests: [], note: "no queue checkout yet" })); else say("no queue checkout yet"); }
    else {
        if (!nosync) mustReach();
        const st = Q.read(io, q), eng0 = engine(!nosync), asOf = (() => { try { return fs.statSync(path.join(dir, ".git", "FETCH_HEAD")).mtime.toISOString(); } catch (e) { return null; } })();
        const list = P.pendingOf(st).map(({ spec, ...p }) => ({ ...p, kind: spec && typeof spec.kind === "string" ? spec.kind : null, preempt: !!(spec && spec.preempt === true), lines: p.approvable ? [...P.approvalLines(spec), ...(eng0 ? commitLines(eng0, spec) : [])] : p.errors.map((e) => "refused  " + e).concat(p.cancelled ? ["refused  cancelled"] : []) }));
        if (has("--json")) console.log(JSON.stringify({ ok: true, asOf, requests: list, grants: P.liveGrants(readGrants(), Date.now()) }));
        else { if (!list.length) say("no request is waiting"); for (const p of list) say(`\nrequest ${p.id || p.file}${p.approvable ? "" : " (NOT approvable)"}\n  ${p.lines.join("\n  ")}${p.digest ? "\n  digest   " + p.digest : ""}`); }
    }
} else if (cmd === "grants") {
    const live = P.liveGrants(readGrants(), Date.now());
    if (has("--json")) console.log(JSON.stringify({ ok: true, grants: live })); else { if (!live.length) say("no session approval is in force"); for (const g of live) say(grantLine(g)); }
} else if (cmd === "revoke") {
    // 2026-12-09: ends session approvals on this box: --all, or those of one asker (--by)
    const by = val("--by", null); if (!by && !has("--all")) { console.error("revoke needs --all or --by <asker>"); process.exit(2); }
    const before = readGrants(), after = has("--all") ? [] : before.filter((g) => g.by !== by); writeGrants(after);
    say(`revoked ${before.length - after.length} session approval(s)`);
} else if (cmd === "reject") {
    const id = val("--id", ""); ensureQueue(); const r = Q.reject(io, q, id, caps().name, val("--note", "rejected by " + caps().name), Date.now()); say(r.ok ? `rejected ${id}` : `NOT rejected: ${r.why}`); process.exitCode = r.ok ? 0 : 1;
} else if (cmd === "result") {
    // 2026-12-07 -- WHAT A SESSION READS BACK: the verdict (results/<id>/done.json), the log's FAIL rows and its end. --wait looks again every --poll-s (30) s, up to --wait-s (3600). Exit 0 ok, 1 not ok, 3 no result yet.
    const id = val("--id", ""); if (!P.isId(id)) { console.error("result needs --id <a job or request id>"); process.exit(2); }
    ensureQueue(); const waitS = has("--wait") ? Number(val("--wait-s", 3600)) : 0, pollMs = Math.max(1, Number(val("--poll-s", 30))) * 1000, t0 = Date.now();
    for (;;) {
        // 2026-12-28: a queue out of reach is waited for like a result that is not there yet
        const rc = reach(); if (!rc.ok) { for (const l of troubleLines(rc)) console.error(l); if (!waitS || Date.now() - t0 >= waitS * 1000) { process.exitCode = 3; break; } quiet = true; await sleep(pollMs); continue; }
        const st = Q.read(io, q), d = st.done[id];
        if (d) {
            say(JSON.stringify(d, null, 1));
            const lf = path.join(dir, "results", id, "peerjob.log");
            if (fs.existsSync(lf)) {
                const text = fs.readFileSync(lf, "utf8"), ls = text.split(/\r?\n/), fl = ls.filter((l) => /^\s*FAIL\s/.test(l));   // CRLF too: Git for Windows checks the queue out with CRLF (v4942, Greener)
                if (has("--full")) say(text); else { say(`--- ${fl.length} FAIL row(s)${fl.length > 40 ? ", the first 40" : ""} ---`); for (const l of fl.slice(0, 40)) say(l.slice(0, 400)); say(`--- the log's last 30 lines (--full for all ${ls.length}) ---\n` + ls.slice(-30).join("\n")); }
            }
            process.exitCode = d.status === "ok" ? 0 : 1; break;
        }
        const rq = st.requests.some((x) => x.spec && x.spec.id === id), jb = st.jobs.some((x) => x.spec && x.spec.id === id), cl = st.claims[id];
        const where = cl ? `running on ${cl.peer} since ${cl.since}` : jb ? "approved, waiting for a peer" : rq ? "waiting for approval (or for a peer that runs requests)" : "there is no job or request with this id";
        if (!(rq || jb) || !waitS || Date.now() - t0 >= waitS * 1000) { say(`${id}: no result yet: ${where}`); process.exitCode = 3; break; }
        await sleep(pollMs);
    }
} else if (cmd === "watch") {
    // 2026-12-28: a queue that cannot even be made at the start is waited for too
    for (;;) { try { ensureQueue(); break; } catch (e) { if (!e.queue) throw e; for (const l of troubleLines(e)) say(l); if (has("--once")) process.exit(1); quiet = true; await sleep(Number(val("--interval", 120)) * 1000); } }
    reprobe(); let c = caps(); const interval = Number(val("--interval", 120)) * 1000, runReq = has("--run-requests");
    // the job's checkout removed after a run, or after a pause (2026-12-07: a fresh clone is no worktree: removed as a folder)
    const dropWork = (r) => { if (r.work) { unlinkBorrowed(r.work); io.git(["worktree", "remove", "--force", r.work], { cwd: r.eng }); fs.rmSync(r.work, { recursive: true, force: true }); fs.rmSync(r.work + ".log", { force: true }); } };
    // 2026-12-11 -- PRE-EMPTION: what a running job's poll asks (runJob's opts.urgentOf): the queue as it is now (requests a session approval covers are signed first, as below), and a run-now job this peer
    // would run (P.preemptFor), CLAIMED for this peer before anything is stopped -- a claim another peer wins stops nothing
    const seen = new Map();
    const urgentOf = (cur) => {
        Q.sync(io, q); if (autoApprove(Q.read(io, q), key())) Q.sync(io, q);
        const st = Q.read(io, q), now = Date.now(), u = P.preemptFor(cur, table(st, c, now, false, runReq).filter((t) => t.ok), { peers: st.peers, self: c.name, seen, now });
        if (!u) return null;
        const cl = Q.claim(io, q, u.job, c, Date.now());
        if (!cl.won) { say(`[peerjobs] run-now job ${u.job.id} not claimed (${cl.why}): ${cur.id} goes on`); return null; }
        return u;
    }; say(`[peerjobs] watching ${dir} as ${c.name} (${c.cores} cores, GPU ${c.gpu ? "yes" : "no"})${runReq ? ", RUNNING UNSIGNED GATE AND VERIFY REQUESTS" : ""}${has("--dry-run") ? " (DRY RUN)" : ""}`);
    // 2026-12-28 -- BUNDLES: one question at a time, answered whenever; the loop never waits for it. Lines are read plainly (no terminal mode), so Ctrl+C stays what it was
    const bundles = has("--bundles") && !has("--dry-run"), looked = new Set(); let open = null, rl = null;
    if (bundles) {
        say(`[peerjobs] looking for *.bundle files in ${bundleDir}${fs.existsSync(bundleDir) ? "" : " (THERE IS NO SUCH FOLDER: give it as --bundles <folder>)"}`);
        rl = readline.createInterface({ input: process.stdin, terminal: false });
        rl.on("line", (t) => { const a = String(t).trim().toLowerCase(); if (!open || !/^(y|n)$/.test(a)) return; const o = open; open = null; try { if (!answerBundle(o, a)) looked.delete(o.key); } catch (e) { say("[peerjobs] the bundle: " + e.message); } });
    }
    const lookForBundles = () => {
        if (open) { if (fs.existsSync(open.file)) { say(`[peerjobs] still asking: push ${open.branch} (${open.sha.slice(0, 10)}) to GitHub? y or n, then Enter`); return; } open = null; }
        const eng = engine(false), had = answers();
        for (const b of B.bundlesIn(io, bundleDir)) {
            if (looked.has(b.key)) continue;
            const o = eng ? B.look(io, eng, b.file) : { state: "no", why: "this peer has no engine checkout" };
            if (o.state === "wait") { say(`[peerjobs] ${b.file}: GitHub cannot be asked now (${o.why})`); return; }
            looked.add(b.key);
            if (o.state !== "offer") { say(`[peerjobs] ${b.file}: ${o.state === "done" ? "nothing to do" : "NOT pushed"}: ${o.why}`); continue; }
            if (had[`${o.branch} ${o.sha}`] === "no") continue;
            open = { ...o, file: b.file, key: b.key }; for (const l of offerLines(b.file, o)) say(l); say("[peerjobs] push it to GitHub? y or n, then Enter"); return;
        }
    };
    let bad = "", badSince = 0;
    const wait = async (r) => {   // the whole help when the trouble is new, one line while it lasts
        if (r.trouble !== bad) { bad = r.trouble; badSince = Date.now(); for (const l of troubleLines(r)) say(l); } else say(`[peerjobs] still waiting for the queue (${r.trouble}, ${Math.round((Date.now() - badSince) / 60000)} min): ${r.words}`);
        say(`[peerjobs] still running; the next look is in ${interval / 1000} s`); await sleep(interval);
    };
    for (;;) { try {
        if (probeStale(Date.now())) { reprobe(); c = caps(); }
        const rc = reach(); quiet = true;
        if (!rc.ok) { if (has("--once")) { for (const l of troubleLines(rc)) say(l); process.exitCode = 1; break; } await wait(rc); continue; }
        if (bad) { say("[peerjobs] the queue can be used again"); bad = ""; }
        if (!has("--dry-run")) sendKept();
        if (bundles) lookForBundles();
        if (autoApprove(Q.read(io, q), key())) Q.sync(io, q);
        // 2026-12-28: a job whose result waits in the outbox has been run: it is sent, never run again
        const waiting = new Set(Q.kept(io, box).map((k) => k.id));
        const st = Q.read(io, q), now = Date.now(), rows = table(st, c, now, false, runReq).map((t) => (t.ok && waiting.has(t.job.id) ? { ...t, ok: false, line: `${t.job.id}: ALREADY RUN HERE (its result waits to be sent)` } : t));
        for (const t of rows) say("  " + t.line);
        try { Q.presence(io, q, c, null, Date.now()); } catch (e) { say("[peerjobs] presence not pushed: " + e.message); }
        let next = P.pick(rows.filter((t) => t.ok));
        // 2026-12-12 -- THE REPORT WHEN THE DISK IS THE REASON: nothing is claimed, no attempt is counted, and the line says which job waits and for how much room
        const noRoomRows = rows.filter((t) => t.ok && t.decision && t.decision.action === "wait" && /^not enough disk space/.test(t.decision.reason));
        if (noRoomRows.length && !next) say(`[peerjobs] WAITING FOR DISK SPACE: ${noRoomRows.length} job(s) this peer could run are held back; nothing is claimed and no attempt is counted (${noRoomRows[0].job.id} first: ${noRoomRows[0].decision.reason.replace(/^not enough disk space: /, "")}); make the room and the next pass, in ${interval / 1000} s, runs it`);
        if (next && has("--dry-run")) { say(`[peerjobs] would run ${next.job.id}`); break; }
        if (next && next.job.target.adapter) {
            // 2026-12-05: a job that names a GPU class is claimed only on a probe taken NOW -- a driver or browser update since the last one is caught here, not mid-run
            reprobe(); c = caps();
            const d = P.decide(next.job, c, { claims: st.claims, done: st.done, cancels: st.cancels, attempts: st.attempts, busy: false, now: Date.now() });
            if (d.action !== "run") { say(`[peerjobs] not claiming ${next.job.id}: ${d.reason}`); if (has("--once")) break; await sleep(interval); continue; }
        }
        if (next) {
            const cl = Q.claim(io, q, next.job, c, Date.now());
            // 2026-12-28: a push that was refused every time (a sign-in that may read but not write) is waited for, not tried again at once for ever
            if (!cl.won) { say(`[peerjobs] did not get ${next.job.id}: ${cl.why}`); if (has("--once")) break; if (/^push refused/.test(cl.why)) await sleep(interval); continue; }
            say(`[peerjobs] claimed ${next.job.id}`);
          // 2026-12-11 -- PRE-EMPTION: a job handed back paused releases its claim (no attempt counted), and the run-now job it was stopped for, already claimed, runs next in this loop; a gate or verify is
          // never paused, so this goes round at most twice. With --once the run-now job is the one run.
          for (;;) {
            const r = await runJob(next.job, c, { unsigned: next.unsigned === true, urgentOf, pollMs: interval });
            if (r.paused && !r.res) {
                let pz; try { pz = Q.pause(io, q, next.job.id, c, r.paused.job.id, Date.now()); } catch (e) { pz = { ok: false, why: e.message }; }
                say(`[peerjobs] ${next.job.id}: PAUSED for ${r.paused.job.id}${pz.ok ? " (its claim released, no attempt counted: it is taken again from its saved state)" : ", the pause NOT PUSHED: " + pz.why + " (its claim goes stale, and it is taken again then)"}`);
                dropWork(r); next = r.paused; say(`[peerjobs] claimed ${next.job.id} (run now)`); continue;
            }
            const outcome = r.res || r;
            // 2026-12-12 -- A DEFERRED OUTCOME IS NOT A FAILURE: a disk that filled in the middle of the checkout or the clone (runJob's `deferred`). The claim is released with Q.release, which writes no attempt
            // and no result, the half-made folder is gone (runJob removed it), and the job is taken again from the top of the next pass once there is room.
            if (outcome.deferred) {
                let rl; try { rl = Q.release(io, q, next.job.id, c); } catch (e) { rl = { ok: false, why: e.message }; }
                say(`[peerjobs] ${next.job.id}: DEFERRED, NOT FAILED (${outcome.note}) -- ${rl.ok ? "its claim is released and NO attempt is counted" : "the release was NOT PUSHED: " + rl.why + " (the claim goes stale, and it is taken again then)"}; make room and the next pass, in ${interval / 1000} s, tries it again`);
                try { Q.presence(io, q, c, null, Date.now(), 0); } catch (e) {}
                dropWork(r);
                if (!has("--once")) await sleep(interval);
                break;
            }
            // 2026-12-07: a FINAL outcome (a gate's verdict, or a failure no retry can mend) is the result at once; any other failure is an attempt
            // 2026-12-07 (verify-a7a5c0b5-tpp2r3 on Greener: the queue's git could not write its index on a full disk, and the throw skipped saying why the job stopped and removing its clone):
            // a publish that throws is said with the outcome and its note, and the job's folder is still removed; the claim stays this peer's, so its next watch runs the job again
            // 2026-12-28: a result (not an attempt to be tried again) is on this box before the push, so a push that fails loses nothing
            const isResult = outcome.final || outcome.status === "ok"; let kp = { ok: false };
            if (isResult) try { kp = Q.keep(io, box, next.job.id, c, outcome, Date.now()); if (!kp.ok) say(`[peerjobs] ${next.job.id}: not kept here first: ${kp.why}`); } catch (e) { say(`[peerjobs] ${next.job.id}: its result could not be kept here first (${e.message})`); }
            let fin; try { fin = outcome.final || outcome.status === "ok" ? Q.finish(io, q, next.job.id, c, outcome, Date.now()) : Q.fail(io, q, next.job.id, c, outcome, Date.now()); } catch (e) { fin = { ok: false, threw: true, why: e.message }; process.exitCode = 1; }
            if (kp.ok && fin.ok) fs.rmSync(path.join(box, next.job.id), { recursive: true, force: true });
            if (kp.ok && !fin.ok) say(`[peerjobs] ${next.job.id}: ${outcome.status}${outcome.note ? " (" + outcome.note + ")" : ""}, RESULT NOT PUSHED: ${fin.why}. It is KEPT at ${kp.dir}, and a later pass sends it: the job is not run again`);
            else if (fin.threw) say(`[peerjobs] ${next.job.id}: ${outcome.status}${outcome.note ? " (" + outcome.note + ")" : ""}, RESULT NOT PUSHED: ${fin.why}. The claim is still this peer's: its next watch runs the job again`); else say(`[peerjobs] ${next.job.id}: ${outcome.status}${outcome.final && outcome.note ? " (" + outcome.note + ")" : ""}${outcome.final || outcome.status === "ok" ? (fin.ok ? ", result pushed" : ", RESULT NOT PUSHED: " + fin.why) : (fin.final ? `, failed ${fin.n} times: the failure is the result` : `, attempt ${fin.n} of ${P.MAX_ATTEMPTS}: another go from the saved state after ${P.RETRY_S} s`)}`);
            try { Q.presence(io, q, c, null, Date.now(), 0); } catch (e) {}
            dropWork(r);
            // 2026-12-11: a job that ended by itself as the run-now job was claimed for it is its result (above), and the run-now job runs next
            if (r.paused) { next = r.paused; say(`[peerjobs] claimed ${next.job.id} (run now)`); continue; }
            break;
          }
            if (has("--once")) break; continue;
        }
        if (has("--once")) { say("[peerjobs] nothing to run"); break; }
        await sleep(interval);
    } catch (e) { if (!e || !e.queue) throw e; if (has("--once")) { for (const l of troubleLines(e)) say(l); process.exitCode = 1; break; } await wait(e); } }   // 2026-12-28: the queue lost in the middle of a pass
    if (rl) { rl.close(); process.stdin.unref?.(); }
} else if (cmd === "bundle") {
    const eng = engine(false), given = val("--file", null), list = given ? [{ file: path.resolve(given) }] : B.bundlesIn(io, bundleDir); if (!eng) { console.error("bundle: run it in a git checkout of the engine (or give --engine-dir)"); process.exit(2); }
    if (!list.length) say(`no *.bundle file in ${bundleDir}`);
    const rl = readline.createInterface({ input: process.stdin, terminal: false }), waiting = [], lines = []; let ended = false;
    rl.on("line", (t) => { const w = waiting.shift(); if (w) w(t); else lines.push(t); }); rl.on("close", () => { ended = true; for (const w of waiting.splice(0)) w(""); });
    for (const b of list) {
        const o = B.look(io, eng, b.file);
        if (o.state !== "offer") { say(`${b.file}: ${o.state === "done" ? "nothing to do" : "NOT pushed"}: ${o.why}`); if (o.state !== "done") process.exitCode = 1; continue; }
        for (const l of offerLines(b.file, o)) say(l); say("push it to GitHub? y or n, then Enter");
        const a = await new Promise((r) => { if (lines.length) r(lines.shift()); else if (ended) r(""); else waiting.push(r); });
        if (!/^[yn]$/i.test(a.trim())) { say("  no answer: left as it is"); process.exitCode = 1; continue; }
        if (!answerBundle(o, a.trim().toLowerCase())) process.exitCode = 1;
    }
    rl.close(); process.stdin.unref?.();
} else if (cmd === "send") {
    const n = Q.kept(io, box).length; if (!n) say("nothing waits to be sent"); else { mustReach(); process.exitCode = sendKept() ? 1 : 0; }
} else if (cmd === "run") {
    // 2026-12-28 (Keith: "my github connector is down at the moment. can we update the rig-peer runner so it can still run?") -- ONE GATE OR VERIFY, HERE, WITHOUT THE QUEUE. Nothing is fetched, claimed or pushed before it has run.
    // The person at this box is the approval: what runs is shown first, as `approve` shows it, and it runs on "y" (or --yes with the id or the gate named).
    const eng0 = engine(), want = val("--id", ""), gate = val("--gate", ""), now = Date.now(), c = caps(), stop = (m, code = 1) => { console.error("NOT run: " + m); process.exit(code); };
    if (!eng0) stop("run it in a git checkout of the engine (or give --engine-dir)", 2);
    if (!!want === !!gate) stop("run needs --id <a job or request this box knows> or --gate <path>-selfcheck.mjs (one of them)", 2);
    let spec;
    if (want) {
        if (!P.isId(want)) stop("not a job id", 2);
        const st = fs.existsSync(path.join(dir, ".git")) ? Q.read(io, q) : null, x = st && [...st.jobs, ...st.requests].find((e) => e.spec && e.spec.id === want);
        if (!x) stop(`this box's queue checkout does not know ${want} (it was asked for after the last look at GitHub): use --gate <path> --commit <sha>`);
        if (x.errors.length) stop(`${want} is not valid: ${x.errors[0]}`);
        if (st.done[want]) stop(`${want} has its result already (${st.done[want].status}): ${path.join(dir, "results", want)}`);
        if (st.cancels[want]) stop(`${want} is cancelled`);
        const cl = st.claims[want]; if (cl && cl.peer !== c.name && P.claimFresh(cl, now)) stop(`${want} is running on ${cl.peer} since ${cl.since}`);
        spec = (({ sig, ...r }) => r)(x.spec); const m = P.matches(c, spec.target, now); if (!m.ok) stop(`${want} is not for this peer: ${m.why}`);
    } else {
        const commit = io.git(["rev-parse", "--verify", "-q", val("--commit", "HEAD") + "^{commit}"], { cwd: eng0 }).stdout.trim(); if (!commit) stop(`${val("--commit", "HEAD")} is not a commit of ${eng0}`);
        spec = { version: P.VERSION, id: P.gateId(gate, commit, now), kind: "gate", gate, target: { gpu: "any" }, created: isoNow(now), commit, by: c.name, ...(val("--timeout-s") ? { timeoutS: Number(val("--timeout-s")) } : {}) };
        const b = P.validateRequest(spec); if (b.length) stop(b[0]);
    }
    if (!P.REQUEST_KINDS.includes(spec.kind)) stop(`${spec.id} is a ${spec.kind} job: run does gates and verifies only`);
    if (Q.kept(io, box).some((k) => k.id === spec.id)) stop(`${spec.id} has run here already, and its result waits at ${path.join(box, spec.id)}`);
    if (io.git(["cat-file", "-e", spec.commit + "^{commit}"], { cwd: eng0 }).status !== 0) stop(`commit ${spec.commit.slice(0, 10)} is not in ${eng0}: fetch it (git fetch origin, or git fetch <a bundle file>) or give --engine-dir <a checkout that has it>`);
    say(`run ${spec.id} HERE, without the queue\n  ${P.approvalLines(spec).join("\n  ")}\n  ${commitLines(eng0, spec).join("\n  ")}`);
    if (!has("--yes")) {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout }), a = await new Promise((res) => { rl.once("close", () => res("")); rl.question("  run it now? [y / N] ", (t) => res(String(t || "").trim().toLowerCase())); }); rl.close();
        if (a !== "y") { say("  not run"); process.exit(1); }
    }
    quiet = true;
    const r = await runJob(spec, c, { alone: true }), o = r.res || r;
    let kp = null; if (o.final) kp = Q.keep(io, box, spec.id, c, { ...o, note: ("run by hand without the queue" + (o.note ? "; " + o.note : "")) }, Date.now());
    if (r.work) { unlinkBorrowed(r.work); io.git(["worktree", "remove", "--force", r.work], { cwd: r.eng }); fs.rmSync(r.work, { recursive: true, force: true }); if (kp && kp.ok) fs.rmSync(r.work + ".log", { force: true }); }
    say(`[peerjobs] ${spec.id}: ${o.status}${o.note ? " (" + o.note + ")" : ""}, ${Math.round(o.seconds)} s`);
    if (kp && kp.ok) say(`[peerjobs] its log: ${path.join(kp.dir, "files", "peerjob.log")}\n[peerjobs] it is sent to the queue by the next \`watch\` or \`send\` that reaches GitHub`); else say(`[peerjobs] there is no result to keep${r.work ? ": the log is at " + r.work + ".log" : ""}`);
    process.exitCode = o.status === "ok" ? 0 : 1;
} else { console.error("usage: init | submit | plan | status | cancel | watch | run | send | bundle | request | approve [--session] | grants | revoke | reject | result   (see the header)"); process.exit(2); }
