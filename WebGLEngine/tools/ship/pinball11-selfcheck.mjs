// WebGLEngine/tools/ship/pinball11-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE OF PINBALL ROUND 11 (brain/PINBALL11_WIP.md): does the 60-second limit hide a difference between the brains and the script? It checks
// the round's numbers, balls and tables (none an earlier round's, none a trainer's), that the two prior records are the committed files by their sha
// and that the brains it plays are round 10's and round 8's champions, that the ball it plays at limit 60 is round 8's and round 6's to the bit and
// that lifting the limit changes no ball that ended before 60 (on round 10's own committed balls, so no ball of THIS round is seen), the tests and the
// ties-dropped reading on records it plants itself, the checks (each broken in turn), and the command. It plays about thirty balls and trains nothing.
//
// SABOTAGES (2026-12-19; a first sweep of 42 on the gate as first written and a second of 44 after the amendment below, the second logged here; each run against this gate alone,
//   then restored by md5; reds in brackets):
//   L1 the limit is 60 [5] | L2 the cap is 100 [3] | L3 the audit table of ball j is 402 + j/100 [2] | L4 the audit seeds start one late [9] | L5 the home
//   balls start one late [3] | L6 the brain's step limit has no lane grace [3] | L7 the brain's sim is built at limit 60 [2] | L8 the brain's launch is
//   0.6 [3] | L9 NONE is the script [1] | L10 the home group plays on table 413 [1] | L11 core drops the end [5] | L12 ctxFrom does not check the sha [2]
//   | L13 round 10's champion is brain 1's first record [4] | L14 round 10's sha is one digit off [4] | L15 five sample balls a table [2] | L16 the
//   round-10 sample takes this round's seeds [2] | L17 a ball that reached 60 may stop there [2] | L18 the fresh ball is not capped [2] | L19 a ball may
//   run to twice the limit [2] | L20 the launch strength is not checked [2] | L21 alpha 0.05 [1] | L22 Q1 reads LONG against MANY [1] | L23 the capped
//   reading is not capped [1] | L24 alive at T needs more than T [1] | L25 the word comes from the ties-dropped reading [2] | L26 the home balls are
//   weighed [4] | L27 balls takes a group 13 [1] | L28 the command prints the score [1] | L29 the command leaves NONE out of the run [1] | L30 a group
//   skips its first ball [3] | L31 the ties-dropped reading keeps the ties [2] | L32 the home group's balls are on table 1 [2] | L33 the meta record says
//   limit 60 [2] | L34 an expectation moved in the registration [1] | L35 ballsRecord plays LONG as MANY [1] | L36 the sample's second ball is at limit 60
//   [1] | L37 the sample's fresh ball is at limit 600 [1] | L38 a group's balls are not checked against their tables [2] | L39 the fresh ball is looked up
//   in group 0 [1] | L40 playGroup's default limit is 60 [1] | L41 ballsRecord's default limit is 60 [1] | L42 the command passes limit 60 [1] | L43
//   'still' is not an allowed end [1] | L44 the sample rule reads drained, not 'did not reach the limit' [0]
//   43 red by name, none skipped, every file md5-identical after. L44 is 0 red and is an EQUIVALENT mutant on the committed data, not a hole: round 10's balls end only 'drain' or 'time', so
//   'drained' and 'did not reach the limit' pick the same balls; the rule is written the second way for any ball that ends 'still'. The first sweep (42 runs, all red) was on the gate before the
//   amendment found at the first read of the results (the end 'still', which my check refused; brain/PINBALL11_WIP.md section 6b). ctxFrom's weights-hash check on round 10's champion is NOT
//   sabotaged (the committed record is consistent, so the check cannot differ on it). One row of section 4 gained a mention of NO_CORRECTION after the first sweep, for definitionGates's census.
// VERDICT SABOTAGE LOG (2026-12-19, after the reading; this gate alone, each restored by md5), rows red in brackets:
//   V1 the results sha is one digit off [1] | V2 the record count is 57 [1] | V3 a reading line changed in the document [1] | V4 Q1 read as LONGER [1] |
//   V5 the ties-dropped Q1 band moved [1] | V6 the replay takes another ball [1] | V7 one ball of the results edited [3] | V8 the note says the run was
//   restarted [1] | V9 the note's after-seeing count moved [1] | V10 a group is played after the marker [1] | V11 the note says the miss was held [1] |
//   V12 a record appended to the results [3]
//   All 12 red by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./pinball11.mjs";
import * as P5 from "./pinball5.mjs";
import * as P6 from "./pinball6.mjs";
import * as P7 from "./pinball7.mjs";
import * as P8 from "./pinball8.mjs";
import * as P9 from "./pinball9.mjs";
import * as P10 from "./pinball10.mjs";
import * as V from "../../brain/pinball/pinballVariant.mjs";
import { none } from "../../brain/pinball/pinballPlayers.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const read = (f) => { try { return fs.readFileSync(path.join(ENG, f)); } catch { return null; } };
const CTX = C.ctxFrom(read);
console.log("pinball11-selfcheck -- pinball round 11 (the 60-second limit lifted to 600): the numbers, the priors, the limit, the tests, the checks, the command\n");

