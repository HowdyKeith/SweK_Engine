// FILE: render/spriteStackFlicker.mjs
// VERSION: v1 -- Round K, arms A and B (docs/sprite-stacking.md sections 13.2, 13.3 and 13.9, registered before this file existed)
//
// THE DEPTH-RANGE CHANGE, LOOKED AT CLOSER. Round J counted the pixels that change when the depth range changes (12.2) and said two things were NOT measured: whether a changed pixel is visible
// or flickers, and why the GTX 1080's counts are about ten times SwiftShader's. This file holds the pure half of both arms: what a changed pixel is, how big its colour step is, whether it stands
// alone, which fragments compete at it and how close they are in the depth buffer's own unit, and the rows KA1 to KA5 and KB1 to KB9 over what a page read back. The page and the GPU draws are
// in tools/ship/spriteStackKVRun-selfcheck.mjs.
//
//   changedList / summarise     the changed pixels of two RGBA frames (any of R, G, B, A differs), each with its position and both colours; the SEVERITY of one is its largest channel step (of 255);
//                               a changed pixel is ISOLATED when none of its four neighbours is changed.
//   walkWide / switchFrames     the union of the 120 frames' exact ranges (KA2); the first frames at which the stable range changes (KA5).
//   fragmentsAt / gapsOf        every opaque texel on a pixel's centre ray, nearest first (the same arithmetic as cpuRaster, but ALL slices of ALL objects, because the rasteriser draws every quad), and for
//                               a list of changed pixels the gap between the nearest fragment and the runner-up in QUANTA of a depth range ((max - min) / 2^24, the 24-bit step in closeness units).
//   percentile / zeroFrom       nearest-rank percentile; the smallest tested depth offset from which no pixel is misordered.
//   visRows / factorRows        the rows, each { id, held, hard, text, detail }; held is null for a row that has nothing to read (NOT READ).
//   visWords / factorWords      the readings.
//
// Imports render/spriteStack.mjs and render/spriteStackDepth.mjs (neither edited). No three, no GL, no DOM.
"use strict";
import { quarterTurn } from "./spriteStack.mjs";
import { sameRange, atMost } from "./spriteStackDepth.mjs";

export const DEPTH_STEPS = 2 ** 24;
export const SEVERE = 32;
export const SAMPLES = 12;
export const PLANE_OFFSETS = Object.freeze([0, 1, 2, 4, 8, 16, 32, 64]);

/** A depth range's quantum in closeness units, for a 24-bit depth buffer. */
export const quantum = (r) => (r.max - r.min) / DEPTH_STEPS;

/** Union of the exact ranges of a walk's frames: { min: smallest min, max: largest max }. list: [{ exact }]. */
export function walkWide(list) {
    let min = Infinity, max = -Infinity;
    for (const e of list) { if (e.exact.min < min) min = e.exact.min; if (e.exact.max > max) max = e.exact.max; }
    return { min, max };
}

/** The first `n` frames f >= 1 whose stable range differs from frame f - 1's. list: [{ stable }]. */
export function switchFrames(list, n = SAMPLES) {
    const out = [];
    for (let f = 1; f < list.length && out.length < n; f++) if (!sameRange(list[f].stable, list[f - 1].stable)) out.push(f);
    return out;
}

/** The changed pixels of two RGBA frames of one size: [{ x, y, a: [r, g, b, a], b: [r, g, b, a], sev }]. */
export function changedList(a, b, width) {
    if (a.length !== b.length) throw new Error("frames differ in size");
    const out = [];
    for (let i = 0; i < a.length; i += 4) {
        if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2] && a[i + 3] === b[i + 3]) continue;
        const p = i / 4, sev = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
        out.push({ x: p % width, y: Math.floor(p / width), a: [a[i], a[i + 1], a[i + 2], a[i + 3]], b: [b[i], b[i + 1], b[i + 2], b[i + 3]], sev });
    }
    return out;
}

/** How many of a list's pixels are severe (a channel step of at least SEVERE) and how many are isolated (no changed 4-neighbour). */
export function summarise(list) {
    const at = new Set(list.map((p) => p.x + "," + p.y));
    let severe = 0, isolated = 0;
    for (const p of list) {
        if (p.sev >= SEVERE) severe++;
        if (!at.has((p.x - 1) + "," + p.y) && !at.has((p.x + 1) + "," + p.y) && !at.has(p.x + "," + (p.y - 1)) && !at.has(p.x + "," + (p.y + 1))) isolated++;
    }
    return { n: list.length, severe, isolated };
}

