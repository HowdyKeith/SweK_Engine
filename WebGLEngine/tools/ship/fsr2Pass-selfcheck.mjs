// WebGLEngine/tools/ship/fsr2Pass-selfcheck.mjs -- 2027-01-01 -- FSR 2 in the main engine: the pass against its CPU twins, against a picture with 64 samples a pixel, then the engine running it.
//
// Run: node tools/ship/fsr2Pass-selfcheck.mjs        (headless Chromium: about a minute)
//
//   1  THE PARTS    render/fsr2Pass.js's first frame is render/temporalResolve.mjs's resolve and fx/fsr/fsr.js's RCAS; its jitter is render/jitter.mjs's; its motion is
//                   render/motionVectors.mjs's near the origin, and nothing at all for a still camera far from it; the camera gets its matrices back bit for bit
//   2  THE PICTURE  a small land of triangles, still, turned, walked through, strafed past pillars, far from the origin, and with something in it that moves by itself: at 4/9 of
//                   the pixels the pass is nearer to the right answer than native is, and than FSR 1; a still picture stays still; and a jump to another place leaves nothing behind
//   3  THE ENGINE   index.html with the switch moved: the chain, the sizes, a camera that is jittered for the scene and for nothing else, a TV wall and a headset without it
//
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { mainText } from "./mainText.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { startBridge, ENGINE_PAGE } from "./pageOpen.mjs";
import { fakeHeadset } from "./fakeHeadset.mjs";
import { rcasCPU } from "../../fx/fsr/fsr.js";
import { resolveJitterAwareCPU } from "../../render/temporalResolve.mjs";
import { motionVectorsCPU, mat4Invert } from "../../render/motionVectors.mjs";
import { jitterProjection, makeJitterState } from "../../render/jitter.mjs";
import { buildViewProj } from "../../camera/buildViewProj.js";
import { fsr2Reprojection, FSR2_SHARPNESS } from "../../render/fsr2Pass.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now(), J = JSON.stringify;
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + String(d).slice(0, 700) : ""}`); if (!c) fails++; };
console.log("fsr2Pass-selfcheck -- FSR 2 in the main engine\n\n1. THE PARTS, AGAINST THEIR CPU TWINS");

// (in the page) a small land of real triangles, drawn by whatever matrix the camera holds, and the right answer for it
const LAB = `async (opt) => {
        const [{ Fsr2Pass, ...M }, { Fsr1Pass }, { buildViewProj }] = await Promise.all(["/render/fsr2Pass.js", "/render/fsr1Pass.js", "/camera/buildViewProj.js"].map((u) => import(u)));
        const gl = document.createElement("canvas").getContext("webgl2", { antialias: false }), W = opt.W || 300, H = opt.H || 210, w = Math.floor(W * 2 / 3), h = Math.floor(H * 2 / 3);
        const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
        const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, "#version 300 es\\nlayout(location=0) in vec3 p; layout(location=1) in float k; uniform mat4 m; uniform vec3 eye, mv; out vec3 q; flat out int kind; void main() { kind = int(k); vec3 a = p; if (kind == 3) a += mv; q = p; gl_Position = kind == 0 ? (m * vec4(p * 400.0 + eye, 1.0)) : m * vec4(a, 1.0); if (kind == 0) gl_Position.z = gl_Position.w; }"));
        gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, "#version 300 es\\nprecision highp float; in vec3 q; flat in int kind; out vec4 c; void main() { if (kind == 0) { vec3 d = normalize(q); float s = step(0.5, fract(d.x * 9.0 + d.y * 13.0)) * step(0.5, fract(d.z * 9.0 - d.y * 5.0)); c = vec4(mix(vec3(0.45, 0.65, 0.9), vec3(0.95), s), 1.0); return; } vec3 g = floor(q * (kind == 1 ? 1.0 : 2.0) + 1e-3); float s = mod(g.x + g.y + g.z, 2.0); vec3 a = kind == 1 ? vec3(0.2, 0.5, 0.15) : kind == 2 ? vec3(0.7, 0.35, 0.2) : vec3(0.9, 0.1, 0.6); c = vec4(a * (0.55 + 0.45 * s), 1.0); }"));
        gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
        const v = [], box = (x0, y0, z0, x1, y1, z1, k) => { const P = (i) => [i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0]; for (const [a, b, c, d] of [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]) for (const i of [a, b, c, a, c, d]) v.push(...P(i), k); };
        const o = opt.at || [0, 0, 0], B = (x0, y0, z0, x1, y1, z1, k) => box(x0 + o[0], y0 + o[1], z0 + o[2], x1 + o[0], y1 + o[1], z1 + o[2], k);
        box(-1, -1, -1, 1, 1, 1, 0); B(-60, -1, -60, 60, 0, 30, 1); for (const [x, z] of [[-6, -14], [-2, -6], [2, -11], [5, -5], [8, -20], [-9, -25], [0, -30]]) B(x, 0, z, x + 1, 5, z + 1, 2); if (opt.mover) B(-1, 0.5, -4, 0, 1.5, -3, 3);
        const vao = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12); gl.bindVertexArray(null);
        const target = (a, b) => { const tex = gl.createTexture(), dep = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, a, b); gl.bindTexture(gl.TEXTURE_2D, dep); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, a, b); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dep, 0); return { tex, dep, fbo, w: a, h: b }; };
        const low = target(w, h), big = target(W, H), out = target(W, H), read = (t) => { const b = new Uint8Array(t.w * t.h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo); gl.readPixels(0, 0, t.w, t.h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
        const look = (c, p) => { c.viewEye = { x: p.x + o[0], y: p.y + o[1], z: p.z + o[2] }; buildViewProj(c.viewProj, c.viewEye, p.yaw || 0, p.pitch || 0, p.fov || Math.PI / 4, 0.1, 1000, W / H, c.viewMatrix, c.projMatrix); return c; }, cam = () => ({ viewProj: new Float32Array(16), viewMatrix: new Float32Array(16), projMatrix: new Float32Array(16) });
        const draw = (t, c, mv = 0) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo); gl.viewport(0, 0, t.w, t.h); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog); gl.uniformMatrix4fv(gl.getUniformLocation(prog, "m"), false, c.viewProj); gl.uniform3f(gl.getUniformLocation(prog, "eye"), c.viewEye.x, c.viewEye.y, c.viewEye.z); gl.uniform3f(gl.getUniformLocation(prog, "mv"), mv, 0, 0); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, v.length / 4); gl.bindVertexArray(null); };
        // the right answer: 8 x 8 samples in every display pixel
        const truth = (p, mv) => { const s = new Float32Array(W * H * 3); for (let k = 0; k < 64; k++) { const c = look(cam(), p), dx = ((k % 8 + 0.5) / 8 - 0.5) * 2 / W, dy = (((k >> 3) + 0.5) / 8 - 0.5) * 2 / H; for (let i = 0; i < 16; i += 4) { c.viewProj[i] += dx * c.viewProj[i + 3]; c.viewProj[i + 1] += dy * c.viewProj[i + 3]; } draw(big, c, mv); const b = read(big); for (let i = 0, j = 0; i < b.length; i += 4) { s[j++] += b[i] / 64; s[j++] += b[i + 1] / 64; s[j++] += b[i + 2] / 64; } } return s; };
        const dB = (b, t, E = 4) => { let s = 0, n = 0; for (let y = E; y < H - E; y++) for (let x = E; x < W - E; x++) for (let c = 0; c < 3; c++) { const d = b[(y * W + x) * 4 + c] - t[(y * W + x) * 3 + c]; s += d * d; n++; } return 10 * Math.log10(65025 * n / s); };
        const stretch = (b) => { const r = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5) * w / W - 0.5, q = (y + 0.5) * h / H - 0.5, a = Math.floor(u), e = Math.floor(q), f = u - a, g = q - e, at = (i, j, c) => b[(Math.min(h - 1, Math.max(0, j)) * w + Math.min(w - 1, Math.max(0, i))) * 4 + c]; for (let c = 0; c < 3; c++) r[(y * W + x) * 4 + c] = (at(a, e, c) * (1 - f) + at(a + 1, e, c) * f) * (1 - g) + (at(a, e + 1, c) * (1 - f) + at(a + 1, e + 1, c) * f) * g; } return r; };
        const copy = (from, pass) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from.fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, pass.inputFBO); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); };
        const make = () => { const p = new Fsr2Pass(gl); p.resize(w, h, W, H); p.outputFBO = out.fbo; return p; }, one = new Fsr1Pass(gl); one.resize(w, h, W, H); one.outputFBO = out.fbo;
        const step = (pass, p, mv = 0, jit = null) => { const c = look(cam(), p); pass.begin(c, jit); draw(low, c, mv); pass.end(c); copy(low, pass); pass.render(low.dep); return c; };
        const F = new Float32Array(W * H * 4), float = (fbo) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, F); return Array.from(F); };
        return { M, Fsr2Pass, gl, float, W, H, w, h, low, big, out, read, look, cam, draw, truth, dB, stretch, copy, make, one, step };
    }`;
const START = { x: 0, y: 2.2, z: 6, pitch: -0.05 };

const cam = (p) => { const viewProj = new Float32Array(16), viewEye = { x: p.x, y: p.y, z: p.z }; buildViewProj(viewProj, viewEye, p.yaw || 0, p.pitch || 0, p.fov || 0.8, 0.1, 1000, 1.5); return { vp: viewProj, eye: [p.x, p.y, p.z] }; };
const at = (m, v) => [0, 1, 2, 3].map((r) => m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2] + m[12 + r] * v[3]);
{
    const was = cam({ x: 1, y: 2, z: 3, yaw: 0.3, pitch: -0.1 }), now = cam({ x: 1.3, y: 2.1, z: 2.6, yaw: 0.34, pitch: -0.13, fov: 0.83 }), r = fsr2Reprojection(now.vp, was.vp, now.eye, was.eye), w = 24, h = 16;
    const depth = Float32Array.from({ length: w * h }, (_, i) => 1 - 0.1 / (1 + (i * 7919) % 300)), twin = motionVectorsCPU(depth.map((d) => 2 * d - 1), w, h, mat4Invert(now.vp), was.vp).data;   // its v runs down and its depth is clip space's
    let worst = 0, n = 0, far = 0, sky = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, u = (x + 0.5) / w, v = (y + 0.5) / h, q = at(r.back, [u * 2 - 1, 1 - v * 2, depth[i] * 2 - 1, 1]); if (!twin[i * 4 + 2]) continue; n++; worst = Math.max(worst, Math.abs(q[0] / q[3] / 2 + 0.5 - u - twin[i * 4]) * 1200, Math.abs(0.5 - q[1] / q[3] / 2 - v - twin[i * 4 + 1]) * 800); }
    for (const d of [1, 8, 90, 700]) { const f = [Math.sin(0.34) * Math.cos(-0.13), Math.sin(-0.13), -Math.cos(0.34) * Math.cos(-0.13)], c = at(now.vp, [...now.eye.map((e, i) => e + d * f[i]), 1]), inv = (c[2] / c[3] / 2 + 0.5) * r.toInvW[0] + r.toInvW[1]; far = Math.max(far, Math.abs(1 / inv / d - 1)); }
    ok("!! the camera's motion is render/motionVectors.mjs's near the origin, to a fiftieth of a pixel at 1200 x 800, through a turn, a step and a change of lens; and the distance read back from the depth is the distance", n > 350 && worst < 0.02 && far < 0.01, `worst ${worst.toFixed(4)} px over ${n}; distance off by ${(far * 100).toFixed(3)} %`);
    const P = { x: 5000, y: 90, z: -7000, yaw: 2.1, pitch: -0.2 }, s = cam(P), still = fsr2Reprojection(s.vp, s.vp, s.eye, s.eye), old = mat4Multiply64(s.vp, mat4Invert(s.vp)), off = (m) => { let e = 0; for (const d of [0.9, 0.99, 0.999, 0.9999]) for (const x of [-0.9, 0.3]) { const q = at(m, [x, 0.5, d * 2 - 1, 1]); e = Math.max(e, Math.abs(q[0] / q[3] - x) * 600, Math.abs(q[1] / q[3] - 0.5) * 400); } return e; };
    ok("!! *** A STILL CAMERA FAR FROM THE ORIGIN HAS NO MOTION ***: 32-bit matrices times their inverse see one there", off(still.back) < 1e-3, `${off(still.back).toExponential(1)} px; by the whole matrix's 32-bit inverse ${off(old).toExponential(1)} px`);
    const a = cam({ x: 0, y: 2, z: 0, yaw: 0.2 }), b = cam({ x: 9, y: 5, z: -30, yaw: 0.2 }), c = cam({ x: 9, y: 5, z: -30, yaw: 0.25 }), q1 = fsr2Reprojection(b.vp, a.vp, b.eye, a.eye), q2 = fsr2Reprojection(c.vp, a.vp, c.eye, a.eye), p1 = at(q1.sky, [0.3, 0.2, 1, 1]), p2 = at(q2.sky, [0.3, 0.2, 1, 1]), place = at(q1.back, [0.3, 0.2, 0.9999, 1]); sky = Math.hypot(p1[0] / p1[3] - 0.3, p1[1] / p1[3] - 0.2);
    ok("!! the sky does not shift on a walk, however long, and does on a turn; a place at the far end of the land shifts on both", sky < 1e-5 && Math.abs(p2[0] / p2[3] - 0.3) > 0.05 && Math.abs(place[0] / place[3] - 0.3) > 0.005, J([sky, p2[0] / p2[3], place[0] / place[3]]));
}
function mat4Multiply64(a, b) { const o = new Float64Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }

