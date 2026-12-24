// WebGLEngine/tools/ship/bomberScale4ClimbBreak.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SHARP JET WITH A BREAK THAT ALWAYS CLIMBS (registered first in docs/BOMBER-SCALE4-CLIMBBREAK.md, before this code). ALWAYS CLIMB: on every tick the pursuit's own break test fires
// (recomputed from the tick's states, on the craft's guide, with the arena's aim state), the fighter's pilot is given the same target with altitude = its own altitude + the guide's breakClimb
// (90 m), whichever side of the bomber's centre it is on; every other tick is untouched; every attack. Arms BASE and SHARP (the sharp round's) and SHARP CLIMB; seeds 3801-3832. Checks and
// readings 1-3 are the scale-4 ram round's (tools/ship/bomberScale4Rams.mjs, imported); reading 4 is the first pass.
// Writes brain/rig-results/bomber-scale4-climbbreak.json unread; --read reads it once. The gate is tools/ship/bomberScale4ClimbBreak-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "../../brain/dogfightTask.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as JC from "./bomberJetClass.mjs";
import * as S4 from "./bomberScale4Rams.mjs";
import * as SH from "./bomberScale4Sharp.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-climbbreak.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 3801 + i));
export const ARMS = Object.freeze(["base", "sharp", "sharp-climb"]);

/** The arena's aim state for craft c against the bomber (dogfightArena's aimStateOf, which is not exported). */
export function aimState(c, foe) {
    if (c.aimPart === null || c.aimPart === undefined || !foe.bomber) return foe.state;
    const p = BM.partCentres(foe.bomber, foe.state).find((q) => q.name === c.aimPart); return { ...foe.state, pos: p.center };
}
/** ALWAYS CLIMB over craft c's pilot: on a break tick, the same target with altitude = own + breakClimb. Counts the ticks it changed a target on craft.climbChanged. */
export function climbPilot(inner, bomber, craft) {
    craft.climbChanged = 0;
    return (state, target, wind) => {
        if (bomber.status === "airborne" && D.pursuit(state, aimState(craft, bomber), craft.spec, craft.guide).breaking) {
            const alt = state.pos[2] + craft.guide.breakClimb;
            if (target.altitude !== alt) craft.climbChanged++;
            return inner(state, { ...target, altitude: alt }, wind);
        }
        return inner(state, target, wind);
    };
}
export function armArena(seed, arm) {
    if (arm !== "sharp-climb") return SH.armArena(seed, arm);
    const out = SH.armArena(seed, "sharp"), b = out.arena.crafts[0];
    for (const c of out.arena.crafts.slice(1)) c.pilot = climbPilot(c.pilot, b, c);
    return out;
}
export const flyArm = (seed, arm) => { const a = armArena(seed, arm), f = JC.flyArm(seed, arm, a); return { ...f, arm, climbChanged: a.arena.crafts.slice(1).reduce((s, c) => s + (c.climbChanged ?? 0), 0) }; };
export const report = (fights) => { const per = S4.report(fights, ARMS); for (const a of ARMS) per[a].climbChanged = fights.filter((f) => f.arm === a).reduce((s, f) => s + (f.climbChanged ?? 0), 0); return per; };
export function reading(fights) {
    const r = S4.reading(fights, ARMS), B = r.per.base, S = r.per.sharp;
    for (const a of ARMS.slice(1)) { const X = r.per[a]; r[a].r4 = r[a].r1 === "VOID" ? "VOID" : X.firstPassFired >= 0.5 * B.firstPassFired && X.firstPassFired >= 3 * S.firstPassFired ? "THE FIRST PASS FIRES AGAIN" : "NOT SHOWN"; }
    for (const a of ARMS) r.per[a].climbChanged = fights.filter((f) => f.arm === a).reduce((s, f) => s + (f.climbChanged ?? 0), 0);
    return r;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        for (const a of ARMS.slice(1)) console.log(`${a.toUpperCase()}: checks ${JSON.stringify(r[a].checks)}; READING 1 (rams): ${r[a].r1}; READING 2 (gunfire): ${r[a].r2}; READING 3 (the cost): ${r[a].r3}; READING 4 (the first pass): ${r[a].r4}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-climbbreak", registered: "docs/BOMBER-SCALE4-CLIMBBREAK.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
