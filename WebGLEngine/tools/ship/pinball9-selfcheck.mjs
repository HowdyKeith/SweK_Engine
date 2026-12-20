// WebGLEngine/tools/ship/pinball9-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE OF PINBALL ROUND 9 (brain/PINBALL9_WIP.md): does a brain told where the ball is relative to the flippers play unseen tables better? It
// checks the round's numbers, balls and tables (none an earlier round's, none a training ball's table), the view (REL's seven numbers are the ball
// less each pivot; the "abs" view plays a ball to the bit as round 8's brainBall; the environment plays as relBall), a training of a few
// iterations, the tests and the ties-dropped reading on records it plants itself, and the command. It trains nothing at the round's recipe and
// reads no record of the round's above the verdict's marker.
//
// SABOTAGES (2026-12-17, before the baseline; each run, then restored by hash; reds in brackets):
//   Z1 both x numbers from the right pivot [2] | Z2 y over 10 [1] | Z3 the environment's first look round 8's [1] | Z4 training on round 4's table [1] |
//   Z5 another battery [1] | Z6 the audit on round 8's tables [2] | Z7 round 8's audit balls [6] | Z8 Q2 against SCRIPTED [1] | Z9 the word from the
//   ties-dropped reading [5] | Z10 the home balls weighed [3] | Z11 alpha 0.05 [1] | Z12 the baseline's MANY unchecked [1] | Z13 round 8's champion
//   taken as brain 1 [2] | Z14 the command trains without the baseline [1] | Z15 an expectation moved [1] | Z16 the speeds and angles dropped [1] |
//   Z17 the champion the worst brain [2] | Z18 the gate reads the baseline before the marker, run once the baseline was committed [1, by name]. All 18 red.
//
// VERDICT SABOTAGES (2026-12-17, after the reading; each run, then restored by hash; reds in brackets):
//   V1 the note says the run restarted [1] | V2 an expectation marked wrongly [1] | V3 the row still says TAKEN [1] | V4 alpha 0.05 [3] |
//   V5 the champion the worst brain [4] | V6 Q1's tie rule dropped from the word [7] | V7 the replay plays round 8's brain [1] |
//   V8 the replay runs an audit after the marker [1] | V9 a reading line changed [1] | V10 a replay ball taken from home [1]. All 10 red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./pinball9.mjs";
import * as P5 from "./pinball5.mjs";
import * as P6 from "./pinball6.mjs";
import * as P7 from "./pinball7.mjs";
import * as P8 from "./pinball8.mjs";
import * as V from "../../brain/pinball/pinballVariant.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 1, batteryEps: 2 });
const MANY = C.manyOf(src(P8.RESULTS).split("\n").filter(Boolean).map((l) => JSON.parse(l)));
/** Every ball seed the trainer plays at the round's recipe: its fresh balls (5000 + 104729 (it + 1) + 17 k) and its battery (750000 + 17 k). */
const TRAIN_SEEDS = [...Array.from({ length: C.RECIPE.iters * C.RECIPE.trainEps }, (_, i) => 5000 + 104729 * (Math.floor(i / C.RECIPE.trainEps) + 1) + 17 * (i % C.RECIPE.trainEps)),
    ...Array.from({ length: C.RECIPE.batteryEps }, (_, k) => C.RECIPE.batteryBase + 17 * k)];
console.log("pinball9-selfcheck -- pinball round 9 (told where the flippers are): the numbers, the view and environment, a training, the tests, the command\n");

