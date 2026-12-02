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
const { ok, done } = SC.checker("takeSubShipConvoyAttacker-selfcheck -- the convoy-attacker study, before any pair");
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
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO ESCORT AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["default", "hard"].flatMap((k) => [{ escort: k, raider: 0, attacker: 0.5, raiderDealt: 0, attackerDealt: 0.5 }, { escort: k, raider: -1, attacker: -0.9, raiderDealt: 0.2, attackerDealt: 0 }]), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: attacker less raider, by escort; the freighter's damage under each", Math.abs(r.pooled.mean - 0.3) < 1e-12 && Math.abs(r.dealt.attacker - 0.25) < 1e-12 && Math.abs(r.dealt.raider - 0.1) < 1e-12 && Object.keys(r.parts).length === 2);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipConvoyAttacker.mjs"), "utf8"), "pairOf(")); }
// 2026-12-02 (definitionGates, the v4937 publish merge): this study's exports, each named by a row that holds it.
{
    const J = JSON.stringify;
    { const BC = await import("./buildSubShipChanges.mjs"), me = "tools/ship/" + path.basename(new URL(import.meta.url).pathname).replace("-selfcheck", ""), rp = path.join(path.dirname(new URL(import.meta.url).pathname), path.basename(me).replace(/\.mjs$/, ".reading.json"));
    const rd = JSON.parse(fs.readFileSync(rp, "utf8")), ch = JSON.parse(fs.readFileSync(BC.OUT, "utf8")), inJ = ch.some((c) => c.study === me && c.text === S.GAME_CHANGE.text && c.date === S.GAME_CHANGE.date);
    ok("GAME_CHANGE: what the page's note says changed, dated; brain/subShipChanges.json carries it exactly when this study's reading credits it (" + (inJ ? "credited, carried" : "not credited, not carried") + ")",
        typeof S.GAME_CHANGE.text === "string" && /^2026-\d\d-\d\d$/.test(S.GAME_CHANGE.date) && (S.GAME_CHANGE.fight === null || ["A", "B"].includes(S.GAME_CHANGE.fight)) && inJ === BC.creditedIn(rd, S.GAME_CHANGE.fight)); }
}
done();

// SABOTAGE LOG (2026-12-02, before any pair): every mutant RED at first (7 for the pooled ship: exploration seeds, the pooled arm the hard ship, the pair fight left
// out, the attacker left out, credited without the no-sub clause, the lead reversed, no once guard; 6 for the convoy attacker: exploration seeds, the raider arm the
// attacker, the hard escort without the K-gun, credited without the no-escort clause, the lead reversed, no once guard).
