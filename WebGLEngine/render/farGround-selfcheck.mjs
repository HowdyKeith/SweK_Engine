// WebGLEngine/render/farGround-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node render/farGround-selfcheck.mjs   (about 3 s, no browser)
//
// The ground past the loaded chunks (render/farGround.mjs), against the ground the real VoxelWorld builds. The tiles are read back as quads and laid over a grid, so a row says what is covered and which way it
// faces, not what the code meant to emit; the draw calls are read back through the index buffer they were made with. The page's own wiring is cut out of main.js and RUN.
//
// NOT HERE: how it looks (pictures were taken of the real page), and light, shadow and outline on the ground next to it, which are render/groundLight-selfcheck.mjs.
//
// ---- 2026-12-30 -- THIS GATE CRASHED, AND THE CRASH CARRIED NO NAME ---------------------------------------------
//
// The full sweep found it RED with no FAIL row: `ReferenceError: voxelFly is not defined`, thrown out of the
// `new Function` on the frame-wiring row before any check ran. main.js had gained `!(voxelFly.it?.pace?.level > 0)`
// (a headset pacing the fly draws none of the far ground, so it builds none) and the generated function was never
// given `voxelFly`. The page itself is fine: `const voxelFly` is declared at main.js:16028, the use is at 30569,
// and the frame loop runs after the module is evaluated. GREEN at the published v4953, so the guard brought it.
//
// Two things were wrong, and the second was HIDDEN BEHIND THE FIRST, because a crash runs no checks:
//   (a) the missing parameter. `{ it: null }` reproduces the old behaviour exactly -- `null?.pace` is undefined and
//       `undefined > 0` is false -- so stubbing it alone would have cleared the red and tested nothing. The pacing
//       case now asserts the new behaviour BOTH WAYS: handed the hills and building none at level 1, building them
//       again at level 0.
//   (b) `renderer.farGround = ` was counted and demanded to be exactly 1. It is now 2: the decider, and a BORROW in
//       voxelFly.land() that saves the value, nulls it for a headset that cannot keep up, and restores it in a
//       finally. Raising the count to 2 would be a signature that lets a third, bare assignment in free; the row now
//       requires exactly one assignment that is NOT part of a restored borrow.
//
// SABOTAGED 11 ways against main.js, beside an UNBROKEN control that passed; ALL 11 went red BY NAME:
//   1 guard removed entirely; 2 never blocks (level > 1); 3 always blocks (>= 0); 4 reads a different field;
//   5 negated; 6 update dropped; 7 decider no longer asks _hillsShown; 8 decider never hands them over;
//   9 a second bare assignment appears; 10 the borrow is never put back; 11 the borrow stops borrowing.
// ------------------------------------------------------------------------------------------------------------
//
// SABOTAGES (2026-12-24, 58, one change each in a copy of the tree merged with v4952; every one red, 54 by a row that names what broke and 4 by the gate stopping where the drawing or the world gave out):
//   the blocks (18): skirts missing, a side missing or facing in, tops facing down, overlapping or joined at two heights, the highest one forgotten, heights eroded, read from one corner, given ones ignored or over the top of the world,
//   the wrong color, the slope left out of it, the sea at another height, its floor drawn, in the color of water that is drawn with holes, the world's own sea or surface moved      drawing (8): over loaded chunks, only there, out of
//   view, from the wrong corner, the corner list wrong or too short, the vertex read from the wrong place, its corner light dark      keeping (13): old tiles never freed (at all, or when made again), left after a jump, past the reach
//   or past the camera, in one size, in the old size, the farthest first, all at once, none without time to spare, made again at every step, and not made again for another height or surface rule      the page (19): round a flattened
//   world or one that does not say what it is, on a stage without ground, under a sky seen from space, the fog of one with the other, from elsewhere or set only once, the switch dead, forgotten, off at first, missing in Settings, dead
//   there or left out of a shared set-up, left on, never worked on, not handed to the renderer, or drawn without looking at the view.
//   2026-12-30, the nearest first, 14 more, all red: farthest first, the loaded chunks' limits read or told wrong (4), a tile gone or made again kept in the old order, the order kept too long or for a longer list, drawn from the wrong corner, and in
//   the renderer the chunks or trees as they come, one order for every camera, the eye left out, the limits not handed on.
//   A FINDING: a corner list cut short in one place only went unnoticed, because the list is made again when more is asked for; cut short in both it is red.
"use strict";
import { mainText } from "../tools/ship/mainText.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FarGround, NearFirst, buildTile, farHeightAt, cellAt, RINGS, REACH, HAZE, SEA, TILE_CHUNKS, Quads, QuadIndex, quadMesh, word } from "./farGround.mjs";
import { voxelColor } from "./voxelrenderer.js";
import { VoxelWorld, WATER_LEVEL } from "../world/world.js";
import { buildSettingsSchema } from "../ui/settingsHub.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), read = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), MAIN = mainText();
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const quiet = async (fn) => { const { log, warn } = console; console.log = console.warn = () => {}; try { return await fn(); } finally { console.log = log; console.warn = warn; } };
const world = await quiet(() => new VoxelWorld()), S = world.chunkSize, SPAN = S * TILE_CHUNKS, SEA_COLOR = new FarGround(null, world, { colorOf: voxelColor }).seaColor;

