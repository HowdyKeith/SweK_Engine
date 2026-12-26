// WebGLEngine/tools/ship/flyEscapeLateJump-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeLateJump-selfcheck.mjs      (about half a minute; IT NEVER RUNS THE ROUND -- before the verdict it trains only on draw 900 with recipes of a few iterations and reads no record of the round's)
//
// THE GATE OF ESCAPE ROUND 34 OF THIS SERIES (registered in brain/FLY_ESCAPE_LATE_JUMP_WIP.md before tools/ship/flyEscapeLateJump.mjs and tools/ship/takeFlyEscapeLateJump.mjs existed): round 23's
// real escape circuit trained without its reflex start, told the time to contact, and both.
//
//   1  THE ROUND'S NUMBERS   the draws fresh, round 23's recipe, scene and file, the words, the groups, the registration says the same
//   2  THE TIME TO CONTACT   the scene's last number: its formula, its noise draw shared, nothing before it moved, refused unless true
//   3  THE ARMS              which cells are told what, which arms start at the reflex, and round 23's own training to the bit when both are as round 23's
//   4  THE RECORDS           made here on round 23's committed file: S and M BETTER, WORSE, CANNOT; broken sets refused
//   5  THE COMMAND           it is this round's; no training of its draws, no read of its records
//   6  THE VERDICT           the committed records, their words, what was read after seeing, the note and the backlog row
// SABOTAGE LOG (2026-12-23, before any training of the round's draws; each in a private copy of the tree, restored by hash, this gate alone; rows red): J1 round 33's draws 4 | J2 the new number's gain 1 2 |
//   J3 it without the noise 1 | J4 a noise draw of its own 4 | J5 over the last size 1 | J6 the option takes anything 1 | J7 a round drops the option 2 | J8 the size cells told it too 1 | J9 the LC4 cells
//   keep the looming rate 2 | J10 NOSTART starts at the reflex 2 | J11 NEAR without its start 3 | J12 BOTH told the looming rate 2 | J13 the start one weight short 1 | J14 S the other way 2 | J15 M against
//   the reflex 2 | J16 alpha 0.05 2 | J17 the scene's tag unchecked 2 | J18 the recheck unchecked 2 | J19 rechecks not counted 2 | J20 round 23's file unchecked 1 | J21 the groups cut at 0.95 2 | J22 one arm
//   read for all 2 | J23 the command's recheck another draw 1 | J24 the command skips an arm 1 | J25 an expectation moved 1 | J26 the correction taken out 1 | J27 the flights in the plain scene 1.
//   TWO WENT 0 RED AT FIRST: J7 (a round whose scene never gave the number would have trained flies told nothing, and every row passed) and J27 (nothing flew the described flights). The row on the round's own
//   scene and the row on flownOf were added for them, and both are red now.
// SABOTAGE LOG OF THE VERDICT (2026-12-23, section 6; the same way): V1 a record's hash changed 3 (the file, the reading, and the section stops) | V2 S2's word made BETTER in the note 1 | V3 the note without
//   its line on the mean 1 | V4 an expectation turned 1 | V5 the restart unsaid 1 | V6 a number of the table moved 1 | V7 the telling return moved 1 | V8 a lost draw left out 1 | V9 round 33's note without the
//   addition 1 | V10 the row open again 1 | V11 the row without the caveat 1 | V12 the described flights in the plain scene 3 | V13 S against 47 of round 23's flies 3 | V14 a training after the marker 1 |
//   V15 every fly flown as NOSTART 5 | V16 the results' commit wrong 1 | V17 round 23's late jump moved in the table 1. The row on the note's NUMBERS was added before these were run: the first draft of the
//   section checked its words and would have let V6, V7, V8 and V17 by.
//   2026-12-24, the arms' row widened to name KEYS: two arms' keys swapped 2.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeLateJump.mjs";
import { ReflexStart } from "../../brain/rl/reflexStart.mjs";
import { EscapeEnv, NEAR_GAIN, RATE_NOISE } from "../../brain/rl/escapeEnv.mjs";
import { VISUAL_INPUTS } from "./flyEscapeVision.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";
import { flightOf } from "./flyEscapeModelJump.mjs";
import { unpackWeights } from "./paintingFly.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), AUD = Object.freeze([900001, 907920, 915839]);
const r23bytes = fs.readFileSync(path.join(ENG, C.C23.RESULTS)), r23sha = createHash("sha256").update(r23bytes).digest("hex"), r23 = r23bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const LEAD = { NOSTART: "WITHOUT THE REFLEX START", NEAR: "GIVEN THE TIME TO CONTACT", BOTH: "GIVEN THE TIME TO CONTACT AND NO REFLEX START" };

