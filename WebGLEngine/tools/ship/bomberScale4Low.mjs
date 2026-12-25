// WebGLEngine/tools/ship/bomberScale4Low.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A LOW APPROACH AT SCALE 4 (registered first in docs/BOMBER-SCALE4-LOW.md, before this code). LOW THEN AIM: in every ATTACK, while the jet is farther than 650 m from the bomber, its commanded
// altitude is the bomber's minus D; within 650 m the pursuit's own target applies, and the slide under it as in every arm. LINE-UP-150 (tools/ship/bomberReattackLineup150.mjs) at scale 4,
// head-on, gunners firing; arms BASE, LOW 20, LOW 30; seeds 3301-3332. Checks and readings are the scale-4 ram round's (tools/ship/bomberScale4Rams.mjs report and reading, imported).
// Writes brain/rig-results/bomber-scale4-low.json unread; --read reads it once. The gate is tools/ship/bomberScale4Low-selfcheck.mjs.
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
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-low.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 3301 + i));
export const SCALE = 4, ARMS = Object.freeze(["base", "low20", "low30"]), DEPTH = Object.freeze({ low20: 20, low30: 30 }), AIM_FROM_M = 650;

/** LOW THEN AIM over `inner` (the slide pilot): in an ATTACK, beyond AIM_FROM_M of the bomber, the commanded altitude is the bomber's minus `depth`. Records the ticks it acted. */
export function lowPilot(inner, bomber, craft, depth) {
    let ticks = 0;
    const slideExtra = craft.extra;
    craft.extra = () => ({ ...(slideExtra ? slideExtra() : {}), lowTicks: ticks });
    return (state, target, wind) => {
        const q = bomber.state.pos, r = Math.hypot(state.pos[0] - q[0], state.pos[1] - q[1], state.pos[2] - q[2]);
        if (!craft.reattackMode || craft.reattackMode() !== "attack" || r <= AIM_FROM_M) return inner(state, target, wind);
        ticks += 1;
        return inner(state, { ...target, altitude: q[2] - depth }, wind);
    };
}
export function armArena(seed, arm) {
    const opts = DEPTH[arm] ? { pass: (p, b, c) => lowPilot(JS.slidePilot(p, b, c), b, c, DEPTH[arm]) } : {};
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
    if (fs.existsSync(OUT)) { console.error(`bomberScale4Low: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberScale4Low.mjs", registered: "docs/BOMBER-SCALE4-LOW.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
