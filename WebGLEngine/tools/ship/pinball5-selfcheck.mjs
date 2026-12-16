// WebGLEngine/tools/ship/pinball5-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE OF PINBALL ROUND 5 (brain/PINBALL5_WIP.md): can a brain trained for time alone keep the ball alive longer than the script? It checks the round's numbers and balls, the environment
// (round 4's table, the plunger fixed at 0.5, the two returns), a training of a few iterations, the tests on records it plants itself, and the command. It trains nothing at the round's
// recipe and reads no record of the round's above the verdict's marker.
//
// SABOTAGES (each run, then restored by hash; reds in brackets):
//   Y1 the plunger set by the brain [2] | Y2 TIME's return pays for points [3] | Y3 round 2's battery [4] | Y4 round 4's audit balls [8] | Y5 the champion is the last best on a tie [1] |
//   Y6 Q1 against NONE [4] | Y7 Q2 on points [1] | Y8 alpha 0.05 [2] | Y9 the recheck's return unchecked [2] | Y10 the launch unchecked [2] | Y11 the command trains without the baseline
//   [0 at first: the gate matched the refusal's words, which the sabotage left; it now matches the guard itself; 1] | Y12 the command's recheck on brain 2 [1] | Y13 an expectation moved [1] |
//   Y14 the validation balls are the audit balls [2] | Y15 the environment on round 2's walls [0 at first: the one ball compared never reached the gap; a check that the environment's ball is
//   on round 4's walls added; 1] | Y16 the gate reads the baseline before the marker [1]. All 16 red, two after a fix.
//   THE VERDICT (section 6, after the read): V1 the results file's sha changed [1] | V2 a pinned reading line changed [1] | V3 Q1's word taken as LONGER [1] | V4 the replay on TIME's
//   return for both champions [0: the group only sets the return, which the replay strips, so it changes nothing the check guards; replaced by V4b] | V4b the replay on the next ball [1] |
//   V5 the replay with brain 2's weights [1] | V6 an expectation said wrongly in the note [1] | V7 the run's no-restart dropped from the note [1] | V8 the row left TAKEN [1] |
//   V9 a training after the marker [1] | V10 the ties-dropped p dropped from the note [1] | V11 Q2's counts said wrongly [1]. Eleven red; V4 could not bite and is said so.
"use strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./pinball5.mjs";
import * as P1 from "./pinball.mjs";
import * as P2 from "./pinball2.mjs";
import * as P3 from "./pinball3.mjs";
import * as P4 from "./pinball4.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";
import { playBall3, WALLS3 } from "../../brain/pinball/pinballTable3.mjs";
import { scripted } from "../../brain/pinball/pinballPlayers.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 1, batteryEps: 2 });
const netWeights = (seed) => Array.from(new FlightPolicy({ hidden: C.RECIPE.hidden, obsDim: 6, actDim: 3, seed }).getParams());
console.log("pinball5-selfcheck -- pinball round 5 (training for time alone): the numbers, the environment, a training, the tests, the command\n");

