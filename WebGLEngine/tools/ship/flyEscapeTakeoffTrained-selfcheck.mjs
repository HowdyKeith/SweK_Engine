// WebGLEngine/tools/ship/flyEscapeTakeoffTrained-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeTakeoffTrained-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with recipes of a few iterations, scores only
// its own lives, and reads no record of the round's)
//
// THE GATE OF ESCAPE ROUND 23 (registered in brain/FLY_ESCAPE_TAKEOFF_TRAINED_WIP.md before tools/ship/flyEscapeTakeoffTrained.mjs, tools/ship/takeFlyEscapeTakeoffTrained.mjs and makeEscapeRound's
// cfg.takeoff existed): the real escape circuit trained in the take-off scene.
//
//   1  THE ROUND'S NUMBERS      the draws (none any escape round trained), round 5's circuit and recipe, the take-off scene, round 19's model fly, the words; the registration says the same
//   2  THE SCENE AND THE TRAINING   cfg.takeoff off changes nothing (a round without it trains round 5's GF to the bit); on, the trainer and the audit fly the take-off scene; the start is the reflex
//   3  THE RECORDS              made here: T1 and T2 better, worse and not told against their floors; broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no training of the round's draws, no read of its records
//   5  THE VERDICT              the results file as committed unread at 1b8fe7a3e: the checks, the reading to the line, T1 and T2, what is described, re-scores, the note
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: T1 the round in the walking scene 3 | T2 the factory drops takeoff 2 | T3 the model fly at 1.0 mV 1 | T4 T2 against the reflex
//   1 | T5 alpha 0.05 1 | T6 the untrained circuit unchecked 1 | T7 the walking-scene tag unchecked 1 | T8 the command rechecks another draw 1 | T9 a round draw trained before the verdict 1 | T10 an
//   expectation moved 1. FINDING: T5 first went 0 red (no planted split lay between 0.01 and 0.05); section 3 now plants 32 to 16 and 34 to 14. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-05, after the reading, the same runner, this gate alone): V1 the file's hash one digit off 1 | V2 the pinned reading 46 below 1 | V3 T2 against the told fly 5 | V4 AWAY
//   6 2 | V5 the model fly at 1.0 mV 3 | V6 the note names another commit 1 | V7 the note's T2 CANNOT came 1 | V8 a training after the marker 1. None went 0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeTakeoffTrained.mjs";
import * as V5 from "./flyEscapeVision.mjs";
import * as C22 from "./flyEscapeFishSmall.mjs";
import * as E1 from "./flyEscape.mjs";
import { RULES } from "../../brain/rl/escapeEnv.mjs";
import { unpackWeights } from "./paintingFly.mjs";
import { createHash } from "node:crypto";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = 900, LIVES = Object.freeze([123457, 123459, 123461]);
const TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 });

console.log("flyEscapeTakeoffTrained-selfcheck -- escape round 23 (the real escape circuit trained in the take-off scene): the numbers, the scene, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! draws 1001 to 1048 (48), above every draw any escape round trained (round 22's go to 848), not the gate's own", J(C.DRAWS) === J(Array.from({ length: 48 }, (_, k) => 1001 + k)) && Math.max(...C22.DRAWS) === 848 && !C.DRAWS.includes(OWN));
    ok("!! round 5's circuit (454 weights, read from the two Giant Fibres) and recipe, started at the reflex, no memory, IN THE TAKE-OFF SCENE", C.WEIGHT === 454 && V5.WEIGHTS.GF === 454 && J(C.RECIPE) === J(V5.RECIPE) && C.ROUND.START === "reflex" && C.ROUND.MEMORY === false && C.ROUND.TAKEOFF === true && V5.ROUND5.takeoff === undefined);
    const r19 = src("brain/flyEscapeGfNearRound.jsonl").split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((r) => r.kind === "choice");
    ok("!! the model fly is round 19's choice, as committed (1.2 mV, 10 ms)", J(C.MODEL) === J({ volts: r19.volts, tick: r19.tick }) && r19.volts === 1.2 && r19.tick === 0.01);
    ok("!! the words, alpha 0.01, the results file", J(C.WORDS.T1) === J(["TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES BETTER THAN THE REFLEX", "TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES WORSE THAN THE REFLEX", "TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT CANNOT BE TOLD APART FROM THE REFLEX"]) &&
        J(C.WORDS.T2) === J(["TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL", "TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL", "TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL"]) &&
        C.ALPHA === 0.01 && C.RESULTS === "brain/flyEscapeTakeoffTrainedRound.jsonl");
    const note = src("brain/FLY_ESCAPE_TAKEOFF_TRAINED_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the circuit, the tests, the expectations", /\*\*Draws 1001 to 1048\*\* \(48\)/.test(note) && /round 19's chosen model fly\*\* \(round 14's gfFly at 1\.2 mV and 10 ms\)/.test(note) && /T1 BETTER: 80\. T1 CANNOT: 17\. T1 WORSE: 3\. \* T2 BETTER: 25\. T2 CANNOT: 35\. T2 WORSE: 40\./.test(note));
});

