#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackJ-selfcheck.mjs -- Round J (sprite stacking): the pure half of arm D (the depth range between frames) and arm M (four more models)
//
// REGISTERED in docs/sprite-stacking.md section 11 (commit 1e48a690f) before render/spriteStackModels.mjs or render/spriteStackDepth.mjs existed. This gate runs in node on any machine, with no GPU, and holds
//   * the four models (MS shell, MB block, ML large sphere, MC colour ball) against closed forms built a second way (whole-number tests, a BigInt copy of the hash),
//   * the arithmetic of arm D (the ladder's ranges, the stable range, the walk's mechanics on a ten-row world whose answers were worked out by hand, the frame comparison, the integer bounds),
//   * the rows' logic at their bounds (D1-D9, M1-M6, the words) on made-up inputs, so a row cannot be green because nothing fed it,
//   * measureModel on small models whose answers are known,
//   * and THE READ: rows M1 to M6 on the four registered models (section 7), which are pure and so are read here, once, on this gate's first complete run.
// The GPU rows (D1-D9's pixel counts, E1, E3 per model, the throughput rows M9 and M10) are read by tools/ship/spriteStackJRun-selfcheck.mjs. D7 and D8 (the walk's counts) are CPU numbers and are read there too,
// on the registered 3,000-stack world: THIS gate never runs the registered walk, so that its count is first seen where it is scored.
//
//   M1 to M3 are hard rows (a miss is a defect in a Round C module that the 24 x 18 x 17 model did not reach, to be said and not budgeted away). M4 to M6 print HELD or MISSED against the registered bounds, which are not
//   moved, and do not fail the gate (a forecast that misses is a finding). H2 is read here as a verdict line (the three Round C and F modules against the md5s they had at the registration commit).
//
// SABOTAGES (2026-12-19; one script ran each against this gate with a 60 s limit, restored the file and checked its md5; 73 in the first sweep: S01-S34 in render/spriteStackModels.mjs, D01-D38 in
// render/spriteStackDepth.mjs, R01 in docs/sprite-stacking.md (a row id renamed)). FIRST SWEEP: 70 went red by the row that guards the thing; THREE WERE FINDINGS, each mended and re-run:
//   S28  MIN_COVER 2000 -> 100: 0 red. The row for "a picture too small to read" compared against the imported constant, so a smaller constant moved the test with it.
//        Now the row uses the literal 2000 (a covered count of 2000 misses, 2001 holds): 1 red.
//   D07  stableQ without its zero-span guard: red only by the harness's timeout (an infinite loop, no named row). The loops are now bounded (1100 turns), so a missing guard gives a wrong Q:
//        1 red, by the stableQ row.
//   D16  changesOf counting from frame 0: 0 FAIL lines, exit 1 by an uncaught TypeError. An uncaughtException handler now prints a named FAIL line ("the gate threw before its summary line"): 1 red.
//   And BEFORE the sweep, while building: nothing could fail p1Of's alpha check (a voxel whose texel is clear): the row for it was added first, then S14 went red.
//   After the mends S28, D05, D06, D07 and D16 were re-run (D05's anchor moved with the bounded loop): all red. The two modules, this gate and the doc were md5-identical after every sabotage.
//   Red counts differ by sabotage (a row, or several that read the same thing); the script's log is the record of which rows named each, and each was the row the sabotage was written for except D16 (the throw row).
//   RE-RUN IN FULL (2026-12-19) AFTER THIS GATE GREW A REPORT (the gateReport table of M1 to M6, found missing by gateReport-selfcheck in afterVerdict --changed; one import, one table and one write): all 73 again, every one red, D16 again by the throw row only,
//   and the two modules, this gate and the doc md5-identical after every sabotage. The report's table has no row of its own: it prints numbers the rows above already check, and writes only when SWEK_GATE_REPORT=1.
// NOT sabotaged: the HELD and MISSED verdict lines (M4 to M6 and H2 are readings and cannot go red by design), H2's three md5 pins (an edit to those files is allowed and moves the pins, so the line is a verdict and not a row),
// and the timing text of the gate.
//
// Run: node tools/ship/spriteStackJ-selfcheck.mjs      (exit 0 all pass, 1 on any fail)
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { gateReport } from "./gateReport.mjs";
import { fileURLToPath } from "node:url";
import { VIEWS, gridOf, stackFromVoxels, frameFor, outsideFrame, depthRange, cpuRaster, voxelRaster, gapReport } from "../../render/spriteStack.mjs";
import { armV } from "../../render/spriteStackScale.mjs";
import {
    MODEL_IDS, MODEL_TITLES, FACE_ORDER, FACE_COLOURS, BLOCK_COLOUR, BAND_COLOURS, PALETTE16, hashOf, faceOf, shellModel, blockModel, largeModel, colourModel, modelOf, turn90, p1Of,
    measureModel, MIN_COVER, modelRows, e1Jobs, farLayout, E3_FRAME, e3Jobs, e3Held, modelWords,
} from "../../render/spriteStackModels.mjs";
import { LADDER_K, WALK, widen, ladderRanges, stableQ, stableRange, sameRange, walkWorld, walkFrame, walk, changesOf, diffFrames, atMost, depthRows, depthWords } from "../../render/spriteStackDepth.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const REPORT = gateReport("tools/ship/spriteStackJ-selfcheck.mjs");
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const verdict = (h) => (h ? "HELD" : "MISSED");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const key = (v) => v[0] + "," + v[1] + "," + v[2];
const md5 = (f) => crypto.createHash("md5").update(fs.readFileSync(path.join(ENG, f))).digest("hex");

