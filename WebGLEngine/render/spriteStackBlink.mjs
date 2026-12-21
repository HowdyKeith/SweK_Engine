// FILE: render/spriteStackBlink.mjs
// VERSION: v1 -- Round P, arm B (docs/sprite-stacking.md sections 19.2 and 19.3, registered at db069770b before this file existed)
//
// THE DEPTH-RANGE CHANGE AS FLICKER. Rounds J and K counted the pixels that differ when a frame is drawn with another depth range. A person does not see that; a person sees a pixel change from one
// frame to the next in a way the MOTION does not explain. This file holds the pure half of that reading: the policies, the motion-compensated comparison of consecutive frames, the blink (a pixel
// that goes away and comes back), the pooled readings of a walk, and the rows PB2 to PB12 over what a page read back. The page and the GPU draws are in render/spriteStackAdapters.mjs's page
// (sprite-stack-adapters.html) and in tools/ship/spriteStackPRun-selfcheck.mjs.
//
// THE LAW THIS FILE READS AGAINST (found while building, before any read, and said in 20.x): the walk of Round J moves the WINDOW, not the world. `uOrigin.y` falls by `pan` pixels a frame, and the
// depth of a fragment ((tilt * y + lift * z) of its texel) does not depend on the origin. So with ONE depth range for two frames, frame t+1 is frame t shifted up by `pan` rows, exactly, wherever both are
// in view. The only thing that can make a pixel differ from that is a change of the depth range between the two frames (the 24-bit quantum moves, a tie between two fragments at the same depth breaks
// the other way). A policy that never changes its range ("wide") therefore reads 0 unexplained pixels by construction; the exact range changes whenever the reachable set does; the stable range
// only when the reach crosses a multiple of Q. `unexplainedOnUnchanged` is that law as a number: unexplained pixels in pairs whose range did NOT change (it should be 0 for every policy; a
// nonzero value would be a finding about rasterisation, and it is read and printed, not asserted away).
//
//   pairDiff / BlinkReader   frame t+1 against frame t shifted by `pan` rows: content at (x, y) of t+1 came from (x, y + pan) of t. The `pan` rows at the bottom of t+1 have no source and are excluded and
//                            counted. unexplained = any channel differs; the step of a pixel is its largest channel difference; isolated = none of its four neighbours (inside the compared rows) is unexplained.
//   blink                    a pixel unexplained at pair (t, t+1) whose content two frames on equals the content two frames back: frame t+2 at (x, y - pan) equals frame t at (x, y + pan) (A, B, A).
//   policyRanges             the four policies of the register: exact (each frame's own range), Q (Round J's stable range), 4Q (the stable range rounded to 4 times Q), wide (the union of all frames' ranges).
//   blinkRows / blinkWords   the registered rows over a read, and the sentence the gate prints.
//
// Imports render/spriteStackDepth.mjs and render/spriteStackFlicker.mjs (neither edited). No three, no GL, no DOM.
"use strict";
import { stableQ, stableRange, sameRange } from "./spriteStackDepth.mjs";
import { walkWide, SEVERE } from "./spriteStackFlicker.mjs";

export const POLICIES = Object.freeze(["exact", "Q", "4Q", "wide"]);
export const BLINK_SHARE_MAX = 0.25;          // PB9: blinks at most this share of Q's unexplained pixel-frames
export const SEVERE_SHARE_MIN = 0.8;          // PB10: at least this share with a colour step of SEVERE (32) or more
export const PAIR_SHARE_MAX = 0.0005;         // PB6: no pair of Q has more than 0.05 percent of the covered pixels unexplained
export const LAPTOP_FACTOR = 3;               // PB11: within this factor of the rig's, both ways
export const SHORT_PAIRS = 23;                // the SwiftShader launch: 24 consecutive frames, 23 pairs

const finite = (v) => typeof v === "number" && Number.isFinite(v);

