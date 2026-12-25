// WebGLEngine/tools/ship/bomberFighterSpacing.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SPACING THE TRAINERS (registered first in docs/BOMBER-FIGHTER-SPACING.md, before this code). Four arms over seeds 301-316, every one with the parts trigger: PARTS, SPACED (fighter 1 steers for the bomber's
// centre, 2 for the left wing tip, 3 for the right), SILENT + PARTS, SILENT + SPACED. Writes brain/rig-results/bomber-fighter-spacing.json and prints nothing of what it found (committed unread, then read once by --read).
//   node tools/ship/bomberFighterSpacing.mjs           flies the 64 fights and writes the file (refused if it is already there)
//   node tools/ship/bomberFighterSpacing.mjs --read    prints the registered report and the readings from the file
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-fighter-spacing.json");
export const SEEDS = Object.freeze(Array.from({ length: 16 }, (_, i) => 301 + i));
export const ARMS = Object.freeze(["parts", "spaced", "silent+parts", "silent+spaced"]);
export const AIM_PARTS = Object.freeze([null, "left wing tip", "right wing tip"]);

/** The arena for an arm: build()'s, changed only as the registration says, before its first tick. */
export function armArena(seed, arm) {
    const b = BF.build(seed, "stern", { bomberRadiusScale: null, fighterClass: "trainer", scale: 2, gunners: "regular", partsTrigger: false }), ar = b.arena;
    if (arm.includes("silent")) for (const st of ar.crafts[0].seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); }
    ar.crafts.slice(1).forEach((c, i) => { c.partsTrigger = true; if (arm.includes("spaced")) c.aimPart = AIM_PARTS[i]; });
    return b;
}

/** One fight of an arm, flown to its end: the tally, the rounds that hit the bomber, and every collision with whom. */
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), bomber = arena.crafts[0], withWhom = new Map();
    let roundsHit = 0;
    while (!arena.done) { A.stepArena(arena); for (const h of arena.events) { if (h.type === "hit" && h.victim === bomber.id && !h.friendly) roundsHit += 1; if (h.type === "collision") withWhom.set(h.craft, h.with); } }
    const tl = BF.tally(arena);
    return { seed, arm, over: arena.over, t: arena.t, roundsHit, bomberStatus: tl.bomber.status,
        fighters: tl.fighters.map((f) => ({ id: f.id, status: f.status, fired: f.fired, held: f.held, killedAt: f.killedAt, collidedWith: withWhom.has(f.id) ? (withWhom.get(f.id) === bomber.id ? "bomber" : "fighter") : null })) };
}

const GROUND = new Set(["crashed", "touchdown"]);
/** The registered report and readings. */
export function reading(fights) {
    const per = Object.fromEntries(ARMS.map((a) => { const F = fights.filter((f) => f.arm === a), all = F.flatMap((f) => f.fighters), fired = all.reduce((s, x) => s + x.fired, 0), hits = F.reduce((s, f) => s + f.roundsHit, 0);
        return [a, { fightsWithHit: F.filter((f) => f.roundsHit > 0).length, of: F.length, hits, fired, bomberDown: F.filter((f) => f.bomberStatus !== "airborne").length,
            toGunners: all.filter((x) => x.status === "destroyed").length, collidedFighter: all.filter((x) => x.status === "collided" && x.collidedWith === "fighter").length,
            collidedBomber: all.filter((x) => x.status === "collided" && x.collidedWith === "bomber").length, toGround: all.filter((x) => GROUND.has(x.status)).length, flying: all.filter((x) => x.status === "airborne").length }]; }));
    const s = per["silent+spaced"].collidedFighter, p = per["silent+parts"].collidedFighter;
    const r1 = s < p ? (s <= 2 ? "SPACING STOPS THE COLLISIONS" : "FEWER COLLISIONS") : "IT DOES NOT";
    const r2 = per.spaced.fightsWithHit >= per.parts.fightsWithHit + 3 ? "SPACING HELPS AGAINST THE GUNNERS" : "NOT SHOWN";
    return { per, r1, r2 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} fights, ${p.hits} rounds hit from ${p.fired} fired, bomber down ${p.bomberDown}; fighters to the gunners ${p.toGunners}, collided with a fighter ${p.collidedFighter}, with the bomber ${p.collidedBomber}, to the ground ${p.toGround}, still flying ${p.flying}`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits, bomber ${f.bomberStatus} at ${f.t.toFixed(1)} s; ${f.fighters.map((x) => `${x.id} ${x.status}${x.collidedWith ? " (" + x.collidedWith + ")" : ""}${x.killedAt !== null ? " at " + x.killedAt.toFixed(1) : ""} fired ${x.fired}`).join("; ")}`);
        console.log(`READING 1 (collisions, gunners silent): ${r.r1}`);
        console.log(`READING 2 (against the gunners): ${r.r2}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberFighterSpacing: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberFighterSpacing.mjs", registered: "docs/BOMBER-FIGHTER-SPACING.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, aimParts: AIM_PARTS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
