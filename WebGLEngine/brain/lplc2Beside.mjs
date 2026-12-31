// WebGLEngine/brain/lplc2Beside.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Beside-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 183 (registered first)
//
// DETECTORS BESIDE THE FLY'S OWN SIZE AND SPEED CURVES. Part 175's detectors in every state of their inputs' filters the paper gives, and THREE over its constant, all walked at once: the filters on every frame, the maps and the
// cells' sums only every few (a detector keeps nothing of its own past them). Each is read by one score beside Part 182's target.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as W from "./lplc2Slow.mjs";
import * as Y from "./lplc2Both.mjs";

const cs = Object.freeze([0.0001, 0.001, 0.01, 0.1, 1]), three = ["CONTROL", "CDM", "MIXED", "RAW"].flatMap((state) => cs.map((c) => Object.freeze({ name: `THREE ${state} ${c}`, det: "THREE", state, c })));
/** The registered round: the detectors (EYE apart), THREE's constants, how thinly each speed is read (frames), and Part 182's score to beat and by how much. */
export const BESIDE183 = Object.freeze({
    detectors: Object.freeze([...["CONTROL", "CDM", "RAW"].map((state) => Object.freeze({ name: `TM1 ${state}`, det: "TM1", state })), ...["CONTROL", "CDM"].map((state) => Object.freeze({ name: `TM9 ${state}`, det: "TM9", state })), ...three]), cs,
    every: Object.freeze({ 2.5: 20, 5: 10, 10: 5, 50: 1, 100: 1, 200: 1 }), beat: 1.65, by: 0.1, ends: Object.freeze([2.5, 100, 200]), end: 1.5, sameF: 1, sameG: 0.02, old: Object.freeze({ "THREE MIXED 0.0001": "THREE MIXED", "THREE RAW 0.001": "THREE RAW" }),
});
/** The name an input's signal has in a state: MIXED is Tm1 and Tm2 in CONTROL and Tm9 in RAW. */
export const input183 = (cell, state) => `${cell} ${state !== "MIXED" ? state : cell === "Tm9" ? "RAW" : "CONTROL"}`;
/** The nine filters by that name, from the paper's table (t5of175's `filters`). */
export const filters183 = (table) => Object.fromEntries(["control", "cdm", "raw"].flatMap((st) => N.INPUTS175.cells.map((cell) => [`${cell} ${st.toUpperCase()}`, table[st][cell]])));
/** The cells (compiled, discs) under every detector at once: { NAME: course }, a course's `has` set only on the frames read: every `every` from the growth's start on, or, at 1, all of them. A timed stimulus (theta) is drawn by `frameOf`, once a size. */
export function course183(stim, cells, { W: w = P.POP.window, filters, every, detectors = BESIDE183.detectors, frameOf = null }) {
    const n = stim.n, from = stim.hold ? stim.hold[1] - 1 : 0, eyes = N.inputs175({ w, filters, r: { ...N.INPUTS175, cells: Object.keys(filters) } }), sums = W.sums177(cells, w), row = new Float64Array(cells.length), out = Object.fromEntries(detectors.map((d) => [d.name, { n, has: new Uint8Array(n), s: cells.map(() => new Float64Array(n)), hold: stim.hold, last: stim.last }])); let room = null, size = null, f = null;
    for (let t = 0; t < n; t++) {
        if (frameOf) { const th = stim.theta(t); if (th !== size) { size = th; f = frameOf(t); } } else f = stim.frame(t);
        const sig = eyes.step(f); if (!sig || (every > 1 && (t <= from || (t - from) % every))) continue;
        for (const d of detectors) { const o = out[d.name], at = Object.fromEntries(N.INPUTS175.cells.map((cell) => [cell, sig[input183(cell, d.state)]])); room = O.prepare151(N.detect175(d.det, at, w, w, d.c ?? null), w, {}, room); o.has[t] = 1; sums(room, row); for (let i = 0; i < row.length; i++) o.s[i][t] = row[i]; }
    }
    return out;
}
/** A course walked whole, as if read every `every` frames: its `has` is course183's own at that thinning. */
export const thin183 = (course, every) => { const from = course.hold[1] - 1; return { ...course, has: course.has.map((h, t) => (h && (every === 1 || (t > from && (t - from) % every === 0)) ? 1 : 0)) }; };
/** Part 181's numbers of one speed at every power from a course read every `every` frames: each reading stands for as many. */
export const parts183 = (course, v, every, expos = Y.BOTH181.expos) => expos.map((e) => { const q = Y.speed181(course, v, e); return { bins: q.bins, totals: q.totals.map((t) => t * every) }; });
/** A detector's own f and g at every power. byV: { speed: parts183 }. */
export const owns183 = (byV, expos = Y.BOTH181.expos) => expos.map((e, i) => Y.join181(Object.fromEntries(Object.entries(byV).map(([v, p]) => [v, p[i]])), e));
/** Whether two readings of one detector are the same within the registered margins: { same, f (largest gap, points), g (largest gap, a part of it) }. */
export function same183(a, b, r = BESIDE183) { let f = 0, g = 0; a.forEach((x, i) => { x.f.forEach((q, j) => { f = Math.max(f, Math.abs(q - b[i].f[j])); }); for (const v of Y.BOTH181.speeds) g = Math.max(g, Math.abs(x.g[v] / b[i].g[v] - 1)); }); return { same: a.length === b.length && f <= r.sameF && g <= r.sameG, f, g }; }
/** One number for a size and a speed beside the target: 1 or less exactly when both are RIGHT. */
export const score183 = (q, r = Y.BOTH181) => Math.max(q.size / r.size, Math.log(q.speed) / Math.log(r.speed));
/** A detector at its power of least score: { expo, size, speed, score, own }. */
export const read183 = (owns, target) => owns.map((own) => { const q = Y.beside181(own, target); return { expo: own.expo, size: q.size, speed: q.speed, score: score183(q), own }; }).reduce((a, b) => (b.score < a.score ? b : a));
export const word183 = (q, r = Y.BOTH181) => (q.size <= r.size ? (q.speed <= r.speed ? "BOTH RIGHT" : "SIZE ONLY") : q.speed <= r.speed ? "SPEED ONLY" : "NEITHER");
/** The ends of g the detector has: those speeds where its g over the fly's is within the registered factor. */
export const ends183 = (q, target, r = BESIDE183) => r.ends.filter((v) => { const x = q.own.g[v] / target.g[v]; return Math.max(x, 1 / x) <= r.end; });   // no g at all (null) is infinitely far
/** The best detector of a run and its words. owns: { NAME: owns183 }; targets: [the chosen arm's, the other's]. */
export function best183(owns, [first, second], r = BESIDE183) {
    const read = Object.fromEntries(Object.entries(owns).map(([k, o]) => [k, read183(o, first)])), at = Object.keys(read).reduce((a, k) => (read[k].score < read[a].score ? k : a)), q = read[at], other = read183(owns[at], second), d = r.detectors.find((x) => x.name === at);
    return { read, at, q, word: word183(q), other, settled: word183(other) === word183(q) ? "SETTLED" : "NOT SETTLED", ends: ends183(q, first), better: q.score <= r.beat - r.by ? "BETTER" : "NOT BETTER", edge: d?.det === "THREE" && (d.c === r.cs[0] || d.c === r.cs[r.cs.length - 1]) };
}
const f2 = (x) => x.toFixed(2), sig = (x) => (x === null ? "none" : String(Number(x.toPrecision(3)))), at = (q) => `${f2(q.score)} (${f2(q.size)}, ${f2(q.speed)}) at p ${q.expo}`;
/** The verdict, in the registration's words. */
export function verdict183(run, targets, r = BESIDE183) {
    const b = best183(run.own, targets), shown = Object.keys(b.read).filter((k) => !k.startsWith("THREE")), states = ["CONTROL", "CDM", "MIXED", "RAW"].map((s) => r.detectors.filter((d) => d.det === "THREE" && d.state === s && b.read[d.name]).map((d) => d.name).reduce((a, k) => (a === null || b.read[k].score < b.read[a].score ? k : a), null)).filter(Boolean);
    return `BESIDE: ${[...shown, ...states].map((k) => `${k} ${at(b.read[k])}`).join("; ")}; BEST ${b.at} at p ${b.q.expo} ${f2(b.q.score)} ${b.word} ${b.settled}${b.edge ? " (AT THE EDGE)" : ""}, ENDS ${b.ends.length ? b.ends.join(", ") : "none"}, ${b.better} than ${r.beat}`;
}
/** A run (brain/lplc2BesideRun.json) in lines. */
export function report183(run, targets) {
    const V = Y.BOTH181.speeds, list = (xs, d = 0) => xs.map((x) => x.toFixed(d)).join(", "), b = best183(run.own, targets), out = [`PART 183: ${Object.keys(run.own).length} detectors, ${run.counted} cells; ${run.checked}`, `THE TARGET: f ${list(Y.percent181(targets[0].f))}; g at ${V.join(", ")}: ${V.map((v) => sig(targets[0].g[v])).join(", ")}`];
    for (const [k, q] of Object.entries(b.read).sort((x, y) => x[1].score - y[1].score)) out.push(`${k}: ${at(q)} ${word183(q)}; f ${list(q.own.f)}; g over the fly's ${V.map((v) => (targets[0].g[v] === null ? "none" : f2(q.own.g[v] / targets[0].g[v]))).join(", ")}; apart ${q.own.apart.toFixed(1)}; beside the other target ${at(read183(run.own[k], targets[1]))}`);
    out.push(`VERDICT: ${verdict183(run, targets)}`); return out;
}
