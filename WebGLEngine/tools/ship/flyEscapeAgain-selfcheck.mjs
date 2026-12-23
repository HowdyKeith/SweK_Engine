// WebGLEngine/tools/ship/flyEscapeAgain-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeAgain-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with recipes of a few iterations and reads no record of the round's)
//
// THE GATE OF ESCAPE ROUND 35 OF THIS SERIES (registered in brain/FLY_ESCAPE_AGAIN_WIP.md before tools/ship/flyEscapeAgain.mjs and tools/ship/takeFlyEscapeAgain.mjs existed): a training whose own
// return is low is thrown away and begun again, without the reflex start and with it.
//
//   1  THE ROUND'S NUMBERS   the draws fresh, the cutoff between the committed returns, the words, the registration says the same
//   2  THE RULE              which tries it asks for, which fly it keeps, and that the audit score never chooses
//   3  THE ARMS              round 34's NOSTART and round 23's start, to the bit
//   4  THE RECORDS           made here: Q1, Q2 and Q3 each way and at 0.01; broken sets refused, a try not asked for among them
//   5  THE COMMAND           it is this round's; no training of its draws, no read of its records
// SABOTAGE LOG (2026-12-23, before any training of the round's tries; each in a private copy of the tree, restored by hash, this gate alone; rows red): A1 round 34's draws 5 | A2 the cutoff 0.93 3 | A3 the
//   return read at 125 7 | A4 low at the cutoff too 1 | A5 low by the audit score 3 | A6 the last try when none is good 1 | A7 the best audit then 1 | A8 a tie to the later 1 | A9 the best try and not the first
//   good one 1 | A10 a next try after a good one 4 | A11 a third whatever the second did 4 | A12 NOSTART with the start 2 | A13 NOSTART told the time to contact 1 | A14 START without the start 2 | A15 tries not
//   asked for unchecked 2 | A16 tries missing unchecked 1 (the reading throws) | A17 a try twice 1 | A18 the recheck's score 1 | A19 rechecks not counted 1 | A20 round 23's file unchecked 1 | A21 Q1 counts
//   early flies 1 | A22 Q1 against START 2 | A23 Q2 against START's first try 1 | A24 Q2 on lost flies 2 | A25 Q3 on the first tries 1 | A26 Q3 against the reflex 2 | A27 alpha 0.05 4 | A28 Q1's words turned 2 |
//   A29 Q2's words turned 2 | A30 the cost not counted 1 | A31 the recheck another try 1 | A32 one batch only 1 | A33 the job named as it ends 1 | A34 the return printed 1 | A35 an expectation moved 1 | A36 the
//   correction taken out 1 | A37 the scene's tag unchecked 1 | A38 thrown away late flies uncounted 1.
//   THREE WENT 0 RED AT FIRST: A13 (after two iterations the two flies were the same to the bit: the gate trains ten now), A21 (no planted early fly was rescued by the rule) and A25 (no planted set told the kept
//   flies from the first tries on Q3). Each was closed and is red. The gate also found the registration wrong: one committed return, 0.937, lies where it said none does (corrected there before any training).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "./flyEscapeAgain.mjs";
import { ReflexStart } from "../../brain/rl/reflexStart.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 10, pop: 16, trainEps: 4, battery: 24 }), AUD = Object.freeze([900001, 907920, 915839]);
const parse = (b) => b.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), r23bytes = fs.readFileSync(path.join(ENG, C.C23.RESULTS)), r23sha = createHash("sha256").update(r23bytes).digest("hex"), r23 = parse(r23bytes), r34 = parse(fs.readFileSync(path.join(ENG, C.C34.RESULTS)));
const libs = fs.readdirSync(path.join(ENG, "tools", "ship")).filter((f) => /^flyEscape.*\.mjs$/.test(f) && !/Again|-selfcheck/.test(f)), others = [];
for (const f of libs) others.push([f, await import(pathToFileURL(path.join(ENG, "tools", "ship", f)).href)]);

