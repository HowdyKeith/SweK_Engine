// WebGLEngine/tools/ship/takeSubShipPairStation-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipPairStation-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE PAIR-MISSION MATE-STATION STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipPairStation.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT (the mission's sub, your mate, the stand-ins)  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipPairStation.mjs";
import * as SC from "./studyCheck.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipPairStation-selfcheck -- the pair mission's mate-station study, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipPairStation", S.SEEDS); ok("!! 64 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 64 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8"), mission = (page.match(/huntHider: Object\.freeze\(\{[^\n]*?set: (\{[^}]*\})/) || [])[1] || "";
    ok("!! THE MISSION'S SET-UP (sub-vs-ship3d.html huntHider): you the ship, a hedgehog corvette, the hider against you, your mate the pair escort; THE PAGE'S THREE STATIONS",
        /you: "ship"/.test(mission) && /cls: "corvette"/.test(mission) && /helm: "hedgehog"/.test(mission) && /sub: "hider"/.test(mission) && /escort: "pair"/.test(mission) && JSON.stringify(S.STATIONS) === '{"astern":[-250,250],"abeam":[0,300],"ahead":[250,250]}' && JSON.stringify(S.LEADS) === '{"A":"abeam","B":"ahead"}', mission);
    const mates = Object.keys(S.STATIONS).map((st) => S.scenarioOf(2301, st).escorts);
    ok("!! YOUR MATE: one hedgehog corvette with the K-gun at its default numbers, at each station in turn (either side); THE STAND-INS the page's hedgehog (the K-gun) and the credited numbers with it",
        mates.every((e, i) => e.length === 1 && e[0].cls === "corvette" && e[0].helm === "hedgehog" && JSON.stringify(e[0].opts) === '{"kgun":true}' && e[0].station[0] === Object.values(S.STATIONS)[i][0] && Math.abs(e[0].station[1]) === Object.values(S.STATIONS)[i][1])
        && JSON.stringify(S.STAND_INS.default) === '{"kgun":true}' && S.STAND_INS.hard.kgun === true && Object.entries(HELM.HEDGEHOG_CREDITED).every(([k, v]) => S.STAND_INS.hard[k] === v), JSON.stringify(mates[0]));
    const a = S.rowOf(2301, "default"), b = S.rowOf(2303, "hard");   // exploration seeds where the station decides it
    ok("!! THE STATION AND THE STAND-IN ARE FLOWN: on 2301 the default stand-in sinks the hider only with the mate astern; on 2303 the credited one only with it abeam",
        a.astern === 1 && a.abeam === 0 && a.ahead === 0 && b.astern === 0 && b.abeam === 1 && b.ahead === 0, JSON.stringify([a, b]));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO STAND-IN AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const row = (standIn, astern, abeam, ahead) => ({ standIn, astern, abeam, ahead, asternSunk: +(astern > 0), abeamSunk: +(abeam > 0), aheadSunk: +(ahead > 0), asternLost: +(astern < 0), abeamLost: +(abeam < 0), aheadLost: +(ahead < 0) });
    const r = S.readingOf(["default", "hard"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, 0, i % 2 ? 1 : 0, i % 4 ? 1 : 0))));
    ok("!! THE READING'S ARITHMETIC: each lead its station less astern, by stand-in; the hider sunk at each station", Math.abs(r.A.pooled.mean - 0.5) < 1e-12 && Math.abs(r.B.pooled.mean - 0.75) < 1e-12 && Object.keys(r.A.parts).join() === "default,hard" && r.sunk.abeam === 20 && r.sunk.ahead === 30 && r.sunk.astern === 0, JSON.stringify([r.A.pooled.mean, r.B.pooled.mean, r.sunk]));
    const flat = S.readingOf(["default", "hard"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, 0, i % 2 ? 1 : -1, i % 2 ? -1 : 1))));
    ok("!! THE STATION DECIDED: both credited, the larger lead's (ahead here); neither, astern", r.A.credited && r.B.credited && r.station === "ahead" && flat.station === "astern", `${r.station} ${flat.station}`);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipPairStation.mjs"), "utf8"), "rowOf(seed")); }
done();



// SABOTAGE LOG (2026-12-03, before any pair): 9 mutants, all RED -- exploration seeds; 32 seeds; the mate without the K-gun; the stand-in ignored; the co3 sub for
// the hider; credited without the no-stand-in clause; the lead reversed (2 red); both credited, the smaller lead's; no once guard. (A first "attacker for the
// hider" mutant set a number the hider does not have -- it flew the same sub, so it was no mutant; the co3 sub swapped in is.)
