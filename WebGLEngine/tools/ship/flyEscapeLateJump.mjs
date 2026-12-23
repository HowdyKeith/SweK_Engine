// WebGLEngine/tools/ship/flyEscapeLateJump.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 34 OF THIS SERIES (registered in brain/FLY_ESCAPE_LATE_JUMP_WIP.md before this file existed): round 23's real escape circuit in the take-off scene (tools/ship/flyEscapeTakeoffTrained.mjs),
// round 3's recipe, on draws 3501 to 3548, three ways on the same draws. NOSTART leaves the reflex start out. NEAR keeps it and tells each LC4 cell the time to contact (brain/rl/escapeEnv.mjs's `near`,
// the observation's last number) in place of the looming rate. BOTH does both. S1-S3 are the exact rank-sum of an arm's 48 audit scores against round 23's 48, M1-M3 the exact sign test against the model
// fly's committed floor. The command is tools/ship/takeFlyEscapeLateJump.mjs.
//
//   C23 (round 23's library), C23_SHA256, DRAWS, ARMS, KEYS, TOLD_NEAR, RECIPE, RESULTS, ROUND, GROUPS, WORDS
//   armOf({ near, start }), roundOf(arms)      an arm of round 23's circuit, and a round of such arms in the take-off scene with the time to contact
//   trainJob(arm, s, recipe), flyOf(rec), flownOf(recs), groupOf(score)
//   checkRecords(lines, r23lines, r23sha), reading(lines, r23lines, r23sha, jumps), readingLines(R), parseArgs(argv)
"use strict";
import * as C23 from "./flyEscapeTakeoffTrained.mjs";
import * as MJ from "./flyEscapeModelJump.mjs";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND5, VISUAL_INPUTS, EDGE_START, CELLS, LOOM } from "./flyEscapeVision.mjs";
import { OBS_DIM, RULES } from "../../brain/rl/escapeEnv.mjs";
import { ReflexStart } from "../../brain/rl/reflexStart.mjs";
import { MaskedCircuitPolicy } from "../../brain/rl/maskedCircuitPolicy.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";
import { signTest } from "./voxelHome.mjs";
import { rankSum, hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";

export { C23 };
export const C23_SHA256 = "a329675b56bf8c21bfcc26ab8bd89c296d0f03a23d308e726fb18bde5240cec6", DRAWS = Object.freeze(Array.from({ length: 48 }, (_, k) => 3501 + k)), RESULTS = "brain/flyEscapeLateJumpRound.jsonl";
const KEYS = Object.freeze({ NOSTART: "1", NEAR: "2", BOTH: "3" });
export const ARMS = Object.freeze(["NOSTART", "NEAR", "BOTH"]), SCENE = Object.freeze({ near: true });
export const CONTACT = OBS_DIM;   // the time to contact is the scene's last number: 13, after the plain view's 0 to 12
/** VISUAL_INPUTS with the time to contact wherever the looming rate was: the LC4 cells' number, the LPLC2 cells' size left alone. */
export const TOLD_NEAR = Object.freeze(VISUAL_INPUTS.map(([u, o]) => Object.freeze([u, o === LOOM ? CONTACT : o])));
const lead = { NOSTART: "WITHOUT THE REFLEX START", NEAR: "GIVEN THE TIME TO CONTACT", BOTH: "GIVEN THE TIME TO CONTACT AND NO REFLEX START" };
export const WORDS = Object.freeze({
    S: Object.freeze(Object.fromEntries(ARMS.map((a) => [a, Object.freeze([`${lead[a]}, TRAINING FINDS A BETTER TAKE-OFF FLY THAN ROUND 23'S`, `${lead[a]}, TRAINING FINDS A WORSE TAKE-OFF FLY THAN ROUND 23'S`, `${lead[a]}, TRAINING CANNOT BE TOLD APART FROM ROUND 23'S`])]))),
    M: Object.freeze(Object.fromEntries(ARMS.map((a) => [a, Object.freeze([`${lead[a]}, THE TRAINED ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL`, `${lead[a]}, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`, `${lead[a]}, THE TRAINED ESCAPE CIRCUIT CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL`])]))),
});
/** The described groups of a fly's audit score: LOST below 0.90, EARLY from it to 0.935, LATE from there up. */
export const GROUPS = Object.freeze(["LOST", "EARLY", "LATE"]), groupOf = (x) => (x < 0.9 ? "LOST" : x < 0.935 ? "EARLY" : "LATE");
const J = JSON.stringify, GF = ROUND5.arms.GF, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;

/** Round 23's GF arm: told the time to contact when `near`, and started at the reflex (round 23's own way, inside the arm) when `start`. */
export function armOf({ near, start }) {
    const REAL = T.EDGES.map((e) => [e[0], e[1]]), net = near ? (s) => ({ obsDim, seed } = {}) => new MaskedCircuitPolicy({ obsDim, units: CELLS, inputs: [...TOLD_NEAR], edges: REAL, outputs: [...T.GF], edgeStart: [...EDGE_START], seed: seed ?? 1234 }) : GF.make;
    return { ...GF, make: start ? (s) => (dims) => new ReflexStart(net(s)(dims), { rule: RULES.reflex, tail: GF.under + 1 }) : net };
}
/** A round of such arms (at least two) in the take-off scene with the time to contact; the round itself has no start. */
export function roundOf(arms, results = RESULTS, seeds = DRAWS) { const [first, second] = Object.keys(arms); return makeEscapeRound({ ...ROUND5, start: undefined, takeoff: true, near: true, seeds, results, arms, lead: first, versus: [second] }); }
export const ROUND = roundOf({ NOSTART: armOf({ near: false, start: false }), NEAR: armOf({ near: true, start: true }), BOTH: armOf({ near: true, start: false }) });
export const RECIPE = C23.ROUND.RECIPE, WEIGHT = ROUND.WEIGHTS.NOSTART, ALPHA = ROUND.ALPHA;

/** One training of an arm on draw s with round 3's recipe (or a gate's). */
export function trainJob(arm, s, recipe = RECIPE) { return { ...ROUND.trainOne(arm, s, recipe), takeoff: true, near: true }; }
/** A committed fly as act(obs). */
export function flyOf(rec) { const p = ROUND.policyOf(rec.arm, rec.s); p.setParams(unpackWeights(rec.weights)); return (o) => p.act(o); }

/** [] when round 23's file is the committed one and passes its checks, and every arm and draw is there once and whole, the three rechecks the same. */
export function checkRecords(lines, r23lines, r23sha) {
    if (r23sha !== C23_SHA256) return [`round 23's results file is not the one committed (sha256 ${C23_SHA256.slice(0, 16)}...)`];
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw"), circ = ROUND.circuitOf("NOSTART", DRAWS[0]);
    if (C23.checkRecords(r23lines, { deep: false }).length) bad.push("round 23's records do not pass round 23's checks");
    for (const arm of ARMS) for (const s of DRAWS) { const c = draws.filter((r) => r.arm === arm && r.s === s).length; if (c !== 1) bad.push(`${arm} draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `${r.arm} draw ${r.s}`;
        if (!DRAWS.includes(r.s) || !ARMS.includes(r.arm) || r.takeoff !== true || r.near !== true) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHT) bad.push(`${id} has ${r.weightCount} weights (the circuit has ${WEIGHT})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPE.iters - 1}`);
        if (r.edgesHash !== hashEdges(circ.edges) || r.edges !== circ.edges.length || r.units !== circ.units) bad.push(`${id}'s wiring is not the real circuit's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck");
    for (const arm of ARMS) { const a = re.filter((r) => r.arm === arm), first = draws.find((r) => r.arm === arm && r.s === DRAWS[0]); if (a.length !== 1 || !first || a[0].s !== DRAWS[0] || a[0].weightsHash !== first.weightsHash || a[0].score !== first.score) bad.push(`${arm} draw ${DRAWS[0]} trained a second time is not there once, the same`); }
    if (re.length !== ARMS.length) bad.push(`${re.length} rechecks (${ARMS.length} are registered)`);
    return bad;
}
/** Records' flies flown again on the audit lives through round 26's counting loop: whether each scores its score to the bit, and each group's mean distance of a strike jump (null where no fly made one). */
export function flownOf(recs) {
    const f = recs.map((r) => ({ g: groupOf(r.score), was: r.score, ...MJ.flightOf(flyOf(r), ROUND.AUDIT, SCENE) }));
    return { same: f.every((x) => x.score === x.was), by: Object.fromEntries(GROUPS.map((k) => { const D = f.filter((x) => x.g === k && x.dist !== null).map((x) => x.dist); return [k, D.length ? { n: D.length, dist: meanOf(D) } : null]; })) };
}
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
const groups = (v) => Object.fromEntries(GROUPS.map((g) => [g, v.filter((x) => groupOf(x) === g).length]));
/** See the header. A failed check leaves the tests null. `jumps` (default true) flies every fly again on the audit lives through round 26's counting loop, for the description. */
export function reading(lines, r23lines, r23sha, jumps = true) {
    const checks = checkRecords(lines, r23lines, r23sha);
    if (checks.length) return { checks, arms: null };
    const fl = r23lines.find((r) => r.kind === "floors"), old = r23lines.filter((r) => r.kind === "draw").map((r) => r.score);
    const arms = Object.fromEntries(ARMS.map((arm) => {
        const d = lines.filter((r) => r.kind === "draw" && r.arm === arm).sort((a, b) => a.s - b.s), v = d.map((r) => r.score), t = rankSum(v, old), g = signTest(v, fl.model.score), s = [...v].sort((a, b) => a - b);
        const S = { ...t, word: pick(WORDS.S[arm], t.p <= ALPHA && t.pHigher < t.pLower, t.p <= ALPHA && t.pLower < t.pHigher) }, M = { ...g, ref: fl.model.score, word: pick(WORDS.M[arm], g.p <= ALPHA && g.above > g.below, g.p <= ALPHA && g.below > g.above) };
        return [arm, { S, M, mean: meanOf(v), median: (s[23] + s[24]) / 2, min: s[0], max: s[47], groups: groups(v), caught: meanOf(d.map((r) => r.caught)), fed: meanOf(d.map((r) => r.fed)), flown: jumps ? flownOf(d) : null }];
    }));
    return { checks, arms, old: { mean: meanOf(old), groups: groups(old) }, floors: fl };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4), G = (g) => GROUPS.map((k) => `${k} ${g[k]}`).join(", ");
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: round 23's file as committed and passing its checks; ${DRAWS.length} draws trained ${ARMS.length} ways in the take-off scene, each once and whole; draw ${DRAWS[0]} of each the same twice`);
    out.push(`round 23's 48: mean ${f(R.old.mean)}; ${G(R.old.groups)}`);
    for (const arm of ARMS) {
        const a = R.arms[arm], k = KEYS[arm];
        out.push(`${arm} (48): mean ${f(a.mean)} median ${f(a.median)} least ${f(a.min)} most ${f(a.max)}; ${G(a.groups)}; a fly's mean caught ${a.caught.toFixed(2)}, fed ${f(a.fed)}`);
        if (a.flown) out.push(`      described, flown again on the 200 audit lives (scores ${a.flown.same ? "the same" : "NOT THE SAME"}): a strike jump at ${GROUPS.map((g) => (a.flown.by[g] ? `${a.flown.by[g].dist.toFixed(2)} cells (${a.flown.by[g].n} ${g})` : `none (${g})`)).join(", ")}`);
        out.push(`S${k} (against round 23's 48): ranks sum to ${a.S.sumA} (the middle is ${a.S.n * (a.S.n + a.S.m + 1) / 2}), ties ${a.S.ties}; exact two-sided p ${a.S.p.toExponential(3)}`, `  ${a.S.word}`);
        out.push(`M${k} (against the model fly's ${f(a.M.ref)}): ${a.M.above} above, ${a.M.below} below, ${a.M.ties} equal; exact two-sided p ${a.M.p.toExponential(3)}`, `  ${a.M.word}`);
    }
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if (cmd === "read" && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 2 && ARMS.includes(rest[0]) && DRAWS.includes(n(rest[1]))) return { cmd, arm: rest[0], s: n(rest[1]) };
    if (cmd === "recheck" && rest.length === 1 && ARMS.includes(rest[0])) return { cmd, arm: rest[0] };
    return null;
}
