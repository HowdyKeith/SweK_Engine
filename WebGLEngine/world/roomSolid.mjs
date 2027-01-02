// WebGLEngine/world/roomSolid.mjs -- 2026-12-27 -- WHAT OF A SCANNED HOUSE STANDS IN THE WAY, and where its rooms are to one another. No picture in here.
//
// A room is standing as world/roomScan.mjs leaves it: floor at 0, middle at 0 0, in metres. In the house it is at { x, z, turn (degrees) }. The house stands in the town at
// { x, z, turn, scale }, with the middle of all its rooms at x z. Turning is three.js's about y. Gate: tools/ship/townRoom-selfcheck.mjs.
"use strict";

export const CELL = 0.08, THIN = 0.2;   // metres of a square; and how wide a walker is taken to be among furniture (the town's 0.35 does not pass between a bed and a wall)

/** Which squares of the floor have something between low and high above them. soup: { positions, indices|null }. Dots must be two in a square: scans have specks. */
export function footprint({ positions, indices }, { low = 0.2, high = 1.5, cell = CELL } = {}) {
    const count = new Map(), key = (i, j) => (i + 32768) * 65536 + (j + 32768), mark = (x, y, z, n) => { if (y < low || y > high) return; const k = key(Math.floor(x / cell), Math.floor(z / cell)); count.set(k, (count.get(k) || 0) + n); };
    if (indices) for (let t = 0; t + 2 < indices.length; t += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => 3 * indices[t + k]), P = positions, long = Math.max(...[[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2]))), n = Math.min(64, Math.max(1, Math.ceil(long / cell)));
        for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v; mark(w * P[a] + u * P[b] + v * P[c], w * P[a + 1] + u * P[b + 1] + v * P[c + 1], w * P[a + 2] + u * P[b + 2] + v * P[c + 2], 2); }
    } else for (let i = 0; i < positions.length; i += 3) mark(positions[i], positions[i + 1], positions[i + 2], 1);
    const full = new Set(); for (const [k, n] of count) if (n >= 2) full.add(k);
    return {
        size: full.size, cell,
        /** Whether a round thing r wide in the half, at x z of the room, touches it. */
        touches(x, z, r) { for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++) for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) if (full.has(key(i, j)) && Math.hypot(x - Math.max(i * cell, Math.min(x, (i + 1) * cell)), z - Math.max(j * cell, Math.min(z, (j + 1) * cell))) <= r) return true; return false; },
    };
}

const spin = (x, z, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, z * c - x * s]; };
/** The box, on the floor of the house, of one room: { x0, x1, z0, z1 }. */
export function extent(size, at) { const a = at.turn * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), w = (size[0] * c + size[2] * s) / 2, d = (size[0] * s + size[2] * c) / 2; return { x0: at.x - w, x1: at.x + w, z0: at.z - d, z1: at.z + d }; }
/** All the rooms together: the middle, and wide, tall and deep. */
export function together(rooms) {
    if (!rooms.length) return { x: 0, z: 0, size: [0, 0, 0] }; const e = rooms.map((r) => extent(r.size, r.at)), x0 = Math.min(...e.map((q) => q.x0)), x1 = Math.max(...e.map((q) => q.x1)), z0 = Math.min(...e.map((q) => q.z0)), z1 = Math.max(...e.map((q) => q.z1));
    return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, size: [x1 - x0, Math.max(...rooms.map((r) => r.size[1])), z1 - z0] };
}
/** Where a new room goes: against the right side of what there is. */
export function beside(rooms, size) { if (!rooms.length) return { x: 0, z: 0, turn: 0 }; const all = together(rooms); return { x: all.x + all.size[0] / 2 + size[0] / 2, z: all.z, turn: 0 }; }
/** A room let go near another's wall goes against it, or in line with it. Returns where it is to be. */
export function snap(size, at, others, near = 0.25) {
    const me = extent(size, at), out = { ...at };
    for (const [k, a, b] of [["x", "x0", "x1"], ["z", "z0", "z1"]]) { let best = near; for (const o of others) { const e = extent(o.size, o.at); for (const d of [e[b] - me[a], e[a] - me[b], e[a] - me[a], e[b] - me[b]]) if (Math.abs(d) < Math.abs(best)) best = d; } if (Math.abs(best) < near) out[k] = at[k] + best; }
    return out;
}
/** A place in the town, as a place in the house's own metres, and back. */
export const toHouse = (x, z, house) => { const [u, v] = spin(x - house.x, z - house.z, -house.turn); return [u / house.scale + house.mid[0], v / house.scale + house.mid[1]]; };
export const fromHouse = (x, z, house) => { const [u, v] = spin((x - house.mid[0]) * house.scale, (z - house.mid[1]) * house.scale, house.turn); return [u + house.x, v + house.z]; };
export const toRoom = (x, z, at) => spin(x - at.x, z - at.z, -at.turn);
export const fromRoom = (x, z, at) => { const [u, v] = spin(x, z, at.turn); return [u + at.x, v + at.z]; };

/** Whether x z of the town, for a walker, is in a wall or a piece of furniture. rooms: [{ at, print, doors: [{ x, z, r }] }] in room metres. */
export function inHouse(x, z, house, rooms, thin = THIN) {
    const [hx, hz] = toHouse(x, z, house), r = thin / house.scale;
    for (const q of rooms) { const [u, v] = toRoom(hx, hz, q.at); if (!q.print.touches(u, v, r)) continue; if (!rooms.some((o) => o.doors.some((d) => { const [a, b] = toRoom(hx, hz, o.at); return Math.hypot(a - d.x, b - d.z) < d.r; }))) return true; }
    return false;
}

/** The faces (or dots) that are left when doorways are cut: what is within a door's reach, and lower than `top`, goes. The floor stays. */
export function cutDoors(positions, indices, doors, top) {
    const gone = (i) => { const y = positions[3 * i + 1]; return y > 0.08 && y < top && doors.some((d) => Math.hypot(positions[3 * i] - d.x, positions[3 * i + 2] - d.z) < d.r); }, out = [];
    if (indices) { for (let t = 0; t + 2 < indices.length; t += 3) if (!(gone(indices[t]) || gone(indices[t + 1]) || gone(indices[t + 2]))) out.push(indices[t], indices[t + 1], indices[t + 2]); }
    else for (let i = 0; i < positions.length / 3; i++) if (!gone(i)) out.push(i);
    return Uint32Array.from(out);
}
