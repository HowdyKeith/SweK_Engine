// WebGLEngine/tools/ship/bomberBeamClosing.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE SCALE-2 BEAM JETS CLOSE SO FAST, A DIAGNOSTIC (registered first in docs/BOMBER-BEAM-CLOSING.md, before this code). NO CHANGE TO THE FIGHT: tools/ship/bomberDefaultFights.mjs's plain fight with the beam
// start, the jet default (pitch-level-floor), regular gunners, three fighters, 300 s, at scales 2 and 3; seeds 6801-6832. On every tick a jet and the bomber fly and the jet is inside 650 m, before the step: the
// jet's speed, its and the bomber's velocity along the line of sight (jet -> bomber), the angle between the jet's velocity and that line, and the closing speed (bomberScale4Nose2 closingOf); after the step the
// airspeed the arena asked (craft.last.target.airspeed). CHECK: jet along - bomber along = closing to 1e-6 m/s on 99% of ticks. Writes brain/rig-results/bomber-beam-closing.json unread; --read reads it once.
// The gate is tools/ship/bomberBeamClosing-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-beam-closing.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 6801 + i));
export const CONDS = Object.freeze({ "beam-s2": Object.freeze({ kind: "beam", scale: 2 }), "beam-s3": Object.freeze({ kind: "beam", scale: 3 }) });
export const ARMS = Object.freeze(Object.keys(CONDS));
export const JET = BF.DEFAULT_JET, RANGE_M = 650, SPLIT_TOL = 1e-6, FLOOR_TOL = 0.01, AGREE = 0.99;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r3 = (x) => (x === null ? null : Math.round(x * 1000) / 1000);

/** The closing speed split along the line of sight from `me` to `foe`: { jetAlong, foeAlong, angle (rad, the jet's velocity off that line), speed, closing (jetAlong - foeAlong) }. */
export function splitOf(mePos, meVel, foePos, foeVel) {
    const d = [foePos[0] - mePos[0], foePos[1] - mePos[1], foePos[2] - mePos[2]], r = Math.hypot(...d), u = d.map((x) => x / r), speed = Math.hypot(...meVel);
    const jetAlong = meVel[0] * u[0] + meVel[1] * u[1] + meVel[2] * u[2], foeAlong = foeVel[0] * u[0] + foeVel[1] * u[1] + foeVel[2] * u[2];
    return { jetAlong, foeAlong, speed, angle: Math.acos(Math.max(-1, Math.min(1, jetAlong / speed))), closing: jetAlong - foeAlong };
}
export function armArena(seed, arm) { const C = CONDS[arm]; if (!C) throw new Error(`bomberBeamClosing: no arm ${arm}`); return DF.arenaOf(seed, { kind: C.kind, scale: C.scale, gunners: "regular", jet: JET }); }
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), floor = jets[0].guide.speedLimits[0], ticks = [];
    let agree = 0;
    while (!arena.done) {
        const pre = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne") continue;
            const range = Math.hypot(b.state.pos[0] - c.state.pos[0], b.state.pos[1] - c.state.pos[1], b.state.pos[2] - c.state.pos[2]); if (range > RANGE_M) continue;
            const s = splitOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel), closing = N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel);
            if (Math.abs(s.closing - closing) <= SPLIT_TOL) agree++;
            pre.push([c, { speed: r3(s.speed), jetAlong: r3(s.jetAlong), foeAlong: r3(s.foeAlong), angle: r3(s.angle), closing: r3(closing) }]);
        }
        A.stepArena(arena);
        for (const [c, t] of pre) { t.asked = c.last && c.last.target ? r3(c.last.target.airspeed) : null; ticks.push(t); }
    }
    return { seed, arm, floor, bomberStatus: b.status, agree, checked: ticks.length, jets: jets.map((c) => c.status), ticks };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), T = F.flatMap((f) => f.ticks.map((t) => ({ ...t, floor: f.floor }))), med = (k) => r3(median(T.map((t) => t[k]).filter((x) => x !== null)));
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0), ticks: T.length,
            medSpeed: med("speed"), medAsked: med("asked"), medOver: r3(median(T.filter((t) => t.asked !== null).map((t) => t.speed - t.asked))), floorShare: T.length ? r3(T.filter((t) => t.asked !== null && Math.abs(t.asked - t.floor) <= FLOOR_TOL).length / T.length) : null,
            medAngle: med("angle"), medJetAlong: med("jetAlong"), medFoeAlong: med("foeAlong"), medClosing: med("closing") };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), S2 = per["beam-s2"], S3 = per["beam-s3"], valid = ARMS.every((a) => per[a].fights === SEEDS.length && per[a].checked > 0 && per[a].agree >= AGREE * per[a].checked);
    const nn = (...v) => v.every((x) => x !== null);
    return { per, valid,
        r1: !valid ? "VOID" : nn(S2.medOver) && S2.medOver >= 15 ? "THEY FLY FASTER THAN ASKED" : "NOT SHOWN",
        r2: !valid ? "VOID" : nn(S2.medAngle, S3.medAngle) && S2.medAngle <= 0.3 && S2.medAngle <= 0.5 * S3.medAngle ? "THEY FLY STRAIGHT AT IT" : "NOT SHOWN",
        r3: !valid ? "VOID" : nn(S2.floorShare) && S2.floorShare >= 0.8 ? "THE SPEED FLOOR IS ALL IT ASKS" : "NOT SHOWN",
        r4: !valid ? "VOID" : nn(S2.medJetAlong, S3.medJetAlong, S2.medFoeAlong, S3.medFoeAlong) && Math.abs(S2.medJetAlong - S3.medJetAlong) >= 3 * Math.abs(S2.medFoeAlong - S3.medFoeAlong) ? "IT IS THE JET'S LINE, NOT THE BOMBER'S" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-beam-closing", registered: "docs/BOMBER-BEAM-CLOSING.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
