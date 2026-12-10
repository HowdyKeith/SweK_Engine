// WebGLEngine/tools/ship/takeSubShipPairStation.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHERE YOUR MATE SAILS IN THE PAIR MISSION, REGISTERED (Keith, 2026-12-03: "a registered study of whether the pair mission's mate should also default to ahead").
// In "hunt the hider, as a pair" you are the ship and your mate a hedgehog corvette with the K-gun; sub-vs-ship3d.html starts it astern (?mate=, the picker: astern,
// abeam, ahead). tools/ship/takeSubShipMateStation.mjs credited abeam AND ahead over astern for the hard AI ship's mate, against five subs. This asks the same of
// the pair mission -- against its own sub, the hider -- on seeds nothing has flown, with the rule that decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipPairStation.mjs     flies it, prints the reading, writes tools/ship/takeSubShipPairStation.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2131001, 64), two stand-ins for you: 128 seeds, each flown three times). The hider (the mission's sub) against you and your mate (a hedgehog
//   corvette with the K-gun at its default numbers) at each of the three stations; you are stood in for by the hedgehog helm -- at its default numbers with the
//   K-gun (as the page flies a hedgehog) and at the credited numbers with the K-gun (a stronger player). No freighter. The measure is the value to the ships: +1 the
//   hider sunk, -1 your ship sunk.  A: abeam less astern.  B: ahead less astern.
//   Each is CREDITED if its pooled z is 2 or more and NEITHER STAND-IN's is -2 or less. If one is credited, the pair mission's mate starts at that station; if both,
//   at the one with the larger lead (GAME_CHANGE's `over`); if neither, astern. (The picker keeps all three.)
//   64 seeds, not 32: the hider is rarely sunk, so a seed says little (the hedgehog-screen sub's 32-seed study fell at z 1.97 and its 64-seed one read z 3.58).
//
// FORECAST, for the record (from exploration seeds 2301-2332, 32 a stand-in): neither credited on 32 seeds, both near it on 64 -- A +0.156 (z 1.80; default 0.47,
//   hard 2.27), B +0.141 (z 1.54; default 0.89, hard 1.31). The value summed: astern 13, abeam 23, ahead 22 of 64. On 64 seeds, if the leads hold, about z 2.5 and 2.2.
// REGISTERED 2026-12-03, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipPairStation-selfcheck.mjs.
//
// READ 2026-12-03 (tools/ship/takeSubShipPairStation.reading.json): B CREDITED, A NOT. Ahead less astern +0.203, z 3.50 (the default stand-in z 1.41, the credited
//   z 3.48); abeam less astern +0.031, z 0.59 (0.62, 0.21). The hider sunk 29 times with your mate astern, 33 abeam, 55 ahead, of 128; your ship never lost.
//   Unlike the hard ship's mate (tools/ship/takeSubShipMateStation.mjs: both credited, against five subs), against the hider only ahead helps -- by most for the
//   stronger stand-in. So the pair mission's mate STARTS AHEAD (sub-vs-ship3d.html state.mate's default); the picker keeps all three.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import { makeSub, HIDER_THETA } from "../../brain/subShipTrainedSub.mjs";
import { STATIONS, LEADS } from "./takeSubShipMateStation.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { STATIONS, LEADS };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs): one entry a fight, the larger lead's shown. */
export const GAME_CHANGE = Object.freeze([
    Object.freeze({ fight: "A", over: "B", date: "2026-12-03", text: "Hunt the hider, as a pair: your mate now starts abeam." }),
    Object.freeze({ fight: "B", over: "A", date: "2026-12-03", text: "Hunt the hider, as a pair: your mate now starts ahead." })]);
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipPairStation.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2131001, 64);
/** The stand-ins for you: the hedgehog helm's numbers (the page's hedgehog: { kgun: true }; the credited numbers with the K-gun). */
export const STAND_INS = Object.freeze({ default: Object.freeze({ kgun: true }), hard: Object.freeze({ ...HELM.HEDGEHOG_CREDITED, kgun: true }) });
/** The scenario: you and your mate at `station` (the page's "pair" escort). */
export const scenarioOf = (seed, station) => D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: STATIONS[station], opts: { kgun: true } }] });
/** One fight: the hider against you (stood in for by `standIn`) and your mate at `station`. Returns { value, sunk, lost }. */
export function fight(seed, standIn, station) {
    const sc = scenarioOf(seed, station), r = D.duel({ tactics: makeSub(HIDER_THETA), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...STAND_INS[standIn] }) });
    const sunk = r.subFate === "sunk" ? 1 : 0, lost = r.winner === "sub" ? 1 : 0; return { value: sunk - lost, sunk, lost };
}
/** One seed at all three stations, the same stand-in. */
export function rowOf(seed, standIn) { const o = {}; for (const st of Object.keys(STATIONS)) { const f = fight(seed, standIn, st); o[st] = f.value; o[`${st}Sunk`] = f.sunk; o[`${st}Lost`] = f.lost; } return o; }
/** The rule: credited if the pooled z >= 2 and no stand-in's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown rows. Pure. */
export function readingOf(rows) {
    const ins = [...new Set(rows.map((r) => r.standIn))], n = (k) => rows.reduce((s, r) => s + r[k], 0), out = { sunk: {}, lost: {} };
    for (const st of Object.keys(STATIONS)) { out.sunk[st] = n(`${st}Sunk`); out.lost[st] = n(`${st}Lost`); }
    for (const [k, st] of Object.entries(LEADS)) {
        const d = (r) => r[st] - r.astern, pooled = stat(rows.map(d)), parts = Object.fromEntries(ins.map((s) => [s, stat(rows.filter((r) => r.standIn === s).map(d))]));
        out[k] = { lead: `${st} less astern`, pooled, parts, credited: credited(pooled, Object.values(parts)) };
    }
    const won = Object.keys(LEADS).filter((k) => out[k].credited).sort((a, b) => out[b].pooled.mean - out[a].pooled.mean);
    out.station = won.length ? LEADS[won[0]] : "astern";
    out.reasons = Object.keys(LEADS).map((k) => `${k}: YOUR MATE ${LEADS[k].toUpperCase()} OVER ASTERN ${out[k].credited ? "IS CREDITED" : "IS NOT CREDITED"} -- ${out[k].pooled.mean.toFixed(3)} (z ${out[k].pooled.z.toFixed(2)}, ${word(out[k].pooled.z)}); ${Object.entries(out[k].parts).map(([s, v]) => `${s} lead z ${v.z.toFixed(2)}`).join(", ")}`)
        .concat([`THE PAIR MISSION'S MATE STARTS ${out.station.toUpperCase()}; the hider sunk ${Object.keys(STATIONS).map((st) => `${out.sunk[st]} (${st})`).join(", ")} of ${rows.length}; your ship lost ${Object.keys(STATIONS).map((st) => `${out.lost[st]} (${st})`).join(", ")}`]);
    return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipPairStation: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipPairStation] registered 2026-12-03 -- flying the fight");
    const rows = []; for (const standIn of Object.keys(STAND_INS)) for (const seed of SEEDS) rows.push({ seed, standIn, ...rowOf(seed, standIn) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipPairStation.mjs", tool: "tools/ship/takeSubShipPairStation.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
