// WebGLEngine/tools/ship/takeSubShipConvoyAttacker.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE ATTACKER IN THE CONVOY FIGHT, REGISTERED (Keith, 2026-12-02: "a study of the attacker in the convoy fight"). brain/subShipAttacker.json never hurt a lone ship
// (tools/ship/takeSubShipAttacker.mjs) -- its damage in training was all to freighters. The page, with an escort named and no sub named, plays the RAIDER
// (brain/subConvoyAttack.mjs makeRaider: tools/ship/takeSubShipArmsRace.mjs B). This asks, on seeds nothing has flown, whether the attacker is the better raider, with
// the rule that decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipConvoyAttacker.mjs           flies it, prints the reading, writes tools/ship/takeSubShipConvoyAttacker.reading.json ONCE
//
// THE FIGHT (seeds pairs(2061001, 32); a zigzagging freighter with ONE hedgehog escort, at the default numbers and at the hard ship's (the credited numbers with
//   the K-gun): 64 pairs). The same scenario and escort; one arm's sub is the raider, the other the attacker. The measure is duelOf's score to the SUB (damage to
//   the freighter counts for it, damage taken against it). The lead attacker less raider. CREDITED if the pooled z is 2 or more and NEITHER ESCORT's is -2 or
//   less. If credited, sub-vs-ship3d.html's sub, with an escort named and no sub named, is the attacker instead of the raider.
// Reported with it: the freighter's mean damage under each.
// (With one escort the screen raider plays as the raider does -- on exploration seeds the two gave the same duels -- so it is not flown separately.)
//
// FORECAST, for the record (from exploration seeds 2301-2316, which this does not fly): credited, narrowly -- attacker less raider +0.92 (z 2.19) against the
//   default escort, +0.12 (z 0.67) against the hard one; the freighter's damage 0.47 against 0.14, and 0.08 against 0.03.
// REGISTERED 2026-12-02, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipConvoyAttacker-selfcheck.mjs.
//
// READ 2026-12-02 (tools/ship/takeSubShipConvoyAttacker.reading.json): CREDITED. Attacker less raider +0.673, z 4.36 (the default escort z 4.37, the hard escort
//   z 1.69); the freighter's mean damage 0.319 under the attacker against 0.086 under the raider. So sub-vs-ship3d.html's sub, with an escort named and no sub
//   named, is the attacker.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as CA from "../../brain/subConvoyAttack.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

/** What this study changed in sub-vs-ship3d.html, IF its reading credits it (2026-12-02: tools/ship/buildSubShipChanges.mjs collects these into the page's "what changed"). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-02", text: "A convoy with no sub picked: the attacker raids it now, not the raider -- it did the freighter about four times the damage." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipConvoyAttacker.reading.json");
export const ATTACKER_RECORD = path.join(HERE, "..", "..", "brain", "subShipAttacker.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2061001, 32);
export const ESCORTS = Object.freeze({ default: C.SHIP_DEFAULT, hard: Object.freeze({ ...HELM.HEDGEHOG_CREDITED, kgun: true }) });
export const attackerTheta = () => JSON.parse(fs.readFileSync(ATTACKER_RECORD, "utf8")).theta;
/** The pair: the raider's score and the attacker's, the same escort and seed; and the freighter's damage under each. */
export function pairOf(seed, escortName, A = attackerTheta()) { const sh = ESCORTS[escortName], r = C.duelOf(() => CA.makeRaider(), sh, "escort", seed), a = C.duelOf(() => makeSub(A), sh, "escort", seed); return { raider: r.sub, attacker: a.sub, raiderDealt: r.dealt, attackerDealt: a.dealt }; }
/** The rule: credited if the pooled z >= 2 and no escort's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const pooled = stat(rows.map((r) => r.attacker - r.raider)), parts = Object.fromEntries(Object.keys(ESCORTS).map((k) => [k, stat(rows.filter((r) => r.escort === k).map((r) => r.attacker - r.raider))])), ok = credited(pooled, Object.values(parts));
    const m = (k) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
    return { pooled, parts, credited: ok, dealt: { raider: m("raiderDealt"), attacker: m("attackerDealt") }, reasons: [`THE ATTACKER OVER THE RAIDER, IN THE CONVOY ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- attacker less raider ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([k, v]) => `the ${k} escort z ${v.z.toFixed(2)}`).join(", ")}; the freighter's damage ${m("attackerDealt").toFixed(3)} against ${m("raiderDealt").toFixed(3)}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipConvoyAttacker: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipConvoyAttacker] registered 2026-12-02 -- flying the fight");
    const A = attackerTheta(), rows = []; for (const escort of Object.keys(ESCORTS)) for (const seed of SEEDS) rows.push({ seed, escort, ...pairOf(seed, escort, A) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipConvoyAttacker.mjs", tool: "tools/ship/takeSubShipConvoyAttacker.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
