// WebGLEngine/world/cityBlocks.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// A CITY OF BLOCKS WITH COLORS. ui/cityPack.js builds a city out of downloaded models when there are any; when there are none this lays one out of blocks: painted houses with glass and lit windows, asphalt with a line
// down the middle, pavements, lamps on the corners, and a park here and there. cityPlan() decides everything from the seed and touches nothing; layCity() puts the ground of a plan into a world. The houses go through
// world/CityGen.js, so they can be damaged and toppled like any other.
"use strict";
import { rng } from "./procPlanet.js";
import { VOXEL } from "./voxelFormat.js";

/** What a house may be painted, and what its windows are: mostly glass, some with the light on. */
export const WALLS = Object.freeze([VOXEL.BRICK, VOXEL.CREAM, VOXEL.SLATE_BLUE, VOXEL.TEAL, VOXEL.OCHRE, VOXEL.CONCRETE]);
export const WINDOWS = Object.freeze([VOXEL.WINDOW, VOXEL.WINDOW, VOXEL.WINDOW_LIT]);
export const STREET = 4;       // blocks across, from kerb to kerb

/**
 * The whole city, relative to its middle: { rects, parks, ground, posts }.
 *   rects   the houses, as CityGen.generateFrom takes them, tallest in the middle and none higher than `top`
 *   ground  [x, z, block] for every block of the floor that is not left as it is
 *   posts   [x, y, z, block] for lamps and trees, y counted from the floor
 */
export function cityPlan({ rows = 6, cols = 6, spacing = 12, seed = 1, top = 50 } = {}) {
    const R = rng(seed >>> 0), halfX = cols * spacing / 2, halfZ = rows * spacing / 2, rects = [], parks = [], ground = [], posts = [], room = Math.max(3, spacing - STREET - 2);
    const off = (v, half) => { const m = (((v + 0.5 + half) % spacing) + spacing) % spacing; return Math.min(m, spacing - m); };   // from the middle of the nearest street
    let last = -1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const cx = (c - (cols - 1) / 2) * spacing, cz = (r - (rows - 1) / 2) * spacing, inner = 1 - Math.min(1, Math.hypot(cx, cz) / Math.max(halfX, halfZ));
        if (R() < 0.12) { parks.push({ x: cx, z: cz }); continue; }
        let paint = Math.floor(R() * WALLS.length); if (paint === last) paint = (paint + 1) % WALLS.length; last = paint;   // no two of a kind side by side
        const w = room - (R() < 0.3 ? 1 : 0), d = room - (R() < 0.3 ? 1 : 0);
        rects.push({ x: Math.round(cx - w / 2), z: Math.round(cz - d / 2), w, d, h: Math.min(top, 6 + Math.floor(R() * 8) + Math.floor(inner * R() * 28)), mat: WALLS[paint], roofMat: VOXEL.ROOF, windows: WINDOWS });
    }
    const inPark = (x, z) => parks.some((p) => Math.abs(x + 0.5 - p.x) < spacing / 2 - STREET / 2 - 1 && Math.abs(z + 0.5 - p.z) < spacing / 2 - STREET / 2 - 1);
    for (let x = Math.floor(-halfX) - 3; x < halfX + 3; x++) for (let z = Math.floor(-halfZ) - 3; z < halfZ + 3; z++) {
        const a = off(x, halfX), b = off(z, halfZ), half = STREET / 2, alongX = b < half, alongZ = a < half;
        // the line: every other pair of blocks along the middle, and none where two streets cross
        const line = alongX !== alongZ && (alongX ? b : a) < 1 && (alongX ? z + halfZ : x + halfX) % spacing === 0 && ((alongX ? x : z) & 3) < 2;
        const edge = Math.abs(x + 0.5) > halfX + half || Math.abs(z + 0.5) > halfZ + half;
        ground.push([x, z, edge ? VOXEL.PAVEMENT : line ? VOXEL.ROAD_LINE : alongX || alongZ ? VOXEL.ASPHALT : inPark(x, z) ? VOXEL.GRASS : VOXEL.PAVEMENT]);
    }
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) if ((r + c) % 2 === 0) {   // a lamp at every other crossing, on the pavement
        const x = Math.round(c * spacing - halfX) + (c < cols ? STREET / 2 : -STREET / 2 - 1), z = Math.round(r * spacing - halfZ) + (r < rows ? STREET / 2 : -STREET / 2 - 1);
        for (let y = 1; y <= 4; y++) posts.push([x, y, z, VOXEL.ROOF]); posts.push([x, 5, z, VOXEL.WINDOW_LIT]);
    }
    for (const p of parks) for (const [dx, dz] of [[-2, -2], [1, 1], [-2, 1]]) {
        const x = Math.round(p.x) + dx, z = Math.round(p.z) + dz, tall = 2 + Math.floor(R() * 2);
        for (let y = 1; y <= tall; y++) posts.push([x, y, z, VOXEL.BARK]);
        for (const [lx, ly, lz] of [[0, 1, 0], [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1], [0, 2, 0]]) posts.push([x + lx, tall + ly, z + lz, VOXEL.LEAVES]);
    }
    return { rects, parks, ground, posts };
}

/** Put a plan's streets, pavements, parks and lamps into a world, round `center`, on the floor at `floorY`. The houses are CityGen's. */
export function layCity(world, plan, { center = { x: 0, z: 0 }, floorY = 0 } = {}) {
    for (const [x, z, id] of plan.ground) world.setVoxel(center.x + x, floorY, center.z + z, id);
    for (const [x, y, z, id] of plan.posts) world.setVoxel(center.x + x, floorY + y, center.z + z, id);
}

/** Take them away again: the floor is `floorVoxel` all over, with nothing standing on it. */
export function liftCity(world, plan, { center = { x: 0, z: 0 }, floorY = 0, floorVoxel = VOXEL.GRASS } = {}) {
    for (const [x, y, z] of plan.posts) world.setVoxel(center.x + x, floorY + y, center.z + z, VOXEL.AIR);
    for (const [x, z] of plan.ground) world.setVoxel(center.x + x, floorY, center.z + z, floorVoxel);
}