console.log("1. THE ROUND'S NUMBERS, BALLS AND TABLES");
section(() => {
    ok("!! audit balls 1010001-1011200, 100 on each of tables 401-412 in order; home balls 1011301-1011400; the limit 600, the cap 60, the plunger 0.5, alpha 0.01, ten sample balls a table",
        J(C.AUDIT) === J(Array.from({ length: 1200 }, (_, j) => 1010001 + j)) && J(C.AUDIT_TABLES) === J(Array.from({ length: 12 }, (_, i) => 401 + i)) && C.auditTable(0) === 401 && C.auditTable(99) === 401 && C.auditTable(100) === 402 && C.auditTable(1199) === 412 &&
        J(C.HOME_BALLS) === J(Array.from({ length: 100 }, (_, j) => 1011301 + j)) && C.LIMIT === 600 && C.CAP === 60 && C.STRENGTH === 0.5 && C.ALPHA === 0.01 && C.SAMPLE === 10 && J(C.ALIVE_AT) === J([60, 120, 300, 600]) &&
        J(C.PLAYERS) === J(["LONG", "MANY", "SCRIPTED", "NONE"]) && J(C.SAMPLED) === J(["LONG", "MANY", "SCRIPTED"]) && C.GROUPS === 13);
    const bs = C.ballSets();
    ok("ballSets is the 1,300 balls in order, each on its own table (home last, table 0)", bs.length === 1300 && J(bs.slice(0, 2)) === J([[1010001, 401], [1010002, 401]]) && J(bs[1199]) === J([1011200, 412]) && J(bs[1200]) === J([1011301, 0]) && J(bs[1299]) === J([1011400, 0]));
    const mine = [...C.AUDIT, ...C.HOME_BALLS], earlier = [...P5.VALID, ...P5.AUDIT, ...P7.VALID, ...P7.AUDIT, ...[...P6.TABLE_KS, 0].flatMap((k) => P6.ballsOf(k)), ...P8.VALID, ...P8.AUDIT, ...P8.HOME_BALLS, ...P9.VALID, ...P9.AUDIT, ...P9.HOME_BALLS,
        ...P10.VALID, ...P10.AUDIT, ...P10.HOME_BALLS];
    ok("!! NO BALL OF THIS ROUND WAS PLAYED BY ROUNDS 5 TO 10, and every one lies above every seed those rounds used (the largest, round 10's home balls, 993400)", new Set(mine).size === 1300 && mine.every((s) => !new Set(earlier).has(s)) && Math.min(...mine) > Math.max(...earlier) && Math.max(...earlier) === 993400,
        `${Math.min(...mine)} above ${Math.max(...earlier)}`);
    const R = P10.RECIPE, TRAIN = [...Array.from({ length: R.iters * R.trainEps }, (_, i) => 5000 + 104729 * (Math.floor(i / R.trainEps) + 1) + 17 * (i % R.trainEps)), ...Array.from({ length: R.batteryEps }, (_, k) => R.batteryBase + 17 * k)];
    const tabs = new Set([0, ...C.AUDIT_TABLES]), balls = new Set(mine);
    ok("!! THE TRAINERS' BALLS (round 10's recipe walks round 8's first 100 iterations, so its 2,400 fresh and 24 battery balls are every ball either trained on), each on the table of its own seed: none of them an audit or home table or ball",
        TRAIN.length === 2424 && TRAIN.every((s) => !tabs.has(s) && !balls.has(s)), String(TRAIN.filter((s) => s > 1e6 && s < 1.1e6)));
    const A = C.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), OLD = [...[...P6.TABLE_KS, 0].map((k) => C.tableHash(P6.tableOf(k))), ...P8.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), ...P9.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))),
        ...P10.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), ...Array.from({ length: 30 }, (_, i) => C.tableHash(V.makeVariant(301 + i)))];
    ok("!! the twelve audit tables are all different and none is round 4's, 6's, 8's, 9's or 10's (audit 201-236, validation 301-330) or a validation table", new Set(A).size === 12 && A.every((h) => !OLD.includes(h)) && !A.includes(C.tableHash(V.HOME)));
    const words = Object.values(C.WORDS).flat(), note = src("brain/PINBALL11_WIP.md").replace(/\s+/g, " ");
    ok("the words: six, each with the limit named, Q2's the earlier brain's", words.length === 6 && new Set(words).size === 6 && words.every((w) => w.startsWith("WITH THE LIMIT AT 600 SECONDS THE ")) && C.WORDS.Q2.every((w) => w.includes("THE EARLIER BRAIN")) && C.WORDS.Q1.every((w) => !w.includes("EARLIER")));
    ok("the registration says the same: the limit, the tables, the balls, the players, the checks, the tie rule and the ties-dropped reading beside it, the expectations, the files",
        /\*\*600 seconds of play\*\*/.test(note) && /k = 401 to 412\*\*, 100 balls each, seeds \*\*1010001 to 1011200\*\*/.test(note) && /balls 1011301 to 1011400/.test(note) && /\*\*The round's word is the registered test's\.\*\*/.test(note) &&
        /Q1: SHORTER 40, CANNOT 45, LONGER 15\.\*\* Ties-dropped: SHORTER 45, CANNOT 40, LONGER 15\./.test(note) && /Q2: SHORTER 55, CANNOT 40, LONGER 5\.\*\* Ties-dropped: SHORTER 65, CANNOT 30, LONGER 5\./.test(note) &&
        /between 1 and 20 percent of the 1,200/.test(note) && /fewer than 10 percent of the 1,200/.test(note) && /first 10 balls of each of round 10's twelve audit tables \(120 balls\)/.test(note) && /pinball11Round\.jsonl/.test(note) && /takePinball11\.mjs/.test(note) &&
        /\*\*Nothing is trained\*\*/.test(note) && C.WORDS.Q1.every((w, i) => i === 1 ? note.includes("... SHORTER THAN THE SCRIPT ON NEW TABLES") : note.includes("`" + w + "`")));
});

