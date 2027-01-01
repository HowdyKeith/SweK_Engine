// WebGLEngine/tools/ship/fsr2Pass-selfcheck.mjs -- 2027-01-01 -- FSR 2 in the main engine: the pass against its CPU twins, against a picture with 64 samples a pixel, then the engine running it.
//
// Run: node tools/ship/fsr2Pass-selfcheck.mjs        (headless Chromium: about a minute)
//
//   1  THE PARTS    render/fsr2Pass.js's first frame is render/temporalResolve.mjs's resolve and fx/fsr/fsr.js's RCAS; its jitter is render/jitter.mjs's; its motion is
//                   render/motionVectors.mjs's near the origin, and nothing at all for a still camera far from it; the camera gets its matrices back bit for bit
//   2  THE PICTURE  a small land of triangles, still, turned, walked through, strafed past pillars, far from the origin, and with something in it that moves by itself: at 4/9 of
//                   the pixels the pass is nearer to the right answer than native is, and than FSR 1; a still picture stays still; and a jump to another place leaves nothing behind
//   1b THE BOXES     the engine's own debris, ragdolls and a turned mesh, in node
//   2b THE MOVERS    a box that slides, turns, does both, and is followed by the camera: with its vector its own pixels are as near to the right answer as native's, and without
//                   it far from it; water and sparks, which have none, lose their history instead of their looks
//   2d SWAY          the engine's own grass and clouds, told where they were and not told
//   2c THE LOCKS     wires of a third of a scene pixel, against a pass whose locks are wiped every frame: their own pixels, the whole picture, and how much they shimmer
//   3  THE ENGINE   index.html with the switch moved: the chain, the sizes, a camera that is jittered for the scene and for nothing else, a TV wall and a headset without it
//
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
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
import { Movers, seeScene, seeMore, bonesIn, boneBoxes, invertBox } from "../../render/fsr2Movers.js";
import { buildProceduralTestRig } from "../../gpu/proceduralTestRig.js";
import { SkeletalAnimator } from "../../gpu/SkeletalAnimator.js";
import { TURRET_GEOM } from "../../render/turretRenderer.js";
import { VoxelDebrisSystem } from "../../world/voxelDebrisSystem.js";
import { CivilianRagdollSystem } from "../../simulation/CivilianRagdollSystem.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now(), J = JSON.stringify;
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + String(d).slice(0, 700) : ""}`); if (!c) fails++; };
console.log("fsr2Pass-selfcheck -- FSR 2 in the main engine\n\n1. THE PARTS, AGAINST THEIR CPU TWINS");

// (in the page) a small land of real triangles, drawn by whatever matrix the camera holds, and the right answer for it
const LAB = `async (opt) => {
        opt.T = await import("/render/fsr2Movers.js");
        const [{ Fsr2Pass, ...M }, { Fsr1Pass }, { buildViewProj }] = await Promise.all(["/render/fsr2Pass.js", "/render/fsr1Pass.js", "/camera/buildViewProj.js"].map((u) => import(u)));
        const gl = document.createElement("canvas").getContext("webgl2", { antialias: false }), W = opt.W || 300, H = opt.H || 210, w = Math.floor(W * 2 / 3), h = Math.floor(H * 2 / 3);
        const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
        const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, "#version 300 es\\nlayout(location=0) in vec3 p; layout(location=1) in float k; uniform mat4 m; uniform vec3 eye, mid; uniform vec2 mv; out vec3 q; flat out int kind; uniform float t; void main() { kind = int(k); vec3 a = p; if (kind == 5) a = vec3(sin(p.x * 91.0) * 3.0 + p.z, mod(p.x * 1.37 - t * 1.5, 4.0) + p.y, -2.0 - 6.0 * fract(p.x * 0.317)); if (kind == 6) { a.x += t; if (t > 90.0) a = vec3(0.0, -50.0, 0.0); } if (kind == 3) { float s = sin(mv.y), c = cos(mv.y); a -= mid; a = vec3(c * a.x + s * a.z, a.y, c * a.z - s * a.x) + mid; a.x += mv.x; } q = p; gl_Position = kind == 0 ? (m * vec4(p * 400.0 + eye, 1.0)) : m * vec4(a, 1.0); if (kind == 0) gl_Position.z = gl_Position.w; }"));
        gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, "#version 300 es\\nprecision highp float; in vec3 q; flat in int kind; out vec4 c; uniform float t; uniform float lit, fog; void col(); void main() { col(); c.rgb = mix(c.rgb, vec3(0.85), fog); } void col() { if (kind == 6) { c = vec4((q.x + q.z * 7.0 > -79.5 ? vec3(0.95, 0.9, 0.7) : vec3(0.05)) * lit, 1.0); return; } if (kind == 5) { c = vec4(1.0, 0.8, 0.3, 1.0); return; } if (kind == 4) { float s = sin(q.x * 3.0 + t * 2.0) * sin(q.z * 4.0 - t * 1.4); c = vec4(mix(vec3(0.05, 0.25, 0.5), vec3(0.5, 0.75, 0.9), smoothstep(0.2, 0.5, s)), 0.65); return; } if (kind == 0) { vec3 d = normalize(q); float s = step(0.5, fract(d.x * 9.0 + d.y * 13.0)) * step(0.5, fract(d.z * 9.0 - d.y * 5.0)); c = vec4(mix(vec3(0.45, 0.65, 0.9), vec3(0.95), s), 1.0); return; } vec3 g = floor(q * (kind == 1 ? 1.0 : 2.0) + 1e-3); float s = mod(g.x + g.y + g.z, 2.0); vec3 a = kind == 1 ? vec3(0.2, 0.5, 0.15) : kind == 2 ? vec3(0.7, 0.35, 0.2) : vec3(0.9, 0.1, 0.6); c = vec4(a * (0.55 + 0.45 * s) * lit, 1.0); }"));
        gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
        const v = [], box = (x0, y0, z0, x1, y1, z1, k) => { const P = (i) => [i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0]; for (const [a, b, c, d] of [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]) for (const i of [a, b, c, a, c, d]) v.push(...P(i), k); };
        const o = opt.at || [0, 0, 0], B = (x0, y0, z0, x1, y1, z1, k) => box(x0 + o[0], y0 + o[1], z0 + o[2], x1 + o[0], y1 + o[1], z1 + o[2], k);
        box(-1, -1, -1, 1, 1, 1, 0); B(-60, -1, -60, 60, 0, 30, 1); for (const [x, z] of [[-6, -14], [-2, -6], [2, -11], [5, -5], [8, -20], [-9, -25], [0, -30]]) B(x, 0, z, x + 1, 5, z + 1, 2); if (opt.mover) B(-1, 0.5, -4, 0, 1.5, -3, 3);
        if (opt.wires) { const e = 0.012; for (let i = 0; i < 9; i++) B(-4 + i * 0.95, 0, -9, -4 + i * 0.95 + 2 * e, 3.4, -9 + 2 * e, 6); for (let i = 0; i < 3; i++) { const y = 2.2 + i * 0.55; for (const j of [0, 1]) { const A = [-7, y, -12], C = [8, y + 1.1, -12], g = j ? [0, 0, 2 * e] : [0, 2 * e, 0], P = [A, C, C.map((q, n) => q + g[n]), A, C.map((q, n) => q + g[n]), A.map((q, n) => q + g[n])]; for (const q of P) v.push(q[0] + o[0], q[1] + o[1], q[2] + o[2], 6); } } }
        const solid = v.length / 4; if (opt.water) B(-20, 0.3, -40, 20, 0.3, 1, 4); if (opt.sparks) for (let i = 0; i < 40; i++) { const X = -4 + (i * 0.618 % 1) * 8, Z = -2 - (i * 0.317 % 1) * 6; const e = 0.06; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) v.push(i + o[0], b * e, a * e, 5); }
        const vao = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12); gl.bindVertexArray(null);
        const target = (a, b) => { const tex = gl.createTexture(), dep = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, a, b); gl.bindTexture(gl.TEXTURE_2D, dep); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, a, b); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dep, 0); return { tex, dep, fbo, w: a, h: b }; };
        const low = target(w, h), before = target(w, h), big = target(W, H), out = target(W, H), read = (t) => { const b = new Uint8Array(t.w * t.h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo); gl.readPixels(0, 0, t.w, t.h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
        const look = (c, p) => { c.viewEye = { x: p.x + o[0], y: p.y + o[1], z: p.z + o[2] }; buildViewProj(c.viewProj, c.viewEye, p.yaw || 0, p.pitch || 0, p.fov || Math.PI / 4, 0.1, 1000, W / H, c.viewMatrix, c.projMatrix); return c; }, cam = () => ({ viewProj: new Float32Array(16), viewMatrix: new Float32Array(16), projMatrix: new Float32Array(16) });
        const draw = (t, c, mv = 0, part = 3) => { const [mx, turn, time] = [mv].flat(); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo); gl.viewport(0, 0, t.w, t.h); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); if (part & 1) gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog); gl.uniformMatrix4fv(gl.getUniformLocation(prog, "m"), false, c.viewProj); gl.uniform3f(gl.getUniformLocation(prog, "eye"), c.viewEye.x, c.viewEye.y, c.viewEye.z); gl.uniform2f(gl.getUniformLocation(prog, "mv"), mx, turn || 0); gl.uniform3f(gl.getUniformLocation(prog, "mid"), o[0] - 0.5, o[1] + 1, o[2] - 3.5); gl.bindVertexArray(vao); gl.uniform1f(gl.getUniformLocation(prog, "t"), time || 0); gl.uniform1f(gl.getUniformLocation(prog, "lit"), [mv].flat()[3] ?? 1); gl.uniform1f(gl.getUniformLocation(prog, "fog"), [mv].flat()[4] ?? 0); if (part & 1) gl.drawArrays(gl.TRIANGLES, 0, solid); if (part & 2 && v.length / 4 > solid) { gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, solid, v.length / 4 - solid); gl.disable(gl.BLEND); gl.depthMask(true); } gl.bindVertexArray(null); };
        // the right answer: 8 x 8 samples in every display pixel
        const truth = (p, mv) => { const s = new Float32Array(W * H * 3); for (let k = 0; k < 64; k++) { const c = look(cam(), p), dx = ((k % 8 + 0.5) / 8 - 0.5) * 2 / W, dy = (((k >> 3) + 0.5) / 8 - 0.5) * 2 / H; for (let i = 0; i < 16; i += 4) { c.viewProj[i] += dx * c.viewProj[i + 3]; c.viewProj[i + 1] += dy * c.viewProj[i + 3]; } draw(big, c, mv); const b = read(big); for (let i = 0, j = 0; i < b.length; i += 4) { s[j++] += b[i] / 64; s[j++] += b[i + 1] / 64; s[j++] += b[i + 2] / 64; } } return s; };
        const dB = (b, t, E = 4) => { let s = 0, n = 0; for (let y = E; y < H - E; y++) for (let x = E; x < W - E; x++) for (let c = 0; c < 3; c++) { const d = b[(y * W + x) * 4 + c] - t[(y * W + x) * 3 + c]; s += d * d; n++; } return 10 * Math.log10(65025 * n / s); };
        const stretch = (b) => { const r = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5) * w / W - 0.5, q = (y + 0.5) * h / H - 0.5, a = Math.floor(u), e = Math.floor(q), f = u - a, g = q - e, at = (i, j, c) => b[(Math.min(h - 1, Math.max(0, j)) * w + Math.min(w - 1, Math.max(0, i))) * 4 + c]; for (let c = 0; c < 3; c++) r[(y * W + x) * 4 + c] = (at(a, e, c) * (1 - f) + at(a + 1, e, c) * f) * (1 - g) + (at(a, e + 1, c) * (1 - f) + at(a + 1, e + 1, c) * f) * g; } return r; };
        const copy = (from, pass) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from.fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, pass.inputFBO); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); };
        const make = () => { const p = new Fsr2Pass(gl); p.resize(w, h, W, H); p.outputFBO = out.fbo; return p; }, one = new Fsr1Pass(gl); one.resize(w, h, W, H); one.outputFBO = out.fbo;
        const step = (pass, p, mv = 0, jit = null) => { const c = look(cam(), p); pass.begin(c, jit); if (opt.water || opt.sparks) { draw(low, c, mv, 1); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, low.fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, before.fbo); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); draw(low, c, mv, 2); } else draw(low, c, mv); const [mx, turn] = [mv].flat(); if (opt.boxes) { const { makeBox, entityRows } = opt.T; pass.movers.see(1, makeBox(entityRows(turn || 0, 0, 0, 1, 1, 1), [o[0] - 0.5 + mx, o[1] + 1, o[2] - 3.5], [0, 0, 0], [0.505, 0.505, 0.505])); } pass.end(c); copy(low, pass); if (opt.water || opt.sparks) pass.render(low.dep, before.tex, low.tex); else pass.render(low.dep); return c; };
        const F = new Float32Array(W * H * 4), float = (fbo) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, F); return Array.from(F); };
        return { M, before, Fsr2Pass, gl, float, W, H, w, h, low, big, out, read, look, cam, draw, truth, dB, stretch, copy, make, one, step };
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