/** Quads as { p: four corners, n: normal, c: "r,g,b", light }. Corners run round the quad, so the normal is that of 0 1 2. */
function quadsOf(data) {
    const words = new Uint32Array(data.buffer, data.byteOffset, data.length), out = [];
    for (let q = 0; q < data.length; q += 16) {
        const p = [0, 4, 8, 12].map((i) => [data[q + i], data[q + i + 1], data[q + i + 2]]), u = p[1].map((v, i) => v - p[0][i]), v = p[2].map((e, i) => e - p[0][i]), w = words[q + 3];
        out.push({ p, n: [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]].map(Math.sign), c: [w & 255, w >>> 8 & 255, w >>> 16 & 255].join(), light: w >>> 24 });
    }
    return out;
}
const box = (q) => { const x = q.p.map((c) => c[0]), y = q.p.map((c) => c[1]), z = q.p.map((c) => c[2]); return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y), z0: Math.min(...z), z1: Math.max(...z) }; };
const bytes = (c) => c.map((v) => Math.round(v * 255)).join();

console.log("farGround-selfcheck -- the ground past the loaded chunks\n");
console.log("1. *** ONE TILE IS WHOLE ***");
for (const cell of [4, 8, 16]) for (const [tx, tz] of [[0, 1], [-3, 2]]) {
    const t = buildTile(world, tx, tz, cell, voxelColor, SEA_COLOR), quads = quadsOf(t.data), n = SPAN / cell, ox = tx * SPAN, oz = tz * SPAN, tops = quads.filter((q) => q.n[1] !== 0), sides = quads.filter((q) => q.n[1] === 0);
    const high = new Float64Array(n * n).fill(-1), cover = new Uint8Array(n * n), at = (x, z) => Math.floor((z - oz) / cell) * n + Math.floor((x - ox) / cell);
    for (const q of tops) { const b = box(q); for (let z = b.z0 + cell / 2; z < b.z1; z += cell) for (let x = b.x0 + cell / 2; x < b.x1; x += cell) { cover[at(x, z)]++; high[at(x, z)] = b.y0; } }
    const flat = tops.every((q) => q.n[1] === 1 && q.p.every((c) => c[1] === q.p[0][1])), once = cover.every((v) => v === 1);
    // a side stands on the edge of one cell, looks away from it, and reaches from its top down to the neighbour's top or lower
    let wrong = 0; const down = new Map();
    for (const q of sides) { const b = box(q), dx = q.n[0], dz = q.n[2], x = (b.x0 + b.x1) / 2 - dx * cell / 2, z = (b.z0 + b.z1) / 2 - dz * cell / 2; if (Math.abs(dx) + Math.abs(dz) !== 1 || b.y1 !== high[at(x, z)] || b.y0 >= b.y1 || (dx ? b.z1 - b.z0 : b.x1 - b.x0) !== cell) { wrong++; continue; } down.set(at(x, z) + "|" + dx + "," + dz, b.y0); }
    let open = 0, skirts = 0, edges = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const h = high[j * n + i], low = down.get(j * n + i + "|" + dx + "," + dz), a = i + dx, b = j + dz, inside = a >= 0 && b >= 0 && a < n && b < n, next = inside ? high[b * n + a] : null;
        if (inside && next < h && !(low <= next)) open++;
        const cells = S / cell, edge = Math.floor(i / cells) !== Math.floor(a / cells) || Math.floor(j / cells) !== Math.floor(b / cells); if (edge) { edges++; if (low !== undefined && low <= Math.max(0, h - 3)) skirts++; }
    }
    ok(`blocks of ${String(cell).padStart(2)} at ${tx},${tz}: every spot is covered once, by a flat top that faces up`, flat && once, `${tops.length} tops, ${sides.length} sides`);
    ok("...every side stands under its own block and faces outward, and no step is left open", wrong === 0 && open === 0, `${wrong} wrong, ${open} open`);
    ok("...and a chunk's outer edge always goes at least 3 further down, so the ground beside it may be another height", skirts === edges && edges === 4 * TILE_CHUNKS * n, `${skirts} of ${edges}`);
    const where = t.groups.every((g) => { const [cx, cz] = g.key.split(",").map(Number); return quads.slice(g.start, g.start + g.count).every((q) => { const b = box(q); return b.x0 >= cx * S && b.x1 <= (cx + 1) * S && b.z0 >= cz * S && b.z1 <= (cz + 1) * S; }); });
    ok("...the quads are filed under the chunk they lie in, all of them", where && t.groups.length === TILE_CHUNKS ** 2 && t.groups.reduce((a, g) => a + g.count, 0) === t.quads && t.quads === quads.length && t.groups.every((g, i) => i === 0 || g.start === t.groups[i - 1].start + t.groups[i - 1].count));
    ok("...the highest top is the one reported", t.top === Math.max(...high));
}

