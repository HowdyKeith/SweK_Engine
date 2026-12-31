// WebGLEngine/world/townGround.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- AVATAR TOWN AS THE GPU BRAIN IS ASKED TO MAP IT, AND THE ROBOTS THAT GO THE WAY IT SAYS.
//
// Keith: "yes, start on the gpu brain mapping avatar town."
// The town is cut into SIDE by SIDE squares of one metre. A square nobody can stand in is a wall; a fire in the street is a bump, so that the way goes round it but is never shut; and where it burns is a danger. That and one goal is a snapshot like
// those the engine's games publish (POST /ai/brain/snapshot), so the brain needs no change for it. GAMES COME FIRST: ai-bridge/townMind.js hands it over only while no game does.
// The robots have no map of their own. Each goes the way the brain's map says for the square it is on; for what the map does not know, people, cars and each other, it has its own eyes. With no map they stand.
// Pure. Gate: tools/ship/townGround-selfcheck.mjs.
"use strict";
import { SIDE, FROM, CELLS, NOWHERE, cellOf, place, pack, unpack } from "./townMind.mjs"; import { move, standing } from "./avatarTown.mjs"; import { lane, MEET, LOOKS } from "./townPaths.mjs";
export { SIDE, FROM, CELLS, NOWHERE, cellOf, pack, unpack };
export const DRY = 20 /* the brain takes low ground for water, which it wades through at a great price */, WALLED = DRY + 4, BUMP = DRY + 0.9, STEEP = 1, ROOM = 0.45, MARK = "avatar-town";
export const midOf = (c) => ({ x: FROM + c % SIDE, z: FROM + Math.floor(c / SIDE) });
/** Which squares are walls, as a string of 0 and 1. `shut` says whether somebody can stand there. */
export const wallsOf = (shut = (x, z) => standing(x, z, ROOM)) => { let s = ""; for (let c = 0; c < CELLS; c++) { const { x, z } = midOf(c); s += shut(x, z) ? "1" : "0"; } return s; };
/** The squares that can be reached from the plaza: a goal in somebody's back garden would send nobody anywhere. */
export function openFrom(walls, x = 0, z = 14) { const seen = new Uint8Array(CELLS), todo = [cellOf(x, z)]; if (walls[todo[0]] !== "0") return seen; seen[todo[0]] = 1; while (todo.length) { const c = todo.pop(), i = c % SIDE; for (const n of [i ? c - 1 : -1, i < SIDE - 1 ? c + 1 : -1, c - SIDE, c + SIDE]) if (n >= 0 && n < CELLS && !seen[n] && walls[n] === "0") { seen[n] = 1; todo.push(n); } } return seen; }
/** The nearest square to a place that can be reached, its middle, or null within `most` metres. */
export function nearestOpen(open, x, z, most = 9) { let best = null, d9 = most; for (let c = 0; c < CELLS; c++) if (open[c]) { const m = midOf(c), d = Math.hypot(m.x - x, m.z - z); if (d < d9) { d9 = d; best = m; } } return best; }
/** What the owner's page asks for, looked at: { walls, goal: [x, z], fires: [[x, z]], danger: [[x, z]] } or null. */
export function heardAsk(o) {
    if (!o || typeof o !== "object" || typeof o.walls !== "string" || o.walls.length !== CELLS || !/^[01]+$/.test(o.walls) || !place(o.goal) || o.walls[cellOf(...o.goal)] !== "0") return null; const some = (a) => (Array.isArray(a) ? a : []).slice(0, 16).filter(place).map((p) => [...p]); return { walls: o.walls, goal: [...o.goal], fires: some(o.fires), danger: some(o.danger) };
}
/** The same as a snapshot for the brain. No name in it, and no outcomes: it learns nothing from the town. */
export function snapshotOf(ask, ts) {
    const heights = Array.from(ask.walls, (v) => (v === "1" ? WALLED : DRY)); for (const [x, z] of ask.fires) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const c = cellOf(x + i, z + j); if (c >= 0 && ask.walls[c] === "0" && Math.hypot(midOf(c).x - x, midOf(c).z - z) < 1.25) heights[c] = BUMP; }
    return { src: MARK, w: SIDE, h: SIDE, cell: 1, ox: FROM, oz: FROM, impassDh: STEEP, iterCap: 4 * SIDE, heights, goals: [{ x: ask.goal[0], z: ask.goal[1], mark: MARK }], kaiju: [...ask.fires, ...ask.danger].slice(0, 16).map(([x, z], i) => ({ id: "town-fire-" + i, x, z, energy: 1, tier: 0, kind: "hell" })), ts };
}
/** Whether a map the brain made is the town's: it gives the goals back as it got them. */
export const isTown = (f) => !!f && Array.isArray(f.goals) && f.goals.some((g) => g && g.mark === MARK);
/** The ways alone, a letter's worth for each square, for the robots: { goal: [x, z], way: [0..35, tens of degrees from +x towards +z, or NOWHERE] } or null. */
export function waysOf(f) { if (!isTown(f) || f.w !== SIDE || f.h !== SIDE || ![f.fx, f.fz].every((a) => Array.isArray(a) && a.length === CELLS)) return null; const g = f.goals[0]; return { goal: [g.x, g.z], way: f.fx.map((x, c) => { const z = f.fz[c]; return !Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x, z) < 0.05 ? NOWHERE : ((Math.round(Math.atan2(z, x) * 18 / Math.PI) % 36) + 36) % 36; }) }; }

