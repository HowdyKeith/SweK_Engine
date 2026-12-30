// WebGLEngine/render/farGround.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** THE GROUND PAST THE LOADED CHUNKS, IN BIG BLOCKS, OUT TO THE HORIZON. ***
//
// The world loads a square of chunks around the camera, 7 rings of them by default. Past that there was nothing, and a fog as short as the loaded square hid the edge: every far view ended in plain gray.
// The world's height is a formula, though, so what is out there is known without loading it. This file asks the formula every few units, builds the answer as blocks 4, 8 or 16 units wide, and draws them
// wherever the real ground is not on screen: past the edge, and also where a chunk is still being built or has just been dropped.
//
// It asks for the height BEFORE erosion (world._baseHeightAt). The eroded height costs 30 to 80 ms for every new tile of 128 x 128, and asking for it would also decide which generator owns that tile.
// Measured against the ground that is really built, over 6,000 spots: the two are within 1 block at 90% of them and within 3 at 99%.
//
// The blocks go through the voxel renderer's own program, so light, color noise, cloud shadows and fog are the same as on the ground next to them.
"use strict";
import { drawnRuns } from "./groundCover.mjs";
import { WATER_LEVEL } from "../world/world.js";

export const TILE_CHUNKS = 8;                       // a tile is 8 x 8 chunks, 128 x 128 units
export const REACH = 960;                           // how far out tiles go; the camera sees 1,000
export const HAZE = 640;                            // the fog distance that goes with it: 5% haze at the edge of the loaded chunks, a third at 300 units, all but gone at 960
export const RINGS = Object.freeze([{ to: 320, cell: 4 }, { to: 640, cell: 8 }, { to: Infinity, cell: 16 }]);
export const SEA = WATER_LEVEL;
const SKIRT = 3;                                    // how much further down a chunk's outer sides go, so that the edge to a neighbour of another height or another block size stays closed
const FLOATS = 4;                                   // x, y, z, and one word of color (r, g, b, corner light)

/** The block size for a tile whose nearest point is `far` units from the camera. */
export const cellAt = (far) => RINGS.find((r) => far < r.to).cell;

/** The height of the ground at (x, z) as the world would build it, but for erosion. */
export function farHeightAt(world, x, z) {
    const forced = world._heightOverride ? world._heightOverride(x, z) : null;
    const h = forced !== null && forced !== undefined ? Math.floor(forced) : world._baseHeightAt(x, z);
    return Math.max(1, Math.min(world.chunkHeight - 1, h));
}

/** A color [r, g, b] and a corner light, all 0 to 1, as the one word a corner carries. */
export const word = (c, light) => ((Math.round(c[0] * 255) & 255) | (Math.round(c[1] * 255) & 255) << 8 | (Math.round(c[2] * 255) & 255) << 16 | (Math.round(light * 255) & 255) << 24) >>> 0;

/** A list of quads that grows as it needs to: four corners each, counter-clockwise from outside, every corner x, y, z and a word of color. */
export class Quads {
    constructor() { this.floats = new Float32Array(1 << 14); this.words = new Uint32Array(this.floats.buffer); this.used = 0; }
    corner(x, y, z, c) {
        if (this.used + FLOATS > this.floats.length) { const more = new Float32Array(this.floats.length * 2); more.set(this.floats); this.floats = more; this.words = new Uint32Array(more.buffer); }
        this.floats[this.used] = x; this.floats[this.used + 1] = y; this.floats[this.used + 2] = z; this.words[this.used + 3] = c; this.used += FLOATS;
    }
    get count() { return this.used / (4 * FLOATS); }
    /** What is in it, as a copy, and it is empty again. */
    take() { const data = this.floats.slice(0, this.used); this.used = 0; return data; }
}
const scratch = new Quads();

/**
 * One tile of ground as blocks `cell` units wide. colorOf(voxel id) gives [r, g, b]; seaColor is what water looks like from far off.
 * trees, if there are any, plants what stands on it (render/landTrees.mjs). Returns { data, quads, groups, top }: the quads, each chunk's in one stretch, groups [{ key, start, count }] in quads, and the highest y.
 */
