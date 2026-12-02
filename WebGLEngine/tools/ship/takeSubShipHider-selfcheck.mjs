// WebGLEngine/tools/ship/takeSubShipHider-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipHider-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE HIDER STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipHider.mjs).
//   1  THE SEEDS    one range of 32, disjoint from every other study's in tools/ship and from every seed the arena's gates, exploration and training flew
//   2  THE PAIRS    the hider (the first co-training's round-2 sub) against a zigzagging freighter screened by one hedgehog corvette at a station, and by both
//   3  THE RULES    credited needs the z at 2 or more and no station at -2 or less; the lead is two less one
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipHider.mjs";
import * as SC from "./studyCheck.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipHider-selfcheck -- the hider study, before any pair");

console.log("1. THE SEEDS");
{
    const mine = new Set(S.SEEDS);
    const sc = SC.seedsClear(HERE, "takeSubShipHider", [...mine]);   // (2026-12-02: the shared rows, tools/ship/studyCheck.mjs)
    ok("!! 32 SEEDS, DISJOINT FROM EVERY OTHER STUDY'S IN tools/ship AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", S.SEEDS.length === 32 && mine.size === 32 && sc.ok, sc.detail);
}

console.log("2. THE PAIRS");
{
    const rec = JSON.parse(fs.readFileSync(S.CO1_RECORD, "utf8")), th = S.hiderTheta();
    ok("!! THE HIDER IS THE FIRST CO-TRAINING'S ROUND-2 SUB", JSON.stringify(th) === JSON.stringify(rec.pairs[2].sub) && JSON.stringify(th) !== JSON.stringify(rec.pairs[1].sub));
    // a seed where the two arms differ (found on exploration seeds): one corvette misses it, the pair sinks it
    const p = S.pairOf(2302, 0, th), direct = (stations) => D.duel({ tactics: makeSub(th), pilot: AS.pilot() }, D.scenario(2302, { cls: "freighter", helm: "zigzag", escorts: stations.map((k) => ({ cls: "corvette", helm: "hedgehog", station: D.ESCORT_SCREEN[k] })) })).subFate === "sunk" ? 1 : 0;
    ok("!! ONE HEDGEHOG CORVETTE AT THE STATION AGAINST THE PAIR (both stations), the same seed, flown directly, the same (2302, station 1: they differ)", p.one !== p.two && p.one === direct([0]) && p.two === direct([0, 1]) && JSON.stringify(S.STATIONS) === "[0,1]" && D.ESCORT_SCREEN.length === 2, JSON.stringify(p));
}

console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO STATION AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = [{ station: 0, one: 0, two: 1, oneLost: 0, twoLost: 0 }, { station: 0, one: 0, two: 0, oneLost: 1, twoLost: 0 }, { station: 1, one: 1, two: 1, oneLost: 0, twoLost: 0 }, { station: 1, one: 0, two: 1, oneLost: 0, twoLost: 1 }], r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: two less one, by station; the sinkings and the freighters lost", Math.abs(r.pooled.mean - 0.5) < 1e-12 && r.sunk.two === 3 && r.sunk.one === 1 && r.lost.one === 1 && r.lost.two === 1 && Object.keys(r.parts).length === 2 && r.reasons.length === 1);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipHider.mjs"), "utf8");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", SC.onceGuardFirst(src, "pairOf("));
}
// 2026-12-02 (definitionGates, the v4937 publish merge): this study's exports, each named by a row that holds it.
{
    const J = JSON.stringify;
    { const a = S.fight(1981001, [0]), p = S.pairOf(1981001, 0); ok("fight(seed, stations): one duel against the freighter screened at those stations -- sunk and lost each 0 or 1, and pairOf's one-corvette side is it", [0, 1].includes(a.sunk) && [0, 1].includes(a.lost) && p.one === a.sunk && p.oneLost === a.lost, J(a)); }
}
done();

// SABOTAGE LOG (2026-11-30, before any pair): 6 mutants, all RED at first:
//   - exploration seeds;
//   - the two-corvette arm with one corvette;
//   - the wrong hider (the first co-training's round-1 sub);
//   - credited without the no-station-trails clause;
//   - the lead reversed;
//   - no once guard.
