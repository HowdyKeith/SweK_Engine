// WebGLEngine/tools/ship/flyEscapeRfPositions.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// DO THE MEASURED FIELD POSITIONS MATTER, ASKED OF FLIES THAT LEARN WITH FIELDS (escape round 27 of this series; registered in brain/FLY_ESCAPE_RF_POSITIONS_WIP.md before this file existed). The
// width round (tools/ship/flyEscapeRfWidth.mjs) found W90 could not be told from SIDES. Three arms on draws 1501-1532, round 15's recipe, started at the reflex, the real circuit read from the two
// Giant Fibres:
//   W90    each of the 40 field cells reads its own field (its Part 48 azimuth), sigma 90
//   W90S   each cell reads the field of the next cell of its type and side (the receptive-fields round's NEXT), sigma 90
//   SIDES  round 15's SIDES, unchanged
// The scene is the sided view with one block of 40 fields at sigma 90 after it (57 numbers). P1 is W90 against W90S, P2 W90 against SIDES; each the exact sign test over the 32 draws paired by
// draw, alpha 0.01 each, no correction across the two. The command is tools/ship/takeFlyEscapeRfPositions.mjs.
//
//   DRAWS, ARM_NAMES, SIGMA, SCENE_FIELDS, INPUTS, RESULTS, FAIL_BELOW, ROUND, ALPHA, FLOORS, RECIPE, WEIGHTS, WORDS, IN_PART, MARKS, NO_CORRECTION
//   trainJob(arm, s, recipe?); floorsOf(); shiftDegrees()   the mean azimuth, in degrees, each field cell is moved by in W90S
//   checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { EDGE_START } from "./flyEscapeVision.mjs";
import { INPUTS as SIDES15 } from "./flyEscapeSides.mjs";
import * as RF0 from "./flyEscapeReceptiveFields.mjs";
import { MaskedCircuitPolicy, maskedWeightCount } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { SIDED_OBS_DIM } from "../../brain/rl/escapeEnv.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 32 }, (_, k) => 1501 + k)), RESULTS = "brain/flyEscapeRfPositionsRound.jsonl", FAIL_BELOW = 0.72, SIGMA = 90;
export const ARM_NAMES = Object.freeze(["SIDES", "W90", "W90S"]);
export const IN_PART = RF0.IN_PART, NO_CORRECTION = "two tests at alpha 0.01 each, no correction across them";
export const MARKS = Object.freeze([0, 25, 75, 149]);
const N = RF0.FIELDS.length;
/** The scene's fields: the 40 at sigma 90 (obs 17-56). */
export const SCENE_FIELDS = Object.freeze(RF0.FIELDS.map((f) => Object.freeze({ ...f, sigma: SIGMA })));
export const INPUTS = Object.freeze({
    SIDES: SIDES15.SIDES,
    W90: Object.freeze(RF0.FIELD_CELLS.map((u, i) => Object.freeze([u, SIDED_OBS_DIM + i]))),
    W90S: Object.freeze(RF0.FIELD_CELLS.map((u, i) => Object.freeze([u, SIDED_OBS_DIM + RF0.NEXT[i]]))),
});
const CELLS = T.NEURON_ORDER.length, REAL = Object.freeze(T.EDGES.map((e) => [e[0], e[1]]));
const arm = (inputs) => ({ weights: maskedWeightCount(CELLS, inputs.length, REAL.length, T.GF.length), under: T.GF.length, circuit: () => ({ units: CELLS, edges: REAL }),
    make: () => ({ obsDim, seed } = {}) => new MaskedCircuitPolicy({ obsDim, units: CELLS, inputs: [...inputs], edges: REAL, outputs: [...T.GF], edgeStart: [...EDGE_START], seed: seed ?? 1234 }) });
export const ROUND = makeEscapeRound({ ...ROUND3, sides: true, fields: SCENE_FIELDS, seeds: DRAWS, results: RESULTS, arms: Object.fromEntries(ARM_NAMES.map((a) => [a, arm(INPUTS[a])])), lead: "W90", versus: ["W90S", "SIDES"] });   // the factory's lead and versus feed only ITS reading, which this round does not use
export const { ALPHA, FLOORS, RECIPE } = ROUND, WEIGHTS = ROUND.WEIGHTS;
export const WORDS = Object.freeze({
    P1: Object.freeze(["THE MEASURED POSITIONS ESCAPE BETTER THAN SHIFTED ONES", "THE MEASURED POSITIONS ESCAPE WORSE THAN SHIFTED ONES", "THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES"]),
    P2: Object.freeze(["W90 ESCAPES BETTER THAN SIDES", "W90 ESCAPES WORSE THAN SIDES", "W90 CANNOT BE TOLD APART FROM SIDES"]),
});
const J = JSON.stringify;

