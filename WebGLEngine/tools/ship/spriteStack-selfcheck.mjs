#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStack-selfcheck.mjs -- Round C, the pure half (no browser, no GL)
//
// SPRITE STACKING, THE DATA AND THE REFERENCE. Registered in docs/sprite-stacking.md before render/spriteStack.mjs existed.
// This gate holds the rows that need no GPU: P1 to P3 (the stack is the voxels, and a quarter turn is a rotation), G1 to G5 (what a
// stack of slices loses against the same voxels walked cell by cell, as the view leans), the frame and depth numbers a GPU render is
// fed, the cost arithmetic, and the three.js side's geometry and shader text, which build in node. The GPU against the reference
// (E1 to E4) and the cost at 100 and 1000 stacks (T1 to T3) are tools/ship/spriteStackRun-selfcheck.mjs.
//
// The model is the REAL voxeliser's output (ui/assetVoxelizer.js voxelizeObject on a three.js group: a box body, four cylinder
// wheels, a sphere) at resolution 24, so the numbers below are about what the engine's own pipeline would hand a stack.
//
// *** CONSTRUCTIONS CHOSEN WHILE BUILDING, NOT IN THE REGISTERED TEXT (appended to docs/sprite-stacking.md section 7 as well) ***
//   * G4's four leans use one view each, all at k 4 so the pixel scale is the same: TOP (lean 0), V3 (0.5), V2 (1), V4 (2).
//   * G2 reads BOTH lean-1 views, V1 and V2, and holds only if both are at most 3 percent.
//   * G5 reads the lean-2 view V4 with sub = 2, against the sub = 1 stack, on ONE frame (the sub = 1 stack's).
//   * The footprint is padded up to even (see render/spriteStack.mjs); a "slice" is one non-empty layer, so the model's 18 layers
//     are 18 quads a stack, not the "about 24" the registration guessed before the model was voxelised.
//
// SABOTAGES (49 on the module and the three.js side, each run against BOTH gates; the red counts are pure / browser; every file restored md5-identical):
//   M1   quarterTurn(90) uses the float cosine                                                -> pure  2 red, run  0 red
//   M2   the footprint is not padded to even (stackFromVoxels)                                -> pure 10 red, run  5 red
//   M3   gridOf's footprint is not padded                                                     -> pure  6 red, run  0 red
//   M4   a voxel's texel alpha is 254                                                         -> pure  3 red, run  0 red
//   M5   red and green swapped in the atlas                                                   -> pure 11 red, run  0 red
//   M6   the atlas row indexed by x instead of z                                              -> pure 16 red, run  0 red
//   M7   layers sorted top-down                                                               -> pure 14 red, run 10 red
//   M8   texelAlpha lets tx == FX through                                                     -> pure  1 red, run  0 red
//   M9   the frame is one pixel too narrow                                                    -> pure  2 red, run  0 red
//   M10  the frame forgets the true model's top face                                          -> pure  6 red, run  0 red
//   M11  the depth range has no margin                                                        -> pure  1 red, run  0 red
//   M12  the raster lets the FARTHEST object win                                              -> pure  1 red, run  1 red
//   M13  the raster scans slices bottom-up (lowest wins)                                      -> pure  6 red, run  9 red
//   M14  the raster turns the other way                                                       -> pure  7 red, run  5 red
//   M15  the raster lifts DOWN                                                                -> pure  3 red, run  9 red
//   M16  the true raster's z slope has the wrong sign                                         -> pure  2 red, run  0 red
//   M17  the true raster's x slope has the wrong sign                                         -> pure  2 red, run  0 red
//   M18  the true raster's clip is inverted                                                   -> pure  0 red, run  0 red   <- 0 RED: an EQUIVALENT mutant, not a hole: the clip only shortens the walk, the per-cell bounds test discards the same cells
//   M19  the true raster takes the FARTHEST cell                                              -> pure  5 red, run  0 red
//   M20  gapReport counts a covered-by-both pixel as a miss                                   -> pure  3 red, run  0 red
//   M21  rasterDiff ignores alpha                                                             -> pure  1 red, run  0 red
//   M22  layoutGrid's yaws are i mod 360 (pattern fixed, re-run)                              -> pure  1 red, run  0 red
//   M23  stackCost counts 3 triangles a quad                                                  -> pure  1 red, run  0 red
//   M24  sixOverlapping packs the cells at 20                                                 -> pure  2 red, run  2 red
//   M25  the alpha test threshold is 0.1                                                      -> pure  1 red, run  0 red
//   M26  the shader does not flip the clip y                                                  -> pure  1 red, run  9 red
//   M27  the shader's depth is reversed                                                       -> pure  1 red, run  9 red
//   M28  the shader turns z the other way                                                     -> pure  0 red, run  5 red
//   M29  the shader's lift is added                                                           -> pure  1 red, run 10 red
//   M30  the shader divides the atlas by (height, width)                                      -> pure  0 red, run  9 red
//   M31  the shader dims the colour                                                           -> pure  1 red, run  9 red
//   T1   the instance count is one short                                                      -> pure  1 red, run 12 red
//   T2   the atlas is sampled linearly                                                        -> pure  1 red, run  9 red
//   T3   the depth test is off                                                                -> pure  1 red, run  1 red
//   T4   back faces are culled                                                                -> pure  1 red, run 10 red
//   T5   an object's x and z are swapped in the instance data                                 -> pure  1 red, run  1 red
//   T6   the turn's cosine and sine are swapped                                               -> pure  1 red, run  9 red
//   T7   the canvas has no alpha                                                              -> pure  0 red, run  0 red   <- 0 RED: an EQUIVALENT mutant: three r186 hard-codes alpha: true in the context attributes (vendor/three/three.module.js line 16426); T7b replaced it
//   T7b  the clear alpha is 1, not 0 (replaces T7)                                            -> pure  0 red, run  9 red
//   T8   readFrame does not flip the rows                                                     -> pure  0 red, run  9 red
//   T9   frustum culling is left on                                                           -> pure  1 red, run  0 red
//   T10  the origin uniform is (oy, ox)                                                       -> pure  1 red, run  9 red
//   T11  the depth uniform is a fixed range                                                   -> pure  1 red, run 10 red
//   T12  the texture premultiplies alpha                                                      -> pure  1 red, run  0 red
//   M22 first ran SKIPPED (its pattern ended '};' and the text ends '});'), and was re-run with the pattern fixed. 0-red results: M18 and T7, both equivalent mutants (above).
//
// ROUND F (2026-12-19): THE DEPTH RANGE FOR A FRAME. docs/sprite-stacking.md section 9 row S2 (Arm V's window byte-identical at N = 1000 to
// 30000) went RED on SwiftShader: depthRange covered every object, so the 24-bit depth step grew with the world and 17 to 62 of the window's
// 896,012 covered pixels flipped. The fix is outsideFrame() and depthRange(..., frame) (stacks wholly outside the frame no longer set the
// range), and stackMaterial passes its frame. The rows after "depthRange for a lean-0 view" and the stackMaterial wiring row are Round F's.
// Eight sabotages (each run against THIS gate, spriteStackScaleRun-selfcheck.mjs and spriteStackRun-selfcheck.mjs; reds are pure / scale run;
// the Round C Run gate stayed 0 red under every one; every file restored md5-identical, checked after the sweep):
//   D0   control (no change)                                                                  -> pure 0 red, scale 0 red
//   D1   depthRange ignores the frame (seen = objects)                                         -> pure 2 red, scale 1 red (S2)
//   D2   outsideFrame's right-edge bound is moved out by 1000 texels                           -> pure 2 red, scale 3 red
//   D3   outsideFrame ignores the frame's origin (ox = oy = 0)                                 -> pure 2 red, scale 0 red
//   D4   the empty-visible fallback is removed (use = seen)                                    -> pure 1 red, scale 0 red
//   D5   stackMaterial does not pass its frame to depthRange                                   -> pure 1 red, scale 1 red (S2)
//   D6   outsideFrame's four ORs made ANDs                                                     -> pure 6 red, scale 3 red
//   D7   outsideFrame's lower edge reads stack.top, not stack.top + 1                          -> pure 1 red, scale 0 red
//   D8   outsideFrame's lower edge forgets the frame's oy                                      -> pure 1 red, scale 0 red
//   D7 and D8 FIRST RAN 0 RED against this gate: the fixtures put the stacks far enough from the edge that a one-layer or a missing-oy error
//   did not reach the test. Two exact-edge rows were added (the bottom edge using the raised top, and oy honoured with oy: 100) and the whole
//   sweep was re-run; the table above is that re-run. D3 and D4 are 0 red on the scale gate by construction (its window frame has ox = oy = 0
//   and always has visible stacks); the pure gate carries those two.
//   NOT sabotaged: the G2-G5 and T1-T3 verdict lines (readings, which cannot go red by design), and the page's WEBGL_debug_renderer_info read (R8 covers the test of its answer).
//
// v4951 (the ship, 2026-12-21): the no-DOM row read the module through two hand-written comment regexes, which commentFalsePass cannot see
// and so named GENUINE (render/spriteStack.mjs mentions "window" in comments). It reads through sourceScan's noComments now. Two sabotages,
// each restored md5-identical: C1 the row reads the raw text -> 1 RED (that row, on the comments); C2 `const __w = typeof window;` appended
// to render/spriteStack.mjs -> 1 RED (that row).
//
// Run: node tools/ship/spriteStack-selfcheck.mjs      (exit 0 all pass, 1 on any fail)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { noComments } from "./sourceScan.mjs";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import {
    VIEWS, leanOf, quarterTurn, gridOf, stackFromVoxels, texelAlpha, discRadius, frameFor, depthRange, outsideFrame,
    cpuRaster, voxelRaster, gapReport, rasterDiff, layoutGrid, stackCost, sixOverlapping, STACK_VERT, STACK_FRAG,
} from "../../render/spriteStack.mjs";
import { stackTexture, stackGeometry, stackMaterial, stackMesh } from "../../render/spriteStackThree.js";
import { demoGroup, demoVoxels } from "../../render/spriteStackModel.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const px = (img, x, y) => { const o = (y * img.width + x) * 4; return [...img.data.subarray(o, o + 4)]; };
const count = (img) => { let n = 0; for (let i = 3; i < img.data.length; i += 4) if (img.data[i]) n++; return n; };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const ID = [{ x: 0, z: 0, yaw: 0 }];
const t0 = Date.now();

