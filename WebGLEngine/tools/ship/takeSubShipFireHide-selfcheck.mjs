// WebGLEngine/tools/ship/takeSubShipFireHide-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipFireHide-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE FIRE-HIDE SUB STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipFireHide.mjs), and THE SUB ITSELF (brain/subShipFireHide.mjs), on the shared rows
// (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE SUB (its three modes)  3 THE FIGHT  4 THE RULES  5 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipFireHide.mjs";
import * as PS from "./takeSubShipPairStation.mjs";
import * as SC from "./studyCheck.mjs";
import * as FH from "../../brain/subShipFireHide.mjs";
import * as TA from "../../brain/subTactics.mjs";
import { makeWary } from "../../brain/subChargeEvasion.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), A = S.attackerTheta();
const { ok, done } = SC.checker("takeSubShipFireHide-selfcheck -- the fire-once-then-hide sub, and its study before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipFireHide", S.SEEDS); ok("!! 64 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 64 && sc.ok, sc.detail); }
console.log("2. THE SUB");
{
    // a real game (2301, the default stand-in, your mate ahead: the sub hits): every look it is shown is shown too to a wary sub and an attacker of its own
    const f = FH.makeFireHide(A), w = makeWary(TA.makeTactician()), a = makeSub(A), modes = [f.modeOf()], same = { careful: true, attack: true, hide: true }; let fired = 0, heard2 = null;
    const spy = (obs) => { const before = f.modeOf(), cf = f(obs), cw = w(obs), ca = a(obs), after = f.modeOf(), m = before === "careful" && after !== "careful" ? after : before;
        if (modes.at(-1) !== after) modes.push(after); if (heard2 === null && (obs.contacts || []).filter((c) => c.kind === "boat").length >= 2) heard2 = obs.t;
        const obeyed = before === "careful" && after === "careful" ? "careful" : before === "hide" ? "hide" : "attack";
        same[obeyed] &&= JSON.stringify(cf) === JSON.stringify(obeyed === "attack" ? ca : cw); if (cf.fire === true) fired++; return cf; };
    const sc = PS.scenarioOf(2301, "ahead"), r = D.duel({ tactics: spy, pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...S.STAND_INS.default }) });
    ok("!! ITS MODES, IN A GAME: careful (the wary sub's orders, look for look) until two ships are heard (here from the first look); the attacker's from then until its first torpedo; the wary sub's for good after (one torpedo fired, no more)",
        modes.join(">") === "careful>attack>hide" && same.careful && same.attack && same.hide && fired === 1 && heard2 !== null && r.fired === 1, JSON.stringify({ modes, same, fired, heard2, duelFired: r.fired }));
    let threw = false; try { FH.makeFireHide(); } catch { threw = true; }
    ok("!! IT NEEDS THE ATTACKER'S NUMBERS (brain/subShipAttacker.json), and is not made without them", threw && JSON.stringify(Object.keys(A).sort()) === JSON.stringify(Object.keys(JSON.parse(fs.readFileSync(path.join(HERE, "..", "..", "brain", "subShipAttacker.json"), "utf8")).theta).sort()));
}
console.log("3. THE FIGHT");
{
    const p = S.pairOf(2302, "default", A), q = S.pairOf(2306, "default", A), h = S.pairOf(2303, "hard", A);   // exploration seeds where the sub decides it
    const alone = S.gameOf(2302, "default", "fireHide", A, false), aloneW = S.gameOf(2302, "default", "wary", A, false);
    ok("!! WITH YOUR MATE, the two subs' games differ (2302: the fire-hide sub sunk, the wary sub not; 2306: the other way); ALONE (you without a mate, flown), the same game (the fix)",
        p.fireHideSunk === 1 && p.warySunk === 0 && q.fireHideSunk === 0 && q.warySunk === 1 && p.aloneSame && q.aloneSame && p.fireHideAlone === alone.score && p.waryAlone === aloneW.score && alone.score !== p.fireHide, JSON.stringify([p, q]));
    ok("!! THE STAND-IN IS FLOWN: on 2303 the default stand-in sinks the fire-hide sub and not the wary sub, the credited one the other way about",
        h.fireHideSunk === 0 && h.warySunk === 1 && S.pairOf(2303, "default", A).fireHideSunk === 1, JSON.stringify(h));
    const sc = PS.scenarioOf(2302, "ahead");
    ok("!! YOUR MATE: the pair-station study's set-up, the mate ahead (the page's default); THE STAND-INS the pair-station study's", S.STAND_INS === PS.STAND_INS && sc.escorts.length === 1 && sc.escorts[0].station[0] === 250 && JSON.stringify(sc.escorts[0].opts) === '{"kgun":true}', JSON.stringify(sc.escorts[0].station));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    ok("!! WHAT IT DECIDES: you the ship on hard meet the wary sub now (sub-vs-ship3d.html DIFF_AI.ship.hard); the change is with your mate", /ship: \{ easy: \["sub", "plain"\], normal: \["sub", "attacker"\], hard: \["sub", "wary"\] \}/.test(page) && /with your mate/.test(S.GAME_CHANGE.text));
}
console.log("4. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO STAND-IN AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["default", "hard"].flatMap((s) => Array.from({ length: 10 }, (_, i) => ({ standIn: s, fireHide: i % 2, wary: 0, fireHideSunk: 0, warySunk: i % 2, aloneSame: i !== 3 }))), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: fire-hide less wary, by stand-in; sunk at each; alone the same counted", Math.abs(r.pooled.mean - 0.5) < 1e-12 && Object.keys(r.parts).join() === "default,hard" && r.sunk.wary === 10 && r.sunk.fireHide === 0 && r.aloneSame === 18, JSON.stringify([r.pooled.mean, r.sunk, r.aloneSame]));
}
console.log("5. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipFireHide.mjs"), "utf8"), "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-04, before any pair): 15 mutants, all RED. The sub (brain/subShipFireHide.mjs), 5: attacking with one ship heard; never hiding; hiding as
// the attacker; careful as the plain tactician (2 red); the careful brain not asked while attacking (its memory stops). The study, 10: exploration seeds; 32 seeds;
// the mate abeam; credited without the no-stand-in clause; the lead reversed; no once guard; the stand-in ignored and alone never flown -- both GREEN at first
// (the rows flew only the default stand-in, and kept only a same-or-not flag that two with-mate games also pass); the study now keeps the alone scores, the row
// compares them with alone games flown, and a row flies the credited stand-in on 2303, where the two stand-ins part.
