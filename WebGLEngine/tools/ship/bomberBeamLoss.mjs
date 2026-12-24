// WebGLEngine/tools/ship/bomberBeamLoss.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// HOW THE SCALE-2 BEAM JETS DIE, A DIAGNOSTIC (registered first in docs/BOMBER-BEAM-LOSS.md, before this code). NO CHANGE TO THE FIGHT: tools/ship/bomberDefaultFights.mjs's plain fight with the beam start, the
// jet default (pitch-level-floor), regular gunners, three fighters, 300 s, at scales 2 and 3; seeds 6601-6632. Per jet, before each step while it and the bomber fly: the range, whether it is inside the gunners'
// 450 m, whether its guide is breaking off (pursuit's own `breaking` with the jet's guide) and its aspect (0 astern, 180 ahead); after the step, whether the arena fired its gun (craft.last.fire). At a jet's
// death (destroyed in that step) the pre-step record and whether it had ever fired. Writes brain/rig-results/bomber-beam-loss.json unread; --read reads it once. The gate is tools/ship/bomberBeamLoss-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as DF from "./bomberDefaultFights.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-beam-loss.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 6601 + i));
export const CONDS = Object.freeze({ "beam-s2": Object.freeze({ kind: "beam", scale: 2 }), "beam-s3": Object.freeze({ kind: "beam", scale: 3 }) });
export const ARMS = Object.freeze(Object.keys(CONDS));
export const JET = BF.DEFAULT_JET, GUN_M = 450;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r2 = (x) => (x === null ? null : Math.round(x * 100) / 100);

/** The aspect of `pos` from the bomber, in degrees: 0 dead astern (along the bomber's velocity reversed), 90 abeam, 180 dead ahead. */
export function aspectOf(bomberPos, bomberVel, pos) {
    const d = [pos[0] - bomberPos[0], pos[1] - bomberPos[1], pos[2] - bomberPos[2]], nd = Math.hypot(...d), nv = Math.hypot(...bomberVel);
    if (nd < 1e-9 || nv < 1e-9) return null;
    const c = -(d[0] * bomberVel[0] + d[1] * bomberVel[1] + d[2] * bomberVel[2]) / (nd * nv);
    return Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
}
export function armArena(seed, arm) { const C = CONDS[arm]; if (!C) throw new Error(`bomberBeamLoss: no arm ${arm}`); return DF.arenaOf(seed, { kind: C.kind, scale: C.scale, gunners: "regular", jet: JET }); }
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), dt = arena.dt;
    const R = new Map(jets.map((c) => [c.id, { gunTicks: 0, gunBreak: 0, gunNoFire: 0, trig: 0, fired: false, death: null }]));
    while (!arena.done) {
        const pre = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne") continue;
            const range = Math.hypot(c.state.pos[0] - b.state.pos[0], c.state.pos[1] - b.state.pos[1], c.state.pos[2] - b.state.pos[2]);
            pre.push([c, { range, inGun: range <= GUN_M, breaking: !!D.pursuit(c.state, b.state, c.spec, c.guide).breaking, aspect: aspectOf(b.state.pos, b.state.vel, c.state.pos) }]);
        }
        A.stepArena(arena);
        for (const [c, p] of pre) {
            const r = R.get(c.id), fire = !!(c.last && c.last.fire);
            if (c.status === "destroyed" && !r.death) r.death = { t: r2(arena.t), range: Math.round(p.range), aspect: p.aspect === null ? null : Math.round(p.aspect), breaking: p.breaking, firedBefore: r.fired };
            if (p.inGun) { r.gunTicks++; if (p.breaking) r.gunBreak++; if (!fire) r.gunNoFire++; }
            if (fire) { r.trig++; r.fired = true; }
        }
    }
    return { seed, arm, dt, bomberStatus: b.status, jets: jets.map((c) => ({ id: c.id, status: c.status, ...R.get(c.id) })) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets.map((j) => ({ ...j, dt: f.dt }))), dead = J.filter((j) => j.status === "destroyed" && j.death), lostBy = {};
        for (const j of J) if (j.status !== "airborne") lostBy[j.status] = (lostBy[j.status] || 0) + 1;
        const gunT = J.reduce((s, j) => s + j.gunTicks, 0);
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, jets: J.length, jetsLost: J.filter((j) => j.status !== "airborne").length, lostBy, killed: dead.length,
            killedBreaking: dead.filter((j) => j.death.breaking).length, killedNeverFired: dead.filter((j) => !j.death.firedBefore).length,
            medGunNoFireS: r2(median(J.map((j) => j.gunNoFire * j.dt))), medAspectAtDeath: median(dead.filter((j) => j.death.aspect !== null).map((j) => j.death.aspect)),
            medDeathT: median(dead.map((j) => j.death.t)), medDeathRange: median(dead.map((j) => j.death.range)), gunBreakShare: gunT ? r2(J.reduce((s, j) => s + j.gunBreak, 0) / gunT) : null, trig: J.reduce((s, j) => s + j.trig, 0) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), S2 = per["beam-s2"], S3 = per["beam-s3"], valid = ARMS.every((a) => per[a].fights === SEEDS.length);
    return { per, valid,
        r1: !valid ? "VOID" : S2.killed > 0 && S2.killedBreaking >= 0.5 * S2.killed ? "THEY DIE BREAKING AWAY" : "NOT SHOWN",
        r2: !valid ? "VOID" : S2.killed > 0 && S2.killedNeverFired >= 0.5 * S2.killed ? "THEY DIE BEFORE THEY SHOOT" : "NOT SHOWN",
        r3: !valid ? "VOID" : S2.medGunNoFireS !== null && S3.medGunNoFireS !== null && S2.medGunNoFireS >= 2 * S3.medGunNoFireS && S2.medGunNoFireS > 0 ? "THEY SIT IN THE GUNS LONGER" : "NOT SHOWN",
        r4: !valid ? "VOID" : S2.medAspectAtDeath !== null && S2.medAspectAtDeath >= 60 ? "THE GUNS GET THEM FROM THE SIDE" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-beam-loss", registered: "docs/BOMBER-BEAM-LOSS.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