// ============================================================================================================================================
console.log("\n1. THE FOUR MODELS, AGAINST CLOSED FORMS BUILT A SECOND WAY");
const MS = shellModel(), MB = blockModel(), ML = largeModel(), MC = colourModel();
{
    const shape = (j) => j.voxels.every((v) => v.length === 7 && v[6] === 0 && v.slice(0, 6).every((n) => Number.isInteger(n)) && v[0] >= 0 && v[0] < j.dims[0] && v[1] >= 0 && v[1] < j.dims[1] && v[2] >= 0 && v[2] < j.dims[2] && v.slice(3, 6).every((c) => c >= 0 && c <= 255));
    const order = (j) => j.voxels.every((v, i) => i === 0 || (v[0] * j.dims[1] + v[1]) * j.dims[2] + v[2] > (j.voxels[i - 1][0] * j.dims[1] + j.voxels[i - 1][1]) * j.dims[2] + j.voxels[i - 1][2]);
    ok("every model is the voxeliser's shape: seven whole numbers a voxel, in the grid, colours 0..255, and listed in index order ((x * DY + y) * DZ + z) with no voxel twice", [MS, MB, ML, MC].every((j) => shape(j) && order(j) && new Set(j.voxels.map(key)).size === j.voxels.length));
    ok("the dims are the registered ones: 24 x 24 x 24 for the shell, the block and the colour ball, 64 x 64 x 64 for the large sphere", MS.dims.join("x") === "24x24x24" && MB.dims.join("x") === "24x24x24" && MC.dims.join("x") === "24x24x24" && ML.dims.join("x") === "64x64x64");
    // MS: 24^3 - 22^3, and every voxel is on a face; the per-face counts by hand
    ok("MS: 24^3 - 22^3 = 3176 voxels, every one on the cube's outside, none inside it", MS.voxels.length === 24 ** 3 - 22 ** 3 && MS.voxels.length === 3176 && MS.voxels.every((v) => v.slice(0, 3).some((c) => c === 0 || c === 23)));
    const faceCount = {}; for (const v of MS.voxels) { const f = FACE_ORDER.find((n) => (FACE_COLOURS[n][0] === v[3] && FACE_COLOURS[n][1] === v[4] && FACE_COLOURS[n][2] === v[5])); faceCount[f] = (faceCount[f] || 0) + 1; }
    ok("MS: one colour a face, in the order top, bottom, left, right, front, back: 576, 576, 528, 528, 484, 484 voxels (a corner or an edge takes the first face it lies on)", same(FACE_ORDER.map((f) => faceCount[f]), [576, 576, 528, 528, 484, 484]) && new Set(FACE_ORDER.map((f) => FACE_COLOURS[f].join())).size === 6,
        FACE_ORDER.map((f) => faceCount[f]).join(", "));
    ok("MS: faceOf is the rule by hand: (5,23,5) top, (0,0,0) bottom (bottom is tried before left), (0,5,0) left, (23,5,0) right, (5,5,0) front, (5,5,23) back, (5,5,5) none", faceOf(5, 23, 5) === "top" && faceOf(0, 0, 0) === "bottom" && faceOf(0, 5, 0) === "left" && faceOf(23, 5, 0) === "right" && faceOf(5, 5, 0) === "front" && faceOf(5, 5, 23) === "back" && faceOf(5, 5, 5) === null && faceOf(0, 23, 0) === "top");
    ok("MS: every voxel's colour is its face's, by faceOf", MS.voxels.every((v) => { const f = faceOf(v[0], v[1], v[2]); return f && FACE_COLOURS[f][0] === v[3] && FACE_COLOURS[f][1] === v[4] && FACE_COLOURS[f][2] === v[5]; }));
    // MB
    ok("MB: all 13824 voxels, every cell of the cube, one colour", MB.voxels.length === 24 ** 3 && MB.voxels.every((v) => v[3] === BLOCK_COLOUR[0] && v[4] === BLOCK_COLOUR[1] && v[5] === BLOCK_COLOUR[2]));
    // ML and MC: whole-number tests
    const ball = (n, r2x4, c2) => { const s = new Set(); for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) if ((2 * x + 1 - c2) ** 2 + (2 * y + 1 - c2) ** 2 + (2 * z + 1 - c2) ** 2 <= r2x4) s.add(x + "," + y + "," + z); return s; };
    const mlSet = ball(64, 3600, 64), mcSet = ball(24, 529, 24);
    ok("ML: a voxel is in the sphere when (2x + 1 - 64)^2 + (2y + 1 - 64)^2 + (2z + 1 - 64)^2 <= 4 * 30^2 (whole numbers): the same set, 113104 voxels, and the sphere runs from layer 2 to layer 61", ML.voxels.length === mlSet.size && ML.voxels.every((v) => mlSet.has(key(v))) && ML.voxels.length === 113104 && Math.min(...ML.voxels.map((v) => v[1])) === 2 && Math.max(...ML.voxels.map((v) => v[1])) === 61);
    ok("MC: (2x + 1 - 24)^2 + ... <= 4 * 11.5^2 = 529: the same set, 6272 voxels", MC.voxels.length === mcSet.size && MC.voxels.every((v) => mcSet.has(key(v))) && MC.voxels.length === 6272);
    ok("ML: eight bands by height: a voxel's colour is band floor(y / 8), all eight bands are used, and the bands are eight distinct colours", ML.voxels.every((v) => { const c = BAND_COLOURS[Math.floor(v[1] / 8)]; return v[3] === c[0] && v[4] === c[1] && v[5] === c[2]; }) && new Set(ML.voxels.map((v) => Math.floor(v[1] / 8))).size === 8 && new Set(BAND_COLOURS.map((c) => c.join())).size === 8);
    // the hash by BigInt, a second construction
    const M32 = (1n << 32n) - 1n, mul32 = (a, b) => (a * b) & M32;
    const hashBig = (x, y, z) => { let h = (mul32(BigInt(x), 73856093n) ^ mul32(BigInt(y), 19349663n) ^ mul32(BigInt(z), 83492791n)) & M32; h = (h ^ (h >> 15n)) & M32; h = mul32(h, 0x2c1b3c6dn); h = (h ^ (h >> 12n)) & M32; return Number(h); };
    let hashSame = true; for (let x = 0; x < 24; x++) for (let y = 0; y < 24; y += 5) for (let z = 0; z < 24; z += 7) if (hashOf(x, y, z) !== hashBig(x, y, z)) hashSame = false;
    ok("hashOf is an integer hash in 32 bits: equal to a BigInt construction of the same steps at 24 x 5 x 4 positions, and hashOf(0, 0, 0) is 0", hashSame && hashOf(0, 0, 0) === 0 && hashOf(1, 2, 3) === hashBig(1, 2, 3) && hashOf(23, 23, 23) === hashBig(23, 23, 23));
    ok("MC: a voxel's colour is PALETTE16[hashOf(x, y, z) & 15], the palette is 16 distinct non-black colours, and all 16 are used (the worst case for colour exactness)", MC.voxels.every((v) => { const c = PALETTE16[hashOf(v[0], v[1], v[2]) & 15]; return v[3] === c[0] && v[4] === c[1] && v[5] === c[2]; })
        && PALETTE16.length === 16 && new Set(PALETTE16.map((c) => c.join())).size === 16 && PALETTE16.every((c) => c.some((n) => n > 0)) && new Set(MC.voxels.map((v) => hashOf(v[0], v[1], v[2]) & 15)).size === 16);
    ok("modelOf names the four, builds the same voxels each time, and refuses a name it does not know", same(modelOf("MS"), MS) && same(modelOf("MC"), MC) && MODEL_IDS.join() === "MS,MB,ML,MC" && MODEL_TITLES.ML === "large" && (() => { try { modelOf("MX"); return false; } catch (e) { return /no such model/.test(e.message); } })());
    const st = MODEL_IDS.map((id) => stackFromVoxels(modelOf(id)));
    ok("as stacks: 24 slices for the shell and the block, 60 for the large sphere (layers 2 to 61), 22 for the colour ball (radius 11.5 about 12 reaches layers 1 to 22), and the footprints are 24 x 24 and 64 x 64 (already even)",
        st.map((s) => s.slices.length).join() === "24,24,60,22" && st.map((s) => s.foot.join("x")).join() === "24x24,24x24,64x64,24x24", st.map((s) => s.slices.length).join());
}

