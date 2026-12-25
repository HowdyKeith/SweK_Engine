// WebGLEngine/brain/flyPlume.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyPlume-selfcheck.mjs (pure).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 19 (committed at 81f543b47, before this file existed).
//
// A DAY IN THE LIFE, STAGE 11a: THE PUBLISHED PLUME-NAVIGATION MODEL, PORTED (Alvarez-Salvado et al. 2018, eLife 7:e37815; PMC6103744).
//   * THE CONSTANTS (PLUME, MODEL_50HZ, paramsOf): 19.2's choices and 19.3's rows; the model's fitted values at 50 Hz, and a condition's values at 15 Hz, converted as the code converts them.
//   * MATLAB'S ARITHMETIC (roundM, modM, maxM0): round with halves away from zero; mod with the divisor's sign; max(0, v) with NaN read as 0 (MATLAB's max(0, NaN) is 0; Math.max's is NaN).
//   * THE PLUME (arrayPlume, synthAt, synthPlume, odourAt): the measured plume in the dataset's own order (h5py's [t][x][y], y fastest), or the gate's synthetic one; the odour at a position and sample,
//     looked up as the code's h5read is (0 outside the frame, clipped at 0).
//   * ONE TRIAL (runTrial): the model's loop, navigation_model_vec.m lines 177 to 255, one sample at a time, on a trial's stream (fixedMath.streamOf) or on draws given (fixedMath.replayStream).
//   * THE SCORES (successBy, classOf, midlineBins, plumeStats): success, my classes at sample 2700, FULL's ON and OFF by distance from the midline, the plume's statistics and AXES's boxes.
//   * THE ROWS (rowsOf, verdictOf, runShapeOk): 19.3's rows on a run file, the verdict, and the run file's shape.
// Pure: no node import, no DOM. No Math.random, Math.sin, Math.cos, Math.log or Math.round: the arithmetic is 19.2's (brain/fixedMath.mjs).
//
// runTrial is a port of navigation_model_vec.m (github.com/nagellab/AlvarezSalvado_ElementaryTransformations, HEAD 46795a6), which is under this licence:
//
//   MIT License
//
//   Copyright (c) 2018 Katherine I Nagel
//
//   Permission is hereby granted, free of charge, to any person obtaining a copy
//   of this software and associated documentation files (the "Software"), to deal
//   in the Software without restriction, including without limitation the rights
//   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
//   copies of the Software, and to permit persons to whom the Software is
//   furnished to do so, subject to the following conditions:
//
//   The above copyright notice and this permission notice shall be included in all
//   copies or substantial portions of the Software.
//
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
//   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
//   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
//   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
//   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
//   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
//   SOFTWARE.
"use strict";
import * as F from "./fixedMath.mjs";