console.log("flyEscapeAgain-selfcheck -- escape round 35 of this series (start again when a training's own return is low): the numbers, the rule, the arms, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const used = (v) => (Array.isArray(v) ? v.some((x) => C.placeOf(x)) : false), clash = others.filter(([, m]) => Object.values(m).some(used) || (m.ROUND && Object.values(m.ROUND).some(used))).map(([f]) => f), named = [...libs, ...fs.readdirSync(path.join(ENG, "tools", "ship")).filter((f) => /^takeFlyEscape.*\.mjs$/.test(f) && !/Again/.test(f))].filter((f) => [...src(path.join("tools", "ship", f)).matchAll(/(?<![.\w])\d{4}(?![.\w])/g)].some((x) => C.placeOf(Number(x[0]))));
    ok("!! 128 draws of three tries, 4001 to 4128, 4201 to 4328 and 4401 to 4528, in no list of any earlier escape library and named by none, not the gate's own", C.PER === 128 && C.TRIES === 3 && J([...C.FIRSTS]) === J([4000, 4200, 4400]) && C.SEEDS.length === 384 && new Set(C.SEEDS).size === 384 && C.SEEDS[0] === 4001 && C.SEEDS[127] === 4128 && C.SEEDS[128] === 4201 && C.SEEDS[383] === 4528 &&
        libs.length > 25 && others.some(([, m]) => Array.isArray(m.DRAWS)) && clash.length === 0 && named.length === 0 && !C.placeOf(OWN), J([libs.length, clash, named]));
    ok("!! a seed's draw and try: 4001 is draw 1's first, 4328 draw 128's second, and 4000, 4129, 4200, 4400 and 4529 are nobody's", J(C.placeOf(4001)) === J({ k: 1, t: 0 }) && J(C.placeOf(4328)) === J({ k: 128, t: 1 }) && J(C.placeOf(4401)) === J({ k: 1, t: 2 }) && [4000, 4129, 4200, 4329, 4400, 4529, null, "4001"].every((s) => C.placeOf(s) === null) && C.KS.every((k) => [0, 1, 2].every((t) => J(C.placeOf(C.seedOf(k, t))) === J({ k, t }))));
    ok("!! round 23's circuit (454 weights) in the take-off scene, round 3's recipe, the same audit lives, alpha 0.01, no start on the round", J(C.ARMS) === J(["NOSTART", "START"]) && J(C.ROUND.ARMS) === J(C.ARMS) && C.ROUND.TAKEOFF === true && C.ROUND.START === null && C.WEIGHT === 454 && C.ARMS.every((a) => C.ROUND.WEIGHTS[a] === 454) && J(C.RECIPE) === J(C.C23.RECIPE) && J(C.ROUND.AUDIT) === J(C.C23.ROUND.AUDIT) && C.ALPHA === 0.01 && r23sha === C.C23_SHA256);
    const ret = (r) => r.history.find((h) => h.it === 149).ret, of = (L, a) => L.filter((r) => r.kind === "draw" && r.arm === a), bare = [...of(r34, "NOSTART"), ...of(r34, "BOTH")], held = [...of(r23, "GF"), ...of(r34, "NEAR")], g = (L, w) => L.filter((r) => w.includes(C.groupOf(r.score))).map(ret), all = [...bare, ...held].map(ret);
    ok("!! THE CUTOFF, 0.935 AT ITERATION 149, LIES IN A GAP OF THE COMMITTED RETURNS: 192 trainings, none between 0.931 and 0.9369; below it every lost and every early one, and above it only late ones, every late one trained without the start among them", C.CUT === 0.935 && C.RET_IT === 149 && all.length === 192 && !all.some((x) => x > 0.931 && x < 0.9369) && all.some((x) => x > 0.9369 && x < 0.9371) && Math.max(...g([...bare, ...held], ["LOST", "EARLY"])) < 0.935 && Math.min(...g(bare, ["LATE"])) > 0.94,
        `${Math.max(...g(bare, ["LOST"])).toFixed(3)} ${Math.min(...g(bare, ["LATE"])).toFixed(3)} ${Math.max(...g(held, ["EARLY"])).toFixed(3)} ${Math.min(...g(of(r23, "GF"), ["LATE"])).toFixed(3)}`);
    const a = "STARTING AGAIN WHEN A TRAINING'S OWN RETURN IS LOW", b = "UNDER THE SAME RULE, TRAINING WITHOUT THE REFLEX START", c = "STARTED AGAIN WHEN ITS RETURN IS LOW, THE TRAINED ESCAPE CIRCUIT";
    ok("!! the words and the results file", C.RESULTS === "brain/flyEscapeAgainRound.jsonl" && J(C.WORDS) === J({ Q1: [`${a} LOSES FEWER FLIES THAN ONE TRY`, `${a} LOSES MORE FLIES THAN ONE TRY`, `${a} CANNOT BE TOLD APART FROM ONE TRY ON LOST FLIES`],
        Q2: [`${b} FINDS THE LATE JUMP MORE OFTEN THAN TRAINING FROM IT`, `${b} FINDS THE LATE JUMP LESS OFTEN THAN TRAINING FROM IT`, `${b} CANNOT BE TOLD APART FROM TRAINING FROM IT ON THE LATE JUMP`],
        Q3: [`${c} ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL`, `${c} ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`, `${c} CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL`] }));
    const note = src("brain/FLY_ESCAPE_AGAIN_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the tries, the cutoff, the rule, the words, the expectations, and that the cutoff was chosen after seeing", /\*\*4000 \+ k, 4200 \+ k and 4400 \+ k\*\*/.test(note) && /If its own return at iteration 149 is below 0\.935, start again/.test(note) && /The audit score never chooses/.test(note) && /The cutoff was chosen after seeing those 192 trainings/.test(note) && /one return does lie between them, 0\.937 \(NEAR draw 3508, a late fly: audit 0\.9419\)/.test(note) &&
        [...C.WORDS.Q1, ...C.WORDS.Q2, C.WORDS.Q3[0]].every((w) => note.includes(w)) && /\* Q1 FEWER 97, CANNOT 3, MORE 0\. Q2 MORE 88, CANNOT 12, LESS 0\. Q3 WORSE 97, CANNOT 2, BETTER 1\./.test(note) && /NOSTART under the rule loses 0 to 5 of 128 \(85\), and START none \(92\)/.test(note) && /NOSTART 1\.15 to 1\.45 \(85\), START 1\.55 to 2\.05 \(85\)/.test(note) && /NOSTART's mean above START's \(75\)/.test(note));
});

