// WebGLEngine/brain/flyBridgeFast.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyBridgeStep-selfcheck.mjs. Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 50 (committed at f77c7f0ec, before this file existed).
//
// THE BRIDGE, ITEMISED AND CUT -- WITHOUT CHANGING A BIT OF THE FRAME. The bridge is the chain's step from the card's words to the model's input: the unpack of the gather's words into one value a cell (flyChain.cellValues) and the
// map from those values to the 200 x 150 frame (flyEyeToFrame.eyeFrame). Both are the REFERENCE and are not touched. This module holds:
//   unpack               the reference's cellValues, copied (the gate holds it bit-equal), so that the three bridges below share one unpack.
//   createTunedBridge    the same frame, bit for bit: each pixel's value is its taps' weight x value summed in the map's order, from 0, in double, stored to float32 once; the arrays are in locals and four pixels' sums are advanced
//                        together so that the additions' latency overlaps (each pixel's own order is unchanged). A FRESH Float32Array every call.
//   createDeltaBridge    tuned, but only the pixels with at least one tap whose cell value changed since this bridge's previous call are recomputed; the rest are copied from the previous frame. Changed is read as BITS (+0 and -0
//                        differ, a NaN is always a change); above a quarter of the cells changed the whole frame is recomputed. A FRESH Float32Array every call (a copy of its own previous frame).
//   createPhasedBridge   a copy of the reference bridge with a clock between its three phases (unpack, alloc, pixels); it only itemises, and the gate holds it bit-equal.
//   measureBridge        the measurement of register 50: the equality of the four bridges frame by frame, then the timing of the reference, tuned and delta, rotated, and the phases. Pure: the bridges and the clock are injected, so a
//                        gate drives it with scripted ones and with the real ones, and the same function runs in node and in a page.
// The rows of register 50 (B1 to B16) print HELD, MISSED or NOT READ; NOTHING IS ASSERTED ON TIME.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import * as C from "./flyChain.mjs";
import { manyStats } from "./flyManyTiming.mjs";

/** Register 50's configuration. */
export const BRIDGE_REGISTERED = Object.freeze({ reps: 7, warmReps: 1, phaseReps: 3, stimuli: Object.freeze(["loom", "recede", "pass"]), variants: Object.freeze(["mosaic", "smooth"]), w: 200, h: 150, n: 757, noiseSeed: 20261218, noiseFrames: 157, deltaFallbackQuarter: 4 });
/** The bounds of register 50's forecasts. Not moved after a read. */
export const BRIDGE_THRESHOLDS = Object.freeze({ tuned: 1.3, ratioMid: 2.0, ratioHigh: 3.0, deltaMs: 0.6, pageWithin: 0.30, p90Over: 1.5, noiseOver: 1.15, mosaicRatio: 1.5, loopShare: 0.85, prepShare: 0.10, mosaicPrepShare: 0.15, cellShare: 0.25, pixelShare: 0.50, rigMs: 0.7, rigRatio: 2.0, gateSeconds: 150 });
export const PHASES = Object.freeze(["unpack", "alloc", "pixels"]);

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };

/** The cone averages of a gather's words: 3 f32 a cell, n cells. A fresh Float32Array of n. The reference's cellValues, copied. */
export function unpack(raw, n) {
    whole("unpack", "n", n, 1);
    if (!raw || typeof raw.length !== "number" || raw.length < 3 * n) throw new Error(`unpack: ${raw && typeof raw.length === "number" ? raw.length : "no"} words for ${n} cells -- at least ${3 * n} (3 a cell)`);
    const v = new Float32Array(n);
    for (let k = 0; k < n; k++) v[k] = raw[3 * k];
    return v;
}

function checkMap(name, map) {
    if (!map || typeof map !== "object" || (map.kind !== "mosaic" && map.kind !== "smooth")) throw new Error(`${name}: map -- a flyEyeToFrame map, mosaic or smooth`);
    whole(name, "map.w", map.w, 1); whole(name, "map.h", map.h, 1); whole(name, "map.n", map.n, 1);
}
function checkValues(name, values, n) {
    if (!values || typeof values.length !== "number" || values.length < n) throw new Error(`${name}: ${values && typeof values.length === "number" ? values.length : "no"} values for a map of ${n} cells`);
}

/**
 * The cells' pixels: { n, start: Int32Array(n + 1), pix: Int32Array } where pix[start[c] .. start[c + 1]) are the pixels that read cell c (a pixel once for each tap on c), in pixel order. For a mosaic map one pixel
 * reads one cell; for a smooth map as many as the pixel has taps.
 */
