// WebGLEngine/tools/ship/flyEscapeW90Rescue.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// CAN TWO TRAININGS RESCUE W90'S FAILURES, AND DOES A FAILURE SHOW EARLY (escape round 29 of this series; registered in brain/FLY_ESCAPE_W90_RESCUE_WIP.md before this file existed). Round 28 found
// W90 ends a training below 0.72 more often than SIDES (11 of 96 to 0). Only W90 trains here: round 28's W90, unchanged (round 15's recipe, started at the reflex, the real circuit read from the two
// Giant Fibres, round 27's scene of 57 numbers), on draws 1701-1892 (FIRST) and 1901-2092 (SECOND).
//   W90  the training on draw 1700+k
//   TWO  the better of W90 on 1700+k and on 1900+k by the trainer's own return at iteration 149 (the first on a tie); the audit score never chooses
// R1: a training FAILS below 0.72; paired by draw k, the draws where exactly one of W90 and TWO fails are given the exact binomial test at one half (McNemar's exact test), two-sided, alpha 0.01.
// R2: over all 384 trainings, behind (return below EARLY_LINE at iteration 25) against failed: Fisher's exact test, two-sided, alpha 0.01. Both rules were chosen on round 28's committed records
// after its verdict (said in the registration). Two tests, no correction across them. The command is tools/ship/takeFlyEscapeW90Rescue.mjs.
//
//   FIRST, SECOND, DRAWS, RESULTS, FAIL_BELOW, EARLY_LINE, EARLY_IT, PICK_IT, ROUND, ALPHA, FLOORS, RECIPE, WEIGHTS, WORDS, IN_PART, MARKS, INPUTS
//   trainJob(s, recipe?); floorsOf(); retAt(record, it); pickOf(a, b); mcnemar(w90Fails, twoFails); fisher(a, b, c, d)
//   checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { EDGE_START } from "./flyEscapeVision.mjs";
import * as FP from "./flyEscapeRfPositions.mjs";
import * as RF from "./flyEscapeRfFail.mjs";
import { MaskedCircuitPolicy, maskedWeightCount } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";

export const FIRST = Object.freeze(Array.from({ length: 192 }, (_, k) => 1701 + k)), SECOND = Object.freeze(Array.from({ length: 192 }, (_, k) => 1901 + k));
export const DRAWS = Object.freeze([...FIRST, ...SECOND]), RESULTS = "brain/flyEscapeW90RescueRound.jsonl", FAIL_BELOW = RF.FAIL_BELOW;
export const EARLY_LINE = 0.673, EARLY_IT = 25, PICK_IT = 149;
export const IN_PART = FP.IN_PART, MARKS = FP.MARKS;
export const INPUTS = Object.freeze({ W90: RF.INPUTS.W90 });
const CELLS = T.NEURON_ORDER.length, REAL = Object.freeze(T.EDGES.map((e) => [e[0], e[1]]));
const arm = (inputs) => ({ weights: maskedWeightCount(CELLS, inputs.length, REAL.length, T.GF.length), under: T.GF.length, circuit: () => ({ units: CELLS, edges: REAL }),
    make: () => ({ obsDim, seed } = {}) => new MaskedCircuitPolicy({ obsDim, units: CELLS, inputs: [...inputs], edges: REAL, outputs: [...T.GF], edgeStart: [...EDGE_START], seed: seed ?? 1234 }) });
export const ROUND = makeEscapeRound({ ...ROUND3, sides: true, fields: FP.SCENE_FIELDS, seeds: DRAWS, results: RESULTS, arms: { W90: arm(INPUTS.W90), SIDES: arm(RF.INPUTS.SIDES) }, lead: "W90", versus: ["SIDES"] });   // the factory asks for two arms; SIDES is never trained here. Its lead and versus feed only ITS reading, which this round does not use
export const { ALPHA, FLOORS, RECIPE } = ROUND, WEIGHTS = ROUND.WEIGHTS;
export const WORDS = Object.freeze({
    R1: Object.freeze(["TWO TRAININGS FAIL LESS OFTEN THAN ONE", "TWO TRAININGS FAIL MORE OFTEN THAN ONE", "TWO TRAININGS CANNOT BE TOLD APART FROM ONE ON FAILING"]),
    R2: Object.freeze(["A TRAINING BEHIND AT ITERATION 25 FAILS MORE OFTEN", "A TRAINING BEHIND AT ITERATION 25 FAILS LESS OFTEN", "A TRAINING BEHIND AT ITERATION 25 CANNOT BE TOLD APART ON FAILING"]),
});
const J = JSON.stringify;

