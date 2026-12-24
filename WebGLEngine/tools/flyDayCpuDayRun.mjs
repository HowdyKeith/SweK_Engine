// WebGLEngine/tools/flyDayCpuDayRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCpuDay-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 16.
//
//   node tools/flyDayCpuDayRun.mjs --out <json path> --registered | --tryout [--workers N]
//
// STAGE 8 IN NODE (16.2's node run: rows NODE-DAY and EXACT-DAY, and node's side of SAME-DAY and ORIENT).
//   * THE FLIGHTS (EXACT-DAY): the days' ten threat flights (LOOM seeds 11 to 20, PLAIN, stage 1b's sky lead, the takeoff on) on the CPU eye (brain/flyDayCpuDay.dayThreat), the answer key computed at
//     every frame (flyDayCpuEye.keyValuesFor: keyEyeView, 512 x 256 at ss 2) and compared with the CPU eye's values bit for bit.
//   * THE DAYS (NODE-DAY): days 0..99 by brain/flyDayWhole.dayInNode with the day's threat (dayThreat, no key) in its place. Written a day: stage 4b's key file's fields (its seeds, its clock, the orient
//     life's six fields, the forage day's decisions as a string, flowers, bad flower, return and ticks, the chase's scores, the portrait's hash and segment count) and the threat's record and outcomes.
//     Days 0..9 also carry their whole acts (`full`): every tick's phi (morning and evening), the forage day (every visit), and the chase's scores and every tick (SAME-DAY's and ORIENT's node side).
// PRINTS NO ROW: tools/flyDayStage8Agg.mjs (committed before the run) reads it once, with the page's file. One of --registered or --tryout must be named.
// --tryout: stage 4b's two try-out days (each stage's try-out lives, the LOOM seeds 21 and 22) and their two flights: a check that the command works. The file says so, and the reader refuses it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as F from "../brain/flyEyeView.mjs";
import * as B from "../brain/flyEyeToFrame.mjs";
import * as Cpu from "../brain/flyDayCpuEye.mjs";
import * as CD from "../brain/flyDayCpuDay.mjs";
import * as Wh from "../brain/flyDayWhole.mjs";
import * as Fo from "../brain/flyDayForage.mjs";
import { committedWeights } from "./flyDayOrientRun.mjs";
import { committedKit } from "./flyDayForageRun.mjs";
import { TRYOUT as TRY4B } from "./flyDayWholeRun.mjs";
import { loadUnits } from "./ship/flyEyeLattice.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The modules the runs are made of (and the units' file): their sha256s go in the file. */
export const MODULES = Object.freeze(["brain/flyDayCpuDay.mjs", "brain/flyDayWhole.mjs", "brain/flyDayCpuEye.mjs", "brain/flyDayStealth.mjs", "brain/flyDay.mjs", "brain/flyEngineView.mjs",
    "brain/flyEyeView.mjs", "brain/flyEyeToFrame.mjs", "brain/flyModelFast.mjs", "brain/flyEmdLplc2Gf.mjs", "brain/flyDayCompass.mjs", "brain/flyDayForage.mjs", "brain/flyDayChase.mjs",
    "brain/flyDayLesion.mjs", "render/litSphere.mjs", "fx/procBrush.mjs", "vendor/male-cns/giant-fiber-visual-retinotopy.json"]);
