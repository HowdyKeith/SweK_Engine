// WebGLEngine/tools/ship/bomberScale4Vertical.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A VERTICAL PASS AT SCALE 4 (registered first in docs/BOMBER-SCALE4-VERTICAL.md, before this code). In the slide's own window (inside 350 m and closing faster than 40 m/s), the jet's commanded
// altitude becomes the bomber's +25 m (OVER) or -25 m (UNDER); heading and airspeed stay the pursuit's. It replaces the slide in LINE-UP-150 (tools/ship/bomberReattackLineup150.mjs) at scale 4,
// head-on, gunners firing. Arms BASE (with the slide), OVER, UNDER; seeds 3001-3032. Checks and readings are the scale-4 ram round's (tools/ship/bomberScale4Rams.mjs report and reading, imported).
// Writes brain/rig-results/bomber-scale4-vertical.json unread; --read reads it once. The gate is tools/ship/bomberScale4Vertical-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as JC from "./bomberJetClass.mjs";
import * as JS from "./bomberJetSlide.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";
import * as S4 from "./bomberScale4Rams.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-vertical.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 3001 + i));
export const SCALE = 4, ARMS = Object.freeze(["base", "over", "under"]), CLEARANCE = 25;

/** Inside the slide's window (its range, closing faster than its closing speed), exactly where the slide would act. */
export const inWindow = (pos, vel, q, qv) => JS.slideHeading(pos, vel, q, qv) !== null;
/** The vertical pass: in the window, the commanded altitude is the bomber's + dz; everything else is the pursuit's. Records how many ticks it acted. */
export function verticalPilot(pilot, bomber, craft, dz) {
    let ticks = 0;
    craft.extra = () => ({ passTicks: ticks });
    return (state, target, wind) => {
        const q = bomber.state;
        if (!inWindow(state.pos, state.vel, q.pos, q.vel)) return pilot(state, target, wind);
        ticks += 1;
        return pilot(state, { ...target, altitude: q.pos[2] + dz }, wind);
    };
}
export function armArena(seed, arm) {
    const opts = arm === "over" ? { pass: (p, b, c) => verticalPilot(p, b, c, CLEARANCE) } : arm === "under" ? { pass: (p, b, c) => verticalPilot(p, b, c, -CLEARANCE) } : {};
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
    if (fs.existsSync(OUT)) { console.error(`bomberScale4Vertical: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberScale4Vertical.mjs", registered: "docs/BOMBER-SCALE4-VERTICAL.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