/** One training: W90 on draw s in round 27's scene (round 15's recipe unless a gate hands in its own). */
export function trainJob(s, recipe = RECIPE) { return ROUND.trainOne("W90", s, recipe); }
export function floorsOf() { return ROUND.floors(); }
/** A training's own return on the trainer's battery at iteration it (from its history), or null. */
export function retAt(r, it) { const h = r && Array.isArray(r.history) ? r.history.find((x) => x && x.it === it) : null; return h && Number.isFinite(h.ret) ? h.ret : null; }
/** TWO's choice: the first unless the second's return at PICK_IT is higher. Never the audit score. */
export function pickOf(a, b) { return retAt(b, PICK_IT) > retAt(a, PICK_IT) ? b : a; }
/** McNemar's exact test on paired fail flags: only the draws where exactly one fails are counted (W90 alone above, TWO alone below). */
export function mcnemar(w, t2) {
    const d = w.map((x, i) => (x === t2[i] ? null : x ? 1 : -1)).filter((x) => x !== null), t = d.length ? signTest(d, 0) : { above: 0, below: 0, ties: 0, p: 1 };
    return { w90Only: t.above, twoOnly: t.below, both: w.filter((x, i) => x && t2[i]).length, neither: w.filter((x, i) => !x && !t2[i]).length, p: t.p };
}
const lf = (() => { const c = [0]; return (n) => { while (c.length <= n) c.push(c[c.length - 1] + Math.log(c.length)); return c[n]; }; })();
/** Fisher's exact test, two-sided (the tables no likelier than the one seen), on [[a, b], [c, d]]: a behind and failed, b behind and not, c ahead and failed, d ahead and not. */
export function fisher(a, b, c, d) {
    const r1 = a + b, r2 = c + d, c1 = a + c, n = r1 + r2, pr = (x) => Math.exp(lf(r1) + lf(r2) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(r2 - c1 + x));
    const lo = Math.max(0, c1 - r2), hi = Math.min(r1, c1), p0 = pr(a); let p = 0;
    for (let x = lo; x <= hi; x++) { const q = pr(x); if (q <= p0 * (1 + 1e-9)) p += q; }
    const e = r1 * c1 / n;   // a's count if behind said nothing
    return { a, b, c, d, p: Math.min(1, p), more: a > e, less: a < e };
}

/** [] when every training is there once and whole with W90's inputs, a history with iterations 25 and 149, the recheck the same, the floors the plain scene's, every untrained fly the reflex. */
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
        else if (retAt(r, EARLY_IT) === null || retAt(r, PICK_IT) === null) bad.push(`${id}'s history has no return at iteration ${EARLY_IT} or ${PICK_IT}`);
        if (r.edgesHash !== hashEdges(REAL) || r.edges !== REAL.length || r.units !== CELLS) bad.push(`${id}'s wiring is not the real circuit's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.s === FIRST[0]);
    if (re.length !== 1 || !first || re[0].arm !== "W90" || re[0].s !== FIRST[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`W90 draw ${FIRST[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push("the floors in this round's scene are not there once with the plain scene's numbers");
    else if (!(fl[0].untrained && fl[0].untrained.W90 === fl[0].reflex.score)) bad.push("an untrained fly does not score the reflex's number: the start is not the reflex");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const groupOf = (v) => ({ ...stats(v.map((r) => r.score)), belowReflex: v.filter((r) => r.score < FLOORS.reflex).length, failed: v.filter((r) => r.score < FAIL_BELOW).length });
/** See the header. A failed check leaves the tests null. */
export function reading(lines) {
    const checks = checkRecords(lines);
    if (checks.length) return { checks, groups: null, tests: null, described: null };
    const draws = lines.filter((r) => r.kind === "draw"), at = (s) => draws.find((r) => r.s === s);
    const one = FIRST.map(at), two = FIRST.map((s, k) => pickOf(at(s), at(SECOND[k]))), fails = (v) => v.map((r) => r.score < FAIL_BELOW);
    const m = mcnemar(fails(one), fails(two));
    const r1 = { ...m, word: WORDS.R1[m.p <= ALPHA && m.w90Only > m.twoOnly ? 0 : m.p <= ALPHA && m.twoOnly > m.w90Only ? 1 : 2] };
    const all = DRAWS.map(at), behind = (r) => retAt(r, EARLY_IT) < EARLY_LINE, f = (r) => r.score < FAIL_BELOW;
    const fz = fisher(all.filter((r) => behind(r) && f(r)).length, all.filter((r) => behind(r) && !f(r)).length, all.filter((r) => !behind(r) && f(r)).length, all.filter((r) => !behind(r) && !f(r)).length);
    const r2 = { ...fz, word: WORDS.R2[fz.p <= ALPHA && fz.more ? 0 : fz.p <= ALPHA && fz.less ? 1 : 2] };
    const kept2 = two.filter((r, k) => r !== one[k]).length, bothFail = FIRST.filter((s, k) => at(s).score < FAIL_BELOW && at(SECOND[k]).score < FAIL_BELOW).length;
    return { checks, groups: { W90: groupOf(one), TWO: groupOf(two), SECOND: groupOf(SECOND.map(at)) }, tests: { R1: r1, R2: r2 },
        described: { kept2, bothFail, paired: signTest(two.map((r, k) => r.score - one[k].score), 0) } };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${DRAWS.length} trainings of W90, each once and whole with round 15's recipe on the real circuit, each with its return at iterations ${EARLY_IT} and ${PICK_IT}; draw ${FIRST[0]} the same twice; the floors the plain scene's, every untrained fly the reflex`);
    out.push("arm      n    mean    median  sd      least   most    below the reflex  below 0.72");
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(7)} ${String(x.n).padStart(3)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(3)}               ${String(x.failed).padStart(3)}`);
    const t = R.tests.R1, z = R.tests.R2;
    out.push(`R1 (failing below ${FAIL_BELOW}, paired by draw): W90 alone fails on ${t.w90Only} draws, TWO alone on ${t.twoOnly}; both on ${t.both}, neither on ${t.neither} (left out); exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`);
    out.push(`R2 (return below ${EARLY_LINE} at iteration ${EARLY_IT}, all ${DRAWS.length} trainings): behind and failed ${z.a}, behind and not ${z.b}, ahead and failed ${z.c}, ahead and not ${z.d}; Fisher's exact two-sided p ${z.p.toExponential(3)}`, `  ${z.word}`);
    out.push(`  (two tests at alpha 0.01 each, no correction across them; both rules chosen on round 28's records; ${IN_PART})`);
    const d = R.described;
    out.push(`described: TWO kept its second training on ${d.kept2} of ${FIRST.length} draws; both of its trainings failed on ${d.bothFail}; scores paired by draw, TWO against W90: ${d.paired.above} above, ${d.paired.below} below, ${d.paired.ties} equal`);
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