const partsRun = runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, args: { START }, script: `async ({ START }) => {
        const L = await (${LAB})({ W: 90, H: 63 }), { gl, w, h } = L, out = []; gl.getExtension("EXT_color_buffer_float");
        for (const jit of [[0.3, -0.45], [-0.2, 0.1], [0, 0]]) { const p = L.make(), c = L.look(L.cam(), START), before = [c.viewProj, c.projMatrix, c.viewMatrix].map((m) => Array.from(m)); p.begin(c, jit); const held = [c.viewProj, c.projMatrix, c.viewMatrix].map((m) => Array.from(m)), plain = Array.from(p.viewProj); L.draw(L.low, c); p.end(c); const after = [c.viewProj, c.projMatrix, c.viewMatrix].map((m) => Array.from(m));
            L.copy(L.low, p); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 3, 3); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); p.render(L.low.dep); out.push({ jit, before, held, after, plain, none: p.viewProj, src: Array.from(L.read(L.low)), hist: L.float(p.hist[1].fbo), rcas: Array.from(L.read(L.out)), sharp: p.sharpness }); }
        const made = [0, 0], mk = gl.createTexture.bind(gl), rm = gl.deleteTexture.bind(gl); gl.createTexture = () => (made[0]++, mk()); gl.deleteTexture = (t) => (made[1]++, rm(t));
        const p = new L.Fsr2Pass(gl), none = [made[0], p.inputFBO, p.settling]; p.render(L.low.dep); p.resize(w, h, 90, 63); const n = made[0]; p.resize(w, h, 90, 63); const same = made[0] === n; p.outputFBO = L.out.fbo;
        const seq = []; for (let i = 0; i < 20; i++) { L.step(p, START); seq.push([...p.last.jit, p.settling]); } p.release(); p.render(L.low.dep);
        return { w, h, out, seq, none, n, same, left: made[0] - made[1], gone: p.inputFBO, err: gl.getError() };
    }` });
