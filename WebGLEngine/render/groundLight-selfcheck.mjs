// WebGLEngine/render/groundLight-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node render/groundLight-selfcheck.mjs   (about 5 s, one headless browser)
//
// *** A FLAT FLOOR IN THE SUN IS AS BRIGHT AS THE SUN MAKES IT. *** It was not, three times over, and nothing had ever looked:
//   the shadow maps were filtered LINEAR, and WebGL2 gives 0 for every read of a depth texture filtered that way without a compare mode, so all ground within 90 units of the camera was in full shadow
//   (45% of its light) at every hour, and no shadow was ever cast by anything;
//   the outline pass took the steep depth gradient of a floor seen at a low angle for an edge, and painted the floor with the outline's color out to 91 units;
//   the ground shader takes a color with one channel over 0.85 for a lamp, and SAND's red is 0.92, so every beach and desert was drawn 2.2 times as bright as its color. The owner had that turned off, for sand alone.
//
// The real VoxelWorld, VoxelRenderer, ShadowPass, CascadedShadowPass, BloomPass and Camera draw a flat floor with one pillar on it, and the pixels are read back. Each row about the floor stands beside a row
// about the pillar, which must still cast its shadow and still have its outline: switching either of them off would light the floor as well. The rows about sand stand beside the blocks that go on glowing.
//
// NOT HERE: a real graphics card (software drawing), and how the shadows look at every hour over real hills (pictures were taken of the real page).
//
// SABOTAGES (2026-12-24, 11, one change each in a copy of the tree merged with v4952; every one red by a row that names what broke): the shadow map and the cascades filtered as they were, each going down and going up; the cascades'
//   depth back to front, as it was; the outline as it was, gone everywhere, or measured by a pixel's own row only; no shadow of the pillar in the map or in the cascades; the slack between the floor and its own shadow turned round.
//   Of the glow 8 more: sand glowing as it did; the simpler rule that puts out every yellow; a hard limit in place of the fade; nothing glowing at all; another block kept out in sand's place; a fade so wide that ice goes out;
//   near sand not taken for sand; far sand in another color. (6 further ones are the brightness model's: tools/ship/hdrCost-selfcheck.mjs.)
"use strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "../tools/ship/playwrightResolve.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("groundLight-selfcheck -- a flat floor in the sun, with one pillar on it\n");
const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { console.log("  ----  SKIPPED, and that is not a pass: " + skip); process.exit(0); }

const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split("?")[0]), f = path.join(ENG, u);
    if (u === "/__light.html") { res.writeHead(200, { "Content-Type": "text/html" }); return res.end("<!doctype html><meta charset=utf-8><body></body>"); }
    if (f.startsWith(ENG) && fs.existsSync(f) && fs.statSync(f).isFile()) { res.writeHead(200, { "Content-Type": types[path.extname(f)] || "text/plain" }); return res.end(fs.readFileSync(f)); }
    res.writeHead(404); res.end("not found");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args }), errors = [];
