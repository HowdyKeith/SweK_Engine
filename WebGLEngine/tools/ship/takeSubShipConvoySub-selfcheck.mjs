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
const { ok, done } = SC.checker("takeSubShipConvoySub-selfcheck -- the convoy-sub study, before any pair");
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
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO CONVOY AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = ["corvette", "destroyer", "screen", "screen-hh"].flatMap((k) => [{ convoy_kind: k, attacker: 0, convoy: 0.5, attackerWon: 0, convoyWon: 1 }, { convoy_kind: k, attacker: -1, convoy: -0.9, attackerWon: 0, convoyWon: 0 }]), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: convoy less attacker, by convoy; the freighters sunk under each", Math.abs(r.pooled.mean - 0.3) < 1e-12 && r.won.convoy === 4 && r.won.attacker === 0 && Object.keys(r.parts).length === 4);
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(fs.readFileSync(path.join(HERE, "takeSubShipConvoySub.mjs"), "utf8"), "pairOf(")); }
// 2026-12-02 (definitionGates, the v4937 publish merge): this study's exports, each named by a row that holds it.
{
    const J = JSON.stringify;
    { const BC = await import("./buildSubShipChanges.mjs"), me = "tools/ship/" + path.basename(new URL(import.meta.url).pathname).replace("-selfcheck", ""), rp = path.join(path.dirname(new URL(import.meta.url).pathname), path.basename(me).replace(/\.mjs$/, ".reading.json"));
    const rd = JSON.parse(fs.readFileSync(rp, "utf8")), ch = JSON.parse(fs.readFileSync(BC.OUT, "utf8")), inJ = ch.some((c) => c.study === me && c.text === S.GAME_CHANGE.text && c.date === S.GAME_CHANGE.date);
    ok("GAME_CHANGE: what the page's note says changed, dated; brain/subShipChanges.json carries it exactly when this study's reading credits it (" + (inJ ? "credited, carried" : "not credited, not carried") + ")",
        typeof S.GAME_CHANGE.text === "string" && /^2026-\d\d-\d\d$/.test(S.GAME_CHANGE.date) && (S.GAME_CHANGE.fight === null || ["A", "B"].includes(S.GAME_CHANGE.fight)) && inJ === BC.creditedIn(rd, S.GAME_CHANGE.fight)); }
    ok("ATTACKER_RECORD is brain/subShipAttacker.json, the trained attacker's committed record, and it is there", path.basename(S.ATTACKER_RECORD) === "subShipAttacker.json" && path.basename(path.dirname(S.ATTACKER_RECORD)) === "brain" && fs.existsSync(S.ATTACKER_RECORD));
}
done();



// SABOTAGE LOG (2026-12-02, before any pair): 7 mutants, all RED at first -- exploration seeds; the convoy arm the attacker; the destroyer a corvette; the
// hedgehog screen without the K-gun; credited without the no-convoy clause; the lead reversed; no once guard.
// (Written first with a "hedgehog" convoy of one hedgehog escort: the page has no such escort -- its single escorts are a hunting corvette or destroyer -- so the
// study flies those, before registration.)
