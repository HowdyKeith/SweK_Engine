// WebGLEngine/tools/ship/flyEscapeAgain.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 35 OF THIS SERIES (registered in brain/FLY_ESCAPE_AGAIN_WIP.md before this file existed): does starting again when a training's own return is low keep the late jump without the
// lost flies? 128 draws of up to three tries, 4000 + k, 4200 + k and 4400 + k. A try whose own return at iteration 149 is below 0.935 is thrown away and the next begun; the fly kept is the first
// try at or above it, or the highest own return when none is. The audit score never chooses. Two arms under the one rule: round 34's NOSTART and round 23's reflex start (START).
//   Q1  NOSTART under the rule against its first try (ONE): the draws where exactly one is LOST (audit below 0.90), McNemar's exact test
//   Q2  NOSTART against START, both under the rule: the draws where exactly one is LATE (audit 0.935 or above), the same test
//   Q3  NOSTART's kept flies against the model fly's committed floor, the exact sign test
// The command is tools/ship/takeFlyEscapeAgain.mjs; the gate tools/ship/flyEscapeAgain-selfcheck.mjs.
//
//   PER, FIRSTS, TRIES, ARMS, CUT, RET_IT, RESULTS, ROUND, RECIPE, WEIGHT, ALPHA, WORDS, WAYS
//   seedOf(k, t), placeOf(s), trainJob(arm, s, recipe), flyOf(rec), isLow(rec), dueOf(lines), keptOf(tries)
//   checkRecords(lines, r23lines, r23sha), reading(lines, r23lines, r23sha), readingLines(R), parseArgs(argv)
"use strict";
import * as C34 from "./flyEscapeLateJump.mjs";
import { retAt } from "./flyEscapeW90Rescue.mjs";
import { mcnemar } from "./flyEscapeRestart.mjs";
import { signTest } from "./voxelHome.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";

export { C34 };
export const C23 = C34.C23, C23_SHA256 = C34.C23_SHA256, PER = 128, FIRSTS = Object.freeze([4000, 4200, 4400]), TRIES = FIRSTS.length, RESULTS = "brain/flyEscapeAgainRound.jsonl";
export const ARMS = Object.freeze(["NOSTART", "START"]), CUT = 0.935, RET_IT = 149, GROUPS = C34.GROUPS, groupOf = C34.groupOf;
export const KS = Object.freeze(Array.from({ length: PER }, (_, i) => i + 1)), seedOf = (k, t) => FIRSTS[t] + k, SEEDS = Object.freeze(FIRSTS.flatMap((_, t) => KS.map((k) => seedOf(k, t))));
/** The draw k and the try t (0, 1, 2) a seed belongs to, or null. */
export function placeOf(s) { const t = FIRSTS.findIndex((f) => Number.isInteger(s) && s > f && s <= f + PER); return t < 0 ? null : { k: s - FIRSTS[t], t }; }
export const ROUND = C34.roundOf({ NOSTART: C34.armOf({ near: false, start: false }), START: C34.armOf({ near: false, start: true }) }, RESULTS, SEEDS);
export const RECIPE = C34.RECIPE, WEIGHT = ROUND.WEIGHTS.NOSTART, ALPHA = 0.01;
const Q1 = "STARTING AGAIN WHEN A TRAINING'S OWN RETURN IS LOW", Q2 = "UNDER THE SAME RULE, TRAINING WITHOUT THE REFLEX START", Q3 = "STARTED AGAIN WHEN ITS RETURN IS LOW, THE TRAINED ESCAPE CIRCUIT";
export const WORDS = Object.freeze({
    Q1: Object.freeze([`${Q1} LOSES FEWER FLIES THAN ONE TRY`, `${Q1} LOSES MORE FLIES THAN ONE TRY`, `${Q1} CANNOT BE TOLD APART FROM ONE TRY ON LOST FLIES`]),
    Q2: Object.freeze([`${Q2} FINDS THE LATE JUMP MORE OFTEN THAN TRAINING FROM IT`, `${Q2} FINDS THE LATE JUMP LESS OFTEN THAN TRAINING FROM IT`, `${Q2} CANNOT BE TOLD APART FROM TRAINING FROM IT ON THE LATE JUMP`]),
    Q3: Object.freeze([`${Q3} ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL`, `${Q3} ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`, `${Q3} CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL`]),
});
/** ONE and STARTONE are the first tries kept whatever comes (STARTONE is only described); AGAIN and START are the rule. */
export const WAYS = Object.freeze(["ONE", "AGAIN", "STARTONE", "START"]);
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;