console.log("flyEscapeLateJump-selfcheck -- escape round 34 of this series (what keeps training from the late jump): the numbers, the time to contact, the arms, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const others = fs.readdirSync(path.join(ENG, "tools", "ship")).filter((f) => /^(take)?[fF]lyEscape.*\.mjs$/.test(f) && !/LateJump|-selfcheck/.test(f)).filter((f) => /(?<![.\d])35[0-4]\d(?![.\d])/.test(src(path.join("tools", "ship", f))));
    ok("!! draws 3501 to 3548 (48), named by no other escape library or command (3500 to 3549 as a whole number), not the gate's own", J(C.DRAWS) === J(Array.from({ length: 48 }, (_, k) => 3501 + k)) && others.length === 0 && !C.DRAWS.includes(OWN), others.join(", "));
    ok("!! three arms of round 23's circuit (454 weights) in the take-off scene told the time to contact, round 3's recipe, no start on the round, the same audit lives", J(C.ARMS) === J(["NOSTART", "NEAR", "BOTH"]) && J(C.KEYS) === J({ NOSTART: "1", NEAR: "2", BOTH: "3" }) && J(C.ROUND.ARMS) === J(C.ARMS) && C.ROUND.TAKEOFF === true && C.ROUND.START === null &&
        C.WEIGHT === 454 && C.ARMS.every((a) => C.ROUND.WEIGHTS[a] === 454) && J(C.RECIPE) === J(C.C23.RECIPE) && C.C23.ROUND.START === "reflex" && J(C.ROUND.AUDIT) === J(C.C23.ROUND.AUDIT) && C.ALPHA === 0.01);
    ok("!! round 23's results file as committed (sha256 a329675b...), passing its checks", r23sha === C.C23_SHA256 && C.C23.checkRecords(r23, { deep: false }).length === 0 && r23.find((r) => r.kind === "floors").model.score > 0.95);
    ok("!! the words and the results file", C.RESULTS === "brain/flyEscapeLateJumpRound.jsonl" && C.ARMS.every((a) =>
        J(C.WORDS.S[a]) === J([`${LEAD[a]}, TRAINING FINDS A BETTER TAKE-OFF FLY THAN ROUND 23'S`, `${LEAD[a]}, TRAINING FINDS A WORSE TAKE-OFF FLY THAN ROUND 23'S`, `${LEAD[a]}, TRAINING CANNOT BE TOLD APART FROM ROUND 23'S`]) &&
        J(C.WORDS.M[a]) === J([`${LEAD[a]}, THE TRAINED ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL`, `${LEAD[a]}, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`, `${LEAD[a]}, THE TRAINED ESCAPE CIRCUIT CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL`])));
    const g = { LOST: 0, EARLY: 0, LATE: 0 }, old = r23.filter((r) => r.kind === "draw").map((r) => r.score); for (const x of old) g[C.groupOf(x)]++;
    ok("!! the described groups are cut at 0.90 and 0.935, and round 23's 48 are 0 LOST, 24 EARLY and 24 LATE with none between 0.927 and 0.943", J([0.8999, 0.9, 0.9349, 0.935].map(C.groupOf)) === J(["LOST", "EARLY", "EARLY", "LATE"]) && J(g) === J({ LOST: 0, EARLY: 24, LATE: 24 }) && !old.some((x) => x > 0.9275 && x < 0.9425), J(g));
    const note = src("brain/FLY_ESCAPE_LATE_JUMP_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the arms, the number, the groups, the expectations, and that the looming rate was always there", /48 fresh draws each, 3501 to 3548, the same draws in all three/.test(note) && /one more number at the end of the observation, 2 x \(the size's change this tick\) \/ \(the size\)/.test(note) && /LOST \(below 0\.90\), EARLY \(0\.90 to 0\.935\) and LATE \(0\.935 and above\)/.test(note) &&
        /\* S1 BETTER 70, CANNOT 28, WORSE 2\. S2 BETTER 45, CANNOT 53, WORSE 2\. S3 BETTER 72, CANNOT 26, WORSE 2\. \* M1 WORSE 94, CANNOT 5, BETTER 1\. M2 the same\. M3 WORSE 88, CANNOT 10, BETTER 2\./.test(note) && /The circuit already has one: its LC4 cells are told the looming rate/.test(note));
});