// ============================================================================================================================================
console.log("\n2. ARM D'S ARITHMETIC: THE LADDER, THE STABLE RANGE, THE FRAME COMPARISON, THE INTEGER BOUNDS");
{
    const R0 = { min: -10, max: 384 };
    ok("the ladder is the registered five: k = 1, 1.5, 3.5, 13, 50, frozen", same(LADDER_K, [1, 1.5, 3.5, 13, 50]) && Object.isFrozen(LADDER_K));
    ok("widen keeps min and takes max to min + k * span; k = 1 is the range itself, the same two numbers (also where min + 1 * (max - min) is NOT max in floating point, 1.1139 and 3.8608999999999996)", same(widen(R0, 1), R0) && same(widen(R0, 3.5), { min: -10, max: -10 + 3.5 * 394 }) && same(widen(R0, 13), { min: -10, max: 5112 }) && same(widen(R0, 50), { min: -10, max: 19690 }) && widen(R0, 1) !== R0
        && same(widen({ min: 1.1139, max: 3.8608999999999996 }, 1), { min: 1.1139, max: 3.8608999999999996 }) && 1.1139 + 1 * (3.8608999999999996 - 1.1139) !== 3.8608999999999996);
    const L = ladderRanges(R0);
    ok("ladderRanges gives one range a k, in order, each at least as wide as the one before", L.length === 5 && same(L.map((r) => r.k), LADDER_K) && L.every((r, i) => r.min === -10 && (i === 0 || r.max > L[i - 1].max)) && same({ min: L[0].min, max: L[0].max }, R0));
    // the link to Round F's diagnostic: the range over every object of Arm V (no frame) against the window's own, at 3000 and 30000
    const st = stackFromVoxels(MB);
    const V5 = VIEWS.V5, a1 = armV(1000, st, V5, 1280, 720), r0 = depthRange(st, V5, a1.objects, a1.frame), spanAll = (N) => { const a = armV(N, st, V5, 1280, 720), r = depthRange(st, V5, a.objects); return r.max - r.min; };
    ok("the ladder's k = 3.5 and 13 are Round F's two cases in kind: the range over ALL objects of Arm V at 3000 and 30000 stacks is about 3.5 and 13 times (or more) the visible set's, and the max end is the one that grows (the extras sit at larger z)",
        spanAll(3000) > 3 * (r0.max - r0.min) && spanAll(30000) > 12 * (r0.max - r0.min) && depthRange(st, V5, armV(3000, st, V5, 1280, 720).objects).max > r0.max + 100, `visible span ${(r0.max - r0.min).toFixed(1)}, all-3000 span ${spanAll(3000).toFixed(1)}, all-30000 span ${spanAll(30000).toFixed(1)} (the MB block's stack, so the numbers differ from Round F's 394, 1369, 5119)`);
    // Q: the smallest power of two not below a sixteenth of the span
    ok("stableQ: the smallest power of two not below span / 16 -- 394 -> 32 (24.6), 512 -> 32 (exactly 32), 513 -> 64, 16 -> 1, 17 -> 2, 1 -> 1/16, a span of 0 -> 1 (no loop)",
        stableQ({ min: 0, max: 394 }) === 32 && stableQ({ min: 0, max: 512 }) === 32 && stableQ({ min: 0, max: 513 }) === 64 && stableQ({ min: 0, max: 16 }) === 1 && stableQ({ min: 0, max: 17 }) === 2 && stableQ({ min: 3, max: 4 }) === 0.0625 && stableQ({ min: 5, max: 5 }) === 1);
    const q = 32, s1 = stableRange({ min: -8.5, max: 385.5 }, q), s2 = stableRange({ min: 32, max: 64 }, q), s3 = stableRange({ min: -32, max: -31.5 }, q);
    ok("stableRange: min rounded DOWN and max rounded UP to multiples of Q -- (-8.5, 385.5) -> (-32, 416), (32, 64) stays, (-32, -31.5) -> (-32, 0)", same(s1, { min: -32, max: 416 }) && same(s2, { min: 32, max: 64 }) && same(s3, { min: -32, max: 0 }));
    let contains = true, idem = true, mult = true;
    for (let i = 0; i < 400; i++) { const a = ((i * 7919) % 1000) / 7 - 60, r = { min: a, max: a + 1 + ((i * 104729) % 900) / 3 }, s = stableRange(r, q); if (!(s.min <= r.min && s.max >= r.max && s.max - s.min <= r.max - r.min + 2 * q)) contains = false; if (!same(stableRange(s, q), s)) idem = false; if (s.min % q !== 0 || s.max % q !== 0) mult = false; }
    ok("on 400 made-up ranges: the stable range contains the exact one, is at most 2Q wider, is made of multiples of Q, and is its own stable range", contains && idem && mult);
    ok("sameRange is exact equality of both ends", sameRange({ min: 1, max: 2 }, { min: 1, max: 2 }) && !sameRange({ min: 1, max: 2 }, { min: 1, max: 2.0000001 }) && !sameRange({ min: 1, max: 2 }, { min: 0.9999, max: 2 }));
    // changesOf on a made-up list
    const exact = [{ min: 0, max: 100 }, { min: 0, max: 100 }, { min: 5, max: 100 }, { min: 5, max: 110 }, { min: 5, max: 110 }, { min: 40, max: 110 }];
    const stable = exact.map((e) => stableRange(e, 32));
    const ch = changesOf(exact.map((e, i) => ({ exact: e, stable: stable[i] })));
    ok("changesOf counts the frames that differ from the one before (frame 0 has none): exact 3 (frames 2, 3, 5), stable 2 (frames 5 and... 100 -> 128, 110 -> 128, 40 -> 32: only frame 5)", ch.exactChanges === 3 && ch.stableChanges === 1 && same(stable.map((s) => s.min + ":" + s.max), ["0:128", "0:128", "0:128", "0:128", "0:128", "32:128"]), `exact ${ch.exactChanges}, stable ${ch.stableChanges}`);
    // diffFrames
    const mk = (px) => { const a = new Uint8Array(px.length * 4); px.forEach((p, i) => a.set(p, i * 4)); return a; };
    const A = mk([[1, 2, 3, 255], [0, 0, 0, 0], [9, 9, 9, 255], [0, 0, 0, 0]]);
    const B = mk([[1, 2, 3, 255], [0, 0, 0, 0], [9, 9, 10, 255], [5, 0, 0, 0]]);
    const C = mk([[1, 2, 3, 255], [7, 7, 7, 255], [9, 9, 9, 255], [0, 0, 0, 0]]);
    const dAA = diffFrames(A, A), dAB = diffFrames(A, B), dAC = diffFrames(A, C), dCA = diffFrames(C, A);
    ok("diffFrames: equal frames differ nowhere (covered 2); a colour change on a covered pixel and a colour change on a clear one are both a difference but NOT a mask difference; a pixel covered in one and clear in the other is a mask difference, counted both ways; covered is the FIRST frame's",
        same(dAA, { differ: 0, covered: 2, maskDiffer: 0 }) && same(dAB, { differ: 2, covered: 2, maskDiffer: 0 }) && same(dAC, { differ: 1, covered: 2, maskDiffer: 1 }) && same(dCA, { differ: 1, covered: 3, maskDiffer: 1 }), JSON.stringify([dAB, dAC, dCA]));
    const E = mk([[5, 5, 5, 255], [0, 0, 0, 0]]), F = mk([[5, 5, 5, 0], [0, 0, 0, 0]]);
    ok("diffFrames sees a change in the alpha channel alone (same r, g, b): a difference and a mask difference, and the covered pixel is the first frame's", same(diffFrames(E, F), { differ: 1, covered: 1, maskDiffer: 1 }) && same(diffFrames(F, E), { differ: 1, covered: 0, maskDiffer: 1 }));
    ok("diffFrames refuses two frames of different sizes", (() => { try { diffFrames(A, mk([[0, 0, 0, 0]])); return false; } catch (e) { return /different size|differ in size/.test(e.message); } })());
    ok("atMost is an integer test, at the bound and one over it: 10 of 100000 is at most 0.01 percent (den 10000), 11 is not; 20 of 100000 at 0.02 (5000), 21 not; 100 at 0.1 (1000), 101 not; 50 at 0.05 (2000), 51 not; zero of zero holds",
        atMost(10, 100000, 10000) && !atMost(11, 100000, 10000) && atMost(20, 100000, 5000) && !atMost(21, 100000, 5000) && atMost(100, 100000, 1000) && !atMost(101, 100000, 1000) && atMost(50, 100000, 2000) && !atMost(51, 100000, 2000) && atMost(0, 0, 10000));
}

