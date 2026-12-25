#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackK-selfcheck.mjs -- Round K (sprite stacking): the pure half of arms A to G
//
// REGISTERED in docs/sprite-stacking.md section 13 (commit 99b8dada8) before any of the files below existed. This gate runs in node on any machine, with no GPU, and holds
//   * render/spriteStackFlicker.mjs   (arms A and B: changed pixels, severity, isolation, the walk-wide range, the switch frames, the fragment search and the runner-up gap in quanta, the percentile,
//                                      the depth-planes' zero point) on fixtures whose answers were worked out by hand, and the rows KA1-KA5 and KB1-KB9 at their bounds on made-up reads,
//   * render/spriteStackPerspGpu.mjs  (arm C: the view-projection against Round F's projectPoint, the framing camera, the scene raster against perspStackRaster, the shader text, KC1-KC7 at their bounds),
//   * render/spriteStackLadder.mjs    (arm D: the rungs, the backends, the extrapolation, KD1-KD8 at their bounds),
//   * render/spriteStackTable.mjs     (arm E: the layouts, the merged atlas, the instanced geometry's counts, the oblique matrix against the shader's arithmetic, the mask overlap, KE1-KE6 at their bounds),
//   * render/spriteStackWall.mjs      (arm F: the wall model, the reads on a small wall whose answers are known, KF1-KF7 at their bounds),
//   * render/spriteStackVox.mjs       (arm G: the stand-ins at small sizes, bounds, overlap, face colours, the palette, KG1-KG8 at their bounds),
//   and THE READ (section 8): the rows that are pure and so are read here, once, on this gate's first complete run: KC1 (the scene raster with one object equals perspStackRaster at the ten poses), KF1 to KF7 (the
//   registered wall, 24 x 24 x 1, and the shell and the block), KG1 to KG8 (the registered stand-ins through ui/assetVoxelizer.js). KF1 and KG7 are hard rows in the register, and the gate also asserts KC1 though the register does not mark it hard (it is this round's code against Round F's, so a miss would be a defect, not a reading);
//   the others print HELD or MISSED against the registered bounds, which are not moved, and do not fail the gate.
// The GPU rows (KA, KB, KC2-KC7, KD, KE) are read by tools/ship/spriteStackKVRun-selfcheck.mjs and tools/ship/spriteStackKSRun-selfcheck.mjs.
//
// WHAT I SAW BEFORE THE REGISTERED READ (said here, in section 14 of the doc and in the result): while building render/spriteStackWall.mjs I ran measureWall on a SIX-BY-SIX wall (a smoke test of the code, not the registered 24 x 24
// wall) and read the across-the-ray miss at lean 2 off it: 336 of 624 covered pixels (54 percent), the figure 13.7's theory would give. I ran voxelise on stand-ins of size 6 (box), 3 and 2.5 (spheres) to see that the code
// ran and printed their voxel counts and dims (the shell of side 6 has 152 voxels, 6^3 - 4^3). I did not run the registered wall, the registered stand-ins, or lean2Colour on the shell and the block before this gate's first full run.
//
// ABOUT THE READ: section 8 ran (and its output was saved unread) on each of the first runs while sections 1 to 7 had red fixtures of this gate's own making; I read it once, on the first run with sections 1 to 7 green.
//   The registered rows' numbers did not move between that run and the final gate (the HELD / MISSED lines are identical), because the later edits added fixtures and changed no module.
//
// SABOTAGES (2026-12-20; a script ran each against this gate with a 150 s limit, restored the file, and checked the md5 of the six modules, the gate and the doc after every one; each is logged here after it was run):
//   FIRST SWEEP, 178 against the gate as committed at 7eb652739: F01-F38 in render/spriteStackFlicker.mjs, W01-W22 in render/spriteStackWall.mjs, V01-V29 in render/spriteStackVox.mjs, P01-P31 in
//   render/spriteStackPerspGpu.mjs, L01-L20 in render/spriteStackLadder.mjs, T01-T38 in render/spriteStackTable.mjs (constants, shader text, formulas, bounds one step either side, guards, orderings).
//   141 went red, 36 went ZERO-RED and 1 was not applied (W10's anchor text was wrong). Every red was by a row of the kind the sabotage was written for except two that were red by a throw (F17, W09).
//   The 36: F22 F36 W08 W11 W12 W13 V08 V09 V12 V17 V18 V29 P03 P11 P12 P13 P16 P18 P23 P25 P31 L08 L19 L20 T02 T03 T04 T05 T07 T09 T10 T15 T20 T22 T30 T38. Each was a fixture that never looked at the value
//   the sabotage changed (a bound tested only on its holding side, a shader compared by regex, a words guard no fixture reached, the table's constants checked only in part, the reading code's frame, the clip planes).
//   MENDED by adding fixtures to this gate, not by moving a bound and not by editing a module: KA1 with eleven samples and KB9 with no software count; a fragment shader equal to STACK_FRAG; clipFor against its hand
//   arithmetic and the corners of every stack between near and far; a tall stack's framing camera; a tie going to the earlier object; the yaws argument; KC2 and KC3b one over their bounds; perspWords; Round F's
//   slope to the digit; ladderWords on a failed draw, all in bounds and one out; the table's exact constants; the two models' voxel counts as built (3580 and 360, read off the build while writing it, not registered);
//   padTo's odd row; a merge of a two-slices-a-layer stack; the first instance's x and z; rangeOf against the two models' own ranges; maskIoU on a faint alpha; tableWords; lean2Colour against measureWall's own
//   read; the two-slice read recomputed by hand in the one-slice frame; KF1 at 99 covered, one extra and one missed; the large sphere's top and bottom bands; sixteen of sixteen palette colours at radius 5; the
//   middle of a face when a ring beside it is bigger; KG1 at exactly 100 voxels; KG2 on the grid dims; readVox's two measurements each its own model's (section 8).
//   SECOND SWEEP, the 36 plus W10 re-anchored: 35 red. Two stay ZERO-RED and are said here as findings that cannot be mended, not passed over: W08 (the frame of the sub stack in place of the one-slice stack's: a frame
//   moves the stack's picture and the truth's together, so no count this gate can read changes; the sabotage is equivalent on every number) and T09 (the padded footprint without rounding up to even: the two registered
//   models are 16 x 16 after padding and were already even, so the sabotage is equivalent on the registered build).
//   SECTION 7, five more run by hand: the doc's KE6 renamed (red: 55 ids listed, and a module row the register does not name), the doc's KH4 renamed (red: the KG and KH ids), a non-ASCII character in the wall module,
//   an fs import in the table module and the word document in the voxeliser module (each red: the imports-and-ASCII row of that file).
//   NOT sabotaged: the HELD / MISSED lines of section 8 and the KH2 verdict line (readings by design), the md5-pin hex check (a format check).
//   AFTER the first afterVerdict read (2026-12-20): constantRows named the crowd-of-6000 triangle row as a twelfth constant-expression row (it compared literals), so the row now reads the layout, the
//   triangle counts and the geometry's instance count. Two sabotages of the rewritten row, both red BY NAME: the table module's bumper-one-in-five changed to one-in-four (3 red: the crowd row, the 76800-instance row, this row)
//   and the gate's own stack-triangle factor 2 changed to 3 (1 red: this row). Each restored and the md5 checked.
//
// Run: node tools/ship/spriteStackK-selfcheck.mjs      (exit 0 all pass, 1 on any fail)
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import { gateReport } from "./gateReport.mjs";
import { VIEWS, stackFromVoxels, quarterTurn, sixOverlapping, cpuRaster, gridOf, frameFor, voxelRaster, gapReport, depthRange, STACK_FRAG } from "../../render/spriteStack.mjs";
import { perspCamera, perspStackRaster, projectPoint } from "../../render/spriteStackPersp.mjs";
import { demoVoxels } from "../../render/spriteStackModel.mjs";
import { MODEL_IDS, modelOf, FACE_COLOURS, PALETTE16, BAND_COLOURS } from "../../render/spriteStackModels.mjs";
import * as FL from "../../render/spriteStackFlicker.mjs";
import * as PG from "../../render/spriteStackPerspGpu.mjs";
import * as LD from "../../render/spriteStackLadder.mjs";
import * as TB from "../../render/spriteStackTable.mjs";
import * as WL from "../../render/spriteStackWall.mjs";
import * as VX from "../../render/spriteStackVox.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const REPORT = gateReport("tools/ship/spriteStackK-selfcheck.mjs");
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const verdict = (h) => (h === null ? "NOT READ" : h ? "HELD" : "MISSED");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const md5 = (f) => crypto.createHash("md5").update(fs.readFileSync(path.join(ENG, f))).digest("hex");
const byId = (rows) => Object.fromEntries(rows.map((r) => [r.id, r]));
/** The rows of `fn(x)` with exactly the ids in `want` flipped relative to a base. */
const heldOf = (rows) => Object.fromEntries(rows.map((r) => [r.id, r.held]));