export function buildTile(world, tx, tz, cell, colorOf, seaColor, trees = null) {
    const S = world.chunkSize, span = TILE_CHUNKS * S, n = span / cell, m = S / cell, ox = tx * span, oz = tz * span, w = n + 2, a = cell / 4, b = 3 * a, half = cell / 2;
    const height = new Int16Array(w * w), color = new Uint32Array(w * w), under = new Uint32Array(w * w), words = new Map(), sea = word(seaColor, 1);
    const wordOf = (id) => { let v = words.get(id); if (v === undefined) words.set(id, v = word(colorOf(id), 1)); return v; };
    let top = 0;
    const floor = world.flat ? world.flatFloor : null;                                                     // a flattened world goes on as it is: no hills, no sea, no trees
    if (floor) { top = floor.y + 1; height.fill(top); color.fill(wordOf(floor.voxel)); }
    else for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) {
        const x = ox + i * cell, z = oz + j * cell, at = (j + 1) * w + i + 1;
        const mean = Math.round((farHeightAt(world, x + a, z + a) + farHeightAt(world, x + b, z + a) + farHeightAt(world, x + a, z + b) + farHeightAt(world, x + b, z + b)) / 4);
        height[at] = Math.max(SEA, mean);
        if (i < 0 || j < 0 || i === n || j === n) continue;                                                // the ring around the tile is only there to be compared with
        top = Math.max(top, height[at]);
        if (mean < SEA) { color[at] = under[at] = sea; continue; }
        const cx = x + half, cz = z + half, h = farHeightAt(world, cx, cz);
        const slope = Math.max(Math.abs(farHeightAt(world, cx, cz - 1) - h), Math.abs(farHeightAt(world, cx, cz + 1) - h), Math.abs(farHeightAt(world, cx + 1, cz) - h), Math.abs(farHeightAt(world, cx - 1, cz) - h));
        const made = world.columnMaterials(cx, cz, h, slope);
        color[at] = wordOf(made.surface); under[at] = wordOf(made.sub);
    }
    scratch.used = 0;
    const corner = (x, y, z, c) => scratch.corner(x, y, z, c), groundAt = (x, z) => height[(Math.floor((z - oz) / cell) + 1) * w + Math.floor((x - ox) / cell) + 1];
    const groups = [], done = new Uint8Array(m * m);
    for (let qz = 0; qz < TILE_CHUNKS; qz++) for (let qx = 0; qx < TILE_CHUNKS; qx++) {
        const start = scratch.count, i0 = qx * m, j0 = qz * m;
        // Tops, neighbours of the same height and color joined.
        done.fill(0);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
            if (done[j * m + i]) continue;
            const at = (j0 + j + 1) * w + i0 + i + 1, h = height[at], c = color[at], same = (p, q) => !done[q * m + p] && height[(j0 + q + 1) * w + i0 + p + 1] === h && color[(j0 + q + 1) * w + i0 + p + 1] === c;
            let wide = 1, deep = 1;
            while (i + wide < m && same(i + wide, j)) wide++;
            grow: while (j + deep < m) { for (let p = i; p < i + wide; p++) if (!same(p, j + deep)) break grow; deep++; }
            for (let q = j; q < j + deep; q++) for (let p = i; p < i + wide; p++) done[q * m + p] = 1;
            const x0 = ox + (i0 + i) * cell, x1 = x0 + wide * cell, z0 = oz + (j0 + j) * cell, z1 = z0 + deep * cell;
            corner(x0, h, z0, c); corner(x0, h, z1, c); corner(x1, h, z1, c); corner(x1, h, z0, c);
        }
        // Sides: down to a lower neighbour, and at the chunk's outer edge always, and further.
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
            const at = (j0 + j + 1) * w + i0 + i + 1, h = height[at], x0 = ox + (i0 + i) * cell, x1 = x0 + cell, z0 = oz + (j0 + j) * cell, z1 = z0 + cell;
            const side = (next, edge, draw) => { const low = edge ? Math.max(0, Math.min(h, height[next]) - SKIRT) : height[next]; if (low < h) draw(low, h - height[next] > cell * 1.25 ? under[at] : color[at]); };
            side(at + 1, i === m - 1, (y, c) => { corner(x1, y, z1, c); corner(x1, y, z0, c); corner(x1, h, z0, c); corner(x1, h, z1, c); });
            side(at - 1, i === 0, (y, c) => { corner(x0, y, z0, c); corner(x0, y, z1, c); corner(x0, h, z1, c); corner(x0, h, z0, c); });
            side(at + w, j === m - 1, (y, c) => { corner(x0, y, z1, c); corner(x1, y, z1, c); corner(x1, h, z1, c); corner(x0, h, z1, c); });
            side(at - w, j === 0, (y, c) => { corner(x1, y, z0, c); corner(x0, y, z0, c); corner(x0, h, z0, c); corner(x1, h, z0, c); });
        }
        if (trees && !floor) top = Math.max(top, trees.plant(tx * TILE_CHUNKS + qx, tz * TILE_CHUNKS + qz, cell, groundAt, scratch));
        groups.push({ key: (tx * TILE_CHUNKS + qx) + "," + (tz * TILE_CHUNKS + qz), start, count: scratch.count - start });
    }
    const quads = scratch.count;
    return { data: scratch.take(), quads, groups, top };
}

