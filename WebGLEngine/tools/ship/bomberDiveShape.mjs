// WebGLEngine/tools/ship/bomberDiveShape.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A SHORTER AND A STEEPER DIVE (registered first in docs/BOMBER-DIVE-SHAPE.md, before this code). The angle round's HIGH second pass with one change per arm: SHORTER is held at +150 m and released
// under 150 m horizontally; STEEPER keeps HIGH's hold and release but its pilot after release is the PD autopilot with vsMax 12 m/s (the default 4). Over seeds 801-832, 400 s, the gunners firing
// and SILENT. Writes brain/rig-results/bomber-dive-shape.json and prints nothing of what it found (committed unread, then read once by --read).
//   node tools/ship/bomberDiveShape.mjs           flies the 192 fights and writes the file (refused if it is already there)
//   node tools/ship/bomberDiveShape.mjs --read    prints the registered report, the first-pass check and the readings
// The gate is tools/ship/bomberDiveShape-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as ANG from "./bomberSecondPassAngle.mjs";
import { offTail, phaseOf, TAIL_CONE } from "./bomberSecondPassPhase.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-dive-shape.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 801 + i));
export const SECONDS = 400, STEEP_VS = 12;
/** The arms: the hold height, the release distance (horizontal), and the sink rate the run's pilot may ask for. */
export const SHAPES = Object.freeze({ high: Object.freeze({ offset: 300, release: 300, vsMax: AF.AUTOPILOT_FLIGHT.vsMax }), shorter: Object.freeze({ offset: 150, release: 150, vsMax: AF.AUTOPILOT_FLIGHT.vsMax }),
    steeper: Object.freeze({ offset: 300, release: 300, vsMax: STEEP_VS }) });
export const ARMS = Object.freeze(["high", "shorter", "steeper", "silent+high", "silent+shorter", "silent+steeper"]);
export const BARS = Object.freeze({ fire: 10, hurts: 6, lives: 8 });
export const shapeOf = (arm) => arm.replace(/^silent\+/, "");
export const silentArm = (arm) => arm.startsWith("silent+");
/** The run's pilot for a sink rate: the trainer's own pilot at the default (the identity), else the same PD autopilot with only vsMax changed. */
export const runPilotFor = (vsMax, pilot) => (vsMax === AF.AUTOPILOT_FLIGHT.vsMax ? pilot : (s, t, w) => AF.decide(s, t, w, { vsMax }).controls);

/** The arena for an arm: build()'s default head-on fight at SECONDS, every fighter's pilot wrapped by the angle round's height rule with the arm's shape; silent arms' seats never fire. */
export function armArena(seed, arm, seconds = SECONDS, shapes = SHAPES) {   // `shapes`: 2026-12-09, docs/BOMBER-SHORT-DIVE.md; the default is this round's
    const b = BF.build(seed, "head-on", { bomberRadiusScale: null, fighterClass: "trainer", scale: 2, gunners: "regular", seconds }), bomber = b.arena.crafts[0], sh = shapes[shapeOf(arm)];
    if (b.partsTrigger !== true) throw new Error("bomberDiveShape: the registered fight flies the parts trigger, the default");
    for (const c of b.arena.crafts.slice(1)) { c.pilot = ANG.heightRule(c.pilot, bomber, sh.offset, ANG.REACH_M, sh.release, sh.runPilot ? sh.runPilot(bomber, c.pilot, c) : runPilotFor(sh.vsMax, c.pilot)); c.shape = sh; if (sh.runPilot) c.clock = () => b.arena.t; }   // runPilot (bomber, pilot) -> pilot: 2026-12-09, docs/BOMBER-GUN-DIVE.md
    if (silentArm(arm)) for (const st of bomber.seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); st.silenced = true; }
    return b;
}

