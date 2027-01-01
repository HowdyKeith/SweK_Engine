// WebGLEngine/brain/lplc2Li17.mjs -- UNNUMBERED (the version is chosen at ship time), GATED (brain/lplc2Li17-selfcheck.mjs)
//
// COULD AN INHIBITION LIKE Li17's TELL LPLC2 A DISC HAS APPEARED, AT ANY STRENGTH (brain/FLY_RETINOTOPY_RF_WIP.md Part 209, registered first): Tm4's answer to dark, pooled over the field the wiring gives Li17, taken off each LPLC2 cell's drive
// or dividing it, at 25 strengths; Part 205's thirteen numbers and its separation for each.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as B from "./lplc2SideBySide.mjs";
import * as G from "./lplc2Growth.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as P from "./lplc2Population.mjs";

export const LI17209 = Object.freeze({
    type: "Li17", reaches: 3, bases: Object.freeze(["SUM", "FADE"]), forms: Object.freeze(["VOLTAGE", "IMAGED"]), ways: Object.freeze(["SUB", "DIV"]), widths: Object.freeze([1, 0.5, 2]), ks: Object.freeze(Array.from({ length: 25 }, (_, j) => 2 ** (j / 2 - 5))),
    alive: 0.1, separates: 3, no: 1.5, repeats: 1e-9, most: 1e6,
});
/** The spread, an axis, of the LPLC2 places one Li17 reaches. rows: lc-inhibition.json's [pre, type, nt, post, synapses, ...]; places: Map of body id to { x, y } in degrees. Returns { s, cells, reached }, reached the mean number of LPLC2 cells. */
export function field209(rows, places, r = LI17209) {
    const by = new Map(); for (const [pre, type, , post, w] of rows) if (type === r.type && places.has(post)) { const l = by.get(pre) ?? []; l.push({ ...places.get(post), w }); by.set(pre, l); }
    let num = 0, den = 0, cells = 0, reached = 0;
    for (const l of by.values()) {
        if (l.length < r.reaches) continue; const W = l.reduce((a, q) => a + q.w, 0), x = l.reduce((a, q) => a + q.w * q.x, 0) / W, y = l.reduce((a, q) => a + q.w * q.y, 0) / W, one = 1 - l.reduce((a, q) => a + (q.w / W) ** 2, 0);
        const v = l.reduce((a, q) => a + q.w * ((q.x - x) ** 2 + (q.y - y) ** 2), 0) / (2 * W * one); num += W * v; den += W; cells++; reached += l.length;
    }
    return { s: Math.sqrt(num / den), cells, reached: reached / cells };
}
/** A bell of `sigma` degrees about the middle of a w by w frame, summing to 1 over it. */
export function bell209(sigma, w) { const m = (w - 1) / 2, out = new Float64Array(w * w); let sum = 0; for (let j = 0; j < w; j++) for (let c = 0; c < w; c++) sum += out[j * w + c] = Math.exp(-((c - m) ** 2 + (j - m) ** 2) / (2 * sigma * sigma)); return out.map((v) => v / sum); }
/** A stimulus walked through the filters alone: for each filter's name and each sigma the pooled answer to dark, a value for every frame on walk195's own readings. */
export function pool209(stim, { W: w = P.POP.window, filters, sigmas, every = 1 }) {
    const n = stim.n, from = stim.hold[1] - 1, names = Object.keys(filters), eyes = N.inputs175({ w, filters, r: { ...N.INPUTS175, cells: names } }), bells = sigmas.map((s) => bell209(s, w)), out = Object.fromEntries(names.map((k) => [k, sigmas.map(() => new Float64Array(n))]));
    let filled = 0, last = -1;
    for (let t = 0; t < n; t++) { const sig = eyes.step(stim.frame(t)); if (!sig || (t - from) % every) continue; for (const k of names) bells.forEach((b, i) => { let s = 0; for (let q = 0; q < b.length; q++) s += b[q] * sig[k].off[q]; out[k][i].fill(s, every === 1 ? t : filled, t + 1); }); filled = t + 1; last = t; }
    if (every > 1) for (const k of names) for (const a of out[k]) a.fill(a[last], filled); return out;
}
const most = (a, from, to = a.length) => { let m = 0; for (let k = from; k < to; k++) if (a[k] > m) m = a[k]; return m; };
/** One cell's drive under the inhibition; I in parts of its own unit, `own` the cell's greatest drive. */
export function held209(s, I, way, k, own) { const out = new Float64Array(s.length); for (let t = 0; t < s.length; t++) { const v = s[t] > 0 ? s[t] : 0, x = way === "SUB" ? v - k * own * I[t] : v / (1 + k * I[t]); out[t] = x > 0 ? x : 0; } return out; }
/** A layer { grow, growths, speeds } under the inhibition. pools: the same shape, a pooled answer for each course. The units are the disc's growing at 10 degrees/s (grow), from the growth's start. */
export function layer209(layer, pools, way, k) {
    const from = layer.grow.hold[1], unit = most(pools.grow, from), own = layer.grow.s.map((s) => most(s, from)), on = (c, pool) => { const I = pool.map((v) => v / unit); return { ...c, s: c.s.map((s, i) => held209(s, I, way, k, own[i])) }; };
    return { grow: on(layer.grow, pools.grow), growths: layer.growths.map((c, i) => on(c, pools.growths[i])), speeds: Object.fromEntries(Object.entries(layer.speeds).map(([v, c]) => [v, on(c, pools.speeds[v])])) };
}
/** Whether the growing disc is still answered: by every cell, and by their mean to a tenth of what it was. Both growths at 10 degrees/s are asked. */
export function alive209(was, now, tau, r = LI17209) { const b = { tau, rise: 0 }, top = (c) => G.peaks153({ ...c, s: c.s.map((s) => s.map((x, k) => (k < c.hold[1] ? 0 : x))) }, 1, b).move, sum = (a) => a.reduce((x, y) => x + y, 0); return [[was.grow, now.grow], [was.speeds[10], now.speeds[10]]].every(([a, c]) => { const m = top(c); return m.every((x) => x > 0) && sum(m) >= r.alive * sum(top(a)); }); }
/** Every strength of one way: [{ k, separations at each decay, miss, limit, numbers }], the alive ones alone. A separation is cut at `most` (nothing appears at all). */
export function scan209(layer, pools, way, fly, r = LI17209, taus = B.SIDE205.taus) {
    const rows = []; for (const k of r.ks) { const now = layer209(layer, pools, way, k); if (!alive209(layer, now, taus[0], r)) continue; const x = taus.map((tau) => B.numbers205(now, tau)); rows.push({ k, separations: x.map((q) => Math.min(r.most, B.separation205(q))), miss: B.miss205(x[0], fly), limit: B.limit205(x[0]), numbers: x[0] }); } return rows;
}
/** The row of the greatest separation at the first decay, the weaker strength on a tie; null when none is alive. */
export const best209 = (rows) => rows.reduce((a, b) => (a === null || b.separations[0] > a.separations[0] ? b : a), null);
/** The registered reading of { arm: { base, form, way, width, rows } }. */
export function read209(arms, r = LI17209) {
    const list = Object.entries(arms).map(([name, a]) => ({ name, width: a.width, best: best209(a.rows) })).filter((a) => a.best), at = (w) => list.filter((a) => a.width === w).reduce((a, b) => (a === null || b.best.separations[0] > a.best.separations[0] ? b : a), null), tops = r.widths.map(at), got = (a) => a !== null && a.best.separations[0] >= r.separates;
    const word = got(tops[0]) && tops[0].best.separations.every((s) => s >= r.separates) && tops.every(got) ? "A STRENGTH DOES IT" : tops.every((a) => a === null || a.best.separations[0] < r.no) ? "NO STRENGTH DOES IT" : "HALF"; return { word, tops };
}
/** A run (brain/lplc2Li17Run.json) in lines. */
export function report209(run, fly, r = LI17209) {
    const f = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2), line = (x) => `appear ${x.appear.map(f).join(", ")}; grow ${x.grow.map(f).join(", ")}; speed ${x.speed.map(f).join(", ")}`, v = read209(run.arms, r), out = [`PART 209: ${run.counted} cells, ${run.seconds} s; Li17's spread ${f2(run.field.s)} degrees over ${run.field.cells} cells reaching ${f(run.field.reached)}; the bell ${f2(run.sigma)}`, `THE FLY: ${line(fly)}; separation ${f2(B.separation205(fly))}`];
    for (const b of r.bases) out.push(`${b} alone: separation ${f2(B.separation205(run.alone[b]))}; ${line(run.alone[b])}`);
    for (const [name, a] of Object.entries(run.arms)) { const q = best209(a.rows); out.push(q ? `${name}: best ${q.separations.map(f2).join(", ")} at k ${f2(q.k)} (${a.rows.length} alive; least at ${q.limit}); miss ${f2(q.miss)}; least miss ${f2(Math.min(...a.rows.map((x) => x.miss)))}` : `${name}: none alive`); }
    for (const t of v.tops) if (t) out.push(`the best at width ${t.width}: ${t.name}: ${line(t.best.numbers)}`); out.push(`VERDICT: ${v.word}`); return out;
}
