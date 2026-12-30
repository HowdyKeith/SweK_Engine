// WebGLEngine/world/flyYoung.mjs -- 2026-12-29 -- THE YOUNG OF THE VOXEL WORLD'S FLIES, TO BE SEEN: eggs, grubs and pupae have a place in the land, and what they do there. The owner: "See the young flies".
//   createYoung({ solid, random, foods, spot }) -> { all, husks, step(dt, family), of(person), cradle(person) }
//     foods(): the swarm's food (world/flySwarm.mjs). spot(person): where one is put whom nobody saw being laid, for a family comes back without its places: the land may be another one. In the fly's lengths, in the air: it drops from there
//     all: [{ person, stage, t: how far it is in that stage, 0..1, long: millimetres, o, n, f: where, what is up for it and which way it faces, phase: of its crawl, eats }]
//     cradle(person): where its pupa is, for whoever comes out of it. husks: the empty cases, which stay a while
// WHO IS THERE and what it is, is world/flyLife.mjs's. AS IN REAL FRUIT FLIES: the lengths; that eggs lie where the mother sat; that grubs crawl to the food and eat most of the time; that before it turns into a pupa a grub leaves the food and looks for
// another place, up a wall too; that the pupa is stuck where it is, pale at first and then brown. A RULE HERE: how fast they crawl, and how far they know of food. What they eat is not taken from the block: it is there for the flies, whose numbers hang on it.
// Nobody treads on them and no fly sees them. Pure: no page, no clock, no Math.random. Drawn by ui/flyYoungBody.mjs. Gate: tools/ship/flyYoung-selfcheck.mjs.
"use strict";
import { GROWN, STAGES, stageOf } from "./flyLife.mjs"; import { HALF, U, tracer } from "./voxelFly.mjs"; import { bend, creep, spin } from "../ui/flyClimb.mjs";
export const LONG = Object.freeze({ egg: [0.5, 0.5], grub: [0.7, 4], pupa: [3, 3] }), CRAWL = 11, KNOWS = 24, HUSK = 90, LEAVES = 0.75;   // millimetres, at the beginning and at the end; units a second; blocks; seconds an empty case stays; from when on a grub looks for a place for its pupa
const RAD = Math.PI / 180, WET = new Set([10, 11, 12]), go = (a, v, k) => [a[0] + k * v[0], a[1] + k * v[1], a[2] + k * v[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], less = (a, b) => a.map((v, i) => v - b[i]);
/** How far somebody is in the stage it is in, 0..1. */
export function ageIn(p, day) { const age = day - p.born, stage = stageOf(p, day), i = STAGES.findIndex(([s]) => s === stage); if (i < 0) return 1; const from = i ? STAGES[i - 1][1] : 0; return Math.max(0, Math.min(1, (age - from) / (STAGES[i][1] - from))); }
export function createYoung({ solid, random, foods = () => [], spot = () => null }) {
    const all = [], husks = [], trace = tracer(solid), block = (p) => solid.at(Math.floor(p[0] / U), Math.floor(p[2] / U), -Math.floor(p[1] / U) - 1), firm = (o, n) => { const id = block(go(o, n, -(HALF + 4))); return id !== 0 && !WET.has(id); }, dry = (o) => !WET.has(block(o)), good = () => true;
    /** Where the mother sits; or, in the air, somewhere from where it drops. */
    function laid(p, m) { if (m && m.state === "sits") { const { f, u } = m.body(), back = trace(m.o, go(m.o, f, -0.7 * U)); return { o: firm(back.endpos, u) ? back.endpos : [...m.o], n: [...u], f: spin(f, u, 360 * RAD * random()), falls: false }; } const o = m ? m.o : spot(p); return o && { o: [...o], n: [0, 0, 1], f: spin([1, 0, 0], [0, 0, 1], 360 * RAD * random()), falls: true }; }
    /** Down to the first thing it can lie on. Where the land is not loaded it waits. */
    function drop(k, dt) { k.fall = Math.min(400, k.fall + 400 * dt); const m = trace(k.o, go(k.o, [0, 0, -1], k.fall * dt)); if (m.startsolid) { k.o = go(k.o, [0, 0, 1], U / 4); k.fall = 0; if (k.o[2] > (solid.tall + 8) * U) k.o[2] = (solid.tall + 8) * U; return; } k.o = m.endpos; if (m.fraction < 1) { k.fall = 0; if (m.world) { k.n = m.normal; k.f = bend(k.f, k.n, k.n); if (firm(k.o, k.n)) k.falls = false; else { /* it hangs by a corner: off it */ k.o = trace(k.o, go(k.o, k.f, 5)).endpos; if (random() < 0.1) k.f = spin(k.f, k.n, 2); } } } }
    /** Turns towards d, a little at a time; says how far it still has to. */
    function face(k, d, dt) { const l = cross(k.n, k.f), a = Math.atan2(dot(d, l), dot(d, k.f)), by = Math.max(-70 * RAD * dt, Math.min(70 * RAD * dt, a)); k.f = bend(spin(k.f, k.n, by), k.n, k.n); return Math.abs(a) / RAD; }
    function crawl(k, dt) {
        /* small ones are slow */ const step = CRAWL * (0.4 + 0.6 * k.t) * dt, c = creep(trace, good, firm, { o: k.o, n: k.n, f: k.f }, step); if (c.how === "back" || (c.how !== "lost" && !dry(c.o))) { k.turn = (random() < 0.5 ? -1 : 1) * (60 + 90 * random()); return; } if (c.how === "lost") { k.falls = true; k.fall = 0; return; }
        k.o = c.o; k.n = c.n; k.f = c.f; k.phase += step / (0.9 * k.long * 0.7 * U * 0.22); /* one wave through it takes it about a fifth of its length on */
    }
    function grub(k, dt) {
        k.eats = false; const off = k.t > LEAVES; let dish = null; for (const f of foods()) if (f.left > 0) { const d = Math.hypot(...less(f.at, k.o)); if (d < KNOWS * U && (!dish || d < dish.d)) dish = { f, d }; }
        if (k.turn) { const by = Math.sign(k.turn) * Math.min(Math.abs(k.turn), 70 * dt); k.f = bend(spin(k.f, k.n, by * RAD), k.n, k.n); k.turn = Math.abs(k.turn - by) < 0.01 ? 0 : k.turn - by; return; }
        if (dish && !off) { /* each to its own side of it */ if (dish.d < 2 * U) { face(k, less(dish.f.at, k.o), dt); k.eats = true; k.phase += 0.35 * dt; return; } const a = 2.4 * k.person.id, to = go(dish.f.at, [Math.cos(a), Math.sin(a), 0], 1.4 * U); if (face(k, less(to, k.o), dt) < 60) crawl(k, dt); return; }
        if (off && dish && dish.d < 4 * U && dot(less(k.o, dish.f.at), k.f) < 0) { face(k, less(k.o, dish.f.at), dt); crawl(k, dt); return; }
        if ((k.wait -= dt) < 0) { if (k.wait < -k.goes) { k.wait = 1 + 2 * random(); k.goes = 5 + 8 * random(); k.turn = (random() - 0.5) * 120; } else crawl(k, dt); }
    }
    return {
        all, husks, of: (p) => all.find((k) => k.person.id === p.id) || null,
        cradle(p) { const k = this.of(p); return k && !k.falls ? go(k.o, k.n, 2) : null; },
        step(dt, family) {
            solid.fresh(); dt = Math.min(0.25, dt); const { day } = family, brood = family.brood;
            for (let i = all.length - 1; i >= 0; i--) if (!brood.some((p) => p.id === all[i].person.id)) { const [k] = all.splice(i, 1); if (k.person.died === null && day - k.person.born >= GROWN && !k.falls) husks.push({ ...k, stage: "husk", t: 0, left: HUSK }); }
            for (const p of brood) if (!all.some((k) => k.person.id === p.id)) { const at = laid(p, day - p.born < 0.1 ? family.fly({ id: p.mother }) : null); if (at) all.push({ person: p, stage: "egg", t: 0, long: LONG.egg[0], phase: random(), eats: false, turn: 0, wait: random(), goes: 6, fall: 0, ...at }); }
            for (const k of all) { k.stage = stageOf(k.person, day); if (!LONG[k.stage]) continue; k.t = ageIn(k.person, day); const [a, b] = LONG[k.stage]; k.long = (a + (b - a) * k.t) * k.person.genes.size; k.eats = false; if (!k.falls && !firm(k.o, k.n)) k.falls = true; if (k.falls) drop(k, dt); else if (trace(k.o, k.o).startsolid) k.falls = true; /* something was built on it */ else if (k.stage === "grub") grub(k, dt); }
            for (let i = husks.length - 1; i >= 0; i--) { const h = husks[i]; h.left -= dt; h.t = 1 - h.left / HUSK; if (h.left <= 0 || !firm(h.o, h.n) || trace(h.o, h.o).startsolid) husks.splice(i, 1); }
        },
        /** All gone. */ end() { all.length = husks.length = 0; },
    };
}