/** FNV-1a over the bytes of a frame (a 32-bit hash, enough to say two draws are the same bytes at the odds of a checksum, not a proof: the rows that need equality compare the bytes too). */
export function frameHash(data) {
    let h = 0x811c9dc5;
    for (let i = 0; i < data.length; i++) { h ^= data[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
}

/** The ranges each policy draws frame f with. list: [{ f, exact: { min, max } }] as `walk` returns (CPU, exact range per frame); q defaults to Round J's. */
export function policyRanges(list, q = stableQ(list[0].exact)) {
    const wide = walkWide(list);
    return {
        q,
        exact: list.map((e) => ({ min: e.exact.min, max: e.exact.max })),
        Q: list.map((e) => stableRange(e.exact, q)),
        "4Q": list.map((e) => stableRange(e.exact, 4 * q)),
        wide: list.map(() => ({ min: wide.min, max: wide.max })),
    };
}

/** Which pairs (t, t+1) changed their range: a boolean per pair. */
export const rangeChangedPairs = (ranges) => ranges.slice(1).map((r, i) => !sameRange(r, ranges[i]));

/**
 * Frame b (the later one) against frame a shifted: b[y][x] against a[y + pan][x] for y < height - pan. Frames { width, height, data } or a typed array with width/height given; row 0 at the top.
 * Returns { compared, excluded, covered, unexplained, severe, isolated, maxStep, index, steps } where covered counts the pixels of b whose alpha is not 0 over the WHOLE frame, and index lists the unexplained pixels of b (y * width + x). pan 0 compares the frames as they are.
 */
export function pairDiff(a, b, width, height, pan) {
    const A = a.data || a, B = b.data || b;
    if (A.length !== B.length || A.length !== width * height * 4) throw new Error("frames differ in size or do not match width x height");
    if (!Number.isInteger(pan) || pan < 0 || pan >= height) throw new Error("pan must be a whole number of rows in [0, height)");
    const rows = height - pan, mask = new Uint8Array(width * rows), index = [], steps = [];
    let severe = 0, maxStep = 0, covered = 0;
    for (let i = 3; i < B.length; i += 4) if (B[i] !== 0) covered++;   // the frame's covered pixels, all rows (the register's `of the frame's covered pixels`)
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < width; x++) {
            const ib = (y * width + x) * 4, ia = ((y + pan) * width + x) * 4;
            const dr = Math.abs(B[ib] - A[ia]), dg = Math.abs(B[ib + 1] - A[ia + 1]), db = Math.abs(B[ib + 2] - A[ia + 2]), da = Math.abs(B[ib + 3] - A[ia + 3]);
            const step = Math.max(dr, dg, db, da);
            if (step > 0) { mask[y * width + x] = 1; index.push(y * width + x); steps.push(step); if (step >= SEVERE) severe++; if (step > maxStep) maxStep = step; }
        }
    }
    let isolated = 0;
    for (const p of index) {
        const x = p % width, y = (p - x) / width;
        const n = (x > 0 && mask[p - 1]) || (x < width - 1 && mask[p + 1]) || (y > 0 && mask[p - width]) || (y < rows - 1 && mask[p + width]);
        if (!n) isolated++;
    }
    return { compared: width * rows, excluded: width * pan, covered, unexplained: index.length, severe, isolated, maxStep, index, steps };
}

/** Of the pixels unexplained at pair (t, t+1), how many came back: frame t+2 at (x, y - pan) equals frame t at (x, y + pan) in all four channels (both rows must exist). */
export function blinksOf(index, a, c, width, height, pan) {
    const A = a.data || a, C = c.data || c;
    let n = 0;
    for (const p of index) {
        const x = p % width, y = (p - x) / width, yc = y - pan, ya = y + pan;
        if (yc < 0 || ya >= height) continue;
        const ic = (yc * width + x) * 4, ia = (ya * width + x) * 4;
        if (C[ic] === A[ia] && C[ic + 1] === A[ia + 1] && C[ic + 2] === A[ia + 2] && C[ic + 3] === A[ia + 3]) n++;
    }
    return n;
}

/**
 * The pooled reading of one policy over a walk, one frame at a time (a page holds three frames, not 120). push(frame) in order; changed[i] is whether the range changed between frame i and i + 1
 * (from rangeChangedPairs); finish() returns the reading. pairs = frames - 1. The blink of the LAST pair has no frame two on and is read as 0 and counted in `blindPairs` (1 for a walk).
 */
