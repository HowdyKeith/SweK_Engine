// FILE: render/spriteStackLab.mjs
// VERSION: v1 -- Round L, arm A (docs/sprite-stacking.md section 15.2, registered at 438b9602a before this file existed)
//
// THE FRONT DOOR'S PANEL LOGIC. Round K left five modules that nothing but a gate reached (the thin wall, the three.js voxeliser stand-ins, the flicker and depth-range measures, the ladder, the perspective
// three.js adapter). sprite-stack-lab.html is a page a person can open that shows each of them working, and THIS FILE is what the page imports: one function a panel, each returning the numbers and the
// rasters its panel draws. The page does the DOM; the Run gate (tools/ship/spriteStackLRun-selfcheck.mjs) drives the page; the pure gate holds the numbers that need no GPU.
//
//   PANELS         the five panels, in order, with their titles.
//   wallPanel      the thin wall across (yaw 0) and end-on (yaw 90) at lean 2: the stack's raster, the truth raster and the counts of the wall module's own reads.        (spriteStackWall.mjs)
//   voxPanel       the four stand-ins, by hand and by the engine's voxeliser: voxel counts, bounds, overlap, palette, and a raster of each.                                  (spriteStackVox.mjs)
//   flickerPlan, flickerRun   Round J's walk, frame 0 drawn with its exact depth range and with the walk-wide range: the pixels that change and their size.                (spriteStackFlicker.mjs)
//   ladderRun      the ladder's timing at one N, with the Round K clock.                                                                                                   (spriteStackLadder.mjs)
//   perspRun       the perspective camera over N stacks at an elevation, drawn and timed.                                                                                  (spriteStackPerspThree.js)
//
// three, the voxeliser and the canvas are PASSED IN: this file imports no three. The GPU functions take the context `glContext` makes (one renderer, reused by every panel).
// It imports the five Round K modules and a few older ones, and edits none of them.
"use strict";
import { VIEWS, gridOf, stackFromVoxels, frameFor, cpuRaster, voxelRaster } from "./spriteStack.mjs";
import { stackMesh, stackRenderer, readFrame } from "./spriteStackThree.js";
import { armF } from "./spriteStackScale.mjs";
import { walk, diffFrames } from "./spriteStackDepth.mjs";
import { demoVoxels } from "./spriteStackModel.mjs";
import { MODEL_IDS, modelOf } from "./spriteStackModels.mjs";
import * as WL from "./spriteStackWall.mjs";
import * as VX from "./spriteStackVox.mjs";
import * as FL from "./spriteStackFlicker.mjs";
import * as LD from "./spriteStackLadder.mjs";
import * as PG from "./spriteStackPerspGpu.mjs";
import { perspMesh } from "./spriteStackPerspThree.js";

export const PANELS = Object.freeze([
    Object.freeze({ id: "wall", title: "A thin wall, across and end-on" }),
    Object.freeze({ id: "vox", title: "The engine's voxeliser against hand-built models" }),
    Object.freeze({ id: "flicker", title: "Does the depth range flicker? (frame 0 of the walk)" }),
    Object.freeze({ id: "ladder", title: "How many stacks can one draw call take? (the ladder)" }),
    Object.freeze({ id: "persp", title: "A perspective camera over a crowd of stacks" }),
]);
export const SIZE = Object.freeze({ width: 1280, height: 720 });

/** The stack of Round C's demo model (a three.js group voxelised at resolution 24), as every Round F to K gate uses it. */
export const demoStack = (THREE, voxelizeObject) => stackFromVoxels(demoVoxels(THREE, voxelizeObject, 24));

const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };

// ---- panel 1: the thin wall (CPU) -------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The wall across and end-on at V4 (lean 2): { across, along } each { yaw, read, stackRaster, truthRaster }, and `reads`: every read of the wall module's measureWall, trimmed to what a table shows. */
export function wallPanel() {
    const json = WL.wallModel(), memo = {}, view = VIEWS.V4, out = {};
    for (const [name, yaw] of [["across", WL.WALL_YAWS.across], ["along", WL.WALL_YAWS.along]]) {
        const read = WL.readOne(json, "V4", yaw, 1, memo), stack = memo.ST[1], frame = frameFor(stack, view);
        out[name] = { yaw, read, stackRaster: cpuRaster(stack, view, [{ x: 0, z: 0, yaw }], frame), truthRaster: voxelRaster(memo.GR, view, yaw, frame) };
    }
    const W = WL.measureWall(json);
    out.reads = W.reads.map((r) => ({ view: r.view, lean: r.lean, yaw: r.yaw, sub: r.sub, covered: r.covered, miss: r.miss, missFraction: r.missFraction }));
    return out;
}

