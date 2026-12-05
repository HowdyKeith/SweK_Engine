// WebGLEngine/tools/ship/flyEscapeReceptiveFields.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE ESCAPE ROUND ON RECEPTIVE FIELDS WITHIN A SIDE (registered in brain/FLY_ESCAPE_RECEPTIVE_FIELDS_WIP.md before this file existed). Round 5's real Giant Fibre visual circuit
// (brain/gfVisualTopology.mjs: 42 cells, 369 connections, read from the two Giant Fibres) in the escape scene with the sided view and the receptive-field view (brain/rl/escapeEnv.mjs `fields`: one
// number for each of the 40 LC4 and LPLC2 cells, a Gaussian in azimuth, sigma 30 degrees, around the cell's Part 48 azimuth from brain/flyLatticeCalibration48Run.json, times the size for an LPLC2 cell
// and the looming rate for an LC4 cell). Three arms, round 15's recipe, started at the reflex:
//   RF      each LC4 and LPLC2 cell given its own field's number
//   SIDES   round 15's SIDES: each cell given its own side's eye (the fields there and unread)
//   SHIFT   RF with each cell given the field of the next cell of its type and side in round 5's order (a rotation by one in each group of 10)
// F1 is RF against SIDES, F2 RF against SHIFT, each the exact sign test over the 32 draws paired by draw. The command is tools/ship/takeFlyEscapeReceptiveFields.mjs.
//
//   DRAWS, ARM_NAMES, FIELD_CELLS, CELL_AZ, FIELDS, NEXT, INPUTS, RESULTS, FAIL_BELOW, ROUND, ALPHA, FLOORS, WEIGHT, WORDS, IN_PART
//   trainJob(arm, s, recipe)   one training, tagged; floorsOf(); coverage(seeds) -- on the audit lives with the reflex flying, the share of mover ticks no field covers to 0.5 (strikes, passes) and the mean largest weight
//   checkRecords(lines), reading(lines, cover?), readingLines(R), parseArgs(argv)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { EDGE_START } from "./flyEscapeVision.mjs";
import { INPUTS as SIDES15 } from "./flyEscapeSides.mjs";
import { MaskedCircuitPolicy, maskedWeightCount } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { EscapeEnv, RULES, SIDED_OBS_DIM, azimuthOf, fieldWeight } from "../../brain/rl/escapeEnv.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const CALIBRATION = "brain/flyLatticeCalibration48Run.json";
export const DRAWS = Object.freeze(Array.from({ length: 32 }, (_, k) => 1101 + k)), RESULTS = "brain/flyEscapeReceptiveFieldsRound.jsonl", FAIL_BELOW = 0.72;
export const ARM_NAMES = Object.freeze(["RF", "SIDES", "SHIFT"]);
export const IN_PART = "the left side's positions rest on a calibration read IN PART (Part 49)";
/** The 40 cells with a field, in this order: round 5's LC4 cells, then its LPLC2 cells; field i is FIELD_CELLS[i]'s, and is obs[SIDED_OBS_DIM + i]. */
export const FIELD_CELLS = Object.freeze([...T.LC4, ...T.LPLC2]);
const CAL = JSON.parse(fs.readFileSync(path.join(ENG, CALIBRATION), "utf8")), byId = new Map(CAL.cells.map((c) => [c.bodyId, c]));
export const CELL_AZ = Object.freeze(FIELD_CELLS.map((u) => { const c = byId.get(T.NEURON_ORDER[u]);
    if (!c || c.type !== T.NEURON_TYPES[u] || c.side !== T.NEURON_SIDES[u] || !Number.isFinite(c.az)) throw new Error(`flyEscapeReceptiveFields: cell ${T.NEURON_ORDER[u]} has no calibrated azimuth of its type and side`);
    return c.az; }));