console.log("\n2. THE SCENE AND THE TRAINING (draw 900, 2 iterations)");
section(() => {
    const plain = E1.makeEscapeRound({ ...V5.ROUND5, seeds: C.DRAWS, results: "x" }), a = plain.trainOne("GF", OWN, TINY), b = V5.trainOne("GF", OWN, TINY);
    ok("!! WITHOUT cfg.takeoff NOTHING CHANGES: the same cfg trains round 5's GF to the bit", a.weightsHash === b.weightsHash && a.score === b.score && plain.TAKEOFF === false && (() => { try { E1.makeEscapeRound({ ...V5.ROUND5, takeoff: 1, results: "x" }); return false; } catch { return true; } })());
    const t = C.trainJob(OWN, TINY);
    ok("!! WITH IT THE TRAINING IS IN THE TAKE-OFF SCENE: another fly from the same draw and recipe, tagged", t.weightsHash !== b.weightsHash && t.takeoff === true && t.weightCount === 454);
    const hide = C.ROUND.auditScore(RULES.hide, LIVES), rx = C.ROUND.auditScore(RULES.reflex, LIVES), rxPlain = plain.auditScore(RULES.reflex, LIVES);
    ok("!! THE AUDIT FLIES THE TAKE-OFF SCENE: hiding (always away) is never caught and never feeds; the reflex scores otherwise than in the walking scene", hide.caught === 0 && hide.fed === 0 && rx.score !== rxPlain.score);
    const p = C.ROUND.policyOf("GF", OWN), un = C.ROUND.auditScore((o) => p.act(o), LIVES);
    ok("!! the untrained circuit is the reflex in the take-off scene (the start)", un.score === rx.score && un.caught === rx.caught);
});

console.log("\n3. THE RECORDS (made here)");
function planted(score) {
    const t = C.trainJob(OWN, TINY), fl = { kind: "floors", takeoff: true, untrained: { GF: 0.9 } };
    for (const [k, v] of Object.entries({ freeze: 0.2, hide: 0.5, fleeAll: 0.6, reflex: 0.9, told: 0.99, model: 0.95 })) fl[k] = { score: v };
    const out = [fl]; for (const s of C.DRAWS) out.push({ ...t, s, recipe: { ...C.RECIPE }, score: score(s), history: [{ it: 0 }, { it: 149 }] });
    out.push({ ...out.find((r) => r.s === 1001), kind: "recheck" }); return out;
}
section(() => {
    const R1 = C.reading(planted(() => 0.97), { deep: false }), R2 = C.reading(planted(() => 0.85), { deep: false }), R3 = C.reading(planted(() => 0.92), { deep: false }), R4 = C.reading(planted((s) => (s % 2 ? 0.96 : 0.94)), { deep: false });
    ok("!! T1 against the reflex's floor and T2 against the model's: all above both BETTER, below both WORSE, between them BETTER and WORSE, astride the model CANNOT", R1.checks.length === 0 && R1.T1.word === C.WORDS.T1[0] && R1.T2.word === C.WORDS.T2[0] &&
        R2.T1.word === C.WORDS.T1[1] && R2.T2.word === C.WORDS.T2[1] && R3.T1.word === C.WORDS.T1[0] && R3.T2.word === C.WORDS.T2[1] && R4.T2.word === C.WORDS.T2[2] && R1.T1.ref === 0.9 && R1.T2.ref === 0.95, J(R1.checks.slice(0, 2)));
    const split = (k) => C.reading(planted((s) => (s - 1001 < k ? 0.91 : 0.89)), { deep: false }).T1;
    ok("!! T1 AT 0.01: 32 above and 16 below is not told, 34 and 14 is", split(32).word === C.WORDS.T1[2] && split(32).p > 0.01 && split(34).word === C.WORDS.T1[0], J([split(32).p, split(34).p]));
    const good = planted(() => 0.97), broke = [["a draw missing", good.filter((r) => r.s !== 1020)], ["another recipe", good.map((r) => (r.s === 1021 ? { ...r, recipe: { ...C.RECIPE, iters: 300 } } : r))], ["a walking-scene record", good.map((r) => (r.s === 1022 ? { ...r, takeoff: undefined } : r))],
        ["the model fly missing", good.map((r) => (r.kind === "floors" ? { ...r, model: undefined } : r))], ["the untrained circuit not the reflex", good.map((r) => (r.kind === "floors" ? { ...r, untrained: { GF: 0.8 } } : r))], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, score: 0.1 } : r))], ["a record of no kind", [...good, { kind: "x" }]]];
    const R = broke.map(([n, L]) => [n, C.reading(L, { deep: false })]);
    ok("!! checkRecords, called directly (v4939, so the census sees it named): nothing on the planted good set, and something on every broken one", C.checkRecords(good, { deep: false }).length === 0 && broke.every(([, L]) => C.checkRecords(L, { deep: false }).length > 0), broke.filter(([, L]) => C.checkRecords(L, { deep: false }).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    ok("!! each of 7 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.T1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = C.readingLines(R1);
    ok("readingLines prints the checks, the floors, the trained, T1 and T2 and their words", L.length === 7 && /^floors \(take-off scene/.test(L[1]) && L.includes("  " + C.WORDS.T1[0]) && L.includes("  " + C.WORDS.T2[0]));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job S, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["job", "1020"])) === J({ cmd: "job", s: 1020 }) && [["job", "1000"], ["job", "1049"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeTakeoffTrained.mjs");
    ok("!! the command is this round's: one training of every draw, draw 1001 a second time, the take-off floors once, no score printed", /FP\.trainJob\(args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\(FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) && /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) &&
        /import \* as FP from "\.\/flyEscapeTakeoffTrained\.mjs"/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyEscapeTakeoffTrained-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0];
    const calls = [...pre.matchAll(/(?:C\.trainJob|plain\.trainOne|V5\.trainOne)\(([^)]*)\)/g)].map((m) => m[1]), scores = [...pre.matchAll(/auditScore\(([^;]*?), (\w+)\)/g)].map((m) => m[2]);
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH 2 ITERATIONS, SCORES ONLY ITS OWN LIVES, READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && calls.length === 4 && calls.every((x) => /OWN, TINY$/.test(x)) && scores.every((x) => x === "LIVES") && scores.length === 4 &&
        !/path\.join\(ENG, C\.RESULTS\)/.test(pre) && !/import[^;]*child_process/.test(me), J([calls, scores]));
});

