// WebGLEngine/tools/ship/flyEscapeRfFail-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeRfFail-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- it trains only on draw 900 with recipes of a few iterations, reads no record of the round's, and starts
// no process)
//
// THE GATE OF ESCAPE ROUND 28 OF THIS SERIES (registered in brain/FLY_ESCAPE_RF_FAIL_WIP.md before tools/ship/flyEscapeRfFail.mjs and its command existed): do wide fields (W90) fail to train
// more often than SIDES?
//   1  THE ROUND'S NUMBERS   the draws (none any escape round trained), the arms, the recipe, the failure line, the words; the registration says the same
//   2  THE ARMS AND SCENE    round 27's scene object; SIDES and W90 train to the bit as round 27's; every untrained fly the reflex
//   3  THE RECORDS           made here, scores planted: F1 more, less and not told; both-fail and neither draws left out; the 0.01 line; the broken sets refused; the lines
//   4  THE COMMAND           it is this round's; no training of the round's draws, no read of its records
// SABOTAGE LOG (2026-12-16, before any training of the round; byte-safe runner, this gate alone), rows red: Y1 round 27's draws 11 | Y2 the failure line 0.73 2 | Y3 both-fail draws counted
//   as ties against 4 | Y4 alpha 0.05 1 | Y5 the words swapped 4 | Y6 W90 given W90S's inputs 2 | Y7 the recheck's score unchecked 2 | Y8 the recipe unchecked 2 | Y9 the command's recheck on
//   SIDES 1 | Y10 an expectation moved 1 | Y11 a score of 0.72 counted a failure 1 | Y12 the gate reads the round's file before the marker 1 | Y13 only SIDES's untrained fly checked 2. None went
//   0 red. FIRST PASS: the records section threw (the sign test refuses an empty list, so no discordant draw needed its own answer, p 1); the scene row read a field the round did not hold
//   until it was pointed at ROUND.FIELDS. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeRfFail.mjs";
import * as FP from "./flyEscapeRfPositions.mjs";
import * as S15 from "./flyEscapeSides.mjs";
import { RULES } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), LIVES = Object.freeze([123457, 123459, 123461, 123463]);
const LIBS = fs.readdirSync(HERE).filter((f) => /^flyEscape[A-Za-z]*\.mjs$/.test(f) && f !== "flyEscapeRfFail.mjs");
const earlier = await Promise.all(LIBS.map((f) => import(`./${f}`)));
console.log("flyEscapeRfFail-selfcheck -- escape round 28 of this series (do wide fields fail to train more often than sides): the numbers, the arms, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! draws 1601 to 1696 (96); two arms SIDES and W90", J(C.DRAWS) === J(Array.from({ length: 96 }, (_, k) => 1601 + k)) && J(C.ARM_NAMES) === J(["SIDES", "W90"]));
    const used = new Set(earlier.flatMap((m) => [...(m.DRAWS || m.SEEDS || m.ROUND?.SEEDS || [])].filter(Number.isInteger)));
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (every escape library in tools/ship, the last round 27's 1501 to 1532), nor the gate's own", LIBS.length >= 23 && C.DRAWS.every((s) => !used.has(s)) && used.has(1532) && used.has(1432) && !C.DRAWS.includes(OWN),
        `${LIBS.length} libraries, highest ${Math.max(...[...used].filter((s) => s < 100000))}`);
    ok("!! round 15's recipe, started at the reflex; round 27's scene (57 numbers); 454 weights an arm", J(C.RECIPE) === J(S15.RECIPE) && C.ROUND.START === "reflex" && C.ROUND.SIDES === true && C.ROUND.OBS_DIM === 57 &&
        J(C.WEIGHTS) === J({ SIDES: 454, W90: 454 }) && J(C.ROUND.SEEDS) === J(C.DRAWS));
    ok("!! the words, alpha 0.01, the failure line 0.72 (round 27's), the results file, the marks, the IN PART line", J(C.WORDS.F1) === J(["WIDE FIELDS FAIL TO TRAIN MORE OFTEN THAN SIDES", "WIDE FIELDS FAIL TO TRAIN LESS OFTEN THAN SIDES", "WIDE FIELDS CANNOT BE TOLD APART FROM SIDES ON FAILING TO TRAIN"]) &&
        Object.keys(C.WORDS).length === 1 && C.ALPHA === 0.01 && C.FAIL_BELOW === 0.72 && C.FAIL_BELOW === FP.FAIL_BELOW && C.RESULTS === "brain/flyEscapeRfFailRound.jsonl" && J(C.MARKS) === J([0, 25, 75, 149]) && C.IN_PART === FP.IN_PART);
    const note = src("brain/FLY_ESCAPE_RF_FAIL_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the arms, the test and its departure, the recheck, the expectations, the file", /\*\*Draws 1601 to 1696\*\* \(96\)/.test(note) && /\*\*W90\*\*: round 27's W90, unchanged/.test(note) &&
        /McNemar's exact test/.test(note) && /A departure from this series, said plainly/.test(note) && /W90 draw 1601 trained a second time/.test(note) && /F1: MORE 65, CANNOT 33, LESS 2\./.test(note) &&
        /W90's sd larger than SIDES's \(described\): 85\./.test(note) && note.includes(C.RESULTS) && /the two earlier counts are not pooled/.test(note) && /W90 6 of 32, SIDES 0/.test(note) && /W90 5 of 32, SIDES 1/.test(note));
});

