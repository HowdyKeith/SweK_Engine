// WebGLEngine/tools/ship/flyEscapeRfFail.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// DO WIDE FIELDS FAIL TO TRAIN MORE OFTEN THAN SIDES (escape round 28 of this series; registered in brain/FLY_ESCAPE_RF_FAIL_WIP.md before this file existed). The width round and round 27 each
// saw W90 end more trainings below 0.72 than SIDES (6 to 0, 5 to 1), described, not tested. Two arms on draws 1601-1696, round 15's recipe, started at the reflex, the real circuit read from the two
// Giant Fibres, in round 27's scene (the sided view with one block of 40 fields at sigma 90 after it, 57 numbers):
//   W90    round 27's W90, unchanged
//   SIDES  round 15's SIDES, unchanged
// F1: a training FAILS below 0.72. Paired by draw, the draws where exactly one arm fails are counted and given the exact binomial test at one half (McNemar's exact test), two-sided, alpha 0.01.
// A draw where both fail or neither does is left out (the departure from this series' tie rule, said in the registration). The command is tools/ship/takeFlyEscapeRfFail.mjs.
//
//   DRAWS, ARM_NAMES, RESULTS, FAIL_BELOW, ROUND, ALPHA, FLOORS, RECIPE, WEIGHTS, WORDS, IN_PART, MARKS, INPUTS
//   trainJob(arm, s, recipe?); floorsOf(); mcnemar(w90Fails, sidesFails)
//   checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { EDGE_START } from "./flyEscapeVision.mjs";
import * as FP from "./flyEscapeRfPositions.mjs";
import { MaskedCircuitPolicy, maskedWeightCount } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 96 }, (_, k) => 1601 + k)), RESULTS = "brain/flyEscapeRfFailRound.jsonl", FAIL_BELOW = FP.FAIL_BELOW;
export const ARM_NAMES = Object.freeze(["SIDES", "W90"]);
export const IN_PART = FP.IN_PART, MARKS = FP.MARKS;
export const INPUTS = Object.freeze({ SIDES: FP.INPUTS.SIDES, W90: FP.INPUTS.W90 });
const CELLS = T.NEURON_ORDER.length, REAL = Object.freeze(T.EDGES.map((e) => [e[0], e[1]]));
const arm = (inputs) => ({ weights: maskedWeightCount(CELLS, inputs.length, REAL.length, T.GF.length), under: T.GF.length, circuit: () => ({ units: CELLS, edges: REAL }),
    make: () => ({ obsDim, seed } = {}) => new MaskedCircuitPolicy({ obsDim, units: CELLS, inputs: [...inputs], edges: REAL, outputs: [...T.GF], edgeStart: [...EDGE_START], seed: seed ?? 1234 }) });
export const ROUND = makeEscapeRound({ ...ROUND3, sides: true, fields: FP.SCENE_FIELDS, seeds: DRAWS, results: RESULTS, arms: Object.fromEntries(ARM_NAMES.map((a) => [a, arm(INPUTS[a])])), lead: "W90", versus: ["SIDES"] });   // the factory's lead and versus feed only ITS reading, which this round does not use
export const { ALPHA, FLOORS, RECIPE } = ROUND, WEIGHTS = ROUND.WEIGHTS;
export const WORDS = Object.freeze({
    F1: Object.freeze(["WIDE FIELDS FAIL TO TRAIN MORE OFTEN THAN SIDES", "WIDE FIELDS FAIL TO TRAIN LESS OFTEN THAN SIDES", "WIDE FIELDS CANNOT BE TOLD APART FROM SIDES ON FAILING TO TRAIN"]),
});
const J = JSON.stringify;

/** One training: the arm on draw s in round 27's scene (round 15's recipe unless a gate hands in its own). */
export function trainJob(arm, s, recipe = RECIPE) {
    if (!ARM_NAMES.includes(arm)) throw new Error(`flyEscapeRfFail.trainJob: no arm ${arm} (the arms are ${ARM_NAMES.join(", ")})`);
    return ROUND.trainOne(arm, s, recipe);
}
export function floorsOf() { return ROUND.floors(); }
/** McNemar's exact test on paired fail flags: only the draws where exactly one arm fails are counted (W90 alone above, SIDES alone below); both-or-neither draws are left out. */
export function mcnemar(w, s) {
    const d = w.map((x, i) => (x === s[i] ? null : x ? 1 : -1)).filter((x) => x !== null), t = d.length ? signTest(d, 0) : { above: 0, below: 0, ties: 0, p: 1 };   // no discordant draw: nothing to tell
    return { w90Only: t.above, sidesOnly: t.below, both: w.filter((x, i) => x && s[i]).length, neither: w.filter((x, i) => !x && !s[i]).length, p: t.p, ties: t.ties };
}

