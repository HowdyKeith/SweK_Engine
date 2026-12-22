// WebGLEngine/tools/ship/pinball10-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE OF PINBALL ROUND 10 (brain/PINBALL10_WIP.md): does a brain trained three times as long play unseen tables better? It checks the
// round's numbers, balls and tables (none an earlier round's, none a training ball's table), the recipe (round 8's with 300 iterations, nothing
// else changed), that a longer training's best point over its first iterations is the shorter training's brain to the bit and that reading it
// changes nothing, a training of a few iterations, the tests and the ties-dropped reading on records it plants itself, and the command. It trains
// nothing at the round's recipe and reads no record of the round's above the verdict's marker.
//
// SABOTAGES (2026-12-17, before the baseline; each run, then restored by hash; reds in brackets):
//   Z1 200 iterations [2] | Z2 the early point at 99 [4] | Z3 the early point the walk's last by 100, not its best [0 at first: on the gate's short
//   trainings the best by 2 was also the last point by 2; the check now takes the point by 3 on seeds 3 and 6, whose best is at 1; 2] |
//   Z4 the audit on round 9's tables [2] | Z5 round 9's audit balls [7] | Z6 Q1 against the script [1] | Z7 the word from the ties-dropped reading [2] |
//   Z8 the home balls weighed [1] | Z9 alpha 0.05 [1] | Z10 the baseline's MANY unchecked [1] | Z11 the early point unchecked against round 8 [2] |
//   Z12 the command trains without the baseline [1] | Z13 an expectation moved [1] | Z14 another battery [1] | Z15 round 9's validation tables [1] |
//   Z16 the champion the worst brain [2] | Z17 round 8's champion taken as brain 1 [2]. All 17 red.
// VERDICT SABOTAGE LOG (2026-12-17, after the reading; byte-safe runner, this gate alone), rows red: V1 the sha off by a digit [1] | V2 the record count 9 [1] | V3 a reading line
//   changed [1] | V4 Q1 read as LONGER [1] | V5 the ties-dropped Q2 band moved [1] | V6 replayed with brain 5 as the champion [1] | V7 one ball of the results edited [2] | V8 the note
//   says the run was restarted [1] | V9 the note's described line moved [1] | V10 the row says 384 above [1] | V11 an audit after the marker [1]. All 11 red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./pinball10.mjs";
import * as P5 from "./pinball5.mjs";
import * as P6 from "./pinball6.mjs";
import * as P7 from "./pinball7.mjs";
import * as P8 from "./pinball8.mjs";
import * as P9 from "./pinball9.mjs";
import * as V from "../../brain/pinball/pinballVariant.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TINY = Object.freeze({ ...C.RECIPE, iters: 4, pop: 4, trainEps: 1, batteryEps: 2 }), SHORT = Object.freeze({ ...P8.RECIPE, iters: 3, pop: 4, trainEps: 1, batteryEps: 2 });
const R8 = C.round8Of(src(P8.RESULTS).split("\n").filter(Boolean).map((l) => JSON.parse(l)));
/** Every ball seed the trainer plays at the round's recipe: its fresh balls (5000 + 104729 (it + 1) + 17 k) and its battery (750000 + 17 k). */
const TRAIN_SEEDS = [...Array.from({ length: C.RECIPE.iters * C.RECIPE.trainEps }, (_, i) => 5000 + 104729 * (Math.floor(i / C.RECIPE.trainEps) + 1) + 17 * (i % C.RECIPE.trainEps)),
    ...Array.from({ length: C.RECIPE.batteryEps }, (_, k) => C.RECIPE.batteryBase + 17 * k)];
console.log("pinball10-selfcheck -- pinball round 10 (trained three times as long): the numbers, the recipe, the early point, a training, the tests, the command\n");

