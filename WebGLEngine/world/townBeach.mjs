// WebGLEngine/world/townBeach.mjs -- 2026-12-24 -- THE BEACH OF AVATAR TOWN, WITHOUT A PICTURE: the bank down from the last street, the sand anybody can now walk on, and the holes a crab lives in.
//
// The sand was drawn from the start (world/townScene.mjs), a slope from the grass to the sea floor, but nobody could step on it: the town ended at its last tile, and past it only the pier went on.
// Keith asked whether a crab brain could join the town, and a crab needs a shore. People go as far as knee deep; the pier stands over the sand on its posts, so a person has to go round by the
// street to get from one side to the other, and a crab goes under. Pure. Gate: tools/ship/townCrab-selfcheck.mjs.
"use strict";
import { PIER } from "./townPlaces.mjs";

export const EDGE = 36, FOOT = 37.8, WADE = 48.2, WIDE = 35.4;      // metres down the map: where the tiles end, the foot of the bank, as far as anybody wades, and how far either side
export const TOP = 37, SLOPE = 3.4 / 26;                            // the sand as townScene.mjs draws it: from the land at -0.05, 3.4 m down over 26
export const sandAt = (z) => -0.05 - Math.max(0, z - TOP) * SLOPE;
/** How high the town stands at its last edge: a street's middle is lower than its pavement, and the pier's planks are level with the pavement. */
export const kerb = (x) => { const a = Math.abs(x); return a < PIER.half || a >= 3.2 ? 0.4 : a <= 3 ? 0 : 0.4 * (0.5 + 0.5 * (a - 3) / 0.2); };
/** The ground south of the last tile: down the bank, and then the sand. */
export function beachAt(x, z) { const k = Math.max(0, Math.min(1, (z - EDGE) / (FOOT - EDGE))), s = k * k * (3 - 2 * k), top = kerb(x); return top + (sandAt(z) - top) * s; }
/** Can somebody of radius r stand here, off the tiles? Not in deep water, and not through the pier once the sand has dropped below its planks. */
export const onBeach = (x, z, r = 0.35) => z > EDGE - 0.6 && z <= WADE && Math.abs(x) <= WIDE && !(Math.abs(x) < PIER.half + r && z > EDGE + 0.3);

/** The crab's holes, and the sand it keeps to: from the foot of the bank to where the waves reach. */
export const HOLES = Object.freeze([{ x: -21, z: 40.3 }, { x: -8.6, z: 41 }, { x: 7.4, z: 40.4 }, { x: 20.5, z: 41.1 }].map(Object.freeze));
export const SHORE_LINE = Object.freeze({ x0: -31, x1: 31, z0: 38.6, z1: 43.2 });
const POSTS = []; for (let z = PIER.from + 4; z <= PIER.to; z += 4) for (const s of [-1, 1]) if (z > EDGE && z < 46) POSTS.push(Object.freeze({ x: s * PIER.half, z }));
export { POSTS };
/** A crab at x, z kept on its sand and out of the pier's posts. */
export function keepOnSand(x, z, r = 0.5) {
    const L = SHORE_LINE; x = Math.max(L.x0, Math.min(L.x1, x)); z = Math.max(L.z0, Math.min(L.z1, z)); for (const p of POSTS) { const d = Math.hypot(x - p.x, z - p.z); if (d < r) { const k = d > 1e-6 ? r / d : 0; x = k ? p.x + (x - p.x) * k : p.x + r; z = k ? p.z + (z - p.z) * k : p.z; } } return { x, z };
}