/** [] when every training is there once and whole with its arm's inputs, the recheck the same, the floors the plain scene's, every untrained fly the reflex. */
export function checkRecords(lines) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw");
    for (const a of ARM_NAMES) for (const s of DRAWS) { const c = draws.filter((r) => r.arm === a && r.s === s).length; if (c !== 1) bad.push(`${a} draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck", "floors"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `${r.arm} draw ${r.s}`;
        if (!ARM_NAMES.includes(r.arm) || !DRAWS.includes(r.s)) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHTS[r.arm]) bad.push(`${id} has ${r.weightCount} weights (the circuit with its inputs has ${WEIGHTS[r.arm]})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPE.iters - 1}`);
        if (r.edgesHash !== hashEdges(REAL) || r.edges !== REAL.length || r.units !== CELLS) bad.push(`${id}'s wiring is not the real circuit's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.arm === "W90" && r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].arm !== "W90" || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`W90 draw ${DRAWS[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push("the floors in this round's scene are not there once with the plain scene's numbers");
    else if (!(fl[0].untrained && ARM_NAMES.every((a) => fl[0].untrained[a] === fl[0].reflex.score))) bad.push("an untrained fly does not score the reflex's number: the start is not the reflex");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const marksOf = (v) => MARKS.map((it) => { const x = v.map((r) => r.history.find((h) => h.it === it)).filter(Boolean); return x.length === v.length && x.length ? x.reduce((s, h) => s + h.ret, 0) / x.length : null; });
/** See the header. A failed check leaves the test null. */
export function reading(lines) {
    const checks = checkRecords(lines), draws = lines.filter((r) => r && r.kind === "draw"), of = (a) => draws.filter((r) => r.arm === a).sort((x, y) => x.s - y.s), groups = {};
    for (const a of ARM_NAMES) { const v = of(a); if (v.length) groups[a] = { ...stats(v.map((r) => r.score)), belowReflex: v.filter((r) => r.score < FLOORS.reflex).length, failed: v.filter((r) => r.score < FAIL_BELOW).length, marks: marksOf(v) }; }
    if (checks.length) return { checks, groups, tests: null, paired: null };
    const w = of("W90"), s = of("SIDES"), m = mcnemar(w.map((r) => r.score < FAIL_BELOW), s.map((r) => r.score < FAIL_BELOW));
    const word = WORDS.F1[m.p <= ALPHA && m.w90Only > m.sidesOnly ? 0 : m.p <= ALPHA && m.sidesOnly > m.w90Only ? 1 : 2];
    return { checks, groups, tests: { F1: { ...m, word } }, paired: signTest(w.map((r, i) => r.score - s[i].score), 0) };
}
export function readingLines(R) {
    const out = [], f = (x) => (x === null ? "  -   " : x.toFixed(4));
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${ARM_NAMES.length * DRAWS.length} trainings, each once and whole with round 15's recipe and its arm's inputs on the real circuit; W90 draw ${DRAWS[0]} the same twice; the floors the plain scene's, every untrained fly the reflex`);
    out.push(`arm     n   mean    median  sd      least   most    below the reflex  below 0.72   mean return at iterations ${MARKS.join(", ")}`);
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(6)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(2)}                ${String(x.failed).padStart(2)}           ${x.marks.map(f).join("  ")}`);
    const t = R.tests.F1;
    out.push(`F1 (failing below ${FAIL_BELOW}, paired by draw): W90 alone fails on ${t.w90Only} draws, SIDES alone on ${t.sidesOnly}; both fail on ${t.both}, neither on ${t.neither} (left out); exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`);
    out.push(`  (one test at alpha 0.01; ${IN_PART})`);
    out.push(`described: scores paired by draw, W90 against SIDES: ${R.paired.above} above, ${R.paired.below} below, ${R.paired.ties} equal`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck" || cmd === "floors") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 2 && ARM_NAMES.includes(rest[0]) && DRAWS.includes(n(rest[1]))) return { cmd, arm: rest[0], s: n(rest[1]) };
    return null;
}
