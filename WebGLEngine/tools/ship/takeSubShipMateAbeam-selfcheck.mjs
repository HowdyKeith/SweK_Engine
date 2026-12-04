// WebGLEngine/tools/ship/takeSubShipMateAbeam-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipMateAbeam-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE MATE-ABEAM STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipMateAbeam.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipMateAbeam.mjs";
import * as MS from "./takeSubShipMateStation.mjs";
import * as PAIR from "./takeSubShipPair.mjs";
import * as SC from "./studyCheck.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipMateAbeam.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipMateAbeam-selfcheck -- the hard ship's mate abeam against ahead, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipMateAbeam", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && new Set(S.SEEDS).size === 128 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    ok("!! THE STATION STUDY'S FIGHT: its five subs, abeam [0, 300] and ahead [250, 250], the mate with the K-gun", S.SUBS === PAIR.SUBS && Object.keys(S.SUBS).length === 5 && S.STATIONS === MS.STATIONS
        && MS.STATIONS.abeam[0] === 0 && MS.STATIONS.abeam[1] === 300 && MS.STATIONS.ahead[0] === 250 && /return stationFight\(seed, subName, station\);/.test(src) && MS.scenarioOf(2301, "abeam").escorts[0].opts.kgun === true);
    // exploration seed 2303 against the trained sub: abeam the sub is sunk (+1), ahead the lead is lost (-1)
    const r = S.pairOf(2303, "trained");
    ok("!! A PAIR IS THE SAME SEED AND SUB AT EACH STATION, the value +1 the sub sunk, -1 the lead lost (2303, the trained sub: abeam +1, ahead -1)",
        r.abeam === 1 && r.abeamSunk === 1 && r.abeamLost === 0 && r.ahead === -1 && r.aheadLost === 1 && r.aheadSunk === 0, JSON.stringify(r));
    // and abeam is abeam, not astern: 2308 against the hider, abeam the sub gets away (0), astern it is sunk (+1), ahead it gets away (0)
    const h = S.pairOf(2308, "hider");
    ok("!! ABEAM IS ABEAM, NOT ASTERN (2308, the hider: abeam 0 -- astern would be +1 -- ahead 0)", h.abeam === 0 && h.ahead === 0 && MS.fight(2308, "hider", "astern").value === 1, JSON.stringify(h));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    ok("!! WHAT IT DECIDES: the hard ship's mate keeps station ahead now (HARD_MATE_STATION) -- credited, it moves abeam", /const HARD_MATE_STATION = "ahead";/.test(page) && S.GAME_CHANGE.fight === null && /abeam/.test(S.GAME_CHANGE.text));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["hider", "wary"].flatMap((s) => Array.from({ length: 10 }, (_, i) => ({ sub: s, abeam: i % 2, ahead: 0, abeamSunk: i % 2, aheadSunk: 0, abeamLost: 0, aheadLost: i === 3 ? 1 : 0 }))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: abeam less ahead, by sub; sunk and lost at each", Math.abs(r.pooled.mean - 0.5) < 1e-12 && Object.keys(r.parts).join() === "hider,wary" && r.sunk.abeam === 10 && r.sunk.ahead === 0 && r.lost.ahead === 2 && r.lost.abeam === 0
        && S.readingOf(rows.map((x) => ({ ...x, abeam: -x.abeam }))).pooled.mean < 0, JSON.stringify(r.pooled));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(src, "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-04, before any pair): 9 mutants, all RED -- exploration seeds; the agree study's seeds; 64 seeds; the stations swapped; the lead
// reversed; credited without the sub clause; no once guard; a different fight (the value without the loss, 2 red). ASTERN FOR ABEAM was GREEN at first: on
// 2303 against the trained sub astern scores +1 as abeam does. A second pair, 2308 against the hider, where astern sinks the sub and abeam does not: red.
