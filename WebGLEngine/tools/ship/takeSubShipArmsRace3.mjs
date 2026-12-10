// WebGLEngine/tools/ship/takeSubShipArmsRace3.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SUB AGAINST SHIP, THE THIRD ROUND, REGISTERED (Keith, 2026-11-29: "a registered study of this round"). brain/subShipCoTrain.mjs trained the hedgehog ship (held-out
// z 2.09, on seeds the work read) and co-trained the sub and the ship for three rounds (every trained ship held the opening sub down, on the 24 held-out seeds the work
// read). Neither is credited. This registers TWO QUESTIONS AND A REPORT on seeds nothing has flown, with the rule that decides each, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipArmsRace3.mjs           flies all three, prints the reading, writes tools/ship/takeSubShipArmsRace3.reading.json ONCE (a second run is refused)
//
// FIGHT A -- THE TRAINED HEDGEHOG SHIP AGAINST THE DEFAULT (seeds pairs(1871001, 32), each of brain/subShipCoTrain.mjs's three SUBS -- the trained sub, the wary sub, the
//   screen raider -- in each of its two fights, alone and escorting: 192 pairs). The same scenario and sub; one arm's hedgehog helm has the default numbers (SHIP_DEFAULT),
//   the other the trained ones (HEDGEHOG_TRAINED). The measure is duelOf's value to the ship; the lead is trained less default. CREDITED if the pooled z is 2 or more and
//   NO SUB's (its two fights pooled) is -2 or less. If credited, sub-vs-ship3d.html's hard difficulty (as the sub) faces the hedgehog helm WITH THE TRAINED NUMBERS.
// FIGHT B -- THE CO-TRAINED SHIPS AGAINST THE DEFAULT, UNDER THE OPENING SUB (seeds pairs(1881001, 32), brain/subShipCoTrained.json's ships of rounds 1, 2 and 3, each in
//   both fights, against its round-0 sub -- the trained sub: 192 pairs). One arm the round-0 ship (the default), the other round k's; the measure as A's; the lead round k
//   less round 0. CREDITED if the pooled z is 2 or more and NO ROUND's is -2 or less. If NOT credited, brain/subShipCoTrain.mjs's "the ship's side held up" (since 2026-12-01 in brain/subShipCoTrain-NOTES.md) is withdrawn.
// FIGHT C -- REPORTED, NOTHING DECIDED (seeds pairs(1891001, 32), both fights): the round-2 sub (the one that learned to hide) against the trained hedgehog ship and the
//   default: how often it is sunk under each, and its score.
//
// FORECAST, for the record (from seeds this does not fly): A credited, narrowly (held-out z 2.09: as likely not); B credited (the opening sub's held-out score -0.143
//   against the default ship, -0.707, -0.533 and -0.457 against the rounds' ships); C: the hider seldom sunk under either.
// REGISTERED 2026-11-29, BEFORE ANY PAIR OF ANY FIGHT WAS FLOWN. Held by tools/ship/takeSubShipArmsRace3-selfcheck.mjs.
//
// READ 2026-11-29 (tools/ship/takeSubShipArmsRace3.reading.json):
//   A NOT CREDITED: trained less default +0.126, z 1.66. By sub: the trained sub z 0.24, the wary sub z 0.00 (never sunk under either), the screen raider z 2.20. The
//     whole gain is against the screen raider. So sub-vs-ship3d.html's hard difficulty keeps the default hedgehog numbers.
//   B NOT CREDITED: round k less round 0, +0.104, z 1.37. Round 1 z 2.57, round 2 z 0.26, round 3 z -0.30. Only the first round's ship held up on fresh seeds; the later
//     ones gave it back. brain/subShipCoTrain.mjs's "the ship's side held up" (since 2026-12-01 in brain/subShipCoTrain-NOTES.md) is withdrawn there.
//   C (reported): the hiding round-2 sub sunk 0 of 64 under the default ship, 3 of 64 under the trained; its score 0.000 and -0.070.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../brain/subShipCoTrain.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipArmsRace3.reading.json");
export const CO_RECORD = path.join(HERE, "..", "..", "brain", "subShipCoTrained.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = Object.freeze({ A: pairs(1871001, 32), B: pairs(1881001, 32), C: pairs(1891001, 32) });
export const FIGHT_NAMES = Object.freeze(["alone", "escort"]), ROUNDS = Object.freeze([1, 2, 3]);
/** The co-training's pairs, from its record. */
export const coPairs = () => JSON.parse(fs.readFileSync(CO_RECORD, "utf8")).pairs;

/** Fight A's pair: { def, trained } -- the value to the ship of the default and the trained numbers, the same sub, fight and seed. */
export function pairA(seed, subName, fight) { const mk = C.SUBS[subName]; return { def: C.duelOf(mk, C.SHIP_DEFAULT, fight, seed).ship, trained: C.duelOf(mk, C.HEDGEHOG_TRAINED, fight, seed).ship }; }
/** Fight B's pair: { base, round } -- the value to the round-0 ship and to round k's, under the round-0 sub. */
export function pairB(seed, k, fight, P = coPairs()) { const mk = () => makeSub(P[0].sub); return { base: C.duelOf(mk, P[0].ship, fight, seed).ship, round: C.duelOf(mk, P[k].ship, fight, seed).ship }; }
/** Fight C's pair: the round-2 sub under the default and the trained ship -- sunk (1/0) and its score under each. */
export function pairC(seed, fight, P = coPairs()) { const mk = () => makeSub(P[2].sub), a = C.duelOf(mk, C.SHIP_DEFAULT, fight, seed), b = C.duelOf(mk, C.HEDGEHOG_TRAINED, fight, seed);
    return { defSub: a.sub, trainedSub: b.sub, defSunk: a.subSunk ? 1 : 0, trainedSunk: b.subSunk ? 1 : 0 }; }
/** A rule: credited if the pooled z >= 2 and no part's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(a, b, c) {
    const lead = (rows, x, y) => stat(rows.map((r) => r[x] - r[y]));
    const part = (rows, key, keys, x, y) => Object.fromEntries(keys.map((k) => [k, lead(rows.filter((r) => r[key] === k), x, y)]));
    const aP = lead(a, "trained", "def"), aParts = part(a, "sub", Object.keys(C.SUBS), "trained", "def");
    const bP = lead(b, "round", "base"), bParts = part(b, "k", ROUNDS, "round", "base");
    const sum = (k) => c.reduce((s, r) => s + r[k], 0);
    const A = { pooled: aP, parts: aParts, credited: credited(aP, Object.values(aParts)) }, B = { pooled: bP, parts: bParts, credited: credited(bP, Object.values(bParts)) };
    const Cr = { sunk: { def: sum("defSunk"), trained: sum("trainedSunk"), of: c.length }, score: { def: sum("defSub") / c.length, trained: sum("trainedSub") / c.length } };
    const zs = (parts) => Object.entries(parts).map(([k, v]) => `${k} z ${v.z.toFixed(2)}`).join(", ");
    return { A, B, C: Cr, reasons: [
        `A: THE TRAINED HEDGEHOG SHIP ${A.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- trained less default ${aP.mean.toFixed(3)} (z ${aP.z.toFixed(2)}, ${word(aP.z)}); ${zs(aParts)}`,
        `B: THE CO-TRAINED SHIPS ${B.credited ? "ARE CREDITED" : "ARE NOT CREDITED"} -- round k less round 0 under the opening sub ${bP.mean.toFixed(3)} (z ${bP.z.toFixed(2)}, ${word(bP.z)}); ${zs(Object.fromEntries(Object.entries(bParts).map(([k, v]) => ["round " + k, v])))}`,
        `C (reported): the round-2 sub sunk ${Cr.sunk.def} of ${Cr.sunk.of} under the default ship, ${Cr.sunk.trained} under the trained; its score ${Cr.score.def.toFixed(3)} and ${Cr.score.trained.toFixed(3)}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipArmsRace3: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipArmsRace3] registered 2026-11-29 -- flying fights A, B and C");
    const P = coPairs(), a = [], b = [], c = [];
    for (const sub of Object.keys(C.SUBS)) for (const fight of FIGHT_NAMES) for (const seed of SEEDS.A) a.push({ seed, sub, fight, ...pairA(seed, sub, fight) });
    console.log(`  A: ${a.length} pairs`);
    for (const k of ROUNDS) for (const fight of FIGHT_NAMES) for (const seed of SEEDS.B) b.push({ seed, k, fight, ...pairB(seed, k, fight, P) });
    console.log(`  B: ${b.length} pairs`);
    for (const fight of FIGHT_NAMES) for (const seed of SEEDS.C) c.push({ seed, fight, ...pairC(seed, fight, P) });
    console.log(`  C: ${c.length} pairs`);
    const r = readingOf(a, b, c);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipArmsRace3.mjs", tool: "tools/ship/takeSubShipArmsRace3.mjs", when: new Date().toISOString(), A: r.A, B: r.B, C: r.C, reasons: r.reasons, pairs: { a, b, c } }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