/** Section 19's fixed choices, rows and forecasts. */
export const PLUME = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 19, registeredAt: "81f543b47", amendedIn: "19.8", amendedAt: "1a0db362a",
    code: Object.freeze({ repo: "github.com/nagellab/AlvarezSalvado_ElementaryTransformations", head: "46795a6", file: "Code/navigation_model_vec.m", lines: "177-255", licence: "MIT, (c) 2018 Katherine I Nagel" }),
    paper: Object.freeze({ cite: "Alvarez-Salvado et al. 2018, eLife 7:e37815 (PMC6103744)", success: 0.66, n: 500, failed: 0.17, missed: 0.17, flies: Object.freeze([37, 66]) }),
    file: Object.freeze({ name: "10302017_10cms_bounded.hdf5", dataset: "/dataset_1", dryad: "doi:10.5061/dryad.g27mq71", h5pyShape: Object.freeze([3600, 216, 406]),
        // the deposit's file, the registered run's only one (19.8): its rows before its columns
        deposit: Object.freeze({ name: "10302017_10cms_bounded_2.h5", bytes: 2525646200, sha256: "a45d85c0f43f1d7f4a75e27b873b2d3b0438044b6f31d68724e94009db19cea7", dataset: "/dataset2",
            h5pyShape: Object.freeze([3600, 406, 216]) }) }),
    frame: Object.freeze({ rows: 406, cols: 216, frames: 3600, midCol: 108, pxMm: 0.74, loop: 3600 }),   // loop: the code's mod(i-1, 3600)
    hz: 15, tscale: 15 / 50,
    trials: 2000, seed0: 770000001, tryoutSeed0: 870000001,
    samples: 3600, scoreAt: 2700, successCm: 2, missedBelowCm: -30,
    conditions: Object.freeze(["FULL", "NO-ODOUR", "WIND-OFF", "ONx0", "OFFx0"]),
    labels: Object.freeze({ FULL: "FULL", "NO-ODOUR": "NO-ODOUR", "WIND-OFF": "WIND-OFF", ONx0: "ON×0", OFFx0: "OFF×0" }),
    // the rows' bounds in percentage points of the trials (19.3); at the registered 2000 trials they are the counts 19.3 gives (countsAt2000)
    bounds: Object.freeze({ port: Object.freeze([59, 73]), noOdour: 1, windOff: 5, onX0: 5, offX0: 3 }),
    countsAt2000: Object.freeze({ port: Object.freeze([1180, 1460]), noOdour: 20, windOff: 100, onX0: 100, offX0: 60 }),
    axes: Object.freeze({ cols: Object.freeze([106, 110]), source: Object.freeze([1, 5]), cm10: Object.freeze([134, 138]), cm25: Object.freeze([337, 341]) }),
    whole: 10, binCm: 1, bins: 8, curveEvery: 150,
    rows: Object.freeze(["AXES", "PORT", "NO-ODOUR", "WIND-OFF", "ON×0", "OFF×0"]),
    forecasts: Object.freeze({ AXES: 0.92, PORT: 0.65, "NO-ODOUR": 0.97, "WIND-OFF": 0.88, "ON×0": 0.93, "OFF×0": 0.70, SUPPORTED: 0.33 }),
});

/** The fitted values, at 50 Hz, as navigation_model_vec.m and "MODEL FITTED PARAMETERS Alvarez-Salvado et al. 2018.txt" give them. */
export const MODEL_50HZ = Object.freeze({
    beta: 0.01, tau_Aon: 490, tau_Aoff: 504, tau_ON: 36, tau_OFF1: 31, tau_OFF2: 242, scaleON: 1, scaleOFF: 1,
    turnbase: 0.12, tsigma: 20, vbase: 6, tmodON: 0.03, tmodOFF: 0.75, vmodON: 0.45, vmodOFF: 0.8, kup: 5, kdown: 0.5,
});
/** A condition's values at 15 Hz: the code's conversion (lines 83 to 95: the time constants times tscale; kup, kdown, turnbase, tmodON and tmodOFF divided by it), then the condition's switch. */
export function paramsOf(cond = "FULL") {
    if (!PLUME.conditions.includes(cond)) throw new Error(`flyPlume.paramsOf: a condition is one of ${PLUME.conditions.join(", ")} (got ${cond})`);
    const m = MODEL_50HZ, ts = PLUME.tscale;
    const p = { ...m, tau_Aon: m.tau_Aon * ts, tau_Aoff: m.tau_Aoff * ts, tau_ON: m.tau_ON * ts, tau_OFF1: m.tau_OFF1 * ts, tau_OFF2: m.tau_OFF2 * ts,
        kup: m.kup / ts, kdown: m.kdown / ts, turnbase: m.turnbase / ts, tmodON: m.tmodON / ts, tmodOFF: m.tmodOFF / ts, noOdour: false };
    if (cond === "NO-ODOUR") p.noOdour = true;
    else if (cond === "WIND-OFF") { p.kup = 0; p.kdown = 0; }
    else if (cond === "ONx0") p.scaleON = 0;
    else if (cond === "OFFx0") p.scaleOFF = 0;
    return Object.freeze(p);
}

