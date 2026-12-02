// WebGLEngine/tools/ship/studyCheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT EVERY SUB-AGAINST-SHIP STUDY'S CHECK ASKS, IN ONE PLACE (Keith, 2026-12-02: "merge the near-identical study selfcheck templates into one shared helper").
// Each tools/ship/takeSubShip*-selfcheck.mjs had its own copy of two rows, and of the list of seeds the arena has flown -- and each new study added to its copy:
//   seedsClear(here, prefix, seeds)    its seeds clear of every OTHER study's in tools/ship (read off their pairs(first, n)), of every seed range the arena's gates,
//                                      exploration and training flew (FLOWN), and of the sub trainer's seeds: { others, clash, hit, ok }
//   onceGuardFirst(src, firstCall)     a second reading refused: the program, from its main block, exits when its reading is there, BEFORE its first call to firstCall
// A new training or exploration range goes into FLOWN here, once, for every study after it.
// Pure but for reading the study files.
"use strict";
import fs from "node:fs";
import path from "node:path";
import * as T from "../../brain/subShipTrainer.mjs";

/** Every seed range [first, last] the arena's gates, exploration and training have flown (the union of the lists the studies' checks kept, 2026-11-29 .. 2026-12-02). */
export const FLOWN = Object.freeze([[1, 24], [101, 116], [201, 232], [301, 364], [401, 464], [501, 564], [601, 616], [701, 708], [801, 832], [901, 948], [1101, 1132], [1201, 1264],
    [1301, 1316], [1401, 1432], [1501, 1512], [1601, 1624], [1701, 1724], [2101, 2132], [2201, 2248], [2301, 2332], [2401, 2432], [2501, 2548], [2601, 2632], [2701, 2748],
    [2801, 2816], [2901, 2948], [3001, 3016], [3101, 3148], [3201, 3216], [3301, 3348]].map((r) => Object.freeze(r)));
/** The other studies' seed ranges in `here`: [file, first, n] for every pairs(first, n) with a 6+ digit first in a .mjs not starting with `prefix` (nor with
 *  "studyCheck": this helper's own check's example ranges are not a study's). */
export function otherRanges(here, prefix) {
    const out = []; for (const f of fs.readdirSync(here).filter((f) => f.endsWith(".mjs") && !f.startsWith(prefix) && !f.startsWith("studyCheck"))) for (const m of fs.readFileSync(path.join(here, f), "utf8").matchAll(/pairs\((\d{6,})\s*,\s*(\d+)\)/g)) out.push([f, Number(m[1]), Number(m[2])]);
    return out;
}
/** Whether `seeds` are clear of the other studies' ranges, of FLOWN, and of the sub trainer's seeds. */
export function seedsClear(here, prefix, seeds, flown = FLOWN) {
    const mine = [...new Set(seeds)], others = otherRanges(here, prefix);
    const clash = others.filter(([, a, n]) => mine.some((s) => s >= a && s < a + n)), hit = mine.filter((s) => flown.some(([a, b]) => s >= a && s <= b) || T.TRAIN.includes(s) || T.HOLDOUT.includes(s));
    return { others, clash, hit, ok: others.length > 20 && clash.length === 0 && hit.length === 0, detail: clash.map(([f, a]) => `${f} ${a}`).join(", ") || (hit.length ? `flown: ${hit.slice(0, 5).join(", ")}` : `${others.length} other ranges`) };
}
/** Whether the study's source refuses a second reading: its main block exits when its reading is there, before the first `firstCall` (e.g. "pairOf("). */
export function onceGuardFirst(src, firstCall) {
    const main = src.slice(src.indexOf("import.meta.url === pathToFileURL")), guard = main.search(/if \(fs\.existsSync\(READING\)\) \{[^\n]*process\.exit\(1\)/), first = main.indexOf(firstCall);
    return guard >= 0 && first > guard;
}