{
    const d = new VoxelDebrisSystem(), r = new CivilianRagdollSystem({}), m = new Movers(), got = []; let leap = 0; d.spawn(1, 20, 1, 3); r.spawn({ x: 0, y: 20, z: 0, hitDir: { x: 1, y: 0, z: 0 }, hitMag: 2 }); const e = { id: 7, kind: "enemy", x: 1, y: 2, z: 3 };
    const go = (ents) => { seeScene(m, { entities: ents, debris: [d], ragdolls: [r] }); got.push(m.moved([0, 0, 0], [0, 0, 0])[1]); for (const [k, b] of m.now) { const a = k !== 7 && !Array.isArray(k) && m.was.get(k); if (a) leap = Math.max(leap, Math.hypot(b[3] - a[3], b[7] - a[7], b[11] - a[11])); } m.turn(); d.update(0.016); r.tick(0.016); };
    go([e]); go([e]); d.spawn(5, 20, 5, 3); go([{ ...e, x: 2 }]); d.particles.shift(); go([{ ...e, x: 2 }]); go([]); go([{ ...e, x: 9 }]);
    ok("!! the engine's own debris and ragdolls are known again from frame to frame, though their lists grow and shrink: a new one has no past, one that stands still no box, and one that was gone a frame none either", got.join() === "0,12,13,17,17,17" && leap > 0 && leap < 0.5, `${J(got)}, a block's longest way in a frame ${leap.toFixed(2)}`);
    // a mesh turned all three ways and stretched, its eight corners put through render/EntityMeshRenderer.js's vertex shader, written out here as that has it
    const b = { minX: -1, maxX: 2, minY: -0.5, maxY: 1.5, minZ: -1, maxZ: 0.4 }, c = { id: 1, x: 5, y: 6, z: 7, yaw: 0.7, tiltX: 0.4, tiltZ: -0.3, scaleX: 2, scaleY: 3, scaleZ: 0.5 }, q = new Movers(), cube = { x: 1, y: 2, z: 3, age: 0 };
    seeScene(q, { entities: [c], boundsOf: () => b, debris: [{ particles: [cube], getInstanceData: () => ({ data: [1, 2, 3, 2, 1, 1, 1], count: 1 }) }] });
    const mul = (M, v) => [0, 1, 2].map((i) => M[0][i] * v[0] + M[1][i] * v[1] + M[2][i] * v[2]), { sin, cos } = Math, cy = cos(0.7), sy = sin(0.7), cp = cos(0.4), sp = sin(0.4), cr = cos(-0.3), sr = sin(-0.3), inv = invertBox(q.now.get(1)), at = [[], [], []];
    for (let i = 0; i < 8; i++) { const v = mul([[cy, 0, -sy], [0, 1, 0], [sy, 0, cy]], mul([[1, 0, 0], [0, cp, sp], [0, -sp, cp]], mul([[cr, sr, 0], [-sr, cr, 0], [0, 0, 1]], [i & 1 ? 2 : -1, i & 2 ? 1.5 : -0.5, i & 4 ? 0.4 : -1]))), w = [v[0] * 2 + 5, v[1] * 3 + 6 + 1.5, v[2] * 0.5 + 7];
        for (let a = 0; a < 3; a++) at[a].push((inv[a * 4] * w[0] + inv[a * 4 + 1] * w[1] + inv[a * 4 + 2] * w[2] + inv[a * 4 + 3]) * (i >> a & 1 ? 1 : -1)); }
    const side = [...at[0], ...at[2]], top = at[1].filter((_, i) => i & 2), foot = at[1].filter((_, i) => !(i & 2)), in_ = (l, a, z) => l.every((v) => v > a && v < z), loose = q.now.get(cube);
    ok("!! a mesh turned three ways and stretched lies in its box as its shader draws it: room at the sides and over it, none under it; and a loose cube's box is its own size, a hundredth or two more", in_(side, 0.8, 0.95) && in_(top, 0.8, 0.95) && in_(foot, 0.99, 1.01) && [0, 5, 10].every((i) => loose[i] >= 1 && loose[i] < 1.05), `${side[0].toFixed(3)}, ${top[0].toFixed(3)}, ${foot[0].toFixed(3)}; ${loose[0]}`);
}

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

