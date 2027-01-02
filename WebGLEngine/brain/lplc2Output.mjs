// WebGLEngine/brain/lplc2Output.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Output-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 165 (registered first)
//
// WHAT THE RECORDINGS SAY AN LPLC2 CELL PUTS OUT AT EACH SIZE OF A GROWING DISC, with no model of the cell. Klapoetke et al. 2017's growths of 5 to 20, 20 to 40 and 40 to 60 degrees are the long growth cut in
// three. The output is one number for each quarter of a second (5 degrees); four ways from output to trace are fitted to the three traces, and the whole growth is what each says of it. Every response is
// written out in closed form, so nothing is stepped. Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";

/** The registered round: the bins (s), how many each growth has, the two grids, the bars, and the arms in order. */
export const OUTPUT165 = Object.freeze({
    bin: 0.25, bins: Object.freeze([3, 4, 4]), taus: D.DECAY155.taus, lags: Object.freeze(Array.from({ length: 17 }, (_, i) => i / 20)), fits: 5, near: 10, spread: 0.2, half: 0.5, widened: 0.1,
    arms: Object.freeze(["LINEAR", "AFTERGLOW", "COMPRESSED", "TIRING"]), expos: Object.freeze([2, 0.5, 0.1]), peakStep: 0.01, peakTo: 5,
});
const NN = (r) => r.bins.reduce((a, b) => a + b, 0), firsts = (r) => r.bins.map((_, g) => r.bins.slice(0, g).reduce((a, b) => a + b, 0));
/** The calcium t seconds after an output of 1 is switched on for good: a low-pass of `rise`, then a leak of `tau`. */
export function on165(t, tau, rise) {
    if (!(t > 0)) return 0; const e = Math.exp(-t / tau); if (rise === 0) return tau * (1 - e);
    return Math.abs(tau - rise) < 1e-9 ? tau * (1 - (1 + t / tau) * e) : tau * (1 - (tau * e - rise * Math.exp(-t / rise)) / (tau - rise));
}
/** The calcium t seconds after an output of 1 begins to die away with `lag`, through the leak alone. */
export function glow165(t, tau, lag) { if (!(t > 0) || lag === 0) return 0; return Math.abs(tau - lag) < 1e-9 ? t * Math.exp(-t / tau) : (Math.exp(-t / tau) - Math.exp(-t / lag)) / (1 / lag - 1 / tau); }
/** A growth of n bins: what an output of 1 in each bin gives at each time, [time][bin]. */
export function basis165(times, n, { tau, lag, glows = false }, r = OUTPUT165) {
    const rise = glows ? 0 : lag;
    return times.map((t) => Array.from({ length: n }, (_, j) => on165(t - j * r.bin, tau, rise) - on165(t - (j + 1) * r.bin, tau, rise) + (glows && j === n - 1 ? glow165(t - n * r.bin, tau, lag) : 0)));
}
const times = (B, u) => B.map((row) => { let s = 0; for (let j = 0; j < u.length; j++) s += row[j] * u[j]; return s; });
/** Least squares with no unknown below 0, for a handful of unknowns: every set of them is tried. `weight` multiplies what the unknowns give at each reading, not the reading (a slope). */
export function nnls165(B, y, weight = null) {
    const n = B[0].length, A = Array.from({ length: n }, () => new Float64Array(n)), b = new Float64Array(n); if (n > 6) throw new Error("lplc2Output.nnls165: a handful of unknowns, at most 6");
    for (let i = 0; i < y.length; i++) { const w = weight ? weight[i] : 1, row = B[i]; for (let p = 0; p < n; p++) { const v = w * row[p]; b[p] += v * y[i]; for (let q = 0; q < n; q++) A[p][q] += v * w * row[q]; } }
    let best = new Array(n).fill(0), low = 0;
    for (let set = 1; set < 1 << n; set++) {
        const at = []; for (let p = 0; p < n; p++) if ((set >> p) & 1) at.push(p);
        const M = at.map((p) => [...at.map((q) => A[p][q]), b[p]]), m = at.length; let bad = false;
        for (let c = 0; c < m && !bad; c++) { let k = c; for (let i = c + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[k][c])) k = i; if (!(Math.abs(M[k][c]) > 1e-14)) { bad = true; break; } [M[c], M[k]] = [M[k], M[c]]; for (let i = 0; i < m; i++) if (i !== c) { const f = M[i][c] / M[c][c]; for (let q = c; q <= m; q++) M[i][q] -= f * M[c][q]; } }
        if (bad) continue; const x = M.map((row, i) => row[m] / row[i]); if (x.some((v) => !(v >= 0))) continue;
        let cost = 0; x.forEach((v, i) => { cost -= v * b[at[i]]; }); if (cost < low) { low = cost; best = new Array(n).fill(0); at.forEach((p, i) => { best[p] = x[i]; }); }
    }
    return best;
}
/** The bent scale: 100 stays 100. K Infinity is no bend. */
export const bend165 = (c, K) => (K === Infinity ? c : (c * (100 + K)) / (c + K));
const cost = (a, y) => a.reduce((s, x, i) => s + (x - y[i]) ** 2, 0);
/** One growth's outputs under a bent scale, by Gauss and Newton's steps from the readings unbent (halved until they do not lose). */
export function bent165(B, y, K) {
    const back = y.map((v) => { const x = Math.max(0, Math.min(v, 99.9 + K * 0.99)); return (x * K) / (100 + K - x); }), F = (u) => times(B, u).map((c) => bend165(c, K)); let u = nnls165(B, back), e = cost(F(u), y);
    for (let it = 0; it < 60; it++) {
        const c = times(B, u), slope = c.map((x) => (K * (100 + K)) / (x + K) ** 2), aim = nnls165(B, y.map((v, i) => v - bend165(c[i], K) + slope[i] * c[i]), slope); let step = 1, next = null, ne = e;
        for (let h = 0; h < 12; h++, step /= 2) { const x = u.map((a, j) => a + step * (aim[j] - a)), xe = cost(F(x), y); if (xe < e) { next = x; ne = xe; break; } }
        if (!next) break; const gain = e - ne; u = next; e = ne; if (gain < 1e-12 * (1 + e)) break;
    }
    return u;
}
const peakTimes = (r) => Array.from({ length: Math.round(r.peakTo / r.peakStep) + 1 }, (_, i) => i * r.peakStep);
/** Halving between two values where `f` changes sign; null if it does not. */
function halve(f, a, b, n = 70) { const fa = f(a), fb = f(b); if (!(Number.isFinite(fa) && Number.isFinite(fb)) || fa * fb > 0) return null; for (let i = 0; i < n; i++) { const m = (a + b) / 2, v = f(m); if (v === 0) return m; if (v * fa > 0) a = m; else b = m; } return (a + b) / 2; }
/** What the three growths leave of a store that `use` empties, and the drives behind outputs `q` ([q per growth]): { drives, wholeQ } -- the drives, and the outputs they give end to end. */
export function store165(q, use, r = OUTPUT165) {
    const drives = q.map((g) => { let left = 1; return g.map((x) => { const go = -Math.log(1 - (use * r.bin * x) / left) / (use * r.bin); left -= use * r.bin * x; return go; }); }); let left = 1;
    const wholeQ = drives.flat().map((d) => { const x = (left * (1 - Math.exp(-use * r.bin * d))) / (use * r.bin); left *= Math.exp(-use * r.bin * d); return x; }); return { drives, wholeQ };
}
/** One arm at one decay and lag: { u: [outputs per growth], fit: [traces], miss, whole (the long growth's peak), bent K or store used } or null where nothing brings the whole to 100. `at` are the reading times. */
export function solve165(arm, traces, at, tau, lag, r = OUTPUT165, sure = true) {
    if (!r.arms.includes(arm)) throw new Error(`lplc2Output.solve165: the arms are ${r.arms.join(", ")}, got ${JSON.stringify(arm)}`);
    const how = { tau, lag, glows: arm === "AFTERGLOW" }, B = r.bins.map((n) => basis165(at, n, how, r)), long = basis165(peakTimes(r), NN(r), how, r), peak = (u) => Math.max(...times(long, u)), rest = (u, K = Infinity) => { const fit = B.map((b, g) => times(b, u[g]).map((c) => bend165(c, K))); return { u, fit, miss: D.miss155(fit, traces).miss }; };
    if (arm !== "COMPRESSED") {
        const u = B.map((b, g) => nnls165(b, traces[g])); if (arm !== "TIRING") return { ...rest(u), whole: peak(u.flat()), constant: null };
        const most = 1 / (r.bin * Math.max(...u.map((g) => g.reduce((a, b) => a + b, 0)))), use = halve((k) => peak(store165(u, k, r).wholeQ) - 100, most * 1e-9, most * (1 - 1e-9)); if (use === null) return sure ? null : { ...rest(u), whole: peak(u.flat()), constant: null };
        const s = store165(u, use, r); return { ...rest(u), whole: peak(s.wholeQ), constant: use, drives: s.drives };
    }
    const u = (K) => B.map((b, g) => bent165(b, traces[g], K)), k = halve((x) => peak(u(Math.exp(x)).flat()) - 100, Math.log(1), Math.log(1e5), 44); if (k === null) return null;
    const K = Math.exp(k), v = u(K); return { ...rest(v, K), whole: bend165(peak(v.flat()), K), constant: K };
}
/** An arm's best over the two grids (ties to the smaller lag, then the smaller decay): solve165's with its decay and lag; null if no pair is possible. */
export function best165(arm, traces, at, r = OUTPUT165) {
    let best = null; for (const lag of r.lags) for (const tau of r.taus) { const s = solve165(arm, traces, at, tau, lag, r); if (s && (best === null || s.miss < best.miss)) best = { arm, tau, lag, ...s }; }
    return best;
}
/** The reading times moved by `shiftS` (the fly's traces a pixel earlier are the arm read later, as in Part 155). */
export const readAt165 = (n, shiftS = 0, everyS = D.DECAY155.everyS) => Array.from({ length: n }, (_, i) => i * everyS + shiftS);
/** The raw traces added up at their places in the long growth, and their peak. */
export function sum165(traces, r = OUTPUT165) { const f = firsts(r), sum = traces[0].map((_, k) => traces.reduce((s, t, g) => s + (k >= f[g] ? t[k - f[g]] : 0), 0)), peak = Math.max(...sum); return { sum, peak, atS: sum.indexOf(peak) * r.bin }; }
/** The mean output over each growth, as a share of the largest. */
export function shape165(u) { const m = u.map((g) => g.reduce((a, b) => a + b, 0) / g.length), top = Math.max(...m); return m.map((x) => x / top); }
export const addsUp165 = (whole, r = OUTPUT165) => Math.abs(whole - 100) <= r.near + 1e-9;
export const fits165 = (miss, r = OUTPUT165) => miss <= r.fits + 1e-12;
/** Is an arm admissible, over its three readings ([as they are, earlier, later]; null where not possible)? */
export function word165(three, r = OUTPUT165) { const good = three.map((s) => s !== null && fits165(s.miss, r) && addsUp165(s.whole, r)); return good.every((x) => x === good[0]) ? (good[0] ? "ADMISSIBLE" : "NOT ADMISSIBLE") : "NOT SETTLED"; }
/** The shape over every admissible reading of every arm: { word, low, high } (three each). */
export function agree165(arms, r = OUTPUT165) {
    const all = Object.values(arms).flat().filter((s) => s !== null && fits165(s.miss, r) && addsUp165(s.whole, r)).map((s) => shape165(s.u)); if (!all.length) return { word: "NONE", low: null, high: null };
    const low = [0, 1, 2].map((g) => Math.min(...all.map((s) => s[g]))), high = [0, 1, 2].map((g) => Math.max(...all.map((s) => s[g]))); return { word: low.every((x, g) => high[g] - x <= r.spread + 1e-12) ? "SETTLED" : "OPEN", low, high };
}
/** The model's output over the long growth at one exponent: each cell's 11 bins over its own total, and their mean ([per growth][bin]). */
export function model165(grow, expo, r = OUTPUT165) {
    const n = NN(r), from = grow.hold[1], per = (grow.last - from + 1) / n, mean = new Float64Array(n); if (!Number.isInteger(per)) throw new Error("lplc2Output.model165: the growth is not a whole number of frames a bin");
    for (const s of grow.s) { const b = new Float64Array(n); let all = 0; for (let k = 0; k < n * per; k++) { const y = G.out153(s[from + k], expo); b[Math.floor(k / per)] += y; all += y; } if (!(all > 0)) throw new Error("lplc2Output.model165: a cell does not answer the growing disc"); for (let j = 0; j < n; j++) mean[j] += b[j] / all / grow.s.length; }
    const f = firsts(r); return r.bins.map((c, g) => Array.from(mean.slice(f[g], f[g] + c)));
}
/** The model's 5-to-20 share against the admissible range. */
export function small165(share, agreed, r = OUTPUT165) { if (agreed.word === "NONE") return "NOT READ"; if (share < r.half * agreed.low[0]) return "TOO WEAK ON SMALL DISCS"; return share >= agreed.low[0] - r.widened - 1e-12 && share <= agreed.high[0] + r.widened + 1e-12 ? "IN RANGE" : "OFF"; }
/** The verdict, in the registration's words. run: { superposition: { peak, atS }, arms: { NAME: [now, earlier, later] }, model: [{ expo, bins }] }. */
export function verdict165(run) {
    const f = (x) => x.toFixed(2), fit = (s) => `miss ${f(s.miss)} ${fits165(s.miss) ? "FITS" : "DOES NOT FIT"}`, up = (w) => (addsUp165(w) ? "ADDS UP" : "DOES NOT ADD UP"), arm = (k) => { const s = run.arms[k][0]; return `${k} ${s === null ? "NOT POSSIBLE" : k === "LINEAR" || k === "AFTERGLOW" ? `${fit(s)}, whole ${s.whole.toFixed(0)} % ${up(s.whole)}` : `${fit(s)}${k === "COMPRESSED" ? `, K ${s.constant.toFixed(0)}` : ""}`}`; }, by = (w) => OUTPUT165.arms.filter((k) => word165(run.arms[k]) === w), a = agree165(run.arms), list = (xs) => (xs.length ? xs.join(", ") : "none");
    return `OUTPUT: SUPERPOSITION ${run.superposition.peak.toFixed(0)} % ${up(run.superposition.peak)}; ${OUTPUT165.arms.map(arm).join("; ")}; ADMISSIBLE ${list(by("ADMISSIBLE"))}; NOT SETTLED ${list(by("NOT SETTLED"))}; SHAPE ${a.word}${a.low ? ` ${a.low.map((x, g) => `${f(x)}-${f(a.high[g])}`).join(" : ")}` : ""}; MODEL ${run.model.map((m) => `p ${m.expo} ${small165(shape165(m.bins)[0], a)}`).join(", ")}`;
}
/** A run (brain/lplc2OutputRun.json) in lines. */
export function report165(run) {
    const out = [], f = (x, d = 2) => x.toFixed(d), row = (u) => u.map((g) => g.map((x) => f(x, 0)).join(" ")).join(" | "), sh = (u) => shape165(u).map((x) => f(x)).join(" : ");
    out.push(`PART 165: ${run.checked}`); out.push(`THE TRACES ADDED UP at their places: peak ${f(run.superposition.peak, 1)} % at ${f(run.superposition.atS)} s`);
    for (const k of OUTPUT165.arms) run.arms[k].forEach((s, i) => {
        const when = ["", " (a pixel earlier)", " (a pixel later)"][i]; if (s === null) return void out.push(`${k}${when}: NOT POSSIBLE`);
        out.push(`${k}${when}: decay ${s.tau} s, lag ${s.lag} s${s.constant === null ? "" : k === "COMPRESSED" ? `, K ${f(s.constant, 1)}` : `, the store ${f(100 * s.constant * OUTPUT165.bin * Math.max(...s.u.map((g) => g.reduce((a, b) => a + b, 0))), 0)} % used by the hungriest growth`}, miss ${f(s.miss)}, whole ${f(s.whole, 1)} %; output %/s ${row(s.u)}; shape ${sh(s.u)}${s.drives ? `; the drives' shape ${sh(s.drives)}` : ""}`);
    });
    for (const m of run.model) out.push(`THE MODEL at p ${m.expo}: share of its output in each 5 degrees, % ${m.bins.map((g) => g.map((x) => f(100 * x, 1)).join(" ")).join(" | ")}; shape ${sh(m.bins)}`);
    out.push(`WORDS: ${OUTPUT165.arms.map((k) => `${k} ${word165(run.arms[k])}`).join("; ")}`); out.push(`VERDICT: ${verdict165(run)}`);
    return out;
}
