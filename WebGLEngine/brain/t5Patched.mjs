// WebGLEngine/brain/t5Patched.mjs -- UNNUMBERED (the version is chosen at the ship). Gate: brain/t5Patched-selfcheck.mjs. Command: tools/ship/takeT5Patched.mjs.
//
// T5 FROM INPUT CELLS AS PATCHED (brain/FLY_RETINOTOPY_RF_WIP.md Part 199, registered before this was written). Part 193's membrane with the four input cells' own voltage (brain/kohn2021TmFlash.json: Arenz's chain with a ceiling) against
// the same with Arenz's filters off calcium, both fitted to Part 193's fifteen numbers and the two HOLDs. What T5's recordings allow goes under LPLC2 by Part 195's command.
"use strict";
import * as T from "./t5Voltage.mjs";
import * as Z from "./lplc2OnT5.mjs";

const V = T.VOLT193, HOLDS = Object.freeze(["HOLD 4 160", "HOLD 4 320"]), det = (mid) => Object.freeze({ name: `T5 ${mid.toUpperCase()} REFITTED`, mid, power: 2, paths: Object.freeze(["off", "on"]) });
/** The registered numbers, Part 193's with the two HOLDs among the fitted ones. */
export const PATCH199 = Object.freeze({ ...V, holds: HOLDS, fit: Object.freeze([...V.fit, ...HOLDS]), walks: Object.freeze([...T.WALKS193, "FLASH 4 320"]), one: 0.2, better: 0.9, powers: Object.freeze([1, 2, 3]), sets: Object.freeze(["PATCHED", "IMAGED"]) });
/** The round under LPLC2, in ONT5195's shape: the MET set's best arrangement with each middle cell, squared. */
export const ON199 = Object.freeze({ ...Z.ONT5195, detectors: Object.freeze(["Tm2", "Tm4", "Tm1"].map(det)) });
/** Arenz's table with every cell's time constants and ceiling from its own voltage; the fields stay. Both states are the same cells. */
export function patched199(table, cells) { const f = Object.fromEntries(V.cells.map((c) => [c, { ...table.control[c], hp: cells[c].T, lp: cells[c].L, K: cells[c].K }])); return { control: f, raw: f }; }
/** A set's arrangements: patched cells have one state, so its thirty-six are twelve. */
export const arrangements199 = (set) => (set === "PATCHED" ? T.ARRANGEMENTS193.filter((a) => a.state === "control") : T.ARRANGEMENTS193);
/** The fly's side of the seventeen numbers; the single cell of the 320 ms HOLD borrows the other's spread. hold: brain/gruntman2019T5Hold.json. */
export function fly199(passing, flash, hold, r = PATCH199) {
    const v = hold.times["160"].map((x) => x.hold).sort((a, b) => a - b), n = v.length, mean = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1)), one = hold.times["320"][0].hold;
    return [...T.fly193(passing, flash, V.fit), { mid: n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2, sd, lo: v[0], hi: v[n - 1], n }, { mid: one, sd, lo: one - r.one, hi: one + r.one, n: 1 }];
}
/** What a fitted arrangement is: { score, inside, holds, fails, met }. x: { fit, held }, its seventeen and twelve numbers. */
export function met199(x, ff, fh, r = PATCH199) {
    const score = T.score193(x.fit, ff), inside = x.held === null ? 0 : T.inside193(x.held, fh).filter(Boolean).length, k = V.fit.length, holds = x.fit.slice(k), ok = T.inside193(holds, ff.slice(k)), fails = [score <= r.fits ? "" : "DOES NOT FIT", inside >= r.inside ? "" : "DOES NOT PREDICT", ok[0] ? "" : "HOLD 160 OUT", ok[1] ? "" : "HOLD 320 OUT"].filter(Boolean);
    return { score, inside, holds, fails, met: fails.length === 0 };
}
/** The least score of a list, the first of a tie. */
export const best199 = (list) => list.reduce((a, x) => (x.score < a.score ? x : a));
/** What the run says: each set's best, what it is, who is better, and the set that goes under LPLC2 (null: none is MET). run.sets: { PATCHED: [{ arr, p, score, fit, held }], IMAGED }. */
export function read199(run, ff, fh, r = PATCH199) {
    const set = Object.fromEntries(r.sets.map((s) => { const best = best199(run.sets[s]); return [s, { best, ...met199(best, ff, fh, r) }]; })), [a, b] = r.sets.map((s) => set[s].score), met = r.sets.filter((s) => set[s].met);
    return { set, word: a <= r.better * b ? "BETTER" : b <= r.better * a ? "WORSE" : "NO DIFFERENCE", goes: met.length ? met.reduce((x, s) => (set[s].score < set[x].score ? s : x)) : null };
}
/** The detectors for LPLC2 from the set that goes: { goes, table, filters, detectors }, or null; Part 195's four plain inputs are among the filters, for the detector that walks along. table: Arenz's, cells: brain/kohn2021TmFlash.json's. */
export function under199(run, table, cells, ff, fh, q = ON199, r = PATCH199) {
    const { goes } = read199(run, ff, fh, r); if (goes === null) return null; const own = goes === "PATCHED" ? patched199(table, cells) : table, state = (arr, c) => (arr.state === "raw" || (arr.state === "mixed" && c === "Tm9") ? "raw" : "control"), filters = Z.filters195(table);
    const detectors = q.detectors.map((d) => { const x = best199(run.sets[goes].filter((y) => y.arr.Y === d.mid)), name = (c) => { const s = state(x.arr, c), k = `${c} ${s}`; filters[k] = own[s][c]; return k; }; return { ...d, plain: x.arr, p: x.p, arr: { ...x.arr, X: name(x.arr.X), Y: name(x.arr.Y), Z: name(x.arr.Z) } }; });
    return { goes, table: own, filters, detectors };
}
const f2 = (x) => x.toFixed(2), n3 = (x) => String(Number(x.toPrecision(3))), say = (x) => `${x.X}, ${x.Y}, ${x.Z}, ${x.state}`, num = (p) => `a ${n3(p.a)}, m ${n3(p.m)}, i ${n3(p.i)}, r ${n3(p.r)}`;
/** The verdict, in the registration's words. lplc2: the run of `--round 199`, or null. */
export function verdict199(run, cells, ff, fh, lplc2 = null, r = PATCH199) {
    const q = read199(run, ff, fh, r), fit = V.cells.filter((c) => cells[c].fits), one = (s) => `${s} ${f2(q.set[s].score)} ${q.set[s].met ? "MET" : q.set[s].fails.join(" and ")}`;
    return `INPUTS: ${fit.length ? fit.join(", ") : "NONE"} FIT; ${one("PATCHED")}, ${one("IMAGED")}: PATCHED ${q.word}; ${q.goes === null ? "LPLC2 NOT ASKED" : lplc2 === null ? `LPLC2 NOT YET ASKED (${q.goes})` : Z.verdict195(lplc2, ON199).replace("ON T5: ", "")}`;
}
/** A run (brain/t5PatchedRun.json) in lines. */
export function report199(run, tm, ff, fh, edges, miss, lplc2 = null, r = PATCH199) {
    const q = read199(run, ff, fh, r), line = (c, x, f) => `  ${c}: ${f2(x)}, T5 ${f2(f.mid)} (${f2(f.lo)} to ${f2(f.hi)}) ${f2((x - f.mid) / f.sd)}`;
    return [...Object.entries(tm.cells).map(([c, x]) => `${c}: T ${n3(x.T)} s, L ${n3(x.L)} s, K ${n3(x.K)}, g ${n3(x.g)} mV: miss ${f2(x.miss)} mV of ${x.peak160}: ${x.fits ? "FITS" : "DOES NOT FIT"}; without the ceiling ${f2(x.linear.miss)}`),
        ...r.sets.flatMap((s) => { const { best, score, inside, met, fails } = q.set[s]; return [`${s}: ${say(best.arr)}; ${num(best.p)}: ${f2(score)}, ${inside} of ${r.held.length} held out in: ${met ? "MET" : fails.join(" and ")}`, ...r.fit.map((c, i) => line(c, best.fit[i], ff[i])), "  held out", ...r.held.map((c, i) => `${line(c, best.held[i], fh[i])}${T.inside193([best.held[i]], [fh[i]])[0] ? "" : " OUT"}`),
            `  edges to the power ${r.powers.map((p, i) => `${p}: ${f2(miss(run.edges[s][i], edges))}`).join(", ")}`, ...[...run.sets[s]].sort((a, b) => a.score - b.score).slice(0, 12).map((x) => { const w = met199(x, ff, fh, r); return `  ${say(x.arr)}: ${f2(x.score)}; ${num(x.p)}; ${w.inside} in; HOLD ${w.holds.map(f2).join(" and ")}`; })]; }),
        `VERDICT: ${verdict199(run, tm.cells, ff, fh, lplc2, r)}`];
}
