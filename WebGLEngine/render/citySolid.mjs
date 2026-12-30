// WebGLEngine/render/citySolid.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/citySolid-selfcheck.mjs.
//
// THE CITY UNDER THE BOMBER IS SOLID (2026-12-30, the owner's round "solid buildings"). Until now the aircraft flew through it (render/bomberCity.mjs).
//   roofs       the city's own drawn triangles as a map of heights: for every cell of the ground, how high something stands there. It works for OpenCities and for your own town alike, and it is what is drawn, not a second list.
//   strike      after each tick of the fight (dogfightArena.stepArena): a craft whose hull is in a building has crashed, a round that meets one is gone, and a fight with one side left is over, as the arena itself would say it.
//   bombs       fall from the bomber with its own speed, no drag, until a roof or the ground; dent() then takes the top off what stands within BLAST metres.
// WHAT IT IS NOT, said plainly: nobody's pilot sees the buildings, so over tall ones they do fly into them; there is no room under a bridge or an overhang; a dent is a picture and a lower roof, not a falling building.
// Axes: the city is x east, y up, z south; the fight is x east, y north, z up.
"use strict";
import * as BM from "../physics/mechanics/bomber.mjs";
export const MOST_CELLS = 9e6, FINEST = 1.5, G = 9.81, BLAST = 16, DEEP = 14, GROUNDED = "crashed";

/** Heights over the ground from triangles. soup: [{ pos: x,y,z..., index? }]. Returns { cell, n, at, top(x, z) } -- top is 0 where nothing stands and outside. */
export function roofs(soup, reach) {
    const cell = Math.max(FINEST, (2 * reach) / Math.sqrt(MOST_CELLS)), n = Math.ceil((2 * reach) / cell), at = new Float32Array(n * n), ij = (v) => Math.floor((v + reach) / cell), put = (i, j, y) => { if (i >= 0 && j >= 0 && i < n && j < n && y > at[j * n + i]) at[j * n + i] = y; };
    for (const { pos, index } of soup) { const N = index ? index.length : pos.length / 3; for (let t = 0; t + 2 < N; t += 3) {
        const a = 3 * (index ? index[t] : t), b = 3 * (index ? index[t + 1] : t + 1), c = 3 * (index ? index[t + 2] : t + 2), ax = pos[a], ay = pos[a + 1], az = pos[a + 2], bx = pos[b], by = pos[b + 1], bz = pos[b + 2], cx = pos[c], cy = pos[c + 1], cz = pos[c + 2];
        put(ij(ax), ij(az), ay); put(ij(bx), ij(bz), by); put(ij(cx), ij(cz), cy); const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-6) continue;   // a wall stands on no ground of its own; its roof covers it
        const i0 = Math.max(0, ij(Math.min(ax, bx, cx))), i1 = Math.min(n - 1, ij(Math.max(ax, bx, cx))), j0 = Math.max(0, ij(Math.min(az, bz, cz))), j1 = Math.min(n - 1, ij(Math.max(az, bz, cz)));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + 0.5) * cell - reach, z = (j + 0.5) * cell - reach, u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v; if (u >= 0 && v >= 0 && w >= 0) put(i, j, u * ay + v * by + w * cy); }
    } }
    return { cell, n, reach, at, top: (x, z) => { const i = ij(x), j = ij(z); return i >= 0 && j >= 0 && i < n && j < n ? at[j * n + i] : 0; } };
}
/** Where a straight way in the fight's axes first meets a building: { t, point } or null. Looked at every half cell. */
export function meets(R, from, to) {
    const d = [0, 1, 2].map((k) => to[k] - from[k]), n = Math.max(1, Math.ceil(Math.hypot(d[0], d[1], d[2]) / (R.cell / 2)));
    for (let i = 0; i <= n; i++) { const t = i / n, p = [from[0] + d[0] * t, from[1] + d[1] * t, from[2] + d[2] * t]; const y = R.top(p[0], -p[1]); if (y > 0 && p[2] < y) return { t, point: p }; } return null;   // where nothing stands is the ground, which is not a building
}
/** The places of a craft's hull that are looked at: a bomber's own spheres, a fighter's middle. */
export const hull = (c, state = c.state) => (c.bomber ? BM.partCentres(c.bomber, state).map((p) => p.center) : [state.pos]);
/** One tick's reckoning, after stepArena. name(x, z): what stands there, or "". Returns what was struck: [{ point, craft? }]. */
export function strike(R, arena, { name = () => "", dt = arena.dt } = {}) {
    const out = []; if (!arena.events) return out; const airborne = arena.crafts.filter((c) => c.status === "airborne");
    for (const c of airborne) for (const p of hull(c)) if (p[2] >= 0 && p[2] < R.top(p[0], -p[1])) { c.status = GROUNDED; const what = name(p[0], -p[1]); arena.events.push({ type: "ended", t: arena.t, craft: c.id, status: `flew into ${what || "a building"}` }); out.push({ point: p, craft: c.id }); break; }
    arena.rounds = arena.rounds.filter((r) => { const h = meets(R, [0, 1, 2].map((k) => r.pos[k] - r.vel[k] * dt), r.pos); if (h) out.push({ point: h.point }); return !h; });
    if (!arena.done && out.some((o) => o.craft !== undefined)) { const teams = new Set(arena.crafts.filter((c) => c.status === "airborne").map((c) => c.team)); if (teams.size < 2) { arena.done = true; arena.over = teams.size === 1 ? "one team left flying" : "no team left flying"; } }
    return out;
}
/** A bomb let go by a craft, and one tick of its fall: null while it falls, else { point, ground }. */
export const letGo = (c) => ({ pos: [c.state.pos[0], c.state.pos[1], c.state.pos[2] - 3], vel: [...c.state.vel] });
export function fall(R, b, dt) { const from = b.pos, to = [from[0] + b.vel[0] * dt, from[1] + b.vel[1] * dt, from[2] + b.vel[2] * dt - G * dt * dt / 2]; b.vel[2] -= G * dt; const h = meets(R, from, to); b.pos = h ? h.point : to; if (h) return { point: h.point, ground: false }; if (to[2] > 0) return null; const t = from[2] / (from[2] - to[2] || 1); b.pos = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, 0]; return { point: b.pos, ground: true }; }
/** Takes the top off what stands within BLAST of a point: at its middle down to DEEP below it, at its edge nothing. Positions are changed in place; the map of heights with them. Returns how many corners moved. */
export function dent(R, soup, [px, py, pz]) {
    const cx = px, cz = -py, low = (x, z) => { const d = Math.hypot(x - cx, z - cz); return d >= BLAST ? Infinity : Math.max(0.5, pz - DEEP * (1 - (d / BLAST) ** 2)); }; let moved = 0;
    for (const { pos } of soup) for (let i = 0; i < pos.length; i += 3) { if (Math.abs(pos[i] - cx) > BLAST || Math.abs(pos[i + 2] - cz) > BLAST) continue; const y = low(pos[i], pos[i + 2]); if (pos[i + 1] > y) { pos[i + 1] = y; moved++; } }
    const k = Math.ceil(BLAST / R.cell), ci = Math.floor((cx + R.reach) / R.cell), cj = Math.floor((cz + R.reach) / R.cell); for (let j = Math.max(0, cj - k); j <= Math.min(R.n - 1, cj + k); j++) for (let i = Math.max(0, ci - k); i <= Math.min(R.n - 1, ci + k); i++) { const y = low((i + 0.5) * R.cell - R.reach, (j + 0.5) * R.cell - R.reach); if (R.at[j * R.n + i] > y) R.at[j * R.n + i] = y; }
    return moved;
}
