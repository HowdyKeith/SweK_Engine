// WebGLEngine/tools/ship/studyCheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT EVERY SUB-AGAINST-SHIP STUDY'S CHECK ASKS, IN ONE PLACE (Keith, 2026-12-02: "merge the near-identical study selfcheck templates into one shared helper").
// Each tools/ship/takeSubShip*-selfcheck.mjs had its own copy of two rows, and of the list of seeds the arena has flown -- and each new study added to its copy:
//   seedsClear(here, prefix, seeds)    its seeds clear of every OTHER study's in tools/ship (read off their pairs(first, n)), of every seed range the arena's gates,
//                                      exploration and training flew (FLOWN), and of the sub trainer's seeds: { others, clash, hit, ok }
//   onceGuardFirst(src, firstCall)     a second reading refused: the program, from its main block, exits when its reading is there, BEFORE its first call to firstCall
// A new training or exploration range goes into FLOWN here, once, for every study after it.
//
//   node tools/ship/studyCheck.mjs      THE SEED LEDGER (2026-12-02): every study's seed ranges in tools/ship, in order, and any two that overlap each other or a
//                                       flown range -- what a new study's seeds must stay clear of, in one list. Exits 1 if any overlap.
// Pure but for reading the study files.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as T from "../../brain/subShipTrainer.mjs";

/** Every seed range [first, last] the arena's gates, exploration and training have flown (the union of the lists the studies' checks kept, 2026-11-29 .. 2026-12-02). */
export const FLOWN = Object.freeze([[1, 24], [101, 116], [201, 232], [301, 364], [401, 464], [501, 564], [601, 616], [701, 708], [801, 832], [901, 948], [1101, 1132], [1201, 1264],
    [1301, 1316], [1401, 1432], [1501, 1512], [1601, 1624], [1701, 1724], [2101, 2132], [2201, 2248], [2301, 2332], [2401, 2432], [2501, 2548], [2601, 2632], [2701, 2748],
    [2801, 2816], [2901, 2948], [3001, 3016], [3101, 3148], [3201, 3216], [3301, 3348], [3401, 3416], [3501, 3548],
    [3601, 3616], [3701, 3748], [3801, 3816], [3901, 3948],
    [4001, 4016], [4101, 4148]].map((r) => Object.freeze(r)));
/** The other studies' seed ranges in `here`: [file, first, n] for every pairs(first, n) with a 6+ digit first in a .mjs not starting with `prefix` (nor with
 *  "studyCheck": this helper's own check's example ranges are not a study's). `prefix` may be a list: the first study's own files are "takeSubShipArmsRace." and
 *  "takeSubShipArmsRace-", and "takeSubShipArmsRace" alone would leave out every later one. */
export function otherRanges(here, prefix) {
    const out = []; for (const f of fs.readdirSync(here).filter((f) => f.endsWith(".mjs") && ![].concat(prefix).some((p) => f.startsWith(p)) && !f.startsWith("studyCheck"))) for (const m of fs.readFileSync(path.join(here, f), "utf8").matchAll(/pairs\((\d{6,})\s*,\s*(\d+)\)/g)) out.push([f, Number(m[1]), Number(m[2])]);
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
/** The seed ledger: every study's ranges in `here`, sorted, and the overlaps -- between two studies, or with a flown range. */
/** THE STANDARD RULE (2026-12-02), the same four cases in every study's check: credited at a pooled z of 2 and no part at -2; not at 1.99; not with a part at -2;
 *  credited with a part at -1.99. `credited(pooled, parts)` is the study's own; a part reads as {z, mean, se, n}. */
export function ruleHolds(credited) {
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 }), cases = [[z(2), [z(0), z(5)], true], [z(1.99), [z(3), z(3)], false], [z(4), [z(5), z(-2)], false], [z(4), [z(5), z(-1.99)], true]];
    const got = cases.map(([p, parts]) => !!credited(p, parts));
    return { ok: got.every((g, i) => g === cases[i][2]), detail: `got ${JSON.stringify(got)}, want [true,false,false,true]` };
}
/** A study check's frame: its PASS/FAIL rows and its ending (exit 1 on any FAIL). */
export function checker(title) {
    let fails = 0; console.log(title + "\n");
    const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
    const done = () => { console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`); process.exit(fails === 0 ? 0 : 1); };
    return { ok, done };
}

export function ledger(here, flown = FLOWN) {
    const seen = new Set(), rows = otherRanges(here, "\u0000").filter(([f, a, n]) => { const k = `${f} ${a} ${n}`; if (seen.has(k)) return false; seen.add(k); return true; }).map(([file, first, n]) => ({ file, first, last: first + n - 1 })).sort((a, b) => a.first - b.first || a.file.localeCompare(b.file)), overlaps = [];
    for (let i = 0; i < rows.length; i++) { for (let j = i + 1; j < rows.length && rows[j].first <= rows[i].last; j++) if (rows[j].file !== rows[i].file) overlaps.push([rows[i], rows[j]]); for (const [a, b] of flown) if (rows[i].first <= b && a <= rows[i].last) overlaps.push([rows[i], { file: "FLOWN", first: a, last: b }]); }
    return { rows, overlaps };
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    const here = path.dirname(fileURLToPath(import.meta.url)), L = ledger(here);
    console.log(`[studyCheck] the seed ledger: ${L.rows.length} ranges in tools/ship`); for (const r of L.rows) console.log(`  ${String(r.first).padStart(8)}-${String(r.last).padEnd(8)} ${r.file}`);
    if (L.overlaps.length) { console.log(`OVERLAPS (${L.overlaps.length}):`); for (const [a, b] of L.overlaps) console.log(`  ${a.file} ${a.first}-${a.last}  and  ${b.file} ${b.first}-${b.last}`); }
    else console.log("no overlaps: every study's seeds are its own, and none is a flown seed"); process.exit(L.overlaps.length ? 1 : 0);
}
