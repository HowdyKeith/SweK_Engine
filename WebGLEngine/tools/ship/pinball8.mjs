// WebGLEngine/tools/ship/pinball8.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// PINBALL ROUND 8 (brain/PINBALL8_WIP.md): does training on many tables play unseen tables better? MANY brains, FlightPolicy 6 -> 16 -> 16 -> 3,
// trained by trainDockES with round 2's recipe (battery 750000) on PinballEnvV: every ball the trainer plays is on table makeVariant(its seed)
// (round 6's rule and PinballSimV), round 5's "time" return, the plunger at 0.5. Eight brains, brain 1 twice; the champion by validation (balls
// 850001 to 850100 on tables 301 to 310). The baseline, committed before any training: ONE (round 5's TIME champion, brain 1, from its committed
// records), SCRIPTED told each table's flippers, and NONE, on the audit (tables 201 to 212, balls 980001 to 981200) and home (round 4's table,
// balls 981301 to 981400).
//   Q1: seconds of play, MANY against SCRIPTED; Q2: MANY against ONE; on the twelve audit tables. Exact sign tests paired by ball (round 6's, in log
//   space), a tie counted against the claim, alpha 0.01 each, no correction across them. The ties-dropped reading of each is printed beside the
//   word and is not the word (registered). The command is tools/ship/takePinball8.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { trainDockES, FlightPolicy } from "../../brain/rl/dockPolicy.js";
import { quickly } from "../../brain/rl/quickLives.mjs";   // the same training, sooner (2027-01-01)
import { HOME, makeVariant, PinballSimV, scriptedOn, playBallV, brainBallV } from "../../brain/pinball/pinballVariant.mjs";
import { none } from "../../brain/pinball/pinballPlayers.mjs";
import { TIME_LIMIT, SUB, ACT_EVERY, LANE_X, W, R } from "../../brain/pinball/pinballSim.mjs";
import { LANE_GRACE } from "../../brain/pinball/pinballTable2.mjs";
import * as P2 from "./pinball2.mjs";
import * as P5 from "./pinball5.mjs";
import * as P6 from "./pinball6.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const BASELINE = "brain/pinball8Baseline.json", RESULTS = "brain/pinball8Round.jsonl", VARIANT_FILE = "brain/pinball/pinballVariant.mjs";
export const PRIOR = P5.RESULTS, PRIOR_SHA = "ebfc69d5e1325c7aa5473ac946cf5dd5e187d03ce5e09247e59348667ef9e13a";
export const BRAIN_SEEDS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]), RECIPE = Object.freeze({ ...P2.RECIPE, batteryBase: 750000 });
export const VALID = Object.freeze(Array.from({ length: 100 }, (_, i) => 850001 + i)), validTable = (i) => 301 + (i % 10);
export const AUDIT_TABLES = Object.freeze(Array.from({ length: 12 }, (_, i) => 201 + i)), AUDIT = Object.freeze(Array.from({ length: 1200 }, (_, j) => 980001 + j)), auditTable = (j) => 201 + Math.floor(j / 100);
export const HOME_BALLS = Object.freeze(Array.from({ length: 100 }, (_, j) => 981301 + j));
export const STRENGTH = P5.STRENGTH, ALPHA = 0.01, NO_CORRECTION = "two tests at alpha 0.01 each, no correction across them", BASE_PLAYERS = Object.freeze(["ONE", "SCRIPTED", "NONE"]);
export const WORDS = Object.freeze({
    Q1: Object.freeze(["TRAINED ON MANY TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES", "TRAINED ON MANY TABLES THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES",
        "TRAINED ON MANY TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES"]),
    Q2: Object.freeze(["TRAINING ON MANY TABLES KEEPS THE BALL ALIVE LONGER ON NEW TABLES THAN TRAINING ON ONE", "TRAINING ON MANY TABLES KEEPS THE BALL ALIVE SHORTER ON NEW TABLES THAN TRAINING ON ONE",
        "TRAINING ON MANY TABLES CANNOT BE TOLD APART FROM TRAINING ON ONE ON NEW TABLES"]),
});
const J = JSON.stringify;
/** Round 5's environment and table (P5.simHash) with round 6's variant tables. */
export const simHash = (read = (f) => fs.readFileSync(path.join(ENG, f))) => createHash("sha256").update(P5.simHash(read)).update(read(VARIANT_FILE)).digest("hex");
export const hashWeights = P2.hashWeights, signTest = P6.signTest, tableHash = P6.tableHash;
/** The table a training ball is played on: makeVariant of its own seed. */
export const trainTable = (s) => makeVariant(s);
export const MAX_STEPS = (TIME_LIMIT + LANE_GRACE) * SUB / ACT_EVERY;

