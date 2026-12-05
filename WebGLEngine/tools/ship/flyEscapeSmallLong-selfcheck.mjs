// WebGLEngine/tools/ship/flyEscapeSmallLong-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeSmallLong-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with recipes of a few iterations and reads no record
// of this round's)
//
// THE GATE OF ESCAPE ROUND 20 (registered in brain/FLY_ESCAPE_SMALL_LONG_WIP.md before tools/ship/flyEscapeSmallLong.mjs and tools/ship/takeFlyEscapeSmallLong.mjs existed): the smaller step and the
// longer training together.
//
//   1  THE ROUND'S NUMBERS      round 16's draws and file; SMALL300 is round 13's SMALL for 300 iterations; the words; the registration says the same
//   2  THE TRAINING             the 150 point is round 13's SMALL training to the bit; the long point round 16's trainBoth with the smaller step
//   3  THE RECORDS              made here against round 16's committed file: K1 and K2 fewer, more and not told; paired by draw; broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no training of the round's draws, no read of its records
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: T1 lr halved only 1 | T2 150 iterations 3 | T3 K1 against BASE150 1 | T4 K2 at 0.72 1 | T5 K1 reversed 2 | T6 not paired by
//   draw 1 | T7 round 16's file unchecked 1 | T8 the way unchecked 1 | T9 the command rechecks another draw 1 | T10 a round draw trained before the verdict 2 | T11 an expectation moved 1. None went 0
//   red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeSmallLong.mjs";
import * as C13 from "./flyEscapeMemoryStep.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = 900;
const r16bytes = fs.readFileSync(path.join(ENG, C.C16.RESULTS)), r16sha = createHash("sha256").update(r16bytes).digest("hex"), r16 = r16bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const T8 = Object.freeze({ ...C.RECIPE, iters: 8, pop: 4, trainEps: 2, battery: 24 }), T4 = Object.freeze({ ...T8, iters: 4 });

console.log("flyEscapeSmallLong-selfcheck -- escape round 20 (the smaller step and the longer training together): the numbers, the training, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! round 16's draws (601 to 696) and its results file as committed (sha256 eedfa6e0...), 98 records passing its checks", C.DRAWS === C.C16.DRAWS && C.DRAWS[0] === 601 && C.DRAWS.length === 96 && r16sha === C.C16_SHA256 && r16.length === 98 && C.C16.checkRecords(r16).length === 0);
    ok("!! SMALL300 is round 13's SMALL recipe with iters 300, and round 16's recipe with lr 0.025 and sigma 0.07; nothing else differs", J(C.RECIPE) === J({ ...C13.RECIPES.SMALL, iters: 300 }) && J(C.RECIPE) === J({ ...C.C16.RECIPE, lr: 0.025, sigma: 0.07 }));
    ok("!! the words and the results file", C.RESULTS === "brain/flyEscapeSmallLongRound.jsonl" &&
        J(C.WORDS.K1) === J(["A SMALLER STEP FOR 300 ITERATIONS FAILS FEWER TRAININGS THAN ROUND 3'S STEP FOR 300", "A SMALLER STEP FOR 300 ITERATIONS FAILS MORE TRAININGS THAN ROUND 3'S STEP FOR 300", "A SMALLER STEP FOR 300 ITERATIONS CANNOT BE TOLD APART FROM ROUND 3'S STEP FOR 300 IN ITS FAILURES"]) &&
        J(C.WORDS.K2) === J(["A SMALLER STEP FOR 300 ITERATIONS LEAVES FEWER TRAININGS BELOW THE REFLEX THAN ROUND 3'S STEP FOR 300", "A SMALLER STEP FOR 300 ITERATIONS LEAVES MORE TRAININGS BELOW THE REFLEX THAN ROUND 3'S STEP FOR 300", "A SMALLER STEP FOR 300 ITERATIONS CANNOT BE TOLD APART FROM ROUND 3'S STEP FOR 300 IN ITS DEEP FAILURES"]));
    const note = src("brain/FLY_ESCAPE_SMALL_LONG_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: round 16's draws, the pairing, the tests, the expectations", /\*\*The draws\*\*: round 16's, 601 to 696 \(96\)/.test(note) && /\*\*K2, the deep failures\*\* \(below the reflex, 0\.6465\)/.test(note) &&
        /K2 FEWER: 45/.test(note) && /K2 CANNOT: 54\. K2 MORE: 1\. \* K1 FEWER: 35\. K1 CANNOT: 63\. K1 MORE: 2\./.test(note));
});

