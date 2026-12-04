// WebGLEngine/tools/ship/flyEscapeMemoryStep-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeMemoryStep-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with recipes of a few iterations,
// reads no record of the round's, and starts no process)
//
// THE GATE OF ESCAPE ROUND 13 (registered in brain/FLY_ESCAPE_MEMORY_STEP_WIP.md before tools/ship/flyEscapeMemoryStep.mjs and tools/ship/takeFlyEscapeMemoryStep.mjs existed): why the
// fly's circuit with memory fails a third of its trainings.
//
//   1  THE ROUND'S NUMBERS      the draws (none any escape round trained), the three recipes, the words, the failure mark; the registration says the same
//   2  THE TRAINING             a job is round 12's training of the fly's circuit with memory with the way's recipe, tagged; the smaller step changes it; a longer training is the same walk, longer
//   3  THE RECORDS              made here, scores planted: S1, S2 and L1 each better, worse and not told; S2 and L1 McNemar's over the draws where one fails; the broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no training of the round's draws, no read of its records
// SABOTAGE LOG (2026-12-04) -- byte-safe runner, this gate alone, rows red: T1 the draws round 12's 5 | T2 SMALL with lr halved only 1 | T3 LONG 299 iterations 2 | T4 the round without
//   memory 2 | T5 S1's pairs reversed 3 | T6 S2 over every draw 4 | T7 L1 against SMALL 2 | T8 S2 at alpha 0.05 1 | T9 the failure mark 0.70 1 | T10 LONG's walk unchecked 1 | T11 the recipe
//   unchecked 1 | T12 the recheck's way unchecked 1 | T13 the untrained fly unchecked 1 | T14 the command rechecks BASE 1 | T15 the command leaves LONG out 1 | T16 a round draw trained before
//   the verdict 2 | T17 an expectation moved 1 | T18 every history to BASE's last iteration 2. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeMemoryStep.mjs";
import * as C12 from "./flyEscapeFishMemory.mjs";
import * as R3 from "./flyEscapeFresh.mjs";
import * as R4 from "./flyEscapeMemory.mjs";
import * as R2 from "./flyEscapeReflex.mjs";
import * as E1 from "./flyEscape.mjs";
import * as V6 from "./flyEscapeDegree.mjs";
import * as V7 from "./flyEscapeSplit.mjs";
import * as V8 from "./flyEscapeFibres.mjs";
import * as V9 from "./flyEscapeHabituate.mjs";
import * as V10 from "./flyEscapeCoact.mjs";
import * as V11 from "./flyEscapeFibreOnly.mjs";
import { signTest } from "./voxelHome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPES.BASE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), TSMALL = Object.freeze({ ...TINY, lr: 0.025, sigma: 0.07 });
const T4 = Object.freeze({ ...TINY, iters: 4 }), T8 = Object.freeze({ ...TINY, iters: 8 });