// ---- the model: the real voxeliser on a three.js group (render/spriteStackModel.mjs, shared with the Run gate) ----------------
const modelJson = () => demoVoxels(THREE, voxelizeObject, 24);
const J = modelJson();
const one = (x, y, z, r, g, b) => [x, y, z, r, g, b, 0];

console.log("\n1. THE VIEWS AND THE EXACT QUARTER TURN");
{
    ok("VIEWS names V1..V5 and TOP, frozen, with the numbers docs/sprite-stacking.md section 2 gives",
        Object.isFrozen(VIEWS) && Object.isFrozen(VIEWS.V1) && VIEWS.V1.k === 3 && VIEWS.V1.tilt === 1 && VIEWS.V1.lift === 1 &&
        VIEWS.V2.k === 4 && VIEWS.V2.tilt === 0.5 && VIEWS.V2.lift === 0.5 && VIEWS.V3.k === 4 && VIEWS.V3.tilt === 1 && VIEWS.V3.lift === 0.5 &&
        VIEWS.V4.k === 4 && VIEWS.V4.tilt === 0.5 && VIEWS.V4.lift === 1 && VIEWS.V5.k === 2 && VIEWS.TOP.lift === 0);
    ok("leanOf is lift over tilt: TOP 0, V3 0.5, V1 1, V2 1, V4 2", leanOf(VIEWS.TOP) === 0 && leanOf(VIEWS.V3) === 0.5 && leanOf(VIEWS.V1) === 1 && leanOf(VIEWS.V2) === 1 && leanOf(VIEWS.V4) === 2);
    const q = [0, 90, 180, 270, -90, 360, 450, -180].map(quarterTurn);
    ok("quarterTurn is EXACT at multiples of 90, with no 6e-17 where a pixel edge needs a 0 (negative and over-a-turn yaws too)",
        same([q[0].c, q[0].s, q[1].c, q[1].s, q[2].c, q[2].s, q[3].c, q[3].s], [1, 0, 0, 1, -1, 0, 0, -1]) &&
        q[4].c === 0 && q[4].s === -1 && q[5].c === 1 && q[5].s === 0 && q[6].c === 0 && q[6].s === 1 && q[7].c === -1 && q[7].s === 0 &&
        q[1].c === 0 && !Object.is(q[1].c, -0), `Math.cos(PI/2) is ${Math.cos(Math.PI / 2)}`);
    const a = quarterTurn(17), r = (17 * Math.PI) / 180;
    ok("any other yaw is the ordinary cosine and sine, and (c, s) is a rotation: c*c + s*s is 1", a.c === Math.cos(r) && a.s === Math.sin(r) && Math.abs(a.c * a.c + a.s * a.s - 1) < 1e-15);
}

