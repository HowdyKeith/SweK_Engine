// WebGLEngine/tools/ship/bomberAttackDirection.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE TRAINERS' ATTACK DIRECTION AGAINST THE GUNNERS (registered first in docs/BOMBER-ATTACK-DIRECTION.md, before this code). Six arms over seeds 401-432, every one with the parts trigger: STERN, BEAM and
// HEAD-ON (bomberFight.build's kinds, unchanged), each with the gunners firing and SILENT. Writes brain/rig-results/bomber-attack-direction.json and prints nothing of what it found (committed unread, then read
// once by --read).
//   node tools/ship/bomberAttackDirection.mjs           flies the 192 fights and writes the file (refused if it is already there)
//   node tools/ship/bomberAttackDirection.mjs --read    prints the registered report and the readings from the file
// The gate is tools/ship/bomberAttackDirection-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-attack-direction.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 401 + i));
export const KINDS = Object.freeze(["stern", "beam", "head-on"]);
export const ARMS = Object.freeze(KINDS.flatMap((k) => [k, `silent+${k}`]));
/** The reach the report counts a fighter's seconds inside (metres from the bomber's centre); reported, not read. */
export const REACH_M = 600;
/** The readings' bars: fighters saved from the gunners (of 96), and fights with a hit (of 32), each against STERN. */
export const BARS = Object.freeze({ lives: 8, hurts: 6 });
export const kindOf = (arm) => arm.replace(/^silent\+/, "");

/** The arena for an arm: build()'s for the arm's kind, changed only as the registration says, before its first tick. */
export function armArena(seed, arm) {
    const b = BF.build(seed, kindOf(arm), { bomberRadiusScale: null, fighterClass: "trainer", scale: 2, gunners: "regular", partsTrigger: false }), ar = b.arena;
    if (arm.startsWith("silent+")) for (const st of ar.crafts[0].seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); }
    for (const c of ar.crafts.slice(1)) c.partsTrigger = true;
    return b;
}

/** One fight of an arm, flown to its end: the tally, the rounds that hit the bomber, every collision with whom, and each fighter's seconds within REACH_M of the bomber while both flew. */
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), bomber = arena.crafts[0], withWhom = new Map(), inReach = new Map(arena.crafts.slice(1).map((c) => [c.id, 0]));
    let roundsHit = 0;
    while (!arena.done) {
        if (bomber.status === "airborne") for (const c of arena.crafts.slice(1)) if (c.status === "airborne") { const p = c.state.pos, q = bomber.state.pos; if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < REACH_M) inReach.set(c.id, inReach.get(c.id) + arena.dt); }
        A.stepArena(arena);
        for (const h of arena.events) { if (h.type === "hit" && h.victim === bomber.id && !h.friendly) roundsHit += 1; if (h.type === "collision") withWhom.set(h.craft, h.with); }
    }
    const tl = BF.tally(arena);
    return { seed, arm, over: arena.over, t: arena.t, roundsHit, bomberStatus: tl.bomber.status, bomberDownAt: bomber.killedAt,
        fighters: tl.fighters.map((f) => ({ id: f.id, status: f.status, fired: f.fired, held: f.held, killedAt: f.killedAt, inReachS: Math.round(inReach.get(f.id) * 1000) / 1000, collidedWith: withWhom.has(f.id) ? (withWhom.get(f.id) === bomber.id ? "bomber" : "fighter") : null })) };
}

const GROUND = new Set(["crashed", "touchdown"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
/** The registered report and readings. */
export function reading(fights) {
    const per = Object.fromEntries(ARMS.map((a) => { const F = fights.filter((f) => f.arm === a), all = F.flatMap((f) => f.fighters), fired = all.reduce((s, x) => s + x.fired, 0), hits = F.reduce((s, f) => s + f.roundsHit, 0);
        return [a, { fightsWithHit: F.filter((f) => f.roundsHit > 0).length, of: F.length, hits, fired, bomberDown: F.filter((f) => f.bomberStatus !== "airborne").length,
            toGunners: all.filter((x) => x.status === "destroyed").length, collidedFighter: all.filter((x) => x.status === "collided" && x.collidedWith === "fighter").length,
            collidedBomber: all.filter((x) => x.status === "collided" && x.collidedWith === "bomber").length, toGround: all.filter((x) => GROUND.has(x.status)).length, flying: all.filter((x) => x.status === "airborne").length,
            medianInReachS: median(all.map((x) => x.inReachS)) }]; }));
    const lives = (k) => (per[k].toGunners <= per.stern.toGunners - BARS.lives ? "IT LIVES LONGER" : "NOT SHOWN");
    const hurts = (k) => (per[k].fightsWithHit >= per.stern.fightsWithHit + BARS.hurts ? "IT HURTS THE BOMBER MORE" : "NOT SHOWN");
    return { per, r1: { beam: lives("beam"), "head-on": lives("head-on") }, r2: { beam: hurts("beam"), "head-on": hurts("head-on") } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} fights, ${p.hits} rounds hit from ${p.fired} fired, bomber down ${p.bomberDown}; fighters to the gunners ${p.toGunners}, collided with a fighter ${p.collidedFighter}, with the bomber ${p.collidedBomber}, to the ground ${p.toGround}, still flying ${p.flying}; median ${p.medianInReachS} s within ${REACH_M} m`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits, bomber ${f.bomberStatus} at ${f.t.toFixed(1)} s; ${f.fighters.map((x) => `${x.id} ${x.status}${x.collidedWith ? " (" + x.collidedWith + ")" : ""}${x.killedAt !== null ? " at " + x.killedAt.toFixed(1) : ""} fired ${x.fired}, ${x.inReachS.toFixed(1)} s in reach`).join("; ")}`);
        for (const k of ["beam", "head-on"]) { console.log(`READING 1 (survival against the gunners), ${k.toUpperCase()} against STERN: ${r.r1[k]}`); console.log(`READING 2 (the bomber), ${k.toUpperCase()} against STERN: ${r.r2[k]}`); }
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberAttackDirection: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberAttackDirection.mjs", registered: "docs/BOMBER-ATTACK-DIRECTION.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, reachM: REACH_M, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