/** Round 5's PinballEnv5 ("time") with each ball on tableOf(its seed): the first observation the lane's resting one, the sim built at the first
 *  step on that table at the plunger's 0.5, the reward the tick's seconds of play. */
export class PinballEnvV {
    constructor(opts = {}) { this.maxSteps = opts.maxSteps || MAX_STEPS; this.tableOf = opts.tableOf || trainTable; this.obsDim = 6; this.actDim = 3; this.sim = null; this.ret = 0; }
    reset(seed) { this.seed = seed; this.sim = null; this.ret = 0; return [(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0]; }
    step(a) {
        if (!this.sim) { this.sim = new PinballSimV({ table: this.tableOf(this.seed), seed: this.seed, strength: STRENGTH, timeLimit: TIME_LIMIT }); this.firstStrength = this.sim.strength; }
        const s = this.sim, p0 = s.play; s.tick(a[0] > 0, a[1] > 0); const reward = s.play - p0;
        this.ret += reward;
        return { obs: s.observe(), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.play, points: s.points, end: s.end, launches: s.launches } };
    }
}
export const makeEnv = (o = {}) => new PinballEnvV(o);

/** Round 5's TIME champion from its committed records, or null if it is not brain 1. */
export function oneBrainOf(lines5) { const ch = P5.champion(lines5.filter((r) => r.kind === "brain"), "TIME"); return ch && ch.seed === 1 ? { seed: 1, weights: ch.weights, weightsHash: ch.weightsHash } : null; }
/** One ball of a six-input brain on a table (round 6's brainBallV, at round 5's step limit). */
export function brainBall(params, table, seed) {
    const p = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(params));
    return { s: seed, ...brainBallV(table, seed, STRENGTH, (o) => p.act(o), RECIPE.maxSteps), strength: STRENGTH };
}
export const ballSets = () => [...AUDIT.map((s, j) => [s, auditTable(j)]), ...HOME_BALLS.map((s) => [s, 0])];
export const tableOfK = (k) => (k === 0 ? HOME : makeVariant(k));
/** A player's balls on the audit and home balls, each tagged with its table (0 is home). */
export function playAll(player, brain) {
    const tabs = new Map(); const tab = (k) => { if (!tabs.has(k)) tabs.set(k, tableOfK(k)); return tabs.get(k); };
    return ballSets().map(([s, k]) => {
        if (player === "BRAIN") return { k, ...brainBall(brain.weights, tab(k), s) };
        const ctl = player === "SCRIPTED" ? scriptedOn(tab(k)) : player === "NONE" ? none : null;
        if (!ctl) throw new Error(`pinball8: no player ${player}`);
        return { k, s, ...playBallV(tab(k), s, STRENGTH, ctl), strength: STRENGTH };
    });
}
/** The baseline: ONE, SCRIPTED and NONE on every audit and home ball. */
export function baseline(one) {
    return { kind: "baseline", simHash: simHash(), strength: STRENGTH, prior: PRIOR, priorSha: PRIOR_SHA, oneHash: one.weightsHash,
        tables: [...AUDIT_TABLES, 0].map((k) => ({ k, hash: tableHash(tableOfK(k)) })), players: { ONE: playAll("BRAIN", one), SCRIPTED: playAll("SCRIPTED"), NONE: playAll("NONE") } };
}
/** One MANY brain, trained from its trainer seed, then played on the validation balls (its return there is its seconds of play). */
export function trainBrain(seed, recipe = RECIPE) {
    const out = trainDockES(quickly({ ...recipe, envFactory: makeEnv, seed, obsDim: 6, actDim: 3 })), w = Array.from(out.params);
    const valid = VALID.map((s, i) => ({ k: validTable(i), ...brainBall(w, makeVariant(validTable(i)), s) })), validReturn = valid.reduce((a, b) => a + b.seconds, 0) / valid.length;
    return { kind: "brain", seed, recipe, simHash: simHash(), weights: w, weightsHash: hashWeights(w), history: out.history, validReturn, valid: valid.map(({ s, k, seconds, points }) => ({ s, k, seconds, points })) };
}
/** The champion: the highest mean validation return, a tie to the lower seed. */
export function champion(brains) { let best = null; for (const b of [...brains].sort((x, y) => x.seed - y.seed)) if (!best || b.validReturn > best.validReturn) best = b; return best; }
export function auditOf(brain) { return { kind: "audit", seed: brain.seed, weightsHash: brain.weightsHash, balls: playAll("BRAIN", brain) }; }

