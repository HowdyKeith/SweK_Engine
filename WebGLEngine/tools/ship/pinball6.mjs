// WebGLEngine/tools/ship/pinball6.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// PINBALL ROUND 6 (brain/PINBALL6_WIP.md): does round 5's TIME brain carry over to tables it was never trained on? Twelve variants of round 4's
// table (brain/pinball/pinballVariant.mjs makeVariant(1..12)): BRAIN (round 5's TIME champion, untrained here), SCRIPTED told each table's
// flippers, and NONE, on 100 balls of each table, plus a home control on round 4's table. Nothing is trained.
//   Q1: seconds of play, BRAIN against SCRIPTED over the 1,200 new-table balls; Q2: BRAIN against NONE. Exact sign tests paired by ball, ties
//   counted against the claim, alpha 0.01 each, no correction across them. The command is tools/ship/takePinball6.mjs.
"use strict";
import { createHash } from "node:crypto";
import { HOME, makeVariant, playBallV, brainBallV, scriptedOn } from "../../brain/pinball/pinballVariant.mjs";
import { none } from "../../brain/pinball/pinballPlayers.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";
import * as P5 from "./pinball5.mjs";

export const RESULTS = "brain/pinball6Round.jsonl", PRIOR = P5.RESULTS, PRIOR_SHA = "ebfc69d5e1325c7aa5473ac946cf5dd5e187d03ce5e09247e59348667ef9e13a";
export const TABLE_KS = Object.freeze(Array.from({ length: 12 }, (_, i) => i + 1));
const PER_TABLE = 100;
export const BASE = 960000;
export const ballsOf = (k) => Object.freeze(Array.from({ length: PER_TABLE }, (_, j) => k === 0 ? 961201 + j : BASE + PER_TABLE * (k - 1) + j + 1));
export const PLAYERS = Object.freeze(["BRAIN", "SCRIPTED", "NONE"]), STRENGTH = P5.STRENGTH, ALPHA = 0.01, BRAIN_SEED = 1;
export const NO_CORRECTION = "two tests at alpha 0.01 each, no correction across them";
export const WORDS = Object.freeze({
    Q1: Object.freeze(["ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT", "ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT", "ON NEW TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME"]),
    Q2: Object.freeze(["ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN NOT FLIPPING", "ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN NOT FLIPPING", "ON NEW TABLES THE BRAIN CANNOT BE TOLD APART FROM NOT FLIPPING ON TIME"]),
});
const J = JSON.stringify;
export const tableOf = (k) => (k === 0 ? HOME : makeVariant(k));
/** A table spec's hash (its slope, gap, walls, flippers and bumpers). */
export const tableHash = (t) => createHash("sha256").update(J({ g: t.g, gap: t.gap, walls: t.walls, flippers: t.flippers, bumpers: t.bumpers })).digest("hex");

