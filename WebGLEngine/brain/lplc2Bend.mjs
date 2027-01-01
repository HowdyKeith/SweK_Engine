// WebGLEngine/brain/lplc2Bend.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Bend-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 169 (registered first)
//
// TWO STAGES, ONE AT A TIME, BETWEEN THE MODEL'S LPLC2 CELL AND THE FLY'S RECORDINGS. BEND: the calcium, after its leak, is read through a curve that flattens at the top. TIRE: the cell's output empties a store and is
// the drive times what is left of it, with or without a refill. The cells, stimuli, leak and score are Parts 151's, 153's and 155's, the curve is Part 165's; a course here holds outputs (Part 167's course at a lag of 0).
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as L from "./lplc2Linger.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as U from "./lplc2Output.mjs";

/** The registered round: the curve's K, the store's use u and refill, the exponents, the decays, what a clear choice is, and the arms in order. */
export const BEND169 = Object.freeze({
    Ks: Object.freeze([Infinity, ...Array.from({ length: 15 }, (_, j) => 10 ** (3.5 - j / 4))]), us: Object.freeze([0, ...Array.from({ length: 13 }, (_, j) => 10 ** (-1.5 + j / 4))]), refills: Object.freeze([1.25, 2.5, 5, 10]),
    expos: Object.freeze([0.25, 0.3, 0.4, 0.5, 0.75, 1, 1.5, 2]), taus: D.DECAY155.taus, clear: 1, arms: Object.freeze(["BEND", "TIRE", "TIRE AND REFILL"]),
});
/** Each cell's output added up over the growing disc's motion (its Y). */
export function totals169(grow, dt = P.POP.step) { return grow.s.map((s) => { let all = 0; for (let k = grow.hold[1]; k <= grow.last; k++) if (grow.has[k]) all += s[k] * dt; return all; }); }
/** A course of outputs with each cell's store: the output is y times what is left, and what is left falls at u times the output over the cell's Y; `refill` null is never. Frames with no maps are skipped. */
export function tire169(course, u, totals, refill = null, dt = P.POP.step) {
    if (!(u >= 0)) throw new Error(`lplc2Bend.tire169: a use of 0 or more, got ${u}`); if (totals.length !== course.s.length) throw new Error("lplc2Bend.tire169: one total a cell"); if (u === 0) return course;
    const back = refill === null ? 0 : 1 - Math.exp(-dt / refill);
    return { ...course, s: course.s.map((s, i) => { if (!(totals[i] > 0)) throw new Error("lplc2Bend.tire169: a cell with nothing to its total"); const out = new Float64Array(course.n), use = (u * dt) / totals[i]; let left = 1; for (let k = 0; k < course.n; k++) if (course.has[k]) { out[k] = s[k] * left; if (s[k] > 0) left *= Math.exp(-use * s[k]); if (back) left += (1 - left) * back; } return out; }) };
}
/** A cell's calcium over a course of outputs: at the frames asked for, and its largest from the motion's start on (Part 155's leak). */
function leak(y, has, tau, dt, from, at, out) { const a = Math.exp(-dt / tau); let c = 0, top = 0, q = 0; for (let k = 0; k < y.length; k++) { if (has[k]) { c = c * a + y[k] * dt; if (k >= from && c > top) top = c; } if (at && q < at.length && k === at[q]) out[q++] = c; } return top; }
/** Every cell's readings of every course in per cent of its own peak to the growing disc: [course][cell][reading]. */
export function percents169(grow, courses, tau, { shiftS = 0, d = D.DECAY155, dt = P.POP.step } = {}) {
    const tops = grow.s.map((y) => leak(y, grow.has, tau, dt, grow.hold[1], null, null)), bad = tops.filter((x) => !(x > 0)).length; if (bad) throw new Error(`lplc2Bend.percents169: ${bad} of ${tops.length} cells do not answer the growing disc`);
    return courses.map((c) => { const at = D.samples155(c, shiftS, d); return c.s.map((y, i) => { const one = new Float64Array(at.length); leak(y, c.has, tau, dt, c.hold[1], at, one); return one.map((x) => (100 * x) / tops[i]); }); });
}
/** The mean over cells of their readings, each read through the curve first. */
export const mean169 = (percents, K = Infinity) => percents.map((cells) => { const sum = new Float64Array(cells[0].length); for (const one of cells) for (let q = 0; q < sum.length; q++) sum[q] += U.bend165(one[q], K); return Array.from(sum, (x) => x / cells.length); });
/** Peaks (one a cell) in per cent of the growing disc's, each through the curve, averaged: percent151 with no bend. */
export function peaksIn169(peaks, tops, K = Infinity) { let s = 0; for (let i = 0; i < tops.length; i++) { if (!(tops[i] > 0)) throw new Error("lplc2Bend.peaksIn169: a cell does not answer the growing disc"); s += U.bend165((100 * peaks[i]) / tops[i], K); } return s / tops.length; }
/** One exponent's rows for one arm: BEND [{ arm, expo, K, tau, miss }]; TIRE and TIRE AND REFILL [{ arm, expo, u, refill, tau, miss }]. */
export function scan169(grow, growths, fly, expo, arm, { r = BEND169, d = D.DECAY155, dt = P.POP.step } = {}) {
    if (!r.arms.includes(arm)) throw new Error(`lplc2Bend.scan169: the arms are ${r.arms.join(", ")}, got ${JSON.stringify(arm)}`); const g = L.course167(grow, expo, 0, dt), gs = growths.map((c) => L.course167(c, expo, 0, dt)), miss = (per, K) => D.miss155(mean169(per, K), fly).miss;
    if (arm === "BEND") { const per = r.taus.map((tau) => percents169(g, gs, tau, { d, dt })); return r.Ks.flatMap((K) => r.taus.map((tau, i) => ({ arm, expo, K, tau, miss: miss(per[i], K) }))); }
    const totals = totals169(g, dt), pairs = arm === "TIRE" ? r.us.map((u) => [u, null]) : r.us.filter((u) => u > 0).flatMap((u) => r.refills.map((f) => [u, f]));
    return pairs.flatMap(([u, refill]) => { const a = tire169(g, u, totals, refill, dt), as = gs.map((c) => tire169(c, u, totals, refill, dt)); return r.taus.map((tau) => ({ arm, expo, u, refill, tau, miss: miss(percents169(a, as, tau, { d, dt })) })); });
}
/** Each arm's best row, and the best with neither stage. */
export function best169(rows, r = BEND169) {
    const least = (xs) => { if (!xs.length) throw new Error("lplc2Bend.best169: an arm with no rows"); return xs.reduce((a, x) => (x.miss < a.miss ? x : a), xs[0]); };
    return { without: least(rows.filter((x) => x.arm === "TIRE" && x.u === 0)), ...Object.fromEntries(r.arms.map((arm) => [arm, least(rows.filter((x) => x.arm === arm))])) };
}
/** Which of a row's constants sit at the last value of their grid (no bend, no use and the exponent 2 are the model's own). */
export function edges169(x, r = BEND169) { const last = (v, xs) => v === xs[xs.length - 1]; return [...(x.arm === "BEND" ? (last(x.K, r.Ks) ? ["K"] : []) : last(x.u, r.us) ? ["u"] : []), ...(x.arm === "TIRE AND REFILL" && (x.refill === r.refills[0] || last(x.refill, r.refills)) ? ["refill"] : []), ...(x.expo === r.expos[0] ? ["exponent"] : []), ...(x.tau === r.taus[0] || last(x.tau, r.taus) ? ["decay"] : [])]; }
/** A file keeps no Infinity: K null is no bend. */
export const revive169 = (x) => ("K" in x && x.K === null ? { ...x, K: Infinity } : x);
/** The four things an arm must do, as true or false. `x` { misses, whole, silence, timing: { word } }. */
export const holds169 = (x) => ({ fits: D.word155(x.misses) === "FITS", whole: L.word167(x.whole) === "FORETOLD", silence: x.silence === "KEPT", timing: x.timing.word === "KEPT" });
/** The choice, in the registration's words. */
export function choose169(arms, r = BEND169) {
    const fails = Object.fromEntries(r.arms.map((k) => [k, Object.values(holds169(arms[k])).filter((v) => !v).length])), stands = (k) => fails[k] === 0, sum = (k) => arms[k].misses[0] + arms[k].whole[0];
    if (stands("BEND") && stands("TIRE")) { const by = sum("TIRE") - sum("BEND"); return Math.abs(by) > r.clear ? `${by > 0 ? "BEND" : "TIRE"} STANDS, THE BETTER OF TWO` : "UNDECIDED: BEND AND TIRE STAND"; }
    for (const k of r.arms) if (stands(k)) return `${k} STANDS`; const few = Math.min(...Object.values(fails)); return `NONE STANDS (fewest of the four failed: ${r.arms.filter((k) => fails[k] === few).join(" and ")}, ${few})`;
}
const num = (x) => (x === Infinity ? "none" : String(Number(x.toPrecision(3))));
/** The verdict, in the registration's words. run: { without: row, arms: { NAME: { row's fields, misses, whole, silence, timing, circles } } }. */
export function verdict169(run) {
    const f = (x) => x.toFixed(2), all = (g) => BEND169.arms.map((k) => g(run.arms[k])).join(" | ");
    const fit = (k) => { const x = run.arms[k], e = edges169(x); return `${k} ${x.arm === "BEND" ? `K ${num(x.K)}` : `u ${num(x.u)}`}${x.arm === "TIRE AND REFILL" ? `, refill ${x.refill} s` : ""}, p ${x.expo}, decay ${x.tau} s ${D.word155(x.misses)} (miss ${f(x.misses[0])}, ${f(run.without.miss)} without)${e.length ? `, AT THE EDGE: ${e.join(" and ")}` : ""}`; };
    return `BEND OR TIRE: ${BEND169.arms.map(fit).join("; ")}; WHOLE ${all((x) => `${L.word167(x.whole)} (${f(x.whole[0])})`)}; SILENCE ${all((x) => x.silence)}; TIMING ${all((x) => x.timing.word)}; CIRCLES ${all((x) => x.circles)}; ${choose169(run.arms)}`;
}
/** A run (brain/lplc2BendRun.json) in lines, beside the fly's whole trace. */
export function report169(file, whole) {
    const run = { ...file, arms: Object.fromEntries(Object.entries(file.arms).map(([k, x]) => [k, revive169(x)])), rows: file.rows.map(revive169) }, out = [], f = (x, d = 2) => x.toFixed(d), list = (xs, d = 2) => xs.map((x) => f(x, d)).join(", "), peak = (t) => { const top = Math.max(...t); return `${f(top, 1)} % at ${f(t.indexOf(top) * D.DECAY155.everyS)} s`; };
    out.push(`PART 169: ${run.counted} cells, ${run.rows.length} settings; ${run.checked}`); out.push(`THE FLY'S whole growth: peak ${peak(whole.pct)}; ${list(whole.pct, 0)}`); out.push(`WITH NEITHER: p ${run.without.expo}, decay ${run.without.tau} s, miss ${f(run.without.miss)}`);
    for (const k of BEND169.arms) {
        const x = run.arms[k]; out.push(`${k}: ${x.arm === "BEND" ? `K ${num(x.K)}` : `u ${num(x.u)}, refill ${x.refill === null ? "none" : `${x.refill} s`}`}, p ${x.expo}, decay ${x.tau} s: miss ${list(x.misses)}; by growth ${list(x.each)}; partial peaks ${x.traces.map(peak).join("; ")}`);
        out.push(`  held out: whole ${list(x.whole)}, peak ${peak(x.wholeTrace)}; ${list(x.wholeTrace, 0)}`);
        out.push(`  silent ${O.SILENT151.map((s) => `${s} ${f(x.silent[s])}`).join(", ")}; looms ${list(x.timing.times.map((t) => 1000 * t), 1)} ms (miss ${f(1000 * x.timing.miss)} against ${f(1000 * x.timing.without)}); circles ${x.circlesPct.map((c) => c.toFixed(3)).join(", ")} %`);
    }
    for (const p of BEND169.expos) out.push(`  p ${p}: ${BEND169.arms.map((k) => { const x = run.rows.filter((q) => q.expo === p && q.arm === k).reduce((a, q) => (a === null || q.miss < a.miss ? q : a), null); return x === null ? `${k} -` : `${k} ${f(x.miss)} (${x.arm === "BEND" ? `K ${num(x.K)}` : `u ${num(x.u)}`}${x.refill ? `, refill ${x.refill}` : ""}, ${x.tau} s)`; }).join("; ")}`);
    out.push(`VERDICT: ${verdict169(run)}`); return out;
}
