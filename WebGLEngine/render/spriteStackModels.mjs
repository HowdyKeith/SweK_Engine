// FILE: render/spriteStackModels.mjs
// VERSION: v1 -- Round J, arm M (docs/sprite-stacking.md section 11, registered before this file existed)
//
// FOUR MORE MODELS FOR THE STACK, as voxel JSON in the shape stackFromVoxels takes ({ dims: [DX, DY, DZ], voxels: [[x, y, z, r, g, b, 0], ...] }, y the height, index order
// x outer, y, z inner, as the engine's voxeliser lists them). They are built here, not by the three.js voxeliser: the voxeliser is the model maker of Round C and is not under test.
//
//   MS  shell    a hollow 24 x 24 x 24 cube with 1-voxel walls, one colour per face (top, bottom, left, right, front, back; a corner or an edge takes the first face in that order)
//   MB  block    a solid 24 x 24 x 24 cube, one colour
//   ML  large    a solid sphere in a 64 x 64 x 64 grid (radius 30, centre 32), colour in eight bands by height (band = floor(y / 8))
//   MC  colours  a solid ball of radius 11.5 in a 24 x 24 x 24 grid (centre 12) whose every voxel takes one of 16 palette colours from a fixed integer hash of its position
//
// A voxel is in a sphere when the voxel CENTRE (x + 0.5, y + 0.5, z + 0.5) lies within the radius of the centre. The test is written in exact binary fractions (halves and quarters), so no
// rounding decides a voxel.
//
// This file also holds what the rows of the arm need from a model, as pure functions: measureModel (the Round C rows P1, P2, P3, G1, G4, G5 read on a model, with the Round C definitions
// unchanged -- see tools/ship/spriteStack-selfcheck.mjs sections 2, 4 and 5, whose logic this repeats for any model), modelRows (M1 to M6 over the four measurements), the GPU rows' jobs (E1's
// eight draws and E3's two, as data), and the words. It imports render/spriteStack.mjs and edits nothing there.
"use strict";
import { VIEWS, gridOf, stackFromVoxels, frameFor, cpuRaster, voxelRaster, gapReport, rasterDiff, discRadius } from "./spriteStack.mjs";

export const MODEL_IDS = Object.freeze(["MS", "MB", "ML", "MC"]);
export const MODEL_TITLES = Object.freeze({ MS: "shell", MB: "block", ML: "large", MC: "colours" });

export const FACE_ORDER = Object.freeze(["top", "bottom", "left", "right", "front", "back"]);
export const FACE_COLOURS = Object.freeze({ top: [220, 60, 60], bottom: [60, 60, 220], left: [60, 200, 60], right: [220, 200, 40], front: [200, 60, 200], back: [60, 200, 200] });
export const BLOCK_COLOUR = Object.freeze([200, 140, 60]);
export const BAND_COLOURS = Object.freeze([[120, 40, 40], [180, 80, 40], [220, 140, 40], [220, 200, 60], [140, 200, 60], [60, 180, 120], [60, 120, 200], [140, 90, 210]]);
export const PALETTE16 = Object.freeze([
    [230, 25, 75], [60, 180, 75], [255, 225, 25], [0, 130, 200], [245, 130, 48], [145, 30, 180], [70, 240, 240], [240, 50, 230],
    [210, 245, 60], [250, 190, 212], [0, 128, 128], [220, 190, 255], [170, 110, 40], [255, 250, 200], [128, 0, 0], [170, 255, 195],
]);

/** The fixed integer hash of a voxel's position. Math.imul keeps every step in 32 bits, so it is the same number on every engine. */
export function hashOf(x, y, z) {
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0;
    h = (h ^ (h >>> 15)) >>> 0; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h = (h ^ (h >>> 12)) >>> 0;
    return h;
}

/** dims and a colour function (null for an empty voxel) to voxel JSON, x outer, y, z inner. */
function build(dims, colourAt) {
    const [DX, DY, DZ] = dims, voxels = [];
    for (let x = 0; x < DX; x++) for (let y = 0; y < DY; y++) for (let z = 0; z < DZ; z++) { const c = colourAt(x, y, z); if (c) voxels.push([x, y, z, c[0], c[1], c[2], 0]); }
    return { dims: [DX, DY, DZ], voxels };
}

