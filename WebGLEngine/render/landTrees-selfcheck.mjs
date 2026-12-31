// WebGLEngine/render/landTrees-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node render/landTrees-selfcheck.mjs   (about 10 s, one headless browser for the last part)
//
// *** A TREE STANDS ON THE GROUND YOU SEE. *** Near by that is a block of a loaded chunk, further out a big block of the far ground at a height of its own, and a tree planted by the formula alone would float over the one or be buried in
// the other. Checked on the land the engine builds, the default one and the one with climates, by looking at the quads that come out: under every trunk there is ground, of a kind that trees grow on, at the height the trunk starts from.
//
// Then the real renderer: the trees are in the picture and in the shadow map, go when the ground under them is dug away, leave nothing behind on the card, and with the switch off nothing is drawn or built differently.
//
// NOT HERE: a real graphics card (software drawing), and how they look (pictures were taken of the real page).
//
// SABOTAGES (2026-12-24, 32, one change each in a copy of the tree; every one red by a row that names what broke): where they stand (another kind on every visit, trunks that touch, no groves, a thin forest, a tree in two chunks, in the haze,
//   in the water, on steep places, on a bare floor, on a loaded landscape); what they stand on (the formula's height in place of the block's, far and near, blocks under water, a trunk that starts on top, any block, any height, no worn soil);
//   their shape (a side inside out, no underside, a far pine half as tall, leaves that glow, a box too small); the renderer (kept when their chunk changes or goes, no shadows, not drawn near by, not planted further out, not planted when
//   switched on, the hills gone meanwhile) and the switch (on by default, near trees kept when it goes off, not shared). Two went by at first, a lawn on a roof and a bare floor at the height of the land, and have rows now.
// AND (2026-12-27, for trunks that go on inside the leaves and leaves that are left out for the eye; 10, every one red): the trunk ends under the leaves, goes on there far out too, or sticks out at the top; no leaves are left out, only the
//   nearest box of a crown, or those a block and a half off; the renderer gives no eye, or the camera one that is elsewhere; no trunks from the start, and trunks that stay when the trees are switched off. The start went by at first.
"use strict";
import { mainText } from "../tools/ship/mainText.mjs";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "../tools/ship/playwrightResolve.mjs";
import { VoxelWorld } from "../world/world.js";
import { VOXEL } from "../world/voxelFormat.js";
import { biomeAt } from "../world/worleyBiomes.js";
import { PALETTE } from "../world/chunkMesherCore.js";
import { buildTile, farHeightAt, Quads, SEA, TILE_CHUNKS } from "./farGround.mjs";
import { LandTrees, treeAt, growsOn, plantOne, SPACING, CLEARING } from "./landTrees.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("landTrees-selfcheck -- trees on the land, near and far\n");
const say = console.log, quiet = (f) => { console.log = () => {}; try { return f(); } finally { console.log = say; } };
const land = quiet(() => new VoxelWorld()); globalThis.window = { __swekBiomes: true }; const climates = quiet(() => new VoxelWorld()); delete globalThis.window;      // before it is made: a world wears its first tiles down on the spot
const S = land.chunkSize, SPAN = S * TILE_CHUNKS, colorOf = (id) => PALETTE[id], BLUE = [0.225, 0.44, 0.69];

/** Quads as { c: four corners, n: the way it faces, rgb, light: of each corner }. */
const quadsOf = (data) => { const bytes = new Uint8Array(data.buffer, data.byteOffset), out = []; for (let i = 0; i < data.length; i += 16) {
    const c = [0, 4, 8, 12].map((k) => [data[i + k], data[i + k + 1], data[i + k + 2]]), a = c[1].map((v, k) => v - c[0][k]), b = c[2].map((v, k) => v - c[0][k]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n), at = (k) => (i + 4 * k + 3) * 4;
    out.push({ c, n: n.map((v) => v / l), rgb: [...bytes.slice(at(0), at(0) + 3)], light: [0, 1, 2, 3].map((k) => bytes[at(k) + 3] / 255) }); } return out; };
