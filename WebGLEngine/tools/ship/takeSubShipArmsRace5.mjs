// WebGLEngine/tools/ship/takeSubShipArmsRace5.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SUB AGAINST SHIP, THE THIRD CO-TRAINING'S SUB, REGISTERED (Keith, 2026-11-30: "a registered study of round three"). brain/subShipCoTrain.mjs's third co-training
// (brain/subShipCoTrained3.json: the sub given 60 steps a round) read, held out, as subs that hold every ship of rounds 0-3 to about 0. Its last sub (round 4's, the
// same numbers as round 3's) is tried here against the two subs the game now plays, on seeds nothing has flown, with the rule that decides each, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipArmsRace5.mjs           flies both, prints the reading, writes tools/ship/takeSubShipArmsRace5.reading.json ONCE (a second run is refused)
//
// The ships: the hedgehog helm with the default numbers, and with the credited ones (brain/shipHelm.mjs HEDGEHOG_CREDITED), in both fights (alone and escorting).
// FIGHT A -- THE CO3 SUB OVER THE TRAINED SUB (seeds pairs(1961001, 32), both ships, both fights: 128 pairs). The same scenario and ship; one arm's sub has the trained
//   numbers (brain/subShipTrainedSub.mjs TRAINED_THETA), the other the co3 sub's. The measure is duelOf's score to the SUB; the lead is co3 less trained. CREDITED if
//   the pooled z is 2 or more and NO SHIP's (its two fights pooled) is -2 or less. If credited, sub-vs-ship3d.html's "trained" sub flies the co3 sub's numbers.
// FIGHT B -- THE CO3 SUB AGAINST THE WARY SUB, AS THE HARD OPPONENT (seeds pairs(1971001, 32), the same 128 pairs' shape). The page's hard difficulty, as the ship, is
//   the wary sub. The measure is duelOf's value to the SHIP; the lead is the wary sub's less the co3 sub's (above 0: the co3 sub is the harder for a ship). The same rule.
//   If credited, the hard difficulty as the ship faces the co3 sub instead of the wary one.
// Reported with both: how often each sub sinks or damages the ship it meets (a sub that scores 0 neither sinks nor is sunk).
//
// FORECAST, for the record (from exploration seeds 2301-2316, which this does not fly): A credited (the co3 sub over the trained sub +0.36, z 1.73 under the default
//   ship; +0.77, z 5.26 under the credited one); B NOT credited (the lead -0.05, z -1.00 under the default ship; -0.14, z -1.79 under the credited one: the wary sub is
//   the harder for a ship -- it is never sunk, and the co3 sub sometimes is).
// REGISTERED 2026-11-30, BEFORE ANY PAIR OF EITHER FIGHT WAS FLOWN. Held by tools/ship/takeSubShipArmsRace5-selfcheck.mjs.
//
// READ 2026-11-30 (tools/ship/takeSubShipArmsRace5.reading.json):
//   A CREDITED: co3 less trained, to the sub, +0.739, z 8.97 (the default ship z 2.93, the credited ship z 13.42). So the page's "trained" sub flies the co3 sub's numbers
//     (brain/subShipTrainedSub.mjs CO3_THETA). Said plainly: it scores higher by NOT BEING SUNK -- it hurt the ship 0 times in 128, the trained sub 12.
//   B NOT CREDITED: wary less co3, to the ship, 0.000 (z 0.00): under both ships neither sub was ever sunk nor hurt the ship, in 128 pairs. The hard difficulty as the
//     ship stays the wary sub.
//   Both as forecast.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import { makeSub, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

