// WebGLEngine/tools/flyDayEscapeRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayEscape-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 18.
//
//   node tools/flyDayEscapeRun.mjs --out <json path> --registered | --tryout [--workers N]
//
// STAGE 10 IN NODE (18.2's node runs: rows ACTS-SAME, THREAT-SAME, CALL-R, CALL-L and ESCAPE, and node's side of PAGE).
//   * THE FLIGHTS: the 20 day LOOMs (seeds 11 to 20, PLAIN, the sky lead, each on the right and mirrored to the left), each flown with both eyes twice: with the read-out and the circuit's jump
//     (brain/flyDayEscape.dayThreat2, "circuit") and with stage 9's jump (brain/flyDayBinocular.runThreat2 itself: takeoffVelocity's). Each is written whole: per side and frame N_act, each fiber's spike
//     times, spike frames and first spike, the takeoff frame and the sides that spiked on it, the predator's angle with and without the takeoff, D4, the fly's eye to the ball's centre at every frame (cm,
//     before the frame's move) and, for the circuit's, the call with both sides' drives and the jump's velocity.
//   * THE DAYS: days 0..99 by brain/flyDayWhole.dayInNode with the day's two-eyed threat (dayThreat2 on daySide(k), the circuit's jump) in its place. Written a day: stage 8's day fields (its seeds, its
//     clock, the orient life's six fields, forage's decisions as a string, flowers, bad flower, return and ticks, the chase's scores, the portrait's hash and segment count), and the threat's: the day's
//     record of it (flyDayWhole.twoEyedRecordOf: the side, frames, both sides' units a frame and spike frames, the call), its takeoff and D4. Days 0..9 also carry their whole acts (`full`), as stage 8's.
// PRINTS NO ROW: tools/flyDayStage10Agg.mjs (committed before the run) reads it once, with the page's file. One of --registered or --tryout must be named.
// --tryout: 18.2's try-outs (LOOM seeds 21 and 22, each on either side, in stage 4b's two try-out days' lives, asked for as days 100, 101 (right) and 110, 111 (left)) and their 8 flights: a check that
// the command works. The file says so, and the reader refuses it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../brain/flyDay.mjs";
import * as E from "../brain/flyDayEscape.mjs";
import * as BI from "../brain/flyDayBinocular.mjs";
import * as Wh from "../brain/flyDayWhole.mjs";
import * as Fo from "../brain/flyDayForage.mjs";
import { committedWeights } from "./flyDayOrientRun.mjs";
import { committedKit } from "./flyDayForageRun.mjs";
import { TRYOUT as TRY4B } from "./flyDayWholeRun.mjs";
import { loadUnits } from "./ship/flyEyeLattice.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The modules the runs are made of (and the data files): their sha256s go in the file. */
export const MODULES = Object.freeze(["brain/flyDayEscape.mjs", "brain/flyDayBinocular.mjs", "brain/flyDayWhole.mjs", "brain/flyDayCpuDay.mjs", "brain/flyDayCpuEye.mjs", "brain/flyDayStealth.mjs",
    "brain/flyDay.mjs", "brain/flyEngineView.mjs", "brain/flyEyeView.mjs", "brain/flyEyeToFrame.mjs", "brain/flyModelFast.mjs", "brain/flyEmdLplc2Gf.mjs", "brain/flyDayCompass.mjs", "brain/flyDayForage.mjs",
    "brain/flyDayChase.mjs", "brain/flyDayLesion.mjs", "render/litSphere.mjs", "fx/procBrush.mjs", "tools/ship/flyEyeLattice.mjs", E.ESCAPE.files.retinotopy, E.ESCAPE.files.circuit]);
