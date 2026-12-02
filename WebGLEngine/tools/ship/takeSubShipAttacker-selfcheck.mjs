// WebGLEngine/tools/ship/takeSubShipAttacker-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipAttacker-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE ATTACKER STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipAttacker.mjs).
//   1  THE SEEDS    two ranges of 32, disjoint from each other, from every other study's in tools/ship, and from every seed the arena's gates, exploration and training flew
//   2  THE PAIRS    the attacker (brain/subShipAttacker.json) and the other sub (A the knuckling sub, B the wary sub) against the same lone ship and seed; three ships
//   3  THE RULES    credited needs the pooled z at 2 or more and no ship at -2 or less; the lead the other's value to the ship less the attacker's
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipAttacker.mjs";
import * as SC from "./studyCheck.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import { makeSub, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipAttacker-selfcheck -- the attacker study, before any pair");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B]);
    ok("!! TWO RANGES OF 32, DISJOINT FROM EACH OTHER", S.SEEDS.A.length === 32 && S.SEEDS.B.length === 32 && mine.size === 64);
    const sc = SC.seedsClear(HERE, "takeSubShipAttacker", [...mine]);   // (2026-12-02: the shared rows, tools/ship/studyCheck.mjs)
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW (the fifth co-training's and the mate's among them)", sc.ok, sc.detail);
}

console.log("2. THE PAIRS");
{
    const rec = JSON.parse(fs.readFileSync(S.ATTACKER_RECORD, "utf8")), A = S.attackerTheta();
    ok("!! THE ATTACKER IS THE RECORD'S (the third try: from the trained sub, weight 4, sunk penalty 3, against the co4 ships), not the trained sub; THREE SHIPS, the hard one the credited numbers with the K-gun",
        rec.start === "trained" && rec.weight === 4 && rec.sunkPenalty === 3 && rec.shipsFrom === "co4" && Object.keys(A).some((k) => A[k] !== TRAINED_THETA[k]) && JSON.stringify(Object.keys(S.SHIPS)) === JSON.stringify(["default", "default with the K-gun", "hard"]) && JSON.stringify(S.SHIPS.hard) === JSON.stringify({ ...HELM.HEDGEHOG_CREDITED, kgun: true }) && S.SHIPS.default === C.SHIP_DEFAULT);
    // seeds where the two arms differ (found on exploration seeds; none of the study's)
    const a = S.pairOf(2302, "default", "knuckle", A);
    ok("!! A: THE KNUCKLING SUB AND THE ATTACKER, THE SAME LONE SHIP AND SEED -- the value to the ship, flown directly, the same (2302: they differ)", a.other !== a.attacker && a.other === C.duelOf(() => EV.withChargeEvasion(TA.makeTactician()), C.SHIP_DEFAULT, "alone", 2302).ship && a.attacker === C.duelOf(() => makeSub(A), C.SHIP_DEFAULT, "alone", 2302).ship, JSON.stringify(a));
    const b = S.pairOf(2303, "default", "wary", A);
    ok("!! B: THE WARY SUB AND THE ATTACKER (2303: they differ)", b.other !== b.attacker && b.other === C.duelOf(() => EV.makeWary(TA.makeTactician()), C.SHIP_DEFAULT, "alone", 2303).ship && b.attacker === C.duelOf(() => makeSub(A), C.SHIP_DEFAULT, "alone", 2303).ship, JSON.stringify(b));
}

console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = Object.keys(S.SHIPS).flatMap((k) => [{ ship: k, other: 1, attacker: 0.5, otherHurt: 1, attackerHurt: 0, otherSunk: 1, attackerSunk: 0 }, { ship: k, other: 0, attacker: -0.3, otherHurt: 0, attackerHurt: 1, otherSunk: 0, attackerSunk: 0 }]);
    const r = S.readingOf(rows, rows.map((x) => ({ ...x, other: x.attacker - 1 })));
    ok("!! THE READING'S ARITHMETIC: the other's value less the attacker's (above 0: the attacker the harder), by ship; the hurts and sinkings counted", Math.abs(r.A.pooled.mean - 0.4) < 1e-12 && Math.abs(r.B.pooled.mean + 1) < 1e-12 && !r.B.credited && r.A.counts.otherSunk === 3 && r.A.counts.attackerHurt === 3 && Object.keys(r.A.parts).length === 3);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipAttacker.mjs"), "utf8");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", SC.onceGuardFirst(src, "pairOf("));
}
// 2026-12-02 (definitionGates, the v4937 publish merge): this study's exports, each named by a row that holds it.
{
    const J = JSON.stringify;
    { const mk = () => makeSub(TRAINED_THETA); ok("fight(mk, ship, seed): the alone duel against the named ship of SHIPS -- C.duelOf exactly", J(S.fight(mk, "hard", 2021001)) === J(C.duelOf(mk, S.SHIPS.hard, "alone", 2021001))); }
    { const BC = await import("./buildSubShipChanges.mjs"), me = "tools/ship/" + path.basename(new URL(import.meta.url).pathname).replace("-selfcheck", ""), rp = path.join(path.dirname(new URL(import.meta.url).pathname), path.basename(me).replace(/\.mjs$/, ".reading.json"));
    const rd = JSON.parse(fs.readFileSync(rp, "utf8")), ch = JSON.parse(fs.readFileSync(BC.OUT, "utf8")), inJ = ch.some((c) => c.study === me && c.text === S.GAME_CHANGE.text && c.date === S.GAME_CHANGE.date);
    ok("GAME_CHANGE: what the page's note says changed, dated; brain/subShipChanges.json carries it exactly when this study's reading credits it (" + (inJ ? "credited, carried" : "not credited, not carried") + ")",
        typeof S.GAME_CHANGE.text === "string" && /^2026-\d\d-\d\d$/.test(S.GAME_CHANGE.date) && (S.GAME_CHANGE.fight === null || ["A", "B"].includes(S.GAME_CHANGE.fight)) && inJ === BC.creditedIn(rd, S.GAME_CHANGE.fight)); }
    ok("OTHERS: the two subs the attacker is set against, the knuckling sub and the wary one, each a fresh tactician", J(Object.keys(S.OTHERS)) === J(["knuckle", "wary"]) && Object.values(S.OTHERS).every((f) => typeof f() === "function" && f() !== f()));
}
done();

// SABOTAGE LOG (2026-12-01, before any pair): 7 mutants, all RED at first:
//   - A on exploration seeds;
//   - the attacker the trained sub;
//   - A against the wary sub, not the knuckling one;
//   - the hard ship without the K-gun;
//   - credited without the no-ship-trails clause;
//   - the lead reversed;
//   - no once guard.
// The rows' seeds were picked, on exploration seeds, where the two arms differ.
