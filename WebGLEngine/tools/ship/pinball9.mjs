// WebGLEngine/tools/ship/pinball9.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// PINBALL ROUND 9 (brain/PINBALL9_WIP.md): does a brain told where the ball is relative to the flippers play unseen tables better? REL brains,
// FlightPolicy 7 -> 16 -> 16 -> 3, trained by trainDockES with round 8's recipe (battery 750000) on PinballEnvR: round 8's environment (every
// ball on table makeVariant(its seed), round 5's "time" return, the plunger at 0.5) with seven numbers in place of six: the ball's x less each
// flipper's pivot x (over 10), its y less the pivots' y (over 20), its speed across and down (over 40), the two flipper angles. Eight brains,
// brain 1 twice; the champion by validation (balls 860001 to 860100 on tables 311 to 320). The baseline, committed before any training: MANY
// (round 8's champion, brain 5, from its committed records), SCRIPTED told each table's flippers, and NONE, on the audit (tables 213 to 224,
// balls 990001 to 991200) and home (round 4's table, balls 991301 to 991400).
//   Q1: seconds of play, REL against SCRIPTED; Q2: REL against MANY; on the twelve audit tables. Exact sign tests paired by ball (round 6's, in log
//   space), a tie counted against the claim, alpha 0.01 each, no correction across them. The ties-dropped reading of each is printed beside the
//   word and is not the word (registered). The command is tools/ship/takePinball9.mjs.
"use strict";
import { trainDockES, FlightPolicy } from "../../brain/rl/dockPolicy.js";
import { quickly } from "../../brain/rl/quickLives.mjs";   // the same training, sooner (2027-01-01)
import { HOME, makeVariant, PinballSimV, scriptedOn, playBallV } from "../../brain/pinball/pinballVariant.mjs";
import { none } from "../../brain/pinball/pinballPlayers.mjs";
import { TIME_LIMIT, LANE_X, W, R } from "../../brain/pinball/pinballSim.mjs";
import * as P8 from "./pinball8.mjs";

export const BASELINE = "brain/pinball9Baseline.json", RESULTS = "brain/pinball9Round.jsonl";
export const PRIOR = P8.RESULTS, PRIOR_SHA = "d02521937f47798a655ff8d804ac59fe1630596c4115e7e334d21b95c5dc8b7c";
const PRIOR_CHAMP = 5;
export const BRAIN_SEEDS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]), RECIPE = P8.RECIPE, OBS_DIM = 7;
export const VALID = Object.freeze(Array.from({ length: 100 }, (_, i) => 860001 + i)), validTable = (i) => 311 + (i % 10);
export const AUDIT_TABLES = Object.freeze(Array.from({ length: 12 }, (_, i) => 213 + i)), AUDIT = Object.freeze(Array.from({ length: 1200 }, (_, j) => 990001 + j)), auditTable = (j) => 213 + Math.floor(j / 100);
export const HOME_BALLS = Object.freeze(Array.from({ length: 100 }, (_, j) => 991301 + j));
export const STRENGTH = P8.STRENGTH, ALPHA = 0.01, NO_CORRECTION = "two tests at alpha 0.01 each, no correction across them", BASE_PLAYERS = Object.freeze(["MANY", "SCRIPTED", "NONE"]);
export const WORDS = Object.freeze({
    Q1: Object.freeze(["TOLD WHERE THE FLIPPERS ARE THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES", "TOLD WHERE THE FLIPPERS ARE THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES",
        "TOLD WHERE THE FLIPPERS ARE THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES"]),
    Q2: Object.freeze(["TELLING THE BRAIN WHERE THE FLIPPERS ARE KEEPS THE BALL ALIVE LONGER ON NEW TABLES", "TELLING THE BRAIN WHERE THE FLIPPERS ARE KEEPS THE BALL ALIVE SHORTER ON NEW TABLES",
        "TELLING THE BRAIN WHERE THE FLIPPERS ARE CANNOT BE TOLD APART ON NEW TABLES"]),
});
const J = JSON.stringify;
export const simHash = P8.simHash, hashWeights = P8.hashWeights, signTest = P8.signTest, tableHash = P8.tableHash;
const trainTable = P8.trainTable, MAX_STEPS = P8.MAX_STEPS;

