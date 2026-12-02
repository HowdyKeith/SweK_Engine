// WebGLEngine/tools/ship/takeSubShipPoolShip-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipPoolShip-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE POOLED-SHIP STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipPoolShip.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE PAIRS (the hard ship and the pooled ship, nine subs, alone and as a pair)  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipPoolShip.mjs";
import * as SC from "./studyCheck.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipPoolShip-selfcheck -- the pooled-ship study, before any pair\n");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipPoolShip", S.SEEDS); ok("!! 32 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 32 && sc.ok, sc.detail); }
console.log("2. THE PAIRS");
{
    const rec = JSON.parse(fs.readFileSync(S.POOL_RECORD, "utf8")), P = S.poolShip(), subs = S.subsOf();
    ok("!! THE POOLED SHIP IS THE RECORD'S (poolship, with the K-gun), not the hard ship; THE HARD SHIP THE CREDITED NUMBERS WITH THE K-GUN; NINE SUBS; ALONE AND AS A PAIR",
        rec.tool === "brain/subShipCoTrain.mjs poolship" && JSON.stringify(P) === JSON.stringify(rec.ship) && P.kgun === true && C.SHIP_NAMES.some((k) => P[k] !== HELM.HEDGEHOG_CREDITED[k]) && JSON.stringify(S.HARD) === JSON.stringify({ ...HELM.HEDGEHOG_CREDITED, kgun: true })
        && JSON.stringify(Object.keys(subs)) === JSON.stringify(["co5 sub 1", "co5 sub 2", "co5 sub 3", "hider", "co3", "trained", "screen raider", "wary", "attacker"]) && JSON.stringify(S.FIGHT_NAMES) === '["alone","pair"]');
    const p = S.pairOf(2301, "screen raider", "alone", P, subs), mk = C.SUBS["screen raider"];   // a seed where the two arms differ (exploration)
    ok("!! THE HARD SHIP AND THE POOLED SHIP, THE SAME SUB, FIGHT AND SEED, flown directly, the same (2301 alone, the screen raider: they differ)", p.hard !== p.pool && p.hard === C.duelOf(mk, S.HARD, "alone", 2301).ship && p.pool === C.duelOf(mk, rec.ship, "alone", 2301).ship, JSON.stringify(p));
}
console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const rows = [{ sub: "a", hard: 1, pool: 1.2 }, { sub: "a", hard: 0.5, pool: 0.9 }, { sub: "b", hard: 0, pool: 0.1 }, { sub: "b", hard: 0.2, pool: 0.1 }], r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: pooled less hard, by sub; each arm's worst sub", Math.abs(r.pooled.mean - 0.15) < 1e-12 && r.worst.hard[0] === "b" && Math.abs(r.worst.hard[1] - 0.1) < 1e-12 && r.worst.pool[0] === "b" && Object.keys(r.parts).length === 2);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipPoolShip.mjs"), "utf8"), "pairOf(")); }
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-02, before any pair): every mutant RED at first (7 for the pooled ship: exploration seeds, the pooled arm the hard ship, the pair fight left
// out, the attacker left out, credited without the no-sub clause, the lead reversed, no once guard; 6 for the convoy attacker: exploration seeds, the raider arm the
// attacker, the hard escort without the K-gun, credited without the no-escort clause, the lead reversed, no once guard).
