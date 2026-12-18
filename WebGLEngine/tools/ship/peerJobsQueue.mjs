// WebGLEngine/tools/ship/peerJobsQueue.mjs -- UNNUMBERED (the version is chosen at ship time) (the pure half is tools/ship/peerJobs.mjs; the command is tools/ship/peerJobsCmd.mjs; the gate is tools/ship/peerJobs-selfcheck.mjs)
//
// THE QUEUE OPERATIONS: the jobs folder as a git branch, read and written through an `io` handed in = { fs, git(args, { cwd }) -> { status, stdout, stderr } }. Every operation works in `q.dir`, a checkout of the queue branch that belongs to this peer alone
// (nothing else is ever done in it), and begins by making it equal to the remote branch. THE CLAIM IS THE PUSH: see peerJobs.mjs.
"use strict";
import path from "node:path";
import * as P from "./peerJobs.mjs";

const J = (x) => JSON.stringify(x, null, 1) + "\n";
const git = (io, q, args) => io.git(args, { cwd: q.dir });
// 2026-12-07 (verify-a7a5c0b5-tpp2r3 on Greener): git's own words through P.gitWords, its warnings left out -- a CRLF warning had filled the 200 characters, and the fatal line was cut off
const must = (io, q, args) => { const r = git(io, q, args); if (r.status !== 0) throw new Error(`peerJobsQueue: git ${args.join(" ")} failed: ${P.gitWords(r.stderr || r.stdout, 300)}`); return r; };
/** A queue handle: { dir, remote, branch }. */
export const queueOf = ({ dir, remote = "origin", branch = P.QUEUE_BRANCH }) => ({ dir, remote, branch });
/** Makes `dir` a checkout of the queue branch of `url`: clones it if it exists, else creates an empty branch there and pushes it. Idempotent. */
export function init(io, q, url) {
    if (io.fs.existsSync(path.join(q.dir, ".git"))) return { created: false };
    io.fs.mkdirSync(q.dir, { recursive: true });
    must(io, q, ["init", "-q"]); must(io, q, ["remote", "add", q.remote, url]);
    const has = git(io, q, ["fetch", "-q", q.remote, q.branch]).status === 0;
    if (has) { must(io, q, ["checkout", "-q", "-B", q.branch, `${q.remote}/${q.branch}`]); return { created: false }; }
    must(io, q, ["checkout", "-q", "--orphan", q.branch]);
    io.fs.writeFileSync(path.join(q.dir, "README.md"), "The SweK peer job queue (tools/ship/peerJobs.mjs): jobs/, requests/, claims/, cancel/, results/. Written by peers; do not edit by hand.\n");
    must(io, q, ["add", "-A"]); must(io, q, ["-c", "user.name=swek-peer", "-c", "user.email=peer@swek.invalid", "commit", "-q", "-m", "queue: create"]);
    must(io, q, ["push", "-q", "-u", q.remote, q.branch]);
    return { created: true };
}
/** Makes the checkout equal to the remote branch (local commits and files are dropped). */
export function sync(io, q) {
    must(io, q, ["fetch", "-q", q.remote, q.branch]); must(io, q, ["reset", "-q", "--hard", `${q.remote}/${q.branch}`]); must(io, q, ["clean", "-fdq"]);
}
const readJson = (io, f) => { try { return { ok: true, value: JSON.parse(io.fs.readFileSync(f, "utf8")) }; } catch (e) { return { ok: false, error: String(e.message).slice(0, 80) }; } };
const listJson = (io, dir) => (io.fs.existsSync(dir) ? io.fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : []);
/** Reads the whole folder: { jobs: [{ file, spec, errors }], requests: [{ file, spec, errors }], claims: { id: claim }, cancels: { id: record }, done: { id: record } }. A file that is not JSON is listed with its error and never run. */
export function read(io, q) {
    const out = { jobs: [], requests: [], claims: {}, cancels: {}, done: {}, attempts: {}, peers: {}, paused: {} };
    for (const f of listJson(io, path.join(q.dir, "jobs"))) { const r = readJson(io, path.join(q.dir, "jobs", f)); out.jobs.push(r.ok ? { file: f, spec: r.value, errors: P.validateJob(r.value) } : { file: f, spec: null, errors: ["not JSON: " + r.error] }); }
    for (const f of listJson(io, path.join(q.dir, "requests"))) { const r = readJson(io, path.join(q.dir, "requests", f)); out.requests.push(r.ok ? { file: f, spec: r.value, errors: P.validateRequest(r.value) } : { file: f, spec: null, errors: ["not JSON: " + r.error] }); }
    for (const f of listJson(io, path.join(q.dir, "claims"))) { const r = readJson(io, path.join(q.dir, "claims", f)); if (r.ok) out.claims[f.slice(0, -5)] = r.value; }
    for (const f of listJson(io, path.join(q.dir, "cancel"))) { const r = readJson(io, path.join(q.dir, "cancel", f)); if (r.ok) out.cancels[f.slice(0, -5)] = r.value; }
    for (const f of listJson(io, path.join(q.dir, "paused"))) { const r = readJson(io, path.join(q.dir, "paused", f)); if (r.ok) out.paused[f.slice(0, -5)] = r.value; }
    for (const f of listJson(io, path.join(q.dir, "attempts"))) { const r = readJson(io, path.join(q.dir, "attempts", f)); if (r.ok) out.attempts[f.slice(0, -5)] = r.value; }
    for (const f of listJson(io, path.join(q.dir, "peers"))) { const r = readJson(io, path.join(q.dir, "peers", f)); if (r.ok && r.value && typeof r.value.name === "string") out.peers[f.slice(0, -5)] = r.value; }
    const rd = path.join(q.dir, "results");
    if (io.fs.existsSync(rd)) for (const id of io.fs.readdirSync(rd)) { const r = readJson(io, path.join(rd, id, "done.json")); if (r.ok) out.done[id] = r.value; }
    return out;
}
/** Commits what changed and pushes, rebasing on a refused push up to `tries` times (only files this peer owns are changed, so a rebase does not conflict); { ok, why }. */
function publish(io, q, message, tries = 5) {
    must(io, q, ["add", "-A"]);
    must(io, q, ["-c", "user.name=swek-peer", "-c", "user.email=peer@swek.invalid", "commit", "-q", "-m", message]);
    for (let i = 0; i < tries; i++) {
        if (git(io, q, ["push", "-q", q.remote, `HEAD:${q.branch}`]).status === 0) return { ok: true, why: "" };
        const rb = git(io, q, ["pull", "--rebase", "-q", q.remote, q.branch]);
        if (rb.status !== 0) { git(io, q, ["rebase", "--abort"]); return { ok: false, why: "rebase conflicted" }; }
    }
    return { ok: false, why: `push refused ${tries} times` };
}
/** Signs and adds a job (refused when invalid, when the id exists as a job or a result, or without a key); { ok, why, spec }. */
export function submit(io, q, spec, key) {
    if (!key) return { ok: false, why: "no signing key" };
    const body = (({ sig, ...r }) => r)(spec), bad = P.validateJob(body);
    if (bad.length) return { ok: false, why: bad[0] };
    sync(io, q);
    const f = path.join(q.dir, "jobs", spec.id + ".json");
    if (io.fs.existsSync(f) || io.fs.existsSync(path.join(q.dir, "results", spec.id))) return { ok: false, why: "a job or result with this id exists" };
    if (io.fs.existsSync(path.join(q.dir, "requests", spec.id + ".json"))) return { ok: false, why: "a request with this id exists (approve it, or take another id)" };
    const signed = { ...body, sig: P.sign(body, key) };
    io.fs.mkdirSync(path.dirname(f), { recursive: true }); io.fs.writeFileSync(f, J(signed));
    const p = publish(io, q, `job ${spec.id}`);
    return p.ok ? { ok: true, why: "", spec: signed } : { ok: false, why: p.why };
}
/**
 * 2026-11-30 -- REPLACES A JOB THIS PEER'S KEY CANNOT VERIFY with `spec`, signed under the key, under the same id (rig-h64 to rig-h82 were signed under a key
 * no peer holds any more, so no peer runs them). Refused when the existing job DOES verify (a good job is never overwritten), when there is no job of that id
 * to replace, when the id has a result, when another peer holds a fresh claim on it, and without a key. The spec comes from the caller (the command builds
 * it from the tracked plan file), never from the unverified file, which is what a signature is for. Any attempts counted against the old job are dropped.
 */
