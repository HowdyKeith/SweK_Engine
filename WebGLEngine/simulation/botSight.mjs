// WebGLEngine/simulation/botSight.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** WHAT A BOT CAN SEE, AND HOW WELL IT SHOOTS. *** 2026-12-30, the owner: "lets do 1 through 4", the first of which was: bots that can't see through hills. Until today simulation/BotManager.js said "see the player via line-of-sight" at its top and
// asked for the distance alone: a bot noticed you through a hill, a wall and the back of its own head, its shots went through the ground, and none ever missed. Hiding did nothing. Now that bots walk over hills (the round before) more of them come.
//
//   clearBetween   nothing solid on the straight line: the land's blocks, cell by cell and none stepped over; the trunks of its trees (world.trunkAt, they are no blocks); the triangles of a world made of a mesh (world.colliderBVH)
//   seenPart       the first part of you that shows -- eyes, middle, legs -- or null. Behind a low wall your head shows, and that is what it shoots at
//   inView         in front of it, 100 degrees to each side
//   hitChance      less far away, less when you run across, more for a sniper, always for a giant
//
// You see through what your own shots pass (simulation/FPSShooter.js): water and lava. Pure: no clock, no dice, nothing kept.
"use strict";

export const VIEW = Math.cos(100 * Math.PI / 180);   // how far to each side of straight ahead a bot sees
export const NEAR = 5;                               // it notices you behind its back this near
export const LOOK_MS = 120;                          // how often it looks
export const LOSE_MS = 300;                          // out of sight this long, it has lost you
export const SEARCH_MS = 12000;                      // it gives up the way to where it saw you last
export const AROUND_MS = 4000;                       // and there it looks round
const GIANT = 4;                                     // eyes this high above the feet: nobody misses that
const through = (v) => !v || v === 10 || v === 11 || v === 12;

/** Is the straight line from a to b free? The cells the two ends are in do not count: a body is in one and an eye in the other. */
export function clearBetween(world, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, len = Math.hypot(dx, dy, dz); if (!world || len < 1e-6) return true;
    if (world.colliderBVH?.raycastFirst && len > 0.2 && world.colliderBVH.raycastFirst(a.x, a.y, a.z, dx / len, dy / len, dz / len, len - 0.1)) return false;
    if (typeof world.voxelAt !== "function") return true;
    let x = Math.floor(a.x), y = Math.floor(a.y), z = Math.floor(a.z); const ex = Math.floor(b.x), ey = Math.floor(b.y), ez = Math.floor(b.z), sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const ax = dx ? Math.abs(1 / dx) : Infinity, ay = dy ? Math.abs(1 / dy) : Infinity, az = dz ? Math.abs(1 / dz) : Infinity;
    let tx = dx ? (dx > 0 ? x + 1 - a.x : a.x - x) * ax : Infinity, ty = dy ? (dy > 0 ? y + 1 - a.y : a.y - y) * ay : Infinity, tz = dz ? (dz > 0 ? z + 1 - a.z : a.z - z) * az : Infinity;
    for (let n = Math.abs(ex - x) + Math.abs(ey - y) + Math.abs(ez - z); n > 1; n--) {
        if (tx <= ty && tx <= tz) { x += sx; tx += ax; } else if (ty <= tz) { y += sy; ty += ay; } else { z += sz; tz += az; }
        if (!through(world.voxelAt(x, y, z)) || world.trunkAt?.(x, y, z)) return false;
    }
    return true;
}

/** Where a bot's eye is: 1.6 above its feet for its size, and under a low roof as high as there is room. */
export function eyeOf(world, x, feet, z, scale = 1) {
    let y = feet + Math.min(1.6, 1.6 * scale); const top = feet + 1.6 * scale;
    while (y < top) { const up = Math.min(top, y + 0.5); if (typeof world?.voxelAt === "function" && !through(world.voxelAt(Math.floor(x), Math.floor(up), Math.floor(z)))) break; y = up; }
    return { x, y, z };
}

/** The first part of a body that shows from `eye`, as a point to aim at, or null. `body` is where its eyes are and `h` how high they are above its feet. */
export function seenPart(world, eye, body, h = 1.7) {
    for (const down of [0, 0.45, 0.8]) { const p = { x: body.x, y: body.y - h * down, z: body.z }; if (clearBetween(world, eye, p)) return p; }
    return null;
}

/** Is (dx, dz) in front of whoever looks along yaw? */
export function inView(yaw, dx, dz) { const d = Math.hypot(dx, dz); return d < 1e-6 || (Math.sin(yaw) * dx + Math.cos(yaw) * dz) / d >= VIEW; }

/** The chance that one shot hits: `aim` close by at somebody who stands still; a third less at the end of its range; a quarter less at somebody who runs across at 7 blocks a second. */
export function hitChance({ aim = 0.85, dist, range, across = 0, h = 1.7 }) {
    return h >= GIANT ? 1 : aim * (1 - 0.35 * Math.min(1, dist / range)) - 0.25 * Math.min(1, across / 7);
}