export class BlinkReader {
    constructor({ width, height, pan, changed }) {
        this.width = width; this.height = height; this.pan = pan; this.changed = changed || [];
        this.frames = []; this.prev = null; this.t = 0;
        this.perPair = []; this.perPairCovered = []; this.blinks = 0; this.severe = 0; this.isolated = 0; this.maxStep = 0; this.excluded = 0;
        this.unexplainedOnUnchanged = 0; this.unexplainedOnChanged = 0; this.pairsOnChanged = 0; this.pairsOnUnchanged = 0;
    }
    push(frame) {
        const { width, height, pan } = this;
        this.frames.push(frame);
        if (this.frames.length > 3) this.frames.shift();
        const n = this.frames.length;
        if (this.t >= 1) {
            const a = this.frames[n - 2], b = this.frames[n - 1], d = pairDiff(a, b, width, height, pan), i = this.t - 1;
            this.perPair.push(d.unexplained); this.perPairCovered.push(d.covered); this.severe += d.severe; this.isolated += d.isolated; this.excluded = d.excluded;
            if (d.maxStep > this.maxStep) this.maxStep = d.maxStep;
            const ch = !!this.changed[i];
            if (ch) { this.pairsOnChanged++; this.unexplainedOnChanged += d.unexplained; } else { this.pairsOnUnchanged++; this.unexplainedOnUnchanged += d.unexplained; }
            this.lastIndex = d.index;
        }
        if (this.t >= 2) {
            // the pair before the last one now has a frame two on: frames[n - 3] is t - 2, frames[n - 1] is t
            this.blinks += blinksOf(this.pairIndex, this.frames[n - 3], this.frames[n - 1], width, height, pan);
        }
        this.pairIndex = this.lastIndex;   // the index of the pair just computed, used when the next frame arrives
        this.t++;
    }
    finish() {
        const pairs = this.perPair.length, total = this.perPair.reduce((s, v) => s + v, 0);
        return {
            frames: this.t, pairs, unexplainedTotal: total, perPair: this.perPair.slice(), maxPair: pairs ? Math.max(...this.perPair) : 0,
            pairsWith: this.perPair.filter((v) => v > 0).length, coveredMax: this.perPairCovered.length ? Math.max(...this.perPairCovered) : 0,
            maxPairShare: this.perPair.reduce((m, v, i) => Math.max(m, this.perPairCovered[i] ? v / this.perPairCovered[i] : 0), 0),
            blinks: this.blinks, blindPairs: pairs ? 1 : 0, severe: this.severe, isolated: this.isolated, maxStep: this.maxStep, excluded: this.excluded,
            rangeChanges: this.pairsOnChanged, unexplainedOnChanged: this.unexplainedOnChanged, unexplainedOnUnchanged: this.unexplainedOnUnchanged, pairsOnUnchanged: this.pairsOnUnchanged,
        };
    }
}

/** Frames of one policy all at once (a gate's helper; a page uses the reader a frame at a time). */
export function readSequence(frames, { width, height, pan, changed }) {
    const r = new BlinkReader({ width, height, pan, changed });
    for (const f of frames) r.push(f);
    return r.finish();
}

const NR = null;   // a row with nothing to read is held: null (NOT READ)

/**
 * PB2 to PB12 over a read: { sw: { det: { identical, drawn }, shiftOk }, rig: { det: { identical, drawn }, policies: { exact, Q, "4Q", wide } }, laptop: { depthBits, policies, whole } | null }.
 * Each policy reading is a BlinkReader.finish() (plus .depthBits on the laptop's block). Rows are { id, held, hard, text, detail }; held null = NOT READ. PB1 (the pure fixtures), PB13 (Keith's words)
 * are the gate's and the hand's.
 */