console.log("\n2. THE TIME TO CONTACT (the scene's option `near`)");
section(() => {
    const plain = new EscapeEnv({ maxSteps: 160, takeoff: true }), near = new EscapeEnv({ maxSteps: 160, takeoff: true, near: true }); let same = true, zero = true, formula = true, seen = 0, capped = 0, most = 0, late = 0;
    for (const seed of [900001, 81000001, 81007920, 81015839]) {
        let a = plain.reset(seed), b = near.reset(seed), done = false, before = null;
        while (!done) {
            same &&= J([...a]) === J([...b].slice(0, 13)) && b.length === 14; const now = near.sight(), want = now && before ? (now.size - before.size) / now.size : 0;
            if (b[2] === 0) zero &&= b[13] === 0; else { const raw = (now.size - before.size) * 20, noise = Math.abs(raw) < 1 / (1 + RATE_NOISE) ? b[2] / raw : null; seen++;
                if (noise !== null) formula &&= Math.abs(b[13] - Math.max(-1, Math.min(1, NEAR_GAIN * want * noise))) < 1e-6; else formula &&= Math.sign(b[13]) === Math.sign(raw) && Math.abs(b[13]) >= Math.min(1, Math.abs(NEAR_GAIN * want) * (1 - RATE_NOISE)) - 1e-6 && Math.abs(b[13]) <= Math.min(1, Math.abs(NEAR_GAIN * want) * (1 + RATE_NOISE)) + 1e-6;
                if (b[1] === 1) { capped++; most = Math.max(most, b[13]); } }
            before = near.mover ? near.sight() : null; const u = [now && now.d < 1.4 ? 1 : -1]; if (u[0] > 0) late++; const ra = plain.step(u), rb = near.step(u); same &&= ra.reward === rb.reward && ra.done === rb.done; if (!rb.obs[0]) before = null; a = ra.obs; b = rb.obs; done = rb.done; }
    }
    ok("!! ON OR OFF, THE THIRTEEN NUMBERS BEFORE IT, THE REWARDS AND THE ENDS ARE THE SAME TO THE BIT over four lives flown with late jumps", same && seen > 100 && late > 0, `${seen} ticks with a looming rate`);
    ok("!! it is 2 x (the size's change) / (the size) times the looming rate's own noise, held to [-1, 1], and 0 whenever the looming rate is", NEAR_GAIN === 2 && formula && zero);
    ok("!! it goes on telling a strike's nearness where the size has stopped at 1: it is seen there, and reaches above 0.5", capped > 0 && most > 0.5, `${capped} ticks with the size at 1, the most ${most.toFixed(2)}`);
    ok("!! the option is true or left out, in the scene and in a round", [false, 1, "near"].every((v) => { try { new EscapeEnv({ near: v }); return false; } catch { return true; } }) && (() => { try { C.roundOf({}); return false; } catch { return true; } })() &&
        /cfg\.near !== undefined && cfg\.near !== true/.test(src("tools/ship/flyEscape.mjs")) && new EscapeEnv({ maxSteps: 160, takeoff: true }).obsDim === 13);
});

