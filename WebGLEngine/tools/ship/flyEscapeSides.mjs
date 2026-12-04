// WebGLEngine/tools/ship/flyEscapeSides.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 15 (registered in brain/FLY_ESCAPE_SIDES_WIP.md before this file existed): REAL LEFT AND RIGHT EYES, SIDES ONLY. Round 5's real Giant Fiber visual circuit (brain/gfVisualTopology.mjs:
// 42 cells, 369 connections, read from the two Giant Fibers) in the escape scene with the sided view (brain/rl/escapeEnv.mjs `sides: true`), three arms, round 3's recipe, started at the reflex:
//   SIDES   each LC4 cell given its own side's looming rate, each LPLC2 cell its own side's size (NEURON_SIDES, from the connectome)
//   BOTH    round 5's inputs: obs[2] into every LC4 cell, obs[1] into every LPLC2 cell (both eyes in every cell)
//   CROSS   SIDES with the sides swapped
// E1 is SIDES against BOTH, E2 SIDES against CROSS, each the exact sign test over the 32 draws paired by draw. The command is tools/ship/takeFlyEscapeSides.mjs.
//
//   DRAWS, ARM_NAMES, INPUTS, RESULTS, FAIL_BELOW, ROUND, ALPHA, FLOORS, WEIGHT, WORDS
//   trainJob(arm, s, recipe)   one training, tagged; floorsOf(); sideShares(seeds) -- the share of mover ticks seen on the left only, the right only, and both (the reflex flying)
//   checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { ARMS_OF as V5, EDGE_START, SIZE, LOOM } from "./flyEscapeVision.mjs";
import { MaskedCircuitPolicy, maskedWeightCount } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { EscapeEnv, RULES, SIZE_L, LOOM_L, SIZE_R, LOOM_R } from "../../brain/rl/escapeEnv.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 32 }, (_, k) => 501 + k)), RESULTS = "brain/flyEscapeSidesRound.jsonl", FAIL_BELOW = 0.72;
export const ARM_NAMES = Object.freeze(["SIDES", "BOTH", "CROSS"]);
const side = (u, swap) => (T.NEURON_SIDES[u] === "L") !== swap;   // true: the cell is given the left eye
export const INPUTS = Object.freeze({
    SIDES: Object.freeze([...T.LC4.map((u) => Object.freeze([u, side(u, false) ? LOOM_L : LOOM_R])), ...T.LPLC2.map((u) => Object.freeze([u, side(u, false) ? SIZE_L : SIZE_R]))]),
    BOTH: Object.freeze([...T.LC4.map((u) => Object.freeze([u, LOOM])), ...T.LPLC2.map((u) => Object.freeze([u, SIZE]))]),
    CROSS: Object.freeze([...T.LC4.map((u) => Object.freeze([u, side(u, true) ? LOOM_L : LOOM_R])), ...T.LPLC2.map((u) => Object.freeze([u, side(u, true) ? SIZE_L : SIZE_R]))]),
});
const CELLS = T.NEURON_ORDER.length, REAL = Object.freeze(T.EDGES.map((e) => [e[0], e[1]]));
const arm = (inputs) => ({ weights: maskedWeightCount(CELLS, inputs.length, REAL.length, T.GF.length), under: T.GF.length, circuit: () => ({ units: CELLS, edges: REAL }),
    make: () => ({ obsDim, seed } = {}) => new MaskedCircuitPolicy({ obsDim, units: CELLS, inputs: [...inputs], edges: REAL, outputs: [...T.GF], edgeStart: [...EDGE_START], seed: seed ?? 1234 }) });
export const ROUND = makeEscapeRound({ ...ROUND3, sides: true, seeds: DRAWS, results: RESULTS, arms: Object.fromEntries(ARM_NAMES.map((a) => [a, arm(INPUTS[a])])), lead: "SIDES", versus: ["BOTH", "CROSS"] });
export const { ALPHA, FLOORS, RECIPE } = ROUND, WEIGHT = ROUND.WEIGHTS.SIDES;
export const V5_GF = V5.GF;   // round 5's GF arm, for the gate: BOTH is it
export const WORDS = Object.freeze({
    E1: Object.freeze(["A FLY WITH SIDED EYES ESCAPES BETTER THAN ONE THAT SEES WITH BOTH EYES IN EVERY CELL", "A FLY WITH SIDED EYES ESCAPES WORSE THAN ONE THAT SEES WITH BOTH EYES IN EVERY CELL", "A FLY WITH SIDED EYES CANNOT BE TOLD APART FROM ONE THAT SEES WITH BOTH EYES IN EVERY CELL"]),
    E2: Object.freeze(["THE REAL SIDES ESCAPE BETTER THAN SWAPPED SIDES", "THE REAL SIDES ESCAPE WORSE THAN SWAPPED SIDES", "THE REAL SIDES CANNOT BE TOLD APART FROM SWAPPED SIDES"]),
});
const J = JSON.stringify;

