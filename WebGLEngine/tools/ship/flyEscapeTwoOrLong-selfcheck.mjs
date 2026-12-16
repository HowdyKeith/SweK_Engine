// WebGLEngine/tools/ship/flyEscapeTwoOrLong-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE OF ESCAPE ROUND 30 (brain/FLY_ESCAPE_TWO_OR_LONG_WIP.md): is it the second try, or just the doubled training? It checks the round's numbers, that the trainer's walk does not depend on its
// length (so LONG carries on round 29's W90), the tests on records it plants itself, round 29's committed records as the round reads them, and the command. It trains only draw 900 with a few
// iterations, and reads no record of this round's above the verdict's marker.
//
// SABOTAGES (each run, then restored by hash; reds in brackets):
//   Z1 LONG trains 150 iterations [3] | Z2 the carry-on check never fires [2] | Z3 Q1's words swapped [4] | Z4 a score of 0.72 fails [1] | Z5 Q2 against W90 instead of TWO [2] |
//   Z6 TWO picked by the audit score [0 at first: on round 29's records the failures are the same 4 either way; a check that TWO is pickOf's choice on every draw (92 seconds kept) added; 1] |
//   Z7 another sha for round 29's file [2] | Z8 the recheck's score unchecked [2] | Z9 the command's recheck on draw 1702 [1] | Z10 the command reads round 29's file whatever its sha [1] |
//   Z11 an expectation moved [1] | Z12 alpha 0.05 in Q1 [0 at first: the 0.01 line was checked in one direction only; the other direction added; 1] | Z13 the trainer's step depends on its
//   length (brain/rl/dockPolicy.js) [1] | Z14 the gate reads the round's file before the marker [1]. All 14 red, two after a fix.
//   THE VERDICT (section 6, after the read): W1 the results file's sha changed [skipped at first: my sabotage misquoted the sha; quoted right, 1] | W2 a pinned reading line
//   changed [1] | W3 Q1's word taken as LESS [1] | W4 Q2's counts said wrongly [1] | W5 round 29's records not read by their sha [2] | W6 the re-score on W60's policy [1] | W7 the re-score
//   with the next draw's weights [1] | W8 an expectation said wrongly in the note [1] | W9 the one pass dropped from the note [1] | W10 the row left TAKEN [1] | W11 a training after the
//   marker [1] | W12 the rescue count dropped from the note's "What it says" [0: the note says it twice and the check matched either; the check now matches the described sentence whole] |
//   W12b the described rescue count changed [1]. All red, W1 after its quote was fixed and W12 through W12b after the check was narrowed.
"use strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeTwoOrLong.mjs";
import * as P29 from "./flyEscapeW90Rescue.mjs";
import { unpackWeights } from "./paintingFly.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...P29.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 });
console.log("flyEscapeTwoOrLong-selfcheck -- escape round 30 of this series (one long training against two): the numbers, the walk, the tests, round 29's records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! LONG's draws are round 29's W90 draws, 1701 to 1892 (192), on purpose", J(C.DRAWS) === J(Array.from({ length: 192 }, (_, k) => 1701 + k)) && C.DRAWS === P29.FIRST);
    ok("!! LONG's recipe is round 29's with 300 iterations, and nothing else changed", C.LONG_RECIPE.iters === 300 && J({ ...C.LONG_RECIPE, iters: 150 }) === J(P29.RECIPE) && C.ROUND === P29.ROUND && C.WEIGHTS.W90 === 454);
    ok("!! the words, alpha 0.01, the failure line 0.72, the shared marks 0, 50, 100, the results file, round 29's file and its sha",
        J(C.WORDS.Q1) === J(["ONE LONG TRAINING FAILS LESS OFTEN THAN TWO TRAININGS", "ONE LONG TRAINING FAILS MORE OFTEN THAN TWO TRAININGS", "ONE LONG TRAINING CANNOT BE TOLD APART FROM TWO TRAININGS ON FAILING"]) &&
        J(C.WORDS.Q2) === J(["ONE LONG TRAINING SCORES HIGHER THAN TWO TRAININGS", "ONE LONG TRAINING SCORES LOWER THAN TWO TRAININGS", "ONE LONG TRAINING CANNOT BE TOLD APART FROM TWO TRAININGS ON SCORE"]) && Object.keys(C.WORDS).length === 2 &&
        C.ALPHA === 0.01 && C.FAIL_BELOW === 0.72 && J(C.CARRY_ITS) === J([0, 50, 100]) && C.RESULTS === "brain/flyEscapeTwoOrLongRound.jsonl" && C.PRIOR === "brain/flyEscapeW90RescueRound.jsonl" &&
        C.PRIOR_SHA === "d8f187cd6fb76bfbefd54225e99cd03bc800a09deb0fe083ad446e251fc83fa9");
    const note = src("brain/FLY_ESCAPE_TWO_OR_LONG_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the arms, the draws, the carry-on fact and check, both tests, the recheck, the power, the expectations, the file",
        /\*\*LONG\*\* \(new\): W90 on draw k with round 15's recipe but \*\*300 iterations\*\*/.test(note) && /\*\*TWO\*\* \(round 29's, from its committed records, not trained again\)/.test(note) &&
        /\*\*Draws 1701 to 1892\*\* \(192\)/.test(note) && /nothing in the walk depends on the number of iterations/.test(note) && /\*\*keep going against start again\*\*/.test(note) &&
        /LONG's history at iterations 0, 50 and 100 must equal round 29's W90 history/.test(note) && /sha256 \(d8f187cd\.\.\.\)/.test(note) && /McNemar's exact test/.test(note) && /exact two-sided sign test/.test(note) &&
        /LONG on draw 1701 trained a second time/.test(note) && /if LONG rescues about half of W90's failures \(about 14\), Q1 probably cannot/.test(note) &&
        /Q1: LONG FAILS MORE OFTEN 50, CANNOT 45, LESS 5\./.test(note) && /Q2: HIGHER 35, CANNOT 45, LOWER 20\./.test(note) && C.WORDS.Q1.concat(C.WORDS.Q2).every((w) => note.includes("`" + w + "`")) && note.includes(C.RESULTS));
});

