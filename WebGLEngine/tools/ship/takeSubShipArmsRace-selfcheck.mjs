// WebGLEngine/tools/ship/takeSubShipArmsRace-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipArmsRace-selfcheck.mjs      (seconds; flies two pairs, none of the study's)
//
// THE SUB-AGAINST-SHIP STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipArmsRace.mjs).
//   1  THE SEEDS    64 a fight, three ranges, disjoint from each other, from every other study's in tools/ship (read off their pairs(first, n)), and from every seed the
//                   arena's gates and its exploration flew (1-24, 101-116, 201-232, 301-364, 401-464)
//   2  THE PAIRS    an A pair differs in the helm ALONE (the same scenario: the hunter's); a B pair in the sub alone (the same convoy); flown on seeds outside the study's
//   3  THE RULES    credited needs the pooled z at 2 or more and no part at -2 or less; the reading's arithmetic is the leads' (hedgehog less hunter; raider less plain)
//   4  THE ONCE     a second reading is refused
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipArmsRace.mjs";
import * as SC from "./studyCheck.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipArmsRace-selfcheck -- the study, before any pair");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B, ...S.SEEDS.C]);
    ok("!! 64 A FIGHT, THREE RANGES, DISJOINT FROM EACH OTHER", S.SEEDS.A.length === 64 && S.SEEDS.B.length === 64 && S.SEEDS.C.length === 64 && mine.size === 192);
    const sc = SC.seedsClear(HERE, ["takeSubShipArmsRace.", "takeSubShipArmsRace-"], [...mine]);   // (2026-12-02: the shared rows, tools/ship/studyCheck.mjs -- now against every later study and flown range too)
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES AND EXPLORATION FLEW", sc.ok, sc.detail);
}

console.log("2. THE PAIRS");
{
    const a = S.pairA(7, "corvette"), b = S.pairB(9, "corvette");
    ok("!! A PAIR IS ONE SCENARIO, TWO ARMS: the values are numbers, and each arm is deterministic (flown twice, the same)", Number.isFinite(a.hunter) && Number.isFinite(a.hedgehog) && JSON.stringify(S.pairA(7, "corvette")) === JSON.stringify(a) && b.plain.damage >= 0 && b.plain.damage <= 400 && JSON.stringify(S.pairB(9, "corvette")) === JSON.stringify(b), JSON.stringify({ a, b }));
}

{   // (added when its mutant came back green) THE SAME SCENARIO: each arm flown directly on the HUNTER'S scenario gives the pair's values -- the hedgehog does not fly its own
    const D = await import("../../brain/subShipDuel.mjs"), H = await import("../../brain/shipHelm.mjs"), TA = await import("../../brain/subTactics.mjs"), AS = await import("../../brain/autopilotSub.mjs"), EV = await import("../../brain/subChargeEvasion.mjs"), { valueOf } = await import("../../brain/shipHelmTrainer.mjs");
    const seed = 11, sc = D.scenario(seed, { cls: "corvette", helm: "hunter" }), fly = (kind, scn) => valueOf(D.duel({ tactics: EV.withChargeEvasion(TA.makeTactician()), pilot: AS.pilot() }, scn, { helm: H.makeHelm(kind, { base: scn.ship.heading }) }), "corvette");
    const p = S.pairA(seed, "corvette"), own = D.scenario(seed, { cls: "corvette", helm: "hedgehog" });
    ok("!! AN A PAIR IS ONE SCENARIO: both arms are the hunter's scenario flown with each helm (the hedgehog's own scenario starts elsewhere)", p.hunter === fly("hunter", sc) && p.hedgehog === fly("hedgehog", sc) && JSON.stringify(own.ship.pos) !== JSON.stringify(sc.ship.pos), `${p.hunter.toFixed(3)} / ${p.hedgehog.toFixed(3)}`);
}

console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const a = [{ cls: "corvette", hunter: 0, hedgehog: 1 }, { cls: "corvette", hunter: 0, hedgehog: 1.2 }, { cls: "destroyer", hunter: 0.5, hedgehog: 1 }, { cls: "destroyer", hunter: 0, hedgehog: 0.7 }];
    const b = [{ cls: "corvette", plain: { damage: 0 }, raider: { damage: 100 } }, { cls: "corvette", plain: { damage: 50 }, raider: { damage: 200 } }, { cls: "destroyer", plain: { damage: 0 }, raider: { damage: 120 } }, { cls: "destroyer", plain: { damage: 10 }, raider: { damage: 90 } }];
    const c = [{ plain: { damage: 100, lost: true }, raider: { damage: 50, lost: true } }, { plain: { damage: 0, lost: false }, raider: { damage: 0, lost: true } }];
    const r = S.readingOf(a, b, c);
    ok("!! THE READING'S ARITHMETIC: A's lead is hedgehog less hunter, B's raider less plain (the freighter's damage), C's the same, with each sub's losses", Math.abs(r.A.pooled.mean - (1 + 1.2 + 0.5 + 0.7) / 4) < 1e-12 && Math.abs(r.B.pooled.mean - (100 + 150 + 120 + 80) / 4) < 1e-12 && r.C.lost.plain === 1 && r.C.lost.raider === 2 && Math.abs(r.C.lead.mean + 25) < 1e-12 && r.reasons.length === 3);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipArmsRace.mjs"), "utf8");
    const firstCall = "pairA(";
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", SC.onceGuardFirst(src, firstCall));
}
// 2026-12-02 (definitionGates, the v4937 publish merge): this study's exports, each named by a row that holds it.
{
    const J = JSON.stringify;
    ok("A_CLASSES: fight A is flown on the corvette and the destroyer, each a part of the reading", J(S.A_CLASSES) === J(["corvette", "destroyer"]));
    ok("B_ESCORTS: fight B's escort is a corvette or a destroyer, each a part", J(S.B_ESCORTS) === J(["corvette", "destroyer"]));
}
done();

// SABOTAGE LOG (2026-11-29, before any pair): 6 mutants. 5 RED at first -- fight B's seeds overlapping fight A's, a seed range on the exploration's 401-464, credited without the
// no-part-trails clause, B's lead reversed, the once-guard moved after the flying; the A pair's arms on TWO SCENARIOS (the hedgehog flying its own) was GREEN -- now red by
// the row that flies each arm directly on the hunter's scenario.