console.log("\n2. *** AND IT IS THE GROUND THAT IS REALLY THERE ***");
{
    const own = (x, z) => { for (let y = world.chunkHeight - 1; y >= 0; y--) { const v = world.voxelAt(x, y, z); if (v && v !== 10 && v !== 11) return { y: y + 1, v }; } return { y: 0, v: 0 }; };
    const errs = { 4: [], 8: [], 16: [] }; let same = 0, land = 0;
    for (const cell of [4, 8, 16]) { const t = buildTile(world, 0, -1, cell, voxelColor, SEA_COLOR); for (const q of quadsOf(t.data)) { if (q.n[1] !== 1) continue; const b = box(q); for (let z = b.z0 + cell / 2; z < b.z1; z += cell) for (let x = b.x0 + cell / 2; x < b.x1; x += cell) { if (x >= 112 || z < -112) continue; const g = own(x, z), y = Math.max(SEA, g.y); errs[cell].push(Math.abs(b.y0 - y)); if (cell === 4 && g.y > SEA) { land++; if (bytes(voxelColor(g.v)) === q.c) same++; } } } }
    const share = (list, by) => list.filter((e) => e <= by).length / list.length, pc = (v) => (100 * v).toFixed(0) + "%";
    ok("!! *** blocks of 4 lie on the built ground: within 3 of it at nearly every spot ***", share(errs[4], 3) >= 0.95, `${errs[4].length} spots, within 1: ${pc(share(errs[4], 1))}, within 3: ${pc(share(errs[4], 3))}, worst ${Math.max(...errs[4])}`);
    ok("...blocks of 8 and 16, which are only drawn further out, within 6", share(errs[8], 6) >= 0.95 && share(errs[16], 6) >= 0.85, `8: ${pc(share(errs[8], 6))}, 16: ${pc(share(errs[16], 6))}`);
    ok("...in the color of the ground there, but for slopes that erosion has made steeper or gentler", same / land >= 0.75, `${same} of ${land} spots on land`);
    // one rule for the surface, used by both
    let agree = 0, seen = 0; for (let x = -40; x < 40; x += 3) for (let z = -40; z < 40; z += 3) { const h = world._heightAt(x, z), slope = Math.max(...[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => Math.abs(world._heightAt(x + a, z + b) - h))), g = own(x, z); if (g.y !== h) continue; seen++; if (world.columnMaterials(x, z, h, slope).surface === g.v) agree++; }
    ok("the world's own chunks take their surface from the same rule", seen > 300 && agree === seen, `${agree} of ${seen} columns`);
    ok("the sea is where the world's is", SEA === WATER_LEVEL && WATER_LEVEL === 8);
    const wet = buildTile({ chunkSize: S, chunkHeight: 64, _baseHeightAt: (x) => (x < 64 ? 3 : 20), columnMaterials: () => ({ surface: 1, sub: 2 }) }, 0, 0, 8, voxelColor, SEA_COLOR), tops = quadsOf(wet.data).filter((q) => q.n[1] === 1), sea = tops.filter((q) => box(q).x1 <= 64);
    ok("water is flat at that height and in its own color, and land is not", sea.length > 0 && sea.every((q) => q.p[0][1] === SEA && q.c === bytes(SEA_COLOR)) && tops.filter((q) => box(q).x0 >= 64).every((q) => q.p[0][1] === 20 && q.c === bytes(voxelColor(1))));
    const rule = /bool isWater = \((.*?)\);/.exec(read("render/voxelrenderer.js"))[1], seeThrough = new Function("vColor", "return " + rule), rgb = ([r, g, b]) => ({ r, g, b });
    ok("...and is not taken for the near kind of water, which is drawn with holes to look through", seeThrough(rgb(SEA_COLOR)) === false && seeThrough(rgb(voxelColor(10))) === true, rule);
    ok("a height that is given counts here too, and where none is given the formula does", farHeightAt({ chunkHeight: 64, _heightOverride: (x) => (x < 0 ? 30.7 : null), _baseHeightAt: () => 12 }, -5, 0) === 30 && farHeightAt({ chunkHeight: 64, _heightOverride: (x) => (x < 0 ? 30.7 : null), _baseHeightAt: () => 12 }, 5, 0) === 12);
    ok("...and none goes over the top of the world or under its floor", farHeightAt({ chunkHeight: 64, _baseHeightAt: () => 900 }, 0, 0) === 63 && farHeightAt({ chunkHeight: 64, _baseHeightAt: () => -9 }, 0, 0) === 1);
    let eroded = 0; const w = Object.create(world, { _heightAt: { value: () => { eroded++; return 0; } } }); buildTile(w, 2, 2, 16, voxelColor, SEA_COLOR); ok("it never asks for an eroded height, which costs 30 to 80 ms a tile", eroded === 0);
}

