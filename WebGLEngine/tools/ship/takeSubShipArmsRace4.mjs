// WebGLEngine/tools/ship/takeSubShipArmsRace4.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SUB AGAINST SHIP, THE FOURTH ROUND, REGISTERED (Keith, 2026-11-30: "a registered study of the second co-training"). brain/subShipCoTrain.mjs's second co-training
// (brain/subShipCoTrained2.json: 4 rounds, each side against every earlier one of the other's) read, on 48 held-out seeds, as a race the SHIPS climbed. The last study
// (tools/ship/takeSubShipArmsRace3.mjs) found held-out promise that fresh seeds did not keep. This registers TWO QUESTIONS AND A REPORT on seeds nothing has flown,
// with the rule that decides each, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipArmsRace4.mjs           flies all three, prints the reading, writes tools/ship/takeSubShipArmsRace4.reading.json ONCE (a second run is refused)
//
// FIGHT A -- THE ROUND-4 SHIP AGAINST THE DEFAULT (seeds pairs(1901001, 32), each of brain/subShipCoTrain.mjs's three SUBS -- the trained sub, the wary sub, the screen
//   raider -- in each of its two fights, alone and escorting: 192 pairs). The same scenario and sub; one arm's hedgehog helm has the default numbers (SHIP_DEFAULT), the
//   other the round-4 ship's. The measure is duelOf's value to the ship; the lead is round 4 less default. CREDITED if the pooled z is 2 or more and NO SUB's (its two
//   fights pooled) is -2 or less. If credited, sub-vs-ship3d.html's hard difficulty (as the sub) faces the hedgehog helm WITH THE ROUND-4 NUMBERS.
// FIGHT B -- EACH ROUND'S SHIP AGAINST THE ONE BEFORE (seeds pairs(1911001, 16), the ships of rounds k = 1..4 against round k-1's, each under every one of the record's
//   five subs (rounds 0-4), in both fights: 640 pairs). The measure as A's; the lead round k less round k-1. CREDITED if the pooled z is 2 or more and NO ROUND's is -2 or
//   less. If NOT credited, brain/subShipCoTrain.mjs's "THE RACE CLIMBS ON THE SHIP'S SIDE" (since 2026-12-01 in brain/subShipCoTrain-NOTES.md) is withdrawn there.
// FIGHT C -- REPORTED, NOTHING DECIDED (seeds pairs(1921001, 32), alone and escorting): the hiding sub (brain/subShipCoTrained.json's round-2 sub) and the wary sub under
//   the round-4 ship -- how often each is sunk.
//
// FORECAST, for the record (from seeds this does not fly): A credited (on exploration seeds 2301-2332 the round-4 ship sank the trained sub 12 and 30 times against the
//   default's 7 and 16, the screen raider 22 and 31 against 10 and 25; the wary sub about never under either, so that part is about 0); B credited (every row of the
//   held-out table falls from left to right, near enough), though rounds 3 to 4 may be about 0; C: each sunk once or twice in 64.
// REGISTERED 2026-11-30, BEFORE ANY PAIR OF ANY FIGHT WAS FLOWN. Held by tools/ship/takeSubShipArmsRace4-selfcheck.mjs.
//
// READ 2026-11-30 (tools/ship/takeSubShipArmsRace4.reading.json):
//   A CREDITED: round 4 less default +0.516, z 6.57. By sub: the trained sub z 4.50, the screen raider z 5.65, the wary sub z 0.00 (never sunk under either). So
//     sub-vs-ship3d.html's hard difficulty (as the sub) faces the hedgehog helm with the round-4 numbers (brain/shipHelm.mjs HEDGEHOG_CREDITED).
//   B CREDITED: each round's ship over the one before +0.168, z 3.70. Round 1 z 2.41, round 2 z 0.27, round 3 z 3.07, round 4 z 1.72; none trails. The second
//     co-training's "the race climbs on the ship's side" stands.
//   C (reported): under the round-4 ship the hiding sub was sunk 2 of 64 times, the wary sub never.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

