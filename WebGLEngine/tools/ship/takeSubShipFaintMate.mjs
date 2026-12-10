// WebGLEngine/tools/ship/takeSubShipFaintMate.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FAINT-HOLD MATE AGAINST THE PLAIN MATE, REGISTERED (Keith, 2026-12-04: "a registered study of the faint-hold mate against the plain mate"). brain/shipHelmReact.mjs
// with `faint` 9: the hedgehog helm keeping station ahead, holding it while the one boat it hears is quieter than 9 dB (and moving abeam when a contact closes
// fast). It is the first mate whose station decides games (tools/ship/shipHelmReactFight.mjs MEASURED_FAINT_FIGHT: 22 of 32 outcomes changed).
// WHERE THE GAME COULD USE IT: sub-vs-ship3d.html, you the sub on hard -- the hard ship's mate (hardPair(), HARD_MATE_STATION ahead) sails the plain hedgehog helm.
//
//   node tools/ship/takeSubShipFaintMate.mjs     flies it, prints the reading, writes tools/ship/takeSubShipFaintMate.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2201001, 128), the hard-mate study's five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateStation.mjs's set-up, the mate
//   ahead -- the hard ship (the hedgehog helm at the credited numbers) and its mate (a hedgehog corvette with the K-gun) against each sub, the mate's helm PLAIN or
//   the FAINT-HOLD one. The measure, the value to the ships (+1 the sub sunk, -1 the lead sunk). The lead: faint-hold less plain. CREDITED if the pooled z is 2 or
//   more and NO SUB's is -2 or less. If credited, the hard ship's mate sails the faint-hold helm; if not, the plain one.
// FORECAST, for the record (exploration seeds 2301-2332, 32 a sub): NOT CREDITED -- faint-hold less plain +0.006, z 0.16 (the hider 0.00, the co3 sub -0.37,
//   the trained sub -0.30, the screen raider -1.44, the wary sub 1.72); the sub sunk 97 against 96, the lead lost 1 against 1, of 160. On 128 seeds a sub, if
//   that holds, about z 0.3: the station decides games now, but by this measure (sunk or not) they come out about even.
// REGISTERED 2026-12-04, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipFaintMate-selfcheck.mjs.
// READ (tools/ship/takeSubShipFaintMate.reading.json): NOT CREDITED. Faint-hold less plain +0.019, z 1.34 (the hider 0.00, the co3 sub 1.09, the trained sub
//   2.02, the screen raider -0.38, the wary sub 0.00); the sub sunk 429 against 418, the lead lost 2 against 3, of 640. The right way and larger than the forecast
//   (z 0.16), short of 2. The hard ship's mate keeps the plain helm; the faint-hold helm is offered to YOUR mate as an experimental choice, not as the AI's.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import { makeReactingMate } from "../../brain/shipHelmReact.mjs";
import { scenarioOf } from "./takeSubShipMateStation.mjs";
import { SUBS, HARD } from "./takeSubShipPair.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { SUBS, HARD };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-04", text: "Hard, as the sub: the hedgehog ship's mate now holds its station while it hears you only faintly -- it did better than the plain mate." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipFaintMate.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2201001, 128);
export const FAINT = 9;
/** One fight: the hard ship and its mate ahead against `subName`, the mate's helm the faint-hold one (`faint` true) or plain. Returns { value, sunk, lost }. */
export function fight(seed, subName, faint) {
    const sc = scenarioOf(seed, "ahead"), e = sc.escorts[0];
    const r = D.duel({ tactics: SUBS[subName](), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HARD }), ...(faint ? { escortHelm: makeReactingMate({ base: e.heading, station: e.station, faint: FAINT, ...(e.opts || {}) }) } : {}) });
    const sunk = r.subFate === "sunk" ? 1 : 0, lost = r.winner === "sub" ? 1 : 0;
    return { value: sunk - lost, sunk, lost };
}
/** One seed, one sub, both mates. */
export function pairOf(seed, subName) { const p = fight(seed, subName, false), f = fight(seed, subName, true); return { plain: p.value, faint: f.value, plainSunk: p.sunk, faintSunk: f.sunk, plainLost: p.lost, faintLost: f.lost }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const subs = [...new Set(rows.map((r) => r.sub))], d = (r) => r.faint - r.plain, pooled = stat(rows.map(d)), parts = Object.fromEntries(subs.map((s) => [s, stat(rows.filter((r) => r.sub === s).map(d))]));
    const ok = credited(pooled, Object.values(parts)), n = (k) => rows.reduce((a, r) => a + r[k], 0), sunk = { faint: n("faintSunk"), plain: n("plainSunk") }, lost = { faint: n("faintLost"), plain: n("plainLost") };
    return { pooled, parts, credited: ok, sunk, lost, reasons: [`THE FAINT-HOLD MATE OVER THE PLAIN MATE, THE HARD SHIP'S, ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, p]) => `${s} z ${p.z.toFixed(2)}`).join(", ")}; the sub sunk ${sunk.faint} (faint-hold) against ${sunk.plain} (plain), the lead lost ${lost.faint} against ${lost.plain}, of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipFaintMate: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipFaintMate] registered 2026-12-04 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipFaintMate.mjs", tool: "tools/ship/takeSubShipFaintMate.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
