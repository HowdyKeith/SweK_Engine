// WebGLEngine/tools/ship/bomberShortDive.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A FAIR SHORTER DIVE (registered first in docs/BOMBER-SHORT-DIVE.md, before this code). The dive-shape round's SHORTER never dived: its 150 m release lay inside the pursuit's 220 m standoff ring.
// Here SHORTER is held at +150 m and released under 200 m horizontally (a slant of 250 m, still closing); SHORTER+STEEPER is the same with the run's pilot sinking at up to 12 m/s; HIGH is as before.
// Flown by tools/ship/bomberDiveShape.mjs's flyArm with these shapes, over seeds 901-932, 400 s, gunners firing and SILENT. Writes brain/rig-results/bomber-short-dive.json and prints nothing of what
// it found (committed unread, then read once by --read).
//   node tools/ship/bomberShortDive.mjs           flies the 192 fights and writes the file (refused if it is already there)
//   node tools/ship/bomberShortDive.mjs --read    prints the report, the two checks and the readings
// The gate is tools/ship/bomberShortDive-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as DS from "./bomberDiveShape.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-short-dive.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 901 + i));
export const SHAPES = Object.freeze({ high: DS.SHAPES.high, shorter: Object.freeze({ offset: 150, release: 200, vsMax: AF.AUTOPILOT_FLIGHT.vsMax }),
    "shorter+steeper": Object.freeze({ offset: 150, release: 200, vsMax: DS.STEEP_VS }) });
export const ARMS = Object.freeze(["high", "shorter", "shorter+steeper", "silent+high", "silent+shorter", "silent+shorter+steeper"]);
export const BARS = DS.BARS;
/** Check 2: in a SILENT arm, at least this share of the trainers that come back must be released into their dive, or that arm is void. */
export const DIVE_SHARE = 0.5;
export const flyArm = (seed, arm) => DS.flyArm(seed, arm, DS.SECONDS, SHAPES);

/** Check 2, per dive arm: { arm: true when its silent twin released at least DIVE_SHARE of its returners }. HIGH is the baseline and is checked the same way. */
export function diveHappens(per) {
    return Object.fromEntries(["high", "shorter", "shorter+steeper"].map((k) => { const p = per[`silent+${k}`]; return [k, p.returners > 0 && p.released >= DIVE_SHARE * p.returners]; }));
}

/** The registered report, the two checks and the readings. A dive arm whose dive did not happen gets "VOID" readings. */
export function reading(fights) {
    const per = DS.report(fights, ARMS), dives = diveHappens(per), H = per.high;
    const r = (k) => (!dives[k] || !dives.high ? { fire: "VOID", hurts: "VOID", lives: "VOID" } : {
        fire: per[k].firedSecondAny >= H.firedSecondAny + BARS.fire ? "IT GETS TO FIRE" : "NOT SHOWN",
        hurts: per[k].fightsSecondHit >= H.fightsSecondHit + BARS.hurts ? "IT HURTS THE BOMBER" : "NOT SHOWN",
        lives: per[k].returnersToGunners <= H.returnersToGunners - BARS.lives ? "IT LIVES LONGER" : "NOT SHOWN" });
    return { per, void: DS.firstPass(fights, ARMS), dives, shorter: r("shorter"), "shorter+steeper": r("shorter+steeper") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights), n = (v, d = 0) => (v === null ? "-" : v.toFixed(d));
        console.log(r.void.length ? `FIRST-PASS CHECK FAILED -- THE ROUND IS VOID: ${r.void.join(", ")}` : "check 1, first pass: every fighter's first leave is the same in the three arms on every seed (64 groups)");
        for (const k of Object.keys(r.dives)) console.log(`check 2, the dive happens, ${k.toUpperCase()}: ${r.dives[k] ? "yes" : "NO -- VOID"} (silent: ${r.per["silent+" + k].released} released of ${r.per["silent+" + k].returners} that came back)`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} (second-pass hit in ${p.fightsSecondHit}), ${p.hits} rounds hit (${p.secondHits} second pass) from ${p.fired} fired (${p.firedSecond} second pass), bomber down ${p.bomberDown}; to the gunners ${p.toGunners}, collided with a fighter ${p.collidedFighter}, with the bomber ${p.collidedBomber}, to the ground ${p.toGround}, flying ${p.flying}; released ${p.released}, came back ${p.returners}, fired on the second pass ${p.firedSecondAny}, returners lost to the gunners ${p.returnersToGunners}; second-pass losses ${p.secondLosses} (held ${p.lossesHeld}, released ${p.lossesReleased}, outside the tail ${p.lossesOutsideTail}), median ${n(p.medianLossRange)} m out and ${n(p.medianLossAbove)} m above; median run ${n(p.medianRunS, 1)} s`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits (${f.secondHits} second pass), bomber ${f.bomberStatus}; ${f.fighters.map((x) => `${x.id} ${x.status}${x.killedAt !== null ? " at " + x.killedAt.toFixed(0) : ""} fired ${x.fired}/${x.firedSecond}${x.releasedAt !== null ? " released " + x.releasedAt.toFixed(0) : ""}`).join("; ")}`);
        for (const k of ["shorter", "shorter+steeper"]) { console.log(`READING 1 (guns in), ${k.toUpperCase()} against HIGH: ${r[k].fire}`); console.log(`READING 2 (the bomber), ${k.toUpperCase()} against HIGH: ${r[k].hurts}`); console.log(`READING 3 (survival), ${k.toUpperCase()} against HIGH: ${r[k].lives}`); }
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberShortDive: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberShortDive.mjs", registered: "docs/BOMBER-SHORT-DIVE.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
