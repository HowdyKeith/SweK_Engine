// WebGLEngine/tools/ship/bomberSecondPassPhase.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHERE THE SECOND PASS FROM ABOVE OR BELOW IS STOPPED (registered first in docs/BOMBER-SECOND-PASS-PHASE.md, before this code). NO CHANGE TO THE FIGHT: the angle round's three firing arms
// (tools/ship/bomberSecondPassAngle.mjs's armArena and height rule, imported, unchanged) over seeds 701-732, 400 s. It RECORDS, for every trainer lost to the gunners, its phase at the tick it was
// destroyed (FIRST, HELD, RELEASED; RETURNED in BEHIND) and where it was: the range to the bomber and the angle off the bomber's straight-back axis in the bomber's body frame (the tail turret
// reaches 0.6 rad of it). Writes brain/rig-results/bomber-second-pass-phase.json and prints nothing of what it found (committed unread, then read once by --read).
//   node tools/ship/bomberSecondPassPhase.mjs           flies the 96 fights and writes the file (refused if it is already there)
//   node tools/ship/bomberSecondPassPhase.mjs --read    prints the registered report, the first-pass check and the readings
// The gate is tools/ship/bomberSecondPassPhase-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { worldToBody } from "../../physics/mechanics/rigidBody6dof.mjs";
import * as ANG from "./bomberSecondPassAngle.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-second-pass-phase.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 701 + i));
export const ARMS = Object.freeze(["behind", "high", "low"]);
/** The tail turret's cone (rad off straight back; physics/mechanics/bomber.mjs SEATS_B29's tail arc), and the share a reading needs. */
export const TAIL_CONE = 0.6, SHARE = 2 / 3;

/** The angle (rad) of a point off the bomber's straight-back axis, in the bomber's body frame (+X forward): 0 dead astern, pi dead ahead. */
export function offTail(bomberState, pos) {
    const v = [pos[0] - bomberState.pos[0], pos[1] - bomberState.pos[1], pos[2] - bomberState.pos[2]], b = worldToBody(bomberState.q, v), n = Math.hypot(b[0], b[1], b[2]);
    return n > 1e-9 ? Math.acos(Math.max(-1, Math.min(1, -b[0] / n))) : 0;
}

/** A loss's phase from whether it had left 600 m, its arm's offset and the height rule's phase at the tick: FIRST | RETURNED (offset 0) | HELD | RELEASED. */
export function phaseOf(left, offset, rulePhase) {
    if (!left) return "FIRST";
    if (offset === 0) return "RETURNED";
    return rulePhase === "released" ? "RELEASED" : "HELD";
}

/** One fight of an arm: the angle round's arena, flown to its end, every loss to the gunners recorded where and in what phase it happened (from the states the tick started with). */
export function flyArm(seed, arm) {
    const { arena } = ANG.armArena(seed, arm), bomber = arena.crafts[0], fighters = arena.crafts.slice(1), offset = ANG.OFFSETS[arm];
    const reach = new Map(fighters.map((c) => [c.id, "never"])), leftAt = new Map(), back = new Map(), losses = [];
    while (!arena.done) {
        const before = new Map();
        if (bomber.status === "airborne") for (const c of fighters) if (c.status === "airborne") {
            const p = c.state.pos, q = bomber.state.pos, r = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), st = reach.get(c.id);
            if (st === "never" && r < ANG.REACH_M) reach.set(c.id, "in");
            else if (st === "in" && r >= ANG.REACH_M) { reach.set(c.id, "out"); if (!leftAt.has(c.id)) leftAt.set(c.id, arena.t); }
            else if (st === "out" && r < ANG.REACH_M) { reach.set(c.id, "in"); if (!back.has(c.id)) back.set(c.id, arena.t); }
            before.set(c.id, { pos: [...p], range: r, angle: offTail(bomber.state, p), rule: c.pilot.phase(), above: p[2] - q[2] });
        }
        A.stepArena(arena);
        for (const h of arena.events) if (h.type === "kill" && h.craft !== bomber.id && before.has(h.craft)) {
            const c = fighters.find((x) => x.id === h.craft), b = before.get(h.craft);
            if (c.status === "destroyed") losses.push({ id: h.craft, t: Math.round(h.t * 1000) / 1000, phase: phaseOf(leftAt.has(h.craft), offset, b.rule), returned: back.has(h.craft),
                range: Math.round(b.range * 10) / 10, angle: Math.round(b.angle * 10000) / 10000, above: Math.round(b.above * 10) / 10, outsideTail: b.angle > TAIL_CONE });
        }
    }
    return { seed, arm, t: arena.t, bomberStatus: BF.tally(arena).bomber.status, leftAt: fighters.map((c) => (leftAt.has(c.id) ? Math.round(leftAt.get(c.id) * 1e6) / 1e6 : null)), losses,
        fighters: BF.tally(arena).fighters.map((f) => ({ id: f.id, status: f.status, fired: f.fired })) };
}

