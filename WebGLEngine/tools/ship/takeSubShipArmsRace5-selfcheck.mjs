// WebGLEngine/tools/ship/takeSubShipArmsRace5-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipArmsRace5-selfcheck.mjs      (seconds; flies a few pairs, none of the study's)
//
// THE FIFTH SUB-AGAINST-SHIP STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipArmsRace5.mjs).
//   1  THE SEEDS    two ranges of 32, disjoint from each other, from every other study's in tools/ship, and from every seed the arena's gates, exploration and
//                   training flew
//   2  THE PAIRS    A the trained sub and the co3 sub (the third co-training's last), B the wary sub and the co3 sub, the same ship, fight and seed
//   3  THE RULES    credited needs the pooled z at 2 or more and no ship at -2 or less; A's lead co3 less trained (to the sub), B's wary less co3 (to the ship)
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipArmsRace5.mjs";
import * as SC from "./studyCheck.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import { makeSub, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipArmsRace5-selfcheck -- the fifth study, before any pair");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B]);
    ok("!! TWO RANGES OF 32, DISJOINT FROM EACH OTHER", S.SEEDS.A.length === 32 && S.SEEDS.B.length === 32 && mine.size === 64);
    const sc = SC.seedsClear(HERE, "takeSubShipArmsRace5", [...mine]);   // (2026-12-02: the shared rows, tools/ship/studyCheck.mjs)
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", sc.ok, sc.detail);
}

console.log("2. THE PAIRS");
{
    const rec = JSON.parse(fs.readFileSync(S.CO3_RECORD, "utf8")), co3 = S.co3Sub();
    ok("!! THE CO3 SUB IS THE THIRD CO-TRAINING'S LAST (pooled, its sub given 60 steps), not the trained sub; the ships the default and the credited numbers", rec.tool.endsWith("co3") && rec.pool === true && rec.subIterations === 60 && JSON.stringify(co3) === JSON.stringify(rec.pairs[rec.rounds].sub) && Object.keys(co3).some((k) => co3[k] !== TRAINED_THETA[k]) && S.SHIPS.credited === HELM.HEDGEHOG_CREDITED && JSON.stringify(S.SHIPS.default) === JSON.stringify(C.SHIP_DEFAULT));
    // seeds and fights where the two arms differ (found on exploration seeds; none of the study's)
    const a = S.pairA(2301, "credited", "escort", co3);
    ok("!! A: THE TRAINED SUB AND THE CO3 SUB, THE SAME SHIP, FIGHT AND SEED -- the score to the sub, flown directly, the same (2301 escorting: they differ)", a.trained !== a.co3 && a.trained === C.duelOf(() => makeSub(TRAINED_THETA), HELM.HEDGEHOG_CREDITED, "escort", 2301).sub && a.co3 === C.duelOf(() => makeSub(co3), HELM.HEDGEHOG_CREDITED, "escort", 2301).sub, JSON.stringify(a));
    const b = S.pairB(2304, "credited", "escort", co3);
    ok("!! B: THE WARY SUB AND THE CO3 SUB -- the value to the SHIP, flown directly, the same (2304 escorting: they differ)", b.wary !== b.co3 && b.wary === C.duelOf(() => EV.makeWary(TA.makeTactician()), HELM.HEDGEHOG_CREDITED, "escort", 2304).ship && b.co3 === C.duelOf(() => makeSub(co3), HELM.HEDGEHOG_CREDITED, "escort", 2304).ship, JSON.stringify(b));
}

console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const ships = Object.keys(S.SHIPS), a = ships.flatMap((s) => [{ ship: s, trained: 0, co3: 0.3, trainedHurt: 1, co3Hurt: 0 }, { ship: s, trained: -1, co3: -0.9, trainedHurt: 0, co3Hurt: 1 }]);
    const b = ships.flatMap((s) => [{ ship: s, wary: 0, co3: 0.5, waryHurt: 0, co3Hurt: 1 }, { ship: s, wary: 0, co3: 1.5, waryHurt: 0, co3Hurt: 0 }]), r = S.readingOf(a, b);
    ok("!! THE READING'S ARITHMETIC: A co3 less trained (to the sub), B wary less co3 (to the ship: the wary sub the harder here), the hurts counted", Math.abs(r.A.pooled.mean - 0.2) < 1e-12 && Math.abs(r.B.pooled.mean + 1) < 1e-12 && !r.B.credited && r.A.hurt.trained === 2 && r.A.hurt.co3 === 2 && r.B.hurt.co3 === 2 && r.B.hurt.wary === 0 && Object.keys(r.A.parts).length === 2);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipArmsRace5.mjs"), "utf8");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", SC.onceGuardFirst(src, "pairA("));
}
// 2026-12-02 (definitionGates, the v4937 publish merge): this study's exports, each named by a row that holds it.
{
    const J = JSON.stringify;
    { const BC = await import("./buildSubShipChanges.mjs"), me = "tools/ship/" + path.basename(new URL(import.meta.url).pathname).replace("-selfcheck", ""), rp = path.join(path.dirname(new URL(import.meta.url).pathname), path.basename(me).replace(/\.mjs$/, ".reading.json"));
    const rd = JSON.parse(fs.readFileSync(rp, "utf8")), ch = JSON.parse(fs.readFileSync(BC.OUT, "utf8")), inJ = ch.some((c) => c.study === me && c.text === S.GAME_CHANGE.text && c.date === S.GAME_CHANGE.date);
    ok("GAME_CHANGE: what the page's note says changed, dated; brain/subShipChanges.json carries it exactly when this study's reading credits it (" + (inJ ? "credited, carried" : "not credited, not carried") + ")",
        typeof S.GAME_CHANGE.text === "string" && /^2026-\d\d-\d\d$/.test(S.GAME_CHANGE.date) && (S.GAME_CHANGE.fight === null || ["A", "B"].includes(S.GAME_CHANGE.fight)) && inJ === BC.creditedIn(rd, S.GAME_CHANGE.fight)); }
    ok("FIGHT_NAMES: the ship alone and as an escorted convoy, the co-training's two fights", J(S.FIGHT_NAMES) === J(["alone", "escort"]));
}
done();

// SABOTAGE LOG (2026-11-30, before any pair): 7 mutants, all RED at first:
//   - A on exploration seeds;
//   - the co3 sub the trained one;
//   - B's lead reversed;
//   - credited without the no-part-trails clause;
//   - both ships the credited one;
//   - B against the trained sub, not the wary one;
//   - no once guard.
// The rows' seeds were picked, on exploration seeds, where the two arms differ.
