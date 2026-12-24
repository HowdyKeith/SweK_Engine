// WebGLEngine/tools/ship/bomberScale4Direction.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A FIRST ATTACK THAT IS NOT HEAD-ON, AT SCALE 4 (registered first in docs/BOMBER-SCALE4-DIRECTION.md, before this code). The only change is the scenario kind the fight is built from
// (tools/ship/bomberReattackLineup.mjs armArena's kind option; its default stays head-on). Everything else is the sharp round's arena: LINE-UP-150 at scale 4, the slide, gunners FIRING regular,
// the jet class, the parts trigger, three fighters, 300 s. Arms BASE (head-on, fighting gains), STERN, BEAM (fighting gains), STERN SHARP (the sharp gains); seeds 4201-4232. Checks and readings
// 1-3 are the scale-4 ram round's; reading 4 the first attack's rounds against BASE's; reading 5 the jets the gunners take.
// Writes brain/rig-results/bomber-scale4-direction.json unread; --read reads it once. The gate is tools/ship/bomberScale4Direction-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as JC from "./bomberJetClass.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";
import * as S4 from "./bomberScale4Rams.mjs";
import * as SH from "./bomberScale4Sharp.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-direction.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 4201 + i));
export const ARMS = Object.freeze(["base", "stern", "beam", "stern-sharp"]);
export const KIND = Object.freeze({ base: "head-on", stern: "stern", beam: "beam", "stern-sharp": "stern" });
export const JETS_BAR = 12;

export function armArena(seed, arm) {
    return LU.armArena(seed, "lineup", L150.LINEUP150, SH.SCALE, arm === "stern-sharp" ? { kind: KIND[arm], basePilot: SH.sharpPilot } : { kind: KIND[arm] });
}
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });
export const report = (fights) => S4.report(fights, ARMS);
export function reading(fights) {
    const r = S4.reading(fights, ARMS), B = r.per.base;
    for (const a of ARMS.slice(1)) { const X = r.per[a], v = r[a].r1 === "VOID";
        r[a].r4 = v ? "VOID" : X.firstPassFired >= 0.5 * B.firstPassFired ? "THE FIRST PASS FIRES" : "NOT SHOWN";
        r[a].r5 = v ? "VOID" : X.toGunners >= B.toGunners + JETS_BAR ? "THE GUNNERS TAKE THE JETS" : "NOT SHOWN"; }
    return r;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        for (const a of ARMS.slice(1)) console.log(`${a.toUpperCase()}: checks ${JSON.stringify(r[a].checks)}; R1 (rams): ${r[a].r1}; R2 (gunfire): ${r[a].r2}; R3 (the cost): ${r[a].r3}; R4 (the first pass): ${r[a].r4}; R5 (the gunners): ${r[a].r5}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-direction", registered: "docs/BOMBER-SCALE4-DIRECTION.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