export function invertMap(map) {
    checkMap("invertMap", map);
    const P = map.w * map.h, n = map.n, cnt = new Int32Array(n + 1);
    if (map.kind === "mosaic") {
        for (let p = 0; p < P; p++) { const c = map.idx[p]; if (c >= 0) cnt[c + 1]++; }
    } else for (let i = 0; i < map.cell.length; i++) cnt[map.cell[i] + 1]++;
    for (let c = 0; c < n; c++) cnt[c + 1] += cnt[c];
    const pix = new Int32Array(cnt[n]), at = cnt.slice(0, n);
    if (map.kind === "mosaic") {
        for (let p = 0; p < P; p++) { const c = map.idx[p]; if (c >= 0) pix[at[c]++] = p; }
    } else for (let p = 0; p < P; p++) for (let i = map.start[p]; i < map.start[p + 1]; i++) pix[at[map.cell[i]]++] = p;
    return { n, start: cnt, pix };
}

/** The smooth pixels of `list` (count of them), four at a time: each pixel's taps in the map's order from 0, in double, one float32 store; an empty pixel is `grey`. */
function smoothList(start, cell, wt, values, data, list, count, grey) {
    let k = 0;
    for (; k + 3 < count; k += 4) {
        const p0 = list[k], p1 = list[k + 1], p2 = list[k + 2], p3 = list[k + 3];
        const a0 = start[p0], a1 = start[p1], a2 = start[p2], a3 = start[p3];
        const n0 = start[p0 + 1] - a0, n1 = start[p1 + 1] - a1, n2 = start[p2 + 1] - a2, n3 = start[p3 + 1] - a3;
        let s0 = 0, s1 = 0, s2 = 0, s3 = 0;
        const m = Math.min(n0, n1, n2, n3);
        for (let j = 0; j < m; j++) {
            s0 += wt[a0 + j] * values[cell[a0 + j]];
            s1 += wt[a1 + j] * values[cell[a1 + j]];
            s2 += wt[a2 + j] * values[cell[a2 + j]];
            s3 += wt[a3 + j] * values[cell[a3 + j]];
        }
        for (let j = m; j < n0; j++) s0 += wt[a0 + j] * values[cell[a0 + j]];
        for (let j = m; j < n1; j++) s1 += wt[a1 + j] * values[cell[a1 + j]];
        for (let j = m; j < n2; j++) s2 += wt[a2 + j] * values[cell[a2 + j]];
        for (let j = m; j < n3; j++) s3 += wt[a3 + j] * values[cell[a3 + j]];
        data[p0] = n0 === 0 ? grey : s0; data[p1] = n1 === 0 ? grey : s1; data[p2] = n2 === 0 ? grey : s2; data[p3] = n3 === 0 ? grey : s3;
    }
    for (; k < count; k++) {
        const p = list[k], a = start[p], e = start[p + 1];
        if (a === e) { data[p] = grey; continue; }
        let s = 0;
        for (let i = a; i < e; i++) s += wt[i] * values[cell[i]];
        data[p] = s;
    }
}

/** The tuned bridge: `frame(values) -> { w, h, data }`, equal to flyEyeToFrame.eyeFrame(map, values) bit for bit, with a fresh `data` every call. */
export function createTunedBridge(map, { grey = B.FRAME.grey } = {}) {
    checkMap("createTunedBridge", map);
    const P = map.w * map.h, n = map.n, w = map.w, h = map.h;
    if (map.kind === "mosaic") {
        const idx = map.idx;
        return { map, frame(values) {
            checkValues("createTunedBridge", values, n);
            const data = new Float32Array(P);
            for (let p = 0; p < P; p++) { const i = idx[p]; data[p] = i >= 0 ? values[i] : grey; }
            return { w, h, data };
        } };
    }
    const start = map.start, cell = map.cell, wt = map.wt, all = new Int32Array(P);
    for (let p = 0; p < P; p++) all[p] = p;
    return { map, frame(values) {
        checkValues("createTunedBridge", values, n);
        const data = new Float32Array(P);
        smoothList(start, cell, wt, values, data, all, P, grey);
        return { w, h, data };
    } };
}

