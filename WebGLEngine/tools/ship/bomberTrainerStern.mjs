// WebGLEngine/tools/ship/bomberTrainerStern.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE TRAINERS' STERN ATTACK NEVER HITS THE BOMBER (backlog bomber-trainer-stern-no-hit; registered first in docs/BOMBER-TRAINER-STERN.md, before this code).
// Four arms over seeds 101-108 -- BASE (the sweep's fight), SILENT (the bomber's seats never fire), WIDE (the fighters' trigger tolerance x 3), SILENT + WIDE -- each fighter logged every tick
// from the states the tick started with. Writes brain/rig-results/bomber-trainer-stern.json and prints nothing of what it found (the file is committed unread, then read once by --read).
//   node tools/ship/bomberTrainerStern.mjs           flies the 32 fights and writes the file (refused if it is already there)
//   node tools/ship/bomberTrainerStern.mjs --read    prints the registered report and the reading from the file
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-trainer-stern.json");
export const SEEDS = Object.freeze([101, 102, 103, 104, 105, 106, 107, 108]);
export const ARMS = Object.freeze(["base", "silent", "wide", "silent+wide"]);
export const WIDE_TOLERANCE = 3, REACH = D.MAX_RANGE, TRACE_EVERY = 15;   // the trace kept in the file every 15 ticks (0.5 s); every summary is from every tick

