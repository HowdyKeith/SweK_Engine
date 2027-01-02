// WebGLEngine/brain/lplc2Ways.mjs -- UNNUMBERED (the version is chosen at the ship). Gate: brain/lplc2Ways-selfcheck.mjs. Command: tools/ship/takeLplc2OnT5.mjs --round 201.
//
// EIGHT WAYS FROM T5's VOLTAGE TO LPLC2 (brain/FLY_RETINOTOPY_RF_WIP.md Part 201, registered before this was written). The detector is Part 200's that meets T5's recordings, nothing refitted; a way says what becomes of its voltage before
// one direction is taken from its opposite: a power, T4's measured step from voltage to calcium (Mishra et al. 2023, J Neurosci 43:2497), or a surround of the same cells (after Fisher, Silies and Clandinin 2015, Neuron 88:390).
"use strict";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as T from "./t5Voltage.mjs";
import * as Z from "./lplc2OnT5.mjs";

const T4 = Object.freeze({ hp: 0.45, power: 2.53 }), way = (name, o = {}) => Object.freeze({ name, power: 2, first: false, step: null, around: null, ...o }), step = (lp) => Object.freeze({ hp: T4.hp, lp });
/** The eight ways: `around` the surround's reach in degrees, `step` the high-pass and low-pass in s, `power`, `first` whether the opposite is subtracted before the power. */
export const WAYS201 = Object.freeze([way("AS IT STANDS"), way("SUBTRACTED FIRST", { first: true }), way("STEP 2.41", { step: step(2.41), power: T4.power }), way("STEP 0.41", { step: step(0.41), power: T4.power }), way("STEP 0", { step: step(0), power: T4.power }), way("SURROUND 15", { around: 15 }), way("SURROUND 7", { around: 7 }), way("SURROUND 15 STEP 0.41", { around: 15, step: step(0.41), power: T4.power })]);
/** The round, in ONT5195's shape, with its two bars: the appearance goes, the fast stay. */
export const ON201 = Object.freeze({ ...Z.ONT5195, detectors: WAYS201, candidates: WAYS201.length, mid: "Tm4", goes: 4.29, stays: 22.8, repeats: 1e-9 });
/** The mean of v (w by h) over the square of `d` to each side, over what of it lies inside; `out` is written. */
export function around201(v, w, h, d, out = new Float64Array(w * h)) {
    const W = w + 1, sum = new Float64Array(W * (h + 1));
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += v[y * w + x]; sum[(y + 1) * W + x + 1] = sum[y * W + x + 1] + row; } }
    for (let y = 0; y < h; y++) { const a = Math.max(0, y - d), b = Math.min(h, y + d + 1); for (let x = 0; x < w; x++) { const l = Math.max(0, x - d), r = Math.min(w, x + d + 1); out[y * w + x] = (sum[b * W + r] - sum[a * W + r] - sum[b * W + l] + sum[a * W + l]) / ((b - a) * (r - l)); } }
    return out;
}
/** The detector's voltage, never under 0, for right, left, down and up on one light path; 0 where an arm would reach outside, as in maps195. */
export function volts201(d, sig, s, w, h = w, r = T.VOLT193) {
    const { a, m, i, r: back } = d.p, k = r.apart, x = sig[d.arr.X][s], y = sig[d.arr.Y][s], z = sig[d.arr.Z][s], out = [0, 1, 2, 3].map(() => new Float64Array(w * h)), one = (from, at, to) => { const e = a * x[from] + m * y[at], g = i * z[to], v = (e - back * g) / (1 + e + g); return v > 0 ? v : 0; };
    for (let j = 0; j < h; j++) for (let c = k; c + k < w; c++) { const q = j * w + c; out[0][q] = one(q - k, q, q + k); out[1][q] = one(q + k, q, q - k); }
    for (let j = k; j + k < h; j++) for (let c = 0; c < w; c++) { const q = j * w + c, g = k * w; out[2][q] = one(q - g, q, q + g); out[3][q] = one(q + g, q, q - g); }
    return out;
}
/** A way's maps, made reading after reading (`every` frames apart): a function of the inputs' signals giving { dh, dv, q }. d: the detector (arr, p, paths) with the way's fields. */
export function maker201(d, w, every = 1, h = w, dt = P.POP.step) {
    const n = w * h, slow = d.step && d.paths.map(() => [0, 1, 2, 3].map(() => ({ hp: new Float64Array(n), lp: new Float64Array(n) }))), room = new Float64Array(n), kh = d.step && 1 - Math.exp((-dt * every) / d.step.hp), kl = d.step && (d.step.lp > 0 ? 1 - Math.exp((-dt * every) / d.step.lp) : 1);
    return (sig) => {
        const dh = new Float64Array(n), dv = new Float64Array(n);
        d.paths.forEach((s, at) => {
            const v = volts201(d, sig, s, w, h);
            if (d.around !== null) for (const m of v) { around201(m, w, h, d.around, room); for (let q = 0; q < n; q++) m[q] = Math.max(0, m[q] - room[q]); }
            if (d.step) v.forEach((m, k) => { const { hp, lp } = slow[at][k]; for (let q = 0; q < n; q++) { hp[q] += kh * (m[q] - hp[q]); const u = m[q] - hp[q]; lp[q] += kl * ((u > 0 ? u : 0) - lp[q]); m[q] = lp[q]; } });
            for (const [out, a, b] of [[dh, v[0], v[1]], [dv, v[2], v[3]]]) for (let q = 0; q < n; q++) { if (a[q] === b[q]) continue; if (d.first) { const x = a[q] - b[q]; out[q] += Math.sign(x) * Math.abs(x) ** d.power; } else out[q] += a[q] ** d.power - b[q] ** d.power; }
        });
        return { dh, dv, q: null };
    };
}
/** The round's detectors from Part 199's fits as they go under LPLC2 (under199's answer): the MET arrangement, eight ways. */
export function detectors201(under, r = ON201) { const d = under.detectors.find((x) => x.mid === r.mid); return r.detectors.map((x) => { const all = { ...d, ...x, plain: d.plain }; return { ...all, maker: (w, every) => maker201(all, w, every) }; }); }
/** How far the first way is from Part 199's published arms of the same detector: the greatest difference of any number of its rows, drives and loom peaks. */
export function repeats201(run, was, r = ON201) {
    const name = `T5 ${r.mid.toUpperCase()} REFITTED`, flat = (x) => (typeof x === "number" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(flat) : []), of = (q, k) => flat([q.own[k].stand, ...r.stages.map((s) => { const a = q.arms[S.arm173(k, s)]; return [a.row, a.traces, a.curves, a.peaks, a.silent, a.timing.times]; })]), a = of(run, r.detectors[0].name), b = of(was, name);
    return a.length === b.length ? a.reduce((m, x, i) => Math.max(m, Math.abs(x - b[i])), 0) : Infinity;
}
/** Each way's better arm and whether the appearance goes and the fast stay. */
export function read201(run, r = ON201) { return r.detectors.map((d) => { const at = Z.best195(run.arms, [d.name], r), x = run.arms[at]; return { name: d.name, at, three: x.row.three, appearing: x.row.appearing, fast: x.fast, goes: x.row.appearing <= r.goes, stays: x.fast <= r.stays, ...Z.ends195(x, r) }; }); }
/** The verdict, in the registration's words. */
export function verdict201(run, r = ON201) { const w = read201(run, r), list = (k) => w.filter((x) => x[k]).map((x) => x.name).join(", ") || "NONE"; return `APPEARANCE GOES: ${list("goes")}; FAST STAY: ${list("stays")}; ${Z.verdict195(run, r).replace("ON T5: ", "").replace(/; (WHICHEVER THE MIDDLE CELL|MIDDLE CELL MATTERS)$/, "")}`; }
/** A run (brain/lplc2WaysRun.json) in lines. */
export function report201(run, fly, r = ON201) { const f = (x) => x.toFixed(2); return [...Z.report195(run, fly, r).slice(0, -1).map((l) => l.replace("PART 195", "PART 201")), ...read201(run, r).map((x) => `${x.name}: three ${f(x.three)}, appearing ${f(x.appearing)}${x.goes ? " GOES" : ""}, fast ${f(x.fast)}${x.stays ? " STAY" : ""}`), `VERDICT: ${verdict201(run, r)}`]; }
