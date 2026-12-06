// WebGLEngine/tools/ship/flyEscapeLongTold-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeLongTold-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with recipes of a few iterations, reads no record of
// the round's, and starts no process)
//
// THE GATE OF ESCAPE ROUND 16 (registered in brain/FLY_ESCAPE_LONG_TOLD_WIP.md before tools/ship/flyEscapeLongTold.mjs and tools/ship/takeFlyEscapeLongTold.mjs existed): does a longer training
// rescue the fly's circuit with memory?
//
//   1  THE ROUND'S NUMBERS      the draws (none any escape round trained), the recipe (round 13's LONG), the split, the words, the marks; the registration says the same
//   2  THE TRAINING             the hooks change nothing; the point kept at the split IS the shorter training's to the bit; the long point is round 13's LONG
//   3  THE RECORDS              made here, scores planted: L1 and L2 each fewer, more and not told, McNemar's over the discordant draws; the broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no training of the round's draws, no read of its records
//   5  THE VERDICT              the results file as committed unread at 63fe4f53a: the checks, the reading to the line, L1 and L2, the shallow and deep failures, re-scores, the note
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: T1 the draws round 15's 5 | T2 a tie at the split replaces 1 | T3 the split one late 1 | T4 the kept point the walk's
//   last 2 | T5 the hooks not handed on 2 | T6 the round without memory 2 | T7 L2 at 0.72 1 | T8 L1 reversed 4 | T9 alpha 0.05 1 | T10 the 150 point's weights unchecked 1 | T11 the recheck's 150
//   point unchecked 1 | T12 the split unchecked 1 | T13 the command rechecks another draw 1 | T14 a round draw trained before the verdict 2 | T15 an expectation moved 1 | T16 the recipe 299
//   iterations 3. FINDINGS: T2 and T3 first went 0 red -- on the gate's 8-iteration training no battery score ties and the best falls before the split either way; the keeping rule is now its own
//   function (keeper) and section 2 plants scores with a tie and a best just past the split. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-05, after the reading, the same runner, this gate alone): V1 the file's hash one digit off 1 | V2 the pinned reading BASE 21 1 | V3 L1 reversed 7 | V4 L2 at 0.72 4 |
//   V5 the failure mark 0.70 8 | V6 the note names another commit 1 | V7 the note drops the shallow and deep 1 | V8 the note's L2 FEWER came 1 | V9 the 150 re-score from the 300 point 1 | V10 a
//   training after the marker 1. None went 0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeLongTold.mjs";
import * as C13 from "./flyEscapeMemoryStep.mjs";
import * as C12 from "./flyEscapeFishMemory.mjs";
import * as C15 from "./flyEscapeSides.mjs";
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
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, T8 = Object.freeze({ ...C.RECIPE, iters: 8, pop: 4, trainEps: 2, battery: 24 }), T4 = Object.freeze({ ...T8, iters: 4 });

console.log("flyEscapeLongTold-selfcheck -- escape round 16 (does a longer training rescue the fly's circuit with memory?): the numbers, the training, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! draws 601 to 696 (96)", J(C.DRAWS) === J(Array.from({ length: 96 }, (_, k) => 601 + k)));
    const used = new Set([...E1.SEEDS, ...R2.SEEDS, ...R3.SEEDS, ...R4.SEEDS, ...V5.SEEDS, ...V6.DRAWS, ...V7.DRAWS, ...V8.DRAWS, ...V9.SEEDS, ...V10.SEEDS, ...V11.SEEDS, ...C12.DRAWS, ...C13.DRAWS, ...C15.DRAWS]);
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (rounds 1 to 15: 1 to 208, 301 to 332, 401 to 448, 501 to 532), nor the gate's own", C.DRAWS.every((s) => !used.has(s)) && Math.max(...used) === 532 && !C.DRAWS.includes(OWN) && !used.has(OWN));
    ok("!! the recipe is round 13's LONG (round 3's with iters 300), split at 150; the fly's circuit with memory, round 12's and 13's; 824 weights", J(C.RECIPE) === J(C13.RECIPES.LONG) && C.SPLIT === 150 && C13.RECIPES.BASE.iters === 150 &&
        C.ROUND.MEMORY === true && C.ROUND.START === "reflex" && C.ROUND.SIDES === false && J(C.ROUND.SEEDS) === J(C.DRAWS) && C.WEIGHT === 824);
    ok("!! the words, alpha 0.01, the marks 0.72 and the reflex 0.6465, the results file", J(C.WORDS.L1) === J(C13.WORDS.L1) &&
        J(C.WORDS.L2) === J(["300 ITERATIONS LEAVE FEWER TRAININGS BELOW THE REFLEX THAN 150", "300 ITERATIONS LEAVE MORE TRAININGS BELOW THE REFLEX THAN 150", "300 ITERATIONS' DEEP FAILURES CANNOT BE TOLD APART FROM 150'S"]) &&
        C.ALPHA === 0.01 && C.FAIL_BELOW === 0.72 && C.FLOORS.reflex === 0.6465 && C.RESULTS === "brain/flyEscapeLongToldRound.jsonl");
    const note = src("brain/FLY_ESCAPE_LONG_TOLD_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, one training a draw, the tests, the expectations", /\*\*Draws 601 to 696\*\* \(96\)/.test(note) && /trains each draw ONCE for 300 iterations/.test(note) &&
        /\*\*L2, the deep failures\*\*: the same with the reflex as the mark \(0\.6465\)/.test(note) && /L1 FEWER: 80\. L1 MORE: 1\. L1 CANNOT: 19\. \* L2 FEWER: 45\. L2 CANNOT: 54\. L2 MORE: 1\./.test(note));
});

