// WebGLEngine/tools/ship/flyEscapeTwoOrLong.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// IS IT THE SECOND TRY, OR JUST THE DOUBLED TRAINING? (escape round 30 of this series; registered in brain/FLY_ESCAPE_TWO_OR_LONG_WIP.md before this file existed). Round 29 found that
// training W90 twice and keeping the better by its own return (TWO) took the failures from 28 of 192 to 4. Here:
//   LONG  W90 on draw 1700+k with round 15's recipe but 300 iterations. The trainer's walk does not depend on its length (brain/rl/dockPolicy.js), so LONG carries on round 29's W90 walk.
//   TWO   round 29's, from its committed records (brain/flyEscapeW90RescueRound.jsonl, sha256 pinned): the better of W90 on 1700+k and 1900+k by the return at iteration 149.
//   W90   round 29's one training on 1700+k, described only.
// Q1: failing below 0.72, LONG against TWO paired by draw, McNemar's exact test (the draws where exactly one fails), two-sided, alpha 0.01.
// Q2: the audit score, LONG against TWO paired by draw, the exact two-sided sign test, alpha 0.01. Two tests, no correction across them. The command is tools/ship/takeFlyEscapeTwoOrLong.mjs.
//
//   DRAWS, RESULTS, PRIOR, PRIOR_SHA, LONG_RECIPE, CARRY_ITS, FAIL_BELOW, ROUND, ALPHA, FLOORS, WEIGHTS, WORDS, IN_PART
//   trainJob(s, recipe?); priorOf(lines29); checkRecords(lines, prior); reading(lines, prior); readingLines(R); parseArgs(argv)
"use strict";
import * as P29 from "./flyEscapeW90Rescue.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";

export const DRAWS = P29.FIRST, RESULTS = "brain/flyEscapeTwoOrLongRound.jsonl";
export const PRIOR = P29.RESULTS, PRIOR_SHA = "d8f187cd6fb76bfbefd54225e99cd03bc800a09deb0fe083ad446e251fc83fa9";
export const { ROUND, ALPHA, FLOORS, FAIL_BELOW, IN_PART } = P29, WEIGHTS = P29.WEIGHTS;
export const LONG_RECIPE = Object.freeze({ ...P29.RECIPE, iters: 2 * P29.RECIPE.iters });
export const CARRY_ITS = Object.freeze([0, 50, 100]);   // the history marks LONG (every 50) and W90 (every 25) share inside W90's 150 iterations
export const WORDS = Object.freeze({
    Q1: Object.freeze(["ONE LONG TRAINING FAILS LESS OFTEN THAN TWO TRAININGS", "ONE LONG TRAINING FAILS MORE OFTEN THAN TWO TRAININGS", "ONE LONG TRAINING CANNOT BE TOLD APART FROM TWO TRAININGS ON FAILING"]),
    Q2: Object.freeze(["ONE LONG TRAINING SCORES HIGHER THAN TWO TRAININGS", "ONE LONG TRAINING SCORES LOWER THAN TWO TRAININGS", "ONE LONG TRAINING CANNOT BE TOLD APART FROM TWO TRAININGS ON SCORE"]),
});
const J = JSON.stringify, CELLS = T.NEURON_ORDER.length, REAL = Object.freeze(T.EDGES.map((e) => [e[0], e[1]]));

/** One training: W90 on draw s in round 27's scene, 300 iterations unless a gate hands in its own recipe. */
export function trainJob(s, recipe = LONG_RECIPE) { return ROUND.trainOne("W90", s, recipe); }

/** Round 29's W90 and TWO on each draw, from its records: { W90: [...], TWO: [...] } in the order of DRAWS. Its own checks must hold. */
export function priorOf(lines29) {
    const R = P29.reading(lines29); if (R.checks.length) return null;
    const draws = lines29.filter((r) => r.kind === "draw"), at = (s) => draws.find((r) => r.s === s);
    return { W90: P29.FIRST.map(at), TWO: P29.FIRST.map((s, k) => P29.pickOf(at(s), at(P29.SECOND[k]))) };
}
const histAt = (r, it) => (Array.isArray(r.history) ? r.history.find((h) => h && h.it === it) : null) || null;

