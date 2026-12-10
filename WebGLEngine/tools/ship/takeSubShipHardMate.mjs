// WebGLEngine/tools/ship/takeSubShipHardMate.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HARD MATE ABEAM AGAINST AHEAD, HEAD TO HEAD, REGISTERED (Keith, 2026-12-04: "a registered study of the hard mate abeam vs ahead head to head (they were
// 0.007 apart)"). tools/ship/takeSubShipMateStation.mjs credited both abeam (+0.131, z 3.30) and ahead (+0.138, z 3.07) over astern for the hard AI ship's mate,
// against five subs; the page sails it ahead, the larger lead. Each was measured against astern, never against the other. This asks that, on seeds nothing has
// flown, with the rule that decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipHardMate.mjs     flies it, prints the reading, writes tools/ship/takeSubShipHardMate.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2151001, 128), the mate-station study's five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateStation.mjs's fight, unchanged --
//   the hard ship (the hedgehog helm at the credited numbers) and its mate (a hedgehog corvette with the K-gun) against each sub, the mate ABEAM or AHEAD. The
//   measure the value to the ships (+1 the sub sunk, -1 the lead sunk).  A: ahead less abeam.  B: abeam less ahead.
//   Each is CREDITED if its pooled z is 2 or more and NO SUB's is -2 or less. If B is credited, the hard mate sails abeam (sub-vs-ship3d.html HARD_MATE_STATION);
//   if A or neither, it stays ahead. 128 seeds, not 32: the two stations were 0.007 apart, so only a larger sample says anything.
//
// FORECAST, for the record (exploration seeds 2301-2332, 32 a sub): NEITHER credited -- abeam less ahead +0.019, z 0.40 (the hider 0.72, the co3 sub -0.57, the
//   trained sub 0.33, the screen raider 1.00, the wary sub 0.00); the value summed abeam 98, ahead 95 of 160. On 128 seeds, if that holds, about z 0.8.
// REGISTERED 2026-12-04, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipHardMate-selfcheck.mjs.
//
// READ 2026-12-04 (tools/ship/takeSubShipHardMate.reading.json): A CREDITED, B NOT. Ahead less abeam +0.120, z 5.19 (the hider z 4.34, the co3 sub 2.17, the
//   trained sub -1.68, the screen raider 1.61, the wary sub 4.12); the sub sunk 449 times ahead against 372 abeam, of 640; the lead lost 3 at each. FAR FROM THE
//   FORECAST (abeam a hair ahead, z 0.40): the 32 exploration seeds a sub, and the mate-station study's 0.007 gap, both read the two as level; on 128 seeds a sub
//   ahead is clearly better, against every sub but the trained one (which alone leans abeam, short of -2). The hard mate STAYS AHEAD (sub-vs-ship3d.html
//   HARD_MATE_STATION, unchanged); no game change.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { fight, scenarioOf, STATIONS } from "./takeSubShipMateStation.mjs";
import { SUBS } from "./takeSubShipPair.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { fight, scenarioOf, STATIONS, SUBS };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs): only B moves the mate. */
export const GAME_CHANGE = Object.freeze({ fight: "B", date: "2026-12-04", text: "Hard, as the sub: the hedgehog ship's mate now sails abeam -- head to head with ahead, it did better." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipHardMate.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2151001, 128);
/** Each fight: [the station that leads, the station it is measured against]. */
export const LEADS = Object.freeze({ A: Object.freeze(["ahead", "abeam"]), B: Object.freeze(["abeam", "ahead"]) });
/** One seed, the mate abeam and ahead, the same sub. */
export function pairOf(seed, subName) { const a = fight(seed, subName, "abeam"), b = fight(seed, subName, "ahead"); return { abeam: a.value, ahead: b.value, abeamSunk: a.sunk, aheadSunk: b.sunk, abeamLost: a.lost, aheadLost: b.lost }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const subs = [...new Set(rows.map((r) => r.sub))], n = (k) => rows.reduce((s, r) => s + r[k], 0), out = { sunk: { abeam: n("abeamSunk"), ahead: n("aheadSunk") }, lost: { abeam: n("abeamLost"), ahead: n("aheadLost") } };
    for (const [k, [st, vs]] of Object.entries(LEADS)) {
        const d = (r) => r[st] - r[vs], pooled = stat(rows.map(d)), parts = Object.fromEntries(subs.map((s) => [s, stat(rows.filter((r) => r.sub === s).map(d))]));
        out[k] = { lead: `${st} less ${vs}`, pooled, parts, credited: credited(pooled, Object.values(parts)) };
    }
    out.station = out.B.credited ? "abeam" : "ahead";
    out.reasons = Object.entries(LEADS).map(([k, [st, vs]]) => `${k}: THE HARD MATE ${st.toUpperCase()} OVER ${vs.toUpperCase()} ${out[k].credited ? "IS CREDITED" : "IS NOT CREDITED"} -- ${out[k].pooled.mean.toFixed(3)} (z ${out[k].pooled.z.toFixed(2)}, ${word(out[k].pooled.z)}); ${Object.entries(out[k].parts).map(([s, v]) => `${s} z ${v.z.toFixed(2)}`).join(", ")}`)
        .concat([`THE HARD MATE SAILS ${out.station.toUpperCase()}; the sub sunk ${out.sunk.abeam} (abeam) against ${out.sunk.ahead} (ahead) of ${rows.length}; the lead lost ${out.lost.abeam} (abeam), ${out.lost.ahead} (ahead)`]);
    return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipHardMate: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipHardMate] registered 2026-12-04 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipHardMate.mjs", tool: "tools/ship/takeSubShipHardMate.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
