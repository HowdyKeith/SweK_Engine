// WebGLEngine/tools/ship/flyEscapeLongTold.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 16 (registered in brain/FLY_ESCAPE_LONG_TOLD_WIP.md before this file existed): does a longer training rescue the fly's circuit with memory? Each of draws 601 to 696 is trained ONCE
// for 300 iterations (round 13's LONG); through the trainer's hooks the point the 150-iteration training would have handed back (the best battery score among iterations 0 to 149, a strictly better
// score replacing) is kept too, and both are audited. L1 is McNemar's exact test on failures below 0.72, L2 the same below the reflex. The command is tools/ship/takeFlyEscapeLongTold.mjs.
//
//   DRAWS, RECIPE, SPLIT, RESULTS, FAIL_BELOW, ROUND, ALPHA, FLOORS, WEIGHT, WORDS
//   trainBoth(s, recipe, split)   { kind: "draw", ...LONG's training record, base: { weights, weightsHash, score, ...audit } }
//   floorsOf(), failTest(a, b, mark), checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { hashWeights, packWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 96 }, (_, k) => 601 + k)), RESULTS = "brain/flyEscapeLongToldRound.jsonl", FAIL_BELOW = 0.72, SPLIT = 150;
export const ROUND = makeEscapeRound({ ...ROUND3, memory: true, seeds: DRAWS, results: RESULTS });
export const { ALPHA, FLOORS } = ROUND, WEIGHT = ROUND.WEIGHTS.FLY;
export const RECIPE = Object.freeze({ ...ROUND.RECIPE, iters: 300 });
export const WORDS = Object.freeze({
    L1: Object.freeze(["300 ITERATIONS FAIL FEWER TRAININGS THAN 150", "300 ITERATIONS FAIL MORE TRAININGS THAN 150", "300 ITERATIONS' FAILURES CANNOT BE TOLD APART FROM 150'S"]),
    L2: Object.freeze(["300 ITERATIONS LEAVE FEWER TRAININGS BELOW THE REFLEX THAN 150", "300 ITERATIONS LEAVE MORE TRAININGS BELOW THE REFLEX THAN 150", "300 ITERATIONS' DEEP FAILURES CANNOT BE TOLD APART FROM 150'S"]),
});
const J = JSON.stringify;

/** The trainer's own rule, stopped at `split`: the point of the best battery score among iterations 0 to split - 1, a strictly better score replacing. { hooks, kept() }. */
export function keeper(split) {
    let last = null, kept = null, keptScore = -Infinity;
    return { hooks: { onPoint: (theta, it) => { last = { theta, it }; }, onIter: ({ it, score }) => { if (it < split && score > keptScore) { keptScore = score; kept = last.theta; } } }, kept: () => kept };
}
/** One training of `recipe` (300 iterations unless a gate hands in its own) on draw s, with the point the trainer would have handed back after `split` iterations kept and audited too. */
export function trainBoth(s, recipe = RECIPE, split = SPLIT) {
    if (!(Number.isInteger(split) && split >= 1 && split < recipe.iters)) throw new Error("flyEscapeLongTold.trainBoth: the split is a whole number of iterations below the recipe's");
    const k = keeper(split), rec = ROUND.trainOne("FLY", s, recipe, undefined, k.hooks), fly = ROUND.policyOf("FLY", s), kept = k.kept();
    fly.setParams(kept);
    const a = ROUND.auditScore((o) => fly.act(o), undefined, recipe.maxSteps);
    return { ...rec, mem: true, split, base: { weights: packWeights(kept), weightsHash: hashWeights(kept), ...a } };
}
export function floorsOf() { return { ...ROUND.floors(), mem: true }; }

