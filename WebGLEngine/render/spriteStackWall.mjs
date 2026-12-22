// FILE: render/spriteStackWall.mjs
// VERSION: v1 -- Round K, arm F (docs/sprite-stacking.md section 13.7, registered before this file existed)
//
// A THIN WALL, AS THE STACK SEES IT. Round J's M5 asked whether a one-voxel shell loses more at lean 2 than a solid block, and read the SAME 2.78 percent for both (12.3). The reason (13.7) is in
// what the miss fraction counts: a ray that slips between two slice planes of a shell's wall falls on the shell's inside and gives a COVERED pixel with the wrong colour, which `gapReport` counts as a
// colour difference and not as a miss. A wall with NOTHING BEHIND IT cannot hide the slip: a ray that crosses the wall's thickness between two planes finds empty texels all the way down.
//
//   wallModel     a free-standing wall, `length` voxels in x, `height` in y, ONE voxel thick in z, one colour. Voxel JSON in the shape stackFromVoxels takes.
//   measureWall   the stack against the voxel truth (cpuRaster against voxelRaster, the same frame) at the registered views and yaws, one slice a layer and two.
//   lean2Colour   the share of pixels covered by BOTH the stack and the truth whose colours differ, for any model, at V4 yaw 0 (KF7: the shell against the block).
//   wallRows      the rows KF1 to KF7 of the register, each { id, held, hard, text, detail }. KF1 is a hard row (a miss is a defect to say, not a bound to move); the others print HELD or MISSED.
//   wallWords     the one-line reading the Run output and the doc print.
//
// "ACROSS" is yaw 0: the view ray's horizontal travel is along z, which is the wall's thickness, so a ray CROSSES the wall between slice planes when the lean is above 1. "ALONG" is yaw 90: the ray
// runs down the wall's length and its thin end faces the camera. The theory under KF2 to KF4 is that a ray descends `lean` cells in z per layer, the wall is one cell thick, so about `1 - 1/lean` of the
// face's rays pass between two planes (0 at lean 0.5 and 1, 0.5 at lean 2); KF4 reads that as a formula, to within 0.1.
//
// Imports render/spriteStack.mjs and nothing else; edits nothing there. No three, no GL, no DOM.
"use strict";
import { VIEWS, leanOf, gridOf, stackFromVoxels, frameFor, cpuRaster, voxelRaster, gapReport } from "./spriteStack.mjs";

export const WALL = Object.freeze({ length: 24, height: 24, colour: Object.freeze([200, 160, 60]) });

/** Views the arm reads, by the lean they carry: TOP 0, V3 0.5, V1 1, V4 2. */
export const WALL_VIEWS = Object.freeze(["TOP", "V3", "V1", "V4"]);
export const WALL_YAWS = Object.freeze({ across: 0, along: 90, diagonal: 45 });

/** The theory of 13.7: the share of a one-voxel wall's face that rays pass between planes, `1 - 1/lean`, never below 0. */
export const leanLoss = (lean) => (lean > 1 ? 1 - 1 / lean : 0);

/** A free-standing wall: length x height voxels at z = 0, one colour. dims [length, height, 1]. */
export function wallModel(length = WALL.length, height = WALL.height, colour = WALL.colour) {
    if (!(length >= 1 && height >= 1)) throw new Error("a wall needs at least one voxel each way");
    const voxels = [];
    for (let x = 0; x < length; x++) for (let y = 0; y < height; y++) voxels.push([x, y, 0, colour[0], colour[1], colour[2], 0]);
    return { dims: [length, height, 1], voxels };
}

/** One reading: the stack at `sub` slices a layer against the truth at `yaw`, both in the frame of the one-slice stack. */
export function readOne(json, viewName, yaw, sub = 1, memo = null) {
    const view = VIEWS[viewName];
    if (!view) throw new Error("no such view: " + viewName);
    const m = memo || {};
    if (!m.GR) m.GR = gridOf(json);
    if (!m.ST) m.ST = {};
    if (!m.ST[1]) m.ST[1] = stackFromVoxels(json);
    if (!m.ST[sub]) m.ST[sub] = stackFromVoxels(json, { sub });
    const frame = frameFor(m.ST[1], view);
    const g = gapReport(cpuRaster(m.ST[sub], view, [{ x: 0, z: 0, yaw }], frame), voxelRaster(m.GR, view, yaw, frame));
    return { view: viewName, lean: leanOf(view), yaw, sub, covered: g.covered, miss: g.miss, extra: g.extra, colour: g.colour, both: g.both, missFraction: g.missFraction, colourFraction: g.both ? g.colour / g.both : 0 };
}

/** The registered reads of the wall: every view of WALL_VIEWS at yaws 0, 90 and 45 with one slice a layer, and V4 at yaws 0 and 90 with two (KF6). */
export function measureWall(json = wallModel()) {
    const memo = {}, reads = [];
    for (const v of WALL_VIEWS) for (const yaw of [WALL_YAWS.across, WALL_YAWS.along, WALL_YAWS.diagonal]) reads.push(readOne(json, v, yaw, 1, memo));
    for (const yaw of [WALL_YAWS.across, WALL_YAWS.along]) reads.push(readOne(json, "V4", yaw, 2, memo));
    return { dims: json.dims.join("x"), voxels: json.voxels.length, slices1: memo.ST[1].slices.length, slices2: memo.ST[2].slices.length, reads };
}