// ============================================================================================================================================
console.log("\n3. THE WALK: THE WORLD, THE FRAMES, AND THE MECHANICS ON A TEN-ROW WORLD WORKED OUT BY HAND (the registered 3,000-stack walk is NOT run in this gate)");
{
    const wz = walkWorld("z"), wx = walkWorld("x");
    ok("the registered numbers: 120 frames, 3000 stacks, a pitch of 15 texels, every tenth frame sampled, the 1280 x 720 window", WALK.frames === 120 && WALK.stacks === 3000 && WALK.pitch === 15 && WALK.sampleEvery === 10 && WALK.width === 1280 && WALK.height === 720 && Object.isFrozen(WALK));
    ok("walkWorld('z') is 30 columns x 100 rows and walkWorld('x') 100 x 30: 3000 stacks each, on the 15-texel pitch at cell centres, yaw (i * 37) % 360, no two in one place",
        wz.objects.length === 3000 && wx.objects.length === 3000 && wz.cols === 30 && wz.rows === 100 && wx.cols === 100 && wx.rows === 30 && same(wz.objects[0], { x: 7.5, z: 7.5, yaw: 0 }) && same(wz.objects[31], { x: 22.5, z: 22.5, yaw: (31 * 37) % 360 })
        && same(wz.objects[2999], { x: 29.5 * 15, z: 99.5 * 15, yaw: (2999 * 37) % 360 }) && same(wx.objects[100], { x: 7.5, z: 22.5, yaw: (100 * 37) % 360 }) && new Set(wz.objects.map((o) => o.x + "," + o.z)).size === 3000 && new Set(wx.objects.map((o) => o.x + "," + o.z)).size === 3000);
    const V5 = VIEWS.V5;
    ok("walkFrame slides the world by half a pitch a frame, in whole pixels: V5 (k 2, tilt 1) is 15 pixels a frame, up the screen for the depth walk (oy) and left for the width walk (ox), and frame 0 is the window with the origin at 0; and in another view the step follows k and tilt (V2: 15 down the screen a frame along z, 30 along x; V1: 22.5 rounds to 23)",
        same(walkFrame(0, "z", V5), { width: 1280, height: 720, ox: 0, oy: 0 }) && same(walkFrame(3, "z", V5), { width: 1280, height: 720, ox: 0, oy: -45 }) && same(walkFrame(3, "x", V5), { width: 1280, height: 720, ox: -45, oy: 0 }) && same(walkFrame(119, "z", V5), { width: 1280, height: 720, ox: 0, oy: -1785 })
        && walkFrame(2, "z", VIEWS.V2).oy === -30 && walkFrame(2, "x", VIEWS.V2).ox === -60 && walkFrame(1, "z", VIEWS.V1).oy === -23);
    // the ten-row world: one-voxel stack (foot 2 x 2, R = sqrt 2, top = bottom = 0), rows at z = 7.5 + 15 r, x = 10. Row r leaves the top of the frame when 2 * (z + R) - 15 f <= 0, i.e. at f = 2r + 2.
    const one = stackFromVoxels({ dims: [2, 2, 2], voxels: [[0, 0, 0, 255, 0, 0, 0]] }), R = Math.SQRT2;
    const objects = []; for (let r = 0; r < 10; r++) objects.push({ x: 10, z: 7.5 + 15 * r, yaw: 0 });
    const w = walk(one, V5, "z", 12, { objects, cols: 1, rows: 10 });
    ok("ten rows: stacks that can reach the frame are 10, 10, 9, 9, 8, 8, ... 5, 5 over frames 0 to 11 (row r leaves the top of the window at frame 2r + 2; worked out by hand)", same(w.list.map((e) => e.reach), [10, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5]), w.list.map((e) => e.reach).join());
    const hand = (f) => { const first = Math.floor(f / 2); return { min: 7.5 + 15 * first - R - 1, max: 7.5 + 135 + R + 1 }; };
    ok("ten rows: the exact range of frame f is { z of the nearest-the-top row still reaching - R - 1, z of the last row + R + 1 } (worked out by hand), so min climbs every second frame and max never moves",
        w.list.every((e) => Math.abs(e.exact.min - hand(e.f).min) < 1e-9 && Math.abs(e.exact.max - hand(e.f).max) < 1e-9), `frame 0 ${JSON.stringify(w.list[0].exact)}, frame 11 ${JSON.stringify(w.list[11].exact)}`);
    ok("ten rows: the exact range changes on frames 2, 4, 6, 8, 10 (5 changes of 12 frames); Q is 16 (the first span 139.83 / 16 = 8.7); the stable range changes as often here (rows 15 apart against a Q of 16): 5",
        w.exactChanges === 5 && w.q === 16 && w.stableChanges === 5 && w.frames === 12, `exact ${w.exactChanges}, stable ${w.stableChanges}, Q ${w.q}`);
    ok("every stable range contains its exact range, frame by frame, and the sampled frames are every tenth (0 and 10 of 12)", w.list.every((e) => e.stable.min <= e.exact.min && e.stable.max >= e.exact.max) && same(w.sampled.map((e) => e.f), [0, 10]));
    // a world whose rows are close together: the stable range changes LESS than the exact one (rows 3 apart, Q from the span)
    const close = []; for (let r = 0; r < 40; r++) close.push({ x: 10, z: 7.5 + 3 * r, yaw: 0 });
    const wc = walk(one, V5, "z", 30, { objects: close, cols: 1, rows: 40 });
    ok("a closer world (40 rows 3 texels apart): the exact range changes whenever a row leaves, the stable range far less often, and never more", wc.exactChanges > wc.stableChanges && wc.stableChanges >= 1 && wc.list.every((e) => e.stable.min <= e.exact.min && e.stable.max >= e.exact.max), `exact ${wc.exactChanges}, stable ${wc.stableChanges}, Q ${wc.q}`);
    // an x walk over a full-width grid leaves the range alone (the reason the registered walk goes along z)
    const grid = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 50; c++) grid.push({ x: 7.5 + 15 * c, z: 7.5 + 15 * r, yaw: 0 });
    const wxg = walk(one, V5, "x", 20, { objects: grid, cols: 50, rows: 6 });
    ok("a full-width grid panned along x does not change its range while stacks of every row are still reaching the frame (6 rows x 50 columns, 20 frames: 0 changes), which is why the registered walk pans along z", wxg.exactChanges === 0 && wxg.list.every((e) => e.reach > 0), `${wxg.exactChanges} changes, ${wxg.list[19].reach} stacks reach at frame 19`);
}

