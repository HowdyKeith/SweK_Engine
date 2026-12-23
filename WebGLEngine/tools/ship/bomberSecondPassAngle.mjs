// WebGLEngine/tools/ship/bomberSecondPassAngle.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SECOND PASS FROM ABOVE OR BELOW (registered first in docs/BOMBER-SECOND-PASS-ANGLE.md, before this code). The head-on trainers' first pass is flown as now; once a trainer has LEFT 600 m of
// the bomber, its pilot is asked for the bomber's altitude + OFFSET until its horizontal range is under |OFFSET| (45 degrees off the bomber's track, outside the tail turret's cone), then flies the
// pursuit unchanged. Three arms (BEHIND 0, HIGH +300 m, LOW -300 m), each with the gunners firing and SILENT, over seeds 601-632, 400 s. Writes brain/rig-results/bomber-second-pass-angle.json and
// prints nothing of what it found (committed unread, then read once by --read).
//   node tools/ship/bomberSecondPassAngle.mjs           flies the 192 fights and writes the file (refused if it is already there)
//   node tools/ship/bomberSecondPassAngle.mjs --read    prints the registered report, the first-pass check and the readings from the file
// The gate is tools/ship/bomberSecondPassAngle-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { reentries } from "./bomberSecondPass.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-second-pass-angle.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 601 + i));
export const SECONDS = 400, REACH_M = 600;
export const OFFSETS = Object.freeze({ behind: 0, high: 300, low: -300 });
export const ARMS = Object.freeze(["behind", "high", "low", "silent+behind", "silent+high", "silent+low"]);
/** The readings' bars, each against BEHIND: more trainers firing on the second pass, more fights with a second-pass hit (of 32), fewer returners lost to the gunners. */
export const BARS = Object.freeze({ fire: 10, hurts: 6, lives: 8 });
export const heightOf = (arm) => arm.replace(/^silent\+/, "");
export const silentArm = (arm) => arm.startsWith("silent+");

/**
 * The rule, as a pilot wrapper: the pilot is shown the pursuit's target with its ALTITUDE replaced by the bomber's + offset from the tick the trainer has first left `reach` (after being within it)
 * until its horizontal range is under `release` (default |offset|); before and after, the target unchanged. Offset 0 is the identity. After release the pilot is `runPilot` (default the
 * pilot itself) -- 2026-12-09, docs/BOMBER-DIVE-SHAPE.md; both defaults reproduce the angle round. Returns the wrapped pilot; its `phase()` says "first", "held" or "released".
 */
export function heightRule(pilot, bomber, offset, reach = REACH_M, release = Math.abs(offset), runPilot = pilot) {
    let state = "never", phase = "first";
    const wrapped = (s, target, wind) => {
        const q = bomber.state.pos, p = s.pos, r = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), h = Math.hypot(p[0] - q[0], p[1] - q[1]);
        if (state === "never" && r < reach) state = "in";
        else if (state === "in" && r >= reach) { state = "out"; if (offset !== 0) phase = "held"; }
        if (phase === "held" && h < release) phase = "released";
        return (phase === "released" ? runPilot : pilot)(s, phase === "held" ? { ...target, altitude: q[2] + offset } : target, wind);
    };
    wrapped.phase = () => phase;
    return wrapped;
}

/** The arena for an arm: build()'s default head-on fight at SECONDS, every fighter's pilot wrapped by the arm's height rule, and for a silent arm the bomber's seats never firing. */
export function armArena(seed, arm, seconds = SECONDS) {
    const b = BF.build(seed, "head-on", { bomberRadiusScale: null, fighterClass: "trainer", scale: 2, gunners: "regular", seconds }), bomber = b.arena.crafts[0];
    if (b.partsTrigger !== true) throw new Error("bomberSecondPassAngle: the registered fight flies the parts trigger, the default");
    for (const c of b.arena.crafts.slice(1)) { c.pilot = heightRule(c.pilot, bomber, OFFSETS[heightOf(arm)]); c.heightOffset = OFFSETS[heightOf(arm)]; }
    if (silentArm(arm)) for (const st of bomber.seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); st.silenced = true; }
    return b;
}

/** One fight of an arm, flown to its end: each fighter's first leave, re-entries, rounds fired after its first leave, fate; the hits on the bomber, and which came after their shooter's first leave. */
export function flyArm(seed, arm, seconds = SECONDS) {
    const { arena } = armArena(seed, arm, seconds), bomber = arena.crafts[0], fighters = arena.crafts.slice(1), withWhom = new Map(), series = new Map(fighters.map((c) => [c.id, []]));
    const leftAt = new Map(), firedAtLeave = new Map(), reach = new Map(fighters.map((c) => [c.id, "never"]));
    let roundsHit = 0, secondHits = 0;
    while (!arena.done) {
        if (bomber.status === "airborne") for (const c of fighters) if (c.status === "airborne") {
            const p = c.state.pos, q = bomber.state.pos, r = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
            series.get(c.id).push([arena.t, r]);
            const st = reach.get(c.id);
            if (st === "never" && r < REACH_M) reach.set(c.id, "in");
            else if (st === "in" && r >= REACH_M) { reach.set(c.id, "out"); leftAt.set(c.id, arena.t); firedAtLeave.set(c.id, c.gun.fired); }
        }
        A.stepArena(arena);
        for (const h of arena.events) {
            if (h.type === "hit" && h.victim === bomber.id && !h.friendly) { roundsHit += 1; if (leftAt.has(h.shooter)) secondHits += 1; }
            if (h.type === "collision") withWhom.set(h.craft, h.with);
        }
    }
    const tl = BF.tally(arena);
    return { seed, arm, seconds, over: arena.over, t: arena.t, roundsHit, secondHits, bomberStatus: tl.bomber.status, bomberDownAt: bomber.killedAt,
        fighters: tl.fighters.map((f) => ({ id: f.id, status: f.status, fired: f.fired, held: f.held, killedAt: f.killedAt,
            collidedWith: withWhom.has(f.id) ? (withWhom.get(f.id) === bomber.id ? "bomber" : "fighter") : null,
            leftAt: leftAt.has(f.id) ? Math.round(leftAt.get(f.id) * 1e6) / 1e6 : null, firedSecond: leftAt.has(f.id) ? f.fired - firedAtLeave.get(f.id) : 0,
            reentries: reentries(series.get(f.id)).map((e) => ({ left: Math.round(e.left * 100) / 100, back: Math.round(e.back * 100) / 100 })) })) };
}

