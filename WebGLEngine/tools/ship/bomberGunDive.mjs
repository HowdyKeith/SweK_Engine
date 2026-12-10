// WebGLEngine/tools/ship/bomberGunDive.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A DIVE THAT POINTS THE GUN (registered first in docs/BOMBER-GUN-DIVE.md, before this code). After release, the trainer's pilot is the PD autopilot with ONE channel replaced: the pitch stick asks
// for a FLIGHT-PATH ANGLE -- the elevation of the line of sight to the bomber, clamped to [-1.1, +0.3] rad -- instead of a climb rate:
//   pitch = upright * (stickTrim + kBankInv * invCos + K_GAMMA * (gammaCmd - gamma)) - kQ * pitchRate,  K_GAMMA 1.5
// Roll, yaw and throttle are the autopilot's, unchanged; heading and airspeed are the pursuit's. Arms: HIGH (the dive-shape round's), DIVE (the law, released under 300 m), DIVE-FAR (under 450 m),
// gunners firing and SILENT, seeds 1001-1032, 400 s, flown by tools/ship/bomberDiveShape.mjs's flyArm. Writes brain/rig-results/bomber-gun-dive.json unread; --read reads it once.
// The gate is tools/ship/bomberGunDive-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as DS from "./bomberDiveShape.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-gun-dive.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 1001 + i));
export const K_GAMMA = 1.5, GAMMA_LIMITS = Object.freeze([-1.1, 0.3]);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** The flight-path angle the dive law asks for: the elevation of the line of sight from p to the bomber at q, clamped. */
export const gammaCmdOf = (p, q) => clamp(Math.atan2(q[2] - p[2], Math.hypot(q[0] - p[0], q[1] - p[1])), GAMMA_LIMITS[0], GAMMA_LIMITS[1]);

/** The dive law: the autopilot's controls with the pitch stick replaced as registered. `bomber` is the arena craft (read each tick). */
export function diveLaw(bomber) {
    const g = AF.AUTOPILOT_FLIGHT;
    return (state, target, wind = [0, 0, 0]) => {
        const gd = AF.guidance(state, target, wind), c = AF.lawsFrom(gd), V = Math.hypot(state.vel[0], state.vel[1], state.vel[2]);
        const gamma = V > 1e-9 ? Math.asin(clamp(state.vel[2] / V, -1, 1)) : 0, cmd = gammaCmdOf(state.pos, bomber.state.pos);
        const pitch = gd.upright * (gd.stickTrim + g.kBankInv * gd.invCos + K_GAMMA * (cmd - gamma)) - g.kQ * gd.rates.pitch;
        return { ...c, pitch: clamp(Number.isFinite(pitch) ? pitch : 0, -1, 1) };
    };
}

export const SHAPES = Object.freeze({ high: DS.SHAPES.high,
    dive: Object.freeze({ offset: 300, release: 300, vsMax: null, runPilot: (bomber) => diveLaw(bomber) }),
    "dive-far": Object.freeze({ offset: 300, release: 450, vsMax: null, runPilot: (bomber) => diveLaw(bomber) }) });
export const ARMS = Object.freeze(["high", "dive", "dive-far", "silent+high", "silent+dive", "silent+dive-far"]);
export const BARS = DS.BARS, DIVE_SHARE = 0.5, CRASH_SHARE = 0.25;
export const flyArm = (seed, arm) => DS.flyArm(seed, arm, DS.SECONDS, SHAPES);

const GROUND = new Set(["crashed", "touchdown"]);
/** Checks 2 and 3 per arm (from its silent twin): the dive happens (at least half the returners released); the law flies (fewer than a quarter of the released end on the ground or in the bomber). */
export function checks(fights) {
    return Object.fromEntries(["high", "dive", "dive-far"].map((k) => {
        const all = fights.filter((f) => f.arm === `silent+${k}`).flatMap((f) => f.fighters), back = all.filter((x) => x.backAt !== null).length, rel = all.filter((x) => x.releasedAt !== null);
        const bad = rel.filter((x) => GROUND.has(x.status) || (x.status === "collided" && x.collidedWith === "bomber")).length;
        return [k, { returners: back, released: rel.length, crashed: bad, dives: back > 0 && rel.length >= DIVE_SHARE * back, flies: rel.length > 0 && bad < CRASH_SHARE * rel.length }];
    }));
}

