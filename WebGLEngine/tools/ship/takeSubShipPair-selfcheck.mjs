// WebGLEngine/tools/ship/takeSubShipPair-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipPair-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE PAIR STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipPair.mjs).
//   1  THE SEEDS    one range of 32, disjoint from every other study's in tools/ship and from every seed the arena's gates, exploration and training flew
//   2  THE PAIRS    the hard ship (the credited numbers with the K-gun) alone, and with a mate (a hedgehog corvette with the K-gun, 250 m astern and abeam), the same sub
//                   and seed, no freighter; five subs (the hider, the co3 sub, the trained sub, the screen raider, the wary sub)
//   3  THE RULES    credited needs the z at 2 or more and no sub at -2 or less; the lead pair less one; the value +1 the sub sunk, -1 the lead sunk
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipPair.mjs";
import * as SC from "./studyCheck.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import { makeSub, TRAINED_THETA, HIDER_THETA, CO3_THETA } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipPair-selfcheck -- the pair study, before any pair");

console.log("1. THE SEEDS");
{
    const mine = new Set(S.SEEDS);
    const sc = SC.seedsClear(HERE, "takeSubShipPair", [...mine]);   // (2026-12-02: the shared rows, tools/ship/studyCheck.mjs)
    ok("!! 32 SEEDS, DISJOINT FROM EVERY OTHER STUDY'S IN tools/ship AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", S.SEEDS.length === 32 && mine.size === 32 && sc.ok, sc.detail);
}

console.log("2. THE PAIRS");
{
    ok("!! THE HARD SHIP IS THE CREDITED NUMBERS WITH THE K-GUN; THE MATE 250 m ASTERN AND ABEAM; FIVE SUBS, the hider, co3 and trained among them by their numbers",
        JSON.stringify(S.HARD) === JSON.stringify({ ...HELM.HEDGEHOG_CREDITED, kgun: true }) && JSON.stringify(S.MATE_STATION) === "[-250,250]" && JSON.stringify(Object.keys(S.SUBS)) === JSON.stringify(["hider", "co3", "trained", "screen raider", "wary"]));
    // a seed where the two arms differ (found on exploration seeds): alone it misses the trained sub, the pair sinks it
    const p = S.pairOf(2304, "trained"), direct = (mate, theta = TRAINED_THETA) => { const sc = D.scenario(2304, { cls: "corvette", helm: "hedgehog", ...(mate ? { escorts: [{ cls: "corvette", helm: "hedgehog", station: [-250, 250], opts: { kgun: true } }] } : {}) }); const r = D.duel({ tactics: makeSub(theta), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HELM.HEDGEHOG_CREDITED, kgun: true }) }); return (r.subFate === "sunk" ? 1 : 0) - (r.winner === "sub" ? 1 : 0); };
    ok("!! ONE SHIP AGAINST THE PAIR, THE SAME SUB AND SEED, flown directly, the same (2304, the trained sub: they differ)", p.one !== p.pair && p.one === direct(false) && p.pair === direct(true), JSON.stringify(p));
    // (made stronger when the hider swapped for the co3 sub came back green: at 2304 the two fare alike) at 2301 the pair sinks the co3 sub and not the hider
    const directAt = (seed, theta) => { const sc0 = D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: [-250, 250], opts: { kgun: true } }] }); const r = D.duel({ tactics: makeSub(theta), pilot: AS.pilot() }, sc0, { helm: HELM.makeHelm("hedgehog", { base: sc0.ship.heading, ...HELM.HEDGEHOG_CREDITED, kgun: true }) }); return (r.subFate === "sunk" ? 1 : 0) - (r.winner === "sub" ? 1 : 0); };
    const sh = S.fight(2301, "hider", true), sc = S.fight(2301, "co3", true);
    ok("!! EACH SUB IS FLOWN BY ITS OWN NUMBERS (2301 with the mate: the hider's and the co3 sub's fights flown directly, the same -- and different from each other)", sh.value === directAt(2301, HIDER_THETA) && sc.value === directAt(2301, CO3_THETA) && sh.value !== sc.value, JSON.stringify([sh.value, sc.value]));
}

console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = Object.keys(S.SUBS).flatMap((k) => [{ sub: k, one: 0, pair: 1, oneSunk: 0, pairSunk: 1, oneLost: 0, pairLost: 0 }, { sub: k, one: -1, pair: -1, oneSunk: 0, pairSunk: 0, oneLost: 1, pairLost: 1 }]), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: pair less one, by sub; the sinkings and the losses counted", Math.abs(r.pooled.mean - 0.5) < 1e-12 && r.by.hider.pairSunk === 1 && r.by.hider.oneSunk === 0 && r.by.wary.oneLost === 1 && Object.keys(r.parts).length === 5 && r.reasons.length === 1);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipPair.mjs"), "utf8");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", SC.onceGuardFirst(src, "pairOf("));
}
// 2026-12-02 (definitionGates, the v4937 publish merge): this study's exports, each named by a row that holds it.
{
    const J = JSON.stringify;
    { const BC = await import("./buildSubShipChanges.mjs"), me = "tools/ship/" + path.basename(new URL(import.meta.url).pathname).replace("-selfcheck", ""), rp = path.join(path.dirname(new URL(import.meta.url).pathname), path.basename(me).replace(/\.mjs$/, ".reading.json"));
    const rd = JSON.parse(fs.readFileSync(rp, "utf8")), ch = JSON.parse(fs.readFileSync(BC.OUT, "utf8")), inJ = ch.some((c) => c.study === me && c.text === S.GAME_CHANGE.text && c.date === S.GAME_CHANGE.date);
    ok("GAME_CHANGE: what the page's note says changed, dated; brain/subShipChanges.json carries it exactly when this study's reading credits it (" + (inJ ? "credited, carried" : "not credited, not carried") + ")",
        typeof S.GAME_CHANGE.text === "string" && /^2026-\d\d-\d\d$/.test(S.GAME_CHANGE.date) && (S.GAME_CHANGE.fight === null || ["A", "B"].includes(S.GAME_CHANGE.fight)) && inJ === BC.creditedIn(rd, S.GAME_CHANGE.fight)); }
}
done();

// SABOTAGE LOG (2026-12-01, before any pair): 7 mutants. 6 RED at first:
//   - exploration seeds;
//   - the pair without its mate;
//   - the hard ship without the K-gun;
//   - credited without the no-sub-trails clause;
//   - the lead reversed;
//   - no once guard.
// THE HIDER SWAPPED FOR THE CO3 SUB was GREEN: on the row's seed (2304) the two fared alike. The row now flies 2301, where the pair sinks the co3 sub and not the
// hider; red.