// ============================================================================================================================================
console.log("\n1. ARM A AND B, THE PURE HALF: changed pixels, the range arithmetic, the fragment search");
const rgba = (w, h, f) => { const a = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) { const c = f(i % w, Math.floor(i / w)); a.set(c, i * 4); } return a; };
{
    const A = rgba(4, 3, () => [10, 20, 30, 255]), B = rgba(4, 3, (x, y) => (x === 1 && y === 0 ? [10, 20, 60, 255] : x === 2 && y === 0 ? [50, 20, 30, 255] : x === 0 && y === 2 ? [10, 20, 30, 254] : [10, 20, 30, 255]));
    const L = FL.changedList(A, B, 4);
    ok("changedList finds the three changed pixels, in order, with position, both colours and the largest channel step", L.length === 3 && same(L.map((p) => [p.x, p.y, p.sev]), [[1, 0, 30], [2, 0, 40], [0, 2, 0]]) && same(L[0].a, [10, 20, 30, 255]) && same(L[0].b, [10, 20, 60, 255]));
    ok("an alpha-only change is a changed pixel with severity 0 (the step is read over the colour channels, the change over all four)", L[2].sev === 0 && L[2].a[3] === 255 && L[2].b[3] === 254);
    const s = FL.summarise(L);
    ok("summarise: 3 changed, 1 severe (40 is at least 32, 30 is not), 1 isolated ((1,0) and (2,0) are neighbours; (0,2) stands alone)", s.n === 3 && s.severe === 1 && s.isolated === 1, JSON.stringify(s));
    ok("the severity bound is 32: a step of 31 is not severe and a step of 32 is", FL.summarise([{ x: 0, y: 0, sev: 31 }]).severe === 0 && FL.summarise([{ x: 0, y: 0, sev: 32 }]).severe === 1 && FL.SEVERE === 32);
    ok("isolation reads all four neighbours: a diagonal pair is two isolated pixels, a vertical pair is none", FL.summarise([{ x: 0, y: 0, sev: 1 }, { x: 1, y: 1, sev: 1 }]).isolated === 2 && FL.summarise([{ x: 3, y: 3, sev: 1 }, { x: 3, y: 4, sev: 1 }]).isolated === 0);
    ok("an empty list summarises to zeros", same(FL.summarise([]), { n: 0, severe: 0, isolated: 0 }));
    let threw = false; try { FL.changedList(new Uint8Array(8), new Uint8Array(4), 1); } catch { threw = true; }
    ok("frames of different sizes are refused", threw);
}
{
    const L = [{ exact: { min: 5, max: 20 } }, { exact: { min: 3, max: 18 } }, { exact: { min: 9, max: 30 } }];
    ok("walkWide is the union: the smallest min and the largest max over the frames", same(FL.walkWide(L), { min: 3, max: 30 }));
    const st = (a, b) => ({ stable: { min: a, max: b } });
    const S = [st(0, 8), st(0, 8), st(0, 16), st(0, 16), st(8, 16), st(8, 16), st(8, 24)];
    ok("switchFrames lists the frames whose stable range differs from the frame before (3 changes: frames 2, 4, 6), and stops at n", same(FL.switchFrames(S), [2, 4, 6]) && same(FL.switchFrames(S, 2), [2, 4]) && same(FL.switchFrames([st(0, 8)]), []));
    ok("the register's count of sampled frames and switches is 12", FL.SAMPLES === 12);
    const P = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    ok("percentile is nearest-rank: p95 of 1..10 is 10 (rank 10), p50 is 5, p10 is 1, p100 is 10, and an empty list is NaN", FL.percentile(P, 95) === 10 && FL.percentile(P, 50) === 5 && FL.percentile(P, 10) === 1 && FL.percentile(P, 100) === 10 && Number.isNaN(FL.percentile([], 95)) && FL.percentile([7], 95) === 7);
    ok("p95 of twenty values is the nineteenth: [1..20] gives 19", FL.percentile(Array.from({ length: 20 }, (_, i) => i + 1), 95) === 19);
    const pl = (m) => FL.PLANE_OFFSETS.map((d) => ({ d, total: 100, misordered: m[d] || 0 }));
    ok("zeroFrom: the smallest offset from which every larger tested offset has no misordered pixel", FL.zeroFrom(pl({ 0: 100, 1: 5, 2: 0, 4: 0 })) === 2 && FL.zeroFrom(pl({ 0: 100, 1: 0, 2: 3 })) === 4 && FL.zeroFrom(pl({ 0: 100 })) === 1 && FL.zeroFrom(pl({ 0: 100, 64: 1 })) === Infinity);
    ok("the registered offsets are 0, 1, 2, 4, 8, 16, 32, 64", same(FL.PLANE_OFFSETS, [0, 1, 2, 4, 8, 16, 32, 64]));
    ok("a quantum is (max - min) / 2^24", FL.quantum({ min: 0, max: 2 ** 24 }) === 1 && FL.quantum({ min: 10, max: 10 + 2 ** 25 }) === 2 && FL.DEPTH_STEPS === 16777216);
}
{
    // two objects, a one-texel two-layer model: worked out in the comment of the register's fragment search (closeness = v/k + 2 y for V1)
    const tiny = { dims: [1, 2, 1], voxels: [[0, 0, 0, 200, 0, 0, 0], [0, 1, 0, 0, 200, 0, 0]] }, st = stackFromVoxels(tiny), view = VIEWS.V1, frame = { width: 40, height: 40, ox: 0, oy: 0 };
    const objs = [{ x: 5, z: 5, yaw: 0 }, { x: 5, z: 6, yaw: 0 }];
    const f = FL.fragmentsAt(st, view, objs, frame, 13, 13);
    ok("fragmentsAt: pixel (13,13) has exactly two opaque fragments, nearest first: object 1's upper layer (closeness 6.5, green) then object 0's lower layer (4.5, red)", f.length === 2 && f[0].oi === 1 && f[1].oi === 0 && Math.abs(f[0].close - 6.5) < 1e-12 && Math.abs(f[1].close - 4.5) < 1e-12 && same(f[0].rgb, [0, 200, 0]) && same(f[1].rgb, [200, 0, 0]), JSON.stringify(f.map((p) => p.close)));
    ok("fragmentsAt: pixel (13,16) has one fragment (object 1's lower layer) and pixel (0,0) has none", FL.fragmentsAt(st, view, objs, frame, 13, 16).length === 1 && FL.fragmentsAt(st, view, objs, frame, 0, 0).length === 0);
    const g = FL.gapsOf(st, view, objs, frame, [{ x: 13, y: 13 }, { x: 13, y: 16 }, { x: 0, y: 0 }], { min: 0, max: 2 ** 24 });
    ok("gapsOf: three pixels, one with a runner-up (gap 2 closeness = 2 quanta of a 2^24 range), the other two without; the fewest fragments is 0", g.n === 3 && g.withTwo === 1 && same(g.quanta, [2]) && g.fewest === 0, JSON.stringify(g));
    const g2 = FL.gapsOf(st, view, objs, frame, [{ x: 13, y: 13 }], { min: 0, max: 2 ** 25 });
    ok("a wider range has a coarser quantum: the same gap is 1 quantum in a 2^25 range", g2.quanta[0] === 1);
    ok("an empty pixel list gives n 0, withTwo 0, no quanta", same(FL.gapsOf(st, view, objs, frame, [], { min: 0, max: 1 }), { n: 0, withTwo: 0, quanta: [], fewest: 0 }));
    // the same arithmetic as cpuRaster: the nearest fragment is the colour cpuRaster paints
    const img = cpuRaster(st, view, objs, frame);
    const o = (13 * 40 + 13) * 4;
    ok("the nearest fragment's colour is the colour cpuRaster paints at that pixel", img.data[o] === f[0].rgb[0] && img.data[o + 1] === f[0].rgb[1] && img.data[o + 2] === f[0].rgb[2] && img.data[o + 3] === 255);
}

// ---- the rows of arms A and B at their bounds, on made-up reads ----------------------------------------------------------------------------
const mkSamples = (over = {}) => Array.from({ length: 12 }, (_, i) => ({ frame: i * 10, twice: { differ: 0, covered: 10000 }, vsWalk: { differ: 5, covered: 10000, list: [{ x: 0, y: 0, sev: 40 }, { x: 10, y: 10, sev: 40 }, { x: 20, y: 20, sev: 5 }, { x: 21, y: 20, sev: 5 }], ...over } }));
const mkSwitches = (differ = 5) => Array.from({ length: 12 }, (_, i) => ({ frame: i + 1, differ, covered: 10000 }));
{
    const base = FL.visRows({ samples: mkSamples(), switches: mkSwitches() });
    ok("visRows on a read that meets every bound: KA1 to KA5 all held (KA3 and KA4 sit exactly at half)", base.length === 5 && base.every((r) => r.held === true) && same(base.map((r) => r.id), ["KA1", "KA2", "KA3", "KA4", "KA5"]) && base[0].hard === true && base.slice(1).every((r) => r.hard === false));
    const flip = (over, sw) => heldOf(FL.visRows({ samples: over || mkSamples(), switches: sw || mkSwitches() }));
    const s1 = mkSamples(); s1[3].twice.differ = 1;
    ok("KA1 misses when one sampled frame drawn twice differs by one pixel, and only KA1", same(flip(s1), { ...heldOf(base), KA1: false }));
    const s2 = mkSamples(); s2[7].vsWalk.differ = 5; s2[7].vsWalk.covered = 10000;
    const edge = mkSamples(); edge[4].vsWalk.differ = 5; edge[4].vsWalk.covered = 10000;
    ok("KA2 is 0.05 percent exactly: 5 of 10000 holds, 6 of 10000 misses", flip(edge).KA2 === true && flip((() => { const s = mkSamples(); s[4].vsWalk.differ = 6; return s; })()).KA2 === false);
    ok("KA2 needs all twelve samples (eleven is a miss, not a pass)", flip(mkSamples().slice(0, 11)).KA2 === false);
    const sev = mkSamples({ list: [{ x: 0, y: 0, sev: 31 }, { x: 10, y: 10, sev: 40 }, { x: 20, y: 20, sev: 5 }, { x: 21, y: 20, sev: 5 }] });
    ok("KA3 misses when fewer than half of the changed pixels are severe (1 of 4), and KA4 is unchanged", flip(sev).KA3 === false && flip(sev).KA4 === true);
    const nbr = mkSamples({ list: [{ x: 0, y: 0, sev: 40 }, { x: 1, y: 0, sev: 40 }, { x: 20, y: 20, sev: 5 }, { x: 21, y: 20, sev: 5 }] });
    ok("KA4 misses when fewer than half stand alone (0 of 4), and KA3 is unchanged", flip(nbr).KA4 === false && flip(nbr).KA3 === true);
    const none = mkSamples({ list: [], differ: 0 });
    ok("with no changed pixel KA3 and KA4 are NOT READ (null), not held", flip(none).KA3 === null && flip(none).KA4 === null && flip(none).KA2 === true);
    ok("KA5 is 0.05 percent exactly at every switch: 5 of 10000 holds, 6 misses, and eleven switches miss", flip(null, mkSwitches(5)).KA5 === true && flip(null, mkSwitches(6)).KA5 === false && flip(null, mkSwitches().slice(0, 11)).KA5 === false);
    ok("visWords says it plainly that a person's eye is not a row", /NOT A ROW/.test(FL.visWords(base, { samples: mkSamples() })) && /CANNOT SEE ZERO/.test(FL.visWords(FL.visRows({ samples: s1, switches: mkSwitches() }), { samples: s1 })));
}
const G = (q) => ({ n: q.length, withTwo: q.length, quanta: [...q].sort((a, b) => a - b), fewest: 2 });
const PL = (zeroAt) => FL.PLANE_OFFSETS.map((d) => ({ d, total: 1000, misordered: d === 0 ? 1000 : d >= zeroAt ? 0 : 5 }));
const launch = (name, over = {}) => ({ name, renderer: "r-" + name, depthBits: 24, ladder: { "13": { differ: 62, covered: 896000 }, "50": { differ: 234, covered: 896000 } }, gaps: { "13": G([1, 1, 1, 1]), "50": G([1, 1, 1, 1]) }, planes: PL(1), ...over });
const mkFactor = (ov = {}) => ({ software: launch("software", ov.software), hardware: launch("hardware", { ladder: { "13": { differ: 678, covered: 896000 }, "50": { differ: 2020, covered: 896000 } }, gaps: { "13": G(Array(20).fill(3)), "50": G(Array(20).fill(5)) }, planes: PL(8), ...ov.hardware }), extra: ov.extra || [launch("vulkan", { ladder: { "13": { differ: 700, covered: 896000 }, "50": { differ: 2000, covered: 896000 } } })] });
{
    const base = FL.factorRows(mkFactor());
    ok("factorRows on a read that meets every bound: KB1 to KB9 all held", base.length === 9 && base.every((r) => r.held === true) && same(base.map((r) => r.id), ["KB1", "KB2", "KB3", "KB4", "KB5", "KB6", "KB7", "KB8", "KB9"]) && base.filter((r) => r.hard).map((r) => r.id).join() === "KB2,KB5");
    const only = (ov, id, v) => { const h = heldOf(FL.factorRows(mkFactor(ov))); return h[id] === v && Object.entries(h).every(([k, x]) => k === id || x === heldOf(base)[k]); };
    ok("KB1 misses when a launch reports 16 depth bits (and only KB1)", only({ hardware: { depthBits: 16 } }, "KB1", false));
    ok("KB2 misses when one changed pixel at k = 50 has a single fragment (and only KB2)", only({ hardware: { gaps: { "13": G(Array(20).fill(3)), "50": { ...G(Array(20).fill(5)), withTwo: 19, fewest: 1 } } } }, "KB2", false));
    ok("KB3 is 8 quanta at the 95th percentile: 20 values of 8 hold, of 8.01 miss", only({ hardware: { gaps: { "13": G(Array(20).fill(8)), "50": G([1]) } } }, "KB3", true) && only({ hardware: { gaps: { "13": G(Array(20).fill(8.01)), "50": G([1]) } } }, "KB3", false));
    ok("KB4 is half: software 1.5 against hardware 3 holds, software 1.51 misses", only({ software: { gaps: { "13": G([1.5]), "50": G([1]) } } }, "KB4", true) && only({ software: { gaps: { "13": G([1.51]), "50": G([1]) } } }, "KB4", false));
    ok("KB5 misses when the plane drawn later does not win at offset 0 on one launch", only({ hardware: { planes: PL(8).map((p) => (p.d === 0 ? { ...p, misordered: 999 } : p)) } }, "KB5", false));
    ok("KB6 is at most 2 quanta: software zero from 2 holds, from 4 misses", only({ software: { planes: PL(2) } }, "KB6", true) && only({ software: { planes: PL(4) } }, "KB6", false));
    ok("KB7 needs hardware at least 4 and at least twice the software's: 4 against 2 holds, 2 against 1 misses (too small), 4 against 4 misses (not twice)", only({ software: { planes: PL(2) }, hardware: { planes: PL(4) } }, "KB7", true) && only({ hardware: { planes: PL(2) } }, "KB7", false) && heldOf(FL.factorRows(mkFactor({ software: { planes: PL(4) }, hardware: { planes: PL(4) } }))).KB7 === false);
    const ex = (n) => [launch("vulkan", { ladder: { "13": { differ: n, covered: 1 }, "50": { differ: 1, covered: 1 } } })];
    ok("KB8 is a factor of 2 either way: 1356 and 339 hold, 1357 and 338 miss (against 678), and with no extra backend it is NOT READ", only({ extra: ex(1356) }, "KB8", true) && only({ extra: ex(339) }, "KB8", true) && only({ extra: ex(1357) }, "KB8", false) && only({ extra: ex(338) }, "KB8", false) && heldOf(FL.factorRows(mkFactor({ extra: [] }))).KB8 === null);
    const hw = (n) => ({ hardware: { ladder: { "13": { differ: n, covered: 1 }, "50": { differ: 1, covered: 1 } } }, extra: [] });
    ok("KB9 is 8 to 14 times: 496 and 868 hold against 62, 495 and 869 miss", [[496, true], [868, true], [495, false], [869, false]].every(([n, v]) => heldOf(FL.factorRows(mkFactor(hw(n)))).KB9 === v));
    ok("with no changed pixel on hardware at k = 13 and 50, KB2 and KB3 are NOT READ", (() => { const h = heldOf(FL.factorRows(mkFactor({ hardware: { gaps: { "13": G([]), "50": G([]) } } }))); return h.KB2 === null && h.KB3 === null && h.KB4 === null; })());
    ok("factorWords says the offsets and the ratio, and gives up when the tie rule fails", /8 ON THE GPU|8 QUANTA/.test(FL.factorWords(base, mkFactor())) && /TIE RULE/.test(FL.factorWords(FL.factorRows(mkFactor({ hardware: { planes: PL(8).map((p) => (p.d === 0 ? { ...p, misordered: 0 } : p)) } })), mkFactor())));
    ok("KA1 needs all twelve samples (eleven is a miss, not a pass), and a read with no software count at k = 13 gives KB9 NOT READ (null), not held", heldOf(FL.visRows({ samples: mkSamples().slice(0, 11), switches: mkSwitches() })).KA1 === false && heldOf(FL.factorRows(mkFactor({ software: { ladder: { "13": { differ: 0, covered: 896000 }, "50": { differ: 0, covered: 896000 } } } }))).KB9 === null);
}