// ---- panel 2: the voxeliser (CPU; needs three and the engine's voxelizeObject) ------------------------------------------------------------------------------------------------------------------
/** For each of the four stand-ins: the hand model and the engine's voxeliser's, their counts, dims, overlap and palette, and a raster of each at V4, yaw 45. */
export function voxPanel(THREE, voxelizeObject) {
    const view = VIEWS.V4, rows = [];
    for (const id of MODEL_IDS) {
        const hand = modelOf(id), vox = VX.voxelise(THREE, voxelizeObject, id), ov = VX.overlap(hand, vox);
        const one = (json) => { const st = stackFromVoxels(json); return cpuRaster(st, view, [{ x: 0, z: 0, yaw: 45 }], frameFor(st, view)); };
        rows.push({ id, title: VX.TITLES[id], handCount: hand.voxels.length, voxCount: vox.voxels.length, handDims: VX.boundsOf(hand).dims, voxDims: VX.boundsOf(vox).dims, iou: ov.iou, palette: VX.paletteHeld(vox), handRaster: one(hand), voxRaster: one(vox) });
    }
    return rows;
}

// ---- the GPU context every GPU panel shares -------------------------------------------------------------------------------------------------------------------------------------------------------
/** One renderer on `canvas` (a hidden canvas the page owns), reused by every GPU panel: { renderer, scene, camera, gl, name }. */
export function glContext(THREE, canvas) {
    const { renderer, scene, camera } = stackRenderer(THREE, canvas, { width: 64, height: 64, ox: 0, oy: 0 });
    const gl = renderer.getContext(), ext = gl.getExtension("WEBGL_debug_renderer_info");
    return { renderer, scene, camera, gl, name: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown", px: new Uint8Array(4) };
}
const draw1 = (ctx) => { ctx.renderer.clear(); ctx.renderer.render(ctx.scene, ctx.camera); };
const sync = (ctx) => ctx.gl.readPixels(0, 0, 1, 1, ctx.gl.RGBA, ctx.gl.UNSIGNED_BYTE, ctx.px);
/** The Round K throughput clock: warm-up frames, then `reps` blocks of K frames back to back with ONE read-back a block; each block's ms a frame. */
function blocks(ctx, { warm, reps, K }) {
    for (let f = 0; f < warm; f++) { draw1(ctx); sync(ctx); }
    const thr = [];
    for (let r = 0; r < reps; r++) { const t0 = performance.now(); for (let k = 0; k < K; k++) draw1(ctx); sync(ctx); thr.push((performance.now() - t0) / K); }
    return thr;
}

// ---- panel 3: the depth range (GPU) -----------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Round J's walk (3,000 stacks, 120 frames, V5, a pan along z) on the CPU, and what frame 0 needs: its objects, its window, its exact range and the walk-wide range. */
export function flickerPlan(stack) {
    const view = VIEWS.V5, W = walk(stack, view, "z"), s0 = W.sampled[0], wide = FL.walkWide(W.list);
    return { view, width: SIZE.width, height: SIZE.height, objects: W.world.objects, frames: W.frames, q: W.q, frame0: { f: s0.f, ox: s0.frame.ox, oy: s0.frame.oy }, exact: s0.exact, wide, exactChanges: W.exactChanges, stableChanges: W.stableChanges };
}
/** Frame 0 drawn with its exact range and with the walk-wide range, one draw call each: { differ, covered, maskDiffer, maxStep, exact, wide, changed } (frames as { width, height, data }, row 0 at the top). */
export function flickerRun(THREE, ctx, stack, plan) {
    const { renderer, scene } = ctx, W = plan.width, H = plan.height;
    const m = stackMesh(THREE, stack, plan.objects, plan.view, { width: W, height: H, ox: 0, oy: 0 });
    scene.add(m.mesh); renderer.setSize(W, H, false);
    try {
        const u = m.material.uniforms.uDepth.value, o = m.material.uniforms.uOrigin.value;
        const drawAt = (range) => { o.set(plan.frame0.ox, plan.frame0.oy); u.set(range.min, range.max); draw1(ctx); return readFrame(renderer, { width: W, height: H }); };
        const exact = drawAt(plan.exact), wide = drawAt(plan.wide), d = diffFrames(exact.data, wide.data), list = FL.changedList(exact.data, wide.data, W);
        return { differ: d.differ, covered: d.covered, maskDiffer: d.maskDiffer, listed: list.length, maxStep: list.reduce((a, p) => Math.max(a, p.sev), 0), exact, wide, changed: list.slice(0, 5000).map((p) => [p.x, p.y]) };
    } finally { scene.remove(m.mesh); m.dispose(); }
}

// ---- panel 4: the ladder (GPU) ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Arm F's layout of N stacks at V5 in the 1280 x 720 window, one instanced call, timed with the Round K clock (9 blocks of 20 frames after 2 warm-up frames by default). */
export function ladderRun(THREE, ctx, stack, N, clock = { warm: LD.WARMUP_FRAMES, reps: LD.REPEATS, K: LD.BLOCK_FRAMES }) {
    const { renderer, scene } = ctx, view = VIEWS.V5, L = armF(N, stack, view, SIZE.width, SIZE.height), m = stackMesh(THREE, stack, L.objects, view, L.frame);
    scene.add(m.mesh); renderer.setSize(SIZE.width, SIZE.height, false);
    try {
        draw1(ctx); const i = renderer.info.render, calls = i.calls, triangles = i.triangles;
        const thr = clock.reps ? blocks(ctx, clock) : [], frame = readFrame(renderer, SIZE);
        return { N, stacks: L.objects.length, calls, triangles, thr, median: median(thr), min: thr.length ? Math.min(...thr) : NaN, max: thr.length ? Math.max(...thr) : NaN, frame };
    } finally { scene.remove(m.mesh); m.dispose(); }
}

// ---- panel 5: the perspective camera (GPU) --------------------------------------------------------------------------------------------------------------------------------------------------
/** N stacks (Arm F's layout) seen by a pinhole camera at `elev` degrees, drawn once (covered pixels counted from the alpha channel) and, if `time`, timed with a short clock. */
export function perspRun(THREE, ctx, stack, { N = 1000, elev = 45, time = true, clock = { warm: 2, reps: 5, K: 20 } } = {}) {
    const { renderer, scene } = ctx, view = VIEWS.V5, L = armF(N, stack, view, SIZE.width, SIZE.height);
    const cam = PG.framingCamera(stack, L.objects, { elev, fovDeg: PG.PERSP_FOV, width: SIZE.width, height: SIZE.height }), m = perspMesh(THREE, stack, L.objects, cam);
    scene.add(m.mesh); renderer.setSize(SIZE.width, SIZE.height, false);
    try {
        draw1(ctx); const i = renderer.info.render, calls = i.calls, triangles = i.triangles, frame = readFrame(renderer, SIZE);
        let covered = 0; for (let k = 3; k < frame.data.length; k += 4) if (frame.data[k] > 0) covered++;
        const thr = time ? blocks(ctx, clock) : [];
        return { N, elev, stacks: L.objects.length, calls, triangles, covered, blank: covered === 0, thr, median: median(thr), frame };
    } finally { scene.remove(m.mesh); m.dispose(); }
}

// ---- the registered rows (docs/sprite-stacking.md 15.4), over what the page reported ---------------------------------------------------------------------------------------------------------------
/** The numbers the register names (15.4); the bounds are not moved after a read. */
export const LAB_EXPECT = Object.freeze({
    wall: Object.freeze({ across: Object.freeze([4800, 9408]), along: Object.freeze([16, 576]) }),
    hand: Object.freeze([3176, 13824, 119552, 7251]),
    flicker: Object.freeze({ soft: Object.freeze([6, 654580]), rig: Object.freeze([97, 654584]) }),
    ladder: Object.freeze({ N: 100000, ms: 16.13, band: 0.25 }),
    perspMs: 16.7, narrow: 390,
});
/**
 * LA3 to LA8 over a read: { adapter: "rig" | "soft", wall: { across: { miss, covered }, along: {...} }, vox: [{ handCount, voxCount }], voxDirect: [counts of a direct module call],
 * flicker: { differ, covered }, ladder: { N, median, blocks }, persp: { blank, median }, narrow: { viewport, scrollWidth } }. A missing piece is NOT READ (held null). `adapter` says which
 * numbers are the scored ones: the rows that name the rig are NOT READ from a software read.
 */
export function labRows(read) {
    const rows = [], row = (id, held, text, detail) => rows.push({ id, held, text, detail }), E = LAB_EXPECT, rig = read.adapter === "rig", W = read.wall;
    const pair = (o) => (o ? `${o.miss} of ${o.covered}` : "not read");
    row("LA3", W && W.across && W.along ? W.across.miss === E.wall.across[0] && W.across.covered === E.wall.across[1] && W.along.miss === E.wall.along[0] && W.along.covered === E.wall.along[1] : null,
        "the wall panel's printed counts equal measureWall's: 4,800 of 9,408 missed across at lean 2 and 16 of 576 end-on", `across ${pair(W && W.across)}, end-on ${pair(W && W.along)}`);
    const V = read.vox, D = read.voxDirect, hand = V && V.map((r) => r.handCount), vox = V && V.map((r) => r.voxCount);
    row("LA4", V && D ? hand.join() === E.hand.join() && vox.join() === D.join() : null,
        "the voxeliser panel's hand counts are 3,176, 13,824, 119,552 and 7,251, and its voxeliser counts equal what a direct call of the module returns", V && D ? `hand ${hand.join(", ")}; voxeliser ${vox.join(", ")}; direct ${D.join(", ")}` : "not read");
    const F = read.flicker, want = read.adapter === "rig" ? E.flicker.rig : read.adapter === "soft" ? E.flicker.soft : null;
    row("LA5", F && want ? F.differ === want[0] && F.covered === want[1] : null,
        "the flicker panel's changed-pixel count at frame 0 equals the Round K visibility gate's recorded count on the same adapter (SwiftShader 6 of 654,580; the rig 97 of 654,584)", F ? `${F.differ} of ${F.covered} (the ${read.adapter} record is ${want ? want.join(" of ") : "n/a"})` : "not read");
    const P = read.persp;
    row("LA6", !P ? null : P.blank ? false : rig ? Number.isFinite(P.median) && P.median <= E.perspMs : null, "the perspective panel at N = 1000 is not blank and its frame time on the rig is at most 16.7 ms",
        P ? `${P.blank ? "BLANK" : "not blank"}; ${Number.isFinite(P.median) ? P.median.toFixed(3) + " ms" : "no time"}${rig ? "" : " (not the rig: the time part is not scored)"}` : "not read");
    const L = read.ladder, lo = E.ladder.ms * (1 - E.ladder.band), hi = E.ladder.ms * (1 + E.ladder.band);
    row("LA7", L && rig && L.N === E.ladder.N && L.blocks > 0 ? L.median >= lo && L.median <= hi : null, "the ladder panel's button at Arm F N = 100,000 on the rig reads a median within 25 percent of Round K's 16.13 ms (12.10 to 20.16)",
        L ? `${Number.isFinite(L.median) ? L.median.toFixed(3) + " ms" : "not timed"} at N = ${L.N} (${lo.toFixed(2)} to ${hi.toFixed(2)})${rig ? "" : " (not the rig: not scored)"}` : "not read");
    const N = read.narrow;
    row("LA8", N ? N.viewport === E.narrow && N.scrollWidth <= E.narrow : null, "at a 390 px wide viewport the page has no horizontal scroll (scrollWidth at most 390) on both launches", N ? `scrollWidth ${N.scrollWidth} at a ${N.viewport} px viewport` : "not read");
    return rows;
}
