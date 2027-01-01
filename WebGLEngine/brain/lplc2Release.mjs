// WebGLEngine/brain/lplc2Release.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Release-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 171 (registered first)
//
// WHAT AN LPLC2 AXON RELEASES, AND ITS CALCIUM AT OTHER SPEEDS OF GROWTH. The Giant Fiber gets each cell's output to a power measured at other Drosophila synapses, while the recording stays the slow leak of the output
// itself; and Part 169's two best settings are run, unchanged, on discs growing at six edge speeds. Outputs, stores and the bend are brain/lplc2Bend.mjs's.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as B from "./lplc2Bend.mjs";
import * as G from "./lplc2Growth.mjs";
import * as L from "./lplc2Linger.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as U from "./lplc2Output.mjs";

/** The registered round: the power and its two edges, the one named and not counted, the speeds, the diameters read, the growth's ends, and the three bars. */
export const RELEASE171 = Object.freeze({
    power: 3.4, edges: Object.freeze([3.0, 3.6]), named: 2.2, speeds: Object.freeze([2.5, 5, 10, 50, 100, 200]), fast: 10, slower: Object.freeze([2.5, 5]), diameters: Object.freeze(Array.from({ length: 17 }, (_, i) => 10 + 5 * i)),
    from: 5, to: 90, afterS: 0.5, foretold: 7.5, peaks: 10, apart: 1.5, arms: Object.freeze(["BEND", "TIRE"]),
});
/** A dark disc growing from 5 to 90 degrees at an edge speed, held 2 s first and a little after: Part 151's stimulus, its frames and its frame counts, at another speed. */
export function stimulus171(speed, { W = P.POP.window, step = P.POP.step, r = RELEASE171 } = {}) {
    if (!(speed > 0)) throw new Error(`lplc2Release.stimulus171: an edge speed above 0, got ${speed}`);
    const rate = 2 * speed, hold = Math.round(O.ONSET151.holdS / step), move = Math.round((r.to - r.from) / rate / step), after = Math.round(r.afterS / step); let at = null, kept = null;
    const size = (k) => { const j = k - hold; return k < 1 ? 0 : j <= 0 ? r.from : j >= move ? r.to : r.from + rate * j * step; };
    return { speed, n: 1 + hold + move + after, hold: [1, 1 + hold], last: hold + move, size, frame: (k) => { const d = size(k); if (d !== at) { at = d; kept = P.discFrame(d, W); } return kept; } };
}
/** The frames at which that disc has each diameter. */
export const frames171 = (speed, { step = P.POP.step, r = RELEASE171 } = {}) => r.diameters.map((d) => Math.round(O.ONSET151.holdS / step) + Math.round((d - r.from) / (2 * speed) / step));
/** An arm's outputs of a course: Part 169's row { arm, expo, u, refill }, with the store sized by the growing disc's totals. */
export const outputs171 = (course, row, totals) => { const c = L.course167(course, row.expo, 0); return row.arm === "BEND" ? c : B.tire169(c, row.u, totals, row.refill); };
/** What the Giant Fiber sums: every cell's output to the power n, frame by frame. */
export function release171(outputs, n) { if (!(n > 0)) throw new Error(`lplc2Release.release171: a power above 0, got ${n}`); return G.trace153(outputs, n); }
/** Each cell's calcium (Part 155's leak) at the frames asked for, and its largest from the motion's start on: { at: [cell][q], top: [cell] }. */
export function calcium171(outputs, tau, frames, dt = P.POP.step) {
    if (frames.some((k, i) => k < 0 || k >= outputs.n || (i && k < frames[i - 1]))) throw new Error("lplc2Release.calcium171: frames in order and inside the course");
    const a = Math.exp(-dt / tau), at = [], top = [];
    for (const y of outputs.s) { let c = 0, most = 0, q = 0; const row = new Array(frames.length).fill(0); for (let k = 0; k < outputs.n; k++) { if (outputs.has[k]) { c = c * a + y[k] * dt; if (k >= outputs.hold[1] && c > most) most = c; } while (q < frames.length && k === frames[q]) row[q++] = c; } at.push(row); top.push(most); }
    return { at, top };
}
/** The population's curves and peaks at every speed, in per cent of its own mean peak at the speed `fast`: `runs` { speed: outputs }. Each cell is in per cent of its own peak there and through the bend first. */
export function speeds171(runs, row, r = RELEASE171) {
    const K = row.arm === "BEND" ? row.K : Infinity, got = r.speeds.map((v) => calcium171(runs[v], row.tau, frames171(v, { r }))), ref = got[r.speeds.indexOf(r.fast)].top, dead = ref.filter((x) => !(x > 0)).length;
    if (dead) throw new Error(`lplc2Release.speeds171: ${dead} of ${ref.length} cells do not answer the growing disc`);
    const mean = (g, pick) => g.at.reduce((s, _, i) => s + U.bend165((100 * pick(g, i)) / ref[i], K), 0) / ref.length, curves = got.map((g) => r.diameters.map((_, q) => mean(g, (x, i) => x.at[i][q]))), most = Math.max(...curves[r.speeds.indexOf(r.fast)]);
    return { curves: Object.fromEntries(r.speeds.map((v, i) => [v, curves[i].map((x) => (100 * x) / most)])), peaks: got.map((g) => mean(g, (x, i) => x.top[i])) };
}
/** The figure's two panels in the same terms; refuses one with other speeds or diameters. */
export function fly171(fig, r = RELEASE171) {
    if (fig.diameters.join() !== r.diameters.join() || fig.curves.map((c) => c.edgeSpeed).join() !== [...r.slower, r.fast].join() || fig.peaks.map((p) => p.edgeSpeed).join() !== r.speeds.join()) throw new Error("lplc2Release.fly171: the figure's speeds or diameters are not the registered ones");
    const most = Math.max(...fig.curves[2].pct), top = fig.peaks[r.speeds.indexOf(r.fast)].pct; return { curves: Object.fromEntries(fig.curves.map((c) => [c.edgeSpeed, c.pct.map((x) => (100 * x) / most)])), peaks: fig.peaks.map((p) => (100 * p.pct) / top) };
}
/** The misses: { slower (both slower curves together), each (by speed, the fast one last), peaks (the speeds other than the fast one) }. */
export function misses171(model, fly, r = RELEASE171) {
    const flat = (x) => r.slower.flatMap((v) => x.curves[v]), rest = (x) => x.peaks.filter((_, i) => r.speeds[i] !== r.fast);
    return { slower: L.rms167(flat(model), flat(fly)), each: [...r.slower, r.fast].map((v) => L.rms167(model.curves[v], fly.curves[v])), peaks: L.rms167(rest(model), rest(fly)) };
}
/** One word from the readings at the power and its two edges. */
export const timing171 = (words) => { const kept = words.filter((w) => w === "KEPT").length; return kept === words.length ? "KEPT" : kept ? "NOT SETTLED" : "LOST"; };
/** Which stage the speeds speak for. */
export const stage171 = (arms, r = RELEASE171) => { const by = arms.TIRE.miss.slower - arms.BEND.miss.slower; return Math.abs(by) > r.apart ? (by > 0 ? "BEND" : "TIRE") : "NOT TOLD APART"; };
/** The words of one arm. x: { timing: [{ n, word, miss }] (the power, its edges, the named one), miss }. */
export const words171 = (x, r = RELEASE171) => ({ timing: timing171(x.timing.filter((t) => t.n !== r.named).map((t) => t.word)), speeds: x.miss.slower <= r.foretold ? "FORETOLD" : "NOT FORETOLD", peaks: x.miss.peaks <= r.peaks ? "FORETOLD" : "NOT FORETOLD" });
/** The choice, in the registration's words. */
export function choose171(arms, r = RELEASE171) {
    const up = r.arms.filter((k) => { const w = words171(arms[k], r); return w.timing === "KEPT" && w.speeds === "FORETOLD"; }), one = up.length === 2 ? stage171(arms, r) : up[0];
    return !up.length ? "NONE STANDS" : one === "NOT TOLD APART" ? "BOTH STAND, FITS NOT SETTLED" : `${one} STANDS, FIT NOT SETTLED`;
}
/** The verdict, in the registration's words. */
export function verdict171(run) {
    const f = (x) => x.toFixed(2), one = (k) => { const x = run.arms[k], w = words171(x); return `${k} TIMING ${w.timing} (miss ${f(1000 * x.timing[0].miss)} ms at ${x.timing[0].n}), SPEEDS ${w.speeds} (${f(x.miss.slower)}), PEAKS ${w.peaks} (${f(x.miss.peaks)})`; };
    return `RELEASE: ${RELEASE171.arms.map(one).join("; ")}; WHICH STAGE ${stage171(run.arms)}; ${choose171(run.arms)}`;
}
/** A run (brain/lplc2ReleaseRun.json) in lines, beside the figure. */
export function report171(run, fly) {
    const r = RELEASE171, f = (x, d = 1) => x.toFixed(d), list = (xs, d = 0) => xs.map((x) => f(x, d)).join(", "), at = (c) => { const m = Math.max(...c); return `${f(m)} % at ${r.diameters[c.indexOf(m)]} deg`; }, out = [`PART 171: ${run.counted} cells; ${run.checked}`];
    for (const v of [...r.slower, r.fast]) out.push(`THE FLY at ${v} deg/s: ${at(fly.curves[v])}; ${list(fly.curves[v])}`); out.push(`THE FLY'S peaks at ${r.speeds.join(", ")} deg/s: ${list(fly.peaks)}`);
    for (const k of r.arms) {
        const x = run.arms[k]; for (const t of x.timing) out.push(`${k}, power ${t.n}: looms ${list(t.times.map((s) => 1000 * s), 1)} ms, miss ${f(1000 * t.miss, 2)} against ${f(1000 * t.without, 2)}: ${t.word}`);
        for (const v of [...r.slower, r.fast]) out.push(`  at ${v} deg/s: miss ${f(x.miss.each[[...r.slower, r.fast].indexOf(v)], 2)}, ${at(x.curves[v])}; ${list(x.curves[v])}`); out.push(`  peaks ${list(x.peaks)}, miss ${f(x.miss.peaks, 2)}`);
    }
    out.push(`VERDICT: ${verdict171(run)}`); return out;
}
