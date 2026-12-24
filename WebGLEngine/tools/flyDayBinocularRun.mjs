// WebGLEngine/tools/flyDayBinocularRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayBinocular-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 17.
//
//   node tools/flyDayBinocularRun.mjs --out <json path> --registered | --tryout [--workers N]
//
// STAGE 9 IN NODE (17.2's 150 flights; brain/flyDayBinocular.mjs).
//   * THE JOBS: a DAY job flies a day LOOM with one eye (flyDayBinocular.dayThreatSeen: flyDayCpuDay.dayThreat, watched) and then with both; a PAIR job flies one kind and seed four times: RIGHT with
//     both eyes and with the right eye alone, then LEFT (mirrored) with both and with the left eye alone carrying the right's units, whose cell values it compares with the right eye's alone at every frame
//     (MIRROR's reported line); an AHEAD job flies one LOOM turned straight ahead, with both eyes.
//   * Each flight is written whole: per side and frame N_act and the pixels that differ from the side's sky frame, each fiber's spike times and first spike frame, the takeoff frame and which sides spiked
//     on it, and the predator's angle at every frame (none for the one-eyed day flight).
// PRINTS NO ROW: tools/flyDayStage9Agg.mjs (committed before the run) reads it once. One of --registered or --tryout must be named.
// --tryout: 17.2's try-out (the day's try-out LOOM 21, and seed 123 for the rest; 15 flights): a check that the command works. The file says so, and the reader refuses it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as BI from "../brain/flyDayBinocular.mjs";
import { loadUnits } from "./ship/flyEyeLattice.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The modules the flights are made of (and the units' file): their sha256s go in the file. */
export const MODULES = Object.freeze(["brain/flyDayBinocular.mjs", "brain/flyDayCpuDay.mjs", "brain/flyDayCpuEye.mjs", "brain/flyDayStealth.mjs", "brain/flyDay.mjs", "brain/flyEngineView.mjs",
    "brain/flyEyeView.mjs", "brain/flyEyeToFrame.mjs", "brain/flyModelFast.mjs", "brain/flyEmdLplc2Gf.mjs", "tools/ship/flyEyeLattice.mjs", "vendor/male-cns/giant-fiber-visual-retinotopy.json"]);
export const shaOf = (list, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => Object.fromEntries(list.map((m) => [m, createHash("sha256").update(read(m)).digest("hex")]));

/** Every job, in flightsOf's order of its flights: [{ kind: "day", seed } | { kind: "pair", threat, seed } | { kind: "ahead", seed }]. */
export function jobsOf(tryout = false) {
    const days = tryout ? [BI.BINOCULAR.tryout.day] : BI.BINOCULAR.daySeeds, seeds = tryout ? [BI.BINOCULAR.tryout.seed] : BI.BINOCULAR.seeds;
    return [...days.map((seed) => ({ kind: "day", seed })), ...BI.BINOCULAR.kinds.flatMap((threat) => seeds.map((seed) => ({ kind: "pair", threat, seed }))), ...seeds.map((seed) => ({ kind: "ahead", seed }))];
}
const named = (group, kind, seed, eyes, run, extra = {}) => ({ group, kind, seed, eyes, ...run, ...extra });

/** The largest difference between two lists of cell values a frame: { max, frame, cell, frames }. */
export function valueDiff(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) throw new Error("flyDayBinocularRun.valueDiff: two lists of frames of one length");
    let max = 0, frame = null, cell = null;
    for (let k = 0; k < a.length; k++) {
        if (a[k].length !== b[k].length) throw new Error(`flyDayBinocularRun.valueDiff: frame ${k} has ${a[k].length} and ${b[k].length} cells`);
        for (let i = 0; i < a[k].length; i++) {
            const x = a[k][i], y = b[k][i], d = x !== x && y !== y ? 0 : x !== x || y !== y ? Infinity : Math.abs(x - y);   // two NaNs are equal; one NaN is as far as can be
            if (d > max) { max = d; frame = k; cell = i; }
        }
    }
    return { max, frame, cell, frames: a.length };
}