/** One training: an arm on a try's seed with round 3's recipe (or a gate's). */
export function trainJob(arm, s, recipe = RECIPE) { return { ...ROUND.trainOne(arm, s, recipe), takeoff: true, near: true }; }
/** A committed fly as act(obs). */
export function flyOf(rec) { const p = ROUND.policyOf(rec.arm, rec.s); p.setParams(unpackWeights(rec.weights)); return (o) => p.act(o); }
/** Whether the rule throws a try away: its own return at iteration 149 is below 0.935. */
export function isLow(r) { const v = retAt(r, RET_IT); if (v === null) throw new Error(`flyEscapeAgain.isLow: no return at iteration ${RET_IT}`); return v < CUT; }
const byJob = (lines) => { const m = new Map(); for (const r of lines) if (r && r.kind === "draw") { const id = `${r.arm} ${r.s}`; if (!m.has(id)) m.set(id, []); m.get(id).push(r); } return m; };
/** The trainings the rule asks for that the records do not hold yet, as [arm, seed]: every first try, then the next try of each draw whose tries so far are all low. */
export function dueOf(lines) {
    const m = byJob(lines), out = [];
    for (let t = 0; t < TRIES; t++) for (const k of KS) for (const arm of ARMS) {
        const before = FIRSTS.slice(0, t).map((_, j) => m.get(`${arm} ${seedOf(k, j)}`)?.[0]);
        if (before.every((r) => r && isLow(r)) && !m.has(`${arm} ${seedOf(k, t)}`)) out.push([arm, seedOf(k, t)]);
    }
    return out;
}
/** The fly the rule keeps of a draw's tries in order: the first that is not low, or the highest own return (the first on a tie). */
export function keptOf(tries) { return tries.find((r) => !isLow(r)) ?? tries.reduce((a, b) => (retAt(b, RET_IT) > retAt(a, RET_IT) ? b : a)); }

