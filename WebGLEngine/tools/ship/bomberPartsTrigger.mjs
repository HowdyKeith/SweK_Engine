// WebGLEngine/tools/ship/bomberPartsTrigger.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A TRIGGER THAT ASKS THE BOMBER'S PARTS (registered first in docs/BOMBER-PARTS-TRIGGER.md, before this code).
// Three arms over seeds 201-216 -- BASE (the span trigger), PARTS (every fighter's partsTrigger on), SILENT + PARTS (and the bomber's seats never fire).
// Writes brain/rig-results/bomber-parts-trigger.json and prints nothing of what it found (the file is committed unread, then read once by --read).
//   node tools/ship/bomberPartsTrigger.mjs           flies the 48 fights and writes the file (refused if it is already there)
//   node tools/ship/bomberPartsTrigger.mjs --read    prints the registered report and the reading from the file
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-parts-trigger.json");
export const SEEDS = Object.freeze(Array.from({ length: 16 }, (_, i) => 201 + i));
export const ARMS = Object.freeze(["base", "parts", "silent+parts"]);

/** The arena for an arm: build()'s, changed only as the registration says, before its first tick. */
export function armArena(seed, arm) {
    const b = BF.build(seed, "stern", { bomberRadiusScale: null, fighterClass: "trainer", scale: 2, gunners: "regular", partsTrigger: false }), ar = b.arena;
    if (arm.includes("silent")) for (const st of ar.crafts[0].seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); }
    if (arm.includes("parts")) for (const c of ar.crafts.slice(1)) c.partsTrigger = true;
    return b;
}

/** One fight of an arm, flown to its end: the tally plus the rounds that hit the bomber, counted from the hit events. */
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), bomber = arena.crafts[0];
    let roundsHit = 0;
    while (!arena.done) { A.stepArena(arena); for (const h of arena.events) if (h.type === "hit" && h.victim === bomber.id && !h.friendly) roundsHit += 1; }
    const tl = BF.tally(arena);
    return { seed, arm, over: arena.over, t: arena.t, roundsHit, damageOnBomber: tl.hitsOnBomber, bomberStatus: tl.bomber.status,
        fighters: tl.fighters.map((f) => ({ id: f.id, status: f.status, fired: f.fired, damage: f.hitsDealt, friendlyHits: f.friendlyHits, held: f.held, killedAt: f.killedAt })) };
}

const GROUND = new Set(["crashed", "touchdown"]);
const band = (n) => (n >= 8 ? "THE PARTS TRIGGER HITS" : n >= 3 ? "IN PART" : "NOT ENOUGH");
/** The registered reading: per arm the fights with a hit (of 16) and the rest of the report; PARTS and SILENT + PARTS read by the bands fixed first; BASE as the control. */
export function reading(fights) {
    const per = Object.fromEntries(ARMS.map((a) => { const F = fights.filter((f) => f.arm === a), fired = F.reduce((s, f) => s + f.fighters.reduce((u, x) => u + x.fired, 0), 0), hits = F.reduce((s, f) => s + f.roundsHit, 0);
        return [a, { fightsWithHit: F.filter((f) => f.roundsHit > 0).length, of: F.length, hits, fired, per100: fired ? +(100 * hits / fired).toFixed(2) : 0, bomberDown: F.filter((f) => f.bomberStatus !== "airborne").length,
            toGunners: F.reduce((s, f) => s + f.fighters.filter((x) => x.status === "destroyed").length, 0), collided: F.reduce((s, f) => s + f.fighters.filter((x) => x.status === "collided").length, 0),
            toGround: F.reduce((s, f) => s + f.fighters.filter((x) => GROUND.has(x.status)).length, 0), flying: F.reduce((s, f) => s + f.fighters.filter((x) => x.status === "airborne").length, 0) }]; }));
    return { per, parts: band(per.parts.fightsWithHit), silentParts: band(per["silent+parts"].fightsWithHit), baseUnlike: per.base.fightsWithHit >= 3 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} fights, ${p.hits} rounds hit from ${p.fired} fired (${p.per100} per 100), bomber down ${p.bomberDown}; fighters to the gunners ${p.toGunners}, collided ${p.collided}, to the ground ${p.toGround}, still flying ${p.flying}`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits, bomber ${f.bomberStatus}, over "${f.over}" at ${f.t.toFixed(1)} s; ${f.fighters.map((x) => `${x.id} ${x.status} fired ${x.fired} held ${x.held}`).join("; ")}`);
        console.log(`READING: PARTS ${r.parts}; SILENT + PARTS ${r.silentParts}${r.baseUnlike ? "; BASE ITSELF HIT IN 3 OR MORE -- these seeds are not like the stern round's" : ""}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberPartsTrigger: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberPartsTrigger.mjs", registered: "docs/BOMBER-PARTS-TRIGGER.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
