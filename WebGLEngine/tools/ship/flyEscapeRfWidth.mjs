// WebGLEngine/tools/ship/flyEscapeRfWidth.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// HOW WIDE MUST A CELL'S FIELD BE TO MATCH A WHOLE SIDE (escape round 25 of this series; registered in brain/FLY_ESCAPE_RF_WIDTH_WIP.md before this file existed). The inputs round
// (tools/ship/flyEscapeRfInputs.mjs) found fields of sigma 60 above RF and below SIDES. Four arms on draws 1401-1432, round 15's recipe, started at the reflex, the real circuit read from the two
// Giant Fibres:
//   W60, W90, W120   RF (the cells' Part 48 azimuths) with every field at sigma 60, 90 or 120 degrees           SIDES   round 15's SIDES, unchanged
// The scene is the sided view with three blocks of 40 fields after it (sigma 60, 90, 120); 137 numbers. Q60, Q90, Q120 are each width against SIDES, U is W120 against W90; each the exact sign test over
// the 32 draws paired by draw, alpha 0.01 each, no correction across the four. The width is the narrowest whose Q word is not WORSE. The command is tools/ship/takeFlyEscapeRfWidth.mjs.
//
//   DRAWS, ARM_NAMES, WIDTHS, SCENE_FIELDS, INPUTS, RESULTS, FAIL_BELOW, ROUND, ALPHA, FLOORS, RECIPE, WEIGHTS, WORDS, IN_PART, MARKS, NO_CORRECTION
//   trainJob(arm, s, recipe?); floorsOf(); sideWeights(seeds?)   each width's mean field weight on movers on the cell's own side and on the far side, the reflex flying
//   checkRecords(lines), reading(lines, weights?), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { EDGE_START } from "./flyEscapeVision.mjs";
import { INPUTS as SIDES15 } from "./flyEscapeSides.mjs";
import * as RF0 from "./flyEscapeReceptiveFields.mjs";
import { sidesFactor } from "./flyEscapeRfInputs.mjs";
import { MaskedCircuitPolicy, maskedWeightCount } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { EscapeEnv, RULES, SIDED_OBS_DIM, azimuthOf, fieldWeight } from "../../brain/rl/escapeEnv.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 32 }, (_, k) => 1401 + k)), RESULTS = "brain/flyEscapeRfWidthRound.jsonl", FAIL_BELOW = 0.72;
/** The widths, degrees: stated, not fitted. */
export const WIDTHS = Object.freeze([60, 90, 120]);
export const ARM_NAMES = Object.freeze(["SIDES", "W60", "W90", "W120"]);
const TESTED = Object.freeze(["W60", "W90", "W120"]);
export const IN_PART = RF0.IN_PART, NO_CORRECTION = "four tests at alpha 0.01 each, no correction across them";
export const MARKS = Object.freeze([0, 25, 75, 149]);
const N = RF0.FIELDS.length, LEFT = Object.freeze(RF0.FIELD_CELLS.map((u) => T.NEURON_SIDES[u] === "L"));
/** The scene's fields: the 40 at sigma 60 (obs 17-56), at 90 (57-96), at 120 (97-136). */
export const SCENE_FIELDS = Object.freeze(WIDTHS.flatMap((w) => RF0.FIELDS.map((f) => Object.freeze({ ...f, sigma: w }))));
const at = (block, i) => SIDED_OBS_DIM + block * N + i;
export const INPUTS = Object.freeze({
    SIDES: SIDES15.SIDES,
    ...Object.fromEntries(WIDTHS.map((w, b) => [`W${w}`, Object.freeze(RF0.FIELD_CELLS.map((u, i) => Object.freeze([u, at(b, i)])))])),
});
const CELLS = T.NEURON_ORDER.length, REAL = Object.freeze(T.EDGES.map((e) => [e[0], e[1]]));
const arm = (inputs) => ({ weights: maskedWeightCount(CELLS, inputs.length, REAL.length, T.GF.length), under: T.GF.length, circuit: () => ({ units: CELLS, edges: REAL }),
    make: () => ({ obsDim, seed } = {}) => new MaskedCircuitPolicy({ obsDim, units: CELLS, inputs: [...inputs], edges: REAL, outputs: [...T.GF], edgeStart: [...EDGE_START], seed: seed ?? 1234 }) });
export const ROUND = makeEscapeRound({ ...ROUND3, sides: true, fields: SCENE_FIELDS, seeds: DRAWS, results: RESULTS, arms: Object.fromEntries(ARM_NAMES.map((a) => [a, arm(INPUTS[a])])), lead: "W60", versus: ["SIDES"] });   // the factory's lead and versus feed only ITS reading, which this round does not use
export const { ALPHA, FLOORS, RECIPE } = ROUND, WEIGHTS = ROUND.WEIGHTS;
const three = (a, b) => Object.freeze([`${a} ESCAPES BETTER THAN ${b}`, `${a} ESCAPES WORSE THAN ${b}`, `${a} CANNOT BE TOLD APART FROM ${b}`]);
export const WORDS = Object.freeze({ Q60: three("W60", "SIDES"), Q90: three("W90", "SIDES"), Q120: three("W120", "SIDES"), U: three("W120", "W90") });
const J = JSON.stringify;