console.log("\n2. THE PRIORS, THE BRAINS AND THE LIMIT");
section(() => {
    ok("!! the prior records are read by their sha256: round 8's results, round 10's results and round 10's baseline are the committed files; the sha constants are the ones the notes record",
        CTX.bad.length === 0 && C.PRIOR8 === "brain/pinball8Round.jsonl" && C.PRIOR10 === "brain/pinball10Round.jsonl" && C.BASE10 === "brain/pinball10Baseline.json" && C.PRIOR8_SHA === P10.PRIOR_SHA && C.sha256(read(C.PRIOR10)) === C.PRIOR10_SHA && C.sha256(read(C.BASE10)) === C.BASE10_SHA &&
        src("brain/PINBALL10_WIP.md").includes(C.PRIOR10_SHA), J(CTX.bad));
    ok("!! LONG is round 10's champion by its own rule (brain 8), MANY round 8's brain 5, and each one's weights hash to its record's hash", CTX.long.seed === 8 && CTX.many.seed === 5 && C.hashWeights(CTX.long.weights) === CTX.long.weightsHash && C.hashWeights(CTX.many.weights) === CTX.many.weightsHash &&
        CTX.long.weightsHash !== CTX.many.weightsHash);
    const cut = C.ctxFrom((f) => (f === C.PRIOR10 ? Buffer.from("x") : read(f)));
    ok("a prior file that is not the committed one is refused by name, and nothing is read from it", cut.bad.length === 1 && cut.bad[0].includes(C.PRIOR10) && cut.long === undefined && C.ctxFrom(() => null).bad.length === 3);
    const t = V.makeVariant(401), w = CTX.many.weights, a = [1010001, 1010002, 1010003].map((s) => C.brainBallAt(w, t, s, 60)), b = [1010001, 1010002, 1010003].map((s) => P8.brainBall(w, t, s));
    ok("!! AT LIMIT 60 THE BRAIN'S BALL IS ROUND 8'S brainBall TO THE BIT (three balls, MANY's weights, table 401), and SCRIPTED's is round 6's playBallV at its default limit", J(a) === J(b) &&
        J([1010001, 1010002].map((s) => C.ballAt("SCRIPTED", null, t, s, 60))) === J([1010001, 1010002].map((s) => ({ s, ...V.playBallV(t, s, 0.5, V.scriptedOn(t)), strength: 0.5 }))));
    // Round 10's own balls (a committed record, so no ball of this round is played): the first three SCRIPTED balls that drained and the first three that reached 60.
    const base = CTX.r10.base.players.SCRIPTED, drained = base.map((b, j) => [b, j]).filter(([b]) => b.end === "drain").slice(0, 3), reached = base.map((b, j) => [b, j]).filter(([b]) => b.end === "time").slice(0, 3);
    const play = (j, lim) => { const k = P10.auditTable(j) || 0, tb = C.tableOfK(base[j].k); return C.core(C.ballAt("SCRIPTED", null, tb, base[j].s, lim)); };
    const dr = drained.map(([b, j]) => [C.core(b), play(j, 60), play(j, 600)]), re = reached.map(([b, j]) => [C.core(b), play(j, 60), play(j, 600)]);
    ok("!! THE LIFTED LIMIT CHANGES NOTHING BEFORE 60: round 10's SCRIPTED balls that drained (three) come out the same at limit 60 and 600, both its record to the bit", drained.length === 3 && dr.every(([r, a60, a600]) => J(r) === J(a60) && J(r) === J(a600)), J(dr.map((x) => x[0].seconds)));
    ok("!! and the ones that reached 60 (three) are round 10's record at limit 60 (60 seconds, end time) and go on at limit 600 (more than 60 seconds)", reached.length === 3 && re.every(([r, a60, a600]) => J(r) === J(a60) && r.seconds === 60 && r.end === "time" && a600.seconds > 60), J(re.map((x) => x[2].seconds)));
    const sh = C.checkRecords([], CTX, "x");
    ok("an empty record set, and one on another simulation, fail the checks", sh.length > 0 && C.checkRecords(planted(() => 30, "z"), CTX, C.simHash()).length > 0);
});

