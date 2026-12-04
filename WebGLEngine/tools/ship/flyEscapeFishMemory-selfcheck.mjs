// WebGLEngine/tools/ship/flyEscapeFishMemory-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeFishMemory-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with a two-iteration recipe,
// reads no record of the round's, and starts no process)
//
// THE GATE OF ESCAPE ROUND 12 (registered in brain/FLY_ESCAPE_FISH_MEMORY_WIP.md before tools/ship/flyEscapeFishMemory.mjs and tools/ship/takeFlyEscapeFishMemory.mjs existed): the fish's
// circuit with memory, asked properly.
//
//   1  THE ROUND'S NUMBERS      the draws (none any escape round trained), round 3's recipe, the three trainings, the words; the registration says the same
//   2  THE TRAINING             a job is the factory's training with or without memory, tagged; memory changes it and adds no weight; the start is the reflex both ways
//   3  THE RECORDS              made here, scores planted: F1 and F2 each better, worse and not told; the tests the sign test's and the rank-sum's; the broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no training of the round's draws, no read of its records
//   5  THE VERDICT              the results file as committed unread at 9df8c7a54, read from the file: the checks, the reading to the line, F1 and F2, the failures, re-scores, the expectations, the note
// SABOTAGE LOG (2026-12-03) -- byte-safe runner, this gate alone, rows red: E1 draws from 200 5 | E2 WITHOUT given memory too 3 | E3 FLY trained without memory 4 | E4 F1 the pairs
//   reversed 3 | E5 F1 pairs not by draw 0 | E6 F2 against FISH without memory 0 | E7 a tie counted for the claim 0 | E8 alpha 0.05 0 | E9 the recipe unchecked 1 | E10 the weight count
//   unchecked 1 | E11 the floors without memory not asked 1 | E12 the untrained fly not the reflex 1 | E13 the recheck's score not compared 1 | E14 the failure mark 0.7 2 | E15 the command
//   trains the recheck without memory 1 | E16 the command writes one floors only 1 | E17 a round draw trained before the verdict 1 | E18 an expectation moved 1. Restored, sha256 all identical.
//   FINDINGS: E5, E6 and E8 went 0 red because the planted scores were too clean to tell them apart; section 3 now plants a gain over a score that moves draw to draw (pairing matters), FISH
//   without memory above FISH with and FLY below (the other arm matters), and a gap told at 0.05 and not at 0.01 (alpha matters). Run again: E5 1, E6 1, E8 1 red. E7 WAS THE WRONG SABOTAGE,
//   not a gap: with 32 pairs a told count is at least 24, so the other side and the ties together are at most 8, and the direction it changed can never decide a word; a tie counts against
//   the claim in signTest's p, which is over all 32 (tools/ship/voxelHome.mjs, shared and not edited here).
// THE VERDICT'S SABOTAGES (2026-12-03, after the reading, the same runner, this gate alone): V1 a record's score changed in the last place 2 | V2 F2's direction reversed 7 | V3 the failure
//   mark 0.70 4 | V4 F1's pairs reversed 6 | V5 the note's F1 says HELPS 1 | V6 the note names another commit 1 | V7 the note drops what it does not mean 1 | V8 the note's F2 expectation 65 2 |
//   V9 every re-score without memory 1 | V10 a training after the marker 1 | V11 the note says the failures are all of it 1. None went 0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeFishMemory.mjs";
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
import { rankSum, unpackWeights } from "./paintingFly.mjs";
import { createHash } from "node:crypto";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 });

