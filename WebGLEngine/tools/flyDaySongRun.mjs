// WebGLEngine/tools/flyDaySongRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDaySong-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 22.
//
//   node tools/flyDaySongRun.mjs --out <json path> --registered | --tryout [--workers N]
//
// STAGE 12b IN NODE (22.2's node run; rows NET, CHASE-SAME, HEARS, SAFE, GF-LEFT, GF-FIRST, RIGHT-QUIET, VPN1, PC1-QUIET, DNA02-QUIET and A1-QUIET, and node's side of PAGE).
//   * THE NETWORK: vendor/male-cns/ear-circuit.json (refused unless its sha256 is 12a's), built by brain/flyDaySong.modelOf (22.2's sign rule); written as the model used it (every edge's signed count
//     in the file's order, the cells' bodyIds), for the reader to count again (NET).
//   * THE CHASES: days 0..99, each day's own chase (DAY_CHASE.lives[k], fly:medial at 3 ticks on the day's read-out, brain/flyDayLesion.chaseLibOf([]), as brain/flyDayWhole.chaseAct runs it), with the song
//     (brain/flyDaySong.runSongChase, LIF seed 1200000001 + 7919 k). Written a day: the chase's scores; the song's record (every tick's s_L and s_R, the JO counts, every spike of the relay, the GF,
//     AMMC-A1, vPN1, pC1 and DNa02 as (cell, step) by side, each group's first spike on each side with its tick's distance and bearing) and the samples' sha256. Days 0..19 (the page's) also carry the
//     chase's every tick (flyDayChase.columnsOf) and the JO counts a tick.
//   * THE GRID: 22.2's 64 cases, the singer held still for 1 s from rest (brain/flyDaySong.runGridCase, seeds 1400000001 + 7919 j): each group's spikes by side, its first spike's step, the JO counts.
// PRINTS NO ROW: tools/flyDayStage12bAgg.mjs (committed before the run) reads it once, with the page's file. One of --registered or --tryout must be named.
// --tryout: 22.2's try-outs: the chase's 20 try-out lives (DAY_CHASE.tryout[k], LIF seeds 1300000001 + 7919 k; the first two in full) and the grid at seeds 1500000001 + 7919 j. The file says so, and
// the reader refuses it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as SG from "../brain/flyDaySong.mjs";
import * as C from "../brain/flyDayChase.mjs";
import * as L from "../brain/flyDayLesion.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The modules the run is made of, and the circuit: their sha256s go in the file. */
export const MODULES = Object.freeze(["brain/flyDaySong.mjs", "brain/lifShiuWgsl.mjs", "brain/flyDayChase.mjs", "brain/flyDayLesion.mjs", "brain/lc10Topology.mjs", "brain/lc10Synapses.mjs",
    "brain/lc10Places.mjs", "brain/rl/odorEnv.mjs", "tools/flyDaySongRun.mjs", SG.SONG.circuit.file]);
