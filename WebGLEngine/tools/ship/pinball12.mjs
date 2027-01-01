// WebGLEngine/tools/ship/pinball12.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// PINBALL ROUND 12 (brain/PINBALL12_WIP.md): trained with the limit at 600 seconds, does the brain keep the ball alive longer?
// Round 8's recipe (100 iterations, population 48, hidden 16 and 16, ...) with the environment's limit at 600 seconds of play and the step limit
// at (600 + the lane grace) seconds of action steps, the return the seconds of play (up to 600, no longer capped at 60). Eight brains (trainer seeds
// 1 to 8), brain 1 a second time, a champion by validation seconds at limit 600 (ten fresh tables k = 341 to 350, balls 880001 to 880100), then the
// champion (L600) plays twelve FRESH tables (k = 501 to 512, 100 balls each, balls 1020001 to 1021200) and round 4's table (balls 1021301 to 1021400)
// at limit 600, with round 10's champion (LONG), round 8's champion (MANY), SCRIPTED and NONE recorded on the same balls BEFORE any training.
//   Q1: seconds of play, L600 against SCRIPTED; Q2: L600 against LONG. Exact sign tests paired by ball (round 6's, in log space), a tie counted
//   against the claim, alpha 0.01 each, no correction across them. The ties-dropped readings are printed beside the words and are not the words.
// The command is tools/ship/takePinball12.mjs. This file edits nothing of rounds 8, 10 or 11: it imports them.
"use strict";
import { trainDockES } from "../../brain/rl/dockPolicy.js";
import { quickly } from "../../brain/rl/quickLives.mjs";   // the same training, sooner (2027-01-01)
import { HOME, makeVariant } from "../../brain/pinball/pinballVariant.mjs";
import { LANE_GRACE } from "../../brain/pinball/pinballTable2.mjs";
import { LANE_X, W, R, SUB, ACT_EVERY } from "../../brain/pinball/pinballSim.mjs";
import { PinballSimV } from "../../brain/pinball/pinballVariant.mjs";
import * as P8 from "./pinball8.mjs";
import * as P10 from "./pinball10.mjs";
import * as P11 from "./pinball11.mjs";

export const RESULTS = "brain/pinball12Round.jsonl", BASELINE = "brain/pinball12Baseline.json";
export const LIMIT = 600, STRENGTH = P8.STRENGTH, ALPHA = 0.01, ALIVE_AT = P11.ALIVE_AT, NO_CORRECTION = P11.NO_CORRECTION;
export const stepsFor = (limit) => (limit + LANE_GRACE) * SUB / ACT_EVERY;
export const BRAIN_SEEDS = P8.BRAIN_SEEDS, RECIPE = Object.freeze({ ...P8.RECIPE, maxSteps: stepsFor(LIMIT) });
export const VALID = Object.freeze(Array.from({ length: 100 }, (_, i) => 880001 + i)), validTable = (i) => 341 + (i % 10);
export const AUDIT_TABLES = Object.freeze(Array.from({ length: 12 }, (_, i) => 501 + i)), AUDIT = Object.freeze(Array.from({ length: 1200 }, (_, j) => 1020001 + j)), auditTable = (j) => 501 + Math.floor(j / 100);
export const HOME_BALLS = Object.freeze(Array.from({ length: 100 }, (_, j) => 1021301 + j));
export const GROUPS = 13, BASE_PLAYERS = Object.freeze(["LONG", "MANY", "SCRIPTED", "NONE"]), WORDS = Object.freeze({
    Q1: Object.freeze(["TRAINED WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES", "TRAINED WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES",
        "TRAINED WITH THE LIMIT AT 600 SECONDS THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES"]),
    Q2: Object.freeze(["TRAINING WITH THE LIMIT AT 600 SECONDS KEEPS THE BALL ALIVE LONGER THAN TRAINING WITH IT AT 60 ON NEW TABLES", "TRAINING WITH THE LIMIT AT 600 SECONDS KEEPS THE BALL ALIVE SHORTER THAN TRAINING WITH IT AT 60 ON NEW TABLES",
        "TRAINING WITH THE LIMIT AT 600 SECONDS CANNOT BE TOLD APART FROM TRAINING WITH IT AT 60 ON NEW TABLES"]),
});
const J = JSON.stringify;
export const simHash = P8.simHash, hashWeights = P8.hashWeights, signTest = P8.signTest, tableHash = P8.tableHash, sha256 = P11.sha256, tableOfK = P11.tableOfK, ballAt = P11.ballAt, brainBallAt = P11.brainBallAt;
export const champion = P10.champion;