console.log("\n2. THE STACK IS THE VOXELS (P1), ON THE REAL VOXELISER'S OUTPUT");
{
    const grp = demoGroup(THREE);
    ok("demoGroup is the model the rows are read on: six meshes (a box, four wheels, a sphere) of plain colours, and demoVoxels voxelises it with the engine's own voxelizeObject", grp.children.length === 6 && grp.children.every((m) => m.isMesh) && demoVoxels(THREE, voxelizeObject, 24).voxels.length === 3690);
}
const ST = stackFromVoxels(J), GR = gridOf(J);
{
    ok("the voxeliser's model is 24 x 18 x 17 with 3690 voxels (the numbers the registration's cost rows were written against)", J.dims.join("x") === "24x18x17" && J.voxels.length === 3690, `${J.dims.join("x")}, ${J.voxels.length} voxels`);
    ok("P1: the number of solid texels in the stack equals the voxel count exactly", ST.texels === J.voxels.length && ST.texels === 3690);
    let allThere = true, bad = null;
    const [FX] = ST.foot, A = ST.atlas;
    const tileOfLayer = new Map(ST.slices.map((s) => [s.layer, s.tile]));
    for (const v of J.voxels) {
        const tile = tileOfLayer.get(v[1]);
        const tc = tile % A.cols, tr = Math.floor(tile / A.cols);
        const o = ((tr * ST.foot[1] + v[2]) * A.width + tc * FX + v[0]) * 4;
        if (!(A.data[o] === v[3] && A.data[o + 1] === v[4] && A.data[o + 2] === v[5] && A.data[o + 3] === 255)) { allThere = false; bad = v; break; }
    }
    ok("P1: every voxel is ONE texel at its (x, z) in the tile of its layer, with its own r, g, b (exact)", allThere, bad ? "first wrong: " + JSON.stringify(bad) : "3690 of 3690");
    let solidTexels = 0; for (let i = 3; i < A.data.length; i += 4) if (A.data[i] === 255) solidTexels++;
    ok("P1: and there is no other solid texel anywhere in the atlas (the count of alpha-255 texels is the voxel count, every alpha is 0 or 255)", solidTexels === 3690 && [...new Set(Array.from({ length: A.data.length / 4 }, (_, i) => A.data[i * 4 + 3]))].sort().join() === "0,255");
    ok("one tile per non-empty layer: 18 layers, 18 slices at y = 0..17, each reading its own tile, and the atlas holds them in a grid", ST.tiles === 18 && ST.slices.length === 18 && ST.slices.every((s, i) => s.y === i && s.layer === i && s.tile === i) && A.cols * A.rows >= 18 && A.width === A.cols * ST.foot[0] && A.height === A.rows * ST.foot[1], `atlas ${A.width} x ${A.height}, ${A.cols} x ${A.rows} tiles`);
    ok("the footprint is the dims padded UP TO EVEN (24 x 17 -> 24 x 18) so the turntable's centre is a texel corner; gridOf agrees", ST.foot.join("x") === "24x18" && GR.foot.join("x") === "24x18");
    ok("gridOf packs the colour and the solid flag at the voxeliser's own index ((x*DY+y)*DZ+z)", J.voxels.every((v) => { const id = (v[0] * 18 + v[1]) * 17 + v[2]; return GR.solid[id] === 1 && GR.rgb[id] === ((v[3] << 16) | (v[4] << 8) | v[5]); }) && GR.solid.reduce((a, b) => a + b, 0) === 3690);
    ok("texelAlpha reads the atlas: 255 on a voxel, 0 on an empty texel, 0 outside the footprint", (() => { const v = J.voxels[0], tile = tileOfLayer.get(v[1]); return texelAlpha(ST, tile, v[0], v[2]) === 255 && texelAlpha(ST, tile, 23, 17) === 0 && texelAlpha(ST, tile, -1, 0) === 0 && texelAlpha(ST, tile, 24, 0) === 0 && texelAlpha(ST, tile, 0, 18) === 0; })());
    const S2 = stackFromVoxels(J, { sub: 2 });
    ok("sub = 2 gives TWO slices a layer, at y = layer and layer + 0.5, reading the layer's one tile: 36 slices, 18 tiles, the same 3690 texels", S2.slices.length === 36 && S2.tiles === 18 && S2.texels === 3690 && S2.slices[0].y === 0 && S2.slices[1].y === 0.5 && S2.slices[1].tile === S2.slices[0].tile && S2.top === 17.5 && S2.sub === 2);
    let msg = ""; try { stackFromVoxels(J, { sub: 1.5 }); } catch (e) { msg = String(e.message); }
    let msg0 = ""; try { stackFromVoxels(J, { sub: 0 }); } catch (e) { msg0 = String(e.message); }
    ok("a sub that is not a whole number of slices (1.5, 0) is refused by name", /whole number of slices/.test(msg) && /whole number of slices/.test(msg0));
    ok("an empty layer makes no slice (a model with layers 0 and 5 only has two quads), but y still names the layer", (() => { const s = stackFromVoxels({ dims: [2, 6, 2], voxels: [one(0, 0, 0, 1, 2, 3), one(1, 5, 1, 4, 5, 6)] }); return s.slices.length === 2 && s.slices[1].y === 5 && s.top === 5 && s.bottom === 0; })());
    ok("discRadius is half the footprint's diagonal", Math.abs(discRadius(ST) - Math.hypot(24, 18) / 2) < 1e-12 && discRadius(ST) === 15);
}

console.log("\n3. THE RASTER, AGAINST PIXELS DERIVED BY HAND (a one-voxel model, so no implementation is in the expected values)");
{
    // dims 2x2x2, one red voxel at (0,0,0): foot 2x2, centre (1,1). Cell (0,0) is x' in [-1,0), z' in [-1,0), y = 0.
    // V1: k 3, tilt 1, lift 1.  R = hypot(2,2)/2 = 1.4142; minSx = -4.24 -> ox 5, W = 4 + 5 + ... = 10; minSy = 3*(-1.4142 - 1*(0+1)) = -7.24 -> oy 8; maxSy = 3*1.4142 = 4.24 -> H = 5 + 8 = 13
    const j1 = { dims: [2, 2, 2], voxels: [one(0, 0, 0, 255, 0, 0)] };
    const s1 = stackFromVoxels(j1), f1 = frameFor(s1, VIEWS.V1);
    ok("frameFor, by hand: V1 on the 2x2 one-voxel model is 10 x 13 pixels with the origin at (5, 8) -- whole numbers", f1.width === 10 && f1.height === 13 && f1.ox === 5 && f1.oy === 8, `${f1.width} x ${f1.height} at (${f1.ox}, ${f1.oy})`);
    const r0 = cpuRaster(s1, VIEWS.V1, ID, f1);
    let rect = true; for (let y = 0; y < 13; y++) for (let x = 0; x < 10; x++) { const want = x >= 2 && x <= 4 && y >= 5 && y <= 7; if ((px(r0, x, y)[3] === 255) !== want) rect = false; }
    ok("cpuRaster, by hand: the voxel is the 3 x 3 pixel block at columns 2..4, rows 5..7, in its own red, and nothing else is covered", rect && same(px(r0, 3, 6), [255, 0, 0, 255]) && count(r0) === 9);
    const r90 = cpuRaster(s1, VIEWS.V1, [{ x: 0, z: 0, yaw: 90 }], f1);
    let rect90 = true; for (let y = 0; y < 13; y++) for (let x = 0; x < 10; x++) { const want = x >= 5 && x <= 7 && y >= 5 && y <= 7; if ((px(r90, x, y)[3] === 255) !== want) rect90 = false; }
    ok("a quarter turn moves it, by hand: at yaw 90 the block is at columns 5..7 (the cell is on the other side of the centre), same rows", rect90 && count(r90) === 9);
    // two layers: red at layer 0, green at layer 1, same column. V1 lift 1 => layer 1 is 3 px higher. Frame from the two-layer stack.
    const j2 = { dims: [2, 2, 2], voxels: [one(0, 0, 0, 255, 0, 0), one(0, 1, 0, 0, 255, 0)] };
    const s2 = stackFromVoxels(j2), f2 = frameFor(s2, VIEWS.V1), r2 = cpuRaster(s2, VIEWS.V1, ID, f2);
    ok("lift, by hand: the second layer is drawn 3 pixels (k * lift) ABOVE the first -- green over red, the two blocks stacked, 18 pixels", same(px(r2, f2.ox - 2, f2.oy - 3 - 1), [255, 0, 0, 255]) === false && count(r2) === 18 &&
        same(px(r2, f2.ox - 2, f2.oy - 6 + 1), [0, 255, 0, 255]) && same(px(r2, f2.ox - 2, f2.oy - 3 + 1), [255, 0, 0, 255]));
    // top-down, same column, green above red: the nearer layer hides the other completely
    const rt = cpuRaster(s2, VIEWS.TOP, ID, frameFor(s2, VIEWS.TOP));
    let allGreen = true, n = 0; for (let i = 0; i < rt.width * rt.height; i++) if (rt.data[i * 4 + 3]) { n++; if (!(rt.data[i * 4] === 0 && rt.data[i * 4 + 1] === 255 && rt.data[i * 4 + 2] === 0)) allGreen = false; }
    ok("nearest wins, by hand: looking straight down at red under green shows only green (16 pixels at k 4), none of the red", allGreen && n === 16, `${n} covered pixels`);
    // the TRUE model of the same one voxel, by hand, at lean 1: a unit cube at x' in [-1,0), z' in [-1,0), y in [0,1) seen along (0,1,1) with k 3.
    // sy = 3*(z' - y) + oy, z' - y in (-2, 0): every (x', w) with w in that range is some point of the cube, so the picture is a FULL rectangle,
    // 3 columns x 6 rows (rows oy-6..oy-1), while the stack's one plane at y = 0 covers only its bottom 3 rows (oy-3..oy-1): the top face is the part it lacks.
    const gr1 = gridOf(j1), tr = voxelRaster(gr1, VIEWS.V1, 0, f1), g1 = gapReport(r0, tr);
    let blk = true; for (let y = 0; y < 13; y++) for (let x = 0; x < 10; x++) { const want = x >= 2 && x <= 4 && y >= 2 && y <= 7; if ((px(tr, x, y)[3] === 255) !== want) blk = false; }
    ok("voxelRaster, by hand, lean 1: the one voxel is the FULL 3 x 6 block at columns 2..4, rows 2..7, red -- 18 pixels (the cube's top face and front face together)", blk && count(tr) === 18 && same(px(tr, 3, 3), [255, 0, 0, 255]));
    ok("gapReport, by hand: the stack's 9 pixels lie inside the true 18, so it misses 9 of 18 (the top face's band), adds none, and the colours agree", g1.covered === 18 && g1.miss === 9 && g1.extra === 0 && g1.colour === 0 && g1.missFraction === 0.5);
    const tr90 = voxelRaster(gr1, VIEWS.V1, 90, f1);
    let blk90 = true; for (let y = 0; y < 13; y++) for (let x = 0; x < 10; x++) { const want = x >= 5 && x <= 7 && y >= 2 && y <= 7; if ((px(tr90, x, y)[3] === 255) !== want) blk90 = false; }
    ok("voxelRaster, by hand, yaw 90: the same cube's block moves to columns 5..7 and keeps rows 2..7 (the turn is about the footprint's centre)", blk90 && count(tr90) === 18);
    ok("an empty stack draws nothing (a frame the size of a disc, no covered pixel)", (() => { const se = stackFromVoxels({ dims: [2, 2, 2], voxels: [] }); return count(cpuRaster(se, VIEWS.V1, ID, frameFor(se, VIEWS.V1))) === 0; })());
}