console.log("1. THE ROUND'S NUMBERS AND BALLS");
section(() => {
    ok("!! two groups, TIME and MIX, trainer seeds 1 to 8 each; round 2's recipe with its battery from 730000", J(C.GROUPS) === J(["TIME", "MIX"]) && J(C.BRAIN_SEEDS) === J([1, 2, 3, 4, 5, 6, 7, 8]) &&
        J({ ...C.RECIPE, batteryBase: P2.RECIPE.batteryBase }) === J(P2.RECIPE) && C.RECIPE.batteryBase === 730000 && C.RECIPE.iters === 100 && C.RECIPE.pop === 48);
    ok("!! validation balls 830001-830100, audit balls 950001-950600, the plunger 0.5, alpha 0.01, the files", J(C.VALID) === J(Array.from({ length: 100 }, (_, k) => 830001 + k)) && J(C.AUDIT) === J(Array.from({ length: 600 }, (_, k) => 950001 + k)) &&
        C.STRENGTH === 0.5 && C.ALPHA === 0.01 && C.BASELINE === "brain/pinball5Baseline.json" && C.RESULTS === "brain/pinball5Round.jsonl");
    const train = []; for (let it = 0; it < C.RECIPE.iters; it++) for (let k = 0; k < C.RECIPE.trainEps; k++) train.push(5000 + 104729 * (it + 1) + 17 * k);
    const battery = Array.from({ length: C.RECIPE.batteryEps }, (_, k) => C.RECIPE.batteryBase + 17 * k);
    const earlier = new Set([...P1.VALID, ...P1.AUDIT, ...P2.VALID, ...P2.AUDIT, ...P3.BALLS, ...P4.BALLS, ...Array.from({ length: 24 }, (_, k) => P1.RECIPE.batteryBase + 17 * k), ...Array.from({ length: 24 }, (_, k) => P2.RECIPE.batteryBase + 17 * k)]);
    const own = new Set([...train, ...battery, ...C.VALID]);
    ok("!! NO AUDIT BALL IS A TRAINING, BATTERY OR VALIDATION BALL OF THIS ROUND, NOR ANY BALL OF ROUNDS 1 TO 4; no validation ball is a training or battery ball", C.AUDIT.every((s) => !own.has(s) && !earlier.has(s)) && C.VALID.every((s) => !train.includes(s) && !battery.includes(s)) && earlier.size >= 1400,
        `${earlier.size} earlier balls`);
    ok("!! the words, two of them", J(C.WORDS.Q1) === J(["THE TIME-TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT", "THE TIME-TRAINED BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT", "THE TIME-TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME"]) &&
        J(C.WORDS.Q2) === J(["TRAINING FOR TIME ALONE KEEPS THE BALL ALIVE LONGER THAN TRAINING FOR TIME AND POINTS", "TRAINING FOR TIME ALONE KEEPS THE BALL ALIVE SHORTER THAN TRAINING FOR TIME AND POINTS", "TRAINING FOR TIME ALONE CANNOT BE TOLD APART FROM TRAINING FOR TIME AND POINTS ON TIME"]) && Object.keys(C.WORDS).length === 2);
    const note = src("brain/PINBALL5_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the table, the fixed plunger, both groups and their returns, the seeds, the champions, both tests, the expectations, the files",
        /Round 4's table \(`brain\/pinball\/pinballTable3\.mjs`\), unchanged/.test(note) && /\*\*The plunger is fixed at SCRIPTED's 0\.5 for every player and every ball\*\*/.test(note) && /\*\*Return = seconds of play only\.\*\*/.test(note) &&
        /round 2's return, seconds of play plus points \/ 500/.test(note) && /battery seed \*\*730000\*\*/.test(note) && /seeds \*\*830001 to 830100\*\*/.test(note) && /seeds \*\*950001 to 950600\*\* \(600\)/.test(note) &&
        /Q1: LONGER 30, CANNOT 50, SHORTER 20\./.test(note) && /Q2: LONGER 25, CANNOT 65, SHORTER 10\./.test(note) && C.WORDS.Q1.concat(C.WORDS.Q2).every((w) => note.includes("`" + w + "`")) && note.includes(C.RESULTS));
});