/** The balls of group g (0 to 11 the audit tables in order, 12 home), each as [seed, table k]. */
export const groupBalls = (g) => (g === 12 ? HOME_BALLS.map((s) => [s, 0]) : AUDIT.slice(100 * g, 100 * g + 100).map((s) => [s, 501 + g]));
export const ballSets = () => Array.from({ length: GROUPS }, (_, g) => groupBalls(g)).flat();

/** Round 8's environment (P8.PinballEnvV) with the limit as an argument: the first observation the lane's resting one, the sim built at the first step on
 *  makeVariant(its own seed) at the plunger's 0.5, the reward the tick's seconds of play. At limit 60 it is round 8's environment. */
export class PinballEnv12 {
    constructor(opts = {}) { this.limit = opts.limit; this.maxSteps = opts.maxSteps || stepsFor(opts.limit); this.tableOf = opts.tableOf || P8.trainTable; this.obsDim = 6; this.actDim = 3; this.sim = null; this.ret = 0; }
    reset(seed) { this.seed = seed; this.sim = null; this.ret = 0; return [(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0]; }
    step(a) {
        if (!this.sim) { this.sim = new PinballSimV({ table: this.tableOf(this.seed), seed: this.seed, strength: STRENGTH, timeLimit: this.limit }); this.firstStrength = this.sim.strength; }
        const s = this.sim, p0 = s.play; s.tick(a[0] > 0, a[1] > 0); const reward = s.play - p0;
        this.ret += reward;
        return { obs: s.observe(), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.play, points: s.points, end: s.end, launches: s.launches } };
    }
}
export const makeEnvAt = (limit) => (o = {}) => new PinballEnv12({ ...o, limit, maxSteps: stepsFor(limit) });

/** R0: the environment at limit 60 is round 8's, to the bit, over `iters` iterations of trainer seed `seed` (history and parameters). */
export function sameAsRound8(seed = 1, iters = 3) {
    const r = { ...P8.RECIPE, iters }, a = trainDockES(quickly({ ...r, envFactory: P8.makeEnv, seed, obsDim: 6, actDim: 3 })), b = trainDockES(quickly({ ...r, envFactory: makeEnvAt(60), seed, obsDim: 6, actDim: 3 }));
    const pa = Array.from(a.params), pb = Array.from(b.params);
    return { kind: "r0", seed, iters, same: J(a.history) === J(b.history) && J(pa) === J(pb), round8Hash: hashWeights(pa), newHash: hashWeights(pb), historyLength: a.history.length };
}

const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const validOf = (w, limit = LIMIT) => { const v = VALID.map((s, i) => ({ k: validTable(i), ...brainBallAt(w, makeVariant(validTable(i)), s, limit) })); return { validReturn: mean(v.map((b) => b.seconds)), valid: v.map(({ s, k, seconds, points }) => ({ s, k, seconds, points })) }; };
/** One brain trained from its trainer seed with round 8's recipe at the lifted limit, then played on the validation balls at the same limit. */
export function trainBrain(seed, recipe = RECIPE, limit = LIMIT) {
    const out = trainDockES(quickly({ ...recipe, envFactory: makeEnvAt(limit), seed, obsDim: 6, actDim: 3 })), w = Array.from(out.params);
    return { kind: "brain", seed, recipe, limit, simHash: simHash(), weights: w, weightsHash: hashWeights(w), history: out.history, ...validOf(w, limit) };
}
export function auditOf(brain, limit = LIMIT, balls = ballSets()) { return { kind: "audit", seed: brain.seed, weightsHash: brain.weightsHash, balls: balls.map(([s, k]) => ({ k, ...brainBallAt(brain.weights, tableOfK(k), s, limit) })) }; }

