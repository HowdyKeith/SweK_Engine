// WebGLEngine/brain/lplc2BySpeed.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2BySpeed-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 179 (registered first)
//
// WHAT AN LPLC2 CELL MUST PUT OUT AT EACH SIZE OF A GROWING DISC AND EACH SPEED, with no model of the cell: one curve of size times one number a speed, f(d) g(v), through a leak, a bent reading or a store that empties, fitted to
// Klapoetke et al. 2017's curves at 2.5, 5 and 10 degrees/s of edge speed. The fast peaks and the partial growths are kept back; g is laid beside T5's own rate (Arenz et al. 2017). Everything is in closed form, bin by bin.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as D from "./lplc2Decay.mjs";
import * as L from "./lplc2Linger.mjs";
import * as U from "./lplc2Output.mjs";

/** The registered round: the arms and their grids, the bins of size, the speeds in and out of the fit, the partial growths' bins, the bars, and the widths T5's rate is worked out for. */
export const SPEED179 = Object.freeze({
    arms: Object.freeze(["LEAK", "BEND", "TIRE"]), taus: D.DECAY155.taus, lags: Object.freeze([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]), Ks: Object.freeze([31.6, 56.2, 100, 178, 316, 1000]), us: Object.freeze([0.25, 0.5, 1, 2, 4]),
    from: 5, width: 5, bins: 17, speeds: Object.freeze([2.5, 5, 10]), ref: 10, fast: Object.freeze([50, 100, 200]), parts: Object.freeze([[0, 3], [3, 7], [7, 11], [11, 15]].map(Object.freeze)), whole: 11,
    holds: 5, near: 0.5, factor: 1.5, slope: 0.2, peaks: 10, partials: 7.5, follows: 2, widths: Object.freeze([5, 10, 20]), indicator: 0.35,
});
/** The seconds a bin of size lasts at an edge speed. */
export const dwell179 = (v, r = SPEED179) => r.width / (2 * v);
/** The calcium at `times` for an output of 1 in each of n bins of T seconds: [time][bin], zeros left out by the caller's own order. */
export const basis179 = (times, n, T, tau, lag) => times.map((t) => Array.from({ length: n }, (_, j) => U.on165(t - j * T, tau, lag) - U.on165(t - (j + 1) * T, tau, lag)));
const times = (B, x) => B.map((row) => { let s = 0; for (let j = 0; j < x.length; j++) s += row[j] * x[j]; return s; });
/** The outputs of drives `d` over bins of T seconds: the drives, or in TIRE what a store gives that each empties at `use` times the output. */
export function outputs179(arm, d, T, use) { if (arm !== "TIRE") return d; let left = 1; return d.map((x) => { const keep = Math.exp(-use * T * x), y = (left * (1 - keep)) / (use * T); left *= keep; return y; }); }
/** TIRE's `use` for u: e^-u of the store left after the whole growth at the reference speed. */
export const use179 = (f, u, r = SPEED179) => u / (f.reduce((a, b) => a + b, 0) * dwell179(r.ref, r));
/** A fitted setting's curves: { speed: 17 readings } at the bins' ends. x: { arm, tau, lag, K | u, f, g: { speed } }. */
export function curves179(x, bases, r = SPEED179) {
    const use = x.arm === "TIRE" ? use179(x.f, x.u, r) : 0; return Object.fromEntries(r.speeds.map((v) => { const c = times(bases[v], outputs179(x.arm, x.f.map((a) => a * x.g[v]), dwell179(v, r), use)); return [v, x.arm === "BEND" ? c.map((a) => U.bend165(a, x.K)) : c]; }));
}
/** The bases of the three speeds' curves at one decay and rise. */
export const bases179 = (tau, lag, r = SPEED179) => Object.fromEntries(r.speeds.map((v) => { const T = dwell179(v, r); return [v, basis179(Array.from({ length: r.bins }, (_, i) => (i + 1) * T), r.bins, T, tau, lag)]; }));
export const miss179 = (curves, fly, r = SPEED179) => L.rms167(r.speeds.flatMap((v) => curves[v]), r.speeds.flatMap((v) => fly[v]));
/** The least squares outputs behind one curve through a plain leak with no rise, none below 0 (pooling neighbours): { u, fit }. */
export function pooled179(y, T, tau) {
    const keep = Math.exp(-T / tau), pools = []; y.forEach((v, i) => { const e = keep ** -i; pools.push({ a: v / e, b: 1 / (e * e), n: 1 }); while (pools.length > 1 && pools[pools.length - 1].a / pools[pools.length - 1].b < pools[pools.length - 2].a / pools[pools.length - 2].b) { const p = pools.pop(), q = pools[pools.length - 1]; q.a += p.a; q.b += p.b; q.n += p.n; } });
    const fit = []; for (const p of pools) for (let j = 0; j < p.n; j++) fit.push(Math.max(0, p.a / p.b) * keep ** fit.length); return { fit, u: fit.map((c, i) => Math.max(0, c - (i ? fit[i - 1] * keep : 0)) / (tau * (1 - keep))) };
}
/** THE TABLE: every speed its own outputs, at the decay that misses least: { tau, miss, u: { speed } }; `taus` may be one. */
export function table179(fly, taus = SPEED179.taus, r = SPEED179) { let best = null; for (const tau of taus) { const p = r.speeds.map((v) => pooled179(fly[v], dwell179(v, r), tau)), miss = L.rms167(p.flatMap((q) => q.fit), r.speeds.flatMap((v) => fly[v])); if (!best || miss < best.miss) best = { tau, miss, u: Object.fromEntries(r.speeds.map((v, i) => [v, p[i].u])) }; } return best; }
/** Solve A x = b for a small symmetric positive matrix (Gauss, largest pivot); null if it cannot. */
function solve(A, b) { const n = b.length, M = A.map((row, i) => [...row, b[i]]); for (let c = 0; c < n; c++) { let k = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[k][c])) k = i; if (!(Math.abs(M[k][c]) > 1e-300)) return null; [M[c], M[k]] = [M[k], M[c]]; for (let i = c + 1; i < n; i++) { const q = M[i][c] / M[c][c]; if (q !== 0) for (let j = c; j <= n; j++) M[i][j] -= q * M[c][j]; } } const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x; }
/** f and g at one setting { arm, tau, lag, K | u } by Levenberg and Marquardt's steps on f's roots and g's logarithms, from two starts: the setting with f, g and its miss. */
export function fit179(set, fly, r = SPEED179, bases = bases179(set.tau, set.lag, r)) {
    const y = r.speeds.flatMap((v) => fly[v]), free = r.speeds.filter((v) => v !== r.ref), back = (p) => ({ ...set, f: p.slice(0, r.bins).map((s) => s * s), g: Object.fromEntries(r.speeds.map((v) => [v, v === r.ref ? 1 : Math.exp(p[r.bins + free.indexOf(v)])])) });
    const model = (p) => { const c = curves179(back(p), bases, r); return r.speeds.flatMap((v) => c[v]); }, cost = (m) => m.reduce((s, x, i) => s + (x - y[i]) ** 2, 0), u = pooled179(fly[r.ref], dwell179(r.ref, r), set.tau).u, mean = u.reduce((a, b) => a + b, 0) / r.bins;
    const starts = [[...u.map((x) => Math.sqrt(Math.max(x, 0.05 * mean))), ...free.map((v) => 0.5 * Math.log(v / r.ref))], [...u.map(() => Math.sqrt(mean)), ...free.map(() => 0)]]; let best = null;
    for (const start of starts) {
        let p = start, m = model(p), e = cost(m), damp = 1e-2;
        for (let it = 0; it < 200; it++) {
            const J = p.map((x, j) => { const h = 1e-6 * Math.max(1, Math.abs(x)), q = p.slice(); q[j] += h; const a = model(q); return a.map((v, i) => (v - m[i]) / h); }), A = J.map((a) => J.map((b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; })), b = J.map((a) => a.reduce((s, v, i) => s + v * (y[i] - m[i]), 0)); let gain = 0;
            const most = Math.max(...A.map((row, i) => row[i])); for (let k = 0; k < 12; k++) { const d = solve(A.map((row, i) => row.map((v, j) => (i === j ? v + damp * (v + 1e-6 * most) : v))), b); if (d) { const q = p.map((x, i) => x + d[i]), mq = model(q), eq = cost(mq); if (eq < e) { gain = e - eq; p = q; m = mq; e = eq; damp = Math.max(1e-9, damp / 5); break; } } damp *= 4; }
            if (!(gain > 1e-9 * (1 + e))) break;
        }
        if (!best || e < best.e) best = { e, p };
    }
    const x = back(best.p); return { ...x, miss: miss179(curves179(x, bases, r), fly, r) };
}
/** An arm's settings in the registered order. */
export function settings179(arm, r = SPEED179) { if (!r.arms.includes(arm)) throw new Error(`lplc2BySpeed.settings179: the arms are ${r.arms.join(", ")}, got ${JSON.stringify(arm)}`); const more = arm === "BEND" ? r.Ks.map((K) => ({ K })) : arm === "TIRE" ? r.us.map((u) => ({ u })) : [{}]; return r.taus.flatMap((tau) => r.lags.flatMap((lag) => more.map((m) => ({ arm, tau, lag, ...m })))); }
/** The largest calcium of bins `lo` to `hi` run at speed v with g, from the start to 2 s after the end. */
export function peak179(x, v, g, [lo, hi] = [0, SPEED179.bins], r = SPEED179) {
    const T = dwell179(v, r), n = hi - lo, end = n * T, at = [...Array.from({ length: 20 * n + 1 }, (_, i) => (i * T) / 20), ...Array.from({ length: 200 }, (_, i) => end + (i + 1) / 100)], y = outputs179(x.arm, x.f.slice(lo, hi).map((a) => a * g), T, x.arm === "TIRE" ? use179(x.f, x.u, r) : 0); return Math.max(...times(basis179(at, n, T, x.tau, x.lag), y));
}
const reading = (x, c) => (x.arm === "BEND" ? U.bend165(c, x.K) : c);
/** The peak at speed v in per cent of the one at the reference speed. */
export const fastPeak179 = (x, v, g, r = SPEED179) => (100 * reading(x, peak179(x, v, g, undefined, r))) / reading(x, peak179(x, r.ref, 1, undefined, r));
/** The straight line through log g against log speed: { slope, at(v), word }. */
export function line179(g, r = SPEED179) { const xs = r.speeds.map(Math.log), ys = r.speeds.map((v) => Math.log(g[v])), mx = xs.reduce((a, b) => a + b, 0) / 3, my = ys.reduce((a, b) => a + b, 0) / 3, slope = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0); return { slope, at: (v) => Math.exp(my + slope * (Math.log(v) - mx)), word: slope > r.slope ? "RISES" : slope < -r.slope ? "FALLS" : "FLAT" }; }
/** The g a peak of `pct` needs at speed v, or null where none gives it. */
export function need179(x, v, pct, r = SPEED179) { const f = (l) => fastPeak179(x, v, Math.exp(l), r) - pct; let a = Math.log(1e-3), b = Math.log(1e3); if (f(a) > 0 || f(b) < 0) return null; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return Math.exp((a + b) / 2); }
/** The partial growths' traces, every 0.25 s for 6 s, in per cent of the peak to a growth from 5 to 60 degrees. */
export function partials179(x, r = SPEED179) {
    const T = dwell179(r.ref, r), top = peak179(x, r.ref, 1, [0, r.whole], r), at = Array.from({ length: Math.round(D.DECAY155.upToS / D.DECAY155.everyS) + 1 }, (_, i) => i * D.DECAY155.everyS), use = x.arm === "TIRE" ? use179(x.f, x.u, r) : 0;
    return r.parts.map(([lo, hi]) => times(basis179(at, hi - lo, T, x.tau, x.lag), outputs179(x.arm, x.f.slice(lo, hi), T, use)).map((c) => reading(x, (100 * c) / top)));
}
/** T5's rate at an edge speed for an answer lasting `w` degrees: Figure 3G's peak (straight between its speeds on two logarithms, its first below them) over what the indicator makes of that long an answer. */
export function rate179(t5, v, w, r = SPEED179) { const s = t5.speeds, c = t5.control; let A = c[0]; if (v > s[0]) { const i = Math.min(s.length - 1, s.findIndex((q) => q >= v)), k = Math.log(v / s[i - 1]) / Math.log(s[i] / s[i - 1]); if (!(v <= s[s.length - 1])) throw new Error(`lplc2BySpeed.rate179: no reading at ${v}`); A = c[i - 1] * (c[i] / c[i - 1]) ** k; } return A / (1 - Math.exp(-w / (r.indicator * v))); }
/** g over all speeds against T5's rate: the least factor between them over the widths: { w, factor }, factor null where a peak was impossible. */
export function beside179(g, t5, r = SPEED179) { if (Object.values(g).some((x) => x === null)) return { w: null, factor: null }; return r.widths.map((w) => { const q = Object.entries(g).map(([v, x]) => x / rate179(t5, Number(v), w, r)); return { w, factor: Math.max(...q) / Math.min(...q) }; }).reduce((a, b) => (b.factor < a.factor ? b : a)); }
/** Everything asked of an arm's best setting: `rows` all its settings { miss, g }. data: { curves, peaks: { speed: pct }, traces, t5 }. */
export function read179(x, rows, data, r = SPEED179) {
    const close = rows.filter((q) => q.miss <= x.miss + r.near), range = Object.fromEntries(r.speeds.filter((v) => v !== r.ref).map((v) => { const g = close.map((q) => q.g[v]); return [v, [Math.min(...g), Math.max(...g)]]; })), line = line179(x.g, r), fast = r.fast.map((v) => fastPeak179(x, v, line.at(v), r)), need = Object.fromEntries(r.fast.map((v) => [v, need179(x, v, data.peaks[v], r)])), partials = partials179(x, r);
    return { x, close: close.length, range, slope: line.slope, fast, fastMiss: L.rms167(fast, r.fast.map((v) => data.peaks[v])), need, partials, partialMiss: D.miss155(partials, data.traces), t5: beside179({ ...x.g, ...need }, data.t5, r) };
}
export function words179(a, r = SPEED179) {
    return { product: a.x.miss <= r.holds ? "HOLDS" : "FAILS", g: Object.values(a.range).every(([lo, hi]) => hi / lo <= r.factor) ? "SETTLED" : "OPEN", slope: a.slope > r.slope ? "RISES" : a.slope < -r.slope ? "FALLS" : "FLAT", fast: a.fastMiss <= r.peaks ? "FORETOLD" : "NOT FORETOLD", partials: a.partialMiss.miss <= r.partials ? "FORETOLD" : "NOT FORETOLD", t5: a.t5.factor !== null && a.t5.factor <= r.follows ? "FOLLOWS T5" : "DOES NOT FOLLOW T5" };
}
export const stands179 = (a) => { const w = words179(a); return w.product === "HOLDS" && w.fast === "FORETOLD" && w.partials === "FORETOLD"; };
export const best179 = (arms) => Object.keys(arms).reduce((a, k) => (arms[k].x.miss < arms[a].x.miss ? k : a));
const f2 = (x) => x.toFixed(2), sig = (x) => String(Number(x.toPrecision(3))), setting = (x) => `decay ${x.tau} s, rise ${x.lag} s${x.K ? `, K ${x.K}` : ""}${x.u ? `, u ${x.u}` : ""}`, t5s = (a) => (a.t5.factor === null ? "no output gives a fast peak" : `factor ${f2(a.t5.factor)} at ${a.t5.w} degrees`);
/** The verdict, in the registration's words. run: { table, arms }. */
export function verdict179(run) {
    const at = best179(run.arms); return `BY SPEED: TABLE ${f2(run.table.miss)}; ${Object.entries(run.arms).map(([k, a]) => { const w = words179(a); return `${k} ${f2(a.x.miss)} ${w.product}; g at 2.5, 5: ${sig(a.x.g[2.5])}, ${sig(a.x.g[5])} ${w.g}; slope ${f2(a.slope)} ${w.slope}; FAST ${f2(a.fastMiss)} ${w.fast}; PARTIALS ${f2(a.partialMiss.miss)} ${w.partials}; ${w.t5} (${t5s(a)})`; }).join("; ")}; BEST ${at} ${stands179(run.arms[at]) ? "STANDS" : "DOES NOT STAND"}`;
}
/** A run (brain/lplc2BySpeedRun.json) in lines. */
export function report179(run, data) {
    const r = SPEED179, list = (xs, d = 0) => xs.map((x) => (x === null ? "none" : x.toFixed(d))).join(", "), out = [`PART 179: ${run.settings} settings; ${run.checked}`, `THE TABLE: decay ${run.table.tau} s, miss ${f2(run.table.miss)}; outputs a second at ${r.speeds.map((v) => `${v}: ${list(run.table.u[v])}`).join("; ")}`];
    for (const [k, a] of Object.entries(run.arms)) {
        const w = words179(a), b = curves179(a.x, bases179(a.x.tau, a.x.lag)); out.push(`${k}: ${setting(a.x)}: miss ${f2(a.x.miss)} ${w.product} (by speed ${r.speeds.map((v) => f2(L.rms167(b[v], data.curves[v]))).join(", ")}); f ${list(a.x.f)}`);
        out.push(`  g at 2.5 ${sig(a.x.g[2.5])} (${a.range[2.5].map(sig).join(" to ")}), at 5 ${sig(a.x.g[5])} (${a.range[5].map(sig).join(" to ")}) over ${a.close} settings ${w.g}; slope ${f2(a.slope)} ${w.slope}; g the fast peaks need ${r.fast.map((v) => `${v}: ${a.need[v] === null ? "none" : sig(a.need[v])}`).join(", ")}; T5's rate over the one at 10 ${r.widths.map((q) => `for ${q}: ${[...r.speeds, ...r.fast].map((v) => f2(rate179(data.t5, v, q) / rate179(data.t5, r.ref, q))).join(", ")}`).join("; ")}; ${w.t5}, ${t5s(a)}`);
        for (const v of r.speeds) out.push(`  at ${v} deg/s: ${list(b[v])} against ${list(data.curves[v])}`);
        out.push(`  fast peaks ${list(a.fast)} against ${list(r.fast.map((v) => data.peaks[v]))}, miss ${f2(a.fastMiss)} ${w.fast}; partial peaks ${list(a.partials.map((t) => Math.max(...t)))} against ${list(data.traces.map((t) => Math.max(...t)))}, miss ${f2(a.partialMiss.miss)} (${list(a.partialMiss.each, 1)}) ${w.partials}`);
    }
    out.push(`VERDICT: ${verdict179(run)}`); return out;
}