/** The delta bridge: tuned, recomputing only the pixels that read a cell whose value changed (as bits) since this bridge's previous call. `frame(values)` returns a fresh copy of its own previous frame, updated. */
export function createDeltaBridge(map, { grey = B.FRAME.grey } = {}) {
    checkMap("createDeltaBridge", map);
    const P = map.w * map.h, n = map.n, w = map.w, h = map.h, inv = invertMap(map), smooth = map.kind === "smooth";
    const prev = new Float64Array(n), data = new Float32Array(P), chg = new Int32Array(n), list = new Int32Array(P), stamp = new Int32Array(P), all = new Int32Array(P);
    for (let p = 0; p < P; p++) all[p] = p;
    let first = true, gen = 0;
    const full = (values) => {
        if (smooth) smoothList(map.start, map.cell, map.wt, values, data, all, P, grey);
        else { const idx = map.idx; for (let p = 0; p < P; p++) { const i = idx[p]; data[p] = i >= 0 ? values[i] : grey; } }
        for (let c = 0; c < n; c++) prev[c] = values[c];
    };
    return { map, frame(values) {
        checkValues("createDeltaBridge", values, n);
        let changed = 0;
        if (first) changed = n;
        else for (let c = 0; c < n; c++) { const v = values[c]; if (!Object.is(v, prev[c]) || v !== v) chg[changed++] = c; }
        if (first || changed * BRIDGE_REGISTERED.deltaFallbackQuarter > n) { full(values); first = false; }
        else if (changed > 0) {
            if (smooth) {
                gen++;
                let count = 0;
                for (let q = 0; q < changed; q++) {
                    const c = chg[q];
                    for (let j = inv.start[c]; j < inv.start[c + 1]; j++) { const p = inv.pix[j]; if (stamp[p] !== gen) { stamp[p] = gen; list[count++] = p; } }
                }
                smoothList(map.start, map.cell, map.wt, values, data, list, count, grey);
            } else for (let q = 0; q < changed; q++) {
                const c = chg[q];
                for (let j = inv.start[c]; j < inv.start[c + 1]; j++) data[inv.pix[j]] = values[c];
            }
            for (let q = 0; q < changed; q++) { const c = chg[q]; prev[c] = values[c]; }
        }
        return { w, h, data: data.slice() };
    } };
}

/** The reference bridge with a clock between its phases: `frame(raw)` returns { w, h, data }; `phases` = { unpack: [ms], alloc: [ms], pixels: [ms] } (a sample a call). Bit-equal to eyeFrame(map, cellValues(raw, map.n)). */
export function createPhasedBridge(map, { now = () => performance.now(), grey = B.FRAME.grey } = {}) {
    checkMap("createPhasedBridge", map);
    const phases = Object.fromEntries(PHASES.map((p) => [p, []]));
    return { map, phases, frame(raw) {
        const t0 = now(), values = unpack(raw, map.n), t1 = now();
        if (!values || values.length < map.n) throw new Error(`createPhasedBridge: ${values ? values.length : "no"} values for a map of ${map.n} cells`);
        const P = map.w * map.h, data = new Float32Array(P), t2 = now();
        if (map.kind === "mosaic") { for (let p = 0; p < P; p++) data[p] = map.idx[p] >= 0 ? values[map.idx[p]] : grey; }
        else for (let p = 0; p < P; p++) {
            const a = map.start[p], b = map.start[p + 1];
            if (a === b) { data[p] = grey; continue; }
            let s = 0; for (let i = a; i < b; i++) s += map.wt[i] * values[map.cell[i]];
            data[p] = s;
        }
        const t3 = now();
        phases.unpack.push(t1 - t0); phases.alloc.push(t2 - t1); phases.pixels.push(t3 - t2);
        return { w: map.w, h: map.h, data };
    } };
}

/** Every pixel's float32 bits equal: the frames' sizes and then each word of `data` as a 32-bit integer. A pixel that is -0 in one and +0 in the other differs. Returns the first differing pixel's index, or -1. */
export function firstBitDiff(a, b) {
    if (!a || !b || !a.data || !b.data || a.w !== b.w || a.h !== b.h || a.data.length !== b.data.length) return 0;
    const x = new Uint32Array(a.data.buffer, a.data.byteOffset, a.data.length), y = new Uint32Array(b.data.buffer, b.data.byteOffset, b.data.length);
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return i;
    return -1;
}

/** A 32-bit FNV-1a of a frame's words, so that a page's frames can be compared with node's without sending them. */
export function checksum(frame) {
    const d = frame.data, u = new Uint32Array(d.buffer, d.byteOffset, d.length);
    let h = 0x811c9dc5;
    for (let i = 0; i < u.length; i++) { h ^= u[i]; h = Math.imul(h, 0x01000193); }
    return h >>> 0;
}

/**
 * How much changes from one frame to the next: for each series' consecutive value vectors (the gather's words unpacked), the share of the cells that changed (as bits) and the share of the frame's pixels that read a changed cell.
 * `series` = { name: { variant, raws } }, `maps` = { mosaic, smooth }. Returns { byFlight: { name: { transitions, cellShare, pixelShare } }, smooth: { transitions, cellShare, pixelShare } } (the smooth series pooled, a transition one vote).
 */