export const shaOf = (list, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => Object.fromEntries(list.map((m) => [m, createHash("sha256").update(read(m)).digest("hex")]));
/** The samples' sha256 (the left channel's float32 bytes, then the right's), as the page takes it. */
export function samplesSha(ear) { const b = ear.audioBytes(), h = createHash("sha256"); h.update(b[0]); h.update(b[1]); return h.digest("hex"); }

/** Every job: the days (or the try-out lives), then the grid. Registered: day k on DAY_CHASE.lives[k], days 0..19 in full; try-out: life k on DAY_CHASE.tryout[k], lives 0 and 1 in full. */
export function jobsOf(tryout = false) {
    const lives = tryout ? C.DAY_CHASE.tryout : C.DAY_CHASE.lives, n = tryout ? C.DAY_CHASE.tryout.length : SG.SONG.days, full = tryout ? 2 : SG.SONG.fullDays, days = [];
    for (let k = 0; k < n; k++) days.push({ kind: "day", k, seed: lives[k], lifSeed: SG.lifSeedOf(lives[k]), full: k < full });
    return [...days, ...SG.gridCases(tryout).map((c) => ({ kind: "grid", ...c }))];
}
/** One day: its chase with the song. */
export function runDayJob({ k, seed, lifSeed, full }, M) {
    const r = SG.runSongChase(M.model, { seed, lifSeed, S: M.S, delay: SG.SONG.chase.delay, trace: full, joTicks: full });
    if (!full) r.song.joTicks = null;
    return { kind: "day", k, seed, lifSeed, full, chase: { seed, scores: r.scores, ...(full ? { trace: r.trace } : {}) }, song: r.song, samples: samplesSha(r.ear) };
}
export const runJob = (job, M) => (job.kind === "day" ? runDayJob(job, M) : job.kind === "grid" ? { kind: "grid", ...SG.runGridCase(M.model, job) } : (() => { throw new Error(`flyDaySongRun.runJob: no job kind ${job.kind}`); })());
/** The jobs' results in the file's order: { days, grid }, or a throw if one is missing or doubled. */
export function assemble(jobs, results) {
    const keyOf = (x) => (x.kind === "day" ? `day/${x.k}` : `grid/${x.j}`), got = new Map();
    for (const r of results) { const kk = keyOf(r); if (got.has(kk)) throw new Error(`flyDaySongRun.assemble: ${kk} came back twice`); got.set(kk, r); }
    const all = jobs.map((j) => { const r = got.get(keyOf(j)); if (!r) throw new Error(`flyDaySongRun.assemble: ${keyOf(j)} came back missing`); return r; });
    if (got.size !== jobs.length) throw new Error("flyDaySongRun.assemble: a result no job asked for came back");
    return { days: all.filter((r) => r.kind === "day"), grid: all.filter((r) => r.kind === "grid") };
}
/** The circuit's text, refused unless its sha256 is 12a's (22.2). */
export function circuitText(read = (rel) => fs.readFileSync(path.join(ENG, rel))) {
    const buf = read(SG.SONG.circuit.file), sha = createHash("sha256").update(buf).digest("hex");
    if (sha !== SG.SONG.circuit.sha256) throw new Error(`flyDaySongRun: ${SG.SONG.circuit.file} is not 12a's circuit (sha256 ${sha}, not ${SG.SONG.circuit.sha256})`);
    return { text: buf.toString("utf8"), sha };
}
/** A worker's kit: the model from the circuit, and the day's chase read-out. */
export function kitOf() { const c = circuitText(); return { model: SG.modelOf(JSON.parse(c.text)), S: L.chaseLibOf([]).S, sha: c.sha }; }
/** The command's arguments: { ok, out, tryout, workers } or { ok: false } (exactly one of --registered and --tryout, and --out). Pure: the gate checks the refusals here, so that no broken refusal can make
 *  a gate start the registered run. */
export function argsOf(a) {
    const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
    const out = opt("--out"), tryout = a.includes("--tryout"), registered = a.includes("--registered"), w = opt("--workers"), workers = w === undefined ? Math.min(4, os.cpus().length) : Number(w);
    const known = new Set(["--out", "--tryout", "--registered", "--workers"]);
    if (!out || out.startsWith("--") || tryout === registered || !(Number.isInteger(workers) && workers >= 1) || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };
    return { ok: true, out, tryout, workers };
}
const sideCounts = (cells) => Object.fromEntries(Object.entries(cells).map(([g, s]) => [g, { L: s.L.length, R: s.R.length, none: s.none.length }]));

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
        if (!A.ok) { console.error("usage: node tools/flyDaySongRun.mjs --out <json path> --registered | --tryout [--workers N]"); process.exit(2); }
        const { out, tryout, workers } = A, t0 = Date.now(), before = os.loadavg(), self = fileURLToPath(import.meta.url);
        const modules = shaOf(MODULES), M = kitOf(), jobs = jobsOf(tryout);
        const parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(workers), tryout ? "1" : "0"], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            let done = null;
            ch.on("message", (m) => { if (m && m.kind === "done") done = m; else got.push(m); }); ch.on("error", reject);
            // "close", not "exit": a large last message can still be on its way when the worker exits
            ch.on("close", (code) => (code === 0 && done && done.n === got.length ? resolve(got) : reject(new Error(`worker ${w} exited ${code}${done ? `, ${got.length} of its ${done.n} results came` : " before it said it was done"}`))));
        })));
        const run = assemble(jobs, parts.flat()), m = M.model;
        fs.writeFileSync(out, JSON.stringify({ round: "fly-day-stage12b", section: SG.SONG.registration.section, registration: SG.SONG.registration, path: "node", tryout, modules,
            circuit: { path: SG.SONG.circuit.file, sha256: M.sha }, net: SG.netRecordOf(m), negatives: m.negatives,
            driven: { L: { joA: m.driven.L.joA.length, joB: m.driven.L.joB.length }, R: { joA: m.driven.R.joA.length, joB: m.driven.R.joB.length } }, cells: sideCounts(m.cells),
            ...run, workers, machine: { cores: os.cpus().length, load: { before, after: os.loadavg() } }, seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyDaySongRun] wrote ${out}: ${run.days.length} chases and ${run.grid.length} grid cases${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage12bAgg.mjs reads it)`);
    }
}
