// FILE: render/spriteStackOverdraw.mjs
// VERSION: v1 -- Round L, arm B (docs/sprite-stacking.md sections 15.3 and 15.4, registered at 438b9602a before this file existed)
//
// THE OVERDRAW QUESTION. Round K's KE4 missed: at 6,000 objects on the GTX 1080 the table's stack path took 1.000 ms against the instanced meshes' 0.555 ms though it draws 7.3 times fewer triangles, and the
// cause was not measured. This file holds the pure half of the measurement: the four KNOBS that change one thing at a time, the fragment shader text of each variant, the instance thinning of the slice knob,
// the QUAD-AREA ARITHMETIC (how much screen area the stack path asks the rasteriser to cover, computed two ways that must agree), the eleven CELLS the Run gate times, the READINGS of 15.3, the rows LB1 to LB9
// and the words. Nothing here touches a GPU, a DOM or three: render/spriteStackTableThree.js applies the knobs; tools/ship/spriteStackOvRun-selfcheck.mjs draws and times them.
//
//   KNOBS            pixelRatio p (the drawing buffer is p times the frame in each dimension; the projection is unchanged), sliceStep s (the stack path keeps every s-th slice of each object), discardOff (the
//                    stack fragment shader without its `discard`), flatFragment (a fragment shader that writes one colour, no texture fetch, no discard). All default to the Round K behaviour.
//   variantFragment  the fragment shader text of a knob set (the unchanged STACK_FRAG when no shader knob is on).
//   thinInstances    the instance attributes of the stack geometry with every s-th slice of each object kept.
//   quadAreaClosed, quadAreaMapped, fragmentsPerPixel, arithOf   the unclipped quad area in pixels, two ways, the stack path's quad fragments per frame pixel, and the whole of it on the table's models.
//   CELLS, CLOCK_RIG, CLOCK_SOFT, PASSES   what the Run gate times and how.
//   readingOf, overdrawRows, overdrawWords   the readings, the rows and the words.
//
// Imports render/spriteStack.mjs and render/spriteStackTable.mjs and edits neither. No three, no GL, no DOM.
"use strict";
import { STACK_FRAG, VIEWS } from "./spriteStack.mjs";
import { obliqueMatrix, applyMatrix, layoutOf, rangeOf, KINDS, TABLE, TABLE_FRAME } from "./spriteStackTable.mjs";

export const KNOB_DEFAULTS = Object.freeze({ pixelRatio: 1, sliceStep: 1, discardOff: false, flatFragment: false });

/** A full knob set from a partial one; an unknown key or a value out of range is an error, never ignored. */
export function normaliseKnobs(o = {}) {
    for (const k of Object.keys(o)) if (!(k in KNOB_DEFAULTS)) throw new Error(`overdraw: no such option "${k}" (the options are ${Object.keys(KNOB_DEFAULTS).join(", ")})`);
    const k = { ...KNOB_DEFAULTS, ...o };
    if (!(typeof k.pixelRatio === "number" && k.pixelRatio > 0 && k.pixelRatio <= 1)) throw new Error("overdraw: pixelRatio is a number in (0, 1]");
    if (!(Number.isInteger(k.sliceStep) && k.sliceStep >= 1 && k.sliceStep <= 8)) throw new Error("overdraw: sliceStep is a whole number from 1 to 8");
    if (typeof k.discardOff !== "boolean" || typeof k.flatFragment !== "boolean") throw new Error("overdraw: discardOff and flatFragment are true or false");
    return k;
}
export const isDefaultKnobs = (k) => k.pixelRatio === 1 && k.sliceStep === 1 && !k.discardOff && !k.flatFragment;

const DISCARD_LINE = "    if (c.a < 0.5) discard;\n";
export const FLAT_FRAG = "\nvoid main() {\n    gl_FragColor = vec4(0.8, 0.5, 0.2, 1.0);\n}\n";