export function sparsity(maps, series, n = BRIDGE_REGISTERED.n) {
    const inv = {}, byFlight = {}, pool = { transitions: 0, cell: 0, pixel: 0 };
    for (const [name, s] of Object.entries(series)) {
        const map = maps[s.variant], P = map.w * map.h, stamp = new Int32Array(P);
        inv[s.variant] = inv[s.variant] || invertMap(map);
        const iv = inv[s.variant];
        let prev = null, gen = 0, t = 0, cs = 0, ps = 0;
        for (const raw of s.raws) {
            const v = unpack(raw, n);
            if (prev) {
                gen++; let changed = 0, dirty = 0;
                for (let c = 0; c < n; c++) {
                    if (Object.is(v[c], prev[c]) && v[c] === v[c]) continue;
                    changed++;
                    for (let j = iv.start[c]; j < iv.start[c + 1]; j++) { const p = iv.pix[j]; if (stamp[p] !== gen) { stamp[p] = gen; dirty++; } }
                }
                t++; cs += changed / n; ps += dirty / P;
            }
            prev = v;
        }
        byFlight[name] = { variant: s.variant, transitions: t, cellShare: t ? cs / t : 0, pixelShare: t ? ps / t : 0 };
        if (s.variant === "smooth") { pool.transitions += t; pool.cell += cs; pool.pixel += ps; }
    }
    return { byFlight, smooth: { transitions: pool.transitions, cellShare: pool.transitions ? pool.cell / pool.transitions : 0, pixelShare: pool.transitions ? pool.pixel / pool.transitions : 0 } };
}

function readEnv(env) {
    if (!env || typeof env !== "object") throw new Error("measureBridge: an environment { maps, series }");
    const { maps, series, noise = null, n = BRIDGE_REGISTERED.n, now = () => performance.now(), reps = BRIDGE_REGISTERED.reps, warmReps = BRIDGE_REGISTERED.warmReps, phaseReps = BRIDGE_REGISTERED.phaseReps } = env;
    if (!maps || !maps.mosaic || !maps.smooth) throw new Error("measureBridge: maps -- { mosaic, smooth }");
    if (!series || typeof series !== "object" || !Object.keys(series).length) throw new Error("measureBridge: series -- { name: { variant, raws: [raw] } }, at least one");
    for (const [k, s] of Object.entries(series)) {
        if (!s || (s.variant !== "mosaic" && s.variant !== "smooth")) throw new Error(`measureBridge: series ${k} -- a variant, mosaic or smooth`);
        if (!Array.isArray(s.raws) || s.raws.length < 2) throw new Error(`measureBridge: series ${k} -- at least two frames`);
    }
    if (noise && (noise.variant !== "smooth" || !Array.isArray(noise.raws) || noise.raws.length < 2)) throw new Error("measureBridge: noise -- { variant: \"smooth\", raws } of at least two frames");
    whole("measureBridge", "n", n, 1); whole("measureBridge", "reps", reps, 1); whole("measureBridge", "warmReps", warmReps, 0); whole("measureBridge", "phaseReps", phaseReps, 1);
    if (typeof now !== "function") throw new Error("measureBridge: now -- a clock");
    const make = {
        ref: env.ref || ((map) => (raw) => B.eyeFrame(map, C.cellValues(raw, map.n))),
        tuned: env.tuned || ((map) => { const b = createTunedBridge(map); return (raw) => b.frame(unpack(raw, map.n)); }),
        delta: env.delta || ((map) => { const b = createDeltaBridge(map); return (raw) => b.frame(unpack(raw, map.n)); }),
        phased: env.phased || ((map, clock) => createPhasedBridge(map, { now: clock })),
    };
    for (const [k, v] of Object.entries(make)) if (typeof v !== "function") throw new Error(`measureBridge: ${k} -- a bridge factory`);
    return { maps, series, names: Object.keys(series), noise, n, now, reps, warmReps, phaseReps, make };
}

const KINDS = Object.freeze(["ref", "tuned", "delta"]);

/**
 * Register 50's measurement. env = { maps: { mosaic, smooth }, series: { name: { variant, raws } }, noise: { variant: "smooth", raws } | null, n, now, reps, warmReps, phaseReps, ref, tuned, delta, phased } where each factory is
 * (map) -> (raw) -> { w, h, data } (phased: (map, now) -> { frame(raw), phases }). Returns { series, frames, reps, equal, checksums, sparsity, times, ratio, phases, phaseTotalMs }.
 * `equal` = { frames, tunedBad, deltaBad, phasedBad, noiseFrames, noiseTunedBad, noiseDeltaBad, first } with `first` the first frame at which a bridge differs from the reference: { series, frame, which, pixel } or null.
 */
