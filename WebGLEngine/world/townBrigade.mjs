// WebGLEngine/world/townBrigade.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-30 -- THE ROBOTS ARE AVATAR TOWN'S FIRE BRIGADE. Keith: "yes, start on the robot fire brigade".
//
// While something burns the robots hurry (RUSH), the GPU brain's map takes them to where the most burns for the way it costs, and each has a hose: what it reaches goes out in a few seconds and stays wet for SOAK, so that it does not catch again at once.
// While it rains fire they cannot save all of the town: there are three of them and some thirty things that burn. They keep part of it, and once it stops they have the rest out sooner than it would burn down.
// Pure. world/townFire.mjs burns, world/townRobotsScene.mjs draws the water, ui/townRobots.mjs sends them. Gate: tools/ship/townBrigade-selfcheck.mjs.
"use strict";
import { CELLS, midOf } from "./townGround.mjs";
export const REACH = 10.5, RUSH = 2.6, HOT = 0.12, CLOSE = 2;   // how far the water goes; metres a second; from when it is worth a call; nobody is sent nearer to a fire than this
/** All that burns: houses, trees and the fires in the street. */
export const burning = (blaze) => (blaze ? [...blaze.all, ...blaze.pits].filter((o) => o.heat > 0) : []);
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** Where to stand for one fire: the nearest open square to whoever comes that the water reaches it from, and that is not in a fire itself. Null when there is none. */
export function standFor(open, o, from, fires = []) { let best = null, d9 = Infinity; for (let c = 0; c < CELLS; c++) if (open[c]) { const m = midOf(c), d = far(m, o); if (d > REACH - 2.5 || d < CLOSE || fires.some((f) => far(f, m) < CLOSE)) continue; const way = far(m, from); if (way < d9) { d9 = way; best = m; } } return best; }
/** Which fire next: the most heat within reach of a place, for the time it takes to be there. Gives { o, x, z } or null. */
export function pickFire(open, list, from) {
    const hot = list.filter((o) => o.heat > HOT), pits = list.filter((o) => o.left !== undefined); let best = null, w9 = 0;
    for (const o of hot) { const p = standFor(open, o, from, pits); if (!p) continue; let heat = 0; for (const q of hot) if (far(q, p) < REACH - 1.5) heat += 0.4 + q.heat; const w = heat / (4 + far(p, from) / RUSH); if (w > w9) { w9 = w; best = { o, x: p.x, z: p.z }; } } return best;
}
/** The burning thing a look goes to: from (x, y, z) along (dx, dy, dz), a unit long. What lies well behind the ground it meets is not meant. */
export function pointedAt(list, from, along, wide = 5) { let best = null, d9 = along.y < 0 ? from.y / -along.y + wide : Infinity; for (const o of list) { const y = o.left === undefined ? 4 : 0.5, r = o.left === undefined ? wide : 1.5, v = [o.x - from.x, y - from.y, o.z - from.z], s = v[0] * along.x + v[1] * along.y + v[2] * along.z; if (s <= 0) continue; if (Math.hypot(v[0] - s * along.x, v[1] - s * along.y, v[2] - s * along.z) < r && s < d9) { d9 = s; best = o; } } return best; }
/** One hose for each robot. */
export function createHoses(robots) {
    const at = robots.all.map(() => null), aims = at.map(() => 0);
    return { /** What each one's water goes to, or null. */ at,
        step(dt, blaze, awake = true) {
            const list = awake ? burning(blaze) : []; let done = 0;
            robots.all.forEach((r, i) => {
                let o = at[i]; if (o && (!list.includes(o) || far(o, r) > REACH)) o = null;
                if (!o) { let d9 = Infinity; for (const q of list) { const d = far(q, r) + (at.some((p, k) => p === q && k !== i) ? 6 : 0) - 3 * q.heat; if (far(q, r) < REACH && d < d9) { d9 = d; o = q; } } if (o !== at[i]) aims[i] = 0; }
                at[i] = o; if (!o) return; if ((aims[i] += dt) > 0.35 && blaze.hose(o, dt)) { done++; }
            }); return done; } };
}
