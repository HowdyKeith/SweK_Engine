// WebGLEngine/tools/ship/bomberScale4PitchGain2.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PITCH GAIN ALONE, HEAD-ON, THE RE-RUN (registered first in docs/BOMBER-SCALE4-PITCHGAIN2.md, before this code; the first run's PITCH arm was VOID by the ram round's re-attack checks).
// Arms BASE, SHARP, PITCH: the first run's arenas (tools/ship/bomberScale4PitchGain.mjs armArena, imported); seeds 4801-4832. CHECK, per treatment arm, the stern re-run's: at least half of its
// 96 jets fire at least one round in their first attack, else VOID. Readings: the direction round's five, each treatment against BASE.
// Writes brain/rig-results/bomber-scale4-pitchgain2.json unread; --read reads it once. The gate is tools/ship/bomberScale4PitchGain2-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S4 from "./bomberScale4Rams.mjs";
import * as DIR from "./bomberScale4Direction.mjs";
import * as PG from "./bomberScale4PitchGain.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-pitchgain2.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 4801 + i));
export const ARMS = Object.freeze(["base", "sharp", "pitch"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export const armArena = PG.armArena;
export const flyArm = PG.flyArm;
export function report(fights) {
    const per = S4.report(fights, ARMS);
    for (const a of ARMS) { const F = fights.filter((f) => f.arm === a), js = F.flatMap((f) => f.fighters);
        per[a].jets = js.length; per[a].firedFirst = js.filter((x) => x.extra.firedPerAttack[0] > 0).length;
        per[a].medDownAt = median(F.filter((f) => f.bomberDownAt !== null && f.bomberDownAt !== undefined).map((f) => f.bomberDownAt)); }
    return per;
}
export function reading(fights) {
    const per = report(fights), B = per.base, out = { per };
    for (const a of ARMS.slice(1)) {
        const S = per[a], reach = S.jets > 0 && S.firedFirst >= 0.5 * S.jets, v = !reach;
        out[a] = { checks: { reach }, r1: v ? "VOID" : S.rammed <= B.rammed - S4.BARS.rams ? "IT TAKES OUT THE RAMS" : "NOT SHOWN",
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
        for (const a of ARMS.slice(1)) console.log(`${a.toUpperCase()}: checks ${JSON.stringify(r[a].checks)}; R1 (rams): ${r[a].r1}; R2 (gunfire): ${r[a].r2}; R3 (the cost): ${r[a].r3}; R4 (the first pass): ${r[a].r4}; R5 (the gunners): ${r[a].r5}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-pitchgain2", registered: "docs/BOMBER-SCALE4-PITCHGAIN2.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