const picture = (names) => runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, args: { START, names }, script: `async ({ START, names }) => {
        const LAB = ${LAB}, out = {}, mean = (a) => a.reduce((p, q) => p + q, 0) / a.length;
        const R = { still: [() => START, 40], turned: [(i) => ({ ...START, yaw: i * 0.01 }), 24], walked: [(i) => ({ ...START, z: 8 - i * 0.08 }), 30], strafed: [(i) => ({ ...START, x: -2 + i * 0.12 }), 30], stopped: [(i) => ({ ...START, x: -2 + Math.min(i, 12) * 0.12 }), 32], far: [() => START, 40, [2000, 60, -3000]], mover: [() => START, 30, null, (i) => -2 + i * 0.1], flown: [(i) => ({ x: i * 6, y: 60, z: 0, pitch: 0.5 }), 24], jump: [(i) => (i < 20 ? START : { ...START, x: 30, z: -8, yaw: 1.2 }), 21] };
        for (const k of names) { const [f, n, at, mv] = R[k], L = await LAB({ at, mover: !!mv }), A = L.make(), last = k === "jump" ? 1 : 6, s = { native: [], fsr1: [], fsr2: [] }; let was = null, moved = 0;
            for (let i = 0; i < n; i++) { const m = mv ? mv(i) : 0; L.step(A, f(i), m); if (i < n - last - 1) continue; const a = L.read(L.out); if (was) for (let j = 0; j < a.length; j++) moved += Math.abs(a[j] - was[j]) > 16; was = a; if (i < n - last) { moved = 0; continue; }
                const t = L.truth(f(i), m), c = L.look(L.cam(), f(i)); s.fsr2.push(L.dB(a, t)); L.draw(L.low, c, m); L.copy(L.low, L.one); L.one.render(); s.fsr1.push(L.dB(L.read(L.out), t)); L.draw(L.big, c, m); s.native.push(L.dB(L.read(L.big), t)); }
            out[k] = { ...Object.fromEntries(Object.entries(s).map(([q, v]) => [q, mean(v)])), moved: 100 * moved / last / (L.W * L.H * 3), err: L.gl.getError() };
            if (k === "jump") { const B = L.make(), p = f(20), t = L.truth(p), c = L.look(L.cam(), p); B.begin(c, A.last.jit); L.draw(L.low, c); B.end(c); L.copy(L.low, B); B.render(L.low.dep); out.jump.alone = L.dB(L.read(L.out), t); } }
        return out;
    }` });

