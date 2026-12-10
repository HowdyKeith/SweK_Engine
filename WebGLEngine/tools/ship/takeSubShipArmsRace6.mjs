// WebGLEngine/tools/ship/takeSubShipArmsRace6.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SUB AGAINST SHIP, THE K-GUN CO-TRAINING, REGISTERED (Keith, 2026-12-01: "a registered study of the K-gun co-training"). brain/subShipCoTrain.mjs's fourth co-training
// (brain/subShipCoTrained4.json: the ship's K-gun on, its numbers searched) read, held out, as a race that kept moving on both sides. Its round-4 ship and its last sub are
// tried here against what the game plays now, on seeds nothing has flown, with the rule that decides each, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipArmsRace6.mjs           flies both, prints the reading, writes tools/ship/takeSubShipArmsRace6.reading.json ONCE (a second run is refused)
//
// FIGHT A -- THE CO4 SHIP AGAINST THE HARD SHIP (seeds pairs(1991001, 32); four subs -- brain/subShipCoTrain.mjs's three SUBS and the game's "trained" sub, the co3 sub
//   (brain/subShipTrainedSub.mjs CO3_THETA) -- each in both fights: 256 pairs). The same scenario and sub; one arm's hedgehog helm is the page's hard one (the credited
//   numbers with the K-gun: tools/ship/takeSubShipKgun.mjs A), the other the co4 record's round-4 ship. The measure is duelOf's value to the ship; the lead co4 less hard.
//   CREDITED if the pooled z is 2 or more and NO SUB's is -2 or less. If credited, sub-vs-ship3d.html's hard difficulty (as the sub) faces the co4 ship.
// FIGHT B -- THE CO4 SUB AGAINST THE CO3 SUB (seeds pairs(2001001, 32); three ships -- the default hedgehog with the K-gun, the hard ship, the co4 ship -- each in both
//   fights: 192 pairs). The same scenario and ship; one arm's sub has the co3 numbers, the other the co4 record's last sub's. The measure is duelOf's score to the SUB; the
//   lead co4 less co3. CREDITED if the pooled z is 2 or more and NO SHIP's is -2 or less. If credited, the page's "trained" sub flies the co4 sub.
//
// FORECAST, for the record (from exploration seeds 2301-2316, which this does not fly): A NOT credited (co4 less hard: the trained sub -0.48, z -2.60; the screen raider
//   -0.11, z -2.12; the wary sub +0.09, z 1.44; the co3 sub 0 -- the hard ship is the better against the boats that attack); B NOT credited (co4 less co3, to the sub:
//   under the hard ship -1.02, z -7.93; the default with the K-gun +0.31, z 1.96; the co4 ship -0.07, z -0.45).
// REGISTERED 2026-12-01, BEFORE ANY PAIR OF EITHER FIGHT WAS FLOWN. Held by tools/ship/takeSubShipArmsRace6-selfcheck.mjs.
//
// READ 2026-12-01 (tools/ship/takeSubShipArmsRace6.reading.json): BOTH NOT CREDITED, as forecast; the game is unchanged.
//   A: co4 less hard -0.064 (z -1.33). By sub: the trained sub z -2.76 (the hard ship the better against it), the wary sub z 2.31, the screen raider z -0.78, the co3
//     sub z 1.43. The hard ship stays.
//   B: co4 less co3 -0.182 (z -2.53, TRAILS): under the hard ship z -5.21; the default with the K-gun z 0.25; the co4 ship z 0.65. The game's "trained" sub stays the co3 sub.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import { makeSub, CO3_THETA } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipArmsRace6.reading.json");
export const CO4_RECORD = path.join(HERE, "..", "..", "brain", "subShipCoTrained4.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = Object.freeze({ A: pairs(1991001, 32), B: pairs(2001001, 32) });
export const FIGHT_NAMES = Object.freeze(["alone", "escort"]);
export const HARD = Object.freeze({ ...HELM.HEDGEHOG_CREDITED, kgun: true });
export const co4 = () => JSON.parse(fs.readFileSync(CO4_RECORD, "utf8")).pairs.at(-1);
export const SUBS = Object.freeze({ ...C.SUBS, co3: () => makeSub(CO3_THETA) });
export const shipsB = (P = co4()) => Object.freeze({ "default with the K-gun": C.SHIP_KG_DEFAULT, hard: HARD, co4: P.ship });

/** A's pair: the value to the ship of the hard ship and of the co4 ship, the same sub, fight and seed. */
export function pairA(seed, subName, fight, P = co4()) { const mk = SUBS[subName]; return { hard: C.duelOf(mk, HARD, fight, seed).ship, co4: C.duelOf(mk, P.ship, fight, seed).ship }; }
/** B's pair: the co3 sub's score and the co4 sub's, the same ship, fight and seed. */
export function pairB(seed, shipName, fight, P = co4()) { const sh = shipsB(P)[shipName]; return { co3: C.duelOf(() => makeSub(CO3_THETA), sh, fight, seed).sub, co4: C.duelOf(() => makeSub(P.sub), sh, fight, seed).sub }; }
/** A rule: credited if the pooled z >= 2 and no part's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(a, b) {
    const fight = (rows, key, keys) => { const pooled = stat(rows.map((r) => r.co4 - (r.hard ?? r.co3))), parts = Object.fromEntries(keys.map((k) => [k, stat(rows.filter((r) => r[key] === k).map((r) => r.co4 - (r.hard ?? r.co3)))])); return { pooled, parts, credited: credited(pooled, Object.values(parts)) }; };
    const A = fight(a, "sub", Object.keys(SUBS)), B = fight(b, "ship", Object.keys(shipsB({ ship: null })));
    const zs = (parts) => Object.entries(parts).map(([k, v]) => `${k} z ${v.z.toFixed(2)}`).join(", ");
    return { A, B, reasons: [
        `A: THE CO4 SHIP OVER THE HARD SHIP ${A.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- co4 less hard ${A.pooled.mean.toFixed(3)} (z ${A.pooled.z.toFixed(2)}, ${word(A.pooled.z)}); ${zs(A.parts)}`,
        `B: THE CO4 SUB OVER THE CO3 SUB ${B.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- co4 less co3 ${B.pooled.mean.toFixed(3)} (z ${B.pooled.z.toFixed(2)}, ${word(B.pooled.z)}); ${zs(B.parts)}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipArmsRace6: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipArmsRace6] registered 2026-12-01 -- flying fights A and B");
    const P = co4(), a = [], b = [];
    for (const sub of Object.keys(SUBS)) for (const fight of FIGHT_NAMES) for (const seed of SEEDS.A) a.push({ seed, sub, fight, ...pairA(seed, sub, fight, P) });
    console.log(`  A: ${a.length} pairs`);
    for (const ship of Object.keys(shipsB(P))) for (const fight of FIGHT_NAMES) for (const seed of SEEDS.B) b.push({ seed, ship, fight, ...pairB(seed, ship, fight, P) });
    console.log(`  B: ${b.length} pairs`);
    const r = readingOf(a, b);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipArmsRace6.mjs", tool: "tools/ship/takeSubShipArmsRace6.mjs", when: new Date().toISOString(), A: r.A, B: r.B, reasons: r.reasons, pairs: { a, b } }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