// 2b: the mover's own pixels (magenta), and the see-through things' (where the scene changes when they are drawn)
const moving = runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, script: `async () => {
        const LAB = ${LAB}, out = {}, N = 24, last = 4, near = { x: 0, y: 1.6, z: 1.5, pitch: -0.1 }, f = { x: 0, y: 1.8, z: 2.5, pitch: -0.15 };
        const C = { slides: [{ mover: 1 }, () => near, (i) => -1.2 + i * 0.1], turns: [{ mover: 1 }, () => near, (i) => [0, i * 0.08]], both: [{ mover: 1 }, () => near, (i) => [-1.2 + i * 0.1, i * 0.08]], followed: [{ mover: 1 }, (i) => ({ ...near, x: -1.2 + i * 0.1 }), (i) => -1.2 + i * 0.1],
            water: [{ water: 1 }, (i) => ({ ...f, x: i * 0.06 }), (i) => [0, 0, i * 0.05]], sparks: [{ sparks: 1 }, () => f, (i) => [0, 0, i * 0.05]] };
        for (const [k, [opt, cam, mv]] of Object.entries(C)) { const A = await LAB({ ...opt, boxes: opt.mover }), B = await LAB(opt), a = A.make(), b = B.make(), { W, H } = A, s = [0, 0, 0]; if (!opt.mover) { const go = b.render; b.render = function (d) { go.call(this, d); }; }
            for (let i = 0; i < N; i++) { const p = cam(i), m = mv(i); A.step(a, p, m); B.step(b, p, m); if (i < N - last) continue;
                const t = A.truth(p, m), x = A.read(A.out), y = B.read(B.out), c = A.look(A.cam(), p); let p0 = null; if (!opt.mover) { A.draw(A.big, c, m, 1); p0 = A.read(A.big); } A.draw(A.big, c, m); const n = A.read(A.big);
                const own = (j) => { const R = t[j * 3], G = t[j * 3 + 1], U = t[j * 3 + 2]; return p0 ? [0, 1, 2].some((q) => Math.abs(p0[j * 4 + q] - n[j * 4 + q]) >= 20) : R > 90 && G < 60 && U > 50 && R > 1.25 * U; };
                [n, y, x].forEach((im, q) => { let e = 0, cnt = 0; for (let j = 0; j < W * H; j++) if (own(j)) for (let z = 0; z < 3; z++) { const d = im[j * 4 + z] - t[j * 3 + z]; e += d * d; cnt++; } s[q] += 10 * Math.log10(65025 * cnt / e) / last; }); }
            out[k] = { native: s[0], blind: s[1], fsr2: s[2], err: A.gl.getError() }; }
        return out;
    }` });

// 2c: wires, standing and stretched across, 0.024 wide at 12 to 15 from the eye: 0.3 of a scene pixel
const wires = partsRun.then(() => runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, script: `async () => {
        const LAB = ${LAB}, out = {}, N = 38, last = 5, f = { x: 0, y: 2, z: 3 }, plain = LAB({ wires: 1 }), L = await plain, { W, H, gl } = L, known = {};
        const C = { still: [() => f, () => 0], walked: [(i) => ({ ...f, z: 5 - i * 0.06 }), () => 0], past: [(i) => ({ ...f, x: -1.5 + i * 0.07 }), () => 0], sways: [() => f, (i) => [0, 0, 0.1 * Math.sin(i / 5)]], gone: [() => f, (i) => [0, 0, i >= 22 ? 99 : 0, 1]], dimmed: [() => f, (i) => [0, 0, 0, i >= 30 ? 0.5 : 1]] };
        C.covered = [() => ({ ...f, y: 1.4 }), (i) => -1.4 + i * 0.05]; const M = await LAB({ wires: 1, mover: 1, boxes: 1 });
        for (const [k, [cam, mv]] of Object.entries(C)) { const L = k === "covered" ? M : await plain, { gl } = L, T = [], K = [], A = L.make(), B = L.make(), s = { native: [0, 0, 0], without: [0, 0, 0], locks: [0, 0, 0] }, prev = {}, truth = (p, m) => known[JSON.stringify([p, m, L === M])] ??= L.truth(p, m);
            for (let i = 0; i < N; i++) { const p = cam(i), m = mv(i), pics = {}; L.step(A, p, m); if (i >= N - last) pics.locks = L.read(L.out); L.step(B, p, m); gl.bindFramebuffer(gl.FRAMEBUFFER, B.locks[1].fbo); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (i < N - last) continue; pics.without = L.read(L.out); L.draw(L.big, L.look(L.cam(), p), m); pics.native = L.read(L.big);
                T[i] = truth(p, m); const q = [m].flat(), on = k === "gone" ? truth(p, 0) : T[i], off = L === M ? T[i] : truth(p, [0, 0, 99, q[3] ?? 1]), own = []; for (let j = 0; j < W * H; j++) if (L === M ? on[j * 3] > 90 && on[j * 3 + 1] < 60 && on[j * 3] > 1.25 * on[j * 3 + 2] && on[j * 3 + 2] > 50 : [0, 1, 2].some((c) => Math.abs(on[j * 3 + c] - off[j * 3 + c]) > 12)) own.push(j);
                for (const n in s) { const b = pics[n], a = prev[n]; let e = 0, d = 0; for (const j of own) for (let c = 0; c < 3; c++) { const x = b[j * 4 + c] - T[i][j * 3 + c]; e += x * x; if (a) { const y = b[j * 4 + c] - a[j * 4 + c] - T[i][j * 3 + c] + T[i - 1][j * 3 + c]; d += y * y; } } const z = own.length * 3; s[n][0] += 10 * Math.log10(65025 * z / e) / last; s[n][1] += L.dB(b, T[i]) / last; s[n][2] += Math.sqrt(d / z) / (last - 1); prev[n] = b; } }
            A.release(); B.release(); out[k] = s; }
        // fog that lifts at frame 22, fog that comes, and fog that fades over eight frames until the 25th: how many pixels are still wrong by more than 70 of 255 in the 27th, with the locks and with none
        for (const [k, a, b] of [["lifts", 0.85, 0], ["comes", 0, 0.85], ["fades", 0.85, 0]]) { const A = L.make(), B = L.make(), m = (i) => [0, 0, 0, 1, k === "fades" ? a * Math.min(1, Math.max(0, (25 - i) / 8)) : i < 22 ? a : b], stuck = []; let t; for (let i = 0; i < 28; i++) for (const P of [A, B]) { L.step(P, f, m(i)); if (P === B) { gl.bindFramebuffer(gl.FRAMEBUFFER, B.locks[1].fbo); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } if (i < 27) continue; t ??= L.truth(f, m(i)); const q = L.read(L.out); let n = 0; for (let j = 0; j < W * H; j++) if ([0, 1, 2].some((c) => Math.abs(q[j * 4 + c] - t[j * 3 + c]) > 70)) n++; stuck.push(n); } A.release(); B.release(); out[k] = stuck; }
        // what is called thin, in one frame: with the wires, and in the same land without them
        out.thin = []; for (const t of [0, 99]) { const A = L.make(); L.step(A, f, [0, 0, t]); const b = new Float32Array(L.w * L.h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, A.was[1].fbo); gl.readPixels(0, 0, L.w, L.h, gl.RGBA, gl.FLOAT, b); let n = 0, near = 0; for (let j = 0; j < L.w * L.h; j++) if (b[j * 4 + 1] < 0) { n++; if (-b[j * 4 + 1] > 11 && -b[j * 4 + 1] < 15.2) near++; } out.thin.push([n, near]); }
        out.err = gl.getError(); return out;
    }` }));

