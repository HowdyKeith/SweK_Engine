// WebGLEngine/tools/ship/flyEscapeEarlyWarning.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// DOES A LATER WARNING CATCH MORE FAILED TRAININGS (escape round 31 of this series; registered in brain/FLY_ESCAPE_EARLY_WARNING_WIP.md before this file existed). Round 29 found a W90
// training whose own return at iteration 25 is below 0.673 fails more often, but that warning caught only half the failures. Only W90 trains here: rounds 28 and 29's W90, unchanged (round 15's
// recipe, started at the reflex, the real circuit read from the two Giant Fibres, round 27's scene of 57 numbers), on fresh draws 2101-2388.
//   OLD  flags a training whose return at iteration 25 is below 0.673 (round 29's rule)
//   NEW  flags a training whose return at iteration 75 is below 0.680 (chosen on rounds 28 and 29's 480 committed trainings; said in the registration)
// A training FAILS when its audit score is below 0.72.
// R1: over all 288 trainings, flagged by NEW against failed: Fisher's exact test (round 29's), two-sided, alpha 0.01.
// R2: over the failed trainings, NEW alone against OLD alone: the exact binomial test at one half (McNemar's exact test), two-sided, alpha 0.01. No correction across the two.
// The command is tools/ship/takeFlyEscapeEarlyWarning.mjs; the gate tools/ship/flyEscapeEarlyWarning-selfcheck.mjs.
//
//   DRAWS, RESULTS, FAIL_BELOW, OLD, NEW, ROUND, ALPHA, FLOORS, RECIPE, WEIGHTS, WORDS, IN_PART, INPUTS
//   trainJob(s, recipe?); floorsOf(); flagged(rule, record); mcnemar(newCaught, oldCaught); checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { EDGE_START } from "./flyEscapeVision.mjs";
import * as FP from "./flyEscapeRfPositions.mjs";
import * as RF from "./flyEscapeRfFail.mjs";
import * as P29 from "./flyEscapeW90Rescue.mjs";
import { MaskedCircuitPolicy, maskedWeightCount } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 288 }, (_, k) => 2101 + k)), RESULTS = "brain/flyEscapeEarlyWarningRound.jsonl", FAIL_BELOW = P29.FAIL_BELOW;
export const OLD = Object.freeze({ it: 25, line: 0.673 }), NEW = Object.freeze({ it: 75, line: 0.680 });
export const IN_PART = FP.IN_PART;
export const INPUTS = Object.freeze({ W90: RF.INPUTS.W90 });
const CELLS = T.NEURON_ORDER.length, REAL = Object.freeze(T.EDGES.map((e) => [e[0], e[1]]));
const arm = (inputs) => ({ weights: maskedWeightCount(CELLS, inputs.length, REAL.length, T.GF.length), under: T.GF.length, circuit: () => ({ units: CELLS, edges: REAL }),
    make: () => ({ obsDim, seed } = {}) => new MaskedCircuitPolicy({ obsDim, units: CELLS, inputs: [...inputs], edges: REAL, outputs: [...T.GF], edgeStart: [...EDGE_START], seed: seed ?? 1234 }) });
export const ROUND = makeEscapeRound({ ...ROUND3, sides: true, fields: FP.SCENE_FIELDS, seeds: DRAWS, results: RESULTS, arms: { W90: arm(INPUTS.W90), SIDES: arm(RF.INPUTS.SIDES) }, lead: "W90", versus: ["SIDES"] });   // the factory asks for two arms; SIDES is never trained here
export const { ALPHA, FLOORS, RECIPE } = ROUND, WEIGHTS = ROUND.WEIGHTS;
export const WORDS = Object.freeze({
    R1: Object.freeze(["A TRAINING BEHIND AT ITERATION 75 FAILS MORE OFTEN", "A TRAINING BEHIND AT ITERATION 75 FAILS LESS OFTEN", "A TRAINING BEHIND AT ITERATION 75 CANNOT BE TOLD APART ON FAILING"]),
    R2: Object.freeze(["THE WARNING AT ITERATION 75 CATCHES MORE FAILURES THAN THE WARNING AT ITERATION 25", "THE WARNING AT ITERATION 75 CATCHES FEWER FAILURES THAN THE WARNING AT ITERATION 25",
        "THE WARNING AT ITERATION 75 CANNOT BE TOLD APART FROM THE WARNING AT ITERATION 25 ON FAILURES CAUGHT"]),
});
const J = JSON.stringify;

export function trainJob(s, recipe = RECIPE) { return ROUND.trainOne("W90", s, recipe); }
export function floorsOf() { return ROUND.floors(); }
export const retAt = P29.retAt, fisher = P29.fisher;
/** A rule's flag on a training: its own return at the rule's iteration is below the rule's line. */
export function flagged(rule, r) { const v = retAt(r, rule.it); if (v === null) throw new Error(`flyEscapeEarlyWarning.flagged: no return at iteration ${rule.it}`); return v < rule.line; }
/** McNemar's exact test over the failed trainings: NEW alone above, OLD alone below. */
export function mcnemar(nw, od) {
    const d = nw.map((x, i) => (x === od[i] ? null : x ? 1 : -1)).filter((x) => x !== null), t = d.length ? signTest(d, 0) : { above: 0, below: 0, p: 1 };
    return { newOnly: t.above, oldOnly: t.below, both: nw.filter((x, i) => x && od[i]).length, neither: nw.filter((x, i) => !x && !od[i]).length, p: t.p };
}