const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function reading(fights) {
    const per = DS.report(fights, ARMS), ck = checks(fights), H = per.high;
    for (const a of ARMS) per[a].medianMaxRunSpeed = median(fights.filter((f) => f.arm === a).flatMap((f) => f.fighters).map((x) => x.maxRunSpeed).filter((v) => v !== null));
    const ok = (k) => ck[k].dives && ck[k].flies && ck.high.dives;
    const r = (k) => (!ok(k) ? { fire: "VOID", hurts: "VOID", lives: "VOID" } : {
        fire: per[k].firedSecondAny >= H.firedSecondAny + BARS.fire ? "IT GETS TO FIRE" : "NOT SHOWN",
        hurts: per[k].fightsSecondHit >= H.fightsSecondHit + BARS.hurts ? "IT HURTS THE BOMBER" : "NOT SHOWN",
        lives: per[k].returnersToGunners <= H.returnersToGunners - BARS.lives ? "IT LIVES LONGER" : "NOT SHOWN" });
    return { per, void: DS.firstPass(fights, ARMS), checks: ck, dive: r("dive"), "dive-far": r("dive-far") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights), n = (v, d = 0) => (v === null || v === undefined ? "-" : v.toFixed(d));
        console.log(r.void.length ? `CHECK 1 FAILED -- THE ROUND IS VOID: ${r.void.join(", ")}` : "check 1, first pass: the same in the three arms on every seed (64 groups)");
        for (const [k, c] of Object.entries(r.checks)) console.log(`checks 2 and 3, ${k.toUpperCase()}: the dive happens ${c.dives ? "yes" : "NO"} (${c.released} released of ${c.returners}); the law flies ${c.flies ? "yes" : "NO"} (${c.crashed} on the ground or in the bomber)`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} (second-pass hit in ${p.fightsSecondHit}), ${p.hits} rounds hit (${p.secondHits} second pass) from ${p.fired} fired (${p.firedSecond} second pass), bomber down ${p.bomberDown}; to the gunners ${p.toGunners}, collided with a fighter ${p.collidedFighter}, with the bomber ${p.collidedBomber}, to the ground ${p.toGround}, flying ${p.flying}; released ${p.released}, came back ${p.returners}, fired on the second pass ${p.firedSecondAny}, returners lost to the gunners ${p.returnersToGunners}; second-pass losses ${p.secondLosses} (held ${p.lossesHeld}, released ${p.lossesReleased}), median ${n(p.medianLossRange)} m out and ${n(p.medianLossAbove)} m above; median run ${n(p.medianRunS, 1)} s; median top speed in the run ${n(p.medianMaxRunSpeed, 1)} m/s`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits (${f.secondHits} second pass), bomber ${f.bomberStatus}; ${f.fighters.map((x) => `${x.id} ${x.status}${x.killedAt !== null ? " at " + x.killedAt.toFixed(0) : ""} fired ${x.fired}/${x.firedSecond}${x.releasedAt !== null ? " released " + x.releasedAt.toFixed(0) : ""}`).join("; ")}`);
        for (const k of ["dive", "dive-far"]) { console.log(`READING 1 (guns in), ${k.toUpperCase()} against HIGH: ${r[k].fire}`); console.log(`READING 2 (the bomber), ${k.toUpperCase()} against HIGH: ${r[k].hurts}`); console.log(`READING 3 (survival), ${k.toUpperCase()} against HIGH: ${r[k].lives}`); }
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberGunDive: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberGunDive.mjs", registered: "docs/BOMBER-GUN-DIVE.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
