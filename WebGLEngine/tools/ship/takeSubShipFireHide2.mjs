// WebGLEngine/tools/ship/takeSubShipFireHide2.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FIRE-ONCE-THEN-HIDE SUB AGAINST THE WARY SUB, AGAIN -- AGAINST THE HARD STAND-IN ONLY, ON FRESH SEEDS, REGISTERED (Keith, 2026-12-04: "a new registered
// study of 'fire once, then hide' against the hard stand-in only, on fresh seeds"). tools/ship/takeSubShipFireHide.mjs was NOT CREDITED (+0.170, z 1.81); its two
// stand-ins split, the default z 0.18 and the credited hard one z 2.28. A lead found in a reading is not a credit: this is a NEW study, a new reading, never
// pooled with that one -- the same fight (tools/ship/takeSubShipFireHide.mjs gameOf/pairOf, you and your mate ahead), the hard stand-in (the credited hedgehog
// with the K-gun) only, on seeds no study has flown.
// WHERE THE GAME COULD USE IT: sub-vs-ship3d.html, you the ship on hard WITH YOUR MATE (DIFF_AI.ship.hard is the wary sub; alone the two subs play one game).
//
//   node tools/ship/takeSubShipFireHide2.mjs     flies it, prints the reading, writes tools/ship/takeSubShipFireHide2.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2191001, 128), each flown with each sub, with your mate and alone): the measure is the SUB's score, fire-hide less wary. CREDITED if the
//   z is 2 or more (one stand-in, so the pooled z is its z). Alone, the two subs' games must be the same, seed for seed -- a check on the fix, not a lead.
//   If credited, the page's sub when you play the ship on hard with your mate is the fire-hide sub; if not, the wary sub.
// FORECAST, for the record (exploration seeds 2301-2364, the hard stand-in): NOT CREDITED -- fire-hide less wary -0.026, z -0.19; sunk 32 (fire-hide) against
//   24 (wary) of 64; alone the same game on 64 of 64. The first study's hard-stand-in lead does not show on the exploration seeds.
// REGISTERED 2026-12-04, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipFireHide2-selfcheck.mjs.
// READ (tools/ship/takeSubShipFireHide2.reading.json): NOT CREDITED. Fire-hide less wary +0.034, z 0.39; sunk 61 against 61 of 128; alone the same game on 128
//   of 128. The first study's hard-stand-in z 2.28 did not come back on fresh seeds: it was one stand-in's part of a reading, and a part is not a finding. The game
//   keeps the wary sub; the fire-hide sub is closed against it on score.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { pairOf, attackerTheta } from "./takeSubShipFireHide.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-04", text: "You the ship, on hard, with your mate: the sub now fires once and then hides -- it did better than the wary sub against a skilled ship." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipFireHide2.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2191001, 128);
export const STAND_IN = "hard";
/** The rule: credited if the z >= 2 and no part's z <= -2 (one part here). Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const d = (r) => r.fireHide - r.wary, pooled = stat(rows.map(d)), ok = credited(pooled, [pooled]), n = (k) => rows.reduce((a, r) => a + r[k], 0);
    const sunk = { fireHide: n("fireHideSunk"), wary: n("warySunk") }, aloneSame = rows.filter((r) => r.aloneSame).length;
    return { pooled, credited: ok, sunk, aloneSame, reasons: [`THE FIRE-HIDE SUB OVER THE WARY SUB, YOU (THE HARD STAND-IN) ON HARD WITH YOUR MATE, ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); sunk ${sunk.fireHide} (fire-hide) against ${sunk.wary} (wary) of ${rows.length}; alone, the same game on ${aloneSame} of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipFireHide2: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipFireHide2] registered 2026-12-04 -- flying the fight");
    const A = attackerTheta(), rows = []; for (const seed of SEEDS) rows.push({ seed, standIn: STAND_IN, ...pairOf(seed, STAND_IN, A) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipFireHide2.mjs", tool: "tools/ship/takeSubShipFireHide2.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
