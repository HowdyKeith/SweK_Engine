// WebGLEngine/brain/lplc2Flash.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: brain/lplc2Flash-selfcheck.mjs. Command: tools/ship/takeLplc2Flash.mjs.
//
// ONE DETECTOR AND ONE T5 CELL BESIDE A BAR THAT FLASHES (brain/FLY_RETINOTOPY_RF_WIP.md Part 191, registered before this was written). The three-armed detectors answer a disc that only appears far more than the fly's
// LPLC2 does (Part 190). Here the answer of one detector to a dark bar flashed at one place, over its answer to the same bar stepping past, is put beside the same ratio in 17 T5 cells (Gruntman et al. 2019).
"use strict";
import * as A from "./lplc2Appearance.mjs";
import * as F from "./lplc2FlashOnset.mjs";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as P from "./lplc2Population.mjs";

/** The registered numbers. W: the frame (odd, so that a pixel is its middle); times: ms on a step, the first the reading; floor: the part of the moving bar's peak under which an answer does not count; cells: fewer with a pool and it is not given. */
export const FLASH191 = Object.freeze({ W: 61, barW: 9, barH: 20.25, stepDeg: 2.25, positions: 13, blankMs: 500, afterMs: 300, times: Object.freeze([160, 40]), floor: 0.1, powers: Object.freeze([1, 2, 3]), cells: 8, left: "EYE", cuts: Object.freeze(["NO DIVISION", "NO GATE"]) });
/** Part 189's detectors without the one that does not keep its dark path apart. */
export const NAMES191 = Object.freeze(A.APPEAR189.detectors.map((d) => d.name).filter((n) => n !== FLASH191.left));
/** The dark path of a set of input signals; `cut` takes one arm off a three-armed detector: the division (Tm9 nought, its constant 1) or the gate (Tm2 one everywhere). */
export function dark191(sig, cut = null) {
    if (cut !== null && !FLASH191.cuts.includes(cut)) throw new Error(`lplc2Flash.dark191: no arm called ${cut}`);
    return Object.fromEntries(Object.entries(sig).map(([k, s]) => { const none = new Float64Array(s.off.length), off = cut === "NO DIVISION" && k === "Tm9" ? none : cut === "NO GATE" && k === "Tm2" ? new Float64Array(s.off.length).fill(1) : s.off; return [k, { off, on: none }]; }));
}
/** One detector's dark path: frame in, the map along x out (null on the first frame). */
export function unit191(name, table, W = FLASH191.W, cut = null) {
    const d = A.detector189(name); if (name === FLASH191.left) throw new Error(`lplc2Flash.unit191: ${name} does not keep its dark path apart`);
    if (cut !== null && d.detector !== "THREE") throw new Error(`lplc2Flash.unit191: ${name} has not three arms`);
    if (d.detector === null) { const m = FE.createModel({ w: W, h: W, units: [], params: { step: P.POP.step, polarity: "off" }, keepMaps: true }); return (f) => { const r = m.step(f); return r && r.maps ? r.maps.dh : null; }; }
    const f = d.state === "mixed" ? { Tm1: table.control.Tm1, Tm2: table.control.Tm2, Tm9: table.raw.Tm9 } : table[d.state], eyes = N.inputs175({ w: W, filters: f });
    return (x) => { const s = eyes.step(x); return s && N.detect175(d.detector, dark191(s, cut), W, W, cut === "NO DIVISION" ? 1 : d.c).dh; };
}
/** Where the bar is on each 1 ms frame, Part 191's: grey first, then one place or thirteen, then grey. */
export const bars191 = (moving, ms, r = FLASH191) => F.barTimeline(moving, { stepMs: ms, positions: r.positions, stepDeg: r.stepDeg, blankMs: r.blankMs, afterMs: r.afterMs });
/** The middle row of a unit's map on a timeline, from the bar's appearance on: one array of W values a ms. `sign` -1 mirrors the stimulus. */
export function rows191(unit, xs, { r = FLASH191, sign = 1 } = {}) {
    const W = r.W, mid = (W - 1) / 2, out = []; let last, frame = null;
    xs.forEach((x, k) => { if (!frame || x !== last) { frame = F.barFrame(x === null ? null : sign * x, { barW: r.barW, barH: r.barH, W }); last = x; } const m = unit(frame); if (k >= r.blankMs) out.push(m ? Float64Array.from(m.subarray(mid * W, mid * W + W)) : new Float64Array(W)); });
    return out;
}
const top = (rows, i) => rows.reduce((t, r) => Math.max(t, r[i]), 0), under = (rows, i, floor, p) => rows.reduce((s, r) => s + (r[i] > floor ? r[i] ** p : 0), 0) / 1000;
/** The three numbers and the side, off the flash's rows and the passing bar's. */
export function ratios191(flash, moving, r = FLASH191) {
    const W = r.W, mid = (W - 1) / 2, peak = top(moving, mid); if (!(peak > 0)) throw new Error("lplc2Flash.ratios191: the detector does not answer the bar passing"); const floor = r.floor * peak, whole = r.powers.map((p) => under(moving, mid, floor, p));
    let best = mid; for (let i = 0; i < W; i++) if (top(flash, i) > top(flash, best)) best = i; const areas = r.powers.map((p) => Array.from({ length: W }, (_, i) => under(flash, i, floor, p))), sum = areas[0].reduce((a, b) => a + b, 0);
    return { peak: top(flash, best) / peak, area: areas[0][best] / whole[0], pool: Object.fromEntries(r.powers.map((p, k) => [p, areas[k].reduce((a, b) => a + b, 0) / whole[k]])), side: sum > 0 ? areas[0].reduce((a, v, i) => a + v * (i - mid), 0) / sum : null };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
/** The fly's cells: smallest, median, largest and how many, for a number at a time on a step; null for a pool of too few cells. */
export function fly191(t5, ms, what, power = 1, r = FLASH191) {
    const rows = t5.times[ms]; if (!rows) throw new Error(`lplc2Flash.fly191: no bars of ${ms} ms`); const v = rows.map((x) => (what === "pool" ? x.pool && x.pool[power] : x[what])).filter((x) => x !== null); if (!v.length || !v.every(Number.isFinite)) throw new Error(`lplc2Flash.fly191: no ${what}`);
    return what === "pool" && v.length < r.cells ? null : { lo: Math.min(...v), mid: median(v), hi: Math.max(...v), n: v.length };
}
export const word191 = (x, range) => (range === null ? "NOT GIVEN" : x > range.hi ? "TOO LARGE" : x < range.lo ? "TOO SMALL" : "AS T5");
/** A detector's words at a time on a step and what they come to. */
export function read191(row, t5, ms = FLASH191.times[0]) {
    const words = { peak: word191(row.peak, fly191(t5, ms, "peak")), area: word191(row.area, fly191(t5, ms, "area")), pool: word191(row.pool[1], fly191(t5, ms, "pool")) }, all = Object.values(words).filter((w) => w !== "NOT GIVEN");
    return { words, word: all.includes("TOO LARGE") ? "TOO LARGE" : all.includes("TOO SMALL") ? "TOO SMALL" : "T5'S OWN", leading: row.side === null ? null : row.side > 0 };
}
/** The round's word, over the three-armed detectors. */
export function verdict191(run, t5) {
    const threes = NAMES191.filter((n) => A.detector189(n).detector === "THREE").map((n) => ({ name: n, word: read191(run.units[n][FLASH191.times[0]], t5).word })), own = threes.filter((x) => x.word === "T5'S OWN"), large = threes.filter((x) => x.word === "TOO LARGE");
    return `FLASH: ${own.length ? "THE FLASH IS T5'S" : large.length === threes.length ? "THE DETECTOR'S FAULT" : "MIXED"}; ${threes.map((x) => `${x.name} ${x.word}`).join(", ")}`;
}
const f = (x, n = 2) => (x === null ? "-" : x >= 1e4 ? x.toExponential(1) : x.toFixed(n)), span = (q) => (q === null ? "not given" : `${f(q.lo)} to ${f(q.hi)}, middle ${f(q.mid)}, ${q.n} cells`);
export function report191(run, t5, r = FLASH191) {
    const out = [verdict191(run, t5)];
    for (const ms of r.times) {
        out.push(`${ms} ms on a step`, `  T5: peak ${span(fly191(t5, ms, "peak"))}; area ${span(fly191(t5, ms, "area"))}; ${r.powers.map((p) => `pool^${p} ${span(fly191(t5, ms, "pool", p))}`).join("; ")}`);
        for (const n of NAMES191) { const x = run.units[n][ms], q = read191(x, t5, ms); out.push(`  ${n}: ${q.word}; peak ${f(x.peak)} ${q.words.peak}, area ${f(x.area)} ${q.words.area}, pool ${r.powers.map((p) => f(x.pool[p])).join(" / ")} deg ${q.words.pool}; side ${f(x.side, 1)} deg${q.leading === null ? "" : q.leading ? " leading" : " TRAILING"}`); }
        for (const [k, u] of Object.entries(run.cut)) { const x = u[ms]; out.push(`  ${k}: peak ${f(x.peak)}, area ${f(x.area)}, pool ${r.powers.map((p) => f(x.pool[p])).join(" / ")}, side ${f(x.side, 1)}`); }
    }
    return out;
}
