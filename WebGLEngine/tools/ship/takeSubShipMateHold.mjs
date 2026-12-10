// WebGLEngine/tools/ship/takeSubShipMateHold.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HARD SHIP'S MATE THAT OPENS OUT EVEN WHILE IT HUNTS, REGISTERED (Keith, 2026-12-05: "a study of a mate that opens out even while it is hunting (moving away from
// the lead rather than toward the sub)").
// The hard ship's mate keeps station 200 m ahead and 125 m off (tools/ship/takeSubShipMateMid.mjs credited it, z 2.15). The open-out mate (tools/ship/takeSubShipMateOpen.mjs)
// led it, z 1.69, not credited, but its opening seldom acted: the helm keeps station only with nothing to hunt, and a boat near the lead is mostly heard by the mate,
// which then hunts it. This mate HOLDS the open station (brain/shipHelm.mjs, openWhen.hold): 200 m ahead and 100 m off, and while the ships' newest fix on the boat is
// within 300 m of the lead it steers for 150 m off whatever it hears -- still pinging, and still throwing a hedgehog salvo, a K-gun or a charge when the datum lies
// where one would land -- against the fixed 125 m off.
// WHERE THE GAME USES IT: sub-vs-ship3d.html, you the sub on hard -- the hard ship's mate keeps station HARD_MATE_AT ([200, 125]), with opts { kgun: true }.
// REGISTERED WITH tools/ship/takeSubShipMateHundred.mjs (a plain 100 m off against 125 m off), flown the same day on its own seeds; each is read alone.
//
//   node tools/ship/takeSubShipMateHold.mjs     flies it, prints the reading, writes tools/ship/takeSubShipMateHold.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2361001, 128), the hard-mate studies' five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateClose.mjs's fight with the mate's
//   plan given -- the hard ship (the hedgehog helm at the credited numbers) and its mate (a hedgehog corvette with the K-gun) against each sub, the mate on TRIAL
//   (200 m ahead, 100 m off, holding 150 m off within 300 m) or NOW (200 m ahead, 125 m off, fixed, the plain helm). The measure, the value to the ships (+1 the sub
//   sunk, -1 the lead sunk). The lead: trial less now. CREDITED if the pooled z is 2 or more and NO SUB's is -2 or less. If credited, the hard ship's mate keeps 100 m
//   off and holds 150 m off while the boat is within 300 m of the lead; if not, it stays at 200 m ahead and 125 m off.
// FORECAST, for the record (exploration seeds 2301-2332, 32 a sub): NOT CREDITED -- holding less fixed 125 m off +0.006, z 0.15 (the hider 0.00, the co3 sub 0.90, the
//   trained sub 1.00, the screen raider -1.00, the wary sub -1.16). Level. THE HOLD ACTS: against a plain 100 m off it changed 65 of the 160 forecast games and 18
//   outcomes (10 each way, nearly) -- unlike the open-out mate's 2 and none.
// REGISTERED 2026-12-05, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipMateHold-selfcheck.mjs.
// READ (tools/ship/takeSubShipMateHold.reading.json): NOT CREDITED. Holding open less a fixed 125 m off +0.033, z 1.72 (the hider 0.97, the co3 sub 1.24, the trained
//   sub 0.21, the screen raider -0.45, the wary sub 1.09); the sub sunk 505 holding open against 483 at 125 m off, the lead lost 3 against 2, of 640. Leaning the ships'
//   way, no sub near the veto, short of z 2 -- as the open-out mate was. sub-vs-ship3d.html: the hard ship's mate stays at HARD_MATE_AT [200, 125], no hold.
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
export const READING = path.join(HERE, "takeSubShipMateHold.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2361001, 128);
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
    if (fs.existsSync(READING)) { console.error(`takeSubShipMateHold: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipMateHold] registered 2026-12-05 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipMateHold.mjs", tool: "tools/ship/takeSubShipMateHold.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
