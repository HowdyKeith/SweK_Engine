// WebGLEngine/render/groundCover.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** WHAT STANDS ON THE GROUND IS DRAWN ONLY WHERE THE GROUND IS DRAWN. ***
//
// Grass, moss, trees and decor are planted from the world's block DATA. The ground under them is a MESH, which a worker builds later and which goes again when the world shrinks. Anything planted on a
// chunk with no mesh was drawn standing on nothing: dark dashes hanging in a gray sky, dark because the outline pass inks every blade and there is no ground behind it to hide the lines. Measured in the
// real page, of 9,000 blades: 1,679 while the ground was still being built, and 2,158 after world.shrinkGrid(2) had dropped the ground they were planted on.
//
// The renderer knows which chunks are on screen: VoxelRenderer.hasGround(key). This file puts a plant layer in chunk order, so that one chunk's plants are one stretch of the instance buffers, and draws
// only the stretches whose ground is there. When all of it is there that is a single draw call, the same as before.
"use strict";

/** The key that world.chunks and renderer.meshes file the chunk under (x, z) by. */
export const chunkKeyAt = (x, z, size = 16) => Math.floor(x / size) + "," + Math.floor(z / size);

/**
 * Sort instances so that every chunk's are next to each other. `offsets` is x, y, z per instance.
 * order[i] is the old index of the instance that now comes i-th; each group is { key, start, count } in that new order.
 */
export function groupByChunk(offsets, size = 16) {
    const n = offsets.length / 3, chunks = new Map();
    for (let i = 0; i < n; i++) {
        const key = chunkKeyAt(offsets[i * 3], offsets[i * 3 + 2], size), list = chunks.get(key);
        if (list) list.push(i); else chunks.set(key, [i]);
    }
    const order = new Uint32Array(n), groups = [];
    let at = 0;
    for (const [key, list] of chunks) {
        groups.push({ key, start: at, count: list.length });
        for (const i of list) order[at++] = i;
    }
    return { order, groups };
}

/** `data`, which holds `width` numbers per instance, in the order groupByChunk gave. */
export function inOrder(data, order, width) {
    const out = new Float32Array(order.length * width);
    for (let i = 0; i < order.length; i++) for (let k = 0; k < width; k++) out[i * width + k] = data[order[i] * width + k];
    return out;
}

/** The stretches to draw: the groups whose ground is drawn, with neighbours joined into one. */
export function drawnRuns(groups, hasGround) {
    const runs = [];
    for (const g of groups) {
        if (!hasGround(g.key)) continue;
        const last = runs[runs.length - 1];
        if (last && last.start + last.count === g.start) last.count += g.count;
        else runs.push({ start: g.start, count: g.count });
    }
    return runs;
}

/**
 * Draw an instanced plant layer where its ground is drawn, and return how many instances that was. The layer's VAO must be bound.
 * layer: { count, groups, arrays: [{ buffer, loc, width }], from }. WebGL2 cannot start at a later instance, so a stretch further in is reached by pointing the per-instance arrays at it; `from` is where they
 * point now, and the VAO remembers it between frames. Without a hasGround everything is drawn.
 */
export function drawOverGround(gl, layer, vertices, hasGround) {
    const runs = hasGround ? drawnRuns(layer.groups, hasGround) : [{ start: 0, count: layer.count }];
    let drawn = 0;
    for (const run of runs) {
        if (run.start !== layer.from) {
            for (const a of layer.arrays) {
                gl.bindBuffer(gl.ARRAY_BUFFER, a.buffer);
                gl.vertexAttribPointer(a.loc, a.width, gl.FLOAT, false, 0, run.start * a.width * 4);
            }
            layer.from = run.start;
        }
        gl.drawArraysInstanced(gl.TRIANGLES, 0, vertices, run.count);
        drawn += run.count;
    }
    return drawn;
}

/** The entities to draw: without those that isPlanted(id) says were set on the ground and whose ground is not drawn. Anything that moves or flies stays. */
export function onDrawnGround(entities, isPlanted, hasGround, size = 16) {
    return entities.filter((e) => !isPlanted(e.id) || hasGround(chunkKeyAt(e.x, e.z, size)));
}