/** Everything made of quads shares one list of corners: 0 1 2, 0 2 3, 4 5 6 ... room(n) makes it long enough for n of them. */
export class QuadIndex {
    constructor(gl) { this.gl = gl; this.buffer = null; this.quads = 0; }
    room(quads) {
        if (quads <= this.quads) return;
        const gl = this.gl, most = Math.max(quads, 32 * 32 * 5), list = new Uint32Array(most * 6);
        for (let q = 0; q < most; q++) list.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
        this.buffer ??= gl.createBuffer(); this.quads = most;
        gl.bindVertexArray(null);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, list, gl.STATIC_DRAW);
    }
}

/** Quads as Quads.take() gives them, ready for the voxel renderer's program: { vao, vbo }. */
export function quadMesh(gl, data, quads, index) {
    index.room(quads);
    const vao = gl.createVertexArray(), vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.UNSIGNED_BYTE, true, 16, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, true, 16, 15);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index.buffer);
    gl.bindVertexArray(null);
    return { vao, vbo };
}

/**
 * 2026-12-30 -- NEAREST FIRST. What lies behind something already drawn is thrown away before its color is worked out, and the land's shader is a long one: with the pieces in the order they were made, standing on the ground, two colors were
 * worked out for every pixel of the picture where 1.2 do. The picture is the same. The order is kept until the list is another one or the eye has gone 8 units: list -> the same things sorted by far(thing, eye).
 */
export class NearFirst {
    constructor(far) { this.far = far; this.list = null; this.sorts = 0; }
    order(list, eye) {
        if (list === this.list && list.length === this.count && Math.hypot(eye.x - this.x, eye.z - this.z) < 8) return this.sorted;
        const by = Array.from(list, (it) => [this.far(it, eye), it]); by.sort((a, b) => a[0] - b[0]);
        Object.assign(this, { list, count: list.length, x: eye.x, z: eye.z, sorted: by.map((b) => b[1]) }); this.sorts++;
        return this.sorted;
    }
}

/** Builds the tiles around the camera a few milliseconds at a time, nearest first, and draws them where the real ground is not on screen. */
export class FarGround {
    constructor(gl, world, { colorOf, seaColor = [0.225, 0.44, 0.69], reach = REACH } = {}) {
        Object.assign(this, { gl, world, colorOf, seaColor, reach, enabled: true, trees: null, tiles: new Map(), built: 0, buildMs: 0, index: new QuadIndex(gl) });
        this._from = null; this._todo = []; this._rule = [];
        this._near = new NearFirst((t, eye) => Math.hypot(Math.max(t.aabb.minX - eye.x, eye.x - t.aabb.maxX, 0), Math.max(t.aabb.minZ - eye.z, eye.z - t.aabb.maxZ, 0)));
    }

    /** Forget every tile. The next updates build them again. */
    clear() { for (const t of this.tiles.values()) this._free(t); this.tiles.clear(); this._from = null; }

    _free(t) { this.gl.deleteVertexArray(t.vao); this.gl.deleteBuffer(t.vbo); }