export const shaOf = (list, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => Object.fromEntries(list.map((m) => [m, createHash("sha256").update(read(m)).digest("hex")]));
/** The try-out (18.2): stage 4b's two try-out days' lives (LOOM seeds 21 and 22), each on either side (days 100, 101 on the right, 110, 111 on the left), and their LOOMs on both sides. */
export const TRYOUT = Object.freeze({ days: Object.freeze([[100, 0], [101, 1], [110, 0], [111, 1]].map(([k, i]) => Object.freeze({ k, seeds: Object.freeze({ ...TRY4B.days[i] }) }))),
    seeds: Object.freeze(TRY4B.days.map((s) => s.threat)) });
if (JSON.stringify(TRYOUT.seeds) !== JSON.stringify(E.ESCAPE.tryoutSeeds)) throw new Error("flyDayEscapeRun: stage 4b's try-out LOOMs are not 18.2's try-out seeds");
const SIX = Object.freeze(["orient", "home", "out", "closest", "offset", "wobble"]), SEVEN = Object.freeze(["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]);
const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));

/** Every job, the flights first: [{ kind: "flight", side, seed, jump } | { kind: "day", k, seeds, full }]. */
export function jobsOf(tryout = false) {
    const seeds = tryout ? TRYOUT.seeds : E.ESCAPE.daySeeds, flights = [];
    for (const side of E.ESCAPE.sides) for (const seed of seeds) for (const jump of E.ESCAPE.jumps) flights.push({ kind: "flight", side, seed, jump });
    if (tryout) return [...flights, ...TRYOUT.days.map((d) => ({ kind: "day", k: d.k, seeds: { ...d.seeds }, full: true }))];
    return [...flights, ...Array.from({ length: E.ESCAPE.nodeDays }, (_, k) => ({ kind: "day", k, seeds: null, full: E.ESCAPE.fullDays.includes(k) }))];
}
const len3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The distances: the eye to the ball's centre at every frame (before the frame's move), the least after the takeoff frame, and the last. */
export function distancesOf(dist, takeoffFrame) {
    const after = takeoffFrame === null ? [] : dist.slice(takeoffFrame + 1);
    return { dist, closest: after.length ? Math.min(...after) : null, last: dist.length ? dist[dist.length - 1] : null };
}
const sideFields = (x) => ({ label: x.label, nAct: x.nAct, spikes: x.spikes, spikeFrames: x.spikeFrames || null, firstSpikeFrame: x.firstSpikeFrame });
/** One flight: the circuit's (dayThreat2) or stage 9's (flyDayBinocular.runThreat2) on the day LOOM's path on `side`. */
export async function runFlightJob({ side, seed, jump }, C) {
    const path = E.pathFor(side, seed), dist = [], onFrame = (k, st) => { dist.push(len3(path.centres[k], st.P.eye)); };
    if (jump === "circuit") {
        const t = await E.dayThreat2(seed, side, { eyes: C.eyes, jump: "circuit", onFrame });
        return { kind: "flight", side, seed, jump, frames: t.frames, leadFrames: t.leadFrames, takeoffFrame: t.takeoffFrame, takeoffBy: t.takeoffBy, call: t.call, vel: t.vel, sides: t.sides.map(sideFields),
            theta: t.theta, thetaLoom: t.thetaLoom, d4: t.d4, ...distancesOf(dist, t.takeoffFrame) };
    }
    if (jump === "true") {
        const t = await BI.runThreat2({ path, sides: C.eyes.sides, onFrame }), thetaLoom = path.rows.map((row) => row.theta);
        const d4 = D.d4Of({ takeoffFrame: t.takeoffFrame, records: t.theta.map((theta) => ({ theta })), thetaLoom });
        return { kind: "flight", side, seed, jump, frames: t.frames, leadFrames: t.leadFrames, takeoffFrame: t.takeoffFrame, takeoffBy: t.takeoffBy, call: null, vel: null, sides: t.sides.map(sideFields),
            theta: t.theta, thetaLoom, d4, ...distancesOf(dist, t.takeoffFrame) };
    }
    throw new Error(`flyDayEscapeRun.runFlightJob: jump ${jump} -- circuit or true`);
}
/** One day: stage 8's day record with the two-eyed threat in its place; a full day (days 0..9) also carries its whole acts. */
export async function runDayJob({ k, seeds = null, full = false }, C) {
    const s = seeds ? { ...seeds } : Wh.daySeeds(k), side = E.daySide(k), th = await E.dayThreat2(s.threat, side, { eyes: C.eyes });
    const d = Wh.dayInNode(k, { weights: C.weights, kit: C.kit, record: true, seeds, full, threat2: th, threatSide: side }), P = Wh.portraitOf(d.record);
    return { kind: "day", k, seeds: d.seeds, side, clock: d.clock, orient: pick(d.orient, SIX),
        forage: { g: Fo.goOf(d.forage), flowers: Fo.flowersOf(d.forage), bad: d.forage.bad, ret: d.forage.ret, ticks: d.forage.ticks }, chase: pick(d.chase, SEVEN), portrait: { hash: P.hash, segments: P.segments },
        threat: { record: d.record.threat, takeoffFrame: th.takeoffFrame, takeoffBy: th.takeoffBy, d4: th.d4 },
        ...(full ? { full: { phi: { morning: d.record.morning.phi.slice(), evening: d.record.evening.phi.slice() }, forage: d.forage, chase: { seed: d.seeds.chase, scores: d.chase, trace: d.chaseTrace } } } : {}) };
}
export const runJob = (job, C) => (job.kind === "flight" ? runFlightJob(job, C) : job.kind === "day" ? runDayJob(job, C) : Promise.reject(new Error(`flyDayEscapeRun.runJob: no job kind ${job.kind}`)));
/** The jobs' results in the file's order: { flights, days }, or a throw if one is missing or doubled. */
export function assemble(jobs, results) {
    const keyOf = (x) => (x.kind === "day" ? `day/${x.k}` : `flight/${x.side}/${x.seed}/${x.jump}`), got = new Map();
    for (const r of results) { const kk = keyOf(r); if (got.has(kk)) throw new Error(`flyDayEscapeRun.assemble: ${kk} came back twice`); got.set(kk, r); }
    const all = jobs.map((j) => { const r = got.get(keyOf(j)); if (!r) throw new Error(`flyDayEscapeRun.assemble: ${keyOf(j)} came back missing`); return r; });
    if (got.size !== jobs.length) throw new Error("flyDayEscapeRun.assemble: a result no job asked for came back");
    return { flights: all.filter((r) => r.kind === "flight"), days: all.filter((r) => r.kind === "day") };
}
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ENG, rel), "utf8"));
/** A worker's chain: both eyes (the right's 57 LPLC2 units, the left's 58) with both read-outs, PLASTIC draw 1's weights and the forage kit. */
export function chainOf() {
    const eyes = E.eyesOf({ unitsR: loadUnits("R"), unitsL: loadUnits("L"), retino: readJson(E.ESCAPE.files.retinotopy), circuit: readJson(E.ESCAPE.files.circuit) });
    return { eyes, weights: committedWeights().weights[Wh.DAY_WHOLE.orient.fly], kit: committedKit().kit };
}
/** The command's arguments: { ok, out, tryout, workers } or { ok: false } (exactly one of --registered and --tryout, and --out). Pure: the gate checks the refusals here, so that no broken refusal can make
 *  a gate start the registered run. */
