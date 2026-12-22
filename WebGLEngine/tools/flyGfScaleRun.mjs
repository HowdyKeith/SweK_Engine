// WebGLEngine/tools/flyGfScaleRun.mjs -- the Giant Fiber scale round's runner (brain/FLY_DAY_DEMO_WIP.md section 8, registered before this file existed). Writes the raw series and PRINTS NO ROW: the rows are read once,
// afterwards, by tools/flyGfScaleAgg.mjs (committed before the run).
//
//   node tools/flyGfScaleRun.mjs --out <json path> [--workers 4] [--frames N (a try-out: every flight cut to N frames; the file says so)]
//
// Each flight is the answer key's path in node (flyEngineView.keyEyeView, panorama 512 x 256, ss 2, as tools/ship/flyEyeLattice.keyValues makes it), the eye fixed, the MOSAIC bridge, and ONE frame a step fed to two
// fast models: the 57-unit lattice (vendor/male-cns retinotopy, right side) and the dense one (units null, a unit at every pixel). Kept: both N_act series, the ball's angle a frame, and for LOOM the paper's square at the
// flight's r/v (flyEmdLplc2Gf.loomAnalysis(r / speed).firstSpikeTheta). The flights: LOOM, RECEDE, PASS at seeds 21 to 30 (brain/flyDay.threatSpec's band) and at section 47's geometry (seed null). Workers are
// child processes of this file, each taking every k-th flight; the parent merges them in the registered order.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as V from "../brain/flyEngineView.mjs";
import * as B from "../brain/flyEyeToFrame.mjs";
import * as F from "../brain/flyEyeView.mjs";
import * as M from "../brain/flyEmdLplc2Gf.mjs";
import * as D from "../brain/flyDay.mjs";
import { createFastModel } from "../brain/flyModelFast.mjs";
import { loadUnits } from "./ship/flyEyeLattice.mjs";

export const SCALE_ROUND = Object.freeze({ seeds: Object.freeze([21, 22, 23, 24, 25, 26, 27, 28, 29, 30]), pano: 512, section: 8 });

/** The registered flights, in order: every kind at seed null, then every kind at seeds 21 to 30. */
export const scaleFlights = () => [...D.DAY_THREAT.kinds.map((kind) => ({ kind, seed: null })), ...D.DAY_THREAT.kinds.flatMap((kind) => SCALE_ROUND.seeds.map((seed) => ({ kind, seed })))];

/** One flight. kit.values(scene, P0, eye) may be scripted (the real one is the key path). Returns { kind, seed, spec, frames, theta, n57, nDense, paperTheta }. */
/** The real value source: the key path at panorama 512 x 256, ss 2 (tools/ship/flyEyeLattice.keyValues's). */
export const keyValuesOf = (scene, P0, e) => V.keyEyeView(scene, P0, e, { width: SCALE_ROUND.pano, height: SCALE_ROUND.pano / 2, ss: 2 }).values;

export function scaleFlight({ kind, seed }, { eye = F.makeEye(), units = loadUnits("R"), frames = null, kit = {} } = {}) {
    const K = { values: keyValuesOf, paper: (rv) => M.loomAnalysis(rv).firstSpikeTheta, ...kit };
    const spec = D.threatSpec(kind, seed), all = B.stimulus(kind, { az: spec.az, el: spec.el, speed: spec.speed }), rows = frames ? all.slice(0, frames) : all, P0 = V.makePose();
    const map = B.makeFrameMap(eye, "mosaic"), lat = createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), dense = createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units: null }), n57 = [], nDense = [];
    for (const row of rows) { const img = B.eyeFrame(map, K.values(B.sceneOf(P0, row), P0, eye)); n57.push(lat.step(img).nAct); nDense.push(dense.step(img).nAct); }
    return { kind, seed, spec: { az: spec.az, el: spec.el, speed: spec.speed }, frames: rows.length, theta: rows.map((r) => r.theta), n57, nDense, nUnits: units.length, paperTheta: kind === "loom" ? K.paper(B.STIM.r / spec.speed) : null };
}

async function runWorkers(list, workers, frames) {
    const self = fileURLToPath(import.meta.url), parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
        const ch = fork(self, ["--worker", String(w), String(workers), String(frames || 0)], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
        ch.on("message", (m) => got.push(m)); ch.on("error", reject); ch.on("exit", (code) => (code === 0 ? resolve(got) : reject(new Error(`worker ${w} exited ${code}`))));
    })));
    const by = new Map(parts.flat().map((x) => [`${x.kind}-${x.seed}`, x]));
    return list.map((f) => by.get(`${f.kind}-${f.seed}`));
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, fr] = a.slice(1).map(Number), eye = F.makeEye(), units = loadUnits("R");
        scaleFlights().forEach((f, i) => { if (i % k === w) process.send(scaleFlight(f, { eye, units, frames: fr || null })); });
        process.disconnect();
    } else {
        const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
        const out = opt("--out"), workers = Number(opt("--workers") || Math.min(4, os.cpus().length)), frames = opt("--frames") ? Number(opt("--frames")) : null;
        if (!out || !(Number.isInteger(workers) && workers >= 1) || (frames !== null && !(Number.isInteger(frames) && frames >= 2))) { console.error("usage: node tools/flyGfScaleRun.mjs --out <json path> [--workers N] [--frames N]"); process.exit(2); }
        const t0 = Date.now(), flights = await runWorkers(scaleFlights(), workers, frames);
        fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
        fs.writeFileSync(out, JSON.stringify({ round: "gf-scale", section: SCALE_ROUND.section, path: "key", pano: SCALE_ROUND.pano, tryout: frames !== null, frames, flights, seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyGfScale] wrote ${out}: ${flights.length} flights${frames !== null ? ` (TRYOUT: ${frames} frames a flight)` : ""}; no row is printed here (tools/flyGfScaleAgg.mjs reads it)`);
    }
}
