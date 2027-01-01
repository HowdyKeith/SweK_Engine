// WebGLEngine/render/cornerShade-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node render/cornerShade-selfcheck.mjs   (about 15 s, one headless browser)
//
// *** THE SHADING IN CORNERS SHADES CORNERS, AND NOTHING ELSE. *** It shaded floors: seen at an angle, a floor is nearer below every pixel than above it, and the pass took whatever was nearer for something in the way. The disc it looked
// in was under a pixel wide, so what came out was rounding: stripes over 45% of an empty floor in a window 960 pixels wide, next to nothing in one of 961, and in neither any shade at the foot of a pillar.
//
// Also here, since it is the same pass: *** A FRAME REACHES THE SCREEN WITH BLOOM SWITCHED OFF. *** The engine left out the whole last pass then, and the picture went black: with the Fast quality preset, with Auto on a slow moment, and with
// unstick(), the console command against black pictures.
//
// The real VoxelWorld, VoxelRenderer, BloomPass and Camera draw a floor, with and without a wall and a pillar on it, and the pixels are read back.
//
// NOT HERE: a real graphics card (software drawing), and the look over real hills (pictures were taken of the real page).
"use strict";
import { mainText } from "../tools/ship/mainText.mjs";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "../tools/ship/playwrightResolve.mjs";
import { codeOnly } from "../tools/ship/sourceScan.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("cornerShade-selfcheck -- a floor, a wall and a pillar, and the shade between them\n");
const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { console.log("  ----  SKIPPED, and that is not a pass: " + skip); process.exit(0); }

const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json" };
const server = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split("?")[0]), f = path.join(ENG, u);
    if (u === "/__corner.html") { res.writeHead(200, { "Content-Type": "text/html" }); return res.end("<!doctype html><meta charset=utf-8><body></body>"); }
    if (f.startsWith(ENG) && fs.existsSync(f) && fs.statSync(f).isFile()) { res.writeHead(200, { "Content-Type": types[path.extname(f)] || "text/plain" }); return res.end(fs.readFileSync(f)); }
    res.writeHead(404); res.end("not found");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args }), errors = [];