console.log("1. THE ROUND'S NUMBERS, BALLS AND TABLES");
section(() => {
    ok("!! validation balls 870001-870100 on tables 321-330 in turn; audit balls 992001-993200, 100 on each of tables 225-236 in order; home balls 993301-993400; the plunger 0.5, alpha 0.01",
        J(C.VALID) === J(Array.from({ length: 100 }, (_, i) => 870001 + i)) && C.validTable(0) === 321 && C.validTable(9) === 330 && C.validTable(10) === 321 &&
        J(C.AUDIT) === J(Array.from({ length: 1200 }, (_, j) => 992001 + j)) && J(C.AUDIT_TABLES) === J(Array.from({ length: 12 }, (_, i) => 225 + i)) && C.auditTable(0) === 225 && C.auditTable(99) === 225 && C.auditTable(100) === 226 && C.auditTable(1199) === 236 &&
        J(C.HOME_BALLS) === J(Array.from({ length: 100 }, (_, j) => 993301 + j)) && C.STRENGTH === 0.5 && C.ALPHA === 0.01 && J(C.BASE_PLAYERS) === J(["MANY", "SCRIPTED", "NONE"]));
    ok("!! ROUND 8'S RECIPE WITH 300 ITERATIONS AND NOTHING ELSE CHANGED (battery 750000); the early point at 100; eight brains", J({ ...C.RECIPE, iters: 100 }) === J(P8.RECIPE) &&
        J(C.RECIPE) === J({ iters: 300, pop: 48, sigma: 0.1, lr: 0.05, trainEps: 8, freshEpisodes: true, batteryEps: 24, batteryBase: 750000, hidden: [16, 16], maxSteps: 4200 }) && C.EARLY === 100 && J(C.BRAIN_SEEDS) === J([1, 2, 3, 4, 5, 6, 7, 8]));
    const mine = [...C.VALID, ...C.AUDIT, ...C.HOME_BALLS], earlier = new Set([...P5.VALID, ...P5.AUDIT, ...P7.VALID, ...P7.AUDIT, ...[...P6.TABLE_KS, 0].flatMap((k) => P6.ballsOf(k)), ...P8.VALID, ...P8.AUDIT, ...P8.HOME_BALLS,
        ...P9.VALID, ...P9.AUDIT, ...P9.HOME_BALLS]);
    ok("!! NO BALL OF THIS ROUND WAS PLAYED BY ROUNDS 5 TO 9, and all lie above round 9's 991400 or in 870001-870100 (rounds 1 to 4 used 1-60, 800001-810100, 900001-920200, 940001-940600)",
        mine.every((s) => !earlier.has(s)) && mine.every((s) => s > 991400 || (s >= 870001 && s <= 870100)) && earlier.has(991400) && earlier.has(860100));
    const tables = new Set([0, ...C.AUDIT_TABLES, ...Array.from({ length: 10 }, (_, i) => 321 + i)]), balls = new Set(mine);
    ok("!! THE TRAINER'S BALLS (2,400 fresh, 24 battery), each on the table of its own seed: none of them a validation, audit or home table or ball", TRAIN_SEEDS.length === 2424 && new Set(TRAIN_SEEDS).size === 2424 &&
        TRAIN_SEEDS.every((s) => !tables.has(s) && !balls.has(s)), String(Math.min(...TRAIN_SEEDS)));
    const A = C.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), OLD = [...[...P6.TABLE_KS, 0].map((k) => C.tableHash(P6.tableOf(k))), ...P8.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))),
        ...P9.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), ...Array.from({ length: 20 }, (_, i) => C.tableHash(V.makeVariant(301 + i)))];
    ok("!! the twelve audit tables are all different, none is round 6's, round 8's or 9's (audit 201-224, validation 301-320) or round 4's, none is a validation table", new Set(A).size === 12 && A.every((h) => !OLD.includes(h)) &&
        Array.from({ length: 10 }, (_, i) => C.tableHash(V.makeVariant(321 + i))).every((h) => !A.includes(h) && !OLD.includes(h)));
    ok("!! round 8's records are read by their sha, its champion is brain 5, and all eight of its brains are there for the early check", C.PRIOR === "brain/pinball8Round.jsonl" &&
        createHash("sha256").update(fs.readFileSync(path.join(ENG, C.PRIOR))).digest("hex") === C.PRIOR_SHA && R8 && R8.many.seed === 5 && J(Object.keys(R8.brains).map(Number)) === J([1, 2, 3, 4, 5, 6, 7, 8]));
    ok("!! the words", Object.keys(C.WORDS).length === 2 && J(C.WORDS.Q1) === J(["TRAINING THREE TIMES AS LONG KEEPS THE BALL ALIVE LONGER ON NEW TABLES", "TRAINING THREE TIMES AS LONG KEEPS THE BALL ALIVE SHORTER ON NEW TABLES",
        "TRAINING THREE TIMES AS LONG CANNOT BE TOLD APART ON NEW TABLES"]) && J(C.WORDS.Q2) === J(["TRAINED THREE TIMES AS LONG THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES",
        "TRAINED THREE TIMES AS LONG THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES", "TRAINED THREE TIMES AS LONG THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES"]));
    const note = src("brain/PINBALL10_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the recipe, the tables, the balls, the early check, the players, the tie rule and the ties-dropped reading beside it, the expectations, the files",
        /\*\*300 iterations in place of 100\*\*, nothing else changed/.test(note) && /k = 321 to 330; balls 870001 to 870100/.test(note) && /k = 225 to 236,\*\* 100 balls each, seeds \*\*992001 to 993200\*\*/.test(note) && /balls 993301 to 993400/.test(note) &&
        /That point must be round 8's brain of the same seed, to the bit, for all eight/.test(note) && /\*\*The round's word is the registered test's: a tie counts against the claim\*\*/.test(note) &&
        /Q1: CANNOT 60, LONGER 35, SHORTER 5\. Ties-dropped: LONGER 50, CANNOT 45, SHORTER 5\./.test(note) && /Q2: CANNOT 70, SHORTER 25, LONGER 5\. Ties-dropped: SHORTER 50, CANNOT 40, LONGER 10\./.test(note) &&
        Object.values(C.WORDS).flat().every((w) => note.includes("`" + w + "`")) && note.includes(C.RESULTS) && /takePinball10\.mjs baseline/.test(note));
});

