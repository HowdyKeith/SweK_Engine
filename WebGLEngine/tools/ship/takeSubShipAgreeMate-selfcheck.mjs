// WebGLEngine/tools/ship/takeSubShipAgreeMate-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipAgreeMate-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE AGREE-HOLD MATE STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipAgreeMate.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipAgreeMate.mjs";
import * as MS from "./takeSubShipMateStation.mjs";
import * as PAIR from "./takeSubShipPair.mjs";
import * as SC from "./studyCheck.mjs";
import * as FIGHT from "./shipHelmReactFight.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipAgreeMate.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipAgreeMate-selfcheck -- the agree-hold mate against the plain mate, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipAgreeMate", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && new Set(S.SEEDS).size === 128 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    ok("!! THE HARD-MATE STUDIES' SET-UP: their five subs, the hard ship at the credited numbers with the K-gun, the mate ahead with the K-gun",
        S.SUBS === PAIR.SUBS && Object.keys(S.SUBS).length === 5 && S.HARD === PAIR.HARD && S.HARD.kgun === true && Object.keys(HELM.HEDGEHOG_CREDITED).every((k) => S.HARD[k] === HELM.HEDGEHOG_CREDITED[k])
        && /const sc = scenarioOf\(seed, "ahead"\)/.test(src) && MS.STATIONS.ahead[0] === 250 && MS.scenarioOf(2301, "ahead").escorts[0].opts.kgun === true);
    // the agree-hold mate is the one MEASURED_AGREE_FIGHT recorded (10 degrees)
    const games = []; for (let seed = 2301; seed <= 2308; seed++) for (const sub of ["trained", "wary"]) { const p = S.fight(seed, sub, false), f = S.fight(seed, sub, true); games.push(p.value !== f.value || p.sunk !== f.sunk); }
    ok("!! THE TWO MATES ARE FLOWN: the agree-hold one at 10 degrees (MEASURED_AGREE_FIGHT's), and on the exploration seeds some games come out differently", S.AGREE === FIGHT.MEASURED_AGREE_FIGHT.agree && games.some(Boolean), String(games.filter(Boolean).length));
    // exploration seed 2303 against the trained sub: with the plain mate the lead is lost and the sub gets away (-1), with the agree-hold one the sub is sunk (+1)
    const r = S.pairOf(2303, "trained");
    ok("!! A PAIR IS THE SAME SEED AND SUB WITH EACH MATE, the value +1 the sub sunk, -1 the lead lost (2303, the trained sub: plain -1, agree-hold +1)",
        r.plain === -1 && r.plainLost === 1 && r.plainSunk === 0 && r.agree === 1 && r.agreeSunk === 1 && r.agreeLost === 0, JSON.stringify(r));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    ok("!! WHAT IT DECIDES: the hard ship's mate (hardPair()) sails the plain helm now -- the page gives the duel no escortHelm for it", /const HARD_MATE_STATION = "ahead";/.test(page) && S.GAME_CHANGE.fight === null && /Hard, as the sub/.test(S.GAME_CHANGE.text));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["hider", "wary"].flatMap((s) => Array.from({ length: 10 }, (_, i) => ({ sub: s, agree: i % 2, plain: 0, agreeSunk: i % 2, plainSunk: 0, agreeLost: 0, plainLost: i === 3 ? 1 : 0 }))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: agree-hold less plain, by sub; sunk and lost at each", Math.abs(r.pooled.mean - 0.5) < 1e-12 && Object.keys(r.parts).join() === "hider,wary" && r.sunk.agree === 10 && r.sunk.plain === 0 && r.lost.plain === 2 && r.lost.agree === 0
        && S.readingOf(rows.map((x) => ({ ...x, agree: -x.agree }))).pooled.mean < 0, JSON.stringify(r.pooled));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(src, "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-04, before any pair): 10 mutants, all RED -- exploration seeds; the faint study's seeds; 64 seeds; the mate abeam (2 red); the agree
// mate never flown (2); 20 degrees; the lead reversed; credited without the sub clause; no once guard; the value without the loss. (The pair row flies 2303
// against the trained sub from the start -- the faint study's sabotage found 2301 against the hider plays the same game with either mate.)