console.log("\n3. THE PLAYERS");
section(() => {
    const t = V.makeVariant(401), g0 = C.playGroup("SCRIPTED", null, 0, 600, 2), g12 = C.playGroup("SCRIPTED", null, 12, 600, 2);
    ok("!! playGroup plays each ball on its own table: SCRIPTED's first two balls of group 0 on table 401 and of group 12 on round 4's table, at limit 600, each tagged with its table",
        J(g0) === J([1010001, 1010002].map((s) => ({ k: 401, s, ...V.playBallV(t, s, 0.5, V.scriptedOn(t), { timeLimit: 600 }), strength: 0.5 }))) && J(g12) === J([1011301, 1011302].map((s) => ({ k: 0, s, ...V.playBallV(V.HOME, s, 0.5, V.scriptedOn(V.HOME), { timeLimit: 600 }), strength: 0.5 }))));
    const gl = C.playGroup("LONG", CTX.long, 5, 600, 2), gm = C.playGroup("MANY", CTX.many, 11, 600, 1), gn = C.playGroup("NONE", null, 3, 600, 3);
    ok("!! LONG and MANY play with their own weights on their own tables, NONE never flips", J(gl) === J([1010501, 1010502].map((s) => ({ k: 406, ...C.brainBallAt(CTX.long.weights, V.makeVariant(406), s, 600) }))) && J(gm) === J([{ k: 412, ...C.brainBallAt(CTX.many.weights, V.makeVariant(412), 1011101, 600) }]) &&
        J(gn) === J([1010301, 1010302, 1010303].map((s) => ({ k: 404, s, ...V.playBallV(V.makeVariant(404), s, 0.5, none, { timeLimit: 600 }), strength: 0.5 }))) && gn.every((b) => b.end === "drain" && b.seconds < 30));
    ok("LONG and MANY are different brains (their balls on the same table and seed are different, over six balls)", J(C.playGroup("LONG", CTX.long, 1, 60, 6).map(C.core)) !== J(C.playGroup("MANY", CTX.many, 1, 60, 6).map(C.core)));
    const sB = C.ballsRecord(CTX, "LONG", 5, 600, 2).balls, mB = C.ballsRecord(CTX, "MANY", 5, 600, 2).balls;
    ok("!! ballsRecord plays LONG with round 10's champion and MANY with round 8's, at limit 600 (two balls of group 5)", J(sB) === J(C.playGroup("LONG", CTX.long, 5, 600, 2)) && J(mB) === J(C.playGroup("MANY", CTX.many, 5, 600, 2)) && J(sB) !== J(mB));
    for (const [name, brain, recs] of [["LONG", CTX.long, CTX.r10.audit], ["MANY", CTX.many, CTX.r10.base.players.MANY]]) {
        // Round 10's own committed balls, so no ball of this round is played: the first two of each end that drained, the first two that reached 60.
        const pick = (end) => recs.map((b, j) => [b, j]).filter(([b, j]) => j < 1200 && b.end === end).slice(0, 2), bp = (j, lim) => C.core(C.brainBallAt(brain.weights, C.tableOfK(recs[j].k), recs[j].s, lim));
        const dr = pick("drain").map(([b, j]) => [C.core(b), bp(j, 60), bp(j, 600)]), re = pick("time").map(([b, j]) => [C.core(b), bp(j, 60), bp(j, 600)]);
        ok(`!! THE LIFTED LIMIT CHANGES NOTHING BEFORE 60 FOR A BRAIN TOO: ${name}'s round-10 balls that drained (two) are their record to the bit at limit 60 and 600, and the two that reached 60 are their record at 60 (60 seconds, end time) and go on at 600`,
            dr.length === 2 && re.length === 2 && dr.every(([r, a, b]) => J(r) === J(a) && J(r) === J(b)) && re.every(([r, a, b]) => J(r) === J(a) && r.seconds === 60 && r.end === "time" && b.seconds > 60));
    }
    const r10s = C.r10Sample(), iR = r10s.findIndex(([j]) => CTX.r10.base.players.SCRIPTED[j].end === "time"), sr = C.sampleRecord(CTX, "SCRIPTED", iR + 1), row = sr.rows[iR], fr = sr.fresh[iR], tf = C.tableOfK(fr.k);
    ok("!! sampleRecord plays round 10's ball at limit 60 and at 600 and this round's ball at limit 60 (SCRIPTED, the first sample ball that reached 60 in round 10): at 60 round 10's record, at 600 on past 60, and the fresh ball the limit-60 ball of the default",
        iR >= 0 && J(row.at60) === J(C.core(CTX.r10.base.players.SCRIPTED[row.j])) && row.at600.seconds > 60 && J(fr.at60) === J(C.core({ ...V.playBallV(tf, fr.s, 0.5, V.scriptedOn(tf)) })), String(iR));
    ok("!! THE COMMAND PLAYS AT THE DEFAULT, AND THE DEFAULT IS 600: playGroup and ballsRecord called without a limit are the same balls as called with 600 (SCRIPTED, two balls of group 0)",
        J(C.playGroup("SCRIPTED", null, 0, undefined, 2)) === J(g0) && J(C.ballsRecord(CTX, "SCRIPTED", 0, undefined, 2)) === J({ kind: "balls", player: "SCRIPTED", g: 0, balls: g0 }));
    ok("ballsRecord is a record of kind balls with the player, the group and the balls; sampleRecord has the round-10 rows and the fresh rows in the registered order",
        (() => { const r = C.ballsRecord(CTX, "NONE", 2, 600, 2), s = C.sampleRecord(CTX, "SCRIPTED", 2); return r.kind === "balls" && r.player === "NONE" && r.g === 2 && r.balls.length === 2 && s.kind === "sample" && s.player === "SCRIPTED" &&
            J(s.rows.map((x) => [x.j, x.k, x.s])) === J(C.r10Sample().slice(0, 2)) && J(s.fresh.map((x) => [x.j, x.k, x.s])) === J(C.freshSample().slice(0, 2)) && C.r10Sample().length === 120 && C.freshSample().length === 120 &&
            J(C.r10Sample()[10]) === J([100, 226, 992101]) && J(C.freshSample()[10]) === J([100, 402, 1010101]); })());
});

