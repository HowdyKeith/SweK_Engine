// WebGLEngine/tools/ship/flyEscapeSmallLong.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 20 (registered in brain/FLY_ESCAPE_SMALL_LONG_WIP.md before this file existed): the smaller step and the longer training together. Round 16's draws (601 to 696) trained once more
// with SMALL300 -- round 3's recipe with lr 0.025, sigma 0.07 and iters 300 -- through round 16's trainBoth (the 150 point kept as SMALL150); each paired with round 16's committed records (BASE300,
// BASE150). K1 is McNemar's exact test on failures below 0.72, K2 below the reflex, SMALL300 against BASE300. The command is tools/ship/takeFlyEscapeSmallLong.mjs.
//
//   C16 (round 16's library), C16_SHA256, DRAWS, RECIPE, RESULTS, WORDS
//   trainJob(s, recipe, split)     round 16's trainBoth with SMALL300 split at 150 (or a gate's recipe and split), tagged
//   checkRecords(lines, r16lines), reading(lines, r16lines), readingLines(R), parseArgs(argv)
"use strict";
import * as C16 from "./flyEscapeLongTold.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";

export { C16 };
export const C16_SHA256 = "eedfa6e015a734161d27e047e75100ce52b1cf628a5c3b24c6c4fa1a6377b3c7", DRAWS = C16.DRAWS, RESULTS = "brain/flyEscapeSmallLongRound.jsonl";
export const RECIPE = Object.freeze({ ...C16.RECIPE, lr: 0.025, sigma: 0.07 });
export const WORDS = Object.freeze({
    K1: Object.freeze(["A SMALLER STEP FOR 300 ITERATIONS FAILS FEWER TRAININGS THAN ROUND 3'S STEP FOR 300", "A SMALLER STEP FOR 300 ITERATIONS FAILS MORE TRAININGS THAN ROUND 3'S STEP FOR 300", "A SMALLER STEP FOR 300 ITERATIONS CANNOT BE TOLD APART FROM ROUND 3'S STEP FOR 300 IN ITS FAILURES"]),
    K2: Object.freeze(["A SMALLER STEP FOR 300 ITERATIONS LEAVES FEWER TRAININGS BELOW THE REFLEX THAN ROUND 3'S STEP FOR 300", "A SMALLER STEP FOR 300 ITERATIONS LEAVES MORE TRAININGS BELOW THE REFLEX THAN ROUND 3'S STEP FOR 300", "A SMALLER STEP FOR 300 ITERATIONS CANNOT BE TOLD APART FROM ROUND 3'S STEP FOR 300 IN ITS DEEP FAILURES"]),
});
const J = JSON.stringify, FAIL = C16.FAIL_BELOW, REFLEX = C16.FLOORS.reflex;

/** One training of SMALL300 (or a gate's recipe) on draw s, the 150 point kept. */
export function trainJob(s, recipe = RECIPE, split = C16.SPLIT) { return { ...C16.trainBoth(s, recipe, split), way: "SMALL" }; }