/** One training: the arm on draw s in the sided scene (round 3's recipe unless a gate hands in its own). */
export function trainJob(arm, s, recipe = RECIPE) {
    if (!ARM_NAMES.includes(arm)) throw new Error(`flyEscapeSides.trainJob: no arm ${arm} (the arms are ${ARM_NAMES.join(", ")})`);
    return { ...ROUND.trainOne(arm, s, recipe), sides: true };
}
export function floorsOf() { return { ...ROUND.floors(), sides: true }; }
/** The share of ticks with a mover seen on the left only, the right only, and both, on `seeds`, the reflex flying. */
export function sideShares(seeds = ROUND.AUDIT) {
    const env = new EscapeEnv({ maxSteps: RECIPE.maxSteps, sides: true }); let l = 0, r = 0, b = 0, n = 0;
    for (const seed of seeds) { let o = env.reset(seed), done = false; while (!done) { const st = env.step(RULES.reflex(o)); o = st.obs; done = st.done; if (o[0] > 0) { n++; const s = env.sideOf(Math.atan2(o[5], o[4])); if (s > 0) l++; else if (s < 0) r++; else b++; } } }
    return { left: l / n, right: r / n, both: b / n, ticks: n };
}

/** See the header: [] when every training is there once and whole with its arm's inputs, the recheck the same, the floors the plain scene's, the start the reflex. */
export function checkRecords(lines) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw");
    for (const a of ARM_NAMES) for (const s of DRAWS) { const c = draws.filter((r) => r.arm === a && r.s === s).length; if (c !== 1) bad.push(`${a} draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck", "floors"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `${r.arm} draw ${r.s}`;
        if (!ARM_NAMES.includes(r.arm) || !DRAWS.includes(r.s) || r.sides !== true) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHT) bad.push(`${id} has ${r.weightCount} weights (the circuit with its inputs has ${WEIGHT})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPE.iters - 1}`);
        if (r.edgesHash !== hashEdges(REAL) || r.edges !== REAL.length || r.units !== CELLS) bad.push(`${id}'s wiring is not the real circuit's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.arm === "SIDES" && r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].arm !== "SIDES" || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`SIDES draw ${DRAWS[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || fl[0].sides !== true || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push("the floors in the sided scene are not there once with the plain scene's numbers");
    else if (!(fl[0].untrained && ARM_NAMES.every((a) => fl[0].untrained[a] === fl[0].reflex.score))) bad.push("an untrained fly does not score the reflex's number: the start is not the reflex");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
/** See the header. A failed check leaves the tests null. `shares` is sideShares() unless given (a gate's planted records pass their own). */
export function reading(lines, shares = null) {
    const checks = checkRecords(lines), draws = lines.filter((r) => r && r.kind === "draw"), of = (a) => draws.filter((r) => r.arm === a).sort((x, y) => x.s - y.s), groups = {};
    for (const a of ARM_NAMES) { const v = of(a); if (v.length) groups[a] = { ...stats(v.map((r) => r.score)), belowReflex: v.filter((r) => r.score < FLOORS.reflex).length, failed: v.filter((r) => r.score < FAIL_BELOW).length }; }
    if (checks.length) return { checks, groups, E1: null, E2: null, shares: null };
    const sd = of("SIDES"), test = (o, W) => { const t = signTest(sd.map((r, i) => r.score - o[i].score), 0); return { ...t, word: pick(W, t.p <= ALPHA && t.above > t.below, t.p <= ALPHA && t.below > t.above) }; };
    return { checks, groups, E1: test(of("BOTH"), WORDS.E1), E2: test(of("CROSS"), WORDS.E2), shares: shares || sideShares() };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${ARM_NAMES.length * DRAWS.length} trainings, each once and whole with round 3's recipe, the real circuit's ${WEIGHT} weights and wiring; SIDES draw ${DRAWS[0]} the same twice; the floors the plain scene's, every untrained fly the reflex`);
    out.push("arm     n   mean    median  sd      least   most    below the reflex  below 0.72");
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(6)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(2)}                ${String(x.failed).padStart(2)}`);
    out.push(`E1 (SIDES against BOTH, the same draw): ${R.E1.above} above, ${R.E1.below} below, ${R.E1.ties} equal; exact two-sided p ${R.E1.p.toExponential(3)}`, `  ${R.E1.word}`);
    out.push(`E2 (SIDES against CROSS, the same draw): ${R.E2.above} above, ${R.E2.below} below, ${R.E2.ties} equal; exact two-sided p ${R.E2.p.toExponential(3)}`, `  ${R.E2.word}`);
    out.push(`described: of ${R.shares.ticks} ticks with a mover on the audit lives (the reflex flying), ${f(R.shares.left)} on the left only, ${f(R.shares.right)} on the right only, ${f(R.shares.both)} on both`);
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