/** See the header: [] when every draw is there once and whole, the recheck the same, the floors the registration's, the start the reflex. */
export function checkRecords(lines) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw"), circ = ROUND.circuitOf("FLY", DRAWS[0]);
    for (const s of DRAWS) { const c = draws.filter((r) => r.s === s).length; if (c !== 1) bad.push(`draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck", "floors"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `draw ${r.s}`;
        if (!DRAWS.includes(r.s) || r.arm !== "FLY" || r.mem !== true || r.split !== SPLIT) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHT) bad.push(`${id} has ${r.weightCount} weights (the fly's circuit has ${WEIGHT})`);
        for (const [w, h, who] of [[r.weights, r.weightsHash, "300's"], [r.base && r.base.weights, r.base && r.base.weightsHash, "150's"]]) {
            let v = null; try { v = unpackWeights(w); } catch { /* said below */ }
            if (!v || v.length !== WEIGHT || hashWeights(v) !== h || !v.every(Number.isFinite)) bad.push(`${id}'s ${who} weights are not ${WEIGHT} finite numbers with their hash`);
        }
        if (![r.score, r.base && r.base.score].every((x) => Number.isFinite(x) && x >= 0 && x <= 1)) bad.push(`${id} has no score that is a share at each length`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPE.iters - 1}`);
        if (r.edgesHash !== hashEdges(circ.edges) || r.edges !== circ.edges.length || r.units !== circ.units) bad.push(`${id}'s wiring is not the fly's circuit's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score || !re[0].base || re[0].base.weightsHash !== first.base.weightsHash || re[0].base.score !== first.base.score) bad.push(`draw ${DRAWS[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || fl[0].mem !== true || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push("the floors with memory are not there once with the registration's numbers");
    else if (!(fl[0].untrained && fl[0].untrained.FLY === fl[0].reflex.score)) bad.push("the untrained fly does not score the reflex's number: the start is not the reflex");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
const meanOf = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
/** McNemar's exact test as a sign test over the discordant draws: +1 where `a` passes the mark and `b` fails, -1 the other way. */
export function failTest(a, b, mark) {
    const v = []; for (let i = 0; i < a.length; i++) { const fa = a[i] < mark, fb = b[i] < mark; if (fa !== fb) v.push(fa ? -1 : 1); }
    const t = v.length ? signTest(v, 0) : { n: 0, above: 0, below: 0, ties: 0, p: 1 };
    return { ...t, failsA: a.filter((x) => x < mark).length, failsB: b.filter((x) => x < mark).length };
}
/** See the header. A failed check leaves the tests null. */
export function reading(lines) {
    const checks = checkRecords(lines), draws = lines.filter((r) => r && r.kind === "draw").sort((a, b) => a.s - b.s);
    const lo = draws.map((r) => r.score), ba = draws.map((r) => r.base.score), grp = (v) => ({ ...stats(v), failed: v.filter((x) => x < FAIL_BELOW).length, belowReflex: v.filter((x) => x < FLOORS.reflex).length });
    const groups = draws.length ? { BASE: grp(ba), LONG: grp(lo) } : {};
    if (checks.length) return { checks, groups, L1: null, L2: null };
    const t1 = failTest(lo, ba, FAIL_BELOW), t2 = failTest(lo, ba, FLOORS.reflex);
    const L1 = { ...t1, word: pick(WORDS.L1, t1.p <= ALPHA && t1.above > t1.below, t1.p <= ALPHA && t1.below > t1.above) }, L2 = { ...t2, word: pick(WORDS.L2, t2.p <= ALPHA && t2.above > t2.below, t2.p <= ALPHA && t2.below > t2.above) };
    const baseFailed = draws.filter((r) => r.base.score < FAIL_BELOW), rescued = baseFailed.filter((r) => r.score >= FAIL_BELOW), kept = baseFailed.filter((r) => r.score < FAIL_BELOW);
    const broken = draws.filter((r) => r.base.score >= FAIL_BELOW && r.score < FAIL_BELOW), it0 = (v) => meanOf(v.map((r) => r.history[0].ret));
    return { checks, groups, L1, L2, rescued: rescued.map((r) => r.s), notRescued: kept.map((r) => r.s), broken: broken.map((r) => r.s), it0Rescued: it0(rescued), it0NotRescued: it0(kept) };
}
export function readingLines(R) {
    const out = [], f = (x) => (Number.isFinite(x) ? x.toFixed(4) : "-");
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${DRAWS.length} trainings of ${RECIPE.iters} iterations, each once and whole, the fly's ${WEIGHT} weights and wiring at both lengths; draw ${DRAWS[0]} the same twice; the floors the registration's, the untrained fly the reflex`);
    out.push("length  n   mean    median  sd      least   most    below the reflex  below 0.72");
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(6)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(2)}                ${String(x.failed).padStart(2)}`);
    out.push(`L1 (failures below 0.72, LONG against BASE): LONG fails ${R.L1.failsA}, BASE ${R.L1.failsB}; of ${R.L1.n} draws where one fails, LONG passes on ${R.L1.above} and BASE on ${R.L1.below}; exact two-sided p ${R.L1.p.toExponential(3)}`, `  ${R.L1.word}`);
    out.push(`L2 (below the reflex, LONG against BASE): LONG ${R.L2.failsA}, BASE ${R.L2.failsB}; of ${R.L2.n} draws where one is below, LONG is above on ${R.L2.above} and BASE on ${R.L2.below}; exact two-sided p ${R.L2.p.toExponential(3)}`, `  ${R.L2.word}`);
    out.push(`described: LONG rescues ${R.rescued.length} of BASE's failures (${R.rescued.join(", ") || "none"}), leaves ${R.notRescued.length} (${R.notRescued.join(", ") || "none"}), breaks ${R.broken.length} (${R.broken.join(", ") || "none"}); battery at iteration 0: rescued ${f(R.it0Rescued)}, not rescued ${f(R.it0NotRescued)}`);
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