console.log("\n2. THE ENVIRONMENT AND THE EARLY POINT");
section(() => {
    ok("!! LONG trains and plays in round 8's environment, with round 8's ball player and simulation", C.makeEnv === P8.makeEnv && C.brainBall === P8.brainBall && C.simHash() === P8.simHash());
    const a = C.trainBrain(3, TINY, 3), b = P8.trainBrain(3, SHORT), c = P8.trainBrain(3, { ...SHORT, iters: 4 }), d = C.trainBrain(6, TINY, 3), e = P8.trainBrain(6, SHORT);
    ok("!! A TRAINING OF 4 ITERATIONS HOLDS, AS ITS BEST POINT BY 3, ROUND 8'S TRAINING OF 3 TO THE BIT (seeds 3 and 6, whose best by 3 is not their last point by 3), and reading it through the hooks changes nothing (round 8's trainer at 4 gives the same brain)",
        a.early.iters === 3 && a.early.weightsHash === b.weightsHash && d.early.weightsHash === e.weightsHash && a.weightsHash === c.weightsHash && b.weightsHash !== e.weightsHash,
        J([a.early.weightsHash, b.weightsHash, d.early.weightsHash, e.weightsHash].map((h) => h.slice(0, 8))));
    const ev = C.VALID.map((s, i) => P8.brainBall(b.weights, V.makeVariant(C.validTable(i)), s).seconds).reduce((x, y) => x + y, 0) / 100;
    ok("!! the early point's validation return is that brain's mean seconds on this round's validation balls", Math.abs(a.early.validReturn - ev) < 1e-9, `${a.early.validReturn} ${ev}`);
    const pl = C.playAll("SCRIPTED").slice(0, 2), want = [0, 1].map((j) => ({ k: 225, s: 992001 + j, ...V.playBallV(V.makeVariant(225), 992001 + j, 0.5, V.scriptedOn(V.makeVariant(225))), strength: 0.5 }));
    ok("!! playAll plays each ball on its own table: the first two audit balls by the script on table 225", J(pl) === J(want));
    const mb = C.playAll("MANY", R8.many).slice(1199, 1201), wantM = [[993200, 236], [993301, 0]].map(([s, k]) => ({ k, ...P8.brainBall(R8.many.weights, C.tableOfK(k), s) }));
    ok("!! MANY plays as round 8's brainBall: the last audit ball and the first home ball", J(mb) === J(wantM));
});

