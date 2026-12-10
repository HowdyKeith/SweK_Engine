// WebGLEngine/tools/ship/bomberSyncDive.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE TRAINERS DIVE TOGETHER (registered first in docs/BOMBER-SYNC-DIVE.md, before this code). Returning trainers are held at the bomber's altitude + 300 m; under WAIT_RANGE (340 m) horizontally
// they WAIT, asked for the bomber's airspeed + 0.05 per metre over WAIT_POINT (320 m); a shared coordinator releases every waiting trainer into the gun-dive round's DIVE law (imported, unchanged)
// at the first tick every trainer still flying that has left 600 m is waiting, or the first has waited WAIT_MAX (45 s); a trainer that waits after a GO dives at once. Arms DIVE and SYNC, gunners
// firing and SILENT, seeds 1201-1232, 400 s. Writes brain/rig-results/bomber-sync-dive.json unread; --read reads it once.
// The gate is tools/ship/bomberSyncDive-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as DS from "./bomberDiveShape.mjs";
import * as GD from "./bomberGunDive.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-sync-dive.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 1201 + i));
export const HOLD = 300, WAIT_RANGE = 340, WAIT_POINT = 320, WAIT_GAIN = 0.05, WAIT_MAX = 45;

/** The coordinator of one fight (one per bomber): its crafts, whether it has said GO, and when the first trainer began to wait. */
const COORDS = new WeakMap();
export function coordinatorOf(bomber) {
    if (!COORDS.has(bomber)) COORDS.set(bomber, { crafts: [], go: false, goAt: null, firstWait: null });
    return COORDS.get(bomber);
}

/** GO? Every craft still flying whose height-rule phase is past "first" (it has left 600 m) is waiting -- or the first has waited WAIT_MAX. */
export function goNow(coord, t) {
    const back = coord.crafts.filter((c) => c.status === "airborne" && c.pilot.phase && c.pilot.phase() !== "first");
    return (back.length > 0 && back.every((c) => c.sync && c.sync.mode === "wait")) || (coord.firstWait !== null && t - coord.firstWait >= WAIT_MAX);
}

/** The SYNC run pilot: WAIT (held at +300 m, stationing at WAIT_POINT) until the coordinator says GO, then the DIVE law. Records on the craft: when it began to wait and when it dove. */
export function syncPilot(bomber, pilot, craft) {
    const coord = coordinatorOf(bomber), dive = GD.diveLaw(bomber), cruise = () => Math.hypot(bomber.state.vel[0], bomber.state.vel[1], bomber.state.vel[2]);
    coord.crafts.push(craft);
    craft.sync = { mode: "coming", waitAt: null, diveAt: null };   // "coming" until its first call (it has reached the wait ring): a trainer on its way is NOT waiting
    craft.extra = () => ({ waitAt: craft.sync.waitAt, diveAt: craft.sync.diveAt });
    return (state, target, wind) => {
        const t = craft.clock ? Math.round(craft.clock() * 1000) / 1000 : 0, s = craft.sync;
        if (s.waitAt === null) { s.waitAt = t; s.mode = "wait"; if (coord.firstWait === null) coord.firstWait = t; }
        if (s.mode === "wait" && (coord.go || goNow(coord, t))) { if (!coord.go) { coord.go = true; coord.goAt = t; } s.mode = "dive"; s.diveAt = t; }
        if (s.mode === "dive") return dive(state, target, wind);
        const q = bomber.state.pos, h = Math.hypot(state.pos[0] - q[0], state.pos[1] - q[1]);
        return pilot(state, { ...target, altitude: q[2] + HOLD, airspeed: cruise() + WAIT_GAIN * (h - WAIT_POINT) }, wind);
    };
}

export const SHAPES = Object.freeze({ dive: GD.SHAPES.dive, sync: Object.freeze({ offset: HOLD, release: WAIT_RANGE, vsMax: null, runPilot: (bomber, pilot, craft) => syncPilot(bomber, pilot, craft) }) });
export const ARMS = Object.freeze(["dive", "sync", "silent+dive", "silent+sync"]);
export const BARS = Object.freeze({ lives: 8, moreHits: 1.5, moreHitsMin: 20, down: 4 }), TOGETHER_SHARE = 0.5, CRASH_SHARE = 0.25;
export const flyArm = (seed, arm) => DS.flyArm(seed, arm, DS.SECONDS, SHAPES);