export function argsOf(a) {
    const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
    const out = opt("--out"), tryout = a.includes("--tryout"), registered = a.includes("--registered"), w = opt("--workers"), workers = w === undefined ? Math.min(4, os.cpus().length) : Number(w);
    const known = new Set(["--out", "--tryout", "--registered", "--workers"]);
    if (!out || out.startsWith("--") || tryout === registered || !(Number.isInteger(workers) && workers >= 1) || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };
    return { ok: true, out, tryout, workers };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, tryout] = [Number(a[1]), Number(a[2]), a[3] === "1"], C = chainOf(), jobs = jobsOf(tryout);
        let n = 0;
        for (let i = 0; i < jobs.length; i++) if (i % k === w) { process.send(await runJob(jobs[i], C)); n++; }
        process.send({ kind: "done", w, n }, () => process.disconnect());   // the last word: the parent counts the results against it
    } else {
        const A = argsOf(a);
        if (!A.ok) { console.error("usage: node tools/flyDayEscapeRun.mjs --out <json path> --registered | --tryout [--workers N]"); process.exit(2); }
        const { out, tryout, workers } = A, t0 = Date.now(), before = os.loadavg(), K = committedKit(), weights = committedWeights().weights[Wh.DAY_WHOLE.orient.fly], self = fileURLToPath(import.meta.url);
        const modules = shaOf(MODULES), stage8 = { path: E.ESCAPE.files.stage8, sha256: shaOf([E.ESCAPE.files.stage8])[E.ESCAPE.files.stage8] }, jobs = jobsOf(tryout), C = chainOf();
        const parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(workers), tryout ? "1" : "0"], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            let done = null;
            ch.on("message", (m) => { if (m && m.kind === "done") done = m; else got.push(m); }); ch.on("error", reject);
            // "close", not "exit": a large last message can still be on its way when the worker exits
            ch.on("close", (code) => (code === 0 && done && done.n === got.length ? resolve(got) : reject(new Error(`worker ${w} exited ${code}${done ? `, ${got.length} of its ${done.n} results came` : " before it said it was done"}`))));
        })));
        const run = assemble(jobs, parts.flat()), sum = (w) => Array.from(w).reduce((x, y) => x + y, 0), ro = C.eyes.readouts;
        fs.writeFileSync(out, JSON.stringify({ round: "fly-day-stage10", section: E.ESCAPE.section, registration: E.REGISTRATION, path: "node", tryout, modules, stage8, files: K.files,
            weights: Array.from(weights), nUnits: { R: C.eyes.sides[0].nUnits, L: C.eyes.sides[1].nUnits }, nLc4: { R: ro.R.units.length, L: ro.L.units.length },
            weightSums: Object.fromEntries(E.ESCAPE.sides.map((s) => [s, { DNp02: sum(ro[s].weights.DNp02), DNp11: sum(ro[s].weights.DNp11) }])),
            fullDays: tryout ? TRYOUT.days.map((d) => d.k) : E.ESCAPE.fullDays, ...run, workers, machine: { cores: os.cpus().length, load: { before, after: os.loadavg() } }, seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyDayEscapeRun] wrote ${out}: ${run.flights.length} flights and ${run.days.length} days${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage10Agg.mjs reads it)`);
    }
}
