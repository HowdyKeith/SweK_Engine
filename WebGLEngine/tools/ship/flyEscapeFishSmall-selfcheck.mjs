// WebGLEngine/tools/ship/flyEscapeFishSmall-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeFishSmall-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with recipes of a few iterations and reads no record of
// the round's)
//
// THE GATE OF ESCAPE ROUND 22 (registered in brain/FLY_ESCAPE_FISH_SMALL_WIP.md before tools/ship/flyEscapeFishSmall.mjs and tools/ship/takeFlyEscapeFishSmall.mjs existed): the fish's circuit against
// the fly's, trained surely.
//
//   1  THE ROUND'S NUMBERS      the draws (none any escape round trained), the arms (round 12's), the recipe (round 20's SMALL300), the words; the registration says the same
//   2  THE TRAINING             a job is round 12's training of its arm with the recipe given
//   3  THE RECORDS              made here: H1 better, worse and not told by the exact rank-sum; broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no training of the round's draws, no read of its records
//   5  THE VERDICT              the results file as committed unread at becb93978: the checks, the reading to the line, H1, re-scores, the note
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: T1 the draws round 16's 4 | T2 round 3's recipe 3 | T3 without memory 2 | T4 H1 the other way round 2 | T5 alpha 0.05 1 |
//   T6 the weight count unchecked 1 | T7 the untrained flies unchecked 1 | T8 the command rechecks FLY 1 | T9 a round draw trained before the verdict 2 | T10 an expectation moved 1. FINDINGS: T5 and
//   T6 first went 0 red -- no planted gap lay between 0.01 and 0.05, and a FLY with the fish's count but the fly's weights was caught by the weights' length instead; section 3 now plants a gap at p
//   0.015 and a FLY carrying the fish's whole weights. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-05, after the reading, the same runner, this gate alone): V1 the file's hash one digit off 1 | V2 the pinned reading ranks 2464 1 | V3 H1 the other way round 5 |
//   V4 alpha 0.5 4 | V5 the note names another commit 1 | V6 the note's H1 BETTER came 1 | V7 the note drops the training 1 | V8 a training after the marker 1. None went 0 red. Restored, sha256 all
//   identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeFishSmall.mjs";
import * as C12 from "./flyEscapeFishMemory.mjs";
import * as C13 from "./flyEscapeMemoryStep.mjs";
import * as C15 from "./flyEscapeSides.mjs";
import * as C16 from "./flyEscapeLongTold.mjs";
import * as C20 from "./flyEscapeSmallLong.mjs";
import * as R3 from "./flyEscapeFresh.mjs";
import * as R4 from "./flyEscapeMemory.mjs";
import * as R2 from "./flyEscapeReflex.mjs";
import * as E1 from "./flyEscape.mjs";
import * as V5 from "./flyEscapeVision.mjs";
import * as V6 from "./flyEscapeDegree.mjs";
import * as V7 from "./flyEscapeSplit.mjs";
import * as V8 from "./flyEscapeFibres.mjs";
import * as V9 from "./flyEscapeHabituate.mjs";
import * as V10 from "./flyEscapeCoact.mjs";
import * as V11 from "./flyEscapeFibreOnly.mjs";
import { unpackWeights } from "./paintingFly.mjs";
import { createHash } from "node:crypto";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 3, pop: 4, trainEps: 2, battery: 24 });

console.log("flyEscapeFishSmall-selfcheck -- escape round 22 (the fish's circuit against the fly's, trained surely): the numbers, the training, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const used = new Set([...E1.SEEDS, ...R2.SEEDS, ...R3.SEEDS, ...R4.SEEDS, ...V5.SEEDS, ...V6.DRAWS, ...V7.DRAWS, ...V8.DRAWS, ...V9.SEEDS, ...V10.SEEDS, ...V11.SEEDS, ...C12.DRAWS, ...C13.DRAWS, ...C15.DRAWS, ...C16.DRAWS]);
    ok("!! draws 801 to 848 (48), none any escape round trained (rounds 1 to 20 used up to 696), nor the gate's own", J(C.DRAWS) === J(Array.from({ length: 48 }, (_, k) => 801 + k)) && C.DRAWS.every((s) => !used.has(s)) && Math.max(...used) === 696 && !used.has(OWN));
    ok("!! round 12's arms with memory, FLY (824 weights) and FISH (664); round 20's SMALL300 for both", J(C.ARMS2) === J(["FLY", "FISH"]) && C.ROUND.MEMORY === true && C.ROUND.START === "reflex" && C.WEIGHTS.FLY === 824 && C.WEIGHTS.FISH === 664 &&
        J(C.RECIPE) === J(C20.RECIPE) && C.RECIPE.iters === 300 && C.RECIPE.lr === 0.025 && C.RECIPE.sigma === 0.07);
    ok("!! the words, alpha 0.01, the floors, the results file", J(C.WORDS.H1) === J(["TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY ESCAPES BETTER THAN THE FLY'S", "TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY ESCAPES WORSE THAN THE FLY'S", "TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY CANNOT BE TOLD APART FROM THE FLY'S"]) &&
        C.ALPHA === 0.01 && C.FLOORS.reflex === 0.6465 && C.RESULTS === "brain/flyEscapeFishSmallRound.jsonl");
    const note = src("brain/FLY_ESCAPE_FISH_SMALL_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the recipe, the test, the expectations", /\*\*Draws 801 to 848\*\* \(48\)/.test(note) && /round 20's SMALL300/.test(note) && /the exact rank-sum, 48 against 48/.test(note) && /H1 CANNOT: 55\. H1 BETTER \(the fish's still better\): 35\. H1 WORSE \(the fly's better\): 10\./.test(note));
});

