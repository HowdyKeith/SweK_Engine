// WebGLEngine/tools/ship/takeSubShipConvoyAttacker-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipConvoyAttacker-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE CONVOY-ATTACKER STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipConvoyAttacker.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE PAIRS (the raider and the attacker against a freighter with one hedgehog escort, at two settings)  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipConvoyAttacker.mjs";
import * as SC from "./studyCheck.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as CA from "../../brain/subConvoyAttack.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipConvoyAttacker-selfcheck -- the convoy-attacker study, before any pair\n");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipConvoyAttacker", S.SEEDS); ok("!! 32 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 32 && sc.ok, sc.detail); }
console.log("2. THE PAIRS");
{
    const A = S.attackerTheta(), rec = JSON.parse(fs.readFileSync(S.ATTACKER_RECORD, "utf8"));
    ok("!! THE ATTACKER IS THE RECORD'S; TWO ESCORTS, the default numbers and the hard ship's (the credited numbers with the K-gun)", JSON.stringify(A) === JSON.stringify(rec.theta) && JSON.stringify(Object.keys(S.ESCORTS)) === '["default","hard"]' && S.ESCORTS.default === C.SHIP_DEFAULT && JSON.stringify(S.ESCORTS.hard) === JSON.stringify({ ...HELM.HEDGEHOG_CREDITED, kgun: true }));
    const p = S.pairOf(2301, "default", A);   // a seed where the two arms differ (exploration)
    ok("!! THE RAIDER AND THE ATTACKER, THE SAME ESCORTED FREIGHTER AND SEED -- the score to the sub, flown directly, the same (2301: they differ)", p.raider !== p.attacker && p.raider === C.duelOf(() => CA.makeRaider(), C.SHIP_DEFAULT, "escort", 2301).sub && p.attacker === C.duelOf(() => makeSub(A), C.SHIP_DEFAULT, "escort", 2301).sub, JSON.stringify(p));
}
console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO ESCORT AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const rows = ["default", "hard"].flatMap((k) => [{ escort: k, raider: 0, attacker: 0.5, raiderDealt: 0, attackerDealt: 0.5 }, { escort: k, raider: -1, attacker: -0.9, raiderDealt: 0.2, attackerDealt: 0 }]), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: attacker less raider, by escort; the freighter's damage under each", Math.abs(r.pooled.mean - 0.3) < 1e-12 && Math.abs(r.dealt.attacker - 0.25) < 1e-12 && Math.abs(r.dealt.raider - 0.1) < 1e-12 && Object.keys(r.parts).length === 2);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipConvoyAttacker.mjs"), "utf8"), "pairOf(")); }
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-02, before any pair): every mutant RED at first (7 for the pooled ship: exploration seeds, the pooled arm the hard ship, the pair fight left
// out, the attacker left out, credited without the no-sub clause, the lead reversed, no once guard; 6 for the convoy attacker: exploration seeds, the raider arm the
// attacker, the hard escort without the K-gun, credited without the no-escort clause, the lead reversed, no once guard).
