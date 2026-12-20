// FILE: render/spriteStackWorld.mjs
// VERSION: v1 -- Round P, arm C (docs/sprite-stacking.md sections 19.2 and 19.3, registered at db069770b before this file existed)
//
// THE ENGINE'S OWN WORLD AS A SPRITE-STACK SCENE. Round K put stacks on a pinball table and Round M made that scene cheaper; both used two models of two cylinders. This arm asks what the stack
// path does on a scene whose objects come from the ENGINE'S planner: world/biomeSpawns.js `biomeSpawnPlan(wx, wz, seed)` is imported here (not copied) and scanned over a 200 x 200 region of
// columns, and every object it returns becomes a stack of one of EIGHT kinds (tree_oak, tree_pine, tree_palm, tree_stump, rock, boulder, fauna_small, obelisk), each a three.js group of plain
// primitives voxelised by the existing `voxelizeObject` at one voxel per unit. Two regions at seed 1337: A (0, 0) with 2,133 objects and B (-100, -100) with 5,580. The picture a person sees is
// sprite-stack-world.html; the numbers are read by tools/ship/spriteStackPRun-selfcheck.mjs.
//
//   THE PLAN       `planRegion(plan, region, seed)` walks the columns of a region (z outer, x inner) and keeps what the planner returns: [{ kind, category, biome, wx, wz }]. `plan` is passed in so a gate can
//                  hand it a stand-in; the page and the gate pass the engine's own.
//   THE LAYOUT     a world column is COL = 1.5 texels, so a 200-column region is 300 texels (600 px at the V5 view's k = 2). An object's footprint tile CORNER (the table's convention: the stack's quad is
//                  [x, x + FX]) is at MARGIN + round(COL * (column - first + 0.5)) on both axes, so every position is a whole texel and the two paths round the same way. The frame
//                  is { 1280 x 720, ox 312, oy 66 }: the region (319 texels deep at most, 21 tall at most) lies wholly inside the window. All yaws are 0.
//   THE MODELS     the eight groups below. Every dimension is a whole number of units so the voxeliser's resolution (the longest dimension in units) gives a voxel of exactly one unit.
//   THE ROWS       PC1 to PC7 (worldRows); PC8 is a person's words and is never scored here. The sentence is worldWords.
//
// Imports render/spriteStack.mjs and render/spriteStackTable.mjs (generic parts only: padTo, mergeStacks; neither is edited) and the engine's planner. three and voxelizeObject are PASSED IN.
"use strict";
import { stackFromVoxels, depthRange } from "./spriteStack.mjs";
import { padTo, mergeStacks } from "./spriteStackTable.mjs";
import { biomeSpawnPlan } from "../world/biomeSpawns.js";

export const SEED = 1337;
export const WORLD_KINDS = Object.freeze(["tree_oak", "tree_pine", "tree_palm", "tree_stump", "rock", "boulder", "fauna_small", "obelisk"]);
export const REGIONS = Object.freeze({ A: Object.freeze({ id: "A", x0: 0, z0: 0, w: 200, h: 200 }), B: Object.freeze({ id: "B", x0: -100, z0: -100, w: 200, h: 200 }) });
export const WORLD = Object.freeze({ width: 1280, height: 720, view: "V5", col: 1.5, margin: 8, ox: 312, oy: 66 });
export const WORLD_FRAME = Object.freeze({ width: WORLD.width, height: WORLD.height, ox: WORLD.ox, oy: WORLD.oy });
/** What the planner gave at seed 1337 when the register was written (19.1): the totals and the kind counts of each region. */
export const EXPECTED = Object.freeze({
    A: Object.freeze({ total: 2133, kinds: Object.freeze({ tree_oak: 486, rock: 659, fauna_small: 365, boulder: 223, tree_palm: 150, obelisk: 107, tree_pine: 94, tree_stump: 49 }) }),
    B: Object.freeze({ total: 5580, kinds: Object.freeze({ tree_oak: 2407, tree_pine: 1522, tree_stump: 677, fauna_small: 536, boulder: 240, rock: 193, tree_palm: 2, obelisk: 3 }) }),
});
export const BOUNDS = Object.freeze({ iouMin: 0.85, depthLow: 1.0, depthHigh: 4.0, aStackMax: 2.0, tightMax: 1.0, frameMs: 16.7, alphaCovered: 1 });
/** The six timed cells of the Run gate, in the order the first pass runs them; the second pass runs them backwards. */
export const CELLS = Object.freeze(["stackA", "tightA", "meshA", "stackB", "tightB", "meshB"]);