console.log("\n4. P2: LOOKING STRAIGHT DOWN, THE STACK IS THE VOXELS; P3: A QUARTER TURN IS A ROTATION OF THE VOXELS");
{
    const fr = frameFor(ST, VIEWS.TOP);
    for (const yaw of [0, 90, 180, 270]) {
        const a = cpuRaster(ST, VIEWS.TOP, [{ x: 0, z: 0, yaw }], fr), b = voxelRaster(GR, VIEWS.TOP, yaw, fr), d = rasterDiff(a, b);
        ok(`P2: lean 0, yaw ${yaw}: cpuRaster equals voxelRaster on every pixel, coverage and colour`, d.differ === 0 && d.covered > 5000, `${d.covered} covered pixels, ${d.differ} differ`);
    }
    // rotate the (padded) voxel list by 90 degrees about the footprint centre, re-stack at yaw 0
    const turn90 = (json, foot) => ({ dims: [foot[1], json.dims[1], foot[0]], voxels: json.voxels.map((v) => [foot[1] - 1 - v[2], v[1], v[0], v[3], v[4], v[5], v[6]]) });
    for (const [name, view] of [["V1", VIEWS.V1], ["V2", VIEWS.V2]]) {
        let jr = J, fo = ST.foot;
        for (const yaw of [90, 180, 270]) {
            const t = turn90(jr, fo); jr = t; fo = [fo[1], fo[0]];
            const sr = stackFromVoxels(jr), fa = frameFor(ST, view), fb = frameFor(sr, view);
            const a = cpuRaster(ST, view, [{ x: 0, z: 0, yaw }], fa), b = cpuRaster(sr, view, ID, fb);
            const d = rasterDiff(a, b);
            ok(`P3: ${name}, yaw ${yaw}: the stack turned equals the voxel list turned and re-stacked at yaw 0, pixel for pixel (same frame: ${fa.width}x${fa.height} at ${fa.ox},${fa.oy})`,
                fa.width === fb.width && fa.height === fb.height && fa.ox === fb.ox && fa.oy === fb.oy && d.differ === 0 && d.covered > 3000, `${d.covered} covered, ${d.differ} differ`);
        }
    }
}