/** Every opaque texel on the centre ray of pixel (px, py), nearest first: [{ close, oi, si, rgb }]. */
export function fragmentsAt(stack, view, objects, frame, px, py) {
    const { k, tilt, lift } = view, [FX, FZ] = stack.foot, atlas = stack.atlas, u = px + 0.5 - (frame.ox || 0), v = py + 0.5 - (frame.oy || 0), out = [];
    for (let oi = 0; oi < objects.length; oi++) {
        const o = objects[oi], { c, s } = quarterTurn(o.yaw), xr = u / k - o.x;
        for (let si = 0; si < stack.slices.length; si++) {
            const sl = stack.slices[si], zp = (v / k + lift * sl.y) / tilt, zr = zp - o.z;
            const tx = Math.floor(c * xr + s * zr + FX / 2), tz = Math.floor(-s * xr + c * zr + FZ / 2);
            if (tx < 0 || tz < 0 || tx >= FX || tz >= FZ) continue;
            const tc = sl.tile % atlas.cols, tr = Math.floor(sl.tile / atlas.cols), a = ((tr * FZ + tz) * atlas.width + tc * FX + tx) * 4;
            if (atlas.data[a + 3] === 0) continue;
            out.push({ close: tilt * sl.y + lift * zp, oi, si, rgb: [atlas.data[a], atlas.data[a + 1], atlas.data[a + 2]] });
        }
    }
    out.sort((p, q) => q.close - p.close);
    return out;
}

/**
 * The runner-up gaps of a list of changed pixels ([{ x, y }]) in quanta of `range`: { n, withTwo, quanta (ascending), fewest }. A pixel with fewer than two opaque fragments has no gap
 * and is not counted in `quanta`; `withTwo` is how many had at least two.
 */
export function gapsOf(stack, view, objects, frame, pixels, range) {
    const q = quantum(range), quanta = [];
    let withTwo = 0, fewest = Infinity;
    for (const p of pixels) {
        const f = fragmentsAt(stack, view, objects, frame, p.x, p.y);
        if (f.length < fewest) fewest = f.length;
        if (f.length >= 2) { withTwo++; quanta.push((f[0].close - f[1].close) / q); }
    }
    quanta.sort((a, b) => a - b);
    return { n: pixels.length, withTwo, quanta, fewest: pixels.length ? fewest : 0 };
}

/** Nearest-rank percentile of an ascending array: the value at rank ceil(p / 100 * n); NaN for an empty list. */
export function percentile(sorted, p) {
    if (!sorted.length) return NaN;
    return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))];
}

/** The smallest tested offset from which no larger tested offset has a misordered pixel, or Infinity. planes: [{ d, misordered, total }]. */
export function zeroFrom(planes) {
    const s = [...planes].sort((a, b) => a.d - b.d);
    let from = Infinity;
    for (let i = s.length - 1; i >= 0; i--) { if (s[i].misordered === 0) from = s[i].d; else break; }
    return from;
}

const pct = (d, c) => (c ? (100 * d / c).toFixed(4) : "0") + " %";

/**
 * KA1 to KA5 from what the Run gate drew. read: { samples: [{ frame, twice: { differ, covered }, vsWalk: { differ, covered, list } }] (12), switches: [{ frame, differ, covered }] (12) }.
 */
export function visRows(read) {
    const S = read.samples, W = read.switches, rows = [];
    rows.push({ id: "KA1", hard: true, held: S.length === SAMPLES && S.every((s) => s.twice.differ === 0), text: "the same walk frame drawn twice with the exact range is byte-identical at all 12 sampled frames", detail: S.map((s) => `${s.frame}: ${s.twice.differ}`).join(", ") });
    rows.push({ id: "KA2", hard: false, held: S.length === SAMPLES && S.every((s) => atMost(s.vsWalk.differ, s.vsWalk.covered, 2000)), text: "exact range against walk-wide range: at most 0.05 percent of the covered pixels differ at each of the 12 sampled frames",
        detail: S.map((s) => `${s.frame}: ${s.vsWalk.differ}/${s.vsWalk.covered} (${pct(s.vsWalk.differ, s.vsWalk.covered)})`).join(", ") });
    const all = S.flatMap((s) => s.vsWalk.list || []), per = S.map((s) => summarise(s.vsWalk.list || [])), n = per.reduce((a, p) => a + p.n, 0), severe = per.reduce((a, p) => a + p.severe, 0), iso = per.reduce((a, p) => a + p.isolated, 0);
    rows.push({ id: "KA3", hard: false, held: n === 0 ? null : 2 * severe >= n, text: "pooled over the 12 samples, at least half of the changed pixels differ by 32 or more in some channel", detail: n === 0 ? "no pixel changed, nothing to read" : `${severe} of ${n} (${pct(severe, n)})` });
    rows.push({ id: "KA4", hard: false, held: n === 0 ? null : 2 * iso >= n, text: "pooled over the 12 samples, at least half of the changed pixels have no changed 4-neighbour", detail: n === 0 ? "no pixel changed, nothing to read" : `${iso} of ${n} (${pct(iso, n)}); the largest colour step ${all.reduce((m, p) => Math.max(m, p.sev), 0)}` });
    rows.push({ id: "KA5", hard: false, held: W.length === SAMPLES && W.every((s) => atMost(s.differ, s.covered, 2000)), text: "at the first 12 stable-range switches, the frame drawn with its new stable range against the previous stable range differs by at most 0.05 percent of the covered pixels, at every one",
        detail: W.length ? W.map((s) => `${s.frame}: ${s.differ}/${s.covered}`).join(", ") : "the walk has fewer than 12 switches" });
    return rows;
}