export const FIELDS = Object.freeze(FIELD_CELLS.map((u, i) => Object.freeze({ az: CELL_AZ[i], reads: T.NEURON_TYPES[u] === "LC4" ? 2 : 1 })));
/** NEXT[i]: the field the SHIFT arm gives field cell i -- the next cell of its type and side in FIELD_CELLS' order, the last of a group given the first's. */
export const NEXT = Object.freeze(FIELD_CELLS.map((u, i) => { const g = FIELD_CELLS.map((v, j) => j).filter((j) => T.NEURON_TYPES[FIELD_CELLS[j]] === T.NEURON_TYPES[u] && T.NEURON_SIDES[FIELD_CELLS[j]] === T.NEURON_SIDES[u]), k = g.indexOf(i); return g[(k + 1) % g.length]; }));
export const INPUTS = Object.freeze({
    RF: Object.freeze(FIELD_CELLS.map((u, i) => Object.freeze([u, SIDED_OBS_DIM + i]))),
    SIDES: SIDES15.SIDES,
    SHIFT: Object.freeze(FIELD_CELLS.map((u, i) => Object.freeze([u, SIDED_OBS_DIM + NEXT[i]]))),
});
const CELLS = T.NEURON_ORDER.length, REAL = Object.freeze(T.EDGES.map((e) => [e[0], e[1]]));
const arm = (inputs) => ({ weights: maskedWeightCount(CELLS, inputs.length, REAL.length, T.GF.length), under: T.GF.length, circuit: () => ({ units: CELLS, edges: REAL }),
    make: () => ({ obsDim, seed } = {}) => new MaskedCircuitPolicy({ obsDim, units: CELLS, inputs: [...inputs], edges: REAL, outputs: [...T.GF], edgeStart: [...EDGE_START], seed: seed ?? 1234 }) });
export const ROUND = makeEscapeRound({ ...ROUND3, sides: true, fields: FIELDS, seeds: DRAWS, results: RESULTS, arms: Object.fromEntries(ARM_NAMES.map((a) => [a, arm(INPUTS[a])])), lead: "RF", versus: ["SIDES", "SHIFT"] });
export const { ALPHA, FLOORS, RECIPE } = ROUND, WEIGHT = ROUND.WEIGHTS.RF;
export const WORDS = Object.freeze({
    F1: Object.freeze(["A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS ESCAPES BETTER THAN ONE WITH SIDED EYES", "A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS ESCAPES WORSE THAN ONE WITH SIDED EYES", "A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS CANNOT BE TOLD APART FROM ONE WITH SIDED EYES"]),
    F2: Object.freeze(["THE MEASURED POSITIONS ESCAPE BETTER THAN SHIFTED ONES", "THE MEASURED POSITIONS ESCAPE WORSE THAN SHIFTED ONES", "THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES"]),
});
const J = JSON.stringify;

/** One training: the arm on draw s in the receptive-field scene (round 15's recipe unless a gate hands in its own). */
export function trainJob(arm, s, recipe = RECIPE) {
    if (!ARM_NAMES.includes(arm)) throw new Error(`flyEscapeReceptiveFields.trainJob: no arm ${arm} (the arms are ${ARM_NAMES.join(", ")})`);
    return { ...ROUND.trainOne(arm, s, recipe), fields: true };
}
export function floorsOf() { return { ...ROUND.floors(), fields: true }; }
/** On `seeds` with the reflex flying: of the ticks with a mover, the share on which no field's weight reaches 0.5 (all, strikes, passes), and the mean of the largest weight. */
export function coverage(seeds = ROUND.AUDIT) {
    const env = new EscapeEnv({ maxSteps: RECIPE.maxSteps, sides: true, fields: FIELDS }); const c = { strike: [0, 0], pass: [0, 0] }; let top = 0, n = 0;
    for (const seed of seeds) { let o = env.reset(seed), done = false; while (!done) { const st = env.step(RULES.reflex(o)); o = st.obs; done = st.done;
        if (o[0] > 0 && env.mover) { const az = azimuthOf(Math.atan2(o[5], o[4]), env.facing), w = Math.max(...FIELDS.map((f) => fieldWeight(az, f.az))); n++; top += w; c[env.mover.kind][1]++; if (w < 0.5) c[env.mover.kind][0]++; } } }
    return { ticks: n, uncovered: (c.strike[0] + c.pass[0]) / n, strike: c.strike[0] / c.strike[1], pass: c.pass[0] / c.pass[1], meanTop: top / n };
}