const pivots = (table) => { const L = table.flippers.find((f) => f.side === "left"), Rt = table.flippers.find((f) => f.side === "right"); return [L, Rt]; };
/** REL's seven numbers from a ball at (x, y) and round 8's last four (speeds and angles, as observe() gives them). */
export function relOf(table, x, y, rest4) { const [L, Rt] = pivots(table); return [(x - L.x) / 10, (x - Rt.x) / 10, (y - L.y) / 20, ...rest4]; }
/** The resting ball in the shooter lane, as round 8's resting observation places it. */
export const restRel = (table) => relOf(table, LANE_X + W, 1.5 + R + 0.01, [0, 0, 0, 0]);
/** REL's numbers from a running simulation. */
const simRel = (table, s) => relOf(table, s.x, s.y, s.observe().slice(2));
const ABS_REST = Object.freeze([(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0]);

/** One ball as round 5's environment plays it, with a view: "abs" gives round 8's six numbers (brainBallV to the bit), "rel" REL's seven. */
export function ballOf(table, seed, act, view, maxSteps = RECIPE.maxSteps) {
    const look = view === "rel" ? (s) => simRel(table, s) : view === "abs" ? (s) => s.observe() : null;
    if (!look) throw new Error(`pinball9.ballOf: no view ${view}`);
    let obs = view === "rel" ? restRel(table) : [...ABS_REST], s = null;
    for (let t = 0; t < maxSteps; t++) {
        if (!s) s = new PinballSimV({ table, seed, strength: STRENGTH, timeLimit: TIME_LIMIT });
        const a = act(obs); s.tick(a[0] > 0, a[1] > 0); obs = look(s); if (s.done) break;
    }
    return { seconds: Number(s.play.toFixed(6)), points: s.points, end: s.end, launches: s.launches };
}
/** One ball of a REL brain on a table. */
export function relBall(params, table, seed) {
    const p = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: OBS_DIM, actDim: 3 }); p.setParams(Float32Array.from(params));
    return { s: seed, ...ballOf(table, seed, (o) => p.act(o), "rel"), strength: STRENGTH };
}

/** Round 8's PinballEnvV with REL's seven numbers. */
class PinballEnvR {
    constructor(opts = {}) { this.maxSteps = opts.maxSteps || MAX_STEPS; this.tableOf = opts.tableOf || trainTable; this.obsDim = OBS_DIM; this.actDim = 3; this.sim = null; this.ret = 0; }
    reset(seed) { this.seed = seed; this.table = this.tableOf(seed); this.sim = null; this.ret = 0; return restRel(this.table); }
    step(a) {
        if (!this.sim) { this.sim = new PinballSimV({ table: this.table, seed: this.seed, strength: STRENGTH, timeLimit: TIME_LIMIT }); this.firstStrength = this.sim.strength; }
        const s = this.sim, p0 = s.play; s.tick(a[0] > 0, a[1] > 0); const reward = s.play - p0;
        this.ret += reward;
        return { obs: simRel(this.table, s), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.play, points: s.points, end: s.end, launches: s.launches } };
    }
}
export const makeEnv = (o = {}) => new PinballEnvR(o);

