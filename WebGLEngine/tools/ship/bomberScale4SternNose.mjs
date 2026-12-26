// WebGLEngine/tools/ship/bomberScale4SternNose.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHERE THE SHARP JET'S GUN POINTS FROM ASTERN, A DIAGNOSTIC (registered first in docs/BOMBER-SCALE4-STERNNOSE.md, before this code). NO CHANGE TO THE FIGHT: the stern re-run's STERN and
// STERN SHARP (tools/ship/bomberScale4Direction.mjs armArena), seeds 4501-4532. On every tick of each jet's first attack where it and the bomber fly, it has rounds and it is within its own
// trigger range: tools/ship/bomberScale4Nose.mjs noseOf (relative miss, pitch and yaw error, would fire) and tools/ship/bomberScale4NoseDown.mjs splitOf (path, attitude), with the height above
// the bomber's centre, before the step. CHECK: the nose re-run's, tick by tick against craft.last.fire || held, 99% per arm.
// Writes brain/rig-results/bomber-scale4-sternnose.json unread; --read reads it once. The gate is tools/ship/bomberScale4SternNose-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as DIR from "./bomberScale4Direction.mjs";
import * as N1 from "./bomberScale4Nose.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";
import * as ND from "./bomberScale4NoseDown.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-sternnose.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 4501 + i));
export const ARMS = Object.freeze(["stern", "stern-sharp"]);
export const AGREE = N2.AGREE, LOW = -0.05;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);

export function flyArm(seed, arm) {
    const { arena } = DIR.armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), rec = new Map(jets.map((c) => [c.id, []]));
    let agree = 0, checked = 0;
    while (!arena.done) {
        const now = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || c.extra().attacks !== 1 || c.reattackMode() !== "attack") continue;
            const n = N1.noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide); if (!n) continue;
            const t = { fire: n.fire, rel: n.rel, pitch: n.pitchErr, yaw: n.yawErr, range: n.range, ...ND.splitOf(c.state, c.spec, n.pitchErr), dz: c.state.pos[2] - b.state.pos[2] };
            rec.get(c.id).push(t); now.push([c, t]);
        }
        A.stepArena(arena);
        for (const [c, t] of now) { checked++; if (!!(c.last && (c.last.fire || c.last.held)) === t.fire) agree++; }
    }
    return { seed, arm, bomberStatus: b.status, agree, checked, jets: jets.map((c) => { const ts = rec.get(c.id), k = (f) => ts.map((t) => r4(f(t)));
        return { id: c.id, status: c.status, ticks: ts.length, trig: ts.filter((t) => t.fire).length, minRel: ts.length ? r4(Math.min(...ts.map((t) => t.rel))) : null,
            pitch: k((t) => t.pitch), yaw: k((t) => t.yaw), path: k((t) => t.path), attitude: k((t) => t.attitude), dz: k((t) => t.dz), range: ts.map((t) => Math.round(t.range)) }; }) };
}

export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), js = F.flatMap((f) => f.jets), cat = (key) => js.flatMap((j) => j[key]);
        per[a] = { agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0), ticks: js.reduce((s, j) => s + j.ticks, 0), trig: js.reduce((s, j) => s + j.trig, 0),
            medAbsPitch: r4(median(cat("pitch").map(Math.abs))), medAbsYaw: r4(median(cat("yaw").map(Math.abs))), medPitch: r4(median(cat("pitch"))),
            medPath: r4(median(cat("path"))), medAttitude: r4(median(cat("attitude"))), medDz: r4(median(cat("dz"))), medRange: median(cat("range")),
            medMinRel: r4(median(js.filter((j) => j.minRel !== null).map((j) => j.minRel))) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), S = per.stern, X = per["stern-sharp"], ok = ARMS.every((a) => per[a].checked > 0 && per[a].agree >= AGREE * per[a].checked);
    const twice = (x, y) => x !== null && y !== null && x >= 2 * y;
    return { per, valid: ok,
        r1: !ok ? "VOID" : twice(X.medAbsPitch, S.medAbsPitch) && twice(X.medAbsPitch, X.medAbsYaw) ? "THE NOSE IS OFF IN PITCH" : "NOT SHOWN",
        r2: !ok ? "VOID" : twice(X.medAbsYaw, S.medAbsYaw) && twice(X.medAbsYaw, X.medAbsPitch) ? "THE NOSE IS OFF SIDEWAYS" : "NOT SHOWN",
        r3: !ok ? "VOID" : X.medPitch !== null && S.medPitch !== null && X.medPitch <= LOW && S.medPitch > LOW ? "THE NOSE POINTS LOW" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        console.log(`CHECK (tick by tick): ${r.valid}; READING 1 (pitch): ${r.r1}; READING 2 (yaw): ${r.r2}; READING 3 (low): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-sternnose", registered: "docs/BOMBER-SCALE4-STERNNOSE.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
