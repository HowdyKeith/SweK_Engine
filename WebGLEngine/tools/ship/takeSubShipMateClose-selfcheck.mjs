// WebGLEngine/tools/ship/takeSubShipMateClose-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipMateClose-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE MATE-CLOSE STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipMateClose.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipMateClose.mjs";
import * as MS from "./takeSubShipMateStation.mjs";
import * as PAIR from "./takeSubShipPair.mjs";
import * as SC from "./studyCheck.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipMateClose.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipMateClose-selfcheck -- the hard ship's mate 150 m off against 250 m off, at 250 m ahead, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipMateClose", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && new Set(S.SEEDS).size === 128 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    ok("!! THE HARD-MATE STUDIES' SET-UP: their five subs, the hard ship at the credited numbers with the K-gun, the mate with the K-gun; CLOSE [250, 150], AHEAD the station study's [250, 250]",
        S.SUBS === PAIR.SUBS && Object.keys(S.SUBS).length === 5 && S.HARD === PAIR.HARD && S.HARD.kgun === true && Object.keys(HELM.HEDGEHOG_CREDITED).every((k) => S.HARD[k] === HELM.HEDGEHOG_CREDITED[k])
        && S.CLOSE[0] === 250 && S.CLOSE[1] === 150 && S.AHEAD === MS.STATIONS.ahead && S.scenarioAt(2301, S.CLOSE).escorts[0].opts.kgun === true);
    // the fight at AHEAD is the station study's own, game for game
    const same = [2301, 2302, 2303].every((seed) => ["hider", "trained"].every((s) => JSON.stringify(S.fight(seed, s, S.AHEAD)) === JSON.stringify(MS.fight(seed, s, "ahead"))));
    ok("!! AT 250 M IT IS THE STATION STUDY'S FIGHT, game for game (2301-2303, the hider and the trained sub)", same);
    // exploration seed 2303 against the trained sub: 150 m off the sub is sunk (+1), 250 m off the lead is lost (-1)
    const r = S.pairOf(2303, "trained");
    ok("!! A PAIR IS THE SAME SEED AND SUB AT EACH STATION, the value +1 the sub sunk, -1 the lead lost (2303, the trained sub: 150 m off +1, 250 m off -1)",
        r.close === 1 && r.closeSunk === 1 && r.closeLost === 0 && r.ahead === -1 && r.aheadLost === 1 && r.aheadSunk === 0, JSON.stringify(r));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    // (2026-12-05, read: CREDITED) the page took it: the hard ship's mate at HARD_MATE_AT [., 150], the station the hard game's mate is given (its distance ahead
    // since taken from tools/ship/takeSubShipMateShort.mjs: 200 m; and 125 m off from tools/ship/takeSubShipMateMid.mjs -- this study holds it at 100-199 m off, closer than 250)
    ok("!! WHAT IT DECIDES: the hard ship's mate keeps station ahead (HARD_MATE_STATION) -- and, credited, 150 m off: HARD_MATE_AT [250, 150], the station the hard game gives its mate",
        /const HARD_MATE_STATION = "ahead";/.test(page) && /const HARD_MATE_AT = Object\.freeze\(\[\d+, 1\d\d\]\);/.test(page) && /station: state\.escort === "pair" \? MATE_STATIONS\[state\.mate\] : HARD_MATE_AT/.test(page)
        && S.CLOSE[0] === 250 && S.CLOSE[1] === 150 && S.GAME_CHANGE.fight === null && /150 m off/.test(S.GAME_CHANGE.text));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["hider", "wary"].flatMap((s) => Array.from({ length: 10 }, (_, i) => ({ sub: s, close: i % 2, ahead: 0, closeSunk: i % 2, aheadSunk: 0, closeLost: 0, aheadLost: i === 3 ? 1 : 0 }))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: 150 m off less 250 m off, by sub; sunk and lost at each", Math.abs(r.pooled.mean - 0.5) < 1e-12 && Object.keys(r.parts).join() === "hider,wary" && r.sunk.close === 10 && r.sunk.ahead === 0 && r.lost.ahead === 2 && r.lost.close === 0
        && S.readingOf(rows.map((x) => ({ ...x, close: -x.close }))).pooled.mean < 0, JSON.stringify(r.pooled));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(src, "pairOf(seed")); }
done();
// SABOTAGE LOG (2026-12-04, before any pair): 13 mutants planted in tools/ship/takeSubShipMateClose.mjs, every one went red -- close at 200 m off, 300 m ahead,
//   no K-gun on the mate (the set-up row, and the pair row for the station); seeds on the far study's range, 127 seeds (the seeds row); the rule at z 1.5, no sub
//   veto (the rule row); close less ahead reversed, the sunk counts swapped (the arithmetic row); the value the sunk only (the 250 m and pair rows); the pair's
//   stations swapped (the pair row); the once-guard gone (the once row); the game change's text without "150 m off" (the decides row).
// SABOTAGE LOG (2026-12-05, read and credited -- the decides row now holds the page to it): 2 mutants in sub-vs-ship3d.html, both RED -- HARD_MATE_AT back at
//   [250, 250]; the hard game not giving its mate HARD_MATE_AT.
