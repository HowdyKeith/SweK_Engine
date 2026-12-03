// WebGLEngine/tools/ship/takeSubShipFireHide2-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipFireHide2-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE SECOND FIRE-HIDE STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipFireHide2.mjs): the hard stand-in only, fresh seeds, the first study's fight.
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipFireHide2.mjs";
import * as F1 from "./takeSubShipFireHide.mjs";
import * as SC from "./studyCheck.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipFireHide2.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipFireHide2-selfcheck -- the fire-hide sub against the hard stand-in, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipFireHide2", S.SEEDS); ok("!! 128 SEEDS, CLEAR OF EVERY OTHER STUDY'S (the first fire-hide study's among them) AND EVERY FLOWN RANGE", S.SEEDS.length === 128 && new Set(S.SEEDS).size === 128 && sc.ok && !S.SEEDS.some((s) => F1.SEEDS.includes(s)), sc.detail); }
console.log("2. THE FIGHT");
{
    // the study flies the first study's pair (you and your mate ahead, both subs, with the mate and alone) with the HARD stand-in, the credited hedgehog with the K-gun
    const main = src.slice(src.indexOf("import.meta.url === pathToFileURL"));
    ok("!! THE FIRST STUDY'S FIGHT, THE HARD STAND-IN ONLY: its pairOf, flown once a seed with STAND_IN, which is \"hard\" (the credited hedgehog with the K-gun)",
        S.STAND_IN === "hard" && /import \{ pairOf, attackerTheta \} from "\.\/takeSubShipFireHide\.mjs"/.test(src) && /for \(const seed of SEEDS\) rows\.push\(\{ seed, standIn: STAND_IN, \.\.\.pairOf\(seed, STAND_IN, A\) \}\)/.test(main)
        && F1.STAND_INS.hard.kgun === true && F1.STAND_INS.hard !== F1.STAND_INS.default, S.STAND_IN);
    // and the stand-in matters: on 2303 the hard stand-in and the default part
    const A = F1.attackerTheta(), h = F1.pairOf(2303, S.STAND_IN, A), d = F1.pairOf(2303, "default", A);
    ok("!! THE STAND-IN IS FLOWN: on exploration seed 2303 the hard stand-in leaves the fire-hide sub afloat and sinks the wary one; the default the other way", h.fireHideSunk === 0 && h.warySunk === 1 && d.fireHideSunk === 1, JSON.stringify({ h, d }));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    ok("!! WHAT IT DECIDES: you the ship on hard meet the wary sub now (sub-vs-ship3d.html DIFF_AI.ship.hard)", /ship: \{ easy: \["sub", "plain"\], normal: \["sub", "attacker"\], hard: \["sub", "wary"\] \}/.test(page) && S.GAME_CHANGE.fight === null && /with your mate/.test(S.GAME_CHANGE.text));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO PART AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = Array.from({ length: 10 }, (_, i) => ({ standIn: "hard", fireHide: i % 2, wary: 0, fireHideSunk: 0, warySunk: i % 2, aloneSame: i !== 3 })), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: fire-hide less wary; sunk at each; alone the same counted; credited only at z 2", Math.abs(r.pooled.mean - 0.5) < 1e-12 && r.sunk.wary === 5 && r.sunk.fireHide === 0 && r.aloneSame === 9 && r.credited === (r.pooled.z >= 2)
        && S.readingOf(rows.map((x) => ({ ...x, fireHide: -x.fireHide }))).pooled.mean < 0, JSON.stringify(r.pooled));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(src, "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-04, before any pair): 12 mutants, all RED -- exploration seeds; the first study's seeds; 64 seeds; the default stand-in (2 red); the
// stand-in ignored in flight; the lead reversed; credited without the part clause; credited at z 1.9; no once guard. (The seed mutants first matched twice, in
// the header too, and were run again on the SEEDS line.)