console.log("\n3. THE ARMS (draw 900, 2 iterations)");
section(() => {
    const lc4 = new Set(T.LC4), lplc2 = new Set(T.LPLC2);
    ok("!! TOLD_NEAR: every LC4 cell the time to contact (number 13) and every LPLC2 cell the size (1), in round 5's own order; nobody is told the looming rate", C.CONTACT === 13 && C.TOLD_NEAR.length === VISUAL_INPUTS.length && C.TOLD_NEAR.every(([u, o], i) => u === VISUAL_INPUTS[i][0] && o === (lc4.has(u) ? 13 : lplc2.has(u) ? 1 : -1)) &&
        VISUAL_INPUTS.every(([u, o]) => o === (lc4.has(u) ? 2 : 1)));
    const p = Object.fromEntries(C.ARMS.map((a) => [a, C.ROUND.policyOf(a, OWN)])), core = (x) => (x instanceof ReflexStart ? x.inner : x);
    ok("!! NEAR alone starts at the reflex; NOSTART alone is still told the looming rate", J(C.ARMS.map((a) => p[a] instanceof ReflexStart)) === J([false, true, false]) && J([...core(p.NOSTART).inObs]) === J(VISUAL_INPUTS.map((e) => e[1])) && J([...core(p.NEAR).inObs]) === J(C.TOLD_NEAR.map((e) => e[1])) && J([...core(p.BOTH).inObs]) === J(C.TOLD_NEAR.map((e) => e[1])));
    const old = C.roundOf({ OLD: C.armOf({ near: false, start: true }), TWO: C.armOf({ near: true, start: true }) }).trainOne("OLD", OWN, TINY, AUD), r = C.C23.ROUND.trainOne("GF", OWN, TINY, AUD);
    ok("!! WITH THE REFLEX START AND THE LOOMING RATE IT IS ROUND 23's TRAINING TO THE BIT, though the scene holds one number more: the same weights and score", old.weightsHash === r.weightsHash && old.score === r.score, `${old.weightsHash.slice(0, 12)} ${r.weightsHash.slice(0, 12)}`);
    const ends = {}, ten = { ...TINY, iters: 10, pop: 16, trainEps: 4 }; for (const a of C.ARMS) ends[a] = C.trainJob(a, OWN, ten);
    ok("!! a job trains its own arm with the recipe given, tagged take-off and time to contact: three arms, three flies, none of them round 23's", new Set([...C.ARMS.map((a) => ends[a].weightsHash), r.weightsHash]).size === 4 && C.ARMS.every((a) => ends[a].arm === a && ends[a].takeoff === true && ends[a].near === true && J(ends[a].recipe) === J(ten) && ends[a].s === OWN), J(C.ARMS.map((a) => ends[a].weightsHash.slice(0, 8))));
    const un = C.ARMS.map((a) => C.ROUND.auditScore((o) => p[a].act(o), AUD).score), reflex = C.C23.ROUND.auditScore((o) => C.C23.ROUND.policyOf("GF", 1).act(o), AUD).score;
    ok("!! untrained, NEAR is the reflex and the other two are not; a committed record flies again to its score", un[1] === reflex && un[0] !== reflex && un[2] !== reflex && C.ARMS.every((a) => C.ROUND.auditScore(C.flyOf(ends[a])).score === ends[a].score), J(un.map((x) => +x.toFixed(3))));
    let ticks = 0, told = 0, wide = true; C.ROUND.auditScore((o) => { ticks++; wide &&= o.length === 14; if (o[13]) told++; return [-1]; }, AUD);
    ok("!! THE ROUND'S OWN SCENE GIVES THE NUMBER: every fly of it sees fourteen, and the last is not idle", wide && ticks > 100 && told > 20, `${told} of ${ticks} ticks`);
    const f = C.flownOf(C.ARMS.map((a) => ends[a])), n = C.GROUPS.map((g) => (f.by[g] ? f.by[g].n : 0));
    ok("!! flown again for the description, told the same numbers, each fly scores its score to the bit; its strike jumps are counted under its own group", f.same === true && n.every((k, i) => k <= C.ARMS.filter((a) => C.groupOf(ends[a].score) === C.GROUPS[i]).length) && n.reduce((a, b) => a + b, 0) >= 2 && C.GROUPS.every((g) => f.by[g] === null || (f.by[g].dist > 0.7 && f.by[g].dist < 17)), J(f.by));
});

