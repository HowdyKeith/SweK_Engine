// WebGLEngine/tools/ship/takeSubShipHardMate2.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HARD MATE'S THREE STATIONS AGAIN, ON A FRESH RANGE, REGISTERED (Keith, 2026-12-04: "a registered study of why ahead won so clearly here when the two stations
// were level before: a fresh seed range, flown for all three stations"). Three readings of the hard AI ship's mate disagree on ahead against abeam:
//   tools/ship/takeSubShipMateStation.mjs (32 seeds a sub, against astern)   ahead less abeam +0.006 (z 0.13) -- level
//   the exploration seeds 2301-2332 (32 a sub)                               ahead less abeam -0.019 (z -0.40) -- level
//   tools/ship/takeSubShipHardMate.mjs (128 seeds a sub, head to head)       ahead less abeam +0.120 (z 5.19) -- ahead, clearly
// WHY, as far as it is known before this study: NOT a change to the simulation -- the mate-station study's rows for the hider and the wary sub, flown again on
// 2026-12-04 at all three stations, came back the same 192 of 192. The disagreement is between samples: the two level readings were each 32 seeds a sub, and the
// gap is carried by the hider and the wary sub (+0.250 each in the head-to-head study; +0.094 and 0.000 in the mate-station study). This study asks it once more,
// with the head-to-head study's sample size, on seeds nothing has flown, BEFORE ANY ROW IS FLOWN. It does not pool with any of them.
//
//   node tools/ship/takeSubShipHardMate2.mjs     flies it, prints the reading, writes tools/ship/takeSubShipHardMate2.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2161001, 128), the five subs: 640 seeds, each flown three times): tools/ship/takeSubShipMateStation.mjs's fight, unchanged -- the hard ship
//   and its mate (a hedgehog corvette with the K-gun) against each sub, the mate ASTERN, ABEAM or AHEAD. The measure the value to the ships (+1 the sub sunk, -1 the
//   lead sunk).  A: abeam less astern.  B: ahead less astern.  C: ahead less abeam.
//   Each is CREDITED if its pooled z is 2 or more and NO SUB's is -2 or less.
// WHAT IT DECIDES: nothing in sub-vs-ship3d.html (the hard mate sails ahead, which the head-to-head study credited). It decides what brain/subShipCoTrain-NOTES.md
//   says: C credited -- ahead is the station, and the two 32-seed readings were small samples; C not credited -- the head-to-head study's lead does not hold on a
//   fresh range, and ahead and abeam are called level. No GAME_CHANGE.
//
// FORECAST, for the record: A and B credited (z 3.30 and 3.07 on 32 seeds a sub; about 6 on 128); C credited, about z 3-5, led by the hider and the wary sub, with
//   the trained sub leaning the other way short of -2. Less sure of C than of A and B: two of the three readings had it level.
// REGISTERED 2026-12-04, BEFORE ANY ROW WAS FLOWN. Held by tools/ship/takeSubShipHardMate2-selfcheck.mjs.
//
// READ 2026-12-04 (tools/ship/takeSubShipHardMate2.reading.json): A CREDITED; B AND C NOT. Abeam less astern +0.092, z 4.22; ahead less astern +0.125, z 5.25 but
//   NOT credited -- the trained sub z -2.67 against it; ahead less abeam +0.033, z 1.31 (the hider 0.11, the co3 sub 1.99, the trained sub -2.59, the screen raider
//   0.63, the wary sub 2.07). The sub sunk 344 times astern, 402 abeam, 428 ahead, of 640; the lead lost 1, 0 and 5. AGAINST THE FORECAST (C credited, z 3-5): on a
//   fresh range of the same size the head-to-head study's lead does not hold. What does hold, on every reading: both stations beat astern, and ahead gains on most
//   subs but costs against the trained sub, which sinks the lead more often with the mate ahead (5 of 128 here). THE NOTES SAY AHEAD AND ABEAM ARE LEVEL. The page
//   is unchanged: its hard mate sails ahead (the head-to-head study's credit stands as read; this does not undo it, and does not pool with it).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { fight, rowOf, STATIONS } from "./takeSubShipMateStation.mjs";
import { SUBS } from "./takeSubShipPair.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { fight, rowOf, STATIONS, SUBS };
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipHardMate2.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2161001, 128);
/** Each contrast: [the station that leads, the station it is measured against]. */
export const LEADS = Object.freeze({ A: Object.freeze(["abeam", "astern"]), B: Object.freeze(["ahead", "astern"]), C: Object.freeze(["ahead", "abeam"]) });
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown rows. Pure. */
export function readingOf(rows) {
    const subs = [...new Set(rows.map((r) => r.sub))], n = (k) => rows.reduce((s, r) => s + r[k], 0), out = { sunk: {}, lost: {} };
    for (const st of Object.keys(STATIONS)) { out.sunk[st] = n(`${st}Sunk`); out.lost[st] = n(`${st}Lost`); }
    for (const [k, [st, vs]] of Object.entries(LEADS)) {
        const d = (r) => r[st] - r[vs], pooled = stat(rows.map(d)), parts = Object.fromEntries(subs.map((s) => [s, stat(rows.filter((r) => r.sub === s).map(d))]));
        out[k] = { lead: `${st} less ${vs}`, pooled, parts, credited: credited(pooled, Object.values(parts)) };
    }
    out.verdict = out.C.credited ? "ahead is the station" : "ahead and abeam level";
    out.reasons = Object.entries(LEADS).map(([k, [st, vs]]) => `${k}: THE HARD MATE ${st.toUpperCase()} OVER ${vs.toUpperCase()} ${out[k].credited ? "IS CREDITED" : "IS NOT CREDITED"} -- ${out[k].pooled.mean.toFixed(3)} (z ${out[k].pooled.z.toFixed(2)}, ${word(out[k].pooled.z)}); ${Object.entries(out[k].parts).map(([s, v]) => `${s} z ${v.z.toFixed(2)}`).join(", ")}`)
        .concat([`THE NOTES SAY: ${out.verdict.toUpperCase()}; the sub sunk ${Object.keys(STATIONS).map((st) => `${out.sunk[st]} (${st})`).join(", ")} of ${rows.length}; the lead lost ${Object.keys(STATIONS).map((st) => `${out.lost[st]} (${st})`).join(", ")}`]);
    return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipHardMate2: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipHardMate2] registered 2026-12-04 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...rowOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipHardMate2.mjs", tool: "tools/ship/takeSubShipHardMate2.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
