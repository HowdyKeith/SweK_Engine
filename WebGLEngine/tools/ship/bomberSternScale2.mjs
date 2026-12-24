// WebGLEngine/tools/ship/bomberSternScale2.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE JET FAILS ASTERN AT SCALE 2, A DIAGNOSTIC (registered first in docs/BOMBER-STERN-SCALE2.md, before this code). NO CHANGE TO THE FIGHT: tools/ship/bomberDefaultFights.mjs's plain fight
// (the jet default, the stern start, regular gunners, three fighters, 300 s) at scales 2 and 4; seeds 5901-5932. On every tick a jet and the bomber fly and the jet is within 450 m of the bomber's
// centre (the gunners' reach, handGunner's default), before the step: its closing speed; after the step, whether the arena's trigger fired for it (craft.last.fire). CHECK: 95% of the jets lost to
// the gunners seen within 450 m. Writes brain/rig-results/bomber-stern-scale2.json unread; --read reads it once. The gate is tools/ship/bomberSternScale2-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-stern-scale2.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 5901 + i));
export const CONDS = Object.freeze({ "stern-s2": Object.freeze({ kind: "stern", scale: 2, gunners: "regular" }), "stern-s4": Object.freeze({ kind: "stern", scale: 4, gunners: "regular" }) });
export const ARMS = Object.freeze(Object.keys(CONDS));
export const REACH_M = 450, AGREE = 0.95;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r2 = (x) => (x === null ? null : Math.round(x * 100) / 100);

export function flyArm(seed, arm) {
    const { arena } = DF.arenaOf(seed, CONDS[arm]), b = arena.crafts[0], jets = arena.crafts.slice(1), rec = new Map(jets.map((c) => [c.id, { ticks: 0, trig: 0, closing: [], trigRange: [] }]));
    let downAt = null;
    while (!arena.done) {
        const now = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne") continue;
            const d = [c.state.pos[0] - b.state.pos[0], c.state.pos[1] - b.state.pos[1], c.state.pos[2] - b.state.pos[2]], r = Math.hypot(...d);
            if (r > REACH_M) continue;
            const R = rec.get(c.id); R.ticks++; R.closing.push(r2(N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel))); now.push([c, R, r]);
        }
        A.stepArena(arena); if (downAt === null && b.status !== "airborne") downAt = arena.t;
        for (const [c, R, r] of now) if (c.last && c.last.fire) { R.trig++; R.trigRange.push(Math.round(r)); }
    }
    return { seed, arm, bomberStatus: b.status, downAt, jets: jets.map((c) => { const R = rec.get(c.id); return { id: c.id, status: c.status, secs: r2(R.ticks * A.DT), trig: R.trig, closing: R.closing, trigRange: R.trigRange }; }) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), js = F.flatMap((f) => f.jets), lost = js.filter((j) => j.status === "destroyed"), inSecs = js.reduce((s, j) => s + j.secs, 0);
        per[a] = { shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, lost: lost.length, lostSeen: lost.filter((j) => j.secs > 0).length, medSecs: median(js.map((j) => j.secs)),
            medClosing: median(js.flatMap((j) => j.closing)), trigPerSec: inSecs > 0 ? r2(js.reduce((s, j) => s + j.trig, 0) / inSecs) : null, medTrigRange: median(js.flatMap((j) => j.trigRange)),
            medDownAt: r2(median(F.filter((f) => f.downAt !== null).map((f) => f.downAt))) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), S2 = per["stern-s2"], S4 = per["stern-s4"], valid = ARMS.every((a) => per[a].lostSeen >= AGREE * per[a].lost);
    const ok = (x, y, f) => x !== null && y !== null && f(x, y);
    return { per, valid, r1: !valid ? "VOID" : ok(S2.medSecs, S4.medSecs, (x, y) => x >= 2 * y) ? "IT STAYS LONGER UNDER THE GUNS" : "NOT SHOWN",
        r2: !valid ? "VOID" : ok(S2.medClosing, S4.medClosing, (x, y) => x <= 0.5 * y) ? "IT CLOSES TOO SLOWLY" : "NOT SHOWN",
        r3: !valid ? "VOID" : ok(S2.trigPerSec, S4.trigPerSec, (x, y) => x <= 0.5 * y) ? "IT FIRES LESS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-stern-scale2", registered: "docs/BOMBER-STERN-SCALE2.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