const finite = (v) => typeof v === "number" && Number.isFinite(v);
const NR = null;
export const medianOf = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };

/** Every column of a region, z outer and x inner, asked of `plan(wx, wz, seed)`; what it returns (or null) is kept with its column. */
export function planRegion(plan, region, seed = SEED) {
    if (typeof plan !== "function") throw new Error("world: the plan must be a function");
    const out = [];
    for (let wz = region.z0; wz < region.z0 + region.h; wz++) for (let wx = region.x0; wx < region.x0 + region.w; wx++) {
        const p = plan(wx, wz, seed);
        if (p) out.push({ kind: p.kind, category: p.category, biome: p.biome, wx, wz });
    }
    return out;
}
/** The engine's own planner over a region. */
export const enginePlan = (region, seed = SEED) => planRegion(biomeSpawnPlan, region, seed);

/** Counts of the kinds in a plan, and anything that is not one of the eight kinds. */
export function countKinds(plan) {
    const kinds = {}, other = {};
    for (const k of WORLD_KINDS) kinds[k] = 0;
    for (const p of plan) { if (WORLD_KINDS.includes(p.kind)) kinds[p.kind]++; else other[p.kind] = (other[p.kind] || 0) + 1; }
    return { total: plan.length, kinds, other };
}

/** The plan as objects in texel units: [{ kind, x, z, yaw: 0, wx, wz }], x and z the footprint tile's corner, whole texels. */
export function worldObjects(plan, region) {
    return plan.map((p) => ({ kind: p.kind, x: WORLD.margin + Math.round(WORLD.col * (p.wx - region.x0 + 0.5)), z: WORLD.margin + Math.round(WORLD.col * (p.wz - region.z0 + 0.5)), yaw: 0, wx: p.wx, wz: p.wz }));
}