const min = (q, k) => Math.min(...q.c.map((p) => p[k])), max = (q, k) => Math.max(...q.c.map((p) => p[k]));
/** The trees in a list of quads: a trunk is brown, and what follows it until the next trunk is its crown. */
const treesOf = (quads) => { const out = []; for (const q of quads) { const bark = q.rgb[0] > q.rgb[1], last = out.at(-1); if (bark && (!last || last.crown.length)) out.push({ x: min(q, 0), z: min(q, 2), trunk: [], crown: [] }); const t = out.at(-1); (bark ? t.trunk : t.crown).push(q); if (bark) { t.x = Math.min(t.x, min(q, 0)); t.z = Math.min(t.z, min(q, 2)); } } return out.map((t) => ({ ...t, foot: Math.min(...t.trunk.map((q) => min(q, 1))), top: Math.max(...t.crown.map((q) => max(q, 1))) })); };

console.log("1. *** WHERE THEY STAND ***");
{ const trees = new LandTrees(null, land), all = []; for (let cz = -20; cz < 20; cz++) for (let cx = -20; cx < 20; cx++) all.push(...trees.of(cx, cz)); const ids = new Set(all.map((t) => t.x + "," + t.z)); let squares = 0, near = 99;
  for (let gz = Math.floor(-320 / SPACING); gz < 320 / SPACING; gz++) for (let gx = Math.floor(-320 / SPACING); gx < 320 / SPACING; gx++) { const t = treeAt(land, gx, gz); if (t && ids.has(t.x + "," + t.z)) squares++; }
  const by = new Map(all.map((t) => [Math.floor(t.x / SPACING) + "," + Math.floor(t.z / SPACING), t])); for (const [k, t] of by) { const [i, j] = k.split(",").map(Number); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const o = by.get((i + a) + "," + (j + b)); if (o && o !== t) near = Math.min(near, Math.max(Math.abs(o.x - t.x), Math.abs(o.z - t.z))); } }
  {   // over many seeds: one land may have none there by luck
      const close = (r0, r1) => { let k = 0; for (let seed = 1; seed <= 200; seed++) { const w = Object.create(land, { biomeSeed: { value: seed } }); for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const t = treeAt(w, a, b), d = t && Math.hypot(t.x, t.z); if (t && d >= r0 && d < r1) k++; } } return k; };
      ok("!! the middle of the world, where walkers start, is a clearing, and only that", CLEARING >= 10 && close(0, CLEARING) === 0 && close(CLEARING, CLEARING + 10) > 20, `${close(0, CLEARING)} trees within ${CLEARING} blocks over 200 lands, ${close(CLEARING, CLEARING + 10)} in the 10 past them`);
  }
  ok("!! *** chunk by chunk every tree comes once, and they are the same trees on every visit ***", all.length === ids.size && squares === all.length && all.every((t) => { const u = treeAt(land, Math.floor(t.x / SPACING), Math.floor(t.z / SPACING)); return u.kind === t.kind && u.size === t.size; }) , `${all.length} in 640 x 640`);
  ok("no two trunks touch", near >= 2, `${near} apart at least`);
  const h = (x, z) => farHeightAt(land, x, z), steep = (t) => Math.max(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => Math.abs(h(t.x + a, t.z + b) - h(t.x, t.z)))); ok("none in the water, on a bare peak or on a steep place", all.every((t) => h(t.x, t.z) > SEA && growsOn(t.kind, land.columnMaterials(t.x, t.z, h(t.x, t.z), steep(t)).surface)));
  const count = new Map(); for (const t of all) if (land._biomeKind(land._biomeAt(t.x, t.z)) === "plains") { const k = Math.floor(t.x / 32) + "," + Math.floor(t.z / 32); count.set(k, (count.get(k) ?? 0) + 1); } const inAll = []; for (let j = -10; j < 10; j++) for (let i = -10; i < 10; i++) if ([4, 28].every((a) => [4, 28].every((b) => land._biomeKind(land._biomeAt(i * 32 + a, j * 32 + b)) === "plains"))) inAll.push(count.get(i + "," + j) ?? 0);
  const mean = inAll.reduce((a, b) => a + b, 0) / inAll.length, spread = inAll.reduce((a, b) => a + (b - mean) ** 2, 0) / inAll.length; ok("on grassland they stand in groves, not evenly", inAll.length > 40 && spread > 2 * mean, `${inAll.length} fields of 32 x 32: ${mean.toFixed(1)} trees on average, up to ${Math.max(...inAll)}, ${inAll.filter((n) => !n).length} with none`); }
{ const trees = new LandTrees(null, climates), n = {}, area = {}; for (let cz = -45; cz < 45; cz++) for (let cx = -45; cx < 45; cx++) { const k = biomeAt(cx * S + 8, cz * S + 8, climates.biomeSeed).primary; area[k] = (area[k] ?? 0) + S * S; for (const t of trees.of(cx, cz)) { const l = biomeAt(t.x, t.z, climates.biomeSeed).primary; (n[l] ??= {})[t.kind] = (n[l][t.kind] ?? 0) + 1; } }
  const per = (k) => area[k] / Object.values(n[k] ?? {}).reduce((a, b) => a + b, 0), list = ["jungle", "forest", "taiga", "plains", "desert", "tundra"];
  ok("!! *** a forest is a forest, and a desert has a palm here and there ***", ["forest", "jungle", "taiga"].every((k) => per(k) < 90) && per("plains") > 130 && per("desert") > 300 && per("tundra") > 300, list.map((k) => `${k}: one on ${per(k).toFixed(0)} blocks`).join(", "));
  ok("...each with the trees that belong there", Object.keys(n.desert).join() === "tree_palm" && !n.taiga.tree_palm && n.taiga.tree_pine > 2 * n.taiga.tree_oak && n.jungle.tree_palm > n.jungle.tree_oak && !n.plains.tree_palm && Object.keys(n.tundra).join() === "tree_pine"); }

