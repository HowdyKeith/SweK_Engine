// WebGLEngine/tools/ship/takeSubShipMateMid.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HARD SHIP'S MATE BETWEEN 150 AND 100 M OFF, REGISTERED (Keith, 2026-12-05: "a study of the mate at 200 m ahead and 125 m off, between the credited 150 and the vetoed 100").
// The hard ship's mate keeps station 200 m ahead and 150 m off (tools/ship/takeSubShipMateClose.mjs credited 150 m off, z 2.61; tools/ship/takeSubShipMateShort.mjs
// then 200 m ahead, z 2.31; tools/ship/takeSubShipMateTight.mjs led at 100 m off, z 2.59, but the trained sub vetoed it, -2.59). This asks whether 125 m off (200 m ahead still),
// between the two, does better.
// WHERE THE GAME USES IT: sub-vs-ship3d.html, you the sub on hard -- the hard ship's mate keeps station HARD_MATE_AT ([200, 150]).
//
//   node tools/ship/takeSubShipMateMid.mjs     flies it, prints the reading, writes tools/ship/takeSubShipMateMid.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2321001, 128), the hard-mate studies' five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateClose.mjs's fight -- the hard
//   ship (the hedgehog helm at the credited numbers) and its mate (a hedgehog corvette with the K-gun, the plain helm) against each sub, the mate at TRIAL
//   [200, 125] or NOW [200, 150]. The measure, the value to the ships (+1 the sub sunk, -1 the lead sunk). The lead: trial less now. CREDITED if the pooled z is
//   2 or more and NO SUB's is -2 or less. If credited, the hard ship's mate keeps station 200 m ahead and 125 m off; if not, it stays at 200 m ahead and 150 m off.
// FORECAST, for the record (exploration seeds 2301-2332, 32 a sub): NOT CREDITED -- 125 m off less 150 m off +0.006, z 0.16 (the hider 0.53, the co3 sub -0.37, the trained
//   sub -1.36, the screen raider 1.00, the wary sub 0.63). About level, the trained sub leaning the other way as at 100 m off.
// REGISTERED 2026-12-05, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipMateMid-selfcheck.mjs.
// READ (tools/ship/takeSubShipMateMid.reading.json): CREDITED. 125 m off less 150 m off +0.042, z 2.15 (the hider 1.55, the co3 sub 1.78, the trained sub -0.28,
//   the screen raider 2.14, the wary sub -0.15); the sub sunk 478 at 125 m off against 451 at 150 m off, the lead lost 2 against 2, of 640. The forecast said level
//   (z 0.16 on 32 a sub). sub-vs-ship3d.html: the hard ship's mate keeps station HARD_MATE_AT [200, 125] (2026-12-05).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as CL from "./takeSubShipMateClose.mjs";
import * as SH from "./takeSubShipMateShort.mjs";
import { SUBS, HARD } from "./takeSubShipPair.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { SUBS, HARD };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-05", text: "Hard, as the sub: the hedgehog ship's mate now keeps station 200 m ahead and 125 m off, not 150 m off -- a little closer in did better." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipMateMid.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2321001, 128);
/** The two stations: [ahead, abeam], metres. TRIAL 200 m ahead, 125 m off; NOW the short study's credited station, the game's. */
export const TRIAL = Object.freeze([200, 125]), NOW = SH.TRIAL;
/** One fight: the hard ship and its mate at `station` against `subName` -- the close study's own. Returns { value, sunk, lost }. */
export const fight = (seed, subName, station) => CL.fight(seed, subName, station);
/** One seed, one sub, both stations. */
export function pairOf(seed, subName) { const t = fight(seed, subName, TRIAL), n = fight(seed, subName, NOW); return { trial: t.value, now: n.value, trialSunk: t.sunk, nowSunk: n.sunk, trialLost: t.lost, nowLost: n.lost }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const subs = [...new Set(rows.map((r) => r.sub))], d = (r) => r.trial - r.now, pooled = stat(rows.map(d)), parts = Object.fromEntries(subs.map((s) => [s, stat(rows.filter((r) => r.sub === s).map(d))]));
    const ok = credited(pooled, Object.values(parts)), n = (k) => rows.reduce((a, r) => a + r[k], 0), sunk = { trial: n("trialSunk"), now: n("nowSunk") }, lost = { trial: n("trialLost"), now: n("nowLost") };
    return { pooled, parts, credited: ok, sunk, lost, reasons: [`THE HARD SHIP'S MATE 200 M AHEAD, 125 M OFF OVER 200 M AHEAD, 150 M OFF ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, p]) => `${s} z ${p.z.toFixed(2)}`).join(", ")}; the sub sunk ${sunk.trial} (200 m ahead, 125 m off) against ${sunk.now} (200 m ahead, 150 m off), the lead lost ${lost.trial} against ${lost.now}, of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipMateMid: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipMateMid] registered 2026-12-05 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipMateMid.mjs", tool: "tools/ship/takeSubShipMateMid.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
