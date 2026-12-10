// WebGLEngine/tools/ship/takeSubShipAgreeMate.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE AGREE-HOLD MATE AGAINST THE PLAIN MATE, REGISTERED (Keith, 2026-12-04: "a new study idea for the mate: hold station until two looks agree on a contact,
// rather than gating on loudness"). brain/shipHelmReact.mjs with `agree` 10: the hedgehog helm keeping station ahead, a boat kept from it unless the look before
// (0.5 s earlier) heard a boat on a true bearing within 10 degrees -- a boat heard once, or on a jumping bearing, is not chased (and moving abeam when a contact
// closes fast). The faint hold gated on loudness and was not credited twice (tools/ship/takeSubShipFaintMate.mjs, z 1.34; takeSubShipFaintMate2.mjs, z 0.00).
// WHERE THE GAME COULD USE IT: sub-vs-ship3d.html, you the sub on hard -- the hard ship's mate (hardPair(), HARD_MATE_STATION ahead) sails the plain hedgehog helm.
//
//   node tools/ship/takeSubShipAgreeMate.mjs     flies it, prints the reading, writes tools/ship/takeSubShipAgreeMate.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2221001, 128), the hard-mate studies' five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateStation.mjs's set-up, the mate
//   ahead -- the hard ship (the hedgehog helm at the credited numbers) and its mate (a hedgehog corvette with the K-gun) against each sub, the mate's helm PLAIN or
//   the AGREE-HOLD one. The measure, the value to the ships (+1 the sub sunk, -1 the lead sunk). The lead: agree-hold less plain. CREDITED if the pooled z is 2 or
//   more and NO SUB's is -2 or less. If credited, the hard ship's mate sails the agree-hold helm; if not, the plain one.
// THE SETTING, 10 degrees, chosen on exploration seeds before registering (5, 10 and 20 all within z 0.3 pooled; 10 the middle; tools/ship/shipHelmReactFight.mjs
//   MEASURED_AGREE_FIGHT).
// FORECAST, for the record (exploration seeds 2301-2332, 32 a sub): NOT CREDITED -- agree-hold less plain +0.006, z 0.16 (the hider 2.25, the co3 sub -0.33,
//   the trained sub -0.83, the screen raider -1.00, the wary sub 0.37). On 128 seeds a sub, if that holds, about z 0.3. The hider's lead is the one to watch.
// REGISTERED 2026-12-04, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipAgreeMate-selfcheck.mjs.
// READ (tools/ship/takeSubShipAgreeMate.reading.json): NOT CREDITED. Agree-hold less plain +0.027, z 1.56 (the hider 0.71, the co3 sub 1.18, the trained sub
//   0.78, the screen raider -0.58, the wary sub 0.71); the sub sunk 465 against 447, the lead lost 6 against 5, of 640. Larger than the forecast (z 0.16) and the
//   right way on four subs of five, short of 2; the hider's forecast lead (z 2.25) did not hold (0.71). The hard ship's mate keeps the plain helm; the game does
//   not offer this one.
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
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-04", text: "Hard, as the sub: the hedgehog ship's mate now holds its station until two looks agree on where you are -- it did better than the plain mate." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipAgreeMate.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2221001, 128);
export const AGREE = 10;
/** One fight: the hard ship and its mate ahead against `subName`, the mate's helm the agree-hold one (`agree` true) or plain. Returns { value, sunk, lost }. */
export function fight(seed, subName, agree) {
    const sc = scenarioOf(seed, "ahead"), e = sc.escorts[0];
    const r = D.duel({ tactics: SUBS[subName](), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HARD }), ...(agree ? { escortHelm: makeReactingMate({ base: e.heading, station: e.station, agree: AGREE, ...(e.opts || {}) }) } : {}) });
    const sunk = r.subFate === "sunk" ? 1 : 0, lost = r.winner === "sub" ? 1 : 0;
    return { value: sunk - lost, sunk, lost };
}
/** One seed, one sub, both mates. */
export function pairOf(seed, subName) { const p = fight(seed, subName, false), a = fight(seed, subName, true); return { plain: p.value, agree: a.value, plainSunk: p.sunk, agreeSunk: a.sunk, plainLost: p.lost, agreeLost: a.lost }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const subs = [...new Set(rows.map((r) => r.sub))], d = (r) => r.agree - r.plain, pooled = stat(rows.map(d)), parts = Object.fromEntries(subs.map((s) => [s, stat(rows.filter((r) => r.sub === s).map(d))]));
    const ok = credited(pooled, Object.values(parts)), n = (k) => rows.reduce((a, r) => a + r[k], 0), sunk = { agree: n("agreeSunk"), plain: n("plainSunk") }, lost = { agree: n("agreeLost"), plain: n("plainLost") };
    return { pooled, parts, credited: ok, sunk, lost, reasons: [`THE AGREE-HOLD MATE OVER THE PLAIN MATE, THE HARD SHIP'S, ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, p]) => `${s} z ${p.z.toFixed(2)}`).join(", ")}; the sub sunk ${sunk.agree} (agree-hold) against ${sunk.plain} (plain), the lead lost ${lost.agree} against ${lost.plain}, of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipAgreeMate: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipAgreeMate] registered 2026-12-04 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipAgreeMate.mjs", tool: "tools/ship/takeSubShipAgreeMate.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
