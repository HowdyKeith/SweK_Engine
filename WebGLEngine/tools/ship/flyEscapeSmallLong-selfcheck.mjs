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
//   5  THE VERDICT              the results file as committed unread at aadee98b1: the checks, the reading to the line, K1 and K2, what is described, re-scores, the note
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: T1 lr halved only 1 | T2 150 iterations 3 | T3 K1 against BASE150 1 | T4 K2 at 0.72 1 | T5 K1 reversed 2 | T6 not paired by
//   draw 1 | T7 round 16's file unchecked 1 | T8 the way unchecked 1 | T9 the command rechecks another draw 1 | T10 a round draw trained before the verdict 2 | T11 an expectation moved 1. None went 0
//   red. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-05, after the reading, the same runner, this gate alone): V1 the file's hash one digit off 1 | V2 the pinned reading SMALL300 fails 2 1 | V3 K1 against BASE150 3 |
//   V4 K2 reversed 5 | V5 alpha 0.005 3 | V6 the note names another commit 1 | V7 the note's K1 CANNOT came 1 | V8 the 150 re-score from the 300 point 1 | V9 a training after the marker 1. None went
//   0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeSmallLong.mjs";
import * as C13 from "./flyEscapeMemoryStep.mjs";
import { unpackWeights } from "./paintingFly.mjs";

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
console.log("\n5. THE VERDICT (the whole results file was committed at aadee98b1 before it was read, and is read here from the file; three flies re-scored, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines, r16, r16sha), rec = (s) => lines.find((r) => r.kind === "draw" && r.s === s);
    ok("!! the results file is the one the run wrote: 97 records, sha256 a690d70780f42f63... (one start, 126.3 minutes)", lines.length === 97 && createHash("sha256").update(bytes).digest("hex") === "a690d70780f42f631cb99914467d604143d83e5774e62eacd9b65058bcc06179");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R).slice(1)) === J([
        "fly       n   mean    median  least   most    below the reflex  below 0.72",
        "SMALL150 96  0.7392  0.7411  0.6971  0.7758   0                12",
        "SMALL300 96  0.7525  0.7520  0.7114  0.7911   0                 1",
        "BASE150  96  0.7217  0.7363  0.5413  0.7613   9                20",
        "BASE300  96  0.7413  0.7543  0.5412  0.7889   8                11",
        "K1 (failures, SMALL300 against BASE300): SMALL300 fails 1, BASE300 11; of 12 draws where one fails, SMALL300 passes on 11 and BASE300 on 1; exact two-sided p 6.348e-3",
        "  A SMALLER STEP FOR 300 ITERATIONS FAILS FEWER TRAININGS THAN ROUND 3'S STEP FOR 300",
        "K2 (below the reflex, SMALL300 against BASE300): SMALL300 0, BASE300 8; of 8 draws where one is below, SMALL300 is above on 8 and BASE300 on 0; exact two-sided p 7.813e-3",
        "  A SMALLER STEP FOR 300 ITERATIONS LEAVES FEWER TRAININGS BELOW THE REFLEX THAN ROUND 3'S STEP FOR 300",
        "described: SMALL300 against SMALL150 in failures 1 and 12 (11 rescued, 0 broken); below the reflex SMALL150 none, SMALL300 none, BASE300 613, 621, 624, 628, 634, 654, 664, 675"]));
    ok("!! *** K1: FEWER (1 against 11, 11 to 1, p 0.0063) *** -- *** K2: FEWER (0 against 8, 8 to 0, p 0.0078) ***",
        R.K1.word === C.WORDS.K1[0] && R.K1.failsA === 1 && R.K1.failsB === 11 && R.K1.above === 11 && R.K1.below === 1 && R.K2.word === C.WORDS.K2[0] && R.K2.failsA === 0 && R.K2.failsB === 8 && R.K2.above === 8 && R.K2.below === 0);
    ok("!! DESCRIBED: none of the smaller step's 192 points below the reflex; length rescues 11 of its 12 failures at 150 and breaks none", R.groups.SMALL150.deep === 0 && R.groups.SMALL300.deep === 0 && R.lengthSmall.above === 11 && R.lengthSmall.below === 0 && R.groups.SMALL150.failed === 12);
    const again = (s, w) => { const r = rec(s), p = C.C16.ROUND.policyOf("FLY", s); p.setParams(unpackWeights(w === "long" ? r.weights : r.base.weights)); return C.C16.ROUND.auditScore((o) => p.act(o)).score; };
    const least = lines.filter((r) => r.kind === "draw").reduce((a, r) => (r.score < a.score ? r : a));
    ok("!! RE-SCORED AFTER THE READING: SMALL300's one failure (its least) and draw 613 at both lengths give their scores again from their weights to the bit",
        again(least.s, "long") === least.score && least.score < 0.72 && again(613, "long") === rec(613).score && again(613, "base") === rec(613).base.score);
    const note = src("brain/FLY_ESCAPE_SMALL_LONG_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 6. The result"));
    ok("the registration's RESULT SECTION (section 6) carries both words, the commit, what it says, every expectation against what came",
        /## 6\. The result/.test(note) && res.includes(`\`${R.K1.word}\``) && res.includes(`\`${R.K2.word}\``) && /aadee98b1/.test(res) && /\*\*one failure in 96 \(0\.7114\), and none below the reflex\.\*\*/.test(res) &&
        /K2 FEWER \(45\): \*\*came\*\*/.test(res) && /K2 CANNOT \(54\): \*\*did not come\*\*/.test(res) && /K1 FEWER \(35\): \*\*came\*\*/.test(res) && /K1 CANNOT \(63\): \*\*did not come\*\*/.test(res) && /\(70\): \*\*came\*\*/.test(res));
    const post = src("tools/ship/flyEscapeSmallLong-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainJob\(|trainBoth\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1);
});
console.log(`\nflyEscapeSmallLong-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