console.log("\n4. THE TESTS AND THE CHECKS, ON RECORDS THIS GATE PLANTS");
const HASH = "h".repeat(64);
/** A full record set with seconds f(player, seed): meta, 52 groups, and the three samples as the lifted limit allows them (round 10's balls copied; the ones that reached 60 go on to 75; the fresh balls capped). */
function planted(f, hash = HASH) {
    const second = (p, s) => Math.min(600, f(p, s)), lines = [C.metaOf(CTX, hash)];
    for (const p of C.PLAYERS) for (let g = 0; g < 13; g++) lines.push({ kind: "balls", player: p, g, balls: C.groupBalls(g).map(([s, k]) => ({ k, s, seconds: second(p, s), points: 100, end: second(p, s) >= 600 ? "time" : "drain", launches: 1, strength: 0.5 })) });
    for (const p of C.SAMPLED) lines.push({ kind: "sample", player: p,
        rows: C.r10Sample().map(([j, k, s]) => { const old = C.core(C.r10Ball(CTX, p, j)); return { j, k, s, at60: old, at600: old.end === "drain" ? old : { ...old, seconds: 75, end: "drain" } }; }),
        fresh: C.freshSample().map(([j, k, s]) => ({ j, k, s, at60: { seconds: Math.min(second(p, s), 60), points: 0, end: second(p, s) >= 60 ? "time" : "drain", launches: 1 } })) });
    return lines;
}
const first = (n) => (s) => s < 1010001 + n;
section(() => {
    const Rl = C.reading(planted((p, s) => (p === "LONG" ? (first(700)(s) ? 90 : 60) : 60)), CTX, HASH);
    ok("!! LONG above the script on 700 balls, 500 ties: Q1 LONGER; MANY level with the script: Q2 CANNOT", Rl.checks.length === 0 && Rl.tests.Q1.word === C.WORDS.Q1[0] && Rl.tests.Q1.above === 700 && Rl.tests.Q1.ties === 500 && Rl.tests.Q2.word === C.WORDS.Q2[2] && Rl.tests.Q2.ties === 1200, J(Rl.checks));
    const Rs = C.reading(planted((p, s) => (p === "MANY" ? (first(700)(s) ? 30 : 60) : 60)), CTX, HASH);
    ok("!! MANY below the script on 700: Q2 SHORTER (and Q1, LONG level, CANNOT)", Rs.tests.Q2.word === C.WORDS.Q2[1] && Rs.tests.Q2.below === 700 && Rs.tests.Q1.word === C.WORDS.Q1[2]);
    const f = (p, s) => (p === "LONG" ? (first(300)(s) ? 30 : first(500)(s) ? 90 : 60) : 60), Rt = C.reading(planted(f), CTX, HASH);
    ok("!! THE WORD COUNTS A TIE AGAINST THE CLAIM AND THE TIES-DROPPED READING DOES NOT: 200 above, 300 below, 700 equal is CANNOT, and SHORTER with ties dropped (p below 0.01)",
        Rt.tests.Q1.word === C.WORDS.Q1[2] && Rt.tests.Q1.ties === 700 && Rt.tests.Q1.dropped.word === C.WORDS.Q1[1] && Rt.tests.Q1.dropped.above === 200 && Rt.tests.Q1.dropped.below === 300 && Rt.tests.Q1.dropped.p < 0.01 &&
        Math.abs(Rt.tests.Q1.dropped.p - P6.signTest([...Array(200).fill(1), ...Array(300).fill(-1)], 0).p) < 1e-15, Rt.tests.Q1.dropped.p.toExponential(3));
    const Rc = C.reading(planted((p, s) => (p === "LONG" ? 200 + (s % 7) : p === "SCRIPTED" ? 100 + (s % 5) : 100)), CTX, HASH);
    ok("!! THE CAPPED READING IS ROUND 10'S RULE ON THESE BALLS: with LONG at 200 or more and the script at 100 or so every ball is above at 600 (Q1 LONGER, 1200 above) and every pair is level at the cap (60 against 60: 1200 equal, CANNOT)",
        Rc.tests.Q1.word === C.WORDS.Q1[0] && Rc.tests.Q1.above === 1200 && Rc.capped.Q1.ties === 1200 && Rc.capped.Q1.word === C.WORDS.Q1[2] && Rc.capped.Q2.ties === 1200);
    const Rh = C.reading(planted((p, s) => (p === "LONG" && s >= 1011301 ? 200 : 60)), CTX, HASH);
    ok("!! THE HOME BALLS ARE NOT WEIGHED: LONG above on all 100 home balls only leaves both words CANNOT, and the home line says 100 above", Rh.tests.Q1.word === C.WORDS.Q1[2] && Rh.tests.Q1.ties === 1200 && Rh.described.homeVsS.above === 100 && Rh.described.homeLong === 200);
    const Ra = C.reading(planted((p, s) => (p === "SCRIPTED" ? [30, 90, 200, 450, 600][s % 5] : 60)), CTX, HASH);
    ok("the described rows: balls alive at 60, 120, 300 and 600 seconds for the script (seconds at least T), the player means and medians, twelve tables in order, LONG against NONE and LONG against MANY",
        J(Ra.desc.SCRIPTED.alive) === J([960, 720, 480, 240]) && Math.abs(Ra.desc.SCRIPTED.seconds.mean - 274) < 1e-9 && Ra.desc.LONG.seconds.median === 60 && J(Ra.perTable.map((t) => t.k)) === J(C.AUDIT_TABLES) && Ra.perTable[0].vsS.n === 100 &&
        Ra.described.longVsNone.ties === 1200 && Ra.described.longVsMany.ties === 1200, J(Ra.desc.SCRIPTED.alive));
    const G = () => structuredClone(planted((p, s) => 60 + (s % 50))), X = (fn) => { const x = G(); fn(x); return x; };
    const bl = (x, p, g) => x.find((r) => r.kind === "balls" && r.player === p && r.g === g), sm = (x, p) => x.find((r) => r.kind === "sample" && r.player === p);
    const drainedRow = (x, p) => sm(x, p).rows.find((r) => r.at60.end === "drain"), reachedRow = (x, p) => sm(x, p).rows.find((r) => r.at60.end === "time");
    const broke = [
        ["the meta record missing", X((x) => x.splice(0, 1))], ["the meta record on another limit", X((x) => { x[0] = { ...x[0], limit: 60 }; })], ["the meta record on another simulation", X((x) => { x[0] = { ...x[0], simHash: "x" }; })],
        ["the meta record on another champion", X((x) => { x[0] = { ...x[0], longHash: "0" }; })], ["a group missing", X((x) => x.splice(x.indexOf(bl(x, "MANY", 4)), 1))], ["a group twice", X((x) => x.push(structuredClone(bl(x, "NONE", 12))))],
        ["a ball on another table", X((x) => { bl(x, "LONG", 3).balls[7] = { ...bl(x, "LONG", 3).balls[7], k: 401 }; })], ["a ball played twice", X((x) => { const b = bl(x, "SCRIPTED", 6).balls; b[9] = { ...b[8] }; })],
        ["a ball at full strength", X((x) => { bl(x, "MANY", 0).balls[4].strength = 1; })], ["a ball over the limit", X((x) => { bl(x, "NONE", 2).balls[1].seconds = 601; })], ["a ball with an end the simulation does not have", X((x) => { bl(x, "NONE", 2).balls[1].end = "stuck"; })],
        ["a ball of NaN seconds", X((x) => { bl(x, "LONG", 12).balls[0].seconds = NaN; })], ["a group of 99 balls", X((x) => { bl(x, "LONG", 1).balls.pop(); })], ["a record of no registered kind", X((x) => x.push({ kind: "header" }))],
        ["a balls record of a player that is not registered", X((x) => x.push({ kind: "balls", player: "RANDOM", g: 0, balls: [] }))], ["a sample missing", X((x) => x.splice(x.indexOf(sm(x, "MANY")), 1))],
        ["a sample twice", X((x) => x.push(structuredClone(sm(x, "LONG"))))], ["a sample on other balls", X((x) => { sm(x, "SCRIPTED").rows[5].s += 1; })], ["a sample of nine balls a table", X((x) => { sm(x, "LONG").fresh.pop(); })],
        ["a round-10 ball at limit 60 that is not round 10's record", X((x) => { drainedRow(x, "LONG").at60.seconds += 0.1; })], ["a ball that drained at 60 and is different at 600", X((x) => { drainedRow(x, "MANY").at600.points += 100; })],
        ["a ball that reached 60 and stops at 60", X((x) => { const r = reachedRow(x, "SCRIPTED"); r.at600 = { ...r.at600, seconds: 60, end: "time" }; })],
        ["a fresh ball at limit 60 that is not the capped one", X((x) => { sm(x, "SCRIPTED").fresh[3].at60.seconds -= 1; })]];
    ok("!! checkRecords: nothing on the planted good set; something on every broken one (23), on another simulation, and on prior records that are not the committed files", C.checkRecords(G(), CTX, HASH).length === 0 && bl(G(), "LONG", 0) && broke.length === 23 &&
        broke.every(([, L]) => C.checkRecords(L, CTX, HASH).length > 0) && C.checkRecords(G(), CTX, "y").length > 0 && C.checkRecords(G(), cutCtx(), HASH).length > 0 && C.checkRecords(G(), null, HASH).length > 0, J(broke.filter(([, L]) => !C.checkRecords(L, CTX, HASH).length).map(([n]) => n)));
    ok("!! THE SIMULATION'S THIRD END IS LEGAL: a ball that lay still outside the lane for 5 seconds ends 'still' (found at the first read, when four balls of the 5,200 ended so and the check I had written refused them), and a ball of 0 seconds or of exactly 600 is inside the bound",
        C.checkRecords(X((x) => { const b = bl(x, "SCRIPTED", 4).balls; b[57] = { ...b[57], end: "still", seconds: 322.35625 }; b[58] = { ...b[58], seconds: 600, end: "time" }; b[59] = { ...b[59], seconds: 0, end: "drain" }; }), CTX, HASH).length === 0);
    ok("!! the planted set has both kinds of round-10 ball in every sample (one that drained, one that reached 60), so the lifted-limit checks are not vacuous", C.SAMPLED.every((p) => drainedRow(G(), p) && reachedRow(G(), p)));
    ok("!! a broken record set is refused by name and nothing is weighed", broke.every(([, L]) => { const r = C.reading(L, CTX, HASH); return r.tests === null && C.readingLines(r)[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:"; }));
    const L = C.readingLines(Rt);
    ok("readingLines prints the checks, four players, twelve tables, both tests with their words and ties-dropped readings, the no-correction line, the capped line, the described line",
        L.length === 1 + 1 + 4 + 1 + 12 + 6 + 1 + 1 + 1 && /^LONG  /.test(L[2]) && /^NONE  /.test(L[5]) && L[20] === "  " + C.WORDS.Q1[2] && L[25] === "  (" + C.NO_CORRECTION + ")" && C.NO_CORRECTION === "two tests at alpha 0.01 each, no correction across them" && /^described, the same two tests on each ball's seconds capped at 60/.test(L[26]) &&
        /^  the ties-dropped reading \(registered beside the word, not the word\): 200 above, 300 below; p .*: WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES$/.test(L[21]) && /^described: on seconds, LONG against MANY /.test(L[27]), J(L.slice(19, 22)));
    function cutCtx() { return C.ctxFrom((f) => (f === C.BASE10 ? Buffer.from("x") : read(f))); }
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, meta, sample PLAYER for the three sampled players, balls PLAYER G for a registered player and a group 0 to 12 -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["run", "--jobs", "2"])) === J({ cmd: "run", jobs: 2 }) && J(C.parseArgs(["read"])) === J({ cmd: "read" }) && J(C.parseArgs(["meta"])) === J({ cmd: "meta" }) && J(C.parseArgs(["sample", "MANY"])) === J({ cmd: "sample", player: "MANY" }) &&
        J(C.parseArgs(["balls", "NONE", "12"])) === J({ cmd: "balls", player: "NONE", g: 12 }) && J(C.parseArgs(["balls", "LONG", "0"])) === J({ cmd: "balls", player: "LONG", g: 0 }) &&
        [["balls", "LONG", "13"], ["balls", "LONG", "03"], ["balls", "RANDOM", "1"], ["sample", "NONE"], ["baseline"], ["brain", "3"], ["run", "--jobs", "0"], ["read", "x"], []].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takePinball11.mjs");
    ok("!! the command is this round's: the priors read by sha, a meta record once, three samples, 52 groups, no score printed, nothing trained, no other round's library", /import \* as P from "\.\/pinball11\.mjs"/.test(c) && /P\.ctxFrom\(/.test(c) && /todo\.push\(\["meta"\]\)/.test(c) &&
        /for \(const p of P\.SAMPLED\)/.test(c) && /P\.ballsRecord\(ctxOfFiles\(\), args\.player, args\.g\)\) \+/.test(c) && /P\.sampleRecord\(ctxOfFiles\(\), args\.player\)\) \+/.test(c) && /for \(const p of P\.PLAYERS\) for \(let g = 0; g < P\.GROUPS; g\+\+\)/.test(c) && /no score is printed/.test(c) && !/trainBrain|trainDockES/.test(c) && !/pinball(?!11)\d+\.mjs/.test(c));
    const lib = src("tools/ship/pinball11.mjs");
    ok("!! the library trains nothing and edits no simulation file: it imports the sim and the variant tables and writes nothing", !/trainDockES|trainBrain|writeFile|appendFile/.test(lib) && /from "\.\/pinball8\.mjs"/.test(lib) && /from "\.\/pinball10\.mjs"/.test(lib));
    const me = src("tools/ship/pinball11-selfcheck.mjs"), plays = (me.match(/C\.(ballsRecord|sampleRecord|playGroup)\(/g) || []).length;
    ok("!! THIS GATE READS NO RECORD OF THE ROUND'S AND STARTS NO PROCESS: it reads the prior rounds' committed files and plants its own", !/path\.join\(ENG, C\.RESULTS\)|src\(C\.RESULTS\)|readFileSync\(path\.join\(ENG, "brain\/pinball11/.test(me) && !new RegExp("child" + "_process|spa" + "wn\\(").test(me) && plays > 0);
});

// === THE VERDICT (brain/PINBALL11_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 75fa41765 before it was read, and is read here from the file; three of its balls played again)");
section(() => {
    const bytes = read(C.RESULTS), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines, CTX);
    ok("!! the results file is the one the run wrote: 56 records (meta, 3 samples, 52 groups of 100), sha256 344d33fa0063...", lines.length === 56 && lines.filter((r) => r.kind === "meta").length === 1 && lines.filter((r) => r.kind === "sample").length === 3 &&
        lines.filter((r) => r.kind === "balls").length === 52 && C.sha256(bytes) === "344d33fa0063a3efe5a3b35482b8b340c37e5bd5388bcb2a090f667b9f8b5821");
    const doc = src("brain/PINBALL11_WIP.md"), sec = doc.slice(doc.indexOf("## 7. The result")), block = sec.split("**The reading, verbatim:**")[1].split("**Against the expectations.**")[0].split("\n").filter((l) => l.startsWith("    ")).map((l) => l.slice(4));
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once: all 28 lines equal the document's verbatim block", R.checks.length === 0 && block.length === 28 && J(C.readingLines(R)) === J(block), `${block.length} lines`);
    ok("!! *** Q1 WITH THE LIMIT AT 600 SECONDS THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES (509 to 619, 72 equal, p 0.29) ***", R.tests.Q1.word === C.WORDS.Q1[2] && R.tests.Q1.above === 509 && R.tests.Q1.below === 619 && R.tests.Q1.ties === 72 && R.tests.Q1.p > 0.28 && R.tests.Q1.p < 0.29, String(R.tests.Q1.p));
    ok("!! *** Q2 WITH THE LIMIT AT 600 SECONDS THE EARLIER BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES (491 to 638, 71 equal, p 0.030: above alpha 0.01) ***", R.tests.Q2.word === C.WORDS.Q2[2] && R.tests.Q2.above === 491 && R.tests.Q2.below === 638 && R.tests.Q2.ties === 71 && R.tests.Q2.p > 0.03 && R.tests.Q2.p < 0.031, String(R.tests.Q2.p));
    ok("!! the ties-dropped readings, registered beside the words and not the words: both SHORTER, Q1 at p 1.2e-3, Q2 at p 1.4e-5", R.tests.Q1.dropped.word === C.WORDS.Q1[1] && R.tests.Q2.dropped.word === C.WORDS.Q2[1] && R.tests.Q1.dropped.p > 1.1e-3 && R.tests.Q1.dropped.p < 1.2e-3 &&
        R.tests.Q2.dropped.p > 1.3e-5 && R.tests.Q2.dropped.p < 1.4e-5, `${R.tests.Q1.dropped.p} ${R.tests.Q2.dropped.p}`);
    ok("!! the capped readings on these balls, described: both CANNOT (322 to 422 with 456 equal; 321 to 419 with 460 equal), and the script's balls alive at 60, 120, 300 and 600 seconds are 666, 423, 146 and 28 of 1,200", R.capped.Q1.word === C.WORDS.Q1[2] && R.capped.Q1.above === 322 && R.capped.Q1.below === 422 && R.capped.Q1.ties === 456 &&
        R.capped.Q2.word === C.WORDS.Q2[2] && R.capped.Q2.above === 321 && R.capped.Q2.below === 419 && R.capped.Q2.ties === 460 && J(R.desc.SCRIPTED.alive) === J([666, 423, 146, 28]) && J(R.desc.LONG.alive) === J([586, 358, 133, 24]) && J(R.desc.MANY.alive) === J([591, 360, 103, 14]));
    const by = (p, g) => lines.find((r) => r.kind === "balls" && r.player === p && r.g === g).balls, again = [["LONG", CTX.long, 0, 0], ["SCRIPTED", null, 6, 50], ["MANY", CTX.many, 11, 99]].map(([p, br, g, i]) => { const b = by(p, g)[i];
        return [b, { k: b.k, ...C.ballAt(p, br, C.tableOfK(b.k), b.s, 600) }]; });
    ok("!! PLAYED AGAIN AFTER THE READING (chosen by position, not by score: LONG's first ball of group 0, SCRIPTED's 51st of group 6, MANY's last audit ball): the balls come out as their records to the bit",
        again.length === 3 && again.every(([a, b]) => J(a) === J(b)) && again[0][0].s === 1010001 && again[1][0].s === 1010651 && again[2][0].s === 1011200, J(again.map(([a]) => a.s)));
    const flat = doc.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commits, the run, the ties-dropped readings, the after-seeing part, every expectation against what came, and the miss",
        res.includes(`\`${R.tests.Q1.word}\``) && res.includes(`\`${R.tests.Q2.word}\``) && /results 75fa41765/.test(res) && /\(`5f216e42f`\)/.test(res) && /One pass of 2\.2 minutes at four jobs, no restart/.test(res) && /\*\*Q2 `WITH THE LIMIT AT 600 SECONDS THE EARLIER BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES` missed my most likely word\.\*\*/.test(res) &&
        /\*\*Not tested, after seeing the reading/.test(res) && /\*\*The cap did not hide the script's lead\.\*\*/.test(res) && /LONG lasted longer in 187 and the script in 197/.test(res) && /28 of 1,200 \(2\.3 percent\)/.test(res) && /\*\*What it means\.\*\*/.test(res));
    const post = src("tools/ship/pinball11-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing, plays no group and no sample, and starts no process: it plays three balls again", !/C\.(ballsRecord|sampleRecord|playGroup)\(/.test(post) && (post.match(/C\.ballAt\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\npinball11-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
