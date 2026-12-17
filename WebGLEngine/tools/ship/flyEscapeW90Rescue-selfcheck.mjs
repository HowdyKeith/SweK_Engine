// WebGLEngine/tools/ship/flyEscapeW90Rescue-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeW90Rescue-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- it trains only on draw 900 with recipes of a few iterations, reads no record of the round's, and starts
// no process)
//
// THE GATE OF ESCAPE ROUND 29 OF THIS SERIES (registered in brain/FLY_ESCAPE_W90_RESCUE_WIP.md before tools/ship/flyEscapeW90Rescue.mjs and its command existed): can two trainings rescue W90's
// failures (R1), and does a failure show at iteration 25 (R2)?
//   1  THE ROUND'S NUMBERS   the draws (none any escape round trained), the recipe, the failure line, the two rules (0.673 at iteration 25; the better return at 149), the words; the registration says the same
//   2  THE ARM AND SCENE     round 28's scene and W90; W90 trains to the bit as round 28's; the untrained fly the reflex
//   3  THE RULES             TWO's choice uses the trainer's return at 149, never the audit score; Fisher's test against known tables
//   4  THE RECORDS           made here, scores planted: R1 less, more and not told; R2 more, less and not told; the 0.01 lines; the broken sets refused; the lines
//   5  THE COMMAND           it is this round's; no training of the round's draws, no read of its records
// SABOTAGE LOG (2026-12-16, before any training of the round; byte-safe runner, this gate alone), rows red: X1 round 28's draws 6 | X2 the early line 0.68 2 | X3 TWO chooses by the audit
//   score 4 | X4 TWO keeps the second on a tie 4 | X5 alpha 0.05 in R1 1 | X6 Fisher one-sided 2 | X7 a score of 0.72 a failure 1 | X8 behind at or below the line 1 | X9 R2's words swapped 2 |
//   X10 the history's iteration 25 unchecked 2 | X11 the command's recheck on a second draw 1 | X12 an expectation moved 1 | X13 the gate reads the round's file before the marker 1 | X14 SIDES
//   trainings accepted 2. None went 0 red. Restored, sha256 all identical.
// VERDICT SABOTAGES (section 6, each run, then restored by hash; reds in brackets): Y1 the early line moved to 0.68 [4] | Y2 TWO picks by the audit score, not its own
//   return [5] | Y3 the fail line moved to 0.73 [5; first skipped, the line is imported, rerun on this file's own text] | Y4 McNemar's sides swapped [7] | Y5 section 7 says R2 MORE
//   did not come [1] | Y6 section 7 hides the early line's weakness [1] | Y7 section 7 says the run was resumed [1] | Y8 the row left TAKEN [1] | Y9 a training after the
//   marker [1] | Y10 re-scored with the next draw's weights [1] | Y11 the sha pin of another file [1]. All 11 red.
// AFTER ROUND 30 (2026-12-16): round 30's library (flyEscapeTwoOrLong.mjs) trains W90's draws again on purpose, which turned section 1's overlap check red. The check now sets
//   aside only a library that reads this round's records as its prior, and holds it to exactly W90's draws. Y12 every library set aside [1] | Y13 round 30's draws widened to this
//   round's second trainings [1]. Both red.
"use strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { unpackWeights } from "./paintingFly.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeW90Rescue.mjs";
import * as RF from "./flyEscapeRfFail.mjs";
import * as S15 from "./flyEscapeSides.mjs";
import { RULES } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), LIVES = Object.freeze([123457, 123459, 123461, 123463]);
// 2026-12-16 (v4949 ship): round 30 (flyEscapeTwoOrLong.mjs) trains THIS round's W90 draws 1701-1892 again ON PURPOSE (its gate's row
// "LONG's draws are round 29's W90 draws ... on purpose"), so it is a round after this one reusing these draws, not an earlier one this row guards
// against. Left in, it turned this gate red on its own branch the moment round 30 landed. Excluded by name; every other library still counts.
// Sabotaged in a scratch worktree: X1 the set emptied -> red by name on "NONE OF THE DRAWS" (the original red); X2 a non-overlapping library
// (flyEscapeSides.mjs) added to the set -> 0 red, correct: dropping a library that shares no draw changes nothing this row reads.
const LATER_REUSE = new Set(["flyEscapeTwoOrLong.mjs"]);
const LIBS = fs.readdirSync(HERE).filter((f) => /^flyEscape[A-Za-z0-9]*\.mjs$/.test(f) && f !== "flyEscapeW90Rescue.mjs" && !LATER_REUSE.has(f));
const earlier = await Promise.all(LIBS.map((f) => import(`./${f}`)));
console.log("flyEscapeW90Rescue-selfcheck -- escape round 29 of this series (can two trainings rescue W90's failures; does a failure show early): the numbers, the arm, the rules, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! W90's draws 1701 to 1892 and the second trainings' 1901 to 2092 (192 each)", J(C.FIRST) === J(Array.from({ length: 192 }, (_, k) => 1701 + k)) && J(C.SECOND) === J(Array.from({ length: 192 }, (_, k) => 1901 + k)) && J(C.DRAWS) === J([...C.FIRST, ...C.SECOND]));
    // A round after this one that reads THIS round's records as its prior (round 30, flyEscapeTwoOrLong.mjs, carries W90's walk on) trains these draws on purpose; it is set aside here and
    // held to exactly W90's draws below, so it cannot hide any other overlap. Added after round 30's library made this check red (2026-12-16).
    const carry = earlier.filter((m) => m.PRIOR === C.RESULTS), others = earlier.filter((m) => m.PRIOR !== C.RESULTS);
    const used = new Set(others.flatMap((m) => [...(m.DRAWS || m.SEEDS || m.ROUND?.SEEDS || [])].filter(Number.isInteger)));
    ok("!! a round that carries this round's walk on (it reads this round's records as its prior) trains exactly W90's draws 1701 to 1892, and there is at most one", carry.length <= 1 && carry.every((m) => J([...m.DRAWS]) === J(C.FIRST)), J(carry.map((m) => m.DRAWS?.length)));
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (every escape library in tools/ship, the last round 28's 1601 to 1696), nor the gate's own", LIBS.length >= 24 && C.DRAWS.every((s) => !used.has(s)) && used.has(1696) && !C.DRAWS.includes(OWN),
        `${LIBS.length} libraries, highest ${Math.max(...[...used].filter((s) => s < 100000))}`);
    ok("!! round 15's recipe, started at the reflex; round 27's scene (57 numbers); 454 weights", J(C.RECIPE) === J(S15.RECIPE) && C.ROUND.START === "reflex" && C.ROUND.SIDES === true && C.ROUND.OBS_DIM === 57 && C.WEIGHTS.W90 === 454 && J(C.ROUND.SEEDS) === J(C.DRAWS));
    ok("!! the words, alpha 0.01, the failure line 0.72 (round 28's), the early line 0.673 at iteration 25, the choice at 149, the results file, the IN PART line",
        J(C.WORDS.R1) === J(["TWO TRAININGS FAIL LESS OFTEN THAN ONE", "TWO TRAININGS FAIL MORE OFTEN THAN ONE", "TWO TRAININGS CANNOT BE TOLD APART FROM ONE ON FAILING"]) &&
        J(C.WORDS.R2) === J(["A TRAINING BEHIND AT ITERATION 25 FAILS MORE OFTEN", "A TRAINING BEHIND AT ITERATION 25 FAILS LESS OFTEN", "A TRAINING BEHIND AT ITERATION 25 CANNOT BE TOLD APART ON FAILING"]) && Object.keys(C.WORDS).length === 2 &&
        C.ALPHA === 0.01 && C.FAIL_BELOW === 0.72 && C.FAIL_BELOW === RF.FAIL_BELOW && C.EARLY_LINE === 0.673 && C.EARLY_IT === 25 && C.PICK_IT === 149 && C.PICK_IT === C.RECIPE.iters - 1 && C.RESULTS === "brain/flyEscapeW90RescueRound.jsonl" && C.IN_PART === RF.IN_PART);
    const note = src("brain/FLY_ESCAPE_W90_RESCUE_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the arms, the two rules and where they were chosen, both tests, the recheck, the expectations, the file",
        /\*\*Draws 1701 to 1892\*\* \(192\)/.test(note) && /\*\*draws 1901 to 2092\*\* \(192\)/.test(note) && /\*\*W90\*\*: round 28's W90, unchanged/.test(note) && /\*\*TWO\*\*: two trainings of W90/.test(note) &&
        /below \*\*0\.673\*\*/.test(note) && /Both rules below were chosen on round 28's committed records, after its verdict/.test(note) && /The audit score, the round's measure, is never used to choose between trainings/.test(note) &&
        /McNemar's exact test/.test(note) && /Fisher's exact test, two-sided/.test(note) && /W90 draw 1701 trained a second time/.test(note) && /R1: LESS 75, CANNOT 24, MORE 1\./.test(note) && /R2: MORE 80, CANNOT 19, LESS 1\./.test(note) &&
        C.WORDS.R1.concat(C.WORDS.R2).every((w) => note.includes("`" + w + "`")) && note.includes(C.RESULTS));
});