/* THE EIGHT MODELS: plain primitives, whole-unit dimensions, y up from 0. */
const lam = (THREE, c) => new THREE.MeshLambertMaterial({ color: c });
const part = (THREE, g, geo, c, x, y, z) => { const m = new THREE.Mesh(geo, lam(THREE, c)); m.position.set(x, y, z); g.add(m); return m; };
const MAKERS = {
    tree_oak(THREE) { const g = new THREE.Group(); part(THREE, g, new THREE.CylinderGeometry(2, 2, 8, 12), 0x6b4a2b, 0, 4, 0); part(THREE, g, new THREE.SphereGeometry(6, 18, 14), 0x3f8f3a, 0, 13, 0); return g; },
    tree_pine(THREE) {
        const g = new THREE.Group(); part(THREE, g, new THREE.CylinderGeometry(1.5, 1.5, 4, 10), 0x5a3d22, 0, 2, 0);
        part(THREE, g, new THREE.ConeGeometry(5.5, 9, 14), 0x1f6b3a, 0, 8.5, 0); part(THREE, g, new THREE.ConeGeometry(4, 8, 14), 0x23773f, 0, 14, 0); part(THREE, g, new THREE.ConeGeometry(2.5, 6, 12), 0x2b8248, 0, 18, 0);
        return g;
    },
    tree_palm(THREE) { const g = new THREE.Group(); part(THREE, g, new THREE.CylinderGeometry(1.5, 1.5, 16, 10), 0x9a7b4f, 0, 8, 0); part(THREE, g, new THREE.CylinderGeometry(6, 6, 2, 16), 0x4f9f3a, 0, 17, 0); return g; },
    tree_stump(THREE) { const g = new THREE.Group(); part(THREE, g, new THREE.CylinderGeometry(3, 3, 4, 12), 0x6b4a2b, 0, 2, 0); return g; },
    rock(THREE) { const g = new THREE.Group(); part(THREE, g, new THREE.SphereGeometry(3, 12, 10), 0x8a8a8e, 0, 3, 0); return g; },
    boulder(THREE) { const g = new THREE.Group(), geo = new THREE.SphereGeometry(5, 16, 12); geo.scale(1, 0.8, 1); part(THREE, g, geo, 0x6e6e74, 0, 4, 0); return g; },
    fauna_small(THREE) {
        const g = new THREE.Group(); part(THREE, g, new THREE.BoxGeometry(4, 1, 2), 0x70502e, 0, 0.5, 0); part(THREE, g, new THREE.BoxGeometry(6, 3, 3), 0xb08050, 0, 2.5, 0); part(THREE, g, new THREE.BoxGeometry(2, 2, 2), 0xc09060, 4, 4, 0);
        return g;
    },
    obelisk(THREE) {
        const g = new THREE.Group(), tip = new THREE.ConeGeometry(2.12, 3, 4); tip.rotateY(Math.PI / 4);
        part(THREE, g, new THREE.BoxGeometry(3, 14, 3), 0x5f6a7a, 0, 7, 0); part(THREE, g, tip, 0x8794a6, 0, 15.5, 0);
        return g;
    },
};
export const groupOf = (THREE, kind) => { if (!MAKERS[kind]) throw new Error(`world: no model for kind "${kind}"`); return MAKERS[kind](THREE); };

/** The eight models, voxelised at one voxel per unit (the resolution is the longest dimension in units) and padded to a common footprint: [{ kind, group, json, voxelSize, origin, pad, stack }]. */
export function buildWorldModels(THREE, voxelizeObject) {
    const raw = WORLD_KINDS.map((kind) => {
        const group = groupOf(THREE, kind), box = new THREE.Box3().setFromObject(group), size = new THREE.Vector3(); box.getSize(size);
        const longest = Math.max(size.x, size.y, size.z), json = voxelizeObject(THREE, group, { resolution: Math.round(longest), fill: true }).toJSON();
        return { kind, group, json, voxelSize: json.voxelSize, origin: json.origin };
    });
    const FX = Math.max(...raw.map((m) => m.json.dims[0] + (m.json.dims[0] & 1))), FZ = Math.max(...raw.map((m) => m.json.dims[2] + (m.json.dims[2] & 1)));
    return raw.map((m) => { const json = padTo(m.json, FX, FZ); return { ...m, json, pad: json.pad, stack: stackFromVoxels(json) }; });
}
export { mergeStacks };

/** The depth range of a scene of the eight kinds: the union of each kind's own range over its objects (the table's rule). */
export function worldRange(stacks, objects, view, frame) {
    let min = Infinity, max = -Infinity;
    WORLD_KINDS.forEach((kind, mi) => {
        const objs = objects.filter((o) => o.kind === kind);
        if (!objs.length) return;
        const r = depthRange(stacks[mi], view, objs, frame);
        if (r.min < min) min = r.min; if (r.max > max) max = r.max;
    });
    return { min, max };
}

/** How many (object, slice) instances a scene places: the sum over objects of their kind's slice count. */
export function placedSlices(counts, objects) {
    let n = 0;
    for (const o of objects) { const mi = WORLD_KINDS.indexOf(o.kind); if (mi < 0) throw new Error(`world: object of kind "${o.kind}"`); n += counts[mi]; }
    return n;
}

