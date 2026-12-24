// WebGLEngine/tools/flyDayCourtRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCourt-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 25
// (committed at 138b2592b, before this file existed).
//
//   node tools/flyDayCourtRun.mjs --out <json path> --registered | --tryout [--workers N]
//
// STAGE 13a IN NODE (25.2's runs).
//   * THE NETWORKS: (a) vendor/male-cns/ear-circuit.json; (b) brain/flyDayCourt.circuitBOf of it with vendor/male-cns/gf-two-step.json and vendor/male-cns/jo-outputs.json. Each file is refused unless
//     its sha256 is 25.2's. Both are built by brain/flyDaySong.modelOf and written as the models used them (flyDaySong.netRecordOf), with circuit (b)'s added bodies, for the reader to count again (NET).
//   * THE COURTSHIPS: k = 0..99 on DAY_CHASE.lives[k], fly:medial (flyDayChase.wiringOf) at 3 ticks, 6000 ticks, each run three ways by brain/flyDayCourt.runCourtship: without the song (no model),
//     with it on (a) and on (b), with LIF seed 1600000001 + 7919 k. Written for each courtship and way: the scores, the 10 s windows, her steps, the relay's ticks (a count and the sha256 of the list),
//     the recorded groups' spikes by side and their first spikes, on (b) every added cell's spikes, and the sha256s of the first 800 ticks' C1 fields and of the whole path. Without the song, also
//     the sha256 of stage 4a's chase on the same life (flyDayChase.runChase). Courtships 0 and 1 also carry every tick.
// PRINTS NO ROW: tools/flyDayStage13aAgg.mjs (committed before the run) reads it once. One of --registered or --tryout must be named. --tryout: 25.2's try-outs, the chase's 20 try-out lives
// (DAY_CHASE.tryout[k], LIF seeds 1700000001 + 7919 k; the first two in full). The file says so, and the reader refuses it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as K from "../brain/flyDayCourt.mjs";
import * as SG from "../brain/flyDaySong.mjs";
import * as C from "../brain/flyDayChase.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const X = K.COURT;

/** The modules the run is made of, and the three circuit files: their sha256s go in the file. */
export const MODULES = Object.freeze(["brain/flyDayCourt.mjs", "brain/flyDaySong.mjs", "brain/lifShiuWgsl.mjs", "brain/flyDayChase.mjs", "brain/lc10Topology.mjs", "brain/lc10Synapses.mjs",
    "brain/lc10Places.mjs", "brain/rl/odorEnv.mjs", "tools/flyDayCourtRun.mjs", X.circuits.a.file, X.circuits.twoStep.file, X.circuits.joOut.file]);
