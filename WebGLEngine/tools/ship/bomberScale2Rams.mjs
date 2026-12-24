// WebGLEngine/tools/ship/bomberScale2Rams.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT THE SCALE-2 RAMS ARE, A DIAGNOSTIC (registered first in docs/BOMBER-SCALE2-RAMS.md, before this code). NO CHANGE TO THE FIGHT: the pitch-gain reach round's BASE-S2 and PITCH-S2
// (tools/ship/bomberPitchGainReach.mjs armArena), seeds 5001-5032. Each tick, before the step, for every flying jet while the bomber flies: its attack and mode, whether the pursuit's own break test
// fires (tools/ship/bomberScale4ClimbBreak.mjs aimState, the craft's guide), and its range, closing speed and height above the bomber's centre. After the step, for every collision event a jet
// is in: what it hit (the bomber or a jet), and the jet's attack, mode, whether the break had fired in that attack, and the tick-before geometry. CHECK: jet-bomber collisions against the
// bombers rammed, within one, summed per arm.
// Writes brain/rig-results/bomber-scale2-rams.json unread; --read reads it once. The gate is tools/ship/bomberScale2Rams-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as CB from "./bomberScale4ClimbBreak.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";
import * as PR from "./bomberPitchGainReach.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale2-rams.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 5001 + i));
export const ARMS = Object.freeze(["base-s2", "pitch-s2"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r2 = (x) => Math.round(x * 100) / 100;

export function flyArm(seed, arm) {
    const { arena } = PR.armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), byId = new Map(jets.map((c) => [c.id, c])), broke = new Map(), last = new Map(), hits = [];
    while (!arena.done) {
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne") continue;
            const k = c.extra().attacks, key = `${c.id}:${k}`;
            if (D.pursuit(c.state, CB.aimState(c, b), c.spec, c.guide).breaking) broke.set(key, true);
            const d = [c.state.pos[0] - b.state.pos[0], c.state.pos[1] - b.state.pos[1], c.state.pos[2] - b.state.pos[2]];
            last.set(c.id, { k, mode: c.reattackMode(), range: r2(Math.hypot(...d)), closing: r2(N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel)), dz: r2(d[2]) });
        }
        A.stepArena(arena);
        for (const e of arena.events) {
            if (e.type !== "collision" || !byId.has(e.craft)) continue;
            const L = last.get(e.craft) ?? { k: null, mode: null, range: null, closing: null, dz: null };
            hits.push({ t: r2(e.t), jet: e.craft, hit: e.with === b.id ? "bomber" : "jet", ...L, broke: L.k !== null && broke.get(`${e.craft}:${L.k}`) === true });
        }
    }
    return { seed, arm, bomberStatus: b.status, hits };
}

export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), H = F.flatMap((f) => f.hits), bh = H.filter((h) => h.hit === "bomber");
        per[a] = { rammed: F.filter((f) => f.bomberStatus === "collided").length, jetBomber: bh.length, jetJet: H.filter((h) => h.hit === "jet").length,
            reattack: bh.filter((h) => h.k !== null && h.k > 1).length, broke: bh.filter((h) => h.broke).length,
            medClosing: median(bh.filter((h) => h.closing !== null).map((h) => h.closing)), medDz: median(bh.filter((h) => h.dz !== null).map((h) => h.dz)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), P = per["pitch-s2"], ok = ARMS.every((a) => Math.abs(per[a].jetBomber - per[a].rammed) <= 1);
    return { per, valid: ok, r1: !ok ? "VOID" : P.jetJet >= P.jetBomber ? "THE JETS HIT EACH OTHER" : "NOT SHOWN",
        r2: !ok ? "VOID" : P.jetBomber > 0 && P.reattack >= 0.5 * P.jetBomber ? "THE RAMS COME ON THE RE-ATTACK" : "NOT SHOWN",
        r3: !ok ? "VOID" : P.jetBomber > 0 && P.broke >= 0.5 * P.jetBomber ? "THE BREAK HAD FIRED" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        console.log(`CHECK (bomber collisions = bombers rammed, within one): ${r.valid}; READING 1 (jets on jets): ${r.r1}; READING 2 (when): ${r.r2}; READING 3 (the break): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale2-rams", registered: "docs/BOMBER-SCALE2-RAMS.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
