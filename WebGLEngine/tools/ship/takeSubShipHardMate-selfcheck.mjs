// WebGLEngine/tools/ship/takeSubShipHardMate-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipHardMate-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE HARD MATE ABEAM AGAINST AHEAD, HELD BEFORE ANY PAIR (tools/ship/takeSubShipHardMate.mjs), on the shared rows (tools/ship/studyCheck.mjs). Its fight is the
// mate-station study's (held by tools/ship/takeSubShipMateStation-selfcheck.mjs); this holds what is its own.
//   1 THE SEEDS  2 THE SAME FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipHardMate.mjs";
import * as MS from "./takeSubShipMateStation.mjs";
import * as SC from "./studyCheck.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipHardMate-selfcheck -- the hard mate abeam against ahead, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipHardMate", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S (THE MATE-STATION STUDY'S TOO) AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && sc.ok && S.SEEDS.every((s) => !MS.SEEDS.includes(s)), sc.detail); }
console.log("2. THE SAME FIGHT");
{
    const t = S.pairOf(2303, "hider"), m = MS.rowOf(2303, "hider"), h = S.pairOf(2305, "hider");   // exploration seeds where the station decides it
    ok("!! THE MATE-STATION STUDY'S FIGHT, SUBS AND STATIONS, UNCHANGED; ABEAM AND AHEAD FLOWN (2303: the hider sunk only abeam -- not astern, not ahead; 2305: only ahead); ITS OWN READING FILE",
        S.fight === MS.fight && S.STATIONS === MS.STATIONS && Object.keys(S.SUBS).length === 5 && t.abeam === m.abeam && t.ahead === m.ahead && m.astern === 0 && t.abeam === 1 && t.ahead === 0 && h.abeam === 0 && h.ahead === 1
        && S.READING !== MS.READING && /takeSubShipHardMate\.reading\.json$/.test(S.READING), JSON.stringify([t, h]));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    ok("!! WHAT IT DECIDES: the page's hard mate sails ahead now (sub-vs-ship3d.html HARD_MATE_STATION); only B (abeam over ahead) changes it", /const HARD_MATE_STATION = "ahead";/.test(page) && S.GAME_CHANGE.fight === "B" && /abeam/.test(S.GAME_CHANGE.text) && !Array.isArray(S.GAME_CHANGE), S.GAME_CHANGE.text);
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const row = (sub, abeam, ahead) => ({ sub, abeam, ahead, abeamSunk: +(abeam > 0), aheadSunk: +(ahead > 0), abeamLost: +(abeam < 0), aheadLost: +(ahead < 0) });
    const r = S.readingOf(["hider", "wary"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, i % 2, 0))));
    ok("!! THE READING'S ARITHMETIC: B abeam less ahead, A its reverse, by sub; the sub sunk at each", Math.abs(r.B.pooled.mean - 0.5) < 1e-12 && Math.abs(r.A.pooled.mean + 0.5) < 1e-12 && Object.keys(r.B.parts).join() === "hider,wary" && r.sunk.abeam === 20 && r.sunk.ahead === 0, JSON.stringify([r.A.pooled.mean, r.B.pooled.mean, r.sunk]));
    const back = S.readingOf(["hider", "wary"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, 0, i % 2)))), flat = S.readingOf(["hider", "wary"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, i % 2, (i >> 1) % 2))));
    ok("!! THE STATION DECIDED: B credited, abeam; A credited or neither, ahead", r.B.credited && r.station === "abeam" && back.A.credited && back.station === "ahead" && !flat.A.credited && !flat.B.credited && flat.station === "ahead", `${r.station} ${back.station} ${flat.station}`);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipHardMate.mjs"), "utf8"), "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-04, before any pair): 10 mutants, all RED -- the mate-station study's seeds; 64 seeds; astern flown for abeam (GREEN at first: on 2303 the
// trained sub, astern and abeam agree -- the row now flies the hider there, sunk only abeam); credited without the no-sub clause; B reversed (2 red); A credited
// moving the mate abeam; the game change on A; no once guard.
