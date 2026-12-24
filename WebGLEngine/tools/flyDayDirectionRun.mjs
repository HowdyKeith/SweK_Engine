// WebGLEngine/tools/flyDayDirectionRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayDirection-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 15.
//
//   node tools/flyDayDirectionRun.mjs --out <json path> --registered | --tryout
//
// STAGE 7 IN NODE (15.2, 15.5). The 30 flights (FRONT 20, SIDE 60 and REAR 100 x seeds 91 to 100: each seed's LOOM at that azimuth), each run TWICE on stage 6's chain (the CPU eye, the MOSAIC bridge,
// the fast model on the 57 right LPLC2 units, the online Giant Fiber, the sky lead, the takeoff on, the PLAIN arm): with the LC4 layer (brain/flyDayDirection.createLc4Layer on the 31 right LC4 units,
// its activities recorded at every frame) and without it (GF-SAME). Written a flight: both runs' spikes, first-spike and takeoff frames and N_act series, and the layer's activities.
// IT READS NO CIRCUIT: the weights are applied by the reader (tools/flyDayStage7Agg.mjs, committed before the run), which prints the rows. PRINTS NO ROW.
// --tryout: flights7Of(true) (the try-out seeds 101 to 105): a check that the command works. The file says so, and the reader refuses it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as F from "../brain/flyEyeView.mjs";
import * as B from "../brain/flyEyeToFrame.mjs";
import * as Cpu from "../brain/flyDayCpuEye.mjs";
import * as Dir from "../brain/flyDayDirection.mjs";
import { loadUnits } from "./ship/flyEyeLattice.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The modules the run is made of (and the units' file): their sha256s go in the file. */
export const MODULES = Object.freeze(["brain/flyDayDirection.mjs", "brain/flyDayCpuEye.mjs", "brain/flyDayStealth.mjs", "brain/flyDay.mjs", "brain/flyEngineView.mjs", "brain/flyEyeView.mjs",
    "brain/flyEyeToFrame.mjs", "brain/flyModelFast.mjs", "brain/flyEmdLplc2Gf.mjs", "render/litSphere.mjs", "vendor/male-cns/giant-fiber-visual-retinotopy.json"]);
export const shaOf = (list, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => Object.fromEntries(list.map((m) => [m, createHash("sha256").update(read(m)).digest("hex")]));

/** The command's arguments: { ok, out, tryout } or { ok: false } (exactly one of --registered and --tryout, and --out). Pure: the gate checks the refusals here, so that no broken refusal can make a gate
 *  start the registered run. */
export function argsOf(a) {
    const i = a.indexOf("--out"), out = i >= 0 ? a[i + 1] : undefined, tryout = a.includes("--tryout"), registered = a.includes("--registered"), known = new Set(["--out", "--tryout", "--registered"]);
    if (!out || out.startsWith("--") || tryout === registered || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };
    return { ok: true, out, tryout };
}

/** One flight's two runs, as the file holds them: { seed, arm, az, el, speed, leadFrames, frames, withLayer, withoutLayer, acts }. */
export async function flightPair(f, { units, map, cpu, layer }) {
    const a = await Dir.directionFlight(f, { units, map, cpu, layer }), b = await Dir.directionFlight(f, { units, map, cpu });
    const part = (x) => ({ layer: x.layer, spikes: x.spikes, firstSpikeFrame: x.firstSpikeFrame, takeoffFrame: x.takeoffFrame, nAct: x.nAct, frames: x.frames });
    return { seed: a.seed, arm: a.arm, az: a.az, el: a.el, speed: a.speed, leadFrames: a.leadFrames, frames: a.frames, withLayer: part(a), withoutLayer: part(b), acts: a.acts };
}

/** The chain's parts, made as stage 6's runner makes them, and the LC4 layer. */
export function chain() {
    const eye = F.makeEye(), units = loadUnits("R"), map = B.makeFrameMap(eye, "mosaic"), cpu = Cpu.makeCpuEye(eye);
    const retino = JSON.parse(fs.readFileSync(path.join(ENG, Dir.DIRECTION.files.retinotopy), "utf8")), lc4 = Dir.lc4Units(retino), layer = Dir.createLc4Layer({ units: lc4.units });
    return { eye, units, map, cpu, lc4, layer };
}

/** The file the command writes: the run's flights (flightPair's, in flights7Of's order), the units, the modules' sha256, the time. Pure. */
export function fileOf({ tryout, modules, runs, C, seconds }) {
    return { round: "fly-day-stage7", section: Dir.DIRECTION.registration.section, registration: Dir.DIRECTION.registration, path: "node", tryout, modules, direction: Dir.DIRECTION,
        units: { lplc2: C.units.length, lc4: C.lc4.units, center: C.lc4.center, lc4Cells: C.lc4.cells, lc4Dropped: C.lc4.dropped }, flights: runs, seconds };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const A = argsOf(process.argv.slice(2));
    if (!A.ok) { console.error("usage: node tools/flyDayDirectionRun.mjs --out <json path> --registered | --tryout"); process.exit(2); }
    const { out, tryout } = A, t0 = Date.now(), modules = shaOf(MODULES), flights = Dir.flights7Of(tryout), C = chain(), runs = [];
    for (const f of flights) runs.push(await flightPair(f, C));
    fs.writeFileSync(out, JSON.stringify(fileOf({ tryout, modules, runs, C, seconds: (Date.now() - t0) / 1000 })) + "\n");
    console.log(`[flyDayDirectionRun] wrote ${out}: ${runs.length} flights, each with the LC4 layer and without it${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage7Agg.mjs reads it)`);
}