console.log("\n2. THE TRAINING (draw 900, 8 iterations split at 4, and 4; a minute or less)");
section(() => {
    const both = C.trainBoth(OWN, T8, 4), short = C.ROUND.trainOne("FLY", OWN, T4), plain = C.ROUND.trainOne("FLY", OWN, T8);
    ok("!! THE HOOKS CHANGE NOTHING: the 8-iteration training with them hands back the same weights, score and history as without", both.weightsHash === plain.weightsHash && both.score === plain.score && J(both.history) === J(plain.history));
    ok("!! THE POINT KEPT AT THE SPLIT IS THE SHORTER TRAINING'S, TO THE BIT: its weights and its audit are the 4-iteration training's", both.base.weightsHash === short.weightsHash && both.base.score === short.score && both.base.caught === short.caught && both.base.fed === short.fed,
        `${both.base.weightsHash} | ${short.weightsHash}`);
    const l13 = C13.trainJob("LONG", OWN, T8);
    ok("!! and the long point is round 13's LONG training on the same recipe, to the bit", l13.weightsHash === both.weightsHash && l13.score === both.score && both.mem === true && both.split === 4);
    const run = (scores, split) => { const k = C.keeper(split); scores.forEach((sc, it) => { k.hooks.onPoint([it], it); k.hooks.onIter({ it, score: sc }); }); return k.kept()[0]; };
    ok("!! THE KEEPING RULE IS THE TRAINER'S, STOPPED AT THE SPLIT: on planted scores 1, 3, 3, 2, 5 split at 4 it keeps iteration 1 (a tie does not replace; iteration 4 is past the split)", run([1, 3, 3, 2, 5], 4) === 1 && run([1, 3, 3, 2, 5], 5) === 4 && run([4, 1], 2) === 0);
    ok("!! the split must be inside the recipe", [0, 8, 9, 2.5].every((sp) => { try { C.trainBoth(OWN, { ...T8, iters: 8 }, sp); return false; } catch { return true; } }));
});

