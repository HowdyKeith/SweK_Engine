// WebGLEngine/tools/ship/bomberScale4SternLoss.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE SHARP JETS ARE LOST ASTERN, A DIAGNOSTIC (registered first in docs/BOMBER-SCALE4-STERNLOSS.md, before this code). NO CHANGE TO THE FIGHT: the stern re-run's STERN and STERN SHARP
// (tools/ship/bomberScale4Direction.mjs armArena), seeds 4401-4432. THE GUNNERS' REACH, read off the arena when this was written: brain/bomberFight.mjs builds every seat's gunner as
// handGunner({ seed, ...GUNNERS.regular }), and `regular` names no maxRange, so it is handGunner's default, 450 m from the body's centre (not scaled with the bomber). On every tick of each jet's
// first attack where it and the bomber fly and it is within 450 m, before the step: the range, the height above the bomber's centre, and the bearing rate seen from the bomber's centre
// (|r x v_rel| / r^2). Per jet: seconds in reach, whether and when destroyed.
// Writes brain/rig-results/bomber-scale4-sternloss.json unread; --read reads it once. The gate is tools/ship/bomberScale4SternLoss-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as DIR from "./bomberScale4Direction.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-sternloss.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 4401 + i));
export const ARMS = Object.freeze(["stern", "stern-sharp"]);
export const REACH_M = 450, AGREE = 0.95;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);

/** The jet against the bomber: range, height above its centre, and the line of sight's angular rate seen from it (rad/s). */
export function relateOf(p, v, q, qv) {
    const r = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], w = [v[0] - qv[0], v[1] - qv[1], v[2] - qv[2]], R2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
    const c = [r[1] * w[2] - r[2] * w[1], r[2] * w[0] - r[0] * w[2], r[0] * w[1] - r[1] * w[0]];
    return { range: Math.sqrt(R2), dz: r[2], rate: R2 > 1e-9 ? Math.hypot(...c) / R2 : 0 };
}

export function flyArm(seed, arm) {
    const { arena } = DIR.armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), rec = new Map(jets.map((c) => [c.id, { ticks: [], firstAt: null }]));
    while (!arena.done) {
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || c.extra().attacks !== 1 || c.reattackMode() !== "attack") continue;
            const g = relateOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel); if (g.range > REACH_M) continue;
            const R = rec.get(c.id); if (R.firstAt === null) R.firstAt = arena.t; R.ticks.push(g);
        }
        A.stepArena(arena);
    }
    return { seed, arm, bomberStatus: b.status, jets: jets.map((c) => { const R = rec.get(c.id);
        return { id: c.id, status: c.status, killedAt: c.killedAt ?? null, firstAt: R.firstAt, inReach: R.ticks.length, secs: r4(R.ticks.length * A.DT),
            dz: R.ticks.map((t) => r4(t.dz)), rate: R.ticks.map((t) => r4(t.rate)), range: R.ticks.map((t) => Math.round(t.range)) }; }) };
}

export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const js = fights.filter((f) => f.arm === a).flatMap((f) => f.jets), lost = js.filter((j) => j.status === "destroyed");
        per[a] = { jets: js.length, lost: lost.length, lostSeen: lost.filter((j) => j.inReach > 0).length,
            medSecs: r4(median(js.map((j) => j.secs))), medAbsDz: r4(median(js.flatMap((j) => j.dz.map(Math.abs)))), medDz: r4(median(js.flatMap((j) => j.dz))),
            medRate: r4(median(js.flatMap((j) => j.rate))), medRange: median(js.flatMap((j) => j.range)),
            medToLoss: r4(median(lost.filter((j) => j.firstAt !== null && j.killedAt !== null).map((j) => j.killedAt - j.firstAt))) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), S = per.stern, X = per["stern-sharp"], ok = ARMS.every((a) => per[a].lostSeen >= AGREE * per[a].lost);
    return { per, valid: ok, r1: !ok ? "VOID" : X.medSecs !== null && S.medSecs !== null && X.medSecs >= 1.5 * S.medSecs ? "IT STAYS LONGER" : "NOT SHOWN",
        r2: !ok ? "VOID" : X.medAbsDz !== null && S.medAbsDz !== null && X.medAbsDz <= 0.5 * S.medAbsDz ? "IT SITS IN LINE" : "NOT SHOWN",
        r3: !ok ? "VOID" : X.medRate !== null && S.medRate !== null && X.medRate <= 0.5 * S.medRate ? "IT HOLDS STILL" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        console.log(`CHECK (lost jets seen in reach): ${r.valid}; READING 1 (time): ${r.r1}; READING 2 (height): ${r.r2}; READING 3 (steadiness): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-sternloss", registered: "docs/BOMBER-SCALE4-STERNLOSS.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
