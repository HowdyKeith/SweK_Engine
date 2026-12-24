// WebGLEngine/tools/ship/bomberBeamCourse.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT THE SCALE-2 BEAM JETS DO BEFORE THEY DIE, A DIAGNOSTIC (registered first in docs/BOMBER-BEAM-COURSE.md, before this code). NO CHANGE TO THE FIGHT: tools/ship/bomberDefaultFights.mjs's plain fight with the
// beam start, the jet default (pitch-level-floor), regular gunners, three fighters, 300 s, at scales 2 and 3; seeds 6701-6732. Per jet, before each step while it and the bomber fly: the range, the closing speed,
// whether its guide breaks off (pursuit's `breaking`), and inside the trigger's 650 m with rounds noseOf's miss (rel) and would-fire. Derived: the first time within 650 m and the passes (the range, having fallen
// below 300 m, turning from falling to rising). CHECK: the stern rounds', 99% per arm. Writes brain/rig-results/bomber-beam-course.json unread; --read reads it once. The gate is tools/ship/bomberBeamCourse-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import * as N1 from "./bomberScale4Nose.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-beam-course.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 6701 + i));
export const CONDS = Object.freeze({ "beam-s2": Object.freeze({ kind: "beam", scale: 2 }), "beam-s3": Object.freeze({ kind: "beam", scale: 3 }) });
export const ARMS = Object.freeze(Object.keys(CONDS));
export const JET = BF.DEFAULT_JET, TRIGGER_M = 650, PASS_M = 300, AGREE = N2.AGREE;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r2 = (x) => (x === null ? null : Math.round(x * 100) / 100);

/** Passes in a run of ranges taken one tick apart: each local minimum below `below` (falling, then rising). Flat ticks keep the direction they had. */
export function passesOf(ranges, below = PASS_M) {
    let n = 0, dir = 0;
    for (let i = 1; i < ranges.length; i++) {
        const d = ranges[i] - ranges[i - 1]; if (d === 0) continue;
        if (dir < 0 && d > 0 && ranges[i - 1] < below) n++;
        dir = d > 0 ? 1 : -1;
    }
    return n;
}
export function armArena(seed, arm) { const C = CONDS[arm]; if (!C) throw new Error(`bomberBeamCourse: no arm ${arm}`); return DF.arenaOf(seed, { kind: C.kind, scale: C.scale, gunners: "regular", jet: JET }); }
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1);
    const R = new Map(jets.map((c) => [c.id, { ranges: [], firstIn: null, closing: [], rel: [], breakIn: 0, inTicks: 0, trig: 0, death: null }]));
    let agree = 0, checked = 0;
    while (!arena.done) {
        const pre = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne") continue;
            const r = R.get(c.id), los = [b.state.pos[0] - c.state.pos[0], b.state.pos[1] - c.state.pos[1], b.state.pos[2] - c.state.pos[2]], range = Math.hypot(...los);
            const closing = N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel);
            r.ranges.push(Math.round(range * 10) / 10);
            if (range <= TRIGGER_M) {
                if (r.firstIn === null) r.firstIn = r2(arena.t);
                r.inTicks++; r.closing.push(Math.round(closing * 10) / 10); if (D.pursuit(c.state, b.state, c.spec, c.guide).breaking) r.breakIn++;
                const n = N1.noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide);
                if (n) { r.rel.push(Math.round(n.rel * 100) / 100); if (n.fire) r.trig++; pre.push([c, n.fire]); }
            }
        }
        A.stepArena(arena);
        for (const [c, fire] of pre) { checked++; if (!!(c.last && (c.last.fire || c.last.held)) === fire) agree++; }
        for (const c of jets) { const r = R.get(c.id); if (c.status === "destroyed" && r.death === null) r.death = r2(arena.t); }
    }
    return { seed, arm, bomberStatus: b.status, agree, checked, jets: jets.map((c) => { const { ranges, ...r } = R.get(c.id); return { id: c.id, status: c.status, passes: passesOf(ranges), ...r }; }) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets), inT = J.reduce((s, j) => s + j.inTicks, 0), dead = J.filter((j) => j.death !== null && j.firstIn !== null);
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, jetsLost: J.filter((j) => j.status !== "airborne").length, agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0),
            medFirstIn: median(J.filter((j) => j.firstIn !== null).map((j) => j.firstIn)), neverIn: J.filter((j) => j.firstIn === null).length, medPasses: median(J.map((j) => j.passes)),
            medClosing: median(J.flatMap((j) => j.closing)), medRel: r2(median(J.flatMap((j) => j.rel))), breakShare: inT ? r2(J.reduce((s, j) => s + j.breakIn, 0) / inT) : null, trig: J.reduce((s, j) => s + j.trig, 0),
            medInToDeath: r2(median(dead.map((j) => j.death - j.firstIn))) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), S2 = per["beam-s2"], S3 = per["beam-s3"], valid = ARMS.every((a) => per[a].fights === SEEDS.length && per[a].checked > 0 && per[a].agree >= AGREE * per[a].checked);
    const nn = (...v) => v.every((x) => x !== null);
    return { per, valid,
        r1: !valid ? "VOID" : nn(S2.medFirstIn, S3.medFirstIn) && S2.medFirstIn > 60 && S2.medFirstIn >= 2 * S3.medFirstIn ? "THEY ARE LATE INTO RANGE" : "NOT SHOWN",
        r2: !valid ? "VOID" : nn(S2.medClosing, S3.medClosing) && S2.medClosing >= 40 && S2.medClosing >= 1.5 * S3.medClosing ? "THEY CLOSE TOO FAST TO SHOOT" : "NOT SHOWN",
        r3: !valid ? "VOID" : nn(S2.medPasses, S3.medPasses) && S2.medPasses >= 3 && S2.medPasses >= 2 * S3.medPasses ? "THEY MAKE PASS AFTER PASS" : "NOT SHOWN",
        r4: !valid ? "VOID" : nn(S2.medRel, S3.medRel) && S2.medRel >= 2 * S3.medRel ? "THE GUN LINE IS NEVER ON" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-beam-course", registered: "docs/BOMBER-BEAM-COURSE.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
