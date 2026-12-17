// WebGLEngine/tools/ship/pinball8-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE OF PINBALL ROUND 8 (brain/PINBALL8_WIP.md): does training on many tables play unseen tables better? It checks the round's numbers, balls
// and tables (none an earlier round's, none a training ball's table), the environment (round 5's to the bit on round 4's table; a brain's return its
// seconds of play on a drawn table), a training of a few iterations, the tests and the ties-dropped reading on records it plants itself, and the
// command. It trains nothing at the round's recipe and reads no record of the round's above the verdict's marker.
//
// SABOTAGES (2026-12-17, before the baseline; each run, then restored by hash; reds in brackets):
//   Z1 every training ball on round 4's table [2] | Z2 the audit on round 6's tables [2] | Z3 an audit ball on the next table [1] | Z4 the plunger at 0.7 in the environment [3] |
//   Z5 the return pays for points [2] | Z6 round 7's battery [1] | Z7 round 7's audit balls [6] | Z8 Q2 against SCRIPTED [1] | Z9 the word from the ties-dropped reading [2] |
//   Z10 the home balls weighed in Q1 [3] | Z11 alpha 0.05 [1] | Z12 the champion the last best on a tie [0 at first: no planted set had a tie for the best; a tie check added; 1] |
//   Z13 the baseline's ONE not checked against round 5's brain [1] | Z14 the variant file left out of the hash [1] | Z15 the command trains without the baseline [1] |
//   Z16 an expectation moved [1] | Z17 the gate reads the baseline before the marker [1, but by a crash: the baseline file did not exist yet; rerun once it was committed, 1 by name on the row that guards it]. All 17 red.
//
// VERDICT SABOTAGES (2026-12-17, after the reading; each run, then restored by hash; reds in brackets):
//   V1 the note says the run restarted [1] | V2 an expectation marked wrongly [1] | V3 the row still says TAKEN [1] | V4 alpha 0.05 [1] |
//   V5 the champion the worst brain [4] | V6 the word from the ties-dropped test [8] | V7 the replay plays round 5's brain [1] |
//   V8 the replay runs an audit after the marker [1] | V9 a reading line changed [1] | V10 the replay balls taken from home [0 at first: the row
//   checked the audit's balls at fixed places, not the balls the loop played; it now checks the seeds the loop played; 1]. All 10 red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./pinball8.mjs";
import * as P5 from "./pinball5.mjs";
import * as P6 from "./pinball6.mjs";
import * as P7 from "./pinball7.mjs";
import * as V from "../../brain/pinball/pinballVariant.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 1, batteryEps: 2 });
const ONE = C.oneBrainOf(src(P5.RESULTS).split("\n").filter(Boolean).map((l) => JSON.parse(l)));
/** Every ball seed the trainer plays at the round's recipe: its fresh balls (5000 + 104729 (it + 1) + 17 k) and its battery (750000 + 17 k). */
const TRAIN_SEEDS = [...Array.from({ length: C.RECIPE.iters * C.RECIPE.trainEps }, (_, i) => 5000 + 104729 * (Math.floor(i / C.RECIPE.trainEps) + 1) + 17 * (i % C.RECIPE.trainEps)),
    ...Array.from({ length: C.RECIPE.batteryEps }, (_, k) => C.RECIPE.batteryBase + 17 * k)];
console.log("pinball8-selfcheck -- pinball round 8 (training on many tables): the numbers, the environment, a training, the tests, the command\n");