console.log("\n3. A TRAINING OF A FEW ITERATIONS");
section(() => {
    const a = C.trainBrain(1, TINY, 3), b = C.trainBrain(1, TINY, 3), c = C.trainBrain(2, TINY, 3);
    ok("!! a training is the same twice and another seed is another brain; its record has the validation balls on their tables, its return their mean seconds; six inputs",
        a.weightsHash === b.weightsHash && a.validReturn === b.validReturn && a.early.weightsHash === b.early.weightsHash && c.weightsHash !== a.weightsHash && J(a.valid.map((v) => [v.s, v.k])) === J(C.VALID.map((s, i) => [s, C.validTable(i)])) &&
        Math.abs(a.validReturn - a.valid.reduce((x, v) => x + v.seconds, 0) / 100) < 1e-9 && a.simHash === C.simHash() && a.weights.length === new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }).getParams().length);
    const full = C.trainBrain.toString();
    ok("!! the round's own trainings take the early point at 100 (trainBrain's default)", /early = EARLY\)/.test(full) && C.EARLY === 100);
});

console.log("\n4. THE TESTS, ON RECORDS THIS GATE PLANTS");
const HASH = "h".repeat(64), MB = { seed: 5, weightsHash: "m".repeat(16) }, PR8 = { many: MB, brains: Object.fromEntries(C.BRAIN_SEEDS.map((s) => [s, { weightsHash: "e" + s }])) };
const ball = ([s, k], seconds) => ({ k, s, seconds, points: 100, end: seconds >= 60 ? "time" : "drain", launches: 1, strength: 0.5 });
const sets = C.ballSets(), tabs = [...C.AUDIT_TABLES, 0].map((k) => ({ k, hash: C.tableHash(C.tableOfK(k)) }));
const baseWith = (scr, many = () => 30) => ({ kind: "baseline", simHash: HASH, strength: 0.5, priorSha: C.PRIOR_SHA, manyHash: MB.weightsHash, tables: tabs,
    players: { MANY: sets.map((x) => ball(x, many(x[0]))), SCRIPTED: sets.map((x) => ball(x, scr(x[0]))), NONE: sets.map((x) => ball(x, 5)) } });