/** [] when every training is there once and whole with W90's inputs and a return at iterations 25 and 75, the recheck the same, the floors the plain scene's, every untrained fly the reflex. */
export function checkRecords(lines) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw");
    for (const s of DRAWS) { const c = draws.filter((r) => r.s === s).length; if (c !== 1) bad.push(`W90 draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck", "floors"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `${r.arm} draw ${r.s}`;
        if (r.arm !== "W90" || !DRAWS.includes(r.s)) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHTS.W90) bad.push(`${id} has ${r.weightCount} weights (the circuit with its inputs has ${WEIGHTS.W90})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPE.iters - 1}`);
        else if (retAt(r, OLD.it) === null || retAt(r, NEW.it) === null) bad.push(`${id}'s history has no return at iteration ${OLD.it} or ${NEW.it}`);
        if (r.edgesHash !== hashEdges(REAL) || r.edges !== REAL.length || r.units !== CELLS) bad.push(`${id}'s wiring is not the real circuit's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].arm !== "W90" || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`W90 draw ${DRAWS[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push("the floors in this round's scene are not there once with the plain scene's numbers");
    else if (!(fl[0].untrained && fl[0].untrained.W90 === fl[0].reflex.score)) bad.push("an untrained fly does not score the reflex's number: the start is not the reflex");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const ruleOf = (rule, all, f) => { const fl = all.filter((r) => flagged(rule, r)); return { flagged: fl.length, caught: fl.filter(f).length, passFlagged: fl.filter((r) => !f(r)).length }; };
/** See the header. A failed check leaves the tests null. */
export function reading(lines) {
    const checks = checkRecords(lines);
    if (checks.length) return { checks, scores: null, tests: null, described: null };
    const all = DRAWS.map((s) => lines.find((r) => r.kind === "draw" && r.s === s)), f = (r) => r.score < FAIL_BELOW, nw = (r) => flagged(NEW, r), od = (r) => flagged(OLD, r);
    const fz = fisher(all.filter((r) => nw(r) && f(r)).length, all.filter((r) => nw(r) && !f(r)).length, all.filter((r) => !nw(r) && f(r)).length, all.filter((r) => !nw(r) && !f(r)).length);
    const r1 = { ...fz, word: WORDS.R1[fz.p <= ALPHA && fz.more ? 0 : fz.p <= ALPHA && fz.less ? 1 : 2] };
    const failed = all.filter(f), m = mcnemar(failed.map(nw), failed.map(od));
    const r2 = { ...m, word: WORDS.R2[m.p <= ALPHA && m.newOnly > m.oldOnly ? 0 : m.p <= ALPHA && m.oldOnly > m.newOnly ? 1 : 2] };
    return { checks, scores: { ...stats(all.map((r) => r.score)), belowReflex: all.filter((r) => r.score < FLOORS.reflex).length, failed: failed.length }, tests: { R1: r1, R2: r2 },
        described: { NEW: ruleOf(NEW, all, f), OLD: ruleOf(OLD, all, f) } };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${DRAWS.length} trainings of W90, each once and whole with round 15's recipe on the real circuit, each with its return at iterations ${OLD.it} and ${NEW.it}; draw ${DRAWS[0]} the same twice; the floors the plain scene's, every untrained fly the reflex`);
    const x = R.scores;
    out.push(`scores: n ${x.n}, mean ${f(x.mean)}, median ${f(x.median)}, sd ${f(x.sd)}, least ${f(x.min)}, most ${f(x.max)}; below the reflex ${x.belowReflex}; failed (below ${FAIL_BELOW}) ${x.failed}`);
    const a = R.tests.R1, b = R.tests.R2;
    out.push(`R1 (return below ${NEW.line} at iteration ${NEW.it}, all ${DRAWS.length} trainings): behind and failed ${a.a}, behind and not ${a.b}, ahead and failed ${a.c}, ahead and not ${a.d}; Fisher's exact two-sided p ${a.p.toExponential(3)}`, `  ${a.word}`);
    out.push(`R2 (the ${x.failed} failed trainings): flagged by NEW alone ${b.newOnly}, by OLD alone ${b.oldOnly}; by both ${b.both}, by neither ${b.neither} (left out); exact two-sided p ${b.p.toExponential(3)}`, `  ${b.word}`);
    out.push(`  (two tests at alpha 0.01 each, no correction across them; NEW chosen on rounds 28 and 29's records; ${IN_PART})`);
    const d = R.described, rl = (n, r) => `${n} flagged ${r.flagged}, caught ${r.caught} of ${x.failed} failures, flagged ${r.passFlagged} that passed`;
    out.push(`described: ${rl(`NEW (below ${NEW.line} at ${NEW.it})`, d.NEW)}; ${rl(`OLD (below ${OLD.line} at ${OLD.it})`, d.OLD)}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck" || cmd === "floors") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 1 && DRAWS.includes(n(rest[0]))) return { cmd, s: n(rest[0]) };
    return null;
}