// ---- MATLAB's arithmetic ---------------------------------------------------------------------------------------------------------------------------------
/** MATLAB's round: to the nearest whole number, halves away from zero. */
export function roundM(v) {
    const a = Math.abs(v), f = Math.floor(a), r = a - f >= 0.5 ? f + 1 : f;
    return v < 0 ? -r : r;
}
/** MATLAB's mod for a divisor m > 0: a - floor(a/m)*m, in [0, m). */
export const modM = (a, m) => a - Math.floor(a / m) * m;
/** MATLAB's max(0, v): v when v > 0, else 0; a NaN gives 0. */
export const maxM0 = (v) => (v > 0 ? v : 0);

// ---- the plume -------------------------------------------------------------------------------------------------------------------------------------------
/** The measured plume: its values in the dataset's own order (h5py's [t][x][y], y fastest), 3600 x 216 x 406 of them. at(y, x, t) is the code's h5read(..., [y x t], [1 1 1]), 1-based. */
export function arrayPlume(data, { rows = PLUME.frame.rows, cols = PLUME.frame.cols, frames = PLUME.frame.frames } = {}) {
    if (!(data instanceof Float32Array || data instanceof Float64Array)) throw new Error("flyPlume.arrayPlume: the values are a Float32Array or a Float64Array");
    if (data.length !== rows * cols * frames) throw new Error(`flyPlume.arrayPlume: ${data.length} values for ${frames} x ${cols} x ${rows}`);
    return Object.freeze({ kind: "array", rows, cols, frames, data, at: (y, x, t) => data[((t - 1) * cols + (x - 1)) * rows + (y - 1)] });
}
/** The gate's synthetic plume at row y, column x, frame t (whole numbers from 1): exact in double arithmetic, so that tools/plumeOctaveRef.m's synthAt gives the same values. NaN where the hash is 7 mod 97 (about 1 pixel in 97). */
export function synthAt(y, x, t) {
    const h = (y * 7919 + x * 104729 + t * 1299709) % 65521;
    if (h % 97 === 7) return NaN;
    return (h / 65521 - 0.1) * (Math.abs(x - 108) < 20 + y / 10 ? 1 : 0);
}
/** The synthetic plume, with the measured plume's frame. */
export const synthPlume = (frames = 900) => Object.freeze({ kind: "synth", rows: PLUME.frame.rows, cols: PLUME.frame.cols, frames, at: synthAt });

/** The odour the model samples at (x, y) cm on sample i (from 1): lines 183 to 191. Out of the frame it is 0; inside, the plume's value clipped at 0 (NaN as 0). */
export function odourAt(plume, x, y, i) {
    const t = modM(i - 1, PLUME.frame.loop) + 1, xi = roundM(10 * x / PLUME.frame.pxMm) + PLUME.frame.midCol, yi = -roundM(10 * y / PLUME.frame.pxMm) + 1;
    if (!(xi >= 1 && xi <= PLUME.frame.cols && yi >= 1 && yi <= PLUME.frame.rows)) return 0;
    if (t > plume.frames) throw new Error(`flyPlume.odourAt: sample ${i} needs frame ${t}, and the plume has ${plume.frames}`);
    return maxM0(plume.at(yi, xi, t));
}

// ---- one trial -------------------------------------------------------------------------------------------------------------------------------------------
const D = new Float64Array(361);   // line 123: D = -sin(2*pi*(1:360)/360), 1-based
for (let h = 1; h <= 360; h++) D[h] = -F.sinDeg(h);
/** The wind function D(H), H = 1 .. 360. */
export const dOf = (H) => D[H];

/** One trial on `plume` under `cond`, `samples` long, from `seed`'s stream (or `draws`: { u(), z() }, used in the code's order). Returns { seed, cond, x0, y0, h0, found (the first sample, from 1,
 *  whose position is within 2 cm of the source; 0 if none), at (the position at sample 2700, or null), last (at the last sample), cls (at 2700, or null), trace (with `trace`: every sample's x, y,
 *  heading, odour, ON, OFF and turn) }. onSample(i, x, y, ON, OFF): every sample's position and the ON and OFF it uses. */
