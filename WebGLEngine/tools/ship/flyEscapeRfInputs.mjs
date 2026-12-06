// WebGLEngine/tools/ship/flyEscapeRfInputs.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE RECEPTIVE-FIELD INPUTS TAUGHT ALMOST NOTHING (registered in brain/FLY_ESCAPE_RF_INPUTS_WIP.md before this file existed). The receptive-fields round
// (tools/ship/flyEscapeReceptiveFields.mjs) left its RF flies at about the reflex where SIDES climbed on. Five arms on draws 1201-1232, round 15's recipe, started at the reflex, the real circuit
// read from the two Giant Fibres:
//   RF      the read round's RF, unchanged                     SIDES   round 15's SIDES, unchanged
//   GAIN    RF's numbers times G (one constant: the SIDES factor's mean over the RF weight's mean, on the audit lives' mover ticks with the reflex flying; computed by gainOf(), pinned as G)
//   BOTH    each of the 40 cells given its SIDES number AND its RF number (80 inputs)
//   WIDE    RF with sigma 60 for every field
// The scene is the read round's with two more blocks of 40 fields after RF's: WIDE's (sigma 60), then GAIN's (gain G); 137 numbers. R1-R3 are GAIN, BOTH, WIDE against RF; S1-S3 the same against
// SIDES; each the exact sign test over the 32 draws paired by draw, alpha 0.01 each, no correction across the six. The command is tools/ship/takeFlyEscapeRfInputs.mjs.
//
//   DRAWS, ARM_NAMES, TESTED, G, WIDE_SIGMA, SCENE_FIELDS, INPUTS, RESULTS, FAIL_BELOW, ROUND, ALPHA, FLOORS, RECIPE, WEIGHTS, WORDS, IN_PART, MARKS, NO_CORRECTION
//   sidesFactor(isLeft, side), gainOf(seeds?)   G from the scene; trainJob(arm, s, recipe?); floorsOf(); wideCoverage(seeds?)
//   checkRecords(lines), reading(lines, cover?), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { EDGE_START } from "./flyEscapeVision.mjs";
import { INPUTS as SIDES15 } from "./flyEscapeSides.mjs";
import * as RF0 from "./flyEscapeReceptiveFields.mjs";
import { MaskedCircuitPolicy, maskedWeightCount } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { EscapeEnv, RULES, SIDED_OBS_DIM, azimuthOf, fieldWeight } from "../../brain/rl/escapeEnv.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 32 }, (_, k) => 1201 + k)), RESULTS = "brain/flyEscapeRfInputsRound.jsonl", FAIL_BELOW = 0.72;
export const ARM_NAMES = Object.freeze(["RF", "SIDES", "GAIN", "BOTH", "WIDE"]), TESTED = Object.freeze(["GAIN", "BOTH", "WIDE"]);
export const IN_PART = RF0.IN_PART, NO_CORRECTION = "six tests at alpha 0.01 each, no correction across them";
/** The width of WIDE's fields, degrees: one stated number, not fitted. */
export const WIDE_SIGMA = 60;
/** The iterations whose mean training return is described. */
export const MARKS = Object.freeze([0, 25, 75, 149]);
const N = RF0.FIELDS.length, LEFT = Object.freeze(RF0.FIELD_CELLS.map((u) => T.NEURON_SIDES[u] === "L"));

/** The SIDES factor of a cell for a mover on `side` (escapeEnv's sideOf: 1 left, -1 right, 0 dead ahead or behind, which the sided view counts on both sides): 1 when the mover is on the cell's side. */
export const sidesFactor = (isLeft, side) => ((isLeft ? side >= 0 : side <= 0) ? 1 : 0);
/** G from the scene: over the mover ticks of `seeds` with the reflex flying, the mean over the 40 cells of the SIDES factor (1 when the mover is on the cell's side, a mover dead ahead or behind on
 *  both) over the mean over the 40 cells of the RF field weight. Never from a score. */
