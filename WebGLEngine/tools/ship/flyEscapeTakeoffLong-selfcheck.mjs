// WebGLEngine/tools/ship/flyEscapeTakeoffLong-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeTakeoffLong-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with recipes of a few iterations and reads no record of
// the round's)
//
// THE GATE OF ESCAPE ROUND 24 OF THIS SERIES (registered in brain/FLY_ESCAPE_TAKEOFF_LONG_WIP.md before tools/ship/flyEscapeTakeoffLong.mjs and tools/ship/takeFlyEscapeTakeoffLong.mjs existed): the real
// escape circuit trained longer in the take-off scene.
//
//   1  THE ROUND'S NUMBERS      the draws (none either chat's escape rounds trained), round 23's circuit and scene with SMALL300, round 23's file; the words; the registration says the same
//   2  THE TRAINING             a job is round 23's training with the recipe given, to the bit
//   3  THE RECORDS              made here against round 23's committed file: L1 and L2 better, worse and not told; broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no training of the round's draws, no read of its records
// SABOTAGE LOG (2026-12-08) -- byte-safe runner, this gate alone, rows red: T1 the draws the other chat's 4 | T2 round 3's recipe 3 | T3 the walking scene 2 | T4 L1 against the reflex 2 | T5 L2 the
//   other way 2 | T6 alpha 0.05 1 | T7 round 23's file unchecked 1 | T8 the scene tag unchecked 1 | T9 the command rechecks another draw 1 | T10 a round draw trained before the verdict 2 | T11 an
//   expectation moved 1. None went 0 red. Restored, sha256 all identical.
// VERDICT SABOTAGE LOG (2026-12-08, after the one read) -- same runner, rows red: V1 the L2 word the other way in the note 1 | V2 an expectation marked came 1 | V3 the shape not said as read
//   after seeing 1 | V4 the row left open 1 | V5 L2 at alpha 0.7 3 | V6 the re-score from another fly 1 | V7 a training after the marker 1. None went 0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeTakeoffLong.mjs";
import * as C20 from "./flyEscapeSmallLong.mjs";
import * as RF from "./flyEscapeReceptiveFields.mjs";
import * as RI from "./flyEscapeRfInputs.mjs";
import { unpackWeights } from "./paintingFly.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 });
const r23bytes = fs.readFileSync(path.join(ENG, C.C23.RESULTS)), r23sha = createHash("sha256").update(r23bytes).digest("hex"), r23 = r23bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));

console.log("flyEscapeTakeoffLong-selfcheck -- escape round 24 of this series (the real escape circuit trained longer in the take-off scene): the numbers, the training, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const used = new Set([...C.C23.DRAWS, ...RF.DRAWS, ...RI.DRAWS]);
    ok("!! draws 1301 to 1348 (48), none round 23's or the other chat's receptive-field rounds' (1101 to 1132, 1201 to 1232), not the gate's own", J(C.DRAWS) === J(Array.from({ length: 48 }, (_, k) => 1301 + k)) && C.DRAWS.every((s) => !used.has(s)) && Math.max(...RI.DRAWS) === 1232 && !C.DRAWS.includes(OWN));
    ok("!! round 23's circuit, scene and start (round 5's GF in the take-off scene, the reflex, no memory) with round 20's SMALL300", C.ROUND.TAKEOFF === true && C.ROUND.START === "reflex" && C.ROUND.MEMORY === false && C.WEIGHT === 454 && J(C.RECIPE) === J(C20.RECIPE) && J(C.RECIPE) !== J(C.C23.RECIPE));
    ok("!! round 23's results file as committed (sha256 a329675b...), passing its checks", r23sha === C.C23_SHA256 && C.C23.checkRecords(r23, { deep: false }).length === 0 && r23.find((r) => r.kind === "floors").model.score > 0.95);
    ok("!! the words and the results file", C.RESULTS === "brain/flyEscapeTakeoffLongRound.jsonl" &&
        J(C.WORDS.L1) === J(["TRAINED LONGER IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL", "TRAINED LONGER IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL", "TRAINED LONGER IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL"]) &&
        J(C.WORDS.L2) === J(["THE SMALLER STEP FOR 300 ITERATIONS TRAINS A BETTER TAKE-OFF FLY THAN ROUND 3'S RECIPE", "THE SMALLER STEP FOR 300 ITERATIONS TRAINS A WORSE TAKE-OFF FLY THAN ROUND 3'S RECIPE", "THE SMALLER STEP FOR 300 ITERATIONS CANNOT BE TOLD APART FROM ROUND 3'S RECIPE"]));
    const note = src("brain/FLY_ESCAPE_TAKEOFF_LONG_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the one change, the tests, the expectations", /\*\*Draws 1301 to 1348\*\* \(48\)/.test(note) && /ONE change: \*\*the recipe is SMALL300\*\*/.test(note) && /\* L2 BETTER: 70\. L2 CANNOT: 28\. \* L1 WORSE: 55\. L1 CANNOT: 35\. L1 BETTER: 10\./.test(note));
});

