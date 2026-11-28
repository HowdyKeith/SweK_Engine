// WebGLEngine/tools/ship/flyTallyTrained-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyTallyTrained-selfcheck.mjs      (a few minutes; IT NEVER RUNS THE ROUND -- it trains 2 iterations on 2 battery lives, three times, and flies 2 lives of its own; no process)
//
// THE GATE OF THE TRAINED-WITH-THE-CORRECTED-TALLY ROUND (registered in brain/FLY_TALLY_TRAINED_WIP.md before brain/rl/correctingTrainTally.mjs, tools/ship/flyTallyTrained.mjs and
// tools/ship/takeFlyTallyTrained.mjs existed): does training with the correction in the loop find home better than adding it after?
//
//   1  THE ROUND'S NUMBERS      the draws, the recipe, the setting (the corrected-tally round's committed choice), the two held sets (fresh, disjoint); the registration says the same
//   2  THE TRAINING             at g 0 the trainable tally trains to the bit as the scene-trained round's trainer does; at g 2 it trains another fly; the four audits are each their own flight
//   3  THE RECORDS              made here: C1 and C2 on each set, the both-sets rule (NOT REPRODUCED), the described readings; the broken sets
//   4  THE COMMAND              it is this round's; no training of the round's, no process
// SABOTAGE LOG (2026-11-28) -- byte-safe runner, this gate alone, rows red: T1 the correction left out of the training 2 | T2 setParams not handed to the inner fly 2 | T3 HOMEC's corrected
//   audit flown without the correction 1 | T4 HOMET's corrected audit flies HOMEC's weights 1 | T5 HOMET's weights from the next draw 3 | T6 trained in the plain scene 2 | T7 C1 read against
//   HOMET with today's tally 2 | T8 the both-sets rule takes HELD-A's word 2 | T9 the HOMET comparison unchecked 1 | T10 the setting unchecked 1 | T11 the recheck compares HELD-A only 1 | T12
//   HELD-B is HELD-A's lives 1 | T13 the command's recheck audits HELD-A twice 1 | T14 the setting tau 100 3 | T15 an expectation moved 1. No finding: every one went red the first time.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as E from "./flyTallyTrained.mjs";
import * as P from "./flySceneTrained.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as S from "./flySceneTypes.mjs";
import * as TS from "./flySceneTally.mjs";
import * as FS from "./flyTallyShare.mjs";
import * as LS from "./flyLifeSets.mjs";
import * as W from "./flyTallyWide.mjs";
import * as CT from "./flyCorrectionTracks.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import { hashWeights, packWeights, unpackWeights } from "./paintingFly.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TWO = [881011, 881012], TINY = { ...T.RECIPE, iters: 2 }, BAT = { eps: 2, base: T.batteryOf(1).base };
const F = Object.fromEntries(Object.entries(E.FILES).map(([k, f]) => [k, E.fileOf(fs.readFileSync(path.join(ENG, f)))]));