console.log("flyEscapeFishMemory-selfcheck -- escape round 12 (the fish's circuit with memory): the numbers, the training, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! draws 301 to 332; three trainings a draw: FISH with memory, FISH without, FLY with memory", J(C.DRAWS) === J(Array.from({ length: 32 }, (_, k) => 301 + k)) && J(C.JOBS) === J([["FISH", true], ["FISH", false], ["FLY", true]]));
    const used = new Set([...E1.SEEDS, ...R2.SEEDS, ...R3.SEEDS, ...R4.SEEDS, ...V6.DRAWS, ...V7.DRAWS, ...V8.DRAWS, ...V9.SEEDS, ...V10.SEEDS, ...V11.SEEDS]);
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (rounds 1 to 11: draws 1 to 208), nor the gate's own", C.DRAWS.every((s) => !used.has(s)) && Math.max(...used) === 208 && !C.DRAWS.includes(OWN) && !used.has(OWN));
    ok("!! round 3's recipe, start and report; memory WITH and not WITHOUT; both on these draws; FISH 664 weights, FLY 824", J(C.RECIPE) === J(R3.RECIPE) && J(C.WITHOUT.RECIPE) === J(R3.RECIPE) && C.WITH.START === "reflex" && C.WITH.REPORT === "return" &&
        C.WITH.MEMORY === true && C.WITHOUT.MEMORY === false && J(C.WITH.SEEDS) === J(C.DRAWS) && J(C.WITHOUT.SEEDS) === J(C.DRAWS) && C.WEIGHTS.FISH === 664 && C.WEIGHTS.FLY === 824 && C.WITHOUT.WEIGHTS.FISH === 664);
    ok("!! the words, alpha 0.01, the floors, the failure mark 0.72, the results file", J(C.WORDS.F1) === J(["MEMORY HELPS THE FISH'S CIRCUIT ESCAPE", "MEMORY HURTS THE FISH'S CIRCUIT", "MEMORY CANNOT BE TOLD APART FROM NONE FOR THE FISH'S CIRCUIT"]) &&
        J(C.WORDS.F2) === J(["WITH MEMORY THE FISH'S CIRCUIT ESCAPES BETTER THAN THE FLY'S", "WITH MEMORY THE FISH'S CIRCUIT ESCAPES WORSE THAN THE FLY'S", "WITH MEMORY THE FISH'S CIRCUIT CANNOT BE TOLD APART FROM THE FLY'S"]) &&
        C.ALPHA === 0.01 && C.FLOORS.reflex === 0.6465 && C.FAIL_BELOW === 0.72 && C.RESULTS === "brain/flyEscapeFishMemoryRound.jsonl");
    const note = src("brain/FLY_ESCAPE_FISH_MEMORY_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the trainings, the tests, the expectations", /\*\*Draws 301 to 332\*\* \(32\), none trained by any escape round \(rounds 1 to 11 used 1 to 208\)/.test(note) &&
        /\*\*FISH with memory, FISH without, FLY with memory\*\* -- 96 trainings/.test(note) && /the exact sign test over the 32 pairs/.test(note) && /the exact rank-sum, 32 against 32/.test(note) &&
        /F1 BETTER: 25/.test(note) && /F1 WORSE: 10/.test(note) && /F2 BETTER: 60/.test(note));
});

const T = {};
console.log("\n2. THE TRAINING (draw 900, a two-iteration recipe)");
section(() => {
    T.fm = C.trainJob("FISH", true, OWN, TINY); T.fn = C.trainJob("FISH", false, OWN, TINY); T.ly = C.trainJob("FLY", true, OWN, TINY);
    ok("!! A JOB IS THE FACTORY'S TRAINING, tagged: with memory round 4's settings, without round 3's", J(T.fm) === J({ ...C.WITH.trainOne("FISH", OWN, TINY), mem: true }) && J(T.fn) === J({ ...C.WITHOUT.trainOne("FISH", OWN, TINY), mem: false }) &&
        J(T.fn.weights) === J(R3.trainOne("FISH", OWN, TINY).weights));
    ok("!! MEMORY CHANGES THE TRAINING AND ADDS NO WEIGHT; the same draw is the same start both ways", T.fm.weightsHash !== T.fn.weightsHash && T.fm.weightCount === 664 && T.fn.weightCount === 664 && T.ly.weightCount === 824 &&
        C.WITH.policyOf("FISH", OWN).getParams().length === 664 && J([...C.WITH.policyOf("FISH", OWN).getParams()]) === J([...C.WITHOUT.policyOf("FISH", OWN).getParams()]));
    const fw = C.floorsOf(true), fo = C.floorsOf(false);
    ok("!! THE START IS THE REFLEX BOTH WAYS: the floors the registration's, the untrained FISH and FLY the reflex's score, with and without memory", [fw, fo].every((fl) => Object.keys(C.FLOORS).every((k) => Math.abs(fl[k].score - C.FLOORS[k]) < 5e-5) &&
        ["FISH", "FLY"].every((a) => fl.untrained[a] === fl.reflex.score)) && fw.mem === true && fo.mem === false, J([fw.untrained, fo.untrained]));
});

