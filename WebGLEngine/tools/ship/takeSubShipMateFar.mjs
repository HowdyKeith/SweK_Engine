// WebGLEngine/tools/ship/takeSubShipMateFar.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HARD SHIP'S MATE FURTHER AHEAD, REGISTERED (Keith, 2026-12-04: "a study of the mate further ahead, 350 m against 250 m, to see whether 250 m is the best distance ahead").
// The hard ship's mate keeps station AHEAD (tools/ship/takeSubShipMateStation.mjs credited ahead over astern; tools/ship/takeSubShipMateAbeam.mjs found ahead
// clearly better than abeam, z -3.14; tools/ship/takeSubShipMateNear.mjs found 150 m on worse, z -2.46): 250 m on, 250 m off. This asks whether 350 m on does better.
// WHERE THE GAME USES IT: sub-vs-ship3d.html, you the sub on hard -- the hard ship's mate keeps station HARD_MATE_STATION ("ahead", [250, 250]).
//
//   node tools/ship/takeSubShipMateFar.mjs     flies it, prints the reading, writes tools/ship/takeSubShipMateFar.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2251001, 128), the hard-mate studies' five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateStation.mjs's fight with the
//   mate's station given -- the hard ship (the hedgehog helm at the credited numbers) and its mate (a hedgehog corvette with the K-gun, the plain helm) against
//   each sub, the mate at FAR [350, 250] or AHEAD [250, 250]. The measure, the value to the ships (+1 the sub sunk, -1 the lead sunk). The lead: far less
//   ahead. CREDITED if the pooled z is 2 or more and NO SUB's is -2 or less. If credited, the hard ship's mate keeps station 350 m ahead; if not, 250 m.
// FORECAST, for the record (exploration seeds 2301-2332, 32 a sub): NOT CREDITED, THE OTHER WAY -- far less ahead -0.125, z -2.73 (the hider -1.41, the co3 sub -2.27,
//   the trained sub -0.30, the screen raider -0.81, the wary sub -1.16). If that holds, 250 m is a local best: 150 m and 350 m both worse.
// REGISTERED 2026-12-04, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipMateFar-selfcheck.mjs.
// READ (tools/ship/takeSubShipMateFar.reading.json): NOT CREDITED -- THE OTHER WAY. Far less ahead -0.091, z -3.78 (the hider -1.93, the co3 sub -2.25, the
//   trained sub -0.87, the screen raider 0.00, the wary sub -2.40); the sub sunk 366 at 350 m against 422 at 250 m, the lead lost 4 against 2, of 640. 250 m stays,
//   now with both sides measured: 150 m (z -2.46) and 350 m (z -3.78) are both worse. The forecast's sign held (z -2.73 on 32 seeds a sub).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import { STATIONS } from "./takeSubShipMateStation.mjs";
import { SUBS, HARD } from "./takeSubShipPair.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { SUBS, HARD, STATIONS };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-04", text: "Hard, as the sub: the hedgehog ship's mate now keeps station 350 m ahead, not 250 m -- further did better." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipMateFar.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2251001, 128);
/** The two stations: [ahead, abeam], metres. FAR 350 m on; AHEAD is the station study's own. */
export const FAR = Object.freeze([350, 250]), AHEAD = STATIONS.ahead;
/** The scenario: the hard ship and its mate at `station` ([ahead, abeam]) -- tools/ship/takeSubShipMateStation.mjs scenarioOf with the station given. */
export const scenarioAt = (seed, station) => D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station, opts: { kgun: true } }] });
/** One fight: the hard ship and its mate at `station` against `subName`. Returns { value, sunk, lost }. */
export function fight(seed, subName, station) {
    const sc = scenarioAt(seed, station);
    const r = D.duel({ tactics: SUBS[subName](), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HARD }) }), sunk = r.subFate === "sunk" ? 1 : 0, lost = r.winner === "sub" ? 1 : 0;
    return { value: sunk - lost, sunk, lost };
}
/** One seed, one sub, both stations. */
export function pairOf(seed, subName) { const n = fight(seed, subName, FAR), a = fight(seed, subName, AHEAD); return { far: n.value, ahead: a.value, farSunk: n.sunk, aheadSunk: a.sunk, farLost: n.lost, aheadLost: a.lost }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const subs = [...new Set(rows.map((r) => r.sub))], d = (r) => r.far - r.ahead, pooled = stat(rows.map(d)), parts = Object.fromEntries(subs.map((s) => [s, stat(rows.filter((r) => r.sub === s).map(d))]));
    const ok = credited(pooled, Object.values(parts)), n = (k) => rows.reduce((a, r) => a + r[k], 0), sunk = { far: n("farSunk"), ahead: n("aheadSunk") }, lost = { far: n("farLost"), ahead: n("aheadLost") };
    return { pooled, parts, credited: ok, sunk, lost, reasons: [`THE HARD SHIP'S MATE 350 M AHEAD OVER 250 M ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, p]) => `${s} z ${p.z.toFixed(2)}`).join(", ")}; the sub sunk ${sunk.far} (350 m) against ${sunk.ahead} (250 m), the lead lost ${lost.far} against ${lost.ahead}, of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipMateFar: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipMateFar] registered 2026-12-04 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipMateFar.mjs", tool: "tools/ship/takeSubShipMateFar.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