export const pick = (W, view, yaw, sub = 1) => W.reads.find((r) => r.view === view && r.yaw === yaw && r.sub === sub) || null;

/** KF7's reading for any model: the share of pixels covered in both stack and truth whose colours differ, at lean 2 (V4), yaw 0, one slice a layer. */
export function lean2Colour(json) {
    const r = readOne(json, "V4", 0, 1);
    return { covered: r.covered, miss: r.miss, both: r.both, colour: r.colour, colourFraction: r.colourFraction, missFraction: r.missFraction };
}

const pc = (x) => (100 * x).toFixed(2);

/** KF1 to KF7 over measureWall's reads and { MS, MB } from lean2Colour. */
export function wallRows(W, C) {
    const rows = [];
    const t0 = [pick(W, "TOP", 0), pick(W, "TOP", 90)];
    rows.push({ id: "KF1", hard: true, held: t0.every((r) => r && r.miss === 0 && r.extra === 0 && r.colour === 0 && r.covered >= 100), text: "lean 0 (top-down): the wall at yaw 0 and at yaw 90 has 0 missed, 0 extra and 0 colour differences",
        detail: t0.map((r) => `yaw ${r.yaw}: ${r.miss} missed, ${r.extra} extra, ${r.colour} colours of ${r.covered}`).join("; ") });
    const a2 = pick(W, "V4", 0), a1 = pick(W, "V1", 0), a05 = pick(W, "V3", 0), n2 = pick(W, "V4", 90), s2 = pick(W, "V4", 0, 2);
    rows.push({ id: "KF2", hard: false, held: a2.missFraction >= 0.3, text: "across (yaw 0), lean 2: the stack misses at least 30 percent of the wall's covered pixels", detail: `${a2.miss} of ${a2.covered} (${pc(a2.missFraction)} %)` });
    rows.push({ id: "KF3", hard: false, held: a1.missFraction <= 0.05, text: "across, lean 1: at most 5 percent missed", detail: `${a1.miss} of ${a1.covered} (${pc(a1.missFraction)} %)` });
    const triple = [[a05, 0.5], [a1, 1], [a2, 2]];
    rows.push({ id: "KF4", hard: false, held: triple.every(([r, l]) => Math.abs(r.missFraction - leanLoss(l)) <= 0.1), text: "across: the miss fraction at lean 0.5, 1 and 2 is within 0.1 (absolute) of max(0, 1 - 1/lean) at each of the three",
        detail: triple.map(([r, l]) => `lean ${l}: ${pc(r.missFraction)} % against ${pc(leanLoss(l))} %`).join("; ") });
    rows.push({ id: "KF5", hard: false, held: n2.missFraction <= 0.1, text: "along (yaw 90, the thin end toward the camera), lean 2: at most 10 percent missed", detail: `${n2.miss} of ${n2.covered} (${pc(n2.missFraction)} %)` });
    rows.push({ id: "KF6", hard: false, held: s2.miss * 5 <= a2.miss, text: "across, lean 2, two slices a layer: at most 0.2 times the one-slice miss fraction",
        detail: `${s2.miss} against one-slice ${a2.miss}${a2.miss === 0 ? " (the one-slice figure is 0, so this holds trivially)" : ""}` });
    rows.push({ id: "KF7", hard: false, held: C.MS.colourFraction > C.MB.colourFraction, text: "lean 2, yaw 0: the hollow shell's colour-differing fraction (stack and truth both covered, colours differ) is higher than the block's",
        detail: `shell ${C.MS.colour} of ${C.MS.both} (${pc(C.MS.colourFraction)} %), block ${C.MB.colour} of ${C.MB.both} (${pc(C.MB.colourFraction)} %); the miss fractions are ${pc(C.MS.missFraction)} and ${pc(C.MB.missFraction)} %` });
    return rows;
}

export function wallWords(rows, W, C) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    if (!by.KF1.held) return "THE WALL IS NOT EXACT SEEN FROM ABOVE: A BASIC ROW FAILED, THE REST CANNOT BE READ";
    const a2 = pick(W, "V4", 0), a1 = pick(W, "V1", 0), n2 = pick(W, "V4", 90);
    const lost = `ACROSS THE RAY A ONE-VOXEL WALL LOSES ${pc(a2.missFraction)} PERCENT OF ITS PIXELS AT LEAN 2 AND ${pc(a1.missFraction)} AT LEAN 1; ALONG IT, ${pc(n2.missFraction)} AT LEAN 2`;
    const formula = by.KF4.held ? "THE LOSS FOLLOWS 1 - 1/LEAN TO WITHIN A TENTH" : "THE LOSS DOES NOT FOLLOW 1 - 1/LEAN TO WITHIN A TENTH";
    const sub = by.KF6.held ? "TWO SLICES A LAYER CUT IT TO A FIFTH OR LESS" : "TWO SLICES A LAYER DO NOT CUT IT TO A FIFTH";
    const shell = by.KF7.held ? "A SHELL'S WRONG COLOURS EXCEED A BLOCK'S AT LEAN 2" : "A SHELL'S WRONG COLOURS DO NOT EXCEED A BLOCK'S AT LEAN 2";
    return `${lost}; ${formula}; ${sub}; ${shell}`;
}
