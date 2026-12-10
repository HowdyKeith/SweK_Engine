// WebGLEngine/tools/ship/takeSubShipFaintMate2.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FAINT-HOLD MATE AGAINST THE PLAIN MATE, AGAIN -- AGAINST THE TRAINED SUB ONLY, ON FRESH SEEDS, REGISTERED (Keith, 2026-12-04: "a registered study of the
// faint-hold mate against the trained sub only, on fresh seeds"). tools/ship/takeSubShipFaintMate.mjs was NOT CREDITED (+0.019, z 1.34 over five subs); its trained
// sub part alone read +0.063, z 2.02. A part of a reading is a lead, not a finding: this is a NEW study, a new reading, never pooled with that one -- the same fight
// (tools/ship/takeSubShipFaintMate.mjs fight/pairOf: the hard ship and its mate ahead), the trained sub only, on seeds no study has flown.
// WHERE THE GAME COULD USE IT: sub-vs-ship3d.html, you the sub on hard -- the hard ship's mate sails the plain helm (and the trained sub is not a player, so a
// credit here says the faint-hold mate is better against a sub that fights like the trained one; the page would give the hard ship's mate the faint-hold helm).
//
//   node tools/ship/takeSubShipFaintMate2.mjs     flies it, prints the reading, writes tools/ship/takeSubShipFaintMate2.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2211001, 256), each flown with each mate): the value to the ships (+1 the sub sunk, -1 the lead sunk), faint-hold less plain. 256 seeds,
//   not 128: the first study's trained-sub part was +0.063 with a standard error of 0.031 on 128, so 256 reads such an effect at about z 2.8. CREDITED if the z is
//   2 or more (one sub, so the pooled z is its z).
// FORECAST, for the record (exploration seeds 2301-2364, the trained sub): NOT CREDITED -- faint-hold less plain -0.016, z -0.24; the sub sunk 55 against 57,
//   the lead lost 2 against 3, of 64. The first study's trained-sub lead does not show on the exploration seeds.
// REGISTERED 2026-12-04, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipFaintMate2-selfcheck.mjs.
// READ (tools/ship/takeSubShipFaintMate2.reading.json): NOT CREDITED. Faint-hold less plain 0.000, z 0.00; the sub sunk 233 against 232, the lead lost 10
//   against 9, of 256. The first study's trained-sub z 2.02 did not come back at all on fresh seeds. The hard ship's mate keeps the plain helm; the faint-hold
//   helm stays your mate's experimental choice, and is closed as a candidate for the AI.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { pairOf, FAINT } from "./takeSubShipFaintMate.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { FAINT };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-04", text: "Hard, as the sub: the hedgehog ship's mate now holds its station while it hears you only faintly -- it did better than the plain mate against the trained sub." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipFaintMate2.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2211001, 256);
export const SUB = "trained";
/** The rule: credited if the z >= 2 and no part's z <= -2 (one part here). Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const d = (r) => r.faint - r.plain, pooled = stat(rows.map(d)), ok = credited(pooled, [pooled]), n = (k) => rows.reduce((a, r) => a + r[k], 0);
    const sunk = { faint: n("faintSunk"), plain: n("plainSunk") }, lost = { faint: n("faintLost"), plain: n("plainLost") };
    return { pooled, credited: ok, sunk, lost, reasons: [`THE FAINT-HOLD MATE OVER THE PLAIN MATE, AGAINST THE TRAINED SUB, ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); the sub sunk ${sunk.faint} (faint-hold) against ${sunk.plain} (plain), the lead lost ${lost.faint} against ${lost.plain}, of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipFaintMate2: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipFaintMate2] registered 2026-12-04 -- flying the fight");
    const rows = []; for (const seed of SEEDS) rows.push({ seed, sub: SUB, ...pairOf(seed, SUB) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipFaintMate2.mjs", tool: "tools/ship/takeSubShipFaintMate2.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
