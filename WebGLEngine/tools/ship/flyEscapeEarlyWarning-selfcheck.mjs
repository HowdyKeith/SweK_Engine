// WebGLEngine/tools/ship/flyEscapeEarlyWarning-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeEarlyWarning-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- it trains only on draw 900 with recipes of a few iterations, reads no record of the round's,
// and starts no process)
//
// THE GATE OF ESCAPE ROUND 31 OF THIS SERIES (registered in brain/FLY_ESCAPE_EARLY_WARNING_WIP.md before tools/ship/flyEscapeEarlyWarning.mjs and its command existed): does a warning at
// iteration 75 mark failing W90 trainings (R1), and does it catch more of them than round 29's warning at iteration 25 (R2)?
//   1  THE ROUND'S NUMBERS   the draws (none any escape round trained), the recipe, the failure line, the two rules, the words; the registration says the same, the look included
//   2  THE ARM AND SCENE     round 29's W90; it trains to the bit as round 29's; the untrained fly the reflex
//   3  THE RULES             a flag is a return strictly below the line at the rule's own iteration; McNemar's test on known pairs
//   4  THE RECORDS           made here, scores planted: R1 more, less and not told; R2 more, fewer and not told; the 0.01 lines; the broken sets refused; the lines
//   5  THE COMMAND           it is this round's; no training of the round's draws, no read of its records
// SABOTAGE LOG (2026-12-17, before any training of the round; byte-safe runner, this gate alone), rows red: E1 round 29's draws 13 | E2 NEW at iteration 50 11 | E3 NEW's line 0.69 4 |
//   E4 a flag at or below the line 3 | E5 a missing return taken as unflagged 1 (first skipped by a quoting slip in the spec, rerun alone) | E6 R2 over all trainings, not the failed 3 |
//   E7 McNemar's sides swapped 5 | E8 alpha 0.05 in R2 1 | E9 a score of 0.72 a failure 2 | E10 iteration 75 unchecked in the records 2 | E11 SIDES trainings accepted 2 | E12 the recheck on
//   another draw 1 | E13 an expectation moved 1 | E14 the look's table changed 1 | E15 the gate reads the round's file before the marker 1 | E16 R1's words swapped 1. None went 0 red.
//
// VERDICT SABOTAGES (2026-12-17, after the reading; each run, then restored by hash; reds in brackets):
//   V1 the note drops the resumes [1] | V2 an expectation marked wrongly [1] | V3 the row still TAKEN [1] | V4 NEW at iteration 50 [15] |
//   V5 NEW's line moved [6] | V6 R2's word reversed [6] | V7 R1 told at any p [0 at first: the round's p is 1e-26 and no planted set leaned MORE
//   without reaching 0.01; one added (3 of 33 against 17 of 255, p 0.71); 1] | V8 the re-score uses another fly's weights [1] |
//   V9 the re-score skips a draw [1] | V10 a training after the marker [1]. All 10 red.
//   Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeEarlyWarning.mjs";
import { createHash } from "node:crypto";
import { unpackWeights } from "./paintingFly.mjs";
import * as P29 from "./flyEscapeW90Rescue.mjs";
import * as S15 from "./flyEscapeSides.mjs";
import { RULES } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), LIVES = Object.freeze([123457, 123459, 123461, 123463]);
const LIBS = fs.readdirSync(HERE).filter((f) => /^flyEscape[A-Za-z0-9]*\.mjs$/.test(f) && f !== "flyEscapeEarlyWarning.mjs");
const earlier = await Promise.all(LIBS.map((f) => import(`./${f}`)));
console.log("flyEscapeEarlyWarning-selfcheck -- escape round 31 of this series (does a later warning catch more failed trainings): the numbers, the arm, the rules, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! W90's draws 2101 to 2388 (288)", J(C.DRAWS) === J(Array.from({ length: 288 }, (_, k) => 2101 + k)));
    const used = new Set(earlier.flatMap((m) => [...(m.DRAWS || m.SEEDS || m.ROUND?.SEEDS || [])].filter(Number.isInteger)));
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (every escape library in tools/ship, the last round 29's to 2092), nor the gate's own", LIBS.length >= 26 && C.DRAWS.every((s) => !used.has(s)) && used.has(2092) && used.has(1696) && !C.DRAWS.includes(OWN),
        `${LIBS.length} libraries, highest ${Math.max(...[...used].filter((s) => s < 100000))}`);
    ok("!! round 15's recipe, started at the reflex; round 27's scene (57 numbers); 454 weights", J(C.RECIPE) === J(S15.RECIPE) && J(C.RECIPE) === J(P29.RECIPE) && C.ROUND.START === "reflex" && C.ROUND.SIDES === true && C.ROUND.OBS_DIM === 57 && C.WEIGHTS.W90 === 454 && J(C.ROUND.SEEDS) === J(C.DRAWS));
    ok("!! the words, alpha 0.01, the failure line 0.72, OLD below 0.673 at iteration 25 (round 29's own), NEW below 0.680 at iteration 75, the results file, the IN PART line",
        J(C.WORDS.R1) === J(["A TRAINING BEHIND AT ITERATION 75 FAILS MORE OFTEN", "A TRAINING BEHIND AT ITERATION 75 FAILS LESS OFTEN", "A TRAINING BEHIND AT ITERATION 75 CANNOT BE TOLD APART ON FAILING"]) &&
        J(C.WORDS.R2) === J(["THE WARNING AT ITERATION 75 CATCHES MORE FAILURES THAN THE WARNING AT ITERATION 25", "THE WARNING AT ITERATION 75 CATCHES FEWER FAILURES THAN THE WARNING AT ITERATION 25",
            "THE WARNING AT ITERATION 75 CANNOT BE TOLD APART FROM THE WARNING AT ITERATION 25 ON FAILURES CAUGHT"]) && Object.keys(C.WORDS).length === 2 &&
        C.ALPHA === 0.01 && C.FAIL_BELOW === 0.72 && C.FAIL_BELOW === P29.FAIL_BELOW && C.OLD.it === P29.EARLY_IT && C.OLD.line === P29.EARLY_LINE && C.NEW.it === 75 && C.NEW.line === 0.680 &&
        C.NEW.it < C.RECIPE.iters && C.RESULTS === "brain/flyEscapeEarlyWarningRound.jsonl" && C.IN_PART === P29.IN_PART);
    const note = src("brain/FLY_ESCAPE_EARLY_WARNING_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the look and its numbers, the draws, both rules, both tests, the recheck, the expectations, the file",
        /\*\*THE LOOK, done before this was written and said plainly:\*\*/.test(note) && /all 480 W90 trainings/.test(note) && /\| OLD: return below 0\.673 at iteration 25 \(round 29's\) \| 127 \| 38 \| 89 \|/.test(note) &&
        /\| \*\*NEW: return below 0\.680 at iteration 75\*\* \| \*\*96\*\* \| \*\*51\*\* \| \*\*45\*\* \|/.test(note) && /\*\*Draws 2101 to 2388\*\* \(288 trainings\)/.test(note) && /draw 2101 trained a second time/.test(note) &&
        /Fisher's exact test/.test(note) && /McNemar's exact test/.test(note) && /R1: MORE 95, CANNOT 5, LESS 0\./.test(note) && /R2: MORE 55, CANNOT 44, FEWER 1\./.test(note) &&
        C.WORDS.R1.concat(C.WORDS.R2).every((w) => note.includes("`" + w + "`")) && note.includes(C.RESULTS));
});