// ============================================================================================================================================
console.log("\n2. ARM C, THE PURE HALF: the camera, the projection, the scene raster, the shader");
const J = demoVoxels(THREE, voxelizeObject, 24), ST = stackFromVoxels(J);
{
    const tiny = { dims: [4, 3, 4], voxels: [] };
    for (let x = 0; x < 4; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 4; z++) if ((x + y + z) % 3) tiny.voxels.push([x, y, z, 10 + x * 40, 20 + y * 60, 30 + z * 50, 0]);
    const ts = stackFromVoxels(tiny), cam = perspCamera(ts, { elev: 45, size: 48 }), m = PG.viewProjOf(cam, 1, 200);
    let worst = 0;
    for (const p of [[0, 0, 0], [1.5, 2, -1], [-2, 3, 2], [4, 0, 4]]) { const a = PG.projectWith(m, p, cam), b = projectPoint(cam, p); worst = Math.max(worst, Math.abs(a.px - b.px), Math.abs(a.py - b.py), Math.abs(a.depth - b.depth)); }
    ok("viewProjOf mirrors Round F's projectPoint: pixel and depth agree to 1e-9 at four points", worst < 1e-9, "worst " + worst.toExponential(2));
    const nz = (z) => PG.projectWith(m, [0, 0, 0].map((_, i) => cam.pos[i] + cam.fwd[i] * z), cam).ndcZ;
    ok("the clip depth runs from -1 at the near plane to +1 at the far plane and grows with distance", Math.abs(nz(1) + 1) < 1e-9 && Math.abs(nz(200) - 1) < 1e-9 && nz(10) < nz(20));
    let threw = false; try { PG.viewProjOf(cam, 5, 5); } catch { threw = true; }
    ok("near must be below far, and above 0", threw);
    const wide = PG.cameraAt({ target: [0, 5, 0], distance: 50, elev: 45, fovDeg: 35, width: 160, height: 90 }), mw = PG.viewProjOf(wide, 1, 300);
    const c = PG.projectWith(mw, wide.target, wide);
    ok("a 16:9 camera puts its own target at the middle of the frame ((79.5, 44.5) with pixel centres at +0.5)", Math.abs(c.px - 79.5) < 1e-9 && Math.abs(c.py - 44.5) < 1e-9);
    const side = PG.projectWith(mw, [wide.target[0] + 10, wide.target[1], wide.target[2]], wide), r = PG.rayOf(wide, side.px, side.py), toT = [wide.target[0] + 10 - wide.pos[0], wide.target[1] - wide.pos[1], wide.target[2] - wide.pos[2]];
    const cross = [r.d[1] * toT[2] - r.d[2] * toT[1], r.d[2] * toT[0] - r.d[0] * toT[2], r.d[0] * toT[1] - r.d[1] * toT[0]];
    ok("the ray through a point's projected pixel passes through the point (the aspect is carried into rayOf as it is into the matrix)", Math.hypot(...cross) / Math.hypot(...toT) / Math.hypot(...r.d) < 1e-9);
    const objs = [{ x: 0, z: 0, yaw: 0 }, { x: 10, z: 0, yaw: 0 }, { x: 0, z: 8, yaw: 0 }], fc = PG.framingCamera(ts, objs, { width: 160, height: 90 }), mm = PG.viewProjOf(fc, 0.5, 1e6);
    const inFrame = (d, camx) => objs.every((o) => [0, ts.dims[1]].every((y) => { const q = PG.projectWith(PG.viewProjOf(camx, 0.5, 1e6), [o.x, y, o.z], camx); return q.px >= 0 && q.px <= 159 && q.py >= 0 && q.py <= 89; }));
    const nearer = PG.cameraAt({ target: fc.target, distance: fc.distance * 0.97, elev: 45, fovDeg: 35, width: 160, height: 90 });
    ok("framingCamera: every object's ground point and top are inside the frame, and 3 percent nearer they are not", inFrame(0, fc) && !inFrame(0, nearer));
    const ten = PG.PERSP_POSES;
    ok("the ten registered poses are elevations 75, 60, 45, 30, 15 at yaws 0 and 45, 256 x 256, fov 35", ten.length === 10 && same(ten.map((p) => p.elev + "/" + p.yaw), ["75/0", "75/45", "60/0", "60/45", "45/0", "45/45", "30/0", "30/45", "15/0", "15/45"]) && PG.PERSP_SIZE === 256 && PG.PERSP_FOV === 35);
    const six = sixOverlapping(26).map((o) => ({ x: o.x, z: o.z })), sc = perspCamera(ts, { elev: 45, size: 64 });
    const a = PG.perspSceneRaster(ts, sc, six.map((o, i) => ({ ...o, yaw: i * 90 }))), b = PG.perspSceneRaster(ts, sc, six.map((o, i) => ({ ...o, yaw: i * 90 })).reverse());
    let d = 0; for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) d++;
    ok("the scene raster of six stacks does not depend on the order of the list when no two hits tie (the CPU half of KC3a)", d === 0 && a.data.some((v, i) => i % 4 === 3 && v === 255));
    const tally = (zNear, zFar) => { const two = PG.perspSceneRaster(ts, sc, [{ x: 0, z: zFar, yaw: 0 }, { x: 0, z: zNear, yaw: 0 }]), near = PG.perspSceneRaster(ts, sc, [{ x: 0, z: zNear, yaw: 0 }]), far = PG.perspSceneRaster(ts, sc, [{ x: 0, z: zFar, yaw: 0 }]); let both = 0, fromNear = 0, fromFar = 0, other = 0; const eq = (a, b, i) => a.data[i] === b.data[i] && a.data[i + 1] === b.data[i + 1] && a.data[i + 2] === b.data[i + 2]; for (let i = 0; i < two.data.length; i += 4) if (near.data[i + 3] && far.data[i + 3]) { both++; const n = eq(two, near, i), f = eq(two, far, i); if (n && !f) fromNear++; else if (f && !n) fromFar++; else if (!n && !f) other++; } return { both, fromNear, fromFar, other }; };
    const t1 = tally(5, 0), t2 = tally(0, -5), t3 = tally(5, 0);
    ok("the scene raster with two stacks whose footprints do not overlap (5 apart, 4 wide) is a z-buffer: wherever a ray passes through both, the one nearer the camera (larger z at this camera) is the colour shown, and nothing else is, with the pair in either place", t1.both > 5 && t1.fromNear === t1.both && t2.both > 5 && t2.fromNear === t2.both && t1.other === 0 && same(t1, t3), JSON.stringify([t1, t2]));
    ok("the vertex shader multiplies by uViewProj and keeps the oblique shader's turntable; the fragment shader is STACK_FRAG itself", /uniform mat4 uViewProj/.test(PG.PERSP_VERT) && /uViewProj \* vec4\(xp, aSlice\.y, zp, 1\.0\)/.test(PG.PERSP_VERT) && /float xp = aTurn\.x \* d\.x - aTurn\.y \* d\.y \+ aSlice\.z;/.test(PG.PERSP_VERT) && /attribute vec4 aSlice/.test(PG.PERSP_VERT) && PG.PERSP_FRAG.includes("discard"));
    ok("the fragment shader is STACK_FRAG itself, byte for byte (the same text the oblique path runs)", PG.PERSP_FRAG === STACK_FRAG);
    const cl = PG.clipFor(fc, ts, objs), S2 = Math.max(...objs.map((o) => Math.hypot(o.x - fc.target[0], o.z - fc.target[2]))) + Math.hypot(ts.foot[0], ts.foot[1]) / 2 + ts.dims[1], mc = PG.viewProjOf(fc, cl.near, cl.far);
    ok("clipFor: near and far are the camera's distance minus and plus the radius of the sphere holding the objects and the stack's height (hand-worked), unclamped here, and every corner of every stack is between them", fc.distance - S2 > 0.5 && Math.abs(cl.near - (fc.distance - S2)) < 1e-9 && Math.abs(cl.far - (fc.distance + S2)) < 1e-9 && objs.every((o) => [-1, 1].every((a) => [-1, 1].every((b) => [0, ts.dims[1]].every((y) => { const d = PG.projectWith(mc, [o.x + a * ts.foot[0] / 2, y, o.z + b * ts.foot[1] / 2], fc).depth; return d >= cl.near && d <= cl.far; })))));
    const tall = stackFromVoxels({ dims: [4, 40, 4], voxels: Array.from({ length: 640 }, (_, i) => [i % 4, Math.floor(i / 16), Math.floor(i / 4) % 4, 100, 100, 100, 0]) }), tobj = [{ x: 0, z: 0, yaw: 0 }, { x: 10, z: 0, yaw: 0 }], tf = PG.framingCamera(tall, tobj, { width: 160, height: 90 });
    const tallIn = (cam) => tobj.every((o) => [0, tall.dims[1]].every((y) => { const q = PG.projectWith(PG.viewProjOf(cam, 0.5, 1e6), [o.x, y, o.z], cam); return q.px >= 0 && q.px <= 159 && q.py >= 0 && q.py <= 89; }));
    ok("framingCamera on a TALL stack (40 high): the tops, not the feet, are what fix the distance, so every top and every foot is in the frame and 3 percent nearer they are not", tallIn(tf) && !tallIn(PG.cameraAt({ target: tf.target, distance: tf.distance * 0.97, elev: 45, fovDeg: 35, width: 160, height: 90 })));
    const rasterOf = (objects, yaws) => PG.perspSceneRaster(ts, sc, objects, yaws);
    const AB = rasterOf([{ x: 0, z: 0, yaw: 0 }, { x: 0, z: 0, yaw: 90 }]), BA = rasterOf([{ x: 0, z: 0, yaw: 90 }, { x: 0, z: 0, yaw: 0 }]), A0 = rasterOf([{ x: 0, z: 0, yaw: 0 }]), B0 = rasterOf([{ x: 0, z: 0, yaw: 90 }]);
    let tie = 0, tieOk = 0; for (let i = 0; i < AB.data.length; i += 4) { if (AB.data[i] === BA.data[i] && AB.data[i + 1] === BA.data[i + 1] && AB.data[i + 2] === BA.data[i + 2]) continue; tie++; if (AB.data[i] === A0.data[i] && AB.data[i + 1] === A0.data[i + 1] && AB.data[i + 2] === A0.data[i + 2] && BA.data[i] === B0.data[i] && BA.data[i + 1] === B0.data[i + 1] && BA.data[i + 2] === B0.data[i + 2]) tieOk++; }
    ok("a tie in the scene raster goes to the EARLIER object: two stacks on one spot at yaws 0 and 90 differ by list order only where their first hits are at one distance, and there the first of the list shows", tie > 5 && tieOk === tie, tie + " tied pixels, " + tieOk + " won by the earlier object");
    const withYaws = rasterOf([{ x: 0, z: 0 }], [90]), noYaws = rasterOf([{ x: 0, z: 0, yaw: 90 }]);
    ok("the yaws argument of perspSceneRaster replaces each object's own yaw: [90] on a yaw-less object is the yaw-90 raster, and is not the yaw-0 one", same(Array.from(withYaws.data), Array.from(noYaws.data)) && !same(Array.from(withYaws.data), Array.from(A0.data)));
}
{
    const pr = (o) => PG.perspRows(o), full = { kc1: { poses: PG.PERSP_POSES.map((p) => ({ ...p, differ: 0 })) }, kc2: { hardware: PG.PERSP_POSES.map((p) => ({ ...p, differ: 1, covered: 1000 })), software: [{ differ: 3 }] }, kc3: { reversedDiffer: 0, differ: 2, covered: 1000 },
        kc4: [{ stacks: 100, calls: 1, triangles: 2 * 100 * 18, slices: 18 }, { stacks: 1000, calls: 1, triangles: 2 * 1000 * 18, slices: 18 }], kc5: [{ N: 1000, oblique: 1, persp: 1.5 }, { N: 10000, oblique: 2, persp: 3 }], kc7: { gpuMs: 1, cpuMs: 20 } };
    const base = pr(full), h0 = heldOf(base);
    ok("perspRows on a read that meets every bound: KC1 to KC7 all held (KC5 and KC7 sit exactly at their bounds)", base.length === 8 && base.every((r) => r.held === true) && base.filter((r) => r.hard).map((r) => r.id).join() === "KC3a,KC4");
    const one = (patch, id, v) => { const h = heldOf(pr({ ...full, ...patch })); return h[id] === v && Object.entries(h).every(([k, x]) => k === id || x === h0[k] || (id === "KC5" && k === "KC6")); };
    ok("KC1 misses on one differing byte at one pose, and when a pose is missing", one({ kc1: { poses: full.kc1.poses.map((p, i) => (i === 3 ? { ...p, differ: 1 } : p)) } }, "KC1", false) && one({ kc1: { poses: full.kc1.poses.slice(1) } }, "KC1", false));
    ok("KC2 is 0.1 percent exactly at every hardware pose: 1 of 1000 holds, 2 of 1000 at one pose misses", one({ kc2: { ...full.kc2, hardware: full.kc2.hardware.map((p, i) => (i === 9 ? { ...p, differ: 2 } : p)) } }, "KC2", false) && heldOf(pr(full)).KC2 === true);
    ok("KC3a misses on one pixel; KC3b is 0.2 percent exactly (2 of 1000 holds, 3 misses)", one({ kc3: { ...full.kc3, reversedDiffer: 1 } }, "KC3a", false) && one({ kc3: { ...full.kc3, differ: 3 } }, "KC3b", false) && one({ kc3: { ...full.kc3, differ: 2 } }, "KC3b", true));
    ok("KC4 misses with two calls, or one triangle too many", one({ kc4: [{ stacks: 100, calls: 2, triangles: 3600, slices: 18 }, full.kc4[1]] }, "KC4", false) && one({ kc4: [{ stacks: 100, calls: 1, triangles: 3601, slices: 18 }, full.kc4[1]] }, "KC4", false));
    ok("KC5 is 1.5 times at BOTH N: 1.5 and 1.5 hold, 1.51 at N = 10000 misses; KC6 reads the 10000 figure against 16.7 ms", one({ kc5: [full.kc5[0], { N: 10000, oblique: 2, persp: 3.02 }] }, "KC5", false) && one({ kc5: [{ N: 1000, oblique: 1, persp: 1.4 }, { N: 10000, oblique: 20, persp: 16.7 }] }, "KC5", true) && one({ kc5: [full.kc5[0], { N: 10000, oblique: 20, persp: 16.71 }] }, "KC6", false));
    ok("KC7 is 20 times: 20 holds, 19.9 misses", one({ kc7: { gpuMs: 1, cpuMs: 19.9 } }, "KC7", false));
    ok("a piece that was not read is NOT READ (null), not held", pr({}).every((r) => r.held === null) && /BASIC|NOT/.test(PG.perspWords(pr({}))) );
    ok("KC2 and KC3b one over their bounds: 1 of 999 at one pose misses KC2 (0.1001 percent), 1 of 499 misses KC3b (0.2004 percent), and 1 of 1000 and 2 of 1000 still hold", one({ kc2: { ...full.kc2, hardware: full.kc2.hardware.map((p, i) => (i === 2 ? { ...p, differ: 1, covered: 999 } : p)) } }, "KC2", false) && one({ kc3: { ...full.kc3, differ: 1, covered: 499 } }, "KC3b", false) && one({ kc3: { ...full.kc3, differ: 1, covered: 500 } }, "KC3b", true));
    ok("perspWords gives up when KC1 misses, and says what the GPU frame did otherwise", /NOTHING ELSE OF ARM C/.test(PG.perspWords(pr({ kc1: { poses: full.kc1.poses.map((p, i) => (i === 0 ? { ...p, differ: 1 } : p)) } }))) && !/NOTHING ELSE/.test(PG.perspWords(base)) && /MATCHES THE CPU RASTER/.test(PG.perspWords(base)));
}