/** The first-pass check: on every seed, each fighter's first-leave time is the same in the three firing arms, and in the three silent arms. Returns the seeds that differ. */
export function firstPass(fights) {
    const bad = [];
    for (const group of [["behind", "high", "low"], ["silent+behind", "silent+high", "silent+low"]])
        for (const seed of new Set(fights.map((f) => f.seed))) {
            const sig = group.map((a) => { const f = fights.find((x) => x.arm === a && x.seed === seed); return f ? JSON.stringify(f.fighters.map((x) => x.leftAt)) : "missing"; });
            if (new Set(sig).size !== 1 || sig.includes("missing")) bad.push(`${group[0]} seed ${seed}`);
        }
    return bad;
}

const GROUND = new Set(["crashed", "touchdown"]);
/** The registered report and readings. */
export function reading(fights) {
    const per = Object.fromEntries(ARMS.map((a) => {
        const F = fights.filter((f) => f.arm === a), all = F.flatMap((f) => f.fighters), ret = all.filter((x) => x.reentries.length);
        return [a, { fightsWithHit: F.filter((f) => f.roundsHit > 0).length, fightsSecondHit: F.filter((f) => f.secondHits > 0).length, of: F.length, hits: F.reduce((s, f) => s + f.roundsHit, 0),
            secondHits: F.reduce((s, f) => s + f.secondHits, 0), fired: all.reduce((s, x) => s + x.fired, 0), firedSecond: all.reduce((s, x) => s + x.firedSecond, 0),
            bomberDown: F.filter((f) => f.bomberStatus !== "airborne").length, toGunners: all.filter((x) => x.status === "destroyed").length,
            collidedFighter: all.filter((x) => x.status === "collided" && x.collidedWith === "fighter").length, collidedBomber: all.filter((x) => x.status === "collided" && x.collidedWith === "bomber").length,
            toGround: all.filter((x) => GROUND.has(x.status)).length, flying: all.filter((x) => x.status === "airborne").length,
            left: all.filter((x) => x.leftAt !== null).length, returners: ret.length, returnersFired: ret.filter((x) => x.firedSecond > 0).length, firedSecondAny: all.filter((x) => x.firedSecond > 0).length,
            returnersToGunners: ret.filter((x) => x.status === "destroyed").length }];
    }));
    const B = per.behind, r = (k) => ({
        fire: per[k].firedSecondAny >= B.firedSecondAny + BARS.fire ? "IT GETS TO FIRE" : "NOT SHOWN",
        hurts: per[k].fightsSecondHit >= B.fightsSecondHit + BARS.hurts ? "IT HURTS THE BOMBER" : "NOT SHOWN",
        lives: per[k].returnersToGunners <= B.returnersToGunners - BARS.lives ? "IT LIVES LONGER" : "NOT SHOWN" });
    return { per, void: firstPass(fights), high: r("high"), low: r("low") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights);
        console.log(r.void.length ? `FIRST-PASS CHECK FAILED -- THE ROUND IS VOID: ${r.void.join(", ")}` : "first-pass check: every fighter's first leave is the same in the three arms on every seed (64 groups)");
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} fights (second-pass hit in ${p.fightsSecondHit}), ${p.hits} rounds hit (${p.secondHits} second pass) from ${p.fired} fired (${p.firedSecond} second pass), bomber down ${p.bomberDown}; to the gunners ${p.toGunners}, collided with a fighter ${p.collidedFighter}, with the bomber ${p.collidedBomber}, to the ground ${p.toGround}, still flying ${p.flying}; left 600 m ${p.left}, came back ${p.returners}, fired on the second pass ${p.firedSecondAny} (returners ${p.returnersFired}), returners lost to the gunners ${p.returnersToGunners}`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits (${f.secondHits} second pass), bomber ${f.bomberStatus} at ${f.t.toFixed(1)} s; ${f.fighters.map((x) => `${x.id} ${x.status}${x.collidedWith ? " (" + x.collidedWith + ")" : ""}${x.killedAt !== null ? " at " + x.killedAt.toFixed(1) : ""} fired ${x.fired}/${x.firedSecond}${x.reentries.length ? " back " + x.reentries.map((e) => e.back.toFixed(0)).join("/") : ""}`).join("; ")}`);
        for (const k of ["high", "low"]) { console.log(`READING 1 (guns in), ${k.toUpperCase()} against BEHIND: ${r[k].fire}`); console.log(`READING 2 (the bomber), ${k.toUpperCase()} against BEHIND: ${r[k].hurts}`); console.log(`READING 3 (survival), ${k.toUpperCase()} against BEHIND: ${r[k].lives}`); }
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberSecondPassAngle: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberSecondPassAngle.mjs", registered: "docs/BOMBER-SECOND-PASS-ANGLE.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, reachM: REACH_M, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