export function replace(io, q, spec, key, now) {
    if (!key) return { ok: false, why: "no signing key" };
    const body = (({ sig, ...r }) => r)(spec), bad = P.validateJob(body);
    if (bad.length) return { ok: false, why: bad[0] };
    sync(io, q);
    const f = path.join(q.dir, "jobs", spec.id + ".json"), old = readJson(io, f);
    if (!old.ok) return { ok: false, why: "no job with this id to replace" };
    if (P.verify(old.value, key)) return { ok: false, why: "the job verifies under this key: kept" };
    if (io.fs.existsSync(path.join(q.dir, "results", spec.id))) return { ok: false, why: "a result with this id exists" };
    const c = readJson(io, path.join(q.dir, "claims", spec.id + ".json"));
    if (c.ok && P.claimFresh(c.value, now)) return { ok: false, why: "claimed by " + c.value.peer };
    io.fs.writeFileSync(f, J({ ...body, sig: P.sign(body, key) }));
    const at = path.join(q.dir, "attempts", spec.id + ".json"); if (io.fs.existsSync(at)) io.fs.rmSync(at);
    const p = publish(io, q, `job ${spec.id} re-signed`);
    return p.ok ? { ok: true, why: "" } : { ok: false, why: p.why };
}
const taken = (io, q, id) => io.fs.existsSync(path.join(q.dir, "jobs", id + ".json")) || io.fs.existsSync(path.join(q.dir, "requests", id + ".json")) || io.fs.existsSync(path.join(q.dir, "results", id));
/**
 * 2026-12-07 -- ADDS AN UNSIGNED GATE OR VERIFY REQUEST, requests/<id>.json. It needs no key (a cloud session writes it) and runs nowhere until a holder of the key approves it, except on a peer that opted in to running gate
 * requests. Refused when it is not a valid gate or verify request, or when its id is taken by a job, a request or a result. { ok, why, spec }.
 */
