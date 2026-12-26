// WebGLEngine/render/landTrees.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** TREES ON THE ENGINE'S OWN LAND, NEAR AND FAR. *** The default start had none: planting the ones the terrain demos use, 60 models that can be picked up and thrown, takes too long there, and they stop
// 70 units out. These are scenery, a few boxes each on the block grid, and stand wherever the land goes: treeAt() is a formula, like the land itself, so nothing is stored and a place looks the same on
// every visit. How many there are and of which kind comes from world/biomeSpawns.js; they stand in groves, with clearings between them.
//
// They cost no draw call past the loaded chunks, because they are part of the far ground's tiles (render/farGround.mjs), standing on the big blocks that are drawn there. On a loaded chunk the same trees stand
// on its own blocks: dig under one and it sinks with the ground, dig the ground away or build on it and the tree is gone. All of it goes through the voxel renderer's own program, so light, shadows and fog
// are the same. Nothing bumps into them. On unless Settings > World > Trees is off. Checked by render/landTrees-selfcheck.mjs.
"use strict";
import { BIOME_SPAWNS } from "../world/biomeSpawns.js";
import { biomeAt } from "../world/worleyBiomes.js";
import { VOXEL } from "../world/voxelFormat.js";
import { farHeightAt, Quads, QuadIndex, quadMesh, word, SEA } from "./farGround.mjs";

export const SPACING = 6;                           // at most one tree in a square this wide
const PLAIN = 16;                                   // the far ground's block size from which there are no trees: past 640 units the haze hides them
const HIGHLAND = Object.freeze({ treeDensity: 0.07, treeKinds: [["tree_pine", 5], ["tree_oak", 1]] });      // the default land has no climates, only plains, deserts and mountains; the table has no mountains

/** No tree grows this near the middle of the world: walkers start there (simulation/FPSShooter.js) and demos put their things there. Without it the shooter opened inside a treetop. */
export const CLEARING = 12;

