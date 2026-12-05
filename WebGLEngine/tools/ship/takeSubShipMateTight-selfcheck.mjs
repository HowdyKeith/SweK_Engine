// WebGLEngine/tools/ship/takeSubShipMateTight-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipMateTight-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE MATE-TIGHT STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipMateTight.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipMateTight.mjs";
import * as SH from "./takeSubShipMateShort.mjs";
import * as CL from "./takeSubShipMateClose.mjs";
import * as PAIR from "./takeSubShipPair.mjs";
import * as SC from "./studyCheck.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipMateTight.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipMateTight-selfcheck -- the hard ship's mate at 200 m ahead, 100 m off against 200 m ahead and 150 m off, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipMateTight", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && new Set(S.SEEDS).size === 128 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    ok("!! THE HARD-MATE STUDIES' SET-UP: their five subs, the hard ship at the credited numbers with the K-gun, the mate with the K-gun; TRIAL [200, 100], NOW the short study's credited [200, 150]",
        S.SUBS === PAIR.SUBS && Object.keys(S.SUBS).length === 5 && S.HARD === PAIR.HARD && S.HARD.kgun === true && Object.keys(HELM.HEDGEHOG_CREDITED).every((k) => S.HARD[k] === HELM.HEDGEHOG_CREDITED[k])
        && S.TRIAL[0] === 200 && S.TRIAL[1] === 100 && S.NOW === SH.TRIAL && S.NOW[0] === 200 && S.NOW[1] === 150 && CL.scenarioAt(2301, S.TRIAL).escorts[0].opts.kgun === true);
    // the fight at NOW is the short study's own at its credited station, game for game
    const same = [2301, 2302, 2303].every((seed) => ["hider", "trained"].every((s) => JSON.stringify(S.fight(seed, s, S.NOW)) === JSON.stringify(SH.fight(seed, s, SH.TRIAL))));
    ok("!! AT 200 M AHEAD AND 150 M OFF IT IS THE SHORT STUDY'S FIGHT, game for game (2301-2303, the hider and the trained sub)", same);
    // exploration seed 2301 against the hider: 100 m off the sub is sunk (+1), 150 m off neither is lost (0)
    const r = S.pairOf(2301, "hider");
    ok("!! A PAIR IS THE SAME SEED AND SUB AT EACH STATION, the value +1 the sub sunk, -1 the lead lost (2301, the hider: 100 m off +1, 150 m off 0)",
        r.trial === 1 && r.trialSunk === 1 && r.trialLost === 0 && r.now === 0 && r.nowLost === 0 && r.nowSunk === 0, JSON.stringify(r));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    // (2026-12-05, read: NOT CREDITED) the page is not at 100 m off -- HARD_MATE_AT [200, 125] since, from tools/ship/takeSubShipMateMid.mjs
    ok("!! WHAT IT DECIDES: the hard ship's mate's station, HARD_MATE_AT, now [200, 150] -- the station the hard game gives its mate; credited, it becomes [200, 100]",
        /const HARD_MATE_AT = Object\.freeze\(\[200, (?!100\])\d+\]\);/.test(page) && /station: state\.escort === "pair" \? MATE_STATIONS\[state\.mate\] : HARD_MATE_AT/.test(page)
        && S.GAME_CHANGE.fight === null && /200 m ahead and 100 m off/.test(S.GAME_CHANGE.text));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["hider", "wary"].flatMap((s) => Array.from({ length: 10 }, (_, i) => ({ sub: s, trial: i % 2, now: 0, trialSunk: i % 2, nowSunk: 0, trialLost: 0, nowLost: i === 3 ? 1 : 0 }))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: trial less now, by sub; sunk and lost at each", Math.abs(r.pooled.mean - 0.5) < 1e-12 && Object.keys(r.parts).join() === "hider,wary" && r.sunk.trial === 10 && r.sunk.now === 0 && r.lost.now === 2 && r.lost.trial === 0
        && S.readingOf(rows.map((x) => ({ ...x, trial: -x.trial }))).pooled.mean < 0, JSON.stringify(r.pooled));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(src, "pairOf(seed")); }
done();
// SABOTAGE LOG (2026-12-05, before any pair): 13 mutants planted in tools/ship/takeSubShipMateTight.mjs, every one went red -- the trial station moved either way
//   (the set-up row); NOW the short study's old 250 m-ahead station (the set-up and same-fight rows); seeds on the short study's range, 127 seeds (the seeds row);
//   the rule at z 1.5, no sub veto (the rule row); trial less now reversed, the sunk counts swapped (the arithmetic row); the fight blind to the station, the
//   pair's stations swapped (the pair row); the once-guard gone (the once row); the game change's text without the new station (the decides row).