export function firstPass(fights) {
    const bad = [];
    for (const group of [["dive", "sync"], ["silent+dive", "silent+sync"]]) for (const seed of new Set(fights.map((f) => f.seed))) {
        const sig = group.map((a) => { const f = fights.find((x) => x.arm === a && x.seed === seed); return f ? JSON.stringify(f.fighters.map((x) => x.leftAt)) : "missing"; });
        if (new Set(sig).size !== 1 || sig.includes("missing")) bad.push(`${group[0]} seed ${seed}`);
    }
    return bad;
}
/** A fight's group: the largest number of its trainers that dove within one second of each other. */
export function groupSize(fight) {
    const ts = fight.fighters.map((x) => (x.extra ? x.extra.diveAt : null)).filter((v) => v !== null).sort((a, b) => a - b);
    let best = ts.length ? 1 : 0; for (let i = 0; i < ts.length; i++) { let n = 1; for (let j = i + 1; j < ts.length && ts[j] - ts[i] <= 1; j++) n++; best = Math.max(best, n); }
    return best;
}
const GROUND = new Set(["crashed", "touchdown"]);
export function checks(fights) {
    const F = fights.filter((f) => f.arm === "sync"), multi = F.filter((f) => f.fighters.filter((x) => x.extra && x.extra.diveAt !== null).length >= 2), together = multi.filter((f) => groupSize(f) >= 2).length;
    const rel = fights.filter((f) => f.arm === "silent+sync").flatMap((f) => f.fighters).filter((x) => x.releasedAt !== null), bad = rel.filter((x) => GROUND.has(x.status) || (x.status === "collided" && x.collidedWith === "bomber")).length;
    return { multi: multi.length, together, goesTogether: multi.length > 0 && together >= TOGETHER_SHARE * multi.length, released: rel.length, crashed: bad, flies: rel.length > 0 && bad < CRASH_SHARE * rel.length };
}
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function reading(fights) {
    const per = DS.report(fights, ARMS), ck = checks(fights);
    for (const a of ARMS) { const F = fights.filter((f) => f.arm === a);
        per[a].groups = F.map(groupSize).filter((n) => n >= 2).length; per[a].groupSizes = F.map(groupSize);
        per[a].medianWaitS = median(F.flatMap((f) => f.fighters).filter((x) => x.extra && x.extra.diveAt !== null && x.extra.waitAt !== null).map((x) => x.extra.diveAt - x.extra.waitAt)); }
    const D = per.dive, S = per.sync, v = !(ck.goesTogether && ck.flies);
    return { per, void: firstPass(fights), checks: ck,
        r1: v ? "VOID" : S.returnersToGunners <= D.returnersToGunners - BARS.lives ? "IT LIVES LONGER" : "NOT SHOWN",
        r2: v ? "VOID" : S.secondHits >= BARS.moreHits * D.secondHits && S.secondHits >= D.secondHits + BARS.moreHitsMin ? "IT HURTS THE BOMBER MORE" : "NOT SHOWN",
        r3: v ? "VOID" : S.bomberDown >= D.bomberDown + BARS.down ? "IT BRINGS THE BOMBER DOWN" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights), n = (v, d = 0) => (v === null || v === undefined ? "-" : v.toFixed(d));
        console.log(r.void.length ? `CHECK 1 FAILED -- THE ROUND IS VOID: ${r.void.join(", ")}` : "check 1, first pass: the same in both arms on every seed (64 groups)");
        console.log(`check 2, they go together: ${r.checks.goesTogether ? "yes" : "NO -- VOID"} (${r.checks.together} of ${r.checks.multi} fights with two or more diving had two or more dive within one second)`);
        console.log(`check 3, the rule flies: ${r.checks.flies ? "yes" : "NO -- VOID"} (${r.checks.crashed} of ${r.checks.released} released on the ground or in the bomber)`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} (second-pass hit in ${p.fightsSecondHit}), ${p.hits} rounds hit (${p.secondHits} second pass) from ${p.fired} fired (${p.firedSecond} second pass), bomber down ${p.bomberDown}; to the gunners ${p.toGunners}, collided with a fighter ${p.collidedFighter}, with the bomber ${p.collidedBomber}, to the ground ${p.toGround}, flying ${p.flying}; released ${p.released}, came back ${p.returners}, fired on the second pass ${p.firedSecondAny}, returners lost to the gunners ${p.returnersToGunners}; fights with a group dive ${p.groups}, median wait ${n(p.medianWaitS, 1)} s`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits (${f.secondHits} second pass), bomber ${f.bomberStatus}, group ${groupSize(f)}; ${f.fighters.map((x) => `${x.id} ${x.status}${x.killedAt !== null ? " at " + x.killedAt.toFixed(0) : ""} fired ${x.fired}/${x.firedSecond}${x.extra && x.extra.diveAt !== null ? " dove " + x.extra.diveAt.toFixed(0) : ""}`).join("; ")}`);
        console.log(`READING 1 (survival): ${r.r1}`); console.log(`READING 2 (more fire on the bomber): ${r.r2}`); console.log(`READING 3 (the bomber): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberSyncDive: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberSyncDive.mjs", registered: "docs/BOMBER-SYNC-DIVE.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
