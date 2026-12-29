// WebGLEngine/world/roomSurface.mjs -- 2026-12-27 -- WHAT OF A SCANNED HOUSE A FLY CAN STAND ON, AND HOW IT WALKS THERE: over the floor, up a wall, over the edge of a table.
//
// Keith picked "Fly on room walls", from what we had read in Svet. TAKEN FROM SVET AS IDEAS, NO CODE (github.com/IgorKonovalov/Svet, crates/svet-sim/src/surface.rs, MIT or Apache-2.0): a body that is held to a surface
// and has its own up; its way ahead carried over an edge by the shortest turn from the old up to the new; an up that is smoothed over the body's own size; and a look ahead before it steps. Svet does it with a ball
// among cubes. A scan has no cubes, and is a skin with holes, or only dots, or splats, so here the surface is little cells, each with the middle of what is in it and the way that faces. What the fly stands on is their
// mean round it, near ones counting most: that is smooth where a scan is rough, and goes round a corner by itself.
//   mapOf(soup, o)     the cells of one room, from what world/roomSolid.mjs's footprint reads too: { positions, indices|null }, in the room's metres
//   surfaceOf(rooms)   rooms: [{ map, at }], placed in the house. Everything below is in the house's metres
//     .feel(p)         { at, up, gap, held }: the surface under p, its up, how far it is, and how much of it there is (1: a whole wall's worth, 0: nothing). null: nothing near
//     .room(p, r)      whether nothing at all is nearer to p than r
//     .perch(rand, o)  somewhere to stand: { p, up, at } or null
//   place(p, up, ahead), walk(surface, body, far), turn(body, a)   a body: { p (its middle, `tall` over what it stands on), at (what that is), up, ahead }
// A SURFACE HAS A FRONT ONLY WHERE THE SCAN SAYS SO: faces are seen from one side, and the fly walks on that one, which is the one that is drawn. Dots say nothing about sides.
// Pure: no picture, no clock, no Math.random (the caller gives one). Gate: tools/ship/roomFly-selfcheck.mjs.
"use strict";
import { fromRoom, toRoom } from "./roomSolid.mjs";

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : null; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], plus = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const WIDE = 4096, HALF = WIDE / 2, key = (i, j, k) => ((i + HALF) * WIDE + (j + HALF)) * WIDE + (k + HALF);

/** cell: metres of a cell. doors: [{ x, z, r }], cut out up to `top` as world/roomSolid.mjs's cutDoors does. pause: awaited now and then, so that a big scan does not hold the page. */
export async function mapOf({ positions: P, indices }, { cell = 0.05, doors = [], top = 2.1, pause = null } = {}) {
    const where = new Map(); let S = new Float64Array(7 * 4096), n = 0, clock = 0;   // of each cell: the sum of x y z, how much, and which way it faces
    const put = (x, y, z, w, a, b, c) => {
        if (y > 0.08 && y < top && doors.some((d) => Math.hypot(x - d.x, z - d.z) < d.r)) return;
        const i = Math.floor(x / cell), j = Math.floor(y / cell), k = Math.floor(z / cell); if (!(Math.abs(i) < HALF && Math.abs(j) < HALF && Math.abs(k) < HALF)) return; const q = key(i, j, k); let at = where.get(q);
        if (at === undefined) { if (7 * (n + 1) > S.length) { const more = new Float64Array(2 * S.length); more.set(S); S = more; } at = n++; where.set(q, at); }
        at *= 7; S[at] += w * x; S[at + 1] += w * y; S[at + 2] += w * z; S[at + 3] += w; S[at + 4] += a; S[at + 5] += b; S[at + 6] += c;
    };
    if (indices) for (let t = 0; t + 2 < indices.length; t += 3) {
        const a = 3 * indices[t], b = 3 * indices[t + 1], c = 3 * indices[t + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
        const nx = (uy * vz - uz * vy) / 2, ny = (uz * vx - ux * vz) / 2, nz = (ux * vy - uy * vx) / 2, area = Math.hypot(nx, ny, nz), long = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(vx - ux, vy - uy, vz - uz)); if (!(area > 0)) continue;
        const m = Math.min(400, Math.max(1, Math.ceil(long / (0.7 * cell)))), w = 1 / (m * m); clock += m * m; if (pause && clock > 60000) { clock = 0; await pause(); }
        for (let i = 0; i < m; i++) for (let j = 0; j < m - i; j++) for (let half = 0; half < (j < m - i - 1 ? 2 : 1); half++) { const u = (i + (1 + half) / 3) / m, v = (j + (1 + half) / 3) / m; put(P[a] + u * ux + v * vx, P[a + 1] + u * uy + v * vy, P[a + 2] + u * uz + v * vz, w * area, w * nx, w * ny, w * nz); }   // the middles of its m x m little triangles
    } else for (let i = 0; i + 2 < P.length; i += 3) { if (pause && ++clock > 60000) { clock = 0; await pause(); } put(P[i], P[i + 1], P[i + 2], 1, 0, 0, 0); }
    const C = new Float32Array(7 * n), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let q = 0; q < n; q++) {
        const at = 7 * q, w = S[at + 3]; for (let k = 0; k < 3; k++) { C[at + k] = S[at + k] / w; lo[k] = Math.min(lo[k], C[at + k]); hi[k] = Math.max(hi[k], C[at + k]); }
        C[at + 3] = indices ? Math.min(1, w / (0.8 * cell * cell)) : w >= 2 ? 1 : 0;   // a sliver counts for little, and one dot alone is a speck
        const l = Math.hypot(S[at + 4], S[at + 5], S[at + 6]); if (l > 0.4 * w) for (let k = 0; k < 3; k++) C[at + 4 + k] = S[at + 4 + k] / l;   // both sides of a thin thing in one cell face no way
    }
    return { cell, n, cells: C, lo, hi, find: (i, j, k) => where.get(key(i, j, k)), sided: !!indices };
}