export const shaOf = (list, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => Object.fromEntries(list.map((m) => [m, createHash("sha256").update(read(m)).digest("hex")]));
/** The try-out: stage 4b's two try-out days (lives no row reads) and their LOOMs. */
export const TRYOUT = Object.freeze({ days: TRY4B.days, flights: Object.freeze(TRY4B.days.map((s) => s.threat)) });
const SIX = Object.freeze(["orient", "home", "out", "closest", "offset", "wobble"]), SEVEN = Object.freeze(["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]);
const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));
const THREAT_FIELDS = Object.freeze(["seed", "takeoff", "leadFrames", "frames", "spikes", "nAct", "firstSpikeFrame", "takeoffFrame", "d1", "active", "spikeFrames"]);

/** Every job, the flights first (the longest): [{ kind: "flight", seed } | { kind: "day", k, seeds, full }]. */
export function jobsOf(tryout = false) {
    if (tryout) return [...TRYOUT.flights.map((seed) => ({ kind: "flight", seed })), ...TRYOUT.days.map((seeds, k) => ({ kind: "day", k, seeds: { ...seeds }, full: true }))];
    return [...CD.CPU_DAY.threat.seeds.map((seed) => ({ kind: "flight", seed })),
        ...Array.from({ length: CD.CPU_DAY.nodeDays }, (_, k) => ({ kind: "day", k, seeds: null, full: CD.CPU_DAY.fullDays.includes(k) }))];
}
/** One flight (EXACT-DAY): dayThreat with the key at every frame. */
export async function runFlightJob({ seed }, C, keyOf = (scene, P) => Cpu.keyValuesFor(scene, P, C.eye)) {
    const t = await CD.dayThreat(seed, { takeoff: true, eye: C.eye, units: C.units, map: C.map, cpu: C.cpu, keyOf });
    return { kind: "flight", ...pick(t, THREAT_FIELDS), exact: t.exact };
}
/** One day (NODE-DAY): stage 4b's day record with the threat in its place; a full day (days 0..9) also carries its whole acts. */
export async function runDayJob({ k, seeds = null, full = false }, C) {
    const s = seeds ? { ...seeds } : Wh.daySeeds(k), th = await CD.dayThreat(s.threat, { takeoff: true, eye: C.eye, units: C.units, map: C.map, cpu: C.cpu });
    const d = Wh.dayInNode(k, { weights: C.weights, kit: C.kit, record: true, seeds, full, threat: th }), P = Wh.portraitOf(d.record);
    return { kind: "day", k, seeds: d.seeds, clock: d.clock, orient: pick(d.orient, SIX),
        forage: { g: Fo.goOf(d.forage), flowers: Fo.flowersOf(d.forage), bad: d.forage.bad, ret: d.forage.ret, ticks: d.forage.ticks }, chase: pick(d.chase, SEVEN), portrait: { hash: P.hash, segments: P.segments },
        threat: pick(th, THREAT_FIELDS),
        ...(full ? { full: { phi: { morning: d.record.morning.phi.slice(), evening: d.record.evening.phi.slice() }, forage: d.forage, chase: { seed: d.seeds.chase, scores: d.chase, trace: d.chaseTrace } } } : {}) };
}
export const runJob = (job, C) => (job.kind === "flight" ? runFlightJob(job, C) : job.kind === "day" ? runDayJob(job, C) : Promise.reject(new Error(`flyDayCpuDayRun.runJob: no job kind ${job.kind}`)));
/** The jobs' results in the file's order: { flights, days }, or a throw if one is missing or doubled. */
export function assemble(jobs, results) {
    const keyOf = (x) => (x.kind === "day" ? `day/${x.k}` : `flight/${x.seed}`), got = new Map();
    for (const r of results) { const kk = keyOf(r); if (got.has(kk)) throw new Error(`flyDayCpuDayRun.assemble: ${kk} came back twice`); got.set(kk, r); }
    const all = jobs.map((j) => { const r = got.get(keyOf(j)); if (!r) throw new Error(`flyDayCpuDayRun.assemble: ${keyOf(j)} came back missing`); return r; });
    if (got.size !== jobs.length) throw new Error("flyDayCpuDayRun.assemble: a result no job asked for came back");
    return { flights: all.filter((r) => r.kind === "flight"), days: all.filter((r) => r.kind === "day") };
}
/** A worker's chain: the eye, the bridge's map, the CPU eye, the 57 right-side units, PLASTIC draw 1's weights and the forage kit. */
export function chainOf() {
    const eye = F.makeEye(), map = B.makeFrameMap(eye, "mosaic"), cpu = Cpu.makeCpuEye(eye), units = loadUnits("R").map((u) => ({ x: u.x, y: u.y }));
    return { eye, map, cpu, units, weights: committedWeights().weights[Wh.DAY_WHOLE.orient.fly], kit: committedKit().kit };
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
        if (!A.ok) { console.error("usage: node tools/flyDayCpuDayRun.mjs --out <json path> --registered | --tryout [--workers N]"); process.exit(2); }
        const { out, tryout, workers } = A, t0 = Date.now(), K = committedKit(), weights = committedWeights().weights[Wh.DAY_WHOLE.orient.fly], self = fileURLToPath(import.meta.url);
        const modules = shaOf(MODULES), key4b = { path: CD.CPU_DAY.files.key4b, sha256: shaOf([CD.CPU_DAY.files.key4b])[CD.CPU_DAY.files.key4b] }, jobs = jobsOf(tryout);
        const parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(workers), tryout ? "1" : "0"], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            let done = null;
            ch.on("message", (m) => { if (m && m.kind === "done") done = m; else got.push(m); }); ch.on("error", reject);
            // "close", not "exit": a large last message can still be on its way when the worker exits
            ch.on("close", (code) => (code === 0 && done && done.n === got.length ? resolve(got) : reject(new Error(`worker ${w} exited ${code}${done ? `, ${got.length} of its ${done.n} results came` : " before it said it was done"}`))));
        })));
        const run = assemble(jobs, parts.flat());
        fs.writeFileSync(out, JSON.stringify({ round: "fly-day-stage8", section: CD.CPU_DAY.section, registration: CD.REGISTRATION, path: "node", tryout, modules, key4b, files: K.files,
            weights: Array.from(weights), nUnits: loadUnits("R").length, fullDays: tryout ? [0, 1] : CD.CPU_DAY.fullDays, ...run, workers, seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyDayCpuDayRun] wrote ${out}: ${run.flights.length} flights with the key at every frame and ${run.days.length} days${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage8Agg.mjs reads it)`);
    }
}