export function request(io, q, spec) {
    const bad = P.validateRequest(spec);
    if (bad.length) return { ok: false, why: bad[0] };
    sync(io, q);
    if (taken(io, q, spec.id)) return { ok: false, why: "a job, request or result with this id exists" };
    const f = path.join(q.dir, "requests", spec.id + ".json");
    io.fs.mkdirSync(path.dirname(f), { recursive: true }); io.fs.writeFileSync(f, J(spec));
    const p = publish(io, q, `request ${spec.id}: ${spec.kind === "gate" ? "gate " + spec.gate : "verify" + (spec.shipVersion ? " " + spec.shipVersion : "") + (spec.afterVerdict ? " then afterVerdict" : "") + (spec.freshClone ? " in a fresh clone" : "")}`);
    return p.ok ? { ok: true, why: "", spec } : { ok: false, why: p.why };
}
/**
 * APPROVES A REQUEST: signs it under `key` into jobs/<id>.json and removes the request, in one push. `shown` is the request as the approver read it, and approval is refused when the file now differs (it changed after
 * it was shown), so what is signed is exactly what was read. Refused without a key, for an invalid request, and for an id that is cancelled or has a job or a result. { ok, why }.
 */
export function approve(io, q, id, key, shown, opts = {}) {
    if (!P.isId(id)) return { ok: false, why: "not a job id" };
    if (!key) return { ok: false, why: "no signing key" };
    sync(io, q);
    const f = path.join(q.dir, "requests", id + ".json"), r = readJson(io, f);
    if (!r.ok) return { ok: false, why: "no request with this id" };
    if (P.canonical(r.value) !== P.canonical(shown)) return { ok: false, why: "the request changed after it was shown: not approved" };
    // 2026-12-11 -- RUN NOW at approval (Keith: "a RUN NOW tick ... on the dock's approval card"): the approver may make the request a run-now job; what is signed is what was shown plus preempt: true
    const body = opts.preempt === true ? { ...r.value, preempt: true } : r.value, bad = P.validateRequest(body);
    if (bad.length) return { ok: false, why: bad[0] };
    const jf = path.join(q.dir, "jobs", id + ".json");
    if (io.fs.existsSync(jf) || io.fs.existsSync(path.join(q.dir, "results", id))) return { ok: false, why: "a job or result with this id exists" };
    if (io.fs.existsSync(path.join(q.dir, "cancel", id + ".json"))) return { ok: false, why: "cancelled" };
    io.fs.mkdirSync(path.dirname(jf), { recursive: true }); io.fs.writeFileSync(jf, J({ ...body, sig: P.sign(body, key) }));
    io.fs.rmSync(f);
    const p = publish(io, q, `approve ${id}${opts.preempt === true && r.value.preempt !== true ? " as RUN NOW" : ""}`);
    return p.ok ? { ok: true, why: "" } : { ok: false, why: p.why };
}
/** REJECTS A REQUEST: its result is written (results/<id>/done.json, status "rejected", where the session that asked reads a verdict) and the request removed. { ok, why }. */
export function reject(io, q, id, by, note, now) {
    if (!P.isId(id)) return { ok: false, why: "not a job id" };
    sync(io, q);
    const f = path.join(q.dir, "requests", id + ".json");
    if (!io.fs.existsSync(f)) return { ok: false, why: "no request with this id" };
    const dir = path.join(q.dir, "results", id);
    if (io.fs.existsSync(dir)) return { ok: false, why: "a result with this id exists" };
    io.fs.mkdirSync(dir, { recursive: true });
    io.fs.writeFileSync(path.join(dir, "done.json"), J({ id, peer: by, status: "rejected", exit: null, seconds: 0, files: [], skipped: [], finished: new Date(now).toISOString(), note: String(note || "rejected").slice(0, 200) }));
    io.fs.rmSync(f);
    return publish(io, q, `reject ${id}`);
}
/** Asks the peers to stop wanting a job (a request: a run that has begun is not killed by it). */
export function cancel(io, q, id, by, now) {
    sync(io, q);
    const f = path.join(q.dir, "cancel", id + ".json");
    if (io.fs.existsSync(f)) return { ok: true, why: "already cancelled" };
    io.fs.mkdirSync(path.dirname(f), { recursive: true }); io.fs.writeFileSync(f, J({ id, by, at: new Date(now).toISOString() }));
    return publish(io, q, `cancel ${id}`);
}
/**
 * Tries to claim a job for `peer`: the claim file is written and pushed. A refused push is not yet a loss (somebody may have pushed something else): the checkout is made equal to the remote again and the claim
 * is looked at; another peer's fresh claim is a loss, anything else is tried again, up to 4 times. { won, why }.
 */
