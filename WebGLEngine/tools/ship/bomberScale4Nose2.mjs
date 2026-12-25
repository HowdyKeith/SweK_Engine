// WebGLEngine/tools/ship/bomberScale4Nose2.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE SHARP FIRST PASS DOES NOT FIRE, THE RE-RUN (registered first in docs/BOMBER-SCALE4-NOSE2.md, before this code; the first run, tools/ship/bomberScale4Nose.mjs, was VOID). NO CHANGE TO
// THE FIGHT: the sharp round's BASE and SHARP arenas, seeds 3601-3632. The recorder is the first run's noseOf, imported unchanged, on every tick of each jet's first attack in its own trigger range.
// CHECK: after each step, the arena's own trigger decision for that jet (craft.last.fire || craft.last.held) equals the recorder's on at least 99% of the recorded ticks in each arm. READINGS over
// the WINDOW: recorded ticks within 350 m and closing.
// Writes brain/rig-results/bomber-scale4-nose2.json unread; --read reads it once. The gate is tools/ship/bomberScale4Nose2-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as N1 from "./bomberScale4Nose.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-nose2.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 3601 + i));
export const ARMS = N1.ARMS, WINDOW_M = 350, AGREE = 0.99;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);
/** Closing speed of p,v on q,qv (positive = the range is shrinking). */
export const closingOf = (p, v, q, qv) => { const d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], r = Math.hypot(...d); return r > 1e-9 ? -((v[0] - qv[0]) * d[0] + (v[1] - qv[1]) * d[1] + (v[2] - qv[2]) * d[2]) / r : 0; };

export function flyArm(seed, arm) {
    const { arena } = SH.armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), rec = new Map(jets.map((c) => [c.id, []]));
    let agree = 0, checked = 0;
    while (!arena.done) {
        const now = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || c.extra().attacks !== 1 || c.reattackMode() !== "attack") continue;
            const n = N1.noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide); if (!n) continue;
            const t = { ...n, closing: closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel) > 0 }; rec.get(c.id).push(t); now.push([c, t]);
        }
        A.stepArena(arena);
        for (const [c, t] of now) { checked++; if (!!(c.last && (c.last.fire || c.last.held)) === t.fire) agree++; }
    }
    const pick = (ts, f) => ts.map((t) => r4(f(t)));
    return { seed, arm, bomberStatus: b.status, agree, checked, jets: jets.map((c) => { const all = rec.get(c.id), win = all.filter((t) => t.range <= WINDOW_M && t.closing), mn = win.reduce((x, t) => (!x || t.rel < x.rel ? t : x), null);
        return { id: c.id, ticks: all.length, winTicks: win.length, winTrig: win.filter((t) => t.fire).length, fired0: c.extra().firedPerAttack[0], minRel: mn && r4(mn.rel),
            win: { absPitch: pick(win, (t) => Math.abs(t.pitchErr)), absYaw: pick(win, (t) => Math.abs(t.yawErr)), pitch: pick(win, (t) => t.pitchErr), yaw: pick(win, (t) => t.yawErr) },
            all: { absPitch: pick(all, (t) => Math.abs(t.pitchErr)), absYaw: pick(all, (t) => Math.abs(t.yawErr)) } }; }) };
}

export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), js = F.flatMap((f) => f.jets), cat = (k, w) => js.flatMap((j) => j[w][k]);
        per[a] = { attacks: js.length, inWindow: js.filter((j) => j.winTicks > 0).length, agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0),
            winTicks: js.reduce((s, j) => s + j.winTicks, 0), winTrig: js.reduce((s, j) => s + j.winTrig, 0),
            medAbsPitch: r4(median(cat("absPitch", "win"))), medAbsYaw: r4(median(cat("absYaw", "win"))), medPitch: r4(median(cat("pitch", "win"))), medYaw: r4(median(cat("yaw", "win"))),
            allAbsPitch: r4(median(cat("absPitch", "all"))), allAbsYaw: r4(median(cat("absYaw", "all"))), medMinRel: r4(median(js.filter((j) => j.minRel !== null).map((j) => j.minRel))) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), B = per.base, S = per.sharp, ok = ARMS.every((a) => per[a].checked > 0 && per[a].agree >= AGREE * per[a].checked);
    const twice = (x, y) => x !== null && y !== null && x >= 2 * y;
    return { per, valid: ok, r1: !ok ? "VOID" : S.inWindow < B.inWindow / 2 ? "IT NEVER GETS IN RANGE" : "NOT SHOWN",
        r2: !ok ? "VOID" : twice(S.medAbsPitch, B.medAbsPitch) && twice(S.medAbsPitch, S.medAbsYaw) ? "THE NOSE IS OFF IN PITCH" : "NOT SHOWN",
        r3: !ok ? "VOID" : twice(S.medAbsYaw, B.medAbsYaw) && twice(S.medAbsYaw, S.medAbsPitch) ? "THE NOSE IS OFF SIDEWAYS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        console.log(`CHECK (tick by tick): ${r.valid}; READING 1 (range): ${r.r1}; READING 2 (pitch): ${r.r2}; READING 3 (yaw): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-nose2", registered: "docs/BOMBER-SCALE4-NOSE2.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