/** The committed prior records and the brains they give: round 11's ctxFrom (round 8 and 10's files by their sha). */
export const ctxFrom = P11.ctxFrom;
/** The baseline: LONG, MANY, SCRIPTED and NONE on every audit and home ball at limit 600, and LONG on the validation balls (for the registered expectation V). */
export function baseline(ctx, limit = LIMIT, balls = ballSets()) {
    const brainOf = (p) => (p === "LONG" ? ctx.long : p === "MANY" ? ctx.many : null), players = {};
    for (const p of BASE_PLAYERS) players[p] = balls.map(([s, k]) => ({ k, ...ballAt(p, brainOf(p), tableOfK(k), s, limit) }));
    return { kind: "baseline", simHash: simHash(), limit, strength: STRENGTH, prior8Sha: P11.PRIOR8_SHA, prior10Sha: P11.PRIOR10_SHA, base10Sha: P11.BASE10_SHA, longSeed: ctx.long.seed, longHash: ctx.long.weightsHash, manyHash: ctx.many.weightsHash,
        tables: [...AUDIT_TABLES, 0].map((k) => ({ k, hash: tableHash(tableOfK(k)) })), players, validLong: VALID.map((s, i) => { const b = brainBallAt(ctx.long.weights, makeVariant(validTable(i)), s, limit); return { s, k: validTable(i), seconds: b.seconds, points: b.points }; }) };
}

