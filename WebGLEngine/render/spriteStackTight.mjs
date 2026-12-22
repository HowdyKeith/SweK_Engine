// FILE: render/spriteStackTight.mjs
// VERSION: v1 -- Round M, arms A, B and C (docs/sprite-stacking.md section 17, registered at 5ac9b2f74 before this file existed)
//
// TIGHT QUADS AND INSTANCE ORDER. Round L read the stack path as FRAGMENT-BOUND at 6,000 objects (85.33 unclipped quad fragments per frame pixel). Every slice is drawn as a quad of the WHOLE model
// footprint (16 x 16 texels in the table scene) however few of its texels are occupied. This file is the pure half of two mitigations that change ONE thing each:
//   arm A  the TIGHT quad: each slice's quad is the bounding box of the texels the fragment shader keeps (alpha byte 128 or more, since STACK_FRAG discards alpha below 0.5). Same instances, same
//          triangles, same fragment shader; one new per-instance attribute `aRect` (x0, z0, width, height in texels) and ONE changed vertex-shader line.
//   arm C  the INSTANCE ORDER: the default order is back to front (objects in layout order, nearest last; slices bottom to top, nearest last), the worst order for early depth rejection; the
//          reversed order draws the nearest first. The same instances, in the opposite order, every instance's attributes together.
//
//   OCCUPIED_ALPHA, tileRects, instanceRects   the bounding box of the occupied texels of every atlas tile, and the list of them per instance.
//   TIGHT_VERT                                 the vertex shader text, derived from the frozen STACK_VERT by one line added and one line changed (anchors checked to occur exactly once).
//   reverseBlocks, sortedRows                  the reversal of an instance attribute (blocks of `stride` numbers) and the sorted instance rows the set check reads.
//   tightArith                                 the area arithmetic, two ways that must agree (closed form and the shoelace area of each rect mapped through the oblique matrix), at N = 60, 600 and 6000.
//   CELLS, cutOf, lineAt, readingOf, tightRows, tightWords   the twelve cells the Run gate times, the cuts, the fragment line of row MB2, the rows MA1..MC4 and MB1..MB7 over a read, and the words.
//
// Imports render/spriteStack.mjs, render/spriteStackTable.mjs and render/spriteStackOverdraw.mjs and edits none. No three, no GL, no DOM.
"use strict";
import { STACK_VERT, STACK_FRAG, VIEWS } from "./spriteStack.mjs";
import { obliqueMatrix, applyMatrix, layoutOf, rangeOf, KINDS, TABLE, TABLE_FRAME } from "./spriteStackTable.mjs";
import { CLOCK_RIG, CLOCK_SOFT, PASSES, medianOf } from "./spriteStackOverdraw.mjs";

export { CLOCK_RIG, CLOCK_SOFT, PASSES, medianOf };

/** The alpha byte at and above which STACK_FRAG keeps a texel: alpha / 255 >= 0.5 first holds at 128 (127 / 255 = 0.498). */
export const OCCUPIED_ALPHA = 128;

/**
 * The tight rect of every tile of an atlas { data (RGBA bytes), width, height, cols } laid out as render/spriteStack.mjs lays it: tile t is at column t % cols, row floor(t / cols), each FX x FZ texels.
 * Returns [{ x0, z0, w, h, area }]; a tile with no occupied texel gets the zero-area rect { 0, 0, 0, 0 }.
 */
export function tileRects(atlas, foot) {
    const [FX, FZ] = foot, cols = atlas.cols, rows = Math.round(atlas.height / FZ), out = [];
    for (let t = 0; t < cols * rows; t++) {
        const c = t % cols, r = Math.floor(t / cols);
        let x0 = FX, z0 = FZ, x1 = -1, z1 = -1;
        for (let z = 0; z < FZ; z++) for (let x = 0; x < FX; x++) {
            if (atlas.data[((r * FZ + z) * atlas.width + c * FX + x) * 4 + 3] >= OCCUPIED_ALPHA) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        }
        out.push(x1 < 0 ? { x0: 0, z0: 0, w: 0, h: 0, area: 0 } : { x0, z0, w: x1 - x0 + 1, h: z1 - z0 + 1, area: (x1 - x0 + 1) * (z1 - z0 + 1) });
    }
    return out;
}