// === THE VERDICT (brain/FLY_ESCAPE_TAKEOFF_TRAINED_WIP.md section 6): the only trainings of the round's draws and reads of its records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at 1b8fe7a3e before it was read, and is read here from the file; the floors' reflex and model and three flies flown again, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines), rec = (s) => lines.find((r) => r.kind === "draw" && r.s === s);
    ok("!! the results file is the one the run wrote: 50 records, sha256 a329675b56bf8c21... (one start, 26.6 minutes)", lines.length === 50 && createHash("sha256").update(bytes).digest("hex") === "a329675b56bf8c21bfcc26ab8bd89c296d0f03a23d308e726fb18bde5240cec6");
    ok("!! THE CHECKS HOLD (the reflex and the model fly flown again on the audit lives), and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R).slice(1)) === J([
        "floors (take-off scene, 200 audit lives): freeze 0.2840 hide 0.5000 fleeAll 0.6329 reflex 0.9183 model 0.9587 told 0.9345",
        "trained (48): mean 0.9386 median 0.9353 least 0.9196 most 0.9590; a fly's mean caught 0.00 of 502.8 strikes, fled 22.0 of 394.8 passes, fed 0.8771",
        "T1 (against the reflex's 0.9183): 48 above, 0 below, 0 equal; exact two-sided p 7.105e-15",
        "  TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES BETTER THAN THE REFLEX",
        "T2 (against the model fly's 0.9587): 1 above, 47 below, 0 equal; exact two-sided p 3.482e-13",
        "  TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL"]));
    ok("!! *** T1: BETTER THAN THE REFLEX (48 of 48) *** -- *** T2: WORSE THAN THE PUBLISHED GIANT FIBER MODEL (1 above, 47 below) ***", R.T1.word === C.WORDS.T1[0] && R.T1.above === 48 && R.T2.word === C.WORDS.T2[1] && R.T2.above === 1 && R.T2.below === 47);
    ok("!! DESCRIBED: the model fly above the told fly; no trained fly caught anything", R.floors.model.score > R.floors.told.score && R.trained.caught === 0);
    const again = (s) => { const r = rec(s), p = C.ROUND.policyOf("GF", s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    const best = lines.filter((r) => r.kind === "draw").reduce((a, r) => (r.score > a.score ? r : a)), least = lines.filter((r) => r.kind === "draw").reduce((a, r) => (r.score < a.score ? r : a));
    ok("!! RE-SCORED AFTER THE READING: the best, the least and draw 1001 give their scores again from their weights to the bit, in the take-off scene", again(best.s) === best.score && again(least.s) === least.score && again(1001) === rec(1001).score);
    const note = src("brain/FLY_ESCAPE_TAKEOFF_TRAINED_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 6. The result"));
    ok("the registration's RESULT SECTION (section 6) carries both words, the commit, what it says, every expectation against what came",
        /## 6\. The result/.test(note) && res.includes(`\`${R.T1.word}\``) && res.includes(`\`${R.T2.word}\``) && /1b8fe7a3e/.test(res) && /\*\*Described, not tested: the model fly beats the told fly/.test(res) &&
        /T1 BETTER \(80\): \*\*came\*\*/.test(res) && /T2 WORSE \(40\): \*\*came\*\*/.test(res) && /T2 CANNOT \(35\): \*\*did not come\*\*/.test(res) && /T2 BETTER \(25\): \*\*did not come\*\*/.test(res));
    const post = src("tools/ship/flyEscapeTakeoffTrained-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainJob\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1);
});
console.log(`\nflyEscapeTakeoffTrained-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