/** rooms: [{ map, at: { x, z, turn } }]. tall: how high over the surface the body's middle is; reach: how far round it the surface counts. All in the house's metres. */
export function surfaceOf(rooms, { tall, reach = 1.9 * tall }) {
    const soft = 2 * (0.75 * tall) ** 2, full = new Map(), empty = [Infinity, 0, 0, 0, 0, 0, 0, 0];
    const whole = (cell) => { if (!full.has(cell)) { let s = 0; const m = Math.ceil(reach / cell); for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const d = tall * tall + (i * i + j * j) * cell * cell; if (d < reach * reach) s += Math.exp(-d / soft); } full.set(cell, s); } return full.get(cell); };   // what an endless wall gives
    /** Every cell nearer than r to p, turned into the house: f(x, y, z, how much, squared distance, nx, ny, nz, the cell's size). */
    function near(p, r, f) {
        for (const { map, at } of rooms) {
            const [x, z] = toRoom(p[0], p[2], at), y = p[1], { cell, cells: C, lo, hi } = map; if (x < lo[0] - r || x > hi[0] + r || y < lo[1] - r || y > hi[1] + r || z < lo[2] - r || z > hi[2] + r) continue; const F = Math.floor;
            for (let i = F((x - r) / cell); i <= F((x + r) / cell); i++) for (let j = F((y - r) / cell); j <= F((y + r) / cell); j++) for (let k = F((z - r) / cell); k <= F((z + r) / cell); k++) {
                const q = map.find(i, j, k); if (q === undefined) continue; const c = 7 * q, dx = x - C[c], dy = y - C[c + 1], dz = z - C[c + 2], d = dx * dx + dy * dy + dz * dz; if (d >= r * r || !C[c + 3]) continue; if (f(C, c, d, dx, dy, dz, at, cell) === false) return;
            }
        }
    }
    const surface = {
        tall, reach, rooms,
        feel(p) {
            let W = 0, x = 0, y = 0, z = 0, share = 0; near(p, reach, (C, c, d, dx, dy, dz, at, cell) => {
                if (C[c + 4] * dx + C[c + 5] * dy + C[c + 6] * dz < -1e-4) return; const w = C[c + 3] * Math.exp(-d / soft), [a, b] = fromRoom(C[c], C[c + 2], at); W += w; share += w / whole(cell); x += w * a; y += w * C[c + 1]; z += w * b;   // its back is not there
            });
            if (share < 0.02) return null; const at = [x / W, y / W, z / W], away = plus(p, at, -1), up = unit(away); return up ? { at, up, gap: Math.hypot(...away), held: share } : null;
        },
        room(p, r) { let free = true; near(p, r, () => (free = false)); return free; },
        /** Somewhere to stand with room about it. high: no higher than this; good({ at, up }): how good a place is, the best of `tries` is taken; null for one that will not do. */
        perch(rand, { high = Infinity, good = () => 1, tries = 20 } = {}) {
            let best = null, top = -Infinity; const all = rooms.reduce((s, r) => s + r.map.n, 0); if (!all) return null;
            for (let t = 0; t < tries; t++) {
                let i = Math.floor(rand() * all), r = rooms[0]; for (r of rooms) { if (i < r.map.n) break; i -= r.map.n; } const C = r.map.cells, c = 7 * i; if (!C[c + 3] || C[c + 1] > high) continue;
                const [x, z] = fromRoom(C[c], C[c + 2], r.at), way = C[c + 4] || C[c + 5] || C[c + 6] ? [[C[c + 4], C[c + 5], C[c + 6]]] : inward(C, c, r.map);
                for (const [a, b, d] of way) { const [u, v] = fromRoom(a, d, { ...r.at, x: 0, z: 0 }), up = [u, b, v], here = [x, C[c + 1], z], s = good({ at: here, up }); if (s === null || s <= top) continue; const q = settle(surface, plus(here, up, tall)); if (!q || q.held < 0.8 || dot(q.up, up) < 0.7 || q.at[1] > high || !surface.room(plus(q.p, q.up, 0.9 * tall), 1.5 * tall)) continue; top = s; best = q; }
            } return best;
        },
    };
    return surface;
}
/** Dots have no front: up, or to the middle of the room, or down, whichever it is. */
function inward(C, c, { lo, hi }) { const m = [0, 1, 2].map((k) => (lo[k] + hi[k]) / 2 - C[c + k]), out = [[0, 1, 0]]; if (m[0]) out.push([Math.sign(m[0]), 0, 0]); if (m[2]) out.push([0, 0, Math.sign(m[2])]); if (C[c + 1] > 1.8) out.push([0, -1, 0]); return out; }
/** p moved to where a body's middle is when it stands there. */
function settle(surface, p) { let q = null; for (let i = 0; i < 4; i++) { q = surface.feel(p); if (!q || (!i && q.held < 0.6)) return null; const was = p; p = plus(q.at, q.up, surface.tall); if (Math.hypot(...plus(p, was, -1)) < 0.03 * surface.tall) break; } return { ...q, p }; }