/** The per-instance rect list: 4 numbers an instance, the rect of the instance's tile (aSlice[4 i] is the tile). */
export function instanceRects(rects, aSlice) {
    const n = aSlice.length / 4, out = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
        const r = rects[aSlice[i * 4]];
        if (!r) throw new Error(`tight: instance ${i} names tile ${aSlice[i * 4]} which has no rect`);
        out[i * 4] = r.x0; out[i * 4 + 1] = r.z0; out[i * 4 + 2] = r.w; out[i * 4 + 3] = r.h;
    }
    return out;
}

const ATTR_ANCHOR = "attribute vec2 aTurn;      // cos, sin of the stack's yaw";
const LOCAL_ANCHOR = "    vec2 local = position.xz * uFoot;";
const once = (text, a) => { const parts = text.split(a); if (parts.length !== 2) throw new Error(`tight: the stack vertex shader no longer has "${a.trim()}" exactly once (${parts.length - 1} times)`); };
once(STACK_VERT, ATTR_ANCHOR); once(STACK_VERT, LOCAL_ANCHOR);
/** The tight vertex shader: STACK_VERT with `attribute vec4 aRect;` added after aTurn and the `local` line read from aRect. The fragment shader is STACK_FRAG, unchanged. */
export const TIGHT_VERT = STACK_VERT.replace(ATTR_ANCHOR, ATTR_ANCHOR + "\nattribute vec4 aRect;      // tight quad: x0, z0, width, height in texels").replace(LOCAL_ANCHOR, "    vec2 local = aRect.xy + position.xz * aRect.zw;");
export const TIGHT_FRAG = STACK_FRAG;

/** The line difference of two shader texts: lines added, lines changed (same position, other text), and whether everything else is identical. */
export function lineDiff(a, b) {
    const A = a.split("\n"), B = b.split("\n"), out = { added: 0, changed: 0, removed: 0, restSame: true };
    let i = 0, j = 0;
    while (i < A.length && j < B.length) {
        if (A[i] === B[j]) { i++; j++; continue; }
        if (B[j + 1] === A[i + 1] && B[j + 1] !== undefined && A[i] !== B[j + 1]) { out.changed++; i++; j++; continue; }   // the same position, another text
        if (B[j + 1] === A[i]) { out.added++; j++; continue; }                                                                  // B has an extra line here
        if (A[i + 1] === B[j]) { out.removed++; i++; continue; }
        out.restSame = false; i++; j++;
    }
    out.added += B.length - j; out.removed += A.length - i;
    return out;
}

/** A Float32Array of `stride`-number blocks with the order of the blocks reversed (each block's own numbers stay in order). */
export function reverseBlocks(arr, stride) {
    const n = arr.length / stride;
    if (!Number.isInteger(n)) throw new Error("tight: the attribute is not a whole number of blocks");
    const out = new Float32Array(arr.length);
    for (let i = 0; i < n; i++) out.set(arr.subarray((n - 1 - i) * stride, (n - i) * stride), i * stride);
    return out;
}

/** The instance rows (aSlice and aTurn together, and aRect when given) as sorted strings: two instance lists are the same SET exactly when these are equal. */
export function sortedRows(aSlice, aTurn, aRect = null) {
    const n = aSlice.length / 4, rows = new Array(n);
    for (let i = 0; i < n; i++) rows[i] = Array.from(aSlice.subarray(i * 4, i * 4 + 4)).concat(Array.from(aTurn.subarray(i * 2, i * 2 + 2)), aRect ? Array.from(aRect.subarray(i * 4, i * 4 + 4)) : []).join(",");
    return rows.sort();
}

const shoelace = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; s += x0 * y1 - x1 * y0; } return Math.abs(s) / 2; };

/**
 * The area arithmetic on the table's models: for N = 60, 600 and 6000 the instance count (unchanged by tight quads), the texels the tight quads cover against the full quads', the unclipped
 * fragments per frame pixel of each, and the tight area computed two ways (closed form: texels x k^2 x tilt; and the shoelace area of every rect's corners mapped through the oblique matrix and the
 * viewport, summed with the objects' counts), which must agree to 1e-6. `rects` are tileRects of the merged atlas.
 */
