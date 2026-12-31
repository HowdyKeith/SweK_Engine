// WebGLEngine/render/groundCover-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node render/groundCover-selfcheck.mjs   (about 2 s, no browser)
//
// What stands on the ground is drawn only where the ground is drawn (render/groundCover.mjs). The real VoxelWorld, Vegetation, MossPatches, RootArchLandmark, TreeSpawner, BiomeDecorPool and KitScatter run
// here on a GL that records: every instanced draw is read back through the attribute pointers it was made with, so a row says which plants reached the screen, not which ones the code meant to send.
// The page's own wiring is cut out of main.js and RUN, not matched as text, wherever it can stand alone.
//
// SABOTAGES (2026-12-23, in scratch copies, one at a time): 47, every one red -- 13 in groundCover.mjs (the key, the runs, the pointers, the order, flyers), 8 in the grass, moss and landmark (one attribute left in
// the old order, no question asked, the wrong chunk), 3 in VoxelRenderer.hasGround, 7 in who counts as planted, 2 in ChunkStreamer.tick, 14 in main.js. Two got past the first version of this file: a tuft's colour
// left in the old order (now held against the same moss planted on one huge chunk) and a thrown tree (the sabotage itself changed nothing).
"use strict";
import { mainText } from "../tools/ship/mainText.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chunkKeyAt, groupByChunk, inOrder, drawnRuns, drawOverGround, onDrawnGround } from "./groundCover.mjs";
import { Vegetation } from "./vegetation.js";
import { MossPatches } from "./mossPatches.js";
import { RootArchLandmark } from "./rootArchLandmark.js";
import { VoxelRenderer } from "./voxelrenderer.js";
import { VoxelWorld } from "../world/world.js";
import { TreeSpawner } from "../world/treeSpawner.js";
import { BiomeDecorPool } from "../world/biomeDecorPool.js";
import { ChunkStreamer } from "../world/ChunkStreamer.js";
import { makeKitScatter } from "../simulation/KitScatter.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), MAIN = mainText(path.join(ENG, "main.js"));
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const quiet = async (fn) => { const { log, warn } = console; console.log = console.warn = () => {}; try { return await fn(); } finally { console.log = log; console.warn = warn; } };

/** A GL that remembers. `draws` holds, per instanced draw, one array of values per attribute per instance, read through the pointers as they stood at that call. */
function recorder() {
    let vao = null, buffer = null; const draws = [], gl = { ARRAY_BUFFER: 1, ELEMENT_ARRAY_BUFFER: 2, FLOAT: 5126, TRIANGLES: 4, draws, single: 0,
        createVertexArray: () => ({ at: new Map() }), bindVertexArray: (v) => { vao = v; }, createBuffer: () => ({}), bindBuffer: (t, b) => { if (t === 1) buffer = b; }, bufferData: (t, d) => { if (t === 1) buffer.data = d; },
        vertexAttribPointer: (loc, width, _t, _n, stride, offset) => { vao.at.set(loc, { ...vao.at.get(loc), buffer, width, stride, offset }); }, vertexAttribDivisor: (loc, d) => { vao.at.get(loc).divisor = d; },
        drawArraysInstanced: (_m, _f, vertices, n) => { const at = [...vao.at].filter(([, a]) => a.divisor === 1), items = []; for (let i = 0; i < n; i++) items.push(Object.fromEntries(at.map(([loc, a]) => [loc, Array.from(a.buffer.data.subarray(a.offset / 4 + i * a.width, a.offset / 4 + (i + 1) * a.width))]))); draws.push({ vertices, n, items }); },
        drawElements: () => { gl.single++; }, isEnabled: () => false, getShaderParameter: () => true, getProgramParameter: () => true, createShader: () => ({}), createProgram: () => ({}), getUniformLocation: () => ({}) };
    return new Proxy(gl, { get: (t, k) => (k in t ? t[k] : () => {}) });
}
const CAMERA = { position: { x: 0, y: 46, z: 40 }, getViewProjMatrix: () => new Float32Array(16) };
const world = await quiet(() => new VoxelWorld()), S = world.chunkSize, all = [...world.chunks.keys()];
const onScreen = (set) => (key) => set.has(key);
const look = (layer, env, camera = CAMERA) => { layer.gl.draws.length = 0; layer.render(camera, 0, env); return { calls: layer.gl.draws.length, items: layer.gl.draws.flatMap((d) => d.items) }; };
const keyOf = (item) => Math.floor(item[1][0] / S) + "," + Math.floor(item[1][2] / S);