/** The fragment shader of a knob set. flatFragment wins over discardOff (it has no discard to remove). Unchanged STACK_FRAG when neither is on. */
export function variantFragment(knobs) {
    if (knobs.flatFragment) return FLAT_FRAG;
    if (!knobs.discardOff) return STACK_FRAG;
    if (!STACK_FRAG.includes(DISCARD_LINE)) throw new Error("overdraw: the stack fragment shader no longer has the line this knob removes");
    return STACK_FRAG.replace(DISCARD_LINE, "");
}
export const hasDiscard = (text) => /\bdiscard\b/.test(text);
export const hasFetch = (text) => /\btexture2D\s*\(|\btexture\s*\(/.test(text);

/** How many instances the stack geometry has for these objects when every `step`-th slice of each is kept (step 1: all of them). counts is the merged stack's slice count of each kind. */
export function instancesOf(counts, kinds, objects, step = 1) {
    let n = 0;
    for (const o of objects) n += Math.ceil(counts[kinds.indexOf(o.kind)] / step);
    return n;
}

/** The instance attributes (aSlice: 4 floats, aTurn: 2) of tableGeometry with only the slices k = 0, step, 2 step ... of each object, in the same order. */
export function thinInstances(aSlice, aTurn, counts, kinds, objects, step) {
    const keep = [];
    let i = 0;
    for (const o of objects) { const c = counts[kinds.indexOf(o.kind)]; for (let k = 0; k < c; k++, i++) if (k % step === 0) keep.push(i); }
    if (i * 4 !== aSlice.length || i * 2 !== aTurn.length) throw new Error("overdraw: the attributes are not the objects' slices");
    const a = new Float32Array(keep.length * 4), t = new Float32Array(keep.length * 2);
    keep.forEach((src, j) => { a.set(aSlice.subarray(src * 4, src * 4 + 4), j * 4); t.set(aTurn.subarray(src * 2, src * 2 + 2), j * 2); });
    return { aSlice: a, aTurn: t, count: keep.length };
}

/** The area in pixels of one slice's quad (the footprint FX x FZ at one height) on screen at a view: the parallelogram with sides (k FX, 0) and (0, k tilt FZ). Closed form. */
export const quadAreaClosed = (view, foot) => view.k * view.k * view.tilt * foot[0] * foot[1];

/** The same area from the four corners mapped through the oblique projection matrix and the viewport (ndc to pixels), by the shoelace formula. */
export function quadAreaMapped(view, frame, range, foot) {
    const P = obliqueMatrix(view, frame, range), W = frame.width, H = frame.height;
    const px = [[0, 0], [foot[0], 0], [foot[0], foot[1]], [0, foot[1]]].map(([x, z]) => { const n = applyMatrix(P, [x, 0, z]); return [(n[0] + 1) / 2 * W, (1 - n[1]) / 2 * H]; });
    let s = 0;
    for (let i = 0; i < 4; i++) { const [x0, y0] = px[i], [x1, y1] = px[(i + 1) % 4]; s += x0 * y1 - x1 * y0; }
    return Math.abs(s) / 2;
}

/** Unclipped quad fragments per frame pixel: instances times one quad's area, over the frame's pixels. */
export const fragmentsPerPixel = (instances, area, frame) => (instances * area) / (frame.width * frame.height);

/**
 * The pure arithmetic of 15.3 on the table's models: for N = 60, 600 and 6000 the stack path's instance count, the unclipped quad fragments per frame pixel, and the two ways of getting one quad's area
 * (closed form and mapped corners) for each model's own footprint. `stacks` are the two models' stacks and `merged` their merged stack (render/spriteStackTable.mjs). Returns { instances, perPixel, areas, worst, ratio, agree }.
 */
export function arithOf(stacks, merged, view = VIEWS[TABLE.view], frame = TABLE_FRAME) {
    const out = { instances: {}, perPixel: {}, areas: [], worst: 0 };
    for (const N of [60, 600, 6000]) {
        const objects = layoutOf(N), inst = instancesOf(merged.counts, KINDS, objects, 1), range = rangeOf(stacks, objects, view, frame);
        const closed = quadAreaClosed(view, merged.foot), mapped = quadAreaMapped(view, frame, range, merged.foot);
        out.instances[N] = inst; out.perPixel[N] = fragmentsPerPixel(inst, closed, frame);
        out.areas.push({ N, closed, mapped, rel: Math.abs(closed - mapped) / closed });
        for (const st of stacks) out.worst = Math.max(out.worst, Math.abs(quadAreaClosed(view, st.foot) - quadAreaMapped(view, frame, range, st.foot)) / quadAreaClosed(view, st.foot));
    }
    out.worst = Math.max(out.worst, ...out.areas.map((x) => x.rel));
    out.ratio = out.perPixel[6000] / out.perPixel[60];
    out.agree = out.worst <= 1e-6;
    return out;
}

/** The eleven cells (15.3): N at 60, 600 and 6,000 on each path, then at 6,000 the four stack knobs and the mesh at half the pixels. */
export const CELLS = Object.freeze([
    { id: "stack60", n: 60, path: "stack", knobs: {} }, { id: "mesh60", n: 60, path: "mesh", knobs: {} },
    { id: "stack600", n: 600, path: "stack", knobs: {} }, { id: "mesh600", n: 600, path: "mesh", knobs: {} },
    { id: "stack6000", n: 6000, path: "stack", knobs: {} }, { id: "mesh6000", n: 6000, path: "mesh", knobs: {} },
    { id: "stack6000_pr05", n: 6000, path: "stack", knobs: { pixelRatio: 0.5 } },
    { id: "mesh6000_pr05", n: 6000, path: "mesh", knobs: { pixelRatio: 0.5 } },
    { id: "stack6000_s2", n: 6000, path: "stack", knobs: { sliceStep: 2 } },
    { id: "stack6000_nodiscard", n: 6000, path: "stack", knobs: { discardOff: true } },
    { id: "stack6000_flat", n: 6000, path: "stack", knobs: { flatFragment: true } },
]);
/** The Round K throughput clock with 9 blocks (the rig launch) and a short one for the SwiftShader mechanics launch (described, not scored); each cell is timed in PASSES passes, the second in reverse order. */
export const CLOCK_RIG = Object.freeze({ warm: 2, reps: 9, K: 20 });
export const CLOCK_SOFT = Object.freeze({ warm: 1, reps: 2, K: 2 });
export const PASSES = 2;
/** The variants whose mechanics the Run gate reads (LB1): each is a cell. */
export const MECHANICS_CELLS = Object.freeze(["stack6000", "stack6000_pr05", "mesh6000_pr05", "stack6000_s2", "stack6000_nodiscard", "stack6000_flat"]);

export const medianOf = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };
const cellMed = (cells, id) => (cells && cells[id] && cells[id].blocks && cells[id].blocks.length ? medianOf(cells[id].blocks) : NaN);
const cut = (cells, id, base = "stack6000") => 1 - cellMed(cells, id) / cellMed(cells, base);

/** The READINGS of 15.3 (stated before any read): which of the three causes the cells point at, or MIXED. */
export function readingOf(cells) {
    const fragmentCut = cut(cells, "stack6000_pr05"), sliceCut = cut(cells, "stack6000_s2"), discardCut = cut(cells, "stack6000_nodiscard"), flatCut = cut(cells, "stack6000_flat"), meshCut = cut(cells, "mesh6000_pr05", "mesh6000");
    if (![fragmentCut, sliceCut, discardCut].every(Number.isFinite)) return { class: "NOT READ", fragmentCut, sliceCut, discardCut, flatCut, meshCut, earlyDepth: null, meshFragmentBound: null };
    const cls = fragmentCut >= 0.40 ? "FRAGMENT-BOUND" : fragmentCut <= 0.15 && sliceCut >= 0.35 ? "PRIMITIVE-BOUND" : "MIXED";
    return { class: cls, fragmentCut, sliceCut, discardCut, flatCut, meshCut, earlyDepth: discardCut >= 0.20, meshFragmentBound: Number.isFinite(meshCut) ? meshCut >= 0.40 : null };
}

const pct = (x) => (Number.isFinite(x) ? (100 * x).toFixed(1) + "%" : "n/a");
const ms = (x) => (Number.isFinite(x) ? x.toFixed(3) + " ms" : "n/a");

/**
 * The rows LB1 to LB9 of 15.4 over a read: { mechanics: [{ id, expectCalls, calls, expectTriangles, triangles, expectBuffer: [w, h], buffer: [w, h], discard, fetch, expectDiscard, expectFetch, sameText }], arith: { agree, ratio, perPixel }, cells }.
 * `held` is true, false, or null (NOT READ). Rows that read a time are meant for the rig; the gate prints a software reading described, not scored. LB1 and LB2 are hard rows.
 */
export function overdrawRows(read) {
    const rows = [], c = read.cells || {};
    const mech = read.mechanics || null;
    const mechOk = mech && mech.length ? mech.every((m) => m.calls === m.expectCalls && m.triangles === m.expectTriangles && m.buffer[0] === m.expectBuffer[0] && m.buffer[1] === m.expectBuffer[1] && m.discard === m.expectDiscard && m.fetch === m.expectFetch && m.sameText === m.expectSameText) : null;
    rows.push({ id: "LB1", hard: true, held: mechOk, text: "every knobbed variant is what it says (calls, triangles, buffer size, shader text; the default shader text unchanged)", detail: mech ? mech.map((m) => `${m.id}: ${m.calls} call(s), ${m.triangles}/${m.expectTriangles} tri, buffer ${m.buffer.join("x")}`).join("; ") : "not read" });
    const ar = read.arith || null;
    rows.push({ id: "LB2", hard: true, held: ar ? !!(ar.agree && ar.ratio >= 99 && ar.ratio <= 101) : null, text: "the two computations of the quad area agree and the per-pixel figure at N = 6000 is 100 times N = 60's", detail: ar ? `worst relative difference ${ar.worst.toExponential(2)}, ratio ${ar.ratio.toFixed(3)}` : "not read" });
    const pp = ar ? ar.perPixel[6000] : NaN;
    rows.push({ id: "LB3", hard: false, held: ar ? pp >= 10 && pp <= 600 : null, text: "the stack path's unclipped quad fragments per frame pixel at N = 6000 is 10 to 600", detail: ar ? `${pp.toFixed(2)} at N = 6000 (${ar.perPixel[60].toFixed(3)} at 60, ${ar.perPixel[600].toFixed(2)} at 600)` : "not read" });
    const r = (a, b) => cellMed(c, a) / cellMed(c, b), r60 = r("stack60", "mesh60"), r600 = r("stack600", "mesh600"), r6000 = r("stack6000", "mesh6000");
    rows.push({ id: "LB4", hard: false, held: Number.isFinite(r6000) ? r6000 >= 1.35 && r6000 <= 2.25 : null, text: "the stack to mesh time ratio at N = 6000 is 1.35 to 2.25", detail: Number.isFinite(r6000) ? `${r6000.toFixed(3)} (stack ${ms(cellMed(c, "stack6000"))}, mesh ${ms(cellMed(c, "mesh6000"))})` : "not read" });
    rows.push({ id: "LB5", hard: false, held: [r60, r600, r6000].every(Number.isFinite) ? r60 < 1 && r6000 > 1 && r60 < r600 && r600 < r6000 : null, text: "the stack to mesh ratio is below 1 at N = 60, above 1 at N = 6000 and between them at N = 600", detail: [r60, r600, r6000].every(Number.isFinite) ? `${r60.toFixed(3)}, ${r600.toFixed(3)}, ${r6000.toFixed(3)}` : "not read" });
    const f = cut(c, "stack6000_pr05"), s = cut(c, "stack6000_s2"), d = cut(c, "stack6000_nodiscard");
    rows.push({ id: "LB6", hard: false, held: Number.isFinite(f) ? f >= 0.40 : null, text: "pixelRatio 0.5 cuts the stack path's time at N = 6000 by at least 40 percent", detail: Number.isFinite(f) ? `${pct(f)} (${ms(cellMed(c, "stack6000"))} to ${ms(cellMed(c, "stack6000_pr05"))})` : "not read" });
    rows.push({ id: "LB7", hard: false, held: Number.isFinite(s) ? s >= 0.35 : null, text: "sliceStep 2 cuts it by at least 35 percent", detail: Number.isFinite(s) ? `${pct(s)} (to ${ms(cellMed(c, "stack6000_s2"))})` : "not read" });
    rows.push({ id: "LB8", hard: false, held: Number.isFinite(d) ? Math.abs(d) >= 0.20 : null, text: "discardOff changes it by at least 20 percent (either way)", detail: Number.isFinite(d) ? `${pct(-d)} change (to ${ms(cellMed(c, "stack6000_nodiscard"))})` : "not read" });
    const ids = CELLS.map((x) => x.id), spread = ids.map((id) => (c[id] && c[id].blocks && c[id].blocks.length ? Math.max(...c[id].blocks) / Math.min(...c[id].blocks) : NaN));
    rows.push({ id: "LB9", hard: false, held: spread.every(Number.isFinite) ? spread.every((x) => x <= 1.5) : null, text: "in every cell the slowest block is at most 1.5 times the fastest", detail: spread.every(Number.isFinite) ? `worst ${Math.max(...spread).toFixed(2)} in ${ids[spread.indexOf(Math.max(...spread))]}` : "not read" });
    return rows;
}

/** The one-line reading of the cells (not a row): what the knobs say the cost follows. */
export function overdrawWords(read) {
    const R = readingOf(read.cells || {});
    if (R.class === "NOT READ") return "THE CELLS WERE NOT READ, SO NO CAUSE IS NAMED";
    const early = R.earlyDepth ? "; REMOVING THE DISCARD CUT THE TIME BY 20 PERCENT OR MORE (THE EARLY-DEPTH CAUSE, ON THIS CARD)" : "";
    return `THE STACK PATH AT N = 6000 READS ${R.class}: HALF THE PIXELS CUT ${pct(R.fragmentCut)}, HALF THE SLICES ${pct(R.sliceCut)}, NO DISCARD ${pct(R.discardCut)}, NO TEXTURE FETCH ${pct(R.flatCut)}${early}; THE MESH PATH AT HALF THE PIXELS CUT ${pct(R.meshCut)}`;
}