console.log("\n2. THE ARMS AND THE SCENE");
section(() => {
    ok("!! the scene is round 27's: its 40 fields at sigma 90, the same as round 27's round holds", J(C.ROUND.FIELDS) === J(FP.ROUND.FIELDS) && C.ROUND.FIELDS.length === 40 && C.ROUND.FIELDS.every((f) => f.sigma === 90));
    ok("!! the inputs are round 27's SIDES and W90", C.INPUTS.SIDES === FP.INPUTS.SIDES && C.INPUTS.W90 === FP.INPUTS.W90);
    const s = C.trainJob("SIDES", OWN, TINY), s27 = FP.trainJob("SIDES", OWN, TINY), w = C.trainJob("W90", OWN, TINY), w27 = FP.trainJob("W90", OWN, TINY);
    ok("!! SIDES AND W90 TRAIN TO THE BIT AS ROUND 27'S (draw 900, 2 iterations), so the scene, wiring and inputs are its", s.weightsHash === s27.weightsHash && s.score === s27.score && w.weightsHash === w27.weightsHash && w.score === w27.score && s.weightsHash !== w.weightsHash,
        `${s.weightsHash.slice(0, 12)} ${w.weightsHash.slice(0, 12)}`);
    const un = C.ARM_NAMES.map((a) => { const p = C.ROUND.policyOf(a, OWN); return C.ROUND.auditScore((o) => p.act(o), LIVES).score; }), rx = C.ROUND.auditScore(RULES.reflex, LIVES).score;
    ok("!! every untrained fly of the two arms is the reflex on the gate's lives (the start)", un.every((u) => u === rx), J([un, rx]));
    let refused = false; try { C.trainJob("W90S", OWN, TINY); } catch { refused = true; }
    ok("!! an arm not of this round is refused", refused);
});

