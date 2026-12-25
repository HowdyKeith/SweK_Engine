// WebGLEngine/tools/ship/bomberLineupBeam.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE PAGE'S LINE-UP BEAM JETS NEVER SCORE, A DIAGNOSTIC (registered first in docs/BOMBER-LINEUP-BEAM.md, before this code). NO CHANGE TO THE FIGHT: the beam start at scale 2 as it is, regular gunners,
// three fighters, the jet default, 300 s; PAGE (bomber.html's line-up, built as tools/ship/bomberRadiusPage.mjs builds it) and PLAIN (built as tools/ship/bomberRadiusSweep.mjs builds it), each at radius factors
// 1.15 (read) and 1.0 (reported); seeds 7801-7832. Per jet the rounds fired, the enemy hits it lands on the bomber, the time inside 650 m of the flying bomber, and the time it dies; per fight the bomber's end;
// the height round's unflyable-arm rule. Writes brain/rig-results/bomber-lineup-beam.json unread; --read reads it once. The gate is tools/ship/bomberLineupBeam-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as RP from "./bomberRadiusPage.mjs";
import * as RS from "./bomberRadiusSweep.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-lineup-beam.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 7801 + i));
export const ARM_SPECS = Object.freeze({ "page-1.15": Object.freeze({ from: "page", arm: "page-beam-1.15" }), "plain-1.15": Object.freeze({ from: "plain", arm: "beam-1.15" }),
    "page-1": Object.freeze({ from: "page", arm: "page-beam-1" }), "plain-1": Object.freeze({ from: "plain", arm: "beam-1" }) });
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const RANGE_M = 650, UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]), DEAD = Object.freeze(["destroyed", "collided"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r2 = (x) => (x === null ? null : Math.round(x * 100) / 100);

export function armArena(seed, name) { const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberLineupBeam: no arm ${name}`); return (S.from === "page" ? RP : RS).armArena(seed, S.arm); }
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), b = arena.crafts[0], jets = arena.crafts.slice(1), R = new Map(jets.map((c) => [c.id, { hits: 0, inTicks: 0, died: null }]));
    while (!arena.done) {
        if (b.status === "airborne") for (const c of jets) if (c.status === "airborne" && Math.hypot(b.state.pos[0] - c.state.pos[0], b.state.pos[1] - c.state.pos[1], b.state.pos[2] - c.state.pos[2]) <= RANGE_M) R.get(c.id).inTicks++;
        A.stepArena(arena);
        for (const e of arena.events) if (e.type === "hit" && e.victim === b.id && !e.friendly && R.has(e.shooter)) R.get(e.shooter).hits++;
        for (const c of jets) { const r = R.get(c.id); if (r.died === null && DEAD.includes(c.status)) r.died = r2(arena.t); }
    }
    return { seed, arm: name, dt: arena.dt, bomberStatus: b.status, jets: jets.map((c) => ({ status: c.status, fired: c.gun.fired, ...R.get(c.id) })) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets.map((j) => ({ ...j, dt: f.dt }))), ends = {}, lostBy = {}, fired = J.reduce((s, j) => s + j.fired, 0), hits = J.reduce((s, j) => s + j.hits, 0);
        for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        for (const j of J) if (j.status !== "airborne") lostBy[j.status] = (lostBy[j.status] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, jetsLost: J.filter((j) => j.status !== "airborne").length, lostBy,
            fired, hits, hitsPerRound: fired ? Math.round(hits / fired * 1e4) / 1e4 : null, medInRangeS: r2(median(J.map((j) => j.inTicks * j.dt))), medDeathT: median(J.filter((j) => j.died !== null).map((j) => j.died)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), P = per["page-1.15"], Q = per["plain-1.15"];
    const gate = !valid ? "VOID" : unflyable.includes("page-1.15") || unflyable.includes("plain-1.15") ? "VOID (UNFLYABLE)" : null, half = (x, y) => x !== null && y !== null && x <= 0.5 * y;
    return { per, valid, unflyable,
        r1: gate ?? (P.fired <= 0.5 * Q.fired ? "THE LINE-UP JETS FIRE LESS" : "NOT SHOWN"),
        r2: gate ?? (P.fired >= 100 && half(P.hitsPerRound, Q.hitsPerRound) ? "THE LINE-UP JETS HIT LESS PER ROUND" : "NOT SHOWN"),
        r3: gate ?? (half(P.medDeathT, Q.medDeathT) ? "THE LINE-UP JETS DIE SOONER" : "NOT SHOWN"),
        r4: gate ?? (half(P.medInRangeS, Q.medInRangeS) ? "THE LINE-UP JETS STAY OUT OF RANGE" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-lineup-beam", registered: "docs/BOMBER-LINEUP-BEAM.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
