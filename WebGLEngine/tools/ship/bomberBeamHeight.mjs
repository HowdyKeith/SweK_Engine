// WebGLEngine/tools/ship/bomberBeamHeight.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHETHER THE BOMBER'S HEIGHT OR ITS SIZE WINS THE BEAM (registered first in docs/BOMBER-BEAM-HEIGHT.md, before this code). The beam fight as tools/ship/bomberBeamSplit.mjs builds it (bomberDefaultFights'
// plain fight: the jet default, regular gunners, three fighters, 300 s, with build's bomberSpeed and bomberAltitude): BASE scale 2 at 43.3 m/s and 500 m, FAST 53.0 and 500, HIGH 53.0 and 750, HIGH-SLOW
// 43.3 and 750, REF scale 3 as it is; seeds 7101-7132. Per fight the bomber's end and each jet's; inside 650 m of a flying bomber the closing speed and the angle to the line of sight. An arm with 4 or more
// bombers ending touchdown or crashed is unflyable, and a reading that uses it is VOID (UNFLYABLE). Writes brain/rig-results/bomber-beam-height.json unread; --read reads it once.
// The gate is tools/ship/bomberBeamHeight-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";
import * as BC from "./bomberBeamClosing.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-beam-height.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 7101 + i));
const S2 = BM.createBomber({ scale: 2 }), S3 = BM.createBomber({ scale: 3 });
export const ARM_SPECS = Object.freeze({ base: Object.freeze({ scale: 2, speed: null, altitude: null }), fast: Object.freeze({ scale: 2, speed: S3.cruiseSpeed, altitude: null }),
    high: Object.freeze({ scale: 2, speed: S3.cruiseSpeed, altitude: S3.altitude }), "high-slow": Object.freeze({ scale: 2, speed: null, altitude: S3.altitude }), ref: Object.freeze({ scale: 3, speed: null, altitude: null }) });
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const JET = BF.DEFAULT_JET, RANGE_M = 650, UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r3 = (x) => (x === null ? null : Math.round(x * 1000) / 1000);

export function armArena(seed, arm) {
    const S = ARM_SPECS[arm]; if (!S) throw new Error(`bomberBeamHeight: no arm ${arm}`);
    return BF.build(seed, "beam", { bomberRadiusScale: null, fighterClass: "jet", jet: JET, scale: S.scale, gunners: "regular", seconds: DF.SECONDS, bomberSpeed: S.speed, bomberAltitude: S.altitude });
}
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), closing = [], angle = [];
    while (!arena.done) {
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne") continue;
            if (Math.hypot(b.state.pos[0] - c.state.pos[0], b.state.pos[1] - c.state.pos[1], b.state.pos[2] - c.state.pos[2]) > RANGE_M) continue;
            closing.push(Math.round(N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel) * 10) / 10); angle.push(r3(BC.splitOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel).angle));
        }
        A.stepArena(arena);
    }
    return { seed, arm, bomber: { scale: b.bomber.scale, cruise: r3(b.bomber.cruiseSpeed), altitude: b.bomber.altitude }, bomberStatus: b.status, jets: jets.map((c) => c.status), closing, angle };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets), lostBy = {}, ends = {};
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, jetsLost: J.filter((s) => s !== "airborne").length, lostBy,
            medClosing: median(F.flatMap((f) => f.closing)), medAngle: median(F.flatMap((f) => f.angle)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT);
    const say = (a, b, bar, text) => (!valid ? "VOID" : unflyable.includes(a) || unflyable.includes(b) ? "VOID (UNFLYABLE)" : per[a].shotDown - per[b].shotDown >= bar ? text : "NOT SHOWN");
    return { per, valid, unflyable,
        r1: say("high", "fast", 8, "HEIGHT WINS THE BEAM"), r2: say("ref", "high", 8, "SIZE WINS THE BEAM"), r3: say("high-slow", "base", 8, "HEIGHT ALONE WINS THE BEAM"), r4: say("ref", "base", 16, "SCALE 3 STILL WINS") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-beam-height", registered: "docs/BOMBER-BEAM-HEIGHT.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