// ============================================================================================================================================
console.log("\n3. ARM D, THE PURE HALF: the rungs, the backends, the rows");
{
    ok("the new rungs are 50000, 100000 and 200000 above Round F's 30000, nine repeats of blocks of 20 frames after 2 warm-up frames, 18 slices", same(LD.LADDER_N, [50000, 100000, 200000]) && same(LD.ALL_N, [100, 1000, 3000, 10000, 30000, 50000, 100000, 200000]) && LD.REPEATS === 9 && LD.BLOCK_FRAMES === 20 && LD.WARMUP_FRAMES === 2 && LD.SLICES === 18 && ST.slices.length === LD.SLICES);
    ok("the four backends are ANGLE on D3D11 (scored), Vulkan, OpenGL and D3D11 WARP, by --use-angle value d3d11, vulkan, gl, d3d11-warp", same(LD.BACKENDS.map((b) => b.angle), ["d3d11", "vulkan", "gl", "d3d11-warp"]) && LD.BACKENDS.filter((b) => b.scored).length === 1 && LD.BACKENDS[0].scored);
    ok("Round F's slope: 9.5, 18.4 and 36.3 ms at 50000, 100000 and 200000 (13.9), and 5.955 at 30000", Math.abs(LD.extrapolateF(50000) - 9.52) < 0.05 && Math.abs(LD.extrapolateF(100000) - 18.45) < 0.05 && Math.abs(LD.extrapolateF(200000) - 36.3) < 0.1 && LD.extrapolateF(30000) === 5.955);
    ok("hardwareRenderers lists the non-software strings once each, in order", same(LD.hardwareRenderers([{ renderer: "a", software: false }, { renderer: "a", software: false }, { renderer: "b", software: true }, { renderer: "c", software: false }, null, { software: false }]), ["a", "c"]));
    const cell = (N, ms, ov = {}) => ({ calls: 1, triangles: 2 * N * 18, stacks: N, median: ms, min: ms * 0.9, max: ms * 1.1, ...ov });
    const mk = (ov = {}) => ({ hardware: { slices: 18, F: { 50000: cell(50000, 16.7), 100000: cell(100000, 33.3), 200000: cell(200000, 66.7), ...ov.F }, V: { 50000: cell(50000, 1), 100000: cell(100000, 2), 200000: cell(200000, 16.7), ...ov.V } },
        launches: [{ name: "d3d11", renderer: "gtx", software: false, scored: true, F30000: 6 }, { name: "vulkan", renderer: "gtx-vk", software: false, scored: false, F30000: 12 }, ...(ov.launches || [])], d3d11F30000: 6 });
    const base = LD.ladderRows(mk()), h0 = heldOf(base);
    ok("ladderRows on a read that meets every bound: KD1 to KD8 all held (KD8 sits exactly at twice, KD2 to KD5 exactly on their frame-time bounds, KD6 exactly at 1.5 with max 1.1 / min 0.9 = 1.22)", base.length === 8 && base.every((r) => r.held === true) && base.filter((r) => r.hard).map((r) => r.id).join() === "KD1");
    const one = (ov, id, v) => { const h = heldOf(LD.ladderRows(mk(ov))); return h[id] === v && Object.entries(h).every(([k, x]) => k === id || x === h0[k]); };
    ok("KD1 misses on a second call, a wrong triangle count, or 17 slices", one({ F: { 100000: cell(100000, 33.3, { calls: 2 }) } }, "KD1", false) && one({ V: { 200000: cell(200000, 16.7, { triangles: 1 }) } }, "KD1", false) && heldOf(LD.ladderRows({ ...mk(), hardware: { ...mk().hardware, slices: 17 } })).KD1 === false);
    ok("KD2 to KD5 are frame-time bounds: 16.7, 16.7, 33.3, 66.7 hold and a hair over misses", one({ V: { 200000: cell(200000, 16.71) } }, "KD2", false) && one({ F: { 50000: cell(50000, 16.71) } }, "KD3", false) && one({ F: { 100000: cell(100000, 33.31) } }, "KD4", false) && one({ F: { 200000: cell(200000, 66.71) } }, "KD5", false));
    ok("KD6 is 1.5 times: max 1.5 min holds, a hair over misses", one({ F: { 100000: cell(100000, 30, { min: 20, max: 30 }) } }, "KD6", true) && one({ F: { 100000: cell(100000, 30, { min: 20, max: 30.01 }) } }, "KD6", false));
    ok("KD7 needs two distinct non-software strings: the same card twice by one string is one", one({ launches: [] }, "KD7", true) && heldOf(LD.ladderRows({ ...mk(), launches: [{ renderer: "gtx", software: false, scored: true }, { renderer: "gtx", software: false }] })).KD7 === false);
    ok("KD8 is twice the D3D11 rung either way: 12 holds, 12.01 misses, 3 holds, 2.99 misses, and with no extra backend it is NOT READ", heldOf(LD.ladderRows({ ...mk(), launches: [{ name: "v", renderer: "x", software: false, F30000: 12.01 }] })).KD8 === false && heldOf(LD.ladderRows({ ...mk(), launches: [{ name: "v", renderer: "x", software: false, F30000: 3 }] })).KD8 === true && heldOf(LD.ladderRows({ ...mk(), launches: [{ name: "v", renderer: "x", software: false, F30000: 2.99 }] })).KD8 === false && heldOf(LD.ladderRows({ ...mk(), launches: [{ name: "d3d11", renderer: "gtx", software: false, scored: true, F30000: 6 }] })).KD8 === null);
    ok("a missing arm is NOT READ and the words say what was drawn", LD.ladderRows({}).every((r) => r.held === null || r.id === "KD7") && /ARM F COSTS/.test(LD.ladderWords(base, mk())));
    ok("Round F's slope to the digit: 1.13 ms at 3000 and 5.955 at 30000 are on the line, and 50000 is 5.955 + 4.825 x 20000 / 27000", Math.abs(LD.extrapolateF(3000) - 1.13) < 1e-9 && Math.abs(LD.extrapolateF(50000) - (5.955 + (4.825 * 20000) / 27000)) < 1e-9 && LD.ROUND_F.F3000 === 1.13 && LD.ROUND_F.F30000 === 5.955);
    const words = (ov) => LD.ladderWords(LD.ladderRows(mk(ov)), mk(ov));
    ok("ladderWords: a draw that is not one call with the registered triangles says nothing else can be read; all three frame times in bounds says INSIDE; one out of bound (KD5, alone) says OUTSIDE", /DID NOT COME OUT AS ONE CALL/.test(words({ F: { 100000: cell(100000, 33.3, { calls: 2 }) } })) && /INSIDE THEIR REGISTERED/.test(words({})) && /OUTSIDE ITS REGISTERED/.test(words({ F: { 200000: cell(200000, 66.71) } })) && !/DID NOT COME OUT/.test(words({})));
}

