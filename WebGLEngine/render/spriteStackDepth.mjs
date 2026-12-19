// FILE: render/spriteStackDepth.mjs
// VERSION: v1 -- Round J, arm D (docs/sprite-stacking.md section 11, registered before this file existed)
//
// WHAT CHANGES WHEN THE DEPTH RANGE CHANGES BETWEEN FRAMES. The shader writes depth as 1 - 2 * (close - min) / (max - min) (render/spriteStack.mjs STACK_VERT), so the range { min, max } that
// depthRange returns sets how many closeness units one step of a 24-bit depth buffer is. When a stack enters or leaves the frame the range changes and so does the step. Round F saw the
// effect once, as a defect (17 of 896,012 pixels at a range of 1369 against 394, 62 at 5119). This file is the arm that measures it on a ladder and asks whether a STABLE range helps.
//
//   LADDER   the range of the visible set R0, and widenings of it: { min: R0.min, max: R0.min + k * (R0.max - R0.min) } for k in LADDER_K. *** "THE FAR END" OF THE REGISTER (11.2) IS READ AS
//            THE max END, which is the end the out-of-frame stacks of Round F's diagnostic widened (they sit at larger z, which is larger closeness). k = 1 is R0 itself, exactly. ***
//   WALK     120 frames of a camera pan over a 3,000-stack world, half a stack spacing per frame, the frame fixed on the screen. *** THE REGISTER DID NOT SAY WHICH WAY TO PAN, AND THE CHOICE
//            IS MADE HERE, BEFORE ANY RUN: A PAN ALONG x CANNOT CHANGE THE RANGE (every row of a grid runs the whole width, so the reachable set's extremes in z stay the same), so the walk the
//            rows read pans along z, the depth axis. The pan along x is built too (axis "x") and printed as an UNREGISTERED reading, because it is arithmetic that should be shown and not asserted. ***
//   STABLE   the exact range with min rounded DOWN and max rounded UP to multiples of Q, Q the smallest power of two not below one sixteenth of the first frame's span.
//
// "CPU only" in 11.2 is read as covering the counts of range changes (D7, D8), which need no GPU. The 12 sampled frames of D9 need a depth buffer to be drawn with, so they are drawn on the GPU
// by the Run gate (with `uDepth` set after stackMaterial has made the material: the Round C and F modules are not edited).
"use strict";
import { depthRange, outsideFrame } from "./spriteStack.mjs";

export const LADDER_K = Object.freeze([1, 1.5, 3.5, 13, 50]);
export const WALK = Object.freeze({ frames: 120, stacks: 3000, pitch: 15, sampleEvery: 10, width: 1280, height: 720, zCols: 30, zRows: 100, xCols: 100, xRows: 30 });

/** R widened to k times its span from min. k = 1 is R, with the same two numbers. */
export const widen = (r, k) => (k === 1 ? { min: r.min, max: r.max } : { min: r.min, max: r.min + k * (r.max - r.min) });
export const ladderRanges = (r0) => LADDER_K.map((k) => ({ k, ...widen(r0, k) }));

/** The smallest power of two not below one sixteenth of a range's span. */
export function stableQ(r) {
    const want = (r.max - r.min) / 16;
    if (!(want > 0)) return 1;
    let q = 1;
    if (want >= 1) { for (let i = 0; i < 1100 && q < want; i++) q *= 2; } else { for (let i = 0; i < 1100 && q / 2 >= want; i++) q /= 2; }   // bounded: a missing guard above gives a wrong Q, not a hang
    return q;
}
export const stableRange = (r, q) => ({ min: Math.floor(r.min / q) * q, max: Math.ceil(r.max / q) * q });
export const sameRange = (a, b) => a.min === b.min && a.max === b.max;

