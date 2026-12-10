// WebGLEngine/tools/ship/takeSubShipHider.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HIDER AGAINST TWO ESCORTS, REGISTERED (Keith, 2026-11-30: "the hider: two escorts working together against it"). brain/subShipCoTrained.json's round-2 sub keeps
// its distance from a hunting ship and is almost never sunk (brain/shipHelm.mjs "THE HIDER, TRIED"; the K-gun never throws at it -- under the credited ship it stays
// 200-500 m off, far outside the throw's 60 m). On exploration seeds 2301-2332, a convoy screened by TWO hedgehog corvettes (brain/subShipDuel.mjs ESCORT_SCREEN) sank it
// 13 times in 32, where one hedgehog corvette at either of the screen's stations sank it 0 and 1 times. This asks it again on seeds nothing has flown, with the rule that
// decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipHider.mjs           flies it, prints the reading, writes tools/ship/takeSubShipHider.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(1981001, 32), each seed flown at each of the screen's two stations: 64 pairs). A freighter zigzagging, the hider against it; one arm screened by
//   ONE hedgehog corvette at that station, the other by TWO (at both stations, the screen). Both at the hedgehog helm's default numbers. The measure is whether the hider
//   is sunk (1/0); the lead is two less one. CREDITED if the z is 2 or more and NEITHER STATION's is -2 or less. If credited, brain/shipHelm.mjs's notes say the hider is
//   answered by a pair of hedgehog escorts working together; if not, that it is not answered.
// Reported: how often the freighter was lost in each arm.
//
// FORECAST, for the record (from exploration seeds 2301-2332): credited -- about +0.38 (13 sinkings in 32 against 0 and 1).
// REGISTERED 2026-11-30, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipHider-selfcheck.mjs.
//
// READ 2026-11-30 (tools/ship/takeSubShipHider.reading.json): CREDITED. Two less one +0.469, z 7.46 (station 1 z 5.23, station 2 z 5.23): the pair sank the hider 30 times
//   in 64, one corvette never. The freighter was never lost in either arm (the hider does not attack). As forecast, and stronger. brain/shipHelm.mjs's notes say so.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipHider.reading.json");
export const CO1_RECORD = path.join(HERE, "..", "..", "brain", "subShipCoTrained.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(1981001, 32), STATIONS = Object.freeze([0, 1]);
export const hiderTheta = () => JSON.parse(fs.readFileSync(CO1_RECORD, "utf8")).pairs[2].sub;
/** One convoy fight: the hider against a zigzagging freighter screened by the hedgehog corvettes at `stations` (indices into ESCORT_SCREEN). */
export function fight(seed, stations, theta = hiderTheta()) {
    const sc = D.scenario(seed, { cls: "freighter", helm: "zigzag", escorts: stations.map((k) => ({ cls: "corvette", helm: "hedgehog", station: D.ESCORT_SCREEN[k] })) }), r = D.duel({ tactics: makeSub(theta), pilot: AS.pilot() }, sc);
    return { sunk: r.subFate === "sunk" ? 1 : 0, lost: r.winner === "sub" ? 1 : 0 };
}
/** The pair: one corvette at `station`, and the two-corvette screen, the same seed. */
export function pairOf(seed, station, theta = hiderTheta()) { const a = fight(seed, [station], theta), b = fight(seed, STATIONS, theta); return { one: a.sunk, two: b.sunk, oneLost: a.lost, twoLost: b.lost }; }
/** The rule: credited if the pooled z >= 2 and no station's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const pooled = stat(rows.map((r) => r.two - r.one)), parts = Object.fromEntries(STATIONS.map((k) => [k, stat(rows.filter((r) => r.station === k).map((r) => r.two - r.one))])), ok = credited(pooled, Object.values(parts));
    const n = (k) => rows.reduce((s, r) => s + r[k], 0);
    const out = { pooled, parts, credited: ok, sunk: { one: n("one"), two: n("two"), of: rows.length }, lost: { one: n("oneLost"), two: n("twoLost") } };
    out.reasons = [`THE PAIR OF HEDGEHOG ESCORTS AGAINST THE HIDER ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- two less one ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${STATIONS.map((k) => `station ${k + 1} z ${parts[k].z.toFixed(2)}`).join(", ")}; sunk ${out.sunk.two} of ${out.sunk.of} by two, ${out.sunk.one} by one; the freighter lost ${out.lost.two} and ${out.lost.one} times`];
    return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipHider: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipHider] registered 2026-11-30 -- flying the fight");
    const th = hiderTheta(), rows = [];
    for (const station of STATIONS) for (const seed of SEEDS) rows.push({ seed, station, ...pairOf(seed, station, th) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipHider.mjs", tool: "tools/ship/takeSubShipHider.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