export function visWords(rows, read) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    if (!by.KA1.held) return "THE MEASUREMENT CANNOT SEE ZERO: THE SAME FRAME DRAWN TWICE DIFFERS";
    const worst = read.samples.reduce((m, s) => (s.vsWalk.differ > m.vsWalk.differ ? s : m), read.samples[0]);
    const count = by.KA2.held ? `A WALK-WIDE RANGE CHANGED AT MOST ${worst.vsWalk.differ} PIXELS OF ${worst.vsWalk.covered} (FRAME ${worst.frame}), INSIDE THE BOUND` : `A WALK-WIDE RANGE CHANGED ${worst.vsWalk.differ} PIXELS OF ${worst.vsWalk.covered} AT FRAME ${worst.frame}, MORE THAN THE BOUND`;
    const kind = by.KA3.held === null ? "NO PIXEL CHANGED" : `${by.KA3.held ? "MOST" : "FEWER THAN HALF"} OF THE CHANGES ARE A COLOUR STEP OF ${SEVERE} OR MORE AND ${by.KA4.held ? "MOST" : "FEWER THAN HALF"} ARE SINGLE PIXELS`;
    const sw = by.KA5.held ? "A STABLE-RANGE SWITCH CHANGED NO MORE THAN THE BOUND" : "A STABLE-RANGE SWITCH CHANGED MORE THAN THE BOUND";
    return `${count}; ${kind}; ${sw}; WHETHER A PERSON SEES IT IS NOT A ROW`;
}

/**
 * KB1 to KB9. read: { software, hardware, extra: [] } where each launch is { name, renderer, depthBits, ladder: { "1.5": { differ, covered }, ... }, gaps: { "13": gapsOf result, "50": ... }, planes: [{ d, misordered, total }] }.
 * `software` is the SwiftShader launch of the same job, `hardware` the D3D11 rung (scored), `extra` the other non-software rungs reached.
 */