console.log("\n2. THE WALK (draw 900, a few iterations)");
section(() => {
    const small = { ...TINY, iters: 6 }, big = { ...TINY, iters: 12 };
    const a = C.trainJob(OWN, small), b = C.trainJob(OWN, big), at = (r, it) => r.history.find((h) => h.it === it);
    ok("!! THE TRAINER'S WALK DOES NOT DEPEND ON ITS LENGTH: 6 and 12 iterations on draw 900 agree to the bit at iterations 0, 2 and 4",
        [0, 2, 4].every((it) => at(a, it) && at(b, it) && at(a, it).ret === at(b, it).ret && at(a, it).lived === at(b, it).lived), J([0, 2, 4].map((it) => [at(a, it)?.ret, at(b, it)?.ret])));
    ok("!! and the longer walk goes on past the shorter (history to iteration 11), the same arm and wiring", b.history.at(-1).it === 11 && a.history.at(-1).it === 5 && b.arm === "W90" && b.edgesHash === a.edgesHash);
    const w = C.trainJob(OWN, TINY), w29 = P29.trainJob(OWN, TINY);
    ok("!! LONG with round 29's recipe IS round 29's W90 (draw 900, 2 iterations, to the bit)", w.weightsHash === w29.weightsHash && w.score === w29.score);
});