const fin = (x) => Number.isFinite(x), ENDS = ["drain", "time", "still"];
const sameBalls = (v) => Array.isArray(v) && v.length === 1300 && J(v.map((b) => [b.s, b.k])) === J(ballSets());
const ballsOk = (v) => v.every((b) => b.strength === STRENGTH && fin(b.seconds) && b.seconds >= 0 && b.seconds <= LIMIT + 1e-6 && fin(b.points) && ENDS.includes(b.end));
/** [] when the records are whole. base: the baseline file; ctx: ctxFrom of the committed files. */
export function checkRecords(lines, base, ctx, hash = simHash()) {
    const bad = [];
    if (!ctx || ctx.bad === undefined || ctx.bad.length) return [...((ctx && ctx.bad) || []), "the prior records are not the committed files"].filter(Boolean);
    if (!base || base.kind !== "baseline" || base.simHash !== hash || base.limit !== LIMIT || base.strength !== STRENGTH || base.prior8Sha !== P11.PRIOR8_SHA || base.prior10Sha !== P11.PRIOR10_SHA || base.base10Sha !== P11.BASE10_SHA
        || base.longHash !== ctx.long.weightsHash || base.manyHash !== ctx.many.weightsHash || !base.players || !BASE_PLAYERS.every((p) => sameBalls(base.players[p]) && ballsOk(base.players[p]))) bad.push("the baseline is not LONG, MANY, SCRIPTED and NONE on every audit and home ball on its own table at limit 600 with this simulation, the registered priors and the committed brains");
    else if (J(base.tables) !== J([...AUDIT_TABLES, 0].map((k) => ({ k, hash: tableHash(tableOfK(k)) })))) bad.push("the baseline's tables are not the ones round 6's rule draws");
    else if (!Array.isArray(base.validLong) || base.validLong.length !== VALID.length || J(base.validLong.map((b) => [b.s, b.k])) !== J(VALID.map((s, i) => [s, validTable(i)]))) bad.push("the baseline does not hold LONG's validation balls");
    for (const r of lines) if (!r || !["brain", "recheck", "audit", "r0"].includes(r.kind)) bad.push("a record of no registered kind");
    const brains = lines.filter((r) => r && r.kind === "brain");
    for (const s of BRAIN_SEEDS) { const c = brains.filter((b) => b.seed === s).length; if (c !== 1) bad.push(`brain ${s} is there ${c} times (once is registered)`); }
    for (const b of brains) {
        if (J(b.recipe) !== J(RECIPE) || b.limit !== LIMIT || b.simHash !== hash || !Array.isArray(b.weights) || hashWeights(b.weights) !== b.weightsHash || !Array.isArray(b.valid) || b.valid.length !== VALID.length
            || J(b.valid.map((x) => [x.s, x.k])) !== J(VALID.map((s, i) => [s, validTable(i)])) || !fin(b.validReturn) || Math.abs(b.validReturn - mean(b.valid.map((x) => x.seconds))) > 1e-9) bad.push(`brain ${b.seed} was not trained with the registered recipe at limit 600 on this simulation, or its weights or validation balls do not match its record`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = brains.find((b) => b.seed === BRAIN_SEEDS[0]);
    if (re.length !== 1 || !first || re[0].weightsHash !== first.weightsHash || re[0].validReturn !== first.validReturn) bad.push(`brain ${BRAIN_SEEDS[0]} trained a second time is not there once, or it is not the first to the bit`);
    const r0 = lines.filter((r) => r && r.kind === "r0");
    if (r0.length !== 1 || r0[0].seed !== 1 || r0[0].iters !== 3 || r0[0].same !== true) bad.push("R0 is not there once, or the environment at limit 60 is not round 8's to the bit");
    const au = lines.filter((r) => r && r.kind === "audit"), ch = brains.length === BRAIN_SEEDS.length ? champion(brains) : null;
    if (au.length !== 1 || !ch || au[0].seed !== ch.seed || au[0].weightsHash !== ch.weightsHash) bad.push("the audit was not played once by the champion the records choose");
    else if (!sameBalls(au[0].balls) || !ballsOk(au[0].balls)) bad.push("the champion did not play every audit and home ball once on its own table at limit 600, launched at 0.5");
    return [...new Set(bad)];
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b); return { n, mean: v.reduce((a, b) => a + b, 0) / n, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2 }; };
const word = (Wd, t) => Wd[t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2];
const diffs = (a, b, f) => a.map((x, i) => f(x) - f(b[i]));
const sec = (b) => b.seconds, pts = (b) => b.points;
const vs = (a, b, f = sec) => signTest(diffs(a, b, f), 0);
const dropped = (a, b, f = sec) => { const d = diffs(a, b, f).filter((x) => x !== 0); return d.length ? signTest(d, 0) : { n: 0, above: 0, below: 0, ties: 0, p: 1 }; };
const aliveAt = (v, T) => v.filter((b) => b.seconds >= T - 1e-9).length;
const split = (v) => Array.from({ length: GROUPS }, (_, g) => v.slice(100 * g, 100 * g + 100));
/** See the header. A failed check leaves the tests null. */
export function reading(lines, base, ctx, hash) {
    const checks = checkRecords(lines, base, ctx, hash); if (checks.length) return { checks, tests: null };
    const brains = lines.filter((r) => r.kind === "brain"), ch = champion(brains), au = lines.find((r) => r.kind === "audit"), re = lines.find((r) => r.kind === "recheck");
    const X = au.balls.slice(0, 1200), HX = au.balls.slice(1200), P = Object.fromEntries(BASE_PLAYERS.map((p) => [p, base.players[p].slice(0, 1200)])), HP = Object.fromEntries(BASE_PLAYERS.map((p) => [p, base.players[p].slice(1200)]));
    const test = (x, y, Wd, f) => { const t = vs(x, y, f), d = dropped(x, y, f); return { ...t, word: word(Wd, t), dropped: { ...d, word: word(Wd, d) } }; };
    const all = { L600: X, ...P }, desc = Object.fromEntries(Object.entries(all).map(([p, v]) => [p, { seconds: stats(v.map(sec)), points: stats(v.map(pts)), alive: ALIVE_AT.map((T) => aliveAt(v, T)), still: v.filter((b) => b.end === "still").length }]));
    const perTable = AUDIT_TABLES.map((k, t) => { const tb = makeVariant(k), sl = (v) => split(v)[t]; return { k, g: tb.g, gap: tb.gap, bumpers: tb.bumpers.length, l600: stats(sl(X).map(sec)).mean, long: stats(sl(P.LONG).map(sec)).mean, scripted: stats(sl(P.SCRIPTED).map(sec)).mean, vsS: vs(sl(X), sl(P.SCRIPTED)), vsL: vs(sl(X), sl(P.LONG)) }; });
    return { checks, champSeed: ch.seed, valid: brains.map((b) => ({ seed: b.seed, v: b.validReturn })), validLong: mean(base.validLong.map(sec)), champValid: ch.validReturn, recheckOk: re.weightsHash === brains.find((b) => b.seed === BRAIN_SEEDS[0]).weightsHash, desc, perTable,
        history: brains.map((b) => ({ seed: b.seed, n: b.history.length, first: b.history[0], last: b.history[b.history.length - 1] })),
        tests: { Q1: test(X, P.SCRIPTED, WORDS.Q1), Q2: test(X, P.LONG, WORDS.Q2) },
        described: { vsMany: vs(X, P.MANY), vsNone: vs(X, P.NONE), pointsVsS: vs(X, P.SCRIPTED, pts), pointsVsL: vs(X, P.LONG, pts), homeL600: stats(HX.map(sec)).mean, homeLong: stats(HP.LONG.map(sec)).mean, homeScripted: stats(HP.SCRIPTED.map(sec)).mean, homeVsS: vs(HX, HP.SCRIPTED), homeVsL: vs(HX, HP.LONG) } };
}
export function readingLines(Rd) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(3), t3 = (t) => `${t.above} above, ${t.below} below, ${t.ties} equal`;
    if (Rd.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of Rd.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the priors are the committed files by their sha, the baseline is every audit and home ball for LONG, MANY, SCRIPTED and NONE at the 600-second limit, eight brains and the repeat are whole, the repeat is brain 1 to the bit, R0 (the environment at limit 60 is round 8's to the bit) holds, and the audit was played once by the champion the records choose");
    out.push(`validation mean seconds at limit 600 by brain: ${Rd.valid.map((b) => `${b.seed} ${f2(b.v)}`).join(", ")}; the champion is brain ${Rd.champSeed} (${f2(Rd.champValid)}); round 10's LONG on the same balls: ${f2(Rd.validLong)}`);
    out.push("player     mean s  median s  mean pts   alive at 60   120   300   600 s   still   (the twelve new tables, 1200 balls)");
    for (const [g, d] of Object.entries(Rd.desc)) out.push(`${g.padEnd(9)}  ${f2(d.seconds.mean).padStart(6)}  ${f2(d.seconds.median).padStart(8)}  ${d.points.mean.toFixed(0).padStart(8)}  ${d.alive.map((a) => String(a).padStart(11)).join(" ")}  ${String(d.still).padStart(6)}`);
    out.push("table  slope  gap     bumpers  L600 s  LONG s  SCRIPTED s   L600 against SCRIPTED on seconds   L600 against LONG on seconds");
    for (const t of Rd.perTable) out.push(`${String(t.k).padStart(5)}  ${f2(t.g)}  ${t.gap.toFixed(3).padStart(6)}  ${String(t.bumpers).padStart(7)}  ${f2(t.l600).padStart(6)}  ${f2(t.long).padStart(6)}  ${f2(t.scripted).padStart(10)}   ${t3(t.vsS)}   ${t3(t.vsL)}`);
    const a = Rd.tests.Q1, b = Rd.tests.Q2;
    out.push(`Q1 (seconds of play at the 600-second limit, L600 against SCRIPTED, the same ball, the twelve new tables): ${t3(a)}; exact two-sided p ${e(a.p)}`, `  ${a.word}`);
    out.push(`  the ties-dropped reading (registered beside the word, not the word): ${a.dropped.above} above, ${a.dropped.below} below; p ${e(a.dropped.p)}: ${a.dropped.word}`);
    out.push(`Q2 (seconds of play at the 600-second limit, L600 against LONG, the same ball, the twelve new tables): ${t3(b)}; exact two-sided p ${e(b.p)}`, `  ${b.word}`);
    out.push(`  the ties-dropped reading (registered beside the word, not the word): ${b.dropped.above} above, ${b.dropped.below} below; p ${e(b.dropped.p)}: ${b.dropped.word}`);
    out.push(`  (${NO_CORRECTION})`);
    const d = Rd.described;
    out.push(`described: on seconds, L600 against MANY ${t3(d.vsMany)}, L600 against NONE ${t3(d.vsNone)}; on points, L600 against SCRIPTED ${t3(d.pointsVsS)}, L600 against LONG ${t3(d.pointsVsL)}; at home (round 4's table, balls 1021301 to 1021400) L600 ${f2(d.homeL600)} s a ball, LONG ${f2(d.homeLong)}, SCRIPTED ${f2(d.homeScripted)}; L600 against SCRIPTED ${t3(d.homeVsS)}, L600 against LONG ${t3(d.homeVsL)}`);
    out.push(`training histories (iterations; first and last record of each brain): ${Rd.history.map((h) => `${h.seed}: ${h.n} it, ${J(h.first)} .. ${J(h.last)}`).join(" | ")}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv;
    if (["baseline", "read", "recheck", "audit", "r0"].includes(cmd) && rest.length === 0) return { cmd };
    if (cmd === "brain" && rest.length === 1 && /^[1-8]$/.test(rest[0])) return { cmd, seed: Number(rest[0]) };
    if (cmd === "run" && (rest.length === 0 || (rest.length === 2 && rest[0] === "--jobs" && /^[1-9]$/.test(rest[1])))) return { cmd, jobs: rest.length === 2 ? Number(rest[1]) : 4 };
    return null;
}
export { HOME };