console.log("groundCover-selfcheck -- nothing that stands on the ground is drawn where the ground is not\n");
console.log("1. *** THE CHUNK ORDER ***");
{
    ok("a point's key is the key the world files its chunk under, on both sides of zero and on the edge", [[0, 0], [15.99, 3], [16, 3], [-0.01, -16], [-16.01, 40.5], [-112, 111.9]].every(([x, z]) => chunkKeyAt(x, z, S) === world.getChunk(x, z)?._key), "the real world's own chunks");
    const n = 500, offs = Array.from({ length: n * 3 }, (_, i) => ((i * 7919) % 1000) / 10 - 50), { order, groups } = groupByChunk(offs, S), sorted = inOrder(offs, order, 3), tag = inOrder(Array.from({ length: n }, (_, i) => i), order, 1);
    ok("every instance is kept, once", new Set(order).size === n && groups.reduce((a, g) => a + g.count, 0) === n, `${n} instances in ${groups.length} chunks`);
    ok("a group is one stretch, and holds its own chunk's instances and no other's", groups.every((g) => { for (let i = g.start; i < g.start + g.count; i++) if (chunkKeyAt(sorted[i * 3], sorted[i * 3 + 2], S) !== g.key) return false; return true; }));
    ok("what belongs to one instance moves together", Array.from(tag).every((old, i) => Math.abs(sorted[i * 3 + 1] - offs[old * 3 + 1]) < 1e-5));
    const g = [["a", 0, 4], ["b", 4, 2], ["c", 6, 5], ["d", 11, 1]].map(([key, start, count]) => ({ key, start, count })), runs = (s) => JSON.stringify(drawnRuns(g, (k) => s.includes(k)).map((r) => [r.start, r.count]));
    ok("neighbouring stretches are drawn as one, and a missing one splits them", runs("abcd") === "[[0,12]]" && runs("abd") === "[[0,6],[11,1]]" && runs("bc") === "[[4,7]]" && runs("") === "[]");
    ok("and the groups themselves are not changed by it", g.map((q) => q.count).join() === "4,2,5,1");
}

console.log("\n2. *** THE GRASS, ON THE REAL WORLD ***");
const R = (() => { let k = 0; return () => { k++; return (k * 0.6180339887498949) % 1; }; })(), PHI = 0.6180339887498949;
const grass = await quiet(() => new Vegetation(recorder(), world, { density: 3000 }));
{
    const random = Math.random; Math.random = R; try { look(grass, {}); } finally { Math.random = random; }
    const full = look(grass, { hasGround: onScreen(new Set(all)) });
    ok("with all of the ground drawn, every blade is, in one draw call", full.calls === 1 && full.items.length === 3000 && grass.getState().drawn === 3000, `${full.items.length} blades, ${full.calls} call`);
    ok("a caller that says nothing about the ground gets every blade, as before", look(grass, {}).items.length === 3000);
    // Math.random was golden-ratio steps, so a blade's turn and tint follow from its size: that holds only for numbers that were drawn for the same blade
    const step = (a, b) => { const d = (((b - a - PHI) % 1) + 1.5) % 1 - 0.5; return Math.abs(d) < 1e-3; };
    ok("each blade keeps its own size, turn and tint", full.items.every((b) => step((b[2][0] - 0.65) / 0.7, b[3][0] / (2 * Math.PI)) && step(b[3][0] / (2 * Math.PI), b[4][0])));

    const far = new Set(all.filter((k) => { const c = world.chunks.get(k); return Math.hypot(c.cx * S + 8, c.cz * S + 8 - 40) <= 62; })), part = look(grass, { hasGround: onScreen(far) }), expect = full.items.filter((b) => far.has(keyOf(b)));
    ok("!! *** while the far ground is still being built, no blade is drawn on it ***", part.items.length > 0 && part.items.every((b) => far.has(keyOf(b))), `${3000 - part.items.length} of 3,000 blades wait for their ground`);
    const id = (b) => JSON.stringify(b), same = (a, b) => a.length === b.length && JSON.stringify(a.map(id).sort()) === JSON.stringify(b.map(id).sort());
    ok("...and every blade that does have ground is still drawn, whole", same(part.items, expect), `${part.items.length} blades in ${part.calls} calls`);
    ok("...none of it twice", new Set(part.items.map(id)).size === part.items.length);
    ok("the same again on the next frame, when the pointers already stand further in", same(look(grass, { hasGround: onScreen(far) }).items, expect));
    ok("no ground at all: no draw call at all", look(grass, { hasGround: () => false }).calls === 0 && grass.getState().drawn === 0);
    const back = look(grass, { hasGround: onScreen(new Set(all)) });
    ok("and when the ground is back so is all the grass, in one call", back.calls === 1 && same(back.items, full.items));

    await quiet(() => world.shrinkGrid(2)); const less = look(grass, { hasGround: onScreen(new Set(world.chunks.keys())) });
    ok("!! *** the world shrinks under the grass: what stood on the dropped ground goes with it ***", less.items.length < 3000 && less.items.every((b) => world.chunks.has(keyOf(b))) && same(less.items, full.items.filter((b) => world.chunks.has(keyOf(b)))), `${3000 - less.items.length} blades would have hung in the air`);
    await quiet(() => world.growGrid(2)); ok("the world is whole again for the rows below", world.chunks.size === all.length);
}

