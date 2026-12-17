// WebGLEngine/tools/ship/flyEscapeRestart-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeRestart-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- it trains only on draw 900 with recipes of a few iterations, reads no record of the round's,
// and starts no process)
//
// THE GATE OF ESCAPE ROUND 32 OF THIS SERIES (registered in brain/FLY_ESCAPE_RESTART_WIP.md before tools/ship/flyEscapeRestart.mjs and its command existed): does restarting a W90 training
// when round 31's warning fires fail less often than one training (Q1), and how does it stand against round 29's better of two (Q2)?
//   1  THE ROUND'S NUMBERS   the pairs of draws (none any escape round trained), the recipe, the failure line, the warning (round 31's), the pick (round 29's), the words; the note says the same
//   2  THE ARM AND SCENE     round 31's W90; it trains to the bit as round 31's; the untrained fly the reflex
//   3  THE WAYS              the warning a return strictly below the line at iteration 75; RESTART keeps the second whatever it scores; TWO is round 29's pick; McNemar's test on known pairs
//   4  THE RECORDS           made here, scores planted: Q1 and Q2 less, more and not told; the 0.01 lines; the cost; the broken sets refused; the lines
//   5  THE COMMAND           it is this round's; no training of the round's draws, no read of its records
// SABOTAGE LOG (2026-12-17, before any training of the round; byte-safe runner, this gate alone), rows red: E1 FIRST overlapping round 31 6 | E2 the warning at iteration 50 13 |
//   E3 warned at or below the line 1 | E4 RESTART keeps the better scorer 3 | E5 TWO chosen by the audit score 4 | E6 Q1's sides swapped 5 | E7 alpha 0.05 for LESS 1 | E8 a score of
//   0.72 a failure 1 | E9 a restart costing a whole extra training 2 | E10 iteration 149 unchecked 0 at first (the broken set cut the history's last entry, which the history check
//   caught first; it now keeps the entry with its return blank) then 2 | E11 SIDES trainings accepted 2 | E12 the recheck on another draw 1 | E13 an expectation moved 1 | E14 the
//   gate reads the round's file before the marker 1 | E15 the pairs mismatched 3 | E16 Q2's words swapped 1. All 16 red.
// VERDICT SABOTAGE LOG (2026-12-17, after the reading; byte-safe runner, this gate alone), rows red: V1 the sha off by a digit 1 | V2 the record count 385 1 | V3 a reading line changed 1 |
//   V4 Q1 read as LESS 1 | V5 re-scored as the SIDES arm 1 | V6 the note says the run was restarted 1 | V7 the row says ONE 34 1 | V8 a training after the marker 1 | V9 Q2 told at its p 1 |
//   V10 one record of the results edited 1 (first aimed at draw 2401's score, which the recheck repeats, so the runner skipped it; rerun on draw 2700's) | V11 the note's Q1 expectation moved 1.
//   All 11 red.
"use strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { unpackWeights } from "./paintingFly.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeRestart.mjs";
import * as P29 from "./flyEscapeW90Rescue.mjs";
import * as P31 from "./flyEscapeEarlyWarning.mjs";
import * as S15 from "./flyEscapeSides.mjs";
import { RULES } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), LIVES = Object.freeze([123457, 123459, 123461, 123463]);
const LIBS = fs.readdirSync(HERE).filter((f) => /^flyEscape[A-Za-z0-9]*\.mjs$/.test(f) && f !== "flyEscapeRestart.mjs");
const earlier = await Promise.all(LIBS.map((f) => import(`./${f}`)));
console.log("flyEscapeRestart-selfcheck -- escape round 32 of this series (does restarting on the warning fail less often): the numbers, the arm, the ways, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! 192 pairs: FIRST 2401 to 2592, SECOND 2601 to 2792, draw 2400+k with 2600+k", J(C.FIRST) === J(Array.from({ length: 192 }, (_, k) => 2401 + k)) && J(C.SECOND) === J(Array.from({ length: 192 }, (_, k) => 2601 + k)) &&
        J(C.DRAWS) === J([...C.FIRST, ...C.SECOND]));
    const used = new Set(earlier.flatMap((m) => [...(m.DRAWS || m.SEEDS || m.ROUND?.SEEDS || [])].filter(Number.isInteger)));
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (every escape library in tools/ship, the last round 31's to 2388), nor the gate's own", LIBS.length >= 27 && C.DRAWS.every((s) => !used.has(s)) && used.has(2388) && used.has(2092) && !C.DRAWS.includes(OWN),
        `${LIBS.length} libraries, highest ${Math.max(...[...used].filter((s) => s < 100000))}`);
    ok("!! round 15's recipe, started at the reflex; round 27's scene (57 numbers); 454 weights", J(C.RECIPE) === J(S15.RECIPE) && J(C.RECIPE) === J(P31.RECIPE) && C.ROUND.START === "reflex" && C.ROUND.SIDES === true && C.ROUND.OBS_DIM === 57 && C.WEIGHTS.W90 === 454 && J(C.ROUND.SEEDS) === J(C.DRAWS));
    ok("!! the words, alpha 0.01, the failure line 0.72, the warning round 31's (below 0.680 at iteration 75), the pick round 29's (iteration 149), the results file, the IN PART line",
        J(C.WORDS.Q1) === J(["RESTARTING ON THE WARNING FAILS LESS OFTEN THAN ONE TRAINING", "RESTARTING ON THE WARNING FAILS MORE OFTEN THAN ONE TRAINING", "RESTARTING ON THE WARNING CANNOT BE TOLD APART FROM ONE TRAINING ON FAILING"]) &&
        J(C.WORDS.Q2) === J(["RESTARTING ON THE WARNING FAILS LESS OFTEN THAN THE BETTER OF TWO", "RESTARTING ON THE WARNING FAILS MORE OFTEN THAN THE BETTER OF TWO", "RESTARTING ON THE WARNING CANNOT BE TOLD APART FROM THE BETTER OF TWO ON FAILING"]) &&
        Object.keys(C.WORDS).length === 2 && C.ALPHA === 0.01 && C.FAIL_BELOW === 0.72 && C.FAIL_BELOW === P31.FAIL_BELOW && C.WARN === P31.NEW && C.WARN.it === 75 && C.WARN.line === 0.680 &&
        C.PICK_IT === P29.PICK_IT && C.PICK_IT === C.RECIPE.iters - 1 && C.twoOf === P29.pickOf && C.RESULTS === "brain/flyEscapeRestartRound.jsonl" && C.IN_PART === P31.IN_PART);
    const note = src("brain/FLY_ESCAPE_RESTART_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the pairs, the three ways, both tests, the recheck, the cost rule, the expectations, the file",
        /\*\*192 pairs of draws:\*\* FIRST 2401 to 2592 and SECOND 2601 to 2792/.test(note) && /draw 2401 trained a second time/.test(note) && /\*\*RESTART:\*\* the training on 2400\+k, unless its own return at iteration 75 is below 0\.680/.test(note) &&
        /kept whatever it scores/.test(note) && /\*\*TWO:\*\* round 29's rule/.test(note) && /McNemar's exact test/.test(note) && /RESTART 1, or 1\.5 when it restarts/.test(note) &&
        /Q1: LESS 90, CANNOT 10, MORE 0\./.test(note) && /Q2: MORE 50, CANNOT 49, LESS 1\./.test(note) && C.WORDS.Q1.concat(C.WORDS.Q2).every((w) => note.includes("`" + w + "`")) && note.includes(C.RESULTS));
});

