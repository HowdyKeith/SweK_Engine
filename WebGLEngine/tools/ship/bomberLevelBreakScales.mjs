// WebGLEngine/tools/ship/bomberLevelBreakScales.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LEVEL BREAK AT SCALES 3 AND 4 (registered first in docs/BOMBER-LEVELBREAK-SCALES.md, before this code). Head-on LINE-UP-150, regular gunners, the pitch gain (the single-gain round's pilot)
// on the line-up arena; arms PITCH-S3, PITCH-S3 LEVEL, PITCH-S4, PITCH-S4 LEVEL, LEVEL being tools/ship/bomberScale2LevelBreak.mjs levelPilot; seeds 5301-5332. CHECKS per arm: jet-bomber
// collisions against bombers rammed within one; half the jets fire in their first attack. Readings: each LEVEL arm against its scale's PITCH arm.
// Writes brain/rig-results/bomber-levelbreak-scales.json unread; --read reads it once. The gate is tools/ship/bomberLevelBreakScales-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";
import * as SW from "./bomberScale4SternSwing.mjs";
import * as LB from "./bomberScale2LevelBreak.mjs";
import * as SP2 from "./bomberScale2Spacing.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-levelbreak-scales.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 5301 + i));
export const ARMS = Object.freeze(["pitch-s3", "pitch-s3-level", "pitch-s4", "pitch-s4-level"]);
export const ADD_RAMS = 3;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export function armArena(seed, arm) {
    const scale = Number(arm.match(/-s(\d)/)[1]), out = LU.armArena(seed, "lineup", L150.LINEUP150, scale, { basePilot: SW.pilotOf(SW.GAINS["stern-pitch"]) }), b = out.arena.crafts[0];
    if (arm.endsWith("-level")) for (const c of out.arena.crafts.slice(1)) c.pilot = LB.levelPilot(c.pilot, b, c);
    return out;
}
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), ids = new Set(jets.map((c) => c.id)), hits = [];
    let downAt = null;
    while (!arena.done) { A.stepArena(arena); if (downAt === null && b.status !== "airborne") downAt = arena.t; for (const e of arena.events) if (e.type === "collision" && ids.has(e.craft)) hits.push({ jet: e.craft, hit: e.with === b.id ? "bomber" : "jet" }); }
    return { seed, arm, bomberStatus: b.status, downAt, hits, levelChanged: jets.reduce((s, c) => s + (c.levelChanged ?? 0), 0), fighters: jets.map((c) => ({ id: c.id, status: c.status, firedPerAttack: c.extra().firedPerAttack })) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), H = F.flatMap((f) => f.hits), js = F.flatMap((f) => f.fighters);
        per[a] = { shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, rammed: F.filter((f) => f.bomberStatus === "collided").length, jetBomber: H.filter((h) => h.hit === "bomber").length,
            jetJet: H.filter((h) => h.hit === "jet").length, jets: js.length, firedFirst: js.filter((j) => j.firedPerAttack[0] > 0).length, toGunners: js.filter((j) => j.status === "destroyed").length,
            collided: js.filter((j) => j.status === "collided").length, firstPassFired: js.reduce((s, j) => s + j.firedPerAttack[0], 0), reattackFired: js.reduce((s, j) => s + j.firedPerAttack.slice(1).reduce((u, n) => u + n, 0), 0),
            levelChanged: F.reduce((s, f) => s + f.levelChanged, 0), medDownAt: median(F.filter((f) => f.downAt !== null).map((f) => f.downAt)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), okArm = (a) => Math.abs(per[a].jetBomber - per[a].rammed) <= 1 && per[a].jets > 0 && per[a].firedFirst >= 0.5 * per[a].jets, out = { per };
    for (const s of ["s3", "s4"]) {
        const P = per[`pitch-${s}`], X = per[`pitch-${s}-level`], v = !(okArm(`pitch-${s}`) && okArm(`pitch-${s}-level`));
        out[s] = { checks: { pitch: okArm(`pitch-${s}`), level: okArm(`pitch-${s}-level`) }, r1: v ? "VOID" : X.rammed >= P.rammed + ADD_RAMS ? "THE LEVEL BREAK ADDS RAMS" : "NOT SHOWN",
            r2: v ? "VOID" : X.shotDown >= SP2.BARS.gunfire ? "GUNFIRE STILL WINS" : "NOT SHOWN", r3: v ? "VOID" : X.shotDown + X.rammed <= P.shotDown + P.rammed - SP2.BARS.kill ? "IT COSTS THE KILL" : "NOT SHOWN" };
    }
    return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        for (const s of ["s3", "s4"]) console.log(`${s.toUpperCase()}: checks ${JSON.stringify(r[s].checks)}; R1 (harm): ${r[s].r1}; R2 (gunfire): ${r[s].r2}; R3 (the cost): ${r[s].r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-levelbreak-scales", registered: "docs/BOMBER-LEVELBREAK-SCALES.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