console.log("1. THE ROUND'S NUMBERS, BALLS AND TABLES");
section(() => {
    ok("!! validation balls 860001-860100 on tables 311-320 in turn; audit balls 990001-991200, 100 on each of tables 213-224 in order; home balls 991301-991400; the plunger 0.5, alpha 0.01",
        J(C.VALID) === J(Array.from({ length: 100 }, (_, i) => 860001 + i)) && C.validTable(0) === 311 && C.validTable(9) === 320 && C.validTable(10) === 311 &&
        J(C.AUDIT) === J(Array.from({ length: 1200 }, (_, j) => 990001 + j)) && J(C.AUDIT_TABLES) === J(Array.from({ length: 12 }, (_, i) => 213 + i)) && C.auditTable(0) === 213 && C.auditTable(99) === 213 && C.auditTable(100) === 214 && C.auditTable(1199) === 224 &&
        J(C.HOME_BALLS) === J(Array.from({ length: 100 }, (_, j) => 991301 + j)) && C.STRENGTH === 0.5 && C.ALPHA === 0.01 && J(C.BASE_PLAYERS) === J(["MANY", "SCRIPTED", "NONE"]));
    ok("!! ROUND 8'S RECIPE TO THE LETTER (battery 750000), so REL trains on MANY's very balls and tables; eight brains; seven inputs", C.RECIPE === P8.RECIPE &&
        J(C.RECIPE) === J({ iters: 100, pop: 48, sigma: 0.1, lr: 0.05, trainEps: 8, freshEpisodes: true, batteryEps: 24, batteryBase: 750000, hidden: [16, 16], maxSteps: 4200 }) && J(C.BRAIN_SEEDS) === J([1, 2, 3, 4, 5, 6, 7, 8]) && C.OBS_DIM === 7);
    const mine = [...C.VALID, ...C.AUDIT, ...C.HOME_BALLS], earlier = new Set([...P5.VALID, ...P5.AUDIT, ...P7.VALID, ...P7.AUDIT, ...[...P6.TABLE_KS, 0].flatMap((k) => P6.ballsOf(k)), ...P8.VALID, ...P8.AUDIT, ...P8.HOME_BALLS]);
    ok("!! NO BALL OF THIS ROUND WAS PLAYED BY ROUNDS 5 TO 8, and all lie above round 8's 981400 or in 860001-860100 (rounds 1 to 4 used 1-60, 800001-810100, 900001-920200, 940001-940600)",
        mine.every((s) => !earlier.has(s)) && mine.every((s) => s > 981400 || (s >= 860001 && s <= 860100)) && earlier.has(981400) && earlier.has(850100));
    const tables = new Set([0, ...C.AUDIT_TABLES, ...Array.from({ length: 10 }, (_, i) => 311 + i)]), balls = new Set(mine);
    ok("!! THE TRAINER'S BALLS (800 fresh, 24 battery), each on the table of its own seed: none of them a validation, audit or home table or ball", TRAIN_SEEDS.length === 824 && new Set(TRAIN_SEEDS).size === 824 &&
        TRAIN_SEEDS.every((s) => !tables.has(s) && !balls.has(s)), String(Math.min(...TRAIN_SEEDS)));
    const A = C.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), OLD = [...[...P6.TABLE_KS, 0].map((k) => C.tableHash(P6.tableOf(k))), ...P8.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))),
        ...Array.from({ length: 10 }, (_, i) => C.tableHash(V.makeVariant(301 + i)))];
    ok("!! the twelve audit tables are all different, none is round 6's, round 8's (audit 201-212, validation 301-310) or round 4's, none is a validation table", new Set(A).size === 12 && A.every((h) => !OLD.includes(h)) &&
        Array.from({ length: 10 }, (_, i) => C.tableHash(V.makeVariant(311 + i))).every((h) => !A.includes(h) && !OLD.includes(h)));
    ok("!! round 8's records are read by their sha, and its champion is brain 5", C.PRIOR === "brain/pinball8Round.jsonl" && createHash("sha256").update(fs.readFileSync(path.join(ENG, C.PRIOR))).digest("hex") === C.PRIOR_SHA && MANY && MANY.seed === 5);
    ok("!! the words", Object.keys(C.WORDS).length === 2 && J(C.WORDS.Q1) === J(["TOLD WHERE THE FLIPPERS ARE THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES",
        "TOLD WHERE THE FLIPPERS ARE THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES", "TOLD WHERE THE FLIPPERS ARE THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES"]) &&
        J(C.WORDS.Q2) === J(["TELLING THE BRAIN WHERE THE FLIPPERS ARE KEEPS THE BALL ALIVE LONGER ON NEW TABLES", "TELLING THE BRAIN WHERE THE FLIPPERS ARE KEEPS THE BALL ALIVE SHORTER ON NEW TABLES",
            "TELLING THE BRAIN WHERE THE FLIPPERS ARE CANNOT BE TOLD APART ON NEW TABLES"]));
    const note = src("brain/PINBALL9_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the tables, the balls, the seven numbers, the players, the tie rule and the ties-dropped reading beside it, the expectations, the files",
        /with round 8's trainer seeds and battery seed 750000/.test(note) && /k = 311 to 320; balls 860001 to 860100/.test(note) && /k = 213 to 224,\*\* 100 balls each, seeds \*\*990001 to 991200\*\*/.test(note) && /balls 991301 to 991400/.test(note) &&
        /given \*\*seven numbers\*\*/.test(note) && /the two x numbers together tell the brain the gap/.test(note) && /\*\*The round's word is the registered test's: a tie counts against the claim\*\*/.test(note) &&
        /Q1: CANNOT 70, SHORTER 20, LONGER 10\. Ties-dropped: SHORTER 45, CANNOT 40, LONGER 15\./.test(note) && /Q2: CANNOT 75, LONGER 20, SHORTER 5\. Ties-dropped: LONGER 50, CANNOT 40, SHORTER 10\./.test(note) &&
        Object.values(C.WORDS).flat().every((w) => note.includes("`" + w + "`")) && note.includes(C.RESULTS) && /takePinball9\.mjs baseline/.test(note));
});

