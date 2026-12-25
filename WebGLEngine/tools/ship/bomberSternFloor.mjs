// WebGLEngine/tools/ship/bomberSternFloor.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHETHER THE GUIDE'S ALTITUDE FLOOR HOLDS THE NOSE UP AT SCALE 2 (registered first in docs/BOMBER-STERN-FLOOR.md, before this code). tools/ship/bomberDefaultFights.mjs's plain fight at scale 2 (the default jet,
// the stern start, regular gunners, three fighters, 300 s); BASE as it is, FLOOR with every jet's guide minAltitude 250 instead of 500 and nothing else; seeds 6301-6332. On the pitch round's ticks (a jet and the
// bomber fly, the jet has rounds, is in its trigger range and closing; before the step): noseOf's signed pitch error, would-fire, the range, and whether the floor holds the ask (pursuit, asked again with no floor, is
// not breaking off and its altitude is below that jet's minAltitude). Per fight the bomber's status and each jet's end status. CHECK: the pitch round's, 99% per arm. Writes brain/rig-results/bomber-stern-floor.json
// unread; --read reads it once. The gate is tools/ship/bomberSternFloor-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import * as N1 from "./bomberScale4Nose.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-stern-floor.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 6301 + i));
export const COND = Object.freeze({ kind: "stern", scale: 2, gunners: "regular" });
export const ARMS = Object.freeze(["base", "floor"]);
export const FLOOR_M = 250, NEAR_M = 300, FAR_M = 450, AGREE = N2.AGREE;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);

/** The arm's arena: the plain fight, and for FLOOR each jet's guide with minAltitude FLOOR_M. */
export function armArena(seed, arm) {
    const b = DF.arenaOf(seed, COND);
    if (arm === "floor") for (const c of b.arena.crafts.slice(1)) c.guide = Object.freeze({ ...c.guide, minAltitude: FLOOR_M });
    return b;
}
/** Whether the floor holds the guide's altitude ask: pursuit asked with no floor is not breaking off and asks for less than the jet's own minAltitude. */
export function floorHolds(me, foe, spec, guide) {
    const u = D.pursuit(me, foe, spec, { ...guide, minAltitude: -Infinity });
    return !u.breaking && u.target.altitude < guide.minAltitude;
}
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), ticks = [];
    let agree = 0, checked = 0;
    while (!arena.done) {
        const now = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel) <= 0) continue;
            const n = N1.noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide); if (!n) continue;
            const t = { p: r4(n.pitchErr), range: Math.round(n.range), fire: n.fire, floor: floorHolds(c.state, b.state, c.spec, c.guide) }; ticks.push(t); now.push([c, t]);
        }
        A.stepArena(arena);
        for (const [c, t] of now) { checked++; if (!!(c.last && (c.last.fire || c.last.held)) === t.fire) agree++; }
    }
    return { seed, arm, bomberStatus: b.status, agree, checked, jets: jets.map((c) => c.status), ticks };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), T = F.flatMap((f) => f.ticks), J = F.flatMap((f) => f.jets), abs = (ts) => r4(median(ts.map((t) => Math.abs(t.p)))), lostBy = {};
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0), ticks: T.length,
            floorShare: T.length ? r4(T.filter((t) => t.floor).length / T.length) : null, trig: T.filter((t) => t.fire).length, medSigned: r4(median(T.map((t) => t.p))), medAbs: abs(T),
            nearAbs: abs(T.filter((t) => t.range <= NEAR_M)), farAbs: abs(T.filter((t) => t.range >= FAR_M)), medRange: median(T.map((t) => t.range)), jetsLost: J.filter((s) => s !== "airborne").length, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), B = per.base, L = per.floor, valid = ARMS.every((a) => per[a].checked > 0 && per[a].agree >= AGREE * per[a].checked);
    return { per, valid,
        r1: !valid ? "VOID" : B.floorShare !== null && B.floorShare >= 0.5 ? "THE FLOOR HOLDS THE ASK" : "NOT SHOWN",
        r2: !valid ? "VOID" : B.medSigned !== null && L.medSigned !== null && B.medSigned > 0 && L.medSigned <= 0.5 * B.medSigned ? "THE NOSE COMES DOWN" : "NOT SHOWN",
        r3: !valid ? "VOID" : L.shotDown >= B.shotDown + 4 ? "MORE BOMBERS GO DOWN" : "NOT SHOWN",
        r4: !valid ? "VOID" : L.jetsLost >= B.jetsLost + 5 ? "THE LOWER FLOOR COSTS JETS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-stern-floor", registered: "docs/BOMBER-STERN-FLOOR.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
