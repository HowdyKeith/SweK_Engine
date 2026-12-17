// WebGLEngine/tools/ship/flyEscapeRestart.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// DOES RESTARTING A TRAINING ON THE WARNING FAIL LESS OFTEN (escape round 32 of this series; registered in brain/FLY_ESCAPE_RESTART_WIP.md before this file existed). Round 31 found its warning
// (own return below 0.680 at iteration 75) caught 43 of 51 failed W90 trainings. Only W90 trains here: rounds 28 to 31's W90, unchanged (round 15's recipe, started at the reflex, the real
// circuit read from the two Giant Fibres, round 27's scene of 57 numbers), on fresh pairs of draws, 2400+k with 2600+k for k = 1 to 192.
//   ONE      the training on 2400+k
//   RESTART  the training on 2400+k unless it is behind at iteration 75 (round 31's warning, unchanged), then the training on 2600+k, kept whatever it scores
//   TWO      round 29's rule: the better of the two by the trainer's own return at iteration 149 (the first on a tie); the audit score never chooses
// A training FAILS when its audit score is below 0.72. Q1 RESTART against ONE, Q2 RESTART against TWO: paired by k, the pairs where exactly one fails, the exact binomial test at one half
// (McNemar's exact test), two-sided, alpha 0.01 each, no correction across them. The command is tools/ship/takeFlyEscapeRestart.mjs; the gate tools/ship/flyEscapeRestart-selfcheck.mjs.
//
//   FIRST, SECOND, DRAWS, RESULTS, FAIL_BELOW, WARN, PICK_IT, ROUND, ALPHA, FLOORS, RECIPE, WEIGHTS, WORDS, IN_PART, INPUTS
//   trainJob(s, recipe?); floorsOf(); warned(record); restartOf(a, b); twoOf(a, b); mcnemar(xFails, yFails); checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { EDGE_START } from "./flyEscapeVision.mjs";
import * as FP from "./flyEscapeRfPositions.mjs";
import * as RF from "./flyEscapeRfFail.mjs";
import * as P29 from "./flyEscapeW90Rescue.mjs";
import * as P31 from "./flyEscapeEarlyWarning.mjs";
import { MaskedCircuitPolicy, maskedWeightCount } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";

export const FIRST = Object.freeze(Array.from({ length: 192 }, (_, k) => 2401 + k)), SECOND = Object.freeze(Array.from({ length: 192 }, (_, k) => 2601 + k));
export const DRAWS = Object.freeze([...FIRST, ...SECOND]), RESULTS = "brain/flyEscapeRestartRound.jsonl", FAIL_BELOW = P29.FAIL_BELOW;
export const WARN = P31.NEW, PICK_IT = P29.PICK_IT;
export const IN_PART = FP.IN_PART;
export const INPUTS = Object.freeze({ W90: RF.INPUTS.W90 });
const CELLS = T.NEURON_ORDER.length, REAL = Object.freeze(T.EDGES.map((e) => [e[0], e[1]]));
const arm = (inputs) => ({ weights: maskedWeightCount(CELLS, inputs.length, REAL.length, T.GF.length), under: T.GF.length, circuit: () => ({ units: CELLS, edges: REAL }),
    make: () => ({ obsDim, seed } = {}) => new MaskedCircuitPolicy({ obsDim, units: CELLS, inputs: [...inputs], edges: REAL, outputs: [...T.GF], edgeStart: [...EDGE_START], seed: seed ?? 1234 }) });
export const ROUND = makeEscapeRound({ ...ROUND3, sides: true, fields: FP.SCENE_FIELDS, seeds: DRAWS, results: RESULTS, arms: { W90: arm(INPUTS.W90), SIDES: arm(RF.INPUTS.SIDES) }, lead: "W90", versus: ["SIDES"] });   // the factory asks for two arms; SIDES is never trained here
export const { ALPHA, FLOORS, RECIPE } = ROUND, WEIGHTS = ROUND.WEIGHTS;
export const WORDS = Object.freeze({
    Q1: Object.freeze(["RESTARTING ON THE WARNING FAILS LESS OFTEN THAN ONE TRAINING", "RESTARTING ON THE WARNING FAILS MORE OFTEN THAN ONE TRAINING", "RESTARTING ON THE WARNING CANNOT BE TOLD APART FROM ONE TRAINING ON FAILING"]),
    Q2: Object.freeze(["RESTARTING ON THE WARNING FAILS LESS OFTEN THAN THE BETTER OF TWO", "RESTARTING ON THE WARNING FAILS MORE OFTEN THAN THE BETTER OF TWO", "RESTARTING ON THE WARNING CANNOT BE TOLD APART FROM THE BETTER OF TWO ON FAILING"]),
});
const J = JSON.stringify;