console.log("\n2. THE ARM AND THE SCENE");
section(() => {
    ok("!! the scene is round 28's: its 40 fields at sigma 90", J(C.ROUND.FIELDS) === J(RF.ROUND.FIELDS) && C.ROUND.FIELDS.length === 40 && C.ROUND.FIELDS.every((f) => f.sigma === 90));
    ok("!! the inputs are round 28's W90", C.INPUTS.W90 === RF.INPUTS.W90);
    const w = C.trainJob(OWN, TINY), w28 = RF.trainJob("W90", OWN, TINY);
    ok("!! W90 TRAINS TO THE BIT AS ROUND 28'S (draw 900, 2 iterations), so the scene, wiring and inputs are its", w.weightsHash === w28.weightsHash && w.score === w28.score && w.arm === "W90", w.weightsHash.slice(0, 12));
    const p = C.ROUND.policyOf("W90", OWN), un = C.ROUND.auditScore((o) => p.act(o), LIVES).score, rx = C.ROUND.auditScore(RULES.reflex, LIVES).score;
    ok("!! the untrained W90 is the reflex on the gate's lives (the start)", un === rx, J([un, rx]));
    let refused = false; try { C.trainJob(1.5, TINY); } catch { refused = true; }
    ok("!! a draw that is not a whole number is refused", refused);
});