console.log("\n2. *** ON THE GROUND THAT IS DRAWN ***");
const farOf = (world, tx, tz, cell) => { const bare = buildTile(world, tx, tz, cell, colorOf, BLUE), full = buildTile(world, tx, tz, cell, colorOf, BLUE, new LandTrees(null, world)), a = quadsOf(bare.data), b = quadsOf(full.data), trees = []; let same = bare.groups.length === full.groups.length;
    bare.groups.forEach((g, i) => { const f = full.groups[i]; if (f.key !== g.key || f.count < g.count) same = false; for (let k = 0; k < g.count && same; k++) if (JSON.stringify(a[g.start + k]) !== JSON.stringify(b[f.start + k])) same = false; trees.push(...treesOf(b.slice(f.start + g.count, f.start + f.count)).map((t) => ({ ...t, key: f.key }))); });
    const groundAt = (x, z) => a.find((q) => q.n[1] === 1 && min(q, 0) <= x && max(q, 0) >= x && min(q, 2) <= z && max(q, 2) >= z)?.c[0][1]; return { bare, full, same, trees, groundAt }; };
for (const [name, world, tiles] of [["the default land", land, [[0, 0], [-2, 1], [3, -2]]], ["the land with climates", climates, [[0, 0], [2, 2], [-3, 1]]]]) for (const cell of [4, 8]) {
    const t = tiles.map(([x, z]) => farOf(world, x, z, cell)), all = t.flatMap((f) => f.trees.map((q) => ({ ...q, ground: f.groundAt(q.x + 0.5, q.z + 0.5) })));
    ok(`!! *** ${name}, in blocks ${cell} wide: every trunk starts in the ground that is drawn under it, above the water ***`, all.length > 60 && all.every((q) => q.foot === q.ground - 1 && q.ground > SEA), `${all.length} trees on ${tiles.length} tiles; ${all.filter((q) => q.foot !== q.ground - 1).length} not`);
    ok("...they stand in the chunk they are filed under, and the ground is the same as without them", t.every((f) => f.same) && all.every((q) => q.key === Math.floor(q.x / S) + "," + Math.floor(q.z / S)) && t.every((f) => f.full.top >= Math.max(...f.trees.map((q) => q.top))));
}
{ const a = buildTile(land, 1, 1, 16, colorOf, BLUE), b = buildTile(land, 1, 1, 16, colorOf, BLUE, new LandTrees(null, land)); ok("in the haze past 640 units there are none", a.quads === b.quads && a.data.every((v, i) => Object.is(v, b.data[i]))); }

