// WebGLEngine/tools/ship/bomberScale4LateBreak.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SHARP JET WITH A LATER OR A SMALLER BREAK (registered first in docs/BOMBER-SCALE4-LATEBREAK.md, before this code). The three fighters' own guide, for the whole fight: LATE breakRange 150 m
// (was 300), SMALL breakClimb 30 m (was 90); everything else in it unchanged. Arms BASE and SHARP (the sharp round's), SHARP LATE, SHARP SMALL; seeds 3901-3932. Checks and readings are the
// climbing-break round's (tools/ship/bomberScale4ClimbBreak.mjs's four: the scale-4 ram round's three and the first pass), each treatment against BASE.
// Writes brain/rig-results/bomber-scale4-latebreak.json unread; --read reads it once. The gate is tools/ship/bomberScale4LateBreak-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as JC from "./bomberJetClass.mjs";
import * as S4 from "./bomberScale4Rams.mjs";
import * as SH from "./bomberScale4Sharp.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-latebreak.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 3901 + i));
export const ARMS = Object.freeze(["base", "sharp", "sharp-late", "sharp-small"]);
export const CHANGE = Object.freeze({ "sharp-late": Object.freeze({ breakRange: 150 }), "sharp-small": Object.freeze({ breakClimb: 30 }) });

export function armArena(seed, arm) {
    if (!CHANGE[arm]) return SH.armArena(seed, arm);
    const out = SH.armArena(seed, "sharp");
    for (const c of out.arena.crafts.slice(1)) c.guide = { ...c.guide, ...CHANGE[arm] };
    return out;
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
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-latebreak", registered: "docs/BOMBER-SCALE4-LATEBREAK.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
