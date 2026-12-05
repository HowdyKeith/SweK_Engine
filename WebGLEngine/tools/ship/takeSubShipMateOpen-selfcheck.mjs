// WebGLEngine/tools/ship/takeSubShipMateOpen-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipMateOpen-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE MATE-OPEN STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipMateOpen.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipMateOpen.mjs";
import * as MID from "./takeSubShipMateMid.mjs";
import * as PAIR from "./takeSubShipPair.mjs";
import * as SC from "./studyCheck.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as AS from "../../brain/autopilotSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipMateOpen.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipMateOpen-selfcheck -- the hard ship's mate opening out (100 m off, 150 m off within 300 m) against a fixed 200 m ahead and 125 m off, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipMateOpen", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && new Set(S.SEEDS).size === 128 && sc.ok, sc.detail); }
console.log("2. THE FIGHT");
{
    const t = S.TRIAL, sc = S.scenarioOf(2301, S.TRIAL).escorts[0], scN = S.scenarioOf(2301, S.NOW).escorts[0];
    ok("!! THE HARD-MATE STUDIES' SET-UP: their five subs, the hard ship at the credited numbers with the K-gun, the mate with the K-gun; TRIAL [200, 100] opening to [200, 150] within 300 m, NOW the mid study's credited [200, 125], fixed; the open station on the station's side (the sub's)",
        S.SUBS === PAIR.SUBS && Object.keys(S.SUBS).length === 5 && S.HARD === PAIR.HARD && S.HARD.kgun === true && Object.keys(HELM.HEDGEHOG_CREDITED).every((k) => S.HARD[k] === HELM.HEDGEHOG_CREDITED[k])
        && t.station[0] === 200 && t.station[1] === 100 && t.openWhen.within === 300 && t.openWhen.station[0] === 200 && t.openWhen.station[1] === 150
        && S.NOW.station === MID.TRIAL && S.NOW.station[0] === 200 && S.NOW.station[1] === 125 && !("openWhen" in S.NOW)
        && sc.opts.kgun === true && sc.opts.openWhen?.within === 300 && sc.station[0] === 200 && Math.abs(sc.station[1]) === 100 && sc.opts.openWhen?.station[0] === 200 && sc.opts.openWhen?.station[1] === 1.5 * sc.station[1]
        && scN.opts.kgun === true && !("openWhen" in scN.opts) && scN.station[0] === 200 && scN.station[1] === 1.25 * sc.station[1]);
    // the fight on NOW is the mid study's own at its credited station, game for game
    const same = [2301, 2302, 2303].every((seed) => ["hider", "trained"].every((s) => JSON.stringify(S.fight(seed, s, S.NOW)) === JSON.stringify(MID.fight(seed, s, MID.TRIAL))));
    ok("!! ON NOW IT IS THE MID STUDY'S FIGHT, game for game (2301-2303, the hider and the trained sub)", same);
    // the opening acts: exploration seed 2301 against the trained sub, the same game with a plain 100 m off runs 11123 ticks, opening out 12124
    const game = (plan) => { const g = S.scenarioOf(2301, plan); return D.duel({ tactics: S.SUBS.trained(), pilot: AS.pilot() }, g, { helm: HELM.makeHelm("hedgehog", { base: g.ship.heading, ...S.HARD }) }).ticks; };
    const open = game(S.TRIAL), plain = game({ station: S.TRIAL.station });
    ok("!! THE OPENING REACHES THE MATE'S HELM: 2301 against the trained sub, opening out is not the same game as a plain 100 m off (12124 ticks against 11123)", open === 12124 && plain === 11123, `${open} / ${plain}`);
    // exploration seed 2307 against the trained sub: opening out the sub is sunk (+1), 125 m off the lead is lost (-1)
    const r = S.pairOf(2307, "trained");
    ok("!! A PAIR IS THE SAME SEED AND SUB ON EACH PLAN, the value +1 the sub sunk, -1 the lead lost (2307, the trained sub: opening out +1, 125 m off -1)",
        r.trial === 1 && r.trialSunk === 1 && r.trialLost === 0 && r.now === -1 && r.nowLost === 1 && r.nowSunk === 0, JSON.stringify(r));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    ok("!! WHAT IT DECIDES: the hard ship's mate's station and opts -- HARD_MATE_AT, now 200 m ahead and 125 m off ([200, 125]) with opts { kgun: true }, no opening",
        /const HARD_MATE_AT = Object\.freeze\(\[200, 125\]\);/.test(page) && /station: state\.escort === "pair" \? MATE_STATIONS\[state\.mate\] : HARD_MATE_AT/.test(page) && !/openWhen/.test(page)
        && S.GAME_CHANGE.fight === null && /200 m ahead and 100 m off, opening out to 150 m off when the boat is within 300 m of the lead/.test(S.GAME_CHANGE.text));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["hider", "wary"].flatMap((s) => Array.from({ length: 10 }, (_, i) => ({ sub: s, trial: i % 2, now: 0, trialSunk: i % 2, nowSunk: 0, trialLost: 0, nowLost: i === 3 ? 1 : 0 }))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: trial less now, by sub; sunk and lost at each", Math.abs(r.pooled.mean - 0.5) < 1e-12 && Object.keys(r.parts).join() === "hider,wary" && r.sunk.trial === 10 && r.sunk.now === 0 && r.lost.now === 2 && r.lost.trial === 0
        && S.readingOf(rows.map((x) => ({ ...x, trial: -x.trial }))).pooled.mean < 0, JSON.stringify(r.pooled));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(src, "pairOf(seed")); }
done();
// SABOTAGE LOG (2026-12-05, before any pair): 15 mutants planted in tools/ship/takeSubShipMateOpen.mjs, every one went red -- the trial's own station moved, the open
//   station moved (the set-up and opening rows); the opening's range moved (the set-up row); the opening not passed to the mate (the set-up and opening rows -- it
//   threw at first, the row reading openWhen.within unguarded, now red by value); NOW the mid study's old 150 m-off station (the set-up, same-fight and pair rows);
//   seeds on the mid study's range, 127 seeds (the seeds row); the rule at z 1.5, no sub veto (the rule row); trial less now reversed, the sunk counts swapped (the
//   arithmetic row); the fight blind to its plan, the pair's plans swapped (the pair row); the once-guard gone (the once row); the change's text without the open station.
//   And in brain/shipHelm.mjs, 4 mutants (stationNow never opening, reading the oldest fix, a stricter range, the helm ignoring stationNow): the two that never open
//   are red here (the opening row); all four red in brain/shipHelm-selfcheck.mjs. In brain/subShipDuel.mjs, the open station not put on the sub's side: red here
//   (the set-up and opening rows) and in brain/subShipDuel-selfcheck.mjs.