/** What this study changed in sub-vs-ship3d.html, IF its reading credits fight A (2026-12-02: tools/ship/buildSubShipChanges.mjs collects these into the page's "what changed"). */
export const GAME_CHANGE = Object.freeze({ fight: "A", date: "2026-11-30", text: "Hard, as the sub: the hedgehog ship flies the second co-training's round-4 numbers, pinging every 2 s." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipArmsRace4.reading.json");
export const CO2_RECORD = path.join(HERE, "..", "..", "brain", "subShipCoTrained2.json"), CO1_RECORD = path.join(HERE, "..", "..", "brain", "subShipCoTrained.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = Object.freeze({ A: pairs(1901001, 32), B: pairs(1911001, 16), C: pairs(1921001, 32) });
export const FIGHT_NAMES = Object.freeze(["alone", "escort"]), ROUNDS = Object.freeze([1, 2, 3, 4]);
/** The second co-training's pairs, and the first's (for the hiding sub). */
export const co2 = () => JSON.parse(fs.readFileSync(CO2_RECORD, "utf8")).pairs, co1 = () => JSON.parse(fs.readFileSync(CO1_RECORD, "utf8")).pairs;

/** Fight A's pair: { def, r4 } -- the value to the ship of the default and the round-4 numbers, the same sub, fight and seed. */
export function pairA(seed, subName, fight, P = co2()) { const mk = C.SUBS[subName]; return { def: C.duelOf(mk, C.SHIP_DEFAULT, fight, seed).ship, r4: C.duelOf(mk, P[4].ship, fight, seed).ship }; }
/** Fight B's pair: { prev, next } -- round k-1's ship and round k's, under round i's sub. */
export function pairB(seed, k, i, fight, P = co2()) { const mk = () => makeSub(P[i].sub); return { prev: C.duelOf(mk, P[k - 1].ship, fight, seed).ship, next: C.duelOf(mk, P[k].ship, fight, seed).ship }; }
/** Fight C's row: the hiding sub and the wary sub under the round-4 ship -- sunk (1/0). */
export function pairC(seed, fight, P = co2(), Q = co1()) { const r4 = P[4].ship; return { hider: C.duelOf(() => makeSub(Q[2].sub), r4, fight, seed).subSunk ? 1 : 0, wary: C.duelOf(() => EV.makeWary(TA.makeTactician()), r4, fight, seed).subSunk ? 1 : 0 }; }
/** A rule: credited if the pooled z >= 2 and no part's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(a, b, c) {
    const lead = (rows, x, y) => stat(rows.map((r) => r[x] - r[y]));
    const part = (rows, key, keys, x, y) => Object.fromEntries(keys.map((k) => [k, lead(rows.filter((r) => r[key] === k), x, y)]));
    const aP = lead(a, "r4", "def"), aParts = part(a, "sub", Object.keys(C.SUBS), "r4", "def");
    const bP = lead(b, "next", "prev"), bParts = part(b, "k", ROUNDS, "next", "prev");
    const A = { pooled: aP, parts: aParts, credited: credited(aP, Object.values(aParts)) }, B = { pooled: bP, parts: bParts, credited: credited(bP, Object.values(bParts)) };
    const Cr = { hider: c.reduce((s, r) => s + r.hider, 0), wary: c.reduce((s, r) => s + r.wary, 0), of: c.length };
    const zs = (parts, pre = "") => Object.entries(parts).map(([k, v]) => `${pre}${k} z ${v.z.toFixed(2)}`).join(", ");
    return { A, B, C: Cr, reasons: [
        `A: THE ROUND-4 SHIP ${A.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- round 4 less default ${aP.mean.toFixed(3)} (z ${aP.z.toFixed(2)}, ${word(aP.z)}); ${zs(aParts)}`,
        `B: EACH ROUND'S SHIP OVER THE ONE BEFORE ${B.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- ${bP.mean.toFixed(3)} (z ${bP.z.toFixed(2)}, ${word(bP.z)}); ${zs(bParts, "round ")}`,
        `C (reported): under the round-4 ship, the hiding sub sunk ${Cr.hider} of ${Cr.of}, the wary sub ${Cr.wary}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipArmsRace4: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipArmsRace4] registered 2026-11-30 -- flying fights A, B and C");
    const P = co2(), Q = co1(), a = [], b = [], c = [];
    for (const sub of Object.keys(C.SUBS)) for (const fight of FIGHT_NAMES) for (const seed of SEEDS.A) a.push({ seed, sub, fight, ...pairA(seed, sub, fight, P) });
    console.log(`  A: ${a.length} pairs`);
    for (const k of ROUNDS) for (let i = 0; i < P.length; i++) for (const fight of FIGHT_NAMES) for (const seed of SEEDS.B) b.push({ seed, k, i, fight, ...pairB(seed, k, i, fight, P) });
    console.log(`  B: ${b.length} pairs`);
    for (const fight of FIGHT_NAMES) for (const seed of SEEDS.C) c.push({ seed, fight, ...pairC(seed, fight, P, Q) });
    console.log(`  C: ${c.length} rows`);
    const r = readingOf(a, b, c);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipArmsRace4.mjs", tool: "tools/ship/takeSubShipArmsRace4.mjs", when: new Date().toISOString(), A: r.A, B: r.B, C: r.C, reasons: r.reasons, pairs: { a, b, c } }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
