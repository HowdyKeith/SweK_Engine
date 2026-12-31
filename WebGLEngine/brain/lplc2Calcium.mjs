// WebGLEngine/brain/lplc2Calcium.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Calcium-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 157 (registered first)
//
// LPLC2'S CALCIUM APART FROM ITS OUTPUT. Part 156 fitted the fly's calcium with a nearly on/off exponent and lost the slowest loom when the Giant Fiber heard the same exponent. Here the output stays
// the rectified sum squared and only the calcium is compressed: by Part 156's power, or by a saturation, out / (out + half), with each cell's half a fixed part of its own largest answer to the growing
// disc. Part 151's two responses to things that appear are then fitted to the held discs' circles again. The cells, stimuli and sums are Parts 151's and 153's; every stimulus is walked once a strength.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as G from "./lplc2Growth.mjs";
import * as D from "./lplc2Decay.mjs";

/** The registered round: the power's constants (Part 156's), the saturation's grids, the search over the response's strength, the band's decays and the bars. */
export const CALCIUM157 = Object.freeze({
    power: Object.freeze({ kind: "power", expo: 0.1, tau: 1.6 }), fs: Object.freeze(Array.from({ length: 17 }, (_, j) => 10 ** (-j / 4))), taus: D.DECAY155.taus,
    gs: Object.freeze(Array.from({ length: 23 }, (_, i) => 10 ** ((i - 20) / 2))), between: 3, passes: 2, bandPasses: 1, bandTaus: Object.freeze([1.323, 2.234]), growthsWorse: 1.0,
});
/** Each cell's largest sum over a course (the growing disc's, with no response to things that appear): what the saturation's half is a part of. */
export const tops157 = (grow) => grow.s.map((s) => { let top = 0; for (let k = 0; k < grow.n; k++) if (grow.has[k] && s[k] > top) top = s[k]; return top; });
/** A cell's calcium drive as a function of its sum: { kind: "power", expo } | { kind: "saturation", f } | { kind: "square" } (the output itself, for the check against Part 151). */
export function drive157(c, top) {
    if (c.kind === "power") return (s) => G.out153(s, c.expo);
    if (c.kind === "square") return (s) => G.out153(s, 2);
    if (c.kind !== "saturation") throw new Error(`lplc2Calcium.drive157: no compression named ${JSON.stringify(c.kind)}`);
    if (!(c.f > 0 && top > 0)) throw new Error("lplc2Calcium.drive157: a saturation needs a part above 0 of an answer above 0");
    const half = (c.f * top) ** 2; return (s) => (s > 0 ? (s * s) / (s * s + half) : 0);
}
const driven = (course, i, f) => { const s = course.s[i], y = new Float64Array(course.n); for (let k = 0; k < course.n; k++) if (course.has[k]) y[k] = f(s[k]); return y; };
/** calcium151's decay over one cell's drive: its largest while the shape is held, its largest from the motion's start on, and its value at the frames asked for. */
function leak(course, y, tau, at, dt) {
    const a = Math.exp(-dt / tau), out = at ? new Float64Array(at.length) : null; let c = 0, hold = 0, move = 0, q = 0;
    for (let k = 0; k < y.length; k++) {
        if (course.has[k]) { c = c * a + y[k] * dt; if (k < course.hold[1]) { if (c > hold) hold = c; } else if (c > move) move = c; }
        if (at && q < at.length && k === at[q]) out[q++] = c;
    }
    return { hold, move, out };
}
const peaks = (course, c, tops, dt) => tops.map((top, i) => leak(course, driven(course, i, drive157(c, top)), c.tau, null, dt));
/** Every cell's peak to the growing disc, or a refusal if one gives none (every percentage is of it). */
export function grow157(grow, c, tops, { dt = P.POP.step } = {}) {
    const m = peaks(grow, c, tops, dt).map((o) => o.move), none = m.filter((x) => !(x > 0)).length; if (none) throw new Error(`lplc2Calcium.grow157: ${none} of ${m.length} cells do not answer the growing disc`); return m;
}
/** The held discs' circles, and the silent stimuli, each the mean over cells of a peak as a per cent of that cell's own to the growing disc. */
export const circles157 = (steps, growMove, c, tops, { dt = P.POP.step } = {}) => steps.map((s) => O.percent151(peaks(s, c, tops, dt).map((o) => o.hold), growMove));
export const silent157 = (courses, growMove, c, tops, { dt = P.POP.step } = {}) => Object.fromEntries(O.SILENT151.map((s, i) => [s, O.percent151(peaks(courses[i], c, tops, dt).map((o) => o.move), growMove)]));
/** The growths' traces at Part 155's times, as traces155 gives them for a power. */
export function traces157(growths, growMove, c, tops, { shiftS = 0, dt = P.POP.step } = {}) {
    return growths.map((g) => { const at = D.samples155(g, shiftS), sum = new Float64Array(at.length); tops.forEach((top, i) => { const o = leak(g, driven(g, i, drive157(c, top)), c.tau, at, dt).out; for (let q = 0; q < at.length; q++) sum[q] += (100 * o[q]) / growMove[i]; }); return Array.from(sum, (x) => x / tops.length); });
}
/** The saturation's fit for one part f: every decay's miss over the hundred readings. */
export function scan157(grow, growths, fly, f, { taus = CALCIUM157.taus, dt = P.POP.step } = {}) {
    const tops = tops157(grow), yg = tops.map((t, i) => driven(grow, i, drive157({ kind: "saturation", f }, t))), ys = growths.map((g) => tops.map((t, i) => driven(g, i, drive157({ kind: "saturation", f }, t)))), ats = growths.map((g) => D.samples155(g));
    return taus.map((tau) => {
        const m = yg.map((y) => leak(grow, y, tau, null, dt).move); if (!m.every((x) => x > 0)) throw new Error(`lplc2Calcium.scan157: a cell does not answer the growing disc at f ${f}`);
        const model = growths.map((g, j) => { const sum = new Float64Array(ats[j].length); ys[j].forEach((y, i) => { const o = leak(g, y, tau, ats[j], dt).out; for (let q = 0; q < o.length; q++) sum[q] += (100 * o[q]) / m[i]; }); return Array.from(sum, (x) => x / tops.length); });
        return { kind: "saturation", f, tau, miss: D.miss155(model, fly).miss };
    });
}
/** The smallest miss, the first of a tie. */
export function best157(rows) { if (!rows.length) throw new Error("lplc2Calcium.best157: no rows"); return rows.reduce((a, r) => (r.miss < a.miss ? r : a), rows[0]); }
const ends = (x, xs) => x === xs[0] || x === xs[xs.length - 1];
/** Which of a saturation's two constants sit at an end of their grid. */
export const edges157 = (c, r = CALCIUM157) => [...(ends(c.f, r.fs) ? ["f"] : []), ...(ends(c.tau, r.taus) ? ["decay"] : [])];
/** The strengths to try next: `n` values, even in the logarithm, between the best strength tried and each of its neighbours. */
export function next157(rows, n = CALCIUM157.between) {
    const xs = [...rows].sort((a, b) => a.g - b.g), k = xs.indexOf(best157(xs)), fill = (a, b) => Array.from({ length: n }, (_, i) => a * (b / a) ** ((i + 1) / (n + 1)));
    return [...(k > 0 ? fill(xs[k - 1].g, xs[k].g) : []), ...(k < xs.length - 1 ? fill(xs[k].g, xs[k + 1].g) : [])];
}
/** The strength whose circles are nearest the fly's: the registered grid, then `passes` finer ones. `circlesAt(gs)` gives (or promises) the four circles at each. Returns { g, miss, circles, edge, tried }. */
export async function search157(circlesAt, target, passes, r = CALCIUM157) {
    const rows = [], take = async (gs) => { (await circlesAt(gs)).forEach((c, i) => rows.push({ g: gs[i], circles: c, miss: O.readFit151(c, target).miss })); };
    await take(r.gs); const edge = ends(best157([...rows]).g, r.gs);
    for (let p = 0; p < passes; p++) await take(next157(rows, r.between));
    const b = best157([...rows].sort((x, y) => x.g - y.g)); return { ...b, edge, tried: rows.length };
}
/** Reading 1's word over the band: the registered fit's, or NOT SETTLED. */
export function circlesWord157(misses) { const w = misses.map((m) => (m <= O.ONSET151.fits + 1e-12 ? "FITS" : "DOES NOT FIT")); return w.every((x) => x === w[0]) ? w[0] : "NOT SETTLED"; }
/** Reading 3: are the growths kept with the response in? */
export const readGrowths157 = (miss, without, r = CALCIUM157) => (miss <= without + r.growthsWorse + 1e-12 ? "KEPT" : "LOST");
const num = (g) => Number(g.toPrecision(3));
/** The verdict, in the registration's words. A side is { form, forms: { edge | area: { g, edge, misses } }, silence, growths, timing, share }. */
export function verdict157({ calcium, saturation: s, power: p }) {
    const at = edges157(calcium), side = (x) => { const f = x.forms[x.form]; return `${x.form.toUpperCase()} g ${num(f.g)}${f.edge ? " (AT THE EDGE)" : ""} ${circlesWord157(f.misses)} (miss ${f.misses[0].toFixed(2)})`; }, both = (k) => `${s[k]} | ${p[k]}`;
    return `CALCIUM: SATURATION f ${num(calcium.f)}, decay ${calcium.tau} s ${D.word155(calcium.misses)} (miss ${calcium.misses[0].toFixed(2)})${at.length ? `, AT THE EDGE: ${at.join(" and ")}` : ""} AGAINST THE POWER'S ${calcium.power.toFixed(2)}; CIRCLES: SATURATION ${side(s)}, POWER ${side(p)}; `
        + `SILENCE ${both("silence")}; GROWTHS ${both("growths")}; TIMING ${both("timing")}; SHARE ${both("share")}`;
}
/** A run (brain/lplc2CalciumRun.json) in lines. */
export function report157(run, fly) {
    const out = [], f = (x, d = 2) => x.toFixed(d), list = (xs, d = 2) => xs.map((x) => f(x, d)).join(", "), c = run.calcium;
    out.push(`PART 157: ${run.counted} cells; ${run.checked}`);
    out.push(`THE GROWTHS, no response to things that appear: saturation f ${num(c.f)}, decay ${c.tau} s, miss ${f(c.misses[0])} (a pixel earlier ${f(c.misses[1])}, later ${f(c.misses[2])}; by growth ${list(c.each)}); the power ${f(c.power)}`);
    out.push(`THE FLY'S CIRCLES: ${list(fly.staticPct)}`);
    for (const kind of ["saturation", "power"]) {
        const s = run[kind];
        for (const form of O.ONSET151.forms) {
            const q = s.forms[form], h = q.heldOut;
            out.push(`${kind.toUpperCase()}, ${form.toUpperCase()}${form === s.form ? " (the better form)" : ""}: g ${num(q.g)}${q.edge ? " AT THE EDGE" : ""}, circles ${list(q.circles)}, miss ${f(q.misses[0])} (decay 1.323 s ${f(q.misses[1])}, 2.234 s ${f(q.misses[2])}, 1.13 % off ${f(q.misses[3])}): ${circlesWord157(q.misses)}`);
            out.push(`  silent ${O.SILENT151.map((x) => `${x} ${f(h.silent[x])}`).join(", ")} (${h.silence}); growths' miss ${f(h.growthsMiss)} (${h.growths}); looms ${list(h.times.map((t) => 1000 * t), 1)} ms, miss ${f(1000 * h.timingMiss)} against ${f(1000 * h.timingWithout)} (${h.timing}); shares ${list(h.shares)} mV (${h.share})`);
        }
    }
    out.push(`VERDICT: ${verdict157(run)}`);
    return out;
}