// ============================================================================================================================================
console.log("\n4. THE ROWS' LOGIC AT THEIR BOUNDS, ON MADE-UP INPUTS (D1-D9, the words)");
const mkLadder = (over = {}) => LADDER_K.map((k) => ({ k, differ: 0, covered: 100000, maskDiffer: 0, ...(over[k] || {}) }));
const mkWalk = (o = {}) => ({ frames: 120, exactChanges: 70, stableChanges: 10, q: 32, ...o });
const mkSampled = (differ = 0) => Array.from({ length: 12 }, (_, i) => ({ frame: i * 10, differ, covered: 100000 }));
const idRows = (rows, id) => rows.find((r) => r.id === id);
{
    const base = depthRows(mkLadder(), mkWalk(), mkSampled());
    ok("all nine D rows are there, in order, D1 and D2 hard and the rest not, and a clean input holds every one", base.map((r) => r.id).join() === "D1,D2,D3,D4,D5,D6,D7,D8,D9" && base.filter((r) => r.hard).map((r) => r.id).join() === "D1,D2" && base.every((r) => r.held));
    const only = (rows, ...ids) => rows.filter((r) => !r.held).map((r) => r.id).join() === ids.join();
    ok("D1 misses on one differing pixel at k = 1 (and then D6 too, the count falls from 1 to 0); on a mask difference there D2 misses too; D2 alone misses on a mask difference at any other k",
        only(depthRows(mkLadder({ 1: { differ: 1 } }), mkWalk(), mkSampled()), "D1", "D6") && only(depthRows(mkLadder({ 1: { maskDiffer: 1 } }), mkWalk(), mkSampled()), "D1", "D2") && only(depthRows(mkLadder({ 50: { maskDiffer: 1 } }), mkWalk(), mkSampled()), "D2") && only(depthRows(mkLadder({ 1.5: { maskDiffer: 3 } }), mkWalk(), mkSampled()), "D2"));
    const dr = (over, w = mkWalk(), sm = mkSampled()) => depthRows(mkLadder(over), w, sm), held = (rows, id) => idRows(rows, id).held;
    ok("D3 holds at 10 of 100000 differing at k = 3.5 and misses at 11; D4 holds at 20 and misses at 21 (k = 13); D5 holds at 100 and misses at 101 (k = 50)",
        held(dr({ 3.5: { differ: 10 } }), "D3") && !held(dr({ 3.5: { differ: 11 } }), "D3") && held(dr({ 13: { differ: 20 } }), "D4") && !held(dr({ 13: { differ: 21 } }), "D4") && held(dr({ 50: { differ: 100 } }), "D5") && !held(dr({ 50: { differ: 101 } }), "D5")
        && only(dr({ 3.5: { differ: 11 }, 13: { differ: 11 }, 50: { differ: 11 } }), "D3") && only(dr({ 50: { differ: 101 } }), "D5"));
    ok("D6 holds on ties and on rising counts, and misses on any fall (the count at k = 1.5 above the count at 3.5; or any count above a later one)", held(dr({ 1.5: { differ: 3 }, 3.5: { differ: 3 }, 13: { differ: 5 }, 50: { differ: 9 } }), "D6") && !held(dr({ 1.5: { differ: 3 }, 3.5: { differ: 2 } }), "D6") && !held(dr({ 13: { differ: 8 }, 50: { differ: 7 } }), "D6"));
    ok("D7 holds at exactly 60 of 120 and misses at 59; D8 holds at exactly 24 and misses at 25", idRows(depthRows(mkLadder(), mkWalk({ exactChanges: 60 }), mkSampled()), "D7").held && !idRows(depthRows(mkLadder(), mkWalk({ exactChanges: 59 }), mkSampled()), "D7").held && idRows(depthRows(mkLadder(), mkWalk({ stableChanges: 24 }), mkSampled()), "D8").held && !idRows(depthRows(mkLadder(), mkWalk({ stableChanges: 25 }), mkSampled()), "D8").held);
    ok("D9 holds when every one of 12 sampled frames is at most 50 of 100000 (0.05 percent) and misses on one frame at 51, and on any count of samples but 12", idRows(depthRows(mkLadder(), mkWalk(), mkSampled(50)), "D9").held && !idRows(depthRows(mkLadder(), mkWalk(), mkSampled(51)), "D9").held && !idRows(depthRows(mkLadder(), mkWalk(), mkSampled().slice(0, 11)), "D9").held && !idRows(depthRows(mkLadder(), mkWalk(), mkSampled().map((s, i) => (i === 7 ? { ...s, differ: 51 } : s))), "D9").held);
    ok("every row has a text and a detail line", base.every((r) => typeof r.text === "string" && r.text.length > 20 && typeof r.detail === "string" && r.detail.length > 0));
    // the words
    const wAll = depthWords(base, mkLadder({ 3.5: { differ: 7 }, 13: { differ: 12 }, 50: { differ: 60 } }));
    ok("the words, all held: name the worst count and k and say the stable range kept the range still", /^A WIDER DEPTH RANGE CHANGED AT MOST 60 PIXELS OF 100000 \(k = 50\), INSIDE THE REGISTERED BOUNDS; A STABLE RANGE KEPT THE RANGE STILL AND DREW WITHIN THE BOUND$/.test(wAll), wAll);
    const lad2 = mkLadder({ 3.5: { differ: 30 }, 13: { differ: 30 }, 50: { differ: 30 } }), w2 = depthWords(depthRows(lad2, mkWalk({ stableChanges: 40 }), mkSampled(60)), lad2);
    ok("the words, bounds missed: name the rows that missed and the worst k, and say the stable range still changed", /BEYOND|MORE PIXELS THAN A REGISTERED BOUND AT D3 AND D4 \(WORST k = 3\.5: 30 OF 100000\); A STABLE RANGE STILL CHANGED ON MORE THAN A FIFTH OF THE FRAMES$/.test(w2), w2);
    const lad3 = mkLadder({ 50: { differ: 10 } });
    ok("the words, D8 held and D9 missed: the stable range kept still but its draws differed; D1 and D2 misses are said first and by name", /A STABLE RANGE KEPT THE RANGE STILL BUT ITS DRAWS DIFFERED BEYOND THE BOUND$/.test(depthWords(depthRows(lad3, mkWalk(), mkSampled(60)), lad3)) && /SEE ZERO/.test(depthWords(depthRows(mkLadder({ 1: { differ: 1 } }), mkWalk(), mkSampled()), mkLadder())) && /CLIPS/.test(depthWords(depthRows(mkLadder({ 3.5: { maskDiffer: 2 } }), mkWalk(), mkSampled()), mkLadder())));
}
const goodM = () => {
    const g = (miss, covered = 10000, extra = 0, colour = 0) => ({ miss, covered, extra, colour, missFraction: covered ? miss / covered : 0 });
    const m = () => ({ voxels: 100, p1: { texels: 100, solidTexels: 100, allThere: true, alphas: "0,255" }, p2: [{ yaw: 0, covered: 5000, differ: 0 }, { yaw: 90, covered: 5000, differ: 0 }], p3: [{ view: "V1", yaw: 90, sameFrame: true, covered: 5000, differ: 0 }],
        g: { g0: g(0), g05: g(10), g1a: g(20), g1b: g(30), g2: g(100), g2s: g(40), g2b: g(100) } });
    return { MS: m(), MB: m(), ML: m(), MC: m() };
};
{
    const rowsOf = (M) => modelRows(M), only = (rows, ...ids) => rows.filter((r) => !r.held).map((r) => r.id).join() === ids.join();
    const M = goodM(); M.MS.g.g2 = { ...M.MS.g.g2, missFraction: 0.5 }; M.MB.g.g2 = { ...M.MB.g.g2, missFraction: 0.1 };
    const base = rowsOf(M);
    ok("six M rows, M1 to M3 hard, M4 to M6 not; a clean input holds all six (M5: shell 0.5 against block 0.1)", base.map((r) => r.id).join() === "M1,M2,M3,M4,M5,M6" && base.filter((r) => r.hard).map((r) => r.id).join() === "M1,M2,M3" && base.every((r) => r.held));
    ok("M1's alpha rule is 'every alpha is 0 or 255', not 'both are present': a solid atlas with no empty tile (alphas 255 only) holds, 0 and 255 holds, a 128 anywhere misses", (() => { const r = (a) => { const X = goodM(); X.MB.p1.alphas = a; return idRows(rowsOf(X), "M1").held; }; return r("255") && r("0,255") && !r("0,128,255") && !r("128") && !r("0,255,254"); })());
    const bad = (f) => { const X = goodM(); X.MS.g.g2 = { ...X.MS.g.g2, missFraction: 0.5 }; X.MB.g.g2 = { ...X.MB.g.g2, missFraction: 0.1 }; f(X); return rowsOf(X); };
    ok("M1 misses on one model's wrong texel, an extra solid texel, or a texel count off by one; M2 on one differing pixel of P2 or P3, a frame that moved, or too small a picture; M3 on a miss, an extra pixel, a wrong colour",
        only(bad((X) => { X.ML.p1.allThere = false; }), "M1") && only(bad((X) => { X.MC.p1.solidTexels = 101; }), "M1") && only(bad((X) => { X.MS.p1.texels = 99; }), "M1") && only(bad((X) => { X.MB.p1.alphas = "0,128,255"; }), "M1")
        && only(bad((X) => { X.MB.p2[1].differ = 1; }), "M2") && only(bad((X) => { X.ML.p3[0].differ = 1; }), "M2") && only(bad((X) => { X.MC.p3[0].sameFrame = false; }), "M2") && only(bad((X) => { X.MS.p2[0].covered = 2000; }), "M2") && only(bad((X) => { X.MS.p2[0].covered = 2001; }))
        && only(bad((X) => { X.MS.g.g0 = { ...X.MS.g.g0, miss: 1 }; }), "M3") && only(bad((X) => { X.ML.g.g0 = { ...X.ML.g.g0, extra: 1 }; }), "M3") && only(bad((X) => { X.MC.g.g0 = { ...X.MC.g.g0, colour: 1 }; }), "M3"));
    const withG = (X, id, k, patch) => { X[id].g[k] = { ...X[id].g[k], ...patch }; };
    ok("M4 holds on ties and misses when any one model's fraction falls anywhere along lean 0, 0.5, 1, 2; M5 is strict (equal fractions miss); M6 holds at exactly 3 of 4 and misses at 2, and a model whose one-slice stack misses nothing holds trivially",
        only(bad((X) => { for (const k of ["g0", "g05", "g1b", "g2"]) withG(X, "MC", k, { missFraction: 0.2 }); })) && only(bad((X) => { withG(X, "MC", "g1b", { missFraction: 0.0005 }); }), "M4") && only(bad((X) => { withG(X, "ML", "g2", { missFraction: 0.001 }); }), "M4")
        && only(bad((X) => { withG(X, "MB", "g2", { missFraction: 0.5 }); }), "M5") && only(bad((X) => { withG(X, "MS", "g2", { missFraction: 0.1 }); }), "M5") && only(bad((X) => { withG(X, "MB", "g2s", { miss: 51 }); })) && only(bad((X) => { withG(X, "MB", "g2s", { miss: 51 }); withG(X, "ML", "g2s", { miss: 51 }); }), "M6")
        && idRows(bad((X) => { for (const id of MODEL_IDS) { withG(X, id, "g2b", { miss: 0 }); withG(X, id, "g2s", { miss: 0 }); } }), "M6").held);
    const wm = modelWords(base);
    ok("the model words: say the stack is exact, then the lean, shell and slice findings; a failed basic row says so first", /^THE STACK IS EXACT ON ALL FOUR MODELS; THE LEAN-2 LOSS ONLY GROWS WITH THE LEAN ON ALL FOUR; A THIN SHELL LOSES MORE THAN A SOLID BLOCK; TWO SLICES A LAYER HALVE THE LOSS ON AT LEAST THREE OF FOUR$/.test(wm) && /^A BASIC ROW .* FAILED/.test(modelWords(bad((X) => { X.ML.p1.allThere = false; }))) && /DOES NOT LOSE MORE/.test(modelWords(bad((X) => { X.MB.g.g2 = { ...X.MB.g.g2, missFraction: 0.5 }; }))), wm);
}

