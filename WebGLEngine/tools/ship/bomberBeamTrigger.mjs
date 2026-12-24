// WebGLEngine/tools/ship/bomberBeamTrigger.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHETHER A LOOSER TRIGGER WINS THE SCALE-2 BEAM (registered first in docs/BOMBER-BEAM-TRIGGER.md, before this code). The fight as tools/ship/bomberBeamSize.mjs builds it (bomberDefaultFights' plain fight: the
// jet default, regular gunners, three fighters, 300 s, with build's bomber options): HIGH-BASE, HIGH-LOOSE and HIGH-PARTS on the beam at 53.0 m/s and 750 m (scale 2; scale 2 with every jet's guide
// fireTolerance 1.5; scale 2 with scale-3 hit spheres); and the default scale-2 fight from the beam, behind and head-on, BASE and LOOSE; seeds 7301-7332. Per fight the bomber's end, each jet's end and the
// rounds each jet fired; the height round's unflyable-arm rule. Writes brain/rig-results/bomber-beam-trigger.json unread; --read reads it once. The gate is tools/ship/bomberBeamTrigger-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as DF from "./bomberDefaultFights.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-beam-trigger.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 7301 + i));
const S3 = BM.createBomber({ scale: 3 });
export const LOOSE = 1.5, HIGH = Object.freeze({ speed: S3.cruiseSpeed, altitude: S3.altitude });
const arm = (kind, high, loose, parts) => Object.freeze({ kind, high, loose, parts });
export const ARM_SPECS = Object.freeze({ "high-base": arm("beam", true, false, false), "high-loose": arm("beam", true, true, false), "high-parts": arm("beam", true, false, true),
    "beam-base": arm("beam", false, false, false), "beam-loose": arm("beam", false, true, false), "stern-base": arm("stern", false, false, false), "stern-loose": arm("stern", false, true, false),
    "head-on-base": arm("head-on", false, false, false), "head-on-loose": arm("head-on", false, true, false) });
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const JET = BF.DEFAULT_JET, UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberBeamTrigger: no arm ${name}`);
    const b = BF.build(seed, S.kind, { bomberRadiusScale: null, fighterClass: "jet", jet: JET, scale: 2, gunners: "regular", seconds: DF.SECONDS, bomberSpeed: S.high ? HIGH.speed : null, bomberAltitude: S.high ? HIGH.altitude : null, bomberPartsScale: S.parts ? 3 : null });
    if (S.loose) for (const c of b.arena.crafts.slice(1)) c.guide = Object.freeze({ ...c.guide, fireTolerance: LOOSE });
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), b = arena.crafts[0], jets = arena.crafts.slice(1);
    A.runArena(arena);
    return { seed, arm: name, bomberStatus: b.status, jets: jets.map((c) => c.status), fired: jets.map((c) => c.gun.fired) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets), lostBy = {}, ends = {};
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, jetsLost: J.filter((s) => s !== "airborne").length, lostBy,
            medFired: median(F.flatMap((f) => f.fired)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const up = (a, b, k = "shotDown") => per[a][k] - per[b][k], defaults = ["beam", "stern", "head-on"];
    return { per, valid, unflyable,
        r1: gate("high-loose", "high-base") ?? (up("high-loose", "high-base") >= 8 ? "THE TRIGGER IS IT" : "NOT SHOWN"),
        r2: gate("high-loose", "high-base", "high-parts") ?? (up("high-parts", "high-base") >= 8 && Math.abs(up("high-loose", "high-parts")) <= 4 ? "THE TRIGGER IS ALL OF IT" : "NOT SHOWN"),
        r3: gate("beam-loose", "beam-base") ?? (up("beam-loose", "beam-base") >= 8 ? "THE DEFAULT BEAM WINS MORE" : "NOT SHOWN"),
        r4: gate("stern-loose", "stern-base", "head-on-loose", "head-on-base") ?? (["stern", "head-on"].every((k) => up(`${k}-loose`, `${k}-base`) >= -2) ? "NO OTHER START IS WORSE" : "NOT SHOWN"),
        r5: gate(...defaults.flatMap((k) => [`${k}-loose`, `${k}-base`])) ?? (defaults.reduce((s, k) => s + up(`${k}-loose`, `${k}-base`, "jetsLost"), 0) >= 10 ? "THE LOOSE TRIGGER COSTS JETS" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-beam-trigger", registered: "docs/BOMBER-BEAM-TRIGGER.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