console.log("\n2. THE VIEW AND THE ENVIRONMENT");
section(() => {
    const t = V.makeVariant(215), [L, Rt] = [t.flippers.find((f) => f.side === "left"), t.flippers.find((f) => f.side === "right")];
    const v = C.relOf(t, 9.4, 6.2, [0.1, -0.2, 0.3, 0.4]);
    ok("!! REL'S SEVEN NUMBERS are the ball's x less each flipper's pivot x over 10, its y less the pivots' y over 20, then round 8's speeds and angles", v.length === 7 &&
        v[0] === (9.4 - L.x) / 10 && v[1] === (9.4 - Rt.x) / 10 && v[2] === (6.2 - L.y) / 20 && J(v.slice(3)) === J([0.1, -0.2, 0.3, 0.4]) && L.y === Rt.y && Math.abs(L.x - (4.9 - t.gap)) < 1e-12 && Math.abs(Rt.x - (13.7 + t.gap)) < 1e-12);
    ok("!! the two x numbers tell the gap: their difference is the pivots' distance over 10, which moves with the table", Math.abs((v[0] - v[1]) - (Rt.x - L.x) / 10) < 1e-12 &&
        Math.abs(C.relOf(V.makeVariant(216), 9.4, 6.2, [0, 0, 0, 0])[0] - v[0]) > 1e-6 === (V.makeVariant(216).gap !== t.gap));
    const p6 = new FlightPolicy({ hidden: C.RECIPE.hidden, obsDim: 6, actDim: 3 }); p6.setParams(Float32Array.from(MANY.weights));
    const absBad = [990001, 990500, 991350].filter((s) => { const tb = C.tableOfK(s === 991350 ? 0 : C.auditTable(s - 990001)), a = C.ballOf(tb, s, (o) => p6.act(o), "abs"), { s: _s, strength, ...b } = P8.brainBall(MANY.weights, tb, s); return J(a) !== J(b); });
    ok("!! THE \"abs\" VIEW PLAYS A BALL TO THE BIT AS ROUND 8'S brainBall (round 8's champion, 3 balls), so REL's loop differs from MANY's only in the numbers it is shown", absBad.length === 0, J(absBad));
    const w7 = Array.from({ length: new FlightPolicy({ hidden: [16, 16], obsDim: 7, actDim: 3 }).getParams().length }, (_, i) => Math.sin(i) / 3), p7 = new FlightPolicy({ hidden: [16, 16], obsDim: 7, actDim: 3 }); p7.setParams(Float32Array.from(w7));
    const envBad = [990010, 990611].filter((s) => { const e = C.makeEnv({ tableOf: () => t, maxSteps: C.RECIPE.maxSteps }); let o = e.reset(s), r = null;
        for (let i = 0; i < e.maxSteps; i++) { r = e.step(p7.act(o)); o = r.obs; if (r.done) break; }
        const b = C.relBall(w7, t, s); return Math.abs(e.ret - b.seconds) > 1e-6 || r.info.points !== b.points || r.info.end !== b.end || r.info.launches !== b.launches; });
    ok("!! the training environment plays a ball as relBall does, and its return is the ball's seconds of play (2 balls on table 215)", envBad.length === 0, J(envBad));
    const e = C.makeEnv({}), o0 = e.reset(424242); e.step([0, 0, 0]);
    ok("!! the environment puts each ball on the table of its own seed at the plunger's 0.5, and its first observation is REL's resting ball in that table's lane",
        C.tableHash(e.sim.table) === C.tableHash(V.makeVariant(424242)) && e.firstStrength === 0.5 && J(o0) === J(C.restRel(V.makeVariant(424242))) && o0.length === 7);
    const pl = C.playAll("SCRIPTED").slice(0, 2), want = [0, 1].map((j) => ({ k: 213, s: 990001 + j, ...V.playBallV(V.makeVariant(213), 990001 + j, 0.5, V.scriptedOn(V.makeVariant(213))), strength: 0.5 }));
    ok("!! playAll plays each ball on its own table: the first two audit balls by the script on table 213", J(pl) === J(want));
});