export function runTrial(seed, { plume, cond = "FULL", samples = PLUME.samples, draws = null, trace = false, onSample = null, windOf = null } = {}) {
    if (!plume || typeof plume.at !== "function") throw new Error("flyPlume.runTrial: plume -- arrayPlume's or synthPlume's");
    if (!Number.isInteger(samples) || samples < 1) throw new Error(`flyPlume.runTrial: samples is a whole number from 1 (got ${samples})`);
    const p = paramsOf(cond), rng = draws || F.streamOf(seed), sc = new Float64Array(2);
    // lines 136 and 137, and 146: the start
    let x = (rng.u() * 16) - 8, y = rng.u() * 5 - 30, heading = 360 * rng.u();
    const x0 = x, y0 = y, h0 = heading;
    // lines 109 to 120: every state starts at 0
    let Aon = 0, Aoff = 0, ON = 0, odorON = 0, Coff = 0, R = 0, Rh = 0, odorOFF = 0, found = 0, at = null, last = null;
    const tr = trace ? { x: new Float64Array(samples), y: new Float64Array(samples), heading: new Float64Array(samples), odour: new Float64Array(samples), on: new Float64Array(samples), off: new Float64Array(samples),
        turn: new Uint8Array(samples) } : null;
    for (let i = 1; i <= samples; i++) {
        // the success rule (lines 277 to 281) on position i, which is x(i), y(i)
        if (found === 0 && Math.sqrt(x * x + y * y) <= PLUME.successCm) found = i;
        if (i === PLUME.scoreAt) at = [x, y];
        if (i === samples) last = [x, y];
        const odor = p.noOdour ? 0 : odourAt(plume, x, y, i);
        // lines 204 and 205: adaptation
        const AonN = Aon + (odor - Aon) / p.tau_Aon, AoffN = Aoff + (odor - Aoff) / p.tau_Aoff;
        // lines 208 to 212: the ON compression (on Aon(i)) and response
        const C = odor / (odor + p.beta + Aon), ONn = ON + (C - ON) / p.tau_ON, odorONn = p.scaleON * ONn;
        // lines 215 to 219: the OFF response; R and Rh are fed Coff(i), computed on the sample before
        const CoffN = odor / (odor + Aoff + p.beta), Rn = R + (Coff - R) / p.tau_OFF1, Rhn = Rh + (Coff - Rh) / p.tau_OFF2, odorOFFn = p.scaleOFF * maxM0(Rh - R);
        // lines 229 to 232: random turning on ON(i) and OFF(i); the three draws are made whether or not the fly turns
        const pturn = p.turnbase - p.tmodON * odorON + p.tmodOFF * odorOFF;
        const turn = rng.u() < pturn ? 1 : 0, sign = roundM(rng.u()) * 2 - 1, z = rng.z();
        const N = turn * p.tsigma * sign * (z * z);
        // lines 236 to 240: the wind (ws is 1 in the plume). windOf (30.10, stage 17b) puts a sensed wind in the published table's place; null, the default of every run before it, is the table itself
        const Dh = windOf ? windOf(heading, i) : windAt(heading), downwind = p.kdown * Dh, upwind = -p.kup * (Dh * odorON);
        // lines 243 and 244: the next heading, and the speed
        const headingN = heading + N + downwind + upwind, v = maxM0(p.vbase * (1 + p.vmodON * odorON - p.vmodOFF * odorOFF));
        // line 249: the step along heading(i), v/150 cm (pol2cart of (heading - 90) degrees)
        F.sincosDegInto(heading - 90, sc);
        const rho = v / 150, dx = rho * sc[1], dy = rho * sc[0];
        if (tr) { const k = i - 1; tr.x[k] = x; tr.y[k] = y; tr.heading[k] = heading; tr.odour[k] = odor; tr.on[k] = odorON; tr.off[k] = odorOFF; tr.turn[k] = turn; }
        if (onSample) onSample(i, x, y, odorON, odorOFF);
        // lines 253 and 254, and the states' next values
        x = x + dx; y = y + dy; heading = headingN;
        Aon = AonN; Aoff = AoffN; ON = ONn; odorON = odorONn; Coff = CoffN; R = Rn; Rh = Rhn; odorOFF = odorOFFn;
    }
    const cls = samples >= PLUME.scoreAt ? classOf(found, at) : null;
    return { seed, cond, x0, y0, h0, found, at, last, cls, ...(tr ? { trace: tr } : {}) };
}

