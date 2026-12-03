// WebGLEngine/tools/ship/takeSubShipMate-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipMate-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE TRAINED-MATE STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipMate.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1  THE SEEDS    one range of 32, clear of every other study's and of every flown range
//   2  THE PAIRS    the hard ship with the default mate and with the trained mate (brain/subShipMateTrained.json), the same sub and seed; six subs
//   3  THE RULES    credited needs the z at 2 or more and no sub at -2 or less; the lead trained less default
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipMate.mjs";
import * as SC from "./studyCheck.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { ok, done } = SC.checker("takeSubShipMate-selfcheck -- the trained-mate study, before any pair");

console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipMate", S.SEEDS); ok("!! 32 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 32 && new Set(S.SEEDS).size === 32 && sc.ok, sc.detail); }

console.log("2. THE PAIRS");
{
    const rec = JSON.parse(fs.readFileSync(S.MATE_RECORD, "utf8")), M = S.trainedMate(), subs = S.subsOf();
    ok("!! THE TRAINED MATE IS THE RECORD'S (the mate mode, not the wide one), not the default; THE LEAD THE HARD SHIP; SIX SUBS, the attacker the record's",
        rec.tool === "brain/subShipCoTrain.mjs mate" && JSON.stringify(M) === JSON.stringify(rec.theta) && C.MATE_NAMES.some((k) => M[k] !== C.MATE_DEFAULT[k]) && JSON.stringify(S.HARD) === JSON.stringify({ ...HELM.HEDGEHOG_CREDITED, kgun: true }) && JSON.stringify(Object.keys(subs)) === JSON.stringify(["hider", "co3", "trained", "screen raider", "wary", "attacker"]));
    // a seed where the two arms differ (found on exploration seeds; none of the study's)
    const p = S.pairOf(2310, "screen raider", M, subs), mk = C.SUBS["screen raider"];
    ok("!! THE DEFAULT MATE AND THE TRAINED ONE, THE SAME LEAD, SUB AND SEED, flown directly, the same (2310, the screen raider: they differ)", p.def !== p.trained && p.def === C.duelOf(mk, S.HARD, "pair", 2310, { mate: C.mateOf(C.MATE_DEFAULT) }).ship && p.trained === C.duelOf(mk, S.HARD, "pair", 2310, { mate: C.mateOf(M) }).ship, JSON.stringify(p));
}

console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["a", "b"].flatMap((k) => [{ sub: k, def: 0, trained: 0.5 }, { sub: k, def: 1, trained: 1.1 }]), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: trained less default, by sub", Math.abs(r.pooled.mean - 0.3) < 1e-12 && Object.keys(r.parts).length === 2 && r.reasons.length === 1);
}

console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipMate.mjs"), "utf8"), "pairOf(")); }
// 2026-12-02 (definitionGates, the v4937 publish merge): this study's exports, each named by a row that holds it.
{
    const J = JSON.stringify;
    ok("ATTACKER_RECORD is brain/subShipAttacker.json, the trained attacker's committed record, and it is there", path.basename(S.ATTACKER_RECORD) === "subShipAttacker.json" && path.basename(path.dirname(S.ATTACKER_RECORD)) === "brain" && fs.existsSync(S.ATTACKER_RECORD));
}
done();

// SABOTAGE LOG (2026-12-02, before any pair): 7 mutants, all RED at first:
//   - exploration seeds;
//   - the trained arm flown with the default mate;
//   - the lead without the K-gun;
//   - the attacker left out;
//   - credited without the no-sub-trails clause;
//   - the lead reversed;
//   - no once guard.
