// WebGLEngine/tools/ship/bomberLineupPath.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT THE LINE-UP DOES ON THE BEAM BEFORE ITS JETS DIE, A DIAGNOSTIC (registered first in docs/BOMBER-LINEUP-PATH.md, before this code). NO CHANGE TO THE FIGHT: the page's jets (built as
// tools/ship/bomberRadiusPage.mjs builds them: the jet default under JL.wrapJets, 300 s) at scale 2 as it is, regular gunners, three fighters, from the beam and from behind; seeds 7901-7932. Per jet, before each step
// while it and the bomber fly: the range, the line-up leg (craft.reattackMode()) and whether it has yet left an attack, whether the slide is on (JL.slideHeading not null); after the step whether it fired
// (craft.last.fire). At a jet's death (destroyed in a step) the pre-step record. Writes brain/rig-results/bomber-lineup-path.json unread; --read reads it once. The gate is tools/ship/bomberLineupPath-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as RP from "./bomberRadiusPage.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-lineup-path.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 7901 + i));
export const ARM_SPECS = Object.freeze({ "page-beam": "page-beam-1", "page-stern": "page-stern-1" });
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const RANGE_M = 650;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export function armArena(seed, name) { const a = ARM_SPECS[name]; if (!a) throw new Error(`bomberLineupPath: no arm ${name}`); return RP.armArena(seed, a); }
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), b = arena.crafts[0], jets = arena.crafts.slice(1);
    const R = new Map(jets.map((c) => [c.id, { left: false, inTicks: 0, slideIn: 0, fireSlide: 0, fireNoSlide: 0, death: null }]));
    while (!arena.done) {
        const pre = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne") continue;
            const r = R.get(c.id), mode = c.reattackMode ? c.reattackMode() : "attack";
            if (mode !== "attack") r.left = true;
            const range = Math.hypot(b.state.pos[0] - c.state.pos[0], b.state.pos[1] - c.state.pos[1], b.state.pos[2] - c.state.pos[2]), slide = JL.slideHeading(c.state.pos, c.state.vel, b.state.pos, b.state.vel) !== null;
            pre.push([c, { range, mode, first: !r.left, slide }]);
        }
        A.stepArena(arena);
        for (const [c, p] of pre) {
            const r = R.get(c.id), fire = !!(c.last && c.last.fire);
            if (p.range <= RANGE_M) { r.inTicks++; if (p.slide) { r.slideIn++; if (fire) r.fireSlide++; } else if (fire) r.fireNoSlide++; }
            if (c.status === "destroyed" && !r.death) r.death = { t: Math.round(arena.t * 100) / 100, range: Math.round(p.range), mode: p.mode, first: p.first, slide: p.slide };
        }
    }
    return { seed, arm: name, bomberStatus: b.status, jets: jets.map((c) => ({ status: c.status, ...R.get(c.id) })) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets), dead = J.filter((j) => j.status === "destroyed" && j.death), sum = (k) => J.reduce((s, j) => s + j[k], 0), byLeg = {};
        for (const j of dead) { const k = j.death.first ? "first attack" : j.death.mode; byLeg[k] = (byLeg[k] || 0) + 1; }
        const inT = sum("inTicks"), sIn = sum("slideIn"), off = inT - sIn;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, jetsLost: J.filter((j) => j.status !== "airborne").length, killed: dead.length, byLeg,
            killedFirst: dead.filter((j) => j.death.first).length, killedSliding: dead.filter((j) => j.death.slide).length, medDeathRange: median(dead.map((j) => j.death.range)), medDeathT: median(dead.map((j) => j.death.t)),
            inTicks: inT, slideShare: inT ? Math.round(sIn / inT * 1e4) / 1e4 : null, fireShareSlide: sIn ? Math.round(sum("fireSlide") / sIn * 1e4) / 1e4 : null, fireShareNoSlide: off ? Math.round(sum("fireNoSlide") / off * 1e4) / 1e4 : null };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), B = per["page-beam"], S = per["page-stern"], valid = ARMS.every((a) => per[a].fights === SEEDS.length);
    return { per, valid,
        r1: !valid ? "VOID" : B.killed > 0 && B.killedFirst >= 0.5 * B.killed ? "THEY DIE ON THE FIRST ATTACK" : "NOT SHOWN",
        r2: !valid ? "VOID" : B.killed > 0 && B.killedSliding >= 0.5 * B.killed ? "THE SLIDE IS ON WHEN THEY DIE" : "NOT SHOWN",
        r3: !valid ? "VOID" : B.fireShareSlide !== null && B.fireShareNoSlide !== null && B.fireShareNoSlide > 0 && B.fireShareSlide <= 0.5 * B.fireShareNoSlide ? "THE SLIDE KEEPS THE GUN QUIET" : "NOT SHOWN",
        r4: !valid ? "VOID" : B.slideShare !== null && S.slideShare !== null && B.slideShare > 0 && B.slideShare >= 2 * S.slideShare ? "THE SLIDE IS A BEAM THING" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-lineup-path", registered: "docs/BOMBER-LINEUP-PATH.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