// the page with its own server behind it: without one the engine shows an empty stage
const engine = async () => {
    const pw = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(pw); if (skip) return { reason: skip };
    const bridge = await startBridge(ENG), browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args });
    try {
        const page = await browser.newPage({ viewport: { width: 900, height: 600 } }), errors = []; page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]));
        await page.addInitScript(fakeHeadset, { width: 420, height: 450 });
        await page.goto(`${bridge.base}/${ENGINE_PAGE}?upscaler=fsr2`, { waitUntil: "domcontentloaded", timeout: 60000 });
        await page.waitForFunction(() => window.world && window.camera && window.renderer && window._stage && window.gridWorld && window._engineBooting === false && window.time?.hour && window.distantHills && window.landTrees && window.phosphor && window.swek?.upscaler, null, { timeout: 120000, polling: 200 });
        const result = await page.evaluate(async () => {
            const w = window, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), cv = document.getElementById("glCanvas"), gl = w.renderer.gl, cam = w.camera;
            try { w.gridWorld.off(); } catch { /* not on */ } try { w._stage.leave(); } catch { /* no stage */ }
            w.streamer?.setEnabled?.(true); w._autoCamEnabled = false; w.time.pause(); w.time.set(13); w.distantHills.set(false); w.landTrees.set(false); w._gfxSettings.grass = false; w._gfxSettings.particles = false;
            let X = 0; const stand = () => { let y = 120; while (y > 0 && !w.world.getVoxel(0, y, 0)) y--; w._autoCamEnabled = false; Object.assign(cam.position, { x: X, y: (y || 20) + 14, z: 30 }); cam.yaw = 0; cam.pitch = -0.35; };
            let left = -1; for (let i = 0; i < 200; i++) { stand(); await sleep(200); left = 0; for (const [id] of w.world.chunks) if (!w.renderer.meshes.has(id)) left++; if (!left && w.world.chunks.size > 8 && i > 8) break; }
            const [{ Fsr2Pass }, { Fsr1Pass }, { BloomPass }, { FxaaPass }, { PhosphorPass }] = await Promise.all(["/render/fsr2Pass.js", "/render/fsr1Pass.js", "/render/bloomPass.js", "/render/fxaaPass.js", "/render/phosphorPass.js"].map((u) => import(u)));
            let log = null, frames = [], pass = null, labels = null; const V = () => Array.from(cam.viewProj), real = w.worldLabels?.updateAll; if (w.worldLabels) w.worldLabels.updateAll = function (m, ...a) { labels = Array.from(m); return real.call(this, m, ...a); };
            const wrap = (C, fn, name) => { const was = C.prototype[fn]; C.prototype[fn] = function (...a) { if (this.gl.canvas !== cv || !log || (name !== "fsr2" && name !== "fsr1" && name !== "bloom" && !this.enabled)) return was.apply(this, a); if (name === "fsr2") pass = this;
                log.push({ name, w: this.width, h: this.height, W: this.outWidth, H: this.outHeight, in: this.inputFBO || null, to: this.outputFBO || null, vp: V(), labels, known: name === "fsr2" && !!this.last }); const r = was.apply(this, a); if (!this.outputFBO) { frames.push(log); log = []; } return r; }; };
            wrap(BloomPass, "apply", "bloom"); wrap(Fsr2Pass, "render", "fsr2"); wrap(Fsr1Pass, "render", "fsr1"); wrap(FxaaPass, "render", "fxaa"); wrap(PhosphorPass, "render", "crt");
            // what the land is drawn with
            const draw = w.renderer.render; let drawn = []; w.renderer.render = function (v, c, ...a) { if (c === cam) drawn.push([V(), Array.from(cam.projMatrix)]); return draw.call(this, v, c, ...a); };
            const run = async (n) => { stand(); await sleep(150); stand(); frames = []; drawn = []; log = []; for (let i = 0; i < 600 && frames.length < n; i++) { stand(); await sleep(15); } const f = frames.slice(0, n), d = drawn.slice(0, n); log = null; const last = f[f.length - 1] || [];
                return { n: f.length, d: d.map((x) => x[0]), chain: last.map((e) => ({ name: e.name, w: e.w, h: e.h, W: e.W, H: e.H, known: e.known, to: e.to ? (last.find((x) => x.in === e.to) || {}).name || "?" : "screen" })), vp: f.map((x) => x[0].vp), labels: f.map((x) => x[0].labels), size: gl.swekSceneSize && [...gl.swekSceneSize], canvas: [cv.width, cv.height] }; };
            const shot = () => new Promise((done) => { const was = Fsr2Pass.prototype.render, one = BloomPass.prototype.apply, grab = () => { const W = cv.width, H = cv.height, b = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); Fsr2Pass.prototype.render = was; BloomPass.prototype.apply = one; done(b); }; Fsr2Pass.prototype.render = function (d) { was.call(this, d); grab(); }; BloomPass.prototype.apply = function (...a) { const r = one.apply(this, a); if (!this.outputFBO) grab(); return r; }; });
            const gap = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length * 4 / 3; }, use = (id) => w.swek.upscaler.set(id);
            const R = { left, chunks: w.world.chunks.size, start: w.swek.upscaler.get(), list: w.swek.upscaler.list().filter((m) => m.ok).map((m) => m.id) };
            R.fsr2 = await run(20); const a = await shot(), a2 = await shot(); use("native"); R.native = await run(2); const b = await shot(); R.freed = !pass.inputFBO; R.gap = [gap(a, a2), gap(a, b)];
            w.phosphor.set(true); w._gfxSettings.fxaa = true; use("fsr2"); R.all = await run(2); use("fsr1"); R.one = await run(2); R.freedByOne = !pass.inputFBO; w.phosphor.set(false); w._gfxSettings.fxaa = false; use("fsr2"); R.back = await run(1);
            const key = () => w.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyT", key: "t", bubbles: true })); key(); await sleep(400); R.wall = { size: gl.swekSceneSize, pass: !!pass.inputFBO }; key(); key(); R.unwall = await run(3);
            const dev = w.headsetDev; stand(); dev.at = [cam.position.x, cam.position.y, cam.position.z]; R.entered = (await w.swekVR.enter()).ok; for (let i = 0, ms = performance.now(); i < 2; i++) { for (let k = 0; k < 100 && !dev.session?.waiting.size; k++) await sleep(20); dev.frame(ms += 14); } R.vr = { size: gl.swekSceneSize, pass: !!pass.inputFBO }; await w.swekVR.exit(); R.out = await run(2);
            return R;
        });
        return { result, errors };
    } finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); await bridge.stop(); }
};
// three browsers at once: the parts, half the pictures each time, and the engine, none of which times anything
const engineRun = engine().catch((e) => ({ reason: e.message })), picA = picture(["still", "walked", "far", "jump"]), picB = picture(["turned", "strafed", "stopped", "mover", "flown"]);