/** Where they go when nobody sends them: places worth a look, one after another. */
export const ERRANDS = Object.freeze([...LOOKS, ...MEET].filter((p) => p.z < 34).map((p) => Object.freeze([p.x, p.z])).concat([[-18, -11], [18, -11], [18, 13], [-19, 12]].map(Object.freeze)));
export const ROBOTS = 3, STANDS = Object.freeze([[-8.2, 7.6], [-7.2, 1.2], [-9.6, 9.2]].map(Object.freeze)), PACE = 1.5, WIDE = 0.3, SPREAD = 1.1;
const around = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** The robots. head: 0 looks to +z, as everybody in the town does. */
export function createRobots({ n = ROBOTS, stands = STANDS, go = move } = {}) {
    const all = Array.from({ length: n }, (_, i) => ({ i, x: stands[i % stands.length][0], z: stands[i % stands.length][1], head: 1.2, v: 0, doing: "asleep", stuck: 0 })); let ground = null;
    const wayAt = (p) => { const c = cellOf(p.x, p.z); if (c < 0) return null; if (ground.way[c] !== NOWHERE) return Math.PI / 2 - ground.way[c] * Math.PI / 18;   /* the map's angle runs from +x towards +z, a head from +z towards +x */
        let best = null, d9 = 2.6; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = cellOf(p.x + i, p.z + j); if (q < 0 || ground.way[q] === NOWHERE) continue; const m = midOf(q), d = Math.hypot(m.x - p.x, m.z - p.z); if (d < d9) { d9 = d; best = m; } } return best && Math.atan2(best.x - p.x, best.z - p.z); };
    return {
        all, get ground() { return ground; }, set ground(g) { if (g && (!ground || g.goal[0] !== ground.goal[0] || g.goal[1] !== ground.goal[1])) for (const r of all) r.doing = "going"; ground = g; }, get there() { return ground ? all.filter((r) => r.doing === "there").length : 0; },
        /** awake: whether a brain gives maps now. folk: [{ x, z }]; cars: [{ x, z, head, v }]. pace: how fast they go; aims[i]: what robot i holds its hose on, { x, z } or null. */
        step(dt, { awake = true, folk = [], cars = [], pace = PACE, aims = [] } = {}) {
            for (const r of all) {
                if (!ground || !awake) { r.v = 0; r.doing = "asleep"; continue; } const [gx, gz] = ground.goal, left = Math.hypot(gx - r.x, gz - r.z), rank = all.filter((o) => o !== r && o.doing === "there").length;
                if (r.doing === "there" && left > SPREAD * (n + 1.5)) r.doing = "going"; if (r.doing !== "there" && left < 0.9 + SPREAD * rank) { r.doing = "there"; }
                if (r.doing === "there") { r.v = 0; r.head += Math.max(-2 * dt, Math.min(2 * dt, around(r.head, aims[r.i] ? Math.atan2(aims[r.i].x - r.x, aims[r.i].z - r.z) : Math.atan2(gx - r.x, gz - r.z)))); continue; } let want = wayAt(r); if (want === null) { r.v = 0; r.doing = "lost"; continue; } r.doing = "going";
                const onRoad = lane(r.x, r.z), ahead = { x: r.x + 1.1 * Math.sin(want), z: r.z + 1.1 * Math.cos(want) }; if (!onRoad && lane(ahead.x, ahead.z) && cars.some((c) => { const d = Math.hypot(c.x - ahead.x, c.z - ahead.z), to = (ahead.x - c.x) * Math.sin(c.head) + (ahead.z - c.z) * Math.cos(c.head); return d < 3 || (d < 11 && Math.abs(c.v) > 0.5 && to > 0); })) { r.v = 0; r.doing = "waits"; continue; }   // looks before it crosses
                let near = null, d9 = 1.5; for (const o of [...folk, ...all]) if (o !== r) { const d = Math.hypot(o.x - r.x, o.z - r.z); if (d < d9 && Math.cos(around(want, Math.atan2(o.x - r.x, o.z - r.z))) > 0.2) { d9 = d; near = o; } } if (near) want += around(want, Math.atan2(near.x - r.x, near.z - r.z)) > 0 ? -1 : 1;   // round somebody, on the side they are not
                if (r.stuck > 0.8) want += r.stuck % 3 < 1.9 ? 1.3 : -1.3; const off = around(r.head, want); r.head += Math.max(-3.5 * dt, Math.min(3.5 * dt, off)); r.v += (pace * Math.max(0, Math.cos(off)) - r.v) * Math.min(1, 5 * dt); const to = go(r, r.v * dt * Math.sin(r.head), r.v * dt * Math.cos(r.head), [...folk, ...all.filter((o) => o !== r)]), went = Math.hypot(to.x - r.x, to.z - r.z); r.stuck = went < 0.3 * pace * dt ? r.stuck + dt : Math.max(0, r.stuck - 2 * dt); r.x = to.x; r.z = to.z;
            }
        },
    };
}