console.log("\n3. THE RECORDS (made here)");
const HIST = Object.freeze([0, 25, 50, 75, 100, 125, 149].map((it) => ({ it, ret: 0.6 + it / 1000 })));
const BASE = C.trainJob("W90", OWN, TINY);
function planted(score) {
    const rec = { kind: "floors", untrained: {} }; for (const k of Object.keys(C.FLOORS)) rec[k] = { score: C.FLOORS[k] }; for (const a of C.ARM_NAMES) rec.untrained[a] = C.FLOORS.reflex;
    const out = [rec];
    for (const a of C.ARM_NAMES) for (const s of C.DRAWS) out.push({ ...BASE, arm: a, s, recipe: { ...C.RECIPE }, score: score(a, s), history: HIST.map((h) => ({ ...h })) });
    out.push({ ...out.find((r) => r.arm === "W90" && r.s === C.DRAWS[0]), kind: "recheck" });
    return out;
}
const fails_ = (n) => (s) => s < 1601 + n;    // the first n draws
section(() => {
    const more = C.reading(planted((a, s) => (a === "W90" && fails_(16)(s) ? 0.70 : 0.75))), less = C.reading(planted((a, s) => (a === "SIDES" && fails_(16)(s) ? 0.70 : 0.75)));
    ok("!! W90 alone fails on 16 draws: MORE; SIDES alone on 16: LESS", more.checks.length === 0 && more.tests.F1.word === C.WORDS.F1[0] && more.tests.F1.w90Only === 16 && more.tests.F1.sidesOnly === 0 &&
        less.tests.F1.word === C.WORDS.F1[1] && less.tests.F1.sidesOnly === 16, J(more.checks.slice(0, 2)));
    const none = C.reading(planted(() => 0.75)), all = C.reading(planted(() => 0.70));
    ok("!! no failures, or every training failing: nothing to count, CANNOT", none.tests.F1.word === C.WORDS.F1[2] && none.tests.F1.neither === 96 && all.tests.F1.word === C.WORDS.F1[2] && all.tests.F1.both === 96);
    const at = (k) => C.reading(planted((a, s) => (a === "W90" && fails_(k)(s) ? 0.70 : 0.75))).tests.F1;
    ok("!! at 0.01: W90 alone on 8 draws and SIDES alone on none is told (p 0.0078); 7 to none is not (p 0.0156)", at(8).word === C.WORDS.F1[0] && Math.abs(at(8).p - 2 / 256) < 1e-12 && at(7).word === C.WORDS.F1[2] && Math.abs(at(7).p - 2 / 128) < 1e-12);
    const bothOut = C.reading(planted((a, s) => ((a === "W90" && fails_(8)(s)) || (s >= 1650 && s < 1690) ? 0.70 : 0.75))).tests.F1;
    ok("!! A DRAW WHERE BOTH FAIL IS LEFT OUT (8 W90-alone draws beside 40 both-fail draws are still told, as 8 to none)", bothOut.w90Only === 8 && bothOut.both === 40 && bothOut.word === C.WORDS.F1[0] && bothOut.ties === 0);
    const line = C.reading(planted((a, s) => (a === "W90" && fails_(8)(s) ? 0.72 : 0.75))).tests.F1;
    ok("!! a score of exactly 0.72 is not a failure (below 0.72 is)", line.w90Only === 0 && line.word === C.WORDS.F1[2]);
    const pair = C.reading(planted((a, s) => (a === "W90" && s % 2 ? 0.76 : 0.75)));
    ok("the described pairing: W90 against SIDES by score, 48 above and 48 equal", pair.paired.above === 48 && pair.paired.ties === 48 && pair.paired.below === 0);
    ok("the marks: each arm's mean return at iterations 0, 25, 75 and 149; the counts below the reflex and 0.72", more.groups.SIDES.marks.every((m, i) => Math.abs(m - [0.6, 0.625, 0.675, 0.749][i]) < 1e-12) && more.groups.W90.failed === 16 && more.groups.SIDES.failed === 0);
    const up = planted((a, s) => (a === "W90" && fails_(16)(s) ? 0.70 : 0.75));
    const broke = [["a draw missing", up.filter((r) => !(r.arm === "W90" && r.s === 1617))], ["a draw twice", [...up, up[5]]], ["another recipe", up.map((r) => (r.arm === "W90" && r.s === 1609 ? { ...r, recipe: { ...C.RECIPE, lr: 0.1 } } : r))],
        ["another weight count", up.map((r) => (r.arm === "SIDES" && r.s === 1603 ? { ...r, weightCount: 494 } : r))], ["the recheck another fly", up.map((r) => (r.kind === "recheck" ? { ...r, weightsHash: "x" } : r))],
        ["the recheck of SIDES", up.map((r) => (r.kind === "recheck" ? { ...r, arm: "SIDES" } : r))], ["the recheck another score", up.map((r) => (r.kind === "recheck" ? { ...r, score: r.score + 0.001 } : r))], ["the floors another scene's", up.map((r) => (r.kind === "floors" ? { ...r, reflex: { score: 0.65 } } : r))],
        ["an untrained fly not the reflex", up.map((r) => (r.kind === "floors" ? { ...r, untrained: { ...r.untrained, W90: 0.6 } } : r))], ["another wiring", up.map((r) => (r.arm === "SIDES" && r.s === 1630 ? { ...r, edgesHash: "y" } : r))],
        ["a short history", up.map((r) => (r.arm === "W90" && r.s === 1611 ? { ...r, history: [{ it: 0 }, { it: 10 }] } : r))], ["a record of no kind", [...up, { kind: "what" }]], ["a draw of another round", [...up.filter((r) => !(r.arm === "W90" && r.s === 1696)), { ...up[1], s: 1532 }]]];
    ok("!! checkRecords: nothing on the planted good set, and something on every broken one", C.checkRecords(up).length === 0 && broke.every(([, L]) => C.checkRecords(L).length > 0), broke.filter(([, L]) => C.checkRecords(L).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    const R = broke.map(([n, L]) => [n, C.reading(L)]);
    ok("!! each of 13 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.tests === null && x.paired === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = C.readingLines(more);
    ok("readingLines prints the checks, the two arms with their marks, the test with its word, the one-test and IN PART line, the pairing", L.length === 2 + 2 + 2 + 2 && L.includes("  " + C.WORDS.F1[0]) && L.includes(`  (one test at alpha 0.01; ${C.IN_PART})`) &&
        /W90 alone fails on 16 draws, SIDES alone on 0; both fail on 0, neither on 80 \(left out\)/.test(L[4]) && L.at(-1) === "described: scores paired by draw, W90 against SIDES: 0 above, 96 below, 0 equal".replace("0 above, 96 below, 0 equal", `${more.paired.above} above, ${more.paired.below} below, ${more.paired.ties} equal`));
    ok("readingLines says a failed check first and weighs nothing", C.readingLines(R[0][1])[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S for the two arms and the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["job", "W90", "1605"])) === J({ cmd: "job", arm: "W90", s: 1605 }) && [["job", "W90S", "1605"], ["job", "W90", "1600"], ["job", "W90", "1697"], ["job", "W90", "1505"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeRfFail.mjs");
    ok("!! the command is this round's: every arm of every draw, W90 draw 1601 a second time, the floors once, its file, no score printed", /FP\.trainJob\(args\.arm, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\("W90", FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) for \(const a of FP\.ARM_NAMES\)/.test(c) && /import \* as FP from "\.\/flyEscapeRfFail\.mjs"/.test(c) && /no score is printed/.test(c) &&
        /FILE = path\.join\(ENG, FP\.RESULTS\)/.test(c) && !/RfPositions|W90S/.test(c));
    const me = src("tools/ship/flyEscapeRfFail-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/(?:C|FP|S15)\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...me.matchAll(/path\.join\(ENG, (C\.RESULTS)\)/g)];
    ok("!! THIS GATE TRAINS ONLY DRAW 900 WITH A RECIPE OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length >= 5 && calls.every((x) => /OWN, TINY$/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_RF_FAIL_WIP.md section 7): the only reads of the round's records are below this line
console.log(`\nflyEscapeRfFail-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
