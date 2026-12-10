// WebGLEngine/tools/ship/takeSubShipPairAbeam.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// YOUR MATE ABEAM IN THE PAIR MISSION, ASKED ON FOUR TIMES THE SEEDS, REGISTERED (Keith, 2026-12-04: "a larger study of the pair mission's mate abeam -- it helped
// the hard ship's mate but not here; worth knowing whether that's real or just a small sample"). tools/ship/takeSubShipMateStation.mjs credited abeam over astern for
// the hard AI ship's mate against five subs (z 3.30); tools/ship/takeSubShipPairStation.mjs did not, against the pair mission's hider (+0.031, z 0.59 on 64 seeds a
// stand-in). That reading stands: this is a NEW study, on seeds nothing has flown, BEFORE ANY PAIR IS FLOWN. It does not pool with the first.
//
//   node tools/ship/takeSubShipPairAbeam.mjs      flies it, prints the reading, writes tools/ship/takeSubShipPairAbeam.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2141001, 128), the pair-station study's two stand-ins for you: 256 seeds, each flown twice): tools/ship/takeSubShipPairStation.mjs's
//   fight, unchanged -- the hider against you and your mate (a hedgehog corvette with the K-gun at its default numbers), the mate ASTERN or ABEAM. The measure the
//   value to the ships (+1 the hider sunk, -1 your ship sunk); the lead abeam less astern. CREDITED if the pooled z is 2 or more and NEITHER STAND-IN's is -2 or less.
// WHAT IT DECIDES: nothing in sub-vs-ship3d.html (your mate starts ahead, which led abeam by +0.17 there; the picker keeps abeam). It decides what
//   brain/subShipCoTrain-NOTES.md says of abeam against the hider: helpful but small (credited), or not shown to help (not credited). No GAME_CHANGE.
//
// FORECAST, for the record: NOT credited -- if the pair-station study's +0.031 holds, about z 0.8 (0.59 times the square root of 2); the hard stand-in near 0.3.
//   The hard ship's mate gained against five subs, most against the hider (z 1.79 there) and the wary sub: a small real gain would read z 1-2.
// REGISTERED 2026-12-04, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipPairAbeam-selfcheck.mjs.
//
// READ 2026-12-04 (tools/ship/takeSubShipPairAbeam.reading.json): CREDITED, narrowly -- abeam less astern +0.078, z 2.10 (the default stand-in z 0.30, the credited
//   z 2.66); the hider sunk 76 times abeam against 56 astern, of 256. Against the forecast (about z 0.8): the gain is small, real, and mostly the stronger stand-in's.
//   The notes say so (brain/subShipCoTrain-NOTES.md); the page is unchanged -- your mate starts ahead.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { fight, STAND_INS } from "./takeSubShipPairStation.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { fight, STAND_INS };
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipPairAbeam.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2141001, 128);
/** One seed, the mate astern and abeam, the same stand-in. */
export function pairOf(seed, standIn) { const a = fight(seed, standIn, "astern"), b = fight(seed, standIn, "abeam"); return { astern: a.value, abeam: b.value, asternSunk: a.sunk, abeamSunk: b.sunk, asternLost: a.lost, abeamLost: b.lost }; }
/** The rule: credited if the pooled z >= 2 and no stand-in's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const d = (r) => r.abeam - r.astern, pooled = stat(rows.map(d)), parts = Object.fromEntries(Object.keys(STAND_INS).map((s) => [s, stat(rows.filter((r) => r.standIn === s).map(d))])), ok = credited(pooled, Object.values(parts));
    const n = (k) => rows.reduce((a, r) => a + r[k], 0), sunk = { astern: n("asternSunk"), abeam: n("abeamSunk") }, lost = { astern: n("asternLost"), abeam: n("abeamLost") };
    return { pooled, parts, credited: ok, sunk, lost, reasons: [`YOUR MATE ABEAM OVER ASTERN, AGAINST THE HIDER, ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, v]) => `${s} stand-in z ${v.z.toFixed(2)}`).join(", ")}; the hider sunk ${sunk.abeam} (abeam) against ${sunk.astern} (astern) of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipPairAbeam: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipPairAbeam] registered 2026-12-04 -- flying the fight");
    const rows = []; for (const standIn of Object.keys(STAND_INS)) for (const seed of SEEDS) rows.push({ seed, standIn, ...pairOf(seed, standIn) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipPairAbeam.mjs", tool: "tools/ship/takeSubShipPairAbeam.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