console.log("\n3. THE TESTS (records planted here)");
const BASE = C.trainJob(OWN, TINY);
const H29 = (x) => [0, 25, 50, 75, 100, 125, 149].map((it) => ({ it, ret: 0.6 + it / 1000 + x, lived: 0.5 }));
const HL = (x) => [0, 50, 100, 150, 200, 250, 299].map((it) => ({ it, ret: 0.6 + it / 1000 + x, lived: 0.5 }));
const priorWith = (w90Score, twoScore) => ({ W90: C.DRAWS.map((s) => ({ s, score: w90Score(s), weightsHash: "w" + s, history: H29(s / 1e6) })), TWO: C.DRAWS.map((s) => ({ s, score: twoScore(s) })) });
function planted(longScore) {
    const out = C.DRAWS.map((s) => ({ ...BASE, s, recipe: { ...C.LONG_RECIPE }, score: longScore(s), history: HL(s / 1e6) }));
    out.push({ ...out[0], kind: "recheck" }); return out;
}
const firstK = (n) => (s) => s < 1701 + n, nextK = (n) => (s) => s >= 1701 + n && s < 1701 + 2 * n;
section(() => {
    const P = priorWith(() => 0.70, (s) => (firstK(16)(s) ? 0.70 : 0.75));
    const good = planted((s) => (firstK(16)(s) ? 0.75 : 0.74));
    const less = C.reading(good, P);
    ok("!! LONG passes where TWO fails on 16 draws: LESS", less.checks.length === 0 && less.tests.Q1.word === C.WORDS.Q1[0] && less.tests.Q1.twoOnly === 16 && less.tests.Q1.longOnly === 0, J(less.checks.slice(0, 2)));
    const more = C.reading(planted((s) => (nextK(16)(s) ? 0.70 : 0.75)), priorWith(() => 0.70, () => 0.75));
    ok("!! LONG fails where TWO passes on 16 draws: MORE", more.tests.Q1.word === C.WORDS.Q1[1] && more.tests.Q1.longOnly === 16 && more.tests.Q1.twoOnly === 0);
    const at = (k) => C.reading(planted((s) => (firstK(k)(s) ? 0.70 : 0.75)), priorWith(() => 0.70, () => 0.75)).tests.Q1;
    ok("!! Q1 at 0.01: 8 to none is told (p 0.0078); 7 to none is not (p 0.0156)", at(8).word === C.WORDS.Q1[1] && Math.abs(at(8).p - 2 / 256) < 1e-12 && at(7).word === C.WORDS.Q1[2] && Math.abs(at(7).p - 2 / 128) < 1e-12);
    const atL = (k) => C.reading(planted(() => 0.75), priorWith(() => 0.70, (s) => (firstK(k)(s) ? 0.70 : 0.75))).tests.Q1;
    ok("!! and the other way: TWO alone failing on 8 is told LESS (p 0.0078); on 7 it is not (p 0.0156)", atL(8).word === C.WORDS.Q1[0] && atL(7).word === C.WORDS.Q1[2] && Math.abs(atL(7).p - 2 / 128) < 1e-12);
    const line = C.reading(planted((s) => (firstK(8)(s) ? 0.72 : 0.75)), priorWith(() => 0.70, () => 0.75)).tests.Q1;
    ok("!! a score of exactly 0.72 is not a failure (below 0.72 is)", line.longOnly === 0 && line.word === C.WORDS.Q1[2]);
    const hi = C.reading(planted((s) => (firstK(150)(s) ? 0.76 : 0.74)), priorWith(() => 0.70, () => 0.75)).tests.Q2;
    ok("!! Q2: LONG above TWO on 150 draws, below on 42: HIGHER; the same the other way is LOWER", hi.word === C.WORDS.Q2[0] && hi.above === 150 && hi.below === 42 &&
        C.reading(planted((s) => (firstK(150)(s) ? 0.74 : 0.76)), priorWith(() => 0.70, () => 0.75)).tests.Q2.word === C.WORDS.Q2[1]);
    const tied = C.reading(planted(() => 0.75), priorWith(() => 0.70, () => 0.75)).tests.Q2;
    ok("!! Q2: every draw equal is CANNOT (ties left out of the test)", tied.ties === 192 && tied.word === C.WORDS.Q2[2]);
    const d = less.described;
    ok("described: LONG against W90 on failing, the rescued count, the moved count, the paired scores", d.vsW90.twoOnly === 192 && d.vsW90.longOnly === 0 && d.rescued === 192 && d.moved === 192 && d.paired.above === 192);
    const L = C.readingLines(less);
    ok("readingLines prints the checks, the three groups, both tests with their words, the no-correction line, the described line", L.length === 2 + 3 + 4 + 1 + 1 && L.includes("  " + C.WORDS.Q1[0]) &&
        /LONG alone fails on 0 draws, TWO alone on 16; both on 0, neither on 176 \(left out\)/.test(L[5]) && /^  \(two tests at alpha 0\.01 each, no correction across them; TWO and W90 are round 29's, already read; /.test(L[9]) && /^described: LONG against W90 on failing, /.test(L[10]), J(L.slice(5, 11)));
    // broken record sets
    const B = (f) => { const x = planted(() => 0.75); f(x); return x; };
    const broke = [
        ["a draw missing", B((x) => x.splice(3, 1))],
        ["a draw twice", B((x) => x.push({ ...x[3] }))],
        ["150 iterations", B((x) => { x[5] = { ...x[5], recipe: { ...P29.RECIPE } }; })],
        ["a walk that is not W90's", B((x) => { x[7] = { ...x[7], history: HL(0.5) }; })],
        ["no history at iteration 100", B((x) => { x[9] = { ...x[9], history: x[9].history.filter((h) => h.it !== 100) }; })],
        ["history ending at 149", B((x) => { x[9] = { ...x[9], history: H29(x[9].s / 1e6) }; })],
        ["weights not matching their hash", B((x) => { x[2] = { ...x[2], weightsHash: "0".repeat(64) }; })],
        ["a score above 1", B((x) => { x[4] = { ...x[4], score: 1.2 }; })],
        ["another arm", B((x) => { x[6] = { ...x[6], arm: "SIDES" }; })],
        ["another wiring", B((x) => { x[8] = { ...x[8], edges: 3 }; })],
        ["the recheck differs", B((x) => { x[x.length - 1] = { ...x.at(-1), score: 0.1 }; })],
        ["no recheck", B((x) => x.pop())],
        ["a record of no registered kind", B((x) => x.push({ kind: "floors" }))],
    ];
    const P2 = priorWith(() => 0.70, () => 0.75);
    ok("!! checkRecords: nothing on the planted good set, and something on every broken one, and on round 29's records missing", C.checkRecords(planted(() => 0.75), P2).length === 0 && broke.every(([, L]) => C.checkRecords(L, P2).length > 0) && C.checkRecords(planted(() => 0.75), null).length > 0,
        J(broke.filter(([, L]) => !C.checkRecords(L, P2).length).map(([n]) => n)));
    const R = broke.map(([n, L]) => [n, C.reading(L, P2)]);
    ok("!! each of 13 broken record sets is refused by name, and nothing is weighed", broke.length === 13 && R.every(([, x]) => x.checks.length > 0 && x.tests === null));
    ok("readingLines says a failed check first and weighs nothing", C.readingLines(R[0][1])[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n4. ROUND 29'S RECORDS (committed and already read; this round reads its W90 and TWO from them)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.PRIOR)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), P = C.priorOf(lines);
    ok("!! round 29's file is the committed one (sha256 d8f187cd...) and its checks hold", createHash("sha256").update(bytes).digest("hex") === C.PRIOR_SHA && P !== null);
    const fails = (v) => v.filter((r) => r.score < C.FAIL_BELOW).length;
    ok("!! W90 and TWO as round 29 read them: 192 each, 28 and 4 failures, TWO the better by the return at 149", P.W90.length === 192 && P.TWO.length === 192 && fails(P.W90) === 28 && fails(P.TWO) === 4 && P.W90.every((r, k) => r.s === C.DRAWS[k]));
    ok("!! TWO is round 29's pick by its own return at 149, not by the audit score: it kept the second training on 92 draws, and on each draw it is P29.pickOf's choice",
        P.TWO.filter((r, k) => r !== P.W90[k]).length === 92 && P.TWO.every((r, k) => r === P29.pickOf(P.W90[k], lines.find((x) => x.kind === "draw" && x.s === P29.SECOND[k]))));
    ok("!! a changed round 29 file is refused (priorOf on records with a draw missing is null)", C.priorOf(lines.filter((r) => !(r.kind === "draw" && r.s === 1750))) === null);
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job S for the round's draws only, recheck -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["job", "1705"])) === J({ cmd: "job", s: 1705 }) && [["job", "1901"], ["job", "1700"], ["job", "1893"], ["floors"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeTwoOrLong.mjs");
    ok("!! the command is this round's: every draw once, draw 1701 a second time, its file, round 29's file read by its sha, no score printed", /FP\.trainJob\(args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\(FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /for \(const s of FP\.DRAWS\) if \(!have\.some/.test(c) && /import \* as FP from "\.\/flyEscapeTwoOrLong\.mjs"/.test(c) && /no score is printed/.test(c) && /FILE = path\.join\(ENG, FP\.RESULTS\)/.test(c) &&
        /=== FP\.PRIOR_SHA \? FP\.priorOf\(/.test(c) && /FP\.reading\(linesOf\(\), priorOf\(\)\)/.test(c) && !/W90Rescue|floors|1901/.test(c));
    const me = src("tools/ship/flyEscapeTwoOrLong-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/(?:C|P29)\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...me.matchAll(/path\.join\(ENG, (C\.RESULTS)\)/g)];
    ok("!! THIS GATE TRAINS ONLY DRAW 900 WITH A RECIPE OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length >= 4 && calls.every((x) => /^OWN, (TINY|small|big)$/.test(x)) && reads.length === 0 && !new RegExp("child" + "_process").test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_TWO_OR_LONG_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 5209f3283 before it was read, and is read here from the file; four flies flown again from their weights, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), rec = (s) => lines.find((r) => r.kind === "draw" && r.s === s);
    const pb = fs.readFileSync(path.join(ENG, C.PRIOR)), prior = createHash("sha256").update(pb).digest("hex") === C.PRIOR_SHA ? C.priorOf(pb.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))) : null, R = C.reading(lines, prior);
    ok("!! the results file is the one the run wrote: 193 records, sha256 5aa7f681bc1c8dcb...", lines.length === 193 && createHash("sha256").update(bytes).digest("hex") === "5aa7f681bc1c8dcbebb1ff6f16e77631d18fdb0cf049a3ebe4d522ebc1313d46");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 192 LONG trainings of W90, each once and whole with 300 iterations on the real circuit, each carrying on round 29's W90 walk at iterations 0, 50, 100; draw 1701 the same twice; round 29's records the committed file",
        "arm      n    mean    median  sd      least   most    below the reflex  below 0.72",
        "LONG    192  0.7484  0.7543  0.0167  0.6670  0.7578    0                15",
        "TWO     192  0.7522  0.7540  0.0075  0.6863  0.7573    0                 4",
        "W90     192  0.7446  0.7531  0.0194  0.6670  0.7564    0                28",
        "Q1 (failing below 0.72, paired by draw): LONG alone fails on 12 draws, TWO alone on 1; both on 3, neither on 176 (left out); exact two-sided p 3.418e-3",
        "  ONE LONG TRAINING FAILS MORE OFTEN THAN TWO TRAININGS",
        "Q2 (the score, LONG against TWO, paired by draw): 108 above, 70 below, 14 equal; exact two-sided p 9.668e-2",
        "  ONE LONG TRAINING CANNOT BE TOLD APART FROM TWO TRAININGS ON SCORE",
        "  (two tests at alpha 0.01 each, no correction across them; TWO and W90 are round 29's, already read; the left side's positions rest on a calibration read IN PART (Part 49))",
        "described: LONG against W90 on failing, LONG alone 0, W90 alone 13, both 15; carrying on rescued 13 of W90's failures; LONG handed back a point other than W90's on 160 of 192 draws; scores paired by draw, LONG against W90: 130 above, 30 below, 32 equal"]), J(C.readingLines(R).slice(2, 5)));
    ok("!! *** Q1 ONE LONG TRAINING FAILS MORE OFTEN THAN TWO TRAININGS (12 to 1, both 3, neither 176) ***", R.tests.Q1.word === C.WORDS.Q1[1] && R.tests.Q1.longOnly === 12 && R.tests.Q1.twoOnly === 1 && R.tests.Q1.both === 3 && R.tests.Q1.neither === 176);
    ok("!! *** Q2 ONE LONG TRAINING CANNOT BE TOLD APART FROM TWO TRAININGS ON SCORE (108 to 70, 14 equal) ***", R.tests.Q2.word === C.WORDS.Q2[2] && R.tests.Q2.above === 108 && R.tests.Q2.below === 70 && R.tests.Q2.ties === 14);
    const again = (s) => { const r = rec(s), p = C.ROUND.policyOf("W90", s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    ok("!! RE-SCORED AFTER THE READING (the first two and last two draws, not chosen by score): LONG draws 1701, 1702, 1891 and 1892 give their scores again from their weights to the bit", [1701, 1702, 1891, 1892].every((s) => again(s) === rec(s).score));
    const note = src("brain/FLY_ESCAPE_TWO_OR_LONG_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the one pass, the after-seeing part, every expectation against what came",
        /## 7\. The result/.test(note) && res.includes(`\`${R.tests.Q1.word}\``) && res.includes(`\`${R.tests.Q2.word}\``) && /5209f3283/.test(res) && /in one pass \(412\.9 minutes/.test(res) && /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) &&
        /Q1 MORE \(50\): \*\*came\*\*/.test(res) && /Q1 CANNOT \(45\) and LESS \(5\): \*\*did not come\*\*/.test(res) && /Q2 CANNOT \(45\): \*\*came\*\*/.test(res) && /Q2 HIGHER \(35\) and LOWER \(20\): \*\*did not come\*\*/.test(res) && /LONG alone 0, W90 alone 13, both 15, so carrying on rescued 13 of W90's 28 failures and made no good training fail/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-two-or-long"')[1].split("},")[0];
    ok("the backlog row is DONE and names section 7 and both words", /blocker: "DONE -- read 2026-12-16 \(brain\/FLY_ESCAPE_TWO_OR_LONG_WIP\.md section 7, results 5209f3283\): ONE LONG TRAINING FAILS MORE OFTEN THAN TWO TRAININGS /.test(row) && row.includes("ONE LONG TRAINING CANNOT BE TOLD APART FROM TWO TRAININGS ON SCORE"));
    const post = src("tools/ship/flyEscapeTwoOrLong-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainJob\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\nflyEscapeTwoOrLong-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
