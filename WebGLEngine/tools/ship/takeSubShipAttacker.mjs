// WebGLEngine/tools/ship/takeSubShipAttacker.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE ATTACKER AS THE GAME'S OPPONENT, REGISTERED (Keith, 2026-12-01: "a registered study of the new attacking sub"). brain/subShipAttacker.json (the third try at a
// sub that attacks and survives: brain/subShipCoTrain-NOTES.md) did better than the trained sub on both counts on held-out seeds. The game, when you play the SHIP, puts
// the knuckling sub against you at normal difficulty and the wary sub at hard. This asks, on seeds nothing has flown, whether the attacker is the harder opponent for
// a lone ship than either, with the rule that decides each, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipAttacker.mjs           flies both, prints the reading, writes tools/ship/takeSubShipAttacker.reading.json ONCE (a second run is refused)
//
// The ships stand in for the player's: a lone hedgehog corvette at its default numbers, the same with the K-gun, and the hard ship (the credited numbers with the
//   K-gun). The fight is ALONE. The measure is duelOf's value to the ship (+1 the sub sunk, + half its damage, -1 the ship sunk, - half the ship's).
// FIGHT A -- THE ATTACKER AGAINST THE KNUCKLING SUB (seeds pairs(2021001, 32), the three ships: 96 pairs). The lead is the knuckle's value to the ship less the
//   attacker's (above 0: the attacker is the harder opponent). CREDITED if the pooled z is 2 or more and NO SHIP's is -2 or less. If credited, sub-vs-ship3d.html's
//   NORMAL difficulty as the ship faces the attacker instead of the knuckling sub (and the page offers "attacker" among its subs).
// FIGHT B -- THE ATTACKER AGAINST THE WARY SUB (seeds pairs(2031001, 32), the same 96 pairs' shape). The lead the wary sub's value less the attacker's. The same
//   rule. If credited, the HARD difficulty as the ship faces the attacker instead of the wary sub.
// Reported with both: how often each sub hurt the ship and was sunk.
//
// FORECAST, for the record (from exploration seeds 2301-2332, which this does not fly): A credited (knuckle less attacker: the default hedgehog +0.53, z 2.92; the default with
//   the K-gun +0.32, z 1.69; the hard ship +0.21, z 0.80 -- the attacker is sunk less, 5-10 times in 32 against 20-24, though it never hurt a lone ship, and the
//   knuckle did 8-24 times); B NOT credited (wary less attacker -0.23 to -0.54, z -2.40 to -4.54: the wary sub is never sunk).
// REGISTERED 2026-12-01, BEFORE ANY PAIR OF EITHER FIGHT WAS FLOWN. Held by tools/ship/takeSubShipAttacker-selfcheck.mjs.
//
// READ 2026-12-01 (tools/ship/takeSubShipAttacker.reading.json):
//   A CREDITED: the knuckle less the attacker, to the ship, +0.468, z 4.38 (the default ship z 3.33, the default with the K-gun z 2.89, the hard ship z 1.79). It is
//     the harder by NOT BEING SUNK -- 29 times in 96 against the knuckle's 75 -- and not by hurting a lone ship: 0 times in 96 against the knuckle's 50. So the page's
//     normal difficulty as the ship faces the attacker, and the page lists "attacker" among its subs.
//   B NOT CREDITED: the wary less the attacker -0.403 (z -6.15): the wary sub is never sunk; the attacker 24 times in 96. Hard as the ship stays the wary sub.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