console.log("\n5. G1 TO G5: WHAT A STACK OF SLICES LOSES AGAINST THE SAME VOXELS, AS THE VIEW LEANS (registered bounds, read once)");
const G = {};
{
    const read = (view, stack = ST, frame = null) => {
        const fr = frame || frameFor(stack, view), a = cpuRaster(stack, view, ID, fr), b = voxelRaster(GR, view, 0, fr);
        return gapReport(a, b);
    };
    const g0 = read(VIEWS.TOP), g05 = read(VIEWS.V3), g1a = read(VIEWS.V1), g1b = read(VIEWS.V2), g2 = read(VIEWS.V4);
    const S2 = stackFromVoxels(J, { sub: 2 }), frame1 = frameFor(ST, VIEWS.V4), g2s = read(VIEWS.V4, S2, frame1), g2b = read(VIEWS.V4, ST, frame1);
    Object.assign(G, { g0, g05, g1a, g1b, g2, g2s, g2b });
    const pct = (g) => (100 * g.missFraction).toFixed(2) + " %";
    say(`READING (registered rows G1-G5; the miss is the true model's covered pixels the stack leaves EMPTY): lean 0 ${pct(g0)} of ${g0.covered}; lean 0.5 ${pct(g05)} of ${g05.covered}; lean 1 V1 ${pct(g1a)} of ${g1a.covered}, V2 ${pct(g1b)} of ${g1b.covered}; lean 2 ${pct(g2)} of ${g2.covered}`);
    say(`READING (extra and colour): the stack's pixels the true model lacks and the colours that differ where both cover -- lean 0 ${g0.extra}/${g0.colour}; 0.5 ${g05.extra}/${g05.colour}; 1 (V1) ${g1a.extra}/${g1a.colour}; 1 (V2) ${g1b.extra}/${g1b.colour}; 2 ${g2.extra}/${g2.colour}`);
    say(`READING (G5): lean 2 with one slice per layer misses ${pct(g2b)} (${g2b.miss} pixels); with two slices per layer ${pct(g2s)} (${g2s.miss} pixels), at ${S2.slices.length} quads a stack against ${ST.slices.length}`);
    ok("G1: at lean 0 the stack misses NONE of the true model's covered pixels, adds none, and every colour agrees", g0.miss === 0 && g0.extra === 0 && g0.colour === 0 && g0.covered > 5000, `${g0.miss} missed, ${g0.extra} extra, ${g0.colour} colours differ`);
    // *** G2 TO G5 ARE FORECASTS ABOUT THE TECHNIQUE, NOT PROPERTIES OF THIS CODE. *** They print HELD or MISSED against the bounds registered in
    // docs/sprite-stacking.md section 3 (unmoved) and do not fail the gate: a forecast that misses is a finding, and a gate left red by
    // one would be a gate nobody can run. G1 is different -- at lean 0 the stack IS the voxels, so a miss there is a defect in the
    // reference, and it stays a pass/fail row above.
    const verdict = (held) => (held ? "HELD" : "MISSED");
    const g2held = g1a.missFraction <= 0.03 && g1b.missFraction <= 0.03, g3held = g2.missFraction >= 0.10;
    const g4held = g0.missFraction <= g05.missFraction && g05.missFraction <= g1b.missFraction && g1b.missFraction <= g2.missFraction, g5held = g2s.miss <= g2b.miss / 2;
    G.verdicts = { G2: g2held, G3: g3held, G4: g4held, G5: g5held };
    say(`G2 ${verdict(g2held)}: at lean 1 (V1 and V2, yaw 0) the stack misses at most 3 percent of the true model's covered pixels -- V1 ${pct(g1a)}, V2 ${pct(g1b)}`);
    say(`G3 ${verdict(g3held)}: at lean 2 (V4, yaw 0) the stack misses at least 10 percent of them -- ${pct(g2)}`);
    say(`G4 ${verdict(g4held)}: the miss fraction is non-decreasing over lean 0, 0.5, 1, 2 (TOP, V3, V2, V4; ties count as non-decreasing) -- ${[g0, g05, g1b, g2].map(pct).join(" <= ")}`);
    say(`G5 ${verdict(g5held)}: lean 2 with two slices per layer misses at most HALF what the one-slice stack misses -- ${g2s.miss} against half of ${g2b.miss} (${g2b.miss / 2})`);
    ok("the four forecast verdicts are computed from the numbers read (a verdict is HELD exactly when the registered bound holds): G2 needs both lean-1 views at or under 0.03, G3 the lean-2 view at or over 0.10",
        g2held === (Math.max(g1a.missFraction, g1b.missFraction) <= 0.03) && g3held === (g2.missFraction >= 0.1) && typeof g4held === "boolean" && typeof g5held === "boolean");
    // UNREGISTERED DIAGNOSTIC, added after the registered read above was seen (G2 and G3 missed): is some of the miss the plane convention
    // (slice i at the layer's bottom face, so a stack's top surface sits one layer-lift lower than the true model's) and not gaps between slices?
    {
        const mid = stackFromVoxels(J, { phase: 0.5 }), topf = stackFromVoxels(J, { phase: 1 });
        const at = (st, view) => { const fr = frameFor(ST, view); return gapReport(cpuRaster(st, view, ID, fr), voxelRaster(GR, view, 0, fr)); };
        const rows = [["V2 (lean 1)", VIEWS.V2], ["V4 (lean 2)", VIEWS.V4]].map(([n, v]) => `${n}: phase 0 ${pct(at(ST, v))}, 0.5 ${pct(at(mid, v))}, 1 ${pct(at(topf, v))}`);
        say(`DIAGNOSTIC, NOT REGISTERED (added after G2 and G3 were read): where in its layer the slice sits -- ${rows.join("; ")}`);
        G.phase = rows;
        // and WHERE the misses are: the rows of the picture they fall in, against the rows the true model covers
        const fr2 = frameFor(ST, VIEWS.V2), sa = cpuRaster(ST, VIEWS.V2, ID, fr2), tr = voxelRaster(GR, VIEWS.V2, 0, fr2);
        let m0 = Infinity, m1 = -Infinity, t0r = Infinity, t1r = -Infinity;
        for (let y = 0; y < fr2.height; y++) for (let x = 0; x < fr2.width; x++) { const i = (y * fr2.width + x) * 4 + 3; if (tr.data[i]) { t0r = Math.min(t0r, y); t1r = Math.max(t1r, y); if (!sa.data[i]) { m0 = Math.min(m0, y); m1 = Math.max(m1, y); } } }
        say(`DIAGNOSTIC, NOT REGISTERED: at V2 the missed pixels lie in rows ${m0}..${m1} of the picture; the true model covers rows ${t0r}..${t1r} (${(100 * (m1 - t0r + 1) / (t1r - t0r + 1)).toFixed(0)} percent of the silhouette's height, from its top)`);
        G.missRows = [m0, m1, t0r, t1r];
        ok("the miss-row diagnostic finds the misses it was asked about: a lean-1 stack misses pixels, all of them at or below the silhouette's first row", Number.isFinite(m0) && m0 >= t0r && m1 <= t1r);
    }
    ok("phase moves every slice up inside its layer (0.5: y = layer + 0.5) and is refused outside 0..1; the texel count does not change", (() => { const m = stackFromVoxels(J, { phase: 0.5 }); let msg = ""; try { stackFromVoxels(J, { phase: 1.5 }); } catch (e) { msg = String(e.message); } return m.slices[0].y === 0.5 && m.slices[17].y === 17.5 && m.texels === 3690 && /phase must be between 0 and 1/.test(msg); })());
    ok("the gap report is the raster's own: covered, miss, extra and colour for identical rasters read 0 missed, 0 extra, 0 colours", (() => { const r = cpuRaster(ST, VIEWS.TOP, ID, frameFor(ST, VIEWS.TOP)); const g = gapReport(r, r); return g.miss === 0 && g.extra === 0 && g.colour === 0 && g.covered === g.both && g.covered > 5000; })());
    ok("gapReport sees a missing pixel, an extra one and a changed colour, and names the first miss", (() => {
        const a = { width: 2, height: 1, data: new Uint8Array([9, 9, 9, 255, 0, 0, 0, 0]) }, b = { width: 2, height: 1, data: new Uint8Array([9, 9, 8, 255, 5, 5, 5, 255]) };
        const g = gapReport(a, b); return g.covered === 2 && g.miss === 1 && g.colour === 1 && g.firstMiss.x === 1 && gapReport(b, a).extra === 1;
    })());
    ok("gapReport and rasterDiff refuse rasters of different sizes", (() => { let n = 0; for (const f of [gapReport, rasterDiff]) { try { f({ width: 1, height: 1, data: new Uint8Array(4) }, { width: 2, height: 1, data: new Uint8Array(8) }); } catch { n++; } } return n === 2; })());
    ok("rasterDiff sees a pixel that differs ONLY in alpha (black covered against black uncovered): the byte-for-byte rows of the Run gate depend on it", (() => {
        const a = { width: 1, height: 1, data: new Uint8Array([0, 0, 0, 255]) }, b = { width: 1, height: 1, data: new Uint8Array([0, 0, 0, 0]) };
        const d = rasterDiff(a, b); return d.differ === 1 && d.covered === 1 && d.first.a[3] === 255 && d.first.b[3] === 0;
    })());
    ok("rasterDiff names the first differing pixel and counts against the covered pixels", (() => {
        const a = { width: 2, height: 1, data: new Uint8Array([1, 2, 3, 255, 0, 0, 0, 0]) }, b = { width: 2, height: 1, data: new Uint8Array([1, 2, 4, 255, 0, 0, 0, 0]) };
        const d = rasterDiff(a, b); return d.differ === 1 && d.covered === 1 && d.fraction === 1 && d.first.x === 0 && d.first.a[2] === 3 && d.first.b[2] === 4 && rasterDiff(a, a).differ === 0;
    })());
}