/** A number from 0 to 1 for a square, always the same one. (world/biomeSpawns.js has this and the next to itself, and tools/ship/spriteStackP-selfcheck.mjs holds that file to its bytes.) */
function roll(x, z, seed, salt) {
    let h = (Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(seed, 982451653) ^ Math.imul(salt, 2246822519)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** One of [[name, weight], ...], for r from 0 to 1. */
function pick(kinds, r) {
    let left = r * kinds.reduce((sum, [, weight]) => sum + weight, 0);
    return (kinds.find(([, weight]) => (left -= weight) < 0) ?? kinds.at(-1))[0];
}

/** Smooth noise, 0 to 1, with bumps `size` units apart. */
function bumps(x, z, size, seed) {
    const u = x / size, v = z / size, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), at = (p, q) => roll(p, q, seed, 13);
    return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t;
}

/** What the climate would put in square (gx, gz): { x, z, kind, size } with x, z the column of the trunk and size 0 to 1, or null. */
export function treeAt(world, gx, gz) {
    const seed = world.biomeSeed, x = gx * SPACING + Math.floor(roll(gx, gz, seed, 11) * 5), z = gz * SPACING + Math.floor(roll(gx, gz, seed, 12) * 5); if (Math.hypot(x, z) < CLEARING) return null;
    const land = world.useWorleyBiomes ? biomeAt(x, z, seed).primary : world._biomeKind(world._biomeAt(x, z)), t = land === "mountain" ? HIGHLAND : BIOME_SPAWNS[land];
    if (!t || roll(gx, gz, seed, 14) >= t.treeDensity * 9 * (0.25 + 6 * Math.max(0, bumps(x, z, 48, seed) - 0.42 + 1.5 * t.treeDensity))) return null;      // the table counts per column, and 9 is a quarter of a square's; the more trees, the smaller the clearings
    return { x, z, kind: pick(t.treeKinds, roll(gx, gz, seed, 15)), size: roll(gx, gz, seed, 16) };
}

/** Does a tree of this kind grow on this block? */
export const growsOn = (kind, id) => id === VOXEL.GRASS || (kind === "tree_palm" ? id === VOXEL.SAND : id === VOXEL.SNOW);
const SOIL = new Set([VOXEL.GRASS, VOXEL.DIRT, VOXEL.SAND, VOXEL.SNOW]), WORN = 3;      // what one that has grown can stand on once rain has worn the land, and how far that moves the ground: 3 blocks at most, at 99% of it

const BARK = [0.42, 0.29, 0.17], PALM_BARK = [0.60, 0.47, 0.30], LEAF = Object.freeze({ tree_oak: [0.20, 0.50, 0.16], tree_pine: [0.11, 0.35, 0.19], tree_palm: [0.33, 0.62, 0.18] });
// Per kind and size: the trunk's height, then boxes [out from the trunk's column in x, the same in z, from, to]. Far off, with fewer of them.
const SHAPES = Object.freeze({
    tree_oak:  { near: [[2, [1, 1, 2, 5]], [3, [2, 1, 2, 5], [1, 2, 2, 5], [1, 1, 5, 7]], [4, [3, 2, 3, 7], [2, 3, 3, 7], [2, 2, 7, 9]]], far: [[2, [1, 1, 2, 5]], [2, [2, 2, 2, 6]], [3, [3, 3, 3, 8]]] },
    tree_pine: { near: [[1, [1, 1, 1, 4], [0, 0, 4, 6]], [2, [2, 2, 2, 5], [1, 1, 5, 8], [0, 0, 8, 10]], [2, [3, 3, 2, 5], [2, 2, 5, 8], [1, 1, 8, 11], [0, 0, 11, 13]]], far: [[1, [1, 1, 1, 5]], [2, [2, 2, 2, 6], [0, 0, 6, 10]], [2, [3, 3, 2, 7], [1, 1, 7, 12]]] },
    tree_palm: { near: [5, 6, 7].map((h) => [h, [3, 0, h - 1, h], [0, 3, h - 1, h], [1, 1, h, h + 1]]), far: [5, 6, 7].map((h) => [h, [2, 2, h - 1, h]]) },
});

/** A box from (x0, y0, z0) to (x1, y1, z1): its sides, and its top and underside where they can be seen. lo and hi are the colors of its lower and upper corners. */
function box(out, x0, y0, z0, x1, y1, z1, lo, hi, over, under) {
    out.corner(x1, y0, z1, lo); out.corner(x1, y0, z0, lo); out.corner(x1, y1, z0, hi); out.corner(x1, y1, z1, hi);
    out.corner(x0, y0, z0, lo); out.corner(x0, y0, z1, lo); out.corner(x0, y1, z1, hi); out.corner(x0, y1, z0, hi);
    out.corner(x0, y0, z1, lo); out.corner(x1, y0, z1, lo); out.corner(x1, y1, z1, hi); out.corner(x0, y1, z1, hi);
    out.corner(x1, y0, z0, lo); out.corner(x0, y0, z0, lo); out.corner(x0, y1, z0, hi); out.corner(x1, y1, z0, hi);
    if (over) { out.corner(x0, y1, z0, hi); out.corner(x0, y1, z1, hi); out.corner(x1, y1, z1, hi); out.corner(x1, y1, z0, hi); }
    if (under) { out.corner(x0, y0, z0, lo); out.corner(x1, y0, z0, lo); out.corner(x1, y0, z1, lo); out.corner(x0, y0, z1, lo); }
}

/** Put a tree of treeAt()'s on ground whose top is at y; cell is the size of the blocks of that ground. Returns the height of its top. */
export function plantOne(out, t, y, cell = 1) {
    const s = Math.min(2, Math.floor(t.size * 3)), [trunk, ...crown] = SHAPES[t.kind][cell > 4 ? "far" : "near"][s], tint = 0.86 + 0.28 * ((t.size * 3) % 1), leaf = LEAF[t.kind].map((v) => v * tint), bark = t.kind === "tree_palm" ? PALM_BARK : BARK;
    box(out, t.x, y - 1, t.z, t.x + 1, y + trunk, t.z + 1, word(bark, 0.9), word(bark, 0.45), false, false);      // from one below, so that it also reaches ground that has been smoothed
    const dark = word(leaf, 0.5), light = word(leaf, 1); let top = y;
    for (const [dx, dz, from, to] of crown) { box(out, t.x - dx, y + from, t.z - dz, t.x + 1 + dx, y + to, t.z + 1 + dz, dark, light, true, cell === 1); top = Math.max(top, y + to); }
    return top;
}

export class LandTrees {
    constructor(gl, world) { Object.assign(this, { gl, world, index: new QuadIndex(gl) }); this._quads = new Quads(); }

    /** Not on a bare floor, nor on a landscape that was loaded: what grows there is not for this file to say. */
    get _none() { return !!this.world.flat || !!this.world._heightOverride; }

    /** The trees whose trunks stand in chunk (cx, cz), each with h, the height of the ground there as the land's formula has it: out of the water, on no steep place, on ground it grows on. */
    *of(cx, cz) {
        const w = this.world, S = w.chunkSize, x0 = cx * S, z0 = cz * S, height = (x, z) => farHeightAt(w, x, z);
        for (let gz = Math.floor(z0 / SPACING); gz * SPACING < z0 + S; gz++) for (let gx = Math.floor(x0 / SPACING); gx * SPACING < x0 + S; gx++) {
            const t = treeAt(w, gx, gz); if (!t || t.x < x0 || t.x >= x0 + S || t.z < z0 || t.z >= z0 + S) continue;
            const h = height(t.x, t.z); if (h <= SEA) continue;
            const slope = Math.max(Math.abs(height(t.x + 1, t.z) - h), Math.abs(height(t.x - 1, t.z) - h), Math.abs(height(t.x, t.z + 1) - h), Math.abs(height(t.x, t.z - 1) - h));
            if (growsOn(t.kind, w.columnMaterials(t.x, t.z, h, slope).surface)) { t.h = h; yield t; }
        }
    }

    /** For a chunk of the far ground, drawn in blocks `cell` wide whose tops groundAt(x, z) gives. Returns the height of the highest tree. */
    plant(cx, cz, cell, groundAt, out) {
        if (cell >= PLAIN || this._none) return 0;
        let top = 0;
        for (const t of this.of(cx, cz)) { const y = groundAt(t.x, t.z); if (y > SEA) top = Math.max(top, plantOne(out, t, y, cell)); }
        return top;
    }

    /** The trees of a loaded chunk: { vao, vbo, quads, aabb }, or null when it has none. */
    near(chunk) {
        if (this._none) return null;
        const out = this._quads, S = chunk.size, x0 = chunk.cx * S, z0 = chunk.cz * S; let top = 0;
        for (const t of this.of(chunk.cx, chunk.cz)) {
            let y = chunk.height - 1; while (y >= 0 && !chunk.get(t.x - x0, y, t.z - z0)) y--;
            if (y >= SEA && Math.abs(y + 1 - t.h) <= WORN && SOIL.has(chunk.get(t.x - x0, y, t.z - z0))) top = Math.max(top, plantOne(out, t, y + 1));
        }
        const quads = out.count; if (!quads) return null;
        return { ...quadMesh(this.gl, out.take(), quads, this.index), quads, aabb: { minX: x0 - 3, maxX: x0 + S + 3, minY: 0, maxY: top, minZ: z0 - 3, maxZ: z0 + S + 3 } };
    }

    /** Draw the trees of the loaded chunks with whatever program is bound: the picture's or the shadow map's. */
    draw(chunks, meshes, frustum) {
        const gl = this.gl; let drawn = 0, quads = 0;
        for (const chunk of chunks) {
            const mesh = meshes.get(chunk._key); if (!(mesh?.count > 0)) continue;
            const t = mesh.trees === undefined ? (mesh.trees = this.near(chunk)) : mesh.trees;
            if (!t || (frustum && !frustum.aabbVisible(t.aabb))) continue;
            gl.bindVertexArray(t.vao); gl.drawElements(gl.TRIANGLES, t.quads * 6, gl.UNSIGNED_INT, 0); drawn++; quads += t.quads;
        }
        gl.bindVertexArray(null);
        return { chunks: drawn, quads };
    }
}