export function trainJob(s, recipe = RECIPE) { return ROUND.trainOne("W90", s, recipe); }
export function floorsOf() { return ROUND.floors(); }
export const retAt = P29.retAt;
/** Round 31's warning on a training: its own return at iteration 75 is below 0.680. */
export function warned(r) { const v = retAt(r, WARN.it); if (v === null) throw new Error(`flyEscapeRestart.warned: no return at iteration ${WARN.it}`); return v < WARN.line; }
/** RESTART's training of a pair: the first unless the warning fires on it, then the second. */
export function restartOf(a, b) { return warned(a) ? b : a; }
/** TWO's training of a pair: round 29's pickOf, the first unless the second's own return at iteration 149 is higher. */
export const twoOf = P29.pickOf;
/** McNemar's exact test on paired fail flags: the pairs where exactly one fails (x alone above, y alone below). */
export function mcnemar(x, y) {
    const d = x.map((v, i) => (v === y[i] ? null : v ? 1 : -1)).filter((v) => v !== null), t = d.length ? signTest(d, 0) : { above: 0, below: 0, p: 1 };
    return { xOnly: t.above, yOnly: t.below, both: x.filter((v, i) => v && y[i]).length, neither: x.filter((v, i) => !v && !y[i]).length, p: t.p };
}

/** [] when every training is there once and whole with W90's inputs and a return at iterations 75 and 149, the recheck the same, the floors the plain scene's, every untrained fly the reflex. */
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
        else if (retAt(r, WARN.it) === null || retAt(r, PICK_IT) === null) bad.push(`${id}'s history has no return at iteration ${WARN.it} or ${PICK_IT}`);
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
const wordOf = (W, m) => W[m.p <= ALPHA && m.xOnly < m.yOnly ? 0 : m.p <= ALPHA && m.xOnly > m.yOnly ? 1 : 2];
/** See the header. A failed check leaves the tests null. */
export function reading(lines) {
    const checks = checkRecords(lines);
    if (checks.length) return { checks, ways: null, tests: null, described: null };
    const rec = (s) => lines.find((r) => r.kind === "draw" && r.s === s), pairs = FIRST.map((s, k) => [rec(s), rec(SECOND[k])]), f = (r) => r.score < FAIL_BELOW;
    const ways = { ONE: pairs.map(([a]) => a), RESTART: pairs.map(([a, b]) => restartOf(a, b)), TWO: pairs.map(([a, b]) => twoOf(a, b)) };
    const fails = Object.fromEntries(Object.entries(ways).map(([w, v]) => [w, v.map(f)]));
    const q1 = mcnemar(fails.RESTART, fails.ONE), q2 = mcnemar(fails.RESTART, fails.TWO), restarted = pairs.filter(([a]) => warned(a)).length;
    return { checks, ways: Object.fromEntries(Object.entries(ways).map(([w, v]) => [w, { ...stats(v.map((r) => r.score)), failed: fails[w].filter(Boolean).length }])),
        tests: { Q1: { ...q1, word: wordOf(WORDS.Q1, q1) }, Q2: { ...q2, word: wordOf(WORDS.Q2, q2) } },
        described: { restarted, cost: { ONE: 1, RESTART: (FIRST.length + 0.5 * restarted) / FIRST.length, TWO: 2 },
            restartPassed: pairs.filter(([a, b]) => warned(a) && !f(b)).length, firstFailedWarned: pairs.filter(([a]) => warned(a) && f(a)).length, allTrainingsFailed: DRAWS.map(rec).filter(f).length } };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${DRAWS.length} trainings of W90 (${FIRST.length} pairs), each once and whole with round 15's recipe on the real circuit, each with its return at iterations ${WARN.it} and ${PICK_IT}; draw ${DRAWS[0]} the same twice; the floors the plain scene's, every untrained fly the reflex`);
    out.push("way       n    mean    median  sd      least   most    failed (below 0.72)");
    for (const [w, x] of Object.entries(R.ways)) out.push(`${w.padEnd(8)} ${String(x.n).padStart(3)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.failed).padStart(4)}`);
    const a = R.tests.Q1, b = R.tests.Q2, t = (m, x, y) => `${x} alone fails on ${m.xOnly} pairs, ${y} alone on ${m.yOnly}; both on ${m.both}, neither on ${m.neither} (left out); exact two-sided p ${m.p.toExponential(3)}`;
    out.push(`Q1 (failing below ${FAIL_BELOW}, paired by draw, RESTART against ONE): ${t(a, "RESTART", "ONE")}`, `  ${a.word}`);
    out.push(`Q2 (failing below ${FAIL_BELOW}, paired by draw, RESTART against TWO): ${t(b, "RESTART", "TWO")}`, `  ${b.word}`);
    out.push(`  (two tests at alpha 0.01 each, no correction across them; the warning is round 31's, unchanged; ${IN_PART})`);
    const d = R.described;
    out.push(`described: RESTART restarted ${d.restarted} of ${FIRST.length} pairs (${d.firstFailedWarned} of them on a first training that failed), and ${d.restartPassed} of the restarts passed; trainings a draw: ONE 1, RESTART ${d.cost.RESTART.toFixed(3)}, TWO 2; of all ${DRAWS.length} trainings ${d.allTrainingsFailed} failed`);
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
