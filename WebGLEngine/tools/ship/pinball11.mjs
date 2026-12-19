// WebGLEngine/tools/ship/pinball11.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// PINBALL ROUND 11 (brain/PINBALL11_WIP.md): does the 60-second limit hide a difference between the brains and the script? Nothing is trained.
// Round 10's champion (LONG), round 8's champion (MANY, brain 5), SCRIPTED told each table's flippers, and NONE play twelve FRESH tables
// (k = 401 to 412, 100 balls each, balls 1010001 to 1011200) and round 4's table (balls 1011301 to 1011400), with the limit at 600 seconds
// of play in place of 60, the plunger fixed at 0.5. Nothing else of the simulation moves: this file plays a ball with PinballSimV exactly as
// round 8's brainBall and round 6's playBallV do, with the limit and the step limit as arguments.
//   Q1: seconds of play, LONG against SCRIPTED; Q2: MANY against SCRIPTED. Exact sign tests paired by ball (round 6's, in log space), a tie
//   counted against the claim, alpha 0.01 each, no correction across them. The ties-dropped reading is printed beside the word and is not the
//   word (registered). The same two tests on each ball's seconds capped at 60 (round 10's rule, on THESE balls) are DESCRIBED, not weighed.
//   The command is tools/ship/takePinball11.mjs.
"use strict";
import { createHash } from "node:crypto";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";
import { HOME, makeVariant, scriptedOn, playBallV, PinballSimV } from "../../brain/pinball/pinballVariant.mjs";
import { none } from "../../brain/pinball/pinballPlayers.mjs";
import { LANE_GRACE } from "../../brain/pinball/pinballTable2.mjs";
import { LANE_X, W, R, SUB, ACT_EVERY } from "../../brain/pinball/pinballSim.mjs";
import * as P8 from "./pinball8.mjs";
import * as P10 from "./pinball10.mjs";

export const RESULTS = "brain/pinball11Round.jsonl";
export const LIMIT = 600, CAP = 60, ALIVE_AT = Object.freeze([60, 120, 300, 600]), STRENGTH = P8.STRENGTH, ALPHA = 0.01, SAMPLE = 10;
export const PRIOR8 = P8.RESULTS, PRIOR8_SHA = P10.PRIOR_SHA, PRIOR10 = P10.RESULTS, PRIOR10_SHA = "c242b1a8f8e88b16b8d2d9c63d3975389d9b82ee171f3eef5034e0b41878f19b";
export const BASE10 = P10.BASELINE, BASE10_SHA = "04267c7418d0fe5e5e04d0fda5c38467292d8bc5748624549a76633a13ac5560";
export const AUDIT_TABLES = Object.freeze(Array.from({ length: 12 }, (_, i) => 401 + i)), AUDIT = Object.freeze(Array.from({ length: 1200 }, (_, j) => 1010001 + j)), auditTable = (j) => 401 + Math.floor(j / 100);
export const HOME_BALLS = Object.freeze(Array.from({ length: 100 }, (_, j) => 1011301 + j));
export const PLAYERS = Object.freeze(["LONG", "MANY", "SCRIPTED", "NONE"]), SAMPLED = Object.freeze(["LONG", "MANY", "SCRIPTED"]), GROUPS = 13, NO_CORRECTION = "two tests at alpha 0.01 each, no correction across them";
export const WORDS = Object.freeze({
    Q1: Object.freeze(["WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES", "WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES",
        "WITH THE LIMIT AT 600 SECONDS THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES"]),
    Q2: Object.freeze(["WITH THE LIMIT AT 600 SECONDS THE EARLIER BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES", "WITH THE LIMIT AT 600 SECONDS THE EARLIER BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES",
        "WITH THE LIMIT AT 600 SECONDS THE EARLIER BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES"]),
});
const J = JSON.stringify;
export const simHash = P8.simHash, hashWeights = P8.hashWeights, signTest = P8.signTest, tableHash = P8.tableHash;
export const tableOfK = (k) => (k === 0 ? HOME : makeVariant(k));
export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** The balls of group g (0 to 11 the audit tables in order, 12 home), each as [seed, table k]. */
export const groupBalls = (g) => (g === 12 ? HOME_BALLS.map((s) => [s, 0]) : AUDIT.slice(100 * g, 100 * g + 100).map((s) => [s, 401 + g]));
export const ballSets = () => Array.from({ length: GROUPS }, (_, g) => groupBalls(g)).flat();