console.log("\n2. THE ENVIRONMENT");
section(() => {
    ok("!! the table is round 4's (the records are bound to round 4's hash)", C.simHash === P4.simHash && C.simHash() === P4.simHash());
    const play = (group, act, seed) => { const e = C.makeEnv(group)({ maxSteps: C.RECIPE.maxSteps }); e.reset(seed); let r = null, sum = 0, t = 0; for (; t < e.maxSteps; t++) { r = e.step(act(t)); sum += r.reward; if (r.done) break; } return { r, sum, ret: e.ret, first: e.firstStrength }; };
    const alt = (third) => (t) => [t % 7 < 3 ? 1 : -1, t % 5 < 2 ? 1 : -1, third];
    const lo = play("TIME", alt(-1), 950003), hi = play("TIME", alt(1), 950003);
    ok("!! THE PLUNGER IS FIXED: a brain asking for 0 or for full strength plays the same ball, launched at 0.5", lo.r.info.seconds === hi.r.info.seconds && lo.r.info.points === hi.r.info.points && lo.first === 0.5 && hi.first === 0.5, J([lo.r.info.seconds, lo.r.info.points]));
    const mix = play("MIX", alt(-1), 950003);
    ok("!! TIME's return is the seconds of play alone; MIX's is the seconds plus points / 500; the ball is the same", Math.abs(lo.ret - lo.r.info.seconds) < 1e-9 && Math.abs(mix.ret - (mix.r.info.seconds + mix.r.info.points / 500)) < 1e-9 &&
        mix.r.info.seconds === lo.r.info.seconds && mix.r.info.points > 0, J([lo.ret, mix.ret, mix.r.info.points]));
    const e5 = C.makeEnv("TIME")({ maxSteps: C.RECIPE.maxSteps }); e5.reset(950003); e5.step([0, 0, 0]);
    ok("!! the environment's ball is on round 4's walls (the lane's inner wall carried below the drain)", e5.sim.walls === WALLS3);
    let refused = false; try { new C.PinballEnv5({ reward: "points" }); } catch { refused = true; }
    ok("!! a return other than time or mix is refused, and so is a group other than TIME or MIX", refused && (() => { try { C.makeEnv("BOTH"); return false; } catch { return true; } })());
    const w = netWeights(5), b = C.brainBall(w, 950010, "TIME"), m = P4.playMix(950010, "B", 0.5, w);
    ok("!! a brain on this environment plays the ball round 4 played for that brain at 0.5 (playMix B), to the bit", b.seconds === m.seconds && b.points === m.points && b.end === m.end && b.launches === m.launches && b.strength === 0.5, J([b.seconds, m.seconds]));
    const bl = C.baseline(), sc = playBall3(950001, 0.5, scripted);
    ok("!! the baseline is SCRIPTED, NONE and RANDOM on every audit ball at 0.5 on round 4's table", bl.simHash === P4.simHash() && bl.strength === 0.5 && ["SCRIPTED", "NONE", "RANDOM"].every((p) => J(bl.players[p].map((x) => x.s)) === J(C.AUDIT)) &&
        bl.players.SCRIPTED[0].seconds === sc.seconds && bl.players.SCRIPTED[0].points === sc.points && C.checkRecords([], bl).every((x) => !/baseline/.test(x)));
});

console.log("\n3. A TRAINING (a few iterations)");
section(() => {
    const a = C.trainBrain("TIME", 1, TINY), b = C.trainBrain("TIME", 1, TINY), m = C.trainBrain("MIX", 1, TINY);
    ok("!! a training is the same twice, and is played on the validation balls with its group's return", a.weightsHash === b.weightsHash && a.validReturn === b.validReturn && J(a.valid.map((v) => v.s)) === J(C.VALID) && a.reward === "time" && m.reward === "mix" &&
        Math.abs(a.validReturn - a.valid.reduce((x, v) => x + v.seconds, 0) / 100) < 1e-6 && Math.abs(m.validReturn - m.valid.reduce((x, v) => x + v.seconds + v.points / 500, 0) / 100) < 1e-6);
    ok("!! TIME and MIX from the same trainer seed differ only by the return, and the return moves the training", a.weightsHash !== m.weightsHash, J([a.weightsHash.slice(0, 8), m.weightsHash.slice(0, 8)]));
});