const base = (() => { const r = r23.find((x) => x.kind === "draw"); return { ...r, takeoff: true, near: true, recipe: { ...C.RECIPE } }; })();
const rec = (arm, s, [score, ret]) => ({ ...base, arm, s, score, history: base.history.map((h, i, H) => (i === H.length - 1 ? { ...h, ret } : h)) });
const LATE = Object.freeze([0.956, 0.951]), LOST = Object.freeze([0.3, 0.27]), EARLY = Object.freeze([0.92, 0.927]);
/** A record set: `tries(arm, k)` gives a draw's tries in order as [audit, own return]; both rechecks come with it. */
function planted(tries) { const out = C.ARMS.flatMap((arm) => C.KS.flatMap((k) => tries(arm, k).map((v, t) => rec(arm, C.seedOf(k, t), v)))); for (const arm of C.ARMS) out.push({ ...out.find((r) => r.arm === arm), kind: "recheck" }); return out; }

console.log("\n2. THE RULE");
section(() => {
    const f = (...v) => v.map((x, t) => rec("NOSTART", 4001 + 200 * t, x)), at = (T) => T.indexOf(C.keptOf(T));
    ok("!! a try is low below 0.935 on its own return at iteration 149, and not at it, whatever its audit score", C.isLow(rec("START", 4001, [0.99, 0.9349])) === true && C.isLow(rec("START", 4001, [0.1, 0.935])) === false && (() => { try { C.isLow({ history: [] }); return false; } catch { return true; } })());
    ok("!! THE FLY KEPT is the first try that is not low, though a later one has more; when all three are low the highest own return, the first on a tie; THE AUDIT SCORE NEVER CHOOSES", at(f(LATE)) === 0 && at(f(LOST, [0.94, 0.94])) === 1 && at(f([0.95, 0.94], [0.99, 0.96])) === 0 && at(f([0.99, 0.5], [0.1, 0.7], [0.99, 0.6])) === 1 && at(f([0.1, 0.5], [0.99, 0.5], [0.99, 0.4])) === 0 && at(f([0.99, 0.2], [0.98, 0.3], [0.1, 0.9])) === 2);
    const due = (L) => C.dueOf(L).map(([a, s]) => `${a} ${s}`), first = planted(() => [LATE]), some = planted((arm, k) => [arm === "NOSTART" && k <= 3 ? LOST : arm === "START" && k === 128 ? EARLY : LATE]);
    ok("!! WHAT IT ASKS FOR: with no record the 256 first tries of both arms and nothing else; with every first try fine, nothing; with a low one, that arm's next try of that draw", C.dueOf([]).length === 256 && C.dueOf([]).every(([, s]) => C.placeOf(s).t === 0) && new Set(due([])).size === 256 && due(first).length === 0 && J(due(some)) === J(["NOSTART 4201", "NOSTART 4202", "NOSTART 4203", "START 4328"]), J(due(some)));
    const two = planted((arm, k) => (arm === "NOSTART" && k === 1 ? [LOST, LOST] : arm === "NOSTART" && k === 2 ? [LOST, LATE] : [LATE])), three = planted((arm, k) => (arm === "START" && k === 5 ? [EARLY, EARLY, EARLY] : [LATE]));
    ok("!! ... two low tries ask for the third, a good second for no more, and after the third nothing is asked for however low; a hole among the first tries asks for itself and no more", J(due(two)) === J(["NOSTART 4401"]) && due(three).length === 0 && J(due(two.filter((r) => !(r.arm === "NOSTART" && r.s === 4001)))) === J(["NOSTART 4001"]));
});

