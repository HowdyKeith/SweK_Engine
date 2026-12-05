// WebGLEngine/tools/ship/takeSubShipMateShort-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipMateShort-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE MATE-SHORT STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipMateShort.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipMateShort.mjs";
import * as CL from "./takeSubShipMateClose.mjs";
import * as PAIR from "./takeSubShipPair.mjs";
import * as SC from "./studyCheck.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipMateShort.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipMateShort-selfcheck -- the hard ship's mate 200 m ahead against 250 m ahead, at 150 m off, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipMateShort", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && new Set(S.SEEDS).size === 128 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    ok("!! THE HARD-MATE STUDIES' SET-UP: their five subs, the hard ship at the credited numbers with the K-gun, the mate with the K-gun; TRIAL [200, 150], NOW the close study's credited [250, 150]",
        S.SUBS === PAIR.SUBS && Object.keys(S.SUBS).length === 5 && S.HARD === PAIR.HARD && S.HARD.kgun === true && Object.keys(HELM.HEDGEHOG_CREDITED).every((k) => S.HARD[k] === HELM.HEDGEHOG_CREDITED[k])
        && S.TRIAL[0] === 200 && S.TRIAL[1] === 150 && S.NOW === CL.CLOSE && S.NOW[0] === 250 && S.NOW[1] === 150 && CL.scenarioAt(2301, S.TRIAL).escorts[0].opts.kgun === true);
    // the fight at NOW is the close study's own at its credited station, game for game, and at TRIAL the mate is where TRIAL puts it
    const same = [2301, 2302, 2303].every((seed) => ["hider", "trained"].every((s) => JSON.stringify(S.fight(seed, s, S.NOW)) === JSON.stringify(CL.fight(seed, s, CL.CLOSE))));
    ok("!! AT 250 M AHEAD IT IS THE CLOSE STUDY'S FIGHT, game for game (2301-2303, the hider and the trained sub)", same);
    // exploration seed 2317 against the trained sub: 200 m ahead the sub is sunk (+1), 250 m ahead the lead is lost (-1)
    const r = S.pairOf(2317, "trained");
    ok("!! A PAIR IS THE SAME SEED AND SUB AT EACH STATION, the value +1 the sub sunk, -1 the lead lost (2317, the trained sub: 200 m ahead +1, 250 m ahead -1)",
        r.trial === 1 && r.trialSunk === 1 && r.trialLost === 0 && r.now === -1 && r.nowLost === 1 && r.nowSunk === 0, JSON.stringify(r));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    // (2026-12-05, read: CREDITED) the page took it: HARD_MATE_AT [200, 150]
    ok("!! WHAT IT DECIDES: the hard ship's mate's station, HARD_MATE_AT -- the station the hard game gives its mate; credited, 200 m ahead: [200, .] (125 m off since, from tools/ship/takeSubShipMateMid.mjs)",
        /const HARD_MATE_AT = Object\.freeze\(\[200, \d+\]\);/.test(page) && /station: state\.escort === "pair" \? MATE_STATIONS\[state\.mate\] : HARD_MATE_AT/.test(page)
        && S.GAME_CHANGE.fight === null && /200 m ahead and 150 m off/.test(S.GAME_CHANGE.text));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["hider", "wary"].flatMap((s) => Array.from({ length: 10 }, (_, i) => ({ sub: s, trial: i % 2, now: 0, trialSunk: i % 2, nowSunk: 0, trialLost: 0, nowLost: i === 3 ? 1 : 0 }))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: 200 m ahead less 250 m ahead, by sub; sunk and lost at each", Math.abs(r.pooled.mean - 0.5) < 1e-12 && Object.keys(r.parts).join() === "hider,wary" && r.sunk.trial === 10 && r.sunk.now === 0 && r.lost.now === 2 && r.lost.trial === 0
        && S.readingOf(rows.map((x) => ({ ...x, trial: -x.trial }))).pooled.mean < 0, JSON.stringify(r.pooled));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(src, "pairOf(seed")); }
done();
// SABOTAGE LOG (2026-12-05, before any pair): 13 mutants planted in tools/ship/takeSubShipMateShort.mjs, every one went red -- the trial station moved either way
//   (the set-up row); NOW the old 250 m-off station (the set-up, same-fight and pair rows); seeds on the close study's range, 127 seeds (the seeds row); the rule at
//   z 1.5, no sub veto (the rule row); trial less now reversed, the sunk counts swapped (the arithmetic row); the fight blind to the station, the pair's stations
//   swapped (the pair row); the once-guard gone (the once row); the game change's text without the new station (the decides row).
// SABOTAGE LOG (2026-12-05, read and credited -- the decides row now holds the page to it): 2 mutants in sub-vs-ship3d.html, both RED -- HARD_MATE_AT back at
//   [250, 150]; the hard game giving its mate [250, 150] instead of HARD_MATE_AT.
