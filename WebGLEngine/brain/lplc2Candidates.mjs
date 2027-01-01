// WebGLEngine/brain/lplc2Candidates.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Candidates-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 185 (registered first)
//
// THE TWO CANDIDATES THROUGH EVERY TEST: the detectors Part 184 read out beside LPLC2's own size and speed curves, walked, fitted and read as Part 173 did; what is new here is which they are, whether the fit wants the power the
// target wanted, and the words.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as O from "./lplc2Onset.mjs";
import * as S from "./lplc2Speeds.mjs";

/** The registered round: the candidates, the stages, the power Part 184 read for each, Part 178's joint miss to beat and by how much, and the detector that walks along as a check (its name here and there). */
export const CANDIDATES185 = Object.freeze({
    layers: Object.freeze(["THREE MIXED 0.01", "THREE CDM 0.001"]), stages: Object.freeze(["PLAIN", "BEND"]), powers: Object.freeze({ "THREE MIXED 0.01": 0.4, "THREE CDM 0.001": 0.3 }), beat: 7.56, by: 0.25, known: "THREE MIXED 0.0001", knownAs: "THREE MIXED",
});
/** AGREES if the fitted power is within one step of the grid of the target's. */
export function power185(layer, expo, expos = S.SPEEDS173.expos) { const a = expos.indexOf(CANDIDATES185.powers[layer]), b = expos.indexOf(expo); if (a < 0 || b < 0) throw new Error(`lplc2Candidates.power185: ${layer} at ${expo} is not on the grid`); return Math.abs(a - b) <= 1 ? "AGREES" : "DISAGREES"; }
/** A candidate's better stage by the joint miss, the first of a tie. arms: { "LAYER STAGE": { row } }. */
export const stage185 = (arms, layer) => CANDIDATES185.stages.map((s) => S.arm173(layer, s)).reduce((a, k) => (arms[k].row.joint < arms[a].row.joint ? k : a));
const f2 = (x) => x.toFixed(2), num = (x) => String(Number(x.toPrecision(3))), set = (x) => `p ${x.expo}, decay ${x.tau} s${"K" in x ? `, K ${num(x.K)}` : ""}`, edge = (row) => { const e = S.edges173(row); return e.length ? ` (AT THE EDGE: ${e.join(" and ")})` : ""; };
/** The verdict, in the registration's words. */
export function verdict185(run, r = CANDIDATES185) {
    const at = S.bestArm173(run.arms), x = run.arms[at], w = S.words173(x);
    return `CANDIDATES: ${Object.entries(run.arms).map(([k, a]) => `${k} ${set(a.row)}: ${f2(a.row.growths)}, ${f2(a.row.speeds)}`).join("; ")}; BEST ${at}${edge(x.row)} (GROWTHS ${w.growths}, SPEEDS ${w.speeds}, FAST PEAKS ${w.fast}, WHOLE ${w.whole}, SILENCE ${w.silence}, TIMING ${w.timing}) ${S.stands173(x) ? "STANDS" : "DOES NOT STAND"}, `
        + `${x.row.joint <= r.beat - r.by ? "BETTER" : "NOT BETTER"} than ${r.beat} (${f2(x.row.joint)}); POWER ${r.layers.map((l) => { const p = run.arms[stage185(run.arms, l)].row.expo; return `${l} ${p} ${power185(l, p)}`; }).join(", ")}`;
}
/** A run (brain/lplc2CandidatesRun.json) in lines. */
export function report185(run, fly) {
    const list = (xs, d = 0) => xs.map((x) => x.toFixed(d)).join(", "), out = [`PART 185: ${run.counted} cells, ${run.rows.length} settings; ${run.checked}`, ...S.SPEEDS173.curves.map((v) => `THE FLY at ${v} deg/s: ${list(fly.curves[v])}`)];
    for (const [k, x] of Object.entries(run.arms)) {
        const w = S.words173(x); out.push(`${k}: ${set(x.row)}${edge(x.row)}: joint ${f2(x.row.joint)}; growths ${list(x.misses, 2)} ${w.growths} (each ${list(x.each, 1)}); speeds ${f2(x.row.speeds)} ${w.speeds}`);
        for (const v of S.SPEEDS173.curves) out.push(`  at ${v} deg/s: ${list(x.curves[v])}`);
        out.push(`  partial peaks ${list(x.traces.map((t) => Math.max(...t)))} %; fast peaks ${list(x.peaks)} against ${list(fly.peaks.slice(3))}, miss ${f2(x.fast)} ${w.fast}; whole ${list(x.whole, 2)} ${w.whole}`, `  silent ${O.SILENT151.map((s) => `${s} ${f2(x.silent[s])}`).join(", ")} ${w.silence}; looms ${list(x.timing.times.map((t) => 1000 * t), 1)} ms (miss ${f2(1000 * x.timing.miss)} against ${f2(1000 * x.timing.without)}) ${w.timing}`);
        out.push(`  growths alone: ${set(x.alone.growths)}: ${f2(x.alone.growths.growths)}; speeds alone: ${set(x.alone.speeds)}: ${f2(x.alone.speeds.speeds)}`);
    }
    out.push(`VERDICT: ${verdict185(run)}`); return out;
}
