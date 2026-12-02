// WebGLEngine/tools/ship/takeSubShipConvoySub-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipConvoySub-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE CONVOY-SUB STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipConvoySub.mjs), on the shared rows (tools/ship/studyCheck.mjs).
//   1 THE SEEDS  2 THE PAIRS (the attacker and the convoy sub against the page's four convoys)  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipConvoySub.mjs";
import * as SC from "./studyCheck.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipConvoySub-selfcheck -- the convoy-sub study, before any pair\n");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipConvoySub", S.SEEDS); ok("!! 32 SEEDS, CLEAR OF EVERY OTHER STUDY'S AND EVERY FLOWN RANGE", S.SEEDS.length === 32 && sc.ok, sc.detail); }
console.log("2. THE PAIRS");
{
    const V = S.convoyTheta(), A = S.attackerTheta(), rec = JSON.parse(fs.readFileSync(S.CONVOY_RECORD, "utf8"));
    ok("!! THE CONVOY SUB IS THE RECORD'S (convoysub), not the attacker; THE PAGE'S FOUR CONVOYS, built as the page builds them",
        rec.tool === "brain/subShipCoTrain.mjs convoysub" && JSON.stringify(V) === JSON.stringify(rec.theta) && JSON.stringify(V) !== JSON.stringify(A) && JSON.stringify(S.CONVOYS) === '["corvette","destroyer","screen","screen-hh"]'
        && S.convoyOf("corvette", 2301).escort.helm === "hunter" && S.convoyOf("destroyer", 2301).escort.cls === "destroyer" && S.convoyOf("screen", 2301).escorts.every((e) => e.helm === "hunter") && S.convoyOf("screen-hh", 2301).escorts.every((e) => e.helm === "hedgehog" && e.opts && e.opts.kgun === true));
    const p = S.pairOf(2301, "corvette", V, A), direct = (th) => D.duel({ tactics: makeSub(th), pilot: AS.pilot() }, D.scenario(2301, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hunter" } })).score;   // a seed where they differ (exploration)
    ok("!! THE ATTACKER AND THE CONVOY SUB, THE SAME CONVOY AND SEED -- the score to the sub, flown directly, the same (2301, one hunting corvette: they differ)", p.attacker !== p.convoy && p.attacker === direct(A) && p.convoy === direct(V), JSON.stringify(p));
}
console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO CONVOY AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const rows = ["corvette", "destroyer", "screen", "screen-hh"].flatMap((k) => [{ convoy_kind: k, attacker: 0, convoy: 0.5, attackerWon: 0, convoyWon: 1 }, { convoy_kind: k, attacker: -1, convoy: -0.9, attackerWon: 0, convoyWon: 0 }]), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: convoy less attacker, by convoy; the freighters sunk under each", Math.abs(r.pooled.mean - 0.3) < 1e-12 && r.won.convoy === 4 && r.won.attacker === 0 && Object.keys(r.parts).length === 4);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipConvoySub.mjs"), "utf8"), "pairOf(")); }
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);



// SABOTAGE LOG (2026-12-02, before any pair): 7 mutants, all RED at first -- exploration seeds; the convoy arm the attacker; the destroyer a corvette; the
// hedgehog screen without the K-gun; credited without the no-convoy clause; the lead reversed; no once guard.
// (Written first with a "hedgehog" convoy of one hedgehog escort: the page has no such escort -- its single escorts are a hunting corvette or destroyer -- so the
// study flies those, before registration.)