// ============================================================================================================================================
console.log("\n4. ARM E, THE PURE HALF: the table, the merged atlas, the instanced geometry, the oblique matrix");
const MODELS = TB.buildModels(THREE, voxelizeObject);
{
    ok("the table's registered constants: 1280 x 720, V5, 60 objects (12 bumpers, 48 posts), the playfield 560 x 300 texels, the frame origin (80, 60)", same(TB.TABLE, { width: 1280, height: 720, view: "V5", length: 560, depth: 300, ox: 80, oy: 60, bumpers: 12, posts: 48, objects: 60 }) && same(TB.TABLE_FRAME, { width: 1280, height: 720, ox: 80, oy: 60 }) && TB.TABLE.bumpers + TB.TABLE.posts === 60);
    const L = TB.layoutOf(60), count = (k) => L.filter((o) => o.kind === k).length;
    ok("the table layout is 60 objects: 12 bumpers and 48 posts, every yaw 0, every one inside the playfield rectangle (0..560 x 0..300)", L.length === 60 && count("bumper") === 12 && count("post") === 48 && L.every((o) => o.yaw === 0 && o.x >= 0 && o.x <= TB.TABLE.length && o.z >= 0 && o.z <= TB.TABLE.depth));
    ok("no two objects of the table stand on the same spot", new Set(L.map((o) => o.x.toFixed(3) + "," + o.z.toFixed(3))).size === 60);
    const C = TB.layoutOf(6000), cb = C.filter((o) => o.kind === "bumper").length;
    ok("the crowd of 6000: one bumper in five (1200), the rest posts, every yaw 0, every one inside the playfield rectangle, and N = 61 is a crowd and not the table", C.length === 6000 && cb === 1200 && C.every((o) => o.yaw === 0 && o.x > 0 && o.x < 560 && o.z > 0 && o.z < 300) && TB.layoutOf(61).length === 61 && TB.layoutOf(61)[0].kind === "bumper");
    const frameOk = L.every((o) => { const sx = 2 * o.x + TB.TABLE.ox, sy = 2 * o.z + TB.TABLE.oy; return sx - 16 >= 0 && sx + 16 <= 1280 && sy - 60 >= 0 && sy + 30 <= 720; });
    ok("every object of the table sits inside the 1280 x 720 frame at V5 with room for its own size (about 16 texels wide and 24 tall) and the frame origin (80, 60)", frameOk);
    ok("the models are voxelised at one voxel per unit: the bumper 16 x 24 x 16 with 24 slices, the post padded to the same 16 x 16 footprint with 10 slices, both voxel sizes 1", MODELS[0].json.dims.join("x") === "16x24x16" && MODELS[0].stack.slices.length === 24 && MODELS[1].json.dims.join("x") === "16x10x16" && MODELS[1].stack.slices.length === 10 && MODELS.every((m) => Math.abs(m.voxelSize - 1) < 1e-9) && same(MODELS[1].pad, [5, 5]));
    let threw = false; try { TB.padTo(MODELS[0].json, 10, 10); } catch { threw = true; }
    ok("padTo only grows, and centres the voxels: the post's voxels moved by 5 in x and z", threw && MODELS[1].json.voxels.every((v) => v[0] >= 5 && v[0] <= 10 && v[2] >= 5 && v[2] <= 10));
    ok("the voxel counts of the two models as built, FILLED (3580 and 360; numbers I read off the build while writing it, not registered): a hollow build would carry fewer", MODELS[0].json.voxels.length === 3580 && MODELS[1].json.voxels.length === 360);
    const odd = TB.padTo({ dims: [5, 2, 5], voxels: [[0, 0, 0, 1, 2, 3, 0]] }, 8, 8);
    ok("padTo puts the extra row on the far side: 5 into 8 moves a voxel by floor(3 / 2) = 1, not 2, and records the move", same(odd.voxels[0].slice(0, 3), [1, 0, 1]) && same(odd.pad, [1, 1]) && same(odd.dims, [8, 2, 8]));
    const M = TB.mergeStacks(MODELS.map((m) => m.stack));
    ok("mergeStacks: 34 tiles (24 + 10), the slices of the bumper then of the post with their model index, tile numbers continuing, foot 16 x 16, first indices 0 and 24", M.tiles === 34 && M.slices.length === 34 && same(M.first, [0, 24]) && same(M.counts, [24, 10]) && M.slices.slice(0, 24).every((s) => s.model === 0 && s.tile < 24) && M.slices.slice(24).every((s) => s.model === 1 && s.tile >= 24 && s.tile < 34) && same(M.foot, [16, 16]));
    const tileOf = (st, t) => { const a = st.atlas, [FX, FZ] = st.foot, tc = t % a.cols, tr = Math.floor(t / a.cols), out = []; for (let z = 0; z < FZ; z++) for (let x = 0; x < FX; x++) { const o = ((tr * FZ + z) * a.width + tc * FX + x) * 4; out.push(a.data[o], a.data[o + 1], a.data[o + 2], a.data[o + 3]); } return out.join(","); };
    ok("every tile of the merged atlas is the source tile, byte for byte (the bumper's 24 and the post's 10)", MODELS.every((m, mi) => { const base = M.first[mi] === 0 ? 0 : M.slices[M.first[mi]].tile - m.stack.slices[0].tile; return m.stack.slices.every((sl, i) => tileOf(M, M.slices[M.first[mi] + i].tile) === tileOf(m.stack, sl.tile)) && base >= 0; }));
    ok("the merged stack's top and bottom cover both models (23, 0), so the frozen depthRange can take it", M.top === 23 && M.bottom === 0 && M.texels === MODELS[0].stack.texels + MODELS[1].stack.texels);
    let threw2 = false; try { TB.mergeStacks([MODELS[0].stack, stackFromVoxels({ dims: [4, 4, 4], voxels: [[0, 0, 0, 1, 2, 3, 0]] })]); } catch { threw2 = true; }
    ok("mergeStacks refuses stacks of different footprints", threw2);
    const L60 = TB.layoutOf(60), G60 = TB.tableGeometry(THREE, M, L60, quarterTurn);
    ok("tableGeometry: one instance per (object, slice of its own model): 12 x 24 + 48 x 10 = 768 for the table, attributes aSlice (4) and aTurn (2), every aSlice tile in the object's own model's range", G60.instanceCount === 768 && G60.getAttribute("aSlice").count === 768 && G60.getAttribute("aTurn").count === 768 && (() => { const a = G60.getAttribute("aSlice"); let i = 0; for (const o of L60) { const mi = TB.KINDS.indexOf(o.kind); for (let k = 0; k < M.counts[mi]; k++, i++) { const t = a.array[i * 4]; if (mi === 0 ? t >= 24 : t < 24) return false; } } return true; })());
    const sa0 = G60.getAttribute("aSlice").array;
    ok("tableGeometry's first instance is the first object's first slice, at ITS world x and z (aSlice = tile, y, x, z)", sa0[2] === L60[0].x && sa0[3] === L60[0].z && sa0[1] === M.slices[M.first[0]].y && sa0[0] === M.slices[M.first[0]].tile);
    const sub2 = stackFromVoxels(MODELS[0].json, { sub: 2 }), M2 = TB.mergeStacks([sub2, MODELS[1].stack]);
    ok("a merge of a two-slices-a-layer stack counts SLICES, not tiles: 48 slices on 24 tiles, then the post's 10", sub2.slices.length === 48 && sub2.tiles === 24 && same(M2.counts, [48, 10]) && M2.tiles === 34 && M2.slices.length === 58 && same(M2.first, [0, 48]));
    const G6k = TB.tableGeometry(THREE, M, TB.layoutOf(6000), quarterTurn);
    ok("the crowd of 6000 is 1200 x 24 + 4800 x 10 = 76800 instances, 153600 triangles, in ONE geometry", G6k.instanceCount === 76800 && 2 * G6k.instanceCount === 153600);
    const frame = TB.TABLE_FRAME, view = VIEWS.V5, range = TB.rangeOf(MODELS.map((m) => m.stack), L60, view, frame), Mx = TB.obliqueMatrix(view, frame, range);
    let worst = 0;
    for (const p of [[100, 10, 50], [0, 0, 0], [300, 23, 150], [560, 5, 300]]) {
        const n = TB.applyMatrix(Mx, p), sx = view.k * p[0] + frame.ox, sy = view.k * (view.tilt * p[2] - view.lift * p[1]) + frame.oy, close = view.tilt * p[1] + view.lift * p[2], t = (close - range.min) / (range.max - range.min);
        worst = Math.max(worst, Math.abs(n[0] - (sx / 1280 * 2 - 1)), Math.abs(n[1] - (1 - sy / 720 * 2)), Math.abs(n[2] - (1 - 2 * t)));
    }
    ok("obliqueMatrix does what STACK_VERT does: ndc x, y and z at four points agree to 1e-12", worst < 1e-12, "worst " + worst.toExponential(2));
    ok("a nearer point (more closeness) has the smaller ndc z, so LessEqual depth keeps it", TB.applyMatrix(Mx, [100, 0, 100])[2] < TB.applyMatrix(Mx, [100, 0, 50])[2] && TB.applyMatrix(Mx, [100, 10, 50])[2] < TB.applyMatrix(Mx, [100, 0, 50])[2]);
    const ra = TB.rangeOf(MODELS.map((m) => m.stack), L60, view, frame);
    ok("rangeOf is the union of each model's own depth range over its objects (it contains both), and the table's range is inside 0..400", ra.min < ra.max && ra.min > -10 && ra.max < 400);
    const rb = depthRange(MODELS[0].stack, view, L60.filter((o) => o.kind === "bumper"), frame), rp = depthRange(MODELS[1].stack, view, L60.filter((o) => o.kind === "post"), frame);
    ok("rangeOf is exactly the smaller min and the larger max of the two models' own ranges, and the two ranges differ at both ends (so a wrong union shows)", ra.min === Math.min(rb.min, rp.min) && ra.max === Math.max(rb.max, rp.max) && rb.min !== rp.min && rb.max !== rp.max, JSON.stringify({ rb, rp, ra }));
    const a = new Uint8Array(16), b = new Uint8Array(16); a[3] = 255; a[7] = 255; b[7] = 255; b[11] = 255;
    const faint = new Uint8Array(8); faint[3] = 100; const solid = new Uint8Array(8); solid[3] = 255;
    ok("maskIoU counts any non-zero alpha as covered (alpha 100 against 255 at one pixel is the same mask)", TB.maskIoU(faint, solid).iou === 1 && TB.maskIoU(faint, new Uint8Array(8)).inter === 0 && TB.maskIoU(faint, new Uint8Array(8)).union === 1);
    ok("maskIoU: masks of 2 and 2 pixels sharing 1 give inter 1, union 3; two empty masks give 1", TB.maskIoU(a, b).inter === 1 && TB.maskIoU(a, b).union === 3 && Math.abs(TB.maskIoU(a, b).iou - 1 / 3) < 1e-12 && TB.maskIoU(new Uint8Array(8), new Uint8Array(8)).iou === 1);
    const tris = MODELS.map((m) => TB.triangleCount(m.group));
    ok("triangle counts of the two groups: 680 for the bumper (base 24 segments, stem 16, a 20 x 14 sphere) and 64 for the post", same(tris, [680, 64]), tris.join(", "));
    const crowd6k = TB.layoutOf(6000), nBump = crowd6k.filter((o) => o.kind === "bumper").length, nPost = crowd6k.filter((o) => o.kind === "post").length;
    const meshTri6k = nBump * tris[0] + nPost * tris[1], stackTri6k = 2 * G6k.instanceCount;
    ok("so a crowd of 6000 (1200 bumpers, 4800 posts, read from the layout) draws 1123200 mesh triangles against 153600 stack triangles (a seventh), under the quarter KE5 asks", nBump === 1200 && nPost === 4800 && meshTri6k === 1123200 && stackTri6k === 153600 && 4 * stackTri6k <= meshTri6k, `mesh ${meshTri6k}, stack ${stackTri6k}`);
    const tr = (ov) => TB.tableRows({ ke1: { ready: true, error: null, calls: 1, stacks: 60 }, iou: { iou: 0.9, inter: 9, union: 10 }, t60: { stackMs: 1, meshMs: 1 }, t6000: { stackMs: 2, meshMs: 4, stackTriangles: 100, meshTriangles: 400 }, ...ov });
    const base = tr({}), h0 = heldOf(base);
    ok("tableRows on a read that meets every bound: KE1 to KE6 all held (KE3 at equal, KE4 at half, KE5 at a quarter, KE2 at 0.90)", base.length === 6 && base.every((r) => r.held === true) && base[0].hard === true);
    const one = (patch, id, v) => { const h = heldOf(tr(patch)); return h[id] === v && Object.entries(h).every(([k, x]) => k === id || x === h0[k]); };
    ok("KE1 misses on a page error, a missing ready flag, or two calls", one({ ke1: { ready: true, error: "x", calls: 1, stacks: 60 } }, "KE1", false) && one({ ke1: { ready: false, error: null, calls: 1, stacks: 60 } }, "KE1", false) && one({ ke1: { ready: true, error: null, calls: 2, stacks: 60 } }, "KE1", false));
    ok("KE2 misses at 0.8999, KE3 misses when the stack path is slower by a hair, KE4 at a hair over half, KE5 at a hair over a quarter, KE6 at 16.71 ms", one({ iou: { iou: 0.8999, inter: 1, union: 2 } }, "KE2", false) && one({ t60: { stackMs: 1.001, meshMs: 1 } }, "KE3", false) && one({ t6000: { stackMs: 2.001, meshMs: 4, stackTriangles: 100, meshTriangles: 400 } }, "KE4", false) && one({ t6000: { stackMs: 2, meshMs: 4, stackTriangles: 101, meshTriangles: 400 } }, "KE5", false) && one({ t6000: { stackMs: 16.71, meshMs: 40, stackTriangles: 100, meshTriangles: 400 } }, "KE6", false));
    ok("a piece not read is NOT READ", tr({ ke1: null, iou: null, t60: null, t6000: null }).every((r) => r.held === null));
    ok("tableWords gives up when the page does not load, and otherwise reads the overlap and the speed", /DOES NOT LOAD/.test(TB.tableWords(tr({ ke1: { ready: false, error: "x", calls: 1, stacks: 60 } }))) && !/DOES NOT LOAD/.test(TB.tableWords(base)) && /OVERLAP/.test(TB.tableWords(base)));
}