{
    const r = await partsRun, R = r.result; ok("   the pass compiles and runs in WebGL2, and leaves no GL error", r.ok && R && R.err === 0, r.reason || "");
    if (R) {
        const f32 = (b) => Float32Array.from(b, (v) => v / 255), worst = (a, b, only = 3) => { let m = 0; for (let i = 0; i < a.length; i++) if (i % 4 < only) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };
        const e = R.out.map((o) => worst(o.hist, resolveJitterAwareCPU({ src: f32(o.src), rw: R.w, rh: R.h, dw: 90, dh: 63, jitter: o.jit.map((v) => -v) }).data) * 255), s = R.out.map((o) => worst(o.rcas, rcasCPU(Float32Array.from(o.hist), 90, 63, FSR2_SHARPNESS).data.map((v) => 255 * Math.min(1, Math.max(0, v)))));
        ok("!! *** ONE FRAME ALONE IS render/temporalResolve.mjs's RESOLVE OF ITS JITTERED SAMPLES, AND THEN RCAS ***, whatever blend and scissor the frame left on", e.every((v) => v < 0.6) && s.every((v) => v < 1.1), `${e.map((v) => v.toFixed(3)).join(", ")} and ${s.map((v) => v.toFixed(3)).join(", ")} of 255`);
        const same = (a, b) => a.every((m, i) => m.every((v, k) => v === b[i][k])), jit = R.out.map((o) => worst(o.held[0], jitterProjection(Float32Array.from(o.before[0]), o.jit[0], -o.jit[1], R.w, R.h), 4));
        ok("!! begin() moves viewProj and projMatrix as render/jitter.mjs's jitterProjection would and leaves the view alone; end() gives every bit back; between them the pass holds the matrix without it", jit.every((v) => v < 1e-5) && R.out.every((o) => same(o.before, o.after) && same([o.before[2]], [o.held[2]]) && same([o.before[0]], [o.plain]) && o.none === null) && R.out[0].held[1].some((v, i) => v !== R.out[0].before[1][i]), J(jit));
        const st = makeJitterState(1.5); ok("!! the jitter goes round in 18 frames (8 times 1.5 squared), no two alike, all within half a pixel; a picture rests once it has gone round", st.phaseCount === 18 && new Set(R.seq.slice(0, 18).map((q) => q[0] + "," + q[1])).size === 18 && R.seq[18][0] === R.seq[0][0] && R.seq.every((q) => Math.abs(q[0]) <= 0.5 && Math.abs(q[1]) <= 0.5) && R.seq[17][2] === true && R.seq[19][2] === false, J(R.seq.map((q) => q[2] ? 1 : 0).join("")));
        ok("!! no textures before the first resize, five after it, none made again for the same size, none left after release(), when render() draws nothing", R.none[0] === 0 && !R.none[1] && !R.none[2] && R.n === 5 && R.same && R.left === 0 && !R.gone, J([R.none, R.n, R.same, R.left]));
    }
}