console.log("\n2. THE ARM AND THE SCENE");
section(() => {
    ok("!! the scene and inputs are round 29's: 40 fields at sigma 90, W90's inputs", J(C.ROUND.FIELDS) === J(P29.ROUND.FIELDS) && C.ROUND.FIELDS.length === 40 && C.ROUND.FIELDS.every((f) => f.sigma === 90) && C.INPUTS.W90 === P29.INPUTS.W90);
    const w = C.trainJob(OWN, TINY), w29 = P29.trainJob(OWN, TINY);
    ok("!! W90 TRAINS TO THE BIT AS ROUND 29'S (draw 900, 2 iterations), so the scene, wiring and inputs are its", w.weightsHash === w29.weightsHash && w.score === w29.score && w.arm === "W90" && J(w.history) === J(w29.history), w.weightsHash.slice(0, 12));
    const p = C.ROUND.policyOf("W90", OWN), un = C.ROUND.auditScore((o) => p.act(o), LIVES).score, rx = C.ROUND.auditScore(RULES.reflex, LIVES).score;
    ok("!! the untrained W90 is the reflex on the gate's lives (the start)", un === rx, J([un, rx]));
    ok("!! a training of the round's length records its return at iteration 75 (the history every 25)", P29.RECIPE.iters === 150 && [0, 25, 50, 75, 100, 125, 149].every((it) => w29.history.length > 0) && C.NEW.it % 25 === 0);
});

