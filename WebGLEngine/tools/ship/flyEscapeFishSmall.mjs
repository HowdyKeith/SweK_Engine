// WebGLEngine/tools/ship/flyEscapeFishSmall.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 22 (registered in brain/FLY_ESCAPE_FISH_SMALL_WIP.md before this file existed): the fish's circuit against the fly's, trained surely. Round 12's arms (FLY and FISH, each with memory:
// makeEscapeRound with round 3's cfg and memory) on draws 801 to 848, each trained once with round 20's SMALL300 (lr 0.025, sigma 0.07, iters 300). H1 is round 12's F2 test, the exact rank-sum, FISH
// against FLY. The command is tools/ship/takeFlyEscapeFishSmall.mjs.
//
//   DRAWS, ARMS2, RECIPE, RESULTS, ROUND, ALPHA, FLOORS, WEIGHTS, FAIL_BELOW, WORDS
//   trainJob(arm, s, recipe), floorsOf(), checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { RECIPE as SMALL300 } from "./flyEscapeSmallLong.mjs";
import { signTest } from "./voxelHome.mjs";
import { rankSum, hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 48 }, (_, k) => 801 + k)), RESULTS = "brain/flyEscapeFishSmallRound.jsonl", FAIL_BELOW = 0.72, ARMS2 = Object.freeze(["FLY", "FISH"]);
export const ROUND = makeEscapeRound({ ...ROUND3, memory: true, seeds: DRAWS, results: RESULTS });
export const { ALPHA, FLOORS, WEIGHTS } = ROUND, RECIPE = SMALL300;
export const WORDS = Object.freeze({ H1: Object.freeze(["TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY ESCAPES BETTER THAN THE FLY'S", "TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY ESCAPES WORSE THAN THE FLY'S", "TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY CANNOT BE TOLD APART FROM THE FLY'S"]) });
const J = JSON.stringify;

/** One training of an arm with memory on draw s (SMALL300 unless a gate hands in its own recipe). */
export function trainJob(arm, s, recipe = RECIPE) {
    if (!ARMS2.includes(arm)) throw new Error(`flyEscapeFishSmall.trainJob: the arms are ${ARMS2.join(" and ")} (got ${arm})`);
    return { ...ROUND.trainOne(arm, s, recipe), mem: true };
}
export function floorsOf() { return { ...ROUND.floors(), mem: true }; }

/** See the header: [] when every training is there once and whole, the recheck the same, the floors the registration's and both untrained flies the reflex. */
export function checkRecords(lines) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw");
    for (const a of ARMS2) for (const s of DRAWS) { const c = draws.filter((r) => r.arm === a && r.s === s).length; if (c !== 1) bad.push(`${a} draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck", "floors"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `${r.arm} draw ${r.s}`;
        if (!ARMS2.includes(r.arm) || !DRAWS.includes(r.s) || r.mem !== true) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHTS[r.arm]) bad.push(`${id} has ${r.weightCount} weights (its arm has ${WEIGHTS[r.arm]})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPE.iters - 1}`);
        const c = ROUND.circuitOf(r.arm, r.s);
        if (r.edgesHash !== hashEdges(c.edges) || r.edges !== c.edges.length || r.units !== c.units) bad.push(`${id}'s wiring is not its arm's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.arm === "FISH" && r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].arm !== "FISH" || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`FISH draw ${DRAWS[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || fl[0].mem !== true || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push("the floors with memory are not there once with the registration's numbers");
    else for (const a of ARMS2) if (!(fl[0].untrained && fl[0].untrained[a] === fl[0].reflex.score)) bad.push(`the untrained ${a} fly does not score the reflex's number: the start is not the reflex`);
    return bad;
}
const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1], failed: v.filter((x) => x < FAIL_BELOW).length, deep: v.filter((x) => x < FLOORS.reflex).length }; };
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
/** See the header. A failed check leaves the test null. */
export function reading(lines) {
    const checks = checkRecords(lines), of = (a) => lines.filter((r) => r && r.kind === "draw" && r.arm === a).sort((x, y) => x.s - y.s), groups = {};
    for (const a of ARMS2) { const v = of(a); if (v.length) groups[a] = stats(v.map((r) => r.score)); }
    if (checks.length) return { checks, groups, H1: null };
    const fi = of("FISH").map((r) => r.score), fl = of("FLY").map((r) => r.score), t = rankSum(fi, fl);
    const H1 = { ...t, word: pick(WORDS.H1, t.p <= ALPHA && t.pHigher < t.pLower, t.p <= ALPHA && t.pLower < t.pHigher) };
    return { checks, groups, H1, flyAbove: fl.filter((x) => x > groups.FISH.median).length, paired: signTest(fi.map((x, i) => x - fl[i]), 0) };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${ARMS2.length * DRAWS.length} trainings with memory, each once and whole with SMALL300, its arm's weights and wiring; FISH draw ${DRAWS[0]} the same twice; the floors the registration's, both untrained flies the reflex`);
    out.push("arm    n   mean    median  sd      least   most    below the reflex  below 0.72");
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(5)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.deep).padStart(2)}                ${String(x.failed).padStart(2)}`);
    out.push(`H1 (FISH against FLY): FISH's ranks sum to ${R.H1.sumA} (the middle is ${R.H1.n * (R.H1.n + R.H1.m + 1) / 2}), ties ${R.H1.ties}; exact two-sided p ${R.H1.p.toExponential(3)}`, `  ${R.H1.word}`);
    out.push(`described: ${R.flyAbove} of FLY's 48 above FISH's median; paired by draw FISH above on ${R.paired.above}, below on ${R.paired.below} (p ${R.paired.p.toExponential(3)})`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck" || cmd === "floors") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 2 && ARMS2.includes(rest[0]) && DRAWS.includes(n(rest[1]))) return { cmd, arm: rest[0], s: n(rest[1]) };
    return null;
}