console.log("\n2. THE ARM AND THE SCENE");
section(() => {
    ok("!! the scene and inputs are round 31's: 40 fields at sigma 90, W90's inputs", J(C.ROUND.FIELDS) === J(P31.ROUND.FIELDS) && C.ROUND.FIELDS.length === 40 && C.ROUND.FIELDS.every((f) => f.sigma === 90) && C.INPUTS.W90 === P31.INPUTS.W90);
    const w = C.trainJob(OWN, TINY), w31 = P31.trainJob(OWN, TINY);
    ok("!! W90 TRAINS TO THE BIT AS ROUND 31'S (draw 900, 2 iterations), so the scene, wiring and inputs are its", w.weightsHash === w31.weightsHash && w.score === w31.score && w.arm === "W90" && J(w.history) === J(w31.history), w.weightsHash.slice(0, 12));
    const p = C.ROUND.policyOf("W90", OWN), un = C.ROUND.auditScore((o) => p.act(o), LIVES).score, rx = C.ROUND.auditScore(RULES.reflex, LIVES).score;
    ok("!! the untrained W90 is the reflex on the gate's lives (the start)", un === rx, J([un, rx]));
});

console.log("\n3. THE WAYS");
const HIST = (r75, r149) => [0, 25, 50, 75, 100, 125, 149].map((it) => ({ it, ret: it === 75 ? r75 : it === 149 ? r149 : 0.7 }));
section(() => {
    const at = (r75, r149, score = 0.75) => ({ history: HIST(r75, r149), score });
    ok("!! the warning fires on a return strictly below 0.680 at iteration 75, and reads no other iteration", C.warned(at(0.6799, 0.7)) && !C.warned(at(0.680, 0.5)) && !C.warned({ history: HIST(0.69, 0.7).map((h) => (h.it === 25 ? { ...h, ret: 0.5 } : h)) }));
    let refused = false; try { C.warned({ history: HIST(0.6, 0.6).filter((h) => h.it !== 75) }); } catch { refused = true; }
    ok("!! a training with no return at iteration 75 is refused, not taken as unwarned", refused);
    const a = at(0.67, 0.80, 0.80), b = at(0.70, 0.60, 0.60), c = at(0.70, 0.70, 0.75);
    ok("!! RESTART keeps the second when the first is warned, WHATEVER IT SCORES, and the first otherwise", C.restartOf(a, b) === b && C.restartOf(c, b) === c);
    ok("!! TWO keeps the higher own return at iteration 149, the first on a tie, and never reads the score", C.twoOf(a, b) === a && C.twoOf(b, a) === a && C.twoOf(c, at(0.70, 0.70, 0.60)) === c && C.twoOf(at(0.7, 0.5, 0.9), at(0.7, 0.6, 0.1)).score === 0.1);
    const m = C.mcnemar([true, true, true, false, true, false], [false, false, true, true, true, false]);
    ok("!! McNemar's test on known pairs: x alone 2, y alone 1, both 2, neither 1, p 1; 8 to 0 is p 0.0078", m.xOnly === 2 && m.yOnly === 1 && m.both === 2 && m.neither === 1 && m.p === 1 &&
        Math.abs(C.mcnemar(Array(8).fill(true), Array(8).fill(false)).p - 2 / 256) < 1e-12 && C.mcnemar([], []).p === 1);
});

