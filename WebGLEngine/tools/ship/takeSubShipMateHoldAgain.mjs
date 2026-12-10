// WebGLEngine/tools/ship/takeSubShipMateHoldAgain.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HOLDING MATE FLOWN AGAIN, ON NEW SEEDS, REGISTERED (Keith, 2026-12-05: "a study of the hold mate flown again on new seeds, to see whether its z 1.72 lead holds up").
// tools/ship/takeSubShipMateHold.mjs read the holding mate (200 m ahead and 100 m off, holding 150 m off whatever it hears while the boat is within 300 m of the lead;
// brain/shipHelm.mjs openWhen.hold) against the fixed 125 m off: +0.033, z 1.72, NOT CREDITED. That reading stands and is not pooled with this one: this is the same
// question, the same fight and the same rule, asked again on 640 seeds no study has flown.
// WHERE THE GAME USES IT: sub-vs-ship3d.html, you the sub on hard -- the hard ship's mate keeps station HARD_MATE_AT ([200, 125]), with opts { kgun: true }.
// REGISTERED WITH tools/ship/takeSubShipMateHoldVsOpen.mjs (the holding mate against the open-out mate), flown the same day on its own seeds; each is read alone.
//
//   node tools/ship/takeSubShipMateHoldAgain.mjs     flies it, prints the reading, writes tools/ship/takeSubShipMateHoldAgain.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2371001, 128), the hard-mate studies' five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateHold.mjs's, plan for plan -- the mate
//   on TRIAL (200 m ahead, 100 m off, holding 150 m off within 300 m) or NOW (200 m ahead, 125 m off, fixed). The measure, the value to the ships (+1 the sub sunk,
//   -1 the lead sunk). The lead: trial less now. CREDITED if the pooled z is 2 or more and NO SUB's is -2 or less. If credited, the hard ship's mate keeps 100 m off
//   and holds 150 m off while the boat is within 300 m of the lead; if not, it stays at 200 m ahead and 125 m off.
// FORECAST, for the record: the hold study's own reading, +0.033, z 1.72 on 640 pairs (the hider 0.97, the co3 sub 1.24, the trained sub 0.21, the screen raider
//   -0.45, the wary sub 1.09) -- NOT CREDITED if it comes again as it came; on the exploration seeds 2301-2332, +0.006, z 0.15.
// REGISTERED 2026-12-05, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipMateHoldAgain-selfcheck.mjs.
// READ (tools/ship/takeSubShipMateHoldAgain.reading.json): NOT CREDITED. Holding open less a fixed 125 m off -0.017, z -0.96 (the hider 0.00, the co3 sub -0.48, the
//   trained sub -1.00, the screen raider -0.82, the wary sub -0.34); the sub sunk 477 holding open against 488 at 125 m off, the lead lost 2 against 2, of 640. The
//   first reading's lead (z 1.72) did not come again. sub-vs-ship3d.html: the hard ship's mate stays at HARD_MATE_AT [200, 125], no hold.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as MID from "./takeSubShipMateMid.mjs";
import { SUBS, HARD } from "./takeSubShipPair.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { SUBS, HARD };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-05", text: "Hard, as the sub: the hedgehog ship's mate now keeps station 200 m ahead and 100 m off, holding 150 m off whenever the boat is within 300 m of the lead, even while it hunts -- it did better than a fixed 125 m off." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipMateHoldAgain.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2371001, 128);
/** The two plans. TRIAL: 200 m ahead, 100 m off, HOLDING 150 m off while the boat is within 300 m of the lead, even with a boat to hunt. NOW: the mid study's credited station, fixed, the game's. */
export const TRIAL = Object.freeze({ station: Object.freeze([200, 100]), openWhen: Object.freeze({ within: 300, station: Object.freeze([200, 150]), hold: true }) });
export const NOW = Object.freeze({ station: MID.TRIAL });
/** The scenario: the hard ship and its mate on `plan` -- the close study's scenarioAt, with openWhen in the mate's opts when the plan has it. */
export const scenarioOf = (seed, plan) => D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: plan.station, opts: { kgun: true, ...(plan.openWhen ? { openWhen: plan.openWhen } : {}) } }] });
/** One fight: the hard ship and its mate on `plan` against `subName`. Returns { value, sunk, lost }. */
export function fight(seed, subName, plan) {
    const sc = scenarioOf(seed, plan);
    const r = D.duel({ tactics: SUBS[subName](), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HARD }) }), sunk = r.subFate === "sunk" ? 1 : 0, lost = r.winner === "sub" ? 1 : 0;
    return { value: sunk - lost, sunk, lost };
}
/** One seed, one sub, both plans. */
export function pairOf(seed, subName) { const t = fight(seed, subName, TRIAL), n = fight(seed, subName, NOW); return { trial: t.value, now: n.value, trialSunk: t.sunk, nowSunk: n.sunk, trialLost: t.lost, nowLost: n.lost }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const subs = [...new Set(rows.map((r) => r.sub))], d = (r) => r.trial - r.now, pooled = stat(rows.map(d)), parts = Object.fromEntries(subs.map((s) => [s, stat(rows.filter((r) => r.sub === s).map(d))]));
    const ok = credited(pooled, Object.values(parts)), n = (k) => rows.reduce((a, r) => a + r[k], 0), sunk = { trial: n("trialSunk"), now: n("nowSunk") }, lost = { trial: n("trialLost"), now: n("nowLost") };
    return { pooled, parts, credited: ok, sunk, lost, reasons: [`THE HARD SHIP'S MATE HOLDING OPEN (100 M OFF, HOLDING 150 M OFF WITHIN 300 M) OVER 200 M AHEAD, 125 M OFF ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, p]) => `${s} z ${p.z.toFixed(2)}`).join(", ")}; the sub sunk ${sunk.trial} (holding open) against ${sunk.now} (125 m off), the lead lost ${lost.trial} against ${lost.now}, of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipMateHoldAgain: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipMateHoldAgain] registered 2026-12-05 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipMateHoldAgain.mjs", tool: "tools/ship/takeSubShipMateHoldAgain.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