console.log("\n3. THE RULES");
const HIST = (r25, r75) => [0, 25, 50, 75, 100, 125, 149].map((it) => ({ it, ret: it === 25 ? r25 : it === 75 ? r75 : 0.7 }));
section(() => {
    const at = (r25, r75) => ({ history: HIST(r25, r75) });
    ok("!! NEW flags a return strictly below 0.680 at iteration 75, and reads no other iteration", C.flagged(C.NEW, at(0.70, 0.6799)) && !C.flagged(C.NEW, at(0.60, 0.680)) && !C.flagged(C.NEW, at(0.60, 0.69)));
    ok("!! OLD flags a return strictly below 0.673 at iteration 25, and reads no other iteration", C.flagged(C.OLD, at(0.6729, 0.70)) && !C.flagged(C.OLD, at(0.673, 0.60)) && !C.flagged(C.OLD, at(0.69, 0.60)));
    let refused = false; try { C.flagged(C.NEW, { history: HIST(0.6, 0.6).filter((h) => h.it !== 75) }); } catch { refused = true; }
    ok("!! a training with no return at the rule's iteration is refused, not taken as unflagged", refused);
    const m = C.mcnemar([true, true, true, false, true, false], [false, false, true, true, true, false]);
    ok("!! McNemar's test on known pairs: NEW alone 2, OLD alone 1, both 2, neither 1, p 1; 8 to 0 is p 0.0078", m.newOnly === 2 && m.oldOnly === 1 && m.both === 2 && m.neither === 1 && m.p === 1 &&
        Math.abs(C.mcnemar(Array(8).fill(true), Array(8).fill(false)).p - 2 / 256) < 1e-12 && C.mcnemar([], []).p === 1);
    ok("Fisher's test is round 29's", C.fisher === P29.fisher && C.retAt === P29.retAt);
});