// ---- the scores ------------------------------------------------------------------------------------------------------------------------------------------
/** Line 123's wind table at a heading, as lines 236 to 240 look it up: D[round(mod(heading, 359)) + 1]. 17b feeds it the heading its two antennae imply (30.10). */
export const windAt = (headingDeg) => D[roundM(modM(headingDeg, 359)) + 1];

/** A trial succeeded by sample n: its first position within 2 cm came at sample n or before. */
export const successBy = (t, n = PLUME.scoreAt) => t.found >= 1 && t.found <= n;
/** My classes at sample 2700 (19.2): SUCCESS; MISSED (no success, and downwind of the frame, y < -30 cm); FAILED (the rest). */
export function classOf(found, at) {
    if (found >= 1 && found <= PLUME.scoreAt) return "SUCCESS";
    return at[1] < PLUME.missedBelowCm ? "MISSED" : "FAILED";
}
/** FULL's mean ON and OFF by distance from the midline (19.3, reported): samples 1 to 2700 inside the frame, in bins of 1 cm of |x| (0 to 8 cm). */
export function midlineBins() {
    const n = PLUME.bins, on = new Float64Array(n), off = new Float64Array(n), count = new Float64Array(n);
    return {
        add(i, x, y, ON, OFF) {
            if (i > PLUME.scoreAt) return;
            const xi = roundM(10 * x / PLUME.frame.pxMm) + PLUME.frame.midCol, yi = -roundM(10 * y / PLUME.frame.pxMm) + 1;
            if (!(xi >= 1 && xi <= PLUME.frame.cols && yi >= 1 && yi <= PLUME.frame.rows)) return;
            const b = Math.floor(Math.abs(x) / PLUME.binCm);
            if (b >= n) return;
            on[b] += ON; off[b] += OFF; count[b]++;
        },
        result: () => ({ cm: PLUME.binCm, count: Array.from(count), on: Array.from(on, (s, b) => (count[b] ? s / count[b] : null)), off: Array.from(off, (s, b) => (count[b] ? s / count[b] : null)) }),
    };
}
/** The plume's statistics (19.3, reported) and AXES's boxes: { values, negative, nan, infinite, axes: { source, cm10, cm25 } }, each box the mean over its frames, columns and rows of the value as the
 *  model samples it (maxM0). */
export function plumeStats(plume) {
    let negative = 0, nan = 0, infinite = 0;
    if (plume.data) { const d = plume.data; for (let i = 0; i < d.length; i++) { const v = d[i]; if (v < 0) { negative++; if (v === -Infinity) infinite++; } else if (v !== v) nan++; else if (v === Infinity) infinite++; } }
    const [c0, c1] = PLUME.axes.cols;
    const box = ([r0, r1]) => { let s = 0, n = 0; for (let t = 1; t <= plume.frames; t++) for (let x = c0; x <= c1; x++) for (let y = r0; y <= r1; y++) { s += maxM0(plume.at(y, x, t)); n++; } return s / n; };
    return { values: plume.data ? plume.data.length : null, negative, nan, infinite, axes: { source: box(PLUME.axes.source), cm10: box(PLUME.axes.cm10), cm25: box(PLUME.axes.cm25) } };
}

