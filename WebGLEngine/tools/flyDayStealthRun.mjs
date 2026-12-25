// WebGLEngine/tools/flyDayStealthRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayStealth-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 13.
//
//   node tools/flyDayStealthRun.mjs --out <json path> --registered | --tryout [--workers N]
//
// STAGE 5 ON THE KEY PATH, IN NODE (13.2's key path: rows KEY and the key's SHIFT; PICTURE's key values are the reader's, for the card's own views). The 90 flights of 13.2 (PLAIN, STATIC and MOVING x
// LOOM, RECEDE and PASS x seeds 51 to 60, stage 1b's sky lead, the takeoff on) through the answer key's eye: brain/flyDay.runThreat with the arm's sceneOf, values from the key's panorama (512 x 256 at
// ss 2: flyEngineView.keyEyeView for PLAIN, as stage 1's key path; brain/flyDayStealth.keyEyeStriped for the striped arms), the MOSAIC bridge, the fast model (flyModelFast) with the 57 right-side units,
// the online Giant Fiber. Written a flight: its spikes, N_act series, first-spike and takeoff frames, D1's outcome, every frame's angle and eye.
// PRINTS NO ROW: tools/flyDayStage5Agg.mjs (committed before the run) reads it once, with the card's file. One of --registered or --tryout must be named.
// --tryout: flightsOf(true) (four flights on the try-out seed 61 and 62): a check that the command works. The file says so, and the reader refuses it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as V from "../brain/flyEngineView.mjs";
import * as F from "../brain/flyEyeView.mjs";
import * as B from "../brain/flyEyeToFrame.mjs";
import * as D from "../brain/flyDay.mjs";
import * as St from "../brain/flyDayStealth.mjs";
import { createFastModel } from "../brain/flyModelFast.mjs";
import { loadUnits } from "./ship/flyEyeLattice.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The modules the runs are made of (and the units' file): their sha256s go in the file. */
export const MODULES = Object.freeze(["brain/flyDayStealth.mjs", "brain/flyDay.mjs", "brain/flyEngineView.mjs", "brain/flyEyeView.mjs", "brain/flyEyeToFrame.mjs", "brain/flyModelFast.mjs", "brain/flyEmdLplc2Gf.mjs",
    "render/litSphere.mjs", "vendor/male-cns/giant-fiber-visual-retinotopy.json"]);
export const shaOf = (list, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => Object.fromEntries(list.map((m) => [m, createHash("sha256").update(read(m)).digest("hex")]));

/** The key's eye values for a view of `arm`: PLAIN stage 1's key path (flyEngineView.keyEyeView), the striped arms flyDayStealth.keyEyeStriped; 512 x 256 at ss 2 both. */
export function keyValuesOf(arm, eye, pano = St.STEALTH.keyPano) {
    if (!St.STEALTH.arms.includes(arm)) throw new Error(`flyDayStealthRun.keyValuesOf: arm ${arm} -- plain, static or moving`);
    const o = { width: pano.width, height: pano.height, ss: pano.ss };
    return arm === "plain" ? (view) => V.keyEyeView(view.scene, view.P, eye, o).values : (view) => St.keyEyeStriped(view.scene, view.P, eye, o).values;
}
/** One flight on the key path: { arm, kind, seed, leadFrames, frames, spikes, nAct, takeoffFrame, firstSpikeFrame, d1, theta, eyes }. */
export async function keyFlight({ arm, kind, seed }, { eye, units, map, pano = St.STEALTH.keyPano }) {
    const spec = D.threatSpec(kind, seed), sceneOf = St.sceneOfArm(arm);
    const run = await D.runThreat({ spec, takeoff: true, lead: St.STEALTH.lead, map, model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length, values: keyValuesOf(arm, eye, pano), ...(sceneOf ? { sceneOf } : {}) });
    return { arm, kind, seed, leadFrames: run.leadFrames, frames: run.frames, spikes: run.spikes, nAct: run.nAct, takeoffFrame: run.takeoffFrame, firstSpikeFrame: run.firstSpikeFrame, d1: D.d1Of(run),
        theta: run.records.map((x) => x.theta), eyes: run.records.map((x) => x.eye) };
}
/** The flights' results in 13.2's order, or a throw if one is missing, doubled or not asked for. */
export function assemble(flights, results) {
    const keyOf = (x) => `${x.arm}/${x.kind}/${x.seed}`, got = new Map();
    for (const r of results) { const k = keyOf(r); if (got.has(k)) throw new Error(`flyDayStealthRun.assemble: ${k} came back twice`); got.set(k, r); }
    const all = flights.map((f) => { const r = got.get(keyOf(f)); if (!r) throw new Error(`flyDayStealthRun.assemble: ${keyOf(f)} came back missing`); return r; });
    if (got.size !== flights.length) throw new Error("flyDayStealthRun.assemble: a result no flight asked for came back");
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
/** A worker's share of the flights: every k-th from w, the longest (LOOM, which runs past the takeoff) spread over the workers by the card's order. */
export const shareOf = (flights, w, k) => flights.filter((_, i) => i % k === w);

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, tryout] = [Number(a[1]), Number(a[2]), a[3] === "1"], eye = F.makeEye(), units = loadUnits("R"), map = B.makeFrameMap(eye, "mosaic");
        for (const f of shareOf(St.flightsOf(tryout), w, k)) process.send(await keyFlight(f, { eye, units, map }));
        process.disconnect();
    } else {
        const A = argsOf(a);
        if (!A.ok) { console.error("usage: node tools/flyDayStealthRun.mjs --out <json path> --registered | --tryout [--workers N]"); process.exit(2); }
        const { out, tryout, workers } = A, t0 = Date.now(), self = fileURLToPath(import.meta.url), modules = shaOf(MODULES), flights = St.flightsOf(tryout);
        const parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(workers), tryout ? "1" : "0"], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            ch.on("message", (m) => got.push(m)); ch.on("error", reject); ch.on("exit", (code) => (code === 0 ? resolve(got) : reject(new Error(`worker ${w} exited ${code}`))));
        })));
        const runs = assemble(flights, parts.flat());
        fs.writeFileSync(out, JSON.stringify({ round: "fly-day-stage5", section: St.STEALTH.section, registration: St.REGISTRATION, path: "key", tryout, modules, stealth: St.STEALTH, units: loadUnits("R").length,
            flights: runs, workers, seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyDayStealthRun] wrote ${out}: ${runs.length} flights${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage5Agg.mjs reads it)`);
    }
}
