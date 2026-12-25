// WebGLEngine/tools/flyDayCpuRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCpu-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 14.
//
//   node tools/flyDayCpuRun.mjs --out <json path> --registered | --tryout [--workers N]
//
// STAGE 6 IN NODE (14.2's node run: row EXACT, and node's side of SAME and D1-SAME). The 90 flights of 14.2 (PLAIN, STATIC and MOVING x LOOM, RECEDE and PASS x seeds 71 to 80, stage 1b's sky lead,
// the takeoff on) on the CPU eye (brain/flyDayCpuEye.makeCpuEye): brain/flyDay.runThreat with the arm's sceneOf, the MOSAIC bridge, the fast model (flyModelFast) with the 57 right-side units, the online
// Giant Fiber. Each flight is driven by the CPU eye's values. At EVERY frame the answer key's values are computed too (flyDayCpuEye.keyValuesFor: keyEyeView, or keyEyeStriped for the striped ball, 512 x 256
// at ss 2) and compared with the CPU eye's bit for bit. Written a flight: its spikes, N_act series, first-spike and takeoff frames, D1's outcome, every frame's angle, eye and traced-pixel count, and EXACT's
// count (frames compared, and each frame that differed: its index, the cells that differ, the largest difference, the first such cell).
// PRINTS NO ROW: tools/flyDayStage6Agg.mjs (committed before the run) reads it once, with the page's file. One of --registered or --tryout must be named.
// --tryout: flights6Of(true) (four flights on the try-out seeds 81 to 84): a check that the command works. The file says so, and the reader refuses it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as F from "../brain/flyEyeView.mjs";
import * as B from "../brain/flyEyeToFrame.mjs";
import * as D from "../brain/flyDay.mjs";
import * as St from "../brain/flyDayStealth.mjs";
import * as Cpu from "../brain/flyDayCpuEye.mjs";
import { createFastModel } from "../brain/flyModelFast.mjs";
import { loadUnits } from "./ship/flyEyeLattice.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The modules the runs are made of (and the units' file): their sha256s go in the file. */
export const MODULES = Object.freeze(["brain/flyDayCpuEye.mjs", "brain/flyDayStealth.mjs", "brain/flyDay.mjs", "brain/flyEngineView.mjs", "brain/flyEyeView.mjs", "brain/flyEyeToFrame.mjs", "brain/flyModelFast.mjs",
    "brain/flyEmdLplc2Gf.mjs", "render/litSphere.mjs", "vendor/male-cns/giant-fiber-visual-retinotopy.json"]);
export const shaOf = (list, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => Object.fromEntries(list.map((m) => [m, createHash("sha256").update(read(m)).digest("hex")]));

/**
 * One flight on the CPU eye, the key compared at every frame: { arm, kind, seed, leadFrames, frames, spikes, nAct, takeoffFrame, firstSpikeFrame, d1, theta, eyes, traced, exact: { frames, differ } }.
 * keyOf(scene, P) gives the key's values (flyDayCpuEye.keyValuesFor by default; the gate may script it).
 */
export async function cpuFlight({ arm, kind, seed }, { eye, units, map, cpu, keyOf = (scene, P) => Cpu.keyValuesFor(scene, P, eye) }) {
    const spec = D.threatSpec(kind, seed), sceneOf = St.sceneOfArm(arm), traced = [], differ = [];
    let k = 0, compared = 0;
    const run = await D.runThreat({
        spec, takeoff: Cpu.CPU_EYE.takeoff, lead: Cpu.CPU_EYE.lead, map, model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length, ...(sceneOf ? { sceneOf } : {}),
        values: (view) => {
            const r = cpu.view(view.scene, view.P), c = Cpu.compareBits(r.values, keyOf(view.scene, view.P));
            compared++; traced.push(r.traced);
            if (!c.equal) differ.push({ k, cells: c.cells, max: c.max, first: c.first });
            k++; return r.values;
        },
    });
    return { arm, kind, seed, leadFrames: run.leadFrames, frames: run.frames, spikes: run.spikes, nAct: run.nAct, takeoffFrame: run.takeoffFrame, firstSpikeFrame: run.firstSpikeFrame, d1: D.d1Of(run),
        theta: run.records.map((x) => x.theta), eyes: run.records.map((x) => x.eye), traced, exact: { frames: compared, differ } };
}
/** The flights' results in 14.2's order, or a throw if one is missing, doubled or not asked for. */
export function assemble(flights, results) {
    const keyOf = (x) => `${x.arm}/${x.kind}/${x.seed}`, got = new Map();
    for (const r of results) { const k = keyOf(r); if (got.has(k)) throw new Error(`flyDayCpuRun.assemble: ${k} came back twice`); got.set(k, r); }
    const all = flights.map((f) => { const r = got.get(keyOf(f)); if (!r) throw new Error(`flyDayCpuRun.assemble: ${keyOf(f)} came back missing`); return r; });
    if (got.size !== flights.length) throw new Error("flyDayCpuRun.assemble: a result no flight asked for came back");
    return all;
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
/** A worker's share of the flights: every k-th from w (14.2's order spreads the kinds over the workers). */
export const shareOf = (flights, w, k) => flights.filter((_, i) => i % k === w);

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, tryout] = [Number(a[1]), Number(a[2]), a[3] === "1"], eye = F.makeEye(), units = loadUnits("R"), map = B.makeFrameMap(eye, "mosaic"), cpu = Cpu.makeCpuEye(eye);
        for (const f of shareOf(Cpu.flights6Of(tryout), w, k)) process.send(await cpuFlight(f, { eye, units, map, cpu }));
        process.disconnect();
    } else {
        const A = argsOf(a);
        if (!A.ok) { console.error("usage: node tools/flyDayCpuRun.mjs --out <json path> --registered | --tryout [--workers N]"); process.exit(2); }
        const { out, tryout, workers } = A, t0 = Date.now(), self = fileURLToPath(import.meta.url), modules = shaOf(MODULES), flights = Cpu.flights6Of(tryout), cpu = Cpu.makeCpuEye(F.makeEye());
        const parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(workers), tryout ? "1" : "0"], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            ch.on("message", (m) => got.push(m)); ch.on("error", reject); ch.on("exit", (code) => (code === 0 ? resolve(got) : reject(new Error(`worker ${w} exited ${code}`))));
        })));
        const runs = assemble(flights, parts.flat());
        fs.writeFileSync(out, JSON.stringify({ round: "fly-day-stage6", section: Cpu.CPU_EYE.registration.section, registration: Cpu.CPU_EYE.registration, path: "node", tryout, modules, cpuEye: Cpu.CPU_EYE,
            maxOff: cpu.maxOff, units: loadUnits("R").length, n: cpu.n, flights: runs, workers, seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyDayCpuRun] wrote ${out}: ${runs.length} flights${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage6Agg.mjs reads it)`);
    }
}