/** The face a boundary voxel of the shell takes: the first of top, bottom, left, right, front, back that it lies on; null inside. */
export function faceOf(x, y, z, n = 24) {
    if (y === n - 1) return "top"; if (y === 0) return "bottom"; if (x === 0) return "left"; if (x === n - 1) return "right"; if (z === 0) return "front"; if (z === n - 1) return "back";
    return null;
}

export function shellModel() { return build([24, 24, 24], (x, y, z) => { const f = faceOf(x, y, z); return f ? FACE_COLOURS[f] : null; }); }
export function blockModel() { return build([24, 24, 24], () => BLOCK_COLOUR); }
/** 4 * r^2 = 3600 against (2x + 1 - 64)^2 + ...: the same test as the centre-distance one, in whole numbers. */
export function largeModel() { return build([64, 64, 64], (x, y, z) => { const a = x + 0.5 - 32, b = y + 0.5 - 32, c = z + 0.5 - 32; return a * a + b * b + c * c <= 900 ? BAND_COLOURS[Math.floor(y / 8)] : null; }); }
export function colourModel() { return build([24, 24, 24], (x, y, z) => { const a = x + 0.5 - 12, b = y + 0.5 - 12, c = z + 0.5 - 12; return a * a + b * b + c * c <= 132.25 ? PALETTE16[hashOf(x, y, z) & 15] : null; }); }

const MAKERS = { MS: shellModel, MB: blockModel, ML: largeModel, MC: colourModel };
export function modelOf(id) { if (!MAKERS[id]) throw new Error("no such model: " + id); return MAKERS[id](); }

/** The voxel list turned a quarter about the footprint's centre (foot is the stack's padded footprint), as Round C's P3 turns it. */
export const turn90 = (json, foot) => ({ dims: [foot[1], json.dims[1], foot[0]], voxels: json.voxels.map((v) => [foot[1] - 1 - v[2], v[1], v[0], v[3], v[4], v[5], v[6]]) });

/** Round C's P1 on any model: the solid texels are the voxels, one texel each at (x, z) in the tile of its layer with its own colour, and nothing else is solid. */
export function p1Of(stack, json) {
    const A = stack.atlas, [FX] = stack.foot, tileOfLayer = new Map(stack.slices.map((s) => [s.layer, s.tile]));
    let allThere = true, firstBad = null;
    for (const v of json.voxels) {
        const tile = tileOfLayer.get(v[1]), tc = tile % A.cols, tr = Math.floor(tile / A.cols), o = ((tr * stack.foot[1] + v[2]) * A.width + tc * FX + v[0]) * 4;
        if (!(A.data[o] === v[3] && A.data[o + 1] === v[4] && A.data[o + 2] === v[5] && A.data[o + 3] === 255)) { allThere = false; firstBad = v; break; }
    }
    let solidTexels = 0; const alphas = new Set();
    for (let i = 3; i < A.data.length; i += 4) { alphas.add(A.data[i]); if (A.data[i] === 255) solidTexels++; }
    return { texels: stack.texels, voxels: json.voxels.length, allThere, firstBad, solidTexels, alphas: [...alphas].sort((a, b) => a - b).join(",") };
}

