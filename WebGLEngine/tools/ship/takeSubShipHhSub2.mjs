// WebGLEngine/tools/ship/takeSubShipHhSub2.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HEDGEHOG-SCREEN SUB, ASKED AGAIN ON TWICE THE SEEDS, REGISTERED (Keith, 2026-12-03: "a larger registered study (64 seeds) of the hedgehog-screen sub, to
// settle the near-miss"). tools/ship/takeSubShipHhSub.mjs read NOT CREDITED at z 1.97 against the 2 asked (+0.319; the freighter sunk 14 times against 6). That
// reading stands: this is a NEW study, on seeds nothing has flown, with twice the seeds and the same rule, BEFORE ANY PAIR IS FLOWN. It does not pool with the first.
//
//   node tools/ship/takeSubShipHhSub2.mjs     flies it, prints the reading, writes tools/ship/takeSubShipHhSub2.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2121001, 64), the page's two screens: 128 pairs): the first study's, unchanged (tools/ship/takeSubShipHhSub.mjs pairOf) -- the attacker and
//   the hedgehog-screen sub (brain/subShipHhSub.json), the same screen and seed; the measure the sub's score; the lead hh less attacker. CREDITED if the pooled z is
//   2 or more and NEITHER SCREEN's is -2 or less. If credited, sub-vs-ship3d.html's default sub against a screen is the hedgehog-screen sub; if not, the attacker.
//
// FORECAST, for the record: credited -- if the first study's lead holds, about z 2.8 (1.97 times the square root of 2); the hedgehog screen nearer 2.5, the hunters'
//   screen about 1.3. (No new exploration: the exploration seeds' +0.166, z 1.30, and the first study's +0.319 are what is known.)
// REGISTERED 2026-12-03, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipHhSub2-selfcheck.mjs.
//
// READ 2026-12-03 (tools/ship/takeSubShipHhSub2.reading.json): CREDITED. hh less attacker +0.323, z 3.58 (the hedgehog screen z 3.27, the freighter sunk 13 times
//   against 6; the hunters' screen z 1.58, 13 against 7) -- as forecast, a little stronger. So sub-vs-ship3d.html's default sub against a screen (either) is the
//   hedgehog-screen sub ("hh-raider"). The first study's reading (not credited, z 1.97 on 32 seeds) stands as read; the two were not pooled.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { pairOf, readingOf, credited, hhTheta, SCREENS } from "./takeSubShipHhSub.mjs";
import { attackerTheta } from "./takeSubShipConvoySub.mjs";

export { pairOf, readingOf, credited, hhTheta, SCREENS };
const HERE = path.dirname(fileURLToPath(import.meta.url));
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-03", text: "A screened convoy with no sub picked: the hedgehog-screen sub raids it now -- trained against the hedgehog screen, it did better than the attacker on 64 seeds." });
export const READING = path.join(HERE, "takeSubShipHhSub2.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2121001, 64);

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipHhSub2: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipHhSub2] registered 2026-12-03 -- flying the fight");
    const H = hhTheta(), A = attackerTheta(), rows = []; for (const screen of SCREENS) for (const seed of SEEDS) rows.push({ seed, screen, ...pairOf(seed, screen, H, A) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipHhSub2.mjs", tool: "tools/ship/takeSubShipHhSub2.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