/** What near() puts on the card for a chunk, as trees. */
const recorder = () => { const gl = { data: null, bufferData: (t, d) => { if (d instanceof Float32Array) gl.data = d; } }; return new Proxy(gl, { get: (o, k) => (k in o ? o[k] : /^create/.test(k) ? () => ({}) : () => {}) }); };
const nearOf = (world, chunk) => { const gl = recorder(), m = new LandTrees(gl, world).near(chunk); return m ? { ...m, trees: treesOf(quadsOf(gl.data)) } : { trees: [], quads: 0 }; };
for (const [name, world] of [["the default land", land], ["the land with climates", climates]]) {
    const near = [], far = []; let bad = 0, box = 0; for (let cz = 0; cz < 8; cz++) for (let cx = 0; cx < 8; cx++) { const chunk = quiet(() => world.generateChunk(cx, cz)), m = nearOf(world, chunk); near.push(...m.trees);
        for (const t of m.trees) { const id = chunk.get(t.x - cx * S, t.foot, t.z - cz * S), over = chunk.get(t.x - cx * S, t.foot + 1, t.z - cz * S); if (over !== 0 || ![VOXEL.GRASS, VOXEL.SNOW, VOXEL.SAND, VOXEL.DIRT].includes(id) || t.foot < SEA) bad++; for (const q of [...t.trunk, ...t.crown]) if (min(q, 0) < m.aabb.minX || max(q, 0) > m.aabb.maxX || min(q, 2) < m.aabb.minZ || max(q, 2) > m.aabb.maxZ || max(q, 1) > m.aabb.maxY) box++; } }
    far.push(...farOf(world, 0, 0, 4).trees); const at = (l) => new Set(l.map((t) => t.x + "," + t.z)), a = at(near), b = at(far), both = [...a].filter((k) => b.has(k)).length;
    ok(`!! *** ${name}, on real blocks: every trunk stands on soil, sand or snow, with nothing on it ***`, near.length > 30 && bad === 0, `${near.length} trees in 64 chunks`);
    ok("!! *** they are the trees you saw from afar: hardly one is gone when you get there, and none is new ***", both === a.size && both > 0.93 * b.size, `${a.size} near, ${b.size} far, ${both} in both`); ok("...and lie in the box that decides whether they are in view", box === 0);
}
{ let c, m, t; for (let i = 0; !t && i < 64; i++) { c = quiet(() => land.generateChunk(i % 8, (i / 8) | 0)); m = nearOf(land, c); const as = new Map([...new LandTrees(null, land).of(c.cx, c.cz)].map((q) => [q.x + "," + q.z, q.h])); t = m.trees.find((q) => q.foot > SEA && [VOXEL.GRASS, VOXEL.DIRT, VOXEL.SAND, VOXEL.SNOW].includes(c.get(q.x - c.cx * S, q.foot - 1, q.z - c.cz * S)) && q.foot + 1 === as.get(q.x + "," + q.z)); }   /* one with soil under its soil too: on stone, or in water, it is gone and does not sink */ const lx = t.x - c.cx * S, lz = t.z - c.cz * S, id = c.get(lx, t.foot, lz), foot = () => nearOf(land, c).trees.find((q) => q.x === t.x && q.z === t.z)?.foot, was = Array.from({ length: 9 }, (_, i) => c.get(lx, t.foot - i, lz));
  c.set(lx, t.foot, lz, VOXEL.AIR); const one = foot(); for (let i = 1; i < 9; i++) c.set(lx, t.foot - i, lz, VOXEL.AIR); const pit = foot(); was.forEach((v, i) => c.set(lx, t.foot - i, lz, v)); const back = foot(); c.set(lx, t.foot + 1, lz, VOXEL.STONE); const built = foot(); c.set(lx, t.foot + 1, lz, VOXEL.AIR); c.set(lx, t.foot + 6, lz, VOXEL.GRASS); const roof = foot(); c.set(lx, t.foot + 6, lz, VOXEL.AIR);
  ok("!! *** dig under a tree and it sinks with the ground; dig the ground away, build on it or put a lawn over it, and it is gone; the others stay ***", one === t.foot - 1 && pit === undefined && back === t.foot && built === undefined && roof === undefined && nearOf(land, c).trees.length === m.trees.length, `from ${t.foot}: ${one}, ${pit}, ${back}, ${built}, ${roof}`); }
{ const flat = quiet(() => { const w = new VoxelWorld(); w.flatten({ floorY: 22, floorVoxel: VOXEL.GRASS }); return w; }), loaded = quiet(() => new VoxelWorld()); loaded._heightOverride = () => 20; const chunks = [...flat.chunks.values()], on = (w) => chunks.filter((c) => new LandTrees(recorder(), w).near(c)).length, notFlat = Object.create(flat, { flat: { value: false } });
  ok("a bare floor and a landscape from a height map stay as they are", on(flat) === 0 && on(notFlat) > 5 && new LandTrees(null, loaded).plant(0, 0, 4, () => 20, new Quads()) === 0 && new LandTrees(recorder(), loaded).near(quiet(() => loaded.generateChunk(0, 0))) === null); }

