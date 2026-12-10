// WebGLEngine/tools/ship/takeSubShipMateStation.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHERE THE HARD SHIP'S MATE SAILS, REGISTERED (Keith, 2026-12-03: "a registered study of the hard ship's mate station (astern, abeam or ahead)"). On hard, as the
// sub, against the hedgehog, sub-vs-ship3d.html gives the AI ship a MATE (tools/ship/takeSubShipPair.mjs, credited) at the station the pair study flew: 250 m back
// and 250 m abeam ("astern"). The page offers two more stations for the pair mission (MATE_STATIONS: abeam 300 m off, ahead 250 m on and 250 m abeam). This asks,
// on seeds nothing has flown, whether either serves the hard ship better than astern, with the rule that decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipMateStation.mjs     flies it, prints the reading, writes tools/ship/takeSubShipMateStation.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2101001, 32), the pair study's five subs -- the hider, the co3 sub, the trained sub, the screen raider, the wary sub: 160 seeds, each flown
//   three times). The page's hard ship (a hedgehog corvette, the credited numbers with the K-gun) and its mate (a hedgehog corvette with the K-gun at its default
//   numbers) at each of the three stations; the same scenario and sub. No freighter. The measure is the value to the ships: +1 the sub sunk, -1 the lead ship sunk.
//   A: abeam less astern.  B: ahead less astern.
//   Each is CREDITED if its pooled z is 2 or more and NO SUB's is -2 or less. If one is credited, sub-vs-ship3d.html's hard mate moves to that station; if both,
//   to the one with the larger lead (GAME_CHANGE's `over`); if neither, it stays astern.
//
// FORECAST, for the record (from exploration seeds 2301-2332): neither credited -- A +0.075 (z 1.61; hider z 2.27, co3 0.49, trained 0.00, screen raider 1.36,
//   wary -0.25); B +0.056 (z 1.19; hider 1.31, co3 0.94, trained -0.37, screen raider 0.81, wary -0.30). The value summed: astern 86, abeam 98, ahead 95 of 160.
// REGISTERED 2026-12-03, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipMateStation-selfcheck.mjs.
//
// READ 2026-12-03 (tools/ship/takeSubShipMateStation.reading.json): BOTH CREDITED, against the forecast. A abeam less astern +0.131 (z 3.30; hider 1.79, co3 1.41,
//   trained 0.00, screen raider 0.00, wary 2.74); B ahead less astern +0.138 (z 3.07; hider 2.33, co3 1.31, trained -1.00, screen raider 0.00, wary 2.55). The sub
//   sunk 86 times with the mate astern, 107 abeam, 108 ahead, of 160; the lead never lost. Ahead leads by more, so sub-vs-ship3d.html's hard mate SAILS AHEAD
//   (HARD_MATE_STATION). The two leads are close (0.007 apart): abeam would serve about as well.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import { SUBS, HARD } from "./takeSubShipPair.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs): one entry a fight; `over` -- shown only if the
 *  other fight is not credited, or leads by less. */
export const GAME_CHANGE = Object.freeze([
    Object.freeze({ fight: "A", over: "B", date: "2026-12-03", text: "Hard, as the sub: the hedgehog ship's mate now sails abeam." }),
    Object.freeze({ fight: "B", over: "A", date: "2026-12-03", text: "Hard, as the sub: the hedgehog ship's mate now sails ahead." })]);
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipMateStation.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2101001, 32);
/** The page's three stations (sub-vs-ship3d.html MATE_STATIONS): [ahead (+) or astern (-), abeam], metres. */
export const STATIONS = Object.freeze({ astern: Object.freeze([-250, 250]), abeam: Object.freeze([0, 300]), ahead: Object.freeze([250, 250]) });
export const LEADS = Object.freeze({ A: "abeam", B: "ahead" });
/** One fight: the hard ship and its mate at `station` against `subName`. Returns { value, sunk, lost }. */
/** The scenario: the hard ship and its mate at `station` (the page's hardPair()). */
export const scenarioOf = (seed, station) => D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: STATIONS[station], opts: { kgun: true } }] });
export function fight(seed, subName, station) {
    const sc = scenarioOf(seed, station);
    const r = D.duel({ tactics: SUBS[subName](), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HARD }) }), sunk = r.subFate === "sunk" ? 1 : 0, lost = r.winner === "sub" ? 1 : 0;
    return { value: sunk - lost, sunk, lost };
}
/** One seed at all three stations, the same sub. */
export function rowOf(seed, subName) { const o = {}; for (const st of Object.keys(STATIONS)) { const f = fight(seed, subName, st); o[st] = f.value; o[`${st}Sunk`] = f.sunk; o[`${st}Lost`] = f.lost; } return o; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown rows. Pure. */
export function readingOf(rows) {
    const subs = [...new Set(rows.map((r) => r.sub))], n = (k) => rows.reduce((s, r) => s + r[k], 0), out = { sunk: {}, lost: {} };
    for (const st of Object.keys(STATIONS)) { out.sunk[st] = n(`${st}Sunk`); out.lost[st] = n(`${st}Lost`); }
    for (const [k, st] of Object.entries(LEADS)) {
        const d = (r) => r[st] - r.astern, pooled = stat(rows.map(d)), parts = Object.fromEntries(subs.map((s) => [s, stat(rows.filter((r) => r.sub === s).map(d))]));
        out[k] = { lead: `${st} less astern`, pooled, parts, credited: credited(pooled, Object.values(parts)) };
    }
    const won = Object.keys(LEADS).filter((k) => out[k].credited).sort((a, b) => out[b].pooled.mean - out[a].pooled.mean);
    out.station = won.length ? LEADS[won[0]] : "astern";
    out.reasons = Object.keys(LEADS).map((k) => `${k}: THE MATE ${LEADS[k].toUpperCase()} OVER ASTERN ${out[k].credited ? "IS CREDITED" : "IS NOT CREDITED"} -- ${out[k].pooled.mean.toFixed(3)} (z ${out[k].pooled.z.toFixed(2)}, ${word(out[k].pooled.z)}); ${Object.entries(out[k].parts).map(([s, v]) => `${s} z ${v.z.toFixed(2)}`).join(", ")}`)
        .concat([`THE HARD MATE SAILS ${out.station.toUpperCase()}; the sub sunk ${Object.keys(STATIONS).map((st) => `${out.sunk[st]} (${st})`).join(", ")} of ${rows.length}; the lead lost ${Object.keys(STATIONS).map((st) => `${out.lost[st]} (${st})`).join(", ")}`]);
    return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipMateStation: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipMateStation] registered 2026-12-03 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...rowOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipMateStation.mjs", tool: "tools/ship/takeSubShipMateStation.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