const sameBalls = (v) => Array.isArray(v) && v.length === AUDIT.length + HOME_BALLS.length && J(v.map((b) => [b.s, b.k])) === J(ballSets());
/** [] when the records are whole. one: round 5's TIME champion from the committed file (null if not). */
export function checkRecords(lines, base, one, hash = simHash()) {
    const bad = [], brains = lines.filter((r) => r && r.kind === "brain");
    if (!one) bad.push("round 5's records are not the committed file, or its TIME champion is not brain 1");
    if (!base || base.kind !== "baseline" || base.simHash !== hash || base.strength !== STRENGTH || base.priorSha !== PRIOR_SHA || !one || base.oneHash !== one.weightsHash ||
        !base.players || !BASE_PLAYERS.every((p) => sameBalls(base.players[p]))) bad.push("the baseline is not round 5's TIME brain, SCRIPTED and NONE on every audit and home ball on its own table, with this simulation, at 0.5");
    else if (!BASE_PLAYERS.every((p) => base.players[p].every((b) => b.strength === STRENGTH))) bad.push("a baseline ball was not launched at 0.5");
    else if (J(base.tables) !== J([...AUDIT_TABLES, 0].map((k) => ({ k, hash: tableHash(tableOfK(k)) })))) bad.push("the baseline's tables are not the ones round 6's rule draws");
    for (const r of lines) if (!r || !["brain", "recheck", "audit"].includes(r.kind)) bad.push("a record of no registered kind");
    for (const s of BRAIN_SEEDS) { const c = brains.filter((b) => b.seed === s).length; if (c !== 1) bad.push(`MANY brain ${s} is there ${c} times (once is registered)`); }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = brains.find((b) => b.seed === BRAIN_SEEDS[0]);
    if (re.length !== 1 || !first || re[0].weightsHash !== first.weightsHash || re[0].validReturn !== first.validReturn) bad.push(`MANY brain ${BRAIN_SEEDS[0]} trained a second time is not there once, the same`);
    const au = lines.filter((r) => r && r.kind === "audit"), ch = brains.length === BRAIN_SEEDS.length ? champion(brains) : null;
    if (au.length !== 1 || !ch || au[0].seed !== ch.seed || au[0].weightsHash !== ch.weightsHash) bad.push("the audit was not played once by the champion the records choose");
    else if (!sameBalls(au[0].balls)) bad.push("the champion did not play every audit and home ball once on its own table");
    else if (!au[0].balls.every((b) => b.strength === STRENGTH)) bad.push(`an audit ball was not launched at ${STRENGTH}`);
    const nw = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: 6, actDim: 3 }).getParams().length;
    for (const b of brains) {
        const id = `MANY brain ${b.seed}`;
        if (!BRAIN_SEEDS.includes(b.seed)) { bad.push(`${id} is not a registered brain`); continue; }
        if (J(b.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (b.simHash !== hash) bad.push(`${id} was not trained on this simulation's drawn tables`);
        if (!Array.isArray(b.weights) || b.weights.length !== nw || hashWeights(b.weights) !== b.weightsHash) bad.push(`${id}'s weights are not a six-input network's, or do not match their hash`);
        if (!Array.isArray(b.valid) || J(b.valid.map((v) => [v.s, v.k])) !== J(VALID.map((s, i) => [s, validTable(i)])) || !Number.isFinite(b.validReturn)) bad.push(`${id} was not played on the validation balls and tables`);
    }
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b); return { n, mean: v.reduce((a, b) => a + b, 0) / n, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2 }; };
const word = (W, t) => W[t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2];
const diffs = (a, b, key) => a.map((x, i) => x[key] - b[i][key]);
const vs = (a, b, key) => signTest(diffs(a, b, key), 0);
/** The ties-dropped reading (registered beside the word): the same test on the balls where the two differ. */
const dropped = (a, b, key) => { const d = diffs(a, b, key).filter((x) => x !== 0); return d.length ? signTest(d, 0) : { n: 0, above: 0, below: 0, ties: 0, p: 1 }; };
/** See the header. A failed check leaves the tests null. */
export function reading(lines, base, one, hash) {
    const checks = checkRecords(lines, base, one, hash); if (checks.length) return { checks, tests: null };
    const brains = lines.filter((r) => r.kind === "brain"), A = lines.find((r) => r.kind === "audit").balls, n = AUDIT.length;
    const part = (v, home) => (home ? v.slice(n) : v.slice(0, n)), M = part(A), { ONE, SCRIPTED, NONE } = base.players, O = part(ONE), S = part(SCRIPTED), N = part(NONE);
    const q1 = vs(M, S, "seconds"), q2 = vs(M, O, "seconds"), d1 = dropped(M, S, "seconds"), d2 = dropped(M, O, "seconds");
    const desc = Object.fromEntries(Object.entries({ MANY: M, ONE: O, SCRIPTED: S, NONE: N }).map(([g, v]) => [g, { seconds: stats(v.map((b) => b.seconds)), points: stats(v.map((b) => b.points)), alive: v.filter((b) => b.end === "time").length }]));
    const perTable = AUDIT_TABLES.map((k, t) => { const sl = (v) => v.slice(100 * t, 100 * t + 100), m = sl(M), o = sl(O), s = sl(S); const tb = makeVariant(k);
        return { k, g: tb.g, gap: tb.gap, bumpers: tb.bumpers.length, many: stats(m.map((b) => b.seconds)).mean, one: stats(o.map((b) => b.seconds)).mean, scripted: stats(s.map((b) => b.seconds)).mean, vsS: vs(m, s, "seconds") }; });
    const hM = part(A, true), hO = part(ONE, true), hS = part(SCRIPTED, true);
    return { checks, champ: champion(brains).seed, valid: BRAIN_SEEDS.map((s) => brains.find((b) => b.seed === s).validReturn), desc, perTable,
        tests: { Q1: { ...q1, word: word(WORDS.Q1, q1), dropped: { ...d1, word: word(WORDS.Q1, d1) } }, Q2: { ...q2, word: word(WORDS.Q2, q2), dropped: { ...d2, word: word(WORDS.Q2, d2) } } },
        described: { vsNone: vs(M, N, "seconds"), points: vs(M, S, "points"), homeVsS: vs(hM, hS, "seconds"), homeVsOne: vs(hM, hO, "seconds"), homeMany: stats(hM.map((b) => b.seconds)).mean } };
}
export function readingLines(R) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(3), t3 = (t) => `${t.above} above, ${t.below} below, ${t.ties} equal`;
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: 8 MANY brains once with the recipe on the drawn tables, brain 1 the same twice, the champion the one the records choose, the baseline round 5's TIME brain 1, SCRIPTED and NONE, every audit and home ball once for every player on its own table, every launch at 0.5");
    out.push(`MANY validation mean seconds by brain: ${R.valid.map((v, i) => `${BRAIN_SEEDS[i]} ${f2(v)}`).join(", ")}; the champion is brain ${R.champ}`);
    out.push("player     mean s  median s  mean pts  median pts  alive at 60 s   (the twelve new tables, 1200 balls)");
    for (const [g, d] of Object.entries(R.desc)) out.push(`${g.padEnd(9)}  ${f2(d.seconds.mean).padStart(6)}  ${f2(d.seconds.median).padStart(8)}  ${d.points.mean.toFixed(0).padStart(8)}  ${String(d.points.median).padStart(10)}  ${String(d.alive).padStart(13)}`);
    out.push("table  slope  gap     bumpers  MANY s  ONE s  SCRIPTED s   MANY against SCRIPTED on seconds");
    for (const t of R.perTable) out.push(`${String(t.k).padStart(5)}  ${f2(t.g)}  ${t.gap.toFixed(3).padStart(6)}  ${String(t.bumpers).padStart(7)}  ${f2(t.many).padStart(6)}  ${f2(t.one).padStart(5)}  ${f2(t.scripted).padStart(10)}   ${t3(t.vsS)}`);
    const a = R.tests.Q1, b = R.tests.Q2;
    out.push(`Q1 (seconds of play, MANY against SCRIPTED, the same ball, the twelve new tables): ${t3(a)}; exact two-sided p ${e(a.p)}`, `  ${a.word}`);
    out.push(`  the ties-dropped reading (registered beside the word, not the word): ${a.dropped.above} above, ${a.dropped.below} below; p ${e(a.dropped.p)}: ${a.dropped.word}`);
    out.push(`Q2 (seconds of play, MANY against ONE, the same ball, the twelve new tables): ${t3(b)}; exact two-sided p ${e(b.p)}`, `  ${b.word}`);
    out.push(`  the ties-dropped reading (registered beside the word, not the word): ${b.dropped.above} above, ${b.dropped.below} below; p ${e(b.dropped.p)}: ${b.dropped.word}`);
    out.push(`  (${NO_CORRECTION})`);
    const d = R.described;
    out.push(`described: on seconds, MANY against NONE ${t3(d.vsNone)}; on points, MANY against SCRIPTED ${t3(d.points)}; at home (round 4's table, balls 981301 to 981400) MANY ${f2(d.homeMany)} s a ball, against SCRIPTED ${t3(d.homeVsS)}, against ONE ${t3(d.homeVsOne)}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv;
    if (["baseline", "read", "recheck", "audit"].includes(cmd) && rest.length === 0) return { cmd };
    if (cmd === "brain" && rest.length === 1 && BRAIN_SEEDS.includes(Number(rest[0])) && String(Number(rest[0])) === rest[0]) return { cmd, seed: Number(rest[0]) };
    if (cmd === "run" && (rest.length === 0 || (rest.length === 2 && rest[0] === "--jobs" && /^[1-9]$/.test(rest[1])))) return { cmd, jobs: rest.length === 2 ? Number(rest[1]) : 4 };
    return null;
}