export function claim(io, q, job, peer, now) {
    for (let i = 0; i < 4; i++) {
        sync(io, q);
        const state = read(io, q), c = state.claims[job.id];
        if (state.done[job.id] || state.cancels[job.id]) return { won: false, why: "no longer needed" };
        if (c && c.peer !== peer.name && P.claimFresh(c, now)) return { won: false, why: "claimed by " + c.peer };
        const f = path.join(q.dir, "claims", job.id + ".json"), pz = path.join(q.dir, "paused", job.id + ".json");
        io.fs.mkdirSync(path.dirname(f), { recursive: true }); io.fs.writeFileSync(f, J(P.makeClaim(peer, job, now)));
        if (io.fs.existsSync(pz)) io.fs.rmSync(pz);   // 2026-12-11: a paused job taken again is no longer paused
        must(io, q, ["add", "-A"]); must(io, q, ["-c", "user.name=swek-peer", "-c", "user.email=peer@swek.invalid", "commit", "-q", "-m", `claim ${job.id} by ${peer.name}`]);
        if (git(io, q, ["push", "-q", q.remote, `HEAD:${q.branch}`]).status === 0) return { won: true, why: "" };
    }
    return { won: false, why: "push refused 4 times" };
}
/**
 * Refreshes a claim's heartbeat (only the claimant's own file changes).
 * 2026-12-10: the checkout is made equal to the remote FIRST, as every other write here does. Before, beat read the claim from whatever this checkout last held, so a
 * claim another peer had taken over (stale), or one removed by a finish, fail or cancel, still read as this peer's: the beat was committed on the old copy and the
 * rebase onto the remote conflicted on that one file, every tick ("heartbeat not pushed: rebase conflicted"). Now such a beat is refused by name and nothing is written.
 */