// ============================================================================================================================================
console.log("\n5. measureModel ON SMALL MODELS WHOSE ANSWERS ARE KNOWN");
{
    const cube = (n) => { const v = []; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) v.push([x, y, z, 10 + x, 20 + y, 30 + z, 0]); return { dims: [n, n, n], voxels: v }; };
    const c4 = cube(4), m = measureModel(c4);
    ok("a 4 x 4 x 4 solid cube: 64 voxels, 4 slices, a 4 x 4 footprint, P1 holds (64 solid texels, every voxel's own colour, and every texel of the 4 x 4 tiles solid: alpha 255 only if the atlas is exactly the tiles)", m.voxels === 64 && m.slices === 4 && m.foot === "4x4" && m.p1.texels === 64 && m.p1.solidTexels === 64 && m.p1.allThere && /^(0,)?255$/.test(m.p1.alphas) && m.slices2 === 8, `alphas ${m.p1.alphas}`);
    ok("the cube at lean 0: P2 equals the voxel raster at the four yaws (a covered square of 16 x 16 = 256 pixels at k 4), P3 reads six turned frames the same, and G1 misses nothing", m.p2.length === 4 && m.p2.every((r) => r.differ === 0 && r.covered === 256) && m.p3.length === 6 && m.p3.every((r) => r.sameFrame && r.differ === 0 && r.covered > 0) && m.g.g0.miss === 0 && m.g.g0.extra === 0 && m.g.g0.colour === 0 && m.g.g0.covered === 256, `${m.p2[0].covered} covered`);
    {
        const st = stackFromVoxels(c4), gr = gridOf(c4), id = [{ x: 0, z: 0, yaw: 0 }], rd = (view, stack = st, frame = null) => { const f = frame || frameFor(stack, view); return gapReport(cpuRaster(stack, view, id, f), voxelRaster(gr, view, 0, f)); };
        const s2 = stackFromVoxels(c4, { sub: 2 }), f1 = frameFor(st, VIEWS.V4), want = { g0: rd(VIEWS.TOP), g05: rd(VIEWS.V3), g1a: rd(VIEWS.V1), g1b: rd(VIEWS.V2), g2: rd(VIEWS.V4), g2s: rd(VIEWS.V4, s2, f1), g2b: rd(VIEWS.V4, st, f1) };
        ok("measureModel's seven gap reads are the Round C reads, made again here by hand on the 4-cube: TOP, V3, V1, V2, V4, V4 with two slices a layer on the one-slice frame, and V4 on that frame", same(m.g, want) && want.g2b.covered > 0 && want.g2s.covered === want.g2b.covered && want.g0.covered !== want.g2.covered, `lean 0 covered ${want.g0.covered}, lean 2 covered ${want.g2.covered}`);
    }
    const bad = { dims: [2, 2, 2], voxels: [[0, 0, 0, 1, 2, 3, 0]] };
    ok("p1Of reports a wrong texel by name: an atlas colour changed by one is allThere false with the first wrong voxel, a voxel whose texel is clear is allThere false and no solid texel, and a stray solid texel is a count off the voxels", (() => { const s = stackFromVoxels(bad); s.atlas.data[0] = 2; const p = p1Of(s, bad); const s2 = stackFromVoxels(bad); s2.atlas.data[7] = 255; const q = p1Of(s2, bad); const s3 = stackFromVoxels(bad); s3.atlas.data[3] = 0; const z = p1Of(s3, bad); return !p.allThere && same(p.firstBad, bad.voxels[0]) && q.allThere && q.solidTexels === 2 && q.voxels === 1 && !z.allThere && z.solidTexels === 0; })());
    const t = turn90({ dims: [3, 2, 2], voxels: [[2, 1, 0, 9, 8, 7, 0]] }, [4, 2]);
    ok("turn90 turns the list a quarter about the footprint's centre (the Round C P3 construction): dims [foot z, DY, foot x], (x, y, z) -> (foot z - 1 - z, y, x)", same(t, { dims: [2, 2, 4], voxels: [[1, 1, 2, 9, 8, 7, 0]] }));
    const hollow = (() => { const v = []; for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) for (let z = 0; z < 6; z++) if ([x, y, z].some((c) => c === 0 || c === 5)) v.push([x, y, z, 200, 100, 50, 0]); return { dims: [6, 6, 6], voxels: v }; })();
    const mh = measureModel(hollow);
    ok("a 6 x 6 x 6 shell (a wall one voxel thick): P1 holds with 216 - 64 = 152 texels, lean 0 loses nothing, and at lean 2 the miss fraction is a number from 0 to 1 (a reading, not a claim)", mh.voxels === 152 && mh.p1.texels === 152 && mh.p1.allThere && mh.g.g0.miss === 0 && mh.g.g2.missFraction >= 0 && mh.g.g2.missFraction <= 1, `lean 2 miss ${(100 * mh.g.g2.missFraction).toFixed(2)} %`);
}