console.log("flyTallyTrained-selfcheck -- the trained-with-the-corrected-tally round (does training with the correction in the loop find home better than adding it after?): the numbers, the training, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the trained-to-home round's 12 draws and HOMEP's recipe, alpha 0.01, this round's own results file, the scene-trained round's files as its own", E.SEEDS === T.SEEDS && E.SEEDS.length === 12 && E.RECIPE === T.RECIPE && E.ALPHA === 0.01 &&
        E.RESULTS === "brain/flyTallyTrainedRound.jsonl" && E.FILES.scene === P.RESULTS && F.scene.sha256 === E.TRAINED_SHA256);
    const dev = src(G.DEV_RESULTS).split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((r) => r.kind === "choice");
    ok("!! THE SETTING IS THE CORRECTED-TALLY ROUND'S COMMITTED CHOICE: g 2, tau 175, as its DEV file writes it", J(E.AT) === J({ g: 2, tau: 175 }) && dev.g === E.AT.g && dev.tau === E.AT.tau);
    const earlier = new Set([...TS.AUDIT, ...FS.FRESH, ...G.DEV, ...G.HELD, ...LS.LIVES, ...W.DEV, ...W.HELD_A, ...W.HELD_B, ...CT.LIVES, ...T.AUDIT, ...P.AUDIT, ...S.COURSE_AUDIT,
        ...Array.from({ length: 50 }, (_, k) => 30000001 + 7919 * k), ...Array.from({ length: 30 }, (_, k) => 90000001 + 7919 * k)]), all = [...E.HELD_A, ...E.HELD_B];
    ok("!! HELD-A 200 at 170000001 and HELD-B 200 at 180000001 (step 7919): disjoint, and none of any earlier round's lives or the scoping's", E.HELD_A.length === 200 && E.HELD_A[0] === 170000001 && E.HELD_A[199] === 170000001 + 7919 * 199 &&
        E.HELD_B.length === 200 && E.HELD_B[0] === 180000001 && new Set(all).size === 400 && !all.some((x) => earlier.has(x)));
    const note = src("brain/FLY_TALLY_TRAINED_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the setting, the two sets, C1 and C2, the both-sets rule, the moved expectations", /at \*\*g 2, tau 175\*\* \(the corrected-tally round's committed choice\)/.test(note) &&
        /\*\*HELD-A: 200 lives, seeds 170000001 \+ 7919 k\. HELD-B: 200 lives, seeds 180000001 \+ 7919 k\.\*\*/.test(note) && /\*\*C1: does training with the correction find home better than adding it after\?\*\*/.test(note) &&
        /\*\*A reading is a result only when HELD-A and HELD-B give the same word\*\*/.test(note) && /C1: BETTER on both sets about 50, CANNOT or NOT REPRODUCED 45, WORSE on both 5\. C2: BETTER on both about 55/.test(note));
});

console.log("\n2. THE TRAINING (2 iterations on 2 battery lives, three times, and 2 lives of the gate's own)");
section(() => {
    const zero = E.trainOne(1, F, TINY, BAT, { g: 0, tau: 175 }, { A: TWO, B: TWO }), homet = P.trainOne(1, TINY, TWO, [TWO[0]], BAT), two = E.trainOne(1, F, TINY, BAT, E.AT, { A: TWO, B: TWO });
    ok("!! AT g 0 THE TRAINABLE TALLY TRAINS TO THE BIT AS THE SCENE-TRAINED ROUND'S TRAINER DOES (the same recipe, seed and battery): the same weights hash", zero.weightsHash === homet.weightsHash && zero.weightCount === 3, `${zero.weightsHash} | ${homet.weightsHash}`);
    ok("!! and at g 2, tau 175 it trains another fly: the correction is in the loop", two.weightsHash !== zero.weightsHash && J(two.at) === J(E.AT) && two.arm === "HOMEC" && two.hometHash === F.scene.lines.find((r) => r.kind === "draw" && r.s === 1).weightsHash);
    const wC = unpackWeights(two.weights), wT = unpackWeights(F.scene.lines.find((r) => r.kind === "draw" && r.s === 1).weights), fl = (w) => T.flyOf("HOMEP", 1, w), a = two.A;
    ok("!! THE FOUR AUDITS ARE EACH THEIR OWN FLIGHT IN THE 26-TYPE SCENE: HOMEC corrected and with today's tally, HOMET corrected and with today's tally; the two sets are the lives given",
        a.cCorr === G.homeOf(() => new CorrectingTally(fl(wC), 2, 175), TWO, "type") && a.cOwn === S.homeIn(fl(wC), TWO, "type") && a.tCorr === G.homeOf(() => new CorrectingTally(fl(wT), 2, 175), TWO, "type") &&
        a.tOwn === S.homeIn(fl(wT), TWO, "type") && J(two.A) === J(two.B), J(a));
    ok("!! and HOMET's audit uses the committed draw's weights, the setting given", /const ht = hometOf\(F, s\), wT = unpackWeights\(ht\.weights\)/.test(src("tools/ship/flyTallyTrained.mjs")) &&
        /policyFactory: \(\) => new CorrectingTrainTally\(fly\(s\), at\.g, at\.tau\)/.test(src("tools/ship/flyTallyTrained.mjs")) && /envFactory: \(\) => new TypedHomeTrainEnv\("type"\)/.test(src("tools/ship/flyTallyTrained.mjs")));
});