console.log("\n4. THE RECORDS (made here)");
const BASE = C.trainJob(OWN, TINY);
/** plant(score(s), r75(s), r149(s)): every training of the round with those numbers, the recheck and the floors. */
function planted(score, r75 = () => 0.70, r149 = () => 0.70) {
    const rec = { kind: "floors", untrained: { W90: C.FLOORS.reflex, SIDES: C.FLOORS.reflex } }; for (const k of Object.keys(C.FLOORS)) rec[k] = { score: C.FLOORS[k] };
    const out = [rec];
    for (const s of C.DRAWS) out.push({ ...BASE, s, recipe: { ...C.RECIPE }, score: score(s), history: HIST(r75(s), r149(s)) });
    out.push({ ...out.find((r) => r.s === C.DRAWS[0]), kind: "recheck" });
    return out;
}
const first = (n) => (s) => s >= 2401 && s < 2401 + n, second = (n) => (s) => s >= 2601 && s < 2601 + n, either = (...fs) => (s) => fs.some((f) => f(s));
section(() => {
    // Q1: 20 first trainings fail and are warned; their seconds pass
    const less = C.reading(planted((s) => (first(20)(s) ? 0.70 : 0.75), (s) => (first(20)(s) ? 0.66 : 0.70)));
    ok("!! Q1: 20 first trainings warned and failed, their restarts pass: RESTART alone 0, ONE alone 20: LESS", less.tests.Q1.xOnly === 0 && less.tests.Q1.yOnly === 20 && less.tests.Q1.word === C.WORDS.Q1[0] && less.ways.ONE.failed === 20 && less.ways.RESTART.failed === 0);
    const more = C.reading(planted((s) => (second(20)(s) ? 0.70 : 0.75), (s) => (first(20)(s) ? 0.66 : 0.70)));
    ok("!! Q1: 20 passing first trainings warned and restarted onto failing seconds: RESTART keeps them, MORE", more.tests.Q1.xOnly === 20 && more.tests.Q1.yOnly === 0 && more.tests.Q1.word === C.WORDS.Q1[1]);
    const q1 = (n) => C.reading(planted((s) => (first(n)(s) ? 0.70 : 0.75), (s) => (first(n)(s) ? 0.66 : 0.70))).tests.Q1;
    ok("!! Q1 at 0.01: 8 to none is told (p 0.0078); 7 to none is not (p 0.0156)", q1(8).word === C.WORDS.Q1[0] && Math.abs(q1(8).p - 2 / 256) < 1e-12 && q1(7).word === C.WORDS.Q1[2] && Math.abs(q1(7).p - 2 / 128) < 1e-12);
    const near = C.reading(planted((s) => (either(first(5), (x) => x >= 2606 && x < 2609)(s) ? 0.70 : 0.75), (s) => (first(8)(s) ? 0.66 : 0.70))).tests.Q1;
    ok("!! Q1: a lean that does not reach 0.01 (RESTART alone 3, ONE alone 5) is CANNOT", near.xOnly === 3 && near.yOnly === 5 && near.p > 0.01 && near.word === C.WORDS.Q1[2], J(near));
    // Q2: TWO by the own return at 149
    const q2m = C.reading(planted((s) => (first(12)(s) ? 0.70 : 0.75), () => 0.70, (s) => (second(12)(s) ? 0.80 : 0.70))).tests.Q2;
    ok("!! Q2: 12 failing first trainings not warned, their seconds higher at 149 and passing: TWO rescues them, RESTART does not: MORE", q2m.xOnly === 12 && q2m.yOnly === 0 && q2m.word === C.WORDS.Q2[1]);
    const q2l = C.reading(planted((s) => (first(12)(s) ? 0.70 : 0.75), (s) => (first(12)(s) ? 0.66 : 0.70), (s) => (first(12)(s) ? 0.80 : 0.70))).tests.Q2;
    ok("!! Q2: 12 failing first trainings warned but higher at 149: RESTART rescues them, TWO keeps them: LESS", q2l.xOnly === 0 && q2l.yOnly === 12 && q2l.word === C.WORDS.Q2[0]);
    const tie = C.reading(planted((s) => (first(12)(s) ? 0.70 : 0.75)));
    ok("!! Q2 on a tie at 149 keeps the first: 12 failing unwarned first trainings fail under all three ways, nothing told", tie.ways.TWO.failed === 12 && tie.ways.RESTART.failed === 12 && tie.ways.ONE.failed === 12 && tie.tests.Q2.both === 12 && tie.tests.Q2.word === C.WORDS.Q2[2]);
    const line72 = C.reading(planted((s) => (first(20)(s) ? 0.72 : 0.75)));
    ok("!! a score of exactly 0.72 is not a failure (below 0.72 is)", line72.ways.ONE.failed === 0);
    ok("!! the cost: 20 restarts of 192 is 1 + 10/192 trainings a draw; ONE 1, TWO 2; the restarted, passed and failed counts", less.described.restarted === 20 && Math.abs(less.described.cost.RESTART - (1 + 10 / 192)) < 1e-12 &&
        less.described.cost.ONE === 1 && less.described.cost.TWO === 2 && less.described.restartPassed === 20 && less.described.firstFailedWarned === 20 && less.described.allTrainingsFailed === 20);
    const up = planted((s) => (first(20)(s) ? 0.70 : 0.75), (s) => (first(12)(s) ? 0.66 : 0.70));
    const broke = [["a draw missing", up.filter((r) => r.s !== 2417)], ["a draw twice", [...up, up[5]]], ["another recipe", up.map((r) => (r.s === 2409 ? { ...r, recipe: { ...C.RECIPE, lr: 0.1 } } : r))],
        ["another weight count", up.map((r) => (r.s === 2603 ? { ...r, weightCount: 494 } : r))], ["the recheck another fly", up.map((r) => (r.kind === "recheck" ? { ...r, weightsHash: "x" } : r))],
        ["the recheck another score", up.map((r) => (r.kind === "recheck" ? { ...r, score: r.score + 0.001 } : r))], ["the floors moved", up.map((r) => (r.kind === "floors" ? { ...r, reflex: { score: 0.5 } } : r))],
        ["an untrained fly not the reflex", up.map((r) => (r.kind === "floors" ? { ...r, untrained: { ...r.untrained, W90: 0.6 } } : r))], ["another wiring", up.map((r) => (r.s === 2430 ? { ...r, edgesHash: "x" } : r))],
        ["no return at iteration 75", up.map((r) => (r.s === 2411 ? { ...r, history: r.history.filter((h) => h.it !== 75) } : r))], ["no return at iteration 149 (the entry kept, its return blank)", up.map((r) => (r.s === 2612 ? { ...r, history: r.history.map((h) => (h.it === 149 ? { ...h, ret: null } : h)) } : r))],
        ["a record of no kind", [...up, { kind: "what" }]], ["a SIDES training", up.map((r) => (r.s === 2450 && r.kind === "draw" ? { ...r, arm: "SIDES" } : r))],
        ["a draw of another round", [...up.filter((r) => r.s !== 2620), { ...up.find((r) => r.s === 2620), s: 2388 }]]];
    ok("!! checkRecords: nothing on the planted good set, and something on every broken one", C.checkRecords(up).length === 0 && broke.every(([, L]) => C.checkRecords(L).length > 0), J(broke.filter(([, L]) => !C.checkRecords(L).length).map(([n]) => n)));
    const R = broke.map(([n, L]) => [n, C.reading(L)]);
    ok("!! each of 14 broken record sets is refused by name, and nothing is weighed", broke.length === 14 && R.every(([, x]) => x.checks.length > 0 && x.tests === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const good = C.reading(up), L = C.readingLines(good);
    ok("readingLines prints the checks, the three ways, both tests with their words, the no-correction line, the described line", L.length === 1 + 1 + 3 + 2 + 2 + 1 + 1 && L.includes("  " + C.WORDS.Q1[0]) &&
        /^ONE      192  /.test(L[2]) && /^RESTART  192  /.test(L[3]) && /^TWO      192  /.test(L[4]) && /^Q1 \(failing below 0\.72, paired by draw, RESTART against ONE\): RESTART alone fails on 0 pairs, ONE alone on 12; both on 8, neither on 172/.test(L[5]) &&
        /^  \(two tests at alpha 0\.01 each, no correction across them; the warning is round 31's, unchanged; /.test(L[9]) &&
        /^described: RESTART restarted 12 of 192 pairs \(12 of them on a first training that failed\), and 12 of the restarts passed; trainings a draw: ONE 1, RESTART 1\.031, TWO 2; of all 384 trainings 20 failed$/.test(L[10]), J(L.slice(5)));
    ok("readingLines says a failed check first and weighs nothing", C.readingLines(R[0][1])[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job S for the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["job", "2605"])) === J({ cmd: "job", s: 2605 }) && J(C.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) &&
        [["job", "W90", "2405"], ["job", "2400"], ["job", "2593"], ["job", "2600"], ["job", "2793"], ["job", "2105"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeRestart.mjs");
    ok("!! the command is this round's: every draw once, W90 draw 2401 a second time, the floors once, its file, no score printed", /FP\.trainJob\(args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\(FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) if \(!have\.some/.test(c) && /import \* as FP from "\.\/flyEscapeRestart\.mjs"/.test(c) && /no score is printed/.test(c) &&
        /FILE = path\.join\(ENG, FP\.RESULTS\)/.test(c) && !/EarlyWarning|W90Rescue|2101|1701/.test(c));
    const me = src("tools/ship/flyEscapeRestart-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/(?:C|P31)\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...me.matchAll(/path\.join\(ENG, (C\.RESULTS)\)/g)];
    ok("!! THIS GATE TRAINS ONLY DRAW 900 WITH A RECIPE OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length === 3 && calls.every((x) => /^OWN, TINY$/.test(x)) && reads.length === 0 && !new RegExp("child" + "_process|spa" + "wn\\(").test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_RESTART_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 2af4c4040 before it was read, and is read here from the file; four flies scored again from their weights)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines), rec = (s) => lines.find((r) => r.kind === "draw" && r.s === s);
    ok("!! the results file is the one the run wrote: 386 records, sha256 091a95f0acb1... (497.1 minutes)", lines.length === 386 && createHash("sha256").update(bytes).digest("hex") === "091a95f0acb1de33a52be20012cea88347e0cf40b2ec4c91b5ccc8184f5f8b7d");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 384 trainings of W90 (192 pairs), each once and whole with round 15's recipe on the real circuit, each with its return at iterations 75 and 149; draw 2401 the same twice; the floors the plain scene's, every untrained fly the reflex",
        "way       n    mean    median  sd      least   most    failed (below 0.72)",
        "ONE      192  0.7423  0.7528  0.0208  0.6796  0.7568    33",
        "RESTART  192  0.7461  0.7536  0.0173  0.6743  0.7568    24",
        "TWO      192  0.7488  0.7537  0.0140  0.6857  0.7566    15",
        "Q1 (failing below 0.72, paired by draw, RESTART against ONE): RESTART alone fails on 8 pairs, ONE alone on 17; both on 16, neither on 151 (left out); exact two-sided p 1.078e-1",
        "  RESTARTING ON THE WARNING CANNOT BE TOLD APART FROM ONE TRAINING ON FAILING",
        "Q2 (failing below 0.72, paired by draw, RESTART against TWO): RESTART alone fails on 10 pairs, TWO alone on 1; both on 14, neither on 167 (left out); exact two-sided p 1.172e-2",
        "  RESTARTING ON THE WARNING CANNOT BE TOLD APART FROM THE BETTER OF TWO ON FAILING",
        "  (two tests at alpha 0.01 each, no correction across them; the warning is round 31's, unchanged; the left side's positions rest on a calibration read IN PART (Part 49))",
        "described: RESTART restarted 44 of 192 pairs (25 of them on a first training that failed), and 28 of the restarts passed; trainings a draw: ONE 1, RESTART 1.115, TWO 2; of all 384 trainings 82 failed"
    ]), J(C.readingLines(R).slice(2, 9)));
    ok("!! *** Q1 RESTARTING ON THE WARNING CANNOT BE TOLD APART FROM ONE TRAINING (8 against 17) *** -- *** Q2 CANNOT BE TOLD APART FROM THE BETTER OF TWO (10 against 1, p 0.0117) ***",
        R.tests.Q1.word === C.WORDS.Q1[2] && R.tests.Q1.xOnly === 8 && R.tests.Q1.yOnly === 17 && R.tests.Q2.word === C.WORDS.Q2[2] && R.tests.Q2.xOnly === 10 && R.tests.Q2.yOnly === 1 && R.tests.Q2.p > C.ALPHA &&
        R.ways.ONE.failed === 33 && R.ways.RESTART.failed === 24 && R.ways.TWO.failed === 15);
    const scored = [], again = (s) => { scored.push(s); const r = rec(s), p = C.ROUND.policyOf("W90", s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    ok("!! RE-SCORED AFTER THE READING (draws chosen by position, not by score: the first and last of each half): draws 2401, 2592, 2601 and 2792 give their scores again from their weights to the bit",
        [2401, 2592, 2601, 2792].every((s) => again(s) === rec(s).score) && J(scored) === J([2401, 2592, 2601, 2792]), J(scored));
    const note = src("brain/FLY_ESCAPE_RESTART_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the run without a restart, the after-seeing part, every expectation against what came",
        /## 7\. The result/.test(note) && res.includes(R.tests.Q1.word) && res.includes(R.tests.Q2.word) && /results 2af4c4040/.test(res) && /One pass of 497\.1 minutes at two jobs, no restart/.test(res) &&
        /\*\*Not tested, after seeing the reading\.\*\*/.test(res) && /Q1 missed: I gave LESS 90 and it came CANNOT/.test(res) && /Q2 came in the 49 I gave CANNOT/.test(res) && /16 of the 44 fresh trainings failed/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-restart"')[1].split("},")[0];
    ok("the backlog row is DONE, names section 7, the counts and both tests", /blocker: "DONE -- read 2026-12-17 \(brain\/FLY_ESCAPE_RESTART_WIP\.md section 7, results 2af4c4040\): failed below 0\.72 of 192 draws, ONE 33, RESTART 24, TWO 15; Q1 RESTART against ONE CANNOT BE TOLD APART/.test(row) &&
        /Q2 RESTART against TWO CANNOT BE TOLD APART \(10 against 1, p 0\.0117/.test(row) && /was TAKEN 2026-12-17/.test(row));
    const post = src("tools/ship/flyEscapeRestart-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainJob\(|floorsOf\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\nflyEscapeRestart-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
