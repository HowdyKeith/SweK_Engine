// WebGLEngine/tools/ship/takeSubShipPairMate-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipPairMate-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE PAIR MISSION'S MATE AHEAD AGAINST ABEAM, HELD BEFORE ANY PAIR (tools/ship/takeSubShipPairMate.mjs), on the shared rows (tools/ship/studyCheck.mjs). Its fight
// is the pair-station study's (held by tools/ship/takeSubShipPairStation-selfcheck.mjs); this holds what is its own.
//   1 THE SEEDS  2 THE SAME FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipPairMate.mjs";
import * as PS from "./takeSubShipPairStation.mjs";
import * as PA from "./takeSubShipPairAbeam.mjs";
import * as SC from "./studyCheck.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipPairMate-selfcheck -- the pair mission's mate ahead against abeam, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipPairMate", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S (THE PAIR-STATION AND PAIR-ABEAM STUDIES' TOO) AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && sc.ok && S.SEEDS.every((s) => !PS.SEEDS.includes(s) && !PA.SEEDS.includes(s)), sc.detail); }
console.log("2. THE SAME FIGHT");
{
    const h = S.pairOf(2303, "hard"), q = PS.rowOf(2303, "hard"), d = S.pairOf(2305, "default"), e = S.pairOf(2303, "default");   // exploration seeds where the station decides it
    ok("!! THE PAIR-STATION STUDY'S FIGHT AND STAND-INS, UNCHANGED; ABEAM AND AHEAD FLOWN (2303 the credited stand-in: the hider sunk only abeam, not astern; 2305 the default: only ahead; 2303 the default: neither -- the stand-in flown); ITS OWN READING FILE",
        S.fight === PS.fight && S.STAND_INS === PS.STAND_INS && h.abeam === q.abeam && h.ahead === q.ahead && q.astern === 0 && h.abeam === 1 && h.ahead === 0 && d.abeam === 0 && d.ahead === 1 && e.abeam === e.ahead
        && S.READING !== PS.READING && /takeSubShipPairMate\.reading\.json$/.test(S.READING), JSON.stringify([h, d]));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    ok("!! WHAT IT DECIDES: your mate starts ahead now (sub-vs-ship3d.html state.mate's default); only B (abeam over ahead) changes it", /state\.mate = pick\(q\.get\("mate"\), MATES, "ahead"\)/.test(page) && S.GAME_CHANGE.fight === "B" && /abeam/.test(S.GAME_CHANGE.text) && !Array.isArray(S.GAME_CHANGE), S.GAME_CHANGE.text);
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO STAND-IN AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const row = (standIn, abeam, ahead) => ({ standIn, abeam, ahead, abeamSunk: +(abeam > 0), aheadSunk: +(ahead > 0), abeamLost: +(abeam < 0), aheadLost: +(ahead < 0) });
    const r = S.readingOf(["default", "hard"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, i % 2, 0))));
    ok("!! THE READING'S ARITHMETIC: B abeam less ahead, A its reverse, by stand-in; the hider sunk at each", Math.abs(r.B.pooled.mean - 0.5) < 1e-12 && Math.abs(r.A.pooled.mean + 0.5) < 1e-12 && Object.keys(r.B.parts).join() === "default,hard" && r.sunk.abeam === 20 && r.sunk.ahead === 0, JSON.stringify([r.A.pooled.mean, r.B.pooled.mean, r.sunk]));
    const back = S.readingOf(["default", "hard"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, 0, i % 2)))), flat = S.readingOf(["default", "hard"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, i % 2, (i >> 1) % 2))));
    ok("!! THE STATION DECIDED: B credited, abeam; A credited or neither, ahead", r.B.credited && r.station === "abeam" && back.A.credited && back.station === "ahead" && !flat.A.credited && !flat.B.credited && flat.station === "ahead", `${r.station} ${back.station} ${flat.station}`);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipPairMate.mjs"), "utf8"), "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-04, before any pair): 10 mutants, all RED -- the pair-abeam study's seeds; 64 seeds; astern flown for abeam; the stand-in ignored (GREEN at
// first: on 2305 both stand-ins agree -- the row now also flies 2303, where they do not); credited without the no-stand-in clause; B reversed (2 red); A credited
// moving your mate abeam; the game change on A; no once guard.
