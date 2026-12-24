// WebGLEngine/tools/ship/bomberScale4PitchGain.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PITCH GAIN ALONE, HEAD-ON AT SCALE 4 (registered first in docs/BOMBER-SCALE4-PITCHGAIN.md, before this code). The sharp round's head-on arena; arms BASE and SHARP (the sharp round's own),
// PITCH (kVsPitch 0.36 alone) and ALT (kAltVs 1.0 alone), the single-gain pilots being the stern-swing round's (tools/ship/bomberScale4SternSwing.mjs GAINS and pilotOf); seeds 4701-4732. Checks:
// the scale-4 ram round's; readings: the climbing-break round's four, each treatment against BASE.
// Writes brain/rig-results/bomber-scale4-pitchgain.json unread; --read reads it once. The gate is tools/ship/bomberScale4PitchGain-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as JC from "./bomberJetClass.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";
import * as S4 from "./bomberScale4Rams.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as SW from "./bomberScale4SternSwing.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-pitchgain.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 4701 + i));
export const ARMS = Object.freeze(["base", "sharp", "pitch", "alt"]);
export const GAIN_OF = Object.freeze({ pitch: "stern-pitch", alt: "stern-alt" });

export function armArena(seed, arm) {
    if (arm === "base" || arm === "sharp") return SH.armArena(seed, arm);
    return LU.armArena(seed, "lineup", L150.LINEUP150, SH.SCALE, { basePilot: SW.pilotOf(SW.GAINS[GAIN_OF[arm]]) });
}
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });
export const report = (fights) => S4.report(fights, ARMS);
export function reading(fights) {
    const r = S4.reading(fights, ARMS), B = r.per.base, S = r.per.sharp;
    for (const a of ARMS.slice(1)) { const X = r.per[a]; r[a].r4 = r[a].r1 === "VOID" ? "VOID" : X.firstPassFired >= 0.5 * B.firstPassFired && X.firstPassFired >= 3 * S.firstPassFired ? "THE FIRST PASS FIRES AGAIN" : "NOT SHOWN"; }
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
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-pitchgain", registered: "docs/BOMBER-SCALE4-PITCHGAIN.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
