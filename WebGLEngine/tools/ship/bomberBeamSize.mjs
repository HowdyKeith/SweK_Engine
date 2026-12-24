// WebGLEngine/tools/ship/bomberBeamSize.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHICH PART OF THE BOMBER'S SIZE WINS THE BEAM (registered first in docs/BOMBER-BEAM-SIZE.md, before this code). The beam fight as tools/ship/bomberBeamHeight.mjs builds it (the jet default, regular gunners,
// three fighters, 300 s), every bomber at 53.0 m/s and 750 m, with build's bomberPartsScale and bomberSeatsScale (createBomber's partsScale, seatsScale): HIGH scale 2; PARTS scale 2 with scale-3 hit spheres;
// SEATS scale 2 with scale-3 gun seats; BOTH both; REF scale 3; seeds 7201-7232. Recorded and read as the height round, with its unflyable-arm rule.
// Writes brain/rig-results/bomber-beam-size.json unread; --read reads it once. The gate is tools/ship/bomberBeamSize-selfcheck.mjs.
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
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-beam-size.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 7201 + i));
const S3 = BM.createBomber({ scale: 3 });
export const SPEED = S3.cruiseSpeed, ALTITUDE = S3.altitude;
export const ARM_SPECS = Object.freeze({ high: Object.freeze({ scale: 2, parts: null, seats: null }), parts: Object.freeze({ scale: 2, parts: 3, seats: null }), seats: Object.freeze({ scale: 2, parts: null, seats: 3 }),
    both: Object.freeze({ scale: 2, parts: 3, seats: 3 }), ref: Object.freeze({ scale: 3, parts: null, seats: null }) });
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const JET = BF.DEFAULT_JET, RANGE_M = 650, UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r3 = (x) => (x === null ? null : Math.round(x * 1000) / 1000);

export function armArena(seed, arm) {
    const S = ARM_SPECS[arm]; if (!S) throw new Error(`bomberBeamSize: no arm ${arm}`);
    return BF.build(seed, "beam", { bomberRadiusScale: null, fighterClass: "jet", jet: JET, scale: S.scale, gunners: "regular", seconds: DF.SECONDS, bomberSpeed: SPEED, bomberAltitude: ALTITUDE, bomberPartsScale: S.parts, bomberSeatsScale: S.seats });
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
    return { seed, arm, bomber: { scale: b.bomber.scale, partR: r3(b.bomber.parts[0].radius), seat0: r3(b.bomber.seats[0].mount[0]) }, bomberStatus: b.status, jets: jets.map((c) => c.status), closing, angle };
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
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const up = (a, b) => per[a].shotDown - per[b].shotDown;
    return { per, valid, unflyable,
        r1: gate("parts", "high") ?? (up("parts", "high") >= 8 ? "THE HIT SPHERES WIN THE BEAM" : "NOT SHOWN"),
        r2: gate("seats", "high") ?? (up("seats", "high") >= 8 ? "THE GUN SEATS WIN THE BEAM" : "NOT SHOWN"),
        r3: gate("both", "ref", "high") ?? (up("ref", "high") >= 16 && Math.abs(up("both", "ref")) <= 4 ? "SPHERES AND SEATS ARE ALL OF IT" : "NOT SHOWN"),
        r4: gate("ref", "high") ?? (up("ref", "high") >= 16 ? "SCALE 3 STILL WINS" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-beam-size", registered: "docs/BOMBER-BEAM-SIZE.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