console.log("\n3. *** THE TILES ROUND THE CAMERA ***");
/** A GL that remembers what is alive and what each draw call sent, as quads read through the index buffer. */
function recorder() {
    let vao = null, array = null; const live = new Set(), sent = [], add = (o) => { live.add(o); return o; }, gl = { ARRAY_BUFFER: 1, ELEMENT_ARRAY_BUFFER: 2, FLOAT: 5, UNSIGNED_BYTE: 6, UNSIGNED_INT: 7, TRIANGLES: 4, live, sent, uploads: 0,
        createVertexArray: () => add({ vao: 1, at: {} }), createBuffer: () => add({ data: null }), deleteVertexArray: (o) => live.delete(o), deleteBuffer: (o) => live.delete(o), bindVertexArray: (v) => { vao = v; },
        bindBuffer: (t, b) => { if (t === 1) array = b; else if (vao) vao.index = b; else gl.loose = b; }, bufferData: (t, d) => { (t === 1 ? array : vao ? vao.index : gl.loose).data = d; gl.uploads++; }, enableVertexAttribArray: (l) => { vao.at[l] = { on: true }; },
        vertexAttribPointer: (l, size, type, norm, stride, offset) => { Object.assign(vao.at[l], { size, type, norm, stride, offset, buffer: array }); },
        drawElements: (_m, count, type, offset) => { const list = vao.index.data.subarray(offset / 4, offset / 4 + count), v = vao.at[0].buffer.data; if (!live.has(vao) || !live.has(vao.at[0].buffer) || type !== 7 || list.length !== count) throw new Error("bad draw"); for (let i = 0; i < count; i += 6) { const q = list[i] / 4; if ([0, 1, 2, 0, 2, 3].some((c, k) => list[i + k] !== q * 4 + c)) throw new Error("bad index"); sent.push([v[q * 16], v[q * 16 + 2], v[q * 16 + 8], v[q * 16 + 10], v[q * 16 + 1], v[q * 16 + 9]]); } } };
    return gl;
}
{
    const gl = recorder(), index = new QuadIndex(gl), quads = new Quads(), fill = (n) => { for (let i = 0; i < n * 4; i++) quads.corner(i, 1, 2, word([1, 0.5, 0], 0.2)); const count = quads.count, data = quads.take(); return { count, data, mesh: quadMesh(gl, data, count, index) }; }, right = (n) => { const l = index.buffer.data; for (let q = 0; q < n; q++) if ([0, 1, 2, 0, 2, 3].some((c, k) => l[q * 6 + k] !== q * 4 + c)) return false; return l.length >= n * 6; };
    const none = index.buffer, some = fill(3), list = index.buffer, up = gl.uploads, more = fill(9), once = gl.uploads - up, many = fill(6000);
    ok("quads are kept corner for corner, each with its color and light in one word, and the list is empty again after", some.count === 3 && some.data.length === 48 && [...new Uint8Array(some.data.buffer, 11 * 16, 16)].slice(12).join() === "255,128,0,51" && [...some.data.slice(44, 47)].join() === "11,1,2" && many.count === 6000 && many.data[23999 * 4] === 23999 && quads.count === 0);
    ok("...and all share one list of corners, made when it is first needed and again only when it is too short", none === null && once === 1 && index.buffer === list && right(6000) && [some, more, many].every((m) => m.mesh.vao.index === list && m.mesh.vao.at[0].buffer === m.mesh.vbo && m.mesh.vbo.data === m.data));
}
{
    const gl = recorder(), far = new FarGround(gl, world, { colorOf: voxelColor }), at = { x: 8, y: 40, z: 8 }, near = (t, c) => Math.max(t * SPAN - c, c - (t + 1) * SPAN, 0), dist = (t, p) => Math.hypot(near(t.tx, p.x), near(t.tz, p.z)), order = [];
    let calls = 0; while (far.update(at, 0) && calls < 900) { calls++; order.push(far.built); }
    const all = [...far.tiles.values()], wanted = []; for (let tz = -9; tz <= 9; tz++) for (let tx = -9; tx <= 9; tx++) if (dist({ tx, tz }, at) <= REACH) wanted.push(tx + "," + tz);
    ok("!! *** with no time to spare each frame still gets exactly one tile further ***", order.every((n, i) => n === i + 1) && calls + 1 === all.length, `${calls + 1} frames, ${all.length} tiles`);
    ok("then there is a tile everywhere within reach, and nowhere else", wanted.length === all.length && wanted.every((k) => far.tiles.has(k)) && REACH < 1000, `${all.length} tiles out to ${REACH}; the camera sees 1,000`);
    ok("...in small blocks near by and larger ones further out", all.every((t) => t.cell === cellAt(dist(t, at))) && [4, 8, 16].every((c) => all.some((t) => t.cell === c)) && RINGS.map((r) => cellAt(Math.min(r.to - 1, REACH))).join() === "4,8,16" && cellAt(320) === 8);
    const first = new FarGround(recorder(), world, { colorOf: voxelColor }); for (let i = 0; i < 9; i++) first.update(at, 0); const nine = [...first.tiles.values()].map((t) => dist(t, at)); ok("...the nearest first", Math.max(...nine) <= Math.min(...all.filter((t) => !first.tiles.has(t.tx + "," + t.tz)).map((t) => dist(t, at))));
    ok("the program finds position, color and corner light where it looks for them", all.every((t) => { const a = t.vao.at; return a[0].size === 3 && a[0].type === 5 && a[0].offset === 0 && a[1].size === 3 && a[1].type === 6 && a[1].norm === true && a[1].offset === 12 && a[2].size === 1 && a[2].norm === true && a[2].offset === 15 && [0, 1, 2].every((l) => a[l].stride === 16 && a[l].on && a[l].buffer === t.vbo); }) && quadsOf(all[0].vbo.data).every((q) => q.light === 255));

    const draw = (has, frustum = null) => { gl.sent.length = 0; const said = far.draw(frustum, has); return { said, quads: gl.sent.slice(), n: gl.sent.length }; }, loaded = new Set(world.chunks.keys()), total = all.reduce((a, t) => a + t.quads, 0);
    const none = draw(() => false), some = draw((k) => loaded.has(k)), id = (q) => q.join();
    ok("with no ground on screen all of it is drawn, once", none.n === total && none.said.quads === total && none.said.tiles === all.length && new Set(none.quads.map(id)).size > 0.99 * total);
    const inLoaded = all.reduce((a, t) => a + t.groups.filter((g) => loaded.has(g.key)).reduce((b, g) => b + g.count, 0), 0), over = some.quads.filter((q) => Math.abs((q[0] + q[2]) / 2) < 111 && Math.abs((q[1] + q[3]) / 2) < 111).length;
    ok("!! *** where a chunk is drawn, the far ground is not: none of it lies inside the loaded square ***", inLoaded > 0 && over === 0 && some.n === total - inLoaded, `${inLoaded} quads left out`);
    loaded.delete("3,-2"); const gap = draw((k) => loaded.has(k)), g = all.flatMap((t) => t.groups).find((q) => q.key === "3,-2");
    ok("!! *** the moment a chunk is dropped, or while it is still being built, the far ground stands in for it ***", gap.n === some.n + g.count && g.count > 0, `${g.count} quads for the chunk at 3,-2`);
    ok("a tile out of view is not drawn, and with everything on screen nothing is", draw(() => false, { aabbVisible: (b) => b.minX === 0 && b.minZ === 0 && b.maxX === SPAN && b.maxY > 8 }).said.tiles === 1 && draw(() => true).said.tiles === 0);

    // 2026-12-30 -- the nearest first, and a tile past the loaded chunks without 64 questions
    { const eye = { x: 700, z: -300 }, whole = { said: null }, asked = [], box = { x0: -8, x1: 8, z0: -8, z1: 8 }, has = (k) => { asked.push(k); return loaded.has(k); }; loaded.add("3,-2"); gl.sent.length = 0; far.draw(null, (k) => loaded.has(k)); const old = gl.sent.map(id).sort().join(";"); gl.sent.length = 0; whole.said = far.draw(null, has, eye, box); const now = gl.sent.map(id);
      ok("!! *** told which chunks are loaded it draws the very same quads, and asks only for chunks of the tiles they are in ***", now.slice().sort().join(";") === old && asked.length === 9 * 64 && whole.said.tiles > 100, `${asked.length} questions, ${all.length * 64} without`);
      const seen = [], look = { aabbVisible: (b) => { seen.push(Math.hypot(Math.max(b.minX - eye.x, eye.x - b.maxX, 0), Math.max(b.minZ - eye.z, eye.z - b.maxZ, 0))); return true; } }; far.draw(look, has, eye, box); ok("!! ...the nearest to the eye first, whatever is in front being the one that is worked out", seen.length === all.length && seen.every((v, i) => !i || v >= seen[i - 1]) && seen.at(-1) > 1500);
      far._free(far.tiles.get("-3,-3")); far.tiles.delete("-3,-3"); seen.length = 0; far.draw(look, has, eye, box); ok("...and a tile that is gone is not drawn from the old order", seen.length === all.length - 1); far._from = null; while (far.update(at, 50)); seen.length = 0; far.draw(look, has, eye, box); ok("...nor one forgotten that is new", seen.length === all.length);
      const t0 = far.tiles.get("1,1"); far._build({ tx: 1, tz: 1, key: "1,1", cell: 16 }); let drew = ""; seen.length = 0; try { far.draw(look, has, eye, box); } catch (e) { drew = e.message; } ok("!! ...and one made again in its place is the one that is drawn", drew === "" && seen.length === all.length && far._list.includes(far.tiles.get("1,1")) && !far._list.includes(t0), drew); far._free(far.tiles.get("1,1")); far.tiles.delete("1,1"); far._from = null; while (far.update(at, 50)); }
    { const N = new NearFirst((c, e) => Math.abs(c - e.x)), list = [30, 1, 12, -7], a = N.order(list, { x: 0, z: 0 }).join(), same = N.order(list, { x: 7, z: 0 }), kept = N.sorts, moved = N.order(list, { x: 31, z: 0 }).join(), other = N.order([5, 40], { x: 31, z: 0 }).join(); N.order(list, { x: 31, z: 0 }); list.push(33); ok("an order is kept for a few steps, and made again further on or for another list", a === "1,-7,12,30" && same.join() === a && kept === 1 && moved === "30,12,1,-7" && other === "40,5" && N.order(list, { x: 31, z: 0 }).join() === "30,33,12,1,-7" && N.sorts === 5 && list.join() === "30,1,12,-7,33"); }

    const alive = () => { const b = [...gl.live].filter((o) => !o.vao).length, v = [...gl.live].filter((o) => o.vao).length; return b === far.tiles.size + 1 && v === far.tiles.size; };
    const kept = new Set(far.tiles.values()), before = far.built; ok("standing still builds nothing more", far.update(at, 50) === 0 && far.built === before);
    ok("nor does a step", far.update({ x: at.x + 10, z: at.z }, 50) === 0 && far.built === before);
    const there = { x: 520, z: -260 }; while (far.update(there, 50)); const now = [...far.tiles.values()];
    ok("after moving on the tiles are the ones for the new place, each in the size for it", now.length > 150 && now.every((t) => dist(t, there) <= REACH && t.cell === cellAt(dist(t, there))) && now.some((t) => kept.has(t)), `${far.built - before} built, ${now.filter((t) => kept.has(t)).length} kept`);
    ok("...and nothing of the old ones is left on the card", alive(), `${gl.live.size} objects for ${far.tiles.size} tiles`);
    const jump = { x: 9000, z: 9000 }; while (far.update(jump, 50)); ok("...not even after a jump past all of them", alive() && [...far.tiles.values()].every((t) => dist(t, jump) <= REACH));
    while (far.update(at, 50)); const was = far.tiles.get("0,2"); let again = far.built; world._heightOverride = () => 20; far.update(at, 0); const cleared = far.tiles.size; while (far.update(at, 50));
    ok("!! *** another shape of the land, and every tile is made again ***", cleared === 1 && far.built - again === far.tiles.size && [...far.tiles.values()].every((t) => t.groups.length === 64) && quadsOf(far.tiles.get("0,2").vbo.data).filter((q) => q.n[1] === 1).every((q) => q.p[0][1] === 20) && far.tiles.get("0,2") !== was && alive());
    world._heightOverride = null; far.update(at, 0); while (far.update(at, 50)); again = far.built; world.useWorleyBiomes = !world.useWorleyBiomes; far.update(at, 0); ok("...another rule for the surface too", far.built === again + 1 && far.tiles.size === 1); world.useWorleyBiomes = !world.useWorleyBiomes;
    far.clear(); ok("clearing it frees every tile", far.tiles.size === 0 && gl.live.size === 1);
    const flat = new FarGround(recorder(), { chunkSize: S, chunkHeight: 64, _baseHeightAt: (x, z) => ((x + z) & 4 ? 40 : 10), columnMaterials: (x, z) => ({ surface: 1 + ((x ^ z) >> 2 & 1), sub: 3 }) }, { colorOf: voxelColor }); flat.update(at, 0); let threw = null; try { flat.draw(null, () => false); } catch (e) { threw = e.message; }
    ok("the roughest tile there can be still fits the shared list of corners", threw === null && [...flat.tiles.values()][0].quads > 2000, `${[...flat.tiles.values()][0].quads} quads`);
}