/** The arena for an arm: build()'s, changed only as the registration says, before its first tick. */
export function armArena(seed, arm) {
    const b = BF.build(seed, "stern", { bomberRadiusScale: null, fighterClass: "trainer", scale: 2, gunners: "regular", partsTrigger: false }), ar = b.arena;
    if (arm.includes("silent")) for (const st of ar.crafts[0].seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); }
    if (arm.includes("wide")) for (const c of ar.crafts.slice(1)) c.guide = { ...c.guide, fireTolerance: WIDE_TOLERANCE };
    return b;
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], norm = (a) => Math.hypot(a[0], a[1], a[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** One fight of an arm, flown with every fighter logged each tick. */
export function flyLogged(seed, arm) {
    const { arena } = armArena(seed, arm), bomber = arena.crafts[0], fs_ = arena.crafts.slice(1), dt = arena.dt;
    const S = new Map(fs_.map((c) => [c.id, { id: c.id, firstIn: null, inTicks: 0, closest: Infinity, fireTicks: 0, heldTicks: 0, minMiss: Infinity, in1: 0, in3: 0, breakTicks: 0, ticks: 0, hits: 0, trace: [] }]));
    while (!arena.done) {
        const t = arena.i * dt, pre = new Map();
        for (const c of fs_) {
            if (c.status !== "airborne" || bomber.status !== "airborne") continue;
            const me = c.state, foe = bomber.state, los = sub(foe.pos, me.pos), range = norm(los), closing = range > 1e-9 ? -dot(sub(foe.vel, me.vel), los) / range : 0;
            const fc = D.fireControl(me, foe, c.gun, c.spec, bomber.aimRadius, c.guide), br = !!D.pursuit(me, foe, c.spec, c.guide).breaking;
            pre.set(c.id, { range, closing, fc, br, alt: me.pos[2], fired: c.gun.fired });
        }
        A.stepArena(arena);
        for (const h of arena.events) if (h.type === "hit" && h.victim === bomber.id && S.has(h.shooter)) S.get(h.shooter).hits += 1;
        for (const [id, p] of pre) {
            const s = S.get(id), c = fs_.find((x) => x.id === id); s.ticks += 1;
            if (p.range < s.closest) s.closest = p.range;
            if (p.br) s.breakTicks += 1;
            if (p.range <= REACH) { s.inTicks += 1; if (s.firstIn === null) s.firstIn = t; if (p.fc.miss < s.minMiss) s.minMiss = p.fc.miss; if (p.fc.miss <= bomber.aimRadius) s.in1 += 1; if (p.fc.miss <= 3 * bomber.aimRadius) s.in3 += 1; }
            if (c.last && c.last.held) s.heldTicks += 1;
            if (c.last && (c.last.fire || c.last.held)) s.fireTicks += 1;
            if (arena.i % TRACE_EVERY === 1) s.trace.push([+t.toFixed(2), +p.range.toFixed(1), +p.closing.toFixed(2), p.br ? 1 : 0, p.fc.fire ? 1 : 0, Number.isFinite(p.fc.miss) ? +p.fc.miss.toFixed(1) : null, c.last && c.last.held ? 1 : 0, c.gun.fired, +p.alt.toFixed(1)]);
        }
    }
    const tl = BF.tally(arena);
    return { seed, arm, aimRadius: bomber.aimRadius, bomberAltitude: arena.crafts[0].state.pos[2], over: arena.over, t: arena.t, winner: tl.winner, hitsOnBomber: tl.hitsOnBomber, bomberStatus: tl.bomber.status,
        fighters: fs_.map((c) => { const s = S.get(c.id), f = tl.fighters.find((x) => x.id === c.id);
            return { id: c.id, status: f.status, endedAt: f.status === "airborne" ? null : (f.killedAt ?? null), fired: f.fired, hitsOnBomber: s.hits, friendlyHits: f.friendlyHits, held: f.held,
                firstIn: s.firstIn, inSeconds: +(s.inTicks * dt).toFixed(2), closest: +s.closest.toFixed(1), fireTicks: s.fireTicks, heldTicks: s.heldTicks, minMiss: Number.isFinite(s.minMiss) ? +s.minMiss.toFixed(2) : null,
                within1: s.inTicks ? +(s.in1 / s.inTicks).toFixed(3) : null, within3: s.inTicks ? +(s.in3 / s.inTicks).toFixed(3) : null, breaking: s.ticks ? +(s.breakTicks / s.ticks).toFixed(3) : null, flownSeconds: +(s.ticks * dt).toFixed(2),
                traceColumns: "t, range, closing, breaking, fireControl.fire, miss, held, rounds fired so far, altitude", trace: s.trace }; }) };
}

const GROUND = new Set(["crashed", "touchdown"]);
/** The registered reading from the fights: per arm the fights with a hit (of 8), and the first arm, in the registered order, at 6 or more. */
export function reading(fights) {
    const per = Object.fromEntries(ARMS.map((a) => { const F = fights.filter((f) => f.arm === a);
        return [a, { fightsWithHit: F.filter((f) => f.hitsOnBomber > 0).length, of: F.length, hits: F.reduce((s, f) => s + f.hitsOnBomber, 0), bomberDown: F.filter((f) => f.bomberStatus !== "airborne").length,
            toGunners: F.reduce((s, f) => s + f.fighters.filter((x) => x.status === "destroyed").length, 0), toGround: F.reduce((s, f) => s + f.fighters.filter((x) => GROUND.has(x.status)).length, 0),
            collided: F.reduce((s, f) => s + f.fighters.filter((x) => x.status === "collided").length, 0), flying: F.reduce((s, f) => s + f.fighters.filter((x) => x.status === "airborne").length, 0) }]; }));
    const name = { silent: "THE GUNNERS", wide: "THE TRIGGER", "silent+wide": "THE GUNNERS AND THE TRIGGER TOGETHER" };
    const first = ["silent", "wide", "silent+wide"].find((a) => per[a].fightsWithHit >= 6);
    const inPart = ARMS.filter((a) => a !== "base" && per[a].fightsWithHit >= 3 && per[a].fightsWithHit <= 5);
    return { per, reading: first ? name[first] : "THE GUIDANCE", inPart };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} fights, ${p.hits} hits, bomber down ${p.bomberDown}; fighters to the gunners ${p.toGunners}, to the ground ${p.toGround}, collided ${p.collided}, still flying ${p.flying}`); }
        for (const f of J.fights) for (const x of f.fighters) console.log(`  ${f.arm} seed ${f.seed} fighter ${x.id}: ${x.status}${x.endedAt !== null ? ` at ${x.endedAt.toFixed(1)} s` : ""}, flown ${x.flownSeconds} s; inside 450 m from ${x.firstIn === null ? "never" : x.firstIn.toFixed(1) + " s"} for ${x.inSeconds} s, closest ${x.closest} m; trigger says fire ${x.fireTicks} ticks (held ${x.heldTicks}), fired ${x.fired}, hits ${x.hitsOnBomber}, friendly ${x.friendlyHits}; min miss ${x.minMiss} m (aim radius ${f.aimRadius.toFixed(2)}), within 1 radius ${x.within1}, within 3 ${x.within3}; breaking ${x.breaking}`);
        console.log(`READING: ${r.reading}${r.inPart.length ? `; IN PART: ${r.inPart.join(", ")}` : ""}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberTrainerStern: ${OUT} is already there -- the diagnostic has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyLogged(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberTrainerStern.mjs", registered: "docs/BOMBER-TRAINER-STERN.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, wideTolerance: WIDE_TOLERANCE, traceEvery: TRACE_EVERY, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