export function measureBridge(env) {
    const E = readEnv(env), { names, maps, series, noise, n, now, make } = E;
    const equal = { frames: 0, tunedBad: 0, deltaBad: 0, phasedBad: 0, noiseFrames: 0, noiseTunedBad: 0, noiseDeltaBad: 0, first: null }, checksums = {};
    const note = (which, name, frame, pixel) => { if (!equal.first) equal.first = { series: name, frame, which, pixel }; };
    const lock = (name, variant, raws, isNoise) => {
        const map = maps[variant], ref = make.ref(map), tuned = make.tuned(map), delta = make.delta(map), ph = make.phased(map, now), sums = [];
        raws.forEach((raw, i) => {
            const r = ref(raw), t = tuned(raw), d = delta(raw), p = ph.frame(raw);
            const bt = firstBitDiff(r, t), bd = firstBitDiff(r, d), bp = firstBitDiff(r, p);
            if (isNoise) { equal.noiseFrames++; if (bt >= 0) { equal.noiseTunedBad++; note("tuned", name, i, bt); } if (bd >= 0) { equal.noiseDeltaBad++; note("delta", name, i, bd); } if (bp >= 0) { equal.phasedBad++; note("phased", name, i, bp); } }
            else { equal.frames++; if (bt >= 0) { equal.tunedBad++; note("tuned", name, i, bt); } if (bd >= 0) { equal.deltaBad++; note("delta", name, i, bd); } if (bp >= 0) { equal.phasedBad++; note("phased", name, i, bp); } sums.push(checksum(r)); }
        });
        if (!isNoise) checksums[name] = sums;
    };
    for (const name of names) lock(name, series[name].variant, series[name].raws, false);
    if (noise) lock("noise", noise.variant, noise.raws, true);
    const times = { mosaic: { ref: [], tuned: [], delta: [] }, smooth: { ref: [], tuned: [], delta: [] }, noise: { ref: [], tuned: [], delta: [] } };
    const pass = (kind, sinks, items) => {
        const inst = {};
        for (const [label, variant, raws] of items) {
            const f = inst[variant] || (inst[variant] = make[kind](maps[variant]));
            for (const raw of raws) { const t0 = now(); f(raw); const t1 = now(); if (sinks) sinks[label][kind].push(t1 - t0); }
        }
    };
    const regItems = names.map((name) => [series[name].variant, series[name].variant, series[name].raws]);
    const noiseItems = noise ? [["noise", "smooth", noise.raws]] : [];
    const order = (r) => KINDS.map((_, i) => KINDS[(i + r) % KINDS.length]);
    for (let r = 0; r < E.warmReps; r++) for (const k of KINDS) { pass(k, null, regItems); pass(k, null, noiseItems); }
    for (let r = 0; r < E.reps; r++) for (const k of order(r)) { pass(k, times, regItems); pass(k, times, noiseItems); }
    const sums = { mosaic: Object.fromEntries(PHASES.map((p) => [p, []])), smooth: Object.fromEntries(PHASES.map((p) => [p, []])) };
    for (let r = 0; r < E.phaseReps; r++) for (const name of names) {
        const v = series[name].variant, ph = make.phased(maps[v], now);
        for (const raw of series[name].raws) ph.frame(raw);
        for (const p of PHASES) sums[v][p].push(...ph.phases[p]);
    }
    const phases = {}, phaseTotalMs = {};
    for (const v of BRIDGE_REGISTERED.variants) {
        const tot = PHASES.reduce((s, p) => s + sums[v][p].reduce((x, y) => x + y, 0), 0), calls = sums[v][PHASES[0]].length || 1;
        phases[v] = Object.fromEntries(PHASES.map((p) => [p, { median: sums[v][p].length ? manyStats(sums[v][p]).median : 0, share: tot > 0 ? sums[v][p].reduce((x, y) => x + y, 0) / tot : 0 }]));
        phaseTotalMs[v] = tot / calls;
    }
    const stats = {}, ratio = {};
    for (const label of ["mosaic", "smooth", "noise"]) if (times[label].ref.length) { stats[label] = Object.fromEntries(KINDS.map((k) => [k, manyStats(times[label][k])])); }
    for (const v of BRIDGE_REGISTERED.variants) ratio[v] = Object.fromEntries(["tuned", "delta"].map((k) => [k, stats[v] && stats[v][k].median > 0 ? stats[v].ref.median / stats[v][k].median : null]));
    return { series: names.length, frames: regItems.reduce((s, it) => s + it[2].length, 0), reps: E.reps, equal, checksums, sparsity: sparsity(maps, series, n), times: stats, ratio, phases, phaseTotalMs };
}

