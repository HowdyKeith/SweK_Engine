// WebGLEngine/brain/lplc2SideBySide.mjs -- UNNUMBERED (the version is chosen at ship time), GATED (brain/lplc2SideBySide-selfcheck.mjs)
//
// AN APPEARING DISC BESIDE A GROWING ONE AT LPLC2's INPUTS (brain/FLY_RETINOTOPY_RF_WIP.md Part 205, registered first): eleven things that can be read off the voltages of the T5 detector that meets T5's recordings, each through the
// 83 cells as they stand, a plain calcium and nothing fitted. PLACES is the new one: a T5 cell counts only after the one some degrees behind it, on its own way, has answered.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as G from "./lplc2Growth.mjs";
import * as A from "./lplc2Layout.mjs";
import * as P from "./lplc2Population.mjs";
import * as X from "./lplc2Release.mjs";
import * as V from "./lplc2Ways.mjs";

const PLACES = [5, 10, 15].flatMap((d) => [0.1, 0.3, 1].map((t) => Object.freeze({ name: `PLACES ${d} ${t}`, d, t })));
export const SIDE205 = Object.freeze({
    places: Object.freeze(PLACES), names: Object.freeze(["SUM", "FADE", ...PLACES.map((x) => x.name)]), guess: "PLACES 10 0.3", as: Object.freeze({ SUM: "AS IT STANDS", FADE: "STEP 0" }),
    taus: Object.freeze([1.8, 1, 3]), sizes: Object.freeze([5, 20, 40, 60]), grows: Object.freeze(["5 to 20", "20 to 40", "40 to 60", "60 to 80"]), speeds: Object.freeze([2.5, 5, 50, 100, 200]), ref: 10, moving: Object.freeze([0, 1, 2]), fast: Object.freeze([2, 3, 4]),
    separates: 3, partly: 1.5, every: Object.freeze({ growth: 5, 2.5: 20, 5: 10, 10: 5 }), times: Object.freeze([50, 100, 200, 500, 1000, 2000]), beside: Object.freeze([1, 2]),
});
/** A place's MARK: the larger of the voltage now and the last mark, `keep` of which is left since. In place. */
export function mark205(mark, v, keep) { for (let q = 0; q < v.length; q++) { const m = mark[q] * keep; mark[q] = v[q] > m ? v[q] : m; } return mark; }
/** The four ways' voltages (right, left, down, up), each times the mark `d` degrees behind it on its own way; nought where nothing is behind. */
export function places205(v, marks, d, w, h = w) {
    const out = v.map(() => new Float64Array(w * h));
    for (let j = 0; j < h; j++) for (let c = 0; c < w; c++) {
        const q = j * w + c; if (c >= d) out[0][q] = v[0][q] * marks[0][q - d]; if (c + d < w) out[1][q] = v[1][q] * marks[1][q + d]; if (j >= d) out[2][q] = v[2][q] * marks[2][q - d * w]; if (j + d < h) out[3][q] = v[3][q] * marks[3][q + d * w];
    }
    return out;
}
/** A candidate's motion map maker on a detector (Part 201's kind: { paths, ... }), the way walk195 asks for it. */
export function maker205(d, place, w, every = 1, dt = P.POP.step) {
    const n = w * w, marks = d.paths.map(() => [0, 1, 2, 3].map(() => new Float64Array(n))), keep = Math.exp((-dt * every) / place.t);
    return (sig) => {
        const dh = new Float64Array(n), dv = new Float64Array(n);
        d.paths.forEach((s, at) => { const v = V.volts201(d, sig, s, w); v.forEach((m, k) => mark205(marks[at][k], m, keep)); const o = places205(v, marks[at], place.d, w); for (let q = 0; q < n; q++) { dh[q] += o[0][q] - o[1][q]; dv[q] += o[2][q] - o[3][q]; } });
        return { dh, dv, q: null };
    };
}
/** The eleven as walk195's detectors, in SIDE205's order. ways: Part 201's own detectors. */
export function detectors205(ways, r = SIDE205) {
    const of = (name) => { const d = ways.find((x) => x.name === name); if (!d) throw new Error(`lplc2SideBySide.detectors205: no way called ${name}`); return d; }, base = of(r.as.SUM);
    return [...Object.entries(r.as).map(([name, was]) => ({ ...of(was), name })), ...r.places.map((p) => ({ ...base, name: p.name, place: p, maker: (w, every) => maker205(base, p, w, every) }))];
}
/** One candidate's thirteen numbers at one decay, the mean of the cells, each a per cent of its own to the disc growing at 10 degrees/s; a growth's calcium starts at nought. layer: { grow, growths, speeds: { v: course } }. */
export function numbers205(layer, tau, r = SIDE205) {
    const b = { tau, rise: 0 }, top = (c) => G.peaks153(A.without187(c), 1, b).move, stand = (c) => G.peaks153(c, 1, b).hold, pct = (x, ref) => { let s = 0; for (let i = 0; i < x.length; i++) s += (100 * x[i]) / ref[i]; return s / x.length; }, ref = top(layer.grow), ref10 = top(layer.speeds[r.ref]);
    return { appear: layer.growths.map((c) => pct(stand(c), ref)), grow: layer.growths.map((c) => pct(top(c), ref)), speed: r.speeds.map((v) => pct(top(layer.speeds[v]), ref10)) };
}
/** The fly's thirteen. cells: brain/klapoetke2017FigED4.json, traces: ...FigED4g.json, peaks: Part 171's reading of ...FigED3.json, a peak for each of its speeds. */
export function fly205(cells, traces, peaks, r = SIDE205) {
    if (cells.sizesDeg.join() !== r.sizes.join() || traces.growths.map((g) => g.growth).join() !== r.grows.join()) throw new Error("lplc2SideBySide.fly205: the figures' discs are not the registered ones");
    const peak = (v) => { const i = X.RELEASE171.speeds.indexOf(v); if (i < 0) throw new Error(`lplc2SideBySide.fly205: no ${v} degrees/s`); return peaks[i]; }; return { appear: [...cells.staticPct], grow: traces.growths.map((g) => g.peakPct), speed: r.speeds.map((v) => (100 * peak(v)) / peak(r.ref)) };
}
/** The least of what must be answered over the greatest of what must not. Infinity when nothing appears. */
export function separation205(x, r = SIDE205) { const lo = Math.min(...r.moving.map((i) => x.grow[i]), ...r.fast.map((i) => x.speed[i])), hi = Math.max(...x.appear); return hi > 0 ? lo / hi : lo > 0 ? Infinity : 0; }
/** What the least of them is: the growth or the speed that limits. */
export function limit205(x, r = SIDE205) { const all = [...r.moving.map((i) => [r.grows[i], x.grow[i]]), ...r.fast.map((i) => [`${r.speeds[i]} deg/s`, x.speed[i]])]; return all.reduce((a, b) => (b[1] < a[1] ? b : a))[0]; }
export function miss205(x, fly) { const a = [...x.appear, ...x.grow, ...x.speed], b = [...fly.appear, ...fly.grow, ...fly.speed]; return Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length); }
export const word205 = (s, r = SIDE205) => (s >= r.separates ? "SEPARATES" : s >= r.partly ? "PARTLY" : "NO");
/** A candidate's reading from its numbers at the registered decays, the first of which speaks. */
export function read205(byTau, fly, r = SIDE205) { const s = byTau.map((x) => separation205(x, r)), words = s.map((x) => word205(x, r)); return { separations: s, word: words[0], firm: words.every((w) => w === words[0]), miss: miss205(byTau[0], fly), limit: limit205(byTau[0], r) }; }
/** The registered verdict over { name: read205 }: { word, best }. */
export function verdict205(reads) {
    const good = Object.entries(reads).filter(([, x]) => x.word === "SEPARATES" && x.firm).sort((a, b) => a[1].miss - b[1].miss);
    if (good.length) return { word: "A STAGE IS WORTH BUILDING", best: good[0][0] }; return { word: Object.values(reads).every((x) => x.word === "NO") ? "NOTHING LOCAL WILL DO" : "HALF AN ANSWER", best: null };
}
/** SUM's drive, the mean of the cells, a per cent of the growing disc's greatest: at each registered ms after the disc of 20 and of 40 degrees appears, and after the growth starts. */
export function beside205(layer, r = SIDE205, dt = P.POP.step) {
    const mean = (c, k) => c.s.reduce((a, s) => a + Math.max(0, s[k]), 0) / c.s.length, g = layer.grow; let top = 0; for (let k = g.hold[1]; k < g.n; k++) top = Math.max(top, mean(g, k)); const at = (c, from) => r.times.map((ms) => (100 * mean(c, from + Math.round(ms / 1000 / dt) - 1)) / top);
    return { appearing: Object.fromEntries(r.beside.map((i) => [r.sizes[i], at(layer.growths[i], layer.growths[i].hold[0])])), growing: at(g, g.hold[1]) };
}
/** A run (brain/lplc2SideBySideRun.json) in lines. */
export function report205(run, fly, r = SIDE205) {
    const f = (x) => x.toFixed(1), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : "all"), line = (x) => `appear ${x.appear.map(f).join(", ")}; grow ${x.grow.map(f).join(", ")}; speed ${x.speed.map(f).join(", ")}`, reads = Object.fromEntries(r.names.map((n) => [n, read205(run.numbers[n], fly, r)])), v = verdict205(reads);
    const out = [`PART 205: ${run.counted} cells, ${run.seconds} s; per cent of the disc growing at ${r.ref} deg/s; appear ${r.sizes.join(", ")} degrees; grow ${r.grows.join(", ")}; speed ${r.speeds.join(", ")} deg/s`, `THE FLY: ${line(fly)}; separation ${f2(separation205(fly, r))}`];
    for (const n of r.names) { const q = reads[n]; out.push(`${n}: ${q.word}${q.firm ? "" : ", NOT FIRM"}, separation ${q.separations.map(f2).join(", ")} at ${r.taus.join(", ")} s (least at ${q.limit}); miss ${f2(q.miss)}`, `  ${line(run.numbers[n][0])}`); }
    out.push(`SUM side by side at ${r.times.join(", ")} ms: growing ${run.beside.growing.map(f).join(", ")}; ${Object.entries(run.beside.appearing).map(([d, x]) => `${d} degrees appearing ${x.map(f).join(", ")}`).join("; ")}`, `VERDICT: ${v.word}${v.best ? `: ${v.best}` : ""}`); return out;
}