/** One job's flights. C: the worker's sides (chainOf's R and L, sideOf's R, L and Lr). */
export async function runJob(job, C) {
    if (job.kind === "day") {
        const one = await BI.dayThreatSeen(job.seed, C.R), both = await BI.runThreat2({ path: BI.pathOf("DAY", "loom", job.seed), sides: [C.R, C.L] });
        return [named("DAY", "loom", job.seed, "one", one), named("DAY", "loom", job.seed, "both", both)];
    }
    if (job.kind === "pair") {
        const { threat: k, seed } = job, pr = BI.pathOf("RIGHT", k, seed), pl = BI.pathOf("LEFT", k, seed), right = [], mirror = [];
        const rb = await BI.runThreat2({ path: pr, sides: [C.R, C.L] });
        const rr = await BI.runThreat2({ path: pr, sides: [C.R], onFrame: (i, s) => { right.push(s.values[0]); } });
        const lb = await BI.runThreat2({ path: pl, sides: [C.R, C.L] });
        const lm = await BI.runThreat2({ path: pl, sides: [C.Lr], onFrame: (i, s) => { mirror.push(s.values[0]); } });
        return [named("RIGHT", k, seed, "both", rb), named("RIGHT", k, seed, "right", rr), named("LEFT", k, seed, "both", lb), named("LEFT", k, seed, "mirror", lm, { valueDiff: valueDiff(mirror, right) })];
    }
    if (job.kind === "ahead") return [named("AHEAD", "loom", job.seed, "both", await BI.runThreat2({ path: BI.pathOf("AHEAD", "loom", job.seed), sides: [C.R, C.L] }))];
    throw new Error(`flyDayBinocularRun.runJob: no job kind ${job.kind}`);
}
/** The jobs' flights in flightsOf's order, or a throw if one is missing, doubled or not asked for. */
export function assemble(flights, results) {
    const got = new Map();
    for (const r of results) { const k = BI.keyOf(r); if (got.has(k)) throw new Error(`flyDayBinocularRun.assemble: ${k} came back twice`); got.set(k, r); }
    const all = flights.map((f) => { const r = got.get(BI.keyOf(f)); if (!r) throw new Error(`flyDayBinocularRun.assemble: ${BI.keyOf(f)} came back missing`); return r; });
    if (got.size !== flights.length) throw new Error("flyDayBinocularRun.assemble: a flight no job asked for came back");
    return all;
}
/** A worker's sides: the two chains, the right's 57 units and the left's 58. */
export function sidesOf() {
    const R = BI.chainOf("R"), L = BI.chainOf("L"), uR = loadUnits("R").map((u) => ({ x: u.x, y: u.y })), uL = loadUnits("L").map((u) => ({ x: u.x, y: u.y }));
    return { R: BI.sideOf("R", R, uR), L: BI.sideOf("L", L, uL), Lr: BI.sideOf("Lr", L, uR) };
}
/** The command's arguments: { ok, out, tryout, workers } or { ok: false } (exactly one of --registered and --tryout, and --out). Pure: the gate checks the refusals here, so that no broken refusal can make
 *  a gate start the registered run. */
export function argsOf(a) {
    const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
    const out = opt("--out"), tryout = a.includes("--tryout"), registered = a.includes("--registered"), workers = a.includes("--workers") ? Number(opt("--workers")) : Math.min(4, os.cpus().length);
    const known = new Set(["--out", "--tryout", "--registered", "--workers"]);
    if (!out || out.startsWith("--") || tryout === registered || !(Number.isInteger(workers) && workers >= 1) || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };
    return { ok: true, out, tryout, workers };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, tryout] = [Number(a[1]), Number(a[2]), a[3] === "1"], C = sidesOf(), jobs = jobsOf(tryout);
        let n = 0;
        for (let i = 0; i < jobs.length; i++) if (i % k === w) { for (const f of await runJob(jobs[i], C)) { process.send(f); n++; } }
        process.send({ kind: "done", w, n }, () => process.disconnect());   // the last word: the parent counts the results against it
    } else {
        const A = argsOf(a);
        if (!A.ok) { console.error("usage: node tools/flyDayBinocularRun.mjs --out <json path> --registered | --tryout [--workers N]"); process.exit(2); }
        const { out, tryout, workers } = A, t0 = Date.now(), self = fileURLToPath(import.meta.url), modules = shaOf(MODULES), flights = BI.flightsOf(tryout);
        const parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(workers), tryout ? "1" : "0"], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            let done = null;
            ch.on("message", (m) => { if (m && m.kind === "done") done = m; else got.push(m); }); ch.on("error", reject);
            // "close", not "exit": a large last message can still be on its way when the worker exits
            ch.on("close", (code) => (code === 0 && done && done.n === got.length ? resolve(got) : reject(new Error(`worker ${w} exited ${code}${done ? `, ${got.length} of its ${done.n} results came` : " before it said it was done"}`))));
        })));
        const all = assemble(flights, parts.flat());
        fs.writeFileSync(out, JSON.stringify({ round: "fly-day-stage9", section: BI.BINOCULAR.section, registration: BI.REGISTRATION, path: "node", tryout, modules,
            nUnits: { R: loadUnits("R").length, L: loadUnits("L").length }, flights: all, workers, seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyDayBinocularRun] wrote ${out}: ${all.length} flights${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage9Agg.mjs reads it)`);
    }
}
