// WebGLEngine/tools/ship/bomberSecondPass.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HEAD-ON TRAINERS' SECOND PASS (registered first in docs/BOMBER-HEAD-ON-SECOND-PASS.md, before this code). The one change is the fight's length, 90 s to 300 s: the pursuit already turns a
// trainer back after its pass (the registration says why it found that in the code), and 90 s is too short for it to arrive. Four arms over seeds 501-532: HEAD-ON 90 s and 300 s, each with the
// gunners firing and SILENT, every one the default fight (parts trigger on). Writes brain/rig-results/bomber-head-on-second-pass.json and prints nothing of what it found (committed unread, then
// read once by --read).
//   node tools/ship/bomberSecondPass.mjs           flies the 128 fights and writes the file (refused if it is already there)
//   node tools/ship/bomberSecondPass.mjs --read    prints the registered report, the determinism check and the readings from the file
// The gate is tools/ship/bomberSecondPass-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-head-on-second-pass.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 501 + i));
export const SHORT = 90, LONG = 300;
export const ARMS = Object.freeze(["head-on-90", "head-on-300", "silent+head-on-90", "silent+head-on-300"]);
/** The reach a re-entry is counted at (metres from the bomber's centre). */
export const REACH_M = 600;
/** The readings' bars, the attack-direction round's: fights with a hit (of 32), trainers lost to the gunners (of 96); and the share of the 90 s survivors that must come back. */
export const BARS = Object.freeze({ hurts: 6, costs: 8, comeBack: 0.5 });
export const secondsOf = (arm) => (arm.endsWith("-300") ? LONG : SHORT);
export const silentArm = (arm) => arm.startsWith("silent+");

/** The arena for an arm: build()'s default head-on fight, changed only in its length and, for a silent arm, in the bomber's seats never firing. */
export function armArena(seed, arm, seconds = secondsOf(arm)) {
    const b = BF.build(seed, "head-on", { bomberRadiusScale: null, fighterClass: "trainer", scale: 2, gunners: "regular", seconds });
    if (b.partsTrigger !== true) throw new Error("bomberSecondPass: the registered fight flies the parts trigger, the default");
    if (silentArm(arm)) for (const st of b.arena.crafts[0].seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); st.silenced = true; }
    return b;
}

/**
 * A fighter's re-entries from its range samples [[t, range], ...]: it is IN once within REACH_M; it has LEFT once beyond it after being in; it RE-ENTERS when it is within again after leaving.
 * Returns [{ left, back }] -- the time it left and the time it came back -- for every re-entry.
 */
export function reentries(samples, reach = REACH_M) {
    const out = []; let state = "never", leftAt = null;
    for (const [t, r] of samples) {
        if (state === "never" && r < reach) state = "in";
        else if (state === "in" && r >= reach) { state = "out"; leftAt = t; }
        else if (state === "out" && r < reach) { out.push({ left: leftAt, back: t }); state = "in"; }
    }
    return out;
}

const snap = (arena, roundsHit) => ({ t: Math.round(arena.t * 1000) / 1000, roundsHit, fighters: BF.tally(arena).fighters.map((f) => ({ id: f.id, status: f.status, fired: f.fired, held: f.held, killedAt: f.killedAt })),
    bomber: BF.tally(arena).bomber.status });

/** One fight of an arm, flown to its end: the end, the state at SHORT s (the determinism check), each fighter's re-entries, and the hits after SHORT s. */
export function flyArm(seed, arm, seconds = secondsOf(arm)) {
    const { arena } = armArena(seed, arm, seconds), bomber = arena.crafts[0], fighters = arena.crafts.slice(1), withWhom = new Map(), series = new Map(fighters.map((c) => [c.id, []]));
    let roundsHit = 0, hitsAfter = 0, at90 = null;
    while (!arena.done) {
        if (!at90 && arena.t >= SHORT - 1e-9) at90 = snap(arena, roundsHit);
        if (bomber.status === "airborne") for (const c of fighters) if (c.status === "airborne") { const p = c.state.pos, q = bomber.state.pos; series.get(c.id).push([arena.t, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])]); }
        A.stepArena(arena);
        for (const h of arena.events) {
            if (h.type === "hit" && h.victim === bomber.id && !h.friendly) { roundsHit += 1; if (arena.t > SHORT) hitsAfter += 1; }
            if (h.type === "collision") withWhom.set(h.craft, h.with);
        }
    }
    const end = snap(arena, roundsHit);
    if (!at90) at90 = end;   // a fight over before SHORT s: its end is its state at SHORT s
    return { seed, arm, seconds, over: arena.over, t: arena.t, roundsHit, hitsAfter90: hitsAfter, bomberStatus: end.bomber, bomberDownAt: bomber.killedAt, at90,
        fighters: end.fighters.map((f) => ({ ...f, collidedWith: withWhom.has(f.id) ? (withWhom.get(f.id) === bomber.id ? "bomber" : "fighter") : null,
            reentries: reentries(series.get(f.id)).map((e) => ({ left: Math.round(e.left * 100) / 100, back: Math.round(e.back * 100) / 100 })) })) };
}

