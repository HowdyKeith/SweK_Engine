// WebGLEngine/tools/ship/bomberJetClass.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE JET FIGHTER AGAINST THE BOMBER, UNDER TODAY'S DEFAULT (registered first in docs/BOMBER-JET-CLASS.md, before this code). The one change: bomberFight.build's fighterClass, trainer -> jet.
// Eight arms: {trainer, jet} x {head-on, stern} x {gunners firing, SILENT}, the default fight (parts trigger), seeds 1401-1432, 300 s. Writes brain/rig-results/bomber-jet-class.json unread;
// --read reads it once. The gate is tools/ship/bomberJetClass-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { reentries } from "./bomberSecondPass.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-jet-class.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 1401 + i));
export const SECONDS = 300, REACH_M = 600;
export const CLASSES = Object.freeze(["trainer", "jet"]), KINDS = Object.freeze(["head-on", "stern"]);
export const ARMS = Object.freeze(CLASSES.flatMap((c) => KINDS.flatMap((k) => [`${c}/${k}`, `silent+${c}/${k}`])));
export const BARS = Object.freeze({ down: 8, lives: 8, secondFire: 10 });
export const parseArm = (arm) => { const silent = arm.startsWith("silent+"), [cls, kind] = arm.replace(/^silent\+/, "").split("/"); return { silent, cls, kind }; };

/** The arena for an arm: the default fight of the arm's class and kind at SECONDS; a silent arm's seats never fire. */
export function armArena(seed, arm) {
    const { silent, cls, kind } = parseArm(arm), b = BF.build(seed, kind, { bomberRadiusScale: null, fighterClass: cls, jet: "fighting", scale: 2, gunners: "regular", seconds: SECONDS });
    if (b.partsTrigger !== true) throw new Error("bomberJetClass: the registered fight flies the parts trigger, the default");
    if (silent) for (const st of b.arena.crafts[0].seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); st.silenced = true; }
    return b;
}

/** One fight: each fighter's fate, rounds fired, its first leave of REACH_M (after being within it), its re-entries, and the rounds it fired after the first leave. */
export function flyArm(seed, arm, built = armArena(seed, arm)) {   // built: a prebuilt arena (2026-12-09, docs/BOMBER-JET-BREAK.md); the default is this round's
    const { arena } = built, bomber = arena.crafts[0], fighters = arena.crafts.slice(1), series = new Map(fighters.map((c) => [c.id, []])), reach = new Map(fighters.map((c) => [c.id, "never"]));
    const leftAt = new Map(), firedAtLeave = new Map(), withWhom = new Map();
    let roundsHit = 0;
    while (!arena.done) {
        if (bomber.status === "airborne") for (const c of fighters) if (c.status === "airborne") {
            const p = c.state.pos, q = bomber.state.pos, r = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), st = reach.get(c.id);
            series.get(c.id).push([arena.t, r]);
            if (st === "never" && r < REACH_M) reach.set(c.id, "in");
            else if (st === "in" && r >= REACH_M) { reach.set(c.id, "out"); if (!leftAt.has(c.id)) { leftAt.set(c.id, arena.t); firedAtLeave.set(c.id, c.gun.fired); } }
            else if (st === "out" && r < REACH_M) reach.set(c.id, "in");
        }
        A.stepArena(arena);
        for (const h of arena.events) { if (h.type === "hit" && h.victim === bomber.id && !h.friendly) roundsHit += 1; if (h.type === "collision") withWhom.set(h.craft, h.with); }
    }
    const tl = BF.tally(arena);
    return { seed, arm, t: arena.t, roundsHit, bomberStatus: tl.bomber.status, bomberDownAt: bomber.killedAt,
        fighters: tl.fighters.map((f) => ({ id: f.id, status: f.status, fired: f.fired, killedAt: f.killedAt, collidedWith: withWhom.has(f.id) ? (withWhom.get(f.id) === bomber.id ? "bomber" : "fighter") : null,
            leftAt: leftAt.has(f.id) ? Math.round(leftAt.get(f.id) * 1000) / 1000 : null, firedAfterLeave: leftAt.has(f.id) ? f.fired - firedAtLeave.get(f.id) : 0, returned: reentries(series.get(f.id)).length > 0,
            ...(fighters.find((c) => c.id === f.id).extra ? { extra: fighters.find((c) => c.id === f.id).extra() } : {}) })) };   // extra: a craft's own record (2026-12-09, docs/BOMBER-JET-SLIDE.md)
}

const GROUND = new Set(["crashed", "touchdown"]);
export function report(fights) {
    return Object.fromEntries(ARMS.map((a) => {
        const F = fights.filter((f) => f.arm === a), all = F.flatMap((f) => f.fighters);
        return [a, { of: F.length, fightsWithHit: F.filter((f) => f.roundsHit > 0).length, hits: F.reduce((s, f) => s + f.roundsHit, 0), fired: all.reduce((s, x) => s + x.fired, 0),
            bomberDown: F.filter((f) => f.bomberStatus !== "airborne").length, toGunners: all.filter((x) => x.status === "destroyed").length,
            collidedFighter: all.filter((x) => x.status === "collided" && x.collidedWith === "fighter").length, collidedBomber: all.filter((x) => x.status === "collided" && x.collidedWith === "bomber").length,
            toGround: all.filter((x) => GROUND.has(x.status)).length, flying: all.filter((x) => x.status === "airborne").length,
            left: all.filter((x) => x.leftAt !== null).length, returned: all.filter((x) => x.returned).length, firedAfterLeave: all.filter((x) => x.firedAfterLeave > 0).length }];
    }));
}
export function reading(fights) {
    const per = report(fights), r = (k) => { const T = per[`trainer/${k}`], J = per[`jet/${k}`];
        return { down: J.bomberDown >= T.bomberDown + BARS.down ? "THE JET BRINGS THE BOMBER DOWN" : "NOT SHOWN", lives: J.toGunners <= T.toGunners - BARS.lives ? "THE JET LIVES LONGER" : "NOT SHOWN",
            ...(k === "head-on" ? { second: J.firedAfterLeave >= BARS.secondFire ? "THE JET'S SECOND PASS FIRES" : "NOT SHOWN" } : {}) }; };
    return { per, "head-on": r("head-on"), stern: r("stern") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of}, ${p.hits} rounds hit from ${p.fired} fired, bomber down ${p.bomberDown}; to the gunners ${p.toGunners}, collided with a fighter ${p.collidedFighter}, with the bomber ${p.collidedBomber}, to the ground ${p.toGround}, flying ${p.flying}; left 600 m ${p.left}, came back ${p.returned}, fired after leaving ${p.firedAfterLeave}`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits, bomber ${f.bomberStatus}${f.bomberDownAt !== null ? " at " + f.bomberDownAt.toFixed(0) : ""}; ${f.fighters.map((x) => `${x.id} ${x.status}${x.killedAt !== null ? " at " + x.killedAt.toFixed(0) : ""} fired ${x.fired}/${x.firedAfterLeave}`).join("; ")}`);
        for (const k of KINDS) { console.log(`READING 1 (the bomber), ${k.toUpperCase()}: ${r[k].down}`); console.log(`READING 2 (survival), ${k.toUpperCase()}: ${r[k].lives}`); if (r[k].second) console.log(`READING 3 (the second pass), ${k.toUpperCase()}: ${r[k].second}`); }
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberJetClass: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberJetClass.mjs", registered: "docs/BOMBER-JET-CLASS.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
