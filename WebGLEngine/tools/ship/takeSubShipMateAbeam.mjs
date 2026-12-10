// WebGLEngine/tools/ship/takeSubShipMateAbeam.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HARD SHIP'S MATE ABEAM AGAINST AHEAD, REGISTERED (Keith, 2026-12-04: "a study of something other than the mate's hearing: whether the hard ship does
// better with its mate stationed astern rather than ahead, against the sub that won most this round"). ASTERN AGAINST AHEAD IS ALREADY DECIDED:
// tools/ship/takeSubShipMateStation.mjs credited ahead over astern (z 3.07; the wary sub, the one that won most this round, z 2.55) -- and abeam over astern
// too (z 3.30), choosing ahead only for its larger lead (0.138 against 0.131), on 32 seeds a sub. ABEAM AGAINST AHEAD was never asked. This asks it, on 128
// fresh seeds a sub, the wary sub's own z reported beside the pooled one.
// WHERE THE GAME USES IT: sub-vs-ship3d.html, you the sub on hard -- the hard ship's mate keeps station HARD_MATE_STATION ("ahead" now).
//
//   node tools/ship/takeSubShipMateAbeam.mjs     flies it, prints the reading, writes tools/ship/takeSubShipMateAbeam.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2231001, 128), the hard-mate studies' five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateStation.mjs's fight -- the hard
//   ship (the hedgehog helm at the credited numbers) and its mate (a hedgehog corvette with the K-gun, the plain helm) against each sub, the mate ABEAM (300 m
//   off) or AHEAD (250 m on, 250 m off). The measure, the value to the ships (+1 the sub sunk, -1 the lead sunk). The lead: abeam less ahead. CREDITED if the
//   pooled z is 2 or more and NO SUB's is -2 or less. If credited, the hard ship's mate sails abeam; if not, it stays ahead.
// FORECAST, for the record (exploration seeds 2301-2332, 32 a sub): NOT CREDITED -- abeam less ahead +0.019, z 0.40 (the hider 0.72, the co3 sub -0.57, the
//   trained sub 0.33, the screen raider 1.00, the wary sub 0.00); the value summed 98 abeam, 95 ahead, of 160. On 128 seeds a sub, if that holds, about z 0.8:
//   the two stations look alike.
// REGISTERED 2026-12-04, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipMateAbeam-selfcheck.mjs.
// READ (tools/ship/takeSubShipMateAbeam.reading.json): NOT CREDITED -- THE OTHER WAY. Abeam less ahead -0.073, z -3.14 (the hider -2.06, the co3 sub -1.76, the
//   trained sub 1.47, the screen raider 0.82, the wary sub -3.17); the sub sunk 375 abeam against 425 ahead, the lead lost 0 against 3, of 640. Far from the
//   forecast (+0.019, z 0.40). AHEAD IS THE BETTER STATION, clearly -- most of all against the wary sub, the one that won most this round. The hard ship's mate
//   stays ahead; the first station study chose it on a lead of 0.007 over abeam, and this is the direct evidence it lacked. (The trained sub does better against
//   a mate ahead, z 1.47 the other way: the one sub that charges, as brain/subShipCoTrain-NOTES.md has it.)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { fight as stationFight, STATIONS } from "./takeSubShipMateStation.mjs";
import { SUBS } from "./takeSubShipPair.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { SUBS, STATIONS };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-04", text: "Hard, as the sub: the hedgehog ship's mate now keeps station abeam, not ahead -- abeam did better." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipMateAbeam.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2231001, 128);
/** One fight: the hard ship and its mate at `station` ("abeam" or "ahead") against `subName`. Returns { value, sunk, lost }. */
export function fight(seed, subName, station) { return stationFight(seed, subName, station); }
/** One seed, one sub, both stations. */
export function pairOf(seed, subName) { const a = fight(seed, subName, "abeam"), h = fight(seed, subName, "ahead"); return { abeam: a.value, ahead: h.value, abeamSunk: a.sunk, aheadSunk: h.sunk, abeamLost: a.lost, aheadLost: h.lost }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const subs = [...new Set(rows.map((r) => r.sub))], d = (r) => r.abeam - r.ahead, pooled = stat(rows.map(d)), parts = Object.fromEntries(subs.map((s) => [s, stat(rows.filter((r) => r.sub === s).map(d))]));
    const ok = credited(pooled, Object.values(parts)), n = (k) => rows.reduce((a, r) => a + r[k], 0), sunk = { abeam: n("abeamSunk"), ahead: n("aheadSunk") }, lost = { abeam: n("abeamLost"), ahead: n("aheadLost") };
    return { pooled, parts, credited: ok, sunk, lost, reasons: [`THE HARD SHIP'S MATE ABEAM OVER AHEAD ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, p]) => `${s} z ${p.z.toFixed(2)}`).join(", ")}; the sub sunk ${sunk.abeam} (abeam) against ${sunk.ahead} (ahead), the lead lost ${lost.abeam} against ${lost.ahead}, of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipMateAbeam: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipMateAbeam] registered 2026-12-04 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipMateAbeam.mjs", tool: "tools/ship/takeSubShipMateAbeam.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