let r;
try {
    const page = await (await browser.newContext()).newPage(); page.on("pageerror", (e) => errors.push(String(e.message)));
    await page.goto(`http://127.0.0.1:${server.address().port}/__light.html`);
    r = await page.evaluate(async () => {
        const [{ VoxelRenderer, voxelColor }, { ShadowPass }, { CascadedShadowPass }, { BloomPass }, { VoxelWorld }, { VOXEL }, { Camera }, { FarGround }, { PALETTE }] = await Promise.all(["render/voxelrenderer.js", "render/shadowPass.js", "render/CascadedShadowPass.js", "render/bloomPass.js", "world/world.js", "world/voxelFormat.js", "camera/camera.js", "render/farGround.mjs", "world/chunkMesherCore.js"].map((m) => import("/" + m)));
        const W = 320, H = 200, cv = document.createElement("canvas"); cv.width = W; cv.height = H; document.body.appendChild(cv);
        const gl = cv.getContext("webgl2", { antialias: false }); if (!gl) return { none: true };
        gl.getExtension("EXT_color_buffer_float"); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
        const log = console.log; console.log = () => {};
        const world = new VoxelWorld(), renderer = new VoxelRenderer(gl, cv), shadow = new ShadowPass(gl, 512), csm = new CascadedShadowPass(gl, { numCascades: 3, size: 1024, nearPlane: 0.1, farPlane: 250, lambda: 0.5 }), bloom = new BloomPass(gl, W, H), camera = new Camera(cv); console.log = log;
        const FLOOR = 10, put = (floorVoxel, pillar = true) => { console.log = () => {}; world.gridRadius = 6; world.flatten({ floorY: FLOOR - 1, floorVoxel }); console.log = log; for (let y = 0; y < 8 && pillar; y++) for (const x of [0, 1]) for (const z of [-15, -16]) world.setVoxel(x, FLOOR + y, z, VOXEL.STONE); renderer.meshes.clear(); };
        const aim = (y, pitch) => { Object.assign(camera.position, { x: 0, y, z: 0 }); camera.yaw = 0; camera.pitch = pitch; camera.shakeAmp = 0; camera.keys && Object.keys(camera.keys).forEach((k) => { camera.keys[k] = false; }); camera.update(); Object.assign(camera.position, { x: 0, y, z: 0 }); };
        const unit = (v) => { const l = Math.hypot(...v); return v.map((e) => e / l); };
        Object.assign(bloom, { ssaoStrength: 0, godRayStrength: 0, sunVisibility: 0, vignetteStrength: 0, intensity: 0, exposure: 1 }); Object.assign(renderer, { slopesEnabled: false, fogFar: 1e6, fogNear: 1e5 });
        const frame = ({ sun, shadows, outline = 0 }) => {
            const visible = world.getVisibleChunks(); renderer.sunDir = unit(sun); renderer.shadowMap = renderer.shadowVP = renderer.csm = null;
            if (shadows) { const vp = shadow.buildLightMatrix(camera, renderer.sunDir); shadow.bind(); renderer.renderDepth(visible, vp); shadow.unbind(); renderer.shadowVP = vp; renderer.shadowMap = shadow.getDepthTexture(); }
            if (shadows === "cascades") { csm._renderOn = true; csm.buildLightMatrices({ position: camera.position, fovY: camera.fov, aspect: W / H, forward: { x: 0, y: 0, z: -1 }, right: { x: 1, y: 0, z: 0 }, up: { x: 0, y: 1, z: 0 } }, renderer.sunDir); for (let i = 0; i < 3; i++) if (csm.bind(i)) { renderer.renderDepth(visible, csm.getLightVP(i)); csm.unbind(); } renderer.csm = csm; renderer.camForward = { x: 0, y: 0, z: -1 }; }
            bloom.outlineStrength = outline; bloom.bind(); renderer.render(visible, camera);
            const hdr = new Float32Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, bloom.sceneFBO); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, hdr);
            gl.disable(gl.DEPTH_TEST); bloom.apply(); gl.enable(gl.DEPTH_TEST); const out = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, out); return { hdr, out };
        };
        const ready = async () => { for (let i = 0; i < 400; i++) { frame({ sun: [0, 1, 0] }); if ([...world.chunks.keys()].every((k) => renderer.meshes.get(k)?.count > 0)) return true; await new Promise((d) => setTimeout(d, 10)); } return false; };
        // where a point of the world lands on the picture (row 0 is the bottom row, as readPixels gives it), and the other way round for the floor
        const at = (x, y, z) => { const m = camera.getViewProjMatrix(), w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * W, ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5 + 0.5) * H, w]; };
        const px = (img, x, y, z) => { const [u, v] = at(x, y, z), i = (Math.floor(v) * W + Math.floor(u)) * 4; return [img[i], img[i + 1], img[i + 2]]; }, bright = (c) => (c[0] + c[1] + c[2]) / 3;
        const out = {}; put(VOXEL.STONE); aim(14, -0.12); out.built = await ready(); out.error0 = gl.getError();

        // 1. shadows. The sun stands to the left and in front; the pillar's shadow falls to the right and toward the camera.
        const sun = [-0.6, 0.6, -0.35], lit = frame({ sun }), S = frame({ sun, shadows: "map" }), C = frame({ sun, shadows: "cascades" }), len = 5 / 0.6, spot = [1 + 0.6 * len, FLOOR, -15.5 + 0.35 * len];
        const open = []; for (let z = -8; z >= -84; z -= 4) for (const x of [-12, -8, -5]) { const [u, v, w] = at(x, FLOOR, z); if (w > 0 && u > 1 && u < W - 1 && v > 1 && v < H - 1) open.push([x, FLOOR, z]); }
        const ratio = (img, ref, p) => bright(px(img, ...p)) / bright(px(ref, ...p)), range = (list) => [Math.min(...list), Math.max(...list)].map((v) => +v.toFixed(3));
        out.openSpots = open.length; out.map = { open: range(open.map((p) => ratio(S.hdr, lit.hdr, p))), pillar: +ratio(S.hdr, lit.hdr, spot).toFixed(3), other: +ratio(S.hdr, lit.hdr, [-spot[0], FLOOR, spot[2]]).toFixed(3) };
        out.cascades = { open: range(open.map((p) => ratio(C.hdr, lit.hdr, p))), pillar: +ratio(C.hdr, lit.hdr, spot).toFixed(3), other: +ratio(C.hdr, lit.hdr, [-spot[0], FLOOR, spot[2]]).toFixed(3) };
        const low = [-0.98, 0.17, 0.05], L0 = frame({ sun: low }), L1 = frame({ sun: low, shadows: "map" }); out.low = range(open.map((p) => ratio(L1.hdr, L0.hdr, p))); out.error1 = gl.getError();

        // 2. outline. Every pixel below the horizon that is not at the pillar, by how much the outline darkens it.
        const plain = frame({ sun }), drawn = frame({ sun, outline: 0.85 }), base = at(2, FLOOR, -14), tip = at(2, FLOOR + 8, -14), left = at(0, FLOOR, -14), horizon = at(0, FLOOR, -90)[1];
        let worst = 0, floorPixels = 0, darkened = 0; const pillarDark = [];
        for (let v = 2; v < horizon - 1; v++) for (let u = 2; u < W - 2; u++) { const i = (v * W + u) * 4, d = 1 - (drawn.out[i] + drawn.out[i + 1] + drawn.out[i + 2]) / Math.max(1, plain.out[i] + plain.out[i + 1] + plain.out[i + 2]), byPillar = u > left[0] - 4 && u < base[0] + 4 && v > base[1] - 4; if (byPillar) continue; floorPixels++; worst = Math.max(worst, d); if (d > 0.05) darkened++; }
        for (let v = Math.ceil(base[1]) + 3; v < tip[1] - 3; v++) { let most = 0; for (let u = Math.floor(left[0]) - 3; u <= base[0] + 3; u++) { const i = (v * W + u) * 4; most = Math.max(most, 1 - (drawn.out[i] + drawn.out[i + 1] + drawn.out[i + 2]) / Math.max(1, plain.out[i] + plain.out[i + 1] + plain.out[i + 2])); } pillarDark.push(most); }
        out.outline = { floorPixels, darkened, worst: +worst.toFixed(3), pillarRows: pillarDark.length, pillarOutlined: pillarDark.filter((d) => d > 0.5).length }; out.error2 = gl.getError();

        // 3. what glows. With the sun straight overhead an open floor has its own color times its grain, and a glowing one 2.5 times that. `level` is that number, over every floor pixel. There is no pillar here: the shade in the corner at its foot reaches far over a flat floor.
        const scene = (chunks, far) => { renderer.sunDir = [0, 1, 0]; renderer.shadowMap = renderer.shadowVP = renderer.csm = null; renderer.farGround = far; bloom.bind(); renderer.render(chunks, camera); renderer.farGround = null; const hdr = new Float32Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, hdr); return hdr; };
        const floorAt = []; for (let v = 2; v < horizon - 1; v++) for (let u = 2; u < W - 2; u++) floorAt.push((v * W + u) * 4);
        const level = (img, rgb) => { const own = bright(rgb); let sum = 0; for (const i of floorAt) sum += (img[i] + img[i + 1] + img[i + 2]) / 3 / own; return sum / floorAt.length; };
        // a floor of any color at all, drawn where the renderer draws the far ground
        const vao = gl.createVertexArray(), e = 120; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-e, FLOOR, -e, -e, FLOOR, e, e, FLOOR, e, -e, FLOOR, -e, e, FLOOR, e, e, FLOOR, -e]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
        const floorOf = (rgb) => level(scene([], { draw: () => { gl.bindVertexArray(vao); gl.vertexAttrib3f(1, ...rgb); gl.vertexAttrib1f(2, 1); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindVertexArray(null); return null; } }), rgb);
        const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), steps = Array.from({ length: 21 }, (_, i) => i / 20), P = PALETTE, sand = P[VOXEL.SAND];
        put(VOXEL.SAND, false); out.sandBuilt = await ready(); const nearSand = scene(world.getVisibleChunks(), null);
        const dunes = new FarGround(gl, { chunkSize: 16, chunkHeight: 64, _heightOverride: () => FLOOR, columnMaterials: () => ({ surface: VOXEL.SAND, sub: VOXEL.SAND }) }, { colorOf: voxelColor, reach: e }); while (dunes.update({ x: 0, z: 0 }, 50)); const farSand = scene([], dunes);
        out.sand = { near: level(nearSand, sand), far: level(farSand, sand), pixels: floorAt.length, alike: floorAt.filter((i) => Math.abs(farSand[i] / nearSand[i] - 1) < 0.01).length / floorAt.length };
        out.glow = { snow: floorOf(P[5]), ice: floorOf(P[13]), lava: floorOf(P[12]), yellow: floorOf([1, 1, 115 / 255]) }; out.plain = { stone: floorOf(P[1]), dirt: floorOf(P[2]), grass: floorOf(P[3]) };
        out.edge = { stone: steps.map((t) => floorOf(mix(sand, P[1], t))), dirt: steps.map((t) => floorOf(mix(sand, P[2], t))), grass: steps.map((t) => floorOf(mix(sand, P[3], t))) }; out.toSnow = steps.map((t) => floorOf(mix(sand, P[5], t))); out.error3 = gl.getError();

        // 4. the night. The same three pieces of ground under a sun at any height: the floor (tops of blocks), the pillar's side toward the camera (a wall), and a slope as the slopes are drawn, lying flat and leaning.
        put(VOXEL.STONE); await ready(); aim(14, -0.12); const stone = PALETTE[VOXEL.STONE], wallAt = [1, FLOOR + 4, -13.99], share = (img, p, rgb) => bright(px(img, ...p)) / bright(rgb);
        const flat = (n) => { const q = [[-e, -e], [-e, e], [e, e], [-e, -e], [e, e], [e, -e]]; return renderer._buildSlopeVAOFromArrays(new Float32Array(q.flatMap(([x, z]) => [x, FLOOR, z])), new Float32Array(q.flatMap(() => n)), new Float32Array(q.flatMap(() => stone))); };
        const lean = Math.SQRT1_2, slopes = { flat: flat([0, 1, 0]), lean: flat([0, lean, lean]) }, bare = { vao: slopes.flat.vao, count: 0 }, slopeOf = (k, dir) => { renderer.slopesEnabled = true; renderer.meshes.set("__slope", { ...bare, slopes: slopes[k] }); renderer.sunDir = unit(dir); bloom.bind(); renderer.shadowMap = renderer.shadowVP = renderer.csm = null;
            const cull = renderer.frustumCullEnabled; renderer.frustumCullEnabled = false; renderer.render([{ _key: "__slope", dirty: false, _cwx: 0, _cwz: 0, _aabb: {} }], camera); renderer.frustumCullEnabled = cull; renderer.slopesEnabled = false; const hdr = new Float32Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, bloom.sceneFBO); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, hdr); return share(hdr, [-8, FLOOR, -20], stone); };
        const spots = open.slice(0, 40), topOf = (img) => spots.reduce((sum, p) => sum + share(img, p, stone), 0) / spots.length, under = (y, extra) => frame({ sun: [Math.sqrt(1 - y * y) * 0.8, y, Math.sqrt(1 - y * y) * 0.6], ...extra }).hdr, dirAt = (y) => [Math.sqrt(1 - y * y) * 0.8, y, Math.sqrt(1 - y * y) * 0.6];
        // the blocks at every height first and the slopes after them: a picture of a slope alone makes the renderer drop the meshes of the world
        const heights = [1, -1, 0.1, 0.3, 0.6, 0.9, ...Array.from({ length: 21 }, (_, i) => (10 - i) / 40)], looks = heights.map((y) => { const img = under(y); return { y, top: topOf(img), wall: share(img, wallAt, stone) }; }), dark = under(-0.9), darkS = under(-0.9, { shadows: "map" });
        out.nightShadow = Math.min(...spots.map((p) => ratio(darkS, dark, p))); for (const o of looks) { o.flat = slopeOf("flat", dirAt(o.y)); o.lean = slopeOf("lean", dirAt(o.y)); }
        [out.noon, out.midnight] = looks; out.days = looks.slice(2, 6); out.evening = looks.slice(6); put(VOXEL.STONE); await ready(); out.error4 = gl.getError();

        // 5. the tint. The last draw of the frame, with the same scene under it, against the same arithmetic done here.
        const { TINT, tintColor, stackTints } = await import("/simulation/pictureTint.mjs"), untouched = frame({ sun }).out; bloom.tintAway = [0, 0, 0, 0]; const none = frame({ sun }).out; out.tint = { none: untouched.every((v, i) => v === none[i]), off: {} };
        for (const [k, t] of [["night", TINT.night], ["rain", TINT.rain], ["under water at night", stackTints([TINT.underwater, TINT.night])]]) { bloom.tintAway = t; const got = frame({ sun }).out; let off = 0; for (let i = 0; i < got.length; i += 4) { const want = tintColor([untouched[i] / 255, untouched[i + 1] / 255, untouched[i + 2] / 255], t); for (let c = 0; c < 3; c++) off = Math.max(off, Math.abs(got[i + c] - want[c] * 255)); } out.tint.off[k] = off; }
        bloom.tintAway = [0, 0, 0, 0]; out.error5 = gl.getError();

        return out;
    });
} finally { await browser.close(); server.close(); }