// ============================================================================================================================================
console.log("\n5. ARM F, THE PURE HALF: the wall model, the reading code on a small wall, the rows at their bounds");
{
    const w = WL.wallModel(6, 4);
    ok("wallModel(6, 4): dims 6 x 4 x 1, 24 voxels, every one at z 0 with the one colour; the registered wall is 24 x 24 x 1 (576 voxels)", same(w.dims, [6, 4, 1]) && w.voxels.length === 24 && w.voxels.every((v) => v[2] === 0 && v[3] === 200 && v[4] === 160 && v[5] === 60 && v[6] === 0) && WL.wallModel().voxels.length === 576 && same(WL.wallModel().dims, [24, 24, 1]));
    let threw = false; try { WL.wallModel(0, 3); } catch { threw = true; }
    ok("a wall needs at least one voxel each way", threw);
    ok("leanLoss is the theory of 13.7: 0 up to lean 1, 0.5 at lean 2, 2/3 at lean 3", WL.leanLoss(0) === 0 && WL.leanLoss(0.5) === 0 && WL.leanLoss(1) === 0 && WL.leanLoss(2) === 0.5 && Math.abs(WL.leanLoss(3) - 2 / 3) < 1e-12);
    ok("the registered views are TOP, V3, V1, V4 (leans 0, 0.5, 1, 2) and the yaws across 0, along 90, diagonal 45", same(WL.WALL_VIEWS.map((n) => [n, VIEWS[n].lift / VIEWS[n].tilt]), [["TOP", 0], ["V3", 0.5], ["V1", 1], ["V4", 2]]) && WL.WALL_YAWS.across === 0 && WL.WALL_YAWS.along === 90 && WL.WALL_YAWS.diagonal === 45);
    const W = WL.measureWall(w);
    ok("measureWall: 12 reads at one slice (four views, three yaws) and 2 at two slices, with the slice counts of the model (4 and 8)", W.reads.length === 14 && W.reads.filter((r) => r.sub === 1).length === 12 && W.reads.filter((r) => r.sub === 2).length === 2 && W.slices1 === 4 && W.slices2 === 8 && WL.pick(W, "V4", 0, 2) !== null && WL.pick(W, "V4", 45, 2) === null);
    const l2 = WL.lean2Colour(w), a2 = WL.pick(W, "V4", 0), n2 = WL.pick(W, "V4", 90);
    ok("lean2Colour is the V4, yaw 0, one-slice read: the same covered and missed counts as measureWall's, and not the yaw 90 read's (the 6 x 4 wall is not square)", l2.covered === a2.covered && l2.miss === a2.miss && l2.both === a2.both && l2.miss !== n2.miss && a2.miss > 0);
    const gr = gridOf(w), st1 = stackFromVoxels(w), st2 = stackFromVoxels(w, { sub: 2 }), fr = frameFor(st1, VIEWS.V4), g2 = gapReport(cpuRaster(st2, VIEWS.V4, [{ x: 0, z: 0, yaw: 0 }], fr), voxelRaster(gr, VIEWS.V4, 0, fr)), r2 = WL.pick(W, "V4", 0, 2);
    ok("a two-slices-a-layer read is drawn in the frame of the ONE-slice stack (recomputed here by hand; the two stacks' frames differ at V4, so a frame taken from the two-slice stack would read another number)", r2.miss === g2.miss && r2.covered === g2.covered && r2.extra === g2.extra && JSON.stringify(fr) !== JSON.stringify(frameFor(st2, VIEWS.V4)));
    const t = WL.pick(W, "TOP", 0);
    ok("a wall seen from straight above is exact: 0 missed, 0 extra, 0 colours (the G1 of the wall, on a fixture)", t.miss === 0 && t.extra === 0 && t.colour === 0 && t.covered > 0);
    ok("every read has covered > 0, miss + both = covered, and the fractions are miss / covered and colour / both", W.reads.every((r) => r.covered > 0 && r.miss + r.both === r.covered && Math.abs(r.missFraction - r.miss / r.covered) < 1e-12 && Math.abs(r.colourFraction - (r.both ? r.colour / r.both : 0)) < 1e-12));
    const h = (m) => ({ MS: { colourFraction: m[0], colour: 1, both: 1, missFraction: 0 }, MB: { colourFraction: m[1], colour: 0, both: 1, missFraction: 0 } });
    const fakeW = (over) => ({ reads: WL.WALL_VIEWS.flatMap((v) => [0, 45, 90].map((yaw) => ({ view: v, lean: VIEWS[v].lift / VIEWS[v].tilt, yaw, sub: 1, covered: 1000, miss: 0, extra: 0, colour: 0, both: 1000, missFraction: 0, colourFraction: 0 }))).concat([0, 90].map((yaw) => ({ view: "V4", lean: 2, yaw, sub: 2, covered: 1000, miss: 0, extra: 0, colour: 0, both: 1000, missFraction: 0, colourFraction: 0 }))).map((r) => (over(r) || r)) });
    const mkW = (m) => fakeW((r) => (r.view === "V4" && r.yaw === 0 && r.sub === 1 ? { ...r, miss: m.v4a * 1000, missFraction: m.v4a } : r.view === "V1" && r.yaw === 0 ? { ...r, miss: m.v1a * 1000, missFraction: m.v1a } : r.view === "V3" && r.yaw === 0 ? { ...r, miss: m.v3a * 1000, missFraction: m.v3a } : r.view === "V4" && r.yaw === 90 && r.sub === 1 ? { ...r, miss: m.v4n * 1000, missFraction: m.v4n } : r.view === "V4" && r.yaw === 0 && r.sub === 2 ? { ...r, miss: m.s2 } : null));
    const good = { v4a: 0.5, v1a: 0.02, v3a: 0, v4n: 0.1, s2: 100 }, base = WL.wallRows(mkW(good), h([0.2, 0.1])), h0 = heldOf(base);
    ok("wallRows on a wall that meets every bound: KF1 to KF7 all held (KF5 at 10 percent, KF6 at exactly a fifth)", base.length === 7 && base.every((r) => r.held === true) && base[0].hard === true && base.slice(1).every((r) => !r.hard));
    const DEP = { v4a: ["KF2", "KF4", "KF6"], v1a: ["KF3", "KF4"], v3a: ["KF4"], v4n: ["KF5"], s2: ["KF6"] };
    const one = (m, c, id, v) => { const x = heldOf(WL.wallRows(mkW({ ...good, ...m }), h(c || [0.2, 0.1]))), moved = new Set(Object.keys(m).flatMap((k) => DEP[k] || [])); return x[id] === v && Object.entries(x).every(([k, y]) => k === id || y === h0[k] || moved.has(k)); };
    ok("KF2 is 30 percent: 0.30 holds, 0.2999 misses", one({ v4a: 0.3 }, null, "KF2", true) && one({ v4a: 0.2999 }, null, "KF2", false));
    ok("KF3 is 5 percent: 0.05 holds, 0.0501 misses", one({ v1a: 0.05 }, null, "KF3", true) && one({ v1a: 0.0501 }, null, "KF3", false));
    ok("KF4 is within 0.1 of max(0, 1 - 1/lean) at lean 0.5, 1 and 2: 0.1 off at lean 2 holds, 0.1001 off misses; 0.1 at lean 0.5 holds, 0.11 misses", one({ v4a: 0.6 }, null, "KF4", true) && one({ v4a: 0.6001 }, null, "KF4", false) && one({ v3a: 0.1 }, null, "KF4", true) && one({ v3a: 0.11 }, null, "KF4", false));
    ok("KF5 is 10 percent along the ray: 0.10 holds, 0.1001 misses", one({ v4n: 0.1 }, null, "KF5", true) && one({ v4n: 0.1001 }, null, "KF5", false));
    ok("KF6 is a fifth: 100 of 500 holds, 101 misses; a one-slice figure of 0 holds it trivially and the detail says so", one({ s2: 101 }, null, "KF6", false) && /trivially/.test(WL.wallRows(mkW({ ...good, v4a: 0, s2: 0 }), h([0.2, 0.1]))[5].detail));
    ok("KF7 is strictly higher: 0.2 against 0.1 holds, equal misses", one({}, [0.2, 0.1], "KF7", true) && one({}, [0.1, 0.1], "KF7", false) && one({}, [0.05, 0.1], "KF7", false));
    const bad1 = WL.wallRows(fakeW((r) => (r.view === "TOP" && r.yaw === 90 ? { ...r, colour: 1 } : null)), h([0.2, 0.1]));
    const bad2 = WL.wallRows(fakeW((r) => (r.view === "TOP" && r.yaw === 0 ? { ...r, covered: 99, both: 99 } : null)), h([0.2, 0.1])), bad3 = WL.wallRows(fakeW((r) => (r.view === "TOP" && r.yaw === 0 ? { ...r, extra: 1 } : null)), h([0.2, 0.1])), bad4 = WL.wallRows(fakeW((r) => (r.view === "TOP" && r.yaw === 0 ? { ...r, miss: 1 } : null)), h([0.2, 0.1]));
    ok("KF1 needs at least 100 covered pixels at each yaw (99 is a miss: a wall barely there proves nothing), and no extra pixel (one extra is a miss), and no missed pixel", bad2[0].held === false && bad3[0].held === false && bad4[0].held === false);
    ok("KF1 misses on one colour difference at lean 0 (yaw 90), and the words give up on it", bad1[0].held === false && /BASIC ROW/.test(WL.wallWords(bad1, mkW(good), h([0.2, 0.1]))));
    ok("wallWords reads the three losses, the formula, the two-slice cut and the shell", /50\.00 PERCENT/.test(WL.wallWords(base, mkW(good), h([0.2, 0.1]))) && /SHELL/.test(WL.wallWords(base, mkW(good), h([0.2, 0.1]))));
    const smallBlock = { dims: [4, 4, 4], voxels: [] }; for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) smallBlock.voxels.push([x, y, z, 90, 120, 150, 0]);
    const lc = WL.lean2Colour(smallBlock);
    ok("lean2Colour of a small block (4 x 4 x 4, NOT the registered one) reads covered pixels and a colour fraction that is colour / both", lc.covered > 0 && Math.abs(lc.colourFraction - (lc.both ? lc.colour / lc.both : 0)) < 1e-12);
}

