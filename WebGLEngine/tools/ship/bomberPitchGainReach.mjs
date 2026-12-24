// WebGLEngine/tools/ship/bomberPitchGainReach.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PITCH GAIN AT OTHER SCALES AND AGAINST BETTER GUNNERS (registered first in docs/BOMBER-PITCHGAIN-REACH.md, before this code). Head-on LINE-UP-150, the slide, the jet class, the parts
// trigger, three fighters, 300 s; the line-up arena's new gunners option (default regular). Conditions S2 (scale 2, regular), S3 (scale 3, regular), S4P (scale 4, perfect), each with BASE (the
// fighting gains) and PITCH (kVsPitch 0.36 alone, the single-gain round's pilot); seeds 4901-4932. CHECK per PITCH arm: half its jets fire in their first attack. Readings: the direction round's
// five, each PITCH arm against its own condition's BASE.
// Writes brain/rig-results/bomber-pitchgain-reach.json unread; --read reads it once. The gate is tools/ship/bomberPitchGainReach-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as JC from "./bomberJetClass.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";
import * as S4 from "./bomberScale4Rams.mjs";
import * as SW from "./bomberScale4SternSwing.mjs";
import * as DIR from "./bomberScale4Direction.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-pitchgain-reach.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 4901 + i));
export const CONDITIONS = Object.freeze({ s2: Object.freeze({ scale: 2, gunners: "regular" }), s3: Object.freeze({ scale: 3, gunners: "regular" }), s4p: Object.freeze({ scale: 4, gunners: "perfect" }) });
export const ARMS = Object.freeze(["base-s2", "pitch-s2", "base-s3", "pitch-s3", "base-s4p", "pitch-s4p"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export function armArena(seed, arm) {
    const [gain, cond] = arm.split("-"), C = CONDITIONS[cond];
    return LU.armArena(seed, "lineup", L150.LINEUP150, C.scale, gain === "pitch" ? { gunners: C.gunners, basePilot: SW.pilotOf(SW.GAINS["stern-pitch"]) } : { gunners: C.gunners });
}
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });
export function report(fights) {
    const per = S4.report(fights, ARMS);
    for (const a of ARMS) { const F = fights.filter((f) => f.arm === a), js = F.flatMap((f) => f.fighters);
        per[a].jets = js.length; per[a].firedFirst = js.filter((x) => x.extra.firedPerAttack[0] > 0).length;
        per[a].medDownAt = median(F.filter((f) => f.bomberDownAt !== null && f.bomberDownAt !== undefined).map((f) => f.bomberDownAt)); }
    return per;
}
export function reading(fights) {
    const per = report(fights), out = { per };
    for (const c of Object.keys(CONDITIONS)) {
        const B = per[`base-${c}`], S = per[`pitch-${c}`], reach = S.jets > 0 && S.firedFirst >= 0.5 * S.jets, v = !reach;
        out[c] = { checks: { reach }, r1: v ? "VOID" : S.rammed <= B.rammed - S4.BARS.rams ? "IT TAKES OUT THE RAMS" : "NOT SHOWN",
            r2: v ? "VOID" : S.shotDown >= S4.BARS.gunfire ? "GUNFIRE STILL WINS" : "NOT SHOWN",
            r3: v ? "VOID" : S.shotDown + S.rammed <= B.shotDown + B.rammed - S4.BARS.kill ? "IT COSTS THE KILL" : "NOT SHOWN",
            r4: v ? "VOID" : S.firstPassFired >= 0.5 * B.firstPassFired ? "THE FIRST PASS FIRES" : "NOT SHOWN",
            r5: v ? "VOID" : S.toGunners >= B.toGunners + DIR.JETS_BAR ? "THE GUNNERS TAKE THE JETS" : "NOT SHOWN" };
    }
    return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        for (const c of Object.keys(CONDITIONS)) console.log(`${c.toUpperCase()}: checks ${JSON.stringify(r[c].checks)}; R1 (rams): ${r[c].r1}; R2 (gunfire): ${r[c].r2}; R3 (the cost): ${r[c].r3}; R4 (the first pass): ${r[c].r4}; R5 (the gunners): ${r[c].r5}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-pitchgain-reach", registered: "docs/BOMBER-PITCHGAIN-REACH.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
