// WebGLEngine/tools/ship/takeSubShipMateOpen.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HARD SHIP'S MATE THAT OPENS OUT WHEN THE SUB IS NEAR, REGISTERED (Keith, 2026-12-05: "a study of a mate that opens out to 150 m off when the sub is within 300 m
// of the lead, against the fixed 125 m off").
// The hard ship's mate keeps station 200 m ahead and 125 m off (tools/ship/takeSubShipMateMid.mjs credited it, z 2.15). Closer in, 100 m off, led (tools/ship/takeSubShipMateTight.mjs,
// z 2.59) but the trained sub vetoed it (-2.59): it closes under the pair (brain/subShipCoTrain-NOTES.md, WHY THE TRAINED SUB GAINS). This asks whether a mate that keeps
// 100 m off, and opens out to 150 m off while the ships' newest fix on the boat is within 300 m of the lead (brain/shipHelm.mjs stationNow, opts.openWhen), does
// better than the fixed 125 m off.
// WHERE THE GAME USES IT: sub-vs-ship3d.html, you the sub on hard -- the hard ship's mate keeps station HARD_MATE_AT ([200, 125]), with opts { kgun: true }.
// REGISTERED WITH tools/ship/takeSubShipMateNarrow.mjs (110 m off against 125 m off), flown the same day on its own seeds; each is read alone.
//
//   node tools/ship/takeSubShipMateOpen.mjs     flies it, prints the reading, writes tools/ship/takeSubShipMateOpen.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2331001, 128), the hard-mate studies' five subs: 640 seeds, each flown twice): tools/ship/takeSubShipMateClose.mjs's fight with the mate's
//   plan given -- the hard ship (the hedgehog helm at the credited numbers) and its mate (a hedgehog corvette with the K-gun, the plain helm) against each sub, the
//   mate on TRIAL (200 m ahead, 100 m off, opening to 150 m off within 300 m) or NOW (200 m ahead, 125 m off, fixed). The measure, the value to the ships (+1 the sub
//   sunk, -1 the lead sunk). The lead: trial less now. CREDITED if the pooled z is 2 or more and NO SUB's is -2 or less. If credited, the hard ship's mate keeps 100 m
//   off and opens out to 150 m off when the boat is within 300 m of the lead; if not, it stays at 200 m ahead and 125 m off.
// FORECAST, for the record (exploration seeds 2301-2332, 32 a sub): NOT CREDITED -- opening less fixed 125 m off +0.006, z 0.15 (the hider -0.53, the co3 sub 1.16, the
//   trained sub 1.00, the screen raider 0.00, the wary sub -1.28). Level.
//   THE OPENING SELDOM ACTS: the helm keeps station only with nothing to hunt, and a boat within 300 m of the lead is mostly heard by the mate too, which then hunts it.
//   Against a plain 100 m off it changed 2 of the 160 forecast games (both the trained sub, 2301 and 2314), and no game's outcome. So this reads close to
//   100 m off against 125 m off (tools/ship/takeSubShipMateTight.mjs read 100 against 150: led, z 2.59, the trained sub's veto -2.59).
// REGISTERED 2026-12-05, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipMateOpen-selfcheck.mjs.
// READ (tools/ship/takeSubShipMateOpen.reading.json): NOT CREDITED. Opening out less a fixed 125 m off +0.033, z 1.69 (the hider 1.92, the co3 sub 0.65, the trained
//   sub -0.36, the screen raider 1.00, the wary sub 0.65); the sub sunk 499 opening out against 481 at 125 m off, the lead lost 2 against 5, of 640. Leaning the ships'
//   way, no sub against it (the trained sub's -2.59 at a plain 100 m off gone to -0.36), short of z 2. sub-vs-ship3d.html: the hard ship's mate stays at HARD_MATE_AT
//   [200, 125], no opening. A new reading would be a new study on new seeds.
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
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-05", text: "Hard, as the sub: the hedgehog ship's mate now keeps station 200 m ahead and 100 m off, opening out to 150 m off when the boat is within 300 m of the lead -- it did better than a fixed 125 m off." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipMateOpen.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2331001, 128);
/** The two plans. TRIAL: 200 m ahead, 100 m off, opening to 150 m off while the boat is within 300 m of the lead. NOW: the mid study's credited station, fixed, the game's. */
export const TRIAL = Object.freeze({ station: Object.freeze([200, 100]), openWhen: Object.freeze({ within: 300, station: Object.freeze([200, 150]) }) });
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
    return { pooled, parts, credited: ok, sunk, lost, reasons: [`THE HARD SHIP'S MATE OPENING OUT (100 M OFF, 150 M OFF WITHIN 300 M) OVER 200 M AHEAD, 125 M OFF ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, p]) => `${s} z ${p.z.toFixed(2)}`).join(", ")}; the sub sunk ${sunk.trial} (opening out) against ${sunk.now} (125 m off), the lead lost ${lost.trial} against ${lost.now}, of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipMateOpen: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipMateOpen] registered 2026-12-05 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipMateOpen.mjs", tool: "tools/ship/takeSubShipMateOpen.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