const GROUND = new Set(["crashed", "touchdown"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const endOf = (f) => JSON.stringify({ roundsHit: f.roundsHit, bomber: f.bomberStatus, fighters: f.fighters.map(({ id, status, fired, held, killedAt }) => ({ id, status, fired, held, killedAt })) });
const at90Of = (f) => JSON.stringify({ roundsHit: f.at90.roundsHit, bomber: f.at90.bomber, fighters: f.at90.fighters });

/** The determinism check: for every seed, the 300 s fight's state at 90 s is the 90 s fight's end (firing and silent). Returns the seeds that differ, per pair. */
export function determinism(fights) {
    const bad = [];
    for (const [s90, s300] of [["head-on-90", "head-on-300"], ["silent+head-on-90", "silent+head-on-300"]])
        for (const seed of new Set(fights.map((f) => f.seed))) {
            const a = fights.find((f) => f.arm === s90 && f.seed === seed), b = fights.find((f) => f.arm === s300 && f.seed === seed);
            if (!a || !b || endOf(a) !== at90Of(b)) bad.push(`${s300} seed ${seed}`);
        }
    return bad;
}

/** The registered report and readings. */
export function reading(fights) {
    const per = Object.fromEntries(ARMS.map((a) => {
        const F = fights.filter((f) => f.arm === a), all = F.flatMap((f) => f.fighters), fired = all.reduce((s, x) => s + x.fired, 0), hits = F.reduce((s, f) => s + f.roundsHit, 0);
        const flyingAt90 = F.flatMap((f) => f.at90.fighters.filter((x) => x.status === "airborne").map((x) => `${f.seed}:${x.id}`));
        const cameBack = F.flatMap((f) => f.fighters.filter((x) => x.reentries.length && f.at90.fighters.find((y) => y.id === x.id).status === "airborne").map((x) => `${f.seed}:${x.id}`));
        return [a, { fightsWithHit: F.filter((f) => f.roundsHit > 0).length, of: F.length, hits, fired, bomberDown: F.filter((f) => f.bomberStatus !== "airborne").length,
            toGunners: all.filter((x) => x.status === "destroyed").length, collidedFighter: all.filter((x) => x.status === "collided" && x.collidedWith === "fighter").length,
            collidedBomber: all.filter((x) => x.status === "collided" && x.collidedWith === "bomber").length, toGround: all.filter((x) => GROUND.has(x.status)).length, flying: all.filter((x) => x.status === "airborne").length,
            reentered: all.filter((x) => x.reentries.length).length, flyingAt90: flyingAt90.length, cameBack: cameBack.length,
            medianOutS: median(all.flatMap((x) => x.reentries.map((e) => e.back - e.left))), hitsAfter90: F.reduce((s, f) => s + f.hitsAfter90, 0) }];
    }));
    const L = per["head-on-300"], S = per["head-on-90"];
    return { per, void: determinism(fights),
        r1: L.flyingAt90 && L.cameBack >= BARS.comeBack * L.flyingAt90 ? "THEY COME BACK" : "NOT SHOWN",
        r2: L.fightsWithHit >= S.fightsWithHit + BARS.hurts ? "THE SECOND PASS HURTS THE BOMBER" : "NOT SHOWN",
        r3: L.toGunners >= S.toGunners + BARS.costs ? "IT COSTS THE TRAINERS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights);
        console.log(r.void.length ? `DETERMINISM CHECK FAILED -- THE ROUND IS VOID: ${r.void.join(", ")}` : "determinism check: every 300 s fight at 90 s is its 90 s fight's end, to the number (64 pairs)");
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} fights, ${p.hits} rounds hit from ${p.fired} fired (${p.hitsAfter90} after 90 s), bomber down ${p.bomberDown}; fighters to the gunners ${p.toGunners}, collided with a fighter ${p.collidedFighter}, with the bomber ${p.collidedBomber}, to the ground ${p.toGround}, still flying ${p.flying}; flying at 90 s ${p.flyingAt90}, of them came back within ${REACH_M} m ${p.cameBack}; fighters that re-entered ${p.reentered}, median ${p.medianOutS === null ? "-" : p.medianOutS.toFixed(1)} s out before coming back`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits (${f.hitsAfter90} after 90 s), bomber ${f.bomberStatus} at ${f.t.toFixed(1)} s; ${f.fighters.map((x) => `${x.id} ${x.status}${x.collidedWith ? " (" + x.collidedWith + ")" : ""}${x.killedAt !== null ? " at " + x.killedAt.toFixed(1) : ""} fired ${x.fired}${x.reentries.length ? " back " + x.reentries.map((e) => e.back.toFixed(0)).join("/") : ""}`).join("; ")}`);
        console.log(`READING 1 (the turn back): ${r.r1}`); console.log(`READING 2 (the bomber): ${r.r2}`); console.log(`READING 3 (the cost): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberSecondPass: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberSecondPass.mjs", registered: "docs/BOMBER-HEAD-ON-SECOND-PASS.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, reachM: REACH_M, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