// ============================================================================================================================================
console.log("\n6. THE GPU ROWS' JOBS, AS DATA");
{
    const st = stackFromVoxels(MB), jobs = e1Jobs(st);
    ok("e1Jobs is the eight draws of E1: V1 and V2 at yaws 0, 90, 180, 270, each in the frame frameFor gives for that yaw", jobs.length === 8 && same(jobs.map((j) => j.id), ["V1", "V2"].flatMap((v) => [0, 90, 180, 270].map((y) => `E1 ${v} yaw ${y}`))) && jobs.every((j) => j.objects.length === 1 && same(j.frame, frameFor(st, VIEWS[j.view], j.objects))) && jobs.every((j) => ["V1", "V2"].includes(j.view)));
    const far = farLayout(1000, st, VIEWS.V5, E3_FRAME);
    ok("farLayout puts N stacks wholly outside the frame (not one of them can reach it), at distinct places, for the 64 x 64 frame E3 uses", far.length === 1000 && far.every((o) => outsideFrame(o, st, VIEWS.V5, E3_FRAME)) && new Set(far.map((o) => o.x + "," + o.z)).size === 1000 && E3_FRAME.width === 64 && E3_FRAME.height === 64 && farLayout(100, st, VIEWS.V5, E3_FRAME).length === 100);
    const big = stackFromVoxels(ML), farB = farLayout(1000, big, VIEWS.V5, E3_FRAME);
    ok("and for the 64 x 64 footprint of ML, whose disc is larger", farB.every((o) => outsideFrame(o, big, VIEWS.V5, E3_FRAME)) && new Set(farB.map((o) => o.x + "," + o.z)).size === 1000);
    const ej = e3Jobs(st);
    ok("e3Jobs is the two E3 scenes, 100 and 1000 stacks of the model; e3Held wants ONE call and exactly 2 * stacks * slices triangles (a second call, or one triangle off, misses)", ej.length === 2 && same(ej.map((j) => j.stacks), [100, 1000]) && ej.every((j) => j.objects.length === j.stacks && j.view === "V5")
        && e3Held({ calls: 1, triangles: 2 * 100 * 24, stacks: 100 }, 24) && !e3Held({ calls: 2, triangles: 2 * 100 * 24, stacks: 100 }, 24) && !e3Held({ calls: 1, triangles: 2 * 100 * 24 + 1, stacks: 100 }, 24) && !e3Held({ calls: 1, triangles: 2 * 100 * 24, stacks: 1000 }, 24));
}