export const sha256 = (b) => createHash("sha256").update(b).digest("hex");
export const shaOf = (list, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => Object.fromEntries(list.map((m) => [m, sha256(read(m))]));
/** The sha256 of the first n ticks' C1 fields (11.3), from a trace in columns ({ e: [...], ... }, flyDayChase.columnsOf's shape and order). */
export const c1Sha = (cols, n = X.chaseTicks) => sha256(JSON.stringify(Object.fromEntries(C.TRACE_FIELDS.map((f) => [f, cols[f].slice(0, n)]))));
/** The fields a path is: his, and hers with her step. */
export const PATH_FIELDS = Object.freeze([...C.TRACE_FIELDS, "ph", "v"]);
/** The sha256 of a whole path, every tick of PATH_FIELDS. */
export const pathSha = (cols) => sha256(JSON.stringify(Object.fromEntries(PATH_FIELDS.map((f) => [f, cols[f]]))));
/** The sha256 of the relay's ticks (the list's JSON). */
export const listSha = (list) => sha256(JSON.stringify(list));
/** Stage 4a's chase on a life, its 800 ticks' C1 fields' sha256 (flyDayChase.runChase with the same read-out and delay). */
export const chaseSha = (seed, S) => c1Sha(C.columnsOf(C.runChase(seed, S, { delay: X.delay, trace: true }).trace));

/** Every job, a courtship: registered k = 0..99 on DAY_CHASE.lives[k] (0 and 1 in full); try-out k = 0..19 on DAY_CHASE.tryout[k] (0 and 1 in full). */
export function jobsOf(tryout = false) {
    const lives = tryout ? C.DAY_CHASE.tryout : C.DAY_CHASE.lives, n = tryout ? X.tryouts : X.courtships, out = [];
    for (let k = 0; k < n; k++) out.push({ kind: "court", k, seed: lives[k], lifSeed: K.courtSeedOf(lives[k]), full: X.full.includes(k) });
    return out;
}
/** One way's record from runCourtship's result (its trace hashed; kept whole if `full`). */
export function wayOf(r, full) {
    return { scores: r.scores, windows: r.windows, her: r.her, relay: { ticks: r.relay.ticks, sha256: listSha(r.relay.list) }, groups: r.groups, first: r.first, counts: r.counts,
        c1Sha800: c1Sha(r.trace), pathSha: pathSha(r.trace), ticks: r.ticks, ...(full ? { trace: r.trace } : {}) };
}
/** One courtship, three ways (25.2): without the song, with it on (a), with it on (b), the one LIF seed. */
export function runCourtJob({ k, seed, lifSeed, full }, M) {
    const off = K.runCourtship(null, { seed, S: M.S, trace: true }), a = K.runCourtship(M.a, { seed, lifSeed, S: M.S, trace: true }),
        b = K.runCourtship(M.b, { seed, lifSeed, S: M.S, trace: true, countsFrom: M.a.n });
    return { kind: "court", k, seed, lifSeed, full, off: { ...wayOf(off, full), chase4aSha800: chaseSha(seed, M.S) }, a: wayOf(a, full), b: wayOf(b, full) };
}
export const runJob = (job, M) => (job.kind === "court" ? runCourtJob(job, M) : (() => { throw new Error(`flyDayCourtRun.runJob: no job kind ${job.kind}`); })());
/** The jobs' results in the file's order, or a throw if one is missing or doubled. */
export function assemble(jobs, results) {
    const got = new Map();
    for (const r of results) { if (got.has(r.k)) throw new Error(`flyDayCourtRun.assemble: courtship ${r.k} came back twice`); got.set(r.k, r); }
    const all = jobs.map((j) => { const r = got.get(j.k); if (!r) throw new Error(`flyDayCourtRun.assemble: courtship ${j.k} came back missing`); return r; });
    if (got.size !== jobs.length) throw new Error("flyDayCourtRun.assemble: a result no job asked for came back");
    return all;
}
/** A circuit file's text, refused unless its sha256 is 25.2's. */
export function fileText(want, read = (rel) => fs.readFileSync(path.join(ENG, rel))) {
    const buf = read(want.file), sha = sha256(buf);
    if (sha !== want.sha256) throw new Error(`flyDayCourtRun: ${want.file} is not 25.2's (sha256 ${sha}, not ${want.sha256})`);
    return { text: buf.toString("utf8"), sha };
}
/** A worker's kit: both models, circuit (b)'s added bodies and counts, the read-out. `read` and `files` let the gate give made-up files. */
export function kitOf(read = undefined, files = X.circuits) {
    const fa = fileText(files.a, read), ft = fileText(files.twoStep, read), fj = fileText(files.joOut, read), ear = JSON.parse(fa.text);
    const cb = K.circuitBOf(ear, JSON.parse(ft.text), JSON.parse(fj.text));
    return { a: SG.modelOf(ear), b: SG.modelOf(cb), added: cb.added, counts: cb.counts, S: C.wiringOf(X.wiring).S, shas: { a: fa.sha, twoStep: ft.sha, joOut: fj.sha } };
}
/** The command's arguments: { ok, out, tryout, workers } or { ok: false } (exactly one of --registered and --tryout, and --out). Pure: the gate checks the refusals here, so that no broken refusal can
 *  make a gate start the registered run. */
export function argsOf(a) {
    const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
    const out = opt("--out"), tryout = a.includes("--tryout"), registered = a.includes("--registered"), w = opt("--workers"), workers = w === undefined ? Math.min(4, os.cpus().length) : Number(w);
    const known = new Set(["--out", "--tryout", "--registered", "--workers"]);
    if (!out || out.startsWith("--") || tryout === registered || !(Number.isInteger(workers) && workers >= 1) || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };
    return { ok: true, out, tryout, workers };
}
const sideCounts = (cells) => Object.fromEntries(Object.entries(cells).map(([g, s]) => [g, { L: s.L.length, R: s.R.length, none: s.none.length }]));
/** The file's head: what was run, on what. */
export function headOf(M, tryout, modules) {
    const drv = (m) => ({ L: { joA: m.driven.L.joA.length, joB: m.driven.L.joB.length }, R: { joA: m.driven.R.joA.length, joB: m.driven.R.joB.length } });
    return { round: "fly-day-stage13a", section: X.registration.section, registration: X.registration, path: "node", tryout, modules,
        circuits: { a: { path: X.circuits.a.file, sha256: M.shas.a }, twoStep: { path: X.circuits.twoStep.file, sha256: M.shas.twoStep }, joOut: { path: X.circuits.joOut.file, sha256: M.shas.joOut } },
        nets: { a: SG.netRecordOf(M.a), b: SG.netRecordOf(M.b) }, added: M.added, counts: M.counts, negatives: { a: M.a.negatives, b: M.b.negatives },
        driven: { a: drv(M.a), b: drv(M.b) }, cells: { a: sideCounts(M.a.cells), b: sideCounts(M.b.cells) } };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, tryout] = [Number(a[1]), Number(a[2]), a[3] === "1"], M = kitOf(), jobs = jobsOf(tryout);
        let n = 0;
        for (let i = 0; i < jobs.length; i++) if (i % k === w) { process.send(runJob(jobs[i], M)); n++; }
        process.send({ kind: "done", w, n }, () => process.disconnect());   // the last word: the parent counts the results against it
    } else {
        const A = argsOf(a);
        if (!A.ok) { console.error("usage: node tools/flyDayCourtRun.mjs --out <json path> --registered | --tryout [--workers N]"); process.exit(2); }
        const { out, tryout, workers } = A, t0 = Date.now(), before = os.loadavg(), self = fileURLToPath(import.meta.url);
        const modules = shaOf(MODULES), M = kitOf(), jobs = jobsOf(tryout);
        const parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(workers), tryout ? "1" : "0"], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            let done = null;
            ch.on("message", (m) => { if (m && m.kind === "done") done = m; else got.push(m); }); ch.on("error", reject);
            // "close", not "exit": a large last message can still be on its way when the worker exits
            ch.on("close", (code) => (code === 0 && done && done.n === got.length ? resolve(got) : reject(new Error(`worker ${w} exited ${code}${done ? `, ${got.length} of its ${done.n} results came` : " before it said it was done"}`))));
        })));
        const courtships = assemble(jobs, parts.flat());
        fs.writeFileSync(out, JSON.stringify({ ...headOf(M, tryout, modules), courtships, workers, machine: { cores: os.cpus().length, load: { before, after: os.loadavg() } },
            seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyDayCourtRun] wrote ${out}: ${courtships.length} courtships, three ways each${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage13aAgg.mjs reads it)`);
    }
}