/** The world: WALK.stacks stacks on a grid of WALK.pitch texels, yaws as the Round C layout gives them. axis "z": 30 columns x 100 rows (deep); axis "x": 100 columns x 30 rows (wide). */
export function walkWorld(axis) {
    const cols = axis === "x" ? WALK.xCols : WALK.zCols, rows = axis === "x" ? WALK.xRows : WALK.zRows, P = WALK.pitch, objects = [];
    for (let i = 0; i < cols * rows; i++) objects.push({ x: ((i % cols) + 0.5) * P, z: (Math.floor(i / cols) + 0.5) * P, yaw: (i * 37) % 360 });
    return { objects, cols, rows };
}
/** The frame at step f: the window fixed, the world slid by half a pitch a frame (k * tilt * pitch / 2 pixels along z, k * pitch / 2 along x: a whole number of pixels in V5). */
export function walkFrame(f, axis, view) {
    const step = (axis === "x" ? view.k : view.k * view.tilt) * WALK.pitch / 2;
    return axis === "x" ? { width: WALK.width, height: WALK.height, ox: -Math.round(f * step), oy: 0 } : { width: WALK.width, height: WALK.height, ox: 0, oy: -Math.round(f * step) };
}

/** Frames whose range differs from the frame before it (frame 0 has none), for the exact and the stable range. list: [{ exact, stable }]. */
export function changesOf(list) {
    let exactChanges = 0, stableChanges = 0;
    for (let f = 1; f < list.length; f++) { if (!sameRange(list[f].exact, list[f - 1].exact)) exactChanges++; if (!sameRange(list[f].stable, list[f - 1].stable)) stableChanges++; }
    return { exactChanges, stableChanges };
}

/**
 * The walk, CPU only: per frame the exact range of the stacks that can reach the frame, the stable range, and how many stacks reach it. Frame 0 has no previous frame, so the counts of
 * changes run over frames 1 to frames - 1 and are read against the whole `frames`.
 */
export function walk(stack, view, axis = "z", frames = WALK.frames, world = null) {
    const W = world || walkWorld(axis), list = [];
    for (let f = 0; f < frames; f++) {
        const frame = walkFrame(f, axis, view), reach = W.objects.filter((o) => !outsideFrame(o, stack, view, frame)).length;
        list.push({ f, frame, reach, exact: depthRange(stack, view, W.objects, frame) });
    }
    const q = stableQ(list[0].exact);
    for (const e of list) e.stable = stableRange(e.exact, q);
    const { exactChanges, stableChanges } = changesOf(list);
    return { axis, frames, q, list, exactChanges, stableChanges, sampled: list.filter((e) => e.f % WALK.sampleEvery === 0), world: W };
}

/**
 * Two RGBA frames of one size compared: how many pixels differ in any channel, how many pixels one frame covers and the other leaves clear (the covered mask), and how many pixels the FIRST
 * (the reference) covers. Fractions are left to the caller: the rows compare integers (differ * 10000 <= covered is 0.01 percent) so no float edge decides a bound.
 */
export function diffFrames(a, b) {
    if (a.length !== b.length) throw new Error("frames differ in size");
    let differ = 0, covered = 0, maskDiffer = 0;
    for (let i = 0; i < a.length; i += 4) {
        const ca = a[i + 3] !== 0, cb = b[i + 3] !== 0;
        if (ca) covered++;
        if (ca !== cb) maskDiffer++;
        if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) differ++;
    }
    return { differ, covered, maskDiffer };
}

/** A count of differing pixels against `covered`, at most `num` per `den` (an integer comparison). */
export const atMost = (differ, covered, den) => differ * den <= covered;

/**
 * D1 to D9 from what was drawn. ladder: [{ k, differ, covered, maskDiffer }] in LADDER_K order; walkRead: the object `walk` returned for axis "z"; sampled: [{ frame, differ, covered }] for the
 * twelve sampled frames (exact draw against stable draw). Each row is { id, held, hard, text, detail }.
 */
