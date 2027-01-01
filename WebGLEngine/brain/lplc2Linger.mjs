// WebGLEngine/brain/lplc2Linger.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Linger-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 167 (registered first)
//
// TWO QUESTIONS. Which of Part 165's ways from an LPLC2 cell's output to its recording (brain/lplc2Output.mjs) foretells the whole growth's own trace, which none was fitted to? And does the model's cell fit the fly's
// partial growths if its output lingers: rises at once, and falls no faster than a lag? The cells, stimuli, calcium and score are Parts 151's, 153's and 155's; a lingering course is handed to them as a course whose
// "sums" are already outputs (exponent 1). Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as U from "./lplc2Output.mjs";

/** The registered round: the lags, the exponents and decays (Part 155's), the bar for a foretold trace, what a clear lead and a help are. */
export const LINGER167 = Object.freeze({ lags: Object.freeze(Array.from({ length: 21 }, (_, i) => i / 10)), expos: D.DECAY155.expos, taus: D.DECAY155.taus, foretold: 7.5, lead: 1, helps: 1 });
/** The whole growth's trace off the figure, refused unless it is the registered one at the registered times: { pct, pixelS }. */
export function whole167(fig, d = D.DECAY155) {
    const g = fig.growths, n = Math.round(d.upToS / d.everyS) + 1; if (g.length !== 1 || g[0].growth !== "5 to 60") throw new Error(`lplc2Linger.whole167: the figure's growths are ${g.map((x) => x.growth).join(", ")}`);
    if (g[0].pct.length !== n || fig.tS.length !== n || fig.tS.some((t, i) => Math.abs(t - i * d.everyS) > 1e-9)) throw new Error("lplc2Linger.whole167: the figure's times are not the registered ones");
    return { pct: g[0].pct, pixelS: fig.read.secondsPerPixel };
}
export const rms167 = (a, b) => { if (a.length !== b.length) throw new Error("lplc2Linger.rms167: two lengths"); return Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0) / a.length); };
/** What one of Part 165's fitted arms says of the whole growth, at the times asked for. */
export function foretell167(s, at, r = U.OUTPUT165) {
    const n = r.bins.reduce((a, b) => a + b, 0), B = U.basis165(at, n, { tau: s.tau, lag: s.lag, glows: s.arm === "AFTERGLOW" }, r), u = s.arm === "TIRING" ? U.store165(s.u, s.constant, r).wholeQ : s.u.flat();
    return B.map((row) => { let c = 0; for (let j = 0; j < n; j++) c += row[j] * u[j]; return U.bend165(c, s.arm === "COMPRESSED" ? s.constant : Infinity); });
}
/** A miss at three timings, in a word. */
export function word167(misses, r = LINGER167) {
    if (misses.length !== 3 || !misses.every(Number.isFinite)) throw new Error("lplc2Linger.word167: three misses"); const w = misses.map((m) => (m <= r.foretold + 1e-12 ? "FORETOLD" : "NOT FORETOLD"));
    return w.every((x) => x === w[0]) ? w[0] : "NOT SETTLED";
}
/** The arm nearest the trace as it is, or that none leads clearly. `arms` { NAME: [three misses] }. */
export function first167(arms, r = LINGER167) { const by = Object.entries(arms).sort((a, b) => a[1][0] - b[1][0]); return by[1][1][0] - by[0][1][0] < r.lead ? "NO CLEAR LEAD" : by[0][0]; }
/** An output that follows y at once when it rises and falls no faster than `lag`; frames layer 1 gave no maps for are skipped, as the calcium skips them. */
export function linger167(y, has, lag, dt = P.POP.step) {
    if (!(lag >= 0)) throw new Error(`lplc2Linger.linger167: a lag of 0 or more, got ${lag}`); if (lag === 0) return y; const a = Math.exp(-dt / lag), out = new Float64Array(y.length); let v = 0;
    for (let k = 0; k < y.length; k++) if (has[k]) { v *= a; if (y[k] > v) v = y[k]; out[k] = v; }
    return out;
}
/** A kept course whose sums are the cells' lingering outputs at one exponent, to be read at the exponent 1. */
export function course167(course, expo, lag, dt = P.POP.step) {
    return { ...course, s: course.s.map((s) => { const y = new Float64Array(course.n); for (let k = 0; k < course.n; k++) if (course.has[k]) y[k] = G.out153(s[k], expo); return linger167(y, course.has, lag, dt); }) };
}
/** One exponent's misses at every lag and decay, in that order: [{ expo, lag, tau, miss }]. */
export const scan167 = (grow, growths, fly, expo, { r = LINGER167, d = D.DECAY155, dt = P.POP.step } = {}) => r.lags.flatMap((lag) => D.scan155(course167(grow, expo, lag, dt), growths.map((c) => course167(c, expo, lag, dt)), fly, 1, { d: { ...d, taus: r.taus, rises: [0] }, dt }).map(({ tau, miss }) => ({ expo, lag, tau, miss })));
/** The two arms' best rows, each beside its best with no lag. */
export function arms167(rows) {
    const least = (xs) => { if (!xs.length) throw new Error("lplc2Linger.arms167: an arm with no rows"); return xs.reduce((a, x) => (x.miss < a.miss ? x : a), xs[0]); }, two = (xs) => ({ best: least(xs), without: least(xs.filter((x) => x.lag === 0)) });
    return { one: two(rows.filter((x) => x.expo === 2)), two: two(rows) };
}
/** Which of a best row's constants sit at an end of their grid (a lag of 0 is no edge, nor is the exponent 2 the model has). */
export function edges167(x, r = LINGER167) { const end = (v, xs) => v === xs[0] || v === xs[xs.length - 1]; return [...(x.expo === r.expos[0] ? ["exponent"] : []), ...(x.lag === r.lags[r.lags.length - 1] ? ["lag"] : []), ...(end(x.tau, r.taus) ? ["decay"] : [])]; }
export const helps167 = (best, without, r = LINGER167) => (without.miss - best.miss > r.helps ? "HELPS" : "DOES NOT HELP");
/** The model's whole growth in per cent of each cell's own peak, at the sampled times. `grow` is a lingering course that runs on for 6 s. */
export const model167 = (grow, tau, shiftS = 0, d = D.DECAY155, dt = P.POP.step) => D.traces155(grow, [grow], { expo: 1, tau, rise: 0 }, { shiftS, d, dt })[0];
/** The verdict, in the registration's words. run: { arms: { NAME: [three misses] }, one, two: { expo, lag, tau, misses, without: row, whole: [three], silence, fed: { word }, notFed: { word }, circles } }. */
export function verdict167(run) {
    const f = (x) => x.toFixed(2), both = (g) => `${g(run.one)} | ${g(run.two)}`, fit = (x, p) => { const e = edges167(x); return `${p ? `p ${x.expo}, ` : ""}lag ${x.lag}, decay ${x.tau} s ${D.word155(x.misses)} (miss ${f(x.misses[0])}, ${f(x.without.miss)} without)${e.length ? `, AT THE EDGE: ${e.join(" and ")}` : ""}`; };
    return `LINGER: ARMS ${U.OUTPUT165.arms.map((k) => `${k} ${word167(run.arms[k])} (${f(run.arms[k][0])})`).join(", ")}, FIRST ${first167(run.arms)}; MODEL ONE ${fit(run.one, false)}; TWO ${fit(run.two, true)}; LINGERING ${both((x) => helps167({ miss: x.misses[0] }, x.without))}; WHOLE ${both((x) => `${word167(x.whole)} (${f(x.whole[0])})`)}; SILENCE ${both((x) => x.silence)}; TIMING FED ${both((x) => x.fed.word)}, NOT FED ${both((x) => x.notFed.word)}; CIRCLES ${both((x) => x.circles)}`;
}
/** A run (brain/lplc2LingerRun.json) in lines, beside the fly's whole trace. */
export function report167(run, whole) {
    const out = [], f = (x, d = 2) => x.toFixed(d), list = (xs, d = 2) => xs.map((x) => f(x, d)).join(", "), peak = (t) => { const top = Math.max(...t); return `${f(top, 1)} % at ${f(t.indexOf(top) * D.DECAY155.everyS)} s`; };
    out.push(`PART 167: ${run.counted} cells, ${run.rows.length} settings; ${run.checked}`); out.push(`THE FLY'S whole growth: peak ${peak(whole.pct)}; ${list(whole.pct, 0)}`);
    for (const k of U.OUTPUT165.arms) out.push(`${k}: miss ${list(run.arms[k])} (as it is, earlier, later); peak ${peak(run.traces[k])}; ${list(run.traces[k], 0)}`);
    for (const [name, x] of [["ONE", run.one], ["TWO", run.two]]) {
        out.push(`${name}: p ${x.expo}, lag ${x.lag} s, decay ${x.tau} s: miss ${list(x.misses)}; by growth ${list(x.each)}; without a lag p ${x.without.expo}, ${x.without.tau} s, ${f(x.without.miss)}; partial peaks ${x.traces.map(peak).join("; ")}`);
        out.push(`  held out: whole ${list(x.whole)}, peak ${peak(x.wholeTrace)}; ${list(x.wholeTrace, 0)}`);
        out.push(`  silent ${O.SILENT151.map((s) => `${s} ${f(x.silent[s])}`).join(", ")}; looms fed ${list(x.fed.times.map((t) => 1000 * t), 1)} ms (miss ${f(1000 * x.fed.miss)} against ${f(1000 * x.fed.without)}), not fed ${list(x.notFed.times.map((t) => 1000 * t), 1)} ms (${f(1000 * x.notFed.miss)}); circles ${x.circlesPct.map((c) => c.toFixed(3)).join(", ")} %`);
    }
    for (const p of [...new Set(run.rows.map((x) => x.expo))]) { const mine = run.rows.filter((x) => x.expo === p), a = mine.reduce((m, x) => (x.miss < m.miss ? x : m)), b = mine.filter((x) => x.lag === 0).reduce((m, x) => (x.miss < m.miss ? x : m)); out.push(`  p ${p}: best ${f(a.miss)} at lag ${a.lag}, decay ${a.tau}; without a lag ${f(b.miss)}`); }
    out.push(`VERDICT: ${verdict167(run)}`); return out;
}