const ID = [{ x: 0, z: 0, yaw: 0 }];
/** The rows of Round C that depend on the model, read on `json`. Pure; no GPU. */
export function measureModel(json) {
    const ST = stackFromVoxels(json), GR = gridOf(json), out = { dims: json.dims.join("x"), voxels: json.voxels.length, slices: ST.slices.length, foot: ST.foot.join("x"), texels: ST.texels };
    out.p1 = p1Of(ST, json);
    const fr = frameFor(ST, VIEWS.TOP);
    out.p2 = [0, 90, 180, 270].map((yaw) => { const d = rasterDiff(cpuRaster(ST, VIEWS.TOP, [{ x: 0, z: 0, yaw }], fr), voxelRaster(GR, VIEWS.TOP, yaw, fr)); return { yaw, covered: d.covered, differ: d.differ }; });
    out.p3 = [];
    for (const [vn, view] of [["V1", VIEWS.V1], ["V2", VIEWS.V2]]) {
        let jr = json, fo = ST.foot;
        for (const yaw of [90, 180, 270]) {
            jr = turn90(jr, fo); fo = [fo[1], fo[0]];
            const sr = stackFromVoxels(jr), fa = frameFor(ST, view), fb = frameFor(sr, view);
            const d = rasterDiff(cpuRaster(ST, view, [{ x: 0, z: 0, yaw }], fa), cpuRaster(sr, view, ID, fb));
            out.p3.push({ view: vn, yaw, sameFrame: fa.width === fb.width && fa.height === fb.height && fa.ox === fb.ox && fa.oy === fb.oy, covered: d.covered, differ: d.differ });
        }
    }
    const read = (view, stack = ST, frame = null) => { const f = frame || frameFor(stack, view); return gapReport(cpuRaster(stack, view, ID, f), voxelRaster(GR, view, 0, f)); };
    const S2 = stackFromVoxels(json, { sub: 2 }), frame1 = frameFor(ST, VIEWS.V4);
    out.g = { g0: read(VIEWS.TOP), g05: read(VIEWS.V3), g1a: read(VIEWS.V1), g1b: read(VIEWS.V2), g2: read(VIEWS.V4), g2s: read(VIEWS.V4, S2, frame1), g2b: read(VIEWS.V4, ST, frame1) };
    out.slices2 = S2.slices.length;
    return out;
}

/** Covered pixels a reading must rest on (the Round C rows used more than 3000 and 5000 on a picture of 24 x 18 x 17; these four pictures are all larger than 2000). */
export const MIN_COVER = 2000;

/** M1 to M6 over the four measurements { MS, MB, ML, MC }. Each row is { id, held, hard, text, detail }. */
export function modelRows(M) {
    const ids = MODEL_IDS, all = (f) => ids.every((id) => f(M[id], id)), fr = (g) => g.missFraction;
    const worst = (f) => ids.map((id) => `${id} ${f(M[id])}`).join(", ");
    const rows = [];
    rows.push({ id: "M1", hard: true, held: all((m) => m.p1.texels === m.voxels && m.p1.solidTexels === m.voxels && m.p1.allThere && m.p1.alphas.split(",").every((a) => a === "0" || a === "255")), text: "P1 holds for all four: the solid texels equal the voxel count, each voxel one texel with its own colour, no other texel solid",
        detail: worst((m) => `${m.p1.texels}/${m.p1.solidTexels} texels of ${m.voxels} voxels${m.p1.allThere ? "" : " (a voxel's texel is wrong)"}`) });
    rows.push({ id: "M2", hard: true, held: all((m) => m.p2.every((r) => r.differ === 0 && r.covered > MIN_COVER) && m.p3.every((r) => r.sameFrame && r.differ === 0 && r.covered > MIN_COVER)),
        text: "P2 and P3 hold for all four: top-down equals the voxel raster at the four quarter turns, and yaw 90, 180 and 270 equal the turned model (V1 and V2)",
        detail: worst((m) => `P2 ${m.p2.reduce((a, r) => a + r.differ, 0)} differ of ${m.p2[0].covered}, P3 ${m.p3.reduce((a, r) => a + r.differ, 0)} differ over ${m.p3.length} reads`) });
    rows.push({ id: "M3", hard: true, held: all((m) => m.g.g0.miss === 0 && m.g.g0.extra === 0 && m.g.g0.colour === 0 && m.g.g0.covered > MIN_COVER), text: "G1 holds for all four: at lean 0 the stack misses none of the covered pixels, adds none, and the colours agree",
        detail: worst((m) => `${m.g.g0.miss} missed, ${m.g.g0.extra} extra, ${m.g.g0.colour} colours of ${m.g.g0.covered}`) });
    rows.push({ id: "M4", hard: false, held: all((m) => { const f = [m.g.g0, m.g.g05, m.g.g1b, m.g.g2].map(fr); return f[0] <= f[1] && f[1] <= f[2] && f[2] <= f[3]; }),
        text: "G4 holds for all four: the miss fraction is non-decreasing over lean 0, 0.5, 1, 2 (TOP, V3, V2, V4; ties count)", detail: worst((m) => [m.g.g0, m.g.g05, m.g.g1b, m.g.g2].map((g) => (100 * fr(g)).toFixed(2)).join(" <= ") + " %") });
    rows.push({ id: "M5", hard: false, held: fr(M.MS.g.g2) > fr(M.MB.g.g2), text: "at lean 2 the shell's miss fraction is higher than the block's", detail: `shell ${(100 * fr(M.MS.g.g2)).toFixed(2)} % (${M.MS.g.g2.miss} of ${M.MS.g.g2.covered}), block ${(100 * fr(M.MB.g.g2)).toFixed(2)} % (${M.MB.g.g2.miss} of ${M.MB.g.g2.covered})` });
    const g5 = ids.filter((id) => M[id].g.g2s.miss * 2 <= M[id].g.g2b.miss);
    rows.push({ id: "M6", hard: false, held: g5.length >= 3, text: "G5 holds for at least 3 of the 4: two slices per layer miss at most half what the one-slice stack misses at lean 2",
        detail: `${g5.length} of 4 (${worst((m) => `${m.g.g2s.miss} against half of ${m.g.g2b.miss}`)})${ids.filter((id) => M[id].g.g2b.miss === 0).length ? "; a model whose one-slice stack misses 0 holds this trivially" : ""}` });
    return rows;
}