console.log("\n3. *** THEIR SHAPE ***");
for (const kind of ["tree_oak", "tree_pine", "tree_palm"]) { const rows = []; for (const size of [0, 0.4, 0.99]) for (const cell of [1, 4, 8]) { const out = new Quads(), top = plantOne(out, { x: 5, z: 9, kind, size }, 20, cell), quads = quadsOf(out.take()), [t] = treesOf(quads), mid = [5.5, 9.5], c = (q, k) => (min(q, k) + max(q, k)) / 2, side = quads.filter((q) => q.n[1] === 0);
    rows.push({ cell, size, n: quads.length, top, wide: Math.max(...t.crown.map((q) => max(q, 0))) - Math.min(...t.crown.map((q) => min(q, 0))), good: quads.every((q) => Math.max(...q.n.map(Math.abs)) === 1 && Math.max(...q.rgb) < 0.8 * 255) && side.every((q) => q.n[0] * (c(q, 0) - mid[0]) + q.n[2] * (c(q, 2) - mid[1]) > 0) && t.trunk.length === (cell === 1 ? 8 : 4) && t.foot === 19 && t.trunk.every((q) => q.n[1] === 0) && (cell !== 1 || Math.max(...t.trunk.map((q) => max(q, 1))) === Math.max(...t.crown.filter((q) => max(q, 0) - min(q, 0) > 1 && max(q, 2) - min(q, 2) > 1).map((q) => max(q, 1)))) && Math.max(...t.trunk.map((q) => max(q, 1))) >= Math.min(...t.crown.map((q) => min(q, 1))) && t.top === top && quads.some((q) => q.n[1] === 1) && quads.some((q) => q.n[1] === -1) === (cell === 1) }); }
  ok(`${kind.slice(5)}: every face looks outward, none glows, the trunk goes on up inside the leaves, and only near by have they an underside`, rows.every((r) => r.good), `${rows.filter((r) => r.cell === 1).map((r) => `${r.top - 20} tall and ${r.wide} wide`).join(", ")}; ${rows.map((r) => r.n).join("/")} quads`);
  ok("...a larger one is taller, and from afar it keeps its height to within 2 blocks", [1, 4, 8].every((cell) => { const h = rows.filter((r) => r.cell === cell).map((r) => r.top); return h[0] < h[1] && h[1] < h[2]; }) && [0, 0.4, 0.99].every((s) => { const h = rows.filter((r) => r.size === s).map((r) => r.top); return Math.max(...h) - Math.min(...h) <= 2; }) && rows.filter((r) => r.cell === 8).every((r) => r.n <= 14)); }
ok("they grow on grass, pines on snow too and palms on sand, and on nothing else", [VOXEL.GRASS, VOXEL.SNOW, VOXEL.SAND, VOXEL.STONE, VOXEL.DIRT, VOXEL.WATER, 0].map((id) => ["tree_pine", "tree_palm"].map((k) => +growsOn(k, id)).join("")).join() === "11,10,01,00,00,00,00");