let r;
try {
    const page = await (await browser.newContext()).newPage(); page.on("pageerror", (e) => errors.push(String(e.message)));
    await page.goto(`http://127.0.0.1:${server.address().port}/__corner.html`);
    r = await page.evaluate(async () => {
        const [{ VoxelRenderer }, { BloomPass }, { VoxelWorld }, { VOXEL }, { Camera }] = await Promise.all(["render/voxelrenderer.js", "render/bloomPass.js", "world/world.js", "world/voxelFormat.js", "camera/camera.js"].map((m) => import("/" + m)));
        const cv = document.createElement("canvas"); cv.width = 961; cv.height = 541; document.body.appendChild(cv); const gl = cv.getContext("webgl2", { antialias: false }); if (!gl) return { none: true };
        gl.getExtension("EXT_color_buffer_float"); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); const log = console.log, FLOOR = 10, out = {}; console.log = () => {};
        const world = new VoxelWorld(), renderer = new VoxelRenderer(gl, cv), camera = new Camera(cv); Object.assign(renderer, { slopesEnabled: false, fogFar: 1e6, fogNear: 1e5, sunDir: [0, 1, 0] }); renderer.frustumCullEnabled = false;
        const put = (boxes, floor = VOXEL.STONE) => { world.gridRadius = 5; world.flatten({ floorY: FLOOR - 1, floorVoxel: floor }); for (const [x0, x1, y0, y1, z0, z1, v = VOXEL.STONE] of boxes) for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) for (let z = z0; z < z1; z++) world.setVoxel(x, FLOOR + y, z, v); renderer.meshes.clear?.(); };
        const passes = new Map(), pass = (W, H) => { const k = W + "x" + H; if (!passes.has(k)) { const b = new BloomPass(gl, W, H); Object.assign(b, { godRayStrength: 0, sunVisibility: 0, vignetteStrength: 0, intensity: 0, exposure: 1, outlineStrength: 0 }); passes.set(k, b); } return passes.get(k); };
        /** A camera as the engine makes it: its own matrix, or one of any lens. */
        const look = (x, y, z, yaw, pitch, W, H, fov = 70) => { camera.fov = fov * Math.PI / 180; cv.width = W; cv.height = H; Object.defineProperty(cv, "clientWidth", { value: W, configurable: true }); Object.defineProperty(cv, "clientHeight", { value: H, configurable: true });
            const pose = () => { Object.assign(camera.position, { x, y, z }); camera.yaw = yaw; camera.pitch = pitch; }; pose(); camera.update(); pose(); return { position: { x, y, z }, m: Array.from(camera.getViewProjMatrix()) }; };
        const cam = (c) => ({ position: c.position, getViewProjMatrix: () => c.m });
        const read = (W, H) => { const o = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, o); return o; };
        const fresh = (b) => { b.bind(); gl.disable(gl.SCISSOR_TEST); gl.enable(gl.DEPTH_TEST); gl.clearColor(0.5, 0.6, 0.7, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); };      // drawn into a part of the picture, the renderer leaves the clearing to whoever asked
        const scene = (b, c, W, H) => { fresh(b); renderer.render(world.getVisibleChunks(), cam(c), { viewport: [0, 0, W, H] }); gl.disable(gl.DEPTH_TEST); };
        /** The picture without the shading and with it, and the shading's own pixels: how open, and 1 / distance. */
        const both = (c, W, H, view = true) => { const b = pass(W, H); scene(b, c, W, H); b.setView(view ? c.m : null); b.ssaoStrength = 0; b.apply(); const off = read(W, H); b.ssaoStrength = 0.85; b.apply(); const on = read(W, H), raw = new Float32Array(b.halfW * b.halfH * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, b.ssaoFBO); gl.readPixels(0, 0, b.halfW, b.halfH, gl.RGBA, gl.FLOAT, raw); gl.enable(gl.DEPTH_TEST); return { off, on, raw, hw: b.halfW, hh: b.halfH, W, H, m: c.m }; };
        const ready = async () => { const c = look(0, 30, 0, 0, -0.5, 320, 200); for (let i = 0; i < 500; i++) { scene(pass(320, 200), c, 320, 200); if ([...world.chunks.keys()].every((k) => renderer.meshes.get(k)?.count > 0)) return true; await new Promise((d) => setTimeout(d, 10)); } return false; };
        /** The point of the floor in the middle of a pixel, and how far off it is. */
        const floorAt = (m, u, v, W, H) => { const X = (u + 0.5) / W * 2 - 1, Y = (v + 0.5) / H * 2 - 1, a = m[0] - X * m[3], b = m[8] - X * m[11], e = X * (m[7] * FLOOR + m[15]) - (m[4] * FLOOR + m[12]), c = m[1] - Y * m[3], d = m[9] - Y * m[11], f = Y * (m[7] * FLOOR + m[15]) - (m[5] * FLOOR + m[13]), D = a * d - b * c, x = (e * d - b * f) / D, z = (a * f - e * c) / D; return [x, z, m[3] * x + m[7] * FLOOR + m[11] * z + m[15]]; };
        const shade = (P, i) => 1 - (P.on[i] + P.on[i + 1] + P.on[i + 2]) / Math.max(1, P.off[i] + P.off[i + 1] + P.off[i + 2]);
        /** Every pixel that shows the floor, with its distance from a box on it and how much darker it got; `edge` keeps off the picture's own rim. */
        const eachFloor = (P, box, f) => { for (let v = 1; v < P.H - 1; v++) for (let u = 1; u < P.W - 1; u++) { const [x, z, w] = floorAt(P.m, u, v, P.W, P.H); if (!(w > 0.2 && w < 85) || Math.abs(x) > 78 || Math.abs(z) > 78) continue; const h = (Math.min(P.hh - 1, Math.floor(v / P.H * P.hh)) * P.hw + Math.min(P.hw - 1, Math.floor(u / P.W * P.hw))) * 4; if (Math.abs(P.raw[h + 1] * w - 1) > 0.03 + 2 / P.H) continue;
            const far = box ? Math.hypot(Math.max(box[0] - x, 0, x - box[1]), Math.max(box[4] - z, 0, z - box[5])) : Infinity; f(far, shade(P, (v * P.W + u) * 4), w, u, v); } };

        // 1. a floor and nothing else, in windows of three sizes, looked at from level to straight down
        put([]); out.built = [await ready()]; out.floors = [];
        for (const [W, H] of [[320, 200], [960, 540], [961, 541]]) for (const [y, yaw, pitch] of [[1.7, 0, -0.05], [4, 0, -0.12], [4, 0.7, -0.3], [12, 2.1, -0.7], [30, -0.4, -1.3]]) { const P = both(look(3, FLOOR + y, 5, yaw, pitch, W, H), W, H); let n = 0, dark = 0, worst = 0; eachFloor(P, null, (far, s) => { n++; worst = Math.max(worst, s); if (s > 0.012) dark++; }); out.floors.push({ W, H, pitch, n, dark, worst }); }
        out.err1 = gl.getError();

        // 2. a long wall on it, straight ahead: how dark the floor is by how far it is from the wall
        const wall = [-30, 30, 0, 9, -14, -12], bins = (P, step = 0.25) => { const s = Array.from({ length: 12 }, () => [0, 0]); eachFloor(P, wall, (far, d, w, u, v) => { const [x] = floorAt(P.m, u, v, P.W, P.H); if (Math.abs(x) > 8 || far >= step * 12) return; const b = s[Math.floor(far / step)]; b[0] += d; b[1]++; }); return s.map(([a, n]) => (n ? a / n : NaN)); };
        put([wall]); out.built.push(await ready()); const at = (W, H, fov, z = -4) => both(look(0, FLOOR + 3, z, 0, -0.3, W, H, fov), W, H); const W1 = at(960, 540, 70); out.wall = bins(W1); out.half = bins(at(480, 270, 70)); out.close = bins(at(960, 540, 70, -8)); out.wide = bins(at(960, 540, 100)); out.narrow = bins(at(960, 540, 45)); out.square = bins(at(540, 540, 70));
        { let worst = 0, n = 0, prev = [0, 0, 0]; eachFloor(W1, wall, (far, s, w, u, v) => { const [x] = floorAt(W1.m, u, v, 960, 540); if (Math.abs(x) > 8 || far > 2) return; if (prev[0] === v && prev[1] === u - 1) { worst = Math.max(worst, Math.abs(s - prev[2])); n++; } prev = [v, u, s]; }); out.smooth = { worst, n }; }
        out.far = [28, 52, 58, 66].map((z) => { const P = both(look(0, FLOOR + 14, z, 0, -0.16, 960, 540, 30), 960, 540); let s = 0, n = 0; eachFloor(P, wall, (far, d, w, u, v) => { const [x] = floorAt(P.m, u, v, 960, 540); if (Math.abs(x) < 8 && far < 0.5) { s += d; n++; } }); return [z + 12, n ? s / n : NaN]; });
        { // the wall's own side of the corner: its foot, against its middle
            const row = (y) => { let s = 0; for (let x = -4; x <= 4; x += 0.5) { const m = W1.m, w = m[3] * x + m[7] * (FLOOR + y) + m[11] * -11.999 + m[15], u = Math.floor(((m[0] * x + m[4] * (FLOOR + y) + m[8] * -11.999 + m[12]) / w * 0.5 + 0.5) * 960), v = Math.floor(((m[1] * x + m[5] * (FLOOR + y) + m[9] * -11.999 + m[13]) / w * 0.5 + 0.5) * 540); s += shade(W1, (v * 960 + u) * 4); } return s / 17; }; out.wallSide = [0.3, 0.6, 1, 1.8, 2.6].map(row); }
        const own = both(look(0, FLOOR + 3, -4, 0, -0.3, 960, 540), 960, 540, false); out.ownLens = own.on.every((v, i) => Math.abs(v - W1.on[i]) <= 1);

        // 3. a pillar looked down at, so that the floor behind it is seen past its sides: nothing further from its foot than the shade reaches may be darker
        const post = [2, 4, 0, 8, -16, -14]; put([post]); out.built.push(await ready()); { const P = both(look(0, FLOOR + 16, -2, 0, -0.75, 960, 540), 960, 540); let past = 0, darkPast = 0, worst = 0, foot = 0; eachFloor(P, post, (far, s) => { if (far > 2.3) { past++; worst = Math.max(worst, s); if (s > 0.02) darkPast++; } else if (far < 0.4) foot = Math.max(foot, s); }); out.post = { past, darkPast, worst, foot }; }
        { const P = both(look(3, FLOOR + 8, -12.7, 0, 0.02, 960, 540), 960, 540); let sky = 0, changed = 0; for (let i = 0; i < P.on.length; i++) if (P.on[i] !== P.off[i]) changed++; for (let i = 1; i < P.raw.length; i += 4) if (P.raw[i] === 0) sky++; out.sky = { share: sky / (P.raw.length / 4), changed }; }
        { // and a slab floating well above the floor, seen from above, with two blocks on its far rim and a gap between them: the shade in the gap ends where the slab ends, and none of it gets onto the floor seen through it
            const slab = [-3, 3, 5, 6, -14, -8]; put([slab, [-3, -1, 6, 9, -14, -13], [0, 3, 6, 9, -14, -13]]); out.built.push(await ready()); const P = both(look(-0.5, FLOOR + 20, -2, 0, -1.1, 960, 540), 960, 540); let n = 0, dark = 0, worst = 0; eachFloor(P, null, (far, s) => { n++; worst = Math.max(worst, s); if (s > 0.02) dark++; }); out.slab = { n, dark, worst }; }

        { // what the pass makes of a matrix: points of the world, taken through the matrix to a pixel and a depth and back by the pass's own numbers, have to be as far from each other as they were
            const b = pass(480, 270), points = Array.from({ length: 14 }, (_, i) => [((i * 37) % 23) - 11, FLOOR - 6 + ((i * 17) % 13), -8 - ((i * 29) % 31)]); let worst = 0, n = 0;
            for (const [yaw, pitch, fov, sx, sy, r] of [[0, 0, 70, 0, 0, null], [0.3, -0.2, 100, 0, 0, null], [-0.25, 0.1, 45, 0.3, -0.2, null], [0, -0.1, 90, 0.2, 0.1, { u0: 0, v0: 0, u1: 0.5, v1: 1 }], [0.2, 0, 90, -0.2, 0, { u0: 0.5, v0: 0, u1: 1, v1: 1 }], [0, 0.1, 80, 0, 0.15, { u0: 0, v0: 0.5, u1: 1, v1: 1 }]]) {
                const m = look(1, FLOOR + 2, 9, yaw, pitch, 480, 270, fov).m; for (let k = 0; k < 4; k++) { m[4 * k] += sx * m[4 * k + 3]; m[4 * k + 1] += sy * m[4 * k + 3]; } b.setEyeRect(r); b.setView(m); const V = b._viewNow(), q = r || { u0: 0, v0: 0, u1: 1, v1: 1 };
                const seen = points.map((p) => { const c = [0, 1, 2, 3].map((i) => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]), u = q.u0 + (c[0] / c[3] * 0.5 + 0.5) * (q.u1 - q.u0), v = q.v0 + (c[1] / c[3] * 0.5 + 0.5) * (q.v1 - q.v0), z = 1 / ((c[2] / c[3] * 0.5 + 0.5) * V.toInvZ[0] + V.toInvZ[1]); return [(u * V.toView[0] + V.toView[2]) * z, (v * V.toView[1] + V.toView[3]) * z, z]; });
                for (let i = 0; i < points.length; i++) for (let j = 0; j < i; j++) { const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); worst = Math.max(worst, Math.abs(far(seen[i], seen[j]) / far(points[i], points[j]) - 1)); n++; } }
            b.setEyeRect(null); out.true_ = { worst, n }; }

        // 4. a headset: two eyes side by side in one picture, each lens shifted the other way, as headsets have them
        put([wall]); out.built.push(await ready()); { const W = 960, H = 480, b = pass(W, H), base = look(0, FLOOR + 3, -4, 0, -0.3, 480, 480, 90), eyes = [-1, 1].map((side) => { const c = look(side * 0.032, FLOOR + 3, -4, 0, -0.3, 480, 480, 90), m = c.m.slice(); for (let k = 0; k < 4; k++) m[4 * k] += side * 0.2 * m[4 * k + 3]; return { ...c, m }; });
            const draw = () => { fresh(b); eyes.forEach((e, i) => renderer.render(world.getVisibleChunks(), cam(e), { viewport: [i * 480, 0, 480, H] })); gl.disable(gl.DEPTH_TEST); };
            draw(); b.ssaoStrength = 0.85; eyes.forEach((e, i) => { b.setEyeRect({ u0: i / 2, v0: 0, u1: (i + 1) / 2, v1: 1 }); b.setView(e.m); b.apply({ x: i * 480, y: 0, width: 480, height: H }); }); b.setEyeRect(null); const raw = new Float32Array(b.halfW * b.halfH * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, b.ssaoFBO); gl.readPixels(0, 0, b.halfW, b.halfH, gl.RGBA, gl.FLOAT, raw); gl.enable(gl.DEPTH_TEST);
            // the shading's own pixels, eye by eye, as if each were a picture of its own: `off` is white and `on` is how open the pixel is
            const alone = (raw, W2, i, w, h, m) => { const P = { off: new Float32Array(w * h * 4).fill(1), on: new Float32Array(w * h * 4), raw: new Float32Array(w * h * 4), hw: w, hh: h, W: w, H: h, m }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (y * W2 + i * w + x) * 4, k = (y * w + x) * 4; P.on.fill(raw[q], k, k + 3); P.raw[k + 1] = raw[q + 1]; } return P; };
            const told = (P) => { let past = 0, dark = 0; eachFloor(P, wall, (far, s) => { if (far > 2.1) { past++; if (s > 0.02) dark++; } }); return { bins: bins(P), past, dark }; };
            out.eyes = eyes.map((e, i) => told(alone(raw, 480, i, 240, 240, e.m))); const mono = both(base, 480, 480); out.mono = told(alone(mono.raw, 240, 0, 240, 240, mono.m));
            // the seam: the left eye looks along an empty floor, the right one at a post that fills the rim of its picture next to the left one's
            put([[-60, -50, 0, 12, -14, 3]]); out.built.push(await ready()); const pair = [look(30, FLOOR + 3, 0, 0, -0.3, 480, 480, 90), look(-46, FLOOR + 3, 0, 0, -0.3, 480, 480, 90)]; fresh(b); pair.forEach((c, i) => renderer.render(world.getVisibleChunks(), cam(c), { viewport: [i * 480, 0, 480, H] })); gl.disable(gl.DEPTH_TEST);
            pair.forEach((c, i) => { b.setEyeRect({ u0: i / 2, v0: 0, u1: (i + 1) / 2, v1: 1 }); b.setView(c.m); b.apply({ x: i * 480, y: 0, width: 480, height: H }); }); b.setEyeRect(null); gl.bindFramebuffer(gl.FRAMEBUFFER, b.ssaoFBO); gl.readPixels(0, 0, b.halfW, b.halfH, gl.RGBA, gl.FLOAT, raw); gl.enable(gl.DEPTH_TEST); let across = 0, near = 0; for (let y = 0; y < 240; y++) for (let x = 120; x < 240; x++) if (raw[(y * 480 + x) * 4] < 0.99) across++; for (let y = 0; y < 240; y++) if (Math.abs(1 / raw[(y * 480 + 242) * 4 + 1] - 1 / raw[(y * 480 + 237) * 4 + 1]) > 0.5) near++; out.seam = { across, near }; }
        out.err2 = gl.getError();

        // 5. Bloom off. Snow glows, so it shows whether there is a glow; the picture itself has to be there either way.
        put([[-4, 4, 0, 4, -14, -10, VOXEL.SNOW]]); out.built.push(await ready()); { const W = 480, H = 270, b = pass(W, H), c = look(0, FLOOR + 3, 2, 0, -0.1, W, H), shot = (o) => { Object.assign(b, { _enabled: true, intensity: 0.7 }, o); scene(b, c, W, H); b.setView(c.m); b.apply(); gl.enable(gl.DEPTH_TEST); return read(W, H); };
            const glow = shot({}), none = shot({ intensity: 0 }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); const off = shot({ _enabled: false }), mean = (a) => a.reduce((s, v, i) => s + (i % 4 < 3 ? v : 0), 0) / (a.length * 0.75); out.bloom = { on: mean(glow), off: mean(off), same: off.every((v, i) => v === none[i]), differ: glow.filter((v, i) => v !== none[i]).length }; }
        out.err3 = gl.getError(); console.log = log; return out;
    });
} finally { await browser.close(); server.close(); }

