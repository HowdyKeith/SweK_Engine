// WebGLEngine/tools/ship/bomberBeamSplit.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHICH OF THE SCALE-3 BOMBER'S DIFFERENCES WINS THE BEAM (registered first in docs/BOMBER-BEAM-SPLIT.md, before this code). tools/ship/bomberDefaultFights.mjs's plain fight with the beam start (the jet
// default, regular gunners, three fighters, 300 s), built as its arenaOf builds it, with brain/bomberFight.mjs build's bomberSpeed and bomberAltitude: BASE scale 2 as it is; SPEED scale 2 at scale 3's speed;
// SIZE scale 3 at scale 2's speed and height; REF scale 3 as it is; seeds 7001-7032. Per fight the bomber's status and each jet's end status; on every tick a jet is inside 650 m of a flying bomber, the closing
// speed (bomberScale4Nose2 closingOf) and the angle of the jet's velocity to the line of sight (bomberBeamClosing splitOf). Writes brain/rig-results/bomber-beam-split.json unread; --read reads it once.
// The gate is tools/ship/bomberBeamSplit-selfcheck.mjs.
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
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-beam-split.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 7001 + i));
const S2 = BM.createBomber({ scale: 2 }), S3 = BM.createBomber({ scale: 3 });
export const ARM_SPECS = Object.freeze({ base: Object.freeze({ scale: 2, speed: null, altitude: null }), speed: Object.freeze({ scale: 2, speed: S3.cruiseSpeed, altitude: null }),
    size: Object.freeze({ scale: 3, speed: S2.cruiseSpeed, altitude: S2.altitude }), ref: Object.freeze({ scale: 3, speed: null, altitude: null }) });
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const JET = BF.DEFAULT_JET, RANGE_M = 650;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r3 = (x) => (x === null ? null : Math.round(x * 1000) / 1000);

/** The arm's arena: bomberDefaultFights.arenaOf's build (the jet class at the default, regular gunners, its 300 s) with the arm's scale, bomberSpeed and bomberAltitude. */
export function armArena(seed, arm) {
    const S = ARM_SPECS[arm]; if (!S) throw new Error(`bomberBeamSplit: no arm ${arm}`);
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
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets), lostBy = {};
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        const ends = {}; for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, jetsLost: J.filter((s) => s !== "airborne").length, lostBy,
            medClosing: median(F.flatMap((f) => f.closing)), medAngle: median(F.flatMap((f) => f.angle)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), up = (a) => per[a].shotDown - per.base.shotDown, winners = ["speed", "size", "ref"].filter((a) => up(a) >= 8);
    return { per, valid, winners,
        r1: !valid ? "VOID" : up("speed") >= 8 ? "THE BOMBER'S SPEED WINS THE BEAM" : "NOT SHOWN",
        r2: !valid ? "VOID" : up("size") >= 8 ? "THE BOMBER'S SIZE WINS THE BEAM" : "NOT SHOWN",
        r3: !valid ? "VOID" : up("ref") >= 16 ? "SCALE 3 STILL WINS" : "NOT SHOWN",
        r4: !valid ? "VOID" : winners.every((a) => per[a].medAngle !== null && per.base.medAngle !== null && per[a].medAngle >= 2 * per.base.medAngle) ? "THE WIDER LINE GOES WITH THE WIN" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-beam-split", registered: "docs/BOMBER-BEAM-SPLIT.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