if (r.none) { console.log("  ----  SKIPPED, and that is not a pass: this browser has no WebGL2 here"); process.exit(0); }
ok("the floor and the pillar are built and drawn, with no error from the page or the card", r.built && errors.length === 0 && r.sandBuilt && [r.error0, r.error1, r.error2, r.error3, r.error4, r.error5].every((e) => e === 0), errors.join(" | ").slice(0, 200) || `card: ${[r.error0, r.error1, r.error2, r.error3].join()}`);
console.log("\n1. *** SHADOWS ***");
for (const [name, m] of [["the shadow map", r.map], ["the three cascades", r.cascades]]) {
    ok(`!! *** ${name}: open floor in the sun has all of its light ***`, r.openSpots > 40 && m.open[0] > 0.97 && m.open[1] < 1.03, `${m.open.join(" to ")} of the light at ${r.openSpots} spots; it was 0.45 at all of them`);
    ok("...and where the pillar's shadow falls it does not, and opposite it does", m.pillar < 0.6 && m.other > 0.97, `${m.pillar} in the shadow, ${m.other} on the other side`);
}
ok("...and a sun just over the horizon draws no pattern of false shadows on the floor", r.low[0] > 0.97 && r.low[1] < 1.03, r.low.join(" to "));
console.log("\n2. *** THE OUTLINE ***");
ok("!! *** no pixel of the floor is taken for an edge, near or far ***", r.outline.floorPixels > 10000 && r.outline.darkened === 0 && r.outline.worst < 0.05, `${r.outline.darkened} of ${r.outline.floorPixels} pixels, the worst by ${r.outline.worst}`);
ok("...and the pillar keeps its outline all the way up", r.outline.pillarRows > 20 && r.outline.pillarOutlined === r.outline.pillarRows, `${r.outline.pillarOutlined} of ${r.outline.pillarRows} rows`);
console.log("\n3. *** WHAT GLOWS ***"); const said = (o) => Object.entries(o).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(", "), inside = (o, lo, hi) => Object.values(o).every((v) => v > lo && v < hi);
ok("!! *** sand in the sun has its own color and no light of its own ***", r.sand.pixels > 10000 && r.sand.near > 0.9 && r.sand.near < 1.05, `${r.sand.near.toFixed(3)} times its color over ${r.sand.pixels} pixels; it was 2.16`);
ok("...and out where there is only the far ground it is the same sand, grain and all", r.sand.far > 0.9 && r.sand.far < 1.05 && r.sand.alike > 0.98, `${r.sand.far.toFixed(3)} times, ${(100 * r.sand.alike).toFixed(1)}% of the pixels alike`);
ok("snow, ice and lava glow as they did, and so does the yellow of an imported palette", inside(r.glow, 2.2, 2.8), said(r.glow)); ok("...and stone, dirt and grass do not, as they never did", inside(r.plain, 0.75, 1.05), said(r.plain));
const ring = Object.fromEntries(Object.entries(r.edge).map(([k, v]) => [k, Math.max(...v)])), jump = Math.max(...r.toSnow.slice(1).map((v, i) => Math.abs(v - r.toSnow[i])));
ok("on smooth terrain, where sand runs into stone, dirt or grass, there is no bright ring between the two", inside(ring, 0.8, 1.1), "brightest on the way: " + said(ring)); ok("...and into snow the glow comes on bit by bit", jump < 0.6 && r.toSnow[0] < 1.05 && r.toSnow.at(-1) > 2.2, `at most ${jump.toFixed(2)} more from one twentieth of the way to the next`);
console.log("\n4. *** THE NIGHT ***"); const pieces = (o) => `tops ${o.top.toFixed(2)}, walls ${o.wall.toFixed(2)}, slopes ${o.flat.toFixed(2)} flat and ${o.lean.toFixed(2)} leaning`, m = r.midnight, kinds = ["top", "wall", "flat", "lean"];
ok("!! *** at midnight nothing is lit from below the ground: tops of blocks get the most light, and walls less than by day ***", m.top > m.wall && m.wall < 0.62 * r.noon.wall && m.top < 0.55 * r.noon.top, `${pieces(m)}; at noon ${pieces(r.noon)}`);
ok("...the slopes laid over the blocks are as dark as the blocks, so no block shows through as a bright patch", Math.abs(m.flat / m.top / (r.noon.flat / r.noon.top) - 1) < 0.04 && m.lean < m.flat && m.lean > m.wall, `slope to block ${(m.flat / m.top).toFixed(3)}, at noon ${(r.noon.flat / r.noon.top).toFixed(3)}`);
ok("...and nothing lies in a shadow that a sun under the world would cast", r.nightShadow > 0.98, `${r.nightShadow.toFixed(3)} of its light at the darkest spot`);
const steps5 = Math.max(...r.evening.slice(1).flatMap((o, i) => kinds.map((k) => Math.abs(o[k] - r.evening[i][k]))));
ok("the light goes down with the sun and does not switch off", steps5 < 0.1, `the largest step is ${steps5.toFixed(3)}, for a fortieth of the sun's way up`);
const grain = r.days.map((o) => o.top / (0.45 + 0.55 * (o.y * 0.5 + 0.5)));   // the stone's own grain, the same at every hour
ok("by day, from a sun 6 degrees up, blocks and slopes are lit by the same rule as ever", Math.max(...grain) - Math.min(...grain) < 0.004 && grain[0] > 0.9 && grain[0] < 1 && r.days.every((o) => Math.abs(o.flat - (0.35 + 0.65 * o.y)) < 0.004), r.days.map((o) => `sun ${o.y}: ${o.top.toFixed(3)} and ${o.flat.toFixed(3)}`).join("; "));
console.log("\n5. *** THE TINT OF THE PICTURE ***"); const offs = Object.entries(r.tint.off);
ok("no tint leaves the picture as it is, to the byte", r.tint.none); ok("!! *** and a tint does to every pixel what simulation/pictureTint.mjs says it does ***", offs.length === 3 && offs.every(([, v]) => v < 1.6), offs.map(([k, v]) => `${k}: ${v.toFixed(2)} of 255 at the most`).join(", "));
console.log(`\ngroundLight-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
