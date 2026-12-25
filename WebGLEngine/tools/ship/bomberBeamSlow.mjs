// WebGLEngine/tools/ship/bomberBeamSlow.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHETHER A LOWER SPEED FLOOR WINS THE SCALE-2 BEAM (registered first in docs/BOMBER-BEAM-SLOW.md, before this code). tools/ship/bomberDefaultFights.mjs's plain fight at scale 2 with the jet default
// (pitch-level-floor), regular gunners, three fighters, 300 s; beam, stern and head-on starts, each BASE (speed limits 110-190) and SLOW (every jet's guide speedLimits [80, 190], nothing else); seeds 6901-6932.
// Per fight the bomber's status and each jet's end status; on the beam arms, on every tick a jet is inside 650 m of a flying bomber, the closing speed (bomberScale4Nose2 closingOf) and the jet's speed.
// Writes brain/rig-results/bomber-beam-slow.json unread; --read reads it once. The gate is tools/ship/bomberBeamSlow-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-beam-slow.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 6901 + i));
export const KINDS = Object.freeze(["beam", "stern", "head-on"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(KINDS.flatMap((kind) => [[`${kind}-base`, Object.freeze({ kind, slow: false })], [`${kind}-slow`, Object.freeze({ kind, slow: true })]])));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const JET = BF.DEFAULT_JET, SCALE = 2, SLOW_LIMITS = Object.freeze([80, 190]), RANGE_M = 650, GROUND = Object.freeze(["crashed", "touchdown"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r2 = (x) => (x === null ? null : Math.round(x * 100) / 100);

/** The arm's arena: the plain fight at scale 2 with the jet default, and for a SLOW arm each jet's guide with speedLimits SLOW_LIMITS. */
export function armArena(seed, arm) {
    const S = ARM_SPECS[arm]; if (!S) throw new Error(`bomberBeamSlow: no arm ${arm}`);
    const b = DF.arenaOf(seed, { kind: S.kind, scale: SCALE, gunners: "regular", jet: JET });
    if (S.slow) for (const c of b.arena.crafts.slice(1)) c.guide = Object.freeze({ ...c.guide, speedLimits: SLOW_LIMITS });
    return b;
}
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), rec = ARM_SPECS[arm].kind === "beam", closing = [], speed = [];
    while (!arena.done) {
        if (rec && b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne") continue;
            if (Math.hypot(b.state.pos[0] - c.state.pos[0], b.state.pos[1] - c.state.pos[1], b.state.pos[2] - c.state.pos[2]) > RANGE_M) continue;
            closing.push(Math.round(N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel) * 10) / 10); speed.push(Math.round(Math.hypot(...c.state.vel) * 10) / 10);
        }
        A.stepArena(arena);
    }
    return { seed, arm, bomberStatus: b.status, jets: jets.map((c) => c.status), closing, speed };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets), lostBy = {};
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, jetsLost: J.filter((s) => s !== "airborne").length, ground: J.filter((s) => GROUND.includes(s)).length, lostBy,
            medClosing: r2(median(F.flatMap((f) => f.closing))), medSpeed: r2(median(F.flatMap((f) => f.speed))) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), d = (k, key) => per[`${k}-slow`][key] - per[`${k}-base`][key], sum = (key) => KINDS.reduce((s, k) => s + d(k, key), 0);
    const B = per["beam-base"], S = per["beam-slow"];
    return { per, valid,
        r1: !valid ? "VOID" : d("beam", "shotDown") >= 8 ? "THE BEAM WINS MORE" : "NOT SHOWN",
        r2: !valid ? "VOID" : B.medClosing !== null && S.medClosing !== null && S.medClosing <= B.medClosing - 15 ? "THE BEAM CLOSES SLOWER" : "NOT SHOWN",
        r3: !valid ? "VOID" : ["stern", "head-on"].every((k) => d(k, "shotDown") >= -2) ? "NO OTHER START IS WORSE" : "NOT SHOWN",
        r4: !valid ? "VOID" : sum("jetsLost") >= 10 || sum("ground") >= 5 ? "THE LOWER FLOOR COSTS JETS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-beam-slow", registered: "docs/BOMBER-BEAM-SLOW.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