console.log("\n4. *** THE PAGE ***");
{
    const cut = (from, to) => { const a = MAIN.indexOf(from), b = MAIN.indexOf(to, a); return a < 0 || b < 0 ? "" : MAIN.slice(a, b + to.length); };
    const saved = {}, farGround = { enabled: true, tiles: new Map(), _todo: [], reach: REACH }, W = { flat: false, gridRadius: 7, chunkSize: 16 }, sky = { mode: 0 }, renderer = { stats: {}, fogFar: 0, fogNear: 0 }, win = {}, ticks = []; let clean = false;
    const src = cut("const _hillsShown = ", "\n") + cut("window.distantHills = {", "\n};") + "\nfarGround.enabled = window.distantHills.isOn();\n" + cut("window.autoFog = {", "\n};") + "\n" + cut("let _lastFogFar = -1;", "}, 750);");
    const shown = new Function("window", "farGround", "world", "skyRenderer", "renderer", "_stageHidesBackground", "localStorage", "HAZE", "setInterval", src + "\nreturn _hillsShown;")(win, farGround, W, sky, renderer, () => clean, { getItem: (k) => saved[k] ?? null, setItem: (k, v) => { saved[k] = v; } }, HAZE, (f, ms) => ticks.push([f, ms]));
    ok("on by default, and shown over the open world", win.distantHills.isOn() && farGround.enabled && shown());
    W.flat = true; const onFlat = shown(); W.flat = false; clean = true; const onStage = shown(); clean = false; sky.mode = 1; const inSpace = shown(); sky.mode = 0;
    ok("!! *** not round a world that was flattened, not on a stage that hides the ground, not under a sky seen from space ***", !onFlat && !onStage && !inSpace && shown());
    const flattened = await quiet(() => new VoxelWorld()), start = flattened.flat; await quiet(() => flattened.flatten()); const after = flattened.flat; await quiet(() => flattened.regenerate()); ok("...and the world says itself whether it is flat", start === false && after === true && flattened.flat === false);
    const tick = ticks[0][0], fog = () => { tick(); return [renderer.fogFar, renderer.fogNear].map((v) => +v.toFixed(3)).join(); };
    const withHills = fog(); win.distantHills.set(false); const without = fog(); W.gridRadius = 12; const wider = fog(); win.distantHills.set(true); W.gridRadius = 7;
    ok("the haze belongs to the hills while they are shown", ticks.length === 1 && +withHills.split(",")[0] === HAZE && HAZE < REACH && fog() === withHills, withHills);
    ok("...and without them the fog ends at the loaded edge, exactly as it did", without === "106.4,50.4" && wider === "182.4,86.4", without + " at 7 rings, " + wider + " at 12");
    ok("the switch is remembered", (win.distantHills.set(false), saved["voxelengine.distantHills"] === "0" && !win.distantHills.isOn() && !shown()) && (win.distantHills.set(true), saved["voxelengine.distantHills"] === "1" && win.distantHills.isOn() && shown()));
    const g = globalThis.window; globalThis.window = win; let row; try { row = (await quiet(() => buildSettingsSchema({}))).find((s) => s.id === "world")?.controls.find((c) => c.id === "distantHills"); row?.set(false); } finally { if (g === undefined) delete globalThis.window; else globalThis.window = g; }
    ok("...and stands in Settings, World, where it works the real one", row?.type === "toggle" && saved["voxelengine.distantHills"] === "0" && /Off = /.test(row.hint)); ok("...and travels with a shared set-up, as the fog's does", /"voxelengine\.distantHills",/.test(read("ui/configShare.js")));
    const calls = [], run = new Function("renderer", "_hillsShown", "farGround", "camera", "voxelFly", cut("    renderer.farGround = _hillsShown()", "farGround.update(camera.position);")); run(renderer, () => true, { update: (p) => calls.push(p.x) }, { position: { x: 5 } }, { it: null }); const given = !!renderer.farGround; run(renderer, () => false, { update: () => calls.push("no") }, { position: { x: 5 } }, { it: null });
    // 2026-12-30 -- AND THE CRASH WAS HIDING A SECOND ARRIVAL. This row counted `renderer.farGround = ` and demanded
    // exactly 1. main.js now has 2: the decider below, and a BORROW inside voxelFly.land(), which saves the value, sets
    // it null for a headset that cannot keep up, and puts it back in a finally. Raising the count to 2 would be a
    // signature -- it would let a third, bare assignment in free. The invariant is that exactly one assignment is not
    // part of a borrow, so a new borrow+restore pair stays green and a bare assignment goes red.
    const assigns = (MAIN.match(/renderer\.farGround = /g) || []).length;
    const restores = (MAIN.match(/\[renderer\.farGround, renderer\.fogNear, renderer\.fogFar\] = was/g) || []).length;
    ok("each frame hands them to the renderer and works a little further on them, or does neither", given && renderer.farGround === null && calls.join() === "5"
        && (MAIN.match(/renderer\.farGround = _hillsShown\(\) \? farGround : null/g) || []).length === 1 && assigns - restores === 1,
        `${assigns} assignment(s), ${restores} restored borrow(s)`);
    // 2026-12-30 -- THE GUARD THAT CRASHED THIS GATE, NOW ITS SUBJECT. main.js gained `!(voxelFly.it?.pace?.level > 0)`
    // (a headset that draws none of the far ground builds none), and the generated function was not given voxelFly, so
    // the extracted line threw ReferenceError before any check ran -- a crash, not a FAIL row, which is why the red
    // carried no name. Stubbing voxelFly alone would have cleared it and tested nothing: `undefined > 0` is false, so
    // `{ it: null }` reproduces the OLD behaviour exactly. The pacing case below is the new behaviour, both ways round.
    const paced = []; run(renderer, () => true, { update: (p) => paced.push(p.x) }, { position: { x: 5 } }, { it: { pace: { level: 1 } } }); const pacedGiven = !!renderer.farGround;
    run(renderer, () => true, { update: (p) => paced.push(p.x) }, { position: { x: 5 } }, { it: { pace: { level: 0 } } });
    ok("!! a headset pacing the fly is still HANDED the hills and builds none of them, and builds them again when it stops", pacedGiven && paced.join() === "5" && /!\(voxelFly\.it\?\.pace\?\.level > 0\)/.test(MAIN), `pacing update calls ${JSON.stringify(paced)}`);
    // 2026-12-30: a headset that does not keep up leaves the hills out of its own picture (voxelFly.land). That is the one other place that may touch them, and it hands them back whatever happens
    const own = MAIN.slice(MAIN.indexOf("const was = [renderer.farGround, renderer.fogNear, renderer.fogFar]")).split("\n").slice(0, 2).join("\n"), draws = (less, breaks) => { const R = { farGround: "hills", fogNear: 50, fogFar: 106, render() { seen.push(R.farGround); if (breaks) throw new Error("x"); } }, seen = [], body = own.slice(0, own.indexOf(" if (entityRenderer)"))
        .replace("cam.under = 1;", ""); try { new Function("renderer", "less", "visible", "world", "near", "cam", "viewport", body)(R, less, [], {}, () => [], { position: {} }, null); } catch (e) { if (e.message !== "x") throw e; } return [seen[0], R.farGround, R.fogNear, R.fogFar].join(); };
    ok("...and the slow headset's picture without them puts them and the haze back, even when drawing fails", draws(0) === "hills,hills,50,106" && [1, 2].every((l) => [false, true].every((b) => draws(l, b) === ",hills,50,106")) && (MAIN.match(/renderer\.farGround = /g) || []).length === 2, [draws(0), draws(1), draws(2, true)].join(" | "));
    const drawn = /this\.stats\.farGround = this\.farGround \? this\.farGround\.draw\(this\.frustumCullEnabled \? this\.frustum : null, \(key\) => this\.hasGround\(key\), eye, loaded\) : null;/, R = read("render/voxelrenderer.js"), i = R.search(drawn);
    ok("the renderer draws them itself, with its own program, before the slopes switch to another", i > 0 && i > R.indexOf("gl.useProgram(this.program);", R.indexOf("    render(chunks, camera")) && i < R.indexOf("gl.useProgram(this.slopeProgram);", i) && !/gl\.useProgram/.test(R.slice(R.indexOf("gl.useProgram(this.program);", R.indexOf("    render(chunks, camera")) + 30, i)));
    // the loaded chunks and their trees go out in that order too: the renderer's own lines, run
    const a = R.indexOf("const eye = camera.viewEye ?? cp, orders"), b = R.indexOf("for (const chunk of nearest) {", a), order = new Function("camera", "cp", "chunks", "NearFirst", R.slice(a, b) + "return nearest;"), self = {}, list = [[90, 0], [8, 8], [-40, 8], [8, 30]].map(([_cwx, _cwz]) => ({ _cwx, _cwz })), cam = {}, xs = (l) => l.map((c) => c._cwx + "," + c._cwz).join(" ");
    const one = order.call(self, cam, { x: 0, z: 0 }, list, NearFirst), eyes = order.call(self, { viewEye: { x: 90, z: 0 } }, { x: 0, z: 0 }, list, NearFirst), again = order.call(self, cam, { x: 1, z: 0 }, list, NearFirst);
    ok("!! *** the loaded chunks go out nearest first as well, in an order for each camera, and so do their trees ***", a > 0 && b > a && xs(one) === "8,8 8,30 -40,8 90,0" && xs(eyes) === "90,0 8,8 8,30 -40,8" && again === one && xs(list) === "90,0 8,8 -40,8 8,30" && order.call(self, cam, null, list, NearFirst) === list && /this\.trees\.draw\(nearest,/.test(R));
    const box = new Function("chunks", "chunkMap", /const loaded = \{ x0[\s\S]*?\n        \}\n/.exec(R)[0] + "return loaded;"); ok("...and it tells the hills from where to where chunks are loaded", JSON.stringify(box([[3, -2], [-8, 5], [0, 7]].map(([cx, cz]) => ({ cx, cz, _key: cx + "," + cz })), new Map())) === '{"x0":-8,"x1":3,"z0":-2,"z1":7}');
}
console.log(`\nfarGround-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
