// WebGLEngine/physics/learned/nedoLabCrossings-selfcheck.mjs -- the physics lab's self-contact lets through no crossing DAT
// can see (brain/HEAD_TO_HEAD.md, Rounds H137-H138, 2026-12-17).
//
// What it holds: the lab's own cloth (nedoLabScene.makeCloth, DRAPE, NeDO at its auto 10 iterations, self-contact on, the
// CPU path) is run through the steps where the sheet meets the sphere and wrinkles, and at every step's end has ZERO
// visible crossings (clothSelfContact.intersections' `visible`: none of the crossing's 5 witnesses filtered). H138 found
// this on 20 runs; this is its regression guard. The OLD count (`inScope`, H107-H137) is read only to show the run reached
// the wrinkles: it counts crossings that enter through filtered witnesses, which DAT is told not to look at (H137), so
// it is not a check. Row 4 shows the visible count is not blind: a vertex pushed through a far part of the sheet is seen.
//
// SABOTAGE LOG (each in an isolated copy, never the live tree), 2026-12-17, all red by name on the first run:
//   visible returns the old count (inScope) ......... row 3 (30 visible)
//   visible always zero ............................. row 4
//   the lab steps without self-contact .............. rows 2, 3 (615 old-count crossing-steps; 483 VISIBLE, first at step 59)
//   DAT's fractions ignored in the solver ........... rows 2, 3 (502 old-count; 360 VISIBLE, first at step 59)
//   the lab's DRAPE auto count 20, not 10 ........... rows 1, 2
// So the guard is not vacuous: with self-contact the lab's DRAPE has 0 visible crossing-steps over these 90 steps; with
// DAT's cuts ignored it has 360, and with self-contact off 483.
import fs from "node:fs";
import * as LS from "./nedoLabScene.mjs";
import * as X96 from "../../tools/ship/headToHead96.mjs";
import { selfContactOf } from "../../tools/ship/headToHead107.mjs";
import { loadWeights } from "./nedoNet.mjs";
import { intersections } from "../xpbd/clothSelfContact.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
process.on("uncaughtException", (e) => { ok("THE GATE THREW before it finished: " + String(e && e.message || e), false); console.log("nedoLabCrossings-selfcheck: " + fails + " FAILED"); process.exit(1); });
const W = loadWeights(JSON.parse(fs.readFileSync(new URL("./nedo/nedo-2026-12-08.manifest.json", import.meta.url), "utf8")),
                      new Uint8Array(fs.readFileSync(new URL("./nedo/nedo-2026-12-08.f32.bin", import.meta.url))));
const STEPS = 90;   // the lab's DRAPE (H138's C path, seed 0): old-count crossings at steps 75-88, 30 crossing-steps in all
const H138_SEED0_OLD = 30;

const sc = X96.sceneOf("DRAPE"), model = X96.modelOf(sc), contact = selfContactOf(model);
const cloth = LS.makeCloth({ scene: "DRAPE", solver: "NEDO", iterations: LS.LAB_AUTO_ITERS.DRAPE, weights: W, selfContact: true });
const rows = [];
for (let n = 0; n < STEPS; n++) { cloth.step(); rows.push(intersections(cloth.x, model.faces, model.edges, contact.filter)); }

ok("1 the lab's DRAPE ran on the CPU with self-contact at its auto count", cloth.frame === STEPS && cloth.path === "cpu" && cloth.selfContact && cloth.iterations === 10 && cloth.finite && cloth.pinsOk,
   `${cloth.frame} steps, path ${cloth.path}, ${cloth.iterations} iterations, finite ${cloth.finite}, pins ${cloth.pinsOk}`);
const old = rows.map((r) => r.inScope), firstOld = old.findIndex((k) => k > 0);
ok("2 the run reached the wrinkles, as H138 measured (the old count sees crossings DAT is told to ignore)", firstOld >= 0 && old.reduce((a, k) => a + k, 0) === H138_SEED0_OLD,
   `old count ${old.reduce((a, k) => a + k, 0)} crossing-steps (H138 seed 0: ${H138_SEED0_OLD}), first at step ${firstOld}; ${rows.reduce((a, r) => a + r.all, 0)} in all`);
const vis = rows.map((r) => r.visible), firstVis = vis.findIndex((k) => k > 0);
ok("3 no visible crossing at any step", rows.length === STEPS && vis.every((k) => k === 0), firstVis < 0 ? `0 over ${STEPS} steps` : `${vis.reduce((a, k) => a + k, 0)} visible, first at step ${firstVis}`);

// 4: the measure is not blind. Stand edge 0 (at a corner) upright through the sheet's middle, one end 1 cm below and one
// 1 cm above: it crosses a face far from it in the mesh, so that crossing is visible.
{
    const x = Float64Array.from(sc.rest), n = model.n;
    let cx = 0, cy = 0, cz = 0; for (let i = 0; i < n; i++) { cx += x[3 * i] / n; cy += x[3 * i + 1] / n; cz += x[3 * i + 2] / n; }
    const ext = [0, 1, 2].map((q) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i < n; i++) { lo = Math.min(lo, x[3 * i + q]); hi = Math.max(hi, x[3 * i + q]); } return hi - lo; });
    const thin = ext.indexOf(Math.min(...ext));   // the sheet's normal axis
    const at = [cx + 0.0031, cy + 0.0027, cz + 0.0023]; at[thin] -= 0.01;
    const a = model.edges[0], b = model.edges[1], up = [...at]; up[thin] += 0.02;
    for (let q = 0; q < 3; q++) { x[3 * a + q] = at[q]; x[3 * b + q] = up[q]; }
    const r = intersections(x, model.faces, model.edges, contact.filter);
    ok("4 a corner edge stood through the sheet's far middle is visible", r.visible > 0 && r.visible <= r.inScope && r.inScope <= r.all, `${r.all} crossings, ${r.inScope} in reach (old), ${r.visible} visible`);
}

console.log(fails ? "nedoLabCrossings-selfcheck: " + fails + " FAILED" : "nedoLabCrossings-selfcheck: all checks pass");
process.exitCode = fails ? 1 : 0;