/** [] when every LONG training is there once and whole, carries on W90's walk, the recheck the same, and round 29's records are whole. */
export function checkRecords(lines, prior) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw");
    if (!prior || !Array.isArray(prior.W90) || prior.W90.length !== DRAWS.length || !Array.isArray(prior.TWO) || prior.TWO.length !== DRAWS.length) bad.push("round 29's records are not whole, or are not the committed file");
    for (const s of DRAWS) { const c = draws.filter((r) => r.s === s).length; if (c !== 1) bad.push(`LONG draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `LONG draw ${r.s}`, k = DRAWS.indexOf(r.s);
        if (r.arm !== "W90" || k < 0) { bad.push(`${r.arm} draw ${r.s} is not a registered training`); continue; }
        if (J(r.recipe) !== J(LONG_RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHTS.W90) bad.push(`${id} has ${r.weightCount} weights (the circuit with its inputs has ${WEIGHTS.W90})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (!(Array.isArray(r.history) && r.history[0] && r.history[0].it === 0 && r.history.at(-1).it === LONG_RECIPE.iters - 1 && CARRY_ITS.every((it) => histAt(r, it)))) bad.push(`${id} has no history at iterations ${CARRY_ITS.join(", ")} and ${LONG_RECIPE.iters - 1}`);
        else if (prior && prior.W90 && prior.W90[k] && !CARRY_ITS.every((it) => { const a = histAt(r, it), b = histAt(prior.W90[k], it); return b && a.ret === b.ret && a.lived === b.lived; })) bad.push(`${id} does not carry on round 29's W90 walk on that draw`);
        if (r.edgesHash !== hashEdges(REAL) || r.edges !== REAL.length || r.units !== CELLS) bad.push(`${id}'s wiring is not the real circuit's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].arm !== "W90" || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`LONG draw ${DRAWS[0]} trained a second time is not there once, the same`);
    return bad;
}

/** McNemar's exact test on paired fail flags: only the draws where exactly one fails (LONG alone above, TWO alone below). */
export function mcnemar(a, b) {
    const d = a.map((x, i) => (x === b[i] ? null : x ? 1 : -1)).filter((x) => x !== null), t = d.length ? signTest(d, 0) : { above: 0, below: 0, ties: 0, p: 1 };
    return { longOnly: t.above, twoOnly: t.below, both: a.filter((x, i) => x && b[i]).length, neither: a.filter((x, i) => !x && !b[i]).length, p: t.p };
}
const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const groupOf = (v) => ({ ...stats(v.map((r) => r.score)), belowReflex: v.filter((r) => r.score < FLOORS.reflex).length, failed: v.filter((r) => r.score < FAIL_BELOW).length });

/** See the header. A failed check leaves the tests null. */
export function reading(lines, prior) {
    const checks = checkRecords(lines, prior);
    if (checks.length) return { checks, groups: null, tests: null, described: null };
    const draws = lines.filter((r) => r.kind === "draw"), long = DRAWS.map((s) => draws.find((r) => r.s === s)), fails = (v) => v.map((r) => r.score < FAIL_BELOW);
    const m = mcnemar(fails(long), fails(prior.TWO));
    const q1 = { ...m, word: WORDS.Q1[m.p <= ALPHA && m.twoOnly > m.longOnly ? 0 : m.p <= ALPHA && m.longOnly > m.twoOnly ? 1 : 2] };
    const s = signTest(long.map((r, k) => r.score - prior.TWO[k].score), 0);
    const q2 = { ...s, word: WORDS.Q2[s.p <= ALPHA && s.above > s.below ? 0 : s.p <= ALPHA && s.below > s.above ? 1 : 2] };
    const vsW90 = mcnemar(fails(long), fails(prior.W90)), moved = long.filter((r, k) => r.weightsHash !== prior.W90[k].weightsHash).length;
    return { checks, groups: { LONG: groupOf(long), TWO: groupOf(prior.TWO), W90: groupOf(prior.W90) }, tests: { Q1: q1, Q2: q2 },
        described: { vsW90, rescued: long.filter((r, k) => prior.W90[k].score < FAIL_BELOW && r.score >= FAIL_BELOW).length, moved, paired: signTest(long.map((r, k) => r.score - prior.W90[k].score), 0) } };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4), e = (x) => x.toExponential(3);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${DRAWS.length} LONG trainings of W90, each once and whole with ${LONG_RECIPE.iters} iterations on the real circuit, each carrying on round 29's W90 walk at iterations ${CARRY_ITS.join(", ")}; draw ${DRAWS[0]} the same twice; round 29's records the committed file`);
    out.push("arm      n    mean    median  sd      least   most    below the reflex  below 0.72");
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(7)} ${String(x.n).padStart(3)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(3)}               ${String(x.failed).padStart(3)}`);
    const a = R.tests.Q1, b = R.tests.Q2;
    out.push(`Q1 (failing below ${FAIL_BELOW}, paired by draw): LONG alone fails on ${a.longOnly} draws, TWO alone on ${a.twoOnly}; both on ${a.both}, neither on ${a.neither} (left out); exact two-sided p ${e(a.p)}`, `  ${a.word}`);
    out.push(`Q2 (the score, LONG against TWO, paired by draw): ${b.above} above, ${b.below} below, ${b.ties} equal; exact two-sided p ${e(b.p)}`, `  ${b.word}`);
    out.push(`  (two tests at alpha 0.01 each, no correction across them; TWO and W90 are round 29's, already read; ${IN_PART})`);
    const d = R.described;
    out.push(`described: LONG against W90 on failing, LONG alone ${d.vsW90.longOnly}, W90 alone ${d.vsW90.twoOnly}, both ${d.vsW90.both}; carrying on rescued ${d.rescued} of W90's failures; LONG handed back a point other than W90's on ${d.moved} of ${DRAWS.length} draws; scores paired by draw, LONG against W90: ${d.paired.above} above, ${d.paired.below} below, ${d.paired.ties} equal`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 1 && DRAWS.includes(n(rest[0]))) return { cmd, s: n(rest[0]) };
    return null;
}