if (r.none) { console.log("  ----  SKIPPED, and that is not a pass: this browser has no WebGL2 here"); process.exit(0); }
const f2 = (a) => a.map((v) => v.toFixed(2)).join(" ");
ok("everything is built and drawn, with no error from the page or the card", r.built.every(Boolean) && errors.length === 0 && [r.err1, r.err2, r.err3].every((e) => e === 0), errors.join(" | ").slice(0, 200) || `card: ${[r.err1, r.err2, r.err3].join()}`);
console.log("\n1. *** AN EMPTY FLOOR ***");
for (const W of [320, 960, 961]) { const f = r.floors.filter((o) => o.W === W); ok(`!! *** in a window ${W} pixels wide, from level to straight down, no pixel of the floor gets darker ***`, f.every((o) => o.n > 5000 && o.dark === 0), `${f.reduce((s, o) => s + o.dark, 0)} of ${f.reduce((s, o) => s + o.n, 0)} pixels, the worst by ${(100 * Math.max(...f.map((o) => o.worst))).toFixed(1)}%`); }
console.log("\n2. *** A CORNER *** (how much darker, by quarters of a unit from the wall)");
const down = (a) => a.slice(1, 6).every((v, i) => v <= a[i] + 0.012), gone = (a) => a.slice(8).every((v) => v < 0.01);
ok("!! *** the floor at the foot of a wall is shaded, less and less, and not at all beyond the shade's reach ***", r.wall[0] > 0.12 && r.wall[0] < 0.35 && r.wall[1] > 0.08 && down(r.wall) && gone(r.wall), f2(r.wall));
ok("...and so is the wall's own foot", r.wallSide[0] > 0.08 && r.wallSide[0] > r.wallSide[2] && r.wallSide[3] < 0.012 && r.wallSide[4] < 0.012, `${f2(r.wallSide)} at 0.3, 0.6, 1, 1.8 and 2.6 up`);
const like = (a, by) => a.slice(1, 6).every((v, i) => Math.abs(v - r.wall[i + 1]) < by);
ok("the shade belongs to the world, not to the picture: the same in a window half as wide, from closer, through a wide or a narrow lens, and in a square window", like(r.half, 0.05) && like(r.close, 0.05) && like(r.wide, 0.05) && like(r.narrow, 0.05) && like(r.square, 0.05), `at half a unit ${[r.wall, r.half, r.close, r.wide, r.narrow, r.square].map((a) => a[2].toFixed(2)).join(", ")}`);
ok("it is smooth: along the wall, two pixels next to each other never differ by much, so nothing is left of the pattern the shader looks around in", r.smooth.n > 20000 && r.smooth.worst < 0.05, `at most ${(100 * r.smooth.worst).toFixed(1)}%`);
ok("it fades out before the depth buffer runs out of distance, instead of stopping at a line", r.far[0][1] > 0.12 && r.far[1][1] < r.far[0][1] * 0.8 && r.far[1][1] > r.far[2][1] && r.far[2][1] > 0.01 && r.far[3][1] < r.far[2][1] * 0.8, r.far.map(([d, s]) => `${(100 * s).toFixed(0)}% at ${d} units`).join(", "));
ok("without a matrix the pass takes the engine's own lens, and gets the same picture", r.ownLens);
ok("any lens, any shift of it and any part of the picture: points taken to a pixel and back are as far from each other as in the world", r.true_.n === 546 && r.true_.worst < 0.002, `${r.true_.n} pairs, the worst off by ${(100 * r.true_.worst).toFixed(3)}%`);
console.log("\n3. *** WHAT STANDS IN FRONT IS NOT A CORNER ***");
ok("!! *** the floor seen past a pillar is untouched right up to its outline, further from its foot than the shade reaches ***", r.post.past > 100000 && r.post.darkPast === 0 && r.post.foot > 0.08, `${r.post.darkPast} of ${r.post.past} pixels, the worst by ${(100 * r.post.worst).toFixed(1)}%; at its foot ${(100 * r.post.foot).toFixed(0)}%`);
ok("...and so is the floor under a slab that floats above it, seen through a gap that is all in shade", r.slab.n > 100000 && r.slab.dark === 0, `${r.slab.dark} of ${r.slab.n} pixels, the worst by ${(100 * r.slab.worst).toFixed(1)}%`);
ok("...and so are the sky and a face right in front of you with the sky behind its rim", r.sky.share > 0.3 && r.sky.share < 0.7 && r.sky.changed === 0, `${r.sky.changed} values changed; sky in ${(100 * r.sky.share).toFixed(0)}% of the picture`);
console.log("\n4. a headset");
ok("each eye has its own lens: the floor stays as it is in both, and the corner gets the same shade as on a screen", r.eyes.every((e) => e.past > 20000 && e.dark === 0 && e.bins.slice(0, 6).every((v, i) => Math.abs(v - r.mono.bins[i]) < 0.05)) && r.mono.bins[0] > 0.2, `${r.eyes.map((e) => `${e.dark} of ${e.past} floor pixels, ${f2(e.bins.slice(0, 5))}`).join("; ")}; on a screen ${f2(r.mono.bins.slice(0, 5))}`);
ok("...and what stands at the rim of one eye's picture lays no shade on the other's, right beside it", r.seam.near > 100 && r.seam.across === 0, `${r.seam.across} pixels; the two differ in distance along ${r.seam.near} of 240 rows`);
console.log("\n5. *** BLOOM OFF ***"); const main = codeOnly(mainText(path.join(ENG, "main.js"))), start = main.indexOf("const _phOn = "), last = main.slice(start, main.indexOf("tvOverlay.render(tvWall", start));
ok("!! *** the frame reaches the screen with Bloom off, as it looks without the glow ***", r.bloom.off > 40 && r.bloom.same && r.bloom.differ > 1000, `mean brightness ${r.bloom.off.toFixed(0)} of 255, ${r.bloom.on.toFixed(0)} with the glow`);
ok("...and the engine sends every frame through the last pass, whichever effects are on", last.length > 500 && (last.match(/bloomPass\.apply\(\)/g) || []).length === 1 && /bloomPass\.outputFBO = _fxOn \? aaPass\.inputFBO : upIn;\s*bloomPass\.apply\(\);/.test(last) && !/_enabled/.test(last));
console.log(`\ncornerShade-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