console.log("\n3. THE RECORDS (made here)");
section(() => {
    const ht = (s) => F.scene.lines.find((r) => r.kind === "draw" && r.s === s), w3 = new Float32Array([1, -0.5, 2]);
    const made = (dA, dB) => { const dr = E.SEEDS.map((s) => ({ kind: "draw", arm: "HOMEC", s, recipe: { ...E.RECIPE }, battery: T.batteryOf(s), at: { ...E.AT }, weightCount: 3, weights: packWeights(w3), weightsHash: hashWeights(w3),
        hometHash: ht(s).weightsHash, keptAt: 10, A: { cCorr: 0.6 + dA.c1, cOwn: 0.58, tCorr: 0.6, tOwn: 0.6 - dA.c2 + dA.c1 }, B: { cCorr: 0.6 + dB.c1, cOwn: 0.58, tCorr: 0.6, tOwn: 0.6 - dB.c2 + dB.c1 }, history: [] }));
        return [...dr, { kind: "recheck", arm: "HOMEC", s: 1, weightsHash: dr[0].weightsHash, A: dr[0].A, B: dr[0].B }]; };
    const same = made({ c1: 0.02, c2: 0.03 }, { c1: 0.02, c2: 0.03 });
    ok("!! the made records pass the checks: 12 draws once, the recipe, battery and setting, the weights they name, HOMET's committed draw, draw 1 the same twice", E.checkRecords(same, F).length === 0, E.checkRecords(same, F).join("; "));
    const R = E.reading(same, F);
    ok("!! C1 is HOMEC corrected less HOMET corrected, C2 HOMEC corrected less HOMET with today's tally: both above on all 12 on both sets, both BETTER, both results", R.C1 === E.WORDS.C1[0] && R.C2 === E.WORDS.C2[0] &&
        R.sets.A.C1.above === 12 && R.sets.B.C2.above === 12 && Math.abs(R.sets.A.means.cCorr - 0.62) < 1e-12 && Math.abs(R.sets.A.means.tOwn - 0.59) < 1e-12);
    const split = E.reading(made({ c1: 0.02, c2: 0.03 }, { c1: 0, c2: 0.03 }), F), worse = E.reading(made({ c1: -0.02, c2: -0.01 }, { c1: -0.02, c2: -0.01 }), F);
    ok("!! THE BOTH-SETS RULE: C1 BETTER on HELD-A and CANNOT on HELD-B is NOT REPRODUCED, while C2, the same on both, is a result; below on both is WORSE", split.C1 === E.NOT_REPRODUCED && split.sets.B.C1.word === E.WORDS.C1[2] &&
        split.C2 === E.WORDS.C2[0] && worse.C1 === E.WORDS.C1[1] && worse.C2 === E.WORDS.C2[1]);
    ok("the described readings: HOMEC less HOMET with today's tally, and HOMET corrected less with today's tally, each a sign test with no word; HOMEC's mean weights", R.sets.A.trained.word === null && R.sets.A.helpsHomet.word === null &&
        R.sets.A.trained.below === 12 && J(R.weights.map((x) => Math.round(x * 1000) / 1000)) === J([1, -0.5, 2]));
    const bad = (f) => { const v = JSON.parse(J(same)); f(v); return E.checkRecords(v, F); }, at = (v, s) => v.find((r) => r.kind === "draw" && r.s === s);
    const cases = [["a draw missing", (v) => v.splice(v.indexOf(at(v, 4)), 1), /HOMEC draw 4 is there 0 times/], ["a draw twice", (v) => v.push(JSON.parse(J(at(v, 2)))), /HOMEC draw 2 is there 2 times/],
        ["another recipe", (v) => { at(v, 3).recipe.iters = 59; }, /HOMEC draw 3 is not HOMEP's recipe/], ["another battery", (v) => { at(v, 5).battery = T.batteryOf(6); }, /HOMEC draw 5 is not on its own battery/],
        ["another setting", (v) => { at(v, 6).at.tau = 100; }, /HOMEC draw 6 was not trained at g 2, tau 175/], ["weights that are not the ones named", (v) => { at(v, 7).weightsHash = "0".repeat(16); }, /HOMEC draw 7's weights are not the ones it names/],
        ["compared with another HOMET", (v) => { at(v, 8).hometHash = ht(9).weightsHash; }, /HOMEC draw 8 was not compared with HOMET's committed draw 8/], ["a home past 1", (v) => { at(v, 9).B.tCorr = 1.2; }, /HOMEC draw 9 does not hold/],
        ["no second audit", (v) => v.pop(), /audited a second time/], ["a second audit that differs on HELD-B", (v) => { v[v.length - 1].B = { ...v[v.length - 1].B, cOwn: 0.5801 }; }, /audited a second time/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([n]) => n);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    const G1 = { ...F, scene: { sha256: "0".repeat(64), lines: F.scene.lines } };
    ok("!! the scene-trained round's file is weighed first: another refused by its hash, every reading null", /scene-trained round's file is not the one committed/.test(E.checkRecords(same, G1)[0]) && E.reading(same, G1).C1 === null);
    const LL = E.readingLines(split);
    ok("readingLines prints the checks, each set's four means and readings, and the both-sets words", /^the checks hold/.test(LL[0]) && LL.some((l) => /^HELD-B: HOMEC corrected/.test(l)) && LL.some((l) => /^C1 on both sets: NOT REPRODUCED/.test(l)));
});

console.log("\n4. THE COMMAND");
section(() => {
    const file = path.join(ENG, E.RESULTS), stateOf = () => (fs.existsSync(file) ? `${fs.statSync(file).size}/${fs.statSync(file).mtimeMs}` : "absent"), before = stateOf();
    ok("!! the command's words: run (with --jobs N), read, job HOMEC S, job RECHECK 1 -- and others are not words", J(E.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(E.parseArgs(["job", "HOMEC", "12"])) === J({ cmd: "job", arm: "HOMEC", s: 12 }) &&
        J(E.parseArgs(["job", "RECHECK", "1"])) === J({ cmd: "job", arm: "RECHECK", s: 1 }) && [[], ["bogus"], ["job", "HOMEC", "13"], ["job", "HOMET", "1"], ["job", "RECHECK", "2"], ["run", "--jobs", "0"]].every((a) => E.parseArgs(a) === null));
    const csrc = src("tools/ship/takeFlyTallyTrained.mjs");
    ok("!! the command is this round's: its library and file, each draw trained with the committed files, the recheck audits draw 1's weights again on both sets against HOMET's committed draw, no score printed",
        /from "\.\/flyTallyTrained\.mjs"/.test(csrc) && /PF\.trainOne\(args\.s, committedFiles\(\)\)/.test(csrc) && /ht = F\.scene\.lines\.find\(\(x\) => x\.kind === "draw" && x\.s === s\)/.test(csrc) &&
        /A: PF\.auditOne\(s, wC, wT, PF\.HELD_A\), B: PF\.auditOne\(s, wC, wT, PF\.HELD_B\)/.test(csrc) && /jobOnce\("RECHECK", PF\.SEEDS\[0\]\)/.test(csrc) && /no score is printed/.test(csrc));
    const me = src("tools/ship/flyTallyTrained-selfcheck.mjs");
    ok("!! THIS GATE TRAINS NOTHING OF THE ROUND'S AND LEAVES ITS FILE AS IT WAS: every trainOne on the 2-iteration recipe, 2 battery lives and its own 2 lives; no process",
        [...me.matchAll(/E\.trainOne\(([^)]*\)?[^)]*)\)/g)].length === 2 && [...me.matchAll(/E\.trainOne\(1, F, TINY, BAT, [^,]+(, tau: 175 \})?, \{ A: TWO, B: TWO \}\)/g)].length === 2 && !/import[^;]*child_process/.test(me) && stateOf() === before);
});

console.log(`\nflyTallyTrained-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
