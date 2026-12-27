// WebGLEngine/render/waterTiles.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/waterTiles-selfcheck.mjs. Registered in docs/frame-hitch.md.
//
// WHERE THE WATER IS. render/WaterRenderer.js draws a tile on top of every water block with no water above it, and a pane on each side of one that has air beside it. It used to find them by asking every
// block of every loaded chunk, twice a second, whether or not anything had changed: 3.7 million questions at seven rings, one frame in thirty or so some 60 ms late on every machine. WaterTiles keeps
// each chunk's list and looks again only at a chunk whose blocks changed, or whose neighbour's did (a pane at the border depends on the block across it).
//
// "CHANGED" IS chunk.voxelGen, the counter Chunk.set() moves and the two bulk writers (world/WorldPersistence.js, core/commandRouter.js) move by hand, plus the array itself, which world/world.js
// swaps whole. *** CODE THAT WRITES chunk.voxels[i] ITSELF AND DOES NOT MOVE voxelGen LEAVES THE WATER AS IT WAS *** (and a body falls through the ground there: world/worldColliderBVH.mjs trusts the same counter).
//
//   walkAll(world, meshed)   the old walk, kept as what the lists are checked against: { tops, sides } as plain arrays
//   new WaterTiles()         .gather(world, meshed) -> true if the lists moved; then .tops (x, y, z each) and .sides (x, y, z, face each), Float32Arrays in the old walk's order; .walked = chunks looked at
"use strict";
export const WATER = 10, FLOWING_WATER = 11;
const wet = (v) => v === WATER || v === FLOWING_WATER, key = (cx, cz) => cx + "," + cz;
const FACES = [[1, 0], [-1, 0], [0, 1], [0, -1]];   // 0 = +X, 1 = -X, 2 = +Z, 3 = -Z

/** One chunk's tiles. `beside` are its four neighbours in FACES' order, or undefined where none is loaded: no pane is drawn toward land that is not there. */
function walkChunk(chunk, beside) {
    const S = chunk.size, H = chunk.height, V = chunk.voxels, ox = chunk.cx * S, oz = chunk.cz * S, SS = S * S, tops = [], sides = [];
    if (!V.includes(WATER) && !V.includes(FLOWING_WATER)) return { tops, sides };
    for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) for (let y = 0, i = x + S * z; y < H; y++, i += SS) {
        if (!wet(V[i])) continue;
        if (y + 1 >= H || !wet(V[i + SS])) tops.push(ox + x, y, oz + z);
        for (let f = 0; f < 4; f++) {
            const nx = x + FACES[f][0], nz = z + FACES[f][1]; let v;
            if (nx >= 0 && nx < S && nz >= 0 && nz < S) v = V[nx + S * (nz + S * y)];
            else { const b = beside[f]; v = b ? b.get((nx + S) % S, y, (nz + S) % S) : -1; }
            if (v === 0) sides.push(ox + x, y, oz + z, f);
        }
    }
    return { tops, sides };
}

/** The walk as it was before the lists were kept: every block of every chunk whose land is drawn. */
export function walkAll(world, meshed = null) {
    const tops = [], sides = [];
    for (const c of world.chunks.values()) {
        if (meshed && c._key != null && !meshed.has(c._key)) continue;
        const S = c.size, ox = c.cx * S, oz = c.cz * S;
        const near = (x, y, z) => { if (x >= 0 && x < S && z >= 0 && z < S) return c.get(x, y, z); const a = world.chunks.get(key(c.cx + Math.floor(x / S), c.cz + Math.floor(z / S))); return a ? a.get((x + S) % S, y, (z + S) % S) : -1; };
        for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) for (let y = 0; y < c.height; y++) {
            if (!wet(c.get(x, y, z))) continue;
            if (!wet(y + 1 < c.height ? c.get(x, y + 1, z) : 0)) tops.push(ox + x, y, oz + z);
            for (let f = 0; f < 4; f++) if (near(x + FACES[f][0], y, z + FACES[f][1]) === 0) sides.push(ox + x, y, oz + z, f);
        }
    }
    return { tops, sides };
}

export class WaterTiles {
    constructor() { this.forget(); }

    /** Look at every chunk again next time. */
    forget() { this._of = new Map(); this._order = []; this._never = true; this.tops = new Float32Array(0); this.sides = new Float32Array(0); this.walked = 0; }

    gather(world, meshed = null) {
        const order = [], of = new Map(); let moved = this._never; this.walked = 0; this._never = false;
        for (const c of world.chunks.values()) {
            if (meshed && c._key != null && !meshed.has(c._key)) continue;
            const beside = FACES.map(([dx, dz]) => world.chunks.get(key(c.cx + dx, c.cz + dz)));
            // what this chunk's tiles were made from: its own blocks and its neighbours'
            const from = [c.voxels, c.voxelGen || 0]; for (const b of beside) from.push(b ? b.voxels : null, b ? b.voxelGen || 0 : 0);
            let e = this._of.get(c);
            if (!e || e.from.some((v, i) => v !== from[i])) {
                const t = walkChunk(c, beside); this.walked++;
                e = { from, tops: Float32Array.from(t.tops), sides: Float32Array.from(t.sides) }; moved = true;
            }
            if (this._order[order.length] !== c) moved = true;
            of.set(c, e); order.push(c);
        }
        if (order.length !== this._order.length) moved = true;
        this._of = of; this._order = order;      // a chunk that left is forgotten with its list
        if (moved) for (const k of ["tops", "sides"]) {
            const all = new Float32Array(order.reduce((n, c) => n + of.get(c)[k].length, 0)); let at = 0;
            for (const c of order) { all.set(of.get(c)[k], at); at += of.get(c)[k].length; }
            this[k] = all;
        }
        return moved;
    }
}