console.log("\n6. THE FRAME AND THE DEPTH RANGE A GPU RENDER IS FED");
{
    const objs = [{ x: 0, z: 0, yaw: 0 }, { x: 40, z: 10, yaw: 33 }, { x: -20, z: 30, yaw: 90 }];
    for (const [name, view] of [["V1", VIEWS.V1], ["V2", VIEWS.V2], ["V4", VIEWS.V4], ["TOP", VIEWS.TOP], ["V5", VIEWS.V5]]) {
        const f = frameFor(ST, view, objs);
        ok(`frameFor ${name}: width, height, ox and oy are whole numbers (a pixel edge is a texel edge only if the origin is on a pixel edge)`, [f.width, f.height, f.ox, f.oy].every(Number.isInteger) && f.width > 0 && f.height > 0, `${f.width} x ${f.height} at (${f.ox}, ${f.oy})`);
    }
    // nothing the stack can draw is clipped: the one-pixel border of the frame is empty at every yaw, for two views
    let clean = true, worst = "";
    for (const view of [VIEWS.V1, VIEWS.V4]) for (const yaw of [0, 17, 45, 90, 123, 180, 270]) {
        const f = frameFor(ST, view), r = cpuRaster(ST, view, [{ x: 0, z: 0, yaw }], f);
        for (let x = 0; x < f.width; x++) if (px(r, x, 0)[3] || px(r, x, f.height - 1)[3]) { clean = false; worst = `${yaw} deg top/bottom`; }
        for (let y = 0; y < f.height; y++) if (px(r, 0, y)[3] || px(r, f.width - 1, y)[3]) { clean = false; worst = `${yaw} deg side`; }
    }
    ok("the frame holds the stack at every yaw: the outer ring of pixels is empty at yaws 0, 17, 45, 90, 123, 180, 270 in V1 and V4", clean, worst);
    let cleanT = true, worstT = "";
    for (const view of [VIEWS.V1, VIEWS.V4]) for (const yaw of [0, 90, 180, 270]) {
        const f = frameFor(ST, view), r = voxelRaster(GR, view, yaw, f);
        for (let x = 0; x < f.width; x++) if (px(r, x, 0)[3] || px(r, x, f.height - 1)[3]) { cleanT = false; worstT = `${yaw} deg top/bottom`; }
        for (let y = 0; y < f.height; y++) if (px(r, 0, y)[3] || px(r, f.width - 1, y)[3]) { cleanT = false; worstT = `${yaw} deg side`; }
    }
    ok("and it holds the TRUE model too (voxelRaster's ring is empty at the four quarter turns in V1 and V4: the top face at y = layers is inside the frame)", cleanT, worstT);
    const dr = depthRange(ST, VIEWS.V1, objs);
    let inside = true;
    for (const o of objs) for (const sl of ST.slices) for (const dz of [-discRadius(ST), discRadius(ST)]) { const c = VIEWS.V1.tilt * sl.y + VIEWS.V1.lift * (o.z + dz); if (!(c > dr.min && c < dr.max)) inside = false; }
    ok("depthRange: every slice corner's closeness is strictly inside (min, max), with the one-unit margin", inside && dr.max - dr.min > 0, `${dr.min.toFixed(1)} .. ${dr.max.toFixed(1)}`);
    ok("depthRange for a lean-0 view is set by height alone (tilt * y), not by z", (() => { const a = depthRange(ST, VIEWS.TOP, [{ x: 0, z: 0, yaw: 0 }]), b = depthRange(ST, VIEWS.TOP, [{ x: 0, z: 500, yaw: 0 }]); return a.min === b.min && a.max === b.max; })());
    // ROUND F (2026-12-19): the depth range counts only the stacks that can reach the frame (a world bigger than the window must not spread the depth buffer over what is never drawn).
    {
        const FR = { width: 1280, height: 720, ox: 0, oy: 0 }, V5 = VIEWS.V5, R = discRadius(ST), inObj = { x: 100, z: 100, yaw: 0 }, edgeX = FR.width / V5.k + R;
        ok("outsideFrame: a stack whose disc just clears the right edge is outside and one a texel short of it is not; one wholly above the frame, left of it or below it is outside; the middle is not",
            outsideFrame({ x: edgeX + 0.01, z: 100 }, ST, V5, FR) && !outsideFrame({ x: edgeX - 1, z: 100 }, ST, V5, FR) && outsideFrame({ x: 100, z: -R - 100 }, ST, V5, FR) && outsideFrame({ x: -R - 1, z: 100 }, ST, V5, FR)
            && outsideFrame({ x: 100, z: 1000 }, ST, V5, FR) && !outsideFrame(inObj, ST, V5, FR));
        ok("outsideFrame honours the frame's origin: the same stack that is outside a frame at (0, 0) is inside one whose origin is 200 pixels to the left",
            outsideFrame({ x: edgeX + 50, z: 100 }, ST, V5, FR) && !outsideFrame({ x: edgeX + 50, z: 100 }, ST, V5, { ...FR, ox: -200 }));
        const zBelow = (FR.height / V5.k + V5.lift * (ST.top + 1)) / V5.tilt + R, zAbove = (V5.lift * ST.bottom - 25) / V5.tilt - R;     // syMin == the frame's height exactly; syMax == -50 pixels
        ok("outsideFrame at the BOTTOM edge is exact, and it reads the stack's raised top (top + 1 layers): a stack whose raised top just reaches the bottom edge is outside, half a texel higher is not",
            outsideFrame({ x: 100, z: zBelow + 0.01 }, ST, V5, FR) && !outsideFrame({ x: 100, z: zBelow - 0.5 }, ST, V5, FR), `edge at z = ${zBelow.toFixed(2)}`);
        ok("outsideFrame honours the frame's vertical origin too: a stack 50 pixels above a frame at (0, 0) is outside it and inside a frame whose origin is 100 pixels down",
            outsideFrame({ x: 100, z: zAbove }, ST, V5, FR) && !outsideFrame({ x: 100, z: zAbove }, ST, V5, { ...FR, oy: 100 }), `z = ${zAbove.toFixed(2)}`);
        const far = { x: 5000, z: 5000, yaw: 0 }, edge = { x: edgeX - 3, z: 100, yaw: 0 };
        const all = depthRange(ST, V5, [inObj, far]), seen = depthRange(ST, V5, [inObj, far], FR), alone = depthRange(ST, V5, [inObj]);
        ok("depthRange with a frame ignores a stack wholly outside it (equal, to the bit, to the range of the visible stack alone), and without a frame it still covers every stack (the Round C behaviour)",
            seen.min === alone.min && seen.max === alone.max && all.max > seen.max + 4000 && all.min === alone.min, `with the frame ${seen.min.toFixed(1)} .. ${seen.max.toFixed(1)}; without ${all.min.toFixed(1)} .. ${all.max.toFixed(1)}`);
        const e1 = depthRange(ST, V5, [inObj, edge], FR), e2 = depthRange(ST, V5, [inObj, edge]);
        ok("a stack that only PARTLY reaches the frame still counts (its disc crosses the edge by 3 texels)", e1.min === e2.min && e1.max === e2.max);
        const none = depthRange(ST, V5, [far, { x: 6000, z: 6000, yaw: 0 }], FR), noneAll = depthRange(ST, V5, [far, { x: 6000, z: 6000, yaw: 0 }]);
        ok("if no stack can reach the frame the range covers them all, as before (never an empty range)", none.min === noneAll.min && none.max === noneAll.max && Number.isFinite(none.min) && none.max > none.min);
    }
}