export function tightArith(stacks, merged, rects, view = VIEWS[TABLE.view], frame = TABLE_FRAME) {
    const out = { instances: {}, perPixelDefault: {}, perPixelTight: {}, fraction: {}, closed: {}, mapped: {}, worst: 0, totals: {} };
    const fullArea = view.k * view.k * view.tilt * merged.foot[0] * merged.foot[1], W = frame.width, H = frame.height;
    for (const N of [60, 600, 6000]) {
        const objects = layoutOf(N), range = rangeOf(stacks, objects, view, frame), P = obliqueMatrix(view, frame, range);
        let inst = 0, texels = 0, mapped = 0;
        KINDS.forEach((kind, mi) => {
            const nObj = objects.filter((o) => o.kind === kind).length;
            for (let k = 0; k < merged.counts[mi]; k++) {
                const sl = merged.slices[merged.first[mi] + k], r = rects[sl.tile];
                inst += nObj; texels += nObj * r.area;
                if (r.area > 0) {
                    const corners = [[r.x0, r.z0], [r.x0 + r.w, r.z0], [r.x0 + r.w, r.z0 + r.h], [r.x0, r.z0 + r.h]].map(([x, z]) => { const q = applyMatrix(P, [x, 0, z]); return [(q[0] + 1) / 2 * W, (1 - q[1]) / 2 * H]; });
                    mapped += nObj * shoelace(corners);
                }
            }
        });
        const closed = texels * view.k * view.k * view.tilt;
        out.instances[N] = inst; out.totals[N] = { texels, fullTexels: inst * merged.foot[0] * merged.foot[1] };
        out.perPixelDefault[N] = (inst * fullArea) / (W * H); out.perPixelTight[N] = closed / (W * H);
        out.fraction[N] = texels / out.totals[N].fullTexels; out.closed[N] = closed; out.mapped[N] = mapped;
        out.worst = Math.max(out.worst, closed > 0 ? Math.abs(closed - mapped) / closed : 0);
    }
    out.ratio = out.perPixelTight[6000] / out.perPixelTight[60];
    out.agree = out.worst <= 1e-6;
    return out;
}

/** The twelve cells (17.2): N = 60 (printed, not scored), 600 and 6000 on the default stack, the tight stack and the mesh; at 6000 also the default stack at half the pixels, reversed, and tight reversed. */
export const CELLS = Object.freeze([
    { id: "stack60", n: 60, path: "stack", tight: false, order: "default", knobs: {}, scored: false }, { id: "tight60", n: 60, path: "stack", tight: true, order: "default", knobs: {}, scored: false }, { id: "mesh60", n: 60, path: "mesh", knobs: {}, scored: false },
    { id: "stack600", n: 600, path: "stack", tight: false, order: "default", knobs: {} }, { id: "tight600", n: 600, path: "stack", tight: true, order: "default", knobs: {} }, { id: "mesh600", n: 600, path: "mesh", knobs: {} },
    { id: "stack6000", n: 6000, path: "stack", tight: false, order: "default", knobs: {} }, { id: "tight6000", n: 6000, path: "stack", tight: true, order: "default", knobs: {} }, { id: "mesh6000", n: 6000, path: "mesh", knobs: {} },
    { id: "stack6000_pr05", n: 6000, path: "stack", tight: false, order: "default", knobs: { pixelRatio: 0.5 } },
    { id: "order6000", n: 6000, path: "stack", tight: false, order: "reversed", knobs: {} }, { id: "tightorder6000", n: 6000, path: "stack", tight: true, order: "reversed", knobs: {} },
]);
/** The stack cells whose mechanics (MA3, MC1) the Run gate reads on every adapter. */
export const MECHANICS_CELLS = Object.freeze(["stack60", "tight60", "stack600", "tight600", "stack6000", "tight6000", "order6000", "tightorder6000", "stack6000_pr05"]);
/** The cells whose block spread (MB6) is read: the four that carry a conclusion. */
export const SPREAD_CELLS = Object.freeze(["stack6000", "tight6000", "mesh6000", "stack6000_pr05"]);
/** The numbers the rows name, frozen with the register (17.3). */
export const BOUNDS = Object.freeze({ areaLow: 0.20, areaHigh: 0.45, picturePixels: 92, cutTight: 0.40, lineTol: 0.25, tightVsDefault600: 1.05, ctlStackLow: 0.72, ctlStackHigh: 1.20, ctlMeshLow: 0.315, ctlMeshHigh: 0.525, spread: 1.5, orderCut: 0.15, tightOrder: 0.90, gateSeconds: 200, framePixels: TABLE.width * TABLE.height });