/** Round 5's brainBallV (round 8's brainBall on it) with the limit and the step limit as arguments: the first observation the lane's resting one,
 *  the sim built at the first step, then one action step at a time for at most (limit + the lane grace) seconds. At limit 60 it is round 8's ball. */
export function brainBallAt(params, table, seed, limit) {
    const p = new FlightPolicy({ hidden: P8.RECIPE.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(params));
    const maxSteps = (limit + LANE_GRACE) * SUB / ACT_EVERY;
    let obs = [(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0], s = null;
    for (let t = 0; t < maxSteps; t++) {
        if (!s) s = new PinballSimV({ table, seed, strength: STRENGTH, timeLimit: limit });
        const a = p.act(obs); s.tick(a[0] > 0, a[1] > 0); obs = s.observe(); if (s.done) break;
    }
    return { s: seed, seconds: Number(s.play.toFixed(6)), points: s.points, end: s.end, launches: s.launches, strength: STRENGTH };
}
/** One ball by a player on a table at a limit. brain is {weights} for LONG and MANY. */
export function ballAt(player, brain, table, seed, limit) {
    if (player === "LONG" || player === "MANY") return brainBallAt(brain.weights, table, seed, limit);
    const ctl = player === "SCRIPTED" ? scriptedOn(table) : player === "NONE" ? none : null;
    if (!ctl) throw new Error(`pinball11: no player ${player}`);
    return { s: seed, ...playBallV(table, seed, STRENGTH, ctl, { timeLimit: limit }), strength: STRENGTH };
}
/** The first `count` balls of group g by a player at the round's limit, each tagged with its table. */
export function playGroup(player, brain, g, limit = LIMIT, count = 100) {
    const tab = tableOfK(g === 12 ? 0 : 401 + g);
    return groupBalls(g).slice(0, count).map(([s, k]) => ({ k, ...ballAt(player, brain, tab, s, limit) }));
}
/** The ball of a field of round 10's records: its four numbers (the comparison is on these). */
export const core = (b) => ({ seconds: b.seconds, points: b.points, end: b.end, launches: b.launches });

/** The two committed prior records the round needs, and the brains it plays: ctxFrom(read) with read(file) -> Buffer. Refuses a file whose sha is not registered. */
export function ctxFrom(read) {
    const bad = [], need = [[PRIOR8, PRIOR8_SHA], [PRIOR10, PRIOR10_SHA], [BASE10, BASE10_SHA]], got = {};
    for (const [f, sha] of need) { const b = read(f); got[f] = b; if (!b || sha256(b) !== sha) bad.push(`${f} is not the committed file (its sha256 is not the registered one)`); }
    if (bad.length) return { bad };
    const lines8 = got[PRIOR8].toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), lines10 = got[PRIOR10].toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    const r8 = P10.round8Of(lines8), brains = lines10.filter((r) => r.kind === "brain"), ch = brains.length === P10.BRAIN_SEEDS.length ? P10.champion(brains) : null, audit = lines10.find((r) => r.kind === "audit");
    if (!r8) bad.push("round 8's champion is not brain 5");
    if (!ch || !audit || audit.seed !== ch.seed || audit.weightsHash !== ch.weightsHash || hashWeights(ch.weights) !== ch.weightsHash) bad.push("round 10's champion is not the one its records choose, or its weights do not match their hash");
    if (bad.length) return { bad };
    return { bad, r8, many: r8.many, long: { seed: ch.seed, weights: ch.weights, weightsHash: ch.weightsHash }, r10: { audit: audit.balls, base: JSON.parse(got[BASE10].toString("utf8")) } };
}
/** The balls round 10 played that this round plays again: the first SAMPLE of each of its twelve audit tables, as [round 10's ball index, k, seed]. */
export const r10Sample = () => AUDIT_TABLES.flatMap((_, t) => Array.from({ length: SAMPLE }, (__, i) => { const j = 100 * t + i; return [j, P10.auditTable(j), P10.AUDIT[j]]; }));
/** This round's first SAMPLE balls of each audit table, as [index in the audit, k, seed]. */
export const freshSample = () => AUDIT_TABLES.flatMap((_, t) => Array.from({ length: SAMPLE }, (__, i) => { const j = 100 * t + i; return [j, auditTable(j), AUDIT[j]]; }));
/** The round-10 ball a player's sample row is compared with. */
export const r10Ball = (ctx, player, j) => (player === "LONG" ? ctx.r10.audit[j] : ctx.r10.base.players[player][j]);

export function metaOf(ctx, hash = simHash()) { return { kind: "meta", simHash: hash, limit: LIMIT, laneGrace: LANE_GRACE, strength: STRENGTH, longSeed: ctx.long.seed, longHash: ctx.long.weightsHash, manyHash: ctx.many.weightsHash, prior8Sha: PRIOR8_SHA, prior10Sha: PRIOR10_SHA, base10Sha: BASE10_SHA }; }
const brainOf = (ctx, player) => (player === "LONG" ? ctx.long : player === "MANY" ? ctx.many : null);
export const ballsRecord = (ctx, player, g, limit = LIMIT, count = 100) => ({ kind: "balls", player, g, balls: playGroup(player, brainOf(ctx, player), g, limit, count) });
/** A player's sample: round 10's sample balls at limit 60 and at 600, and this round's at limit 60. */
export function sampleRecord(ctx, player, count = 120) {
    const b = brainOf(ctx, player), rows = r10Sample().slice(0, count).map(([j, k, s]) => { const t = tableOfK(k); return { j, k, s, at60: core(ballAt(player, b, t, s, 60)), at600: core(ballAt(player, b, t, s, LIMIT)) }; });
    const fresh = freshSample().slice(0, count).map(([j, k, s]) => ({ j, k, s, at60: core(ballAt(player, b, tableOfK(k), s, 60)) }));
    return { kind: "sample", player, rows, fresh };
}

const sameBalls = (v, g) => Array.isArray(v) && v.length === 100 && J(v.map((b) => [b.s, b.k])) === J(groupBalls(g));
const fin = (x) => Number.isFinite(x);
/** [] when the records are whole. ctx: ctxFrom of the committed files; hash: this simulation's hash. */
export function checkRecords(lines, ctx, hash = simHash()) {
    const bad = [];
    if (!ctx || ctx.bad === undefined || ctx.bad.length) return [...((ctx && ctx.bad) || []), "the prior records are not the committed files"].filter(Boolean);
    const metas = lines.filter((r) => r && r.kind === "meta");
    if (metas.length !== 1 || J(metas[0]) !== J(metaOf(ctx, hash))) bad.push("the meta record is not there once, or it is not this simulation, limit 600, round 10's champion, round 8's champion and the registered priors");
    for (const r of lines) if (!r || !["meta", "balls", "sample"].includes(r.kind)) bad.push("a record of no registered kind");
    const balls = lines.filter((r) => r && r.kind === "balls");
    for (const p of PLAYERS) for (let g = 0; g < GROUPS; g++) {
        const rs = balls.filter((r) => r.player === p && r.g === g), id = `${p} group ${g}`;
        if (rs.length !== 1) { bad.push(`${id} is there ${rs.length} times (once is registered)`); continue; }
        const v = rs[0].balls;
        if (!sameBalls(v, g)) bad.push(`${id} did not play its 100 balls once each on their own table`);
        else if (!v.every((b) => b.strength === STRENGTH)) bad.push(`${id} has a ball not launched at ${STRENGTH}`);
        else if (!v.every((b) => fin(b.seconds) && b.seconds >= 0 && b.seconds <= LIMIT + 1e-6 && fin(b.points) && ["drain", "time", "still"].includes(b.end))) bad.push(`${id} has a ball with seconds outside 0 to ${LIMIT}, or an end the simulation does not have (drain, time, still)`);
    }
    for (const r of balls) if (!PLAYERS.includes(r.player) || !(r.g >= 0 && r.g < GROUPS && Number.isInteger(r.g))) bad.push("a balls record of no registered player or group");
    const mainBall = (p, j) => { const rs = balls.filter((r) => r.player === p && r.g === Math.floor(j / 100)); return rs.length === 1 && rs[0].balls[j % 100]; };
    for (const p of SAMPLED) {
        const rs = lines.filter((r) => r && r.kind === "sample" && r.player === p), id = `${p}'s sample`;
        if (rs.length !== 1) { bad.push(`${id} is there ${rs.length} times (once is registered)`); continue; }
        const s = rs[0], want = r10Sample(), wantF = freshSample();
        if (!Array.isArray(s.rows) || J(s.rows.map((x) => [x.j, x.k, x.s])) !== J(want)) { bad.push(`${id} is not the first ${SAMPLE} balls of each of round 10's twelve audit tables`); continue; }
        if (!Array.isArray(s.fresh) || J(s.fresh.map((x) => [x.j, x.k, x.s])) !== J(wantF)) { bad.push(`${id} is not the first ${SAMPLE} balls of each of this round's twelve audit tables`); continue; }
        for (const x of s.rows) {
            const old = core(r10Ball(ctx, p, x.j)), c = (o) => J(o) === J(old);
            if (!c(x.at60)) bad.push(`${id}: round 10's ball ${x.s} played at limit 60 is not round 10's record to the bit`);
            else if (old.end !== "time" ? !c(x.at600) : !(x.at600.seconds > CAP || (x.at600.end === "time" && x.at600.seconds >= LIMIT - 1e-6))) bad.push(`${id}: round 10's ball ${x.s} at limit 600 is not what the lifted limit allows (a ball that drained is the same; one that reached 60 goes on)`);
        }
        for (const x of s.fresh) { const m = mainBall(p, x.j); if (!m || x.at60.seconds !== Math.min(m.seconds, CAP)) bad.push(`${id}: this round's ball ${x.s} at limit 60 does not have the seconds of the same ball at limit 600, capped at 60`); }
    }
    return [...new Set(bad)];
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b); return { n, mean: v.reduce((a, b) => a + b, 0) / n, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2 }; };
const word = (Wd, t) => Wd[t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2];
const diffs = (a, b, f) => a.map((x, i) => f(x) - f(b[i]));
const sec = (b) => b.seconds, capped = (b) => Math.min(b.seconds, CAP);
const vs = (a, b, f = sec) => signTest(diffs(a, b, f), 0);
const dropped = (a, b, f = sec) => { const d = diffs(a, b, f).filter((x) => x !== 0); return d.length ? signTest(d, 0) : { n: 0, above: 0, below: 0, ties: 0, p: 1 }; };
const aliveAt = (v, T) => v.filter((b) => b.seconds >= T - 1e-9).length;
/** See the header. A failed check leaves the tests null. */
export function reading(lines, ctx, hash) {
    const checks = checkRecords(lines, ctx, hash); if (checks.length) return { checks, tests: null };
    const by = (p) => Array.from({ length: GROUPS }, (_, g) => lines.find((r) => r.kind === "balls" && r.player === p && r.g === g).balls);
    const all = Object.fromEntries(PLAYERS.map((p) => [p, by(p)])), A = Object.fromEntries(PLAYERS.map((p) => [p, all[p].slice(0, 12).flat()])), H = Object.fromEntries(PLAYERS.map((p) => [p, all[p][12]]));
    const test = (x, y, Wd, f) => { const t = vs(x, y, f), d = dropped(x, y, f); return { ...t, word: word(Wd, t), dropped: { ...d, word: word(Wd, d) } }; };
    const desc = Object.fromEntries(PLAYERS.map((p) => [p, { seconds: stats(A[p].map(sec)), points: stats(A[p].map((b) => b.points)), alive: ALIVE_AT.map((T) => aliveAt(A[p], T)) }]));
    const perTable = AUDIT_TABLES.map((k, t) => { const tb = makeVariant(k), sl = (p) => all[p][t];
        return { k, g: tb.g, gap: tb.gap, bumpers: tb.bumpers.length, long: stats(sl("LONG").map(sec)).mean, many: stats(sl("MANY").map(sec)).mean, scripted: stats(sl("SCRIPTED").map(sec)).mean, vsS: vs(sl("LONG"), sl("SCRIPTED")), vsM: vs(sl("MANY"), sl("SCRIPTED")) }; });
    return { checks, longSeed: ctx.long.seed, desc, perTable,
        tests: { Q1: test(A.LONG, A.SCRIPTED, WORDS.Q1), Q2: test(A.MANY, A.SCRIPTED, WORDS.Q2) },
        capped: { Q1: test(A.LONG, A.SCRIPTED, WORDS.Q1, capped), Q2: test(A.MANY, A.SCRIPTED, WORDS.Q2, capped) },
        described: { longVsMany: vs(A.LONG, A.MANY), longVsNone: vs(A.LONG, A.NONE), points: vs(A.LONG, A.SCRIPTED, (b) => b.points), homeLong: stats(H.LONG.map(sec)).mean, homeMany: stats(H.MANY.map(sec)).mean, homeScripted: stats(H.SCRIPTED.map(sec)).mean, homeVsS: vs(H.LONG, H.SCRIPTED), homeMvsS: vs(H.MANY, H.SCRIPTED) } };
}
export function readingLines(Rd) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(3), t3 = (t) => `${t.above} above, ${t.below} below, ${t.ties} equal`;
    if (Rd.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of Rd.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: the priors are the committed files by their sha, LONG is round 10's champion (brain ${Rd.longSeed}) and MANY round 8's brain 5, every audit and home ball once for every player on its own table at the 600-second limit, every launch at 0.5, the lifted limit changes nothing before 60 seconds (120 round-10 balls for each of LONG, MANY and SCRIPTED at limit 60 are round 10's records to the bit; the ones that reached 60 go on), and this round's capped balls are the limit-60 balls`);
    out.push("player     mean s  median s  mean pts   alive at 60   120   300   600 s   (the twelve new tables, 1200 balls)");
    for (const [g, d] of Object.entries(Rd.desc)) out.push(`${g.padEnd(9)}  ${f2(d.seconds.mean).padStart(6)}  ${f2(d.seconds.median).padStart(8)}  ${d.points.mean.toFixed(0).padStart(8)}  ${d.alive.map((a) => String(a).padStart(11)).join(" ")}`);
    out.push("table  slope  gap     bumpers  LONG s  MANY s  SCRIPTED s   LONG against SCRIPTED on seconds   MANY against SCRIPTED on seconds");
    for (const t of Rd.perTable) out.push(`${String(t.k).padStart(5)}  ${f2(t.g)}  ${t.gap.toFixed(3).padStart(6)}  ${String(t.bumpers).padStart(7)}  ${f2(t.long).padStart(6)}  ${f2(t.many).padStart(6)}  ${f2(t.scripted).padStart(10)}   ${t3(t.vsS)}   ${t3(t.vsM)}`);
    const a = Rd.tests.Q1, b = Rd.tests.Q2;
    out.push(`Q1 (seconds of play at the 600-second limit, LONG against SCRIPTED, the same ball, the twelve new tables): ${t3(a)}; exact two-sided p ${e(a.p)}`, `  ${a.word}`);
    out.push(`  the ties-dropped reading (registered beside the word, not the word): ${a.dropped.above} above, ${a.dropped.below} below; p ${e(a.dropped.p)}: ${a.dropped.word}`);
    out.push(`Q2 (seconds of play at the 600-second limit, MANY against SCRIPTED, the same ball, the twelve new tables): ${t3(b)}; exact two-sided p ${e(b.p)}`, `  ${b.word}`);
    out.push(`  the ties-dropped reading (registered beside the word, not the word): ${b.dropped.above} above, ${b.dropped.below} below; p ${e(b.dropped.p)}: ${b.dropped.word}`);
    out.push(`  (${NO_CORRECTION})`);
    const c1 = Rd.capped.Q1, c2 = Rd.capped.Q2;
    out.push(`described, the same two tests on each ball's seconds capped at 60 (round 10's rule, on these balls): Q1 ${t3(c1)}, p ${e(c1.p)}: ${c1.word}; Q2 ${t3(c2)}, p ${e(c2.p)}: ${c2.word}`);
    const d = Rd.described;
    out.push(`described: on seconds, LONG against MANY ${t3(d.longVsMany)}, LONG against NONE ${t3(d.longVsNone)}; on points, LONG against SCRIPTED ${t3(d.points)}; at home (round 4's table, balls 1011301 to 1011400) LONG ${f2(d.homeLong)} s a ball, MANY ${f2(d.homeMany)}, SCRIPTED ${f2(d.homeScripted)}; LONG against SCRIPTED ${t3(d.homeVsS)}, MANY against SCRIPTED ${t3(d.homeMvsS)}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv;
    if (["meta", "read"].includes(cmd) && rest.length === 0) return { cmd };
    if (cmd === "sample" && rest.length === 1 && SAMPLED.includes(rest[0])) return { cmd, player: rest[0] };
    if (cmd === "balls" && rest.length === 2 && PLAYERS.includes(rest[0]) && /^(0|[1-9]|1[0-2])$/.test(rest[1])) return { cmd, player: rest[0], g: Number(rest[1]) };
    if (cmd === "run" && (rest.length === 0 || (rest.length === 2 && rest[0] === "--jobs" && /^[1-9]$/.test(rest[1])))) return { cmd, jobs: rest.length === 2 ? Number(rest[1]) : 4 };
    return null;
}
