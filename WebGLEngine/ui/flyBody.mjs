// WebGLEngine/ui/flyBody.mjs -- 2026-12-29 -- THE FLY WITH ITS JOINTS, DRAWN (world/flyAlive.mjs): for the cameras on its back and behind it (ui/flyViews.mjs), and in the voxel world (ui/voxelFlyHere.mjs).
//   aliveOf()               -> a promise of { json, parts }: fetched once a page, and made ready off its thread
//   bodyFor(gl, it, big)    -> { alive, draw(vp, eye, { at, f, u }, rows, { fog, far, light, flash, coarse }) }; size: 1, or how much larger this one is; coarse: a sixth of the corners, for a headset or one of many; leaves the card's settings as they were. rows: alive.rows(how, clock). at: the ground under it. light: how bright the place is, red, green, blue
//   cameraAt(eye, f, u, aspect, fov, near, far)   what a camera there sees, as the engine's renderers ask for it. Pure
// Gates: tools/ship/voxelFly-selfcheck.mjs, tools/ship/flyViews-selfcheck.mjs.
"use strict";
import { createAlive } from "../world/flyAlive.mjs";
export const LONG = 11.9;   // Quake's units for a millimetre of fly: 53 long, as ui/flyQuakeBody.mjs has it
let coming = null;
export function aliveOf() {
    return coming = coming || new Promise((yes, no) => { const w = new Worker(new URL("../world/flyAliveWorker.mjs", import.meta.url), { type: "module" }); w.onmessage = ({ data }) => { w.terminate(); if (data.ok) yes(data); else no(new Error(data.why)); }; w.onerror = () => { w.terminate(); no(new Error("its body did not load")); }; w.postMessage(0); }).catch((e) => { coming = null; throw e; });
}
/** eye, f (ahead) and u (up) in the world's axes. fov: from top to bottom. Any way up, where camera/buildViewProj.js knows only level ones. */
export function cameraAt(eye, f, u, aspect, fov = 1.3, near = 0.05, far = 1000) {
    const r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]], d = (a) => a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2], y = 1 / Math.tan(fov / 2), x = y / aspect, a = (far + near) / (near - far), b = 2 * far * near / (near - far), m = new Float32Array(16);
    for (let i = 0; i < 3; i++) { m[4 * i] = x * r[i]; m[4 * i + 1] = y * u[i]; m[4 * i + 2] = -a * f[i]; m[4 * i + 3] = f[i]; } m[12] = -x * d(r); m[13] = -y * d(u); m[14] = a * d(f) + b; m[15] = -d(f);
    return { position: { x: eye[0], y: eye[1], z: eye[2] }, yaw: Math.atan2(f[0], -f[2]), pitch: Math.asin(Math.max(-1, Math.min(1, f[1]))), viewProj: m, getMatrix: () => m, getViewProjMatrix: () => m };
}
const VS = (n) => `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aCol; layout(location=3) in uint aBone; uniform vec4 uRows[${3 * n}]; uniform mat4 uVP; uniform mat3 uTurn; uniform vec3 uAt; uniform vec3 uBig; out vec3 vCol; out vec3 vNor; out vec3 vAt;
void main(){ int b = 3 * int(aBone); vec4 q = vec4(aPos, 1.0); vec3 p = vec3(dot(uRows[b], q), dot(uRows[b + 1], q), dot(uRows[b + 2], q)), m = vec3(dot(uRows[b].xyz, aNor), dot(uRows[b + 1].xyz, aNor), dot(uRows[b + 2].xyz, aNor));
  vCol = aCol; vNor = uTurn * m; vAt = uAt + uTurn * (p - vec3(uBig.yz, 0.0)) * uBig.x; gl_Position = uVP * vec4(vAt, 1.0); }`;
