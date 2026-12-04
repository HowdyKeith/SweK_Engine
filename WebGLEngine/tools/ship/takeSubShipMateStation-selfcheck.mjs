// WebGLEngine/tools/ship/takeSubShipMateStation-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipMateStation-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE MATE-STATION STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipMateStation.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT (the page's three stations, the page's hard ship and mate)  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipMateStation.mjs";
import * as SC from "./studyCheck.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipMateStation-selfcheck -- the mate-station study, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipMateStation", S.SEEDS); ok("!! 32 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 32 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8"), m = page.match(/const MATE_STATIONS = Object\.freeze\(\{ astern: Object\.freeze\((\[[^\]]*\])\), abeam: Object\.freeze\((\[[^\]]*\])\), ahead: Object\.freeze\((\[[^\]]*\])\) \}\)/);
    const pageSt = m && { astern: JSON.parse(m[1]), abeam: JSON.parse(m[2]), ahead: JSON.parse(m[3]) };
    ok("!! THE THREE STATIONS ARE THE PAGE'S (sub-vs-ship3d.html MATE_STATIONS); THE HARD SHIP THE CREDITED NUMBERS WITH THE K-GUN; THE LEADS ABEAM AND AHEAD, EACH LESS ASTERN",
        !!pageSt && JSON.stringify(S.STATIONS) === JSON.stringify(pageSt) && JSON.stringify(S.LEADS) === '{"A":"abeam","B":"ahead"}', JSON.stringify(pageSt));
    const { HARD } = await import("./takeSubShipPair.mjs");
    const mates = Object.keys(S.STATIONS).map((st) => S.scenarioOf(2301, st).escorts);
    ok("!! THE HARD SHIP: the credited hedgehog numbers and the K-gun; ITS MATE one hedgehog corvette with the K-gun, at each station in turn (either side: the scenario mirrors it by seed)", HARD.kgun === true && Object.entries(HELM.HEDGEHOG_CREDITED).every(([k, v]) => HARD[k] === v)
        && mates.every((e, i) => e.length === 1 && e[0].cls === "corvette" && e[0].helm === "hedgehog" && e[0].opts && e[0].opts.kgun === true && e[0].station[0] === Object.values(S.STATIONS)[i][0] && Math.abs(e[0].station[1]) === Object.values(S.STATIONS)[i][1]), JSON.stringify(mates[0]));
    const a = S.rowOf(2301, "trained"), b = S.rowOf(2303, "trained");   // exploration seeds where the station decides it
    ok("!! THE STATION IS FLOWN: the trained sub on 2301 sinks under abeam and ahead, not astern; on 2303 the lead is lost only with the mate ahead",
        a.astern === 0 && a.abeam === 1 && a.ahead === 1 && b.astern === 1 && b.abeam === 1 && b.ahead === -1 && b.aheadLost === 1, JSON.stringify([a, b]));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const row = (sub, astern, abeam, ahead) => ({ sub, astern, abeam, ahead, asternSunk: +(astern > 0), abeamSunk: +(abeam > 0), aheadSunk: +(ahead > 0), asternLost: +(astern < 0), abeamLost: +(abeam < 0), aheadLost: +(ahead < 0) });
    const rows = ["hider", "co3"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, 0, i % 4 ? 1 : 0, i % 2 ? 1 : 0))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: each lead its station less astern, by sub; sunk and lost counted at each station",
        Math.abs(r.A.pooled.mean - 0.75) < 1e-12 && Math.abs(r.B.pooled.mean - 0.5) < 1e-12 && Object.keys(r.A.parts).join() === "hider,co3" && r.sunk.abeam === 30 && r.sunk.ahead === 20 && r.sunk.astern === 0 && r.lost.astern === 0, JSON.stringify([r.A.pooled.mean, r.B.pooled.mean, r.sunk]));
    const flat = S.readingOf(["hider", "co3"].flatMap((s) => Array.from({ length: 20 }, (_, i) => row(s, 0, i % 2 ? 1 : -1, i % 2 ? -1 : 1))));
    ok("!! THE STATION DECIDED: both credited, the larger lead's (abeam here); neither, astern", r.A.credited && r.B.credited && r.station === "abeam" && !flat.A.credited && !flat.B.credited && flat.station === "astern", `${r.station} ${flat.station}`);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipMateStation.mjs"), "utf8"), "rowOf(seed")); }
done();



// SABOTAGE LOG (2026-12-03, before any pair): 8 mutants. 7 RED at first -- exploration seeds; abeam at the astern station (2 red); the lead ship at default
// numbers; credited without the no-sub clause; the lead reversed (2 red); both credited, the smaller lead's; no once guard. THE MATE WITHOUT THE K-GUN was GREEN:
// the two flown seeds came out the same without it. The scenario is now exported and its mate read (one hedgehog corvette, the K-gun, each station): red.