console.log("\n2. THE TRAINING (draw 900, 3 iterations)");
section(() => {
    const a = C.trainJob("FISH", OWN, TINY), b = C12.trainJob("FISH", true, OWN, TINY), c = C.trainJob("FLY", OWN, TINY), d = C12.trainJob("FLY", true, OWN, TINY);
    ok("!! A JOB IS ROUND 12's TRAINING OF ITS ARM WITH MEMORY, the recipe given: the same weights and score, FISH and FLY", a.weightsHash === b.weightsHash && a.score === b.score && c.weightsHash === d.weightsHash && c.score === d.score && a.mem === true && c.weightCount === 824 && a.weightCount === 664);
    ok("!! only the two arms", (() => { try { C.trainJob("SHUF", OWN, TINY); return false; } catch { return true; } })());
});

console.log("\n3. THE RECORDS (made here)");
function planted(score) {
    const fl = { kind: "floors", mem: true, untrained: { FLY: C.FLOORS.reflex, FISH: C.FLOORS.reflex } }; for (const k of Object.keys(C.FLOORS)) fl[k] = { score: C.FLOORS[k] };
    const one = { FLY: C.trainJob("FLY", OWN, TINY), FISH: C.trainJob("FISH", OWN, TINY) }, out = [fl];
    for (const a of C.ARMS2) for (const s of C.DRAWS) out.push({ ...one[a], s, recipe: { ...C.RECIPE }, score: score(a, s), history: [{ it: 0 }, { it: 299 }] });
    out.push({ ...out.find((r) => r.kind === "draw" && r.arm === "FISH" && r.s === 801), kind: "recheck" });
    return out;
}
section(() => {
    const w = (s) => 0.74 + 0.0001 * (s % 17);
    const Rb = C.reading(planted((a, s) => w(s) + (a === "FISH" ? 0.01 : 0))), Rw = C.reading(planted((a, s) => w(s) + (a === "FISH" ? -0.01 : 0))), Re = C.reading(planted((a, s) => w(s)));
    ok("!! H1: FISH above FLY on every draw BETTER, below WORSE, the same scores CANNOT", Rb.checks.length === 0 && Rb.H1.word === C.WORDS.H1[0] && Rw.H1.word === C.WORDS.H1[1] && Re.H1.word === C.WORDS.H1[2], J(Rb.checks.slice(0, 2)));
    const Rs = C.reading(planted((a, s) => (a === "FISH" ? 0.75 + 0.0001 * s : 0.75 + 0.0001 * (1649 - s))));
    ok("!! H1 IS UNPAIRED (the rank-sum): the same 48 scores dealt to other draws is not told, though the pairs all differ", Rs.H1.word === C.WORDS.H1[2] && Rs.paired.above > 0 && Rs.paired.below > 0);
    const ramp = (sh) => C.reading(planted((a, s) => 0.74 + 0.001 * (s - 801) + (a === "FISH" ? 0.001 * sh : 0)));
    ok("!! H1 AT 0.01: a gap with p 0.015 is not told, one with p 0.006 is", ramp(8).H1.word === C.WORDS.H1[2] && ramp(8).H1.p > 0.01 && ramp(9).H1.word === C.WORDS.H1[0], J([ramp(8).H1.p, ramp(9).H1.p]));
    const good = planted((a, s) => w(s)), fishW = good.find((r) => r.kind === "draw" && r.arm === "FISH"), broke = [["a FLY carrying the fish's whole weights", good.map((r) => (r.kind === "draw" && r.arm === "FLY" && r.s === 832 ? { ...r, weights: fishW.weights, weightsHash: fishW.weightsHash, weightCount: 664 } : r))], ["a draw missing", good.filter((r) => !(r.kind === "draw" && r.arm === "FLY" && r.s === 820))], ["another recipe", good.map((r) => (r.kind === "draw" && r.arm === "FISH" && r.s === 830 ? { ...r, recipe: { ...C.RECIPE, iters: 150 } } : r))],
        ["a FLY with the fish's weight count", good.map((r) => (r.kind === "draw" && r.arm === "FLY" && r.s === 831 ? { ...r, weightCount: 664 } : r))], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, score: 0.1 } : r))],
        ["an untrained fly not the reflex", good.map((r) => (r.kind === "floors" ? { ...r, untrained: { ...r.untrained, FISH: 0.6 } } : r))], ["a record of no kind", [...good, { kind: "x" }]]];
    const R = broke.map(([n, L]) => [n, C.reading(L)]);
    ok("!! FAIL_BELOW is 0.72, the bar the described failures are counted under (v4939)", C.FAIL_BELOW === 0.72);
    ok("!! checkRecords, called directly (v4939, so the census sees it named): nothing on the planted good set, and something on every broken one", C.checkRecords(good).length === 0 && broke.every(([, L]) => C.checkRecords(L).length > 0), broke.filter(([, L]) => C.checkRecords(L).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    ok("!! each of 7 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.H1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = C.readingLines(Rb);
    ok("readingLines prints the checks, both arms, H1 and its word, the described", L.length === 7 && L.includes("  " + C.WORDS.H1[0]) && /\(the middle is 2328\)/.test(L[4]) && /^described: \d+ of FLY's 48 above FISH's median/.test(L.at(-1)));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["job", "FISH", "820"])) === J({ cmd: "job", arm: "FISH", s: 820 }) &&
        [["job", "SHUF", "820"], ["job", "FLY", "800"], ["job", "FLY", "849"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeFishSmall.mjs");
    ok("!! the command is this round's: both arms on every draw, FISH draw 801 a second time, the floors once, no score printed", /FP\.trainJob\(args\.arm, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\("FISH", FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /for \(const s of FP\.DRAWS\) for \(const a of FP\.ARMS2\)/.test(c) && /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /import \* as FP from "\.\/flyEscapeFishSmall\.mjs"/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyEscapeFishSmall-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0];
    const calls = [...pre.matchAll(/C(?:12)?\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH A RECIPE OF 3 ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && calls.length === 7 && calls.every((x) => /OWN, TINY$/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_FISH_SMALL_WIP.md section 6): the only trainings of the round's draws and reads of its records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at becb93978 before it was read, and is read here from the file; three flies re-scored, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines), rec = (a, s) => lines.find((r) => r.kind === "draw" && r.arm === a && r.s === s);
    ok("!! the results file is the one the run wrote: 98 records, sha256 0b48aba89652c14c... (one start, 94.5 minutes)", lines.length === 98 && createHash("sha256").update(bytes).digest("hex") === "0b48aba89652c14cd504c60a4ec7eba7660f4bd2ddc7ea727dc6d53d29003fdb");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R).slice(1)) === J([
        "arm    n   mean    median  sd      least   most    below the reflex  below 0.72",
        "FLY   48  0.7548  0.7557  0.0181  0.7079  0.7939   0                 2",
        "FISH  48  0.7586  0.7580  0.0142  0.7232  0.7855   0                 0",
        "H1 (FISH against FLY): FISH's ranks sum to 2463 (the middle is 2328), ties 0; exact two-sided p 3.259e-1",
        "  TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY CANNOT BE TOLD APART FROM THE FLY'S",
        "described: 21 of FLY's 48 above FISH's median; paired by draw FISH above on 28, below on 20 (p 3.123e-1)"]));
    ok("!! *** H1: TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY CANNOT BE TOLD APART FROM THE FLY'S (ranks 2463 of a middle 2328, p 0.33) ***", R.H1.word === C.WORDS.H1[2] && R.H1.sumA === 2463 && R.H1.ties === 0 && R.groups.FLY.failed === 2 && R.groups.FISH.failed === 0);
    const again = (a, s) => { const r = rec(a, s), p = C.ROUND.policyOf(a, s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    const least = lines.filter((r) => r.kind === "draw" && r.arm === "FLY").reduce((a, r) => (r.score < a.score ? r : a));
    ok("!! RE-SCORED AFTER THE READING: FLY's least, FISH draw 801 and FISH draw 848 give their scores again from their weights to the bit", again("FLY", least.s) === least.score && again("FISH", 801) === rec("FISH", 801).score && again("FISH", 848) === rec("FISH", 848).score);
    const note = src("brain/FLY_ESCAPE_FISH_SMALL_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 6. The result"));
    ok("the registration's RESULT SECTION (section 6) carries the word, the commit, that round 12's finding was the training, every expectation against what came",
        /## 6\. The result/.test(note) && res.includes(`\`${R.H1.word}\``) && /becb93978/.test(res) && /\*\*What it says\.\*\* Round 12's finding was the training\./.test(res) &&
        /FLY fails 0 to 3 of 48 \(80\): \*\*came\*\*/.test(res) && /H1 CANNOT \(55\): \*\*came\*\*/.test(res) && /H1 BETTER \(35\): \*\*did not come\*\*/.test(res) && /H1 WORSE \(10\): \*\*did not come\*\*/.test(res));
    const post = src("tools/ship/flyEscapeFishSmall-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainJob\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1);
});
console.log(`\nflyEscapeFishSmall-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
