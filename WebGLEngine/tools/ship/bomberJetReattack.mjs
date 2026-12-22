// WebGLEngine/tools/ship/bomberJetReattack.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE JET COMES ROUND FOR ANOTHER HEAD-ON PASS (registered first in docs/BOMBER-JET-REATTACK.md, before this code). Every arm flies the slide round's SLIDE (tools/ship/bomberJetSlide.mjs, imported).
// The REATTACK arms add: ATTACK (pursuit + slide) -> on leaving 600 m after being within it, EXTEND to a point 3,500 m ahead of the bomber along its track and 1,500 m to the jet's side, at 190 m/s
// and the bomber's altitude, until 3,000 m ahead along its track -> ATTACK again. Head-on, the jet class, the default fight, seeds 1901-1932, 300 s, gunners firing and SILENT. Writes
// brain/rig-results/bomber-jet-reattack.json unread; --read reads it once. The gate is tools/ship/bomberJetReattack-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as JC from "./bomberJetClass.mjs";
import * as JS from "./bomberJetSlide.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-jet-reattack.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 1901 + i));
export const REACH_M = 600, EXTEND_AHEAD = 3500, EXTEND_SIDE = 1500, TURN_IN = 3000, EXTEND_SPEED = 190, SECONDS = 300;
export const ARMS = Object.freeze(["slide", "slide+reattack", "silent+slide", "silent+slide+reattack"]);
export const BARS = Object.freeze({ down: 6, secondFire: 10, lives: 8 }), REATTACK_SHARE = 0.5, CRASH_SHARE = 0.25;

const bearing = (from, to) => Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
/** The bomber's track: its forward and right unit vectors on the ground, from its velocity. */
export function trackOf(bomberState) { const v = bomberState.vel, h = Math.atan2(-v[1], v[0]); return { f: [Math.cos(h), -Math.sin(h)], r: [-Math.sin(h), -Math.cos(h)] }; }
/** The EXTEND point for a jet at `pos` against a bomber state: EXTEND_AHEAD ahead along the track and EXTEND_SIDE to the jet's own side (right if exactly on the track). */
export const GEOMETRY = Object.freeze({ ahead: EXTEND_AHEAD, side: EXTEND_SIDE, turnIn: TURN_IN });   // 2026-12-09 (docs/BOMBER-REATTACK-STRAIGHT.md): the geometry as an argument; this is this round's
export function extendPoint(pos, bomberState, geo = GEOMETRY) {
    const { f, r } = trackOf(bomberState), q = bomberState.pos, lat = (pos[0] - q[0]) * r[0] + (pos[1] - q[1]) * r[1], side = lat < 0 ? -1 : 1;
    return [q[0] + f[0] * geo.ahead + r[0] * side * geo.side, q[1] + f[1] * geo.ahead + r[1] * side * geo.side];
}
/** How far ahead of the bomber along its track a point is (m). */
export function aheadOf(pos, bomberState) { const { f } = trackOf(bomberState), q = bomberState.pos; return (pos[0] - q[0]) * f[0] + (pos[1] - q[1]) * f[1]; }

/** The re-attack wrapper over `inner` (the slide pilot). Records on the craft: attacks begun, rounds fired in each, and the bomber's hits taken when this jet began its second attack. */
export function reattackPilot(inner, bomber, craft, geo = GEOMETRY) {
    let mode = "attack", reach = "never", last = null;
    const rec = { attacks: 1, firedPerAttack: [0], takenAtSecond: null }, slideExtra = craft.extra;
    craft.extra = () => ({ ...(slideExtra ? slideExtra() : {}), ...JSON.parse(JSON.stringify(rec)) });
    craft.reattackMode = () => mode;
    return (state, target, wind) => {
        if (last === null) last = craft.gun.fired;
        if (craft.gun.fired > last) { if (mode === "attack") rec.firedPerAttack[rec.attacks - 1] += craft.gun.fired - last; last = craft.gun.fired; }
        const q = bomber.state.pos, p = state.pos, r = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
        if (mode === "attack") {
            if (reach === "never" && r < REACH_M) reach = "in";
            else if (reach === "in" && r >= REACH_M) mode = "extend";
        } else if (aheadOf(p, bomber.state) >= geo.turnIn) {
            mode = "attack"; reach = "never"; rec.attacks += 1; rec.firedPerAttack.push(0);
            craft.turnIns = craft.turnIns || []; craft.turnIns.push({ pos: [...p], bomber: [...q], vel: [...bomber.state.vel] });   // read by tools/ship/bomberReattackRecord.mjs
            if (rec.takenAtSecond === null) rec.takenAtSecond = bomber.taken;
        }
        if (mode === "attack") return inner(state, target, wind);
        return inner(state, { heading: bearing(p, extendPoint(p, bomber.state, geo)), altitude: q[2], airspeed: EXTEND_SPEED }, wind);
    };
}

