// WebGLEngine/tools/ship/takeSubShipArmsRace2-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipArmsRace2-selfcheck.mjs      (seconds; flies a few pairs, none of the study's)
//
// THE SECOND SUB-AGAINST-SHIP STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipArmsRace2.mjs).
//   1  THE SEEDS    64 a fight, four ranges, disjoint from each other, from every other study's in tools/ship (read off their pairs(first, n)), and from every seed the arena's
//                   gates, exploration and training flew
//   2  THE PAIRS    each pair is one scenario and two arms: A the knuckle and the wary sub (flown directly, the same); B one escort and the screen, the same helm; C the raider
//                   and the trained sub; D the raider and the screen raider
//   3  THE RULES    credited needs the pooled z at 2 or more and no part at -2 or less; the reading's leads are wary less knuckle, one less two, trained less raider, screen less raider
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipArmsRace2.mjs";
import * as SC from "./studyCheck.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import * as CA from "../../brain/subConvoyAttack.mjs";
import { makeTrainedSub } from "../../brain/subShipTrainedSub.mjs";
import { FIGHTS } from "../../brain/subShipTrainer.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipArmsRace2-selfcheck -- the second study, before any pair");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B, ...S.SEEDS.C, ...S.SEEDS.D]);
    ok("!! 64 A FIGHT, FOUR RANGES, DISJOINT FROM EACH OTHER", Object.values(S.SEEDS).every((v) => v.length === 64) && mine.size === 256);
    const sc = SC.seedsClear(HERE, "takeSubShipArmsRace2", [...mine]);   // (2026-12-02: the shared rows, tools/ship/studyCheck.mjs -- now against every later study and flown range too)
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", sc.ok, sc.detail);
}

console.log("2. THE PAIRS");
{
    const a = S.pairA(7, "corvette"), sc = D.scenario(7, { cls: "corvette", helm: "hedgehog" }), alive = (mk) => (D.duel({ tactics: mk(), pilot: AS.pilot() }, sc).subFate === "sunk" ? 0 : 1);
    ok("!! A: THE KNUCKLE AND THE WARY SUB ON ONE HEDGEHOG SCENARIO, survival 1 or 0 -- flown directly, the same", a.knuckle === alive(() => EV.withChargeEvasion(TA.makeTactician())) && a.wary === alive(() => EV.makeWary(TA.makeTactician())), JSON.stringify(a));
    const b = S.pairB(9, "hunter"), one = D.scenario(9, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hunter" } }), two = D.scenario(9, { cls: "freighter", helm: "zigzag", escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: "hunter", station: st })) });
    const dmg = (scn) => 400 - D.duel({ tactics: CA.makeScreenRaider(), pilot: AS.pilot() }, scn).shipHp;
    ok("!! B: ONE ESCORT AND THE SCREEN, THE SAME HELM, THE SCREEN RAIDER -- the freighter's damage, flown directly, the same", b.one === dmg(one) && b.two === dmg(two), JSON.stringify(b));
    const f = FIGHTS[2], c = S.pairC(11, f), scc = D.scenario(11, f.sc);
    ok("!! C: THE RAIDER AND THE TRAINED SUB ON ONE SCENARIO -- the duel's score, flown directly, the same", c.raider === D.duel({ tactics: CA.makeRaider(), pilot: AS.pilot() }, scc).score && c.trained === D.duel({ tactics: makeTrainedSub(), pilot: AS.pilot() }, scc).score, JSON.stringify(c));
    const d = S.pairD(13);
    ok("!! D: THE RAIDER AND THE SCREEN RAIDER UNDER THE SCREEN OF TWO HUNTERS", d.raider === 400 - D.duel({ tactics: CA.makeRaider(), pilot: AS.pilot() }, D.scenario(13, { cls: "freighter", helm: "zigzag", escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: "hunter", station: st })) })).shipHp, JSON.stringify(d));
}

console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const a = [{ cls: "corvette", knuckle: 0, wary: 1 }, { cls: "corvette", knuckle: 1, wary: 1 }, { cls: "destroyer", knuckle: 0, wary: 1 }, { cls: "destroyer", knuckle: 1, wary: 0 }];
    const b = [{ helm: "hunter", one: 200, two: 100 }, { helm: "hunter", one: 150, two: 50 }, { helm: "hedgehog", one: 80, two: 0 }, { helm: "hedgehog", one: 60, two: 20 }];
    const c = FIGHTS.flatMap((f, k) => [{ fight: f.name, raider: 0.1 * k, trained: 0.1 * k + 0.2 }, { fight: f.name, raider: 0.5, trained: 0.6 }]), d = [{ raider: 40, screen: 180 }, { raider: 10, screen: 100 }];
    const r = S.readingOf(a, b, c, d);
    ok("!! THE READING'S ARITHMETIC: wary less knuckle, one escort less the screen, trained less raider, screen raider less raider; the afloat counts", Math.abs(r.A.pooled.mean - 0.25) < 1e-12 && r.A.afloat.wary === 3 && r.A.afloat.knuckle === 2 && Math.abs(r.B.pooled.mean - 80) < 1e-12 && Math.abs(r.C.pooled.mean - 0.15) < 1e-12 && Math.abs(r.D.lead.mean - 115) < 1e-12 && r.reasons.length === 4);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipArmsRace2.mjs"), "utf8"); const firstCall = "pairA(";
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", SC.onceGuardFirst(src, firstCall));
}
// 2026-12-02 (definitionGates, the v4937 publish merge): this study's exports, each named by a row that holds it.
{
    const J = JSON.stringify;
    ok("A_CLASSES: fight A is flown on the corvette and the destroyer, each a part of the reading", J(S.A_CLASSES) === J(["corvette", "destroyer"]));
    ok("B_HELMS: fight B is flown against the hunter and the hedgehog helms, each a part", J(S.B_HELMS) === J(["hunter", "hedgehog"]));
}
done();

// SABOTAGE LOG (2026-11-29, before any pair): 5 mutants. ALL 5 RED -- fight C on the training seeds, A's two arms the same sub, B's screen sailing one escort, credited
// without the no-part-trails clause, C's lead reversed.