// 2d: the engine's own grass and clouds over the small land, each told where it was and not told, against the right answer
const swaying = partsRun.then(() => runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, script: `async () => {
        const LAB = ${LAB}, out = {}, { Vegetation } = await import("/render/vegetation.js"), { CloudVolume } = await import("/render/CloudVolume.js"), { CloudLayer } = await import("/render/cloudLayer.js"), { VOXEL } = await import("/world/voxelFormat.js");
        const L = await LAB({ W: 240, H: 168 }), { gl, W, H, w, h } = L, size = W * H, real = Math.random; let seed = 7, now = 0; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647; performance.now = () => now * 1000;
        const ground = (x, y) => y < 0 ? VOXEL.GRASS : 0, V = new Vegetation(gl, { chunkSize: 16, getVoxel: ground, voxelAt: ground }, { density: 3000, radius: 25 }), C = new CloudVolume(gl), source = gl.shaderSource, A = (gl.shaderSource = function (o, t) { source.call(gl, o, t.replace("dot(vNdc, vec2(12.9, 78.2))", "dot(vNdc + fract(uInvViewProj[3].xy * 9173.0), vec2(12.9, 78.2))")); }, new CloudVolume(gl)) /* for the answer: the grain of its march falls anew in every sample */, P = new CloudLayer(gl); V._windFixed = 0.6; gl.shaderSource = source; C.enabled = A.enabled = true; C.setParams({ steps: 12 }); P.setType("cumulus"); const puffs = P.puffs.map((p) => ({ ...p })); V.rebuild(0, 0); Math.random = real;
        const fs = (src) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\\nvoid main() { gl_Position = vec4(gl_VertexID == 2 ? 3 : -1, gl_VertexID == 1 ? 3 : -1, 1, 1); }"], [gl.FRAGMENT_SHADER, src]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); return p; }, plain = fs("#version 300 es\\nprecision highp float; out vec4 c; void main() { c = vec4(0.45, 0.65, 0.9, 1); }"), none = gl.createVertexArray();
        let boost = 1, shape = []; const what = { grass: V, volume: C, puffs: P }, wind = [1.3, 0.9];
        // one frame of the land with one of them in it, at the time T
        const paint = (k, t, c, p, T, answer) => { now = T; L.draw(t, c); if (k === "land") return; gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); const cam = { position: c.viewEye, viewProj: c.viewProj, getViewProjMatrix: () => c.viewProj, yaw: p.yaw || 0, pitch: p.pitch || 0 }; if (k === "grass") return V.render(cam, T, { windBoost: boost });
            gl.useProgram(plain); gl.bindVertexArray(none); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); if (k === "volume") (answer ? A : C).render(cam); else { P.puffs = (shape.length ? shape : puffs).map((q) => ({ ...q, x: q.x + wind[0] * T, z: q.z + wind[1] * T })); P.render(cam, [1, 1, 1]); P._step = wind.map((v) => v / 60); } };
        const sky = { x: 0, y: 30, z: 3, pitch: 0.45 }, low = { x: 0, y: 4, z: 3, pitch: 0.2 }, foot = (i) => ({ ...low, y: 1.5, x: i * 1.5 - 24 }) /* and with pillars before the sky */, near = { x: 0, y: 1.7, z: 3, pitch: -0.15 }, runs = { blown: ["grass", () => near, 2.4], walked: ["grass", (i) => ({ ...near, z: 4.2 - i * 0.05 }), 1], volumeStill: ["volume", () => sky], volumeFlown: ["volume", (i) => ({ ...sky, x: i * 1.5 })], volumeLow: ["volume", (i) => ({ ...low, x: i * 1.5 })], volumeBehind: ["volume", foot], puffsBehind: ["puffs", foot], puffsLow: ["puffs", (i) => ({ ...low, x: i * 1.5 })], puffsStill: ["puffs", () => sky], puffsFlown: ["puffs", (i) => ({ ...sky, x: i * 1.5 })] };
        for (const [name, [k, cam, b]] of Object.entries(runs)) { boost = b || 1; shape = name === "puffsBehind" ? [{ ...puffs[0], x: 0, y: 22, z: -120, w: 60, h: 40 }] : []; const n = 18, last = 2, a = L.make(), o = L.make(), r = out[name] = { native: 0, untold: 0, told: 0, same: true, px: 0, stray: 0, land: 0, landSaid: 0, off: 0 };
            for (let i = 0; i < n; i++) { const p = cam(i), T = 40 + i / 60, go = (pass, told) => { const c = L.look(L.cam(), p); pass.begin(c); paint(k, L.low, c, p, T); pass.end(c); L.copy(L.low, pass); pass.also = told ? [(v) => what[k].renderMotion(v)] : []; pass.render(L.low.dep); return L.read(L.out); };
                // the told one goes first, and has to know the frame before: that is drawn again here, as the untold one and the right answer draw in between
                if (i) paint(k, L.big, L.look(L.cam(), cam(i - 1)), cam(i - 1), T - 1 / 60); const x = go(a, true), y = go(o, false); if (x.some((v, j) => v !== y[j])) r.same = false; if (i < n - last) continue;
                const s = new Float32Array(size * 3), N = k === "volume" ? 4 : 8; for (let q = 0; q < N * N; q++) { const c = L.look(L.cam(), p), dx = ((q % N + 0.5) / N - 0.5) * 2 / W, dy = ((Math.floor(q / N) + 0.5) / N - 0.5) * 2 / H; for (let m = 0; m < 16; m += 4) { c.viewProj[m] += dx * c.viewProj[m + 3]; c.viewProj[m + 1] += dy * c.viewProj[m + 3]; } paint(k, L.big, c, p, T, true); const z = L.read(L.big); for (let m = 0, j = 0; m < z.length; m += 4) for (let u = 0; u < 3; u++) s[j++] += z[m + u] / (N * N); }
                const c = L.look(L.cam(), p); paint("land", L.big, c, p, T); const bare = L.read(L.big); paint(k, L.big, c, p, T); const pics = { native: L.read(L.big), untold: y, told: x }, own = (j) => [0, 1, 2].some((u) => Math.abs(bare[j * 4 + u] - pics.native[j * 4 + u]) > 12);
                for (const q in pics) { let e = 0, m = 0; for (let j = 0; j < size; j++) if (own(j)) for (let u = 0; u < 3; u++) { e += (pics[q][j * 4 + u] - s[j * 3 + u]) ** 2; m++; } r[q] += 10 * Math.log10(65025 * m / e) / last; } }
            // what it wrote in the last frame, and how much of that is where none of it is
            const m = new Float32Array(w * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, a.move.fbo); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, m); const p = cam(n - 1), T = 40 + (n - 1) / 60, c = L.look(L.cam(), p), e = a.last; for (let q = 0; q < 16; q += 4) { c.viewProj[q] += 2 * e.jit[0] / w * c.viewProj[q + 3]; c.viewProj[q + 1] += 2 * e.jit[1] / h * c.viewProj[q + 3]; } paint(k, L.low, c, p, T); const z = L.read(L.low); paint("land", L.low, c, p, T); const g = L.read(L.low), blue = [115, 166, 230];
            r.all = 0; for (let j = 0; j < w * h; j++) { const there = k === "grass" ? [0, 1, 2].some((u) => z[j * 4 + u] !== g[j * 4 + u]) : blue.some((v, u) => Math.abs(z[j * 4 + u] - v) > 6) && g[j * 4 + 2] > 110; if (there) r.all++; if (g[j * 4 + 2] <= 110) r.land++; if (m[j * 4 + 3] === 0) continue; r.px++; if (!there) r.stray++; if (g[j * 4 + 2] <= 110) r.landSaid++; }
            a.release(); o.release(); }
        out.err = gl.getError(); return out;
    }` }));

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
            let X = 0, up = 14; const stand = () => { let y = 120; while (y > 0 && !w.world.getVoxel(0, y, 0)) y--; w._autoCamEnabled = false; Object.assign(cam.position, { x: X, y: (y || 20) + up, z: 30 }); cam.yaw = 0; cam.pitch = -0.35; };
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
            // three things in the air, 12 in front of the eye, turning and sliding: a turtle on its own mesh, a creature with no mesh, which is a cube, and a loose block
            up = 50; stand(); const bridge = w._renderBridge, real2 = bridge.getVisibleEntities, fd = w.floatingDebris, far = [cam.position.x, cam.position.y - 12 * Math.sin(0.35), cam.position.z - 12 * Math.cos(0.35)]; let k = 0, step = 0.02;
            bridge.getVisibleEntities = () => [{ id: "t", kind: "prop", assetId: "sea_turtle", x: far[0] - 4 + k, y: far[1], z: far[2], yaw: 0.6 + k, tiltX: 0.5 + k, tiltZ: 0.4 - k, scaleX: 0.25, scaleY: 0.4, scaleZ: 0.2 }, { id: "c", kind: "enemy", assetId: null, x: far[0] + k, y: far[1], z: far[2] }];
            const { makeBox } = await import("/render/fsr2Movers.js"); let around = 0; const end = Fsr2Pass.prototype.end; Fsr2Pass.prototype.end = function (c) { if (around) { around += 0.02; this.movers.see("around", makeBox([1, 0, 0, 0, 1, 0, 0, 0, 1], [cam.position.x + around, cam.position.y, cam.position.z], [0, 0, 0], [40, 40, 40])); } end.call(this, c); k += step; };   // once a frame, when all is drawn
            fd.update = () => ({}); const block = { x: far[0] + 4, y: far[1], z: far[2], scale: 1.2, r: 1, g: 0, b: 1 }; fd.objects = [block]; const pack = fd.getInstanceData; fd.getInstanceData = function () { block.x = far[0] + 4 + k; return pack.call(this); };
            const look = () => new Promise((done) => { const was = Fsr2Pass.prototype.render; Fsr2Pass.prototype.render = function (...a) { was.apply(this, a); Fsr2Pass.prototype.render = was; const { width: W, height: H } = this, M = new Float32Array(W * H * 4), D = new Float32Array(W * H * 4); for (const [t, b] of [[this.move, M], [this.was[1], D]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, b); } gl.bindFramebuffer(gl.FRAMEBUFFER, null);
                const c = [0, 1, 2].map(() => ({ own: 0, held: 0, loose: 0, dx: 0, off: 0 })); for (let j = 0; j < W * H; j++) { const o = c[Math.floor((j % W) * 3 / W)], mine = Math.abs(D[j * 4 + 1]) < 18, box = M[j * 4 + 3] > 0; if (mine) { o.own++; if (box) { o.held++; o.dx += M[j * 4]; o.off = Math.max(o.off, Math.abs(M[j * 4 + 2] - Math.abs(D[j * 4 + 1]))); } } else if (box) o.loose++; }
                done({ n: this.boxesDrawn, c, thin: !!a[1] && !!a[2] && a[1] !== a[2] }); }; });
            for (let i = 0; i < 100 && !w.entityMeshRenderer.assetVAOs.get("sea_turtle"); i++) { stand(); await sleep(50); } stand(); await sleep(300); stand(); R.movers = await look(); step = 0; await sleep(500); stand(); R.rest = await look(); around = 1; await sleep(300); stand(); R.inside = await look(); around = 0;
            // a creature with bones that stands and moves its limbs, and a cape, alone one after the other
            (await import("/gpu/proceduralTestRig.js")).registerProceduralTestRig(w.entityMeshRenderer.assetLoader);
            bridge.getVisibleEntities = () => [{ id: "r", kind: "prop", assetId: "test_rig", animClip: "walk", x: far[0], y: far[1] - 1, z: far[2], yaw: 0.6, scaleX: 2, scaleY: 2, scaleZ: 2 }]; block.x = 1e5; const pk = fd.objects; fd.objects = []; for (let i = 0; i < 100 && !w.entityMeshRenderer._animators.get("r"); i++) { stand(); await sleep(50); } await sleep(400); stand(); R.bones = await look();
            bridge.getVisibleEntities = () => []; const cape = w.capeShield.spawn(far[0], far[1], far[2]); for (let i = 0; i < 5; i++) { stand(); await sleep(60); } R.cape = await look(); w.capeShield.destroyAll(); fd.objects = pk;
            // the loose block alone, half a scene pixel wide: which of 36 frames draw it, and in which its lock holds
            bridge.getVisibleEntities = () => []; block.scale = 0.45 * 12 * 2 / (cam.projMatrix[5] * R.fsr2.size[1]); k = 0; await sleep(300); stand(); R.speck = await new Promise((done) => { const was = Fsr2Pass.prototype.render, seen = [], held = []; Fsr2Pass.prototype.render = function (...a) { stand(); was.apply(this, a); const { width: w, height: h, outWidth: W, outHeight: H } = this, D = new Float32Array(w * h * 4), K = new Float32Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, this.was[1].fbo); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, D); gl.bindFramebuffer(gl.FRAMEBUFFER, this.locks[1].fbo); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, K); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
                let s = 0, o = 0; for (let j = 0; j < w * h; j++) if (D[j * 4 + 1] < 0 && D[j * 4 + 1] > -18) s++; for (let j = 0; j < W * H; j++) if (K[j * 4] > 0 && K[j * 4 + 1] > 1 / 18) o++; seen.push(s); held.push(o); if (seen.length === 36) { Fsr2Pass.prototype.render = was; done({ seen, held }); } }; });
            bridge.getVisibleEntities = real2; fd.objects = []; Fsr2Pass.prototype.end = end;
            // the engine's own grass in its wind, and its clouds: to an eye that stays and to one that flies
            const sways = (n) => new Promise((done) => { const was = Fsr2Pass.prototype.render; let k = 0; Fsr2Pass.prototype.render = function (...a) { was.apply(this, a); if (++k < n) return; Fsr2Pass.prototype.render = was; const M = new Float32Array(this.width * this.height * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, this.move.fbo); gl.readPixels(0, 0, this.width, this.height, gl.RGBA, gl.FLOAT, M); gl.bindFramebuffer(gl.FRAMEBUFFER, null); let c = 0; for (let j = 3; j < M.length; j += 4) if (M[j] === 0.5) c++; done(c); }; });
            const grassWas = w._gfxSettings.grass; w._gfxSettings.grass = true; up = 6; stand(); await sleep(600); R.grass = await sways(3); w._gfxSettings.grass = false; await sleep(200); R.bare = await sways(3);
            up = 50; stand(); cam.pitch = 0.5; await sleep(200); R.sky = await sways(3); let fly = true; const on = () => { if (!fly) return; cam.position.x += 0.8; cam.pitch = 0.5; requestAnimationFrame(on); }; on(); R.flown = await sways(4); fly = false; w._gfxSettings.grass = grassWas;
            return R;
        });
        return { result, errors };
    } finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); await bridge.stop(); }
};
// what moves inside a creature, and what is drawn after them: each corner put where its own shader puts it, now and a frame ago, and the last box that holds it asked where it was
{
    const gl = { b: null, UNSIGNED_BYTE: 1, UNSIGNED_SHORT: 2, createBuffer: () => ({}), getParameter: () => null, bindBuffer(_, b) { this.b = b; }, bufferData(_, d) { this.b.d = d; }, getBufferSubData(_, o, to) { to.set(this.b.d.subarray(0, to.length)); } }, { sin, cos, hypot, abs } = Math;
    const mesh = buildProceduralTestRig(gl), an = new SkeletalAnimator(mesh), R = { gl, assetVAOs: new Map([["rig", { mesh }]]), _animators: new Map([[1, an]]) }, m = new Movers(), put = (b, p) => [0, 1, 2].map((i) => b[i * 4] * p[0] + b[i * 4 + 1] * p[1] + b[i * 4 + 2] * p[2] + b[i * 4 + 3]);
    const back = (p, only) => { let was = null; for (const [k, b] of m.now) { const q = invertBox(b) && put(invertBox(b), p); if (q && q.every((v) => abs(v) <= 1) && m.was.has(k) && (!only || k === only)) was = put(m.was.get(k), q); } return was; }, far = (a, b) => hypot(...a.map((v, i) => v - b[i]));
    const corners = (e) => Array.from({ length: mesh.vertexCount }, (_, v) => { const P = mesh.vbo.d, J = mesh.jbo.d, W = mesh.wbo.d, M = an.jointMatrices; let p = [0, 0, 0]; for (let k = 0; k < 4; k++) { const o = J[v * 4 + k] * 16, w = W[v * 4 + k]; p = p.map((x, a) => x + w * (M[o + a] * P[v * 3] + M[o + 4 + a] * P[v * 3 + 1] + M[o + 8 + a] * P[v * 3 + 2] + M[o + 12 + a])); }
        let [x, y, z] = p; [x, y] = [cos(e.tiltZ) * x - sin(e.tiltZ) * y, sin(e.tiltZ) * x + cos(e.tiltZ) * y]; [y, z] = [cos(e.tiltX) * y - sin(e.tiltX) * z, sin(e.tiltX) * y + cos(e.tiltX) * z]; [x, z] = [cos(e.yaw) * x + sin(e.yaw) * z, -sin(e.yaw) * x + cos(e.yaw) * z]; return [x * e.scaleX + e.x, (y + 0.5) * e.scaleY + e.y, z * e.scaleZ + e.z]; });
    const e = { id: 1, kind: "kaiju", assetId: "rig", x: 5, y: 3, z: -2, yaw: 0.7, tiltX: 0.3, tiltZ: -0.2, scaleX: 2, scaleY: 3, scaleZ: 1.5 }, see = (x) => seeScene(m, { entities: [x], boundsOf: () => mesh.bounds, bonesOf: bonesIn(R) }), got = {};
    for (const clip of ["walk", "attack", "death"]) { an.setClipByName(clip); an.update(0.1); m.clear(); see(e); const was = corners(e); m.turn(); an.update(0.05); const f = { ...e, x: 5.1, yaw: 0.72 }; see(f); let bones = 0, whole = 0, lost = 0; corners(f).forEach((p, v) => { const b = back(p), w = back(p, 1); if (b) bones += far(b, was[v]); else lost++; whole += far(w || p, was[v]); }); got[clip] = [bones / mesh.vertexCount, whole / mesh.vertexCount, lost]; }
    ok("!! *** A LIMB GOES BACK WITH ITS BONE ***: a creature that walks, strikes and falls, while it slides and turns; each corner comes back less than half as far off as by the creature's own box", Object.values(got).every(([b, w, lost]) => b < 0.5 * w && lost < 3), J(Object.fromEntries(Object.entries(got).map(([k, v]) => [k, v.map((x) => +x.toFixed(3))]))));
    ok("   ...one box for it and one for each bone, the largest first, and one without bones has its own alone", m.now.size === 1 + boneBoxes(gl, mesh).length && boneBoxes(gl, mesh).length === 3 && boneBoxes(gl, mesh).every((b, i, a) => !i || b.h[0] * b.h[1] * b.h[2] <= a[i - 1].h[0] * a[i - 1].h[1] * a[i - 1].h[2]) && bonesIn({ ...R, _animators: new Map() })(e) === null, `${m.now.size}`);
    const two = boneBoxes(gl, { vertexCount: 3, vbo: { d: Float32Array.of(0, 0, 0, 4, 2, 2, 9, 9, 9) }, jbo: { d: Uint16Array.of(1, 300, 0, 0, 300, 1, 0, 0, 1, 300, 0, 0) }, wbo: { d: Float32Array.of(0.1, 0.9, 0, 0, 0.8, 0.2, 0, 0, 1, 0, 0, 0) } });
    ok("!! a corner goes to the bone it follows most, wherever in its four that stands, and by joints of two bytes too; a hair of room round each, a single corner's too", J(two.map((b) => [b.joint, b.c])) === J([[300, [2, 1, 1]], [1, [9, 9, 9]]]) && two[0].h.every((h, a) => h > [2, 1, 1][a] && h < [2, 1, 1][a] + 0.3), J(two));
    // three bones in one place, the middle one moving: the smaller one after it says that it stands, and a thing that stands whole says nothing
    { const now = new Float32Array(48).fill(0); for (const o of [0, 16, 32]) for (const k of [0, 5, 10, 15]) now[o + k] = 1; const boxes = [3, 2, 1].map((h, joint) => ({ joint, c: [0, 0, 0], h: [h, h, h] })), q = new Movers(), go = () => { seeScene(q, { entities: [{ id: 5, x: 0, y: 0, z: 0, scale: 1 }], boundsOf: () => mesh.bounds, bonesOf: () => ({ boxes, now }) }); const n = q.moved([0, 0, 0], [0, 0, 0])[1]; q.turn(); return n; };
        const n = [go(), go()]; now[16 + 12] = 0.1; n.push(go()); n.push(go()); const two = (x) => { seeScene(q, { entities: [{ id: 8, x, y: 0, z: 0, scale: 1 }, { id: 9, x: 5, y: 0, z: 0, scale: 1 }] }); const k = q.moved([0, 0, 0], [0, 0, 0])[1]; q.turn(); return k; }; two(0); n.push(two(1)); ok("!! a bone that stands beside one that moves has its box, and is not taken along; the larger one before them has none, nothing has one when all stand, and a creature that stands beside one that goes has none either", n.join() === "0,0,2,0,1", n.join()); }
    // render/turretRenderer.js's vertex shader for a tube: back by the recoil, sized, turned, put
    const G = TURRET_GEOM, tube = (t) => [0, G.TUBE_LENGTH].flatMap((x) => [0, 2, 4].map((a) => { const p = [(x - t.recoil) * t.scale, (G.TUBE_BASE_ELEV + cos(a) * G.TUBE_RADIUS) * t.scale, sin(a) * G.TUBE_RADIUS * t.scale]; return [t.x + cos(t.aimYaw) * p[0] - sin(t.aimYaw) * p[2], t.y + p[1], t.z + sin(t.aimYaw) * p[0] + cos(t.aimYaw) * p[2]]; })), T = { key: {}, x: 4, y: 1, z: 9, scale: 1.4, aimYaw: 0.3, recoil: 0 };
    m.clear(); seeMore(m, { turrets: [T] }); m.turn(); const U = { ...T, aimYaw: 0.5, recoil: 0.4 }; seeMore(m, { turrets: [U] }); const was = tube(T), worst = Math.max(...tube(U).map((p, i) => { const b = back(p); return b ? far(b, was[i]) : 9; }));
    ok("!! a turret's tube that turns and kicks back goes back the way it came, to its corners", worst < 1e-9, worst.toExponential(1));
    // a cloth of 3 by 2 squares that flies off, turns and ripples; the middles of its squares, and its knots
    const net = (t) => Array.from({ length: 12 }, (_, i) => { const x = i % 4, y = i / 4 | 0; return [x * cos(t) + 3 * t, y + 0.05 * sin(x + x * y + 5 * t), x * sin(t) + 0.1 * cos(y * 2 + 5 * t)]; }).flat(), cloth = { geom: { cols: 3, rows: 2 }, sim: { worldPos: net(0) } }; m.clear(); seeMore(m, { cloths: [cloth] }); m.turn(); cloth.sim.worldPos = net(0.2); seeMore(m, { cloths: [cloth] });
    const mid = (n, q) => { const k = (q / 3 | 0) * 4 + q % 3; return [0, 1, 2].map((a) => (n[k * 3 + a] + n[k * 3 + 3 + a] + n[k * 3 + 12 + a] + n[k * 3 + 15 + a]) / 4); }, mids = Math.max(...[0, 1, 2, 3, 4, 5].map((q) => { const b = back(mid(net(0.2), q)); return b ? far(b, mid(net(0), q)) : 9; })), knots = Math.max(...Array.from({ length: 12 }, (_, i) => { const at = (n) => n.slice(i * 3, i * 3 + 3), b = back(at(net(0.2))); return b ? far(b, at(net(0))) : 9; }));
    ok("!! a cloth goes back square by square: the middle of each exactly, and its knots within a twelfth of one", m.now.size === 6 && mids < 1e-9 && knots < 1 / 12, `${m.now.size} boxes, ${mids.toExponential(1)}, ${knots.toFixed(3)}`);
    // ui/flyBody.mjs: a place in the fly, in millimetres ahead, to its left and up, is at + (f, l, u) times it
    const fly = (x) => ({ key: cloth, at: [x, 2, 3], f: [cos(x), 0, sin(x)], u: [0, 1, 0], mm: 0.3 }), spot = (F, p) => { const l = [F.u[1] * F.f[2] - F.u[2] * F.f[1], F.u[2] * F.f[0] - F.u[0] * F.f[2], F.u[0] * F.f[1] - F.u[1] * F.f[0]]; return [0, 1, 2].map((i) => F.at[i] + F.mm * (F.f[i] * p[0] + l[i] * p[1] + F.u[i] * p[2])); }; m.clear(); seeMore(m, { flies: [fly(1)] }); m.turn(); seeMore(m, { flies: [fly(1.1)] });
    const off = Math.max(...[[2.2, 0, 1], [-2, 2, 2], [0, -2, 0.1]].map((p) => { const b = back(spot(fly(1.1), p)); return b ? far(b, spot(fly(1), p)) : 9; })); ok("!! a fly goes back as it came, its head, a wing and a foot", off < 1e-9, off.toExponential(1));
    const M = fs.readFileSync(path.join(ENG, "main.js"), "utf8"); ok("   main.js tells the pass of them after they are drawn: bones with the creatures, and the turrets, cloths and flies once the turrets are", /seeScene\(fsr2Pass\.movers, \{[^\n]*bonesOf: bonesIn\(entityMeshRenderer\)/.test(M) && M.indexOf("seeMore(fsr2Pass.movers") > M.lastIndexOf("turretRenderer.render(") && /seeMore\(fsr2Pass\.movers, \{ turrets: [^\n]*cloths: [^\n]*capeShieldManager[^\n]*flies: voxelFly/.test(M) && /key: d,/.test(fs.readFileSync(path.join(ENG, "simulation/OgreScenario.js"), "utf8")));
}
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
        ok("!! no textures before the first resize, eight after it, none made again for the same size, none left after release(), when render() draws nothing", R.none[0] === 0 && !R.none[1] && !R.none[2] && R.n === 8 && R.same && R.left === 0 && !R.gone, J([R.none, R.n, R.same, R.left]));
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

console.log("\n2b. WHAT MOVES BY ITSELF (dB over its own pixels)");
{
    const r = await moving, P = r.result || {}, f = (v) => v.toFixed(2); ok("   all six drawn, and no GL error", Object.keys(P).length === 6 && Object.values(P).every((p) => p.err === 0), r.reason || "");
    const FLOOR = { slides: 31.8, turns: 30.7, both: 27.4, followed: 36.5, water: 25.3, sparks: 14.9 }, GAIN = { slides: 8, turns: 5, both: 5, followed: 12, water: 3, sparks: 5 };
    for (const [k, v] of Object.entries(FLOOR)) if (P[k]) ok(`!! ${{ slides: "a box that slides", turns: "a box that turns", both: "a box that slides and turns", followed: "a box the camera goes along with", water: "water that ripples, walked along", sparks: "sparks of two pixels" }[k]}: near to native or above it, and far from where it was with nobody telling`, P[k].fsr2 > v && P[k].fsr2 > P[k].blind + GAIN[k], `FSR 2 ${f(P[k].fsr2)}, untold ${f(P[k].blind)}, native ${f(P[k].native)}`);
}

console.log("\n2c. WHAT IS THINNER THAN A SCENE PIXEL (dB over the wires' own pixels, over the whole picture, and how far a wire's pixel jumps in a frame, of 255)");
{
    const r = await wires, P = r.result || {}, f = (v) => v.map((x) => x.toFixed(1)).join("/"), f2 = (v) => v.map((x) => x.toFixed(2)).join("/"); ok("   all ten drawn, and no GL error", Object.keys(P).length === 12 && P.err === 0, r.reason || "");
    //                name, the wires' dB at least, more than without the locks by, the whole's no less than without it by, and the most of its shimmer that may be left
    const W = { still: ["*** STANDING STILL ***", 20.8, 6, -2, 0.3], walked: ["walked towards", 17, 2.4, -0.5, 0.6], past: ["walked past", 15.3, 1.2, 0.7, 0.85], sways: ["swaying with nobody telling", 16.5, 2, -0.5, 0.8], dimmed: ["with the light halved eight frames ago", 18, 1.7, 0, 0.35] };
    for (const [k, [name, at, more, lose, left]] of Object.entries(W)) if (P[k]) ok(`!! wires, ${name}: nearer the answer than without locks and than native, steadier, and the whole picture ${lose > 0 ? "no worse for it than by " + lose + " dB" : "no worse for it"}`, P[k].locks[0] > at && P[k].locks[0] > P[k].without[0] + more && P[k].locks[0] > P[k].native[0] + 2 && P[k].locks[1] > P[k].without[1] - lose && P[k].locks[2] < P[k].without[2] * left, `locks ${f(P[k].locks)}, without ${f(P[k].without)}, native ${f(P[k].native)}`);
    if (P.lifts && P.comes && P.fades) ok("!! fog that lifts or comes leaves no specks of what it was: five frames later the locks keep no more pixels wrong than none do; and two frames after a slow fade, under four tenths more", P.lifts[0] < P.lifts[1] * 1.1 && P.comes[0] < 60 && P.fades[0] < P.fades[1] * 1.4, `lifted ${P.lifts[0]}, without locks ${P.lifts[1]}; came ${P.comes[0]}, without ${P.comes[1]}; faded ${P.fades[0]}, without ${P.fades[1]}`);
    if (P.gone) ok("!! wires taken away: a round of the jitter later nothing holds them, and the picture is as near as it is without locks", P.gone.locks[1] > P.gone.without[1] - 0.5, `locks ${f(P.gone.locks)}, without ${f(P.gone.without)}`);
    if (P.covered) ok("!! a box that passes before the wires: they do not show through it, and around it they are held", P.covered.locks[0] > P.covered.without[0] - 0.1 && P.covered.locks[1] > P.covered.without[1] + 2, `locks ${f2(P.covered.locks)}, without ${f2(P.covered.without)}`);
    if (P.thin) ok("!! thin is the wires, and not an edge, a slope, a far pillar or the chequers on any of them", P.thin[0][1] > 60 && P.thin[0][0] === P.thin[0][1] && P.thin[1][0] === 0, J(P.thin));
}

console.log("\n2d. WHAT SWAYS AND DRIFTS (dB over the grass's or the clouds' own pixels: native, FSR 2 not told where they were, and told)");
{
    const r = await swaying, P = r.result || {}, f = (q) => `native ${q.native.toFixed(1)}, not told ${q.untold.toFixed(1)}, told ${q.told.toFixed(1)}; ${q.px} of ${q.all} pixels, ${q.stray} beside it`; ok("   all ten drawn, and no GL error", Object.keys(P).length === 11 && P.err === 0, r.reason || J(r.pageErrors || ""));
    if (P.blown) ok("!! *** GRASS IN A STORM ***, the engine's own: each blade goes back with its own sway, far nearer the answer than not told and level with native; what is told is the blades, nearly all of them and nothing else", P.blown.told > P.blown.untold + 5 && P.blown.told > P.blown.native - 2 && P.blown.px > 0.9 * P.blown.all && P.blown.stray < 0.002 * P.blown.px, f(P.blown));
    if (P.walked) ok("!! ...and walking through it in a light wind", P.walked.told > P.walked.untold + 0.5 && P.walked.px > 0.9 * P.walked.all && P.walked.stray === 0, f(P.walked));
    for (const [k, name, more] of [["volume", "the clouds that are marched through", 2.5], ["puffs", "the clouds of puffs", 4]]) { const a = P[k + "Flown"], b = P[k + "Still"], l = P[k + "Low"], h = P[k + "Behind"]; if (!a || !b || !l || !h) continue;
        ok(`!! *** FLYING UNDER ${name.toUpperCase()} ***: they slide over the sky, and are kept nearer the answer for being told; the clear sky between them is left alone`, a.told > a.untold + more && a.px > 0.8 * a.all && a.stray < 0.1 * a.px, f(a));
        ok("!! ...and low over the land, where a cloud may be farther than the sky's own depth: nearer the answer too", l.told > l.untold + 1 && l.px > 0.8 * l.all && l.stray < 0.1 * l.px, f(l));
        ok("   ...with pillars before them: nothing is said on a pillar", h.px > 1000 && h.land > 1000 && h.landSaid === 0, `${h.px} pixels, ${h.landSaid} of the land's ${h.land}`);
        ok("   ...and to an eye that stays they say nothing: the same picture to the bit", b.same && b.px === 0 && b.untold > 40, f(b)); }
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
    if (r.result) {
        const R0 = r.result, { movers: M, rest: Q, inside: I } = R0, name = ["the turtle", "the cube", "the loose block"];
        ok("!! *** A CREATURE ON ITS MESH, ONE DRAWN AS A CUBE AND A LOOSE BLOCK ARE EACH HELD BY THEIR BOX ***, tumbling, stretched, in the running engine: nearly every pixel they draw, and sent back the way they came", M.n === 3 && M.c.every((c, i) => c.own > 150 && c.held / c.own > 0.97 && c.dx / c.held < -0.0005 && c.off < 0.4 && c.loose / c.own < 0.12), M.c.map((c, i) => `${name[i]} ${c.held} of ${c.own}, ${c.loose} beside it, ${(c.dx / c.held * 600).toFixed(2)} px`).join("; "));
        ok("!! standing still they have no box at all, and the pass is given the scene before its water and particles and after", Q.n === 0 && Q.c.every((c) => c.held === 0 && c.loose === 0 && c.own > 150) && Q.thin, J([Q.n, Q.thin]));
        ok("!! a box with the eye in it holds what is in it too", I.n === 1 && I.c.every((c) => c.own > 150 && c.held === c.own), I.c.map((c) => `${c.held} of ${c.own}`).join("; "));
        ok("!! the engine's own grass tells it of its sway, its clouds only when the eye flies, and nobody else says a thing", R0.grass > 300 && R0.bare === 0 && R0.sky === 0 && R0.flown > 300, J([R0.grass, R0.bare, R0.sky, R0.flown]));
        const B = R0.bones, K = R0.cape, sum = (L) => L.c.reduce((a, c) => [a[0] + c.own, a[1] + c.held], [0, 0]);
        ok("!! *** A CREATURE THAT STANDS AND MOVES ITS LIMBS, AND A CAPE ***, in the running engine, its bones asked of the card: boxes for what moves and no more, and nearly every pixel held", B.n >= 1 && B.n <= 3 && sum(B)[0] > 150 && K.n > 12 && K.n <= 24 && sum(K)[0] > 150 && sum(K)[1] / sum(K)[0] > 0.9, `bones ${B.n}: ${sum(B)}; cape ${K.n}: ${sum(K)}`);
    }
    if (r.result) { const { seen, held } = r.result.speck, hit = seen.filter((n) => n > 0).length; ok("!! a block half a scene pixel wide, in the running engine: most frames miss it, and its lock holds through every one", hit > 0 && hit < 18 && held.every((n) => n > 0), `drawn in ${hit} of 36, held in ${held.filter((n) => n > 0).length}`); }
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
//
// AND FOR THE MOVERS, 2027-01-01: 22 more, the same way, control green, 21 RED: a box drawn for what stands still; the last place measured from this frame's eye; a frame's
// list never emptied; a stretch before the turn; a tilt the other way; a mesh set on its foot; the whole box taken and not what is inside it; the jitter; debris known by
// its place in a list, and bones; a cube's box too small, and a loose one's too big; the picture's half or the clearing of the boxes left out; only the near faces drawn;
// never turned over; half the history kept of every see-through thing, and all of it; the mask given one picture twice; main.js not telling of the floating blocks, and
// taking every mesh for a cube. Five of these were GREEN at first (the turn's order, the foot, the place in the list, the loose cube's size, the near faces), and the two
// checks in node and the one with the eye in a box were written for them. ONE GREEN, AND LEFT SO: the distance a mover should have been at, in the question of what was
// uncovered. It takes a thing that goes a tenth of its distance in one frame, while the eye moves too, and no scene here has one.
//
// AND FOR THE LOCKS, 2027-01-01: 14 more, the same way, control green, 13 RED: thin where one side only is farther; thin looked for across and not up; what has come before a
// lock not ending it, which was GREEN until the box that passes before the wires was added for it; the question of what was uncovered asked of what is locked; a wire sent
// back at the distance of what is behind it, and at a wrong one of its own; the box not held off; a lock that never ages, and one that lasts a single frame; the two not
// swapped; not given back; none ever made; none within reach. Two rules more were in it, and nothing here or in a run past pillars was the worse without them, so they went:
// a second pixel to either side, and the uncovered question asked of the lock's distance. ONE GREEN, AND LEFT SO: the mark's sign not taken off in that question. What is
// marked is locked, and is not asked; only the rim past the lock's reach is.
//
// AND FOR THE FOG, 2027-01-01: Keith's Intel showed pale specks on FSR 2's view from high up, where fog had just lifted: a locked pixel kept the fog's color until its edge
// was hit again. Before the fix 1056 pixels were still wrong five frames after, with no locks 481, now 448. SIX FAULTS in copies, control green, all RED: the lock never
// letting go; letting go at a hair; the full hold on what is seen in this frame; none at all there (the wires shimmer); the light read off the wire itself; and the light
// a lock remembers renewed while it is missed, which was GREEN until the slow fade was added for it. A slow fade still leaves a quarter more wrong than no locks do.
//
// AND FOR WHAT MOVES INSIDE A CREATURE AND WHAT IS DRAWN AFTER THEM, 2027-01-01: 15 faults in render/fsr2Movers.js, in copies, against the checks in node, control green, all RED: the largest bone last; a corner given to its first bone and
// not to the one it follows most; a bone's turn and its place wrong; the creature's own box alone; a tube that does not kick, and one that turns the other way; a cloth's squares one knot over, flat, and new every frame; a fly's left its
// right, and its size; a bone that stands saying nothing; everything after a mover saying so, which was GREEN until two creatures stood side by side in the row; bones asked for with no animator.
//
// AND FOR THE GRASS AND THE CLOUDS, 2027-01-01: 16 faults in copies, against section 2d, control green, all RED: the blades with this wind twice, with the two winds swapped, those hidden behind others too, the last eye forgotten, the
// jitter left in; a cloud wherever the slab is, one no farther than an arm, the eye's step turned round, one told to an eye that stays, told over the land (GREEN until pillars stood before the sky), and farther off than the sky's own
// depth, WHICH WAS IN THE FIRST DRAFT: it threw the history away near the horizon, and a camera that only looked up did not show it; a puff over the land, its last eye forgotten, its whole square, one told to an eye that stays; and nobody
// asked at all. A viewport set again before they draw was taken out and nothing missed it, so it stayed out.