console.log("\n3. THE ARMS (draw 900, 10 iterations: two are too few to tell a fly told the looming rate from one told the time to contact)");
section(() => {
    const mine = C.ARMS.map((a) => C.trainJob(a, OWN, TINY)), n34 = C.C34.ROUND.trainOne("NOSTART", OWN, TINY), g23 = C.C23.ROUND.trainOne("GF", OWN, TINY);
    ok("!! NOSTART IS ROUND 34's TRAINING AND START ROUND 23's, TO THE BIT: the same weights and scores; they are not each other", mine[0].weightsHash === n34.weightsHash && mine[0].score === n34.score && mine[1].weightsHash === g23.weightsHash && mine[1].score === g23.score && mine[0].weightsHash !== mine[1].weightsHash, mine.map((r) => r.weightsHash.slice(0, 8)).join(" "));
    ok("!! START alone begins at the reflex, and untrained scores what round 23's untrained fly does; a job is tagged with its arm, seed and scene; a record's fly flies again to its score", J(C.ARMS.map((a) => C.ROUND.policyOf(a, OWN) instanceof ReflexStart)) === J([false, true]) && C.ROUND.auditScore((o) => C.ROUND.policyOf("START", 1).act(o), AUD).score === C.C23.ROUND.auditScore((o) => C.C23.ROUND.policyOf("GF", 1).act(o), AUD).score &&
        mine.every((r, i) => r.arm === C.ARMS[i] && r.s === OWN && r.takeoff === true && r.near === true && J(r.recipe) === J(TINY) && C.ROUND.auditScore(C.flyOf(r)).score === r.score));
});