/** Round 5's TIME champion from its committed records (lines), or null if it is not brain 1 as round 5's reading chose. */
export function brainOf(lines5) {
    const brains = lines5.filter((r) => r.kind === "brain"), ch = P5.champion(brains, "TIME");
    return ch && ch.seed === BRAIN_SEED ? { seed: ch.seed, weights: ch.weights, weightsHash: ch.weightsHash } : null;
}
/** One player's balls on table k. */
export function playTable(k, player, brain) {
    const t = tableOf(k);
    if (player === "BRAIN") {
        const p = new FlightPolicy({ hidden: P5.RECIPE.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(brain.weights));
        return ballsOf(k).map((s) => ({ s, ...brainBallV(t, s, STRENGTH, (o) => p.act(o), P5.RECIPE.maxSteps) }));
    }
    const ctl = player === "SCRIPTED" ? scriptedOn(t) : player === "NONE" ? none : null;
    if (!ctl) throw new Error(`pinball6: no player ${player}`);
    return ballsOf(k).map((s) => ({ s, ...playBallV(t, s, STRENGTH, ctl) }));
}
/** Every record of the round: the tables first, then each player on each table (home last). */
export function runRound(brain) {
    const out = [{ kind: "tables", prior: PRIOR, priorSha: PRIOR_SHA, brainSeed: brain.seed, brainHash: brain.weightsHash, tables: [...TABLE_KS, 0].map((k) => { const t = tableOf(k); return { k, g: t.g, gap: t.gap, bumpers: t.bumpers, hash: tableHash(t) }; }) }];
    for (const k of [...TABLE_KS, 0]) for (const p of PLAYERS) out.push({ kind: "play", k, player: p, tableHash: tableHash(tableOf(k)), strength: STRENGTH, balls: playTable(k, p, brain) });
    return out;
}

/** [] when the records are whole. brain: round 5's champion as brainOf gives it from the committed file (null if that file is not the one). */
export function checkRecords(lines, brain) {
    const bad = [];
    if (!brain) bad.push("round 5's records are not the committed file, or its TIME champion is not brain 1");
    const head = lines.filter((r) => r && r.kind === "tables");
    if (head.length !== 1) bad.push("the tables record is not there once");
    else {
        const h = head[0];
        if (h.prior !== PRIOR || h.priorSha !== PRIOR_SHA || !brain || h.brainSeed !== brain.seed || h.brainHash !== brain.weightsHash) bad.push("the tables record does not name round 5's committed TIME champion");
        if (!Array.isArray(h.tables) || J(h.tables.map((t) => t.k)) !== J([...TABLE_KS, 0]) || !h.tables.every((t) => t.hash === tableHash(tableOf(t.k)))) bad.push("the tables are not the twelve the rule draws and round 4's");
    }
    for (const r of lines) if (!r || !["tables", "play"].includes(r.kind)) bad.push("a record of no registered kind");
    for (const k of [...TABLE_KS, 0]) for (const p of PLAYERS) {
        const rs = lines.filter((r) => r && r.kind === "play" && r.k === k && r.player === p), id = `${p} on table ${k}`;
        if (rs.length !== 1) { bad.push(`${id} is there ${rs.length} times (once is registered)`); continue; }
        const r = rs[0];
        if (r.tableHash !== tableHash(tableOf(k))) bad.push(`${id} was not played on that table`);
        if (r.strength !== STRENGTH || !Array.isArray(r.balls) || J(r.balls.map((b) => b.s)) !== J(ballsOf(k))) bad.push(`${id} did not play every ball of the table once at ${STRENGTH}`);
        else if (!r.balls.every((b) => Number.isFinite(b.seconds) && Number.isFinite(b.points))) bad.push(`${id} has a ball without its seconds and points`);
    }
    return bad;
}

/** The exact two-sided sign test of voxelHome.signTest (ties kept in n, so counted against the claim), computed in log space: voxelHome's
 *  version forms 2^n and the binomial coefficients directly and returns NaN from n = 1024 up, and Q1 and Q2 weigh 1,200 balls. The gate checks
 *  the two agree wherever voxelHome's is finite. */
export function signTest(values, ref) {
    if (!Array.isArray(values) || values.length < 1 || !values.every(Number.isFinite) || !Number.isFinite(ref)) throw new Error("pinball6.signTest: finite values against a finite reference");
    const n = values.length, above = values.filter((v) => v > ref).length, below = values.filter((v) => v < ref).length, k = Math.max(above, below);
    let lc = 0, mx = -Infinity; const terms = [];
    for (let i = 0; i <= n; i++) { if (i >= k) { terms.push(lc); if (lc > mx) mx = lc; } lc += Math.log(n - i) - Math.log(i + 1); }
    const logTail = mx + Math.log(terms.reduce((a, t) => a + Math.exp(t - mx), 0));
    return { n, above, below, ties: n - above - below, p: Math.min(1, 2 * Math.exp(logTail - n * Math.LN2)) };
}
const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b); return { n, mean: v.reduce((a, b) => a + b, 0) / n, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2 }; };
const word = (W, t) => W[t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2];
const vs = (a, b, key) => signTest(a.map((x, i) => x[key] - b[i][key]), 0);
/** See the header. A failed check leaves the tests null. */
export function reading(lines, brain) {
    const checks = checkRecords(lines, brain); if (checks.length) return { checks, tests: null };
    const ballsBy = (k, p) => lines.find((r) => r.kind === "play" && r.k === k && r.player === p).balls;
    const all = (p) => TABLE_KS.flatMap((k) => ballsBy(k, p)), B = all("BRAIN"), S = all("SCRIPTED"), N = all("NONE");
    const q1 = vs(B, S, "seconds"), q2 = vs(B, N, "seconds"), d = (v) => ({ seconds: stats(v.map((b) => b.seconds)), points: stats(v.map((b) => b.points)), alive: v.filter((b) => b.end === "time").length });
    const head = lines.find((r) => r.kind === "tables");
    const perTable = [...TABLE_KS, 0].map((k) => { const b = ballsBy(k, "BRAIN"), s = ballsBy(k, "SCRIPTED"), n = ballsBy(k, "NONE"), t = head.tables.find((x) => x.k === k);
        return { k, g: t.g, gap: t.gap, bumpers: t.bumpers.length, brain: stats(b.map((x) => x.seconds)).mean, script: stats(s.map((x) => x.seconds)).mean, none: stats(n.map((x) => x.seconds)).mean, vsScript: vs(b, s, "seconds") }; });
    return { checks, desc: { BRAIN: d(B), SCRIPTED: d(S), NONE: d(N) }, perTable, tests: { Q1: { ...q1, word: word(WORDS.Q1, q1) }, Q2: { ...q2, word: word(WORDS.Q2, q2) } },
        described: { points: vs(B, S, "points"), home: vs(ballsBy(0, "BRAIN"), ballsBy(0, "SCRIPTED"), "seconds") } };
}
export function readingLines(R) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(3), t3 = (t) => `${t.above} above, ${t.below} below, ${t.ties} equal`;
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: round 5's committed TIME champion (brain 1); the twelve tables the rule draws and round 4's; every ball once for every player on its own table at 0.5");
    out.push("player     mean s  median s  mean pts  median pts  alive at 60 s   (the twelve new tables, 1200 balls)");
    for (const [g, x] of Object.entries(R.desc)) out.push(`${g.padEnd(9)}  ${f2(x.seconds.mean).padStart(6)}  ${f2(x.seconds.median).padStart(8)}  ${x.points.mean.toFixed(0).padStart(8)}  ${String(x.points.median).padStart(10)}  ${String(x.alive).padStart(13)}`);
    out.push("table  slope  gap     bumpers  BRAIN s  SCRIPTED s  NONE s   BRAIN against SCRIPTED on seconds");
    for (const t of R.perTable) out.push(`${String(t.k === 0 ? "home" : t.k).padStart(5)}  ${f2(t.g).padStart(5)}  ${t.gap.toFixed(3).padStart(6)}  ${String(t.bumpers).padStart(7)}  ${f2(t.brain).padStart(7)}  ${f2(t.script).padStart(10)}  ${f2(t.none).padStart(6)}   ${t3(t.vsScript)}`);
    const a = R.tests.Q1, b = R.tests.Q2;
    out.push(`Q1 (seconds of play, BRAIN against SCRIPTED, the same ball, the twelve new tables): ${t3(a)}; exact two-sided p ${e(a.p)}`, `  ${a.word}`);
    out.push(`Q2 (seconds of play, BRAIN against NONE, the same ball, the twelve new tables): ${t3(b)}; exact two-sided p ${e(b.p)}`, `  ${b.word}`);
    out.push(`  (${NO_CORRECTION})`);
    out.push(`described: on points, BRAIN against SCRIPTED on the new tables ${t3(R.described.points)}; at home (round 4's table, balls 961201 to 961300) on seconds ${t3(R.described.home)}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    if (argv.length === 1 && ["run", "read"].includes(argv[0])) return { cmd: argv[0] };
    return null;
}