/** [] when round 23's file is the committed one and passes its checks, every try the rule asks for is there once and whole and no other is, and each arm's first try trained twice the same. */
export function checkRecords(lines, r23lines, r23sha) {
    if (r23sha !== C23_SHA256) return [`round 23's results file is not the one committed (sha256 ${C23_SHA256.slice(0, 16)}...)`];
    const bad = [], m = byJob(lines), circ = ROUND.circuitOf("NOSTART", SEEDS[0]);
    if (C23.checkRecords(r23lines, { deep: false }).length) bad.push("round 23's records do not pass round 23's checks");
    for (const r of lines) {
        if (!r || !["draw", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `${r.arm} try ${r.s}`;
        if (!placeOf(r.s) || !ARMS.includes(r.arm) || r.takeoff !== true || r.near !== true) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHT) bad.push(`${id} has ${r.weightCount} weights (the circuit has ${WEIGHT})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (r.edgesHash !== hashEdges(circ.edges) || r.edges !== circ.edges.length || r.units !== circ.units) bad.push(`${id}'s wiring is not the real circuit's`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1) || retAt(r, RET_IT) === null) bad.push(`${id} has no history from iteration 0 to ${RET_IT}`);
    }
    if (bad.length) return bad;
    for (const [id, v] of m) if (v.length !== 1) bad.push(`${id} is there ${v.length} times (once is registered)`);
    for (const [arm, s] of dueOf(lines)) bad.push(`${arm} try ${s} is not there, and the rule asks for it`);
    for (const r of lines) if (r.kind === "draw") {
        const { k, t } = placeOf(r.s), before = FIRSTS.slice(0, t).map((_, j) => m.get(`${r.arm} ${seedOf(k, j)}`)?.[0]);
        if (!before.every((b) => b && isLow(b))) bad.push(`${r.arm} try ${r.s} is there, and the rule does not ask for it`);
    }
    const re = lines.filter((r) => r.kind === "recheck");
    for (const arm of ARMS) { const a = re.filter((r) => r.arm === arm), first = m.get(`${arm} ${SEEDS[0]}`)?.[0]; if (a.length !== 1 || !first || a[0].s !== SEEDS[0] || a[0].weightsHash !== first.weightsHash || a[0].score !== first.score) bad.push(`${arm} try ${SEEDS[0]} trained a second time is not there once, the same`); }
    if (re.length !== ARMS.length) bad.push(`${re.length} rechecks (${ARMS.length} are registered)`);
    return bad;
}
const wordOf = (W, less, more) => W[less ? 0 : more ? 1 : 2];
/** See the header. A failed check leaves the tests null. */
export function reading(lines, r23lines, r23sha) {
    const checks = checkRecords(lines, r23lines, r23sha);
    if (checks.length) return { checks, ways: null, tests: null };
    const m = byJob(lines), triesOf = (arm) => KS.map((k) => FIRSTS.map((_, t) => m.get(`${arm} ${seedOf(k, t)}`)?.[0]).filter(Boolean)), N = triesOf("NOSTART"), S = triesOf("START");
    const flies = { ONE: N.map((v) => v[0]), AGAIN: N.map(keptOf), STARTONE: S.map((v) => v[0]), START: S.map(keptOf) }, cost = { ONE: 1, AGAIN: meanOf(N.map((v) => v.length)), STARTONE: 1, START: meanOf(S.map((v) => v.length)) };
    const ways = Object.fromEntries(WAYS.map((w) => { const v = flies[w].map((r) => r.score), s = [...v].sort((a, b) => a - b); return [w, { mean: meanOf(v), median: (s[PER / 2 - 1] + s[PER / 2]) / 2, least: s[0], groups: Object.fromEntries(GROUPS.map((g) => [g, v.filter((x) => groupOf(x) === g).length])), cost: cost[w] }]; }));
    const lost = (r) => groupOf(r.score) === "LOST", late = (r) => groupOf(r.score) === "LATE", model = r23lines.find((r) => r.kind === "floors").model.score;
    const q1 = mcnemar(flies.AGAIN.map(lost), flies.ONE.map(lost)), q2 = mcnemar(flies.AGAIN.map(late), flies.START.map(late)), q3 = signTest(flies.AGAIN.map((r) => r.score), model);
    const odd = Object.fromEntries([["NOSTART", N, flies.AGAIN], ["START", S, flies.START]].map(([arm, T, kept]) => [arm, { keptNotLate: kept.filter((r) => !isLow(r) && !late(r)).length, thrownLate: T.flat().filter((r) => isLow(r) && late(r)).length, noneReached: T.filter((v) => v.every(isLow)).length, tries: FIRSTS.map((_, t) => T.filter((v) => v.length > t).length), low: FIRSTS.map((_, t) => T.filter((v) => v[t] && isLow(v[t])).length) }]));
    return { checks, ways, odd, tests: {
        Q1: { ...q1, word: wordOf(WORDS.Q1, q1.p <= ALPHA && q1.xOnly < q1.yOnly, q1.p <= ALPHA && q1.xOnly > q1.yOnly) },
        Q2: { ...q2, word: wordOf(WORDS.Q2, q2.p <= ALPHA && q2.xOnly > q2.yOnly, q2.p <= ALPHA && q2.xOnly < q2.yOnly) },
        Q3: { ...q3, ref: model, word: wordOf(WORDS.Q3, q3.p <= ALPHA && q3.above > q3.below, q3.p <= ALPHA && q3.below > q3.above) } } };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4), e = (x) => x.toExponential(3);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: round 23's file as committed and passing its checks; ${PER} draws of each arm, every try the rule asks for there once and whole and no other; try ${SEEDS[0]} of each arm the same twice`);
    out.push("way       mean    median  least   LOST EARLY LATE  trainings a draw");
    const name = { ONE: "ONE", AGAIN: "NOSTART", STARTONE: "START 1st", START: "START" };
    for (const w of WAYS) { const x = R.ways[w]; out.push(`${name[w].padEnd(9)} ${f(x.mean)}  ${f(x.median)}  ${f(x.least)}  ${GROUPS.map((g) => String(x.groups[g]).padStart(4)).join(" ")}  ${x.cost.toFixed(3)}`); }
    const { Q1: a, Q2: b, Q3: c } = R.tests;
    out.push(`Q1 (LOST, paired by draw): the rule alone loses ${a.xOnly}, one try alone ${a.yOnly}; both ${a.both}, neither ${a.neither}; exact two-sided p ${e(a.p)}`, `  ${a.word}`);
    out.push(`Q2 (LATE, paired by draw): NOSTART alone is late on ${b.xOnly}, START alone on ${b.yOnly}; both ${b.both}, neither ${b.neither}; exact two-sided p ${e(b.p)}`, `  ${b.word}`);
    out.push(`Q3 (against the model fly's ${f(c.ref)}): ${c.above} above, ${c.below} below, ${c.ties} equal; exact two-sided p ${e(c.p)}`, `  ${c.word}`);
    for (const arm of ARMS) { const o = R.odd[arm]; out.push(`described, ${arm}: tries begun ${o.tries.join(", ")}, of them low ${o.low.join(", ")}; ${o.noneReached} draws with no try at ${CUT}; kept at or above it and not LATE ${o.keptNotLate}; thrown away and LATE ${o.thrownLate}`); }
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if (cmd === "read" && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 2 && ARMS.includes(rest[0]) && placeOf(n(rest[1]))) return { cmd, arm: rest[0], s: n(rest[1]) };
    if (cmd === "recheck" && rest.length === 1 && ARMS.includes(rest[0])) return { cmd, arm: rest[0] };
    return null;
}