/** One training: the arm on draw s in this round's scene (round 15's recipe unless a gate hands in its own). */
export function trainJob(arm, s, recipe = RECIPE) {
    if (!ARM_NAMES.includes(arm)) throw new Error(`flyEscapeRfPositions.trainJob: no arm ${arm} (the arms are ${ARM_NAMES.join(", ")})`);
    return ROUND.trainOne(arm, s, recipe);
}
export function floorsOf() { return ROUND.floors(); }
/** The mean azimuth, in degrees, each field cell is moved by when it reads its NEXT cell's field (the short way round). */
export function shiftDegrees() {
    const d = RF0.FIELDS.map((f, i) => { const x = Math.abs(RF0.FIELDS[RF0.NEXT[i]].az - f.az) % 360; return Math.min(x, 360 - x); });
    return d.reduce((a, b) => a + b, 0) / d.length;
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
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.arm === "W90S" && r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].arm !== "W90S" || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`W90S draw ${DRAWS[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push("the floors in this round's scene are not there once with the plain scene's numbers");
    else if (!(fl[0].untrained && ARM_NAMES.every((a) => fl[0].untrained[a] === fl[0].reflex.score))) bad.push("an untrained fly does not score the reflex's number: the start is not the reflex");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const pick = (w, more, less) => w[more ? 0 : less ? 1 : 2];
const marksOf = (v) => MARKS.map((it) => { const x = v.map((r) => r.history.find((h) => h.it === it)).filter(Boolean); return x.length === v.length && x.length ? x.reduce((s, h) => s + h.ret, 0) / x.length : null; });
/** See the header. A failed check leaves the tests null. */
export function reading(lines) {
    const checks = checkRecords(lines), draws = lines.filter((r) => r && r.kind === "draw"), of = (a) => draws.filter((r) => r.arm === a).sort((x, y) => x.s - y.s), groups = {};
    for (const a of ARM_NAMES) { const v = of(a); if (v.length) groups[a] = { ...stats(v.map((r) => r.score)), belowReflex: v.filter((r) => r.score < FLOORS.reflex).length, failed: v.filter((r) => r.score < FAIL_BELOW).length, marks: marksOf(v) }; }
    if (checks.length) return { checks, groups, tests: null, shift: null };
    const test = (a, b, W) => { const x = of(a), y = of(b), t = signTest(x.map((r, i) => r.score - y[i].score), 0); return { ...t, a, b, word: pick(W, t.p <= ALPHA && t.above > t.below, t.p <= ALPHA && t.below > t.above) }; };
    return { checks, groups, tests: { P1: test("W90", "W90S", WORDS.P1), P2: test("W90", "SIDES", WORDS.P2) }, shift: shiftDegrees() };
}
export function readingLines(R) {
    const out = [], f = (x) => (x === null ? "  -   " : x.toFixed(4));
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${ARM_NAMES.length * DRAWS.length} trainings, each once and whole with round 15's recipe and its arm's inputs on the real circuit; W90S draw ${DRAWS[0]} the same twice; the floors the plain scene's, every untrained fly the reflex`);
    out.push(`arm     n   mean    median  sd      least   most    below the reflex  below 0.72   mean return at iterations ${MARKS.join(", ")}`);
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(6)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(2)}                ${String(x.failed).padStart(2)}           ${x.marks.map(f).join("  ")}`);
    for (const q of ["P1", "P2"]) { const t = R.tests[q]; out.push(`${q} (${t.a} against ${t.b}, the same draw): ${t.above} above, ${t.below} below, ${t.ties} equal; exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`); }
    out.push(`  (${NO_CORRECTION}; ${IN_PART})`);
    out.push(`described: in W90S each field cell is moved by ${R.shift.toFixed(1)} degrees of azimuth on average`);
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