console.log("\n4. *** IN THE REAL RENDERER ***");
const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) console.log("  ----  SKIPPED, and that is not a pass: " + skip);
else {
    const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json" }, errors = [];
    const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split("?")[0]), f = path.join(ENG, u); if (u === "/__trees.html") { res.writeHead(200, { "Content-Type": "text/html" }); return res.end("<!doctype html><meta charset=utf-8><body></body>"); }
        if (f.startsWith(ENG) && fs.existsSync(f) && fs.statSync(f).isFile()) { res.writeHead(200, { "Content-Type": types[path.extname(f)] || "text/plain" }); return res.end(fs.readFileSync(f)); } res.writeHead(404); res.end("not found"); });
    await new Promise((r) => server.listen(0, "127.0.0.1", r)); const browser = await chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args }); let r;
    try { const page = await (await browser.newContext()).newPage(); page.on("pageerror", (e) => errors.push(String(e.message))); await page.goto(`http://127.0.0.1:${server.address().port}/__trees.html`);
        r = await page.evaluate(async () => {
            const [{ VoxelRenderer, voxelColor }, { ShadowPass }, { VoxelWorld }, { Camera }, { FarGround }, { LandTrees }] = await Promise.all(["render/voxelrenderer.js", "render/shadowPass.js", "world/world.js", "camera/camera.js", "render/farGround.mjs", "render/landTrees.mjs"].map((m) => import("/" + m)));
            const W = 320, H = 200, cv = document.createElement("canvas"); cv.width = W; cv.height = H; document.body.appendChild(cv); const gl = cv.getContext("webgl2", { antialias: false }); if (!gl) return { none: true }; console.log = () => {};
            const live = new Set(); for (const k of ["VertexArray", "Buffer"]) { const make = gl["create" + k].bind(gl), drop = gl["delete" + k].bind(gl); gl["create" + k] = () => { const o = make(); live.add(o); return o; }; gl["delete" + k] = (o) => { live.delete(o); drop(o); }; }
            const world = new VoxelWorld(), renderer = new VoxelRenderer(gl, cv), camera = new Camera(cv), trees = new LandTrees(gl, world), far = new FarGround(gl, world, { colorOf: voxelColor }), out = {}; world.gridRadius = 3; (world.generate || world.regenerate)?.call(world);
            Object.assign(renderer, { fogFar: 640, sunDir: [0, 0.8, 0.6], fogColor: [0.6, 0.7, 0.8], farGround: far, slopesEnabled: false }); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
            const pose = () => { Object.assign(camera.position, { x: 0, y: 70, z: 0 }); camera.yaw = 0; camera.pitch = -0.7; }; pose(); camera.update(); pose(); while (far.update(camera.position, 50));
            const draw = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0.6, 0.7, 0.8, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); renderer.render(world.getVisibleChunks(), camera, { viewport: [0, 0, W, H] }); }, shot = () => { draw(); const o = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, o); return o; };
            const settle = async () => { for (let i = 0; i < 400; i++) { draw(); if (!renderer._pendingMesh.size && !renderer._meshQueue.length && world.getVisibleChunks().every((c) => !c.dirty && renderer.meshes.has(c._key))) return i; await new Promise((d) => setTimeout(d, 15)); } return -1; };
            out.settled = await settle(); renderer.uTime = 0; const still = performance.now; performance.now = () => 1000; const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) n++; return n; };
            const bare = shot(), objects = live.size; out.same = differ(bare, shot()); out.stats0 = renderer.stats.trees; renderer.trees = trees; const near = shot(); out.near = differ(bare, near); out.stats1 = renderer.stats.trees; performance.now = still;
            const tiles = far.tiles.size, up = []; far.trees = trees; while (far.update(camera.position, 0)) up.push(far.tiles.size); out.blink = [tiles, Math.min(...up), up.length]; const all = shot(); out.far = differ(near, all);
            // the shadow map gets them too
            const shadow = new ShadowPass(gl, 1024), sum = (o, i) => o[i] + o[i + 1] + o[i + 2], lit = (has) => { renderer.shadowMap = renderer.shadowVP = null; const vp = shadow.buildLightMatrix(camera, renderer.sunDir); gl.disable(gl.SCISSOR_TEST); shadow.bind(); renderer.trees = has ? trees : null; renderer.renderDepth(world.getVisibleChunks(), vp); shadow.unbind(); renderer.trees = trees; renderer.shadowVP = vp; renderer.shadowMap = shadow.getDepthTexture(); return shot(); };
            performance.now = () => 1000; const without = lit(false), cast = lit(true); performance.now = still; renderer.shadowMap = renderer.shadowVP = null; out.darker = out.brighter = 0; for (let i = 0; i < cast.length; i += 4) { const d = sum(cast, i) - sum(without, i); if (d < -12) out.darker++; if (d > 12) out.brighter++; } out.glError = gl.getError();
            // right beside a crown: its leaves are all there is to see, unless they are left out for the camera's own eye
            { performance.now = () => 1000; const crowns = [...renderer.meshes.values()].flatMap((m) => m.trees?.leaves.filter((l) => l[4] - l[1] >= 5 && l[5] - l[2] >= 2) ?? []).sort((a, b) => a[1] - b[1] || a[3] - b[3] || a[2] - b[2]).filter((_, i, all) => i % Math.ceil(all.length / 12) === 0), cover = (l, d) => { const p = { x: l[4] + d, y: (l[2] + l[5]) / 2, z: (l[3] + l[6]) / 2 }; Object.assign(camera.position, p); camera.yaw = -Math.PI / 2; camera.pitch = 0; camera.update(); Object.assign(camera.position, p);
              const eye = camera.viewEye, left = shot(); camera.viewEye = { x: 1e5, y: 0, z: 0 }; const all = shot(); camera.viewEye = eye; renderer.trees = far.trees = null; const none = shot(); renderer.trees = far.trees = trees; return [differ(none, left), differ(none, all), differ(left, all)].map((n) => n / (W * H)); };
              out.beside = crowns.map((l) => cover(l, 0.3)); out.further = crowns.map((l) => { const eye = { x: l[4] + 0.8, y: (l[2] + l[5]) / 2, z: (l[3] + l[6]) / 2 }; return [cover(l, 0.8)[2], [...renderer.meshes.values()].filter((m) => m.trees && trees._around(m.trees, eye).length).length]; }); pose(); camera.update(); pose(); performance.now = still; draw(); }
            // build on a tree's ground and clear it again, ten times over
            const [key, mesh] = [...renderer.meshes].find(([, m]) => m.trees), chunk = world.chunks.get(key), S = chunk.size, t = [...trees.of(chunk.cx, chunk.cz)].map((q) => { let y = chunk.height - 1; while (y >= 0 && !chunk.get(q.x - chunk.cx * S, y, q.z - chunk.cz * S)) y--; return { ...q, y, id: chunk.get(q.x - chunk.cx * S, y, q.z - chunk.cz * S) }; }).find((q) => q.id === 3 && Math.abs(q.y + 1 - q.h) <= 3); out.tree = !!t; const full = mesh.trees.quads, count = live.size, seen = []; await settle();
            for (let i = 0; i < 10; i++) { world.setVoxel(t.x, t.y + 1, t.z, 1); await settle(); seen.push(renderer.meshes.get(key).trees?.quads ?? 0); world.setVoxel(t.x, t.y + 1, t.z, 0); await settle(); seen.push(renderer.meshes.get(key).trees?.quads ?? 0); }
            out.full = full; out.seen = [...new Set(seen.filter((_, i) => i % 2 === 0)), ...new Set(seen.filter((_, i) => i % 2))]; out.leak = live.size - count; const n0 = live.size, m = renderer.meshes.get(key), own = [m.vao, m.vb, m.cb, m.ab, m.slopes?.vao, m.slopes?.vb, m.slopes?.cb, m.slopes?.nb].filter(Boolean).length; renderer.removeChunkMesh(key); out.freed = n0 - live.size - own;
            await settle(); far.trees = renderer.trees = null; for (const m of renderer.meshes.values()) renderer._fell(m); while (far.update(camera.position, 50)); performance.now = () => 1000; out.off = differ(bare, shot()); out.left = live.size - objects; performance.now = still; return out;
        });
    } finally { await browser.close(); server.close(); }
    if (r?.none) console.log("  ----  SKIPPED, and that is not a pass: no WebGL2 here");
    else {
        ok("the page ran without an error", errors.length === 0 && r.settled >= 0 && r.glError === 0, errors.join(" | ") || `settled after ${r.settled} frames, GL error ${r.glError}`);
        ok("!! *** the trees are in the picture, on the loaded chunks and past them ***", r.same === 0 && r.near > 300 && r.far > 300 && r.stats0 === null && r.stats1.chunks > 5, `${r.near} pixels of 64,000 changed near by, then ${r.far} further out`);
        ok("!! *** they throw shadows ***", r.darker > 100 && r.brighter === 0, `${r.darker} pixels darker with them in the shadow map, ${r.brighter} brighter`);
        const of = (k) => r.beside.reduce((a, b) => a + b[k], 0) / r.beside.length;
        ok("!! *** right beside a crown you see through it, where its leaves would be all there is ***", r.beside.length > 5 && of(1) > 0.95 && of(0) < 0.7 && r.beside.every(([a, b]) => a < b - 0.05) && r.further.every(([n, beside]) => (n === 0) === (beside === 0)) && r.further.filter(([n]) => n === 0).length > 5, `at ${r.beside.length} crowns trees cover ${(100 * of(1)).toFixed(0)}% of the picture with every leaf, ${(100 * of(0)).toFixed(0)}% without those beside the eye (${r.beside.map((b) => (100 * b[0]).toFixed(0)).join(" ")}); half a block further off all are drawn at ${r.further.filter(([n]) => n === 0).length}, and at the others another crown is beside you`);
        ok("the hills stay up while they are planted, one tile a frame", r.blink[0] > 150 && r.blink[1] === r.blink[0] && r.blink[2] === r.blink[0] - 1, `${r.blink[0]} tiles, never fewer than ${r.blink[1]}`);
        ok("!! *** a tree goes when something is built where it stands, and is back when that is cleared away ***", r.tree && r.seen.length === 2 && r.seen[0] < r.full && r.seen[1] === r.full, `${r.full} quads on the chunk, ${r.seen[0]} without that tree`);
        ok("building and clearing leaves nothing behind on the card, and a chunk that goes takes its trees along", r.leak === 0 && r.freed === 2, `${r.leak} objects more after 20 changes; ${r.freed} freed with the chunk`);
        ok("!! *** switched off, the picture is what it was before, and so is the card but for one list of numbers ***", r.off === 0 && r.left === 1, `${r.off} pixels differ, ${r.left} object left`);
    }
}

console.log("\n5. *** THE SWITCH ***");
const main = mainText(path.join(ENG, "main.js")), hub = fs.readFileSync(path.join(ENG, "ui/settingsHub.js"), "utf8"), share = fs.readFileSync(path.join(ENG, "ui/configShare.js"), "utf8");
ok("on until it is switched off, and it works both at once, near and far", /isOn: \(\) => \{ try \{ return localStorage\.getItem\("voxelengine\.landTrees"\) !== "0"; \} catch \{ return true; \} \}/.test(main) && /renderer\.trees = farGround\.trees = on \? landTrees : null; world\.trunkAt = trunkAt\(on\); if \(!on\) for \(const m of renderer\.meshes\.values\(\)\) renderer\._fell\(m\);/.test(main) && /renderer\.trees = farGround\.trees = window\.landTrees\.isOn\(\) \? landTrees : null; world\.trunkAt = trunkAt\(window\.landTrees\.isOn\(\)\);/.test(main));
ok("...it stands in Settings, World, and is shared like the others", /id: "landTrees", label: "Trees"/.test(hub) && /set: \(v\) => window\.landTrees\?\.set\?\.\(v\)/.test(hub) && /"voxelengine\.landTrees"/.test(share));
console.log(`\nlandTrees-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