/** Round 8's champion from its committed records, or null if it is not brain 5. */
export function manyOf(lines8) { const ch = P8.champion(lines8.filter((r) => r.kind === "brain")); return ch && ch.seed === PRIOR_CHAMP ? { seed: ch.seed, weights: ch.weights, weightsHash: ch.weightsHash } : null; }
export const ballSets = () => [...AUDIT.map((s, j) => [s, auditTable(j)]), ...HOME_BALLS.map((s) => [s, 0])];
export const tableOfK = (k) => (k === 0 ? HOME : makeVariant(k));
/** A player's balls on the audit and home balls, each tagged with its table (0 is home). */
export function playAll(player, brain) {
    const tabs = new Map(); const tab = (k) => { if (!tabs.has(k)) tabs.set(k, tableOfK(k)); return tabs.get(k); };
    return ballSets().map(([s, k]) => {
        if (player === "REL") return { k, ...relBall(brain.weights, tab(k), s) };
        if (player === "MANY") return { k, ...P8.brainBall(brain.weights, tab(k), s) };
        const ctl = player === "SCRIPTED" ? scriptedOn(tab(k)) : player === "NONE" ? none : null;
        if (!ctl) throw new Error(`pinball9: no player ${player}`);
        return { k, s, ...playBallV(tab(k), s, STRENGTH, ctl), strength: STRENGTH };
    });
}
/** The baseline: MANY, SCRIPTED and NONE on every audit and home ball. */
export function baseline(many) {
    return { kind: "baseline", simHash: simHash(), strength: STRENGTH, prior: PRIOR, priorSha: PRIOR_SHA, manyHash: many.weightsHash,
        tables: [...AUDIT_TABLES, 0].map((k) => ({ k, hash: tableHash(tableOfK(k)) })), players: { MANY: playAll("MANY", many), SCRIPTED: playAll("SCRIPTED"), NONE: playAll("NONE") } };
}
/** One REL brain, trained from its trainer seed, then played on the validation balls (its return there is its seconds of play). */
export function trainBrain(seed, recipe = RECIPE) {
    const out = trainDockES(quickly({ ...recipe, envFactory: makeEnv, seed, obsDim: OBS_DIM, actDim: 3 })), w = Array.from(out.params);
    const valid = VALID.map((s, i) => ({ k: validTable(i), ...relBall(w, makeVariant(validTable(i)), s) })), validReturn = valid.reduce((a, b) => a + b.seconds, 0) / valid.length;
    return { kind: "brain", seed, recipe, simHash: simHash(), weights: w, weightsHash: hashWeights(w), history: out.history, validReturn, valid: valid.map(({ s, k, seconds, points }) => ({ s, k, seconds, points })) };
}
/** The champion: the highest mean validation return, a tie to the lower seed. */
export function champion(brains) { let best = null; for (const b of [...brains].sort((x, y) => x.seed - y.seed)) if (!best || b.validReturn > best.validReturn) best = b; return best; }
export function auditOf(brain) { return { kind: "audit", seed: brain.seed, weightsHash: brain.weightsHash, balls: playAll("REL", brain) }; }