export function beat(io, q, id, peer, now) {
    sync(io, q);
    const f = path.join(q.dir, "claims", id + ".json"), r = readJson(io, f);
    if (!r.ok) return { ok: false, why: "not this peer's claim: there is no claim on the queue any more (finished, failed or cancelled)" };
    if (r.value.peer !== peer.name) return { ok: false, why: `not this peer's claim: ${r.value.peer} holds it now` };
    io.fs.writeFileSync(f, J({ ...r.value, beat: new Date(now).toISOString() }));
    return publish(io, q, `beat ${id}`);
}
/** Writes the result: the files (`files` = [{ from, to }], `to` relative to results/<id>/), a done.json, removes the claim, pushes. { ok, why }. */
export function finish(io, q, id, peer, outcome, now) {
    const dir = path.join(q.dir, "results", id), skipped = [];
    io.fs.mkdirSync(dir, { recursive: true });
    for (const f of outcome.files || []) {
        if (io.fs.statSync(f.from).size > P.RESULT_MAX_BYTES) { skipped.push(f.to); continue; }
        const to = path.join(dir, f.to); io.fs.mkdirSync(path.dirname(to), { recursive: true }); io.fs.copyFileSync(f.from, to);
    }
    io.fs.writeFileSync(path.join(dir, "done.json"), J({ id, peer: peer.name, status: outcome.status, exit: outcome.exit, seconds: outcome.seconds, files: (outcome.files || []).map((f) => f.to).filter((t) => !skipped.includes(t)), skipped, finished: new Date(now).toISOString(), note: String(outcome.note || "").slice(0, 200) }));
    const c = path.join(q.dir, "claims", id + ".json"), pz = path.join(q.dir, "paused", id + ".json");
    if (io.fs.existsSync(c)) io.fs.rmSync(c);
    if (io.fs.existsSync(pz)) io.fs.rmSync(pz);
    // 2026-11-30: the saved state goes only with an ok result -- a failed result keeps what the runs saved, so the data can still be taken (rig-h84's was
    // recovered from the queue's history after an "ok" with no data deleted it).
    const st = path.join(q.dir, "state", id);
    if (outcome.status === "ok" && io.fs.existsSync(st)) io.fs.rmSync(st, { recursive: true, force: true });
    return publish(io, q, `result ${id}: ${outcome.status}`);
}
/** A failed run: counts the attempt, releases the claim so a peer (this one after RETRY_S) tries again from the saved state; at MAX_ATTEMPTS it becomes the result (status failed). { ok, final, n, why }. */
export function fail(io, q, id, peer, outcome, now) {
    sync(io, q);
    const f = path.join(q.dir, "attempts", id + ".json"), prev = readJson(io, f), n = (prev.ok && Number.isInteger(prev.value.n) ? prev.value.n : 0) + 1;
    io.fs.mkdirSync(path.dirname(f), { recursive: true });
    io.fs.writeFileSync(f, J({ id, n, peer: peer.name, exit: outcome.exit, note: String(outcome.note || "").slice(0, 200), at: new Date(now).toISOString() }));
    if (n >= P.MAX_ATTEMPTS) { const r = finish(io, q, id, peer, { ...outcome, status: "failed", note: `failed ${n} times: ${String(outcome.note || "").slice(0, 150)}` }, now); return { ok: r.ok, final: true, n, why: r.why }; }
    const c = path.join(q.dir, "claims", id + ".json");
    if (io.fs.existsSync(c)) io.fs.rmSync(c);
    const r = publish(io, q, `attempt ${n} of ${id} failed`);
    return { ok: r.ok, final: false, n, why: r.why };
}
/**
 * 2026-12-11 -- PAUSES this peer's running job for a run-now job (`forId`): the claim is released and paused/<id>.json says by whom, for what and when, in one push. NO ATTEMPT is counted (attempts/ is not
 * touched): a pause is not a failure. The job is then free for any peer, and the one that takes it resumes from its saved state. Refused when the claim is not this peer's. { ok, why }.
 */