/** Instanced geometry for the merged stack of the eight kinds, the attributes the frozen STACK_VERT reads (as the table's tableGeometry has them). */
export function worldGeometry(THREE, merged, objects, turn) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const n = placedSlices(merged.counts, objects), aSlice = new Float32Array(n * 4), aTurn = new Float32Array(n * 2);
    let i = 0;
    for (const o of objects) {
        const mi = WORLD_KINDS.indexOf(o.kind), { c, s } = turn(o.yaw);
        for (let k = 0; k < merged.counts[mi]; k++) { const sl = merged.slices[merged.first[mi] + k]; aSlice.set([sl.tile, sl.y, o.x, o.z], i * 4); aTurn.set([c, s], i * 2); i++; }
    }
    g.setAttribute("aSlice", new THREE.InstancedBufferAttribute(aSlice, 4));
    g.setAttribute("aTurn", new THREE.InstancedBufferAttribute(aTurn, 2));
    g.instanceCount = n;
    return g;
}

/** Covered pixels (alpha not zero) of an RGBA frame. */
export const coveredOf = (data) => { let c = 0; for (let i = 3; i < data.length; i += 4) if (data[i] !== 0) c++; return c; };
/** The overlap of two frames' covered masks: intersection over union (1 when both are empty and 0 when one is: an empty picture is not the same picture as a full one). */
export function coveredIou(a, b) {
    if (a.length !== b.length) throw new Error("world: frames of different sizes");
    let both = 0, either = 0;
    for (let i = 3; i < a.length; i += 4) { const x = a[i] !== 0, y = b[i] !== 0; if (x && y) both++; if (x || y) either++; }
    return either === 0 ? 1 : both / either;
}

const cellMed = (cells, id) => (cells && cells[id] && Array.isArray(cells[id].blocks) && cells[id].blocks.length ? medianOf(cells[id].blocks) : NaN);
const ms = (v) => `${v.toFixed(3)} ms`;

/**
 * The rows of 19.3 for arm C over a read: { plan: { A: { total, kinds }, B: { total, kinds }, twice, filesSame }, models: [{ kind, slices, texels, fits }], sw: { A: [{ id, calls, triangles, expectTriangles }], B: [...], iou },
 * rig: { A: [...], B: [...], cells: { stackA: { blocks }, ... } } }. `held` is true, false or null (NOT READ). PC1 and PC2 are hard rows; PC8 is never scored here.
 */