    /** Bring the tiles up to date with where the camera is. Stops after `budgetMs`, but always gets one tile further. */
    update(at, budgetMs = 2) {
        const w = this.world, rule = [w._heightOverride, w._biomeOverride, w.useWorleyBiomes, w.biomeSeed, w.chunkHeight, w.flat ? w.flatFloor : null], span = TILE_CHUNKS * w.chunkSize;
        if (rule.some((v, i) => v !== this._rule[i])) { this.clear(); this._rule = rule; }                 // another height, another color: every tile is out of date
        if (this.trees !== this._planted) { this._planted = this.trees; this._from = null; }              // trees switched on or off: each tile stays up until it has been built again
        if (!this._from || Math.hypot(at.x - this._from.x, at.z - this._from.z) > w.chunkSize) {
            this._from = { x: at.x, z: at.z }; this._todo = [];
            const R = Math.ceil(this.reach / span) + 1, ctx = Math.floor(at.x / span), ctz = Math.floor(at.z / span), near = (t, c) => Math.max(t * span - c, c - (t + 1) * span, 0);
            for (let tz = ctz - R; tz <= ctz + R; tz++) for (let tx = ctx - R; tx <= ctx + R; tx++) {
                const far = Math.hypot(near(tx, at.x), near(tz, at.z)), key = tx + "," + tz, have = this.tiles.get(key);
                if (far > this.reach) { if (have) { this._free(have); this.tiles.delete(key); } continue; }
                if (!have || have.cell !== cellAt(far) || have.trees !== this.trees) this._todo.push({ tx, tz, key, far, cell: cellAt(far) });
            }
            for (const [key, t] of this.tiles) if (Math.abs(t.tx - ctx) > R || Math.abs(t.tz - ctz) > R) { this._free(t); this.tiles.delete(key); }
            this._todo.sort((p, q) => p.far - q.far);
        }
        const t0 = performance.now();
        while (this._todo.length) { this._build(this._todo.shift()); if (performance.now() - t0 >= budgetMs) break; }
        this.buildMs = performance.now() - t0;
        return this._todo.length;
    }

    _build({ tx, tz, key, cell }) {
        const span = TILE_CHUNKS * this.world.chunkSize, made = buildTile(this.world, tx, tz, cell, this.colorOf, this.seaColor, this.trees), old = this.tiles.get(key), { vao, vbo } = quadMesh(this.gl, made.data, made.quads, this.index);
        if (old) this._free(old);
        this.tiles.set(key, { tx, tz, cell, trees: this.trees, vao, vbo, quads: made.quads, groups: made.groups, aabb: { minX: tx * span, maxX: (tx + 1) * span, minY: 0, maxY: made.top, minZ: tz * span, maxZ: (tz + 1) * span } });
        this.built++;
    }

    /** Draw with whatever program is bound: the voxel renderer's. Returns how many tiles and quads went out. eye: where the picture is taken from, to draw the nearest first. loaded: { x0, x1, z0, z1 }, the loaded chunks' first and last
     *  numbers; a tile past them is drawn whole, without asking for each of its 64 chunks whether its ground is there. */
    draw(frustum, hasGround, eye = null, loaded = null) {
        const gl = this.gl, missing = (key) => !hasGround(key);
        let tiles = 0, quads = 0;
        if (this._list?.built !== this.built || this._list.length !== this.tiles.size) { this._list = [...this.tiles.values()]; this._list.built = this.built; }      // a tile made or gone: another list
        for (const t of eye ? this._near.order(this._list, eye) : this._list) {
            if (frustum && !frustum.aabbVisible(t.aabb)) continue;
            const N = TILE_CHUNKS, past = loaded && (t.tx * N > loaded.x1 || t.tx * N + N - 1 < loaded.x0 || t.tz * N > loaded.z1 || t.tz * N + N - 1 < loaded.z0);
            const runs = past ? (t.quads ? [{ start: 0, count: t.quads }] : []) : drawnRuns(t.groups, missing);
            if (!runs.length) continue;
            gl.bindVertexArray(t.vao);
            for (const r of runs) { gl.drawElements(gl.TRIANGLES, r.count * 6, gl.UNSIGNED_INT, r.start * 24); quads += r.count; }
            tiles++;
        }
        gl.bindVertexArray(null);
        return { tiles, quads };
    }
}