// ============================================================================================================================================
console.log("\n7. THE READ: ROWS M1 TO M6 ON THE FOUR REGISTERED MODELS (pure; read here, once, on this gate's first complete run)");
{
    const M = {};
    for (const id of MODEL_IDS) { const t = Date.now(); M[id] = measureModel(modelOf(id)); say(`${id} ${MODEL_TITLES[id]}: ${M[id].voxels} voxels, ${M[id].slices} slices, foot ${M[id].foot}, ${((Date.now() - t) / 1000).toFixed(1)} s`); }
    const rows = modelRows(M), pct = (g) => (100 * g.missFraction).toFixed(2) + " %";
    for (const id of MODEL_IDS) say(`READING ${id}: miss by lean (covered): lean 0 ${pct(M[id].g.g0)} (${M[id].g.g0.covered}); 0.5 ${pct(M[id].g.g05)}; 1 V1 ${pct(M[id].g.g1a)} V2 ${pct(M[id].g.g1b)}; 2 ${pct(M[id].g.g2)} (${M[id].g.g2.miss} of ${M[id].g.g2.covered}); lean 2 with two slices a layer ${pct(M[id].g.g2s)} (${M[id].g.g2s.miss}), extra/colour at lean 2 ${M[id].g.g2.extra}/${M[id].g.g2.colour}`);
    for (const r of rows) { if (r.hard) ok(`${r.id}: ${r.text}`, r.held, r.detail); else say(`${r.id} ${verdict(r.held)}: ${r.text} -- ${r.detail}`); }
    say(`WORDS: ${modelWords(rows)}`);
    REPORT.table("M1 to M6: the share of covered pixels the gap report misses, by lean, per model (pure numbers, the same on every box)", ["model", "voxels", "slices", "covered at lean 0", "lean 0", "lean 0.5", "lean 1 V1", "lean 1 V2", "lean 2", "lean 2, two slices a layer", "lean 2 miss of covered"],
        MODEL_IDS.map((id) => [id, M[id].voxels, M[id].slices, M[id].g.g0.covered, pct(M[id].g.g0), pct(M[id].g.g05), pct(M[id].g.g1a), pct(M[id].g.g1b), pct(M[id].g.g2), pct(M[id].g.g2s), `${M[id].g.g2.miss} of ${M[id].g.g2.covered}`]), "read once on this gate's first complete run (docs/sprite-stacking.md section 12); not a measurement of a GPU");
    ok("the verdicts are computed from the numbers read: M4 to M6 are HELD exactly when their registered bounds hold on the four measurements (recomputed here from the raw numbers)",
        rows[3].held === MODEL_IDS.every((id) => { const f = [M[id].g.g0, M[id].g.g05, M[id].g.g1b, M[id].g.g2].map((g) => g.missFraction); return f[0] <= f[1] && f[1] <= f[2] && f[2] <= f[3]; }) && rows[4].held === (M.MS.g.g2.missFraction > M.MB.g.g2.missFraction) && rows[5].held === (MODEL_IDS.filter((id) => M[id].g.g2s.miss * 2 <= M[id].g.g2b.miss).length >= 3));
    ok("none of the four pictures is too small to read: every lean-0 picture covers more than MIN_COVER pixels", MODEL_IDS.every((id) => M[id].g.g0.covered > MIN_COVER), MODEL_IDS.map((id) => M[id].g.g0.covered).join(", "));
}

// ============================================================================================================================================
console.log("\n8. H2 (READ AS A VERDICT) AND THE FILES THEMSELVES");
{
    const PIN = { "render/spriteStack.mjs": "a70991f36b7f8886913d63c787670ae2", "render/spriteStackThree.js": "1ce25da06c0b136886c48d7f9fe292ac", "render/spriteStackScale.mjs": "d37f55b0ff9fe9bd176534051e6a8ea9" };
    const h2 = Object.entries(PIN).every(([f, h]) => md5(f) === h);
    say(`H2 ${verdict(h2)}: render/spriteStack.mjs, render/spriteStackThree.js and render/spriteStackScale.mjs are byte-identical to what they were at the registration commit (md5 ${Object.entries(PIN).map(([f, h]) => (md5(f) === h ? "same" : "CHANGED")).join(", ")})`);
    ok("the three pins are 32-hex md5s (a verdict is not asserted: an edit to those files is allowed and moves the pins)", Object.values(PIN).every((h) => /^[0-9a-f]{32}$/.test(h)));
    for (const f of ["render/spriteStackModels.mjs", "render/spriteStackDepth.mjs"]) {
        const src = fs.readFileSync(path.join(ENG, f), "utf8"), code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
        ok(`${f} imports only render/spriteStack.mjs (no three, no fs, no DOM), so it runs in node and in a page, and is ASCII only`, (src.match(/^\s*import\s.*$/gm) || []).every((l) => /from "\.\/spriteStack\.mjs"/.test(l)) && !/\bdocument\b|\bwindow\b|require\(/.test(code) && !/[^\x00-\x7F]/.test(src));
    }
    ok("the registration came first: docs/sprite-stacking.md names every row id this round reads (D1-D9, M1-M11, H1, H2)", (() => { const d = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8"); return [...Array.from({ length: 9 }, (_, i) => "D" + (i + 1)), ...Array.from({ length: 11 }, (_, i) => "M" + (i + 1)), "H1", "H2"].every((r) => new RegExp("\\| " + r + " \\|").test(d)); })());
}

const secs = (Date.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${secs.toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