export function gainOf(seeds = RF0.ROUND.AUDIT) {
    const env = new EscapeEnv({ maxSteps: RF0.RECIPE.maxSteps, sides: true, fields: RF0.FIELDS }); let sS = 0, sR = 0;
    for (const seed of seeds) { let o = env.reset(seed), done = false; while (!done) { const st = env.step(RULES.reflex(o)); o = st.obs; done = st.done;
        if (o[0] > 0 && env.mover) { const b = Math.atan2(o[5], o[4]), side = env.sideOf(b), az = azimuthOf(b, env.facing);
            for (let i = 0; i < N; i++) { sS += sidesFactor(LEFT[i], side); sR += fieldWeight(az, RF0.FIELDS[i].az); } } } }
    return sS / sR;
}
/** G as gainOf() gave it on 2026-12-06, before any training (the gate holds gainOf() to it). */
export const G = 2.4664715389994343;
/** The scene's fields: RF's 40 (obs 17-56), WIDE's 40 (57-96), GAIN's 40 (97-136). */
export const SCENE_FIELDS = Object.freeze([...RF0.FIELDS, ...RF0.FIELDS.map((f) => Object.freeze({ ...f, sigma: WIDE_SIGMA })), ...RF0.FIELDS.map((f) => Object.freeze({ ...f, gain: G }))]);
const at = (block, i) => SIDED_OBS_DIM + block * N + i;
export const INPUTS = Object.freeze({
    RF: RF0.INPUTS.RF,
    SIDES: SIDES15.SIDES,
    GAIN: Object.freeze(RF0.FIELD_CELLS.map((u, i) => Object.freeze([u, at(2, i)]))),
    BOTH: Object.freeze([...SIDES15.SIDES, ...RF0.INPUTS.RF]),
    WIDE: Object.freeze(RF0.FIELD_CELLS.map((u, i) => Object.freeze([u, at(1, i)]))),
});
const CELLS = T.NEURON_ORDER.length, REAL = Object.freeze(T.EDGES.map((e) => [e[0], e[1]]));
const arm = (inputs) => ({ weights: maskedWeightCount(CELLS, inputs.length, REAL.length, T.GF.length), under: T.GF.length, circuit: () => ({ units: CELLS, edges: REAL }),
    make: () => ({ obsDim, seed } = {}) => new MaskedCircuitPolicy({ obsDim, units: CELLS, inputs: [...inputs], edges: REAL, outputs: [...T.GF], edgeStart: [...EDGE_START], seed: seed ?? 1234 }) });
export const ROUND = makeEscapeRound({ ...ROUND3, sides: true, fields: SCENE_FIELDS, seeds: DRAWS, results: RESULTS, arms: Object.fromEntries(ARM_NAMES.map((a) => [a, arm(INPUTS[a])])), lead: "RF", versus: ["SIDES"] });   // the factory's own lead and versus feed only ITS reading, which this round does not use (reading() below is the registered one)
export const { ALPHA, FLOORS, RECIPE } = ROUND, WEIGHTS = ROUND.WEIGHTS;
const three = (a, b) => Object.freeze([`${a} ESCAPES BETTER THAN ${b}`, `${a} ESCAPES WORSE THAN ${b}`, `${a} CANNOT BE TOLD APART FROM ${b}`]);
export const WORDS = Object.freeze(Object.fromEntries(TESTED.flatMap((a, k) => [[`R${k + 1}`, three(a, "RF")], [`S${k + 1}`, three(a, "SIDES")]])));
const J = JSON.stringify;

/** One training: the arm on draw s in this round's scene (round 15's recipe unless a gate hands in its own), tagged with G. */
export function trainJob(arm, s, recipe = RECIPE) {
    if (!ARM_NAMES.includes(arm)) throw new Error(`flyEscapeRfInputs.trainJob: no arm ${arm} (the arms are ${ARM_NAMES.join(", ")})`);
    return { ...ROUND.trainOne(arm, s, recipe), G };
}
export function floorsOf() { return { ...ROUND.floors(), G }; }
/** On `seeds` with the reflex flying: the share of mover ticks on which no WIDE field reaches 0.5, and the mean of the largest WIDE weight. */
export function wideCoverage(seeds = RF0.ROUND.AUDIT) {
    const env = new EscapeEnv({ maxSteps: RECIPE.maxSteps, sides: true, fields: RF0.FIELDS }); let n = 0, un = 0, top = 0;
    for (const seed of seeds) { let o = env.reset(seed), done = false; while (!done) { const st = env.step(RULES.reflex(o)); o = st.obs; done = st.done;
        if (o[0] > 0 && env.mover) { const az = azimuthOf(Math.atan2(o[5], o[4]), env.facing), w = Math.max(...RF0.FIELDS.map((f) => fieldWeight(az, f.az, WIDE_SIGMA))); n++; top += w; if (w < 0.5) un++; } } }
    return { ticks: n, uncovered: un / n, meanTop: top / n };
}

