// WebGLEngine/tools/ship/takeSubShipArmsRace4-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipArmsRace4-selfcheck.mjs      (seconds; flies a few pairs, none of the study's)
//
// THE FOURTH SUB-AGAINST-SHIP STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipArmsRace4.mjs).
//   1  THE SEEDS    three ranges, disjoint from each other, from every other study's in tools/ship (read off their pairs(first, n)), and from every seed the arena's
//                   gates, exploration and training flew
//   2  THE PAIRS    each pair is one scenario and two arms: A the default and the round-4 numbers (the record's); B round k-1's and round k's ship under round i's sub;
//                   C the hiding sub and the wary sub under the round-4 ship -- each flown directly, the same
//   3  THE RULES    credited needs the pooled z at 2 or more and no part at -2 or less; the leads are round 4 less default, round k less round k-1
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipArmsRace4.mjs";
import * as SC from "./studyCheck.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipArmsRace4-selfcheck -- the fourth study, before any pair");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B, ...S.SEEDS.C]);
    ok("!! THREE RANGES (32, 16 and 32 seeds), DISJOINT FROM EACH OTHER", S.SEEDS.A.length === 32 && S.SEEDS.B.length === 16 && S.SEEDS.C.length === 32 && mine.size === 80);
    const sc = SC.seedsClear(HERE, "takeSubShipArmsRace4", [...mine]);   // (2026-12-02: the shared rows, tools/ship/studyCheck.mjs -- now against every later study and flown range too)
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", sc.ok, sc.detail);
}

console.log("2. THE PAIRS");
{
    const P = S.co2(), Q = S.co1(), rec = JSON.parse(fs.readFileSync(S.CO2_RECORD, "utf8"));
    ok("!! THE SHIPS AND SUBS ARE THE SECOND CO-TRAINING'S (pooled, 4 rounds), round 4's numbers not the default's", rec.pool === true && P.length === 5 && C.SHIP_NAMES.some((k) => P[4].ship[k] !== C.SHIP_DEFAULT[k]));
    const a = S.pairA(1302, "trained", "escort", P), mk = C.SUBS.trained;   // a seed where the two arms differ (the default's freighter sunk, round 4's sub)
    ok("!! A: THE DEFAULT AND THE ROUND-4 NUMBERS, THE SAME SUB, FIGHT AND SEED -- the value to the ship, flown directly, the same", a.def !== a.r4 && a.def === C.duelOf(mk, C.SHIP_DEFAULT, "escort", 1302).ship && a.r4 === C.duelOf(mk, P[4].ship, "escort", 1302).ship, JSON.stringify(a));
    const b = S.pairB(1303, 3, 1, "escort", P), m1 = () => makeSub(P[1].sub);   // a seed where rounds 0, 2 and 3 all differ under round 1's sub
    ok("!! B: ROUND k-1's SHIP AND ROUND k's UNDER ROUND i's SUB (k 1-4, i 0-4)", b.prev !== b.next && b.prev === C.duelOf(m1, P[2].ship, "escort", 1303).ship && b.prev !== C.duelOf(m1, P[0].ship, "escort", 1303).ship && b.next === C.duelOf(m1, P[3].ship, "escort", 1303).ship && JSON.stringify(S.ROUNDS) === "[1,2,3,4]", JSON.stringify(b));
    const c = S.pairC(1301, "escort", P, Q);   // a seed and fight where the first co-training's hider and the second's round-2 sub fare differently
    ok("!! C: THE HIDING SUB (the first co-training's round 2) AND THE WARY SUB UNDER THE ROUND-4 SHIP, sunk or not", c.hider === (C.duelOf(() => makeSub(Q[2].sub), P[4].ship, "escort", 1301).subSunk ? 1 : 0) && c.hider !== (C.duelOf(() => makeSub(P[2].sub), P[4].ship, "escort", 1301).subSunk ? 1 : 0) && c.wary === (C.duelOf(() => EV.makeWary(TA.makeTactician()), P[4].ship, "escort", 1301).subSunk ? 1 : 0), JSON.stringify(c));
}

console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const subs = Object.keys(C.SUBS), a = subs.flatMap((s, i) => [{ sub: s, def: 0, r4: 0.1 * i + 0.1 }, { sub: s, def: 0.5, r4: 0.6 }]);
    const b = [1, 2, 3, 4].flatMap((k) => [{ k, prev: 0, next: 0.2 }, { k, prev: 1, next: 1.4 }]), c = [{ hider: 1, wary: 0 }, { hider: 0, wary: 0 }, { hider: 1, wary: 1 }];
    const r = S.readingOf(a, b, c);
    ok("!! THE READING'S ARITHMETIC: round 4 less default, round k less round k-1, the sinkings", Math.abs(r.A.pooled.mean - 0.15) < 1e-12 && Math.abs(r.B.pooled.mean - 0.3) < 1e-12 && r.C.hider === 2 && r.C.wary === 1 && r.C.of === 3 && r.reasons.length === 3 && Object.keys(r.A.parts).length === 3 && Object.keys(r.B.parts).length === 4);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipArmsRace4.mjs"), "utf8"); const firstCall = "pairA(";
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", SC.onceGuardFirst(src, firstCall));
}
// 2026-12-02 (definitionGates, the v4937 publish merge): this study's exports, each named by a row that holds it.
{
    const J = JSON.stringify;
    { const BC = await import("./buildSubShipChanges.mjs"), me = "tools/ship/" + path.basename(new URL(import.meta.url).pathname).replace("-selfcheck", ""), rp = path.join(path.dirname(new URL(import.meta.url).pathname), path.basename(me).replace(/\.mjs$/, ".reading.json"));
    const rd = JSON.parse(fs.readFileSync(rp, "utf8")), ch = JSON.parse(fs.readFileSync(BC.OUT, "utf8")), inJ = ch.some((c) => c.study === me && c.text === S.GAME_CHANGE.text && c.date === S.GAME_CHANGE.date);
    ok("GAME_CHANGE: what the page's note says changed, dated; brain/subShipChanges.json carries it exactly when this study's reading credits it (" + (inJ ? "credited, carried" : "not credited, not carried") + ")",
        typeof S.GAME_CHANGE.text === "string" && /^2026-\d\d-\d\d$/.test(S.GAME_CHANGE.date) && (S.GAME_CHANGE.fight === null || ["A", "B"].includes(S.GAME_CHANGE.fight)) && inJ === BC.creditedIn(rd, S.GAME_CHANGE.fight)); }
    ok("CO1_RECORD is brain/subShipCoTrained.json, the first co-training's committed record, and it is there", path.basename(S.CO1_RECORD) === "subShipCoTrained.json" && path.basename(path.dirname(S.CO1_RECORD)) === "brain" && fs.existsSync(S.CO1_RECORD));
    ok("FIGHT_NAMES: the ship alone and as an escorted convoy, the co-training's two fights", J(S.FIGHT_NAMES) === J(["alone", "escort"]));
}
done();

// SABOTAGE LOG (2026-11-30, before any pair): 8 mutants. 6 RED at first:
//   - fight A on exploration seeds;
//   - A's two arms both the default;
//   - B always under round 0's sub;
//   - credited without the no-part-trails clause;
//   - A's lead reversed;
//   - no once guard.
// B ON THE WRONG PAIR OF ROUNDS and C WITH THE WRONG HIDER were GREEN: the rows' seeds gave the two arms the same value. The rows now fly seeds where they differ (and
// say so), and A's row too.
