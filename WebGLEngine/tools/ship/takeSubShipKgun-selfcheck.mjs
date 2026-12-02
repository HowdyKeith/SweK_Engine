// WebGLEngine/tools/ship/takeSubShipKgun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipKgun-selfcheck.mjs      (seconds; flies a few pairs, none of the study's)
//
// THE K-GUN STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipKgun.mjs).
//   1  THE SEEDS    three ranges of 32, disjoint from each other, from every other study's in tools/ship, and from every seed the arena's gates, exploration and
//                   training flew (the fourth co-training's 2601-2632 and 2701-2748 among them)
//   2  THE PAIRS    A the credited numbers and B the default's, each with the K-gun off and on, the same sub, fight and seed; C the hiding sub under the credited ship
//   3  THE RULES    credited needs the pooled z at 2 or more and no sub at -2 or less; the lead is on less off
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipKgun.mjs";
import * as SC from "./studyCheck.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipKgun-selfcheck -- the K-gun study, before any pair");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B, ...S.SEEDS.C]);
    ok("!! THREE RANGES OF 32, DISJOINT FROM EACH OTHER", S.SEEDS.A.length === 32 && S.SEEDS.B.length === 32 && S.SEEDS.C.length === 32 && mine.size === 96);
    const sc = SC.seedsClear(HERE, "takeSubShipKgun", [...mine]);   // (2026-12-02: the shared rows, tools/ship/studyCheck.mjs)
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", sc.ok, sc.detail);
}

console.log("2. THE PAIRS");
{
    ok("!! THE SHIPS: A the credited numbers, B the default's; the K-gun arm the same numbers with kgun on, and the K-gun off by default", S.SHIPS.A === HELM.HEDGEHOG_CREDITED && JSON.stringify(S.SHIPS.B) === JSON.stringify(C.SHIP_DEFAULT) && S.withKgun(S.SHIPS.A).kgun === true && HELM.HELM_DEFAULTS.kgun === false && C.SHIP_NAMES.every((k) => S.withKgun(S.SHIPS.A)[k] === S.SHIPS.A[k]));
    // seeds and fights where the two arms differ (found on exploration seeds; none of the study's)
    const a = S.pairOf(S.SHIPS.A, 2313, "screen raider", "alone"), mk = C.SUBS["screen raider"];
    ok("!! A: THE CREDITED SHIP, K-GUN OFF AND ON, THE SAME SUB, FIGHT AND SEED -- flown directly, the same (2313 alone: they differ)", a.off !== a.on && a.off === C.duelOf(mk, HELM.HEDGEHOG_CREDITED, "alone", 2313).ship && a.on === C.duelOf(mk, { ...HELM.HEDGEHOG_CREDITED, kgun: true }, "alone", 2313).ship, JSON.stringify(a));
    const b = S.pairOf(S.SHIPS.B, 2301, "trained", "escort"), mt = C.SUBS.trained;
    ok("!! B: THE DEFAULT SHIP, K-GUN OFF AND ON (2301 escorting: they differ)", b.off !== b.on && b.off === C.duelOf(mt, C.SHIP_DEFAULT, "escort", 2301).ship && b.on === C.duelOf(mt, { ...C.SHIP_DEFAULT, kgun: true }, "escort", 2301).ship, JSON.stringify(b));
    const Q = S.co1(), c = S.pairC(2301, "escort", Q);   // a seed where the first co-training's round-2 sub (the hider) and its round-1 sub fare differently under the K-gun ship
    ok("!! C: THE HIDING SUB (the first co-training's round 2) UNDER THE CREDITED SHIP, K-GUN OFF AND ON, sunk or not", c.on === (C.duelOf(() => makeSub(Q[2].sub), S.withKgun(S.SHIPS.A), "escort", 2301).subSunk ? 1 : 0) && c.on !== (C.duelOf(() => makeSub(Q[1].sub), S.withKgun(S.SHIPS.A), "escort", 2301).subSunk ? 1 : 0) && c.off === (C.duelOf(() => makeSub(Q[2].sub), S.SHIPS.A, "escort", 2301).subSunk ? 1 : 0), JSON.stringify(c));
}

console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const subs = Object.keys(C.SUBS), a = subs.flatMap((s, i) => [{ sub: s, off: 0, on: 0.1 * i + 0.1 }, { sub: s, off: 0.5, on: 0.6 }]), b = subs.flatMap((s) => [{ sub: s, off: 1, on: 0.8 }, { sub: s, off: 0, on: -0.2 }]);
    const r = S.readingOf(a, b, [{ off: 1, on: 1 }, { off: 0, on: 1 }, { off: 0, on: 0 }]);
    ok("!! THE READING'S ARITHMETIC: on less off, by sub; the hider's sinkings off and on", Math.abs(r.A.pooled.mean - 0.15) < 1e-12 && Math.abs(r.B.pooled.mean + 0.2) < 1e-12 && r.C.off === 1 && r.C.on === 2 && r.C.of === 3 && Object.keys(r.A.parts).length === 3 && r.reasons.length === 3);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipKgun.mjs"), "utf8");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", SC.onceGuardFirst(src, "pairOf("));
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

// SABOTAGE LOG (2026-11-30, before any pair): 7 mutants, all RED at first:
//   - A on exploration seeds;
//   - the K-gun arm without the K-gun;
//   - B on the credited ship;
//   - credited without the no-part-trails clause;
//   - the lead reversed;
//   - the wrong hider (the first co-training's round-1 sub);
//   - no once guard.
// The rows' seeds were picked, on exploration seeds, where the two arms differ.