const NW = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }).getParams().length, wts = Array.from({ length: NW }, (_, i) => (i % 5) / 10);
function planted(lng, champ = 1) {
    const out = C.BRAIN_SEEDS.map((s) => ({ kind: "brain", seed: s, recipe: C.RECIPE, simHash: HASH, weights: wts, weightsHash: C.hashWeights(wts), validReturn: s === champ ? 50 : 40 - s, valid: C.VALID.map((v, i) => ({ s: v, k: C.validTable(i), seconds: 30, points: 0 })),
        early: { iters: 100, weightsHash: "e" + s, validReturn: 20 + s } }));
    out.push({ ...out[0], kind: "recheck" }, { kind: "audit", seed: champ, weightsHash: C.hashWeights(wts), balls: sets.map((x) => ball(x, lng(x[0]))) });
    return out;
}
const firstK = (n) => (s) => s < 992001 + n;
section(() => {
    const B = baseWith(() => 30), Rl = C.reading(planted((s) => (firstK(700)(s) ? 40 : 30)), B, PR8, HASH);
    ok("!! LONG above MANY and the script on 700 balls, 500 ties: Q1 and Q2 LONGER", Rl.checks.length === 0 && Rl.tests.Q1.word === C.WORDS.Q1[0] && Rl.tests.Q2.word === C.WORDS.Q2[0] && Rl.tests.Q1.above === 700 && Rl.tests.Q1.ties === 500, J(Rl.checks));
    const Rs = C.reading(planted((s) => (firstK(700)(s) ? 20 : 30)), B, PR8, HASH);
    ok("!! below on 700: SHORTER on both", Rs.tests.Q1.word === C.WORDS.Q1[1] && Rs.tests.Q2.word === C.WORDS.Q2[1]);
    const Rt = C.reading(planted((s) => (firstK(300)(s) ? 20 : firstK(500)(s) ? 40 : 30)), B, PR8, HASH);
    ok("!! THE WORD COUNTS A TIE AGAINST THE CLAIM AND THE TIES-DROPPED READING DOES NOT: 200 above, 300 below, 700 equal is CANNOT, and SHORTER with ties dropped (p below 0.01)",
        Rt.tests.Q1.word === C.WORDS.Q1[2] && Rt.tests.Q1.ties === 700 && Rt.tests.Q1.dropped.word === C.WORDS.Q1[1] && Rt.tests.Q1.dropped.above === 200 && Rt.tests.Q1.dropped.below === 300 && Rt.tests.Q1.dropped.p < 0.01 &&
        Math.abs(Rt.tests.Q1.dropped.p - P6.signTest([...Array(200).fill(1), ...Array(300).fill(-1)], 0).p) < 1e-15, Rt.tests.Q1.dropped.p.toExponential(3));
    const Rq = C.reading(planted((s) => (firstK(700)(s) ? 40 : 30)), baseWith(() => 30, (s) => (firstK(700)(s) ? 40 : 30)), PR8, HASH);
    ok("!! Q1 AGAINST MANY AND Q2 AGAINST THE SCRIPT: MANY equal to LONG on every ball (CANNOT) while the script is below (LONGER)", Rq.tests.Q1.word === C.WORDS.Q1[2] && Rq.tests.Q1.ties === 1200 && Rq.tests.Q1.dropped.word === C.WORDS.Q1[2] && Rq.tests.Q2.word === C.WORDS.Q2[0]);
    const Rh = C.reading(planted((s) => (s >= 993301 ? 50 : 30)), B, PR8, HASH);
    ok("!! THE HOME BALLS ARE NOT WEIGHED: LONG above on all 100 home balls only leaves both words CANNOT, and the home line says 100 above", Rh.tests.Q1.word === C.WORDS.Q1[2] && Rh.tests.Q2.ties === 1200 && Rh.described.homeVsS.above === 100 && Rh.described.homeVsMany.above === 100);
    const Rc = C.reading(planted(() => 30, 3), B, PR8, HASH);
    ok("the champion is the highest validation return, the early returns are read by seed, and the per-table lines are the twelve audit tables in order", Rc.checks.length === 0 && Rc.champ === 3 && J(Rc.early) === J([21, 22, 23, 24, 25, 26, 27, 28]) &&
        J(Rc.perTable.map((t) => t.k)) === J(C.AUDIT_TABLES) && Rc.perTable[0].vsS.ties === 100 && Rc.perTable[0].vsM.ties === 100);
    const tie = planted(() => 30).filter((r) => r.kind === "brain").map((b) => ({ ...b, validReturn: b.seed === 2 || b.seed === 5 ? 60 : 30 }));
    ok("!! a tie for the best validation return goes to the lower seed (brains 2 and 5 tied: brain 2), in any order", C.champion(tie).seed === 2 && C.champion([...tie].reverse()).seed === 2);
    const G = () => planted(() => 30), X = (f) => { const x = G(); f(x); return x; };
    const broke = [
        ["a brain missing", X((x) => x.splice(2, 1))], ["a brain twice", X((x) => x.splice(3, 0, { ...x[3] }))], ["a brain with round 8's recipe (100 iterations)", X((x) => { x[3] = { ...x[3], recipe: P8.RECIPE }; })],
        ["a brain on another simulation", X((x) => { x[4] = { ...x[4], simHash: "x" }; })], ["weights not matching their hash", X((x) => { x[6] = { ...x[6], weightsHash: "0" }; })],
        ["a seven-input brain", X((x) => { const w7 = Array.from({ length: new FlightPolicy({ hidden: [16, 16], obsDim: 7, actDim: 3 }).getParams().length }, () => 0.1); x[5] = { ...x[5], weights: w7, weightsHash: C.hashWeights(w7) }; })],
        ["validation on other tables", X((x) => { x[7] = { ...x[7], valid: x[7].valid.map((v) => ({ ...v, k: 225 })) }; })], ["a recheck that differs", X((x) => { const i = x.findIndex((r) => r.kind === "recheck"); x[i] = { ...x[i], validReturn: 9 }; })],
        ["no recheck", X((x) => { x.splice(x.findIndex((r) => r.kind === "recheck"), 1); })], ["the audit by a brain that is not the champion", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], seed: 2 }; })],
        ["an audit ball on another table", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.map((b, j) => (j === 150 ? { ...b, k: 225 } : b)) }; })],
        ["no home balls", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.slice(0, 1200) }; })],
        ["an audit ball at full strength", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.map((b, j) => (j === 4 ? { ...b, strength: 1 } : b)) }; })],
        ["a record of no registered kind", X((x) => x.push({ kind: "header" }))],
        ["an early point that is not round 8's brain of its seed", X((x) => { x[2] = { ...x[2], early: { ...x[2].early, weightsHash: "e4" } }; })],
        ["an early point at 50 iterations", X((x) => { x[1] = { ...x[1], early: { ...x[1].early, iters: 50 } }; })], ["no early point", X((x) => { const { early, ...r } = x[0]; x[0] = r; })]];
    ok("!! checkRecords: nothing on the planted good set; something on every broken one, on another baseline, another MANY, without round 8's records, and on baseline tables not the rule's",
        C.checkRecords(G(), B, PR8, HASH).length === 0 && broke.every(([, L]) => C.checkRecords(L, B, PR8, HASH).length > 0) && C.checkRecords(G(), { ...B, simHash: "y" }, PR8, HASH).length > 0 &&
        C.checkRecords(G(), { ...B, manyHash: "z" }, PR8, HASH).length > 0 && C.checkRecords(G(), B, null, HASH).length > 0 && C.checkRecords(G(), { ...B, tables: tabs.slice(1) }, PR8, HASH).length > 0 &&
        C.checkRecords(G(), { ...B, players: { ...B.players, SCRIPTED: B.players.SCRIPTED.slice(1) } }, PR8, HASH).length > 0, J(broke.filter(([, L]) => !C.checkRecords(L, B, PR8, HASH).length).map(([n]) => n)));
    ok("!! a broken record set is refused by name and nothing is weighed", broke.every(([, L]) => { const r = C.reading(L, B, PR8, HASH); return r.tests === null && C.readingLines(r)[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:"; }));
    const L = C.readingLines(Rt);
    ok("readingLines prints the checks, the validation with the early returns, four players, twelve tables, both tests with their words and ties-dropped readings, the no-correction line, the described line",
        L.length === 1 + 1 + 1 + 4 + 1 + 12 + 6 + 1 + 1 && /^LONG  /.test(L[3]) && /^MANY  /.test(L[4]) && / 1 50\.00 \(21\.00\), 2 38\.00 \(22\.00\)/.test(L[1]) && L[21] === "  " + C.WORDS.Q1[2] &&
        /^  the ties-dropped reading \(registered beside the word, not the word\): 200 above, 300 below; p .*: TRAINING THREE TIMES AS LONG KEEPS THE BALL ALIVE SHORTER ON NEW TABLES$/.test(L[22]) &&
        L[25].startsWith("  the ties-dropped reading") && L[26] === "  (two tests at alpha 0.01 each, no correction across them)" && /^described: on seconds, LONG against NONE /.test(L[27]), J(L.slice(20, 23)));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: baseline, run (with --jobs N), read, brain S for the round's seeds only, recheck, audit -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["brain", "3"])) === J({ cmd: "brain", seed: 3 }) && J(C.parseArgs(["run", "--jobs", "2"])) === J({ cmd: "run", jobs: 2 }) && J(C.parseArgs(["baseline"])) === J({ cmd: "baseline" }) &&
        [["brain", "9"], ["brain", "03"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takePinball10.mjs");
    ok("!! the command is this round's: the baseline once and before training, round 8's records by their sha, every brain once, brain 1 again, the champion's audit after, no score printed",
        /import \* as P from "\.\/pinball10\.mjs"/.test(c) && /is there already: the bar is recorded once/.test(c) && /if \(!fs\.existsSync\(BASE\)\) \{ console\.error\(`\$\{P\.BASELINE\} is not there: the bar is recorded and committed before any training/.test(c) &&
        /=== P\.PRIOR_SHA \? P\.round8Of\(/.test(c) && /for \(const s of P\.BRAIN_SEEDS\) if \(!have\.some/.test(c) && /\{ \.\.\.P\.trainBrain\(P\.BRAIN_SEEDS\[0\]\), kind: "recheck" \}/.test(c) &&
        /P\.auditOf\(P\.champion\(brains\)\)/.test(c) && /no score is printed/.test(c) && !/pinball[1-9]\.mjs/.test(c) && !/REL/.test(c));
    const me = src("tools/ship/pinball10-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/C\.trainBrain\(([^)]*)\)/g)].map((m) => m[1]), calls8 = [...me.matchAll(/P8\.trainBrain\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! THIS GATE TRAINS ONLY WITH RECIPES OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length === 5 && calls.every((x) => /, TINY, 3$/.test(x)) &&
        calls8.length === 3 && calls8.every((x) => /SHORT/.test(x)) && SHORT.iters === 3 && TINY.iters === 4 &&
        !/path\.join\(ENG, C\.(RESULTS|BASELINE)\)|src\(C\.(RESULTS|BASELINE)\)/.test(me) && !new RegExp("child" + "_process|spa" + "wn\\(").test(me), J([calls, calls8]));
});

// === THE VERDICT (brain/PINBALL10_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 83e08c9b8 before it was read, and is read here from the file; three of the champion's audit balls played again)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    const R = C.reading(lines, JSON.parse(src(C.BASELINE)), R8);
    ok("!! the results file is the one the run wrote: 10 records (8 brains, the recheck, the audit), sha256 c242b1a8f8e8...", lines.length === 10 && createHash("sha256").update(bytes).digest("hex") === "c242b1a8f8e88b16b8d2d9c63d3975389d9b82ee171f3eef5034e0b41878f19b");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 8 LONG brains once with the recipe (300 iterations) on the drawn tables, each one's best point by 100 iterations round 8's brain of its seed to the bit, brain 1 the same twice, the champion the one the records choose, the baseline round 8's champion (brain 5), SCRIPTED and NONE, every audit and home ball once for every player on its own table, every launch at 0.5",
        "LONG validation mean seconds by brain, at 300 iterations (at its best by 100): 1 36.67 (34.43), 2 33.04 (34.07), 3 33.47 (39.78), 4 35.90 (33.85), 5 35.35 (35.35), 6 31.60 (34.51), 7 34.56 (37.16), 8 36.69 (30.06); the champion is brain 8",
        "player     mean s  median s  mean pts  median pts  alive at 60 s   (the twelve new tables, 1200 balls)",
        "LONG        41.63     55.86      1880        1700            582",
        "MANY        41.56     59.32      1677        1500            598",
        "SCRIPTED    42.90     60.00      1245        1100            626",
        "NONE         5.36      5.50       155         100              0",
        "table  slope  gap     bumpers  LONG s  MANY s  SCRIPTED s   LONG against MANY on seconds   LONG against SCRIPTED on seconds",
        "  225  21.33   0.041        2   31.93   35.46       31.47   28 above, 40 below, 32 equal   43 above, 33 below, 24 equal",
        "  226  25.25   0.012        2   39.91   39.17       39.90   40 above, 44 below, 16 equal   49 above, 39 below, 12 equal",
        "  227  21.14  -0.387        5   57.02   57.80       56.91   7 above, 9 below, 84 equal   12 above, 8 below, 80 equal",
        "  228  28.84  -0.018        3   40.65   42.77       43.17   34 above, 43 below, 23 equal   31 above, 43 below, 26 equal",
        "  229  20.41  -0.223        2   40.71   39.90       45.55   27 above, 34 below, 39 equal   19 above, 34 below, 47 equal",
        "  230  24.84  -0.124        3   47.55   49.30       48.43   29 above, 32 below, 39 equal   34 above, 33 below, 33 equal",
        "  231  23.35   0.259        2   31.92   32.93       34.70   44 above, 45 below, 11 equal   44 above, 49 below, 7 equal",
        "  232  20.32  -0.100        5   38.98   37.76       44.43   28 above, 32 below, 40 equal   20 above, 41 below, 39 equal",
        "  233  26.28  -0.323        4   57.06   55.01       54.56   15 above, 9 below, 76 equal   18 above, 11 below, 71 equal",
        "  234  26.01  -0.094        3   44.18   45.61       47.47   38 above, 37 below, 25 equal   30 above, 37 below, 33 equal",
        "  235  27.72   0.008        2   33.42   27.02       32.94   47 above, 31 below, 22 equal   43 above, 32 below, 25 equal",
        "  236  25.49   0.142        5   36.23   36.03       35.25   46 above, 45 below, 9 equal   39 above, 46 below, 15 equal",
        "Q1 (seconds of play, LONG against MANY, the same ball, the twelve new tables): 383 above, 401 below, 416 equal; exact two-sided p 1.000e+0",
        "  TRAINING THREE TIMES AS LONG CANNOT BE TOLD APART ON NEW TABLES",
        "  the ties-dropped reading (registered beside the word, not the word): 383 above, 401 below; p 5.438e-1: TRAINING THREE TIMES AS LONG CANNOT BE TOLD APART ON NEW TABLES",
        "Q2 (seconds of play, LONG against SCRIPTED, the same ball, the twelve new tables): 382 above, 406 below, 412 equal; exact two-sided p 1.000e+0",
        "  TRAINED THREE TIMES AS LONG THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES",
        "  the ties-dropped reading (registered beside the word, not the word): 382 above, 406 below; p 4.126e-1: TRAINED THREE TIMES AS LONG THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES",
        "  (two tests at alpha 0.01 each, no correction across them)",
        "described: on seconds, LONG against NONE 1110 above, 34 below, 56 equal; on points, LONG against SCRIPTED 796 above, 312 below, 92 equal; at home (round 4's table, balls 993301 to 993400) LONG 40.18 s a ball, against SCRIPTED 42 above, 38 below, 20 equal, against MANY 37 above, 49 below, 14 equal"
    ]), J(C.readingLines(R).slice(1, 3)));
    ok("!! *** Q1 TRAINING THREE TIMES AS LONG CANNOT BE TOLD APART ON NEW TABLES (383 to 401, 416 equal) ***", R.tests.Q1.word === C.WORDS.Q1[2] && R.tests.Q1.above === 383 && R.tests.Q1.below === 401 && R.tests.Q1.ties === 416);
    ok("!! *** Q2 TRAINED THREE TIMES AS LONG THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES (382 to 406, 412 equal) ***", R.tests.Q2.word === C.WORDS.Q2[2] && R.tests.Q2.above === 382 && R.tests.Q2.below === 406 && R.tests.Q2.ties === 412);
    ok("!! the ties-dropped readings, registered beside the words and not the words: both CANNOT, Q1 at p 0.54, Q2 at p 0.41", R.tests.Q1.dropped.word === C.WORDS.Q1[2] && R.tests.Q2.dropped.word === C.WORDS.Q2[2] &&
        R.tests.Q1.dropped.p > 0.54 && R.tests.Q1.dropped.p < 0.55 && R.tests.Q2.dropped.p > 0.41 && R.tests.Q2.dropped.p < 0.42, `${R.tests.Q1.dropped.p} ${R.tests.Q2.dropped.p}`);
    const champ = lines.find((r) => r.kind === "brain" && r.seed === 8), audit = lines.find((r) => r.kind === "audit"), diff = [], played = [];
    for (const i of [0, 599, 1199]) { const b = audit.balls[i]; played.push(b.s); const again = { k: b.k, ...C.brainBall(champ.weights, C.tableOfK(b.k), b.s) }; if (J(again) !== J(b)) diff.push(b.s); }
    ok("!! PLAYED AGAIN AFTER THE READING (chosen by position, not by score: the first, middle and last audit balls): the champion's balls 992001, 992600 and 993200 give their records to the bit", audit.seed === 8 && audit.weightsHash === champ.weightsHash &&
        J(played) === J([992001, 992600, 993200]) && diff.length === 0, J({ played, diff }));
    const note = src("brain/PINBALL10_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the run, the ties-dropped readings, the after-seeing part, every expectation against what came",
        /## 7\. The result/.test(note) && res.includes(`\`${R.tests.Q1.word}\``) && res.includes(`\`${R.tests.Q2.word}\``) && /results 83e08c9b8/.test(res) && /One pass of 373\.0 minutes at two jobs, no restart/.test(res) &&
        /\(383 against 401, p 0\.54\)/.test(res) && /\(382 against 406, p 0\.41\)/.test(res) && /\*\*Not tested, after seeing the reading\.\*\*/.test(res) && /in the 60 I gave CANNOT/.test(res) && /in the 70 I gave CANNOT/.test(res) &&
        /The described validation missed: I expected 6 or more/.test(res) && /Three were \(brains 1, 4 and 8\), brain 5 was the same, and four were lower \(2, 3, 6 and 7\)/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "swek-brains-play-pinball"')[1].split("},")[0];
    ok("the backlog row says round 10 is DONE, names section 7, both words and the counts", /ROUND 10 DONE -- read 2026-12-17 \(brain\/PINBALL10_WIP\.md section 7, results 83e08c9b8\): Q1 TRAINING THREE TIMES AS LONG CANNOT BE TOLD APART ON NEW TABLES \(383 above, 401 below, 416 equal\), Q2 TRAINED THREE TIMES AS LONG THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES \(382 above, 406 below, 412 equal\)/.test(row) &&
        /round 10 was TAKEN 2026-12-17/.test(row));
    const post = src("tools/ship/pinball10-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing, runs no audit and starts no process: it plays three balls again", !/C\.(trainBrain|auditOf|baseline|playAll)\(/.test(post) && (post.match(/C\.brainBall\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\npinball10-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
