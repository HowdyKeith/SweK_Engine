// WebGLEngine/tools/ship/takeSubShipHhSub-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipHhSub-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE HEDGEHOG-SCREEN-SUB STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipHhSub.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE PAIRS (the attacker and the hedgehog-screen sub against the page's two screens)  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipHhSub.mjs";
import * as SC from "./studyCheck.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import { attackerTheta } from "./takeSubShipConvoySub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipHhSub-selfcheck -- the hedgehog-screen-sub study, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipHhSub", S.SEEDS); ok("!! 32 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 32 && sc.ok, sc.detail); }
console.log("2. THE PAIRS");
{
    const H = S.hhTheta(), A = attackerTheta(), rec = JSON.parse(fs.readFileSync(S.HH_RECORD, "utf8"));
    ok("!! THE HEDGEHOG-SCREEN SUB IS THE RECORD'S (hhsub, trained on its own seeds 3801-3816), not the attacker; THE PAGE'S TWO SCREENS",
        rec.tool === "brain/subShipCoTrain.mjs hhsub" && JSON.stringify(rec.train) === "[3801,3816]" && JSON.stringify(H) === JSON.stringify(rec.theta) && JSON.stringify(H) !== JSON.stringify(A) && JSON.stringify(S.SCREENS) === '["screen-hh","screen"]');
    const p = S.pairOf(2301, "screen-hh", H, A), page = D.scenario(2301, { cls: "freighter", helm: "zigzag", escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: "hedgehog", station: st, opts: { kgun: true } })) });
    const direct = (th) => D.duel({ tactics: makeSub(th), pilot: AS.pilot() }, page).score;   // the hedgehog screen as the page builds it: two hedgehog corvettes with the K-gun
    ok("!! THE ATTACKER AND THE HEDGEHOG-SCREEN SUB, THE SAME SCREEN AND SEED -- the score to the sub, flown directly against the page's hedgehog screen, the same (2301: they differ)",
        p.attacker !== p.hh && p.attacker === direct(A) && p.hh === direct(H), JSON.stringify(p));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SCREEN AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = S.SCREENS.flatMap((k) => [{ screen: k, attacker: 0, hh: 0.5, attackerWon: 0, hhWon: 1 }, { screen: k, attacker: -1, hh: -0.9, attackerWon: 1, hhWon: 0 }, { screen: k, attacker: 0, hh: 0.3, attackerWon: 0, hhWon: 1 }]), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: hh less attacker, by screen; the freighters sunk under each", Math.abs(r.pooled.mean - 0.3) < 1e-12 && r.won["screen-hh"].hh === 2 && r.won["screen-hh"].attacker === 1 && r.won.screen.hh === 2 && Object.keys(r.parts).join() === "screen-hh,screen", JSON.stringify(r.won));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipHhSub.mjs"), "utf8"), "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-03, before any pair): 7 mutants, all RED -- exploration seeds; the hh arm the attacker; the hedgehog screen dropped; the record's sub
// not read (2 red); credited without the no-screen clause; the lead reversed; no once guard.