/** One fight of an arm: per fighter its first leave, release, re-entries, rounds on the second pass, fate; per loss to the gunners its phase and where; the hits after their shooter's first leave. */
export function flyArm(seed, arm, seconds = SECONDS, shapes = SHAPES) {
    const { arena } = armArena(seed, arm, seconds, shapes), bomber = arena.crafts[0], fighters = arena.crafts.slice(1), sh = shapes[shapeOf(arm)];
    const maxRun = new Map(), reach = new Map(fighters.map((c) => [c.id, "never"])), leftAt = new Map(), backAt = new Map(), releasedAt = new Map(), firedAtLeave = new Map(), firstSecondShot = new Map(), losses = [], withWhom = new Map();
    let roundsHit = 0, secondHits = 0;
    while (!arena.done) {
        const before = new Map();
        if (bomber.status === "airborne") for (const c of fighters) if (c.status === "airborne") {
            const p = c.state.pos, q = bomber.state.pos, r = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), st = reach.get(c.id);
            if (st === "never" && r < ANG.REACH_M) reach.set(c.id, "in");
            else if (st === "in" && r >= ANG.REACH_M) { reach.set(c.id, "out"); if (!leftAt.has(c.id)) { leftAt.set(c.id, arena.t); firedAtLeave.set(c.id, c.gun.fired); } }
            else if (st === "out" && r < ANG.REACH_M) { reach.set(c.id, "in"); if (!backAt.has(c.id)) backAt.set(c.id, arena.t); }
            if (c.pilot.phase() === "released" && !releasedAt.has(c.id)) releasedAt.set(c.id, arena.t);
            if (c.pilot.phase() === "released") { const v = Math.hypot(c.state.vel[0], c.state.vel[1], c.state.vel[2]); if (!(maxRun.get(c.id) >= v)) maxRun.set(c.id, v); }
            before.set(c.id, { range: r, angle: offTail(bomber.state, p), rule: c.pilot.phase(), above: p[2] - q[2], fired: c.gun.fired });
        }
        A.stepArena(arena);
        for (const c of fighters) if (leftAt.has(c.id) && !firstSecondShot.has(c.id) && c.gun.fired > firedAtLeave.get(c.id)) firstSecondShot.set(c.id, arena.t);
        for (const h of arena.events) {
            if (h.type === "hit" && h.victim === bomber.id && !h.friendly) { roundsHit += 1; if (leftAt.has(h.shooter)) secondHits += 1; }
            if (h.type === "collision") withWhom.set(h.craft, h.with);
            if (h.type === "kill" && h.craft !== bomber.id && before.has(h.craft)) {
                const c = fighters.find((x) => x.id === h.craft), b = before.get(h.craft);
                if (c.status === "destroyed") losses.push({ id: h.craft, t: Math.round(h.t * 1000) / 1000, phase: phaseOf(leftAt.has(h.craft), sh.offset, b.rule), range: Math.round(b.range * 10) / 10,
                    angle: Math.round(b.angle * 10000) / 10000, above: Math.round(b.above * 10) / 10, outsideTail: b.angle > TAIL_CONE });
            }
        }
    }
    const tl = BF.tally(arena), r3 = (v) => (v === undefined ? null : Math.round(v * 1000) / 1000);
    return { seed, arm, t: arena.t, roundsHit, secondHits, bomberStatus: tl.bomber.status, losses,
        fighters: tl.fighters.map((f) => ({ id: f.id, status: f.status, fired: f.fired, killedAt: f.killedAt, collidedWith: withWhom.has(f.id) ? (withWhom.get(f.id) === bomber.id ? "bomber" : "fighter") : null,
            leftAt: leftAt.has(f.id) ? Math.round(leftAt.get(f.id) * 1e6) / 1e6 : null, backAt: r3(backAt.get(f.id)), releasedAt: r3(releasedAt.get(f.id)), firstSecondShot: r3(firstSecondShot.get(f.id)),
            firedSecond: leftAt.has(f.id) ? f.fired - firedAtLeave.get(f.id) : 0, maxRunSpeed: maxRun.has(f.id) ? Math.round(maxRun.get(f.id) * 10) / 10 : null,
            ...(fighters.find((c) => c.id === f.id).extra ? { extra: fighters.find((c) => c.id === f.id).extra() } : {}) })) };   // extra: a craft's own record (2026-12-09, docs/BOMBER-BOOM-ZOOM.md)
}

/** The first-pass check: each fighter's first leave is the same in the three firing arms, and in the three silent arms, on every seed. */
export function firstPass(fights, arms = ARMS) {
    const bad = [];
    for (const group of [arms.slice(0, 3), arms.slice(3)]) for (const seed of new Set(fights.map((f) => f.seed))) {
        const sig = group.map((a) => { const f = fights.find((x) => x.arm === a && x.seed === seed); return f ? JSON.stringify(f.fighters.map((x) => x.leftAt)) : "missing"; });
        if (new Set(sig).size !== 1 || sig.includes("missing")) bad.push(`${group[0]} seed ${seed}`);
    }
    return bad;
}

