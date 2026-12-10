// WebGLEngine/tools/ship/takeSubShipMateShort.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HARD SHIP'S MATE NEARER AHEAD, REGISTERED (Keith, 2026-12-05: "a study of the mate's distance ahead, now that it's 150 m off: 200 m ahead against 250 m").
// The hard ship's mate keeps station 250 m ahead and 150 m off (tools/ship/takeSubShipMateClose.mjs credited 150 m off over 250 m off, z 2.61). This asks
// whether 200 m ahead (150 m off still) does better.
// WHERE THE GAME USES IT: sub-vs-ship3d.html, you the sub on hard -- the hard ship's mate keeps station HARD_MATE_AT ([250, 150]).
//
//   node tools/ship/takeSubShipMateShort.mjs     flies it, prints the reading, writes tools/ship/takeSubShipMateShort.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2281001, 128), the hard-mate studies' five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateClose.mjs's fight -- the hard
//   ship (the hedgehog helm at the credited numbers) and its mate (a hedgehog corvette with the K-gun, the plain helm) against each sub, the mate at TRIAL
//   [200, 150] or NOW [250, 150]. The measure, the value to the ships (+1 the sub sunk, -1 the lead sunk). The lead: trial less now. CREDITED if the pooled z is
//   2 or more and NO SUB's is -2 or less. If credited, the hard ship's mate keeps station 200 m ahead; if not, 250 m.
// FORECAST, for the record (exploration seeds 2301-2332, 32 a sub): NOT CREDITED, BUT LEANING -- 200 m ahead less 250 m ahead +0.069, z 1.52 (the hider 0.57, the co3 sub 0.83,
//   the trained sub 1.28, the screen raider 0.00, the wary sub 0.49). On 128 seeds a sub, if that holds, about z 3.0: credited.
// REGISTERED WITH tools/ship/takeSubShipMateCloser.mjs (250 m ahead, 100 m off) against the same station now. If both are credited, the game takes the one with the larger
//   pooled lead, and the two together wait on a study of their own.
// REGISTERED 2026-12-05, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipMateShort-selfcheck.mjs.
// READ (tools/ship/takeSubShipMateShort.reading.json): CREDITED. 200 m ahead less 250 m ahead +0.052, z 2.31 (the hider 0.67, the co3 sub 1.17, the trained sub 1.23,
//   the screen raider 2.15, the wary sub 0.91); the sub sunk 489 at 200 m ahead against 457 at 250 m, the lead lost 1 against 2, of 640. The forecast leaned (z 1.52
//   on 32 a sub) and held. The other study flown with it was not credited, so this one is taken alone. sub-vs-ship3d.html: the hard ship's mate keeps station
//   HARD_MATE_AT [200, 150] (2026-12-05).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as CL from "./takeSubShipMateClose.mjs";
import { SUBS, HARD } from "./takeSubShipPair.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { SUBS, HARD };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-05", text: "Hard, as the sub: the hedgehog ship's mate now keeps station 200 m ahead and 150 m off, not 250 m ahead -- nearer ahead did better." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipMateShort.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2281001, 128);
/** The two stations: [ahead, abeam], metres. TRIAL 200 m ahead; NOW the close study's credited station, the game's. */
export const TRIAL = Object.freeze([200, 150]), NOW = CL.CLOSE;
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
    return { pooled, parts, credited: ok, sunk, lost, reasons: [`THE HARD SHIP'S MATE 200 M AHEAD OVER 250 M AHEAD ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, p]) => `${s} z ${p.z.toFixed(2)}`).join(", ")}; the sub sunk ${sunk.trial} (200 m ahead) against ${sunk.now} (250 m ahead), the lead lost ${lost.trial} against ${lost.now}, of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipMateShort: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipMateShort] registered 2026-12-05 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipMateShort.mjs", tool: "tools/ship/takeSubShipMateShort.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