export function worldRows(read) {
    const rows = [], row = (id, held, hard, text, detail) => rows.push({ id, held, hard, text, detail });
    const pl = read && read.plan, models = read && read.models, sw = read && read.sw, rig = read && read.rig, cells = rig && rig.cells;
    const same = (p, e) => p && p.total === e.total && WORLD_KINDS.every((k) => p.kinds && p.kinds[k] === e.kinds[k]);
    row("PC1", pl && pl.A && pl.B && pl.twice !== undefined && pl.filesSame !== undefined ? !!(same(pl.A, EXPECTED.A) && same(pl.B, EXPECTED.B) && pl.twice === true && pl.filesSame === true) : NR, true,
        "the world plan comes from the engine's planner imported from world/biomeSpawns.js, is deterministic (twice equal), and at seed 1337 gives 2,133 objects in region A and 5,580 in region B with the kind counts of 19.1; the world files are byte-identical",
        pl && pl.A && pl.B ? `A ${pl.A.total} and B ${pl.B.total} objects; twice equal ${pl.twice}; world files identical ${pl.filesSame}` : "not read");
    const modelsOk = models && models.length === WORLD_KINDS.length && models.every((m, i) => m.kind === WORLD_KINDS[i] && m.slices > 0 && m.texels > 0 && m.fits === true);
    const calls = (set) => set && set.length > 0 && set.every((c) => c.calls === 1 && c.triangles === c.expectTriangles);
    const swOk = sw && sw.A && sw.B ? calls(sw.A.filter((c) => c.id === "stack")) && calls(sw.B.filter((c) => c.id === "stack")) && sw.A.some((c) => c.id === "stack") && sw.B.some((c) => c.id === "stack") : null;
    const rigOk = rig && rig.A && rig.B ? calls(rig.A.filter((c) => c.id === "stack")) && calls(rig.B.filter((c) => c.id === "stack")) && rig.A.some((c) => c.id === "stack") && rig.B.some((c) => c.id === "stack") : null;
    row("PC2", models && sw && rig ? modelsOk && swOk === true && rigOk === true : NR, true,
        "the eight kinds each have a mesh group and voxelise to a non-empty stack that fits the merged atlas; the stack scene draws a region in ONE call with 2 x (placed slices) triangles, on SwiftShader and on the rig",
        models ? `${models.filter((m) => m.slices > 0 && m.texels > 0 && m.fits).length} of ${models.length} kinds ok; software launch ${swOk === null ? "not read" : swOk}; rig launch ${rigOk === null ? "not read" : rigOk}` : "not read");
    const iou = sw && finite(sw.iou) ? sw.iou : NaN;
    row("PC3", Number.isFinite(iou) ? iou >= BOUNDS.iouMin : NR, false, "SwiftShader: the covered masks of the stack frame and the mesh frame of region A overlap at an IoU of at least 0.85 (the table read 0.9246)", Number.isFinite(iou) ? `IoU ${iou.toFixed(4)}` : "not read");
    const sA = cellMed(cells, "stackA"), tA = cellMed(cells, "tightA"), mA = cellMed(cells, "meshA"), sB = cellMed(cells, "stackB"), tB = cellMed(cells, "tightB"), mB = cellMed(cells, "meshB");
    const rB = sB / mB, rA = sA / mA, rT = tB / mB;
    row("PC4", Number.isFinite(rB) ? rB >= BOUNDS.depthLow && rB <= BOUNDS.depthHigh : NR, false, "rig, region B (5,580 objects): the default stack takes between 1.0 and 4.0 times the mesh path", Number.isFinite(rB) ? `${rB.toFixed(3)} (stack ${ms(sB)}, mesh ${ms(mB)})` : "not read");
    row("PC5", Number.isFinite(rA) ? rA <= BOUNDS.aStackMax : NR, false, "rig, region A (2,133 objects): the default stack takes at most 2.0 times the mesh path", Number.isFinite(rA) ? `${rA.toFixed(3)} (stack ${ms(sA)}, mesh ${ms(mA)})` : "not read");
    row("PC6", Number.isFinite(rT) ? rT <= BOUNDS.tightMax : NR, false, "rig, region B: the tight and reversed stack takes at most 1.0 times the mesh path", Number.isFinite(rT) ? `${rT.toFixed(3)} (tight reversed ${ms(tB)}, mesh ${ms(mB)})` : "not read");
    const all = [sA, tA, mA, sB, tB, mB];
    row("PC7", all.every(Number.isFinite) ? all.every((v) => v <= BOUNDS.frameMs) : NR, false, "rig: every one of the six cells takes at most 16.7 ms", all.every(Number.isFinite) ? `slowest ${ms(Math.max(...all))}` : "not read");
    return rows;
}

/** The sentence of 19.2 for arm C (capitals), from region B's cells. */
export function worldWords(read) {
    const cells = read && read.rig && read.rig.cells, sB = cellMed(cells, "stackB"), tB = cellMed(cells, "tightB"), mB = cellMed(cells, "meshB");
    if (![sB, tB, mB].every(Number.isFinite) || !(mB > 0)) return "THE WORLD CELLS WERE NOT READ, SO NO RATIO IS NAMED";
    const n = read.plan && read.plan.B && finite(read.plan.B.total) ? read.plan.B.total : EXPECTED.B.total;
    return `AT ${n} OBJECTS THE DEFAULT STACK IS ${(sB / mB).toFixed(3)} TIMES THE MESHES AND THE TIGHT REVERSED STACK ${(tB / mB).toFixed(3)} TIMES`;
}