console.log("flyEscapeMemoryStep-selfcheck -- escape round 13 (why the fly's circuit with memory fails): the numbers, the training, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! draws 401 to 448; three ways a draw: BASE, SMALL, LONG", J(C.DRAWS) === J(Array.from({ length: 48 }, (_, k) => 401 + k)) && J(C.WAYS) === J(["BASE", "SMALL", "LONG"]));
    const used = new Set([...E1.SEEDS, ...R2.SEEDS, ...R3.SEEDS, ...R4.SEEDS, ...V6.DRAWS, ...V7.DRAWS, ...V8.DRAWS, ...V9.SEEDS, ...V10.SEEDS, ...V11.SEEDS, ...C12.DRAWS]);
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (rounds 1 to 12: draws 1 to 208 and 301 to 332), nor the gate's own", C.DRAWS.every((s) => !used.has(s)) && Math.max(...used) === 332 && !C.DRAWS.includes(OWN) && !used.has(OWN));
    ok("!! BASE is round 3's recipe (round 12's); SMALL lr 0.025 and sigma 0.07 and nothing else; LONG iters 300 and nothing else", J(C.RECIPES.BASE) === J(R3.RECIPE) && J(C.RECIPES.BASE) === J(C12.RECIPE) &&
        J(C.RECIPES.SMALL) === J({ ...R3.RECIPE, lr: 0.025, sigma: 0.07 }) && J(C.RECIPES.LONG) === J({ ...R3.RECIPE, iters: 300 }));
    ok("!! round 12's fly: round 3's start and report, memory, these draws; the fly's circuit 824 weights", C.ROUND.START === "reflex" && C.ROUND.REPORT === "return" && C.ROUND.MEMORY === true && J(C.ROUND.SEEDS) === J(C.DRAWS) && C.WEIGHT === 824 && C12.WEIGHTS.FLY === 824);
    ok("!! the words, alpha 0.01, the floors, the failure mark 0.72, the results file, the iterations both histories hold", J(C.WORDS.S1) === J(["A SMALLER STEP TRAINS THE FLY'S CIRCUIT WITH MEMORY TO A BETTER ESCAPE", "A SMALLER STEP TRAINS THE FLY'S CIRCUIT WITH MEMORY TO A WORSE ESCAPE", "A SMALLER STEP CANNOT BE TOLD APART FROM ROUND 3'S FOR THE FLY'S CIRCUIT WITH MEMORY"]) &&
        J(C.WORDS.S2) === J(["A SMALLER STEP FAILS FEWER TRAININGS", "A SMALLER STEP FAILS MORE TRAININGS", "A SMALLER STEP'S FAILURES CANNOT BE TOLD APART FROM ROUND 3'S"]) &&
        J(C.WORDS.L1) === J(["300 ITERATIONS FAIL FEWER TRAININGS THAN 150", "300 ITERATIONS FAIL MORE TRAININGS THAN 150", "300 ITERATIONS' FAILURES CANNOT BE TOLD APART FROM 150'S"]) &&
        C.ALPHA === 0.01 && C.FLOORS.reflex === 0.6465 && C.FAIL_BELOW === 0.72 && C.RESULTS === "brain/flyEscapeMemoryStepRound.jsonl" && J(C.SHARED_ITS) === J([0, 50, 100]));
    const note = src("brain/FLY_ESCAPE_MEMORY_STEP_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the recipes, the tests, the expectations", /\*\*Draws 401 to 448\*\* \(48\), none trained by any escape round \(rounds 1 to 12 used 1 to 208 and 301 to 332\)/.test(note) &&
        /\*\*SMALL\*\*: BASE with lr 0\.025 and sigma 0\.07 \(both halved\)/.test(note) && /\*\*LONG\*\*: BASE with iters 300/.test(note) && /the exact sign test over the 48 pairs/.test(note) && /exact sign\s?test \(McNemar's\)/.test(note) &&
        /S2 FEWER: 40/.test(note) && /S1 BETTER: 45\. S1 WORSE: 5\. L1 FEWER: 45/.test(note) && /BASE fails 10 to 22 of 48 \(a third is 16\): 80/.test(note));
});

const T = {};
console.log("\n2. THE TRAINING (draw 900, recipes of a few iterations)");
section(() => {
    T.b = C.trainJob("BASE", OWN, TINY); T.s = C.trainJob("SMALL", OWN, TSMALL);
    ok("!! A JOB IS ROUND 12'S TRAINING OF THE FLY'S CIRCUIT WITH MEMORY, tagged with the way", J(T.b) === J({ ...C12.trainJob("FLY", true, OWN, TINY), way: "BASE" }) && J(T.b) === J({ ...C.ROUND.trainOne("FLY", OWN, TINY), mem: true, way: "BASE" }) && T.b.weightCount === 824 && T.s.way === "SMALL");
    ok("!! THE SMALLER STEP CHANGES THE TRAINING, from the same start", T.s.weightsHash !== T.b.weightsHash && J(T.s.recipe) === J(TSMALL));
    const a = C.trainJob("LONG", OWN, T4), b = C.trainJob("LONG", OWN, T8);
    ok("!! A LONGER TRAINING IS THE SAME WALK, LONGER: 8 iterations' history at 0 to 3 is 4 iterations' to the bit, and its point handed back at least as good on the battery", a.history.length === 4 && b.history.length === 8 &&
        J(b.history.slice(0, 4)) === J(a.history) && Math.max(...b.history.map((h) => h.ret)) >= Math.max(...a.history.map((h) => h.ret)), J([a.history.map((h) => h.ret), b.history.map((h) => h.ret)]));
    const fl = C.floorsOf();
    ok("!! THE START IS THE REFLEX: the floors the registration's, the untrained fly the reflex's score, with memory", Object.keys(C.FLOORS).every((k) => Math.abs(fl[k].score - C.FLOORS[k]) < 5e-5) && fl.untrained.FLY === fl.reflex.score && fl.mem === true, J(fl.untrained));
});