console.log("\n2. THE TRAINING (draw 900, 2 iterations)");
section(() => {
    const a = C.trainJob(OWN, TINY), b = C.C23.trainJob(OWN, TINY);
    ok("!! A JOB IS ROUND 23's TRAINING WITH THE RECIPE GIVEN: the same weights and score, tagged take-off", a.weightsHash === b.weightsHash && a.score === b.score && a.takeoff === true && J(a.recipe) === J(TINY));
});

console.log("\n3. THE RECORDS (made here, against round 23's committed file)");
function planted(score) { const t = C.trainJob(OWN, TINY), out = []; for (const s of C.DRAWS) out.push({ ...t, s, recipe: { ...C.RECIPE }, score: score(s), history: [{ it: 0 }, { it: 299 }] }); out.push({ ...out[0], kind: "recheck" }); return out; }
section(() => {
    const R1 = C.reading(planted(() => 0.97), r23, r23sha), R2 = C.reading(planted(() => 0.91), r23, r23sha), R3 = C.reading(planted((s) => (s % 2 ? 0.9600 : 0.9575)), r23, r23sha);
    ok("!! L1 against round 23's model floor and L2 against round 23's 48: above all BETTER on both; below both WORSE on L1 and on L2; astride the model CANNOT", R1.checks.length === 0 && R1.L1.word === C.WORDS.L1[0] && R1.L2.word === C.WORDS.L2[0] &&
        R2.L1.word === C.WORDS.L1[1] && R2.L2.word === C.WORDS.L2[1] && R3.L1.word === C.WORDS.L1[2] && R1.L1.ref === r23.find((r) => r.kind === "floors").model.score, J(R1.checks.slice(0, 2)));
    const split = (k) => C.reading(planted((s) => (s - 1301 < k ? 0.96 : 0.957)), r23, r23sha).L1;
    ok("!! L1 AT 0.01: 32 above and 16 below is not told, 34 and 14 is", split(32).word === C.WORDS.L1[2] && split(32).p > 0.01 && split(34).word === C.WORDS.L1[0]);
    const good = planted(() => 0.97), broke = [["a draw missing", good.filter((r) => r.s !== 1320)], ["round 3's recipe", good.map((r) => (r.s === 1321 ? { ...r, recipe: { ...C.C23.RECIPE } } : r))], ["a walking-scene record", good.map((r) => (r.s === 1322 ? { ...r, takeoff: undefined } : r))],
        ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, score: 0.1 } : r))], ["a record of no kind", [...good, { kind: "floors" }]]];
    const R = broke.map(([n, L]) => [n, C.reading(L, r23, r23sha)]);
    ok("!! each of 5 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.L1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    ok("!! another round 23 file is refused before anything", C.reading(good, r23, "0").checks.length === 1 && C.reading(good, r23.slice(1), r23sha).checks.length > 0);
    const L = C.readingLines(R1);
    ok("readingLines prints the checks, the trained, L1 and L2 and their words", L.length === 6 && L.includes("  " + C.WORDS.L1[0]) && L.includes("  " + C.WORDS.L2[0]));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job S, recheck -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["job", "1320"])) === J({ cmd: "job", s: 1320 }) && [["job", "1300"], ["job", "1349"], ["floors"], ["bogus"], []].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeTakeoffLong.mjs");
    ok("!! the command is this round's: one training of every draw, draw 1301 a second time, round 23's file read with its hash, no score printed", /FP\.trainJob\(args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\(FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) && /path\.join\(ENG, FP\.C23\.RESULTS\)/.test(c) &&
        /import \* as FP from "\.\/flyEscapeTakeoffLong\.mjs"/.test(c) && /no score is printed/.test(c) && !/floors/.test(c));
    const me = src("tools/ship/flyEscapeTakeoffLong-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0];
    const calls = [...pre.matchAll(/(?:C\.trainJob|C\.C23\.trainJob)\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH 2 ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && calls.length === 3 && calls.every((x) => /^OWN, TINY$/.test(x)) && !/path\.join\(ENG, C\.RESULTS\)/.test(pre) && !/import[^;]*child_process/.test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_TAKEOFF_LONG_WIP.md section 7): the only trainings of the round's draws and reads of its records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at 329d4a828 before it was read, and is read here from the file; three flies flown again, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines, r23, r23sha), rec = (s) => lines.find((r) => r.kind === "draw" && r.s === s);
    ok("!! the results file is the one the run wrote: 49 records, sha256 0879cb2469ca93d7... (63.8 minutes)", lines.length === 49 && createHash("sha256").update(bytes).digest("hex") === "0879cb2469ca93d7f1ba9a6863241c464b02957de25b35ae2b94d9a6692cf6b1");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R).slice(1)) === J([
        "trained longer (48): mean 0.9338 median 0.9276 least 0.9253 most 0.9576; above the reflex 48, above the model 0; a fly's mean caught 0.00, fled 23.3 of 418.2 passes, fed 0.8677; round 23's mean 0.9386",
        "L1 (against the model fly's 0.9587): 0 above, 48 below, 0 equal; exact two-sided p 7.105e-15",
        "  TRAINED LONGER IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL",
        "L2 (against round 23's 48): ranks sum to 2389.5 (the middle is 2328), ties 1; exact two-sided p 6.589e-1",
        "  THE SMALLER STEP FOR 300 ITERATIONS CANNOT BE TOLD APART FROM ROUND 3'S RECIPE"]), J(C.readingLines(R).slice(1, 3)));
    ok("!! *** L1: WORSE THAN THE PUBLISHED GIANT FIBER MODEL (0 above, 48 below) *** -- *** L2: CANNOT BE TOLD APART FROM ROUND 3'S RECIPE ***", R.L1.word === C.WORDS.L1[1] && R.L1.above === 0 && R.L1.below === 48 && R.L2.word === C.WORDS.L2[2]);
    const again = (s) => { const r = rec(s), p = C.ROUND.policyOf("GF", s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    ok("!! RE-SCORED AFTER THE READING: the best (1344), the least (1327) and draw 1301 give their scores again from their weights to the bit, in the take-off scene", again(1344) === rec(1344).score && again(1327) === rec(1327).score && again(1301) === rec(1301).score);
    const note = src("brain/FLY_ESCAPE_TAKEOFF_LONG_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the shape said as read after seeing, every expectation against what came",
        /## 7\. The result/.test(note) && res.includes(`\`${R.L1.word}\``) && res.includes(`\`${R.L2.word}\``) && /329d4a828/.test(res) && /\*\*Read after seeing the scores, and not tested\*\*/.test(res) &&
        /L1 WORSE \(55\): \*\*came\*\*/.test(res) && /L1 CANNOT \(35\): \*\*did not come\*\*/.test(res) && /L1 BETTER \(10\): \*\*did not come\*\*/.test(res) && /L2 BETTER \(70\): \*\*did not come\*\*/.test(res) && /L2 CANNOT \(28\): \*\*came\*\*/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-takeoff-long"')[1].split("},")[0];
    ok("the backlog row is DONE and names section 7 and both words", /blocker: "DONE -- read 2026-12-08 \(brain\/FLY_ESCAPE_TAKEOFF_LONG_WIP\.md section 7\): L1 WORSE[^"]*L2 CANNOT BE TOLD/.test(row));
    const post = src("tools/ship/flyEscapeTakeoffLong-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainJob\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1);
});
console.log(`\nflyEscapeTakeoffLong-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