console.log("1. THE ROUND'S NUMBERS, BALLS AND TABLES");
section(() => {
    ok("!! validation balls 850001-850100 on tables 301-310 in turn; audit balls 980001-981200, 100 on each of tables 201-212 in order; home balls 981301-981400; the plunger 0.5, alpha 0.01",
        J(C.VALID) === J(Array.from({ length: 100 }, (_, i) => 850001 + i)) && C.validTable(0) === 301 && C.validTable(9) === 310 && C.validTable(10) === 301 &&
        J(C.AUDIT) === J(Array.from({ length: 1200 }, (_, j) => 980001 + j)) && J(C.AUDIT_TABLES) === J(Array.from({ length: 12 }, (_, i) => 201 + i)) && C.auditTable(0) === 201 && C.auditTable(99) === 201 && C.auditTable(100) === 202 && C.auditTable(1199) === 212 &&
        J(C.HOME_BALLS) === J(Array.from({ length: 100 }, (_, j) => 981301 + j)) && C.STRENGTH === 0.5 && C.ALPHA === 0.01 && J(C.BASE_PLAYERS) === J(["ONE", "SCRIPTED", "NONE"]));
    ok("!! round 2's recipe with battery 750000, eight brains", J(C.RECIPE) === J({ iters: 100, pop: 48, sigma: 0.1, lr: 0.05, trainEps: 8, freshEpisodes: true, batteryEps: 24, batteryBase: 750000, hidden: [16, 16], maxSteps: 4200 }) && J(C.BRAIN_SEEDS) === J([1, 2, 3, 4, 5, 6, 7, 8]));
    const mine = [...C.VALID, ...C.AUDIT, ...C.HOME_BALLS], earlier = new Set([...P5.VALID, ...P5.AUDIT, ...P7.VALID, ...P7.AUDIT, ...[...P6.TABLE_KS, 0].flatMap((k) => P6.ballsOf(k))]);
    ok("!! NO BALL OF THIS ROUND WAS PLAYED BY ROUNDS 5, 6 OR 7, and all lie above round 7's 970600 or in 850001-850100 (rounds 1 to 4 used 1-60, 800001-810100, 900001-920200, 940001-940600)",
        mine.every((s) => !earlier.has(s)) && mine.every((s) => s > 970600 || (s >= 850001 && s <= 850100)) && earlier.has(970600) && earlier.has(840100));
    const tables = new Set([0, ...C.AUDIT_TABLES, ...Array.from({ length: 10 }, (_, i) => 301 + i)]), balls = new Set(mine);
    ok("!! THE TRAINER'S BALLS (800 fresh, 24 battery): each is played on the table of its own seed, none of them a validation, audit or home table or ball", TRAIN_SEEDS.length === 824 && new Set(TRAIN_SEEDS).size === 824 &&
        TRAIN_SEEDS.every((s) => !tables.has(s) && !balls.has(s)) && Math.min(...TRAIN_SEEDS.filter((s) => s < 750000 || s > 750391)) === 109729, String(Math.min(...TRAIN_SEEDS)));
    let drawn = 0; for (const s of TRAIN_SEEDS) { V.makeVariant(s); drawn++; }
    ok("!! every training ball's table can be drawn by round 6's rule (824 tables)", drawn === 824 && J(C.trainTable(123456)) === J(V.makeVariant(123456)));
    const A = C.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), R6 = [...P6.TABLE_KS, 0].map((k) => C.tableHash(P6.tableOf(k)));
    ok("!! the twelve audit tables are all different, none is round 6's (1-12) or round 4's, none is a validation table", new Set(A).size === 12 && A.every((h) => !R6.includes(h)) &&
        Array.from({ length: 10 }, (_, i) => C.tableHash(V.makeVariant(301 + i))).every((h) => !A.includes(h)));
    ok("!! round 5's records are read by their sha, and its TIME champion is brain 1", C.PRIOR === "brain/pinball5Round.jsonl" && createHash("sha256").update(fs.readFileSync(path.join(ENG, C.PRIOR))).digest("hex") === C.PRIOR_SHA && C.PRIOR_SHA === P7.PRIOR_SHA && ONE && ONE.seed === 1);
    ok("!! the words", Object.keys(C.WORDS).length === 2 && C.WORDS.Q1[1] === "TRAINED ON MANY TABLES THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES" &&
        C.WORDS.Q1[2] === "TRAINED ON MANY TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES" && C.WORDS.Q2[0] === "TRAINING ON MANY TABLES KEEPS THE BALL ALIVE LONGER ON NEW TABLES THAN TRAINING ON ONE" &&
        C.WORDS.Q2[2] === "TRAINING ON MANY TABLES CANNOT BE TOLD APART FROM TRAINING ON ONE ON NEW TABLES");
    const note = src("brain/PINBALL8_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the tables, the balls, the players, the tie rule and the ties-dropped reading registered beside it, the expectations, the files",
        /on table makeVariant\(s\)\*\*, where s is that ball's own seed/.test(note) && /k = 301 to 310; balls 850001 to 850100/.test(note) && /k = 201 to 212,\*\* 100 balls each, seeds \*\*980001 to 981200\*\*/.test(note) && /balls 981301 to 981400/.test(note) &&
        /from battery seed \*\*750000\*\*/.test(note) && /\*\*The round's word is the registered test's: a tie counts against the claim\*\*/.test(note) && /the ties-dropped reading\*\* of each question/.test(note) &&
        /Q1: SHORTER 40, CANNOT 55, LONGER 5\. Ties-dropped: SHORTER 55, CANNOT 40, LONGER 5\./.test(note) && /Q2: LONGER 30, CANNOT 62, SHORTER 8\. Ties-dropped: LONGER 45, CANNOT 47, SHORTER 8\./.test(note) &&
        Object.values(C.WORDS).flat().every((w) => note.includes("`" + w + "`")) && note.includes(C.RESULTS) && /takePinball8\.mjs baseline/.test(note));
});

