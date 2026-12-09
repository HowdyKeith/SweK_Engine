// WebGLEngine/tools/ship/takeSubShipMateMid-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipMateMid-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE MATE-MID STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipMateMid.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipMateMid.mjs";
import * as SH from "./takeSubShipMateShort.mjs";
import * as CL from "./takeSubShipMateClose.mjs";
import * as PAIR from "./takeSubShipPair.mjs";
import * as SC from "./studyCheck.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipMateMid.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipMateMid-selfcheck -- the hard ship's mate at 200 m ahead, 125 m off against 200 m ahead and 150 m off, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipMateMid", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && new Set(S.SEEDS).size === 128 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    ok("!! THE HARD-MATE STUDIES' SET-UP: their five subs, the hard ship at the credited numbers with the K-gun, the mate with the K-gun; TRIAL [200, 125], NOW the short study's credited [200, 150]",
        S.SUBS === PAIR.SUBS && Object.keys(S.SUBS).length === 5 && S.HARD === PAIR.HARD && S.HARD.kgun === true && Object.keys(HELM.HEDGEHOG_CREDITED).every((k) => S.HARD[k] === HELM.HEDGEHOG_CREDITED[k])
        && S.TRIAL[0] === 200 && S.TRIAL[1] === 125 && S.NOW === SH.TRIAL && S.NOW[0] === 200 && S.NOW[1] === 150 && CL.scenarioAt(2301, S.TRIAL).escorts[0].opts.kgun === true);
    // the fight at NOW is the short study's own at its credited station, game for game
    const same = [2301, 2302, 2303].every((seed) => ["hider", "trained"].every((s) => JSON.stringify(S.fight(seed, s, S.NOW)) === JSON.stringify(SH.fight(seed, s, SH.TRIAL))));
    ok("!! AT 200 M AHEAD AND 150 M OFF IT IS THE SHORT STUDY'S FIGHT, game for game (2301-2303, the hider and the trained sub)", same);
    // exploration seed 2317 against the trained sub: 125 m off the lead is lost (-1), 150 m off the sub is sunk (+1)
    const r = S.pairOf(2317, "trained");
    ok("!! A PAIR IS THE SAME SEED AND SUB AT EACH STATION, the value +1 the sub sunk, -1 the lead lost (2317, the trained sub: 125 m off -1, 150 m off +1)",
        r.trial === -1 && r.trialLost === 1 && r.trialSunk === 0 && r.now === 1 && r.nowSunk === 1 && r.nowLost === 0, JSON.stringify(r));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    // (2026-12-05, read: CREDITED) the page took it: HARD_MATE_AT [200, 125]
    ok("!! WHAT IT DECIDES: the hard ship's mate's station, HARD_MATE_AT -- the station the hard game gives its mate; credited, 200 m ahead and 125 m off: [200, 125]",
        /const HARD_MATE_AT = Object\.freeze\(\[200, 125\]\);/.test(page) && /station: state\.escort === "pair" \? MATE_STATIONS\[state\.mate\] : HARD_MATE_AT/.test(page)
        && S.GAME_CHANGE.fight === null && /200 m ahead and 125 m off/.test(S.GAME_CHANGE.text));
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
// SABOTAGE LOG (2026-12-05, before any pair): 13 mutants planted in tools/ship/takeSubShipMateMid.mjs, every one went red -- the trial station moved either way
//   (the set-up and pair rows); NOW the short study's old 250 m-ahead station (the set-up, same-fight and pair rows); seeds on the short study's range, 127 seeds
//   (the seeds row); the rule at z 1.5, no sub veto (the rule row); trial less now reversed, the sunk counts swapped (the arithmetic row); the fight blind to the
//   station, the pair's stations swapped (the pair row); the once-guard gone (the once row); the game change's text without the new station (the decides row).
// SABOTAGE LOG (2026-12-05, read and credited -- the decides row now holds the page to it): 2 mutants in sub-vs-ship3d.html, both RED -- HARD_MATE_AT back at
//   [200, 150]; the hard game giving its mate [200, 150] instead of HARD_MATE_AT.
