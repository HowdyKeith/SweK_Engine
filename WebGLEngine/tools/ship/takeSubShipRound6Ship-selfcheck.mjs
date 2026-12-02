// WebGLEngine/tools/ship/takeSubShipRound6Ship-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipRound6Ship-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE ROUND-6-SHIP STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipRound6Ship.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE PAIRS (the hard ship and the sixth co-training's round-3 ship, nine subs, alone and as a pair)  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipRound6Ship.mjs";
import * as SC from "./studyCheck.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipRound6Ship-selfcheck -- the round-6-ship study, before any pair\n");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipRound6Ship", S.SEEDS); ok("!! 32 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 32 && sc.ok, sc.detail); }
console.log("2. THE PAIRS");
{
    const rec = JSON.parse(fs.readFileSync(S.CO6_RECORD, "utf8")), P = S.round6Ship(), subs = S.subsOf();
    ok("!! THE ROUND-6 SHIP IS THE SIXTH CO-TRAINING'S LAST (pooled from round 0, with the K-gun), not the hard ship; THE HARD SHIP THE CREDITED NUMBERS WITH THE K-GUN; NINE SUBS; ALONE AND AS A PAIR",
        rec.tool.endsWith("co6") && rec.poolFromZero === true && JSON.stringify(P) === JSON.stringify(rec.pairs.at(-1).ship) && P.kgun === true && C.SHIP_NAMES.some((k) => P[k] !== HELM.HEDGEHOG_CREDITED[k]) && JSON.stringify(S.HARD) === JSON.stringify({ ...HELM.HEDGEHOG_CREDITED, kgun: true })
        && JSON.stringify(Object.keys(subs)) === JSON.stringify(["co6 sub 1", "co6 sub 2", "co6 sub 3", "hider", "co3", "trained", "screen raider", "wary", "attacker"]) && JSON.stringify(S.FIGHT_NAMES) === '["alone","pair"]');
    const p = S.pairOf(2301, "screen raider", "alone", P, subs), mk = C.SUBS["screen raider"];   // a seed where the two arms differ (exploration)
    ok("!! THE HARD SHIP AND THE ROUND-6 SHIP, THE SAME SUB, FIGHT AND SEED, flown directly, the same (2301 alone, the screen raider: they differ)", p.hard !== p.r6 && p.hard === C.duelOf(mk, S.HARD, "alone", 2301).ship && p.r6 === C.duelOf(mk, rec.pairs.at(-1).ship, "alone", 2301).ship, JSON.stringify(p));
}
console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const rows = [{ sub: "a", hard: 1, r6: 1.2 }, { sub: "a", hard: 0.5, r6: 0.9 }, { sub: "b", hard: 0, r6: 0.1 }, { sub: "b", hard: 0.2, r6: 0.1 }], r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: round 6 less hard, by sub", Math.abs(r.pooled.mean - 0.15) < 1e-12 && Object.keys(r.parts).length === 2 && r.reasons.length === 1);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipRound6Ship.mjs"), "utf8"), "pairOf(")); }
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);


// SABOTAGE LOG (2026-12-02, before any pair): 7 mutants, all RED at first: exploration seeds; the round-6 arm the hard ship; the round-6 ship the round-2 one; the
// pair fight left out; credited without the no-sub clause; the lead reversed; no once guard.