const GROUND = new Set(["crashed", "touchdown"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
/** The registered report and readings. */
/** The per-arm report for any arm list (arms: the round's six); readings below are this round's. */
export function report(fights, arms = ARMS) {
    return Object.fromEntries(arms.map((a) => {
        const F = fights.filter((f) => f.arm === a), all = F.flatMap((f) => f.fighters), ret = all.filter((x) => x.backAt !== null), L = F.flatMap((f) => f.losses).filter((x) => x.phase !== "FIRST");
        const runEnd = all.filter((x) => x.releasedAt !== null).map((x) => { const ends = [x.firstSecondShot, x.status === "destroyed" ? x.killedAt : null].filter((v) => v !== null); return ends.length ? Math.min(...ends) - x.releasedAt : null; }).filter((v) => v !== null);
        return [a, { fightsWithHit: F.filter((f) => f.roundsHit > 0).length, fightsSecondHit: F.filter((f) => f.secondHits > 0).length, of: F.length, hits: F.reduce((s, f) => s + f.roundsHit, 0),
            secondHits: F.reduce((s, f) => s + f.secondHits, 0), fired: all.reduce((s, x) => s + x.fired, 0), firedSecond: all.reduce((s, x) => s + x.firedSecond, 0), bomberDown: F.filter((f) => f.bomberStatus !== "airborne").length,
            toGunners: all.filter((x) => x.status === "destroyed").length, collidedFighter: all.filter((x) => x.status === "collided" && x.collidedWith === "fighter").length,
            collidedBomber: all.filter((x) => x.status === "collided" && x.collidedWith === "bomber").length, toGround: all.filter((x) => GROUND.has(x.status)).length, flying: all.filter((x) => x.status === "airborne").length,
            released: all.filter((x) => x.releasedAt !== null).length, returners: ret.length, firedSecondAny: all.filter((x) => x.firedSecond > 0).length, returnersToGunners: ret.filter((x) => x.status === "destroyed").length,
            lossesHeld: L.filter((x) => x.phase === "HELD").length, lossesReleased: L.filter((x) => x.phase === "RELEASED").length, lossesOutsideTail: L.filter((x) => x.outsideTail).length, secondLosses: L.length,
            medianLossRange: median(L.map((x) => x.range)), medianLossAbove: median(L.map((x) => x.above)), medianRunS: median(runEnd) }];
    }));
}
export function reading(fights) {
    const per = report(fights);
    const H = per.high, r = (k) => ({ fire: per[k].firedSecondAny >= H.firedSecondAny + BARS.fire ? "IT GETS TO FIRE" : "NOT SHOWN",
        hurts: per[k].fightsSecondHit >= H.fightsSecondHit + BARS.hurts ? "IT HURTS THE BOMBER" : "NOT SHOWN",
        lives: per[k].returnersToGunners <= H.returnersToGunners - BARS.lives ? "IT LIVES LONGER" : "NOT SHOWN" });
    return { per, void: firstPass(fights), shorter: r("shorter"), steeper: r("steeper") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights), n = (v, d = 0) => (v === null ? "-" : v.toFixed(d));
        console.log(r.void.length ? `FIRST-PASS CHECK FAILED -- THE ROUND IS VOID: ${r.void.join(", ")}` : "first-pass check: every fighter's first leave is the same in the three arms on every seed (64 groups)");
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} (second-pass hit in ${p.fightsSecondHit}), ${p.hits} rounds hit (${p.secondHits} second pass) from ${p.fired} fired (${p.firedSecond} second pass), bomber down ${p.bomberDown}; to the gunners ${p.toGunners}, collided with a fighter ${p.collidedFighter}, with the bomber ${p.collidedBomber}, to the ground ${p.toGround}, flying ${p.flying}; released ${p.released}, came back ${p.returners}, fired on the second pass ${p.firedSecondAny}, returners lost to the gunners ${p.returnersToGunners}; second-pass losses ${p.secondLosses} (held ${p.lossesHeld}, released ${p.lossesReleased}, outside the tail ${p.lossesOutsideTail}), median ${n(p.medianLossRange)} m out and ${n(p.medianLossAbove)} m above; median run ${n(p.medianRunS, 1)} s`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits (${f.secondHits} second pass), bomber ${f.bomberStatus}; ${f.fighters.map((x) => `${x.id} ${x.status}${x.collidedWith ? " (" + x.collidedWith + ")" : ""}${x.killedAt !== null ? " at " + x.killedAt.toFixed(0) : ""} fired ${x.fired}/${x.firedSecond}${x.releasedAt !== null ? " released " + x.releasedAt.toFixed(0) : ""}`).join("; ")}`);
        for (const k of ["shorter", "steeper"]) { console.log(`READING 1 (guns in), ${k.toUpperCase()} against HIGH: ${r[k].fire}`); console.log(`READING 2 (the bomber), ${k.toUpperCase()} against HIGH: ${r[k].hurts}`); console.log(`READING 3 (survival), ${k.toUpperCase()} against HIGH: ${r[k].lives}`); }
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberDiveShape: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberDiveShape.mjs", registered: "docs/BOMBER-DIVE-SHAPE.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
