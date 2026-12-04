// WebGLEngine/tools/ship/takeSubShipMateFar-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipMateFar-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE MATE-FAR STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipMateFar.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipMateFar.mjs";
import * as MS from "./takeSubShipMateStation.mjs";
import * as PAIR from "./takeSubShipPair.mjs";
import * as SC from "./studyCheck.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipMateFar.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipMateFar-selfcheck -- the hard ship's mate 350 m ahead against 250 m, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipMateFar", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && new Set(S.SEEDS).size === 128 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    ok("!! THE HARD-MATE STUDIES' SET-UP: their five subs, the hard ship at the credited numbers with the K-gun, the mate with the K-gun; FAR [350, 250], AHEAD the station study's [250, 250]",
        S.SUBS === PAIR.SUBS && Object.keys(S.SUBS).length === 5 && S.HARD === PAIR.HARD && S.HARD.kgun === true && Object.keys(HELM.HEDGEHOG_CREDITED).every((k) => S.HARD[k] === HELM.HEDGEHOG_CREDITED[k])
        && S.FAR[0] === 350 && S.FAR[1] === 250 && S.AHEAD === MS.STATIONS.ahead && S.scenarioAt(2301, S.FAR).escorts[0].opts.kgun === true);
    // the fight at AHEAD is the station study's own, game for game
    const same = [2301, 2302, 2303].every((seed) => ["hider", "trained"].every((s) => JSON.stringify(S.fight(seed, s, S.AHEAD)) === JSON.stringify(MS.fight(seed, s, "ahead"))));
    ok("!! AT 250 M IT IS THE STATION STUDY'S FIGHT, game for game (2301-2303, the hider and the trained sub)", same);
    // exploration seed 2307 against the trained sub: 350 m ahead the lead is lost (-1), 250 m ahead the sub is sunk (+1)
    const r = S.pairOf(2307, "trained");
    ok("!! A PAIR IS THE SAME SEED AND SUB AT EACH STATION, the value +1 the sub sunk, -1 the lead lost (2307, the trained sub: 350 m -1, 250 m +1)",
        r.far === -1 && r.farLost === 1 && r.farSunk === 0 && r.ahead === 1 && r.aheadSunk === 1 && r.aheadLost === 0, JSON.stringify(r));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    ok("!! WHAT IT DECIDES: the hard ship's mate keeps station ahead, 250 m, now (HARD_MATE_STATION) -- credited, 350 m", /const HARD_MATE_STATION = "ahead";/.test(page) && S.GAME_CHANGE.fight === null && /350 m ahead/.test(S.GAME_CHANGE.text));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["hider", "wary"].flatMap((s) => Array.from({ length: 10 }, (_, i) => ({ sub: s, far: i % 2, ahead: 0, farSunk: i % 2, aheadSunk: 0, farLost: 0, aheadLost: i === 3 ? 1 : 0 }))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: 350 m less 250 m, by sub; sunk and lost at each", Math.abs(r.pooled.mean - 0.5) < 1e-12 && Object.keys(r.parts).join() === "hider,wary" && r.sunk.far === 10 && r.sunk.ahead === 0 && r.lost.ahead === 2 && r.lost.far === 0
        && S.readingOf(rows.map((x) => ({ ...x, far: -x.far }))).pooled.mean < 0, JSON.stringify(r.pooled));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(src, "pairOf(seed")); }
done();
// SABOTAGE LOG (2026-12-04, before any pair): 13 mutants planted in tools/ship/takeSubShipMateFar.mjs, every one went red -- far 300 m, abeam 300 m, no K-gun
//   on the mate (the set-up row, and the pair row for the stations); seeds on the near study's range, 127 seeds (the seeds row); the rule at z 1.5, no sub veto
//   (the rule row); far less ahead reversed, the sunk counts swapped (the arithmetic row); the value the sunk only (the 250 m and pair rows); the pair's stations
//   swapped (the pair row); the once-guard gone (the once row); the game change's text without "350 m ahead" (the decides row).