// ---- the forecasts of register 50 ---------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));
const pct = (x) => (Number.isFinite(x) ? (100 * x).toFixed(1) + "%" : String(x));
const EPS = 1e-9;   // a bound on a decimal clock is read with 1e-9, inclusive (register 49.1)
const ge = (a, b) => Number.isFinite(a) && a >= b - EPS;
const le = (a, b) => Number.isFinite(a) && a <= b + EPS;
const sameChecksums = (a, b) => !!a && !!b && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => Array.isArray(a[k]) && Array.isArray(b[k]) && a[k].length === b[k].length && a[k].every((v, i) => v === b[k][i]));
const eqAll = (e) => !!e && e.frames > 0 && e.tunedBad === 0 && e.deltaBad === 0 && e.phasedBad === 0 && e.noiseTunedBad === 0 && e.noiseDeltaBad === 0;

/**
 * The rows of register 50 for a record r = { node: measureBridge's result, page: the same or null, platform }. B1 to B15 are read wherever they can be (node, and the page where it ran); B16 is the rig's (platform win32) only.
 * Each row { id, text, held (true, false, or null for NOT READ), detail }. B16's gate-seconds half is a gate matter (gateRow, B16g); its first half is read here.
 */
export function forecastRows(r) {
    const th = BRIDGE_THRESHOLDS, rows = [], N = r && r.node, Pg = r && r.page, add = (id, text, held, detail) => rows.push({ id, text, held, detail });
    const pageMs = (k) => (Pg && Pg.times && Pg.times.smooth && Pg.times.smooth[k] ? Pg.times.smooth[k].median : undefined);
    if (!N) throw new Error("forecastRows: r.node -- the node's measurement");
    const eqd = (e) => (eqAll(e) ? `equal on all ${e.frames} frames and ${e.noiseFrames} noise frames` : `DIFFER: tuned ${e.tunedBad}, delta ${e.deltaBad}, phased ${e.phasedBad} of ${e.frames}; noise: tuned ${e.noiseTunedBad}, delta ${e.noiseDeltaBad} of ${e.noiseFrames}; first: ${e.first ? `${e.first.which} at ${e.first.series} frame ${e.first.frame} pixel ${e.first.pixel}` : "?"}`);
    add("B1", "tuned's and delta's frames, and the phased copy's, equal the reference eyeFrame's bit for bit on all 942 frames and the noise series, in node", eqAll(N.equal), eqd(N.equal));
    if (Pg) add("B2", "the same in the page, and every page frame's checksum equals node's", eqAll(Pg.equal) && sameChecksums(N.checksums, Pg.checksums), `page: ${eqd(Pg.equal)}; checksums ${sameChecksums(N.checksums, Pg.checksums) ? "equal to node's" : "DIFFER from node's"}`);
    else add("B2", "the same in the page, and every page frame's checksum equals node's", null, "no page measurement");
    const S = N.phases.smooth, M = N.phases.mosaic, prepS = S.unpack.share + S.alloc.share, prepM = M.unpack.share + M.alloc.share;
    add("B3", `PHASES, smooth: the pixel loop is at least ${pct(th.loopShare)} of the reference bridge and the unpack and the allocation together under ${pct(th.prepShare)}, in node`, S.pixels.share >= th.loopShare - EPS && prepS < th.prepShare, `unpack ${pct(S.unpack.share)}, alloc ${pct(S.alloc.share)}, pixels ${pct(S.pixels.share)} (the phases sum to ${f3(N.phaseTotalMs.smooth)} ms a call)`);
    add("B4", `PHASES, mosaic: the unpack and the allocation are at least ${pct(th.mosaicPrepShare)} of the reference mosaic bridge, in node`, prepM >= th.mosaicPrepShare - EPS, `unpack ${pct(M.unpack.share)}, alloc ${pct(M.alloc.share)}, pixels ${pct(M.pixels.share)} (the phases sum to ${f3(N.phaseTotalMs.mosaic)} ms a call)`);
    const sp = N.sparsity.smooth;
    add("B5", `THE SPARSITY: frame to frame on the registered flights the mean share of cells changed is at most ${pct(th.cellShare)} and the mean share of smooth pixels with a changed tap at most ${pct(th.pixelShare)}`, le(sp.cellShare, th.cellShare) && le(sp.pixelShare, th.pixelShare), `cells ${pct(sp.cellShare)}, pixels ${pct(sp.pixelShare)} over ${sp.transitions} transitions; by flight ${Object.entries(N.sparsity.byFlight).filter(([, x]) => x.variant === "smooth").map(([k, x]) => `${k} ${pct(x.cellShare)}/${pct(x.pixelShare)}`).join(", ")}`);
    const T = N.times.smooth, rt = N.ratio.smooth, rtt = `tuned ${Number.isFinite(rt.tuned) ? f(rt.tuned) + " x" : "none"}, delta ${Number.isFinite(rt.delta) ? f(rt.delta) + " x" : "none"} (reference median ${f3(T.ref.median)} ms, tuned ${f3(T.tuned.median)}, delta ${f3(T.delta.median)})`;
    add("B6", `the tuned smooth bridge's median is at least ${th.tuned} x faster than the reference's, in node`, ge(rt.tuned, th.tuned), rtt);
    add("B7", `... at least ${th.ratioMid} x faster`, ge(rt.tuned, th.ratioMid), rtt);
    add("B8", `the delta smooth bridge's median is at least ${th.ratioMid} x faster than the reference's, in node`, ge(rt.delta, th.ratioMid), rtt);
    add("B9", `... at least ${th.ratioHigh} x faster`, ge(rt.delta, th.ratioHigh), rtt);
    add("B10", `the delta smooth bridge's median is <= ${th.deltaMs} ms in node`, le(T.delta.median, th.deltaMs), `${f3(T.delta.median)} ms (the reference's ${f3(T.ref.median)})`);
    add("B11", "the delta is faster than tuned at the median, smooth, in node", Number.isFinite(T.delta.median) && Number.isFinite(T.tuned.median) && T.delta.median < T.tuned.median, `delta ${f3(T.delta.median)} ms against tuned ${f3(T.tuned.median)}`);
    if (Pg && Number.isFinite(Pg.ratio && Pg.ratio.smooth && Pg.ratio.smooth.delta) && Number.isFinite(rt.delta)) add("B12", `in the page, the ratio of the medians (reference over delta, smooth) is within ${pct(th.pageWithin)} of node's`, le(Math.abs(Pg.ratio.smooth.delta - rt.delta) / rt.delta, th.pageWithin), `page ${f(Pg.ratio.smooth.delta)} x against node's ${f(rt.delta)} x (page: reference ${f3(pageMs("ref"))} ms, delta ${f3(pageMs("delta"))})`);
    else add("B12", `in the page, the ratio of the medians (reference over delta, smooth) is within ${pct(th.pageWithin)} of node's`, null, Pg ? "a ratio is missing, the page's or node's" : "no page measurement");
    const Mo = N.times.mosaic, rm = N.ratio.mosaic, best = Math.max(Number.isFinite(rm.tuned) ? rm.tuned : -Infinity, Number.isFinite(rm.delta) ? rm.delta : -Infinity);
    add("B13", `MOSAIC: the faster of the two fast bridges is at least ${th.mosaicRatio} x faster than the reference mosaic bridge, in node`, ge(best, th.mosaicRatio), `tuned ${Number.isFinite(rm.tuned) ? f(rm.tuned) + " x" : "none"}, delta ${Number.isFinite(rm.delta) ? f(rm.delta) + " x" : "none"} (reference ${f3(Mo.ref.median)} ms, tuned ${f3(Mo.tuned.median)}, delta ${f3(Mo.delta.median)})`);
    add("B14", `the delta's cost follows the stimulus: its smooth p90 is at least ${th.p90Over} x its own median, in node`, ge(T.delta.p90 / T.delta.median, th.p90Over), `p90 ${f3(T.delta.p90)} against median ${f3(T.delta.median)} ms (${f(T.delta.p90 / T.delta.median)} x), max ${f3(T.delta.max)}`);
    const Z = N.times.noise;
    if (Z) add("B15", `the worst case is cheap: on the noise series (every cell changes every frame) the delta's median is at most ${th.noiseOver} x the tuned bridge's, in node`, le(Z.delta.median, th.noiseOver * Z.tuned.median), `delta ${f3(Z.delta.median)} ms against tuned ${f3(Z.tuned.median)} (${f(Z.delta.median / Z.tuned.median)} x); reference ${f3(Z.ref.median)}`);
    else add("B15", `the worst case is cheap: on the noise series the delta's median is at most ${th.noiseOver} x the tuned bridge's, in node`, null, "no noise series");
    const b16 = `ON THE RIG, in the page: the delta's smooth median is <= ${th.rigMs} ms and at least ${th.rigRatio} x faster than the reference's (the gate's clock is graded apart, B16g)`;
    if (r.platform === "win32" && Pg && Pg.ratio && Pg.ratio.smooth && pageMs("delta") !== undefined) add("B16", b16, le(pageMs("delta"), th.rigMs) && ge(Pg.ratio.smooth.delta, th.rigRatio), `page: delta ${f3(pageMs("delta"))} ms, ${Number.isFinite(Pg.ratio.smooth.delta) ? f(Pg.ratio.smooth.delta) + " x" : "no ratio"} (reference ${f3(pageMs("ref"))} ms)`);
    else add("B16", b16, null, r.platform === "win32" ? (Pg ? "the page's times or ratio are missing" : "no page measurement") : `platform ${r.platform || "unknown"}: the rig is win32`);
    return rows;
}

