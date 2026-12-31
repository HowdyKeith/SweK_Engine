// WebGLEngine/brain/lplc2Limit.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Limit-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 159 (registered first)
//
// A LIMIT ON EACH LOCAL MOTION SIGNAL, BEFORE LPLC2 ADDS THEM UP. Every value m of layer 1's motion maps becomes m / (1 + |m| / k); k without end is the model as it stands. The cells, stimuli, calcium,
// score and search are Parts 151's, 153's, 155's and 157's (brain/lplc2Onset.mjs, lplc2Growth.mjs, lplc2Decay.mjs, lplc2Calcium.mjs); only the maps the cells read are changed here.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as D from "./lplc2Decay.mjs";
import * as C from "./lplc2Calcium.mjs";

/** The registered round: the limits, the exponents, the decays, the strengths of a response to things that appear, and when a limit is nearly a switch. */
export const LIMIT159 = Object.freeze({
    ks: Object.freeze(Array.from({ length: 17 }, (_, j) => 10 ** (4 - j / 2))), between: 3, expos: Object.freeze([0.5, 0.75, 1, 1.5, 2]), taus: D.DECAY155.taus,
    gs: Object.freeze(Array.from({ length: 13 }, (_, i) => 10 ** ((i - 10) / 2))), passes: C.CALCIUM157.passes, bandPasses: C.CALCIUM157.bandPasses, bandTaus: C.CALCIUM157.bandTaus, switchShare: 0.5,
});
/** One local signal under the limit: halved at k, never past it, itself when k is without end. */
export const limit159 = (m, k) => m / (1 + Math.abs(m) / k);
/** A frame's maps under the limit, and how the cells are to read them ({ maps, form, g } for prepare151). EDGE's part joins the motion before the limit; AREA's g q is limited by itself. */
export function maps159({ dh, dv, q }, W, k, { form = null, g = 0 } = {}, room = null) {
    if (!(k > 0)) throw new Error(`lplc2Limit.maps159: a limit above 0, got ${k}`);
    if (form !== null && !O.ONSET151.forms.includes(form)) throw new Error(`lplc2Limit.maps159: the form is ${O.ONSET151.forms.join(", ")} or null, got ${JSON.stringify(form)}`);
    const n = W * W, m = room || { dh: new Float64Array(n), dv: new Float64Array(n), q: new Float64Array(n) }, edge = form === "edge" && g > 0, area = form === "area" && g > 0;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; let a = dh[i], b = dv[i];
        if (edge) { if (x < W - 1) a += g * (q[i] - q[i + 1]); if (y < W - 1) b += g * (q[i] - q[i + W]); }
        m.dh[i] = limit159(a, k); m.dv[i] = limit159(b, k); if (area) m.q[i] = limit159(g * q[i], k);
    }
    return { maps: m, form: area ? "area" : null, g: area ? 1 : 0 };
}
/** A stimulus walked once at one limit: course153's shape (every cell's sum for every frame), so every reading of Parts 153 to 157 reads it. */
export function course159(stim, cells, k, { W = P.POP.window, model = O.layer151(W), form = null, g = 0, frameOf = null, upTo = null } = {}) {
    const n = upTo === "hold" ? stim.hold[1] : stim.n, s = cells.map(() => new Float64Array(n)), has = new Uint8Array(n); let room = null, own = null, at = null, f = null;
    for (let t = 0; t < n; t++) {
        if (frameOf) { const th = stim.theta(t); if (th !== at) { at = th; f = frameOf(t); } } else f = stim.frame(t);
        const r = model.step(f); if (!r.maps) continue;
        const l = maps159(r.maps, W, k, { form, g }, own); own = l.maps; has[t] = 1; room = O.prepare151(l.maps, W, { form: l.form, g: l.g }, room);
        for (let i = 0; i < cells.length; i++) s[i][t] = O.sum151(cells[i], room, W);
    }
    return { n, has, s, hold: stim.hold, last: stim.last };
}
/** Of the local signals above zero while a stimulus moves (layer 1's two maps, no limit), the share above each k. */
export function above159(stim, ks, { W = P.POP.window, model = O.layer151(W) } = {}) {
    const over = ks.map(() => 0); let all = 0;
    for (let t = 0; t <= stim.last; t++) { const r = model.step(stim.frame(t)); if (!r.maps || t < stim.hold[1]) continue; for (const m of [r.maps.dh, r.maps.dv]) for (const v of m) { const a = Math.abs(v); if (a > 0) { all++; for (let j = 0; j < ks.length; j++) if (a > ks[j]) over[j]++; } } }
    if (!all) throw new Error("lplc2Limit.above159: nothing moved"); return over.map((x) => x / all);
}
/** One limit's misses: every registered exponent and decay against the fly's traces. */
export const scan159 = (grow, growths, fly, k, r = LIMIT159) => r.expos.flatMap((expo) => D.scan155(grow, growths, fly, expo, { d: { ...D.DECAY155, taus: r.taus, rises: [0] } }).map(({ rise, ...x }) => ({ k, ...x })));
/** The held discs' circles at one strength of a response, or, if the response leaves a cell with no answer to the growing disc, circles without end: that strength cannot be a best (Part 159's amendment). */
export function circles159(steps, grow, c) {
    const tops = C.tops157(grow); return tops.every((t) => t > 0) ? C.circles157(steps, C.grow157(grow, c, tops), c, tops) : steps.map(() => Infinity);
}
/** The two arms' best rows: the output its square, and any registered exponent; the first of a tie from the largest k down. */
export function arms159(rows) {
    const down = [...rows].sort((a, b) => b.k - a.k); return { limit: C.best157(down.filter((x) => x.expo === 2)), exponent: C.best157(down) };
}
/** The limits to try next: between an arm's best and each of its neighbours among the limits tried. */
export function next159(rows, best, r = LIMIT159) { const ks = [...new Set(rows.map((x) => x.k))]; return C.next157(ks.map((k) => ({ g: k, miss: k === best.k ? 0 : 1 })), r.between); }
/** Which of an arm's constants sit at an end of their grid (an exponent of 2 is the model's own and no edge). */
export function edges159(row, r = LIMIT159) {
    const end = (x, xs) => x === xs[0] || x === xs[xs.length - 1]; return [...(end(row.k, r.ks) ? ["k"] : []), ...(row.expo === r.expos[0] ? ["exponent"] : []), ...(end(row.tau, r.taus) ? ["decay"] : [])];
}
export const isSwitch159 = (share, r = LIMIT159) => share > r.switchShare;
const num = (x) => String(Number(x.toPrecision(3)));
/** The verdict, in the registration's words. An arm is { k, expo, tau, misses, above, silence, timing, form, forms: { edge | area: { g, edge, misses } }, with: { silence, growths, timing, share } }. */
export function verdict159({ limit: a, exponent: b }) {
    const fit = (x, p) => { const e = edges159(x); return `k ${num(x.k)}${p ? `, p ${x.expo}` : ""}, decay ${x.tau} s ${D.word155(x.misses)} (miss ${x.misses[0].toFixed(2)})${e.length ? `, AT THE EDGE: ${e.join(" and ")}` : ""}${isSwitch159(x.above) ? ", NEARLY A SWITCH" : ""}`; };
    const ring = (x) => { const q = x.forms[x.form]; return `${x.form.toUpperCase()} g ${num(q.g)}${q.edge ? " (AT THE EDGE)" : ""} ${C.circlesWord157(q.misses)} (miss ${q.misses[0].toFixed(2)})`; }, both = (f) => `${f(a)} | ${f(b)}`;
    return `LIMIT: ONE LIMIT ${fit(a, false)}; WITH AN EXPONENT ${fit(b, true)}; SILENCE ${both((x) => x.silence)}; TIMING ${both((x) => x.timing)}; CIRCLES ${both(ring)}; WITH THE RESPONSE: SILENCE ${both((x) => x.with.silence)}; GROWTHS ${both((x) => x.with.growths)}; TIMING ${both((x) => x.with.timing)}; SHARE ${both((x) => x.with.share)}`;
}
/** A run (brain/lplc2LimitRun.json) in lines. */
export function report159(run, fly) {
    const out = [], f = (x, d = 2) => x.toFixed(d), list = (xs, d = 2) => xs.map((x) => f(x, d)).join(", "), quiet = (s) => O.SILENT151.map((x) => `${x} ${f(s[x])}`).join(", "), ms = (h) => `looms ${list(h.times.map((t) => 1000 * t), 1)} ms, miss ${f(1000 * h.timingMiss)} against ${f(1000 * h.timingWithout)}`;
    out.push(`PART 159: ${run.counted} cells, ${run.rows.length} settings; ${run.checked}`);
    const ks = [...new Set(run.rows.map((r) => r.k))].sort((a, b) => b - a);
    out.push(`THE BEST MISS AT EACH LIMIT (its square | any exponent): ${ks.map((k) => { const a = arms159(run.rows.filter((r) => r.k === k)); return `${num(k)}: ${f(a.limit.miss)} | ${f(a.exponent.miss)}`; }).join("; ")}`);
    for (const [name, x] of [["ONE LIMIT", run.limit], ["WITH AN EXPONENT", run.exponent]]) {
        out.push(`${name}: k ${num(x.k)}, p ${x.expo}, decay ${x.tau} s, miss ${f(x.misses[0])} (a pixel earlier ${f(x.misses[1])}, later ${f(x.misses[2])}; by growth ${list(x.each)}); ends ${list(x.ends)} %; ${f(100 * x.above, 1)} % of the local signals are above k`);
        out.push(`  silent ${quiet(x.silent)} (${x.silence}); ${ms(x)} (${x.timing})`);
        for (const form of O.ONSET151.forms) { const q = x.forms[form]; out.push(`  ${form.toUpperCase()}${form === x.form ? " (the better form)" : ""}: g ${num(q.g)}${q.edge ? " AT THE EDGE" : ""}${q.silenced ? ` (${q.silenced} strengths left a cell with no answer)` : ""}, circles ${list(q.circles)} (the fly ${list(fly.staticPct)}), miss ${f(q.misses[0])} (band ${list(q.misses.slice(1))}): ${C.circlesWord157(q.misses)}`); }
        const h = x.with; out.push(`  with it: silent ${quiet(h.silent)} (${h.silence}); growths' miss ${f(h.growthsMiss)} (${h.growths}); ${ms(h)} (${h.timing}); shares ${list(h.shares)} mV (${h.share})`);
    }
    out.push(`VERDICT: ${verdict159(run)}`);
    return out;
}
