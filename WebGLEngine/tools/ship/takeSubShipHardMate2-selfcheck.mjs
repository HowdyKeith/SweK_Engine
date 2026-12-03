// WebGLEngine/tools/ship/takeSubShipHardMate2-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipHardMate2-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE HARD MATE'S THREE STATIONS ON A FRESH RANGE, HELD BEFORE ANY ROW (tools/ship/takeSubShipHardMate2.mjs), on the shared rows (tools/ship/studyCheck.mjs). Its
// fight is the mate-station study's (held by tools/ship/takeSubShipMateStation-selfcheck.mjs); this holds what is its own.
//   1 THE SEEDS  2 THE SAME FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipHardMate2.mjs";
import * as MS from "./takeSubShipMateStation.mjs";
import * as HM from "./takeSubShipHardMate.mjs";
import * as SC from "./studyCheck.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipHardMate2-selfcheck -- the hard mate's three stations on a fresh range, before any row");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipHardMate2", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S (THE MATE-STATION AND HEAD-TO-HEAD STUDIES' TOO) AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && sc.ok && S.SEEDS.every((s) => !MS.SEEDS.includes(s) && !HM.SEEDS.includes(s)), sc.detail); }
console.log("2. THE SAME FIGHT");
{
    const h = S.rowOf(2303, "hider"), t = S.rowOf(2306, "trained");   // exploration seeds where the station decides it
    ok("!! THE MATE-STATION STUDY'S FIGHT, ROWS, SUBS AND STATIONS, UNCHANGED; ALL THREE STATIONS FLOWN (2303 the hider: sunk only abeam; 2306 the trained sub: the lead lost only abeam); ITS OWN READING FILE",
        S.fight === MS.fight && S.rowOf === MS.rowOf && S.STATIONS === MS.STATIONS && Object.keys(S.SUBS).length === 5 && h.astern === 0 && h.abeam === 1 && h.ahead === 0 && t.astern === 1 && t.abeam === -1 && t.ahead === 1
        && S.READING !== MS.READING && S.READING !== HM.READING && /takeSubShipHardMate2\.reading\.json$/.test(S.READING), JSON.stringify([h, t]));
    ok("!! NO GAME CHANGE: the study decides the notes, not the page", !("GAME_CHANGE" in S));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const row = (sub, astern, abeam, ahead) => ({ sub, astern, abeam, ahead, asternSunk: +(astern > 0), abeamSunk: +(abeam > 0), aheadSunk: +(ahead > 0), asternLost: +(astern < 0), abeamLost: +(abeam < 0), aheadLost: +(ahead < 0) });
    const r = S.readingOf(["hider", "wary"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, 0, i % 2, i % 4 ? 1 : 0))));
    ok("!! THE READING'S ARITHMETIC: A abeam less astern, B ahead less astern, C ahead less abeam, by sub; the sub sunk at each station",
        Math.abs(r.A.pooled.mean - 0.5) < 1e-12 && Math.abs(r.B.pooled.mean - 0.75) < 1e-12 && Math.abs(r.C.pooled.mean - 0.25) < 1e-12 && Object.keys(r.C.parts).join() === "hider,wary" && r.sunk.astern === 0 && r.sunk.abeam === 20 && r.sunk.ahead === 30,
        JSON.stringify([r.A.pooled.mean, r.B.pooled.mean, r.C.pooled.mean, r.sunk]));
    const level = S.readingOf(["hider", "wary"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, 0, i % 2, (i >> 1) % 2))));
    ok("!! THE VERDICT FOLLOWS C ALONE: credited, ahead is the station; not, level (A and B credited both times)", r.C.credited && r.verdict === "ahead is the station" && !level.C.credited && level.verdict === "ahead and abeam level" && level.A.credited && level.B.credited, `${r.verdict} / ${level.verdict}`);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any row", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipHardMate2.mjs"), "utf8"), "rowOf(seed")); }
done();



// SABOTAGE LOG (2026-12-04, before any row): 9 mutants, all RED -- the head-to-head study's seeds; 64 seeds; its own rows, every station flown astern; credited
// without the no-sub clause; C reversed (2 red); the verdict following B; a game change claimed; no once guard.
