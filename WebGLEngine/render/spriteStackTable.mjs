// FILE: render/spriteStackTable.mjs
// VERSION: v1 -- Round K, arm E (docs/sprite-stacking.md section 13.6, registered before this file existed)
//
// A REAL SCENE FOR SPRITE STACKING: a pinball playfield with stacked bumpers and posts, drawn two ways from the SAME objects so the two can be compared. Keith's first question was whether the engine
// could use sprite stacking; until now the answer was a module, a demo page and measurements (backlog `sprite-stack-engine-scene`). This module is the scene's pure half; the page is
// sprite-stack-table.html and the gate that reads it on the rig is tools/ship/spriteStackKSRun-selfcheck.mjs.
//
//   THE MODELS     a BUMPER (a flat base cylinder r 8, a stem cylinder r 3, a sphere cap r 8, 24 units tall) and a POST (a cylinder r 3, 10 tall) as three.js groups, voxelised by the engine's own
//                  `voxelizeObject` at ONE VOXEL PER UNIT (resolution = the longest dimension in units: 24 for the bumper, 10 for the post). THE REGISTER SAID RESOLUTION 24 FOR BOTH; a post voxelised
//                  at 24 over 10 units would be drawn 2.4 times too big by the stack path against the mesh path (a stack cannot be scaled), so the post's resolution is its height. Said in the doc.
//   THE STACK PATH the two models' stacks are MERGED into one atlas (`mergeStacks`: tiles of the bumper, then of the post, both padded to one footprint) and every object draws only its own
//                  model's slices through one instanced geometry (`tableGeometry`), so the whole table is ONE draw call with the frozen `stackMaterial` of render/spriteStackThree.js.
//   THE MESH PATH  the groups' own meshes as one InstancedMesh per primitive, MeshLambertMaterial, one directional and one ambient light, under the oblique view written as a projection matrix
//                  (`obliqueMatrix`), so the silhouettes are comparable pixel for pixel. Positions, yaws and scale are the stack path's: texel = (model - bbox.min) / voxelSize.
//   THE LAYOUTS    N = 60 is the TABLE: 12 bumpers in a 4 x 3 hex-ish pattern in the upper half, 24 posts down the two side rails, 24 on two funnel lines at the bottom; any other N is the CROWD: N
//                  objects (one bumper in five, the rest posts) on a grid that fills the playfield rectangle. All yaws are 0.
//
// three and voxelizeObject are PASSED IN where needed, so the pure functions run in node and in a page. Imports render/spriteStack.mjs (not edited).
"use strict";
import { VIEWS, stackFromVoxels, depthRange } from "./spriteStack.mjs";

export const TABLE = Object.freeze({ width: 1280, height: 720, view: "V5", length: 560, depth: 300, ox: 80, oy: 60, bumpers: 12, posts: 48, objects: 60 });
export const KINDS = Object.freeze(["bumper", "post"]);
export const TABLE_FRAME = Object.freeze({ width: TABLE.width, height: TABLE.height, ox: TABLE.ox, oy: TABLE.oy });

/** The two models as three.js groups (colours as plain Lambert materials; the voxeliser reads the material colour). */
export function bumperGroup(THREE) {
    const g = new THREE.Group(), mk = (geo, c, y) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c })); m.position.set(0, y, 0); g.add(m); return m; };
    mk(new THREE.CylinderGeometry(8, 8, 3, 24), 0x808890, 1.5);
    mk(new THREE.CylinderGeometry(3, 3, 9, 16), 0xe0e0e0, 7.5);
    mk(new THREE.SphereGeometry(8, 20, 14), 0xd03030, 16);
    return g;
}
export function postGroup(THREE) {
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 10, 16), new THREE.MeshLambertMaterial({ color: 0x9a9aa0 }));
    m.position.set(0, 5, 0); g.add(m);
    return g;
}
export const groupOf = (THREE, kind) => (kind === "bumper" ? bumperGroup(THREE) : postGroup(THREE));