export function blinkRows(read) {
    const rows = [], row = (id, held, hard, text, detail) => rows.push({ id, held, hard, text, detail });
    const sw = read && read.sw, rig = read && read.rig, laptop = read && read.laptop;
    const P = rig && rig.policies, ex = P && P.exact, q = P && P.Q, q4 = P && P["4Q"], wide = P && P.wide;
    row("PB2", sw && sw.det && finite(sw.det.drawn) && sw.det.drawn > 0 ? sw.det.identical === sw.det.drawn && sw.shiftOk === true : NR, true, "SwiftShader: the same policy drawn twice is byte-identical at every frame drawn, and the shift the page uses equals the pan of walkFrame",
        sw && sw.det ? `${sw.det.identical} of ${sw.det.drawn} identical; shift ok ${sw.shiftOk}` : "not read");
    row("PB3", rig && rig.det && finite(rig.det.drawn) && rig.det.drawn > 0 ? rig.det.identical === rig.det.drawn && rig.det.drawn === 120 : NR, true, "rig: the exact policy drawn twice is byte-identical at all 120 frames",
        rig && rig.det ? `${rig.det.identical} of ${rig.det.drawn} identical` : "not read");
    row("PB4", ex ? ex.pairsWith >= 1 : NR, false, "rig: the exact policy's walk has at least one frame pair with an unexplained pixel", ex ? `${ex.pairsWith} of ${ex.pairs} pairs; total ${ex.unexplainedTotal}; the range changed in ${ex.rangeChanges}` : "not read");
    row("PB5", ex && q ? q.unexplainedTotal <= ex.unexplainedTotal : NR, false, "rig: the pooled unexplained count for Q is at most the exact policy's", ex && q ? `Q ${q.unexplainedTotal} against exact ${ex.unexplainedTotal}` : "not read");
    row("PB6", q ? q.maxPairShare <= PAIR_SHARE_MAX : NR, false, "rig: for Q, no frame pair has more than 0.05 percent of the covered pixels unexplained", q ? `worst pair ${q.maxPair} px; ${(q.maxPairShare * 100).toFixed(4)} percent of the covered` : "not read");
    row("PB7", q && q4 ? q4.unexplainedTotal <= q.unexplainedTotal : NR, false, "rig: the pooled unexplained count for 4Q is at most Q's", q && q4 ? `4Q ${q4.unexplainedTotal} against Q ${q.unexplainedTotal}` : "not read");
    row("PB8", q && wide ? wide.unexplainedTotal <= q.unexplainedTotal : NR, false, "rig: the pooled unexplained count for wide is at most Q's", q && wide ? `wide ${wide.unexplainedTotal} against Q ${q.unexplainedTotal}` : "not read");
    const qFrames = q && Math.max(0, q.unexplainedTotal);
    row("PB9", q ? qFrames === 0 || q.blinks <= BLINK_SHARE_MAX * qFrames : NR, false, "rig: blinks are at most a quarter of Q's unexplained pixel-frames", q ? `${q.blinks} blinks of ${qFrames}` : "not read");
    row("PB10", q ? qFrames === 0 || q.severe >= SEVERE_SHARE_MIN * qFrames : NR, false, "rig: at least 80 percent of Q's unexplained pixel-frames have a colour step of 32 or more", q ? `${q.severe} of ${qFrames}` : "not read");
    const lq = laptop && laptop.policies && laptop.policies.Q;
    const within = (a, b) => a <= LAPTOP_FACTOR * b && b <= LAPTOP_FACTOR * a;   // (0, 0) holds and nothing against something does: 0 <= 3 * 5 but 5 <= 3 * 0 is false
    row("PB11", laptop && lq && q ? (within(lq.unexplainedTotal, q.unexplainedTotal) && laptop.depthBits === 24) : NR, false, "laptop: Q's pooled unexplained count is within a factor of 3 of the rig's (both ways) and the block's depth bits are 24",
        laptop && lq && q ? `laptop ${lq.unexplainedTotal} against rig ${q.unexplainedTotal}; depth bits ${laptop.depthBits}` : "no laptop block, or no Q reading");
    const whole = laptop && laptop.policies && POLICIES.every((p) => laptop.policies[p] && laptop.policies[p].pairs === 119 && !laptop.policies[p].aborted);
    row("PB12", laptop && laptop.policies ? !!whole : NR, false, "laptop: the block's flicker readings are whole (four policies, 119 frame pairs each, none aborted)", laptop && laptop.policies ? POLICIES.map((p) => `${p}: ${laptop.policies[p] ? laptop.policies[p].pairs + " pairs" : "missing"}`).join("; ") : "no laptop block");
    return rows;
}

/** The sentence the gate prints (capitals), from the rig's policy readings. */
export function blinkWords(read) {
    const P = read && read.rig && read.rig.policies;
    if (!P || !P.exact || !P.Q) return "NO FLICKER READING WAS TAKEN ON THE RIG";
    const order = POLICIES.filter((p) => P[p]).sort((a, b) => P[a].unexplainedTotal - P[b].unexplainedTotal);   // a stable sort: a tie keeps the registered order of POLICIES
    const q = P.Q, qs = q.unexplainedTotal;
    const blinkLine = qs === 0 ? "STABLE Q HAS NO UNEXPLAINED PIXELS" : q.blinks <= BLINK_SHARE_MAX * qs ? "BLINKS ARE UNDER A QUARTER OF THEM" : "BLINKS ARE OVER A QUARTER OF THEM";
    return `STABLE Q HAS ${q.unexplainedTotal} UNEXPLAINED PIXELS OVER THE WALK AGAINST ${P.exact.unexplainedTotal} FOR THE EXACT RANGE (FEWEST FIRST: ${order.map((p) => p.toUpperCase()).join(", ")}). ${blinkLine}`;
}