console.log("\n7. MORE THAN ONE STACK: THE NEAREST WINS, AND THE ORDER OF THE LIST IS NOT A PARAMETER (the reference for E4)");
{
    const objs = sixOverlapping();
    const fr = frameFor(ST, VIEWS.V1, objs), base = cpuRaster(ST, VIEWS.V1, objs, fr);
    const perm = [3, 0, 5, 1, 4, 2].map((i) => objs[i]), rev = [...objs].reverse();
    // the footprints are disjoint in the world (half extents 12 x 9 at yaws 0 and 180, 9 x 12 at 90 and 270) ...
    const half = (o) => (o.yaw % 180 === 0 ? [12, 9] : [9, 12]);
    let disjoint = true;
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const a = half(objs[i]), b = half(objs[j]); if (!(Math.abs(objs[i].x - objs[j].x) >= a[0] + b[0] || Math.abs(objs[i].z - objs[j].z) >= a[1] + b[1])) disjoint = false; }
    // ... and the pictures overlap on screen, which is what makes an order test a test of depth
    const alone = objs.map((o) => cpuRaster(ST, VIEWS.V1, [o], fr));
    let twice = 0; for (let i = 0; i < fr.width * fr.height; i++) { let c = 0; for (const a of alone) if (a.data[i * 4 + 3]) c++; if (c >= 2) twice++; }
    ok("sixOverlapping: six stacks on a 26-texel grid at quarter turns -- footprints disjoint in the world, yet their pictures overlap on screen (so the order test is not vacuous)", objs.length === 6 && disjoint && twice > 300 && objs.map((o) => o.yaw).join() === "0,90,180,270,0,90", `${twice} pixels are covered by two or more stacks`);
    ok("six overlapping stacks: the raster is the same bytes for the list in any order (permuted, reversed)", rasterDiff(base, cpuRaster(ST, VIEWS.V1, perm, fr)).differ === 0 && rasterDiff(base, cpuRaster(ST, VIEWS.V1, rev, fr)).differ === 0 && count(base) > 8000, `${count(base)} covered pixels`);
    // two objects of ONE stack, overlapping on screen, at different heights: the nearer layer wins whatever the list order.
    // S: red at layer 0 cell (0,0), blue at layer 1 cell (1,0). Looking down (TOP), object B at x = +1 puts ITS red cell exactly under A's blue cell.
    const S = stackFromVoxels({ dims: [2, 2, 2], voxels: [one(0, 0, 0, 255, 0, 0), one(1, 1, 0, 0, 0, 255)] });
    const A = { x: 0, z: 0, yaw: 0 }, B = { x: 1, z: 0, yaw: 0 }, fo = frameFor(S, VIEWS.TOP, [A, B]);
    const ab = cpuRaster(S, VIEWS.TOP, [A, B], fo), ba = cpuRaster(S, VIEWS.TOP, [B, A], fo);
    // the shared world cell is x' in [0,1) (4 pixels at k 4: columns ox..ox+3), z' in [-1,0) (rows oy-4..oy-1)
    const shared = [px(ab, fo.ox + 1, fo.oy - 2), px(ba, fo.ox + 1, fo.oy - 2), px(ab, fo.ox + 3, fo.oy - 4), px(ab, fo.ox + 0, fo.oy - 1)];
    ok("two stacks, overlapping, at different heights: where A's blue (y = 1) lies over B's red (y = 0) the pixel is BLUE, in either list order, on all 16 pixels of the shared cell",
        shared.every((p) => same(p, [0, 0, 255, 255])) && rasterDiff(ab, ba).differ === 0, `${shared.map((p) => p.join(",")).join(" | ")}`);
    ok("and either side of it is that stack's own colour: B's blue to the right of the shared cell, A's red to the left", same(px(ab, fo.ox + 5, fo.oy - 2), [0, 0, 255, 255]) && same(px(ab, fo.ox - 2, fo.oy - 2), [255, 0, 0, 255]));
    const L = layoutGrid(100, ST, VIEWS.V5, 1280, 720), L2 = layoutGrid(1000, ST, VIEWS.V5, 1280, 720);
    ok("layoutGrid fills a window: 100 and 1000 stacks, positions inside the frame, a different yaw each (i*37 mod 360), the frame is the window at origin 0,0",
        L.objects.length === 100 && L2.objects.length === 1000 && L.frame.width === 1280 && L.frame.height === 720 && L.frame.ox === 0 && L.frame.oy === 0 &&
        L2.objects.every((o) => o.x * VIEWS.V5.k > 0 && o.x * VIEWS.V5.k < 1280 && o.z * VIEWS.V5.k * VIEWS.V5.tilt > 0 && o.z * VIEWS.V5.k * VIEWS.V5.tilt < 720) && L2.objects[1].yaw === 37 && L2.objects[10].yaw === 10 * 37 % 360);
    const c1 = stackCost(ST, VIEWS.V5, 1000, 1280, 720), c0 = stackCost(ST, VIEWS.V5, 100, 1280, 720);
    ok("stackCost: 100 stacks are 1800 quads and 3600 triangles, 1000 are 18000 and 36000, and the pixel area scales with the count", c0.quads === 1800 && c0.triangles === 3600 && c1.quads === 18000 && c1.triangles === 36000 && Math.abs(c1.quadPixels / c0.quadPixels - 10) < 1e-9);
    say(`READING (cost arithmetic, V5 at 1280 x 720): 1000 stacks are ${c1.quads} quads covering ${(c1.quadPixels / 1e6).toFixed(1)} Mpx, an overdraw of ${c1.overdraw.toFixed(1)}x the window; 100 stacks ${(c0.quadPixels / 1e6).toFixed(2)} Mpx (${c0.overdraw.toFixed(2)}x)`);
}