/** Voxel JSON shifted so its x and z dims are `dx` and `dz`, the voxels centred in them; dx, dz at least the old dims. */
export function padTo(json, dx, dz) {
    const [DX, DY, DZ] = json.dims, px = Math.floor((dx - DX) / 2), pz = Math.floor((dz - DZ) / 2);
    if (dx < DX || dz < DZ) throw new Error("padTo only grows");
    return { ...json, dims: [dx, DY, dz], voxels: json.voxels.map((v) => [v[0] + px, v[1], v[2] + pz, v[3], v[4], v[5], v[6]]), pad: [px, pz] };
}

/** Both models, voxelised at one voxel per unit, padded to a common footprint: [{ kind, group, json, voxelSize, origin, pad, stack }]. */
export function buildModels(THREE, voxelizeObject) {
    const raw = KINDS.map((kind) => {
        const group = groupOf(THREE, kind), box = new THREE.Box3().setFromObject(group), size = new THREE.Vector3(); box.getSize(size);
        const longest = Math.max(size.x, size.y, size.z), json = voxelizeObject(THREE, group, { resolution: Math.round(longest), fill: true }).toJSON();
        return { kind, group, json, voxelSize: json.voxelSize, origin: json.origin };
    });
    const FX = Math.max(...raw.map((m) => m.json.dims[0] + (m.json.dims[0] & 1))), FZ = Math.max(...raw.map((m) => m.json.dims[2] + (m.json.dims[2] & 1)));
    return raw.map((m) => { const json = padTo(m.json, FX, FZ); return { ...m, json, pad: json.pad, stack: stackFromVoxels(json) }; });
}

/** One stack-like object from several stacks of one footprint: the atlases' tiles side by side, the slices of every model with its `model` index. */
export function mergeStacks(stacks) {
    const [FX, FZ] = stacks[0].foot;
    if (!stacks.every((s) => s.foot[0] === FX && s.foot[1] === FZ)) throw new Error("mergeStacks needs one footprint");
    const tiles = stacks.reduce((a, s) => a + s.tiles, 0), cols = Math.max(1, Math.ceil(Math.sqrt(tiles))), rows = Math.max(1, Math.ceil(tiles / cols)), width = cols * FX, height = rows * FZ;
    const data = new Uint8Array(width * height * 4), slices = [], first = [];
    let base = 0;
    stacks.forEach((s, mi) => {
        first.push(slices.length);
        for (let t = 0; t < s.tiles; t++) {
            const sc = t % s.atlas.cols, sr = Math.floor(t / s.atlas.cols), dc = (base + t) % cols, dr = Math.floor((base + t) / cols);
            for (let z = 0; z < FZ; z++) data.set(s.atlas.data.subarray(((sr * FZ + z) * s.atlas.width + sc * FX) * 4, ((sr * FZ + z) * s.atlas.width + sc * FX + FX) * 4), ((dr * FZ + z) * width + dc * FX) * 4);
        }
        for (const sl of s.slices) slices.push({ y: sl.y, tile: sl.tile + base, layer: sl.layer, model: mi });
        base += s.tiles;
    });
    const ys = slices.map((s) => s.y);
    return { dims: [FX, Math.max(...stacks.map((s) => s.dims[1])), FZ], foot: [FX, FZ], tiles, slices, top: Math.max(...ys), bottom: Math.min(...ys), texels: stacks.reduce((a, s) => a + s.texels, 0),
        atlas: { width, height, cols, rows, data }, models: stacks.length, first, counts: stacks.map((s) => s.slices.length) };
}

