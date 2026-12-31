// WebGLEngine/brain/lplc2Layout.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Layout-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 187 (registered first)
//
// THE CELL'S OWN LAYOUT. LPLC2's sub-fields moved out or in, made wider or narrower, or laid where the synapses are, and what they subtract made stronger or weaker, all under one detector; which of them the synapses allow; and a
// screen that walks them all at once, reading the cells every few frames, scored by the fit's own joint miss.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as G from "./lplc2Growth.mjs";
import * as L from "./lplc2Linger.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as V from "./lplc2Weight.mjs";

const times = (o, r) => (o === 1 && r === 1 ? "AS IT STANDS" : `OFFSET ${o} RADIUS ${r}`), one = (x) => Object.freeze({ kind: "discs", offset: 1, radius: 1, sub: 1, ...x });
/** The registered round: the layouts, how far from MEASURED's rings is allowed, how thinly the screen reads (frames), the screen's agreement, how much under AS IT STANDS is BETTER, and the bar for a disc that appears. */
export const LAYOUT187 = Object.freeze({
    layouts: Object.freeze([...[0.5, 1, 1.5].flatMap((offset) => [0.75, 1, 1.25, 1.5].map((radius) => one({ name: times(offset, radius), offset, radius }))), ...[0, 2, 4].map((sub) => one({ name: `SUBTRACTION ${sub}`, sub })), ...[0, 1, 2].map((sub) => one({ name: sub === 1 ? "MEASURED" : `MEASURED SUBTRACTION ${sub}`, kind: "measured", sub }))]),
    stands: "AS IT STANDS", measured: "MEASURED", detector: "THREE", state: "MIXED", c: 0.0001, allowed: 0.1, every: Object.freeze({ growth: 5, 2.5: 20, 5: 10, 10: 5 }), near: 0.25, under: 15, by: 0.25, appears: O.ONSET151.fits, thirds: Object.freeze([4, 9]),
});
/** One cell's arms (offset and radius) at a layout. */
export const arms187 = (arms, l) => (l.offset === 1 && l.radius === 1 ? arms : Object.fromEntries(Object.entries(arms).map(([a, q]) => [a, { ...q, offset: q.offset * l.offset, radius: q.radius * l.radius }])));
/** One cell's options at a layout: its arms, and both inhibitions' weights scaled together. */
export const options187 = (arms, field, l) => G.cellOptionsFor153(arms187(arms, l), field, { ...G.AS_IT_STANDS, lpiWeight: l.sub, tangentialWeight: l.sub });
/** Half the summed difference of two sets of shares by ring. */
export const apart187 = (a, b) => a.reduce((t, x, i) => t + Math.abs(x - b[i]), 0) / 2;
export const word187 = (apart, r = LAYOUT187) => (apart <= r.allowed ? "ALLOWED" : "RULED OUT");
/** Every layout's cells under one detector at once: { NAME: course } read every `every` frames, counted from the growth's start both ways. layouts: { NAME: weighted cells }; `model` { step(frame) -> signals, maps(signals) -> { dh, dv, q } }. */
export function walk187(stim, layouts, { W = P.POP.window, model, every }) {
    const names = Object.keys(layouts), n = stim.n, from = stim.hold[1] - 1, out = Object.fromEntries(names.map((k) => [k, { n, has: new Uint8Array(n), s: layouts[k].map(() => new Float64Array(n)), hold: stim.hold, last: stim.last }])); let room = null;
    for (let t = 0; t < n; t++) {
        const sig = model.step(stim.frame(t)); if (!sig || (t - from) % every) continue;
        room = O.prepare151(model.maps(sig), W, {}, room); for (const k of names) { const o = out[k]; o.has[t] = 1; layouts[k].forEach((c, i) => { o.s[i][t] = V.sum161(c, room, W); }); }
    }
    return out;
}
/** Part 175's detector as walk187 wants it: the filters every frame, the maps when asked. */
export function model187(filters, r = LAYOUT187, w = P.POP.window) { const eyes = N.inputs175({ w, filters }); return { step: (f) => eyes.step(f), maps: (sig) => N.detect175(r.detector, sig, w, w, r.c) }; }
/** A thin course made whole: each reading stands for the frames since the last, the last for those after it. */
export function filled187(course) {
    const { n, has } = course, reads = []; for (let k = 0; k < n; k++) if (has[k]) reads.push(k); if (!reads.length) throw new Error("lplc2Layout.filled187: a course nobody read");
    return { ...course, has: new Uint8Array(n).fill(1), s: course.s.map((s) => { const y = new Float64Array(n); let k = 0; for (const q of reads) for (; k <= q; k++) y[k] = s[q]; for (; k < n; k++) y[k] = s[reads[reads.length - 1]]; return y; }) };
}
/** A course as if the disc's appearance and its wait had been nought. */
export const without187 = (course) => ({ ...course, s: course.s.map((s) => s.map((x, k) => (k < course.hold[1] ? 0 : x))) });
/** What a disc's appearance gives: each growth's peak in its wait, in per cent of the growing disc's, meaned over the cells, at a fit's power and decay; `miss` its rms from the fly's four. */
export function appears187(grow, growths, row, flyPct, r = LAYOUT187) {
    const b = { tau: row.tau, rise: 0 }, of = (c) => G.peaks153(L.course167(c, row.expo, 0), 1, b), tops = of(grow).move, pct = growths.map((c) => of(c).hold.reduce((a, x, i) => a + (100 * x) / tops[i], 0) / tops.length), miss = L.rms167(pct, flyPct);
    return { pct, miss, word: miss <= r.appears ? "FITS" : "DOES NOT FIT" };
}
/** A layout's screen: Part 173's PLAIN rows from its whole courses { grow, growths, speeds }, or null if a cell does not answer the growing disc. fly: { growths, curves }. */
export function screen187(layer, fly, name) { return G.peaks153(L.course167(layer.grow, 1, 0), 1, { tau: 1, rise: 0 }).move.every((t) => t > 0) ? S.SPEEDS173.expos.flatMap((expo) => S.scan173(layer, fly, name, "PLAIN", expo)) : null; }
export const least187 = (rows) => rows.reduce((a, x) => (x.joint < a.joint ? x : a));
/** The rms miss over the first, the middle and the last readings of the three curves. */
export function thirds187(curves, fly, r = LAYOUT187) { const [a, b] = r.thirds, of = (f) => { let s = 0, n = 0; for (const v of S.SPEEDS173.curves) fly[v].forEach((y, i) => { if (f(i)) { s += (curves[v][i] - y) ** 2; n++; } }); return Math.sqrt(s / n); }; return [of((i) => i < a), of((i) => i >= a && i < b), of((i) => i >= b)]; }
/** The largest gap between two sets of rows' joint misses at the same settings, over those where `known`'s is under the limit. */
export function gap187(rows, known, r = LAYOUT187) { let worst = 0, n = 0; for (const x of known) { if (!(x.joint < r.under)) continue; const y = rows.find((q) => q.expo === x.expo && q.tau === x.tau); if (!y) throw new Error("lplc2Layout.gap187: a setting is missing"); worst = Math.max(worst, Math.abs(x.joint - y.joint)); n++; } return { worst, n }; }
/** The screen's choices, by the joint miss without the appearance. screen: { NAME: { row (without), kept (with), appears, apart } | null (not admissible) }. { allowed, all, full: the layouts of stage 2, no name twice }. */
export function choose187(screen, r = LAYOUT187) {
    const names = Object.keys(screen).filter((k) => screen[k] !== null), least = (ks) => ks.reduce((a, k) => (screen[k].row.joint < screen[a].row.joint ? k : a)), all = least(names), allowed = least(names.filter((k) => word187(screen[k].apart, r) === "ALLOWED"));
    return { allowed, all, full: [...new Set([allowed, ...(names.includes(r.measured) ? [r.measured] : []), all])] };
}
/** A stage-2 layout's better stage, PLAIN if they tie. */
export const stage187 = (arms, name) => ["PLAIN", "BEND"].map((s) => S.arm173(name, s)).reduce((a, k) => (arms[k].row.joint < arms[a].row.joint ? k : a));
const f2 = (x) => x.toFixed(2), num = (x) => String(Number(x.toPrecision(3))), set = (x) => `p ${x.expo}, decay ${x.tau} s${"K" in x ? `, K ${num(x.K)}` : ""}`;
/** The verdict, in the registration's words. */
export function verdict187(run, r = LAYOUT187) {
    const c = choose187(run.screen, r), j = (k) => (run.screen[k] ? `${f2(run.screen[k].row.joint)} (${f2(run.screen[k].kept.joint)} with the appearance)` : "NOT ADMISSIBLE"), base = run.screen[r.stands].row.joint;
    return `LAYOUT: AS IT STANDS ${j(r.stands)}; BEST ALLOWED ${c.allowed} ${j(c.allowed)}; BEST OF ALL ${c.all} ${j(c.all)} ${word187(run.screen[c.all].apart, r)}; MEASURED ${j(r.measured)}; ${c.full.map((k) => { const x = run.arms[stage187(run.arms, k)], w = S.words173(x); return `${k} (GROWTHS ${w.growths}, SPEEDS ${w.speeds}, FAST PEAKS ${w.fast}, WHOLE ${w.whole}, SILENCE ${w.silence}, TIMING ${w.timing}, APPEARANCE ${x.appears.word}) ${S.stands173(x) && x.appears.word === "FITS" ? "STANDS" : "DOES NOT STAND"}, ${run.screen[k].row.joint <= base - r.by ? "BETTER" : "NOT BETTER"} than as it stands`; }).join("; ")}`;
}
/** A run (brain/lplc2LayoutRun.json) in lines. */
export function report187(run, fly, r = LAYOUT187) {
    const list = (xs, d = 0) => xs.map((x) => x.toFixed(d)).join(", "), out = [`PART 187: ${run.counted} cells, ${Object.keys(run.screen).length} layouts; ${run.checked}`], sorted = Object.entries(run.screen).sort((a, b) => (a[1]?.row.joint ?? Infinity) - (b[1]?.row.joint ?? Infinity));
    for (const [k, x] of sorted) out.push(x === null ? `${k}: NOT ADMISSIBLE` : `${k}: without the appearance joint ${f2(x.row.joint)} (growths ${f2(x.row.growths)}, speeds ${f2(x.row.speeds)}) at ${set(x.row)}; with it ${f2(x.kept.joint)} (growths ${f2(x.kept.growths)}, speeds ${f2(x.kept.speeds)}) at ${set(x.kept)}, appearing ${list(x.appears.pct, 1)} %; speeds by thirds ${list(x.thirds, 1)}; rings off by ${x.apart.toFixed(3)} ${word187(x.apart, r)}`);
    for (const v of S.SPEEDS173.curves) out.push(`THE FLY at ${v} deg/s: ${list(fly.curves[v])}`);
    for (const [k, x] of Object.entries(run.arms)) {
        const w = S.words173(x); out.push(`${k}: ${set(x.row)}: joint ${f2(x.row.joint)}; growths ${list(x.misses, 2)} ${w.growths} (each ${list(x.each, 1)}); speeds ${f2(x.row.speeds)} ${w.speeds}`); for (const v of S.SPEEDS173.curves) out.push(`  at ${v} deg/s: ${list(x.curves[v])}`);
        out.push(`  fast peaks ${list(x.peaks)} against ${list(fly.peaks.slice(3))}, miss ${f2(x.fast)} ${w.fast}; whole ${list(x.whole, 2)} ${w.whole}`, `  silent ${O.SILENT151.map((s) => `${s} ${f2(x.silent[s])}`).join(", ")} ${w.silence}; looms ${list(x.timing.times.map((t) => 1000 * t), 1)} ms (miss ${f2(1000 * x.timing.miss)}) ${w.timing}; appearing ${list(x.appears.pct, 1)} % (miss ${f2(x.appears.miss)}) ${x.appears.word}`);
    }
    out.push(`VERDICT: ${verdict187(run, r)}`); return out;
}