// ---- the rows --------------------------------------------------------------------------------------------------------------------------------------------
/** The successes by sample n among a condition's trials. */
export const countBy = (trials, n = PLUME.scoreAt) => trials.reduce((s, t) => s + (successBy(t, n) ? 1 : 0), 0);
/** The rows' bounds as counts of n trials: { port: [lo, hi], noOdour, windOff, onX0, offX0 } (whole-number arithmetic: a count c meets p% of n when 100 c against p n). */
export function boundsFor(n) {
    const B = PLUME.bounds;
    return { port: [Math.ceil(B.port[0] * n / 100), Math.floor(B.port[1] * n / 100)], noOdour: Math.floor(B.noOdour * n / 100), windOff: Math.floor(B.windOff * n / 100),
        onX0: Math.floor(B.onX0 * n / 100), offX0: Math.ceil(B.offX0 * n / 100) };
}
/** 19.3's rows on a run file: { n, counts (by 2700, per condition), bounds (boundsFor(n)), rows: { AXES, PORT, NO-ODOUR, WIND-OFF, ON×0, OFF×0 } as true or false }. */
export function rowsOf(run) {
    const c = {}, n = run.seeds.trials, B = PLUME.bounds;
    for (const k of PLUME.conditions) c[k] = countBy(run.conditions[k].trials);
    const ax = run.plume.stats.axes;
    const rows = {
        AXES: ax.source > ax.cm10 && ax.cm10 > ax.cm25,
        PORT: 100 * c.FULL >= B.port[0] * n && 100 * c.FULL <= B.port[1] * n,
        "NO-ODOUR": 100 * c["NO-ODOUR"] <= B.noOdour * n,
        "WIND-OFF": 100 * c["WIND-OFF"] <= B.windOff * n,
        "ON×0": 100 * c.ONx0 <= B.onX0 * n,
        "OFF×0": 100 * (c.FULL - c.OFFx0) >= B.offX0 * n,
    };
    return { n, counts: c, bounds: boundsFor(n), rows };
}
/** The verdict (19.3): nothing is weighed if AXES misses; SUPPORTED if the five others hold; else NOT SUPPORTED. */
export function verdictOf(rows) {
    if (!rows.AXES) return "NOTHING WEIGHED";
    return PLUME.rows.slice(1).every((k) => rows[k]) ? "SUPPORTED" : "NOT SUPPORTED";
}
/** A run file's shape: the conditions' trials whole, each a trial summary from its own seed. Returns a list of what is wrong (empty if nothing). */
export function runShapeOk(run, { trials = PLUME.trials, seed0 = PLUME.seed0, samples = PLUME.samples } = {}) {
    const bad = [];
    if (!run || run.stage !== "11a") return ["not a stage-11a run file"];
    if (run.samples !== samples || run.scoreAt !== PLUME.scoreAt) bad.push("samples or scoreAt");
    if (!run.seeds || run.seeds.seed0 !== seed0 || run.seeds.trials !== trials) bad.push("seeds");
    if (!run.plume || !run.plume.stats || !run.plume.stats.axes || !["source", "cm10", "cm25"].every((k) => Number.isFinite(run.plume.stats.axes[k]))) bad.push("plume stats");
    for (const k of PLUME.conditions) {
        const t = run.conditions && run.conditions[k] && run.conditions[k].trials;
        if (!Array.isArray(t) || t.length !== trials) { bad.push(`${k}: ${t ? t.length : "no"} trials`); continue; }
        t.forEach((x, i) => {
            if (x.seed !== seed0 + i || x.cond !== k || !Number.isInteger(x.found) || x.found < 0 || x.found > samples || !["SUCCESS", "FAILED", "MISSED"].includes(x.cls)
                || !Array.isArray(x.at) || !Array.isArray(x.last) || ![x.x0, x.y0, x.h0, ...x.at, ...x.last].every(Number.isFinite) || (x.cls === "SUCCESS") !== successBy(x)) bad.push(`${k}: trial ${i}`);
        });
    }
    if (!run.bins || run.bins.on.length !== PLUME.bins) bad.push("bins");
    if (!Array.isArray(run.whole) || run.whole.length !== Math.min(PLUME.whole, trials)) bad.push("whole");
    return bad;
}