console.log("\n4. THE RECORDS (made here)");
const BASE = C.trainJob(OWN, TINY);
/** plant(score(s), r25(s), r75(s)): every training of the round with those numbers, the recheck and the floors. */
function planted(score, r25 = () => 0.70, r75 = () => 0.70) {
    const rec = { kind: "floors", untrained: { W90: C.FLOORS.reflex, SIDES: C.FLOORS.reflex } }; for (const k of Object.keys(C.FLOORS)) rec[k] = { score: C.FLOORS[k] };
    const out = [rec];
    for (const s of C.DRAWS) out.push({ ...BASE, s, recipe: { ...C.RECIPE }, score: score(s), history: HIST(r25(s), r75(s)) });
    out.push({ ...out.find((r) => r.s === C.DRAWS[0]), kind: "recheck" });
    return out;
}
const firstK = (n) => (s) => s < 2101 + n, band = (a, b) => (s) => s >= 2101 + a && s < 2101 + b;
section(() => {
    // 20 failures (the first 20 draws)
    const fail20 = (s) => (firstK(20)(s) ? 0.70 : 0.75);
    const r1m = C.reading(planted(fail20, () => 0.70, (s) => (firstK(30)(s) ? 0.66 : 0.70))).tests.R1;
    ok("!! R1: 20 failures all behind at 75 among 30 behind, 258 ahead and none failed: MORE", r1m.a === 20 && r1m.b === 10 && r1m.c === 0 && r1m.d === 258 && r1m.word === C.WORDS.R1[0]);
    const r1l = C.reading(planted(fail20, () => 0.70, (s) => (band(100, 200)(s) ? 0.66 : 0.70))).tests.R1;
    ok("!! R1: 100 behind and none failed, the 20 failures ahead: LESS", r1l.a === 0 && r1l.b === 100 && r1l.c === 20 && r1l.word === C.WORDS.R1[1] && r1l.p < 0.01, r1l.p.toExponential(3));
    const r1c = C.reading(planted(() => 0.75, () => 0.70, (s) => (firstK(30)(s) ? 0.66 : 0.70))).tests.R1;
    ok("!! R1: no failures, nothing told (p 1 but for rounding)", r1c.word === C.WORDS.R1[2] && r1c.p > 1 - 1e-9, String(r1c.p));
    const r1n = C.reading(planted(fail20, () => 0.70, (s) => (firstK(3)(s) || band(100, 130)(s) ? 0.66 : 0.70))).tests.R1;
    ok("!! R1: behind and failing a little more often (3 of 33 against 17 of 255) but not at 0.01: CANNOT", r1n.a === 3 && r1n.b === 30 && r1n.c === 17 && r1n.d === 238 && r1n.more && r1n.p > 0.01 && r1n.word === C.WORDS.R1[2], `${r1n.more} ${r1n.p}`);
    const r1x = C.reading(planted(fail20, () => 0.60, () => 0.70)).tests.R1;
    ok("!! R1 READS ITERATION 75, NOT 25: every training behind at 25 and none at 75 flags nothing", r1x.a === 0 && r1x.b === 0 && r1x.word === C.WORDS.R1[2]);
    const r1line = C.reading(planted(fail20, () => 0.70, (s) => (firstK(30)(s) ? 0.680 : 0.70))).tests.R1;
    ok("!! a return of exactly 0.680 at iteration 75 is not behind (below is)", r1line.a === 0 && r1line.b === 0);
    // R2 on the failed: NEW alone against OLD alone
    const r2 = (k, j) => C.reading(planted(fail20, (s) => (band(k, k + j)(s) ? 0.66 : 0.70), (s) => (firstK(k)(s) ? 0.66 : 0.70))).tests.R2;
    ok("!! R2: of 20 failures NEW alone catches 12, OLD alone 0: MORE", r2(12, 0).newOnly === 12 && r2(12, 0).oldOnly === 0 && r2(12, 0).word === C.WORDS.R2[0]);
    ok("!! R2 at 0.01: 8 to none is told (p 0.0078); 7 to none is not (p 0.0156)", r2(8, 0).word === C.WORDS.R2[0] && Math.abs(r2(8, 0).p - 2 / 256) < 1e-12 && r2(7, 0).word === C.WORDS.R2[2] && Math.abs(r2(7, 0).p - 2 / 128) < 1e-12);
    const fw = C.reading(planted(fail20, (s) => (firstK(12)(s) ? 0.66 : 0.70), () => 0.70)).tests.R2;
    ok("!! R2: OLD alone catches 12, NEW none: FEWER", fw.oldOnly === 12 && fw.newOnly === 0 && fw.word === C.WORDS.R2[1]);
    const nf = C.reading(planted(fail20, () => 0.70, (s) => (band(20, 40)(s) ? 0.66 : 0.70))).tests.R2;
    ok("!! R2 COUNTS ONLY THE FAILED TRAININGS: 20 passing trainings flagged by NEW alone add nothing", nf.newOnly === 0 && nf.oldOnly === 0 && nf.neither === 20 && nf.word === C.WORDS.R2[2]);
    const both = C.reading(planted(fail20, (s) => (firstK(20)(s) ? 0.66 : 0.70), (s) => (firstK(20)(s) ? 0.66 : 0.70))).tests.R2;
    ok("!! R2: failures both rules flag are left out (20 both, nothing told)", both.both === 20 && both.newOnly === 0 && both.word === C.WORDS.R2[2]);
    const line72 = C.reading(planted((s) => (firstK(20)(s) ? 0.72 : 0.75), () => 0.70, (s) => (firstK(20)(s) ? 0.66 : 0.70)));
    ok("!! a score of exactly 0.72 is not a failure (below 0.72 is)", line72.scores.failed === 0 && line72.tests.R2.newOnly === 0);
    const up = planted(fail20, (s) => (band(20, 23)(s) ? 0.66 : 0.70), (s) => (firstK(12)(s) ? 0.66 : 0.70));
    const broke = [["a draw missing", up.filter((r) => r.s !== 2117)], ["a draw twice", [...up, up[5]]], ["another recipe", up.map((r) => (r.s === 2109 ? { ...r, recipe: { ...C.RECIPE, lr: 0.1 } } : r))],
        ["another weight count", up.map((r) => (r.s === 2203 ? { ...r, weightCount: 494 } : r))], ["the recheck another fly", up.map((r) => (r.kind === "recheck" ? { ...r, weightsHash: "x" } : r))],
        ["the recheck another score", up.map((r) => (r.kind === "recheck" ? { ...r, score: r.score + 0.001 } : r))], ["the floors moved", up.map((r) => (r.kind === "floors" ? { ...r, reflex: { score: 0.5 } } : r))],
        ["an untrained fly not the reflex", up.map((r) => (r.kind === "floors" ? { ...r, untrained: { ...r.untrained, W90: 0.6 } } : r))], ["another wiring", up.map((r) => (r.s === 2130 ? { ...r, edgesHash: "x" } : r))],
        ["no return at iteration 75", up.map((r) => (r.s === 2111 ? { ...r, history: r.history.filter((h) => h.it !== 75) } : r))], ["no return at iteration 25", up.map((r) => (r.s === 2112 ? { ...r, history: r.history.filter((h) => h.it !== 25) } : r))],
        ["a record of no kind", [...up, { kind: "what" }]], ["a SIDES training", up.map((r) => (r.s === 2150 && r.kind === "draw" ? { ...r, arm: "SIDES" } : r))],
        ["a draw of another round", [...up.filter((r) => r.s !== 2120), { ...up.find((r) => r.s === 2120), s: 2092 }]]];
    ok("!! checkRecords: nothing on the planted good set, and something on every broken one", C.checkRecords(up).length === 0 && broke.every(([, L]) => C.checkRecords(L).length > 0), J(broke.filter(([, L]) => !C.checkRecords(L).length).map(([n]) => n)));
    const R = broke.map(([n, L]) => [n, C.reading(L)]);
    ok("!! each of 14 broken record sets is refused by name, and nothing is weighed", broke.length === 14 && R.every(([, x]) => x.checks.length > 0 && x.tests === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const good = C.reading(up), L = C.readingLines(good);
    ok("readingLines prints the checks, the scores, both tests with their words, the no-correction line, the described line", L.length === 1 + 1 + 4 + 1 + 1 && L.includes("  " + C.WORDS.R1[0]) && L.includes("  " + C.WORDS.R2[0]) &&
        /^R2 \(the 20 failed trainings\): flagged by NEW alone 12, by OLD alone 0; by both 0, by neither 8 \(left out\)/.test(L[4]) && /^  \(two tests at alpha 0\.01 each, no correction across them; NEW chosen on rounds 28 and 29's records; /.test(L[6]) &&
        /^described: NEW \(below 0\.68 at 75\) flagged 12, caught 12 of 20 failures, flagged 0 that passed; OLD \(below 0\.673 at 25\) flagged 3, caught 0 of 20 failures, flagged 3 that passed$/.test(L[7]), J(L.slice(4)));
    ok("readingLines says a failed check first and weighs nothing", C.readingLines(R[0][1])[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job S for the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["job", "2205"])) === J({ cmd: "job", s: 2205 }) && J(C.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) &&
        [["job", "W90", "2105"], ["job", "2100"], ["job", "2389"], ["job", "1705"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeEarlyWarning.mjs");
    ok("!! the command is this round's: every draw once, W90 draw 2101 a second time, the floors once, its file, no score printed", /FP\.trainJob\(args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\(FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) if \(!have\.some/.test(c) && /import \* as FP from "\.\/flyEscapeEarlyWarning\.mjs"/.test(c) && /no score is printed/.test(c) &&
        /FILE = path\.join\(ENG, FP\.RESULTS\)/.test(c) && !/W90Rescue|FIRST|1701/.test(c));
    const me = src("tools/ship/flyEscapeEarlyWarning-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/(?:C|P29)\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...me.matchAll(/path\.join\(ENG, (C\.RESULTS)\)/g)];
    ok("!! THIS GATE TRAINS ONLY DRAW 900 WITH A RECIPE OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length === 3 && calls.every((x) => /^OWN, TINY$/.test(x)) && reads.length === 0 && !new RegExp("child" + "_process|spa" + "wn\\(").test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_EARLY_WARNING_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at b2abd1f15 before it was read, and is read here from the file; four flies scored again from their weights)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines), rec = (s) => lines.find((r) => r.kind === "draw" && r.s === s);
    ok("!! the results file is the one the runs wrote: 290 records (the floors, 288 trainings, the recheck), sha256 65f8cf3488d30faa...", lines.length === 290 && createHash("sha256").update(bytes).digest("hex") === "65f8cf3488d30faa307c9b2c40748592a6fa1cceedbe64dbc11c3d0a2c2de95e");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 288 trainings of W90, each once and whole with round 15's recipe on the real circuit, each with its return at iterations 25 and 75; draw 2101 the same twice; the floors the plain scene's, every untrained fly the reflex",
        "scores: n 288, mean 0.7415, median 0.7530, sd 0.0231, least 0.6717, most 0.7566; below the reflex 0; failed (below 0.72) 51",
        "R1 (return below 0.68 at iteration 75, all 288 trainings): behind and failed 43, behind and not 22, ahead and failed 8, ahead and not 215; Fisher's exact two-sided p 1.062e-26",
        "  A TRAINING BEHIND AT ITERATION 75 FAILS MORE OFTEN",
        "R2 (the 51 failed trainings): flagged by NEW alone 22, by OLD alone 2; by both 21, by neither 6 (left out); exact two-sided p 3.588e-5",
        "  THE WARNING AT ITERATION 75 CATCHES MORE FAILURES THAN THE WARNING AT ITERATION 25",
        "  (two tests at alpha 0.01 each, no correction across them; NEW chosen on rounds 28 and 29's records; the left side's positions rest on a calibration read IN PART (Part 49))",
        "described: NEW (below 0.68 at 75) flagged 65, caught 43 of 51 failures, flagged 22 that passed; OLD (below 0.673 at 25) flagged 72, caught 23 of 51 failures, flagged 49 that passed"]), J(C.readingLines(R).slice(2, 6)));
    ok("!! *** R1 A TRAINING BEHIND AT ITERATION 75 FAILS MORE OFTEN (43, 22, 8, 215) ***", R.tests.R1.word === C.WORDS.R1[0] && R.tests.R1.a === 43 && R.tests.R1.b === 22 && R.tests.R1.c === 8 && R.tests.R1.d === 215);
    ok("!! *** R2 THE WARNING AT ITERATION 75 CATCHES MORE FAILURES THAN THE WARNING AT ITERATION 25 (22 to 2, both 21, neither 6) ***", R.tests.R2.word === C.WORDS.R2[0] && R.tests.R2.newOnly === 22 && R.tests.R2.oldOnly === 2 && R.tests.R2.both === 21 && R.tests.R2.neither === 6);
    const scored = [], again = (s) => { scored.push(s); const r = rec(s), p = C.ROUND.policyOf("W90", s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    ok("!! RE-SCORED AFTER THE READING (draws chosen by position, not by score: the first, the first of the second and third runs, the last): draws 2101, 2137, 2240 and 2388 give their scores again from their weights to the bit",
        [2101, 2137, 2240, 2388].every((s) => again(s) === rec(s).score) && J(scored) === J([2101, 2137, 2240, 2388]), J(scored));
    const note = src("brain/FLY_ESCAPE_EARLY_WARNING_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the two resumes said plainly, the after-seeing part, every expectation against what came",
        /## 7\. The result/.test(note) && res.includes(`\`${R.tests.R1.word}\``) && res.includes(`\`${R.tests.R2.word}\``) && /b2abd1f15/.test(res) && /\*\*Said plainly, the run was resumed twice, and the records are one set all the same\.\*\*/.test(res) &&
        /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) && /R1 MORE \(95\): \*\*came\*\*/.test(res) && /R1 CANNOT \(5\): \*\*did not come\*\*/.test(res) && /R1 LESS \(0\): \*\*did not come\*\*/.test(res) &&
        /R2 MORE \(55\): \*\*came\*\*/.test(res) && /R2 CANNOT \(44\): \*\*did not come\*\*/.test(res) && /R2 FEWER \(1\): \*\*did not come\*\*/.test(res) && /\| NEW, below 0\.680 at iteration 75 \| 65 \| 43 \| 22 \|/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-early-warning"')[1].split("},")[0];
    ok("the backlog row is DONE and names section 7, both words and the resumes", /blocker: "DONE -- read 2026-12-17 \(brain\/FLY_ESCAPE_EARLY_WARNING_WIP\.md section 7, results b2abd1f15\): A TRAINING BEHIND AT ITERATION 75 FAILS MORE OFTEN /.test(row) &&
        row.includes("THE WARNING AT ITERATION 75 CATCHES MORE FAILURES THAN THE WARNING AT ITERATION 25") && /the run was resumed twice/.test(row) && !/blocker: "TAKEN/.test(row));
    const post = src("tools/ship/flyEscapeEarlyWarning-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainJob\(|floorsOf\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\nflyEscapeEarlyWarning-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