/** One training: the arm on draw s in this round's scene (round 15's recipe unless a gate hands in its own). */
export function trainJob(arm, s, recipe = RECIPE) {
    if (!ARM_NAMES.includes(arm)) throw new Error(`flyEscapeRfWidth.trainJob: no arm ${arm} (the arms are ${ARM_NAMES.join(", ")})`);
    return ROUND.trainOne(arm, s, recipe);
}
export function floorsOf() { return ROUND.floors(); }
/** On `seeds` with the reflex flying, over the mover ticks: each width's mean field weight over the cells on the mover's side (a mover dead ahead or behind on both, as the sided view counts it) and
 *  over the cells on the far side. */
export function sideWeights(seeds = RF0.ROUND.AUDIT) {
    const env = new EscapeEnv({ maxSteps: RECIPE.maxSteps, sides: true, fields: RF0.FIELDS }), acc = WIDTHS.map(() => ({ own: 0, nOwn: 0, far: 0, nFar: 0 })); let ticks = 0;
    for (const seed of seeds) { let o = env.reset(seed), done = false; while (!done) { const st = env.step(RULES.reflex(o)); o = st.obs; done = st.done;
        if (o[0] > 0 && env.mover) { const b = Math.atan2(o[5], o[4]), side = env.sideOf(b), az = azimuthOf(b, env.facing); ticks++;
            for (let i = 0; i < N; i++) { const mine = sidesFactor(LEFT[i], side) === 1;
                WIDTHS.forEach((w, k) => { const x = fieldWeight(az, RF0.FIELDS[i].az, w), a = acc[k]; if (mine) { a.own += x; a.nOwn++; } else { a.far += x; a.nFar++; } }); } } } }
    return { ticks, byWidth: Object.fromEntries(WIDTHS.map((w, k) => [w, { own: acc[k].own / acc[k].nOwn, far: acc[k].far / acc[k].nFar }])) };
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
const pick = (w, more, less) => w[more ? 0 : less ? 1 : 2];
const marksOf = (v) => MARKS.map((it) => { const x = v.map((r) => r.history.find((h) => h.it === it)).filter(Boolean); return x.length === v.length && x.length ? x.reduce((s, h) => s + h.ret, 0) / x.length : null; });
/** See the header. A failed check leaves the tests null. `weights` is sideWeights() unless given. */
export function reading(lines, weights = null) {
    const checks = checkRecords(lines), draws = lines.filter((r) => r && r.kind === "draw"), of = (a) => draws.filter((r) => r.arm === a).sort((x, y) => x.s - y.s), groups = {};
    for (const a of ARM_NAMES) { const v = of(a); if (v.length) groups[a] = { ...stats(v.map((r) => r.score)), belowReflex: v.filter((r) => r.score < FLOORS.reflex).length, failed: v.filter((r) => r.score < FAIL_BELOW).length, marks: marksOf(v) }; }
    if (checks.length) return { checks, groups, tests: null, width: null, weights: null };
    const test = (a, b, W) => { const x = of(a), y = of(b), t = signTest(x.map((r, i) => r.score - y[i].score), 0); return { ...t, a, b, word: pick(W, t.p <= ALPHA && t.above > t.below, t.p <= ALPHA && t.below > t.above) }; };
    const tests = { Q60: test("W60", "SIDES", WORDS.Q60), Q90: test("W90", "SIDES", WORDS.Q90), Q120: test("W120", "SIDES", WORDS.Q120), U: test("W120", "W90", WORDS.U) };
    const width = WIDTHS.find((w) => tests[`Q${w}`].word !== WORDS[`Q${w}`][1]) ?? null;
    return { checks, groups, tests, width, weights: weights || sideWeights() };
}
export function readingLines(R) {
    const out = [], f = (x) => (x === null ? "  -   " : x.toFixed(4));
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${ARM_NAMES.length * DRAWS.length} trainings, each once and whole with round 15's recipe and its arm's inputs on the real circuit; W90 draw ${DRAWS[0]} the same twice; the floors the plain scene's, every untrained fly the reflex`);
    out.push(`arm     n   mean    median  sd      least   most    below the reflex  below 0.72   mean return at iterations ${MARKS.join(", ")}`);
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(6)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(2)}                ${String(x.failed).padStart(2)}           ${x.marks.map(f).join("  ")}`);
    for (const q of ["Q60", "Q90", "Q120", "U"]) { const t = R.tests[q]; out.push(`${q} (${t.a} against ${t.b}, the same draw): ${t.above} above, ${t.below} below, ${t.ties} equal; exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`); }
    out.push(`  (${NO_CORRECTION}; ${IN_PART})`);
    out.push(`the width: ${R.width === null ? "none of the three matches SIDES" : `sigma ${R.width} is the narrowest whose word against SIDES is not WORSE`}`);
    out.push(`described: on ${R.weights.ticks} mover ticks of the audit lives (the reflex flying), the mean field weight on the mover's side / the far side: ${WIDTHS.map((w) => `sigma ${w} ${f(R.weights.byWidth[w].own)} / ${f(R.weights.byWidth[w].far)}`).join("; ")}`);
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
