// WebGLEngine/tools/ship/takeSubShipPairAbeam-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipPairAbeam-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE PAIR-MISSION ABEAM STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipPairAbeam.mjs), on the shared rows (tools/ship/studyCheck.mjs). Its fight is the
// pair-station study's (held by tools/ship/takeSubShipPairStation-selfcheck.mjs); this holds what is its own.
//   1 THE SEEDS  2 THE SAME FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipPairAbeam.mjs";
import * as PS from "./takeSubShipPairStation.mjs";
import * as SC from "./studyCheck.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipPairAbeam-selfcheck -- the pair-mission abeam study, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipPairAbeam", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S (THE PAIR-STATION STUDY'S TOO) AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && sc.ok && S.SEEDS.every((s) => !PS.SEEDS.includes(s)), sc.detail); }
console.log("2. THE SAME FIGHT");
{
    const p = S.pairOf(2301, "default"), q = PS.rowOf(2301, "default"), h = S.pairOf(2303, "hard");   // exploration seeds where the station decides it
    ok("!! THE PAIR-STATION STUDY'S FIGHT AND STAND-INS, UNCHANGED; ASTERN AND ABEAM FLOWN (2301 default: the hider sunk only astern; 2303 hard: only abeam); ITS OWN READING FILE",
        S.fight === PS.fight && S.STAND_INS === PS.STAND_INS && p.astern === q.astern && p.abeam === q.abeam && p.astern === 1 && p.abeam === 0 && h.astern === 0 && h.abeam === 1 && S.READING !== PS.READING && /takeSubShipPairAbeam\.reading\.json$/.test(S.READING), JSON.stringify([p, h]));
    ok("!! NO GAME CHANGE: the study decides the notes, not the page", !("GAME_CHANGE" in S));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO STAND-IN AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["default", "hard"].flatMap((s) => Array.from({ length: 10 }, (_, i) => ({ standIn: s, astern: 0, abeam: i % 2, asternSunk: 0, abeamSunk: i % 2, asternLost: 0, abeamLost: 0 }))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: abeam less astern, by stand-in; the hider sunk at each", Math.abs(r.pooled.mean - 0.5) < 1e-12 && r.sunk.abeam === 10 && r.sunk.astern === 0 && Object.keys(r.parts).join() === "default,hard", JSON.stringify(r.sunk));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipPairAbeam.mjs"), "utf8"), "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-04, before any pair): 7 mutants, all RED -- the pair-station study's seeds; 64 seeds; ahead flown for abeam; credited without the
// no-stand-in clause; the lead reversed; a game change claimed; no once guard.