// ============================================================================================================================================
console.log("\n6. ARM G, THE PURE HALF: the stand-ins at small sizes, the readings, the rows at their bounds");
{
    const vs = (id, size) => VX.voxelise(THREE, voxelizeObject, id, size);
    const ms = vs("MS", 6), mb = vs("MB", 6);
    ok("a shell stand-in of side 6 voxelises to 6 x 6 x 6 with 152 voxels (6^3 - 4^3) and a block of side 6 to 216", same(ms.dims, [6, 6, 6]) && ms.voxels.length === 152 && same(mb.dims, [6, 6, 6]) && mb.voxels.length === 216);
    ok("the stand-ins' colours are bytes exactly: the block's every voxel is BLOCK_COLOUR, the shell's are only the six face colours", mb.voxels.every((v) => v[3] === 200 && v[4] === 140 && v[5] === 60) && ms.voxels.every((v) => Object.values(FACE_COLOURS).some((c) => c[0] === v[3] && c[1] === v[4] && c[2] === v[5])));
    const ml8 = vs("ML", 8), topY = Math.max(...ml8.voxels.map((v) => v[1])), botY = Math.min(...ml8.voxels.map((v) => v[1]));
    ok("the large sphere stand-in's eight bands run to both poles: its top layer is the eighth band's colour and its bottom layer the first's, within 8 per channel (and those two bands differ by more than 8)", ml8.voxels.filter((v) => v[1] === topY).every((v) => VX.within([v[3], v[4], v[5]], BAND_COLOURS[7], 8)) && ml8.voxels.filter((v) => v[1] === botY).every((v) => VX.within([v[3], v[4], v[5]], BAND_COLOURS[0], 8)) && !VX.within(BAND_COLOURS[6], BAND_COLOURS[7], 8));
    ok("the colour-ball stand-in carries all sixteen palette colours even at radius 5 (696 voxels): sixteen of sixteen within 8 per channel", VX.paletteHeld(vs("MC", 5), 8) === 16);
    const topOnly = { voxels: [] };
    for (let x = 0; x < 6; x++) for (let z = 0; z < 6; z++) { const edge = x === 0 || x === 5 || z === 0 || z === 5, ring = !edge && (x === 1 || x === 4 || z === 1 || z === 4); topOnly.voxels.push([x, 5, z, ...(edge ? [0, 0, 255] : ring ? [0, 255, 0] : [255, 0, 0]), 0]); }
    ok("faceMajority reads the middle of a face, 2 in from every edge: a 6 x 6 face with a 2 x 2 middle of one colour, a ring of another that is bigger, and an edge of a third reads the middle", same(VX.faceMajority(topOnly).top, [255, 0, 0]));
    const fm = VX.faceMajority(vs("MS", 10));
    ok("faceMajority of a shell of side 10 recovers all six face colours exactly (the middle of each face, 2 in from its edges)", Object.keys(FACE_COLOURS).every((f) => VX.within(fm[f], FACE_COLOURS[f], 0)), JSON.stringify(fm.top));
    ok("the resolution is one voxel per unit: a box's side, a sphere's diameter (24, 24, 60, 23 at the registered sizes)", VX.resolutionOf("MS") === 24 && VX.resolutionOf("MB") === 24 && VX.resolutionOf("ML") === 60 && VX.resolutionOf("MC") === 23 && VX.resolutionOf("MS", 6) === 6 && VX.resolutionOf("ML", 3) === 6);
    ok("the registered stand-in table: MS box 24 fill false, MB box 24 fill true, ML sphere 30 fill true, MC sphere 11.5 fill true", VX.STANDINS.MS.shape === "box" && VX.STANDINS.MS.fill === false && VX.STANDINS.MB.fill === true && VX.STANDINS.ML.size === 30 && VX.STANDINS.MC.size === 11.5 && Object.isFrozen(VX.STANDINS));
    let threw = false; try { VX.standIn(THREE, "MX"); } catch { threw = true; }
    ok("an unknown model id is refused", threw);
    const b = VX.boundsOf({ voxels: [[2, 3, 4, 0, 0, 0, 0], [5, 3, 9, 0, 0, 0, 0]] });
    ok("boundsOf: min, max and dims of a voxel list (and zero dims for an empty one)", same(b, { min: [2, 3, 4], max: [5, 3, 9], dims: [4, 1, 6] }) && same(VX.boundsOf({ voxels: [] }).dims, [0, 0, 0]));
    const A = { voxels: [[0, 0, 0, 1, 1, 1, 0], [1, 0, 0, 1, 1, 1, 0], [2, 0, 0, 1, 1, 1, 0]] }, Bj = { voxels: [[10, 5, 5, 1, 1, 1, 0], [11, 5, 5, 1, 1, 1, 0], [12, 5, 5, 1, 1, 1, 0], [10, 6, 5, 1, 1, 1, 0]] };
    const ov = VX.overlap(A, Bj);
    ok("overlap aligns the minimum corners: three in a row against the same three plus one has intersection 3, union 4, iou 0.75; a set against itself is 1; disjoint shapes give 0", ov.inter === 3 && ov.union === 4 && ov.iou === 0.75 && VX.overlap(A, A).iou === 1 && VX.overlap(A, { voxels: [[0, 0, 0, 1, 1, 1, 0], [0, 1, 0, 1, 1, 1, 0], [0, 2, 0, 1, 1, 1, 0]] }).iou === 0.2 && VX.overlap({ voxels: [] }, { voxels: [] }).iou === 1);
    const pal = { voxels: PALETTE16.slice(0, 5).map((c, i) => [i, 0, 0, c[0] + 3, c[1] - 3, c[2], 0]) };
    ok("paletteHeld counts the palette colours some voxel carries within the tolerance: five within 3 are held at tolerance 8, none at tolerance 2; the hand colour ball holds all 16", VX.paletteHeld(pal, 8) === 5 && VX.paletteHeld(pal, 2) === 0 && VX.paletteHeld(modelOf("MC"), 0) === 16);
    ok("faceMajority of the hand shell is the registered face colours", (() => { const f = VX.faceMajority(modelOf("MS")); return Object.keys(FACE_COLOURS).every((k) => VX.within(f[k], FACE_COLOURS[k], 0)); })());
    ok("within: per channel, inclusive, and null is never within", VX.within([10, 10, 10], [18, 2, 10], 8) && !VX.within([10, 10, 10], [19, 10, 10], 8) && !VX.within(null, [1, 1, 1]));
    // KG1 to KG8 at their bounds, on a read built from small real voxel sets and made-up measurements
    const handN = (n) => ({ voxels: Array.from({ length: n }, (_, i) => [i % 10, Math.floor(i / 10) % 10, Math.floor(i / 100), 1, 1, 1, 0]) });
    const meas = (ov = {}) => ({ voxels: 5, p1: { texels: 5, voxels: 5, solidTexels: 5, allThere: true, alphas: "0,255" }, p2: [0, 90, 180, 270].map((yaw) => ({ yaw, covered: 3000, differ: 0 })), p3: [1, 2, 3].map((i) => ({ sameFrame: true, covered: 3000, differ: 0 })),
        g: { g0: { miss: 0, extra: 0, colour: 0, covered: 3000, missFraction: 0 }, g05: { miss: 1, covered: 3000, missFraction: 0.01 }, g1b: { miss: 1, covered: 3000, missFraction: 0.02 }, g2: { miss: 1, covered: 3000, missFraction: 0.03 }, g2s: { miss: 1, covered: 3000 }, g2b: { miss: 2, covered: 3000 } }, ...ov });
    const shell10 = vs("MS", 10), block6 = vs("MB", 6), ball = (() => { const m = modelOf("MC"); return { ...m, dims: VX.boundsOf(m).dims }; })();
    const mkV = (o = {}) => {
        const one = (id, vox, hand, extra = {}) => ({ id, hand, vox, handBounds: VX.boundsOf(hand), voxBounds: VX.boundsOf(vox), overlap: { iou: 0.95 }, handM: meas(), voxM: meas(), ...extra });
        const V = { MS: one("MS", shell10, handN(488)), MB: one("MB", block6, block6), ML: one("ML", vs("ML", 3), vs("ML", 3)), MC: one("MC", ball, ball) };
        V.MS.handBounds = VX.boundsOf(shell10); V.MS.hand = handN(o.handShell || 488);
        for (const [k, v] of Object.entries(o.over || {})) Object.assign(V[k], v);
        return V;
    };
    const baseV = VX.voxRows(mkV()), g0 = heldOf(baseV);
    ok("voxRows on a read that meets every bound: KG1 to KG8 all held, in the register's order, with KG7 the hard row", baseV.length === 9 && baseV.every((r) => r.held === true) && same(baseV.map((r) => r.id), ["KG1", "KG2", "KG3a", "KG3b", "KG4", "KG5", "KG6", "KG7", "KG8"]) && baseV.filter((r) => r.hard).map((r) => r.id).join() === "KG7", JSON.stringify(baseV.filter((r) => r.held !== true).map((r) => [r.id, r.held, r.detail])));
    const oneV = (o, id, v) => { const h = heldOf(VX.voxRows(mkV(o))); return h[id] === v && Object.entries(h).every(([k, x]) => k === id || x === g0[k]); };
    ok("KG1 misses when one voxeliser output has 99 voxels (the shell stand-in cut to 99)", oneV({ over: { MS: { vox: { ...shell10, voxels: shell10.voxels.slice(0, 99) } } } }, "KG1", false) || heldOf(VX.voxRows(mkV({ over: { MS: { vox: { ...shell10, voxels: shell10.voxels.slice(0, 99) } } } }))).KG1 === false);
    ok("KG2 misses when one model's dims differ from the hand model's bounding box, or when the voxeliser's grid dims differ from the hand bounding box though its voxels span the same", heldOf(VX.voxRows(mkV({ over: { ML: { handBounds: { dims: [7, 7, 7] } } } }))).KG2 === false && heldOf(VX.voxRows(mkV({ over: { MS: { vox: { ...shell10, dims: [11, 10, 10] } } } }))).KG2 === false && g0.KG2 === true);
    ok("KG1 is 100 voxels exactly: 100 holds (99 misses, above)", heldOf(VX.voxRows(mkV({ over: { MS: { vox: { ...shell10, voxels: shell10.voxels.slice(0, 100) } } } }))).KG1 === true);
    ok("KG3a is 0.9 on the shell and the block: 0.9 holds, 0.8999 misses; KG3b is 0.9 on the sphere and 0.85 on the colour ball: 0.85 holds, 0.8499 misses", oneV({ over: { MS: { overlap: { iou: 0.9 } } } }, "KG3a", true) && oneV({ over: { MB: { overlap: { iou: 0.8999 } } } }, "KG3a", false) && oneV({ over: { MC: { overlap: { iou: 0.85 } } } }, "KG3b", true) && oneV({ over: { MC: { overlap: { iou: 0.8499 } } } }, "KG3b", false) && oneV({ over: { ML: { overlap: { iou: 0.8999 } } } }, "KG3b", false));
    ok("KG4 is a fifth of the hand shell's count either way: with the voxelised shell at 488, a hand count of 610 holds and 611 misses (488 is 4/5 of 610), and 407 holds and 406 misses", [[610, true], [611, false], [407, true], [406, false]].every(([n, v]) => oneV({ handShell: n }, "KG4", v)));
    const recolour = { ...shell10, voxels: shell10.voxels.map((v) => (v[1] === 9 ? [v[0], v[1], v[2], 0, 0, 0, 0] : v)) };
    const fourSix = { ...shell10, voxels: shell10.voxels.map((v) => (v[1] === 9 || v[1] === 0 ? [v[0], v[1], v[2], 0, 0, 0, 0] : v)) };
    ok("KG5 is five of six faces: the shell with its top recoloured still recovers five and holds, with top and bottom recoloured recovers four and misses", oneV({ over: { MS: { vox: recolour } } }, "KG5", true) && oneV({ over: { MS: { vox: fourSix } } }, "KG5", false));
    const eleven = { ...ball, voxels: ball.voxels.filter((v) => PALETTE16.slice(0, 11).some((c) => c[0] === v[3] && c[1] === v[4] && c[2] === v[5])) }, twelve = { ...ball, voxels: ball.voxels.filter((v) => PALETTE16.slice(0, 12).some((c) => c[0] === v[3] && c[1] === v[4] && c[2] === v[5])) };
    ok("KG6 is twelve of sixteen palette colours: a ball carrying twelve holds, eleven misses", oneV({ over: { MC: { vox: twelve } } }, "KG6", true) && oneV({ over: { MC: { vox: eleven } } }, "KG6", false));
    ok("KG7 (hard) misses when any of P1, P2, P3, G1, G4 misses on one model: a texel count, a quarter-turn pixel, a lean-0 miss, and a miss fraction that falls as the lean rises", [{ p1: { texels: 6, voxels: 5, solidTexels: 5, allThere: true, alphas: "0,255" } }, { p2: [{ yaw: 0, covered: 3000, differ: 1 }] }, { g: { ...meas().g, g0: { miss: 1, extra: 0, colour: 0, covered: 3000, missFraction: 0.0003 } } }, { g: { ...meas().g, g2: { miss: 1, covered: 3000, missFraction: 0.001 } } }].every((m) => heldOf(VX.voxRows(mkV({ over: { MB: { voxM: meas(m) } } }))).KG7 === false));
    ok("KG8 is one point: 0.04 against the hand's 0.03 holds, 0.0401 misses (float care: the row reads the difference of two fractions)", (() => { const mk = (x) => heldOf(VX.voxRows(mkV({ over: { ML: { voxM: meas({ g: { ...meas().g, g2: { miss: 1, covered: 3000, missFraction: x } } }) } } }))).KG8; return mk(0.0399) === true && mk(0.0401) === false; })());
    ok("voxWords says the shape, the colours and the loss, and gives up on a failed basic row", /OVERLAP/.test(VX.voxWords(baseV, mkV())) && /NOT A GRID/.test(VX.voxWords(VX.voxRows(mkV({ over: { MB: { voxM: meas({ p2: [{ yaw: 0, covered: 3000, differ: 1 }] }) } } })), mkV())));
}