console.log("\n3. *** MOSS AND THE LANDMARK ***");
{
    const moss = await quiet(() => new MossPatches(recorder(), world, { patches: 400, region: 100, maxSlope: 60 })), full = look(moss, { hasGround: onScreen(new Set(all)) }), keys = [...new Set(full.items.map(keyOf))], half = new Set(keys.filter((_, i) => i % 2)), part = look(moss, { hasGround: onScreen(half) });
    ok("moss: all of it with all the ground, in one call", full.calls === 1 && full.items.length === moss.getState().count && full.items.length > 50, `${full.items.length} tufts on ${keys.length} chunks`);
    ok("moss: only what has ground, and all of that", part.items.length === full.items.filter((t) => half.has(keyOf(t))).length && part.items.every((t) => half.has(keyOf(t))) && part.items.length < full.items.length && moss.getState().drawn === part.items.length, `${part.items.length} tufts`);
    // the same moss, planted from the same seed on a world with one huge chunk, is never put in another order: its tufts show what belongs together
    const spot = { ...CAMERA, position: { x: 60, y: 46, z: 60 } }, plant = async (size) => look(await quiet(() => new MossPatches(recorder(), { chunkSize: size, biomeSeed: world.biomeSeed, voxelAt: (x, y, z) => world.voxelAt(x, y, z) }, { patches: 200, region: 45, maxSlope: 60 })), {}, spot).items.map((t) => JSON.stringify(t));
    const apart = await plant(S), together = await plant(1e9);
    ok("moss: each tuft keeps its own size, turn and both colours", apart.length > 50 && apart.join() !== together.join() && [...apart].sort().join() === [...together].sort().join(), `${apart.length} tufts, in another order and otherwise the same`);
    const gl = recorder(), arch = await quiet(() => new RootArchLandmark(gl, world, {})); arch._lastTryMs = -1e9; await quiet(() => arch.render(CAMERA, 0, {})); const p = arch.getState().position, key = p && chunkKeyAt(p.x, p.z, S), before = gl.single;
    arch.render(CAMERA, 0, { hasGround: (k) => k !== key }); const without = gl.single - before; arch.render(CAMERA, 0, { hasGround: (k) => k === key });
    ok("the root arch waits for the chunk it stands on, and for no other", !!p && before === 1 && without === 0 && gl.single === before + 1, JSON.stringify(p));
}

console.log("\n4. *** WHICH GROUND IS ON SCREEN: THE RENDERER'S ANSWER ***");
{
    const has = (listed, mesh) => VoxelRenderer.prototype.hasGround.call({ _chunkMap: listed == null ? undefined : new Map(listed ? [["1,-2", {}]] : []), meshes: new Map(mesh ? [["1,-2", mesh]] : []) }, "1,-2");
    ok("a chunk with a mesh, in the list being drawn: yes", has(true, { count: 36 }) === true);
    ok("!! *** its data has loaded and its mesh is still with the worker: no ***", has(true, null) === false);
    ok("!! *** the world has dropped it and its old mesh waits for the sweep: no ***", has(false, { count: 36 }) === false);
    ok("a mesh with nothing in it: no; before the first frame: no", has(true, { count: 0 }) === false && has(null, { count: 36 }) === false);
}