/** B16's other half, the gate's own clock: held when the whole gate ran in 150 s or less. */
export function gateRow(seconds) {
    const th = BRIDGE_THRESHOLDS, ok = Number.isFinite(seconds) && seconds <= th.gateSeconds;
    return { id: "B16g", text: `the gate runs in ${th.gateSeconds} s or less here`, held: ok, detail: Number.isFinite(seconds) ? `${seconds.toFixed(1)} s` : "no clock" };
}

const line = (tag, m) => `${tag} median ${f3(m.median)} (min ${f3(m.min)}, p90 ${f3(m.p90)}, max ${f3(m.max)}) over ${m.n} calls`;
/** One measurement's lines (node or page). */
function measureLines(label, m, withPhases) {
    const L = [], e = m.equal;
    L.push(`  ----  ${label}: ${m.series} series, ${m.frames} frames each pass, ${m.reps} repetitions rotating the reference, tuned and delta; frames ${BRIDGE_REGISTERED.w} x ${BRIDGE_REGISTERED.h}`);
    L.push(`  ----  ${label} equality: ${eqAll(e) ? `tuned, delta and the phased copy equal the reference on ${e.frames} frames and ${e.noiseFrames} noise frames` : `DIFFER: tuned ${e.tunedBad}, delta ${e.deltaBad}, phased ${e.phasedBad} of ${e.frames}; noise tuned ${e.noiseTunedBad}, delta ${e.noiseDeltaBad} of ${e.noiseFrames}`}${e.first ? `; first at ${e.first.series} frame ${e.first.frame} (${e.first.which}, pixel ${e.first.pixel})` : ""}`);
    for (const v of ["smooth", "mosaic", "noise"]) {
        const T = m.times[v]; if (!T) continue;
        const rr = v === "noise" ? null : m.ratio[v];
        L.push(`  ----  ${label} ${v.toUpperCase()}, ms: ${line("reference", T.ref)}; ${line("tuned", T.tuned)}; ${line("delta", T.delta)}${rr ? `; ratios tuned ${Number.isFinite(rr.tuned) ? f(rr.tuned) + " x" : "none"}, delta ${Number.isFinite(rr.delta) ? f(rr.delta) + " x" : "none"}` : ""}`);
    }
    if (withPhases) for (const v of ["smooth", "mosaic"]) L.push(`  ----  ${label} the reference ${v} bridge's phases (share of the phased copy's time, median ms a call): ${PHASES.map((p) => `${p} ${pct(m.phases[v][p].share)} (${f3(m.phases[v][p].median)})`).join(", ")}; the phases sum to ${f3(m.phaseTotalMs[v])} ms a call`);
    return L;
}
/** The report as lines. Pure. r = { node, page, platform, nodeVersion, agent }. */
export function formatReport(r) {
    const L = [], sp = r.node.sparsity;
    L.push(`  ----  node ${r.nodeVersion || "?"} on ${r.platform || "?"}${r.page ? `; page: ${r.agent || "agent unknown"}` : "; no page measurement"}`);
    L.push(`  ----  the sparsity, frame to frame (smooth, ${sp.smooth.transitions} transitions): ${pct(sp.smooth.cellShare)} of the cells change and ${pct(sp.smooth.pixelShare)} of the pixels read a changed cell; by flight ${Object.entries(sp.byFlight).filter(([, x]) => x.variant === "smooth").map(([k, x]) => `${k} ${pct(x.cellShare)} / ${pct(x.pixelShare)}`).join(", ")}`);
    for (const l of measureLines("NODE", r.node, true)) L.push(l);
    if (r.page) for (const l of measureLines("PAGE", r.page, false)) L.push(l);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}

/** The registered experiment: the section of the register, the commit that held it before this file existed, its forecasts. */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 50, registeredAt: "f77c7f0ec", forecasts: Object.freeze(["B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8", "B9", "B10", "B11", "B12", "B13", "B14", "B15", "B16"]) });