// ============================================================================================================================================
console.log("\n7. THE DOC NAMES EVERY ROW, AND THE PINS");
{
    const doc = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8"), reg = doc.slice(doc.indexOf("## 13. ROUND K REGISTER"));
    const ids = [...reg.matchAll(/^\| (K[A-H]\d?[ab]?) \|/gm)].map((m) => m[1]);
    const mine = [].concat(FL.visRows({ samples: mkSamples(), switches: mkSwitches() }), FL.factorRows(mkFactor()), PG.perspRows({}), LD.ladderRows({}), TB.tableRows({}), WL.wallRows(WL.measureWall(WL.wallModel(6, 4)), { MS: { colourFraction: 1, colour: 1, both: 1, missFraction: 0 }, MB: { colourFraction: 0, colour: 0, both: 1, missFraction: 0 } })).map((r) => r.id);
    ok("the register lists 56 row ids, none twice", ids.length === 56 && new Set(ids).size === 56, ids.length + " listed");
    ok("every row the modules produce is a row the register names (KA, KB, KC, KD, KE, KF; KG's nine are checked in the read), and none was invented", mine.every((id) => ids.includes(id)) && mine.length === 5 + 9 + 8 + 8 + 6 + 7);
    ok("the register's KG row ids are exactly the module's nine", same(ids.filter((i) => i.startsWith("KG")), ["KG1", "KG2", "KG3a", "KG3b", "KG4", "KG5", "KG6", "KG7", "KG8"]) && same(ids.filter((i) => i.startsWith("KH")), ["KH1", "KH2", "KH3", "KH4"]));
    const PIN = { "render/spriteStack.mjs": "a70991f36b7f8886913d63c787670ae2", "render/spriteStackThree.js": "1ce25da06c0b136886c48d7f9fe292ac", "render/spriteStackScale.mjs": "d37f55b0ff9fe9bd176534051e6a8ea9", "render/spriteStackDepth.mjs": "e8a96beb30c4dc26a92e2e63e46ef07b", "render/spriteStackModels.mjs": "d5bdefee2e7ea0e261ab93682ef3a896",
        "render/spriteStackPersp.mjs": "78b14161330a1814e7aca4bf1bdf0f82", "render/spriteStackModel.mjs": "ff532e643796c3a867c0f4774e61a1ff", "tools/ship/hardwareLadder.mjs": "616899f2495ab1fb53c398919c9530c6", "ui/assetVoxelizer.js": "d2caea5e8afb4a4549d2295fea88dd9c" };
    const kh2 = Object.entries(PIN).every(([f, h]) => md5(f) === h);
    say(`KH2 (the pins) ${verdict(kh2)}: the nine files named in 13.1 are byte-identical to what they were at the registration commit${kh2 ? "" : " (a changed one: " + Object.entries(PIN).filter(([f, h]) => md5(f) !== h).map(([f]) => f).join(", ") + ")"}`);
    ok("the nine pins are 32-hex md5s (a verdict is not asserted: an edit to those files is allowed and moves the pins)", Object.values(PIN).length === 9 && Object.values(PIN).every((h) => /^[0-9a-f]{32}$/.test(h)));
    const NEW = ["render/spriteStackFlicker.mjs", "render/spriteStackPerspGpu.mjs", "render/spriteStackLadder.mjs", "render/spriteStackTable.mjs", "render/spriteStackWall.mjs", "render/spriteStackVox.mjs"];
    for (const f of NEW) { const src = fs.readFileSync(path.join(ENG, f), "utf8"), code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""); ok(`${f} imports only other render/ modules (no three, no fs, no DOM) and is ASCII only`, (src.match(/^\s*import\s.*$/gm) || []).every((l) => /from "\.\/spriteStack[A-Za-z]*\.mjs"/.test(l)) && !/\bdocument\b|\bwindow\b|require\(/.test(code) && !/[^\x00-\x7F]/.test(src)); }
}

// ============================================================================================================================================
console.log("\n8. THE REGISTERED READ (pure rows, read once, on this gate's first complete run)");
{
    // ---- KC1: the scene raster with one object equals perspStackRaster at the ten poses -----------------------------------------------------
    const kc1 = PG.PERSP_POSES.map(({ elev, yaw }) => {
        const cam = perspCamera(ST, { elev, fovDeg: PG.PERSP_FOV, size: PG.PERSP_SIZE }), a = perspStackRaster(ST, cam, yaw), b = PG.perspSceneRaster(ST, cam, [{ x: 0, z: 0, yaw }]);
        let differ = 0; for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) differ++;
        return { elev, yaw, differ };
    });
    const kc = PG.perspRows({ kc1: { poses: kc1 } })[0];
    ok("KC1 (hard): the new CPU scene raster with one object equals perspStackRaster byte for byte at the ten poses", kc.held === true, kc1.map((p) => `${p.elev}/${p.yaw}: ${p.differ}`).join(", "));
    say(`KC1 ${verdict(kc.held)} (forecast 90)`);

    // ---- arm F ---------------------------------------------------------------------------------------------------------------------------
    const W = WL.measureWall(), C = { MS: WL.lean2Colour(modelOf("MS")), MB: WL.lean2Colour(modelOf("MB")) }, rowsF = WL.wallRows(W, C);
    ok("KF1 (hard): lean 0 (top-down): the wall at yaw 0 and at yaw 90 has 0 missed, 0 extra and 0 colour differences", rowsF[0].held === true, rowsF[0].detail);
    const fc = { KF1: 90, KF2: 70, KF3: 60, KF4: 45, KF5: 65, KF6: 55, KF7: 70 };
    for (const r of rowsF.slice(1)) say(`${r.id} ${verdict(r.held)} (forecast ${fc[r.id]}): ${r.text}   [${r.detail}]`);
    say("THE WORDS: " + WL.wallWords(rowsF, W, C));
    const pc = (x) => Math.round(10000 * x) / 100;   // a number, rounded to two places (gateReport refuses a number stored as text)
    REPORT.table("Arm F: the miss fraction of a 24 x 24 x 1 wall by view, yaw and slices a layer (pure numbers, the same on every box)", ["view", "lean", "yaw", "slices a layer", "covered", "missed", "miss %", "colour differ of both", "colour %"],
        W.reads.map((r) => [r.view, r.lean, r.yaw, r.sub, r.covered, r.miss, pc(r.missFraction), `${r.colour} of ${r.both}`, pc(r.colourFraction)]));
    REPORT.table("KF7: the shell and the block at lean 2, yaw 0 (V4)", ["model", "covered", "missed", "miss %", "colour differ of both", "colour %"],
        ["MS", "MB"].map((id) => [id, C[id].covered, C[id].miss, pc(C[id].missFraction), `${C[id].colour} of ${C[id].both}`, pc(C[id].colourFraction)]));

    // ---- arm G ---------------------------------------------------------------------------------------------------------------------------
    const V = VX.readVox(THREE, voxelizeObject), rowsG = VX.voxRows(V);
    ok("readVox measured the hand model and the voxeliser's output, each its own: every measurement's voxel count is its model's, and the four voxelised outputs are not the hand models", MODEL_IDS.every((id) => V[id].handM.voxels === V[id].hand.voxels.length && V[id].voxM.voxels === V[id].vox.voxels.length) && MODEL_IDS.some((id) => V[id].hand.voxels.length !== V[id].vox.voxels.length));
    ok("KG7 (hard): Round C's P1, P2, P3, G1 and G4 hold on all four voxeliser outputs", rowsG.find((r) => r.id === "KG7").held === true, rowsG.find((r) => r.id === "KG7").detail);
    const gc = { KG1: 90, KG2: 55, KG3a: 65, KG3b: 65, KG4: 70, KG5: 70, KG6: 55, KG7: 88, KG8: 60 };
    for (const r of rowsG.filter((x) => x.id !== "KG7")) say(`${r.id} ${verdict(r.held)} (forecast ${gc[r.id]}): ${r.text}   [${r.detail}]`);
    say("THE WORDS: " + VX.voxWords(rowsG, V));
    REPORT.table("Arm G: the three.js voxeliser on the four stand-ins against the hand models", ["model", "hand voxels", "voxeliser voxels", "hand bounds", "voxeliser dims", "overlap (iou)", "lean-2 miss % hand", "lean-2 miss % voxeliser"],
        MODEL_IDS.map((id) => [id, V[id].hand.voxels.length, V[id].vox.voxels.length, V[id].handBounds.dims.join("x"), V[id].vox.dims.join("x"), Math.round(1000 * V[id].overlap.iou) / 1000, pc(V[id].handM.g.g2.missFraction), pc(V[id].voxM.g.g2.missFraction)]));
    const all = [...rowsF, ...rowsG, ...PG.perspRows({ kc1: { poses: kc1 } }).slice(0, 1)];
    const held = all.filter((r) => r.held === true).length;
    say(`${held} of ${all.length} pure rows read here held (KC1, KF1-KF7, KG1-KG8); forecasts in the register: KC1 90, KF 90+70+60+45+65+55+70, KG 90+55+65+65+70+70+55+88+60`);
}

const secs = (Date.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${secs.toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