const sameBalls = (v) => Array.isArray(v) && v.length === AUDIT.length + HOME_BALLS.length && J(v.map((b) => [b.s, b.k])) === J(ballSets());
/** [] when the records are whole. many: round 8's champion from the committed file (null if not). */
export function checkRecords(lines, base, many, hash = simHash()) {
    const bad = [], brains = lines.filter((r) => r && r.kind === "brain");
    if (!many) bad.push("round 8's records are not the committed file, or its champion is not brain 5");
    if (!base || base.kind !== "baseline" || base.simHash !== hash || base.strength !== STRENGTH || base.priorSha !== PRIOR_SHA || !many || base.manyHash !== many.weightsHash ||
        !base.players || !BASE_PLAYERS.every((p) => sameBalls(base.players[p]))) bad.push("the baseline is not round 8's champion, SCRIPTED and NONE on every audit and home ball on its own table, with this simulation, at 0.5");
    else if (!BASE_PLAYERS.every((p) => base.players[p].every((b) => b.strength === STRENGTH))) bad.push("a baseline ball was not launched at 0.5");
    else if (J(base.tables) !== J([...AUDIT_TABLES, 0].map((k) => ({ k, hash: tableHash(tableOfK(k)) })))) bad.push("the baseline's tables are not the ones round 6's rule draws");
    for (const r of lines) if (!r || !["brain", "recheck", "audit"].includes(r.kind)) bad.push("a record of no registered kind");
    for (const s of BRAIN_SEEDS) { const c = brains.filter((b) => b.seed === s).length; if (c !== 1) bad.push(`REL brain ${s} is there ${c} times (once is registered)`); }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = brains.find((b) => b.seed === BRAIN_SEEDS[0]);
    if (re.length !== 1 || !first || re[0].weightsHash !== first.weightsHash || re[0].validReturn !== first.validReturn) bad.push(`REL brain ${BRAIN_SEEDS[0]} trained a second time is not there once, the same`);
    const au = lines.filter((r) => r && r.kind === "audit"), ch = brains.length === BRAIN_SEEDS.length ? champion(brains) : null;
    if (au.length !== 1 || !ch || au[0].seed !== ch.seed || au[0].weightsHash !== ch.weightsHash) bad.push("the audit was not played once by the champion the records choose");
    else if (!sameBalls(au[0].balls)) bad.push("the champion did not play every audit and home ball once on its own table");
    else if (!au[0].balls.every((b) => b.strength === STRENGTH)) bad.push(`an audit ball was not launched at ${STRENGTH}`);
    const nw = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: OBS_DIM, actDim: 3 }).getParams().length;
    for (const b of brains) {
        const id = `REL brain ${b.seed}`;
        if (!BRAIN_SEEDS.includes(b.seed)) { bad.push(`${id} is not a registered brain`); continue; }
        if (J(b.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (b.simHash !== hash) bad.push(`${id} was not trained on this simulation's drawn tables`);
        if (!Array.isArray(b.weights) || b.weights.length !== nw || hashWeights(b.weights) !== b.weightsHash) bad.push(`${id}'s weights are not a seven-input network's, or do not match their hash`);
        if (!Array.isArray(b.valid) || J(b.valid.map((v) => [v.s, v.k])) !== J(VALID.map((s, i) => [s, validTable(i)])) || !Number.isFinite(b.validReturn)) bad.push(`${id} was not played on the validation balls and tables`);
    }
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b); return { n, mean: v.reduce((a, b) => a + b, 0) / n, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2 }; };
const word = (Wd, t) => Wd[t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2];
const diffs = (a, b, key) => a.map((x, i) => x[key] - b[i][key]);
const vs = (a, b, key) => signTest(diffs(a, b, key), 0);
/** The ties-dropped reading (registered beside the word): the same test on the balls where the two differ. */
const dropped = (a, b, key) => { const d = diffs(a, b, key).filter((x) => x !== 0); return d.length ? signTest(d, 0) : { n: 0, above: 0, below: 0, ties: 0, p: 1 }; };
/** See the header. A failed check leaves the tests null. */
export function reading(lines, base, many, hash) {
    const checks = checkRecords(lines, base, many, hash); if (checks.length) return { checks, tests: null };
    const brains = lines.filter((r) => r.kind === "brain"), A = lines.find((r) => r.kind === "audit").balls, n = AUDIT.length;
    const part = (v, home) => (home ? v.slice(n) : v.slice(0, n)), X = part(A), { MANY, SCRIPTED, NONE } = base.players, M = part(MANY), S = part(SCRIPTED), N = part(NONE);
    const q1 = vs(X, S, "seconds"), q2 = vs(X, M, "seconds"), d1 = dropped(X, S, "seconds"), d2 = dropped(X, M, "seconds");
    const desc = Object.fromEntries(Object.entries({ REL: X, MANY: M, SCRIPTED: S, NONE: N }).map(([g, v]) => [g, { seconds: stats(v.map((b) => b.seconds)), points: stats(v.map((b) => b.points)), alive: v.filter((b) => b.end === "time").length }]));
    const perTable = AUDIT_TABLES.map((k, t) => { const sl = (v) => v.slice(100 * t, 100 * t + 100), x = sl(X), m = sl(M), s = sl(S); const tb = makeVariant(k);
        return { k, g: tb.g, gap: tb.gap, bumpers: tb.bumpers.length, rel: stats(x.map((b) => b.seconds)).mean, many: stats(m.map((b) => b.seconds)).mean, scripted: stats(s.map((b) => b.seconds)).mean, vsS: vs(x, s, "seconds"), vsM: vs(x, m, "seconds") }; });
    const hX = part(A, true), hM = part(MANY, true), hS = part(SCRIPTED, true);
    return { checks, champ: champion(brains).seed, valid: BRAIN_SEEDS.map((s) => brains.find((b) => b.seed === s).validReturn), desc, perTable,
        tests: { Q1: { ...q1, word: word(WORDS.Q1, q1), dropped: { ...d1, word: word(WORDS.Q1, d1) } }, Q2: { ...q2, word: word(WORDS.Q2, q2), dropped: { ...d2, word: word(WORDS.Q2, d2) } } },
        described: { vsNone: vs(X, N, "seconds"), points: vs(X, S, "points"), homeVsS: vs(hX, hS, "seconds"), homeVsMany: vs(hX, hM, "seconds"), homeRel: stats(hX.map((b) => b.seconds)).mean } };
}
export function readingLines(Rd) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(3), t3 = (t) => `${t.above} above, ${t.below} below, ${t.ties} equal`;
    if (Rd.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of Rd.checks) out.push("  " + c); return out; }
    out.push("the checks hold: 8 REL brains once with the recipe on the drawn tables, brain 1 the same twice, the champion the one the records choose, the baseline round 8's champion (brain 5), SCRIPTED and NONE, every audit and home ball once for every player on its own table, every launch at 0.5");
    out.push(`REL validation mean seconds by brain: ${Rd.valid.map((v, i) => `${BRAIN_SEEDS[i]} ${f2(v)}`).join(", ")}; the champion is brain ${Rd.champ}`);
    out.push("player     mean s  median s  mean pts  median pts  alive at 60 s   (the twelve new tables, 1200 balls)");
    for (const [g, d] of Object.entries(Rd.desc)) out.push(`${g.padEnd(9)}  ${f2(d.seconds.mean).padStart(6)}  ${f2(d.seconds.median).padStart(8)}  ${d.points.mean.toFixed(0).padStart(8)}  ${String(d.points.median).padStart(10)}  ${String(d.alive).padStart(13)}`);
    out.push("table  slope  gap     bumpers  REL s  MANY s  SCRIPTED s   REL against SCRIPTED on seconds   REL against MANY on seconds");
    for (const t of Rd.perTable) out.push(`${String(t.k).padStart(5)}  ${f2(t.g)}  ${t.gap.toFixed(3).padStart(6)}  ${String(t.bumpers).padStart(7)}  ${f2(t.rel).padStart(5)}  ${f2(t.many).padStart(6)}  ${f2(t.scripted).padStart(10)}   ${t3(t.vsS)}   ${t3(t.vsM)}`);
    const a = Rd.tests.Q1, b = Rd.tests.Q2;
    out.push(`Q1 (seconds of play, REL against SCRIPTED, the same ball, the twelve new tables): ${t3(a)}; exact two-sided p ${e(a.p)}`, `  ${a.word}`);
    out.push(`  the ties-dropped reading (registered beside the word, not the word): ${a.dropped.above} above, ${a.dropped.below} below; p ${e(a.dropped.p)}: ${a.dropped.word}`);
    out.push(`Q2 (seconds of play, REL against MANY, the same ball, the twelve new tables): ${t3(b)}; exact two-sided p ${e(b.p)}`, `  ${b.word}`);
    out.push(`  the ties-dropped reading (registered beside the word, not the word): ${b.dropped.above} above, ${b.dropped.below} below; p ${e(b.dropped.p)}: ${b.dropped.word}`);
    out.push(`  (${NO_CORRECTION})`);
    const d = Rd.described;
    out.push(`described: on seconds, REL against NONE ${t3(d.vsNone)}; on points, REL against SCRIPTED ${t3(d.points)}; at home (round 4's table, balls 991301 to 991400) REL ${f2(d.homeRel)} s a ball, against SCRIPTED ${t3(d.homeVsS)}, against MANY ${t3(d.homeVsMany)}`);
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