console.log("\n4. THE TESTS (records planted here)");
const HASH = "h".repeat(64);
const ball = (s, seconds, points) => ({ s, seconds, points, end: seconds >= 60 ? "time" : "drain", launches: 1, strength: 0.5 });
const baseWith = (sec) => ({ kind: "baseline", simHash: HASH, strength: 0.5, players: Object.fromEntries(["SCRIPTED", "NONE", "RANDOM"].map((p) => [p, C.AUDIT.map((s) => ball(s, p === "SCRIPTED" ? sec(s) : 5, 100))])) });
function planted(timeSec, mixSec, valid = (g, s) => s) {
    const out = [];
    for (const g of C.GROUPS) for (const s of C.BRAIN_SEEDS) { const w = netWeights(100 * (g === "TIME" ? 1 : 2) + s);
        out.push({ kind: "brain", group: g, seed: s, reward: C.rewardOf(g), recipe: { ...C.RECIPE }, simHash: HASH, weights: w, weightsHash: C.hashWeights(w), history: [], validReturn: valid(g, s), valid: C.VALID.map((v) => ({ s: v, seconds: 1, points: 0 })) }); }
    for (const g of C.GROUPS) out.push({ ...out.find((r) => r.group === g && r.seed === 1), kind: "recheck" });
    for (const g of C.GROUPS) { const ch = C.champion(out.filter((r) => r.kind === "brain"), g); out.push({ kind: "audit", group: g, seed: ch.seed, weightsHash: ch.weightsHash, balls: C.AUDIT.map((s) => ball(s, (g === "TIME" ? timeSec : mixSec)(s), 200)) }); }
    return out;
}
const firstK = (n) => (s) => s < 950001 + n;
section(() => {
    const B = baseWith(() => 30);
    const longer = C.reading(planted((s) => (firstK(330)(s) ? 31 : 29), () => 30), B, HASH);
    ok("!! TIME above SCRIPTED on 330 balls, below on 270, is not told at 0.01 (p 0.016): CANNOT", longer.checks.length === 0 && longer.tests.Q1.above === 330 && longer.tests.Q1.below === 270 && longer.tests.Q1.word === C.WORDS.Q1[2], J(longer.checks.slice(0, 2)));
    const at = (k) => C.reading(planted((s) => (firstK(k)(s) ? 31 : 29), () => 30), B, HASH).tests.Q1, lo = (k) => C.reading(planted((s) => (firstK(k)(s) ? 29 : 31), () => 30), B, HASH).tests.Q1;
    ok("!! Q1 at 0.01 both ways: 333 to 267 is told (LONGER, and SHORTER the other way); 332 to 268 is not", at(333).word === C.WORDS.Q1[0] && at(333).p <= 0.01 && at(332).word === C.WORDS.Q1[2] && at(332).p > 0.01 &&
        lo(333).word === C.WORDS.Q1[1] && lo(332).word === C.WORDS.Q1[2], J([at(333).p, at(332).p]));
    const tie = C.reading(planted((s) => (firstK(400)(s) ? 30 : 31), () => 30), B, HASH).tests.Q1;
    ok("!! a tie is not a ball above: 200 above, 400 equal, none below", tie.above === 200 && tie.ties === 400 && tie.below === 0);
    const q2 = C.reading(planted(() => 31, (s) => (firstK(400)(s) ? 30 : 32)), B, HASH).tests.Q2;
    ok("!! Q2 is TIME against MIX on seconds, not against SCRIPTED: 400 above, 200 below is LONGER", q2.above === 400 && q2.below === 200 && q2.word === C.WORDS.Q2[0]);
    const ch = C.reading(planted(() => 31, () => 30, (g, s) => (g === "TIME" ? (s === 5 ? 9 : 1) : (s === 3 || s === 6 ? 7 : 1))), B, HASH);
    ok("!! each champion is its group's best validation return, the first on a tie", ch.champs.TIME === 5 && ch.champs.MIX === 3);
    const d = longer.described;
    ok("described: points and MIX against SCRIPTED", d.timePoints.above === 600 && d.mixPoints.above === 600 && d.mixSeconds.ties === 600 && d.timeVsMixPoints.ties === 600);
    const L = C.readingLines(longer);
    ok("readingLines prints the checks, both groups' validation, five players, both tests with their words, the no-correction line, the described line", L.length === 1 + 2 + 1 + 5 + 4 + 1 + 1 &&
        /^Q1 \(seconds of play, TIME against SCRIPTED, the same ball\): 330 above, 270 below, 0 equal; /.test(L[9]) && L[13] === `  (${C.NO_CORRECTION})` && /^described: on points, /.test(L[14]), J(L.slice(9, 15)));
    // broken record sets
    const G = () => planted(() => 31, () => 30), X = (f) => { const x = G(); f(x); return x; };
    const broke = [
        ["a TIME brain missing", X((x) => x.splice(2, 1))],
        ["a MIX brain twice", X((x) => x.splice(9, 0, { ...x[9] }))],
        ["a brain trained with another recipe", X((x) => { x[3] = { ...x[3], recipe: { ...P2.RECIPE } }; })],
        ["a TIME brain with the mix return", X((x) => { x[4] = { ...x[4], reward: "mix" }; })],
        ["a brain on another table", X((x) => { x[5] = { ...x[5], simHash: "x" }; })],
        ["weights not matching their hash", X((x) => { x[6] = { ...x[6], weightsHash: "0" }; })],
        ["validation on other balls", X((x) => { x[7] = { ...x[7], valid: x[7].valid.slice(1) }; })],
        ["a recheck that differs", X((x) => { const i = x.findIndex((r) => r.kind === "recheck"); x[i] = { ...x[i], validReturn: 99 }; })],
        ["no MIX recheck", X((x) => { x.splice(x.findIndex((r) => r.kind === "recheck" && r.group === "MIX"), 1); })],
        ["the audit by a brain that is not the champion", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], seed: x[i].seed === 1 ? 2 : 1 }; })],
        ["an audit ball missing", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.slice(1) }; })],
        ["an audit ball launched at full strength", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.map((b, j) => (j === 4 ? { ...b, strength: 1 } : b)) }; })],
        ["a record of no registered kind", X((x) => x.push({ kind: "header" }))],
    ];
    ok("!! checkRecords: nothing on the planted good set, something on every broken one and on a baseline of another table", C.checkRecords(G(), B, HASH).length === 0 && broke.every(([, L2]) => C.checkRecords(L2, B, HASH).length > 0) &&
        C.checkRecords(G(), { ...B, simHash: "y" }, HASH).length > 0 && C.checkRecords(G(), { ...B, players: { ...B.players, NONE: [] } }, HASH).length > 0, J(broke.filter(([, L2]) => !C.checkRecords(L2, B, HASH).length).map(([n]) => n)));
    const R = broke.map(([n, L2]) => [n, C.reading(L2, B, HASH)]);
    ok("!! each of 13 broken record sets is refused, and nothing is weighed; a failed check is said first", broke.length === 13 && R.every(([, x]) => x.checks.length > 0 && x.tests === null) && C.readingLines(R[0][1])[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: baseline, run (with --jobs N), read, brain G S, recheck G, audit G -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["brain", "MIX", "8"])) === J({ cmd: "brain", group: "MIX", seed: 8 }) &&
        J(C.parseArgs(["audit", "TIME"])) === J({ cmd: "audit", group: "TIME" }) && [["brain", "TIME", "9"], ["brain", "BOTH", "1"], ["recheck"], ["audit"], ["bogus"], [], ["read", "x"], ["brain", "TIME", "01"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takePinball5.mjs");
    ok("!! the command is this round's: the baseline refused twice and needed before training, every brain of both groups once, brain 1 of each again, each champion's audit after, no score printed",
        /import \* as P from "\.\/pinball5\.mjs"/.test(c) && /is there already: the bar is recorded once/.test(c) && /if \(!fs\.existsSync\(BASE\)\) \{ console\.error\(`\$\{P\.BASELINE\} is not there: the bar is recorded and committed before any training/.test(c) &&
        /for \(const g of P\.GROUPS\) for \(const s of P\.BRAIN_SEEDS\) if \(!have\.some/.test(c) && /\{ \.\.\.P\.trainBrain\(args\.group, P\.BRAIN_SEEDS\[0\]\), kind: "recheck" \}/.test(c) &&
        /P\.auditOf\(P\.champion\(brains, args\.group\)\)/.test(c) && /no score is printed/.test(c) && !/pinball[1-4]\.mjs/.test(c));
    const me = src("tools/ship/pinball5-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/C\.trainBrain\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! THIS GATE TRAINS ONLY WITH A RECIPE OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length === 3 && calls.every((x) => /, TINY$/.test(x)) && !/path\.join\(ENG, C\.(RESULTS|BASELINE)\)/.test(me) && !new RegExp("child" + "_process").test(me), J(calls));
});

// === THE VERDICT (brain/PINBALL5_WIP.md section 8): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 62b009381 before it was read, and is read here from the file; both champions' 1200 audit balls played again, about a minute)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), base = JSON.parse(src(C.BASELINE)), R = C.reading(lines, base);
    ok("!! the results file is the one the run wrote: 20 records, sha256 ebfc69d5e1325c7a...", lines.length === 20 && createHash("sha256").update(bytes).digest("hex") === "ebfc69d5e1325c7aa5473ac946cf5dd5e187d03ce5e09247e59348667ef9e13a");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 8 brains of each group once with the recipe and its return on round 4's table, brain 1 of each the same twice, each champion the one the records choose, every audit ball once for every player, every launch at 0.5",
        "TIME validation mean return by brain: 1 44.57, 2 42.75, 3 39.03, 4 37.94, 5 37.14, 6 40.60, 7 41.01, 8 35.89; the champion is brain 1",
        "MIX validation mean return by brain: 1 45.11, 2 43.64, 3 38.94, 4 42.75, 5 41.82, 6 45.28, 7 39.60, 8 41.77; the champion is brain 6",
        "player     mean s  median s  mean pts  median pts  alive at 60 s  mean launches",
        "TIME        42.29     52.16      1701        1800            274          1.478",
        "MIX         40.19     46.93      1698        1900            244          1.400",
        "SCRIPTED    42.42     53.52      1001         900            277          1.347",
        "NONE         6.25      5.75       187         100              0          1.015",
        "RANDOM      24.70     19.40       936         800             54          1.252",
        "Q1 (seconds of play, TIME against SCRIPTED, the same ball): 218 above, 240 below, 142 equal; exact two-sided p 1.000e+0",
        "  THE TIME-TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME",
        "Q2 (seconds of play, TIME against MIX, the same ball): 255 above, 216 below, 129 equal; exact two-sided p 1.000e+0",
        "  TRAINING FOR TIME ALONE CANNOT BE TOLD APART FROM TRAINING FOR TIME AND POINTS ON TIME",
        "  (two tests at alpha 0.01 each, no correction across them)",
        "described: on points, TIME against SCRIPTED 418 above, 152 below, 30 equal; MIX against SCRIPTED 418 above, 145 below, 37 equal; TIME against MIX 278 above, 287 below, 35 equal; on seconds, MIX against SCRIPTED 213 above, 253 below, 134 equal"]), J(C.readingLines(R).slice(0, 3)));
    ok("!! *** Q1 THE TIME-TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME (218 to 240, 142 equal) ***", R.tests.Q1.word === C.WORDS.Q1[2] && R.tests.Q1.above === 218 && R.tests.Q1.below === 240 && R.tests.Q1.ties === 142);
    ok("!! *** Q2 TRAINING FOR TIME ALONE CANNOT BE TOLD APART FROM TRAINING FOR TIME AND POINTS ON TIME (255 to 216, 129 equal) ***", R.tests.Q2.word === C.WORDS.Q2[2] && R.tests.Q2.above === 255 && R.tests.Q2.below === 216 && R.tests.Q2.ties === 129);
    const diff = [];
    for (const g of C.GROUPS) {
        const a = lines.find((r) => r.kind === "audit" && r.group === g), b = lines.find((r) => r.kind === "brain" && r.group === g && r.seed === a.seed);
        for (const rec of a.balls) { const { ret, ...again } = C.brainBall(b.weights, rec.s, g); if (J(again) !== J(rec)) diff.push([g, rec.s]); }
        if (a.balls.length !== 600) diff.push([g, "count", a.balls.length]);
    }
    ok("!! PLAYED AGAIN AFTER THE READING: both champions (TIME brain 1, MIX brain 6) on all 600 audit balls give their records to the bit", diff.length === 0 && C.champion(lines.filter((r) => r.kind === "brain"), "TIME").seed === 1 && C.champion(lines.filter((r) => r.kind === "brain"), "MIX").seed === 6, J(diff.slice(0, 3)));
    const note = src("brain/PINBALL5_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 8. The result"));
    ok("the registration's RESULT SECTION (section 8) carries both words, the commit, the run said plainly, the after-seeing part, every expectation against what came",
        /## 8\. The result/.test(note) && res.includes(`\`${R.tests.Q1.word}\``) && res.includes(`\`${R.tests.Q2.word}\``) && /62b009381/.test(res) && /in one run of 216\.0 minutes, with no restart/.test(res) &&
        /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) && /Q1 LONGER \(30\): \*\*did not come\*\*/.test(res) && /Q1 CANNOT \(50\): \*\*came\*\*/.test(res) && /Q1 SHORTER \(20\): \*\*did not come\*\*/.test(res) &&
        /Q2 LONGER \(25\): \*\*did not come\*\*/.test(res) && /Q2 CANNOT \(65\): \*\*came\*\*/.test(res) && /Q2 SHORTER \(10\): \*\*did not come\*\*/.test(res) && /p 0\.33/.test(res) && /p 0\.080/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "swek-brains-play-pinball"')[1].split("},")[0];
    ok("the backlog row says round 5 is DONE, names section 8 and both words", /ROUND 5 DONE -- read 2026-12-16 \(brain\/PINBALL5_WIP\.md section 8, results 62b009381\): THE TIME-TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME .* and TRAINING FOR TIME ALONE CANNOT BE TOLD APART FROM TRAINING FOR TIME AND POINTS ON TIME/.test(row) && !/ROUND 5 TAKEN/.test(row));
    const post = src("tools/ship/pinball5-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing and starts no process: it plays the champions' audit balls again", !/trainBrain\(|auditOf\(/.test(post) && (post.match(/C\.brainBall\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\npinball5-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