/** [] when round 16's file is the committed one, every draw is there once and whole with SMALL300, and the recheck is the same. */
export function checkRecords(lines, r16lines, r16sha) {
    if (r16sha !== C16_SHA256) return [`round 16's results file is not the one committed (sha256 ${C16_SHA256.slice(0, 16)}...)`];
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw"), circ = C16.ROUND.circuitOf("FLY", DRAWS[0]), W = C16.WEIGHT;
    for (const s of DRAWS) { const c = draws.filter((r) => r.s === s).length; if (c !== 1) bad.push(`draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `draw ${r.s}`;
        if (!DRAWS.includes(r.s) || r.arm !== "FLY" || r.mem !== true || r.way !== "SMALL" || r.split !== C16.SPLIT) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        for (const [w, h, who] of [[r.weights, r.weightsHash, "300's"], [r.base && r.base.weights, r.base && r.base.weightsHash, "150's"]]) {
            let v = null; try { v = unpackWeights(w); } catch { /* said below */ }
            if (!v || v.length !== W || hashWeights(v) !== h || !v.every(Number.isFinite)) bad.push(`${id}'s ${who} weights are not ${W} finite numbers with their hash`);
        }
        if (![r.score, r.base && r.base.score].every((x) => Number.isFinite(x) && x >= 0 && x <= 1)) bad.push(`${id} has no score that is a share at each length`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPE.iters - 1}`);
        if (r.edgesHash !== hashEdges(circ.edges) || r.edges !== circ.edges.length || r.units !== circ.units) bad.push(`${id}'s wiring is not the fly's circuit's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score || !re[0].base || re[0].base.weightsHash !== first.base.weightsHash) bad.push(`draw ${DRAWS[0]} trained a second time is not there once, the same`);
    if (C16.checkRecords(r16lines).length) bad.push("round 16's records do not pass round 16's checks");
    return bad;
}
const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n; return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, min: s[0], max: s[n - 1], failed: v.filter((x) => x < FAIL).length, deep: v.filter((x) => x < REFLEX).length }; };
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
/** See the header. A failed check leaves the tests null. */
export function reading(lines, r16lines, r16sha) {
    const checks = checkRecords(lines, r16lines, r16sha);
    if (checks.length) return { checks, K1: null, K2: null };
    const sm = lines.filter((r) => r.kind === "draw").sort((a, b) => a.s - b.s), bs = r16lines.filter((r) => r.kind === "draw").sort((a, b) => a.s - b.s);
    const S300 = sm.map((r) => r.score), S150 = sm.map((r) => r.base.score), B300 = bs.map((r) => r.score), B150 = bs.map((r) => r.base.score);
    const t1 = C16.failTest(S300, B300, FAIL), t2 = C16.failTest(S300, B300, REFLEX);
    const K1 = { ...t1, word: pick(WORDS.K1, t1.p <= C16.ALPHA && t1.above > t1.below, t1.p <= C16.ALPHA && t1.below > t1.above) }, K2 = { ...t2, word: pick(WORDS.K2, t2.p <= C16.ALPHA && t2.above > t2.below, t2.p <= C16.ALPHA && t2.below > t2.above) };
    const which = (v, m) => sm.filter((_, i) => v[i] < m).map((r) => r.s);
    return { checks, K1, K2, groups: { SMALL150: stats(S150), SMALL300: stats(S300), BASE150: stats(B150), BASE300: stats(B300) }, lengthSmall: C16.failTest(S300, S150, FAIL),
        fails: { SMALL300: which(S300, FAIL), BASE300: which(B300, FAIL) }, deep: { SMALL300: which(S300, REFLEX), BASE300: which(B300, REFLEX), SMALL150: which(S150, REFLEX) } };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: round 16's file as committed and passing its checks; 96 SMALL300 trainings once and whole, both points' weights; draw 601 the same twice");
    out.push("fly       n   mean    median  least   most    below the reflex  below 0.72");
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(8)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.min)}  ${f(x.max)}  ${String(x.deep).padStart(2)}                ${String(x.failed).padStart(2)}`);
    out.push(`K1 (failures, SMALL300 against BASE300): SMALL300 fails ${R.K1.failsA}, BASE300 ${R.K1.failsB}; of ${R.K1.n} draws where one fails, SMALL300 passes on ${R.K1.above} and BASE300 on ${R.K1.below}; exact two-sided p ${R.K1.p.toExponential(3)}`, `  ${R.K1.word}`);
    out.push(`K2 (below the reflex, SMALL300 against BASE300): SMALL300 ${R.K2.failsA}, BASE300 ${R.K2.failsB}; of ${R.K2.n} draws where one is below, SMALL300 is above on ${R.K2.above} and BASE300 on ${R.K2.below}; exact two-sided p ${R.K2.p.toExponential(3)}`, `  ${R.K2.word}`);
    out.push(`described: SMALL300 against SMALL150 in failures ${R.lengthSmall.failsA} and ${R.lengthSmall.failsB} (${R.lengthSmall.above} rescued, ${R.lengthSmall.below} broken); below the reflex SMALL150 ${R.deep.SMALL150.join(", ") || "none"}, SMALL300 ${R.deep.SMALL300.join(", ") || "none"}, BASE300 ${R.deep.BASE300.join(", ") || "none"}`);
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
