// WebGLEngine/ui/flyBody.mjs -- 2026-12-29 -- THE FLY'S BODY, DRAWN: the triangles of ui/flyQuakeBody.mjs on a graphics card, for the voxel world (ui/voxelFlyHere.mjs) and for the camera on its back (ui/flyViews.mjs).
//   shapeOf()                  -> a promise of bodyOf()'s shape: fetched once a page, and made ready off its thread
//   bodyFor(gl, shape, big)    -> { draw(vp, eye, { at, f, u }, stroke, fog, far) }; leaves the card's settings as they were
// Gates: tools/ship/voxelFly-selfcheck.mjs, tools/ship/flyViews-selfcheck.mjs.
"use strict";
import { bodyOf, SHADES } from "./flyQuakeBody.mjs";
let coming = null;
export function shapeOf() {
    return coming = coming || new Promise((yes, no) => { const w = new Worker(new URL("../world/townFlyStandWorker.mjs", import.meta.url), { type: "module" }); w.onmessage = ({ data }) => { w.terminate(); if (data.ok) yes(bodyOf(data.fly)); else no(new Error(data.why)); }; w.onerror = () => { w.terminate(); no(new Error("its body did not load")); }; w.postMessage(0); }).catch((e) => { coming = null; throw e; });
}
const VS = `#version 300 es
layout(location=0) in vec2 aUv; layout(location=1) in vec3 aPos; layout(location=2) in vec3 aNor; uniform mat4 uVP; uniform mat3 uTurn; uniform vec3 uAt; uniform float uBig; out vec2 vUv; out vec3 vNor; out vec3 vAt;
void main(){ vec3 p = uAt + uTurn * aPos * uBig; vUv = aUv; vNor = uTurn * aNor; vAt = p; gl_Position = uVP * vec4(p, 1.0); }`;
const FS = `#version 300 es
precision highp float; in vec2 vUv; in vec3 vNor; in vec3 vAt; uniform sampler2D uTint; uniform vec3 uEye; uniform vec3 uFog; uniform vec2 uFar; out vec4 o;
void main(){ vec3 n = normalize(vNor), c = pow(texture(uTint, vUv).rgb, vec3(1.0)), e = normalize(uEye - vAt); if (dot(n, e) < 0.0) n = -n; float sun = max(dot(n, normalize(vec3(0.45, 0.8, 0.4))), 0.0), rim = pow(max(dot(reflect(-e, n), normalize(vec3(0.45, 0.8, 0.4))), 0.0), 24.0);
  c = c * (0.55 + 0.75 * sun) + 0.22 * rim; o = vec4(mix(c, uFog, smoothstep(uFar.x, uFar.y, distance(uEye, vAt))), 1.0); }`;
/** The body on the graphics card. shape: bodyOf()'s. */
export function bodyFor(gl, { data, tris, frames, tint }, big = 1) {
    const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; }, p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, VS)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("the fly's body: " + gl.getProgramInfoLog(p));
    const had = [gl.getParameter(gl.VERTEX_ARRAY_BINDING), gl.getParameter(gl.ARRAY_BUFFER_BINDING), gl.getParameter(gl.TEXTURE_BINDING_2D)], buffer = gl.createBuffer(), tex = gl.createTexture(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const ways = frames.map((from) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); [[0, 2, 8, 0], [1, 3, 24, from], [2, 3, 24, from + 12]].forEach(([i, n, step, at]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, step, at); }); return v; });
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SHADES * SHADES, SHADES, 0, gl.RGBA, gl.UNSIGNED_BYTE, tint); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); gl.bindVertexArray(had[0]); gl.bindBuffer(gl.ARRAY_BUFFER, had[1]); gl.bindTexture(gl.TEXTURE_2D, had[2]); const at = (n) => gl.getUniformLocation(p, n), L = Object.fromEntries(["uVP", "uTurn", "uAt", "uBig", "uTint", "uEye", "uFog", "uFar"].map((n) => [n, at(n)]));
    return { draw(vp, eye, { at, f, u }, stroke, fog, far) {
        const l = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], prog = gl.getParameter(gl.CURRENT_PROGRAM), vao = gl.getParameter(gl.VERTEX_ARRAY_BINDING), unit = gl.getParameter(gl.ACTIVE_TEXTURE), on = [gl.CULL_FACE, gl.BLEND, gl.DEPTH_TEST].map((k) => [k, gl.isEnabled(k)]), mask = gl.getParameter(gl.DEPTH_WRITEMASK);
        gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.useProgram(p); gl.activeTexture(gl.TEXTURE0); const was = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(L.uTint, 0); gl.uniformMatrix4fv(L.uVP, false, vp); gl.uniformMatrix3fv(L.uTurn, false, [...f, ...l, ...u]); gl.uniform3fv(L.uAt, at); gl.uniform1f(L.uBig, big); gl.uniform3fv(L.uEye, eye); gl.uniform3fv(L.uFog, fog); gl.uniform2fv(L.uFar, far);
        gl.bindVertexArray(ways[stroke]); gl.drawArrays(gl.TRIANGLES, 0, 3 * tris); gl.bindVertexArray(vao); gl.bindTexture(gl.TEXTURE_2D, was); gl.activeTexture(unit); gl.useProgram(prog); gl.depthMask(mask); for (const [k, yes] of on) if (yes) gl.enable(k); else gl.disable(k);
    } };
}