export function factorRows(read) {
    const { software: SW, hardware: HW, extra } = read, all = [SW, HW, ...extra], rows = [];
    rows.push({ id: "KB1", hard: false, held: all.every((l) => l.depthBits === 24), text: "gl.DEPTH_BITS reads 24 on every launch that reaches WebGL2", detail: all.map((l) => `${l.name}: ${l.depthBits}`).join(", ") });
    const g13 = HW.gaps["13"], g50 = HW.gaps["50"], nn = g13.n + g50.n;
    rows.push({ id: "KB2", hard: true, held: nn === 0 ? null : g13.withTwo === g13.n && g50.withTwo === g50.n, text: "hardware, k = 13 and 50: every changed pixel has at least two opaque fragments on its centre ray",
        detail: nn === 0 ? "no changed pixel at k = 13 or 50, nothing to read" : `k = 13: ${g13.withTwo} of ${g13.n} (fewest fragments ${g13.fewest}); k = 50: ${g50.withTwo} of ${g50.n} (fewest ${g50.fewest})` });
    const hp = percentile(g13.quanta, 95), sp = percentile(SW.gaps["13"].quanta, 95);
    rows.push({ id: "KB3", hard: false, held: g13.quanta.length ? hp <= 8 : null, text: "hardware, k = 13: the 95th percentile of the changed pixels' runner-up gap is at most 8 quanta of the wider range", detail: g13.quanta.length ? `${hp.toFixed(2)} quanta over ${g13.quanta.length} pixels (median ${percentile(g13.quanta, 50).toFixed(2)}, largest ${g13.quanta[g13.quanta.length - 1].toFixed(2)})` : "no changed pixel at k = 13" });
    rows.push({ id: "KB4", hard: false, held: g13.quanta.length && SW.gaps["13"].quanta.length ? 2 * sp <= hp : null, text: "the same percentile on SwiftShader is at most half of the hardware's",
        detail: SW.gaps["13"].quanta.length ? `software ${sp.toFixed(2)} quanta over ${SW.gaps["13"].quanta.length} pixels against hardware ${g13.quanta.length ? hp.toFixed(2) : "none"}` : "no changed pixel at k = 13 on SwiftShader" });
    rows.push({ id: "KB5", hard: true, held: all.every((l) => { const z = l.planes.find((p) => p.d === 0); return !!z && z.total > 0 && z.misordered === z.total; }), text: "depth planes: at offset 0 the later-drawn plane wins every pixel (a tie goes to the later draw)",
        detail: all.map((l) => { const z = l.planes.find((p) => p.d === 0); return `${l.name}: ${z ? z.misordered + "/" + z.total : "not drawn"}`; }).join(", ") });
    const zs = zeroFrom(SW.planes), zh = zeroFrom(HW.planes), zf = (z) => (z === Infinity ? "none up to " + PLANE_OFFSETS[PLANE_OFFSETS.length - 1] : String(z));
    rows.push({ id: "KB6", hard: false, held: zs <= 2, text: "depth planes, SwiftShader: the smallest tested offset with no misordered pixel is at most 2 quanta", detail: `${zf(zs)} (misordered by offset: ${SW.planes.map((p) => p.d + ":" + p.misordered).join(" ")})` });
    rows.push({ id: "KB7", hard: false, held: zh >= 4 && zh >= 2 * zs, text: "depth planes, GTX 1080: that smallest offset is at least 4 quanta and at least twice SwiftShader's", detail: `hardware ${zf(zh)}, software ${zf(zs)} (hardware misordered by offset: ${HW.planes.map((p) => p.d + ":" + p.misordered).join(" ")})` });
    const h13 = HW.ladder["13"].differ;
    rows.push({ id: "KB8", hard: false, held: extra.length === 0 ? null : extra.every((l) => 2 * l.ladder["13"].differ >= h13 && l.ladder["13"].differ <= 2 * h13), text: "every extra non-software backend reached reads a k = 13 count within a factor of 2 of the D3D11 rung's",
        detail: extra.length ? extra.map((l) => `${l.name} (${l.renderer}): ${l.ladder["13"].differ} against D3D11's ${h13}`).join("; ") : "no extra backend was reached" });
    const s13 = SW.ladder["13"].differ;
    rows.push({ id: "KB9", hard: false, held: s13 === 0 ? null : 8 * s13 <= h13 && h13 <= 14 * s13, text: "hardware count at k = 13 is between 8 and 14 times the software count", detail: `${h13} against ${s13}${s13 ? " = " + (h13 / s13).toFixed(1) + " times" : ""}` });
    return rows;
}

export function factorWords(rows, read) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    if (!by.KB5.held) return "THE DEPTH TEST'S TIE RULE IS NOT WHAT THE PLANES ASSUME: THE PLANE ROWS CANNOT BE READ";
    const zs = zeroFrom(read.software.planes), zh = zeroFrom(read.hardware.planes), z = (v) => (v === Infinity ? "NEVER" : String(v));
    const planes = `THE SMALLEST OFFSET WITH NO MISORDERED PIXEL IS ${z(zs)} QUANTA ON SWIFTSHADER AND ${z(zh)} ON THE GPU`;
    const ratio = by.KB9.held === null ? "THE COUNTS HAD NO RATIO TO READ" : by.KB9.held ? "THE HARDWARE COUNT IS 8 TO 14 TIMES THE SOFTWARE'S AGAIN" : "THE HARDWARE-TO-SOFTWARE COUNT RATIO MOVED OUTSIDE 8 TO 14";
    const back = by.KB8.held === null ? "NO OTHER BACKEND WAS REACHED" : by.KB8.held ? "EVERY OTHER BACKEND READS THE SAME ORDER OF COUNT" : "AT LEAST ONE OTHER BACKEND READS A COUNT MORE THAN TWICE AWAY FROM D3D11'S";
    return `${planes}; ${ratio}; ${back}`;
}