console.log("\n4. THE RECORDS (made here, against round 23's committed file)");
const base = (() => { const r = r23.find((x) => x.kind === "draw"); return { ...r, takeoff: true, near: true, recipe: { ...C.RECIPE } }; })();
function planted(score) { const out = C.ARMS.flatMap((arm) => C.DRAWS.map((s) => ({ ...base, arm, s, score: score(arm, s) }))); for (const arm of C.ARMS) out.push({ ...out.find((r) => r.arm === arm), kind: "recheck" }); return out; }
section(() => {
    const old = r23.filter((r) => r.kind === "draw").map((r) => r.score).sort((a, b) => a - b), rd = (L) => C.reading(L, r23, r23sha, false), at = (f) => rd(planted(f)).arms;
    const R = rd(planted((a, s) => (a === "NOSTART" ? 0.97 : a === "NEAR" ? 0.91 : old[s - 3501]))), A = R.arms;
    ok("!! each arm is read on its own scores against round 23's 48 and its model floor: above all BETTER on both, below both WORSE on both, round 23's own scores S CANNOT and M WORSE", R.checks.length === 0 && A.NOSTART.S.word === C.WORDS.S.NOSTART[0] && A.NOSTART.M.word === C.WORDS.M.NOSTART[0] && A.NEAR.S.word === C.WORDS.S.NEAR[1] && A.NEAR.M.word === C.WORDS.M.NEAR[1] &&
        A.BOTH.S.word === C.WORDS.S.BOTH[2] && A.BOTH.S.p > 0.99 && A.BOTH.M.word === C.WORDS.M.BOTH[1] && A.BOTH.M.ref === r23.find((r) => r.kind === "floors").model.score, J(R.checks.slice(0, 2)));
    ok("!! ... and round 23's groups come with it: 0 LOST, 24 EARLY, 24 LATE", J(R.old.groups) === J({ LOST: 0, EARLY: 24, LATE: 24 }) && J(A.BOTH.groups) === J(R.old.groups) && A.NOSTART.groups.LATE === 48 && A.NEAR.groups.EARLY === 48);
    const split = (k) => at((a, s) => (s - 3501 < k ? 0.96 : 0.957)).NEAR.M, lost = (k) => at((a, s) => (s - 3501 < k ? 0.77 : 0.956 + (s - 3501) * 1e-6)).BOTH.S;
    ok("!! M AT 0.01: 32 above and 16 below is not told, 34 and 14 is; S AT 0.01 with LOST flies: 12 of 48 lost is still BETTER, 16 is not told", split(32).word === C.WORDS.M.NEAR[2] && split(32).p > 0.01 && split(34).word === C.WORDS.M.NEAR[0] && lost(12).word === C.WORDS.S.BOTH[0] && lost(16).word === C.WORDS.S.BOTH[2]);
    const good = planted(() => 0.95), on = (arm, s, f) => good.map((r) => (r.kind === "draw" && r.arm === arm && r.s === s ? f(r) : r));
    const broke = [["a draw missing", good.filter((r) => !(r.arm === "NEAR" && r.s === 3520))], ["a draw twice", [...good, good[5]]], ["round 24's recipe", on("BOTH", 3521, (r) => ({ ...r, recipe: { ...r.recipe, iters: 300 } }))], ["a scene without the time to contact", on("NEAR", 3522, (r) => ({ ...r, near: undefined }))],
        ["a walking-scene record", on("NOSTART", 3524, (r) => ({ ...r, takeoff: undefined }))], ["round 23's arm", on("NEAR", 3525, (r) => ({ ...r, arm: "GF" }))], ["a draw not registered", on("NEAR", 3526, (r) => ({ ...r, s: 1001 }))],
        ["weights not their hash", on("BOTH", 3527, (r) => ({ ...r, weightsHash: "x" }))], ["a score not a share", on("NEAR", 3528, (r) => ({ ...r, score: 1.2 }))], ["a short history", on("NOSTART", 3529, (r) => ({ ...r, history: r.history.slice(0, -1) }))],
        ["another wiring", on("NEAR", 3530, (r) => ({ ...r, edges: r.edges + 1 }))], ["a recheck another", good.map((r) => (r.kind === "recheck" && r.arm === "BOTH" ? { ...r, score: 0.1 } : r))], ["a recheck missing", good.filter((r) => !(r.kind === "recheck" && r.arm === "NEAR"))],
        ["a recheck of another draw", good.map((r) => (r.kind === "recheck" && r.arm === "NOSTART" ? { ...r, s: 3502 } : r))], ["a recheck of no arm", [...good, { ...good.at(-1), arm: "GF" }]], ["a record of no kind", [...good, { kind: "floors" }]]];
    const Q = broke.map(([n, L]) => [n, rd(L)]);
    ok("!! checkRecords, called directly: nothing on the planted good set, and something on every broken one", C.checkRecords(good, r23, r23sha).length === 0 && broke.every(([, L]) => C.checkRecords(L, r23, r23sha).length > 0), J(broke.filter(([, L]) => !C.checkRecords(L, r23, r23sha).length).map(([n]) => n)));
    ok(`!! each of ${broke.length} broken record sets is refused, and nothing is weighed`, Q.every(([, x]) => x.checks.length > 0 && x.arms === null), J(Q.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    ok("!! another round 23 file is refused before anything", rd(good).checks.length === 0 && C.reading(good, r23, "0", false).checks.length === 1 && C.reading(good, r23.slice(1), r23sha, false).checks.length > 0);
    const L = C.readingLines(R), fl = { same: true, by: { LOST: null, EARLY: { n: 40, dist: 13.2 }, LATE: { n: 8, dist: 3.1 } } }, Lf = C.readingLines({ ...R, arms: { ...R.arms, NEAR: { ...R.arms.NEAR, flown: fl } } });
    ok("readingLines prints the checks, round 23's groups, and for each arm its scores, its S and M and their words, and the flights when flown", L.length === 17 && C.ARMS.every((a, i) => L[2 + 5 * i].startsWith(`${a} (48)`) && L[4 + 5 * i] === "  " + R.arms[a].S.word && L[6 + 5 * i] === "  " + R.arms[a].M.word) && Lf.length === 18 && /none \(LOST\), 13\.20 cells \(40 EARLY\), 3\.10 cells \(8 LATE\)/.test(Lf[8]), J(L.slice(2, 4)));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S, recheck ARM -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) && J(C.parseArgs(["job", "NEAR", "3520"])) === J({ cmd: "job", arm: "NEAR", s: 3520 }) && J(C.parseArgs(["recheck", "BOTH"])) === J({ cmd: "recheck", arm: "BOTH" }) &&
        [["job", "NEAR", "3500"], ["job", "NEAR", "3549"], ["job", "GF", "3520"], ["job", "3520"], ["recheck"], ["recheck", "GF"], ["floors"], ["bogus"], []].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeLateJump.mjs");
    ok("!! the command is this round's: one training of every draw each way, draw 3501 of each a second time, round 23's file read with its hash, no score printed", /FP\.trainJob\(args\.arm, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\(args\.arm, FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) && /path\.join\(ENG, FP\.C23\.RESULTS\)/.test(c) &&
        /for \(const s of FP\.DRAWS\) for \(const arm of FP\.ARMS\)/.test(c) && /for \(const arm of FP\.ARMS\) if \(!have\.some\(\(r\) => r\.kind === "recheck" && r\.arm === arm\)\)/.test(c) && /import \* as FP from "\.\/flyEscapeLateJump\.mjs"/.test(c) && /no score is printed/.test(c) && !/flyEscapeHold/.test(c));
    const me = src("tools/ship/flyEscapeLateJump-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    const calls = [...pre.matchAll(/(?:trainJob|trainOne)\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length === 3 && calls.every((x) => /OWN, (TINY|ten)/.test(x)) && !/path\.join\(ENG, C\.RESULTS\)/.test(pre) && !/import[^;]*child_process/.test(me), J(calls));
});
// === THE VERDICT (brain/FLY_ESCAPE_LATE_JUMP_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 97f63b45f before it was read, and is read here from the file; nine flies scored again, and every fly flown again for the described lines)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines, r23, r23sha), of = (a) => lines.filter((r) => r.kind === "draw" && r.arm === a), rec = (a, s) => of(a).find((r) => r.s === s);
    ok("!! the results file is the one the run wrote: 147 records, sha256 eeafdf8dd9cb...", lines.length === 147 && createHash("sha256").update(bytes).digest("hex") === "eeafdf8dd9cbeedf3d6e82f3fbb949e7fabf72b546f7b64d3c9b8fbb590a6418");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: round 23's file as committed and passing its checks; 48 draws trained 3 ways in the take-off scene, each once and whole; draw 3501 of each the same twice",
        "round 23's 48: mean 0.9386; LOST 0, EARLY 24, LATE 24",
        "NOSTART (48): mean 0.8744 median 0.9558 least 0.2840 most 0.9590; LOST 10, EARLY 0, LATE 38; a fly's mean caught 14.75, fed 0.8226",
        "      described, flown again on the 200 audit lives (scores the same): a strike jump at 13.98 cells (1 LOST), none (EARLY), 3.02 cells (38 LATE)",
        "S1 (against round 23's 48): ranks sum to 2829.5 (the middle is 2328), ties 1; exact two-sided p 1.893e-4",
        "  WITHOUT THE REFLEX START, TRAINING FINDS A BETTER TAKE-OFF FLY THAN ROUND 23'S",
        "M1 (against the model fly's 0.9587): 3 above, 45 below, 0 equal; exact two-sided p 1.313e-10",
        "  WITHOUT THE REFLEX START, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL",
        "NEAR (48): mean 0.9372 median 0.9268 least 0.9183 most 0.9589; LOST 0, EARLY 27, LATE 21; a fly's mean caught 0.00, fed 0.8744",
        "      described, flown again on the 200 audit lives (scores the same): a strike jump at none (LOST), 13.46 cells (27 EARLY), 3.99 cells (21 LATE)",
        "S2 (against round 23's 48): ranks sum to 2362.5 (the middle is 2328), ties 1; exact two-sided p 8.070e-1",
        "  GIVEN THE TIME TO CONTACT, TRAINING CANNOT BE TOLD APART FROM ROUND 23'S",
        "M2 (against the model fly's 0.9587): 1 above, 47 below, 0 equal; exact two-sided p 3.482e-13",
        "  GIVEN THE TIME TO CONTACT, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL",
        "BOTH (48): mean 0.8710 median 0.9567 least 0.2840 most 0.9579; LOST 11, EARLY 0, LATE 37; a fly's mean caught 14.75, fed 0.8157",
        "      described, flown again on the 200 audit lives (scores the same): a strike jump at 13.98 cells (1 LOST), none (EARLY), 2.47 cells (37 LATE)",
        "S3 (against round 23's 48): ranks sum to 2881 (the middle is 2328), ties 0; exact two-sided p 3.428e-5",
        "  GIVEN THE TIME TO CONTACT AND NO REFLEX START, TRAINING FINDS A BETTER TAKE-OFF FLY THAN ROUND 23'S",
        "M3 (against the model fly's 0.9587): 0 above, 48 below, 0 equal; exact two-sided p 7.105e-15",
        "  GIVEN THE TIME TO CONTACT AND NO REFLEX START, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL"]), J(C.readingLines(R).slice(1, 3)));
    ok("!! *** S1 AND S3 BETTER THAN ROUND 23'S (p 1.9e-4, 3.4e-5), S2 CANNOT BE TOLD (p 0.81) *** -- *** M1, M2, M3 WORSE THAN THE MODEL (3, 1 and 0 of 48 above) ***", J(C.ARMS.map((a) => C.WORDS.S[a].indexOf(R.arms[a].S.word))) === J([0, 2, 0]) && J(C.ARMS.map((a) => C.WORDS.M[a].indexOf(R.arms[a].M.word))) === J([1, 1, 1]) && J(C.ARMS.map((a) => R.arms[a].M.above)) === J([3, 1, 0]));
    ok("!! AND THE MEAN WENT THE OTHER WAY, as the note says: both arms without the start are below round 23's mean, for 10 and 11 lost flies", R.arms.NOSTART.mean < 0.88 && R.arms.BOTH.mean < 0.88 && R.old.mean > 0.938 && J(C.ARMS.map((a) => C.GROUPS.map((g) => R.arms[a].groups[g]))) === J([[10, 0, 38], [0, 27, 21], [11, 0, 37]]));
    const lost = (a) => of(a).filter((r) => C.groupOf(r.score) === "LOST"), ids = (a) => lost(a).map((r) => r.s).sort((x, y) => x - y), TEN = [3502, 3507, 3514, 3527, 3528, 3532, 3540, 3542, 3543, 3545], still = [3507, 3532, 3542, 3543], ret = (r) => r.history.at(-1).ret;
    ok("!! AS THE NOTE SAYS, READ AFTER SEEING: the same ten draws are lost in both arms, 3529 in BOTH as well; four never take off (177 of 200 lives caught, the return flat), the rest take off at every pass and nothing catches them",
        J(ids("NOSTART")) === J(TEN) && J(ids("BOTH")) === J([...TEN, 3529].sort((x, y) => x - y)) && ["NOSTART", "BOTH"].every((a) => lost(a).every((r) => (still.includes(r.s) ? r.caught === 177 && r.fledPass === 0 && r.history.every((h) => Math.abs(h.ret - 0.269) < 0.01) : r.caught === 0 && r.passes === 449 && r.fledPass === 449 && r.score > 0.63 && r.score < 0.79))));
    const both = ["NOSTART", "BOTH"].flatMap(of), top = Math.max(...both.filter((r) => C.groupOf(r.score) === "LOST").map(ret)), low = Math.min(...both.filter((r) => C.groupOf(r.score) !== "LOST").map(ret));
    ok("!! ... and every lost fly shows in its own training return at the last iteration: 0.753 at most, the others 0.947 at least", top.toFixed(3) === "0.753" && low.toFixed(3) === "0.947", `${top.toFixed(4)} ${low.toFixed(4)}`);
    const old = r23.filter((r) => r.kind === "draw").map((r) => { const p = C.C23.ROUND.policyOf(r.arm, r.s); p.setParams(unpackWeights(r.weights)); return { r, f: flightOf((o) => p.act(o), C.C23.ROUND.AUDIT, {}) }; }), far = (g) => { const d = old.filter((x) => C.groupOf(x.r.score) === g && x.f.dist !== null).map((x) => x.f.dist); return `${d.length} ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2)}`; };
    ok("!! round 23's flies flown the same way, each its own score to the bit: the 24 early ones jump at 13.46 cells and the 24 late ones at 4.39", old.every((x) => x.f.score === x.r.score) && far("EARLY") === "24 13.46" && far("LATE") === "24 4.39", `${far("EARLY")}, ${far("LATE")}`);
    ok("!! SCORED AGAIN AFTER THE READING (chosen before it: the first, middle and last draws of each arm): 3501, 3524 and 3548 give their scores again from their weights to the bit", C.ARMS.every((a) => [3501, 3524, 3548].every((s) => C.ROUND.auditScore(C.flyOf(rec(a, s))).score === rec(a, s).score)));
    const flat = src("brain/FLY_ESCAPE_LATE_JUMP_WIP.md").replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries the six words, the commit, the restart, that BETTER is not of the mean, every expectation against what came, and what was read after seeing",
        flat.includes("## 7. The result") && C.ARMS.every((a) => res.includes(`\`${R.arms[a].S.word}\``) && res.includes(`\`${R.arms[a].M.word}\``)) && /97f63b45f/.test(res) && /stopped once, at 29 of its 147 records, by a restart of the container/.test(res) && /ran only the missing 118 \(132\.1 minutes\)/.test(res) &&
        /\*\*BETTER here is a word about the order of the scores, not about their mean, and the mean went down\*\*/.test(res) && /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) &&
        ["S1 BETTER \\(70\\)", "S2 CANNOT \\(53\\)", "S3 BETTER \\(72\\)", "M1 WORSE \\(94\\)", "M2 WORSE \\(94\\)", "M3 WORSE \\(88\\)", "none in NEAR \\(75\\)"].every((e) => new RegExp(e + ": \\*\\*came\\*\\*").test(res)));
    const at = (g, x) => (x ? x.by[g].dist.toFixed(2) : "4.39");
    ok("!! ... and its numbers are the records': the table, the three rank sums, how many beat the model, the two ways of being lost, the returns that tell them",
        C.ARMS.every((a) => { const x = R.arms[a]; return res.includes(`| ${a} | ${x.mean.toFixed(4)} | ${x.median.toFixed(4)} | ${C.GROUPS.map((g) => x.groups[g]).join(" | ")} | ${at("LATE", x.flown)} cells |`) && res.includes(`${x.S.sumA}`); }) && res.includes("| round 23 | 0.9386 | 0.9353 | 0 | 24 | 24 | 4.39 cells |") &&
        /3, 1 and 0 of 48 above the model fly's 0\.9587/.test(res) && res.includes(`(${TEN.join(", ")}), and 3529 in BOTH as well`) && res.includes(`Four (${still.join(", ")}) never take off: 177 of 200 lives caught`) && /take off at all 449 passes/.test(res) && res.includes(`the lost flies' returns are ${top.toFixed(3)} at most and the others' ${low.toFixed(3)} at least`) && /24 early ones jump at 13\.46 cells and its 24 late ones at 4\.39/.test(res));
    ok("the notes of rounds 26 and 33 say that their 8.9 cells is the mean of two groups", ["brain/FLY_ESCAPE_MODEL_JUMP_WIP.md", "brain/FLY_ESCAPE_HOLD_WIP.md"].every((f) => /Added 2026-12-23, from round 34[^]*24 flies that jump at 13\.46 cells[^]*24 that jump at 4\.39/.test(src(f))));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-late-jump"')[1].split("},")[0];
    ok("the backlog row is DONE, names section 7 and the results commit, the three words on round 23 and the model's, and that better is not of the mean", /blocker: "DONE -- read 2026-12-23 \(brain\/FLY_ESCAPE_LATE_JUMP_WIP\.md section 7, results 97f63b45f\)/.test(row) && C.ARMS.every((a) => row.includes(R.arms[a].S.word)) && /all three arms ESCAPE WORSE THAN THE PUBLISHED GIANT FIBER MODEL/.test(row) && /Better is of the order, not the mean/.test(row) && /was TAKEN 2026-12-23/.test(row));
    const post = src("tools/ship/flyEscapeLateJump-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it scores and flies flies from their weights and starts no process", !/train(?:Job|One)\((?!\\)/.test(post) && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\nflyEscapeLateJump-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