console.log("\n2. THE ENVIRONMENT");
section(() => {
    const p = new FlightPolicy({ hidden: C.RECIPE.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(ONE.weights));
    const diff = [980001, 980002, 981350].filter((s) => {
        const e1 = C.makeEnv({ tableOf: () => V.HOME, maxSteps: C.RECIPE.maxSteps }), e2 = P5.makeEnv("TIME")({ maxSteps: C.RECIPE.maxSteps }); let o1 = e1.reset(s), o2 = e2.reset(s);
        if (J(o1) !== J(o2)) return true;
        for (let t = 0; t < e1.maxSteps; t++) { const r1 = e1.step(p.act(o1)), r2 = e2.step(p.act(o2)); if (J(r1) !== J(r2)) return true; o1 = r1.obs; o2 = r2.obs; if (r1.done) break; }
        return e1.ret !== e2.ret;
    });
    ok("!! ON ROUND 4'S TABLE THE ENVIRONMENT IS ROUND 5'S TIME ENVIRONMENT, step for step and return for return (round 5's brain, 3 balls)", diff.length === 0, J(diff));
    const t = V.makeVariant(207), bad = [980610, 980611].filter((s) => { const e = C.makeEnv({ tableOf: () => t, maxSteps: C.RECIPE.maxSteps }); let o = e.reset(s), r = null;
        for (let i = 0; i < e.maxSteps; i++) { r = e.step(p.act(o)); o = r.obs; if (r.done) break; }
        const b = C.brainBall(ONE.weights, t, s); return Math.abs(e.ret - b.seconds) > 1e-6 || r.info.points !== b.points || r.info.end !== b.end; });
    ok("!! on a drawn table a brain's return is its seconds of play, and brainBall plays the ball as the environment does (2 balls on table 207)", bad.length === 0, J(bad));
    const e = C.makeEnv({}); e.reset(424242); e.step([0, 0, 0]);
    ok("!! the training environment puts each ball on the table of its own seed, at the plunger's 0.5", C.tableHash(e.sim.table) === C.tableHash(V.makeVariant(424242)) && e.firstStrength === 0.5);
    const homeB = C.brainBall(ONE.weights, V.HOME, 950001), { ret, ...b5 } = P5.brainBall(ONE.weights, 950001, "TIME");
    ok("!! brainBall on round 4's table is round 5's brainBall (round 5's audit ball 950001)", homeB.seconds === b5.seconds && homeB.points === b5.points && homeB.end === b5.end && homeB.launches === b5.launches && homeB.strength === b5.strength);
    const pl = C.playAll("SCRIPTED").slice(0, 2), want = [0, 1].map((j) => ({ k: 201, s: 980001 + j, ...V.playBallV(V.makeVariant(201), 980001 + j, 0.5, V.scriptedOn(V.makeVariant(201))), strength: 0.5 }));
    ok("!! playAll plays each ball on its own table: the first two audit balls by the script on table 201", J(pl) === J(want));
});

console.log("\n3. A TRAINING OF A FEW ITERATIONS");
section(() => {
    const a = C.trainBrain(1, TINY), b = C.trainBrain(1, TINY), c = C.trainBrain(2, TINY);
    ok("!! a training is the same twice and another seed is another brain; its record has the validation balls on their tables, its return their mean seconds",
        a.weightsHash === b.weightsHash && a.validReturn === b.validReturn && c.weightsHash !== a.weightsHash && J(a.valid.map((v) => [v.s, v.k])) === J(C.VALID.map((s, i) => [s, C.validTable(i)])) &&
        Math.abs(a.validReturn - a.valid.reduce((x, v) => x + v.seconds, 0) / 100) < 1e-9 && a.simHash === C.simHash() && a.weights.length === new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }).getParams().length);
    ok("!! the simulation's hash covers round 5's and round 6's variant file", C.simHash() !== P5.simHash() && C.simHash((f) => (f === C.VARIANT_FILE ? Buffer.from("x") : fs.readFileSync(path.join(ENG, f)))) !== C.simHash());
});