// ---- the GPU rows' jobs, as data (the Run gate draws them) ------------------------------------------------------------------------------------------
/** E1's eight draws for a stack: V1 and V2 at yaws 0, 90, 180, 270, each in its own frame. */
export function e1Jobs(stack) {
    const jobs = [];
    for (const [vn, view] of [["V1", VIEWS.V1], ["V2", VIEWS.V2]]) for (const yaw of [0, 90, 180, 270]) { const objects = [{ x: 0, z: 0, yaw }]; jobs.push({ id: `E1 ${vn} yaw ${yaw}`, view: vn, objects, frame: frameFor(stack, view, objects) }); }
    return jobs;
}

/**
 * N stacks all wholly OUTSIDE a frame, in a grid to its right (a draw counts calls and triangles whether or not a pixel is touched, and the E3 row reads only those). Round C read E3 on a window
 * FULL of stacks; for a 64 x 64 footprint that is a billion pixels of fill on a software renderer for a count that does not depend on it, so this round reads it with the stacks off the frame.
 */
export function farLayout(N, stack, view, frame) {
    const R = discRadius(stack), gap = 2 * R, x0 = (frame.width - frame.ox) / view.k + R + 4, cols = Math.max(1, Math.ceil(Math.sqrt(N))), objects = [];
    for (let i = 0; i < N; i++) objects.push({ x: x0 + (i % cols) * gap, z: Math.floor(i / cols) * gap, yaw: 0 });
    return objects;
}
export const E3_FRAME = Object.freeze({ width: 64, height: 64, ox: 0, oy: 0 });
export const e3Jobs = (stack, view = VIEWS.V5) => [100, 1000].map((N) => ({ id: `E3 ${N} stacks`, stacks: N, view: "V5", objects: farLayout(N, stack, view, E3_FRAME), frame: { ...E3_FRAME } }));

/** Rows E1 and E3 from what the page sent back (E1: the GPU's rgba against cpuRaster, computed by the caller; E3: calls and triangles). */
export const e3Held = (r, slices) => r.calls === 1 && r.triangles === 2 * r.stacks * slices;

export function modelWords(rows) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    if (!by.M1.held || !by.M2.held || !by.M3.held) return "A BASIC ROW (THE STACK IS THE VOXELS, A QUARTER TURN IS A ROTATION, LEAN 0 LOSES NOTHING) FAILED ON AT LEAST ONE OF THE FOUR MODELS";
    const lean = by.M4.held ? "THE LEAN-2 LOSS ONLY GROWS WITH THE LEAN ON ALL FOUR" : "THE LEAN-2 LOSS DOES NOT GROW WITH THE LEAN ON AT LEAST ONE MODEL";
    const shell = by.M5.held ? "A THIN SHELL LOSES MORE THAN A SOLID BLOCK" : "A THIN SHELL DOES NOT LOSE MORE THAN A SOLID BLOCK";
    const sub = by.M6.held ? "TWO SLICES A LAYER HALVE THE LOSS ON AT LEAST THREE OF FOUR" : "TWO SLICES A LAYER DO NOT HALVE THE LOSS ON THREE OF FOUR";
    return `THE STACK IS EXACT ON ALL FOUR MODELS; ${lean}; ${shell}; ${sub}`;
}
