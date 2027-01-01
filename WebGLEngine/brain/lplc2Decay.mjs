// WebGLEngine/brain/lplc2Decay.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Decay-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 155 (registered first)
//
// THE OUTPUT'S EXPONENT AND THE CALCIUM'S DECAY, FITTED TOGETHER TO THE FOUR PARTIAL GROWTHS' WHOLE TIME COURSES (brain/klapoetke2017FigED4g.json, Klapoetke et al. 2017's Extended Data Figure 4,
// panel g). Part 154 left the exponent at the edge of its grid and never fitted the decay. The cells, their sums and the stimuli are Part 151's and Part 153's (brain/lplc2Onset.mjs,
// brain/lplc2Growth.mjs): a stimulus is walked once and every exponent and calcium is read off the kept sums. The scan steps the calcium itself, with calcium151's two factors worked out once
// instead of at every frame; the numbers are calcium151's bit for bit (gated).
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as G from "./lplc2Growth.mjs";

const tenths = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => (a + i) / 10);
/** The registered round: the three grids (the registered decay 1.87 among the tenths), the bar, the sampling and how far the fly's traces are moved. */
export const DECAY155 = Object.freeze({
    expos: Object.freeze([0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1, 1.5, 2]),
    taus: Object.freeze([...tenths(5, 30), 1.87].sort((a, b) => a - b)), rises: Object.freeze([0, ...tenths(1, 8)]),
    now: Object.freeze({ expo: 2, tau: 1.87, rise: 0 }), fits: 5, upToS: 6, everyS: 0.25, spareS: 0.15,
});
/** A growth as Part 151 runs it, with the disc kept until 6 s after it starts to grow (and a little over, for the traces moved one pixel). */
export function stimulus155(name, d = DECAY155) {
    const s = O.STIMULI151[name], grows = s ? Math.abs(s.to - s.from) / (2 * O.ONSET151.edgeSpeed) : 0;
    return O.stimulus151(name, { afterS: d.upToS - grows + d.spareS });
}
/** The fly's four traces, in Part 151's order, each at the registered times; refuses a file with other growths or times. Returns { traces, pixelS }. */
export function fly155(fig, d = DECAY155) {
    const names = fig.growths.map((g) => g.growth), want = Math.round(d.upToS / d.everyS) + 1;
    if (names.join() !== O.STEPS151.join()) throw new Error(`lplc2Decay.fly155: the figure's growths are ${names.join(", ")}`);
    if (fig.tS.length !== want || fig.tS.some((t, i) => Math.abs(t - i * d.everyS) > 1e-9) || fig.growths.some((g) => g.pct.length !== want)) throw new Error("lplc2Decay.fly155: the figure's times are not the registered ones");
    return { traces: fig.growths.map((g) => g.pct), pixelS: fig.read.secondsPerPixel };
}
/** The frames a course is read at: every 0.25 s from the frame the growth starts on, moved by `shiftS`. */
export function samples155(course, shiftS = 0, d = DECAY155) {
    const from = course.hold[1] - 1, out = Array.from({ length: Math.round(d.upToS / d.everyS) + 1 }, (_, i) => from + Math.round((i * d.everyS + shiftS) / P.POP.step));
    if (out[0] < 0 || out[out.length - 1] >= course.n) throw new Error(`lplc2Decay.samples155: frame ${out[out.length - 1]} of a course of ${course.n}`);
    return out;
}
/** A cell's output frame by frame at one exponent: its kept sums through Part 153's out153. Frames layer 1 gave no maps for keep 0 and are skipped by the calcium. */
const outputs = (course, i, expo) => { const s = course.s[i], y = new Float64Array(course.n); for (let k = 0; k < course.n; k++) if (course.has[k]) y[k] = G.out153(s[k], expo); return y; };
/** calcium151's low-pass over a whole course, its factor worked out once. */
const risen = (y, has, rise, dt) => { if (!(rise > 0)) return y; const a = 1 - Math.exp(-dt / rise), out = new Float64Array(y.length); let v = 0; for (let k = 0; k < y.length; k++) if (has[k]) { v = v + (y[k] - v) * a; out[k] = v; } return out; };
/** calcium151's leak over a whole course: the calcium at the frames asked for, and its largest from the growth's start on. */
function leak(y, has, tau, dt, moveFrom, at, out) {
    const a = Math.exp(-dt / tau); let c = 0, top = 0, q = 0;
    for (let k = 0; k < y.length; k++) {
        if (has[k]) { c = c * a + y[k] * dt; if (k >= moveFrom && c > top) top = c; }
        if (at && q < at.length && k === at[q]) out[q++] = c;
    }
    return top;
}
/** The model's traces at one setting: per growth, the mean over cells of the calcium as a per cent of that cell's own peak to the growing disc, at the sampled times. */
export function traces155(grow, growths, { expo, tau, rise }, { shiftS = 0, d = DECAY155, dt = P.POP.step } = {}) {
    const N = grow.s.length, tops = grow.s.map((_, i) => leak(risen(outputs(grow, i, expo), grow.has, rise, dt), grow.has, tau, dt, grow.hold[1], null, null));
    const silent = tops.filter((x) => !(x > 0)).length; if (silent) throw new Error(`lplc2Decay.traces155: ${silent} of ${N} cells do not answer the growing disc`);
    return growths.map((c) => {
        const at = samples155(c, shiftS, d), sum = new Float64Array(at.length), one = new Float64Array(at.length);
        for (let i = 0; i < N; i++) { leak(risen(outputs(c, i, expo), c.has, rise, dt), c.has, tau, dt, c.hold[1], at, one); for (let q = 0; q < at.length; q++) sum[q] += (100 * one[q]) / tops[i]; }
        return Array.from(sum, (x) => x / N);
    });
}
/** The score: the root-mean-square miss over every reading of every growth, and each growth's own. */
export function miss155(model, fly) {
    if (model.length !== fly.length || model.some((m, i) => m.length !== fly[i].length)) throw new Error("lplc2Decay.miss155: the model's traces and the fly's are not the same shape");
    const sq = model.map((m, i) => m.reduce((s, x, q) => s + (x - fly[i][q]) ** 2, 0)), n = model.reduce((s, m) => s + m.length, 0);
    return { miss: Math.sqrt(sq.reduce((a, b) => a + b, 0) / n), each: sq.map((s, i) => Math.sqrt(s / model[i].length)) };
}
/** Every setting of one exponent, in the registered order (rise, then decay): [{ expo, tau, rise, miss }]. The outputs and each rise's low-pass are worked out once. */
export function scan155(grow, growths, fly, expo, { d = DECAY155, dt = P.POP.step } = {}) {
    const N = grow.s.length, ats = growths.map((c) => samples155(c, 0, d)), yg = grow.s.map((_, i) => outputs(grow, i, expo)), ys = growths.map((c) => c.s.map((_, i) => outputs(c, i, expo))), rows = [];
    for (const rise of d.rises) {
        const rg = yg.map((y) => risen(y, grow.has, rise, dt)), rs = growths.map((c, g) => ys[g].map((y) => risen(y, c.has, rise, dt)));
        for (const tau of d.taus) {
            const tops = rg.map((y) => leak(y, grow.has, tau, dt, grow.hold[1], null, null)), bad = tops.filter((x) => !(x > 0)).length;
            if (bad) throw new Error(`lplc2Decay.scan155: ${bad} of ${N} cells do not answer the growing disc at p ${expo}`);
            const model = growths.map((c, g) => { const sum = new Float64Array(ats[g].length), one = new Float64Array(ats[g].length); for (let i = 0; i < N; i++) { leak(rs[g][i], c.has, tau, dt, c.hold[1], ats[g], one); for (let q = 0; q < one.length; q++) sum[q] += (100 * one[q]) / tops[i]; } return Array.from(sum, (x) => x / N); });
            rows.push({ expo, tau, rise, miss: miss155(model, fly).miss });
        }
    }
    return rows;
}
const least = (rows) => { if (!rows.length) throw new Error("lplc2Decay.arms155: an arm with no rows"); return rows.reduce((a, r) => (r.miss < a.miss ? r : a), rows[0]); };
/** The arms' best rows: the model as it stands, each constant alone, the registered two, and three. */
export function arms155(rows, d = DECAY155) {
    const n = d.now;
    return { stands: least(rows.filter((r) => r.expo === n.expo && r.tau === n.tau && r.rise === 0)), expo: least(rows.filter((r) => r.tau === n.tau && r.rise === 0)), tau: least(rows.filter((r) => r.expo === n.expo && r.rise === 0)),
        two: least(rows.filter((r) => r.rise === 0)), three: least(rows) };
}
/** Which of a best row's constants sit at an end of their grid (a rise of 0 is no edge: a calcium has no less). */
export function edges155(row, d = DECAY155) {
    const end = (x, xs) => x === xs[0] || x === xs[xs.length - 1], out = [];
    if (end(row.expo, d.expos)) out.push("exponent"); if (end(row.tau, d.taus)) out.push("decay"); if (row.rise === d.rises[d.rises.length - 1]) out.push("rise");
    return out;
}
/** An arm's word: FITS or DOES NOT FIT at the bar, or NOT SETTLED when moving the fly's traces a pixel either way changes it. `misses` is [as they are, earlier, later]. */
export function word155(misses, d = DECAY155) {
    if (misses.length !== 3 || !misses.every(Number.isFinite)) throw new Error("lplc2Decay.word155: three misses");
    const w = misses.map((m) => (m <= d.fits + 1e-12 ? "FITS" : "DOES NOT FIT")); return w.every((x) => x === w[0]) ? w[0] : "NOT SETTLED";
}
const said = (r) => `p ${r.expo}, decay ${r.tau} s${r.rise ? `, rise ${r.rise} s` : ""}`, edge = (r) => { const e = edges155(r); return e.length ? `, AT THE EDGE: ${e.join(" and ")}` : ""; };
/** The verdict, in the registration's words; `two` and `three` are { row fields, misses, silence, timing, circles }. */
export function verdict155({ two, three }) {
    const arm = (a) => `${said(a)} ${word155(a.misses)} (miss ${a.misses[0].toFixed(2)})${edge(a)}`;
    return `TRACES: TWO CONSTANTS ${arm(two)}; THREE ${arm(three)}; SILENCE ${two.silence} | ${three.silence}; TIMING ${two.timing} | ${three.timing}; CIRCLES ${two.circles} | ${three.circles}`;
}
/** A run (brain/lplc2DecayRun.json) in lines. */
export function report155(run, fly) {
    const out = [], f = (x) => x.toFixed(2), a = arms155(run.rows), peak = (t) => { const top = Math.max(...t); return `${f(top)} at ${f(t.indexOf(top) * DECAY155.everyS)} s`; };
    out.push(`PART 155: ${run.counted} cells, ${run.rows.length} settings against ${fly.traces.length * fly.traces[0].length} readings of the fly's traces; ${run.checked}`);
    for (const [name, r] of [["AS IT STANDS", a.stands], ["THE EXPONENT ALONE", a.expo], ["THE DECAY ALONE", a.tau], ["TWO CONSTANTS", a.two], ["THREE", a.three]]) out.push(`  ${name}: ${said(r)}, miss ${f(r.miss)}${name === "AS IT STANDS" ? "" : edge(r)}`);
    out.push(`THE FLY'S peaks: ${O.STEPS151.map((s, i) => `${s} ${peak(fly.traces[i])}`).join("; ")}`);
    for (const [name, h] of [["TWO CONSTANTS", run.two], ["THREE", run.three]]) {
        out.push(`${name}: miss ${f(h.misses[0])}, with the fly's traces a pixel earlier ${f(h.misses[1])}, later ${f(h.misses[2])}; by growth ${h.each.map(f).join(", ")}; peaks ${h.traces.map(peak).join("; ")}`);
        out.push(`  held out: silent stimuli ${O.SILENT151.map((s) => `${s} ${f(h.silent[s])}`).join(", ")} (${h.silence}); looms miss by ${f(1000 * h.timingMiss)} ms against ${f(1000 * h.timingWithout)} (${h.timing}); circles ${h.circlesPct.map((x) => x.toFixed(3)).join(", ")} % (${h.circles})`);
    }
    out.push(`VERDICT: ${verdict155(run)}`);
    return out;
}