export function armArena(seed, arm, geo = GEOMETRY) {
    const b = BF.build(seed, "head-on", { bomberRadiusScale: null, fighterClass: "jet", jet: "fighting", scale: 2, gunners: "regular", seconds: SECONDS }), bomber = b.arena.crafts[0];
    if (b.partsTrigger !== true) throw new Error("bomberJetReattack: the registered fight flies the parts trigger, the default");
    for (const c of b.arena.crafts.slice(1)) { c.pilot = JS.slidePilot(c.pilot, bomber, c); if (arm.includes("reattack")) c.pilot = reattackPilot(c.pilot, bomber, c, geo); }
    if (arm.startsWith("silent+")) for (const st of bomber.seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); st.silenced = true; }
    return b;
}
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });

const GROUND = new Set(["crashed", "touchdown"]);
export function checks(fights) {
    const all = fights.filter((f) => f.arm === "silent+slide+reattack").flatMap((f) => f.fighters), left = all.filter((x) => x.leftAt !== null);
    const again = left.filter((x) => x.extra && x.extra.attacks >= 2).length, bad = all.filter((x) => GROUND.has(x.status) || (x.status === "collided" && x.collidedWith === "bomber")).length;
    return { left: left.length, again, crashed: bad, jets: all.length, happens: left.length > 0 && again >= REATTACK_SHARE * left.length, flies: all.length > 0 && bad < CRASH_SHARE * all.length };
}
export function report(fights) {
    return Object.fromEntries(ARMS.map((a) => {
        const F = fights.filter((f) => f.arm === a), all = F.flatMap((f) => f.fighters), later = F.map((f) => { const ts = f.fighters.map((x) => x.extra && x.extra.takenAtSecond).filter((v) => v !== null && v !== undefined); return ts.length ? f.roundsHit - Math.min(...ts) : 0; });
        return [a, { of: F.length, hits: F.reduce((s, f) => s + f.roundsHit, 0), fired: all.reduce((s, x) => s + x.fired, 0), hitsAfterFirstReattack: later.reduce((s, v) => s + v, 0),
            shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, rammed: F.filter((f) => f.bomberStatus === "collided").length, toGunners: all.filter((x) => x.status === "destroyed").length,
            collidedBomber: all.filter((x) => x.status === "collided" && x.collidedWith === "bomber").length, collidedFighter: all.filter((x) => x.status === "collided" && x.collidedWith === "fighter").length,
            flying: all.filter((x) => x.status === "airborne").length, attacks: all.reduce((s, x) => s + (x.extra && x.extra.attacks ? x.extra.attacks : 1), 0),
            firedLater: all.filter((x) => x.extra && x.extra.firedPerAttack && x.extra.firedPerAttack.slice(1).some((n) => n > 0)).length, firedAfterLeave: all.filter((x) => x.firedAfterLeave > 0).length }];
    }));
}
export function reading(fights) {
    const per = report(fights), ck = checks(fights), S = per.slide, R = per["slide+reattack"], v = !(ck.happens && ck.flies);
    return { per, checks: ck,
        r1: v ? "VOID" : R.shotDown >= S.shotDown + BARS.down ? "IT BRINGS THE BOMBER DOWN" : "NOT SHOWN",
        r2: v ? "VOID" : R.firedLater >= BARS.secondFire ? "ITS SECOND PASS FIRES" : "NOT SHOWN",
        r3: v ? "VOID" : R.toGunners <= S.toGunners - BARS.lives ? "IT LIVES LONGER" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights), c = r.checks;
        console.log(`check 1, the re-attack happens: ${c.happens ? "yes" : "NO -- VOID"} (${c.again} of ${c.left} silent jets that left began a second attack); check 2, the rule flies: ${c.flies ? "yes" : "NO -- VOID"} (${c.crashed} of ${c.jets} on the ground or in the bomber)`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: ${p.hits} rounds hit from ${p.fired} fired (${p.hitsAfterFirstReattack} after a first re-attack began), bombers shot down ${p.shotDown}, rammed ${p.rammed}; jets to the gunners ${p.toGunners}, in the bomber ${p.collidedBomber}, with a fighter ${p.collidedFighter}, flying ${p.flying}; attacks ${p.attacks}, jets firing in a later attack ${p.firedLater}`); }
        for (const f of Jd.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits, bomber ${f.bomberStatus}; ${f.fighters.map((x) => `${x.id} ${x.status} fired ${x.fired}${x.extra && x.extra.firedPerAttack ? " [" + x.extra.firedPerAttack.join(",") + "]" : ""}`).join("; ")}`);
        console.log(`READING 1 (the bomber): ${r.r1}`); console.log(`READING 2 (the second pass): ${r.r2}`); console.log(`READING 3 (survival): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberJetReattack: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberJetReattack.mjs", registered: "docs/BOMBER-JET-REATTACK.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