const cellMed = (cells, id) => (cells && cells[id] && cells[id].blocks && cells[id].blocks.length ? medianOf(cells[id].blocks) : NaN);
/** 1 - time(id) / time(base): the share of base's time id removes. */
export const cutOf = (cells, id, base = "stack6000") => 1 - cellMed(cells, id) / cellMed(cells, base);
/** The fragment line of row MB2: the time a cell with F total fragments should read if the default (Fd, td) and the half-pixel cell (Fd / 4, t05) lie on a line. */
export const lineAt = (F, Fd, td, t05) => { const F05 = Fd / 4; return t05 + (td - t05) * (F - F05) / (Fd - F05); };

const pct = (x) => (Number.isFinite(x) ? (100 * x).toFixed(1) + "%" : "n/a");
const ms = (x) => (Number.isFinite(x) ? x.toFixed(3) + " ms" : "n/a");
const spreadOf = (cells, id) => (cells && cells[id] && cells[id].blocks && cells[id].blocks.length ? Math.max(...cells[id].blocks) / Math.min(...cells[id].blocks) : NaN);

/** The picture counts of a read: pictures[N] = { diffTight, diffReversed, shaDefault, shaTight } for N = 60 and 6000. */
const picturesOf = (read) => { const p = read.pictures || null; return p && p[60] && p[6000] ? p : null; };

/**
 * The rows of 17.3 over a read: { rects: bool, shader: { added, changed, restSame, fragSame }, mechanics: [...], arith, cells, pictures, sets: { 60: bool, 6000: bool }, seconds, rig }. `held` is true, false or null (NOT READ).
 * The time rows are meant for the rig's hardware launch; the picture rows are exact on any adapter. MA1, MA2, MA3 and MC1 are hard rows.
 */