// Records made here: the gate's own BASE training carried to every draw and way with a planted score; histories where both say, the same.
const HIST = (way) => [0, 50, 100, C.RECIPES[way].iters - 1].map((it) => ({ it, ret: 0.6 + it / 1e4, lived: 0.9 }));
function make(scoreOf) {
    const out = [];
    for (const s of C.DRAWS) for (const w of C.WAYS) out.push({ ...T.b, s, way: w, recipe: { ...C.RECIPES[w] }, history: HIST(w), score: scoreOf(w, s) });
    const f = out.find((r) => r.way === "SMALL" && r.s === 401); out.push({ ...f, kind: "recheck" });
    out.push({ kind: "floors", mem: true, ...Object.fromEntries(Object.entries(C.FLOORS).map(([k, v]) => [k, { score: v, alive: 150, fed: 0.5, passes: 1, fledPass: 0, strikes: 1, caught: 0 }])), untrained: { FISH: C.FLOORS.reflex, FLY: C.FLOORS.reflex } });
    return out;
}
const wig = (s) => ((s * 7919) % 101) / 10000;                     // 0 to 0.01, moving draw to draw
const failsOn = (s, n) => (s - 401) < n;                             // the first n draws fail
const P = (base, small, long) => (w, s) => (w === "BASE" ? base(s) : w === "SMALL" ? small(s) : long(s));

