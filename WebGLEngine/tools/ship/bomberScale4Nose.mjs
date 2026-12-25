// WebGLEngine/tools/ship/bomberScale4Nose.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE SHARP FIRST PASS DOES NOT FIRE, A DIAGNOSTIC (registered first in docs/BOMBER-SCALE4-NOSE.md, before this code). NO CHANGE TO THE FIGHT: the sharp round's BASE and SHARP arenas
// (tools/ship/bomberScale4Sharp.mjs armArena, imported), seeds 3501-3532. On every tick of each jet's FIRST attack (the line-up wrapper's count 1, mode "attack") where the jet and the bomber fly,
// the jet has rounds and the range is within its own trigger range (its guide's maxRange, 650 m for the jet -- the registration's 450 m was the default guide's, corrected in the doc before any round fight), before the arena steps: the parts trigger's own best part (smallest miss over radius), its relative miss, the gun line's pitch
// error (its elevation minus the aim solution's, + = nose high) and yaw error (the wrapped azimuth difference times the cosine of the solution's elevation), and whether the trigger would fire.
// Writes brain/rig-results/bomber-scale4-nose.json unread; --read reads it once. The gate is tools/ship/bomberScale4Nose-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as G from "../../physics/mechanics/flightGuns.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as SH from "./bomberScale4Sharp.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-nose.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 3501 + i));
export const ARMS = Object.freeze(["base", "sharp"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** The gun line against the parts trigger's best part, the trigger's own arithmetic: { rel, pitchErr, yawErr, range, fire } or null out of range / no rounds / no solution. */
export function noseOf(me, foe, parts, gun, spec, K = D.GUIDE) {
    if (gun.ammo <= 0) return null;
    const m = G.muzzleOf(me, spec), range = Math.hypot(foe.pos[0] - me.pos[0], foe.pos[1] - me.pos[1], foe.pos[2] - me.pos[2]);
    if (range > K.maxRange) return null;
    let best = null;
    for (const p of parts) {
        const sol = G.aimSolution(m, p.center, foe.vel, spec); if (!sol) continue;
        const c = Math.max(-1, Math.min(1, m.dir[0] * sol.dir[0] + m.dir[1] * sol.dir[1] + m.dir[2] * sol.dir[2])), rel = Math.sin(Math.acos(c)) * sol.t * spec.muzzleSpeed / p.radius;
        if (!best || rel < best.rel) { const es = Math.asin(Math.max(-1, Math.min(1, sol.dir[2]))), eg = Math.asin(Math.max(-1, Math.min(1, m.dir[2])));
            best = { rel, pitchErr: eg - es, yawErr: wrap(Math.atan2(m.dir[1], m.dir[0]) - Math.atan2(sol.dir[1], sol.dir[0])) * Math.cos(es), range }; }
    }
    return best ? { ...best, fire: best.rel <= K.fireTolerance } : null;
}

export function flyArm(seed, arm) {
    const { arena } = SH.armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), rec = new Map(jets.map((c) => [c.id, { ticks: [], trig: 0 }]));
    while (!arena.done) {
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || c.extra().attacks !== 1 || c.reattackMode() !== "attack") continue;
            const n = noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide); if (!n) continue;
            const R = rec.get(c.id); R.ticks.push(n); if (n.fire) R.trig++;
        }
        A.stepArena(arena);
    }
    return { seed, arm, bomberStatus: b.status, jets: jets.map((c) => { const R = rec.get(c.id), mn = R.ticks.reduce((x, t) => (!x || t.rel < x.rel ? t : x), null);
        return { id: c.id, inRange: R.ticks.length > 0, ticks: R.ticks.length, trig: R.trig, fired0: c.extra().firedPerAttack[0],
            minRel: mn && r4(mn.rel), minPitch: mn && r4(mn.pitchErr), minYaw: mn && r4(mn.yawErr), minRange: mn && Math.round(mn.range),
            absPitch: R.ticks.map((t) => r4(Math.abs(t.pitchErr))), absYaw: R.ticks.map((t) => r4(Math.abs(t.yawErr))), pitch: R.ticks.map((t) => r4(t.pitchErr)) }; }) };
}

export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const js = fights.filter((f) => f.arm === a).flatMap((f) => f.jets), inR = js.filter((j) => j.inRange);
        per[a] = { attacks: js.length, inRange: inR.length, agree: js.filter((j) => (j.trig > 0) === (j.fired0 > 0)).length, trigTicks: js.reduce((s, j) => s + j.trig, 0), ticks: js.reduce((s, j) => s + j.ticks, 0),
            medAbsPitch: r4(median(js.flatMap((j) => j.absPitch))), medAbsYaw: r4(median(js.flatMap((j) => j.absYaw))), medPitch: r4(median(js.flatMap((j) => j.pitch))),
            medMinRel: r4(median(inR.map((j) => j.minRel))), medMinRange: median(inR.map((j) => j.minRange)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), B = per.base, S = per.sharp, ok = ARMS.every((a) => per[a].agree >= 0.9 * per[a].attacks);
    const twice = (x, y) => x !== null && y !== null && x >= 2 * y;
    return { per, valid: ok, r1: !ok ? "VOID" : S.inRange < B.inRange / 2 ? "IT NEVER GETS IN RANGE" : "NOT SHOWN",
        r2: !ok ? "VOID" : twice(S.medAbsPitch, B.medAbsPitch) && twice(S.medAbsPitch, S.medAbsYaw) ? "THE NOSE IS OFF IN PITCH" : "NOT SHOWN",
        r3: !ok ? "VOID" : twice(S.medAbsYaw, B.medAbsYaw) && twice(S.medAbsYaw, S.medAbsPitch) ? "THE NOSE IS OFF SIDEWAYS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        console.log(`CHECK (recorder agrees): ${r.valid}; READING 1 (range): ${r.r1}; READING 2 (pitch): ${r.r2}; READING 3 (yaw): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-nose", registered: "docs/BOMBER-SCALE4-NOSE.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