console.log("\n4. THE RECORDS (made here, against round 23's committed file)");
section(() => {
    const rd = (L) => C.reading(L, r23, r23sha), at = (f) => rd(planted(f)), W = C.WORDS, model = r23.find((r) => r.kind === "floors").model.score;
    const R = at((arm, k) => (arm === "NOSTART" ? (k <= 20 ? [LOST, LATE] : k === 21 ? [LOST, LOST, LOST] : [LATE]) : k <= 64 ? (k <= 32 ? (k <= 16 ? [EARLY, EARLY, EARLY] : [EARLY, EARLY, LATE]) : [EARLY, LATE]) : [LATE])), T = R.tests;
    ok("!! a set like the expected one: the rule loses 1 where one try lost 21, NOSTART late on 127 and START on 112: FEWER, MORE OFTEN, and WORSE than the model", R.checks.length === 0 && T.Q1.word === W.Q1[0] && T.Q1.xOnly === 0 && T.Q1.yOnly === 20 && T.Q1.both === 1 && T.Q2.word === W.Q2[0] && T.Q2.xOnly === 16 && T.Q2.yOnly === 1 && T.Q3.word === W.Q3[1] && T.Q3.below === 128 && T.Q3.ref === model, J([R.checks.slice(0, 2), T]));
    ok("!! ... and its table: the groups of each way, the cost in trainings a draw counted from the tries, the tries begun and low", J(C.WAYS.map((w) => C.GROUPS.map((g) => R.ways[w].groups[g]))) === J([[21, 0, 107], [1, 0, 127], [0, 64, 64], [0, 16, 112]]) && Math.abs(R.ways.AGAIN.cost - 150 / 128) < 1e-12 && Math.abs(R.ways.START.cost - 224 / 128) < 1e-12 && R.ways.ONE.cost === 1 && Math.abs(R.ways.ONE.mean - (107 * 0.956 + 21 * 0.3) / 128) < 1e-9 && R.ways.ONE.median === 0.956 && R.ways.AGAIN.least === 0.3 &&
        J(R.odd.NOSTART) === J({ keptNotLate: 0, thrownLate: 0, noneReached: 1, tries: [128, 21, 1], low: [21, 1, 1] }) && J(R.odd.START) === J({ keptNotLate: 0, thrownLate: 0, noneReached: 16, tries: [128, 64, 32], low: [64, 32, 16] }), J([R.ways, R.odd]));
    const less = (n) => at((arm, k) => (arm === "NOSTART" && k <= n ? [LOST, LATE] : [LATE])).tests.Q1, more = at((arm, k) => (arm === "NOSTART" && k <= 8 ? [[0.95, 0.9], [0.3, 0.95]] : [LATE]));
    ok("!! Q1 AT 0.01: 7 draws to none is not told and 8 is; a rule that keeps lost flies where the first try was fine loses MORE", less(7).word === W.Q1[2] && less(7).p > 0.01 && less(8).word === W.Q1[0] && more.tests.Q1.word === W.Q1[1] && more.tests.Q1.xOnly === 8 && more.odd.NOSTART.keptNotLate === 8 && more.odd.NOSTART.thrownLate === 8, J([less(7).p, less(8).p]));
    const q2 = (n, arm) => at((a, k) => (a === arm && k <= n ? [EARLY, EARLY, EARLY] : [LATE])).tests.Q2;
    ok("!! Q2 AT 0.01, on the LATE flies of the rule's own flies: START short on 7 is not told and on 8 is; NOSTART short on 8 is LESS OFTEN; an EARLY fly is not a LOST one", q2(7, "START").word === W.Q2[2] && q2(8, "START").word === W.Q2[0] && q2(8, "NOSTART").word === W.Q2[1] && [[EARLY, EARLY, EARLY], [EARLY, LATE]].every((v) => { const t = at((a, k) => (a === "NOSTART" && k <= 40 ? v : [LATE])).tests.Q1; return t.word === W.Q1[2] && t.xOnly === 0 && t.yOnly === 0; }));
    const q3 = (n) => at((a, k) => (a === "NOSTART" ? [...(k <= 40 ? [LOST] : []), [k <= n ? 0.96 : 0.957, 0.951]] : [LATE])).tests.Q3;
    ok("!! Q3 against the model's committed floor, on NOSTART's kept flies and not its first tries (40 of them lost): 80 above and 48 below is BETTER, 78 and 50 is not told, 48 above is WORSE; START's flies do not enter it", q3(80).word === W.Q3[0] && q3(78).word === W.Q3[2] && q3(48).word === W.Q3[1] && at((a) => [a === "START" ? [0.99, 0.99] : LATE]).tests.Q3.word === W.Q3[1], J([q3(80).p, q3(78).p]));
    const good = planted((arm, k) => (k <= 30 ? [LOST, LATE] : [LATE])), on = (arm, s, f) => good.map((r) => (r.kind === "draw" && r.arm === arm && r.s === s ? f(r) : r)), drop = (arm, s) => good.filter((r) => !(r.kind === "draw" && r.arm === arm && r.s === s));
    const broke = [["a first try missing", drop("START", 4040)], ["A SECOND TRY THE RULE ASKS FOR MISSING", drop("NOSTART", 4205)], ["A SECOND TRY IT DOES NOT ASK FOR", [...good, rec("NOSTART", 4240, LATE)]], ["A THIRD TRY AFTER A GOOD SECOND", [...good, rec("START", 4405, LATE)]], ["a second try low and no third", on("START", 4206, () => rec("START", 4206, EARLY))],
        ["a try twice", [...good, good[5]]], ["round 24's recipe", on("START", 4050, (r) => ({ ...r, recipe: { ...r.recipe, iters: 300 } }))], ["another scene", on("NOSTART", 4051, (r) => ({ ...r, near: undefined }))], ["a walking-scene record", on("NOSTART", 4052, (r) => ({ ...r, takeoff: undefined }))], ["round 23's arm", on("START", 4053, (r) => ({ ...r, arm: "GF" }))],
        ["a seed not registered", [...good, rec("START", 4129, LATE)]], ["weights not their hash", on("START", 4054, (r) => ({ ...r, weightsHash: "x" }))], ["a score not a share", on("NOSTART", 4055, (r) => ({ ...r, score: 1.2 }))], ["a short history", on("NOSTART", 4056, (r) => ({ ...r, history: r.history.slice(0, -1) }))], ["another wiring", on("START", 4057, (r) => ({ ...r, edges: r.edges + 1 }))],
        ["a recheck another", good.map((r) => (r.kind === "recheck" && r.arm === "START" ? { ...r, score: 0.1 } : r))], ["a recheck missing", good.filter((r) => !(r.kind === "recheck" && r.arm === "NOSTART"))], ["a recheck of another try", good.map((r) => (r.kind === "recheck" && r.arm === "NOSTART" ? { ...r, s: 4002 } : r))], ["a recheck of no arm", [...good, { ...good.at(-1), arm: "GF" }]], ["a record of no kind", [...good, { kind: "floors" }]]];
    const Q = broke.map(([n, L]) => [n, rd(L)]);
    ok(`!! checkRecords passes the planted good set, and each of ${broke.length} broken sets is refused with nothing weighed`, C.checkRecords(good, r23, r23sha).length === 0 && Q.every(([, x]) => x.checks.length > 0 && x.ways === null && x.tests === null), J(Q.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    ok("!! ... and the tries are named: the one missing that the rule asks for, and the one there that it does not", Q[1][1].checks.some((c) => /NOSTART try 4205 is not there, and the rule asks for it/.test(c)) && Q[2][1].checks.some((c) => /NOSTART try 4240 is there, and the rule does not ask for it/.test(c)) && Q[3][1].checks.some((c) => /START try 4405 is there/.test(c)) && Q[4][1].checks.some((c) => /START try 4406 is not there/.test(c)));
    ok("!! another round 23 file is refused before anything", C.reading(good, r23, "0").checks.length === 1 && C.reading(good, r23.slice(1), r23sha).checks.length > 0);
    const L = C.readingLines(R);
    ok("readingLines prints the checks, a line a way, each question with its word, and each arm's tries; a failed check is the first line", L.length === 14 && [7, 9, 11].every((i, q) => L[i] === "  " + Object.values(T)[q].word) && L[2].startsWith("ONE ") && L[3].startsWith("NOSTART ") && L[5].startsWith("START ") && /tries begun 128, 64, 32, of them low 64, 32, 16; 16 draws with no try at 0\.935/.test(L[13]) && /^A CHECK FAILED/.test(C.readingLines(Q[0][1])[0]), J(L));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S, recheck ARM -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) && J(C.parseArgs(["job", "START", "4420"])) === J({ cmd: "job", arm: "START", s: 4420 }) && J(C.parseArgs(["recheck", "NOSTART"])) === J({ cmd: "recheck", arm: "NOSTART" }) &&
        [["job", "START", "4000"], ["job", "START", "4129"], ["job", "GF", "4001"], ["job", "4001"], ["recheck"], ["recheck", "GF"], ["floors"], ["bogus"], []].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeAgain.mjs"), run = c.slice(c.indexOf("const t0 = Date.now()")), logs = [...run.matchAll(/console\.(?:log|error)\(`([^`]*)`\)/g)].map((x) => x[1]), said = logs.flatMap((x) => [...x.matchAll(/\$\{([^}]*)\}/g)].map((y) => y[1]));
    ok("!! the command is this round's: what the rule asks for, asked again after each batch until nothing is, try 4001 of each arm a second time, round 23's file read with its hash", /import \* as FP from "\.\/flyEscapeAgain\.mjs"/.test(c) && /FP\.trainJob\(args\.arm, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\(args\.arm, FP\.SEEDS\[0\]\), kind: "recheck" \}/.test(c) && /\.\.\.FP\.dueOf\(have\)\.map\(\(\[arm, s\]\) => \["job", arm, String\(s\)\]\)/.test(c) &&
        /for \(let todo = todoOf\(\); todo\.length && !failed; todo = todoOf\(\)\)/.test(c) && /const have = linesOf\(\)/.test(c) && /path\.join\(ENG, FP\.C23\.RESULTS\)/.test(c) && !/flyEscapeLateJump/.test(c));
    ok("!! AND PRINTS NO SCORE, RETURN OR DRAW WHILE IT RUNS", (run.match(/console\./g) || []).length === 4 && logs.length === 4 && J(said) === J(["todo.length", "args.jobs", "++done", "((Date.now() - t) / 60000).toFixed(1)", "failed.message", "((Date.now() - t0) / 60000).toFixed(1)", "FP.RESULTS"]) && !/argv\.join/.test(c) && /no score, return or draw is printed/.test(run), J(said));
    const me = src("tools/ship/flyEscapeAgain-selfcheck.mjs"), pre = me.split("// ==" + "= THE VERDICT")[0].replace(/\/\/.*$/gm, ""), calls = [...pre.matchAll(/(?:trainJob|trainOne)\(([^)]*)\)/g)].map((m) => m[1]).filter((x) => !/^args|\\/.test(x));
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH TEN ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length === 3 && calls.every((x) => /OWN, TINY/.test(x)) && !/path\.join\(ENG, C\.RESULTS\)/.test(pre) && !/import[^;]*child_process/.test(me), J(calls));
});

console.log(`\nflyEscapeAgain-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails ? 1 : 0);