/** What this study changed in sub-vs-ship3d.html, IF its reading credits fight A (2026-12-02: tools/ship/buildSubShipChanges.mjs collects these into the page's "what changed"). */
export const GAME_CHANGE = Object.freeze({ fight: "A", date: "2026-12-01", text: "Normal, as the ship: you now meet the attacker, which is sunk less than the knuckling sub." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipAttacker.reading.json");
export const ATTACKER_RECORD = path.join(HERE, "..", "..", "brain", "subShipAttacker.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = Object.freeze({ A: pairs(2021001, 32), B: pairs(2031001, 32) });
export const SHIPS = Object.freeze({ default: C.SHIP_DEFAULT, "default with the K-gun": C.SHIP_KG_DEFAULT, hard: Object.freeze({ ...HELM.HEDGEHOG_CREDITED, kgun: true }) });
export const OTHERS = Object.freeze({ knuckle: () => EV.withChargeEvasion(TA.makeTactician()), wary: () => EV.makeWary(TA.makeTactician()) });
export const attackerTheta = () => JSON.parse(fs.readFileSync(ATTACKER_RECORD, "utf8")).theta;
/** One fight: `mk` against the ship `shipName` alone at `seed` (the hedgehog helm with that ship's numbers). Returns duelOf's { ship, dealt, subSunk }. */
export function fight(mk, shipName, seed) { return C.duelOf(mk, SHIPS[shipName], "alone", seed); }
/** The pair: the other sub's value to the ship and the attacker's, the same ship and seed; and whether each hurt the ship, and was sunk. */
export function pairOf(seed, shipName, otherName, A = attackerTheta()) { const o = fight(OTHERS[otherName], shipName, seed), a = fight(() => makeSub(A), shipName, seed); return { other: o.ship, attacker: a.ship, otherHurt: o.dealt > 0 ? 1 : 0, attackerHurt: a.dealt > 0 ? 1 : 0, otherSunk: o.subSunk ? 1 : 0, attackerSunk: a.subSunk ? 1 : 0 }; }
/** A rule: credited if the pooled z >= 2 and no part's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(a, b) {
    const fightOf = (rows) => { const pooled = stat(rows.map((r) => r.other - r.attacker)), parts = Object.fromEntries(Object.keys(SHIPS).map((k) => [k, stat(rows.filter((r) => r.ship === k).map((r) => r.other - r.attacker))])); const n = (k) => rows.reduce((s, r) => s + r[k], 0);
        return { pooled, parts, credited: credited(pooled, Object.values(parts)), counts: { otherHurt: n("otherHurt"), attackerHurt: n("attackerHurt"), otherSunk: n("otherSunk"), attackerSunk: n("attackerSunk"), of: rows.length } }; };
    const A = fightOf(a), B = fightOf(b), zs = (parts) => Object.entries(parts).map(([k, v]) => `the ${k} ship z ${v.z.toFixed(2)}`).join(", ");
    const line = (tag, X, other) => `${tag}: THE ATTACKER OVER THE ${other.toUpperCase()} SUB ${X.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- ${other} less attacker, to the ship, ${X.pooled.mean.toFixed(3)} (z ${X.pooled.z.toFixed(2)}, ${word(X.pooled.z)}); ${zs(X.parts)}; hurt the ship ${X.counts.attackerHurt} of ${X.counts.of} (the ${other} ${X.counts.otherHurt}), sunk ${X.counts.attackerSunk} (the ${other} ${X.counts.otherSunk})`;
    return { A, B, reasons: [line("A", A, "knuckling"), line("B", B, "wary")] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipAttacker: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipAttacker] registered 2026-12-01 -- flying fights A and B");
    const A = attackerTheta(), a = [], b = [];
    for (const ship of Object.keys(SHIPS)) for (const seed of SEEDS.A) a.push({ seed, ship, ...pairOf(seed, ship, "knuckle", A) });
    console.log(`  A: ${a.length} pairs`);
    for (const ship of Object.keys(SHIPS)) for (const seed of SEEDS.B) b.push({ seed, ship, ...pairOf(seed, ship, "wary", A) });
    console.log(`  B: ${b.length} pairs`);
    const r = readingOf(a, b);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipAttacker.mjs", tool: "tools/ship/takeSubShipAttacker.mjs", when: new Date().toISOString(), A: r.A, B: r.B, reasons: r.reasons, pairs: { a, b } }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