/** What this study changed in sub-vs-ship3d.html, IF its reading credits fight A (2026-12-02: tools/ship/buildSubShipChanges.mjs collects these into the page's "what changed"). */
export const GAME_CHANGE = Object.freeze({ fight: "A", date: "2026-11-30", text: "The \"trained\" sub is now the third co-training's: it hides rather than attacks." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipArmsRace5.reading.json");
export const CO3_RECORD = path.join(HERE, "..", "..", "brain", "subShipCoTrained3.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = Object.freeze({ A: pairs(1961001, 32), B: pairs(1971001, 32) });
export const FIGHT_NAMES = Object.freeze(["alone", "escort"]);
export const SHIPS = Object.freeze({ default: C.SHIP_DEFAULT, credited: HELM.HEDGEHOG_CREDITED });
/** The third co-training's last sub. */
export const co3Sub = () => JSON.parse(fs.readFileSync(CO3_RECORD, "utf8")).pairs.at(-1).sub;
const hurt = (d) => (d.ship < 0 ? 1 : 0);

/** A's pair: the trained sub's score and the co3 sub's, the same ship, fight and seed; and whether each hurt the ship. */
export function pairA(seed, ship, fight, co3 = co3Sub()) { const t = C.duelOf(() => makeSub(TRAINED_THETA), SHIPS[ship], fight, seed), c = C.duelOf(() => makeSub(co3), SHIPS[ship], fight, seed); return { trained: t.sub, co3: c.sub, trainedHurt: hurt(t), co3Hurt: hurt(c) }; }
/** B's pair: the value to the ship of meeting the wary sub and of meeting the co3 sub; and whether each hurt the ship. */
export function pairB(seed, ship, fight, co3 = co3Sub()) { const w = C.duelOf(() => EV.makeWary(TA.makeTactician()), SHIPS[ship], fight, seed), c = C.duelOf(() => makeSub(co3), SHIPS[ship], fight, seed); return { wary: w.ship, co3: c.ship, waryHurt: hurt(w), co3Hurt: hurt(c) }; }
/** A rule: credited if the pooled z >= 2 and no part's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(a, b) {
    const fight = (rows, x, y) => { const pooled = stat(rows.map((r) => r[x] - r[y])), parts = Object.fromEntries(Object.keys(SHIPS).map((k) => [k, stat(rows.filter((r) => r.ship === k).map((r) => r[x] - r[y]))])); return { pooled, parts, credited: credited(pooled, Object.values(parts)) }; };
    const A = fight(a, "co3", "trained"), B = fight(b, "wary", "co3"), n = (rows, k) => rows.reduce((s, r) => s + r[k], 0);
    A.hurt = { trained: n(a, "trainedHurt"), co3: n(a, "co3Hurt"), of: a.length }; B.hurt = { wary: n(b, "waryHurt"), co3: n(b, "co3Hurt"), of: b.length };
    const zs = (parts) => Object.entries(parts).map(([k, v]) => `the ${k} ship z ${v.z.toFixed(2)}`).join(", ");
    return { A, B, reasons: [
        `A: THE CO3 SUB OVER THE TRAINED SUB ${A.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- co3 less trained ${A.pooled.mean.toFixed(3)} (z ${A.pooled.z.toFixed(2)}, ${word(A.pooled.z)}); ${zs(A.parts)}; it hurt the ship ${A.hurt.co3} of ${A.hurt.of} times, the trained sub ${A.hurt.trained}`,
        `B: THE CO3 SUB AS THE HARD OPPONENT ${B.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- wary less co3, to the ship, ${B.pooled.mean.toFixed(3)} (z ${B.pooled.z.toFixed(2)}, ${word(B.pooled.z)}); ${zs(B.parts)}; it hurt the ship ${B.hurt.co3} of ${B.hurt.of} times, the wary sub ${B.hurt.wary}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipArmsRace5: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipArmsRace5] registered 2026-11-30 -- flying fights A and B");
    const co3 = co3Sub(), a = [], b = [];
    for (const ship of Object.keys(SHIPS)) for (const fight of FIGHT_NAMES) for (const seed of SEEDS.A) a.push({ seed, ship, fight, ...pairA(seed, ship, fight, co3) });
    console.log(`  A: ${a.length} pairs`);
    for (const ship of Object.keys(SHIPS)) for (const fight of FIGHT_NAMES) for (const seed of SEEDS.B) b.push({ seed, ship, fight, ...pairB(seed, ship, fight, co3) });
    console.log(`  B: ${b.length} pairs`);
    const r = readingOf(a, b);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipArmsRace5.mjs", tool: "tools/ship/takeSubShipArmsRace5.mjs", when: new Date().toISOString(), A: r.A, B: r.B, reasons: r.reasons, pairs: { a, b } }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