/** v without what of it goes along `up`, at length 1. */
export function level(v, up) { return unit(plus(v, up, -dot(v, up))) || unit(cross(up, Math.abs(up[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); }
/** A body standing on `at` with its middle at p, looking as near to `ahead` as that lets it. */
export const place = ({ p, at, up }, ahead) => ({ p, at, up, ahead: level(ahead, up) });
/** v turned by the shortest turn that brings a to b, both of length 1. */
export function carried(v, a, b) { const c = dot(a, b), w = cross(a, b); if (c < -0.999) return v.map((x) => -x); const k = dot(w, v) / (1 + c), u = cross(w, v); return [0, 1, 2].map((i) => v[i] * c + u[i] + w[i] * k); }
/** Turns it where it stands, a radians to its left. */
export function turn(body, a) { const s = cross(body.up, body.ahead), c = Math.cos(a), t = Math.sin(a); body.ahead = level([0, 1, 2].map((k) => body.ahead[k] * c + s[k] * t), body.up); return body; }
/** What is before it, `far` ahead: how much there is to stand on, less than about a half is an edge with nothing beyond it; and how high that is. */
export function ahead(surface, body, far) { const q = surface.feel(plus(body.p, body.ahead, far)); return q ? { held: q.held, high: q.at[1], up: q.up } : { held: 0, high: body.at[1], up: body.up }; }
/** One step, `far` metres. false, and it stays, when there would be nothing to stand on. */
export function walk(surface, body, far) {
    const small = 0.15 * surface.tall; for (let left = far; left > 1e-9; left -= small) {
        const d = Math.min(small, left), q = surface.feel(plus(body.p, body.ahead, d)); if (!q || q.held < 0.35 || dot(q.up, body.up) < 0.2) return false;
        const k = 1 - Math.exp(-d / (0.35 * surface.tall)), up = unit(plus([0, 1, 2].map((i) => body.up[i] * (1 - k)), q.up, k)); body.ahead = level(carried(body.ahead, body.up, up), up); body.up = up; body.at = q.at; body.p = plus(q.at, q.up, surface.tall);
    } return true;
}
export { dot, unit, cross, plus };
