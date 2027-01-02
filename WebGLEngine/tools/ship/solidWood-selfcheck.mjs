#!/usr/bin/env node
// WebGLEngine/tools/ship/solidWood-selfcheck.mjs
//
// GATES render/solidWood.mjs (the wood), render/solidWall.mjs (a blasted wall drawn in it), and the two places that show it: litSphere's `wood` option as
// world/kenneyKit.mjs and destructible.html use it.
//
// THE KEY IS THE LIBRARY'S OWN OUTPUT. tools/ship/solidWood-reference.json holds what boytchev/tsl-textures 3.0.6's `wood` and three's own noise gave at 48
// points when that package was run; the JavaScript, the WGSL and the GLSL here are each held to those numbers, in float, not to each other.
//
// THE CLAIM THAT MATTERS IS ABOUT A HOLE. Section 3 blasts a wall, casts a ray through every pixel at the wall's triangles on the CPU, and holds the drawn
// pixel to the wood at the point the ray hit -- counted separately for the old faces and the cut ones. Wood that were a picture on the face could not pass on
// the cut ones: there is no picture there to have.
//
// SABOTAGE (2026-12-22): 28 breakages, each made in a copy of the engine and run; a copy with nothing changed stayed green. All 28 are red by name now. By file:
//   solidWood   a rotation wrong in the JS hash (11 red) and in the shader hash (10); the ring's inner cosine dropped (8); WGSL's select and GLSL's ?: each turned round (5 each, and
//               only its own backend's rows); fibres along x (2); angle ignored (2); nine octaves for ten (4); filter never on (2), always on (6); two uniforms swapped (11)
//   litSphere   the world point for the body's own, in WGSL and in GLSL (3 each: the turned wall, and the toys); never darkened (7); wood on by default (2); "tint" takes it silently (1)
//   solidWall   stains swapped (1); pitch the other way (2)        kenneyKit   grain sized the wrong way (1); wood never passed on (4)
//   the pages   the edge view does not come back (2); zoom only there (2); the wood box dead (4); double-click dead (2); the sliders move the picture (4)
// THREE GOT PAST THE FIRST DRAFT, and each was the gate's fault: "the solid is not made again after a shot" (the hole was counted in the edge view as well, which had it); "the
// sliders do not redraw" (a canvas nobody drew reads blank, and blank counted as changed); "phases left at full size" (this box's cosine is exact at ninety, so no picture can show it
// -- it is read from the shader text instead).
// 2026-12-31: the shaders ask the card for the angle's cosine and sine again: 2 red, the rows for a card five millionths off (5.9e-3, 4.0e-3), one a language.
//
// Run: node tools/ship/solidWood-selfcheck.mjs      (12 s: two browsers side by side, two backends in each)
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { runInEngineOrigin, webgpuSkipReason, PARITY_ARGS } from "./webgpuHarness.mjs";
import { PRESENT_ARGS } from "./presentArgs.mjs";
import { validateWgsl } from "../../render/wgslSpec.mjs";
import * as W from "../../render/solidWood.mjs";
import * as V from "../../render/solidWall.mjs";
import * as L from "../../render/litSphere.mjs";
import * as K from "../../world/kenneyKit.mjs";
import * as C from "../../physics/mesh/meshCSG.mjs";
import { blastWith } from "../../physics/mesh/blastEngine.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "../..");
let fails = 0;
const ok = (c, name, detail) => {
    console.log(`  ${c ? "PASS" : "FAIL"}${c ? "  " : "  !! "}${name}${detail ? "   " + detail : ""}`);
    if (!c) fails++;
};
const sec = (t) => console.log("\n" + t);
/** a section that throws is one red row by name, not a dead gate */
const part = async (name, f) => { try { await f(); } catch (e) { ok(false, `${name} ran to its end`, String(e && e.stack || e).slice(0, 400)); } };
const refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const worst = (a, b) => a.reduce((m, v, i) => Math.max(m, Number.isFinite(v) ? Math.abs(v - b[i]) : Infinity), 0);
const REF = JSON.parse(fs.readFileSync(path.join(HERE, "solidWood-reference.json"), "utf8"));
// a card whose cosine and sine are a little off, as WGSL allows and Keith's Intel one is: the same shader text with both spelled through a function that errs by five millionths
const rough = { wgsl: "fn roughcos(x: f32) -> f32 { return cos(x) + 5e-6; } fn roughsin(x: f32) -> f32 { return sin(x) - 5e-6; }\n" + W.WOOD_WGSL.replace(/\b(cos|sin)\(/g, "rough$1("), glsl: "float roughcos(float x) { return cos(x) + 5e-6; } float roughsin(float x) { return sin(x) - 5e-6; }\n" + W.WOOD_GLSL.replace(/\b(cos|sin)\(/g, "rough$1(") };
const NOISE_AT = [(p) => p, (p) => p.map((x) => x * 13.7 + 5), (p) => p.map((x) => x * 300)];
const NOISE_TOL = 1e-5, MIX_TOL = 1e-3;   // the library's own run is 32-bit: ten octaves out at 13.7 p + 5 it is 5e-6 from the exact noise, and fifty times that inside a sine

sec("1. THE JAVASCRIPT, AGAINST THE LIBRARY'S OWN OUTPUT");
await part("section 1", () => {
    ok(REF.pts.length === 48 && REF.sets.length === 2 && new Set(REF.mix[0]).size > 40, "the reference: 48 points, two settings, and not one number repeated", `three r${REF.three}`);
    NOISE_AT.forEach((f, k) => { const e = worst(REF.pts.map((p) => W.perlin3(...f(p))), REF.noise[k]); ok(e < NOISE_TOL, `perlin3 is three's mx_noise_float ${["at p", "at 13.7 p + 5", "at 300 p"][k]}`, `worst ${e.toExponential(1)}`); });
    REF.sets.forEach((s, k) => { const e = worst(REF.pts.map((p) => W.woodMix(...p, s)), REF.mix[k]); ok(e < MIX_TOL, `woodMix is the library's wood, ${k ? "every option moved off its default" : "at its defaults"}`, `worst ${e.toExponential(1)}`); });
    const moved = Object.keys(REF.sets[1]).every((o) => worst(REF.pts.map((p) => W.woodMix(...p, { ...REF.sets[1], [o]: W.WOOD[o] })), REF.mix[1]) > 0.05);
    ok(moved && Object.keys(REF.sets[1]).length === 7, "CONTROL: put any one of the seven options back to its default and the second set no longer matches");
    const a = W.woodAt(...REF.pts[0]), m = W.woodMix(...REF.pts[0]);
    ok(a.every((v, i) => Math.abs(v - (W.WOOD.color[i] + (W.WOOD.background[i] - W.WOOD.color[i]) * m)) < 1e-12), "woodAt mixes the light colour into the dark one by woodMix");
    const u = W.woodUniforms({ scale: 1, rings: 2, lengths: 3, angle: 90, fibers: 5, fibersDensity: 6, seed: 7, filter: 8 });
    ok([...u.a, ...u.b].join() === "1,2,3,1,5,6,7,8", "woodUniforms lays the eight numbers out in the order both shaders read, the angle as the tangent of its half");
    ok([0, 30, 90, 180, 270, 359, -45].every((d) => { const T = W.woodUniforms({ angle: d }).a[3], n = 1 / (1 + T * T); return Number.isFinite(T * T) && Math.hypot((1 - T * T) * n - Math.cos(d * Math.PI / 180), 2 * T * n - Math.sin(d * Math.PI / 180)) < 2e-7; }), "...from which the turn comes back at any angle, half a turn included");
    ok(refuses(() => W.woodUniforms({ lengths: 0 }), /lengths/) && refuses(() => W.woodUniforms({ rings: NaN }), /finite/), "a length of 0 and a NaN are refused by name");
    ok(W.latticeHash(0, 0, 0) !== W.latticeHash(1, 0, 0) && W.latticeHash(-1, 2, 3) >= 0, "latticeHash gives an unsigned word and tells neighbours apart");
    const head = fs.readFileSync(path.join(ENG, "render/solidWood.mjs"), "utf8").split('"use strict";')[0].split("whole:\n//\n")[1] || "", lic = head.split("\n").slice(0, -1).map((l) => l.replace(/^\/\/( {3})?/, "")).join("\n") + "\n";
    ok(crypto.createHash("sha256").update(lic).digest("hex").startsWith("9b78f997e3b1") && /Pavel Boytchev/.test(lic), "the MIT text travels in the port's header, and is the file the licence register read, byte for byte");
});

sec("2. THE LIT PIPELINE'S OPTION: off it changes nothing, on it is asked for by name");
await part("section 2", () => {
    const text = (d) => d.shaders.wgsl + d.shaders.glsl.vertex + d.shaders.glsl.fragment;
    for (const extra of L.EXTRA_MODES) { const off = L.litPipelineDesc({ extra }); ok(!/wood/i.test(text(off)) && off.uniforms.length === 2, `without wood, the "${extra}" pipeline carries no trace of it`); }
    ok(refuses(() => L.litPipelineDesc({ extra: "tint", wood: true }), /quat/), 'the "tint" mode refuses it: that mode does not carry the body\'s own position');
    const on = L.litPipelineDesc({ extra: "quat", wood: true }), bad = validateWgsl(on.shaders.wgsl);
    ok(bad.length === 0 && on.uniforms.map((x) => x.name).join() === "viewProj,light,woodA,woodB,woodC", "with it, the WGSL validates and three uniforms follow the light", bad.join("; "));
    ok([W.WOOD_WGSL, W.WOOD_GLSL].every((t) => !/(cos|sin)\((h|ph)\b/.test(t) && /cos\(woodTurn\(/.test(t) && /sin\(woodTurn\(ph\)\)/.test(t)), "neither shader hands a phase to cos or sin before it is within one turn: WGSL promises them only there, and this box's cosine is too good to show the difference");
    const seen = {}; L.litBind([1, 2, 3, 0.5], () => ({ rings: 9 }))({ uniform: (n, v) => { seen[n] = [...v]; } }, {});
    ok(seen.woodA[1] === 9 && seen.woodC.length === 4 && Math.abs(seen.woodC[0] - W.WOOD.darken[0]) < 1e-6 && seen.woodC[3] === 0, "litBind sets them each draw, from options or a function");
    // the kit: grain sized to the model
    const fleets = []; const G = { LAYOUTS: { lit: {} }, makeGpuDrivenScene: (d, s) => { fleets.push(...s.fleets); return {}; } };
    const model = (n) => ({ bounds: { size: [n, n / 2, n] }, primitives: [], positions: new Float32Array(9), normals: new Float32Array(9), indices: new Uint32Array(3) });
    const names = ["truck", "tile"], loaded = { ranges: new Map(names.map((n) => [n, {}])), models: new Map([["truck", model(K.WOOD_SPAN)], ["tile", model(K.WOOD_SPAN * Math.E)]]), colours: new Map(names.map((n) => [n, new Float32Array(12)])) };
    K.kitScene({ backend: "null" }, loaded, names.map((file) => ({ file, pos: [0, 0, 0] })), G, L, { wood: { scale: 2 } });
    const scale = fleets.map((f) => { let s; f.bind({ uniform: (n, v) => { if (n === "woodA") s = v[0]; } }, {}); return s; });
    ok(Math.abs(scale[0] - 2) < 1e-6 && Math.abs(scale[1] - 1) < 1e-6, "kitScene sizes the grain to the model: e times a truck's length gets a scale one less, which is the same rings across", scale.join(", "));
    fleets.length = 0; K.kitScene({ backend: "null" }, loaded, [{ file: "truck", pos: [0, 0, 0] }], G, L);
    ok(!/wood/i.test(text(fleets[0].pipeline)), "...and a kit that does not ask for wood gets the plain pipeline");
});

// ---- the wall: the page's own slab with two real shots in it ----
// fibersDensity 1: at the default 10 the finest fibres turn 1,700 radians a unit, and a GPU's own rounding of a vertex to 1/256 of a pixel then moves one pixel in six by
// more than 3 of 255 (measured: 83.5 % within 3 at 10, 99.5 % at 1). The fibres at full density are held above, at exact points, where no rasteriser is in the way.
const SIZE = 160, VIEW = { yaw: 0.7, pitch: -0.35, width: SIZE, height: SIZE, zoom: 0.9 }, LIGHT = [600, 1400, 1600, 0.35], LOOK = { filter: 0, fibersDensity: 1 };
let wall = C.boxPolys([0, 0, 0], [4, 3, 0.35]);
for (const [c, r, s] of [[[0.2, 0.1, 0.1], 1.3, 5], [[-1.6, -0.9, 0.5], 1.1, 11], [[1.4, 1.2, 0.5], 1, 3]]) wall = blastWith("bvh", wall, C.jaggedBlob(c, r, 3, s)).polys;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** what each pixel should be, from the polygons alone: the nearest front-facing hit of its ray, the wood there, the light there; null where it misses or an edge is near */
function expected(mesh, polyTags, look, body = { q: (v) => v, un: (v) => v, move: [0, 0, 0], eyeOf: null }) {
    const cam = V.wallCamera(VIEW), tri = mesh.indices.length / 3, P = (i) => [mesh.positions[i * 3], mesh.positions[i * 3 + 1], mesh.positions[i * 3 + 2]], opts = { ...V.WALL_WOOD, ...look };
    const eye = body.un(sub(cam.eye, body.move)), out = new Array(SIZE * SIZE).fill(null), N = [], A = [], B = [], D = [], off = [], area = [];
    for (let t = 0; t < tri; t++) { N[t] = [mesh.normals[t * 9], mesh.normals[t * 9 + 1], mesh.normals[t * 9 + 2]]; A[t] = P(t * 3); B[t] = P(t * 3 + 1); D[t] = P(t * 3 + 2); off[t] = dot(sub(A[t], eye), N[t]); area[t] = dot(cross(sub(B[t], A[t]), sub(D[t], A[t])), N[t]); }
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
        // the page's projection backwards: pixel -> the turned point on the plane z = 0 -> the world
        const k = 520 * VIEW.zoom / 16, dir = body.un(sub(cam.toWorld([(x + 0.5 - SIZE / 2) / k, (SIZE / 2 - y - 0.5) / k, 0]), cam.eye));
        let best = Infinity, hit = null;
        for (let t = 0; t < tri; t++) {
            const n = N[t], dn = dot(dir, n); if (dn >= 0) continue;
            const s = off[t] / dn; if (s <= 0 || s >= best) continue;
            const p = [eye[0] + dir[0] * s, eye[1] + dir[1] * s, eye[2] + dir[2] * s], a = A[t], b = B[t], c = D[t], k = area[t];
            if (dot(cross(sub(c, b), sub(p, b)), n) / k >= 0 && dot(cross(sub(a, c), sub(p, c)), n) / k >= 0 && dot(cross(sub(b, a), sub(p, a)), n) / k >= 0) { best = s; hit = { p, n, t }; }
        }
        if (!hit) continue;
        const world = body.q(hit.p).map((v, i) => v + body.move[i]), shade = L.shadeAt(body.q(hit.n), world, LIGHT), m = W.woodMix(...hit.p, opts), base = [0, 1, 2].map((i) => mesh.colors[hit.t * 12 + i]);
        out[y * SIZE + x] = { rgb: base.map((v, i) => 255 * v * (1 + (opts.darken[i] - 1) * m) * shade), plain: base.map((v) => 255 * v * shade), cut: polyTags[hit.t] === C.CUT, t: hit.t, n: hit.n };
    }
    // a pixel beside another face may be either: only pixels whose eight neighbours lie on the same plane are held
    return out.map((e, i) => { if (!e) return null; const x = i % SIZE, y = (i / SIZE) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const o = x + dx < 0 || x + dx >= SIZE || y + dy < 0 || y + dy >= SIZE ? null : out[(y + dy) * SIZE + x + dx]; if (!o || Math.abs(dot(o.n, e.n) - 1) > 1e-6) return null; } return e; });
}
const tagsOf = (polys) => polys.flatMap((p) => C.toTriangles([p]).map(() => p.src));

await part("the wall's mesh", () => {
    const m = V.wallMesh(wall), T = tagsOf(wall), is = (t, c) => c.every((v, i) => [0, 1, 2].every((k) => Math.abs(m.colors[t * 12 + k * 4 + i] - v) < 1e-6)), cuts = T.filter((t) => t === C.CUT).length;
    ok(cuts > 40 && T.length - cuts > 12 && T.every((t, i) => is(i, t === C.CUT ? V.STAIN.cut : V.STAIN.skin)), "wallMesh stains a cut face pale and an old one brown, by its tag", `${cuts} cut triangles, ${T.length - cuts} old`);
    const pl = wall.flatMap((p) => C.toTriangles([p]).map(() => p.pl.n)); ok(pl.every((n, t) => n.every((v, i) => m.normals[t * 9 + i] === Math.fround(v))) && m.indices.length === pl.length * 3, "...and lights each by its polygon's own plane");
    const cam = V.wallCamera({ yaw: 0, pitch: 0, width: 640, height: 560 }).viewProj, at = (p) => [0, 1, 2, 3].map((r) => cam[r] * p[0] + cam[4 + r] * p[1] + cam[8 + r] * p[2] + cam[12 + r]), q = at([1, 2, 0.35]), k = 520 / (16 - 0.35);
    ok(Math.abs(q[0] / q[3] * 320 - k) < 1e-3 && Math.abs(q[1] / q[3] * 280 - 2 * k) < 1e-3 && q[2] / q[3] > 0 && q[2] / q[3] < 1, "wallCamera puts a point where the page's 520 / (16 - z) puts it, with its depth inside the range");
});

sec("3. BOTH SHADER LANGUAGES, AND THE BLASTED WALL ON BOTH BACKENDS");
const skip = webgpuSkipReason(), pages = skip ? null : openPages();   // section 4's browser starts now and is read below: neither waits for the other
if (skip) { console.log(`  SKIP  ${skip}`); fails++; }
else await part("section 3", async () => {
    const h = Math.SQRT1_2, Q = [0, 0, h, h];   // a quarter turn about z
    const running = runInEngineOrigin({ launchArgs: PARITY_ARGS, engineRoot: ENG, timeoutMs: 60000, args: { rough, pts: REF.pts, sets: REF.sets, wall, SIZE, VIEW, LIGHT, LOOK, Q }, script: `async (a) => {
        const S = await import("/render/solidWood.mjs"), V = await import("/render/solidWall.mjs"), G = await import("/render/gpuDriven.mjs"), L = await import("/render/litSphere.mjs"), { requestDevice } = await import("/gfx/device.js");
        const n = a.pts.length, flat = new Float32Array(n * 4); a.pts.forEach((p, i) => flat.set(p, i * 4)); const out = { errs: [], num: {}, shot: {} };
        const rows = a.sets.length + 1, wood = a.sets.map((s) => S.woodUniforms({ ...s, filter: 0 }));
        // (the shader markers are assembled from pieces, so render/backendParity.mjs counts this gate as a gate and not as a shader)
        // row 0: the noise at p, 13.7 p + 5, 300 p; row k: woodMix under set k. Float targets, so nothing is rounded on the way out.
        for (const [name, src] of [["glsl", S.WOOD_GLSL], ["glslRough", a.rough.glsl]]) {   const c = document.createElement("canvas"), gl = c.getContext("webgl2"); if (!gl.getExtension("EXT_color_buffer_float")) throw new Error("no float target");
            const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error("GLSL: " + gl.getShaderInfoLog(o)); return o; };
            const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "#${"version"} 300 es\\nvoid main() { gl_Position = vec4(vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0), 0.0, 1.0); }"));
            gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "#${"version"} 300 es\\nprecision highp float; precision highp int; ${"uniform"} vec4 pts[" + n + "]; ${"uniform"} vec4 a; ${"uniform"} vec4 b; ${"uniform"} int row; out vec4 o;" + src + "void main() { vec3 p = pts[int(gl_FragCoord.x)].xyz; float m = woodMix(p, a, b); o = row == 0 ? vec4(woodNoise(p), woodNoise(p * 13.7 + 5.0), woodNoise(p * 300.0), 1.0) : vec4(m, 0.0, 0.0, 1.0); }"));
            gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
            gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); const t = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, n, 1);
            gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, n, 1);
            gl.uniform4fv(gl.getUniformLocation(p, "pts"), flat); out.num[name] = [];
            for (let k = 0; k < rows; k++) { const u = wood[Math.max(0, k - 1)]; gl.uniform4fv(gl.getUniformLocation(p, "a"), u.a); gl.uniform4fv(gl.getUniformLocation(p, "b"), u.b); gl.uniform1i(gl.getUniformLocation(p, "row"), k); gl.drawArrays(gl.TRIANGLES, 0, 3); const px = new Float32Array(n * 4); gl.readPixels(0, 0, n, 1, gl.RGBA, gl.FLOAT, px); out.num[name].push([...px]); }
        }
        for (const [name, src] of [["wgsl", S.WOOD_WGSL], ["wgslRough", a.rough.wgsl]]) {   const d = await (await navigator.gpu.requestAdapter()).requestDevice(); d.addEventListener("uncapturederror", (e) => out.errs.push(e.error.message.slice(0, 300)));
            const m = d.createShaderModule({ code: src + "struct U { pts: array<vec4<f32>, " + n + ">, a: vec4<f32>, b: vec4<f32>, row: vec4<f32> }; @group(0) @binding(0) var<uniform> u: U; @${"vertex"} fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> { return vec4<f32>(select(-1.0, 3.0, i == 1u), select(-1.0, 3.0, i == 2u), 0.0, 1.0); } @${"fragment"} fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> { let p = u.pts[i32(at.x)].xyz; let m = woodMix(p, u.a, u.b); let q = vec4<f32>(woodNoise(p), woodNoise(p * 13.7 + 5.0), woodNoise(p * 300.0), 1.0); return select(vec4<f32>(m, 0.0, 0.0, 1.0), q, u.row.x == 0.0); }" });
            const pipe = d.createRenderPipeline({ layout: "auto", vertex: { module: m }, fragment: { module: m, targets: [{ format: "rgba32float" }] } }), tex = d.createTexture({ size: [n, 1], format: "rgba32float", usage: 17 }); out.num[name] = [];
            for (let k = 0; k < rows; k++) { const u = wood[Math.max(0, k - 1)], ub = d.createBuffer({ size: n * 16 + 48, usage: 72 }); d.queue.writeBuffer(ub, 0, Float32Array.from([...flat, ...u.a, ...u.b, k, 0, 0, 0]));
                const rb = d.createBuffer({ size: 1024, usage: 9 }), e = d.createCommandEncoder(), ps = e.beginRenderPass({ colorAttachments: [{ view: tex.createView(), loadOp: "clear", storeOp: "store" }] }); ps.setPipeline(pipe); ps.setBindGroup(0, d.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ub } }] })); ps.draw(3); ps.end();
                e.copyTextureToBuffer({ texture: tex }, { buffer: rb, bytesPerRow: 1024 }, [n, 1]); d.queue.submit([e.finish()]); await rb.mapAsync(1); out.num[name].push([...new Float32Array(rb.getMappedRange()).slice(0, n * 4)]); }
        }
        for (const backend of ["webgpu", "webgl2"]) {
            const cv = document.createElement("canvas"); cv.width = cv.height = a.SIZE; const dev = await requestDevice(cv, { backend, offscreen: backend === "webgpu" });
            if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => out.errs.push(String(e.error && e.error.message).slice(0, 300)));
            const cam = V.wallCamera(a.VIEW), shoot = async (sc, c = cam) => Array.from((await sc.frame({ ...c, read: true, clear: [0, 0, 0, 1] }).pixels).pixels);
            const turned = G.makeGpuDrivenScene(dev, { fleets: [{ name: "wall", lods: [{ name: "only", mesh: V.wallMesh(a.wall) }], layout: G.LAYOUTS.lit, pipeline: L.litPipelineDesc({ cull: "back", extra: "quat", wood: true }), bind: L.litBind(a.LIGHT, { ...V.WALL_WOOD, ...a.LOOK }) }], fleetOf: new Uint32Array([0]), thresholds: [], records: new Float32Array([0.5, -0.25, 0.4, 1]), headings: new Float32Array(a.Q) });
            const far = V.wallCamera({ ...a.VIEW, zoom: a.VIEW.zoom / 7 });
            out.shot[backend] = { still: await shoot(V.wallScene(dev, a.wall, { look: a.LOOK, light: a.LIGHT })), turned: await shoot(turned), far0: await shoot(V.wallScene(dev, a.wall, { look: () => a.LOOK, light: a.LIGHT }), far), far1: await shoot(V.wallScene(dev, a.wall, { light: a.LIGHT }), far) };
        }
        return out;
    }` });
    const mesh = V.wallMesh(wall), tags = tagsOf(wall), still = expected(mesh, tags, LOOK), rot = ([x, y, z]) => [-y, x, z], un = ([x, y, z]) => [y, -x, z];
    const turned = expected(mesh, tags, LOOK, { q: rot, un, move: [0.5, -0.25, 0.4] }), r = await running;
    ok(r.ok && r.result, "the browser ran it", r.ok ? "" : String(r.reason || r.pageErrors).slice(0, 500)); if (!r.ok || !r.result) return;
    const o = r.result; ok(o.errs.length === 0, "with no GPU error", o.errs.join(" | "));
    for (const lang of ["wgsl", "glsl"]) {
        const col = (row, c) => REF.pts.map((_, i) => o.num[lang][row][i * 4 + c]), nz = [0, 1, 2].map((c) => worst(col(0, c), REF.noise[c])), mx = REF.sets.map((_, k) => worst(col(k + 1, 0), REF.mix[k]));
        ok(Math.max(...nz) < NOISE_TOL, `${lang.toUpperCase()}'s noise is three's at all three scales`, nz.map((v) => v.toExponential(1)).join(", "));
        ok(Math.max(...mx) < MIX_TOL, `${lang.toUpperCase()}'s woodMix is the library's wood under both settings`, mx.map((v) => v.toExponential(1)).join(", "));
        const far = REF.sets.map((_, k) => worst(REF.pts.map((_, i) => o.num[lang + "Rough"][k + 1][i * 4]), REF.mix[k]));
        ok(Math.max(...far) < MIX_TOL && far.some((v, k) => v !== mx[k]), `...and still is on a card whose sine and cosine are five millionths off`, far.map((v) => v.toExponential(1)).join(", "));
    }
    const score = (px, want, key) => { let n = 0, sum = 0, near = 0; want.forEach((e, i) => { if (!e || (key !== null && e.cut !== key)) return; const d = Math.max(...[0, 1, 2].map((k) => Math.abs(px[i * 4 + k] - e.rgb[k]))); n++; sum += d; if (d <= 3) near++; }); return { n, mean: sum / n, share: near / n }; };
    const plainOff = (want, key) => { let n = 0, s = 0; want.forEach((e) => { if (e && e.cut === key) { n++; s += Math.max(...[0, 1, 2].map((k) => Math.abs(e.plain[k] - e.rgb[k]))); } }); return s / n; };
    ok(plainOff(still, true) > 15 && plainOff(still, false) > 15, "CONTROL: the same wall without its grain is far from these numbers, cut faces and old ones", `mean ${plainOff(still, true).toFixed(1)} and ${plainOff(still, false).toFixed(1)} of 255`);
    for (const b of ["webgpu", "webgl2"]) {
        const s = o.shot[b], face = score(s.still, still, false), cut = score(s.still, still, true), t = score(s.turned, turned, null), say = (x) => `${x.n} pixels, ${(100 * x.share).toFixed(1)} % within 3 of 255, mean ${x.mean.toFixed(2)}`;
        ok(face.n > 3000 && face.share > 0.99, `${b}: every pixel on an old face is the wood at the point the ray hit`, say(face));
        ok(cut.n > 400 && cut.share > 0.98, `${b}: *** and so is every pixel inside the holes ***`, say(cut));
        ok(t.n > 3000 && t.share > 0.99, `${b}: turn the wall a quarter and move it, and the grain goes with it`, say(t));
        const rough = (px) => { let v = 0, n = 0; for (let i = 0; i < SIZE * SIZE - 1; i++) { const l = (j) => px[j * 4] + px[j * 4 + 1] + px[j * 4 + 2]; if (l(i) > 0 && l(i + 1) > 0) { v += Math.abs(l(i) - l(i + 1)); n++; } } return v / n; };
        ok(rough(s.far1) < 0.6 * rough(s.far0), `${b}: seven times further off, the filter takes the glitter out`, `pixel-to-pixel ${rough(s.far0).toFixed(1)} -> ${rough(s.far1).toFixed(1)}`);
    }
});

function openPages() {
    return runInEngineOrigin({ launchArgs: PRESENT_ARGS, engineRoot: ENG, timeoutMs: 90000, args: {}, script: `async () => {
        const open = async (url) => { const f = document.createElement("iframe"); f.width = 720; f.height = 620; document.body.append(f); const errs = []; await new Promise((r) => { f.onload = r; f.src = url; }); f.contentWindow.addEventListener("error", (e) => errs.push(String(e.message))); return { w: f.contentWindow, d: f.contentDocument, errs, f }; };
        const until = async (f, what) => { const t = performance.now(); while (!f()) { if (performance.now() - t > 20000) throw new Error("waited 20 s for " + what); await new Promise((r) => setTimeout(r, 30)); } };
        // a live canvas can be read only in the frame that drew it: ask after the page asked, in the same frame
        const grab = (w, cv, poke) => new Promise((done) => { poke(); w.requestAnimationFrame(() => { const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; const g = c.getContext("2d"); g.drawImage(cv, 0, 0); done(g.getImageData(0, 0, c.width, c.height).data); }); });
        const out = {};
        for (const [name, q] of [["webgpu", ""], ["webgl2", "&webgl=1"]]) {
            const p = await open("/destructible.html?look=wood" + q), $ = (i) => p.d.getElementById(i); await until(() => /drawn on|no GPU/.test($("lookNote").textContent), "the wall page's device");
            const note = $("lookNote").textContent, wheel = (dy) => () => $("view3").dispatchEvent(new p.w.WheelEvent("wheel", { deltaY: dy, cancelable: true }));
            const whole = await grab(p.w, $("view3"), wheel(0)); $("r").value = 160; $("r").oninput(); p.w.Math.random = () => 0.5; $("hit").click(); p.w.Math.random = Math.random; await new Promise((r) => setTimeout(r, 300));
            const px = await grab(p.w, $("view3"), wheel(0)), near = await grab(p.w, $("view3"), wheel(-700)); wheel(9000)();
            $("look").value = "edges"; $("look").onchange(); await new Promise((r) => setTimeout(r, 50));
            const ed = $("view").getContext("2d").getImageData(0, 0, 640, 560).data, shown = [$("view").style.display, $("view3").style.display], W2 = 640, on = (d, i, bg) => Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 12;
            let both = 0, either = 0, big = 0, was = 0, now = 0; const bg3 = [px[0], px[1], px[2]], bg2 = [ed[0], ed[1], ed[2]], cols = new Set(); for (let i = 0; i < ed.length; i += 4) { const x = on(px, i, bg3), y = on(ed, i, bg2); if (x || y) either++; if (x && y) both++; if (x) cols.add(px[i] << 16 | px[i + 1] << 8 | px[i + 2]); if (on(near, i, bg3)) big++; if (on(whole, i, bg3)) was++; if (x) now++; }
            out[name] = { note, both, either, big, was, now, colours: cols.size, shown, errs: p.errs }; p.f.remove();
            const k = await open("/kenney-kit.html?" + q.slice(1)), $k = (i) => k.d.getElementById(i); await until(() => /placements/.test($k("tick").textContent), "the kit page's scene");
            const cv = k.d.querySelector("canvas"), spin = () => cv.dispatchEvent(new k.w.WheelEvent("wheel", { deltaY: 0, cancelable: true, bubbles: true })); await new Promise((r) => setTimeout(r, 400));
            const plain = await grab(k.w, cv, spin), before = $k("woodSet").style.visibility; $k("wood").checked = true; $k("wood").dispatchEvent(new k.w.Event("change")); await new Promise((r) => setTimeout(r, 400)); const toys = await grab(k.w, cv, spin); $k("rings").value = 9; const rings = await grab(k.w, cv, () => $k("rings").dispatchEvent(new k.w.Event("input"))); const b = cv.getBoundingClientRect(), close = await grab(k.w, cv, () => cv.dispatchEvent(new k.w.MouseEvent("dblclick", { clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, bubbles: true })));
            const lit = (d) => { let c = 0; const s = new Set(); for (let i = 0; i < d.length; i += 4) { if (d[i] !== d[0] || d[i + 1] !== d[1] || d[i + 2] !== d[2]) { c++; s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); } } return [c, s.size]; }, diff = (p, q) => { let c = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 12) c++; return c; };
            out[name].kit = { be: $k("be").textContent, plain: lit(plain), toys: lit(toys), rings: diff(toys, rings), close: lit(close)[0], sliders: [before, $k("woodSet").style.visibility].join(), size: [plain.length, toys.length], errs: k.errs }; k.f.remove();
        }
        return out;
    }` }).catch((e) => ({ ok: false, reason: String(e) }));
}
sec("4. THE TWO PAGES, LIVE");
if (!skip) await part("section 4", async () => {
    const r = await pages;
    ok(r.ok && r.result, "both pages opened on both backends", r.ok ? "" : String(r.reason || r.pageErrors).slice(0, 500)); if (!r.ok || !r.result) return;
    ok((r.pageErrors || []).length === 0, "with no page error", (r.pageErrors || []).join(" | ").slice(0, 400));
    for (const b of ["webgpu", "webgl2"]) {
        const p = r.result[b], k = p.kit;
        ok(p.note === `drawn on ${b}` && p.colours > 200, `destructible.html ${b}: the shot wall is drawn as wood`, `${p.colours} colours; "${p.note}"`);
        ok(p.was - p.now > 100, `destructible.html ${b}: a shot opens a hole in it`, `${p.was} -> ${p.now} pixels`);
        ok(p.both > 20000 && p.both / p.either > 0.97, `destructible.html ${b}: it covers what the edge view covers, after the same shot`, `${p.both} of ${p.either} pixels`);
        ok(p.big > 1.8 * p.both && p.shown.join() === "block,none", `destructible.html ${b}: the wheel zooms, and the edge view comes back when asked`, `${p.both} -> ${p.big} pixels`);
        ok(k.be.includes(b) && k.plain[0] > 5000 && k.size[0] === k.size[1] && Math.abs(k.toys[0] / k.plain[0] - 1) < 0.01 && k.toys[1] > 1.4 * k.plain[1], `kenney-kit.html ${b}: "wooden toys" keeps every shape and grains it`, `${k.plain[0]} -> ${k.toys[0]} pixels, ${k.plain[1]} -> ${k.toys[1]} colours`);
        ok(k.sliders === "hidden,visible" && k.rings > 1000 && k.rings < k.toys[0], `kenney-kit.html ${b}: the rings slider shows and redraws`, `${k.rings} pixels changed`);
        ok(k.close > 1.8 * k.toys[0], `kenney-kit.html ${b}: a double-click goes to the model under it`, `${k.toys[0]} -> ${k.close} pixels`);
    }
});

console.log(fails ? `\n${fails} CHECK(S) FAILED` : "\nall checks pass");
console.log("unchecked here: any GPU but this box's software rasteriser, and so what the wood costs a frame; the filter's fade against a supersampled picture (only that it calms the far view); wood through shadows or probes, which no scene asks for.");
process.exit(fails ? 1 : 0);