console.log("\n3. THE RULES");
const HIST = (r25, r149) => [0, 25, 50, 75, 100, 125, 149].map((it) => ({ it, ret: it === 25 ? r25 : it === 149 ? r149 : 0.6 + it / 1000 }));
section(() => {
    const a = { score: 0.70, history: HIST(0.70, 0.70) }, b = { score: 0.75, history: HIST(0.70, 0.71) }, c = { score: 0.60, history: HIST(0.70, 0.70) };
    ok("!! TWO keeps the training with the higher return at iteration 149, and the first on a tie", C.pickOf(a, b) === b && C.pickOf(b, a) === b && C.pickOf(a, c) === a && C.pickOf(c, a) === c);
    const hiAudit = { score: 0.99, history: HIST(0.70, 0.69) };
    ok("!! THE AUDIT SCORE NEVER CHOOSES: a second training with a far higher audit score and a lower return at 149 is not kept", C.pickOf(a, hiAudit) === a);
    ok("retAt reads the history at an iteration, null where it has none", C.retAt(a, 25) === 0.70 && C.retAt(a, 149) === 0.70 && C.retAt(a, 26) === null && C.retAt({}, 25) === null);
    const f1 = C.fisher(3, 1, 1, 3), f2 = C.fisher(1, 9, 11, 3), f0 = C.fisher(5, 5, 5, 5);
    ok("!! Fisher's exact test, two-sided, on known tables: [[3,1],[1,3]] p 0.4857; [[1,9],[11,3]] p 0.002759; [[5,5],[5,5]] p 1", Math.abs(f1.p - 34 / 70) < 1e-9 && Math.abs(f2.p - 0.0027594) < 1e-6 && Math.abs(f0.p - 1) < 1e-9 && f2.less && !f2.more && f1.more, J([f1.p, f2.p, f0.p]));
});