export function depthRows(ladder, walkRead, sampled) {
    const at = (k) => ladder.find((r) => r.k === k), pct = (d, c) => (c ? (100 * d / c).toFixed(4) : "0") + " %", half = walkRead.frames * 0.5, fifth = walkRead.frames * 0.2;
    const rows = [];
    rows.push({ id: "D1", hard: true, held: at(1).differ === 0 && at(1).maskDiffer === 0, text: "k = 1: the two draws are byte-identical (the control: the measurement can see zero)", detail: `${at(1).differ} differ of ${at(1).covered}` });
    rows.push({ id: "D2", hard: true, held: ladder.every((r) => r.maskDiffer === 0), text: "at every k the covered mask is identical (the range never clips)", detail: ladder.map((r) => `k ${r.k}: ${r.maskDiffer}`).join(", ") });
    rows.push({ id: "D3", hard: false, held: atMost(at(3.5).differ, at(3.5).covered, 10000), text: "at k = 3.5 at most 0.01 percent of the covered pixels differ", detail: `${at(3.5).differ} of ${at(3.5).covered} (${pct(at(3.5).differ, at(3.5).covered)})` });
    rows.push({ id: "D4", hard: false, held: atMost(at(13).differ, at(13).covered, 5000), text: "at k = 13 at most 0.02 percent of the covered pixels differ", detail: `${at(13).differ} of ${at(13).covered} (${pct(at(13).differ, at(13).covered)})` });
    rows.push({ id: "D5", hard: false, held: atMost(at(50).differ, at(50).covered, 1000), text: "at k = 50 at most 0.1 percent of the covered pixels differ", detail: `${at(50).differ} of ${at(50).covered} (${pct(at(50).differ, at(50).covered)})` });
    rows.push({ id: "D6", hard: false, held: ladder.every((r, i) => i === 0 || r.differ >= ladder[i - 1].differ), text: "the differing-pixel count is non-decreasing over k = 1, 1.5, 3.5, 13, 50", detail: ladder.map((r) => r.differ).join(" <= ") });
    rows.push({ id: "D7", hard: false, held: walkRead.exactChanges >= half, text: "D-walk: the exact range changes on at least 50 percent of the 120 frames", detail: `${walkRead.exactChanges} of ${walkRead.frames} (frames 1 to ${walkRead.frames - 1} compared with the one before; frame 0 has none)` });
    rows.push({ id: "D8", hard: false, held: walkRead.stableChanges <= fifth, text: "D-walk: the stable range changes on at most 20 percent of the 120 frames", detail: `${walkRead.stableChanges} of ${walkRead.frames} (Q = ${walkRead.q})` });
    rows.push({ id: "D9", hard: false, held: sampled.length === 12 && sampled.every((s) => atMost(s.differ, s.covered, 2000)), text: "at each of the 12 sampled frames the stable range's draw differs from the exact range's by at most 0.05 percent of the covered pixels",
        detail: sampled.map((s) => `${s.frame}: ${s.differ}/${s.covered}`).join(", ") });
    return rows;
}

export function depthWords(rows, ladder) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    if (!by.D1.held || !by.D2.held) return !by.D1.held ? "THE MEASUREMENT CANNOT SEE ZERO: TWO DRAWS WITH ONE RANGE DIFFER" : "A WIDER RANGE CLIPS: A PIXEL IS COVERED IN ONE DRAW AND CLEAR IN THE OTHER";
    const worst = ladder.reduce((m, r) => (r.differ > m.differ ? r : m), ladder[0]);
    const eff = by.D3.held && by.D4.held && by.D5.held ? `A WIDER DEPTH RANGE CHANGED AT MOST ${worst.differ} PIXELS OF ${worst.covered} (k = ${worst.k}), INSIDE THE REGISTERED BOUNDS` : `A WIDER DEPTH RANGE CHANGED MORE PIXELS THAN A REGISTERED BOUND AT ${[by.D3, by.D4, by.D5].filter((r) => !r.held).map((r) => r.id).join(" AND ")} (WORST k = ${worst.k}: ${worst.differ} OF ${worst.covered})`;
    const stable = by.D8.held && by.D9.held ? "A STABLE RANGE KEPT THE RANGE STILL AND DREW WITHIN THE BOUND" : (by.D8.held ? "A STABLE RANGE KEPT THE RANGE STILL BUT ITS DRAWS DIFFERED BEYOND THE BOUND" : "A STABLE RANGE STILL CHANGED ON MORE THAN A FIFTH OF THE FRAMES");
    return `${eff}; ${stable}`;
}
