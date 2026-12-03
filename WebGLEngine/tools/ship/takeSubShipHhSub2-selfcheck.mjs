// WebGLEngine/tools/ship/takeSubShipHhSub2-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipHhSub2-selfcheck.mjs      (seconds; flies one fight, none of the study's)
//
// THE SECOND HEDGEHOG-SCREEN-SUB STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipHhSub2.mjs), on the shared rows (tools/ship/studyCheck.mjs). Its fight and
// arithmetic are the first study's (held by tools/ship/takeSubShipHhSub-selfcheck.mjs); this holds what is its own: 64 new seeds, the same fight, its own reading.
//   1 THE SEEDS  2 THE SAME FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipHhSub2.mjs";
import * as S1 from "./takeSubShipHhSub.mjs";
import * as SC from "./studyCheck.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipHhSub2-selfcheck -- the second hedgehog-screen-sub study, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipHhSub2", S.SEEDS); ok("!! 64 SEEDS, CLEAR OF EVERY OTHER STUDY'S (THE FIRST ONE'S TOO) AND EVERY FLOWN RANGE", S.SEEDS.length === 64 && new Set(S.SEEDS).size === 64 && sc.ok && S.SEEDS.every((s) => !S1.SEEDS.includes(s)), sc.detail); }
console.log("2. THE SAME FIGHT");
{
    const p = S.pairOf(2301, "screen-hh"), q = S1.pairOf(2301, "screen-hh");
    ok("!! THE FIRST STUDY'S FIGHT AND SCREENS, UNCHANGED (2301, the hedgehog screen: the same pair); ITS OWN READING FILE, NOT THE FIRST'S",
        S.pairOf === S1.pairOf && S.readingOf === S1.readingOf && JSON.stringify(p) === JSON.stringify(q) && p.hh !== p.attacker && JSON.stringify(S.SCREENS) === '["screen-hh","screen"]' && S.READING !== S1.READING && /takeSubShipHhSub2\.reading\.json$/.test(S.READING), JSON.stringify(p));
}
console.log("3. THE RULES");
{ ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SCREEN AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail); }
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipHhSub2.mjs"), "utf8"), "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-03, before any pair): 6 mutants, all RED -- the first study's seeds; 32 seeds again; exploration seeds; the first study's reading file;
// a fight of its own; no once guard.