/** The table's 60 objects, or the crowd for any other N: [{ kind, x, z, yaw: 0 }] in texel units. */
export function tableLayout() {
    const out = [], P = TABLE;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) out.push({ kind: "bumper", x: 130 + 110 * c + (r % 2 ? 55 : 0), z: 50 + 55 * r, yaw: 0 });
    for (let i = 0; i < 12; i++) { out.push({ kind: "post", x: 16, z: 30 + 22 * i, yaw: 0 }); out.push({ kind: "post", x: P.length - 16, z: 30 + 22 * i, yaw: 0 }); }
    for (let i = 0; i < 12; i++) { out.push({ kind: "post", x: 60 + (160 * i) / 11, z: 220 + (65 * i) / 11, yaw: 0 }); out.push({ kind: "post", x: P.length - 60 - (160 * i) / 11, z: 220 + (65 * i) / 11, yaw: 0 }); }
    return out;
}
export function crowdLayout(N) {
    const P = TABLE, cols = Math.max(1, Math.ceil(Math.sqrt((N * P.length) / P.depth))), rows = Math.max(1, Math.ceil(N / cols)), out = [];
    for (let i = 0; i < N; i++) out.push({ kind: i % 5 === 0 ? "bumper" : "post", x: (((i % cols) + 0.5) * P.length) / cols, z: ((Math.floor(i / cols) + 0.5) * P.depth) / rows, yaw: 0 });
    return out;
}
export const layoutOf = (N) => (N === TABLE.objects ? tableLayout() : crowdLayout(N));

/** The depth range of a scene whose objects use several models: the union of each model's own range over its objects. */
export function rangeOf(stacks, objects, view, frame) {
    let min = Infinity, max = -Infinity;
    KINDS.forEach((kind, mi) => {
        const objs = objects.filter((o) => o.kind === kind);
        if (!objs.length) return;
        const r = depthRange(stacks[mi], view, objs, frame);
        if (r.min < min) min = r.min; if (r.max > max) max = r.max;
    });
    return { min, max };
}

/**
 * Instanced geometry for the merged stack: one instance per (object, slice of that object's model). Attributes as render/spriteStackThree.js's stackGeometry has them
 * (position of a unit quad, aSlice = tile, y, world x, world z; aTurn = cos, sin of the yaw), so the frozen STACK_VERT reads it.
 */
export function tableGeometry(THREE, merged, objects, turn) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    let n = 0;
    for (const o of objects) n += merged.counts[KINDS.indexOf(o.kind)];
    const aSlice = new Float32Array(n * 4), aTurn = new Float32Array(n * 2);
    let i = 0;
    for (const o of objects) {
        const mi = KINDS.indexOf(o.kind), { c, s } = turn(o.yaw);
        for (let k = 0; k < merged.counts[mi]; k++) { const sl = merged.slices[merged.first[mi] + k]; aSlice.set([sl.tile, sl.y, o.x, o.z], i * 4); aTurn.set([c, s], i * 2); i++; }
    }
    g.setAttribute("aSlice", new THREE.InstancedBufferAttribute(aSlice, 4));
    g.setAttribute("aTurn", new THREE.InstancedBufferAttribute(aTurn, 2));
    g.instanceCount = n;
    return g;
}

/**
 * The oblique view as a projection matrix, row-major (THREE.Matrix4.set order): pixel x = k x + ox, y = k (tilt z - lift y) + oy, depth z_ndc = 1 - 2 t with t the stack shader's
 * (closeness - min) / (max - min) of `range`, w = 1. Mirrors STACK_VERT.
 */
export function obliqueMatrix(view, frame, range) {
    const { k, tilt, lift } = view, W = frame.width, H = frame.height, ox = frame.ox || 0, oy = frame.oy || 0, span = range.max - range.min;
    return [
        (2 * k) / W, 0, 0, (2 * ox) / W - 1,
        0, (2 * k * lift) / H, -(2 * k * tilt) / H, 1 - (2 * oy) / H,
        0, -(2 * tilt) / span, -(2 * lift) / span, 1 + (2 * range.min) / span,
        0, 0, 0, 1,
    ];
}
/** The same mapping applied to a texel-space point (x, y, z): [ndcX, ndcY, ndcZ], from the row-major matrix. */
export const applyMatrix = (m, p) => [0, 1, 2].map((r) => m[r * 4] * p[0] + m[r * 4 + 1] * p[1] + m[r * 4 + 2] * p[2] + m[r * 4 + 3]);