/** See the header: [] when every training is there once and whole with its arm's inputs, the recheck the same, the floors the plain scene's, the start the reflex. */
export function checkRecords(lines) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw");
    for (const a of ARM_NAMES) for (const s of DRAWS) { const c = draws.filter((r) => r.arm === a && r.s === s).length; if (c !== 1) bad.push(`${a} draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck", "floors"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `${r.arm} draw ${r.s}`;
        if (!ARM_NAMES.includes(r.arm) || !DRAWS.includes(r.s) || r.fields !== true) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHT) bad.push(`${id} has ${r.weightCount} weights (the circuit with its inputs has ${WEIGHT})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPE.iters - 1}`);
        if (r.edgesHash !== hashEdges(REAL) || r.edges !== REAL.length || r.units !== CELLS) bad.push(`${id}'s wiring is not the real circuit's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.arm === "RF" && r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].arm !== "RF" || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`RF draw ${DRAWS[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || fl[0].fields !== true || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push("the floors in the receptive-field scene are not there once with the plain scene's numbers");
    else if (!(fl[0].untrained && ARM_NAMES.every((a) => fl[0].untrained[a] === fl[0].reflex.score))) bad.push("an untrained fly does not score the reflex's number: the start is not the reflex");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
/** See the header. A failed check leaves the tests null. `cover` is coverage() unless given (a gate's planted records pass their own). */
export function reading(lines, cover = null) {
    const checks = checkRecords(lines), draws = lines.filter((r) => r && r.kind === "draw"), of = (a) => draws.filter((r) => r.arm === a).sort((x, y) => x.s - y.s), groups = {};
    for (const a of ARM_NAMES) { const v = of(a); if (v.length) groups[a] = { ...stats(v.map((r) => r.score)), belowReflex: v.filter((r) => r.score < FLOORS.reflex).length, failed: v.filter((r) => r.score < FAIL_BELOW).length }; }
    if (checks.length) return { checks, groups, F1: null, F2: null, cover: null };
    const rf = of("RF"), test = (o, W) => { const t = signTest(rf.map((r, i) => r.score - o[i].score), 0); return { ...t, word: pick(W, t.p <= ALPHA && t.above > t.below, t.p <= ALPHA && t.below > t.above) }; };
    return { checks, groups, F1: test(of("SIDES"), WORDS.F1), F2: test(of("SHIFT"), WORDS.F2), cover: cover || coverage() };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${ARM_NAMES.length * DRAWS.length} trainings, each once and whole with round 15's recipe, the real circuit's ${WEIGHT} weights and wiring; RF draw ${DRAWS[0]} the same twice; the floors the plain scene's, every untrained fly the reflex`);
    out.push("arm     n   mean    median  sd      least   most    below the reflex  below 0.72");
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(6)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(2)}                ${String(x.failed).padStart(2)}`);
    out.push(`F1 (RF against SIDES, the same draw): ${R.F1.above} above, ${R.F1.below} below, ${R.F1.ties} equal; exact two-sided p ${R.F1.p.toExponential(3)}`, `  ${R.F1.word}`, `  (${IN_PART})`);
    out.push(`F2 (RF against SHIFT, the same draw): ${R.F2.above} above, ${R.F2.below} below, ${R.F2.ties} equal; exact two-sided p ${R.F2.p.toExponential(3)}`, `  ${R.F2.word}`, `  (${IN_PART})`);
    out.push(`described: of ${R.cover.ticks} ticks with a mover on the audit lives (the reflex flying), ${f(R.cover.uncovered)} covered by no field to 0.5 (strikes ${f(R.cover.strike)}, passes ${f(R.cover.pass)}); the mean largest weight ${f(R.cover.meanTop)}`);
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
