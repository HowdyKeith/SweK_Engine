// WebGLEngine/tools/ship/takeSubShipFaintMate-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipFaintMate-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE FAINT-HOLD MATE STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipFaintMate.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipFaintMate.mjs";
import * as MS from "./takeSubShipMateStation.mjs";
import * as PAIR from "./takeSubShipPair.mjs";
import * as SC from "./studyCheck.mjs";
import * as FIGHT from "./shipHelmReactFight.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipFaintMate.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipFaintMate-selfcheck -- the faint-hold mate against the plain mate, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipFaintMate", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && new Set(S.SEEDS).size === 128 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    ok("!! THE HARD-MATE STUDIES' SET-UP: their five subs, the hard ship at the credited numbers with the K-gun, the mate ahead with the K-gun",
        S.SUBS === PAIR.SUBS && Object.keys(S.SUBS).length === 5 && S.HARD === PAIR.HARD && S.HARD.kgun === true && Object.keys(HELM.HEDGEHOG_CREDITED).every((k) => S.HARD[k] === HELM.HEDGEHOG_CREDITED[k])
        && /const sc = scenarioOf\(seed, "ahead"\)/.test(src) && MS.STATIONS.ahead[0] === 250 && MS.scenarioOf(2301, "ahead").escorts[0].opts.kgun === true);
    // the faint-hold mate is the one MEASURED_FAINT_FIGHT recorded (9 dB): on 2301 against the wary sub the two helms part
    const games = []; for (let seed = 2301; seed <= 2308; seed++) for (const sub of ["trained", "wary"]) { const p = S.fight(seed, sub, false), f = S.fight(seed, sub, true); games.push(p.value !== f.value || p.sunk !== f.sunk); }
    ok("!! THE TWO MATES ARE FLOWN: the faint-hold one at 9 dB (MEASURED_FAINT_FIGHT's), and on the exploration seeds some games come out differently", S.FAINT === FIGHT.MEASURED_FAINT_FIGHT.faint && games.some(Boolean), String(games.filter(Boolean).length));
    // exploration seed 2303 against the trained sub: with the plain mate the lead is lost and the sub gets away (-1), with the faint-hold one the sub is sunk (+1)
    const r = S.pairOf(2303, "trained");
    ok("!! A PAIR IS THE SAME SEED AND SUB WITH EACH MATE, the value +1 the sub sunk, -1 the lead lost (2303, the trained sub: plain -1, faint-hold +1)",
        r.plain === -1 && r.plainLost === 1 && r.plainSunk === 0 && r.faint === 1 && r.faintSunk === 1 && r.faintLost === 0, JSON.stringify(r));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    ok("!! WHAT IT DECIDES: the hard ship's mate (hardPair()) sails the plain helm now -- the page gives the duel no escortHelm for it", /const HARD_MATE_STATION = "ahead";/.test(page) && S.GAME_CHANGE.fight === null && /Hard, as the sub/.test(S.GAME_CHANGE.text));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["hider", "wary"].flatMap((s) => Array.from({ length: 10 }, (_, i) => ({ sub: s, faint: i % 2, plain: 0, faintSunk: i % 2, plainSunk: 0, faintLost: 0, plainLost: i === 3 ? 1 : 0 }))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: faint-hold less plain, by sub; sunk and lost at each", Math.abs(r.pooled.mean - 0.5) < 1e-12 && Object.keys(r.parts).join() === "hider,wary" && r.sunk.faint === 10 && r.sunk.plain === 0 && r.lost.plain === 2 && r.lost.faint === 0
        && S.readingOf(rows.map((x) => ({ ...x, faint: -x.faint }))).pooled.mean < 0, JSON.stringify(r.pooled));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(src, "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-04, before any pair): 11 mutants. 9 RED at first -- exploration seeds; the fire-hide study's seeds; 64 seeds; the mate abeam; the faint
// mate never flown; faint at 12 dB; the lead reversed; credited without the sub clause; no once guard. THE PAIR'S MATES SWAPPED and THE VALUE WITHOUT THE LOSS
// were GREEN: the pair row flew 2301 against the hider, where the two mates play the same game and the lead is not lost. It now flies 2303 against the trained
// sub, where the plain mate's lead is lost (-1) and the faint-hold mate's sinks the sub (+1): both red.