console.log("\n2. THE PICTURE, AGAINST 64 SAMPLES A PIXEL (dB over the last six frames)");
{
    const [a, b] = await Promise.all([picA, picB]), P = { ...a.result, ...b.result }, f = (v) => v.toFixed(2);
    ok("   all nine drawn, and no GL error", Object.keys(P).length === 9 && Object.values(P).every((p) => p.err === 0), a.reason || b.reason || "");
    const FLOOR = { still: 34.7, turned: 31.7, walked: 30.9, strafed: 31.6, stopped: 34.8, far: 34.4, mover: 31.9, flown: 39 };
    for (const [k, v] of Object.entries(FLOOR)) if (P[k]) ok(`!! ${{ still: "*** STANDING STILL", turned: "*** TURNING", walked: "*** WALKING", strafed: "*** PAST PILLARS, which uncover what stood behind them", stopped: "*** A STEP AFTER STOPPING", far: "*** STANDING STILL 3600 FROM THE ORIGIN", mover: "*** SOMETHING MOVES BY ITSELF, and has no vector", flown: "*** FLYING FAST UNDER THE SKY" }[k]}, 4/9 OF THE PIXELS ARE NEARER THE ANSWER THAN ALL OF THEM ***`, P[k].fsr2 > v && P[k].fsr2 > P[k].native + 1.2 && P[k].fsr2 > P[k].fsr1 + 4, `FSR 2 ${f(P[k].fsr2)}, native ${f(P[k].native)}, FSR 1 ${f(P[k].fsr1)}`);
    if (P.still) ok("!! a still picture stays still: under 0.35 % of it (0.45 far from the origin) changes by more than 16 of 255 from one frame to the next", P.still.moved < 0.35 && P.far.moved < 0.45, `${f(P.still.moved)} %, far from the origin ${f(P.far.moved)} %`);
    if (P.jump) ok("!! a jump to another place: the first frame there is as good as one with no history", P.jump.fsr2 > P.jump.alone - 0.3, `${f(P.jump.fsr2)} against ${f(P.jump.alone)}`);
}