console.log("\n3. A TRAINING OF A FEW ITERATIONS");
section(() => {
    const a = C.trainBrain(1, TINY), b = C.trainBrain(1, TINY), c = C.trainBrain(2, TINY);
    ok("!! a training is the same twice and another seed is another brain; its record has the validation balls on their tables, its return their mean seconds; seven inputs",
        a.weightsHash === b.weightsHash && a.validReturn === b.validReturn && c.weightsHash !== a.weightsHash && J(a.valid.map((v) => [v.s, v.k])) === J(C.VALID.map((s, i) => [s, C.validTable(i)])) &&
        Math.abs(a.validReturn - a.valid.reduce((x, v) => x + v.seconds, 0) / 100) < 1e-9 && a.simHash === C.simHash() && a.weights.length === new FlightPolicy({ hidden: [16, 16], obsDim: 7, actDim: 3 }).getParams().length);
    ok("!! the simulation's hash is round 8's", C.simHash() === P8.simHash());
});

console.log("\n4. THE TESTS, ON RECORDS THIS GATE PLANTS");
const HASH = "h".repeat(64), MB = { seed: 5, weightsHash: "m".repeat(16) };
const ball = ([s, k], seconds) => ({ k, s, seconds, points: 100, end: seconds >= 60 ? "time" : "drain", launches: 1, strength: 0.5 });
const sets = C.ballSets(), tabs = [...C.AUDIT_TABLES, 0].map((k) => ({ k, hash: C.tableHash(C.tableOfK(k)) }));
const baseWith = (scr, many = () => 30) => ({ kind: "baseline", simHash: HASH, strength: 0.5, priorSha: C.PRIOR_SHA, manyHash: MB.weightsHash, tables: tabs,
    players: { MANY: sets.map((x) => ball(x, many(x[0]))), SCRIPTED: sets.map((x) => ball(x, scr(x[0]))), NONE: sets.map((x) => ball(x, 5)) } });