console.log("\n2. THE TRAINING (draw 900, the smaller step for 8 iterations split at 4, and for 4)");
section(() => {
    const t = C.trainJob(OWN, T8, 4), s13 = C13.trainJob("SMALL", OWN, T4), l13 = C13.trainJob("SMALL", OWN, T8);
    ok("!! THE POINT KEPT AT THE SPLIT IS ROUND 13's SMALL TRAINING to the bit (weights and audit), and the long point the same recipe trained the whole way", t.base.weightsHash === s13.weightsHash && t.base.score === s13.score && t.weightsHash === l13.weightsHash && t.score === l13.score,
        `${t.base.weightsHash} | ${s13.weightsHash}`);
    ok("!! a job is tagged SMALL; the round's split is round 16's 150", t.way === "SMALL" && t.split === 4 && C.C16.SPLIT === 150 && /trainJob\(s, recipe = RECIPE, split = C16\.SPLIT\)/.test(src("tools/ship/flyEscapeSmallLong.mjs")));
});

console.log("\n3. THE RECORDS (made here, against round 16's committed file)");
function planted(long, short = () => 0.74) {
    const one = C.trainJob(OWN, T8, 4), out = [];
    for (const s of C.DRAWS) out.push({ ...one, s, recipe: { ...C.RECIPE }, split: 150, way: "SMALL", score: long(s), base: { ...one.base, score: short(s) }, history: [{ it: 0 }, { it: 299 }] });
    out.push({ ...out.find((r) => r.s === 601), kind: "recheck" });
    return out;
}
section(() => {
    const b300 = (s) => r16.find((r) => r.kind === "draw" && r.s === s).score;
    const better = C.reading(planted(() => 0.75), r16, r16sha), worse = C.reading(planted((s) => (b300(s) >= 0.72 && s < 640 ? 0.6 : 0.75)), r16, r16sha), same = C.reading(planted((s) => b300(s)), r16, r16sha);
    ok("!! K1 AND K2 AGAINST ROUND 16's BASE300, PAIRED BY DRAW: passing every draw is FEWER on both (round 16 fails 11, 8 below the reflex); failing deep on many it passes is MORE; its own scores are no discordant draw", better.checks.length === 0 &&
        better.K1.word === C.WORDS.K1[0] && better.K1.failsB === 11 && better.K2.word === C.WORDS.K2[0] && better.K2.failsB === 8 && worse.K1.word === C.WORDS.K1[1] && worse.K2.word === C.WORDS.K2[1] && same.K1.n === 0 && same.K1.word === C.WORDS.K1[2], J(better.checks.slice(0, 2)));
    const shuffled = C.reading(planted((s) => b300(1297 - s)), r16, r16sha);
    ok("!! the pairing is by draw: round 16's scores given to the draws in reverse are discordant draws, not none", shuffled.K1.n > 0);
    const good = planted(() => 0.75), broke = [["a draw missing", good.filter((r) => r.s !== 640)], ["another recipe", good.map((r) => (r.s === 650 ? { ...r, recipe: { ...C.C16.RECIPE } } : r))], ["round 3's way", good.map((r) => (r.s === 651 ? { ...r, way: "BASE" } : r))],
        ["the 150 point broken", good.map((r) => (r.s === 652 ? { ...r, base: { ...r.base, weightsHash: "x" } } : r))], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, score: 0.1 } : r))], ["a record of no kind", [...good, { kind: "floors" }]]];
    const R = broke.map(([n, L]) => [n, C.reading(L, r16, r16sha)]);
    ok("!! each of 6 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.K1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    ok("!! another round 16 file is refused before anything", C.reading(good, r16, "0").checks.length === 1 && C.reading(good, r16.slice(1), r16sha).checks.length > 0);
    const L = C.readingLines(better);
    ok("readingLines prints the checks, the four flies, K1 and K2 and their words, the described", L.length === 11 && L.includes("  " + C.WORDS.K1[0]) && L.includes("  " + C.WORDS.K2[0]) && /^described: SMALL300 against SMALL150/.test(L.at(-1)));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job S for the round's draws only, recheck -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["job", "640"])) === J({ cmd: "job", s: 640 }) &&
        [["job", "600"], ["job", "697"], ["floors"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeSmallLong.mjs");
    ok("!! the command is this round's: one SMALL300 training of every draw, draw 601 a second time, round 16's file read with its hash, no score printed", /FP\.trainJob\(args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\(FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /for \(const s of FP\.DRAWS\) if \(!have\.some\(\(r\) => r\.kind === "draw" && r\.s === s\)\) todo\.push\(\["job", String\(s\)\]\)/.test(c) && /path\.join\(ENG, FP\.C16\.RESULTS\)/.test(c) && /import \* as FP from "\.\/flyEscapeSmallLong\.mjs"/.test(c) && /no score is printed/.test(c) && !/floors/.test(c));
    const me = src("tools/ship/flyEscapeSmallLong-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0];
    const calls = [...pre.matchAll(/(?:C\.trainJob|C13\.trainJob|C\.C16\.trainBoth)\(([^)]*)\)/g)].map((m) => m[1]), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH RECIPES OF A FEW ITERATIONS, READS NO RECORD OF THIS ROUND'S, and starts no process", parts.length === 2 && calls.length === 4 && calls.every((x) => /^(OWN|"SMALL", OWN), T[48]/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_SMALL_LONG_WIP.md section 6): the only trainings of the round's draws and reads of its records are below this line
console.log(`\nflyEscapeSmallLong-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
