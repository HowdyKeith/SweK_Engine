// WebGLEngine/tools/ship/takeSubShipPairMate.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// YOUR MATE AHEAD AGAINST ABEAM IN THE PAIR MISSION, HEAD TO HEAD, REGISTERED (Keith, 2026-12-04: "the pair mission's mate head to head (ahead against abeam)
// against the hider, to match this study" -- this study being tools/ship/takeSubShipHardMate.mjs, which credited ahead over abeam for the hard ship's mate, z 5.19).
// In "hunt the hider, as a pair" your mate starts AHEAD (sub-vs-ship3d.html state.mate): tools/ship/takeSubShipPairStation.mjs credited ahead over astern (+0.203,
// z 3.50) and not abeam (+0.031); tools/ship/takeSubShipPairAbeam.mjs then credited abeam over astern narrowly (+0.078, z 2.10, 128 seeds a stand-in). Ahead and
// abeam were never measured against each other. This asks that, on seeds nothing has flown, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipPairMate.mjs     flies it, prints the reading, writes tools/ship/takeSubShipPairMate.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2171001, 128), the pair-station study's two stand-ins for you: 256 seeds, each flown twice): tools/ship/takeSubShipPairStation.mjs's
//   fight, unchanged -- the hider against you and your mate (a hedgehog corvette with the K-gun), the mate ABEAM or AHEAD. The measure the value to the ships (+1 the
//   hider sunk, -1 your ship sunk).  A: ahead less abeam.  B: abeam less ahead.
//   Each is CREDITED if its pooled z is 2 or more and NEITHER STAND-IN's is -2 or less. If B is credited, the pair mission's mate starts abeam; if A or neither, it
//   stays ahead. (The picker keeps all three.)
//
// FORECAST, for the record (exploration seeds 2301-2332, 32 a stand-in): NEITHER credited -- abeam less ahead +0.016, z 0.22 (the default stand-in -0.063, z -1.00;
//   the credited one +0.094, z 0.72); the value summed abeam 23, ahead 22 of 64. But the pair-station study's own rows had ahead over abeam +0.172 (z 3.09, the
//   credited stand-in z 3.58), and the hard ship's mate read level on 32 seeds and ahead on 128: A credited, about z 2-3, would not surprise.
// REGISTERED 2026-12-04, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipPairMate-selfcheck.mjs.
//
// READ 2026-12-04 (tools/ship/takeSubShipPairMate.reading.json): A CREDITED, B NOT. Ahead less abeam +0.105, z 2.50 (the default stand-in z 0.79, the credited
//   z 2.76); the hider sunk 115 times ahead against 88 abeam, of 256; your ship never lost. Against the forecast (neither, from the exploration seeds) and as the
//   pair-station study's own rows had it: ahead is better, and most for the stronger stand-in. The pair mission's mate STAYS AHEAD (sub-vs-ship3d.html state.mate).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { fight, STAND_INS, STATIONS } from "./takeSubShipPairStation.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { fight, STAND_INS, STATIONS };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs): only B moves your mate. */
export const GAME_CHANGE = Object.freeze({ fight: "B", date: "2026-12-04", text: "Hunt the hider, as a pair: your mate now starts abeam -- head to head with ahead, it did better." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipPairMate.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2171001, 128);
/** Each fight: [the station that leads, the station it is measured against]. */
export const LEADS = Object.freeze({ A: Object.freeze(["ahead", "abeam"]), B: Object.freeze(["abeam", "ahead"]) });
/** One seed, your mate abeam and ahead, the same stand-in. */
export function pairOf(seed, standIn) { const a = fight(seed, standIn, "abeam"), b = fight(seed, standIn, "ahead"); return { abeam: a.value, ahead: b.value, abeamSunk: a.sunk, aheadSunk: b.sunk, abeamLost: a.lost, aheadLost: b.lost }; }
/** The rule: credited if the pooled z >= 2 and no stand-in's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const ins = [...new Set(rows.map((r) => r.standIn))], n = (k) => rows.reduce((s, r) => s + r[k], 0), out = { sunk: { abeam: n("abeamSunk"), ahead: n("aheadSunk") }, lost: { abeam: n("abeamLost"), ahead: n("aheadLost") } };
    for (const [k, [st, vs]] of Object.entries(LEADS)) {
        const d = (r) => r[st] - r[vs], pooled = stat(rows.map(d)), parts = Object.fromEntries(ins.map((s) => [s, stat(rows.filter((r) => r.standIn === s).map(d))]));
        out[k] = { lead: `${st} less ${vs}`, pooled, parts, credited: credited(pooled, Object.values(parts)) };
    }
    out.station = out.B.credited ? "abeam" : "ahead";
    out.reasons = Object.entries(LEADS).map(([k, [st, vs]]) => `${k}: YOUR MATE ${st.toUpperCase()} OVER ${vs.toUpperCase()} ${out[k].credited ? "IS CREDITED" : "IS NOT CREDITED"} -- ${out[k].pooled.mean.toFixed(3)} (z ${out[k].pooled.z.toFixed(2)}, ${word(out[k].pooled.z)}); ${Object.entries(out[k].parts).map(([s, v]) => `${s} stand-in z ${v.z.toFixed(2)}`).join(", ")}`)
        .concat([`THE PAIR MISSION'S MATE STARTS ${out.station.toUpperCase()}; the hider sunk ${out.sunk.abeam} (abeam) against ${out.sunk.ahead} (ahead) of ${rows.length}; your ship lost ${out.lost.abeam} (abeam), ${out.lost.ahead} (ahead)`]);
    return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipPairMate: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipPairMate] registered 2026-12-04 -- flying the fight");
    const rows = []; for (const standIn of Object.keys(STAND_INS)) for (const seed of SEEDS) rows.push({ seed, standIn, ...pairOf(seed, standIn) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipPairMate.mjs", tool: "tools/ship/takeSubShipPairMate.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
