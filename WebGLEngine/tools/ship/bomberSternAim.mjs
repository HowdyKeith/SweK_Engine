// WebGLEngine/tools/ship/bomberSternAim.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE JET'S AIM ASTERN AT SCALE 2, A DIAGNOSTIC (registered first in docs/BOMBER-STERN-AIM.md, before this code). NO CHANGE TO THE FIGHT: tools/ship/bomberDefaultFights.mjs's plain fight (the jet
// default, the stern start, regular gunners, three fighters, 300 s) at scales 2 and 4; seeds 6001-6032. On every tick a jet and the bomber fly, the jet has rounds, is in its trigger range and closing,
// before the step: tools/ship/bomberScale4Nose.mjs noseOf (relative miss, pitch and yaw error, would fire) and the angular error sqrt(pitch^2 + yaw^2). CHECK: the nose re-run's, tick by tick
// against craft.last.fire || held, 99% per arm. Writes brain/rig-results/bomber-stern-aim.json unread; --read reads it once. The gate is tools/ship/bomberSternAim-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import * as N1 from "./bomberScale4Nose.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-stern-aim.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 6001 + i));
export const CONDS = Object.freeze({ "stern-s2": Object.freeze({ kind: "stern", scale: 2, gunners: "regular" }), "stern-s4": Object.freeze({ kind: "stern", scale: 4, gunners: "regular" }) });
export const ARMS = Object.freeze(Object.keys(CONDS));
export const AGREE = N2.AGREE;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);

/** One fight of the plain library under the stern aim recorder (2026-12-22: also tools/ship/bomberSternAimOld.mjs's, with jets lost added). */
export function flyCond(seed, cond) {
    const { arena } = DF.arenaOf(seed, cond), b = arena.crafts[0], jets = arena.crafts.slice(1), ticks = [];
    let agree = 0, checked = 0;
    while (!arena.done) {
        const now = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel) <= 0) continue;
            const n = N1.noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide); if (!n) continue;
            const t = { rel: r4(n.rel), pitch: r4(n.pitchErr), yaw: r4(n.yawErr), ang: r4(Math.hypot(n.pitchErr, n.yawErr)), range: Math.round(n.range), fire: n.fire }; ticks.push(t); now.push([c, t]);
        }
        A.stepArena(arena);
        for (const [c, t] of now) { checked++; if (!!(c.last && (c.last.fire || c.last.held)) === t.fire) agree++; }
    }
    return { seed, bomberStatus: b.status, lost: jets.filter((c) => c.status === "destroyed").length, agree, checked, ticks };
}
export const flyArm = (seed, arm) => ({ ...flyCond(seed, CONDS[arm]), arm });
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), T = F.flatMap((f) => f.ticks), m = (k) => r4(median(T.map(k)));
        per[a] = { shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0), ticks: T.length, trig: T.filter((t) => t.fire).length,
            medAng: m((t) => t.ang), medRel: m((t) => t.rel), medAbsPitch: m((t) => Math.abs(t.pitch)), medAbsYaw: m((t) => Math.abs(t.yaw)), medRange: median(T.map((t) => t.range)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), S2 = per["stern-s2"], S4 = per["stern-s4"], valid = ARMS.every((a) => per[a].checked > 0 && per[a].agree >= AGREE * per[a].checked);
    const both = S2.medAng !== null && S4.medAng !== null && S4.medAng > 0;
    return { per, valid, r1: !valid ? "VOID" : both && S2.medAng >= 0.8 * S4.medAng && S2.medAng <= 1.25 * S4.medAng && S2.medRel >= 1.5 * S4.medRel ? "THE PARTS ARE TOO SMALL" : "NOT SHOWN",
        r2: !valid ? "VOID" : both && S2.medAng >= 1.5 * S4.medAng ? "THE AIM IS WORSE" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-stern-aim", registered: "docs/BOMBER-STERN-AIM.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
