// WebGLEngine/tools/ship/takeSubShipMateHoldVsOpen.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HOLDING MATE AGAINST THE OPEN-OUT MATE, REGISTERED (Keith, 2026-12-05: "a study of the hold mate against the open-out mate directly, to see whether holding
// adds anything").
// Two mates that open out from 100 m off to 150 m off while the boat is within 300 m of the lead: the open-out mate (tools/ship/takeSubShipMateOpen.mjs) only when it
// has nothing to hunt -- which is seldom, the boat near the lead being mostly heard -- and the holding mate (tools/ship/takeSubShipMateHold.mjs; brain/shipHelm.mjs
// openWhen.hold) whatever it hears. Each led the fixed 125 m off, z 1.69 and 1.72, neither credited. This flies them against each other: does holding add anything?
// WHAT IT DECIDES: no station in the game -- neither mate is the game's (sub-vs-ship3d.html keeps HARD_MATE_AT [200, 125]); GAME_CHANGE is null. It decides which
//   of the two a later study against the game's mate flies: if credited, the holding mate; if not, holding is not shown to add anything to opening out.
// REGISTERED WITH tools/ship/takeSubShipMateHoldAgain.mjs (the holding mate against 125 m off, on new seeds), flown the same day on its own seeds; each is read alone.
//
//   node tools/ship/takeSubShipMateHoldVsOpen.mjs     flies it, prints the reading, writes tools/ship/takeSubShipMateHoldVsOpen.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2381001, 128), the hard-mate studies' five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateHold.mjs's fight -- the mate on TRIAL
//   (the holding mate's plan) or NOW (the open-out mate's plan, tools/ship/takeSubShipMateOpen.mjs TRIAL). The measure, the value to the ships (+1 the sub sunk, -1 the
//   lead sunk). The lead: trial less now. CREDITED if the pooled z is 2 or more and NO SUB's is -2 or less.
// FORECAST, for the record (exploration seeds 2301-2332, 32 a sub): NOT CREDITED -- holding less opening out +0.000, z 0.00 (the hider 0.81, the co3 sub -0.57, the
//   trained sub 0.00, the screen raider -1.00, the wary sub 0.00). Level.
// REGISTERED 2026-12-05, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipMateHoldVsOpen-selfcheck.mjs.
// READ (tools/ship/takeSubShipMateHoldVsOpen.reading.json): NOT CREDITED. Holding open less opening out -0.025, z -2.04 (the hider -1.47, the co3 sub -0.24, the
//   trained sub -1.64, the screen raider -1.00, the wary sub -0.77); the sub sunk 474 holding open against 490 opening out, the lead lost 1 against 1, of 640. The
//   hold TRAILS the open-out mate, though no sub reached -2 alone. Nothing in the game changes either way.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as OPEN from "./takeSubShipMateOpen.mjs";
import { SUBS, HARD } from "./takeSubShipPair.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { SUBS, HARD };
/** What this study changes in sub-vs-ship3d.html: nothing (tools/ship/buildSubShipChanges.mjs skips a null). */
export const GAME_CHANGE = null;   // (it decides no station in the game: see the header)
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipMateHoldVsOpen.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2381001, 128);
/** The two plans. TRIAL: 200 m ahead, 100 m off, HOLDING 150 m off while the boat is within 300 m of the lead, even with a boat to hunt. NOW: the open-out mate's plan, opening out only with nothing to hunt (tools/ship/takeSubShipMateOpen.mjs). */
export const TRIAL = Object.freeze({ station: Object.freeze([200, 100]), openWhen: Object.freeze({ within: 300, station: Object.freeze([200, 150]), hold: true }) });
export const NOW = OPEN.TRIAL;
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
    return { pooled, parts, credited: ok, sunk, lost, reasons: [`THE HARD SHIP'S MATE HOLDING OPEN (100 M OFF, HOLDING 150 M OFF WITHIN 300 M) OVER THE OPEN-OUT MATE (OPENING ONLY WITH NOTHING TO HUNT) ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, p]) => `${s} z ${p.z.toFixed(2)}`).join(", ")}; the sub sunk ${sunk.trial} (holding open) against ${sunk.now} (opening out), the lead lost ${lost.trial} against ${lost.now}, of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipMateHoldVsOpen: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipMateHoldVsOpen] registered 2026-12-05 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipMateHoldVsOpen.mjs", tool: "tools/ship/takeSubShipMateHoldVsOpen.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