// Records made here: the gate's own trainings, one per job, carried to every draw with a planted score.
function make(scoreOf) {
    const out = [];
    for (const s of C.DRAWS) for (const [arm, mem] of C.JOBS) { const base = arm === "FLY" ? T.ly : mem ? T.fm : T.fn; out.push({ ...base, s, recipe: { ...C.RECIPE }, history: [{ it: 0, ret: 0.5, lived: 0.9 }, { it: C.RECIPE.iters - 1, ret: 0.6, lived: 0.9 }], score: scoreOf(arm, mem, s) }); }
    const f = out.find((r) => r.arm === "FISH" && r.mem && r.s === 301); out.push({ ...f, kind: "recheck" });
    for (const mem of [true, false]) out.push({ kind: "floors", mem, ...Object.fromEntries(Object.entries(C.FLOORS).map(([k, v]) => [k, { score: v, alive: 150, fed: 0.5, passes: 1, fledPass: 0, strikes: 1, caught: 0 }])), untrained: { FISH: C.FLOORS.reflex, FLY: C.FLOORS.reflex } });
    return out;
}
const wig = (s) => ((s * 7919) % 101) / 10000;
const BOTH = (arm, mem, s) => (arm === "FISH" ? (mem ? 0.75 : 0.74) : 0.71) + wig(s);

