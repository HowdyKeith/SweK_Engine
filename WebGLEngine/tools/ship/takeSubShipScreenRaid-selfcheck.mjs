// WebGLEngine/tools/ship/takeSubShipScreenRaid-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipScreenRaid-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE SCREEN-RAID STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipScreenRaid.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE PAIRS (the screen raider and the attacker against the page's two screens)  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipScreenRaid.mjs";
import * as SC from "./studyCheck.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as CA from "../../brain/subConvoyAttack.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipScreenRaid-selfcheck -- the screen-raid study, before any pair\n");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipScreenRaid", S.SEEDS); ok("!! 32 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 32 && sc.ok, sc.detail); }
console.log("2. THE PAIRS");
{
    const A = S.attackerTheta(), rec = JSON.parse(fs.readFileSync(S.ATTACKER_RECORD, "utf8"));
    ok("!! THE ATTACKER IS THE RECORD'S; THE PAGE'S TWO SCREENS", JSON.stringify(A) === JSON.stringify(rec.theta) && JSON.stringify(S.SCREENS) === '["screen","screen-hh"]');
    const direct = (mk, kind) => { const sc = D.scenario(2301, { cls: "freighter", helm: "zigzag", escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: kind === "screen-hh" ? "hedgehog" : "hunter", station: st, ...(kind === "screen-hh" ? { opts: { kgun: true } } : {}) })) }); return D.duel({ tactics: mk(), pilot: AS.pilot() }, sc); };
    const p = S.pairOf(2301, "screen-hh", A), escorts = S.screenOf("screen-hh", 2301).escorts, hunters = S.screenOf("screen", 2301).escorts;   // (made stronger when the K-gun dropped came back green) the screens the STUDY builds   // a seed where the arms differ (exploration)
    ok("!! THE SCREEN RAIDER AND THE ATTACKER, THE SAME SCREEN AND SEED -- the score to the sub, flown directly, the same (2301, the hedgehog screen: they differ); that screen two hedgehogs with the K-gun",
        p.screenRaider !== p.attacker && p.screenRaider === direct(() => CA.makeScreenRaider(), "screen-hh").score && p.attacker === direct(() => makeSub(A), "screen-hh").score && S.fight(() => CA.makeScreenRaider(), "screen", 2301).sub === direct(() => CA.makeScreenRaider(), "screen").score && escorts.length === 2 && escorts.every((e) => e.helm === "hedgehog" && e.opts && e.opts.kgun === true) && hunters.length === 2 && hunters.every((e) => e.helm === "hunter" && !e.opts), JSON.stringify(p));
}
console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SCREEN AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const rows = ["screen", "screen-hh"].flatMap((k) => [{ screen: k, screenRaider: 0, attacker: 0.5, srDealt: 0, attackerDealt: 0.5 }, { screen: k, screenRaider: -1, attacker: -0.9, srDealt: 0.2, attackerDealt: 0 }]), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: attacker less screen raider, by screen; the freighter's damage under each", Math.abs(r.pooled.mean - 0.3) < 1e-12 && Math.abs(r.dealt.attacker - 0.25) < 1e-12 && Math.abs(r.dealt.screenRaider - 0.1) < 1e-12 && Object.keys(r.parts).length === 2);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipScreenRaid.mjs"), "utf8"), "pairOf(")); }
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);


// SABOTAGE LOG (2026-12-02, before any pair): 7 mutants. 6 RED at first: exploration seeds; the screen-raider arm the attacker; the hedgehog screen sailing hunters;
// credited without the no-screen clause; the lead reversed; no once guard. THE HEDGEHOG SCREEN WITHOUT THE K-GUN was GREEN: the row checked a screen it built
// itself, and on its seed the K-gun changed nothing. The study now exports the screens it builds (screenOf), and the row checks those; red.