console.log("\n4. THE TESTS, ON RECORDS THIS GATE PLANTS");
const HASH = "h".repeat(64), OB = { seed: 1, weightsHash: "o".repeat(16) };
const ball = ([s, k], seconds) => ({ k, s, seconds, points: 100, end: seconds >= 60 ? "time" : "drain", launches: 1, strength: 0.5 });
const sets = C.ballSets(), tabs = [...C.AUDIT_TABLES, 0].map((k) => ({ k, hash: C.tableHash(C.tableOfK(k)) }));
const baseWith = (scr, one = () => 30) => ({ kind: "baseline", simHash: HASH, strength: 0.5, priorSha: C.PRIOR_SHA, oneHash: OB.weightsHash, tables: tabs,
    players: { ONE: sets.map((x) => ball(x, one(x[0]))), SCRIPTED: sets.map((x) => ball(x, scr(x[0]))), NONE: sets.map((x) => ball(x, 5)) } });
const NW = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }).getParams().length, wts = Array.from({ length: NW }, (_, i) => (i % 5) / 10);
function planted(many, champ = 1) {
    const out = C.BRAIN_SEEDS.map((s) => ({ kind: "brain", seed: s, recipe: C.RECIPE, simHash: HASH, weights: wts, weightsHash: C.hashWeights(wts), validReturn: s === champ ? 50 : 40 - s, valid: C.VALID.map((v, i) => ({ s: v, k: C.validTable(i), seconds: 30, points: 0 })) }));
    out.push({ ...out[0], kind: "recheck" }, { kind: "audit", seed: champ, weightsHash: C.hashWeights(wts), balls: sets.map((x) => ball(x, many(x[0]))) });
    return out;
}
const firstK = (n) => (s) => s < 980001 + n;
section(() => {
    const B = baseWith(() => 30), Rl = C.reading(planted((s) => (firstK(700)(s) ? 40 : 30)), B, OB, HASH);
    ok("!! MANY above the script and ONE on 700 balls, 500 ties: Q1 and Q2 LONGER", Rl.checks.length === 0 && Rl.tests.Q1.word === C.WORDS.Q1[0] && Rl.tests.Q2.word === C.WORDS.Q2[0] && Rl.tests.Q1.above === 700 && Rl.tests.Q1.ties === 500, J(Rl.checks));
    const Rs = C.reading(planted((s) => (firstK(700)(s) ? 20 : 30)), B, OB, HASH);
    ok("!! below on 700: SHORTER on both", Rs.tests.Q1.word === C.WORDS.Q1[1] && Rs.tests.Q2.word === C.WORDS.Q2[1]);
    // 700 ties, 300 below, 200 above: the registered word CANNOT (ties against), the ties-dropped reading SHORTER
    const Rt = C.reading(planted((s) => (firstK(300)(s) ? 20 : firstK(500)(s) ? 40 : 30)), B, OB, HASH);
    ok("!! THE WORD COUNTS A TIE AGAINST THE CLAIM AND THE TIES-DROPPED READING DOES NOT: 200 above, 300 below, 700 equal is CANNOT, and SHORTER with ties dropped (p below 0.01)",
        Rt.tests.Q1.word === C.WORDS.Q1[2] && Rt.tests.Q1.ties === 700 && Rt.tests.Q1.dropped.word === C.WORDS.Q1[1] && Rt.tests.Q1.dropped.above === 200 && Rt.tests.Q1.dropped.below === 300 && Rt.tests.Q1.dropped.p < 0.01 &&
        Math.abs(Rt.tests.Q1.dropped.p - P6.signTest([...Array(200).fill(1), ...Array(300).fill(-1)], 0).p) < 1e-15, Rt.tests.Q1.dropped.p.toExponential(3));
    const Rq = C.reading(planted((s) => (firstK(700)(s) ? 40 : 30)), baseWith((s) => (firstK(700)(s) ? 40 : 30), () => 30), OB, HASH);
    ok("!! Q1 AGAINST THE SCRIPT AND Q2 AGAINST ONE: the script equal to MANY on every ball (CANNOT) while ONE is below (LONGER)", Rq.tests.Q1.word === C.WORDS.Q1[2] && Rq.tests.Q1.ties === 1200 && Rq.tests.Q1.dropped.word === C.WORDS.Q1[2] && Rq.tests.Q2.word === C.WORDS.Q2[0]);
    const Rh = C.reading(planted((s) => (s >= 981301 ? 50 : 30)), B, OB, HASH);
    ok("!! THE HOME BALLS ARE NOT WEIGHED: MANY above on all 100 home balls only leaves both words CANNOT, and the home line says 100 above", Rh.tests.Q1.word === C.WORDS.Q1[2] && Rh.tests.Q1.ties === 1200 && Rh.described.homeVsS.above === 100);
    const Rc = C.reading(planted(() => 30, 3), B, OB, HASH);
    ok("the champion is the highest validation return, and the per-table lines are the twelve audit tables in order", Rc.checks.length === 0 && Rc.champ === 3 && J(Rc.perTable.map((t) => t.k)) === J(C.AUDIT_TABLES) && Rc.perTable[0].vsS.ties === 100);
    const tie = planted(() => 30).filter((r) => r.kind === "brain").map((b) => ({ ...b, validReturn: b.seed === 2 || b.seed === 5 ? 60 : 30 }));
    ok("!! a tie for the best validation return goes to the lower seed (brains 2 and 5 tied: brain 2), in any order", C.champion(tie).seed === 2 && C.champion([...tie].reverse()).seed === 2);
    const G = () => planted(() => 30), X = (f) => { const x = G(); f(x); return x; };
    const broke = [
        ["a brain missing", X((x) => x.splice(2, 1))], ["a brain twice", X((x) => x.splice(3, 0, { ...x[3] }))], ["a brain with another recipe", X((x) => { x[3] = { ...x[3], recipe: P5.RECIPE }; })],
        ["a brain on another simulation", X((x) => { x[4] = { ...x[4], simHash: "x" }; })], ["weights not matching their hash", X((x) => { x[6] = { ...x[6], weightsHash: "0" }; })],
        ["validation on other tables", X((x) => { x[7] = { ...x[7], valid: x[7].valid.map((v) => ({ ...v, k: 201 })) }; })], ["a recheck that differs", X((x) => { const i = x.findIndex((r) => r.kind === "recheck"); x[i] = { ...x[i], validReturn: 9 }; })],
        ["no recheck", X((x) => { x.splice(x.findIndex((r) => r.kind === "recheck"), 1); })], ["the audit by a brain that is not the champion", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], seed: 2 }; })],
        ["an audit ball on another table", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.map((b, j) => (j === 150 ? { ...b, k: 201 } : b)) }; })],
        ["no home balls", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.slice(0, 1200) }; })],
        ["an audit ball at full strength", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.map((b, j) => (j === 4 ? { ...b, strength: 1 } : b)) }; })],
        ["a record of no registered kind", X((x) => x.push({ kind: "header" }))]];
    ok("!! checkRecords: nothing on the planted good set; something on every broken one, on another baseline, another ONE, without round 5's brain, and on baseline tables not the rule's",
        C.checkRecords(G(), B, OB, HASH).length === 0 && broke.every(([, L]) => C.checkRecords(L, B, OB, HASH).length > 0) && C.checkRecords(G(), { ...B, simHash: "y" }, OB, HASH).length > 0 &&
        C.checkRecords(G(), { ...B, oneHash: "z" }, OB, HASH).length > 0 && C.checkRecords(G(), B, null, HASH).length > 0 && C.checkRecords(G(), { ...B, tables: tabs.slice(1) }, OB, HASH).length > 0 &&
        C.checkRecords(G(), { ...B, players: { ...B.players, SCRIPTED: B.players.SCRIPTED.slice(1) } }, OB, HASH).length > 0, J(broke.filter(([, L]) => !C.checkRecords(L, B, OB, HASH).length).map(([n]) => n)));
    ok("!! a broken record set is refused by name and nothing is weighed", broke.every(([, L]) => { const r = C.reading(L, B, OB, HASH); return r.tests === null && C.readingLines(r)[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:"; }));
    const L = C.readingLines(Rt);
    ok("readingLines prints the checks, the validation, four players, twelve tables, both tests with their words and ties-dropped readings, the no-correction line, the described line",
        L.length === 1 + 1 + 1 + 4 + 1 + 12 + 6 + 1 + 1 && L[21] === "  " + C.WORDS.Q1[2] && /^  the ties-dropped reading \(registered beside the word, not the word\): 200 above, 300 below; p .*: TRAINED ON MANY TABLES THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES$/.test(L[22]) &&
        L[25].startsWith("  the ties-dropped reading") && L[26] === "  (two tests at alpha 0.01 each, no correction across them)" && /^described: on seconds, MANY against NONE /.test(L[27]), J(L.slice(20, 23)));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: baseline, run (with --jobs N), read, brain S, recheck, audit -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["brain", "8"])) === J({ cmd: "brain", seed: 8 }) &&
        J(C.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) && [["brain", "9"], ["brain", "01"], ["brain"], ["audit", "x"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takePinball8.mjs");
    ok("!! the command is this round's: the baseline once and before training, round 5's records by their sha, every brain once, brain 1 again, the champion's audit after, no score printed",
        /import \* as P from "\.\/pinball8\.mjs"/.test(c) && /is there already: the bar is recorded once/.test(c) && /if \(!fs\.existsSync\(BASE\)\) \{ console\.error\(`\$\{P\.BASELINE\} is not there: the bar is recorded and committed before any training/.test(c) &&
        /=== P\.PRIOR_SHA \? P\.oneBrainOf\(/.test(c) && /for \(const s of P\.BRAIN_SEEDS\) if \(!have\.some/.test(c) && /\{ \.\.\.P\.trainBrain\(P\.BRAIN_SEEDS\[0\]\), kind: "recheck" \}/.test(c) &&
        /P\.auditOf\(P\.champion\(brains\)\)/.test(c) && /no score is printed/.test(c) && !/pinball[1-7]\.mjs/.test(c) && !/IMG/.test(c));
    const me = src("tools/ship/pinball8-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/C\.trainBrain\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! THIS GATE TRAINS ONLY WITH A RECIPE OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length === 3 && calls.every((x) => /, TINY$/.test(x)) &&
        !/path\.join\(ENG, C\.(RESULTS|BASELINE)\)|src\(C\.(RESULTS|BASELINE)\)/.test(me) && !new RegExp("child" + "_process|spa" + "wn\\(").test(me), J(calls));
});

// === THE VERDICT (brain/PINBALL8_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at e03cc0a81 before it was read, and is read here from the file; three of the champion's audit balls played again)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    const R = C.reading(lines, JSON.parse(src(C.BASELINE)), ONE);
    ok("!! the results file is the one the run wrote: 10 records (8 brains, the recheck, the audit), sha256 d02521937f477...", lines.length === 10 && createHash("sha256").update(bytes).digest("hex") === "d02521937f47798a655ff8d804ac59fe1630596c4115e7e334d21b95c5dc8b7c");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 8 MANY brains once with the recipe on the drawn tables, brain 1 the same twice, the champion the one the records choose, the baseline round 5's TIME brain 1, SCRIPTED and NONE, every audit and home ball once for every player on its own table, every launch at 0.5",
        "MANY validation mean seconds by brain: 1 32.90, 2 36.01, 3 38.19, 4 37.31, 5 40.98, 6 36.01, 7 38.56, 8 38.00; the champion is brain 5",
        "player     mean s  median s  mean pts  median pts  alive at 60 s   (the twelve new tables, 1200 balls)",
        "MANY        37.77     41.36      1540        1500            453",
        "ONE         35.78     36.19      1629        1500            418",
        "SCRIPTED    40.23     48.94      1131        1000            530",
        "NONE         5.23      5.36       131         100              0",
        "table  slope  gap     bumpers  MANY s  ONE s  SCRIPTED s   MANY against SCRIPTED on seconds",
        "  201  29.44   0.188        4   32.90  29.94       34.53   39 above, 47 below, 14 equal",
        "  202  27.67  -0.163        2   39.12  42.00       46.24   22 above, 46 below, 32 equal",
        "  203  30.01  -0.106        3   46.41  40.53       48.82   33 above, 37 below, 30 equal",
        "  204  27.70  -0.159        2   41.49  38.99       40.21   34 above, 30 below, 36 equal",
        "  205  25.16  -0.385        3   56.10  56.60       56.91   9 above, 9 below, 82 equal",
        "  206  23.32  -0.225        4   47.64  50.12       40.52   40 above, 24 below, 36 equal",
        "  207  20.41   0.185        3   29.63  30.43       34.22   37 above, 54 below, 9 equal",
        "  208  31.61   0.346        4   27.43  25.01       29.34   44 above, 51 below, 5 equal",
        "  209  22.47   0.266        4   32.99  25.79       37.71   37 above, 58 below, 5 equal",
        "  210  23.15   0.112        4   38.25  32.84       40.61   40 above, 47 below, 13 equal",
        "  211  22.40   0.242        2   29.23  29.65       34.64   39 above, 52 below, 9 equal",
        "  212  20.30   0.283        4   32.03  27.51       38.95   40 above, 56 below, 4 equal",
        "Q1 (seconds of play, MANY against SCRIPTED, the same ball, the twelve new tables): 414 above, 511 below, 275 equal; exact two-sided p 1.000e+0",
        "  TRAINED ON MANY TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES",
        "  the ties-dropped reading (registered beside the word, not the word): 414 above, 511 below; p 1.583e-3: TRAINED ON MANY TABLES THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES",
        "Q2 (seconds of play, MANY against ONE, the same ball, the twelve new tables): 525 above, 412 below, 263 equal; exact two-sided p 1.000e+0",
        "  TRAINING ON MANY TABLES CANNOT BE TOLD APART FROM TRAINING ON ONE ON NEW TABLES",
        "  the ties-dropped reading (registered beside the word, not the word): 525 above, 412 below; p 2.493e-4: TRAINING ON MANY TABLES KEEPS THE BALL ALIVE LONGER ON NEW TABLES THAN TRAINING ON ONE",
        "  (two tests at alpha 0.01 each, no correction across them)",
        "described: on seconds, MANY against NONE 1110 above, 57 below, 33 equal; on points, MANY against SCRIPTED 709 above, 385 below, 106 equal; at home (round 4's table, balls 981301 to 981400) MANY 42.27 s a ball, against SCRIPTED 45 above, 37 below, 18 equal, against ONE 45 above, 35 below, 20 equal"]), J(C.readingLines(R).slice(20, 26)));
    ok("!! *** Q1 TRAINED ON MANY TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES (414 to 511, 275 equal) ***", R.tests.Q1.word === C.WORDS.Q1[2] && R.tests.Q1.above === 414 && R.tests.Q1.below === 511 && R.tests.Q1.ties === 275);
    ok("!! *** Q2 TRAINING ON MANY TABLES CANNOT BE TOLD APART FROM TRAINING ON ONE ON NEW TABLES (525 to 412, 263 equal) ***", R.tests.Q2.word === C.WORDS.Q2[2] && R.tests.Q2.above === 525 && R.tests.Q2.below === 412 && R.tests.Q2.ties === 263);
    ok("!! the ties-dropped readings, registered beside the words and not the words: Q1 SHORTER at p 1.6e-3, Q2 LONGER at p 2.5e-4", R.tests.Q1.dropped.word === C.WORDS.Q1[1] && R.tests.Q2.dropped.word === C.WORDS.Q2[0] &&
        R.tests.Q1.dropped.p > 1.55e-3 && R.tests.Q1.dropped.p < 1.65e-3 && R.tests.Q2.dropped.p > 2.45e-4 && R.tests.Q2.dropped.p < 2.55e-4, `${R.tests.Q1.dropped.word} ${R.tests.Q2.dropped.word}`);
    const champ = lines.find((r) => r.kind === "brain" && r.seed === 5), audit = lines.find((r) => r.kind === "audit"), diff = [], played = [];
    for (const i of [0, 599, 1199]) { const b = audit.balls[i]; played.push(b.s); const again = { k: b.k, ...C.brainBall(champ.weights, C.tableOfK(b.k), b.s) }; delete again.ret; if (J(again) !== J(b)) diff.push(b.s); }
    ok("!! PLAYED AGAIN AFTER THE READING (chosen before it: the first, middle and last audit balls): the champion's balls 980001, 980600 and 981200 give their records to the bit", audit.seed === 5 && audit.weightsHash === champ.weightsHash &&
        J(played) === J([980001, 980600, 981200]) && diff.length === 0, J({ played, diff }));
    const note = src("brain/PINBALL8_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the run, the ties-dropped readings, the after-seeing part, every expectation against what came",
        /## 7\. The result/.test(note) && res.includes(`\`${R.tests.Q1.word}\``) && res.includes(`\`${R.tests.Q2.word}\``) && /e03cc0a81/.test(res) && /in one run of 113\.5 minutes at 2 jobs, with no restart/.test(res) &&
        /Q1 414 to 511, p 1\.6e-3, SHORTER; Q2 525 to 412, p 2\.5e-4, LONGER/.test(res) && /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) && /The champion is brain 5/.test(res) &&
        /Q1 SHORTER \(40\): \*\*did not come\*\*/.test(res) && /Q1 CANNOT \(55\): \*\*came\*\*/.test(res) && /Q1 LONGER \(5\): \*\*did not come\*\*/.test(res) && /Ties-dropped Q1 SHORTER \(55\): \*\*came\*\*/.test(res) &&
        /Q2 LONGER \(30\): \*\*did not come\*\*/.test(res) && /Q2 CANNOT \(62\): \*\*came\*\*/.test(res) && /Q2 SHORTER \(8\): \*\*did not come\*\*/.test(res) && /Ties-dropped Q2 LONGER \(45\): \*\*came\*\*/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "swek-brains-play-pinball"')[1].split("},")[0];
    ok("the backlog row says round 8 is DONE, names section 7, both words and the ties-dropped readings", /ROUND 8 DONE -- read 2026-12-17 \(brain\/PINBALL8_WIP\.md section 7, results e03cc0a81\): TRAINED ON MANY TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES .*TRAINING ON MANY TABLES CANNOT BE TOLD APART FROM TRAINING ON ONE ON NEW TABLES .*SHORTER than the script \(p 1\.6e-3\) and LONGER than training on one \(p 2\.5e-4\)/.test(row) && /round 8 was TAKEN 2026-12-17/.test(row) && !/ROUND 8 TAKEN/.test(row));
    const post = src("tools/ship/pinball8-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing, runs no audit and starts no process: it plays three balls again", !/C\.(trainBrain|auditOf|baseline)\(/.test(post) && (post.match(/C\.brainBall\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\npinball8-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