console.log("\n3. THE RECORDS (made here, scores planted)");
section(() => {
    const good = P((s) => (failsOn(s, 16) ? 0.6 : 0.73) + wig(s), (s) => (failsOn(s, 2) ? 0.6 : 0.735) + wig(s), (s) => (failsOn(s, 3) ? 0.6 : 0.73) + wig(s));
    ok("!! the made records pass the checks", C.checkRecords(make(good)).length === 0, C.checkRecords(make(good)).slice(0, 3).join("; "));
    const Rb = C.reading(make(good));
    const Rw = C.reading(make(P((s) => (failsOn(s, 2) ? 0.6 : 0.735) + wig(s), (s) => (failsOn(s, 16) ? 0.6 : 0.73) + wig(s), (s) => (failsOn(s, 16) ? 0.6 : 0.73) + wig(s))));
    const Rn = C.reading(make(P((s) => (failsOn(s, 8) ? 0.6 : 0.73) + wig(s), (s) => ((s - 401) % 2 ? 0.74 : 0.72) + (failsOn(s, 9) && s > 401 && s < 410 ? -0.13 : 0) + wig(s) - 0.005, (s) => (failsOn(s, 8) ? 0.6 : 0.73) + wig(s))));
    ok("!! THE PLANTED SCORES: SMALL above BASE on every draw and failing 2 to BASE's 16, LONG 3: BETTER, FEWER, FEWER; the other way round: WORSE, MORE, and LONG failing as BASE: not told",
        Rb.S1.word === C.WORDS.S1[0] && Rb.S2.word === C.WORDS.S2[0] && Rb.L1.word === C.WORDS.L1[0] && Rw.S1.word === C.WORDS.S1[1] && Rw.S2.word === C.WORDS.S2[1] && Rw.L1.word === C.WORDS.L1[1] &&
        Rn.S1.word === C.WORDS.S1[2] && Rn.S2.word === C.WORDS.S2[2] && Rn.L1.word === C.WORDS.L1[2], J([Rb, Rw, Rn].map((R) => [R.S1.p, R.S2.p, R.L1.p])));
    // McNemar's counts only the draws where exactly one fails: the same failures on other draws are not told, however many
    const Rm = C.reading(make(P((s) => (failsOn(s, 10) ? 0.6 : 0.73) + wig(s), (s) => (s >= 403 && s < 413 ? 0.6 : 0.73) + wig(s) + 0.0001, (s) => (failsOn(s, 10) ? 0.6 : 0.73) + wig(s))));
    ok("!! S2 IS McNEMAR'S: 10 failures each on draws overlapping by 8 -- 2 draws where only SMALL fails and 2 where only BASE does -- is not told, and its sign test is over those 4", Rm.S2.n === 4 && Rm.S2.above === 2 && Rm.S2.below === 2 && Rm.S2.word === C.WORDS.S2[2] &&
        Rm.S2.failsA === 10 && Rm.S2.failsB === 10, J(Rm.S2));
    let k = 0, pk = 1; for (k = 6; k < 20; k++) { pk = signTest(Array.from({ length: k }, () => 1), 0).p; if (pk <= 0.05) break; }   // the fewest rescues told at 0.05
    const Ra = C.reading(make(P((s) => (failsOn(s, k) ? 0.6 : 0.73) + wig(s), (s) => 0.73 + wig(s), (s) => (failsOn(s, k) ? 0.6 : 0.73) + wig(s))));
    ok(`!! ALPHA IS 0.01: ${k} rescues and none broken (p ${pk.toExponential(2)}, told at 0.05) is ${pk <= 0.01 ? "told" : "not told"}`, Ra.S2.p === pk && (pk <= 0.01 ? Ra.S2.word === C.WORDS.S2[0] : Ra.S2.word === C.WORDS.S2[2]) && pk > 0.01);
    const v = make(good), scr = (w) => C.DRAWS.map((s) => v.find((r) => r.kind === "draw" && r.way === w && r.s === s).score), s1 = signTest(scr("SMALL").map((x, i) => x - scr("BASE")[i]), 0);
    ok("!! S1 IS THE EXACT SIGN TEST OF THE PAIRS BY DRAW, a tie counted against the claim (the two draws both fail with the same score)", Rb.S1.p === s1.p && Rb.S1.above === 46 && Rb.S1.ties === 2 && Rb.S1.n === 48 && s1.p > signTest(Array.from({ length: 46 }, () => 1), 0).p);
    const g = Rb.groups.BASE;
    ok("!! DESCRIBED: each way's mean and failures, those below the reflex, the battery at iteration 0; which of BASE's failures each rescues and which passes it breaks", g.n === 48 && g.failed === 16 && g.belowReflex === 16 && Rb.groups.SMALL.failed === 2 && Rb.groups.LONG.failed === 3 &&
        Math.abs(g.it0 - 0.6) < 1e-12 && J(Rb.baseFailed) === J(C.DRAWS.slice(0, 16)) && J(Rb.rescued.SMALL) === J(C.DRAWS.slice(2, 16)) && J(Rb.rescued.LONG) === J(C.DRAWS.slice(3, 16)) && J(Rb.broken.SMALL) === "[]" && J(Rw.broken.SMALL) === J(C.DRAWS.slice(2, 16)));
    const bad = (f) => { const x = make(good); f(x); return C.checkRecords(x); }, at = (x, w, s) => x.find((r) => r.kind === "draw" && r.way === w && r.s === s);
    const cases = [["a training missing", (x) => x.splice(x.indexOf(at(x, "SMALL", 410)), 1), /SMALL draw 410 is there 0 times/], ["a training twice", (x) => x.push(at(x, "LONG", 405)), /LONG draw 405 is there 2 times/],
        ["a training without memory", (x) => { at(x, "BASE", 406).mem = false; }, /BASE draw 406 is not a registered training/], ["another arm", (x) => { at(x, "BASE", 407).arm = "FISH"; }, /BASE draw 407 is not a registered training/],
        ["a way of no name", (x) => { at(x, "BASE", 408).way = "TINY"; }, /TINY draw 408 is not a registered training/], ["SMALL with BASE's recipe", (x) => { at(x, "SMALL", 409).recipe = { ...C.RECIPES.BASE }; }, /SMALL draw 409 was trained with another recipe/],
        ["LONG at 299 iterations", (x) => { at(x, "LONG", 411).recipe.iters = 299; }, /LONG draw 411 was trained with another recipe/], ["another weight count", (x) => { at(x, "BASE", 412).weightCount = 823; }, /BASE draw 412 has 823 weights/],
        ["weights not their hash", (x) => { at(x, "SMALL", 413).weightsHash = "0".repeat(16); }, /SMALL draw 413's weights are not/], ["a score of 1.2", (x) => { at(x, "BASE", 414).score = 1.2; }, /BASE draw 414 has no score/],
        ["LONG's history ending at 149", (x) => { at(x, "LONG", 415).history = HIST("BASE"); }, /LONG draw 415 has no history from iteration 0 to 299/], ["another wiring", (x) => { at(x, "BASE", 416).edgesHash = "x"; }, /BASE draw 416's wiring is not the fly's circuit's/],
        ["LONG's walk not BASE's", (x) => { at(x, "LONG", 417).history[1] = { it: 50, ret: 0.1, lived: 0.9 }; }, /LONG draw 417's walk is not BASE's at iterations 0, 50, 100/],
        ["BASE's history without iteration 50", (x) => { at(x, "BASE", 418).history = at(x, "BASE", 418).history.filter((h) => h.it !== 50); }, /LONG draw 418's walk is not BASE's/],
        ["no recheck", (x) => x.splice(x.findIndex((r) => r.kind === "recheck"), 1), /trained a second time/], ["a recheck that differs", (x) => { x.find((r) => r.kind === "recheck").score += 1e-9; }, /trained a second time/],
        ["a recheck of BASE", (x) => { x.find((r) => r.kind === "recheck").way = "BASE"; }, /trained a second time/], ["the floors missing", (x) => x.splice(x.findIndex((r) => r.kind === "floors"), 1), /the floors with memory are not there/],
        ["a floor moved", (x) => { x.find((r) => r.kind === "floors").hide.score = 0.51; }, /the floors with memory are not there/], ["the floors without memory", (x) => { x.find((r) => r.kind === "floors").mem = false; }, /the floors with memory are not there/],
        ["an untrained fly off the reflex", (x) => { x.find((r) => r.kind === "floors").untrained.FLY = 0.65; }, /the untrained fly does not score the reflex/], ["a record of no kind", (x) => x.push({ kind: "tdraw" }), /a record of no registered kind/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([n]) => n);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    const Rx = C.reading((() => { const x = make(good); at(x, "SMALL", 420).score = 2; return x; })());
    ok("!! a failed check leaves the tests unweighed and readingLines says so first", Rx.S1 === null && Rx.S2 === null && Rx.L1 === null && C.readingLines(Rx)[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
    const LL = C.readingLines(Rb);
    ok("readingLines prints the checks, the three ways, S1, S2 and L1 and their words, and the rescues", /^the checks hold: 144 trainings/.test(LL[0]) && LL.filter((l) => /^(BASE|SMALL|LONG) /.test(l)).length === 3 &&
        LL.includes("  A SMALLER STEP TRAINS THE FLY'S CIRCUIT WITH MEMORY TO A BETTER ESCAPE") && LL.includes("  A SMALLER STEP FAILS FEWER TRAININGS") && LL.includes("  300 ITERATIONS FAIL FEWER TRAININGS THAN 150") &&
        /^described: BASE fails draws 401, .*; SMALL passes 14 of them .* and fails 0 BASE passes \(none\); LONG passes 13 of them/.test(LL.at(-1)), LL.at(-1).slice(0, 160));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job WAY S for the three ways and the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) && J(C.parseArgs(["job", "LONG", "405"])) === J({ cmd: "job", way: "LONG", s: 405 }) && J(C.parseArgs(["floors"])) === J({ cmd: "floors" }) && J(C.parseArgs(["recheck"])) === J({ cmd: "recheck" }) &&
        [["job", "TINY", "405"], ["job", "BASE", "400"], ["job", "BASE", "449"], ["job", "SMALL", "900"], ["job", "BASE"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeMemoryStep.mjs");
    ok("!! the command is this round's: every way of every draw, SMALL draw 401 a second time, the floors with memory once, no score printed", /FP\.trainJob\(args\.way, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\("SMALL", FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) for \(const w of \["LONG", "BASE", "SMALL"\]\)/.test(c) && /import \* as FP from "\.\/flyEscapeMemoryStep\.mjs"/.test(c) && /no score is printed/.test(c) &&
        !/FishMemory|FISH/.test(c));
    const me = src("tools/ship/flyEscapeMemoryStep-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0];
    const calls = [...pre.matchAll(/C(?:12)?\.trainJob\(([^)]*)\)|C\.ROUND\.trainOne\(([^)]*)\)/g)].map((m) => m[1] || m[2]), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH RECIPES OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && calls.length === 6 && calls.every((x) => /OWN, (TINY|TSMALL|T4|T8)$/.test(x)) && reads.length === 0 &&
        !/import[^;]*child_process/.test(me), J([calls, reads.map((m) => m[1])]));
});

// === THE VERDICT (brain/FLY_ESCAPE_MEMORY_STEP_WIP.md section 7): the only trainings of the round's draws and reads of its records are below this line
console.log(`\nflyEscapeMemoryStep-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
