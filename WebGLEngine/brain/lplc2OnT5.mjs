// WebGLEngine/brain/lplc2OnT5.mjs -- UNNUMBERED (the version is chosen at the ship). LPLC2's cells on a detector that answers as T5's voltage does: brain/FLY_RETINOTOPY_RF_WIP.md Part 195, registered before this file.
//
// Part 194's membrane (brain/t5Voltage.mjs, its numbers from brain/t5VoltageRun.json, nothing refitted) for the four directions on the dark and the bright signals, given to the cells as every earlier detector was:
// rightward less leftward, downward less upward. The cells, the fits and the tests are Parts 173, 185 and 189's.
"use strict";
import * as E from "./lplc2Beside.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as T from "./t5Voltage.mjs";
import * as W from "./lplc2Slow.mjs";

const det = (name, mid, power, paths = ["off", "on"]) => Object.freeze({ name, mid, power, paths: Object.freeze(paths) });
/** The registered round: the detectors (the middle cell, the output's power, the light paths), the first three the candidates; the detector that walks along as a check and its published name; the bars and margins; how many ms lie between two readings. */
export const ONT5195 = Object.freeze({
    detectors: Object.freeze([det("T5 TM2", "Tm2", 2), det("T5 TM4", "Tm4", 2), det("T5 TM1", "Tm1", 2), det("T5 TM2 POWER 1", "Tm2", 1), det("T5 TM2 POWER 3", "Tm2", 3), det("T5 TM2 DARK", "Tm2", 2, ["off"])]), candidates: 3,
    known: "THREE MIXED 0.01", near: 0.25, under: 15, loomS: 0.001, stages: Object.freeze(["PLAIN", "BEND"]), beat: 7.49, by: 0.25, appears: O.ONSET151.fits, early: 0.5,
    every: Object.freeze({ growth: 5, 2.5: 20, 5: 10, 10: 5 }),
});
/** The detectors with Part 194's numbers: an arrangement is found by its middle cell. voltage: brain/t5VoltageRun.json. */
export function detectors195(voltage, r = ONT5195) {
    return r.detectors.map((d) => { const f = voltage.found.find((x) => x.arr.X === "Tm9" && x.arr.Y === d.mid && x.arr.Z === "Tm9" && x.arr.state === "mixed"); if (!f) throw new Error(`lplc2OnT5.detectors195: the voltage run has no arrangement for ${d.name}`); return { ...d, arr: f.arr, p: f.p }; });
}
/** The four input cells' filters those arrangements were found with: Tm9 raw, the others in control. table: t5of175's `filters`. */
export const filters195 = (table) => ({ Tm1: table.control.Tm1, Tm2: table.control.Tm2, Tm4: table.control.Tm4, Tm9: table.raw.Tm9 });
/** One detector's maps from the inputs' signals: rightward less leftward, downward less upward, over its light paths. */
export function maps195(d, sig, w, h = w, r = T.VOLT193) {
    const n = w * h, dh = new Float64Array(n), dv = new Float64Array(n), { a, m, i, r: back } = d.p, k = r.apart;
    for (const s of d.paths) {
        const x = sig[d.arr.X][s], y = sig[d.arr.Y][s], z = sig[d.arr.Z][s], one = (from, at, to) => { const e = a * x[from] + m * y[at], g = i * z[to], v = (e - back * g) / (1 + e + g); return v > 0 ? v ** d.power : 0; };
        for (let j = 0; j < h; j++) for (let c = k; c + k < w; c++) { const q = j * w + c; dh[q] += one(q - k, q, q + k) - one(q + k, q, q - k); }
        for (let j = k; j + k < h; j++) for (let c = 0; c < w; c++) { const q = j * w + c, g = k * w; dv[q] += one(q - g, q, q + g) - one(q + g, q, q - g); }
    }
    return { dh, dv, q: null };
}
/** The cells (compiled, discs) under every detector at once, and under Part 183's `known` ones: { NAME: course }, read every `every` frames counted from the growth's start both ways and held between. A detector with a `maker` (Part 201) makes its own maps: maker(w, every) gives a function of the signals, called at every reading in turn. A timed stimulus (theta) is drawn by `frameOf`, once a size. */
export function walk195(stim, cells, { W: w = P.POP.window, filters, detectors, known = [], every = 1, frameOf = null }) {
    const n = stim.n, from = stim.hold ? stim.hold[1] - 1 : 0, eyes = N.inputs175({ w, filters, r: { ...N.INPUTS175, cells: Object.keys(filters) } }), sums = W.sums177(cells, w), row = new Float64Array(cells.length);
    const out = Object.fromEntries([...detectors, ...known].map((d) => [d.name, { n, has: new Uint8Array(n), s: cells.map(() => new Float64Array(n)), hold: stim.hold, last: stim.last }])), reads = [], maps = detectors.map((d) => (d.maker ? d.maker(w, every) : (sig) => maps195(d, sig, w))); let room = null, size = null, f = null;
    const read = (name, maps, t) => { room = O.prepare151(maps, w, {}, room); sums(room, row); for (let i = 0; i < row.length; i++) out[name].s[i][t] = row[i]; };
    for (let t = 0; t < n; t++) {
        if (frameOf) { const th = stim.theta(t); if (th !== size) { size = th; f = frameOf(t); } } else f = stim.frame(t);
        const sig = eyes.step(f); if (!sig || (t - from) % every) continue; reads.push(t);
        detectors.forEach((d, i) => read(d.name, maps[i](sig), t)); for (const d of known) read(d.name, N.detect175(d.det, sig, w, w, d.c ?? null), t);
    }
    for (const c of Object.values(out)) { if (every === 1) { for (const t of reads) c.has[t] = 1; continue; } c.has.fill(1); for (const s of c.s) { let k = 0; for (const q of reads) for (; k <= q; k++) s[k] = s[q]; for (; k < n; k++) s[k] = s[reads[reads.length - 1]]; } }
    return out;
}
/** What the summed drive does while each growth's disc stands: the largest in the first `early` seconds and the last value of the wait, each over the growing disc's largest, meaned over the cells. */
export function stand195(grow, growths, r = ONT5195, dt = P.POP.step) {
    const tops = grow.s.map((s) => s.reduce((a, x, k) => (k >= grow.hold[1] && x > a ? x : a), 0)), mean = (c, get) => c.s.reduce((t, s, i) => t + get(s) / tops[i], 0) / tops.length;
    return growths.map((c) => { const [a, b] = c.hold, to = Math.min(b, a + Math.round(r.early / dt)); return { early: mean(c, (s) => s.subarray(a, to).reduce((m, x) => Math.max(m, x), 0)), end: mean(c, (s) => Math.max(0, s[b - 1])) }; });
}
/** An arm's rows brought down to the least of the three misses together, the first of a tie. */
export const least195 = (rows) => rows.reduce((a, x) => (x.three < a.three ? x : a));
const f2 = (x) => x.toFixed(2), num = (x) => String(Number(x.toPrecision(3))), set = (x) => `p ${x.expo}, decay ${x.tau} s${"K" in x ? `, K ${num(x.K)}` : ""}`, edge = (x) => { const e = S.edges173(x); return e.length ? ` (AT THE EDGE: ${e.join(" and ")})` : ""; };
/** An arm's words: Part 173's, and the appearance's. */
export const words195 = (x, r = ONT5195) => ({ ...S.words173(x), appearing: x.row.appearing <= r.appears ? "FITS" : "DOES NOT FIT" });
/** { stands, better } of an arm. */
export const ends195 = (x, r = ONT5195) => ({ stands: S.stands173(x) && words195(x, r).appearing === "FITS", better: x.row.three <= r.beat - r.by });
/** The arm of a detector (or of several) with the least three misses. arms: { "NAME STAGE": { row, ... } }. */
export const best195 = (arms, names, r = ONT5195) => names.flatMap((n) => r.stages.map((s) => S.arm173(n, s))).reduce((a, k) => (arms[k].row.three < arms[a].row.three ? k : a));
/** The verdict, in the registration's words. */
export function verdict195(run, r = ONT5195) {
    const names = r.detectors.slice(0, r.candidates).map((d) => d.name), at = best195(run.arms, names, r), x = run.arms[at], w = words195(x, r), say = (k) => { const e = ends195(run.arms[k], r); return `${e.stands ? "STANDS" : "DOES NOT STAND"}, ${e.better ? "BETTER" : "NOT BETTER"}`; }, all = names.map((n) => say(best195(run.arms, [n], r)));
    return `ON T5: BEST ${at} ${set(x.row)}${edge(x.row)}: GROWTHS ${f2(x.row.growths)} ${w.growths}, SPEEDS ${f2(x.row.speeds)} ${w.speeds}, APPEARING ${f2(x.row.appearing)} ${w.appearing}, FAST PEAKS ${w.fast}, WHOLE ${w.whole}, SILENCE ${w.silence}, TIMING ${w.timing}: ${say(at)} than ${r.beat} (${f2(x.row.three)}); ${new Set(all).size > 1 ? "MIDDLE CELL MATTERS" : "WHICHEVER THE MIDDLE CELL"}`;
}
/** A run (brain/lplc2OnT5Run.json) in lines. fly: { appears, curves, peaks }. */
export function report195(run, fly, r = ONT5195) {
    const list = (xs, d = 0) => xs.map((x) => x.toFixed(d)).join(", "), out = [`PART 195: ${run.counted} cells, ${run.settings} settings; ${run.checked}`, `THE FLY appearing ${list(fly.appears, 1)} %`, ...S.SPEEDS173.curves.map((v) => `THE FLY at ${v} deg/s: ${list(fly.curves[v])}`)];
    for (const d of r.detectors) {
        const own = run.own[d.name]; out.push(`${d.name}: standing disc, drive early ${list(own.stand.map((x) => 100 * x.early), 1)} %, at the end ${list(own.stand.map((x) => 100 * x.end), 1)} %; beside the target p ${own.target.expo}: SIZE ${f2(own.target.size)}, SPEED ${f2(own.target.speed)}`);
        for (const s of r.stages) {
            const k = S.arm173(d.name, s), x = run.arms[k], w = words195(x, r); out.push(`  ${s}: ${set(x.row)}${edge(x.row)}: three ${f2(x.row.three)}; growths ${list(x.misses, 2)} ${w.growths}, without the appearance ${f2(x.bare)}; speeds ${f2(x.row.speeds)} ${w.speeds}; appearing ${list(x.row.pct, 1)} %, miss ${f2(x.row.appearing)} ${w.appearing}`,
                `    peaks ${list(x.traces.map((t) => Math.max(...t)))} %; fast ${list(x.peaks)} against ${list(fly.peaks.slice(3))}, miss ${f2(x.fast)} ${w.fast}; whole ${list(x.whole, 2)} ${w.whole}; silent ${O.SILENT151.map((q) => `${q} ${f2(x.silent[q])}`).join(", ")} ${w.silence}; looms ${list(x.timing.times.map((t) => 1000 * t), 1)} ms (miss ${f2(1000 * x.timing.miss)} against ${f2(1000 * x.timing.without)}) ${w.timing}`,
                `    ${S.SPEEDS173.curves.map((v) => `at ${v} deg/s: ${list(x.curves[v])}`).join("; ")}; alone: growths ${f2(x.alone.growths)}, speeds ${f2(x.alone.speeds)}, appearing ${f2(x.alone.appearing)}`);
        }
    }
    out.push(`VERDICT: ${verdict195(run, r)}`); return out;
}
/** A detector's own size and speed curves beside Part 182's target, at the power of least score. courses: { speed: course }; target: target181's. */
export function own195(courses, target) { const all = E.owns183(Object.fromEntries(Object.entries(courses).map(([v, c]) => [v, E.parts183(c, Number(v), 1)]))), { expo, size, speed } = E.read183(all, target); return { expo, size, speed }; }