console.log("\n3. THE RECORDS (made here)");
function planted(base, long) {
    const fl = { kind: "floors", mem: true, untrained: { FLY: C.FLOORS.reflex } }; for (const k of Object.keys(C.FLOORS)) fl[k] = { score: C.FLOORS[k] };
    const one = C.trainBoth(OWN, T8, 4), out = [fl];
    for (const s of C.DRAWS) out.push({ ...one, s, recipe: { ...C.RECIPE }, split: C.SPLIT, score: long(s), base: { ...one.base, score: base(s) }, history: [{ it: 0, ret: 0.6 }, { it: 299, ret: 0.7 }] });
    out.push({ ...out.find((r) => r.s === 601), kind: "recheck" });
    return out;
}
section(() => {
    const deep = (s) => s % 8 === 0, fail = (s) => s % 4 === 0;   // 12 of 96 deep and 24 below 0.72
    const Rf = C.reading(planted((s) => (deep(s) ? 0.6 : fail(s) ? 0.7 : 0.74), () => 0.745)), Rm = C.reading(planted(() => 0.745, (s) => (deep(s) ? 0.6 : fail(s) ? 0.7 : 0.74))), Re = C.reading(planted((s) => (fail(s) ? 0.6 : 0.74), (s) => (fail(s) ? 0.6 : 0.75)));
    ok("!! L1 AND L2: LONG passing every draw BASE fails is FEWER on both; the other way MORE; the same draws failing at both lengths is not told (no discordant draw)", Rf.checks.length === 0 && Rf.L1.word === C.WORDS.L1[0] && Rf.L2.word === C.WORDS.L2[0] &&
        Rm.L1.word === C.WORDS.L1[1] && Rm.L2.word === C.WORDS.L2[1] && Re.L1.word === C.WORDS.L1[2] && Re.L1.n === 0 && Re.L2.word === C.WORDS.L2[2], J(Rf.checks.slice(0, 2)));
    ok("!! L1 counts below 0.72 and L2 below the reflex: shallow failures rescued move L1 only", (() => { const R = C.reading(planted((s) => (fail(s) ? 0.7 : 0.74), () => 0.745)); return R.L1.word === C.WORDS.L1[0] && R.L2.n === 0 && R.L2.word === C.WORDS.L2[2]; })());
    const seven = C.reading(planted((s) => (s <= 607 ? 0.7 : 0.74), () => 0.745)), eight = C.reading(planted((s) => (s <= 608 ? 0.7 : 0.74), () => 0.745));
    ok("!! McNEMAR'S AT 0.01: 7 of 7 discordant is not told (p 0.0156), 8 of 8 is", seven.L1.n === 7 && seven.L1.word === C.WORDS.L1[2] && eight.L1.word === C.WORDS.L1[0], J([seven.L1.p, eight.L1.p]));
    const up = planted((s) => (fail(s) ? 0.7 : 0.74), () => 0.745), broke = [["a draw missing", up.filter((r) => r.s !== 640)], ["a draw twice", [...up, up[9]]], ["another recipe", up.map((r) => (r.s === 650 ? { ...r, recipe: { ...C.RECIPE, iters: 150 } } : r))],
        ["another split", up.map((r) => (r.s === 651 ? { ...r, split: 100 } : r))], ["the 150 point's weights broken", up.map((r) => (r.s === 652 ? { ...r, base: { ...r.base, weightsHash: "x" } } : r))], ["the recheck another 150 point", up.map((r) => (r.kind === "recheck" ? { ...r, base: { ...r.base, score: 0.1 } } : r))],
        ["the floors without memory", up.map((r) => (r.kind === "floors" ? { ...r, mem: undefined } : r))], ["a short history", up.map((r) => (r.s === 653 ? { ...r, history: [{ it: 0 }, { it: 149 }] } : r))], ["a record of no kind", [...up, { kind: "x" }]]];
    const R = broke.map(([n, L]) => [n, C.reading(L)]);
    ok("!! failTest, called directly (v4939): it pairs by draw, counts only the draws one arm fails and the other does not, and says each arm's failures", (() => { const t = C.failTest([0.6, 0.7, 0.8, 0.5], [0.8, 0.8, 0.8, 0.6], 0.72); const e = C.failTest([0.8], [0.8], 0.72); return t.failsA === 3 && t.failsB === 1 && t.n === 2 && t.below === 2 && e.n === 0 && e.p === 1; })());
    ok("!! checkRecords, called directly (v4939, so the census sees it named): nothing on the planted good set, and something on every broken one", C.checkRecords(up).length === 0 && broke.every(([, L]) => C.checkRecords(L).length > 0), broke.filter(([, L]) => C.checkRecords(L).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    ok("!! each of 9 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.L1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = C.readingLines(Rf);
    ok("readingLines prints the checks, both lengths, L1 and L2 and their words, the rescues", L.length === 9 && L.includes("  " + C.WORDS.L1[0]) && L.includes("  " + C.WORDS.L2[0]) && /^described: LONG rescues 24 of BASE's failures/.test(L.at(-1)));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job S for the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["job", "640"])) === J({ cmd: "job", s: 640 }) &&
        [["job", "600"], ["job", "697"], ["job", "BASE", "640"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeLongTold.mjs");
    ok("!! the command is this round's: one training of every draw, draw 601 a second time, the floors with memory once, no score printed", /FP\.trainBoth\(args\.s\)/.test(c) && /\{ \.\.\.FP\.trainBoth\(FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) if \(!have\.some\(\(r\) => r\.kind === "draw" && r\.s === s\)\) todo\.push\(\["job", String\(s\)\]\)/.test(c) && /import \* as FP from "\.\/flyEscapeLongTold\.mjs"/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyEscapeLongTold-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0];
    const calls = [...pre.matchAll(/C(?:13)?\.(?:trainBoth|trainJob|ROUND\.trainOne)\(([^)]*)\)/g)].map((m) => m[1]), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH RECIPES OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && calls.length === 6 && calls.every((x) => /OWN, (T8|T4|\{ \.\.\.T8, iters: 8 \})/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_LONG_TOLD_WIP.md section 8): the only trainings of the round's draws and reads of its records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at 63fe4f53a before it was read, and is read here from the file; three flies re-scored, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines), draws = lines.filter((r) => r.kind === "draw"), rec = (s) => draws.find((r) => r.s === s);
    ok("!! the results file is the one the run wrote: 98 records, sha256 eedfa6e015a73416... (one start, 120.7 minutes, no restart)", lines.length === 98 && createHash("sha256").update(bytes).digest("hex") === "eedfa6e015a734161d27e047e75100ce52b1cf628a5c3b24c6c4fa1a6377b3c7");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R).slice(1)) === J([
        "length  n   mean    median  sd      least   most    below the reflex  below 0.72",
        "BASE   96  0.7217  0.7363  0.0473  0.5413  0.7613   9                20",
        "LONG   96  0.7413  0.7543  0.0492  0.5412  0.7889   8                11",
        "L1 (failures below 0.72, LONG against BASE): LONG fails 11, BASE 20; of 9 draws where one fails, LONG passes on 9 and BASE on 0; exact two-sided p 3.906e-3",
        "  300 ITERATIONS FAIL FEWER TRAININGS THAN 150",
        "L2 (below the reflex, LONG against BASE): LONG 8, BASE 9; of 1 draws where one is below, LONG is above on 1 and BASE on 0; exact two-sided p 1.000e+0",
        "  300 ITERATIONS' DEEP FAILURES CANNOT BE TOLD APART FROM 150'S",
        "described: LONG rescues 9 of BASE's failures (605, 608, 615, 636, 666, 668, 680, 683, 690), leaves 11 (613, 621, 624, 625, 628, 634, 654, 664, 673, 675, 695), breaks 0 (none); battery at iteration 0: rescued 0.5735, not rescued 0.6044"]));
    ok("!! *** L1: 300 ITERATIONS FAIL FEWER TRAININGS THAN 150 (11 against 20, 9 to 0, p 0.0039) *** -- L2: THE DEEP FAILURES CANNOT BE TOLD APART (8 against 9, 1 to 0)",
        R.L1.word === C.WORDS.L1[0] && R.L1.failsA === 11 && R.L1.failsB === 20 && R.L1.above === 9 && R.L1.below === 0 && R.L2.word === C.WORDS.L2[2] && R.L2.failsA === 8 && R.L2.failsB === 9 && R.L2.n === 1);
    const fail = draws.filter((r) => r.base.score < C.FAIL_BELOW), deep = fail.filter((r) => r.base.score < C.FLOORS.reflex), shallow = fail.filter((r) => r.base.score >= C.FLOORS.reflex);
    ok("!! DESCRIBED: of BASE's 20 failures, 11 shallow and 9 deep; 300 iterations rescue 8 of the shallow and 1 of the deep, and break no pass",
        shallow.length === 11 && deep.length === 9 && shallow.filter((r) => r.score >= C.FAIL_BELOW).length === 8 && deep.filter((r) => r.score >= C.FAIL_BELOW).length === 1 && R.broken.length === 0);
    const again = (s, w) => { const r = rec(s), p = C.ROUND.policyOf("FLY", s); p.setParams(unpackWeights(w === "long" ? r.weights : r.base.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    ok("!! RE-SCORED AFTER THE READING: draw 605 at both lengths and draw 613 at 300 give their scores again from their weights to the bit",
        again(605, "long") === rec(605).score && again(605, "base") === rec(605).base.score && again(613, "long") === rec(613).score);
    const note = src("brain/FLY_ESCAPE_LONG_TOLD_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 8. The result"));
    ok("the registration's RESULT SECTION (section 8) carries both words, the commit, the shallow and deep failures, every expectation against what came",
        /## 8\. The result/.test(note) && res.includes(`\`${R.L1.word}\``) && res.includes(`\`${R.L2.word}\``) && /63fe4f53a/.test(res) && /\*\*The shallow failures are slow walks, which length mostly rescues\./.test(res) &&
        /L1 FEWER \(80\): \*\*came\*\*/.test(res) && /L1 CANNOT \(19\): \*\*did not come\*\*/.test(res) && /L2 CANNOT \(54\): \*\*came\*\*/.test(res) && /L2 FEWER \(45\): \*\*did not come\*\*/.test(res) && /BASE fails 14 to 34 \(80\): \*\*came\*\*/.test(res));
    const post = src("tools/ship/flyEscapeLongTold-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainBoth\(|trainJob\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1);
});
console.log(`\nflyEscapeLongTold-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