export function tightRows(read) {
    const rows = [], c = read.cells || {}, B = BOUNDS;
    rows.push({ id: "MA1", hard: true, held: read.rects === undefined || read.rects === null ? null : !!read.rects, text: "every tight rect contains every texel of alpha 128 or more and is minimal; an empty tile gets a zero-area rect", detail: read.rects ? "contained and minimal for every tile of the merged atlas" : "a tile's rect fails containment or minimality" });
    const sh = read.shader || null;
    rows.push({ id: "MA2", hard: true, held: sh ? sh.added === 1 && sh.changed === 1 && sh.removed === 0 && sh.restSame && sh.fragSame : null, text: "the tight vertex shader differs from STACK_VERT by one line added and one changed; the fragment shader is the frozen STACK_FRAG", detail: sh ? `${sh.added} added, ${sh.changed} changed, ${sh.removed} removed, the rest ${sh.restSame ? "identical" : "DIFFERENT"}; fragment ${sh.fragSame ? "frozen" : "CHANGED"}` : "not read" });
    const mech = read.mechanics || null;
    const mechOk = mech && mech.length ? mech.every((m) => m.calls === 1 && m.triangles === m.expectTriangles && m.instances === m.expectInstances && (m.tight ? m.aRectLen === 4 * m.instances && m.vertHasRect && m.fragSame : m.aRectLen === 0 && m.vertSame && m.fragSame) && m.buffer[0] === m.expectBuffer[0] && m.buffer[1] === m.expectBuffer[1]) : null;
    rows.push({ id: "MA3", hard: true, held: mechOk, text: "the tight scene draws in ONE call with the default scene's instance and triangle counts and 4 rect numbers an instance; a default scene has no aRect and the frozen vertex shader", detail: mech ? mech.map((m) => `${m.id}: ${m.calls} call, ${m.instances} instances, ${m.triangles} triangles, aRect ${m.aRectLen}`).join("; ") : "not read" });
    const ar = read.arith || null, share = ar ? ar.perPixelTight[6000] / ar.perPixelDefault[6000] : NaN;
    rows.push({ id: "MA4", hard: false, held: Number.isFinite(share) ? share >= B.areaLow - 1e-12 && share <= B.areaHigh + 1e-12 : null, text: "the tight quads' unclipped fragments per frame pixel at N = 6000 are 0.20 to 0.45 of the default's", detail: Number.isFinite(share) ? `${share.toFixed(4)} of the area (${ar.perPixelTight[6000].toFixed(2)} against ${ar.perPixelDefault[6000].toFixed(2)} fragments per frame pixel; the point forecast of 17.1 was 0.31)` : "not read" });
    const pic = picturesOf(read);
    rows.push({ id: "MA5", hard: false, held: pic ? pic[60].shaTight === pic[60].shaDefault && pic[6000].shaTight === pic[6000].shaDefault : null, text: "SwiftShader: the tight frame is byte-identical to the default frame at N = 60 and N = 6000", detail: pic ? `differing pixels: ${pic[60].diffTight} at 60, ${pic[6000].diffTight} at 6000` : "not read" });
    rows.push({ id: "MA6", hard: false, held: pic ? pic[60].diffTight <= B.picturePixels && pic[6000].diffTight <= B.picturePixels : null, text: "at most 92 pixels differ between the tight and the default frame at both N", detail: pic ? `${pic[60].diffTight} at 60, ${pic[6000].diffTight} at 6000` : "not read" });
    rows.push({ id: "MA7", hard: false, held: ar ? !!(ar.agree && ar.ratio >= 99 && ar.ratio <= 101) : null, text: "the two computations of the tight area agree to 1e-6 and the figure at N = 6000 is 100 times N = 60's within 1 percent", detail: ar ? `worst relative difference ${ar.worst.toExponential(2)}, ratio ${ar.ratio.toFixed(3)}` : "not read" });
    const td = cellMed(c, "stack6000"), tt = cellMed(c, "tight6000"), tm = cellMed(c, "mesh6000"), t05 = cellMed(c, "stack6000_pr05");
    const share1 = tt / td;
    rows.push({ id: "MB1", hard: false, held: Number.isFinite(share1) ? share1 <= 1 - B.cutTight : null, text: "rig, N = 6000: the tight stack's time is at most 0.60 of the default stack's", detail: Number.isFinite(share1) ? `${pct(1 - share1)} cut (${ms(td)} to ${ms(tt)})` : "not read" });
    const Fd = ar ? ar.perPixelDefault[6000] * B.framePixels : NaN, Ft = ar ? ar.perPixelTight[6000] * B.framePixels : NaN, pred = lineAt(Ft, Fd, td, t05), off = tt / pred - 1;
    rows.push({ id: "MB2", hard: false, held: Number.isFinite(off) ? Math.abs(off) <= B.lineTol : null, text: "rig, N = 6000: the tight stack's time is within 25 percent of the same launch's fragment line", detail: Number.isFinite(off) ? `${ms(tt)} against the line's ${ms(pred)} (${(100 * off).toFixed(1)}%; line through the default ${ms(td)} at ${(Fd / 1e6).toFixed(1)} M fragments and the half-pixel cell ${ms(t05)} at ${(Fd / 4e6).toFixed(1)} M; the tight quads have ${(Ft / 1e6).toFixed(1)} M)` : "not read" });
    rows.push({ id: "MB3", hard: false, held: Number.isFinite(tt / tm) ? tt / tm <= 1 : null, text: "rig, N = 6000: the tight stack is no slower than the mesh path", detail: Number.isFinite(tt / tm) ? `${(tt / tm).toFixed(3)} (tight ${ms(tt)}, mesh ${ms(tm)}; the default stack is ${(td / tm).toFixed(3)} times the mesh)` : "not read" });
    const r600 = cellMed(c, "tight600") / cellMed(c, "stack600");
    rows.push({ id: "MB4", hard: false, held: Number.isFinite(r600) ? r600 <= B.tightVsDefault600 : null, text: "rig, N = 600: the tight stack is at most 1.05 times the default stack", detail: Number.isFinite(r600) ? `${r600.toFixed(3)} (${ms(cellMed(c, "tight600"))} against ${ms(cellMed(c, "stack600"))})` : "not read" });
    rows.push({ id: "MB5", hard: false, held: Number.isFinite(td) && Number.isFinite(tm) ? td >= B.ctlStackLow && td <= B.ctlStackHigh && tm >= B.ctlMeshLow && tm <= B.ctlMeshHigh : null, text: "rig controls: the default stack at N = 6000 within 25 percent of Round L's 0.960 ms and the mesh within 25 percent of its 0.420 ms", detail: Number.isFinite(td) ? `default stack ${ms(td)} (0.720 to 1.200), mesh ${ms(tm)} (0.315 to 0.525)` : "not read" });
    const sp = SPREAD_CELLS.map((id) => spreadOf(c, id));
    rows.push({ id: "MB6", hard: false, held: sp.every(Number.isFinite) ? sp.every((x) => x <= B.spread) : null, text: "rig: in the four N = 6000 cells that carry the reading the slowest block is at most 1.5 times the fastest", detail: sp.every(Number.isFinite) ? SPREAD_CELLS.map((id, i) => `${id} ${sp[i].toFixed(2)}`).join(", ") : "not read" });
    const slowT = c.tight6000 && c.tight6000.blocks.length ? Math.max(...c.tight6000.blocks) : NaN, fastD = c.stack6000 && c.stack6000.blocks.length ? Math.min(...c.stack6000.blocks) : NaN;
    rows.push({ id: "MB7", hard: false, held: Number.isFinite(slowT) && Number.isFinite(fastD) ? slowT < fastD : null, text: "rig, N = 6000: the tight stack's slowest block is below the default stack's fastest", detail: Number.isFinite(slowT) ? `tight slowest ${ms(slowT)}, default fastest ${ms(fastD)}` : "not read" });
    const sets = read.sets || null;
    rows.push({ id: "MC1", hard: true, held: sets && sets[60] !== undefined && sets[6000] !== undefined ? !!(sets[60] && sets[6000]) : null, text: "reversing the instances keeps the set (sorted rows equal), the count and the call, at N = 60 and 6000", detail: sets ? `N = 60 ${sets[60] ? "same set" : "DIFFERENT"}, N = 6000 ${sets[6000] ? "same set" : "DIFFERENT"}` : "not read" });
    rows.push({ id: "MC2", hard: false, held: pic ? pic[60].diffReversed <= B.picturePixels && pic[6000].diffReversed <= B.picturePixels : null, text: "SwiftShader: at most 92 pixels differ between the reversed-order default frame and the default frame at both N", detail: pic ? `${pic[60].diffReversed} at 60, ${pic[6000].diffReversed} at 6000` : "not read" });
    const o = cutOf(c, "order6000"), to = cellMed(c, "tightorder6000") / tt;
    rows.push({ id: "MC3", hard: false, held: Number.isFinite(o) ? o >= B.orderCut : null, text: "rig, N = 6000: the reversed order cuts the default stack's time by at least 15 percent", detail: Number.isFinite(o) ? `${pct(o)} (${ms(td)} to ${ms(cellMed(c, "order6000"))})` : "not read" });
    rows.push({ id: "MC4", hard: false, held: Number.isFinite(to) ? to <= B.tightOrder : null, text: "rig, N = 6000: the tight stack in reversed order is at most 0.90 of the tight stack in default order", detail: Number.isFinite(to) ? `${to.toFixed(3)} (${ms(tt)} to ${ms(cellMed(c, "tightorder6000"))})` : "not read" });
    return rows;
}