console.log("\n5. *** TREES, DECOR AND PROPS ***");
{
    let next = 1; const placed = [], router = { exec: (c) => { if (c.type !== "entity:spawnMesh") return { ok: true }; placed.push({ id: next, ...c }); return { ok: true, id: next++ }; } };
    const trees = new TreeSpawner({ world, router, seed: 1337, count: 40 }); await quiet(() => trees.spawn()); const treeIds = placed.map((e) => e.id);
    const decor = new BiomeDecorPool({ router, world }); decor._workersReady = true; decor.workers = [{ terminate() {} }];
    decor._planTileOnWorker = async (_i, t) => { const p = new Float32Array(8 * 3); for (let i = 0; i < 3; i++) p.set([t.x0 + 5 + i * 9, t.z0 + 7, 0, 1, 0, 0], i * 8); return { placements: p, count: 3, kinds: ["rock"] }; };
    await quiet(() => decor.plan({ region: 200 })); const decorIds = [...decor.placedEntities];
    const kit = makeKitScatter({ router, assetLoader: { loadAsset: async () => {} }, heightAt: () => 5 }), kitIds = async (o) => { const from = next; await quiet(() => kit.scatter({ folder: "x", count: 5, append: true, ...o })); return placed.filter((e) => e.id >= from).map((e) => e.id); };
    const props = await kitIds({}), high = await kitIds({ yOffset: 30 }), fixed = await kitIds({ y: 90 });
    const flyer = router.exec({ type: "entity:spawnMesh", kind: "jet", x: -100, y: 70, z: -100 }).id;
    ok("planted: the trees, the decor and the props put on the ground", treeIds.length > 10 && treeIds.every((i) => trees.isPlanted(i)) && decorIds.length > 20 && decorIds.every((i) => decor.isPlanted(i)) && props.length === 5 && props.every((i) => kit.isPlanted(i)), `${treeIds.length} trees, ${decorIds.length} decor, ${props.length} props`);
    ok("not planted: props given a height or an offset, and what nobody planted", [...high, ...fixed].length === 10 && [...high, ...fixed, flyer].every((i) => !kit.isPlanted(i) && !trees.isPlanted(i) && !decor.isPlanted(i)));

    // the page's own filter, run as it stands in main.js
    const cut = (from, to) => { const a = MAIN.indexOf(from), b = MAIN.indexOf(to, a); return a < 0 || b < 0 ? null : MAIN.slice(a, b + to.length); };
    const src = cut("const _hasGround = ", "world.chunkSize);"), near = new Set(all.filter((k) => k.split(",").every((v) => Math.abs(+v) <= 1))); let hidden = false;
    const overGround = src && new Function("renderer", "treeSpawner", "window", "_stageHidesBackground", "onDrawnGround", "world", src + "\nreturn _overGround;")({ hasGround: onScreen(near) }, trees, { biomeDecorPool: decor, kitScatter: kit }, () => hidden, onDrawnGround, world);
    const out = overGround?.(placed) || [], kept = new Set(out.map((e) => e.id)), planted = new Set([...treeIds, ...decorIds, ...props]);
    ok("!! *** main.js: no tree, decor or prop is drawn where its ground is not ***", out.length > 0 && out.every((e) => !planted.has(e.id) || near.has(chunkKeyAt(e.x, e.z, S))), `${placed.length - out.length} of ${placed.length} left out`);
    ok("...every one that has ground is", placed.filter((e) => planted.has(e.id) && near.has(chunkKeyAt(e.x, e.z, S))).every((e) => kept.has(e.id)));
    ok("...and nothing in the air is ever left out", [...high, ...fixed, flyer].every((i) => kept.has(i)));
    hidden = true; ok("on a stage that hides the ground on purpose everything stays", overGround?.(placed).length === placed.length); hidden = false;
    const one = placed.find((e) => e.id === treeIds[0]); await quiet(() => trees.findAndConsumeNearest(one.x, one.z, 0.5)); ok("a tree that is picked up to be thrown is no longer planted", !trees.isPlanted(one.id));
    const had = decorIds[0]; decor.clear(); kit.clear(); ok("clearing the decor or the props forgets them", !decor.isPlanted(had) && !kit.isPlanted(props[0]) && kit.count === 0);

    ok("main.js asks at every place that draws: both views' grass, moss and landmark, both views' entities, and the shadows",
        ["vegetation", "mossPatches", "rootArchLandmark"].every((n) => { const calls = MAIN.split(`${n}.render(camera, t / 1000, {`).slice(1); return calls.length === 2 && calls.every((c) => /^\s*hasGround: _hasGround,/.test(c)); }) &&
        (MAIN.match(/const allEntities = _overGround\(_filterStageEntities\(renderBridge\.getVisibleEntities\(\)\)\);/g) || []).length === 2 && /const allEntities = _overGround\(renderBridge\.getVisibleEntities\(\)\);\s*const meshShadowCasters/.test(MAIN));

    console.log("\n6. *** THE GROUND FURTHER OUT ***");
    const stageSrc = cut("window._stage = {", "\n};"), W = { _demoIsolation: "exclusive" }, streamer = { on: false, setEnabled(v) { this.on = !!v; } }, saved = {}, stage = stageSrc && new Function("window", "router", "camera", "chunkStreamer", "localStorage", stageSrc + "\nreturn window._stage;")(W, router, { pitch: 0, yaw: 0, position: { x: 0, y: 9, z: 0 } }, streamer, { getItem: (k) => saved[k] ?? null });
    stage?.enter({ floor: true }); const inside = [W._demoIsolation, streamer.on].join(); stage?.leave(); const outside = [W._demoIsolation, streamer.on].join();
    ok("!! *** leaving the stage puts the ground back to following the camera ***", outside === "active,true", `inside: ${inside}; after leaving: ${outside}`);
    ok("...entering it does not start it: the ground is hidden in there", inside === "exclusive,false");
    streamer.on = false; W._demoIsolation = "clean"; stage?.leave(); ok("...and leaving when not on it changes nothing", W._demoIsolation === "clean" && streamer.on === false);
    W._demoIsolation = "exclusive"; saved["voxelengine.streamer.disabled"] = "1"; stage?.leave(); ok("...nor does it start it for somebody who has switched it off for good", W._demoIsolation === "active" && streamer.on === false);
    const cam = { position: { x: 8, y: 30, z: 8 } }, walk = await quiet(() => new VoxelWorld()), follow = new ChunkStreamer({ world: walk, camera: cam }), step = (shown) => quiet(() => { for (let i = 0; i < 400; i++) follow.tick(shown); }), around = () => { let n = 0; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (walk.getChunk(cam.position.x + x * S, cam.position.z + z * S)) n++; return n; };
    follow.setEnabled(true); await step(true); cam.position.x = 408; await step(false); const hiddenThere = around(); await step(true); const shownThere = around();
    ok("!! *** the ground follows the camera only while it is shown: a stage that hides it loads none ***", hiddenThere === 0 && shownThere === 49, `400 units away, of the 49 chunks nearest the camera: ${hiddenThere} while hidden, ${shownThere} once shown`);
    await quiet(() => { walk.regenerate(); }); await step(false); await step(true);
    ok("...and when it is shown again it looks around the camera afresh, though the camera has not moved", around() === 49, `${around()} of 49 after the world was made anew`);
    ok("main.js tells it whether the ground is shown", /^    chunkStreamer\.tick\(!_stageHidesBackground\(\)\);$/m.test(MAIN) && (MAIN.match(/chunkStreamer\.tick\(/g) || []).length === 1);
    const drawSrc = cut("window.drawDistance = {", "\n};"), pick = async (r) => { const w = await quiet(() => new VoxelWorld()), win = {}; new Function("window", "world", "let _lastFogFar = 0;\n" + drawSrc)(win, w); await quiet(() => win.drawDistance.set(r)); return { radius: w.gridRadius, rings: Math.max(...[...w.chunks.keys()].flatMap((k) => k.split(",").map((v) => Math.abs(+v)))) }; };
    const eight = drawSrc && await pick(8), six = drawSrc && await pick(6);
    ok("!! *** a draw distance of 8 loads 8 rings of ground ***", eight?.radius === 8 && eight.rings === 8, `picked 8: ${JSON.stringify(eight)}; it was 15 rings, 961 chunks instead of 289`);
    ok("...and a smaller one loads nothing more", six?.radius === 6 && six.rings === 7, `picked 6 from 7: ${JSON.stringify(six)}`);
    ok("the prop scatter is given the router itself, not a window.router that is only set 15,000 lines later", MAIN.indexOf("makeKitScatter({ router, assetLoader") > MAIN.indexOf("const router = new CommandRouter(") && MAIN.indexOf("const router = new CommandRouter(") > 0);
}
console.log(`\ngroundCover-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