const NW = new FlightPolicy({ hidden: [16, 16], obsDim: 7, actDim: 3 }).getParams().length, wts = Array.from({ length: NW }, (_, i) => (i % 5) / 10);
function planted(rel, champ = 1) {
    const out = C.BRAIN_SEEDS.map((s) => ({ kind: "brain", seed: s, recipe: C.RECIPE, simHash: HASH, weights: wts, weightsHash: C.hashWeights(wts), validReturn: s === champ ? 50 : 40 - s, valid: C.VALID.map((v, i) => ({ s: v, k: C.validTable(i), seconds: 30, points: 0 })) }));
    out.push({ ...out[0], kind: "recheck" }, { kind: "audit", seed: champ, weightsHash: C.hashWeights(wts), balls: sets.map((x) => ball(x, rel(x[0]))) });
    return out;
}
const firstK = (n) => (s) => s < 990001 + n;
section(() => {
    const B = baseWith(() => 30), Rl = C.reading(planted((s) => (firstK(700)(s) ? 40 : 30)), B, MB, HASH);
    ok("!! REL above the script and MANY on 700 balls, 500 ties: Q1 and Q2 LONGER", Rl.checks.length === 0 && Rl.tests.Q1.word === C.WORDS.Q1[0] && Rl.tests.Q2.word === C.WORDS.Q2[0] && Rl.tests.Q1.above === 700 && Rl.tests.Q1.ties === 500, J(Rl.checks));
    const Rs = C.reading(planted((s) => (firstK(700)(s) ? 20 : 30)), B, MB, HASH);
    ok("!! below on 700: SHORTER on both", Rs.tests.Q1.word === C.WORDS.Q1[1] && Rs.tests.Q2.word === C.WORDS.Q2[1]);
    const Rt = C.reading(planted((s) => (firstK(300)(s) ? 20 : firstK(500)(s) ? 40 : 30)), B, MB, HASH);
    ok("!! THE WORD COUNTS A TIE AGAINST THE CLAIM AND THE TIES-DROPPED READING DOES NOT: 200 above, 300 below, 700 equal is CANNOT, and SHORTER with ties dropped (p below 0.01)",
        Rt.tests.Q1.word === C.WORDS.Q1[2] && Rt.tests.Q1.ties === 700 && Rt.tests.Q1.dropped.word === C.WORDS.Q1[1] && Rt.tests.Q1.dropped.above === 200 && Rt.tests.Q1.dropped.below === 300 && Rt.tests.Q1.dropped.p < 0.01 &&
        Math.abs(Rt.tests.Q1.dropped.p - P6.signTest([...Array(200).fill(1), ...Array(300).fill(-1)], 0).p) < 1e-15, Rt.tests.Q1.dropped.p.toExponential(3));
    const Rq = C.reading(planted((s) => (firstK(700)(s) ? 40 : 30)), baseWith((s) => (firstK(700)(s) ? 40 : 30), () => 30), MB, HASH);
    ok("!! Q1 AGAINST THE SCRIPT AND Q2 AGAINST MANY: the script equal to REL on every ball (CANNOT) while MANY is below (LONGER)", Rq.tests.Q1.word === C.WORDS.Q1[2] && Rq.tests.Q1.ties === 1200 && Rq.tests.Q1.dropped.word === C.WORDS.Q1[2] && Rq.tests.Q2.word === C.WORDS.Q2[0]);
    const Rh = C.reading(planted((s) => (s >= 991301 ? 50 : 30)), B, MB, HASH);
    ok("!! THE HOME BALLS ARE NOT WEIGHED: REL above on all 100 home balls only leaves both words CANNOT, and the home line says 100 above", Rh.tests.Q1.word === C.WORDS.Q1[2] && Rh.tests.Q1.ties === 1200 && Rh.described.homeVsS.above === 100);
    const Rc = C.reading(planted(() => 30, 3), B, MB, HASH);
    ok("the champion is the highest validation return, and the per-table lines are the twelve audit tables in order", Rc.checks.length === 0 && Rc.champ === 3 && J(Rc.perTable.map((t) => t.k)) === J(C.AUDIT_TABLES) && Rc.perTable[0].vsS.ties === 100 && Rc.perTable[0].vsM.ties === 100);
    const tie = planted(() => 30).filter((r) => r.kind === "brain").map((b) => ({ ...b, validReturn: b.seed === 2 || b.seed === 5 ? 60 : 30 }));
    ok("!! a tie for the best validation return goes to the lower seed (brains 2 and 5 tied: brain 2), in any order", C.champion(tie).seed === 2 && C.champion([...tie].reverse()).seed === 2);
    const G = () => planted(() => 30), X = (f) => { const x = G(); f(x); return x; };
    const broke = [
        ["a brain missing", X((x) => x.splice(2, 1))], ["a brain twice", X((x) => x.splice(3, 0, { ...x[3] }))], ["a brain with another recipe", X((x) => { x[3] = { ...x[3], recipe: P5.RECIPE }; })],
        ["a brain on another simulation", X((x) => { x[4] = { ...x[4], simHash: "x" }; })], ["weights not matching their hash", X((x) => { x[6] = { ...x[6], weightsHash: "0" }; })],
        ["a six-input brain", X((x) => { const w6 = Array.from({ length: new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }).getParams().length }, () => 0.1); x[5] = { ...x[5], weights: w6, weightsHash: C.hashWeights(w6) }; })],
        ["validation on other tables", X((x) => { x[7] = { ...x[7], valid: x[7].valid.map((v) => ({ ...v, k: 213 })) }; })], ["a recheck that differs", X((x) => { const i = x.findIndex((r) => r.kind === "recheck"); x[i] = { ...x[i], validReturn: 9 }; })],
        ["no recheck", X((x) => { x.splice(x.findIndex((r) => r.kind === "recheck"), 1); })], ["the audit by a brain that is not the champion", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], seed: 2 }; })],
        ["an audit ball on another table", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.map((b, j) => (j === 150 ? { ...b, k: 213 } : b)) }; })],
        ["no home balls", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.slice(0, 1200) }; })],
        ["an audit ball at full strength", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.map((b, j) => (j === 4 ? { ...b, strength: 1 } : b)) }; })],
        ["a record of no registered kind", X((x) => x.push({ kind: "header" }))]];
    ok("!! checkRecords: nothing on the planted good set; something on every broken one, on another baseline, another MANY, without round 8's brain, and on baseline tables not the rule's",
        C.checkRecords(G(), B, MB, HASH).length === 0 && broke.every(([, L]) => C.checkRecords(L, B, MB, HASH).length > 0) && C.checkRecords(G(), { ...B, simHash: "y" }, MB, HASH).length > 0 &&
        C.checkRecords(G(), { ...B, manyHash: "z" }, MB, HASH).length > 0 && C.checkRecords(G(), B, null, HASH).length > 0 && C.checkRecords(G(), { ...B, tables: tabs.slice(1) }, MB, HASH).length > 0 &&
        C.checkRecords(G(), { ...B, players: { ...B.players, SCRIPTED: B.players.SCRIPTED.slice(1) } }, MB, HASH).length > 0, J(broke.filter(([, L]) => !C.checkRecords(L, B, MB, HASH).length).map(([n]) => n)));
    ok("!! a broken record set is refused by name and nothing is weighed", broke.every(([, L]) => { const r = C.reading(L, B, MB, HASH); return r.tests === null && C.readingLines(r)[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:"; }));
    const L = C.readingLines(Rt);
    ok("readingLines prints the checks, the validation, four players, twelve tables, both tests with their words and ties-dropped readings, the no-correction line, the described line",
        L.length === 1 + 1 + 1 + 4 + 1 + 12 + 6 + 1 + 1 && /^REL  /.test(L[3]) && /^MANY  /.test(L[4]) && L[21] === "  " + C.WORDS.Q1[2] &&
        /^  the ties-dropped reading \(registered beside the word, not the word\): 200 above, 300 below; p .*: TOLD WHERE THE FLIPPERS ARE THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES$/.test(L[22]) &&
        L[25].startsWith("  the ties-dropped reading") && L[26] === "  (two tests at alpha 0.01 each, no correction across them)" && /^described: on seconds, REL against NONE /.test(L[27]), J(L.slice(20, 23)));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: baseline, run (with --jobs N), read, brain S for the round's seeds only, recheck, audit -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["brain", "3"])) === J({ cmd: "brain", seed: 3 }) && J(C.parseArgs(["run", "--jobs", "2"])) === J({ cmd: "run", jobs: 2 }) && J(C.parseArgs(["baseline"])) === J({ cmd: "baseline" }) &&
        [["brain", "9"], ["brain", "03"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takePinball9.mjs");
    ok("!! the command is this round's: the baseline once and before training, round 8's records by their sha, every brain once, brain 1 again, the champion's audit after, no score printed",
        /import \* as P from "\.\/pinball9\.mjs"/.test(c) && /is there already: the bar is recorded once/.test(c) && /if \(!fs\.existsSync\(BASE\)\) \{ console\.error\(`\$\{P\.BASELINE\} is not there: the bar is recorded and committed before any training/.test(c) &&
        /=== P\.PRIOR_SHA \? P\.manyOf\(/.test(c) && /for \(const s of P\.BRAIN_SEEDS\) if \(!have\.some/.test(c) && /\{ \.\.\.P\.trainBrain\(P\.BRAIN_SEEDS\[0\]\), kind: "recheck" \}/.test(c) &&
        /P\.auditOf\(P\.champion\(brains\)\)/.test(c) && /no score is printed/.test(c) && !/pinball[1-8]\.mjs/.test(c) && !/TIME/.test(c));
    const me = src("tools/ship/pinball9-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/C\.trainBrain\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! THIS GATE TRAINS ONLY WITH A RECIPE OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length === 3 && calls.every((x) => /, TINY$/.test(x)) &&
        !/path\.join\(ENG, C\.(RESULTS|BASELINE)\)|src\(C\.(RESULTS|BASELINE)\)/.test(me) && !new RegExp("child" + "_process|spa" + "wn\\(").test(me), J(calls));
});

// === THE VERDICT (brain/PINBALL9_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at d31076abf before it was read, and is read here from the file; three of the champion's audit balls played again)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    const R = C.reading(lines, JSON.parse(src(C.BASELINE)), MANY);
    ok("!! the results file is the one the run wrote: 10 records (8 brains, the recheck, the audit), sha256 140c2b828406...", lines.length === 10 && createHash("sha256").update(bytes).digest("hex") === "140c2b828406c736bad39be6c3b39a74d488ac43a33c57f8279dd0d07f57d292");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 8 REL brains once with the recipe on the drawn tables, brain 1 the same twice, the champion the one the records choose, the baseline round 8's champion (brain 5), SCRIPTED and NONE, every audit and home ball once for every player on its own table, every launch at 0.5",
        "REL validation mean seconds by brain: 1 36.34, 2 35.66, 3 37.42, 4 39.24, 5 33.45, 6 37.09, 7 36.17, 8 35.94; the champion is brain 4",
        "player     mean s  median s  mean pts  median pts  alive at 60 s   (the twelve new tables, 1200 balls)",
        "REL         36.05     38.90      1321        1200            467",
        "MANY        35.45     36.18      1245        1100            453",
        "SCRIPTED    37.50     42.77       937         800            501",
        "NONE         5.03      5.16       104           0              0",
        "table  slope  gap     bumpers  REL s  MANY s  SCRIPTED s   REL against SCRIPTED on seconds   REL against MANY on seconds",
        "  213  20.15   0.108        2  22.85   21.61       24.35   27 above, 41 below, 32 equal   31 above, 32 below, 37 equal",
        "  214  25.38   0.343        2  29.59   28.98       28.85   48 above, 50 below, 2 equal   46 above, 48 below, 6 equal",
        "  215  28.05  -0.170        3  36.38   33.53       43.16   24 above, 41 below, 35 equal   43 above, 30 below, 27 equal",
        "  216  24.64   0.380        4  28.30   28.43       29.34   37 above, 48 below, 15 equal   45 above, 38 below, 17 equal",
        "  217  21.95  -0.354        3  57.24   56.42       53.57   19 above, 8 below, 73 equal   10 above, 7 below, 83 equal",
        "  218  29.16  -0.061        3  37.80   41.35       45.00   33 above, 49 below, 18 equal   34 above, 50 below, 16 equal",
        "  219  24.05  -0.394        2  56.52   56.13       55.85   13 above, 10 below, 77 equal   7 above, 11 below, 82 equal",
        "  220  22.81   0.174        2  39.69   36.84       40.93   42 above, 45 below, 13 equal   50 above, 35 below, 15 equal",
        "  221  27.15   0.294        3  16.07   17.04       18.40   36 above, 37 below, 27 equal   30 above, 36 below, 34 equal",
        "  222  25.06  -0.137        4  49.57   48.40       46.09   35 above, 24 below, 41 equal   29 above, 25 below, 46 equal",
        "  223  27.46   0.136        5  33.01   32.23       36.20   39 above, 46 below, 15 equal   48 above, 43 below, 9 equal",
        "  224  31.75   0.385        2  25.56   24.38       28.25   39 above, 53 below, 8 equal   45 above, 48 below, 7 equal",
        "Q1 (seconds of play, REL against SCRIPTED, the same ball, the twelve new tables): 392 above, 452 below, 356 equal; exact two-sided p 1.000e+0",
        "  TOLD WHERE THE FLIPPERS ARE THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES",
        "  the ties-dropped reading (registered beside the word, not the word): 392 above, 452 below; p 4.221e-2: TOLD WHERE THE FLIPPERS ARE THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES",
        "Q2 (seconds of play, REL against MANY, the same ball, the twelve new tables): 418 above, 403 below, 379 equal; exact two-sided p 1.000e+0",
        "  TELLING THE BRAIN WHERE THE FLIPPERS ARE CANNOT BE TOLD APART ON NEW TABLES",
        "  the ties-dropped reading (registered beside the word, not the word): 418 above, 403 below; p 6.251e-1: TELLING THE BRAIN WHERE THE FLIPPERS ARE CANNOT BE TOLD APART ON NEW TABLES",
        "  (two tests at alpha 0.01 each, no correction across them)",
        "described: on seconds, REL against NONE 1062 above, 58 below, 80 equal; on points, REL against SCRIPTED 699 above, 349 below, 152 equal; at home (round 4's table, balls 991301 to 991400) REL 40.05 s a ball, against SCRIPTED 40 above, 40 below, 20 equal, against MANY 40 above, 38 below, 22 equal"]), J(C.readingLines(R).slice(20, 26)));
    ok("!! *** Q1 TOLD WHERE THE FLIPPERS ARE THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES (392 to 452, 356 equal) ***", R.tests.Q1.word === C.WORDS.Q1[2] && R.tests.Q1.above === 392 && R.tests.Q1.below === 452 && R.tests.Q1.ties === 356);
    ok("!! *** Q2 TELLING THE BRAIN WHERE THE FLIPPERS ARE CANNOT BE TOLD APART ON NEW TABLES (418 to 403, 379 equal) ***", R.tests.Q2.word === C.WORDS.Q2[2] && R.tests.Q2.above === 418 && R.tests.Q2.below === 403 && R.tests.Q2.ties === 379);
    ok("!! the ties-dropped readings, registered beside the words and not the words: both CANNOT, Q1 at p 4.2e-2, Q2 at p 0.63", R.tests.Q1.dropped.word === C.WORDS.Q1[2] && R.tests.Q2.dropped.word === C.WORDS.Q2[2] &&
        R.tests.Q1.dropped.p > 4.15e-2 && R.tests.Q1.dropped.p < 4.25e-2 && R.tests.Q2.dropped.p > 0.62 && R.tests.Q2.dropped.p < 0.63, `${R.tests.Q1.dropped.word} ${R.tests.Q2.dropped.word}`);
    const champ = lines.find((r) => r.kind === "brain" && r.seed === 4), audit = lines.find((r) => r.kind === "audit"), diff = [], played = [];
    for (const i of [0, 599, 1199]) { const b = audit.balls[i]; played.push(b.s); const again = { k: b.k, ...C.relBall(champ.weights, C.tableOfK(b.k), b.s) }; delete again.ret; if (J(again) !== J(b)) diff.push(b.s); }
    ok("!! PLAYED AGAIN AFTER THE READING (chosen before it: the first, middle and last audit balls): the champion's balls 990001, 990600 and 991200 give their records to the bit", audit.seed === 4 && audit.weightsHash === champ.weightsHash &&
        J(played) === J([990001, 990600, 991200]) && diff.length === 0, J({ played, diff }));
    const note = src("brain/PINBALL9_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the run, the ties-dropped readings, the after-seeing part, every expectation against what came",
        /## 7\. The result/.test(note) && res.includes(`\`${R.tests.Q1.word}\``) && res.includes(`\`${R.tests.Q2.word}\``) && /d31076abf/.test(res) && /in one run of 119\.5 minutes at 2 jobs, with no restart/.test(res) &&
        /Q1 392 to 452, p 4\.2e-2, CANNOT; Q2 418 to 403, p 0\.63, CANNOT/.test(res) && /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) && /The champion is brain 4/.test(res) &&
        /Q1 CANNOT \(70\): \*\*came\*\*/.test(res) && /Q1 SHORTER \(20\): \*\*did not come\*\*/.test(res) && /Q1 LONGER \(10\): \*\*did not come\*\*/.test(res) &&
        /Ties-dropped Q1 SHORTER \(45\): \*\*did not come\*\*/.test(res) && /ties-dropped Q1 CANNOT \(40\): \*\*came\*\*/.test(res) &&
        /Q2 CANNOT \(75\): \*\*came\*\*/.test(res) && /Q2 LONGER \(20\): \*\*did not come\*\*/.test(res) && /Q2 SHORTER \(5\): \*\*did not come\*\*/.test(res) &&
        /Ties-dropped Q2 LONGER \(50\): \*\*did not come\*\*/.test(res) && /ties-dropped Q2 CANNOT \(40\): \*\*came\*\*/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "swek-brains-play-pinball"')[1].split("},")[0];
    ok("the backlog row says round 9 is DONE, names section 7, both words and the ties-dropped readings", /ROUND 9 DONE -- read 2026-12-17 \(brain\/PINBALL9_WIP\.md section 7, results d31076abf\): TOLD WHERE THE FLIPPERS ARE THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES .*TELLING THE BRAIN WHERE THE FLIPPERS ARE CANNOT BE TOLD APART ON NEW TABLES .*CANNOT too \(p 4\.2e-2 and 0\.63\)/.test(row) && /round 9 was TAKEN 2026-12-17/.test(row) && !/ROUND 9 TAKEN/.test(row));
    const post = src("tools/ship/pinball9-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing, runs no audit and starts no process: it plays three balls again", !/C\.(trainBrain|auditOf|baseline)\(/.test(post) && (post.match(/C\.relBall\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\npinball9-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
