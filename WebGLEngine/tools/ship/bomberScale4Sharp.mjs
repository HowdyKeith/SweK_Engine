// WebGLEngine/tools/ship/bomberScale4Sharp.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A SHARPER HEIGHT LOOP AT SCALE 4 (registered first in docs/BOMBER-SCALE4-SHARP.md, before this code). SHARP GAINS: brain/autopilotFlight.mjs's AUTOPILOT_JET_FIGHT with kAltVs 1.0 and
// kVsPitch 0.36, given to the fighters' pilots for the whole fight. LINE-UP-150 at scale 4, head-on, gunners firing; arms BASE (fighting gains, slide), SHARP (sharp gains, slide), SHARP UNDER
// (sharp gains, the vertical round's UNDER pass in the slide's place); seeds 3401-3432. Checks and readings are the scale-4 ram round's (tools/ship/bomberScale4Rams.mjs, imported).
// Writes brain/rig-results/bomber-scale4-sharp.json unread; --read reads it once. The gate is tools/ship/bomberScale4Sharp-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as JC from "./bomberJetClass.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";
import * as S4 from "./bomberScale4Rams.mjs";
import * as SV from "./bomberScale4Vertical.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-sharp.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 3401 + i));
export const SCALE = 4, ARMS = Object.freeze(["base", "sharp", "sharp-under"]);
export const SHARP_GAINS = Object.freeze({ ...AF.AUTOPILOT_JET_FIGHT, kAltVs: 1.0, kVsPitch: 0.36 });
/** The jet's fighting pilot with the sharp gains: decide() on the jet's model, exactly as AF.jetFightPilot with two numbers changed. */
export const sharpPilot = (state, target, wind) => AF.decide(state, target, wind, { ...SHARP_GAINS, model: AF.jetModel() }).controls;

export function armArena(seed, arm) {
    const opts = arm === "sharp" ? { basePilot: sharpPilot } : arm === "sharp-under" ? { basePilot: sharpPilot, pass: (p, b, c) => SV.verticalPilot(p, b, c, -SV.CLEARANCE) } : {};
    return LU.armArena(seed, "lineup", L150.LINEUP150, SCALE, opts);
}
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });
export const report = (fights) => S4.report(fights, ARMS);
export const reading = (fights) => S4.reading(fights, ARMS);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        for (const a of ARMS.slice(1)) console.log(`${a.toUpperCase()}: checks ${JSON.stringify(r[a].checks)}; READING 1 (rams): ${r[a].r1}; READING 2 (gunfire): ${r[a].r2}; READING 3 (the cost): ${r[a].r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberScale4Sharp: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberScale4Sharp.mjs", registered: "docs/BOMBER-SCALE4-SHARP.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