export function pause(io, q, id, peer, forId, now) {
    sync(io, q);
    const c = path.join(q.dir, "claims", id + ".json"), r = readJson(io, c);
    if (!r.ok || r.value.peer !== peer.name) return { ok: false, why: "not this peer's claim" };
    io.fs.rmSync(c);
    const f = path.join(q.dir, "paused", id + ".json");
    io.fs.mkdirSync(path.dirname(f), { recursive: true }); io.fs.writeFileSync(f, J({ id, peer: peer.name, for: forId, at: new Date(now).toISOString() }));
    return publish(io, q, `pause ${id} for ${forId} on ${peer.name}`);
}
/**
 * 2026-12-12 -- RELEASES this peer's claim on a job it could not start for want of disk space (a checkout or a clone that ran out of room): the claim file goes, in one push, and NOTHING ELSE is
 * written -- attempts/ is not touched, so a full disk spends none of the job's MAX_ATTEMPTS, and no result is recorded. The job is then free for any peer, this one included once room is made.
 * Refused when the claim is not this peer's. { ok, why }.
 */
export function release(io, q, id, peer) {
    sync(io, q);
    const c = path.join(q.dir, "claims", id + ".json"), r = readJson(io, c);
    if (!r.ok || r.value.peer !== peer.name) return { ok: false, why: "not this peer's claim" };
    io.fs.rmSync(c);
    return publish(io, q, `release ${id} on ${peer.name}: no room on the disk`);
}
/** Shares a job's data files so another peer (or this one after a restart) can resume: `files` = [{ from, name }] are copied to state/<id>/ and pushed, only when something differs. { ok, changed, why }. */
export function saveState(io, q, id, files, now) {
    sync(io, q);
    const dir = path.join(q.dir, "state", id); let changed = 0;
    io.fs.mkdirSync(dir, { recursive: true });
    for (const f of files) {
        if (!/^[\w.-]+$/.test(f.name)) continue;
        const to = path.join(dir, f.name), cur = io.fs.existsSync(to) ? io.fs.readFileSync(to) : null, now2 = io.fs.readFileSync(f.from);
        if (cur === null || !cur.equals(now2)) { io.fs.writeFileSync(to, now2); changed++; }
    }
    if (!changed) return { ok: true, changed: 0, why: "" };
    io.fs.writeFileSync(path.join(dir, "saved.json"), J({ id, at: new Date(now).toISOString(), files: files.map((f) => f.name) }));
    const r = publish(io, q, `state ${id}: ${changed} file(s)`);
    return { ok: r.ok, changed, why: r.why };
}
/** The shared data files of a job: [{ name, from }] (the checkout is made equal to the remote first). */
export function loadState(io, q, id) {
    sync(io, q);
    const dir = path.join(q.dir, "state", id);
    return io.fs.existsSync(dir) ? io.fs.readdirSync(dir).filter((n) => n !== "saved.json").sort().map((n) => ({ name: n, from: path.join(dir, n) })) : [];
}
/** Says what this peer is doing so every peer can see it: peers/<name>.json, pushed only when what it is doing changed or the last push is older than `minAgeS` (default 300) seconds. { ok, pushed, why }. */
export function presence(io, q, peer, doing, now, minAgeS = 300) {
    const f = path.join(q.dir, "peers", peer.name + ".json"), prev = readJson(io, f);
    const same = prev.ok && J(prev.value.doing || null) === J(doing || null) && P.presenceFresh(prev.value, now + (P.PRESENCE_FRESH_S - minAgeS) * 1000);
    if (same) return { ok: true, pushed: false, why: "" };
    sync(io, q);
    const before = readJson(io, f), since = before.ok && J(before.value.doing || null) === J(doing || null) ? before.value.since : undefined;
    io.fs.mkdirSync(path.dirname(f), { recursive: true }); io.fs.writeFileSync(f, J(P.makePresence(peer, doing, now, { since })));
    const r = publish(io, q, `peer ${peer.name}: ${doing ? "running " + doing.job : "idle"}`);
    return { ok: r.ok, pushed: r.ok, why: r.why };
}