/** The three words of 17.2, from the cuts of the cells (fixed before any read). */
export function tightWords(read) {
    const c = read.cells || {}, cut = cutOf(c, "tight6000"), r = cellMed(c, "tight6000") / cellMed(c, "mesh6000"), o = cutOf(c, "order6000");
    if (![cut, r, o].every(Number.isFinite)) return "THE CELLS WERE NOT READ, SO NO CUT IS NAMED";
    const p = (x) => (100 * x).toFixed(1);
    const a = cut >= 0.40 ? `TIGHT QUADS CUT THE STACK PATH'S TIME AT N = 6000 BY ${p(cut)} PERCENT (THE QUAD AREA WAS A MAIN COST)` : cut < 0.15 ? "TIGHT QUADS DID NOT CUT THE STACK PATH'S TIME (THE FRAGMENT COUNT IS NOT WHAT THE TIME FOLLOWS ON THIS CARD)" : `TIGHT QUADS CUT THE STACK PATH'S TIME BY ${p(cut)} PERCENT (PARTLY)`;
    const b = r <= 1 ? `THE TIGHT STACK PATH IS NOT SLOWER THAN INSTANCED MESHES AT N = 6000 (${r.toFixed(3)} TIMES)` : `THE TIGHT STACK PATH IS STILL ${r.toFixed(3)} TIMES THE INSTANCED MESHES AT N = 6000`;
    const d = o >= 0.15 ? `FRONT-TO-BACK ORDER CUT THE TIME BY ${p(o)} PERCENT (EARLY DEPTH REJECTION SURVIVES THE DISCARD ON THIS CARD)` : `FRONT-TO-BACK ORDER DID NOT CUT THE TIME BY 15 PERCENT (${p(o)} PERCENT)`;
    return `${a}. ${b}. ${d}`;
}