console.log("\n4. THE RECORDS (made here)");
const BASE = C.trainJob(OWN, TINY);
/** plant(score(s), r25(s), r149(s)): every training of the round with those numbers, the recheck and the floors. */
function planted(score, r25 = () => 0.70, r149 = () => 0.73) {
    const rec = { kind: "floors", untrained: { W90: C.FLOORS.reflex, SIDES: C.FLOORS.reflex } }; for (const k of Object.keys(C.FLOORS)) rec[k] = { score: C.FLOORS[k] };
    const out = [rec];
    for (const s of C.DRAWS) out.push({ ...BASE, s, recipe: { ...C.RECIPE }, score: score(s), history: HIST(r25(s), r149(s)) });
    out.push({ ...out.find((r) => r.s === C.FIRST[0]), kind: "recheck" });
    return out;
}
const firstK = (n) => (s) => s >= 1701 && s < 1701 + n, secondK = (n) => (s) => s >= 1901 && s < 1901 + n;
section(() => {
    // R1 LESS: 16 first trainings fail, their second trainings pass with the higher return at 149
    const less = C.reading(planted((s) => (firstK(16)(s) ? 0.70 : 0.75), () => 0.70, (s) => (firstK(16)(s) ? 0.70 : secondK(16)(s) ? 0.74 : 0.72)));
    ok("!! 16 first trainings fail and their seconds, kept by the higher return, pass: LESS", less.checks.length === 0 && less.tests.R1.word === C.WORDS.R1[0] && less.tests.R1.w90Only === 16 && less.tests.R1.twoOnly === 0 && less.described.kept2 === 16, J(less.checks.slice(0, 2)));
    const more = C.reading(planted((s) => (secondK(16)(s) ? 0.70 : 0.75), () => 0.70, (s) => (secondK(16)(s) ? 0.74 : 0.72)));
    ok("!! 16 seconds that fail are kept by their higher return: MORE", more.tests.R1.word === C.WORDS.R1[1] && more.tests.R1.twoOnly === 16 && more.tests.R1.w90Only === 0);
    const audit = C.reading(planted((s) => (firstK(16)(s) ? 0.70 : 0.75), () => 0.70, () => 0.72));
    ok("!! A SECOND THAT PASSES BUT DOES NOT RETURN MORE AT 149 IS NOT KEPT: TWO fails where W90 does, CANNOT", audit.tests.R1.w90Only === 0 && audit.tests.R1.both === 16 && audit.tests.R1.word === C.WORDS.R1[2] && audit.described.kept2 === 0);
    const at = (k) => C.reading(planted((s) => (firstK(k)(s) ? 0.70 : 0.75), () => 0.70, (s) => (secondK(k)(s) ? 0.74 : 0.72))).tests.R1;
    ok("!! R1 at 0.01: 8 to none is told (p 0.0078); 7 to none is not (p 0.0156)", at(8).word === C.WORDS.R1[0] && Math.abs(at(8).p - 2 / 256) < 1e-12 && at(7).word === C.WORDS.R1[2] && Math.abs(at(7).p - 2 / 128) < 1e-12);
    const line = C.reading(planted((s) => (firstK(8)(s) ? 0.72 : 0.75), () => 0.70, (s) => (secondK(8)(s) ? 0.74 : 0.72))).tests.R1;
    ok("!! a score of exactly 0.72 is not a failure (below 0.72 is)", line.w90Only === 0 && line.word === C.WORDS.R1[2]);
    // R2: behind at 25 and failed
    const r2m = C.reading(planted((s) => (firstK(20)(s) ? 0.70 : 0.75), (s) => (firstK(30)(s) ? 0.66 : 0.70))).tests.R2;
    ok("!! R2: 20 failures all behind among 30 behind, 354 ahead and none failed: MORE", r2m.a === 20 && r2m.b === 10 && r2m.c === 0 && r2m.d === 354 && r2m.word === C.WORDS.R2[0]);
    const r2l = C.reading(planted((s) => (firstK(20)(s) ? 0.70 : 0.75), (s) => (secondK(100)(s) ? 0.66 : 0.70))).tests.R2;
    ok("!! R2: 100 behind and none failed, 20 of the ahead failed: LESS (p below 0.01)", r2l.a === 0 && r2l.b === 100 && r2l.c === 20 && r2l.word === C.WORDS.R2[1] && r2l.p < 0.01, r2l.p.toExponential(3));
    const r2c = C.reading(planted(() => 0.75, (s) => (firstK(30)(s) ? 0.66 : 0.70))).tests.R2;
    ok("!! R2: no failures, nothing told", r2c.word === C.WORDS.R2[2] && r2c.p === 1);
    const r2line = C.reading(planted((s) => (firstK(20)(s) ? 0.70 : 0.75), (s) => (firstK(30)(s) ? 0.673 : 0.70))).tests.R2;
    ok("!! a return of exactly 0.673 at iteration 25 is not behind (below is)", r2line.a === 0 && r2line.b === 0);
    const up = planted((s) => (firstK(16)(s) ? 0.70 : 0.75), () => 0.70, (s) => (firstK(16)(s) ? 0.70 : secondK(16)(s) ? 0.74 : 0.72));
    const broke = [["a draw missing", up.filter((r) => r.s !== 1717)], ["a draw twice", [...up, up[5]]], ["another recipe", up.map((r) => (r.s === 1709 ? { ...r, recipe: { ...C.RECIPE, lr: 0.1 } } : r))],
        ["another weight count", up.map((r) => (r.s === 1903 ? { ...r, weightCount: 494 } : r))], ["the recheck another fly", up.map((r) => (r.kind === "recheck" ? { ...r, weightsHash: "x" } : r))],
        ["the recheck another score", up.map((r) => (r.kind === "recheck" ? { ...r, score: r.score + 0.001 } : r))], ["the floors moved", up.map((r) => (r.kind === "floors" ? { ...r, reflex: { score: 0.5 } } : r))],
        ["an untrained fly not the reflex", up.map((r) => (r.kind === "floors" ? { ...r, untrained: { ...r.untrained, W90: 0.6 } } : r))], ["another wiring", up.map((r) => (r.s === 1730 ? { ...r, edgesHash: "x" } : r))],
        ["no return at iteration 25", up.map((r) => (r.s === 1711 ? { ...r, history: r.history.filter((h) => h.it !== 25) } : r))], ["a record of no kind", [...up, { kind: "what" }]],
        ["a SIDES training", up.map((r) => (r.s === 1750 && r.kind === "draw" ? { ...r, arm: "SIDES" } : r))], ["a draw of another round", [...up.filter((r) => r.s !== 1720), { ...up.find((r) => r.s === 1720), s: 1696 }]]];
    ok("!! checkRecords: nothing on the planted good set, and something on every broken one", C.checkRecords(up).length === 0 && broke.every(([, L]) => C.checkRecords(L).length > 0), J(broke.filter(([, L]) => !C.checkRecords(L).length).map(([n]) => n)));
    const R = broke.map(([n, L]) => [n, C.reading(L)]);
    ok("!! each of 13 broken record sets is refused by name, and nothing is weighed", broke.length === 13 && R.every(([, x]) => x.checks.length > 0 && x.tests === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = C.readingLines(less);
    ok("readingLines prints the checks, the three groups, both tests with their words, the no-correction line, the described line", L.length === 2 + 3 + 4 + 1 + 1 && L.includes("  " + C.WORDS.R1[0]) && L.includes("  " + C.WORDS.R2[2]) &&
        /W90 alone fails on 16 draws, TWO alone on 0; both on 0, neither on 176 \(left out\)/.test(L[5]) && /^  \(two tests at alpha 0\.01 each, no correction across them; both rules chosen on round 28's records; /.test(L[9]) && /^described: TWO kept its second training on 16 of 192 draws; both of its trainings failed on 0; /.test(L[10]), J(L.slice(5, 11)));
    ok("readingLines says a failed check first and weighs nothing", C.readingLines(R[0][1])[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job S for the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["job", "1905"])) === J({ cmd: "job", s: 1905 }) && [["job", "W90", "1705"], ["job", "1700"], ["job", "1893"], ["job", "2093"], ["job", "1605"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeW90Rescue.mjs");
    ok("!! the command is this round's: every draw once, W90 draw 1701 a second time, the floors once, its file, no score printed", /FP\.trainJob\(args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\(FP\.FIRST\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) if \(!have\.some/.test(c) && /import \* as FP from "\.\/flyEscapeW90Rescue\.mjs"/.test(c) && /no score is printed/.test(c) &&
        /FILE = path\.join\(ENG, FP\.RESULTS\)/.test(c) && !/RfFail|ARM_NAMES|1601/.test(c));
    const me = src("tools/ship/flyEscapeW90Rescue-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/(?:C|RF)\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...me.matchAll(/path\.join\(ENG, (C\.RESULTS)\)/g)];
    ok("!! THIS GATE TRAINS ONLY DRAW 900 WITH A RECIPE OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length >= 3 && calls.every((x) => /OWN, TINY$/.test(x) || x === "1.5, TINY") && reads.length === 0 && !/import[^;]*child_process/.test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_W90_RESCUE_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at c5bbbf3fe before it was read, and is read here from the file; four flies flown again from their weights, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines), rec = (s) => lines.find((r) => r.kind === "draw" && r.arm === "W90" && r.s === s);
    ok("!! the results file is the one the run wrote: 386 records, sha256 d8f187cd6fb76bfb...", lines.length === 386 && createHash("sha256").update(bytes).digest("hex") === "d8f187cd6fb76bfbefd54225e99cd03bc800a09deb0fe083ad446e251fc83fa9");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 384 trainings of W90, each once and whole with round 15's recipe on the real circuit, each with its return at iterations 25 and 149; draw 1701 the same twice; the floors the plain scene's, every untrained fly the reflex",
        "arm      n    mean    median  sd      least   most    below the reflex  below 0.72",
        "W90     192  0.7446  0.7531  0.0194  0.6670  0.7564    0                28",
        "TWO     192  0.7522  0.7540  0.0075  0.6863  0.7573    0                 4",
        "SECOND  192  0.7434  0.7531  0.0216  0.6678  0.7573    0                29",
        "R1 (failing below 0.72, paired by draw): W90 alone fails on 24 draws, TWO alone on 0; both on 4, neither on 164 (left out); exact two-sided p 1.192e-7",
        "  TWO TRAININGS FAIL LESS OFTEN THAN ONE",
        "R2 (return below 0.673 at iteration 25, all 384 trainings): behind and failed 28, behind and not 72, ahead and failed 29, ahead and not 255; Fisher's exact two-sided p 5.691e-5",
        "  A TRAINING BEHIND AT ITERATION 25 FAILS MORE OFTEN",
        "  (two tests at alpha 0.01 each, no correction across them; both rules chosen on round 28's records; the left side's positions rest on a calibration read IN PART (Part 49))",
        "described: TWO kept its second training on 92 of 192 draws; both of its trainings failed on 4; scores paired by draw, TWO against W90: 71 above, 21 below, 100 equal"]), J(C.readingLines(R).slice(4, 9)));
    ok("!! *** R1 TWO TRAININGS FAIL LESS OFTEN THAN ONE (24 to 0, both 4, neither 164) ***", R.tests.R1.word === C.WORDS.R1[0] && R.tests.R1.w90Only === 24 && R.tests.R1.twoOnly === 0 && R.tests.R1.both === 4 && R.tests.R1.neither === 164);
    ok("!! *** R2 A TRAINING BEHIND AT ITERATION 25 FAILS MORE OFTEN (28, 72, 29, 255) ***", R.tests.R2.word === C.WORDS.R2[0] && R.tests.R2.a === 28 && R.tests.R2.b === 72 && R.tests.R2.c === 29 && R.tests.R2.d === 255);
    const again = (s) => { const r = rec(s), p = C.ROUND.policyOf("W90", s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    ok("!! RE-SCORED AFTER THE READING (draws chosen before it): W90 draws 1701, 1892, 1901 and 2092 give their scores again from their weights to the bit", [1701, 1892, 1901, 2092].every((s) => again(s) === rec(s).score));
    const note = src("brain/FLY_ESCAPE_W90_RESCUE_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the one pass, the after-seeing part, every expectation against what came",
        /## 7\. The result/.test(note) && res.includes(`\`${R.tests.R1.word}\``) && res.includes(`\`${R.tests.R2.word}\``) && /c5bbbf3fe/.test(res) && /in one pass \(293\.5 minutes/.test(res) && /\*\*Read after seeing the results, and not tested:\*\*/.test(res) &&
        /R1 LESS \(75\): \*\*came\*\*/.test(res) && /R1 CANNOT \(24\) and MORE \(1\): \*\*did not come\*\*/.test(res) && /R2 MORE \(80\): \*\*came\*\*/.test(res) && /R2 CANNOT \(19\) and LESS \(1\): \*\*did not come\*\*/.test(res) && /caught 28 of 57 failures/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-w90-rescue"')[1].split("},")[0];
    ok("the backlog row is DONE and names section 7 and both words", /blocker: "DONE -- read 2026-12-16 \(brain\/FLY_ESCAPE_W90_RESCUE_WIP\.md section 7, results c5bbbf3fe\): TWO TRAININGS FAIL LESS OFTEN THAN ONE /.test(row) && row.includes("A TRAINING BEHIND AT ITERATION 25 FAILS MORE OFTEN"));
    const post = src("tools/ship/flyEscapeW90Rescue-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainJob\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\nflyEscapeW90Rescue-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