const FS = `#version 300 es
precision highp float; in vec3 vCol; in vec3 vNor; in vec3 vAt; uniform vec3 uEye; uniform vec3 uSun; uniform vec3 uFog; uniform vec2 uFar; uniform vec3 uLight; uniform float uFilm; out vec4 o;
void main(){ vec3 n = normalize(vNor), e = normalize(uEye - vAt); if (dot(n, e) < 0.0) n = -n; float sun = max(dot(n, uSun), 0.0), rim = pow(max(dot(reflect(-e, n), uSun), 0.0), 28.0), haze = smoothstep(uFar.x, uFar.y, distance(uEye, vAt));
  if (uFilm > 1.5) { o = vec4(pow(vCol, vec3(0.45)), 1.0); return; }
  vec3 c = pow(vCol * uLight * (0.42 + 1.15 * sun) + 0.10 * rim * uLight, vec3(0.50)); float a = 1.0;
  if (uFilm > 0.5) { float thin = 1.0 - abs(dot(n, e)); a = 0.07 + 0.20 * thin + 0.4 * rim; c = mix(vec3(0.75, 0.80, 0.86) * sqrt(uLight), 0.6 + 0.4 * cos(6.28 * (vec3(0.0, 0.33, 0.67) + 1.2 * thin)), 0.13); }
  o = vec4(mix(c, uFog, haze) * a, a); }`;
/** What is asked of the graphics card before drawing among somebody else's things, to put back after. Asking makes the page wait for the card, so who draws many times a picture asks once and hands it on as `had`. */
export const stateOf = (gl) => ({ mask: gl.getParameter(gl.DEPTH_WRITEMASK), mix: [gl.BLEND_SRC_RGB, gl.BLEND_DST_RGB, gl.BLEND_SRC_ALPHA, gl.BLEND_DST_ALPHA].map((k) => gl.getParameter(k)), depthFunc: gl.getParameter(gl.DEPTH_FUNC) });
export function bodyFor(gl, { json, parts }, big = 1) {
    const alive = createAlive(json), make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; }, p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, VS(alive.bones))); gl.attachShader(p, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("the fly's body: " + gl.getProgramInfoLog(p));
    const had = [gl.getParameter(gl.VERTEX_ARRAY_BINDING), gl.getParameter(gl.ARRAY_BUFFER_BINDING)], mesh = Object.fromEntries(Object.entries(parts).map(([name, g]) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); [["position", 3], ["normal", 3], ["color", 3], ["bone", 1]].forEach(([k, n], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g[k], gl.STATIC_DRAW); gl.enableVertexAttribArray(i); if (k === "bone") gl.vertexAttribIPointer(i, 1, gl.UNSIGNED_BYTE, 0, 0); else gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.index, gl.STATIC_DRAW); return [name, { vao, n: g.index.length }]; }));
    gl.bindVertexArray(had[0]); gl.bindBuffer(gl.ARRAY_BUFFER, had[1]); const L = Object.fromEntries(["uRows", "uVP", "uTurn", "uAt", "uBig", "uEye", "uSun", "uFog", "uFar", "uLight", "uFilm"].map((n) => [n, gl.getUniformLocation(p, n)]));
    return { alive, draw(vp, eye, { at, f, u }, rows, { fog = [0, 0, 0], far = [1e6, 2e6], light = [1, 1, 1], sun = [0.42, 0.80, 0.42], flash = false, had = null, coarse = false, size = 1 } = {}) {
        const l = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], prog = gl.getParameter(gl.CURRENT_PROGRAM), vao = gl.getParameter(gl.VERTEX_ARRAY_BINDING), on = [gl.CULL_FACE, gl.BLEND, gl.DEPTH_TEST].map((k) => [k, gl.isEnabled(k)]), { mask, mix } = had || stateOf(gl);
        gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.useProgram(p); gl.uniform4fv(L.uRows, rows); gl.uniformMatrix4fv(L.uVP, false, vp); gl.uniformMatrix3fv(L.uTurn, false, [...f, ...l, ...u]); gl.uniform3fv(L.uAt, at); gl.uniform3f(L.uBig, big * size * LONG, alive.mid[0], alive.mid[1]); gl.uniform3fv(L.uEye, eye); gl.uniform3fv(L.uSun, sun); gl.uniform3fv(L.uFog, fog); gl.uniform2fv(L.uFar, far); gl.uniform3fv(L.uLight, light.map((x) => x + (flash ? 0.6 : 0)));
        const part = (m, film) => { gl.uniform1f(L.uFilm, film); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); }; part((coarse && mesh.light) || mesh.solid, 0); if (flash) part(mesh.flash, 2); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); part(mesh.film, 1);
        gl.blendFuncSeparate(...mix); gl.bindVertexArray(vao); gl.useProgram(prog); gl.depthMask(mask); for (const [k, yes] of on) if (yes) gl.enable(k); else gl.disable(k);
    } };
}