/** Intersection over union of the covered masks (alpha not 0) of two RGBA arrays of one size. */
export function maskIoU(a, b) {
    if (a.length !== b.length) throw new Error("frames differ in size");
    let inter = 0, union = 0;
    for (let i = 3; i < a.length; i += 4) { const x = a[i] !== 0, y = b[i] !== 0; if (x && y) inter++; if (x || y) union++; }
    return { inter, union, iou: union ? inter / union : 1 };
}

/** Triangles a group draws once (indexed or not), and in a scene of `objects` objects of this kind. */
export function triangleCount(group) {
    let t = 0;
    group.traverse((n) => { if (n.isMesh && n.geometry) t += n.geometry.index ? n.geometry.index.count / 3 : n.geometry.attributes.position.count / 3; });
    return t;
}

/** KE1 to KE6 from what the page and the gate read. read: { ke1: { ready, error, calls, stacks }, iou, t60: { stackMs, meshMs }, t6000: { stackMs, meshMs, stackTriangles, meshTriangles } }. */
export function tableRows(read) {
    const rows = [], has = (x) => x !== undefined && x !== null, row = (id, hard, held, text, detail) => rows.push({ id, hard, held, text, detail });
    const k = read.ke1;
    row("KE1", true, has(k) ? !!k.ready && !k.error && k.calls === 1 : null, "sprite-stack-table.html loads with no page error, sets its ready flag, and draws all its stacks in one call", has(k) ? `ready ${k.ready}, error ${k.error || "none"}, ${k.calls} call for ${k.stacks} stacks` : "not read");
    row("KE2", false, has(read.iou) ? read.iou.iou >= 0.9 : null, "N = 60 at the registered pose: the covered masks of the stack scene and the mesh scene have an intersection over union of at least 0.90", has(read.iou) ? `${read.iou.iou.toFixed(4)} (${read.iou.inter} of ${read.iou.union} pixels)` : "not read");
    const a = read.t60, b = read.t6000;
    row("KE3", false, has(a) ? a.stackMs <= a.meshMs : null, "rig, throughput clock, N = 60: the stack path's frame takes at most the mesh path's", has(a) ? `stack ${a.stackMs.toFixed(3)} ms, mesh ${a.meshMs.toFixed(3)} ms` : "not read");
    row("KE4", false, has(b) ? 2 * b.stackMs <= b.meshMs : null, "rig, N = 6000: the stack path's frame takes at most half of the mesh path's", has(b) ? `stack ${b.stackMs.toFixed(3)} ms, mesh ${b.meshMs.toFixed(3)} ms (${(b.stackMs / b.meshMs).toFixed(2)} of it)` : "not read");
    row("KE5", false, has(b) ? 4 * b.stackTriangles <= b.meshTriangles : null, "N = 6000: the stack path draws at most a quarter of the mesh path's triangles", has(b) ? `stack ${b.stackTriangles}, mesh ${b.meshTriangles}` : "not read");
    row("KE6", false, has(b) ? b.stackMs <= 16.7 : null, "rig, N = 6000: the stack path takes at most 16.7 ms", has(b) ? `${b.stackMs.toFixed(3)} ms` : "not read");
    return rows;
}

export function tableWords(rows) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r])), w = (id, yes, no) => (by[id].held === null ? "NOT READ" : by[id].held ? yes : no);
    if (by.KE1.held === false) return "THE TABLE PAGE DOES NOT LOAD AND DRAW IN ONE CALL: NOTHING ELSE OF ARM E CAN BE READ";
    return `${w("KE2", "THE STACK SCENE AND THE MESH SCENE COVER THE SAME PIXELS TO AN OVERLAP OF 0.90 OR MORE", "THE STACK SCENE AND THE MESH SCENE DO NOT COVER THE SAME PIXELS TO 0.90")}; ${w("KE4", "AT 6000 OBJECTS THE STACK PATH TAKES HALF THE MESH PATH'S TIME OR LESS", "AT 6000 OBJECTS THE STACK PATH TAKES MORE THAN HALF THE MESH PATH'S TIME")}; ${w("KE5", "AND DRAWS A QUARTER OF ITS TRIANGLES OR FEWER", "AND DRAWS MORE THAN A QUARTER OF ITS TRIANGLES")}`;
}

export { VIEWS };