console.log("\n3. THE ENGINE, RUNNING IT");
{
    const r = await engineRun;
    if (!r.result) ok("the engine ran (no browser here: NOT A PASS)", false, r.reason);
    else {
        const R = r.result, names = (x) => x.chain.map((c) => c.name + ">" + c.to).join(" "), line = (x) => x.chain.map((c) => `${c.name} ${c.w}x${c.h}${c.W ? " -> " + c.W + "x" + c.H : ""} -> ${c.to}`).join(", "), eq = (a, b) => a && b && a.every((v, i) => v === b[i]), many = (l) => new Set(l.map((m) => m.join())).size;
        ok("   the engine is up with a land built, on FSR 2 from the address, and no page error", !r.errors.length && R.left === 0 && R.chunks > 8 && R.start === "fsr2" && R.list.join() === "native,bilinear,fsr1,fsr2", `${R.chunks} chunks, ${J(R.list)} ${r.errors.slice(0, 2).join("; ")}`);
        ok("!! *** THE CANVAS KEEPS ITS 900 x 600, THE SCENE AND BLOOM ARE 600 x 400, AND THE PASS TAKES ONE TO THE OTHER, WITH A HISTORY ***", J(R.fsr2.canvas) === "[900,600]" && J(R.fsr2.size) === "[600,400]" && names(R.fsr2) === "bloom>fsr2 fsr2>screen" && R.fsr2.chain.every((c) => c.w === 600 && c.h === 400) && R.fsr2.chain[1].W === 900 && R.fsr2.chain[1].H === 600 && R.fsr2.chain[1].known, line(R.fsr2));
        ok("!! *** THE LAND IS DRAWN FROM A CAMERA THAT MOVES EVERY FRAME, AND NOTHING ELSE SEES IT MOVE ***: one matrix after the scene, the same for the labels, eighteen in it", R.fsr2.n === 20 && many(R.fsr2.d) === 18 && many(R.fsr2.vp) === 1 && R.fsr2.labels.every((m) => eq(m, R.fsr2.vp[0])) && !R.fsr2.d.some((m) => eq(m, R.fsr2.vp[0])), `${many(R.fsr2.d)} in the scene, ${many(R.fsr2.vp)} after it, ${many(R.fsr2.labels)} for the labels`);
        ok("!! native's camera does not move, and its picture is the same land; from one frame to the next FSR 2's hardly changes", many(R.native.d) === 1 && eq(R.native.d[0], R.native.vp[0]) && R.gap[1] < 12 && R.gap[0] < 1.5, `of 255: ${R.gap[0].toFixed(2)} from itself, ${R.gap[1].toFixed(2)} from native`);
        ok("!! with FXAA and the CRT on it stands for the anti-aliasing too, and the CRT comes after it at 900 x 600; FSR 1 still has its FXAA; each gives its textures back when the switch leaves it", names(R.all) === "bloom>fsr2 fsr2>crt crt>screen" && R.all.chain[2].w === 900 && names(R.one) === "bloom>fxaa fxaa>fsr1 fsr1>crt crt>screen" && names(R.native) === "bloom>screen" && R.freed && R.freedByOne, `${line(R.all)}; ${names(R.one)}`);
        ok("!! a TV wall and a headset turn it off, and out of each it starts again", R.wall.size === null && !R.wall.pass && names(R.unwall) === "bloom>fsr2 fsr2>screen" && R.entered && R.vr.size === null && !R.vr.pass && names(R.out) === "bloom>fsr2 fsr2>screen", J([R.wall, R.vr]));
    }
    const m = mainText(path.join(ENG, "main.js"));
    ok("   where the shaders do not compile the switch goes to the browser stretch and the stored choice stays", /\(!fsr2Pass\.ok && window\.__swekEngineUpscaler\?\.get\(\) === "fsr2"\)\) window\.__swekEngineUpscaler\.set\("bilinear", \{ from: "no-fsr1", persist: false \}\);/.test(m));
    ok("   content throttling does not stop a picture that is still gathering", /frameDirty\.addSource\("fsr2", \(\) => !!fsr2Pass\?\.settling\);/.test(m));
}

console.log(`\n${fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"} (${Date.now() - t0} ms)`);
process.exit(fails ? 1 : 0);

// SABOTAGE LOG, 2027-01-01: 29 mutants, each in a worktree of its own, and an unchanged control (green). 19 of the pass, 17 RED: the resolve's jitter negated; the
// uncovered question never asked, and asked strictly of a still camera; no box; the nearest of nine and not of four; a history that never forgets; one read off the
// picture's edge; one read bilinearly; the eye's step backwards; the distances not swapped; textures kept by release(); projMatrix not given back; scissor left on; the
// jitter never advanced, and turned upside down; a picture that never rests; and the sky moved as a place, which was GREEN until the fast flight was added for it.
// TWO GREEN, AND LEFT SO: the jitter left out of where a pixel was (it is taken off both ends of the same motion, so only the motion's change over half a pixel
// remains) and out of where the last distances are read (half a pixel, in a question that allows for a pixel). Both are there because they are right, not because a
// picture here shows them. 10 of the engine, ALL RED: the camera not given back; not jittered; FXAA before it; the labels jittered; textures kept when the switch
// leaves; a TV wall and a headset that keep it on; the CRT skipped; the scene at the canvas's size; and the canvas at the scene's.
