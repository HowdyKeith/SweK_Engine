// WebGLEngine/world/flySwarm.mjs -- 2026-12-29 -- SEVERAL FLIES IN THE VOXEL WORLD, who know of each other, come together where there is food, and sleep at night. Keith: "2 through 6" (6: more life in the voxel world).
//   createSwarm({ solid, colour, random, things, night, put, take }) -> { all, foods, count(n, at), live(dt, who), feed(p), end() }
//     put(x, y, z) -> true, take(x, y, z): lay a block of food there, in the world's blocks, and take it away. The food is two real blocks, one on the other, so they see it with their own eyes, and so do you: the land is drawn
//     as slopes, a little over its blocks, and one block alone would be under them. The upper one is eaten first
// Each of them is a whole fly (world/voxelFly.mjs), with eyes, a reflex, health and hunger of its own. WHAT IS A RULE, written here and there: that one who is startled takes those with it who sit near and see it; that a hungry one goes for the food it sees, or to one who eats; that
// they leave room between them; that they sleep at night; and that new fruit falls some way off when the last is eaten. Real flies do such things; none of these is measured from their brain.
// Pure: no page, no clock, no Math.random. Gate: tools/ship/flySwarm-selfcheck.mjs.
"use strict";
import { U, createVoxelFly, toFly } from "./voxelFly.mjs";
export const MOST = 8, MEAL = 70, ALARM = 8;   // how many there may be; how many seconds of eating are in a block of food; how near, in blocks, one must sit to be startled along
export function createSwarm({ solid, colour, random, things = () => [], night = () => false, put = () => true, take = () => {} }) {
    const all = [], foods = [], owed = []; let bare = 0, home = [0, 0, 0], clock = 0; const ground = (x, z) => { for (let y = solid.tall - 1; y > 0; y--) { const id = solid.at(x, y, z); if (id < 0) return -1; if (id) return id === 10 || id === 11 || id === 12 ? -1 : y; } return -1; };
    const clear = (f) => { if (f.two) take(f.x, f.y + 1, f.z); take(f.x, f.y, f.z); };
    const swarm = {
        all, foods, alarms: 0, /** How many seconds nothing lies there before new fruit falls; null: as ever (world/flyChallenge.mjs). */ wait: null, get clock() { return clock; },
        /** As many as that: new ones come in at `at`, the last ones go. */
        count(n, at) { n = Math.max(1, Math.min(MOST, n)); if (at) home = [...at]; while (all.length > n) all.pop(); while (all.length < n) { const k = all.length, a = 2.4 * k, r = k ? 2.5 * U : 0; all.push(createVoxelFly({ solid, colour, random, at: [home[0] + r * Math.cos(a), home[1] + r * Math.sin(a), home[2] + (k % 3) * U], things, mates: () => all, food: () => foods, night })); } return all.length; },
        /** One more, there; and one less: world/flyLife.mjs. */ add(at) { const f = createVoxelFly({ solid, colour, random, at, things, mates: () => all, food: () => foods, night }); all.push(f); return f; }, remove(f) { const i = all.indexOf(f); if (i >= 0) all.splice(i, 1); },
        /** A block of food on the ground at x, z, or as near as it will go. */
        feed(x, z) { x = Math.floor(x); z = Math.floor(z); const level = (X, Z, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => ground(X + i, Z + j) === y); for (let k = 0; k < 90; k++) { const a = 2.4 * k, X = x + Math.round(0.9 * k ** 0.6 * Math.cos(a)), Z = z + Math.round(0.9 * k ** 0.6 * Math.sin(a)), y = ground(X, Z); if (y < 0 || (k < 60 && !level(X, Z, y)) || y > solid.tall - 4 || foods.some((f) => f.x === X && f.z === Z) || !put(X, y + 1, Z)) continue; put(X, y + 2, Z); const f = { x: X, y: y + 1, z: Z, two: true, at: toFly(X + 0.5, y + 1.5, Z + 0.5), left: MEAL }; foods.push(f); return f; } return null; },
        /** `dt` seconds of all of them. who: whose eyes are watched; gives what they said (look() in world/voxelFly.mjs). */
        live(dt, who = 0) {
            clock += dt; let said = null; all.forEach((f, i) => { if (i !== who) f.paints = 0; /* nobody sees that picture */ f.step(dt); const saw = f.look(dt); if (i === who) said = saw; if (saw && saw !== "seen") { swarm.alarms++; for (const m of all) if (m !== f && m.still() && (!m.traits || random() < m.traits.wary) && Math.hypot(...m.o.map((v, k) => v - f.o[k])) < ALARM * U && f.trace(m.o, f.o).fraction > 0.9) owed.push({ m, from: f.o, t: clock + 0.1 + 0.3 * random() }); } });
            for (let i = owed.length - 1; i >= 0; i--) if (clock >= owed[i].t) { const { m, from } = owed.splice(i, 1)[0]; if (!m.still()) continue; const { f, u } = m.body(), d = from.map((v, k) => v - m.o[k]), l = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; m.told = m.clock; m.flee(Math.atan2(dot(d, l), dot(d, f)) * 180 / Math.PI); }
            for (let i = foods.length - 1; i >= 0; i--) { const f = foods[i]; if (f.two && f.left < MEAL / 2) { f.two = false; take(f.x, f.y + 1, f.z); } if (f.left > 0 && solid.at(f.x, f.y, f.z) > 0) continue; f.left = 0; clear(f); foods.splice(i, 1); }
            /* fruit falls again, some way off */ bare = foods.length || night() ? 0 : bare + dt; const long = swarm.wait ?? 25; if (bare > long && all.length) { bare = long - 15; const a = 2 * Math.PI * random(), r = 6 + 12 * random(), o = all[who] ? all[who].o : home; swarm.feed(o[0] / U + r * Math.cos(a), -o[1] / U + r * Math.sin(a)); } return said;
        },
        /** All gone, and the food with them. */ end() { for (const f of foods.splice(0)) clear(f); all.length = owed.length = 0; },
    }; return swarm;
}
