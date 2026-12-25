// WebGLEngine/tools/ship/bomberSternPitch.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT THE SCALE-2 STERN PITCH ERROR IS, A DIAGNOSTIC (registered first in docs/BOMBER-STERN-PITCH.md, before this code). NO CHANGE TO THE FIGHT: tools/ship/bomberDefaultFights.mjs's plain fight (the
// default jet, the stern start, regular gunners, three fighters, 300 s) at scales 2 and 4; seeds 6201-6232. On every tick a jet and the bomber fly, the jet has rounds, is in its trigger range and
// closing, before the step: noseOf's signed pitch error, would-fire, and the range (per jet, with the tick time, for tools/ship/bomberScale4SternSwing.mjs crossingsOf). CHECK: the nose re-run's,
// 99% per arm. Writes brain/rig-results/bomber-stern-pitch.json unread; --read reads it once. The gate is tools/ship/bomberSternPitch-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import * as N1 from "./bomberScale4Nose.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";
import * as SW from "./bomberScale4SternSwing.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-stern-pitch.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 6201 + i));
export const CONDS = Object.freeze({ "stern-s2": Object.freeze({ kind: "stern", scale: 2, gunners: "regular" }), "stern-s4": Object.freeze({ kind: "stern", scale: 4, gunners: "regular" }) });
export const ARMS = Object.freeze(Object.keys(CONDS));
export const NEAR_M = 300, FAR_M = 450, AGREE = N2.AGREE;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);

export function flyArm(seed, arm) {
    const { arena } = DF.arenaOf(seed, CONDS[arm]), b = arena.crafts[0], jets = arena.crafts.slice(1), rec = new Map(jets.map((c) => [c.id, []]));
    let agree = 0, checked = 0;
    while (!arena.done) {
        const now = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel) <= 0) continue;
            const n = N1.noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide); if (!n) continue;
            const t = { t: arena.t, p: r4(n.pitchErr), range: Math.round(n.range), fire: n.fire }; rec.get(c.id).push(t); now.push([c, t]);
        }
        A.stepArena(arena);
        for (const [c, t] of now) { checked++; if (!!(c.last && (c.last.fire || c.last.held)) === t.fire) agree++; }
    }
    return { seed, arm, bomberStatus: b.status, agree, checked, jets: jets.map((c) => { const ts = rec.get(c.id), x = SW.crossingsOf(ts); return { id: c.id, rate: x.rate === null ? null : r4(x.rate), ticks: ts.map(({ p, range, fire }) => ({ p, range, fire })) }; }) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), js = F.flatMap((f) => f.jets), T = js.flatMap((j) => j.ticks), abs = (ts) => r4(median(ts.map((t) => Math.abs(t.p))));
        per[a] = { shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0), ticks: T.length, trig: T.filter((t) => t.fire).length,
            medRate: r4(median(js.filter((j) => j.rate !== null).map((j) => j.rate))), medSigned: r4(median(T.map((t) => t.p))), medAbs: abs(T),
            nearAbs: abs(T.filter((t) => t.range <= NEAR_M)), farAbs: abs(T.filter((t) => t.range >= FAR_M)), medRange: median(T.map((t) => t.range)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), S2 = per["stern-s2"], S4 = per["stern-s4"], valid = ARMS.every((a) => per[a].checked > 0 && per[a].agree >= AGREE * per[a].checked);
    const share = S2.medAbs ? Math.abs(S2.medSigned) / S2.medAbs : null;
    return { per, valid, side: S2.medSigned === null ? null : S2.medSigned < 0 ? "low" : "high",
        r1: !valid ? "VOID" : S2.medRate !== null && S4.medRate !== null && S2.medRate >= 2 * S4.medRate && S2.medRate > 0.2 && share !== null && share <= 0.3 ? "THE NOSE SWINGS" : "NOT SHOWN",
        r2: !valid ? "VOID" : share !== null && share >= 0.7 ? "THE NOSE SITS OFF THE AIM" : "NOT SHOWN",
        r3: !valid ? "VOID" : S2.nearAbs !== null && S2.farAbs !== null && S2.nearAbs >= 2 * S2.farAbs ? "IT IS WORST CLOSE IN" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-stern-pitch", registered: "docs/BOMBER-STERN-PITCH.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