/** [] when every training is there once and whole with its arm's inputs and G, the recheck the same, the floors the plain scene's, every untrained fly the reflex. */
export function checkRecords(lines) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw");
    for (const a of ARM_NAMES) for (const s of DRAWS) { const c = draws.filter((r) => r.arm === a && r.s === s).length; if (c !== 1) bad.push(`${a} draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck", "floors"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.G !== G) bad.push(`a ${r.kind} record does not carry the pinned G`);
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
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.arm === "GAIN" && r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].arm !== "GAIN" || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`GAIN draw ${DRAWS[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push("the floors in this round's scene are not there once with the plain scene's numbers");
    else if (!(fl[0].untrained && ARM_NAMES.every((a) => fl[0].untrained[a] === fl[0].reflex.score))) bad.push("an untrained fly does not score the reflex's number: the start is not the reflex");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const pick = (w, more, less) => w[more ? 0 : less ? 1 : 2];
/** The mean training return at each of MARKS over an arm's trainings (null where a history has no such iteration). */
const marksOf = (v) => MARKS.map((it) => { const x = v.map((r) => r.history.find((h) => h.it === it)).filter(Boolean); return x.length === v.length && x.length ? x.reduce((s, h) => s + h.ret, 0) / x.length : null; });
/** See the header. A failed check leaves the tests null. `cover` is wideCoverage() unless given. */
export function reading(lines, cover = null) {
    const checks = checkRecords(lines), draws = lines.filter((r) => r && r.kind === "draw"), of = (a) => draws.filter((r) => r.arm === a).sort((x, y) => x.s - y.s), groups = {};
    for (const a of ARM_NAMES) { const v = of(a); if (v.length) groups[a] = { ...stats(v.map((r) => r.score)), belowReflex: v.filter((r) => r.score < FLOORS.reflex).length, failed: v.filter((r) => r.score < FAIL_BELOW).length, marks: marksOf(v) }; }
    if (checks.length) return { checks, groups, tests: null, cover: null };
    const test = (a, b, W) => { const x = of(a), y = of(b), t = signTest(x.map((r, i) => r.score - y[i].score), 0); return { ...t, word: pick(W, t.p <= ALPHA && t.above > t.below, t.p <= ALPHA && t.below > t.above) }; };
    const tests = Object.fromEntries(TESTED.flatMap((a, k) => [[`R${k + 1}`, test(a, "RF", WORDS[`R${k + 1}`])], [`S${k + 1}`, test(a, "SIDES", WORDS[`S${k + 1}`])]]));
    return { checks, groups, tests, cover: cover || wideCoverage() };
}
export function readingLines(R) {
    const out = [], f = (x) => (x === null ? "  -   " : x.toFixed(4));
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${ARM_NAMES.length * DRAWS.length} trainings, each once and whole with round 15's recipe and its arm's inputs on the real circuit; G ${G} in every record; GAIN draw ${DRAWS[0]} the same twice; the floors the plain scene's, every untrained fly the reflex`);
    out.push(`arm     n   mean    median  sd      least   most    below the reflex  below 0.72   mean return at iterations ${MARKS.join(", ")}`);
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(6)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(2)}                ${String(x.failed).padStart(2)}           ${x.marks.map(f).join("  ")}`);
    TESTED.forEach((a, k) => { for (const [q, b] of [[`R${k + 1}`, "RF"], [`S${k + 1}`, "SIDES"]]) { const t = R.tests[q]; out.push(`${q} (${a} against ${b}, the same draw): ${t.above} above, ${t.below} below, ${t.ties} equal; exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`); } });
    out.push(`  (${NO_CORRECTION}; ${IN_PART})`);
    out.push(`described: G ${G}; WIDE's fields (sigma ${WIDE_SIGMA}) on ${R.cover.ticks} mover ticks of the audit lives (the reflex flying): ${f(R.cover.uncovered)} covered by no field to 0.5; the mean largest weight ${f(R.cover.meanTop)}`);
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
