// WebGLEngine/world/townIndoors.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- IN THROUGH YOUR OWN FRONT DOOR. The owner: "yes, start on the front door".
//
// The rooms that were scanned for "My home" (ui/townRoom.mjs) stand, as large as they are, behind the front door of the owner's house in their own town. The sums only; ui/townIndoors.mjs draws.
//   doorway    { x, z, out: [x, z], wide }   the door in the wall of the house, as render/townFromMap.mjs draws it, and the way out of it
//   front      { x, z, out: [x, z] }         the same door from the inside, in the metres of the scanned house (world/roomSolid.mjs)
//   seat()     how the scanned house must stand for the two to be one
//   createThreshold()   who is in and who is out: you change sides by walking through the door, and nowhere else. Its `hit` stands in for the town's (world/townVisit.mjs)
// Which door of the scan is the front door is a guess (frontOf) until the owner says it. Gate: tools/ship/townIndoors-selfcheck.mjs.
"use strict";
import { doorsOf, moveOf } from "./roomJoin.mjs"; import { extent, footprint, fromRoom, inHouse, toHouse, together } from "./roomSolid.mjs";
export const HALF = 0.62, DEEP = 0.85, TOP = 2.1, IN = 0.15, OUT = 0.2;   // how far to its side, and before and behind it, the doorway lets you through; how high it is; and how near before the wall you count as in, or as out again: before you reach it, so that the picture of the doorway is never nearer than the eye can see
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
/** rooms: [{ size, at, soup, doors, plan, seat }]. Whether somebody can stand at x z of the scanned house. */
const PRINT = { low: 0.2, high: 1.4 }, stands = (rooms, x, z, r = 0.2) => rooms.some((q) => { const e = extent(q.size, q.at); return x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1; }) && !inHouse(x, z, { x: 0, z: 0, turn: 0, scale: 1, mid: [0, 0] }, rooms.map((q) => ({ at: q.at, doors: [], print: (q.print1 ||= footprint(q.soup, PRINT)) })), r);
/** The front door as far as one can guess: a door of a plan that leads to no other room; else a doorway that was cut near the edge; else the middle of a side, where there is room to stand. */
export function frontOf(rooms) {
    if (!rooms.length) return null; const all = together(rooms), W = all.size[0] / 2, D = all.size[2] / 2, edge = (x, z) => [[all.x + W - x, [1, 0]], [x - all.x + W, [-1, 0]], [all.z + D - z, [0, 1]], [z - all.z + D, [0, -1]]].sort((a, b) => a[0] - b[0])[0], other = (x, z, me) => rooms.some((q) => { if (q === me) return false; const e = extent(q.size, q.at); return x > e.x0 - 0.05 && x < e.x1 + 0.05 && z > e.z0 - 0.05 && z < e.z1 + 0.05; });
    const known = rooms.flatMap((q) => (q.plan && q.seat ? doorsOf(q.plan, moveOf(q.at, q.seat)).filter((d) => !other(d.mid[0] + 0.4 * d.out[0], d.mid[1] + 0.4 * d.out[1], q)).map((d) => ({ x: d.mid[0], z: d.mid[1], out: [...d.out], wide: d.wide, sure: "plan" })) : [])).sort((a, b) => edge(a.x, a.z)[0] - edge(b.x, b.z)[0] || b.wide - a.wide); if (known.length) return known[0];
    const cut = rooms.flatMap((q) => q.doors.map((d) => { const [x, z] = fromRoom(d.x, d.z, q.at), [far, out] = edge(x, z); return { x: x + far * out[0], z: z + far * out[1], out, far, sure: "cut" }; })).filter((d) => d.far < 1.2).sort((a, b) => a.far - b.far); if (cut.length) return cut[0];
    let best = null; for (const [out, long, deep] of [[[0, 1], W, D], [[0, -1], W, D], [[1, 0], D, W], [[-1, 0], D, W]]) for (let t = -Math.max(0, long - 0.7); t <= long - 0.65; t += 0.2) { const x = all.x + out[0] * deep + (out[0] ? 0 : t), z = all.z + out[1] * deep + (out[1] ? 0 : t), room = [0.5, 0.8, 1.1].filter((d) => stands(rooms, x - d * out[0], z - d * out[1])).length, off = Math.abs(t) - 0.2 * long - 4 * room; if (!best || off < best.off - 1e-9) best = { x, z, out, off, sure: "guess" }; } return best;
}
/** "This is my front door", said by somebody who stands at x z of the scanned house and looks along `way`: the door of a plan near there, else the wall before them. */
export function frontAt(rooms, x, z, way) {
    const near = rooms.flatMap((q) => (q.plan && q.seat ? doorsOf(q.plan, moveOf(q.at, q.seat)) : [])).map((d) => ({ x: d.mid[0], z: d.mid[1], out: [...d.out], sure: "said", far: Math.hypot(d.mid[0] - x, d.mid[1] - z) })).filter((d) => d.far < 1.6 && dot(d.out, way) > 0.3).sort((a, b) => a.far - b.far)[0]; if (near) return near;
    const q = rooms.map((r) => ({ r, e: extent(r.size, r.at) })).find(({ e }) => x > e.x0 - 0.3 && x < e.x1 + 0.3 && z > e.z0 - 0.3 && z < e.z1 + 0.3), a = q ? q.r.at.turn * Math.PI / 180 : 0, axes = [0, 1, 2, 3].map((k) => [Math.cos(a + k * Math.PI / 2), -Math.sin(a + k * Math.PI / 2)]), out = axes.sort((u, v) => dot(v, way) - dot(u, way))[0];
    let far = 0.2; while (far < 3 && stands(rooms, x + far * out[0], z + far * out[1], 0.04)) far += 0.05; return far >= 3 ? null : { x: x + far * out[0], z: z + far * out[1], out, sure: "said" };
}
/** How the scanned house stands in the town, that its front door is the doorway: { x, z, turn, scale, mid } as world/roomSolid.mjs takes it. */
export function seat(front, doorway) { const a = Math.atan2(front.out[1], front.out[0]) - Math.atan2(doorway.out[1], doorway.out[0]); return { x: doorway.x, z: doorway.z, turn: a * 180 / Math.PI, scale: 1, mid: [front.x, front.z] }; }
/** Who is in and who is out. places: the town's; own: the owner's house among its houses; rooms: the scanned ones, or null while there are none; frame: seat()'s. */
export function createThreshold({ places, own, doorway }) {
    let rooms = null, frame = null, within = false;
    const at = (x, z) => { const X = x - doorway.x, Z = z - doorway.z; return [X * doorway.out[0] + Z * doorway.out[1], -X * doorway.out[1] + Z * doorway.out[0]]; };   // before the door, and to its side
    const through = (x, z) => { const [on, by] = at(x, z); return Math.abs(by) < HALF - 0.12 && on < DEEP && on > -DEEP; };
    /** The nearest way out of what stands at x z, tried all round: a scan has squares that are full, not walls with a side. */
    const indoors = (x, z, r) => { const full = (X, Z) => !through(X, Z) && inHouse(X, Z, frame, rooms, r); if (!full(x, z)) return null; for (let d = 0.03; d < 0.5; d += 0.03) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, nx = Math.cos(a), nz = Math.sin(a); if (!full(x + d * nx, z + d * nz)) return { house: own, deep: d, nx, nz }; } return { house: own, deep: 0, nx: 0, nz: 0 }; };
    const walls = {
        get reach() { return places.reach; }, get fine() { return within ? 0.08 : 0; },
        hit(x, z, r) { if (within) return indoors(x, z, Math.min(r, 0.2)); if (rooms && through(x, z)) return null; return places.hit(x, z, r); },
        road: (x, z, ...more) => (within ? null : places.road(x, z, ...more)), free: (x, z) => (within ? !indoors(x, z, 0.2) : !!(rooms && through(x, z)) || places.free(x, z)),
    };
    return {
        walls, doorway, at, get inside() { return within; }, get frame() { return frame; }, get rooms() { return rooms; },
        /** The rooms, and which of their doors is the front one. */ furnish(list, front) { rooms = list && list.length ? list.map((q) => ({ ...q, doors: q.doors || [], print: q.print1 || footprint(q.soup, PRINT) })) : null; frame = rooms ? seat(front, doorway) : null; if (!rooms) within = false; },
        /** After each step of b, { x, z }: "in", "out" or null. */
        step(b) { if (!rooms) return null; const [on, by] = at(b.x, b.z); if (!within) { if (on < IN && on > -DEEP && Math.abs(by) < HALF) { within = true; return "in"; } return null; } if (on > OUT) { within = false; return "out"; } return null; },
        /** Where somebody stands who has just come in, or gone out: the nearest free spot straight behind the door, or before it. */
        spot(inwards) { const [ox, oz] = doorway.out, was = within; if (inwards && !rooms) return null; let best = null; within = inwards; for (const d of inwards ? [1.1, 1.4, 0.9, 1.8, 0.7, 0.5] : [1.3, 1.6, 1, 2, 2.6, 0.7]) { const x = doorway.x + (inwards ? -d : d) * ox, z = doorway.z + (inwards ? -d : d) * oz; if (!walls.hit(x, z, inwards ? 0.2 : 0.35)) { best = { x, z }; break; } } within = was; const d = inwards ? -0.3 : 0.5, p = best || { x: doorway.x + d * ox, z: doorway.z + d * oz }, s = inwards ? -1 : 1; return { ...p, head: Math.atan2(s * ox, -s * oz) }; },
        /** You are put in, or out, without walking through. */ put(inwards) { within = !!(inwards && rooms); },
        /** Where you stand in the scanned house. */ house: (x, z) => toHouse(x, z, frame),
    };
}