console.log("\n3. THE RECORDS (made here, scores planted)");
section(() => {
    ok("!! the made records pass the checks", C.checkRecords(make(BOTH)).length === 0, C.checkRecords(make(BOTH)).slice(0, 3).join("; "));
    const Rb = C.reading(make(BOTH)), Rw = C.reading(make((arm, mem, s) => (arm === "FISH" ? (mem ? 0.73 : 0.74) : 0.76) + wig(s)));
    const Rn = C.reading(make((arm, mem, s) => 0.74 + (arm === "FISH" && mem ? (s % 2 ? 0.01 : -0.01) : 0) + wig(s)));
    ok("!! THE PLANTED SCORES: FISH+mem above FISH on every draw and above FLY+mem: HELPS and BETTER; below both: HURTS and WORSE; above on half the draws and the same as FLY: neither told",
        Rb.F1.word === C.WORDS.F1[0] && Rb.F2.word === C.WORDS.F2[0] && Rw.F1.word === C.WORDS.F1[1] && Rw.F2.word === C.WORDS.F2[1] && Rn.F1.word === C.WORDS.F1[2] && Rn.F2.word === C.WORDS.F2[2], J([Rb, Rw, Rn].map((R) => [R.F1.p, R.F2.p])));
    const base = (s) => 0.66 + 0.1 * (((s * 37) % 32) / 32);
    const Rp = C.reading(make((arm, mem, s) => (arm === "FISH" ? base(s) + (mem ? 0.002 : 0) : base(s) - 0.02)));
    const Ro = C.reading(make((arm, mem, s) => (arm === "FISH" ? (mem ? 0.75 : 0.77) : 0.71) + wig(s)));
    let shift = 0, pm = 1; for (let k = 1; k < 400 && !(pm > 0.01 && pm < 0.05); k++) { shift = k * 0.0001; pm = rankSum(C.DRAWS.map((s) => 0.74 + wig(s)), C.DRAWS.map((s) => 0.74 + wig((s * 13) % 97 + 1) - shift)).p; }
    const Rm = C.reading(make((arm, mem, s) => (arm === "FISH" ? 0.74 + wig(s) : 0.74 + wig((s * 13) % 97 + 1) - shift)));
    ok("!! THE PAIRS AND THE OTHERS: a gain of 0.002 over a score that moves draw to draw HELPS only if paired by draw; FISH+mem below FISH but above FLY: HURTS and BETTER; a gap told at 0.05 and not at 0.01: CANNOT BE TOLD",
        Rp.F1.word === C.WORDS.F1[0] && Rp.F1.above === 32 && Ro.F1.word === C.WORDS.F1[1] && Ro.F2.word === C.WORDS.F2[0] && pm > 0.01 && pm < 0.05 && Rm.F2.p === pm && Rm.F2.word === C.WORDS.F2[2], J([Rp.F1.above, Ro.F2.word, pm, Rm.F2.word]));
    const v = make(BOTH), sc = (a, m) => C.DRAWS.map((s) => v.find((r) => r.kind === "draw" && r.arm === a && r.mem === m && r.s === s).score);
    const s1 = signTest(sc("FISH", true).map((x, i) => x - sc("FISH", false)[i]), 0), t2 = rankSum(sc("FISH", true), sc("FLY", true));
    ok("!! F1 IS THE EXACT SIGN TEST OF THE PAIRS BY DRAW, F2 THE RANK-SUM OF FISH+mem AGAINST FLY+mem", Rb.F1.p === s1.p && Rb.F1.above === 32 && Rb.F2.p === t2.p && Rb.F2.sumA === t2.sumA);
    const g = Rb.groups["FISH+mem"];
    ok("!! DESCRIBED: each group's mean, median, those below the reflex and below 0.72", g.n === 32 && Math.abs(g.mean - (0.75 + C.DRAWS.reduce((a, s) => a + wig(s), 0) / 32)) < 1e-12 && Rb.groups.FLY_mem === undefined &&
        Rb.groups["FLY+mem"].failed === C.DRAWS.filter((s) => 0.71 + wig(s) < 0.72).length && Rb.groups["FISH"].belowReflex === 0);
    const bad = (f) => { const x = make(BOTH); f(x); return C.checkRecords(x); }, at = (x, a, m, s) => x.find((r) => r.kind === "draw" && r.arm === a && r.mem === m && r.s === s);
    const cases = [["a training missing", (x) => x.splice(x.indexOf(at(x, "FISH", false, 310)), 1), /FISH draw 310 is there 0 times/], ["a training twice", (x) => x.push(at(x, "FLY", true, 305)), /FLY\+mem draw 305 is there 2 times/],
        ["FLY without memory", (x) => { at(x, "FLY", true, 306).mem = false; }, /FLY draw 306 is not a registered training/], ["another recipe", (x) => { at(x, "FISH", true, 307).recipe.iters = 149; }, /FISH\+mem draw 307 was trained with another recipe/],
        ["another weight count", (x) => { at(x, "FISH", false, 308).weightCount = 663; }, /FISH draw 308 has 663 weights/], ["weights not their hash", (x) => { at(x, "FLY", true, 309).weightsHash = "0".repeat(16); }, /FLY\+mem draw 309's weights are not/],
        ["a score of 1.2", (x) => { at(x, "FISH", true, 311).score = 1.2; }, /FISH\+mem draw 311 has no score/], ["no history", (x) => { at(x, "FISH", true, 312).history = []; }, /FISH\+mem draw 312 has no history/],
        ["another wiring", (x) => { at(x, "FLY", true, 313).edgesHash = "x"; }, /FLY\+mem draw 313's wiring is not its arm's/], ["no recheck", (x) => x.splice(x.findIndex((r) => r.kind === "recheck"), 1), /trained a second time/],
        ["a recheck that differs", (x) => { x.find((r) => r.kind === "recheck").score += 1e-9; }, /trained a second time/], ["the floors without memory missing", (x) => x.splice(x.findIndex((r) => r.kind === "floors" && r.mem === false), 1), /the floors without memory are not there/],
        ["a floor moved", (x) => { x.find((r) => r.kind === "floors" && r.mem).hide.score = 0.51; }, /the floors with memory are not there/], ["an untrained fly off the reflex", (x) => { x.find((r) => r.kind === "floors" && r.mem).untrained.FISH = 0.65; }, /the untrained FISH\+mem fly does not score the reflex/],
        ["a record of no kind", (x) => x.push({ kind: "tdraw" }), /a record of no registered kind/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([n]) => n);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    const LL = C.readingLines(Rb);
    ok("readingLines prints the checks, the three groups, F1 and F2 and their words", /^the checks hold: 96 trainings/.test(LL[0]) && LL.filter((l) => /^(FISH\+mem|FISH |FLY\+mem)/.test(l)).length === 3 && LL.includes("  MEMORY HELPS THE FISH'S CIRCUIT ESCAPE") && LL.at(-1) === "  WITH MEMORY THE FISH'S CIRCUIT ESCAPES BETTER THAN THE FLY'S");
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM mem|none S for the three trainings only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["job", "FISH", "none", "305"])) === J({ cmd: "job", arm: "FISH", mem: false, s: 305 }) && J(C.parseArgs(["floors"])) === J({ cmd: "floors" }) &&
        [["job", "FLY", "none", "305"], ["job", "SHUF", "mem", "305"], ["job", "FISH", "mem", "300"], ["job", "FISH", "mem", "900"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeFishMemory.mjs");
    ok("!! the command is this round's: every training of the draws, FISH+mem draw 301 a second time, both floors, no score printed", /FP\.trainJob\(args\.arm, args\.mem, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\("FISH", true, FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /FP\.floorsOf\(true\)\) \+ "\\n" \+ JSON\.stringify\(FP\.floorsOf\(false\)\)/.test(c) && /for \(const s of FP\.DRAWS\) for \(const \[arm, mem\] of FP\.JOBS\)/.test(c) && /import \* as FP from "\.\/flyEscapeFishMemory\.mjs"/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyEscapeFishMemory-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0];
    const calls = [...pre.matchAll(/C\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH THE TWO-ITERATION RECIPE, READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && calls.length === 3 && calls.every((x) => /, OWN, TINY$/.test(x)) && reads.length === 0 &&
        !/import[^;]*child_process/.test(me), J([calls, reads.map((m) => m[1])]));
    ok("!! AFTER THE VERDICT'S MARKER THE GATE TRAINS NOTHING: it re-scores three flies from their weights, reads the one results file, and starts no training", parts.length === 2 && !/train(Job|One)\(/.test(parts[1]) &&
        (parts[1].match(/auditScore\(/g) || []).length === 1 && (parts[1].match(/path\.join\(ENG, C\.RESULTS\)/g) || []).length === 1);
});

// === THE VERDICT (brain/FLY_ESCAPE_FISH_MEMORY_WIP.md section 7): the only trainings of the round's draws and reads of its records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at 9df8c7a54 before it was read, and is read here from the file)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines), G = R.groups;
    const draws = lines.filter((r) => r.kind === "draw"), rec = (a, m, s) => draws.find((r) => r.arm === a && r.mem === m && r.s === s), near = (a, b, e = 5e-5) => Math.abs(a - b) < e;
    ok("!! the results file is the one the run wrote: 99 records, sha256 547392b1fddaed67... (one start, 79.2 minutes, no restart)", lines.length === 99 && createHash("sha256").update(bytes).digest("hex") === "547392b1fddaed67e1d5d3d404e35140f66a1e1a7fbcf4b73518607f52cbba27");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R).slice(1)) === J([
        "group      n   mean    median  sd      least   most    below the reflex  below 0.72  lives   feeds   caught by a strike",
        "FISH+mem  32  0.7460  0.7475  0.0099  0.7230  0.7618   0                 0          193.5   0.525   0.015",
        "FISH      32  0.7436  0.7418  0.0126  0.7129  0.7652   0                 1          193.8   0.519   0.014",
        "FLY+mem   32  0.7020  0.7325  0.0642  0.5558  0.7584   7                11          187.9   0.464   0.027",
        "F1 (FISH+mem against FISH, the same draw): 17 above, 15 below, 0 equal; exact two-sided p 8.601e-1",
        "  MEMORY CANNOT BE TOLD APART FROM NONE FOR THE FISH'S CIRCUIT",
        "F2 (FISH+mem against FLY+mem): FISH's ranks sum to 1329 (the middle is 1040), ties 0; exact two-sided p 6.303e-5",
        "  WITH MEMORY THE FISH'S CIRCUIT ESCAPES BETTER THAN THE FLY'S"]));
    ok("!! *** F1: MEMORY CANNOT BE TOLD APART FROM NONE FOR THE FISH'S CIRCUIT (17 above, 15 below, p 0.86) *** -- F2: WITH MEMORY THE FISH'S CIRCUIT ESCAPES BETTER THAN THE FLY'S (ranks 1329, p 6.3e-5)",
        R.F1.word === C.WORDS.F1[2] && R.F1.above === 17 && R.F1.below === 15 && R.F1.ties === 0 && near(R.F1.p, 0.8601, 1e-4) && R.F2.word === C.WORDS.F2[0] && R.F2.sumA === 1329 && R.F2.ties === 0 && near(R.F2.p, 6.303e-5, 1e-8));
    const fly = draws.filter((r) => r.arm === "FLY" && r.mem).map((r) => r.score), ok72 = fly.filter((x) => x >= C.FAIL_BELOW);
    ok("!! MOSTLY THE FLY'S FAILED TRAININGS, NOT WHOLLY: FLY+mem 11 of 32 below 0.72 (7 below the reflex: 304 306 308 313 314 323 326), FISH+mem none; 5 of FLY's 32 above FISH+mem's median; FLY's 21 others average 0.7399",
        G["FLY+mem"].failed === 11 && G["FISH+mem"].failed === 0 && J(draws.filter((r) => r.arm === "FLY" && r.score < C.FLOORS.reflex).map((r) => r.s).sort((a, b) => a - b)) === J([304, 306, 308, 313, 314, 323, 326]) &&
        fly.filter((x) => x > G["FISH+mem"].median).length === 5 && ok72.length === 21 && near(ok72.reduce((a, b) => a + b, 0) / 21, 0.7399));
    const again = (a, m, s) => { const r = rec(a, m, s), p = (m ? C.WITH : C.WITHOUT).policyOf(a, s); p.setParams(unpackWeights(r.weights)); return (m ? C.WITH : C.WITHOUT).auditScore((o) => p.act(o)).score; };
    ok("!! RE-SCORED AFTER THE READING: FISH+mem draw 301, FISH draw 331 (its least) and FLY+mem draw 308 (its least) give their scores again from their weights to the bit",
        again("FISH", true, 301) === rec("FISH", true, 301).score && again("FISH", false, 331) === G.FISH.min && again("FLY", true, 308) === G["FLY+mem"].min);
    const note = src("brain/FLY_ESCAPE_FISH_MEMORY_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the expectations, written before the code, against what came: F1 BETTER (25) and WORSE (10) did not come, F1 came CANNOT; F2 BETTER (60) came",
        /F1 BETTER: 25 \(round 4's 10 of 16 is no lean at all\)\. F1 WORSE: 10\. F2 BETTER: 60/.test(flat) && R.F1.word === C.WORDS.F1[2] && R.F2.word === C.WORDS.F2[0]);
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit the file was read at, the failures' share and what it does not mean",
        /## 7\. The result/.test(note) && res.includes(`**F1: ${R.F1.word}**`) && res.includes(`**F2: ${R.F2.word}**`) && /9df8c7a54/.test(res) && /Mostly, not wholly/.test(res) && /\*\*What it does not mean\.\*\*/.test(res));
});

console.log(`\nflyEscapeFishMemory-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