/** The first-pass check: each fighter's first leave is the same in the three arms on every seed. */
export function firstPass(fights) {
    const bad = [];
    for (const seed of new Set(fights.map((f) => f.seed))) {
        const sig = ARMS.map((a) => { const f = fights.find((x) => x.arm === a && x.seed === seed); return f ? JSON.stringify(f.leftAt) : "missing"; });
        if (new Set(sig).size !== 1 || sig.includes("missing")) bad.push(`seed ${seed}`);
    }
    return bad;
}

const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
/** The registered report and readings: on the second-pass losses (lost to the gunners after a first leave) of HIGH and LOW. */
export function reading(fights) {
    const per = Object.fromEntries(ARMS.map((a) => {
        const L = fights.filter((f) => f.arm === a).flatMap((f) => f.losses), second = L.filter((x) => x.phase !== "FIRST"), count = (ph) => second.filter((x) => x.phase === ph).length;
        return [a, { losses: L.length, first: L.length - second.length, second: second.length, held: count("HELD"), released: count("RELEASED"), returned: count("RETURNED"),
            outsideTail: second.filter((x) => x.outsideTail).length, medianAngle: median(second.map((x) => x.angle)), medianRange: median(second.map((x) => x.range)),
            medianAbove: median(second.map((x) => x.above)), firedAny: fights.filter((f) => f.arm === a).flatMap((f) => f.fighters).reduce((s, x) => s + x.fired, 0) }];
    }));
    const r = (k) => { const p = per[k]; return {
        where: p.second && p.held >= SHARE * p.second ? "STOPPED ON THE APPROACH" : p.second && p.released >= SHARE * p.second ? "STOPPED IN THE RUN" : "BOTH",
        tail: p.second && p.outsideTail >= SHARE * p.second ? "OUTSIDE THE TAIL'S CONE" : "NOT SHOWN" }; };
    return { per, void: firstPass(fights), high: r("high"), low: r("low") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights);
        console.log(r.void.length ? `FIRST-PASS CHECK FAILED -- THE ROUND IS VOID: ${r.void.join(", ")}` : "first-pass check: every fighter's first leave is the same in the three arms on every seed (32 seeds)");
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: losses to the gunners ${p.losses} (first pass ${p.first}, second pass ${p.second}: held ${p.held}, released ${p.released}, returned ${p.returned}); outside the tail's cone ${p.outsideTail} of ${p.second}; median angle off the tail ${p.medianAngle === null ? "-" : p.medianAngle.toFixed(3)} rad, range ${p.medianRange === null ? "-" : p.medianRange.toFixed(0)} m, height above the bomber ${p.medianAbove === null ? "-" : p.medianAbove.toFixed(0)} m; rounds fired in all ${p.firedAny}`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.losses.map((x) => `${x.id} ${x.phase} at ${x.t.toFixed(0)} s, ${x.range.toFixed(0)} m, ${x.angle.toFixed(2)} rad${x.outsideTail ? " (outside the tail)" : ""}`).join("; ") || "no losses"}`);
        for (const k of ["high", "low"]) { console.log(`READING 1 (where it is stopped), ${k.toUpperCase()}: ${r[k].where}`); console.log(`READING 2 (which guns could reach), ${k.toUpperCase()}: ${r[k].tail}`); }
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberSecondPassPhase: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberSecondPassPhase.mjs", registered: "docs/BOMBER-SECOND-PASS-PHASE.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