console.log("\n8. THE THREE.JS SIDE THAT NEEDS NO GL: THE GEOMETRY, THE MATERIAL, THE TEXTURE, AND THE SHADER TEXT");
{
    const objs = [{ x: 0, z: 0, yaw: 0 }, { x: 5, z: 7, yaw: 90 }, { x: -3, z: 2, yaw: 17 }];
    const g = stackGeometry(THREE, ST, objs), n = objs.length * ST.slices.length;
    const A = g.getAttribute("aSlice"), T = g.getAttribute("aTurn");
    ok("stackGeometry: one instance per (stack, slice): instanceCount and both instance attributes are 3 stacks x 18 slices = 54", g.instanceCount === n && A.count === n && T.count === n && A.itemSize === 4 && T.itemSize === 2 && n === 54);
    ok("stackGeometry: instance 0 is (tile 0, y 0, x 0, z 0) turning (1, 0); instance 18 is the second stack's first slice at (5, 7) turning EXACTLY (0, 1)", same([...A.array.subarray(0, 4)], [0, 0, 0, 0]) && same([...T.array.subarray(0, 2)], [1, 0]) && same([...A.array.subarray(18 * 4, 18 * 4 + 4)], [0, 0, 5, 7]) && same([...T.array.subarray(18 * 2, 18 * 2 + 2)], [0, 1]) && same([...A.array.subarray(17 * 4, 17 * 4 + 4)], [17, 17, 0, 0]));
    ok("stackGeometry: the base is one unit quad (4 vertices, 2 triangles, x and z in 0..1) shared by every instance", g.getAttribute("position").count === 4 && g.index.count === 6 && [...g.getAttribute("position").array].every((v, i) => (i % 3 === 1 ? v === 0 : v === 0 || v === 1)));
    const tex = stackTexture(THREE, ST);
    ok("stackTexture: nearest sampling both ways, no mipmaps, no colour-space conversion, no flip, no premultiply, the atlas bytes as built", tex.magFilter === THREE.NearestFilter && tex.minFilter === THREE.NearestFilter && tex.generateMipmaps === false && tex.colorSpace === THREE.NoColorSpace && tex.flipY === false && tex.premultiplyAlpha === false && tex.image.data === ST.atlas.data && tex.image.width === ST.atlas.width);
    const fr = frameFor(ST, VIEWS.V1, objs), mat = stackMaterial(THREE, ST, VIEWS.V1, fr, objs, tex), dr = depthRange(ST, VIEWS.V1, objs), u = mat.uniforms;
    ok("stackMaterial: the uniforms are the frozen view, the frame, the depth range, the atlas layout and the tiles", u.uFoot.value.x === 24 && u.uFoot.value.y === 18 && u.uView.value.x === 3 && u.uView.value.y === 1 && u.uView.value.z === 1 && u.uOrigin.value.x === fr.ox && u.uOrigin.value.y === fr.oy && u.uFrame.value.x === fr.width && u.uFrame.value.y === fr.height && u.uDepth.value.x === dr.min && u.uDepth.value.y === dr.max && u.uAtlas.value.x === ST.atlas.cols && u.uAtlas.value.y === ST.atlas.width && u.uAtlas.value.z === ST.atlas.height && u.uTiles.value === tex);
    {   // ROUND F: stackMaterial hands the frame to depthRange, so a stack that cannot reach the frame does not widen the depth uniform
        const FR2 = { width: 1280, height: 720, ox: 0, oy: 0 }, ins = { x: 100, z: 100, yaw: 0 }, outs = { x: 5000, z: 5000, yaw: 0 };
        const u2 = stackMaterial(THREE, ST, VIEWS.V5, FR2, [ins, outs], tex).uniforms.uDepth.value, want = depthRange(ST, VIEWS.V5, [ins]);
        ok("stackMaterial: with one stack in the frame and one 5000 texels away outside it, the depth uniform is the in-frame stack's range alone (not stretched to the far one)", u2.x === want.min && u2.y === want.max, `${u2.x.toFixed(1)} .. ${u2.y.toFixed(1)}`);
    }
    ok("stackMaterial: depth-tested and depth-writing, NOT blended (the stack is alpha-tested), double-sided, with the shared shader text", mat.depthTest === true && mat.depthWrite === true && mat.transparent === false && mat.side === THREE.DoubleSide && mat.vertexShader === STACK_VERT && mat.fragmentShader === STACK_FRAG);
    const m = stackMesh(THREE, ST, objs, VIEWS.V1, fr);
    ok("stackMesh: one mesh, frustum culling off (the shader is the camera, so the CPU's bounding box means nothing), and dispose() releases without throwing", m.mesh.isMesh && m.mesh.frustumCulled === false && m.mesh.geometry === m.geometry && m.mesh.material === m.material && (() => { try { m.dispose(); return true; } catch { return false; } })());
    ok("STACK_FRAG alpha-tests at 0.5 with a discard, and writes the texel's rgb with alpha 1: no blend, no lighting", /if \(c\.a < 0\.5\) discard;/.test(STACK_FRAG) && /gl_FragColor = vec4\(c\.rgb, 1\.0\);/.test(STACK_FRAG));
    ok("STACK_FRAG has no colour-space or tone-mapping step (no pow, no srgb, no tonemapping, no encodings include)", !/pow\(|srgb|tonemap|encodings|colorspace|linearToOutput/i.test(STACK_FRAG));
    ok("STACK_VERT is the frozen view: sx = k*x' + ox, sy = k*(tilt*z' - lift*y) + oy, closeness = tilt*y + lift*z', depth = 1 - 2t, the clip y flipped for the image's row 0 at the top",
        /float sx = uView\.x \* xp \+ uOrigin\.x;/.test(STACK_VERT) && /float sy = uView\.x \* \(uView\.y \* zp - uView\.z \* y\) \+ uOrigin\.y;/.test(STACK_VERT) && /float close = uView\.y \* y \+ uView\.z \* zp;/.test(STACK_VERT) && /1\.0 - 2\.0 \* t/.test(STACK_VERT) && /1\.0 - sy \/ uFrame\.y \* 2\.0/.test(STACK_VERT));
    ok("STACK_VERT reads no camera matrix (no projectionMatrix, modelViewMatrix, cameraPosition)", !/projectionMatrix|modelViewMatrix|viewMatrix|cameraPosition/.test(STACK_VERT));
}

console.log("\n9. THE FILES THEMSELVES");
{
    const src = fs.readFileSync(path.join(ENG, "render/spriteStack.mjs"), "utf8"), srcT = fs.readFileSync(path.join(ENG, "render/spriteStackThree.js"), "utf8");
    ok("render/spriteStack.mjs imports nothing (no three, no fs, no DOM): the whole data side runs anywhere", !/^\s*import\s/m.test(src) && !/\bdocument\b|\bwindow\b|require\(/.test(noComments(src)));   // v4951: the tree's comment strip (sourceScan), not a hand-written pair of regexes commentFalsePass cannot see
    ok("render/spriteStackThree.js imports only the stack module and takes three as a parameter", (srcT.match(/^\s*import\s.*$/gm) || []).length === 1 && /from "\.\/spriteStack\.mjs"/.test(srcT) && !/from "three"/.test(srcT));
    ok("both new render files are ASCII only", !/[^\x00-\x7F]/.test(src) && !/[^\x00-\x7F]/.test(srcT));
    ok("the registration came first: docs/sprite-stacking.md exists and names every row id this gate reads", (() => { const d = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8"); return ["P1", "P2", "P3", "G1", "G2", "G3", "G4", "G5", "E1", "E2", "E3", "E4", "T1", "T2", "T3"].every((r) => new RegExp("\\| " + r + " \\|").test(d)); })());
}

console.log(`\n${fails ? "FAIL" : "all checks pass"}  (${fails} red, ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
