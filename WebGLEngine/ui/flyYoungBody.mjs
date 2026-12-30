// WebGLEngine/ui/flyYoungBody.mjs -- 2026-12-29 -- HOW EGGS, GRUBS AND PUPAE OF THE FLIES LOOK (world/flyYoung.mjs), in the voxel world. The owner: "See the young flies".
// 2026-12-30 -- and the spider of the challenge (world/flyChallenge.mjs), of the same tubes: legsOf(phase, leaps).
//   youngFor(gl, mm) -> { draw(vp, eye, list, { fog, far, had, light, sun }) }; mm: a millimetre in the world's lengths. list: [{ at: the ground under it, f, u, stage, t, long, phase, eats }]. Leaves the card's settings as they were
// All of them are one soft tube that the graphics card bends: the egg with its two threads, the grub with its rings and a wave that runs from its tail to its head as it crawls, the pupa that goes from pale to brown and shows red eyes and dark wings
// before the fly comes out, and the empty case with its lid off. MADE UP from how real ones are described, not from a scan. Gate: tools/ship/flyYoung-selfcheck.mjs.
"use strict";
import { stateOf } from "./flyBody.mjs";
const RINGS = 56, SIDES = 14, KINDS = { egg: 0, grub: 1, pupa: 2, husk: 3 }, HORN = 4, SPIDER = 5;
/** The spider's parts, each a tube: [from, way, length, thickness, which: 0 leg, 1 body, 2 an eye], for a length of 1, x ahead, z up. Four of its eight legs are lifted at a time. Pure. */
export function legsOf(phase, leaps = false) {
    const out = [[[0.1, 0, 0.24], [-1, 0, 0.12], 0.62, 0.21, 1], [[0.02, 0, 0.24], [1, 0, 0], 0.34, 0.14, 1]]; for (const y of [0.05, -0.05]) for (const [x, z] of [[0.3, 0.3], [0.33, 0.25]]) out.push([[x, y * (z < 0.3 ? 1.5 : 1), z], [1, 0, 0.3], 0.05, 0.026, 2]);
    for (let i = 0; i < 8; i++) { const side = i < 4 ? 1 : -1, k = i % 4, turn = phase * 2 * Math.PI + ((k + (i < 4 ? 0 : 1)) % 2) * Math.PI, lift = leaps ? 0 : Math.max(0, Math.sin(turn)) * 0.09, a = [0.62, 1.2, 1.85, 2.5][k] + (leaps ? (k < 2 ? -0.35 : 0.3) : 0.16 * Math.cos(turn)), c = Math.cos(a), s = side * Math.sin(a), at = (r, z) => [0.18 + r * c, r * s, z], p = [at(0.08, 0.24), at(0.4, 0.5 + lift), at(0.7, 0.24 + lift), at(0.86, leaps ? 0.1 : lift)];
        for (let j = 0; j < 3; j++) { const d = p[j + 1].map((v, m) => v - p[j][m]), l = Math.hypot(...d); out.push([p[j], d.map((v) => v / l), l + 0.02, [0.045, 0.036, 0.026][j], 0]); } } return out;
}
/** What hangs on it: threads of the egg, breathing horns of the pupa. From where, which way, how long and how thick, for a length of 1. */
export const HORNS = Object.freeze({ egg: [[[0.3, 0.05, 0.3], [0.62, 0.35, 0.5], 0.5, 0.018], [[0.3, -0.05, 0.3], [0.62, -0.35, 0.5], 0.5, 0.018]], pupa: [[[0.42, 0.07, 0.24], [0.8, 0.35, 0.45], 0.1, 0.013], [[0.42, -0.07, 0.24], [0.8, -0.35, 0.45], 0.1, 0.013]] });
const VS = `#version 300 es
layout(location=0) in vec2 aAt; uniform mat4 uVP; uniform mat3 uTurn; uniform vec3 uFoot; uniform float uLong, uPhase, uEats, uAge; uniform int uKind; uniform vec3 uFrom, uWay; uniform vec2 uHorn; out vec3 vNor; out vec3 vAt; out vec2 vS;
float cap(float s, float a, float b) { return sqrt(clamp(1.0 - pow(clamp((a - s) / a, 0.0, 1.0), 2.0), 0.0, 1.0)) * sqrt(clamp(1.0 - pow(clamp((s - 1.0 + b) / b, 0.0, 1.0), 2.0), 0.0, 1.0)); }
vec3 pt(float s, float a) {
  if (uKind == ${HORN}) { vec3 w = normalize(uWay), l = normalize(cross(vec3(0.0, 0.0, 1.0), w)), t = cross(w, l); return uFrom + w * uHorn.x * s + vec3(0.0, 0.0, 0.12 * uHorn.x * s * s) + (l * cos(a) + t * sin(a)) * uHorn.y * (1.0 - 0.45 * s) * cap(s, 0.02, 0.1); }
  if (uKind == ${SPIDER}) { vec3 w = normalize(uWay), l = normalize(cross(vec3(0.0, 0.0, 1.0), w)), t = cross(w, l); float big = uHorn.y * (uAge > 0.5 ? cap(s, 0.55, 0.45) : (1.0 - 0.25 * s) * cap(s, 0.04, 0.04)); return uFrom + w * uHorn.x * s + (l * cos(a) + t * sin(a)) * big; }
  float r, x = s - 0.5, up = 0.0, y = 0.0;
  if (uKind == 0) r = 0.19 * cap(s, 0.5, 0.5);
  else if (uKind == 1) { r = 0.125 * cap(s, 0.13, 0.05) * (1.0 - 0.62 * pow(s, 2.4)) * (1.0 + 0.05 * cos(6.2832 * 11.0 * s));
    float d = s - (1.5 * fract(uPhase) - 0.25), g = exp(-d * d / 0.012); r *= 1.0 + 0.2 * g; x += 0.045 * d / 0.11 * g * -1.0; up = 0.02 * g; float head = smoothstep(0.7, 1.0, s); up += uEats * head * 0.045 * (0.6 + sin(uPhase * 60.0)); y = 0.05 * head * sin(uPhase * 6.2832 * 0.5); }
  else r = 0.165 * cap(s, 0.3, 0.22) * (1.0 + 0.022 * cos(6.2832 * 9.0 * s)) * (1.0 - 0.12 * smoothstep(0.75, 1.0, s));
  float z = sin(a); if (z < 0.0) z *= 0.8; return vec3(x, y + r * cos(a), up + r * (0.8 + z)); }
void main(){ float s = aAt.x, a = aAt.y, e = 0.006, s0 = max(0.0, s - e), s1 = min(1.0, s + e); vec3 p = pt(s, a), ds = pt(s1, a) - pt(s0, a), da = pt(s, a + 0.05) - pt(s, a - 0.05), n = cross(da, ds); if (dot(n, n) < 1e-14) n = vec3(s < 0.5 ? -1.0 : 1.0, 0.0, 0.0);
  vNor = uTurn * normalize(n); vAt = uFoot + uTurn * p * uLong; vS = vec2(s, a); gl_Position = uVP * vec4(vAt, 1.0); }`;
const FS = `#version 300 es
precision highp float; precision highp int; in vec3 vNor; in vec3 vAt; in vec2 vS; uniform vec3 uEye, uSun, uFog, uLight; uniform vec2 uFar; uniform float uAge; uniform int uKind, uOf; out vec4 o;
void main(){ float s = vS.x, side = abs(cos(vS.y)), top = sin(vS.y); vec3 c;
  if (uOf == ${SPIDER}) c = uAge > 1.5 ? vec3(0.75, 0.08, 0.04) : uAge > 0.5 ? mix(vec3(0.10, 0.07, 0.05), vec3(0.42, 0.30, 0.16), smoothstep(0.72, 0.95, top) * (0.5 + 0.5 * cos(6.2832 * 4.0 * s))) : mix(vec3(0.16, 0.10, 0.06), vec3(0.05, 0.035, 0.03), step(0.5, fract(s * 2.0)));
  else if (uOf == 0) c = vec3(0.86, 0.84, 0.76);
  else if (uOf == 1) { c = vec3(0.80, 0.71, 0.50); /* what it has eaten shows through */ c = mix(c, vec3(0.42, 0.30, 0.16), 0.55 * smoothstep(0.25, 0.4, s) * (1.0 - smoothstep(0.6, 0.8, s)) * smoothstep(0.2, 0.9, top)); c *= 0.86 + 0.14 * cos(6.2832 * 11.0 * s); if (s > 0.965) c = vec3(0.03, 0.02, 0.02); if (s < 0.05 && side > 0.3 && top > 0.0) c = vec3(0.45, 0.18, 0.05); }
  else { float old = smoothstep(0.0, 0.22, uAge); c = mix(vec3(0.80, 0.70, 0.46), vec3(0.42, 0.17, 0.05), uOf == 3 ? 0.65 : old); c *= 0.84 + 0.16 * cos(6.2832 * 9.0 * s);
    if (uOf == 2) { float late = smoothstep(0.7, 0.92, uAge); c = mix(c, vec3(0.42, 0.02, 0.02), late * smoothstep(0.55, 0.85, side) * smoothstep(0.76, 0.8, s) * (1.0 - smoothstep(0.88, 0.92, s))); c = mix(c, vec3(0.05, 0.04, 0.04), late * smoothstep(0.35, 0.7, side) * smoothstep(0.3, 0.36, s) * (1.0 - smoothstep(0.6, 0.66, s))); } }
  if (uKind == ${HORN}) c = uOf == 0 ? vec3(0.9) : vec3(0.5, 0.3, 0.12); else if (uOf == 3 && s > 0.84 + 0.02 * sin(5.0 * vS.y)) discard; /* the lid is off */
  vec3 n = normalize(vNor), e = normalize(uEye - vAt); if (dot(n, e) < 0.0) { n = -n; if (uOf == 3) c *= 0.45; } float sun = max(dot(n, uSun), 0.0), wet = pow(max(dot(reflect(-e, n), uSun), 0.0), 40.0) * (uOf == 1 ? 0.18 : 0.08), haze = smoothstep(uFar.x, uFar.y, distance(uEye, vAt));
  o = vec4(mix(pow(c * uLight * (0.34 + 0.5 * sun) + wet * uLight, vec3(0.62)), uFog, haze), 1.0); }`;
/** The tube: how far along it, and how far round. Pure. */
export function tube(rings = RINGS, sides = SIDES) { const at = [], index = []; for (let i = 0; i <= rings; i++) for (let k = 0; k < sides; k++) at.push(i / rings, 2 * Math.PI * k / sides); for (let i = 0; i < rings; i++) for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + (k + 1) % sides; index.push(a, b, a + sides, b, b + sides, a + sides); } return { at: new Float32Array(at), index: new Uint16Array(index) }; }
export function youngFor(gl, mm) {
    const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; }, p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, VS)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("the young flies: " + gl.getProgramInfoLog(p));
    const had0 = [gl.getParameter(gl.VERTEX_ARRAY_BINDING), gl.getParameter(gl.ARRAY_BUFFER_BINDING)], g = tube(), mesh = gl.createVertexArray(); gl.bindVertexArray(mesh); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g.at, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.index, gl.STATIC_DRAW); gl.bindVertexArray(had0[0]); gl.bindBuffer(gl.ARRAY_BUFFER, had0[1]);
    const L = Object.fromEntries(["uVP", "uTurn", "uFoot", "uLong", "uPhase", "uEats", "uAge", "uKind", "uOf", "uFrom", "uWay", "uHorn", "uEye", "uSun", "uFog", "uFar", "uLight"].map((n) => [n, gl.getUniformLocation(p, n)]));
    return { drawn: 0, draw(vp, eye, list, { fog = [0, 0, 0], far = [1e6, 2e6], light = [1, 1, 1], sun = [0.42, 0.80, 0.42], had = null } = {}) {
        this.drawn = 0; if (!list.length) return; const prog = gl.getParameter(gl.CURRENT_PROGRAM), vao = gl.getParameter(gl.VERTEX_ARRAY_BINDING), on = [gl.CULL_FACE, gl.BLEND, gl.DEPTH_TEST].map((k) => [k, gl.isEnabled(k)]), { mask } = had || stateOf(gl);
        gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.useProgram(p); gl.bindVertexArray(mesh); gl.uniformMatrix4fv(L.uVP, false, vp); gl.uniform3fv(L.uEye, eye); gl.uniform3fv(L.uSun, sun); gl.uniform3fv(L.uFog, fog); gl.uniform2fv(L.uFar, far); gl.uniform3fv(L.uLight, light);
        const tube1 = () => gl.drawElements(gl.TRIANGLES, g.index.length, gl.UNSIGNED_SHORT, 0);
        for (const { at, f, u, stage, t, long, phase, eats } of list) { const l = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], kind = stage === "spider" ? SPIDER : KINDS[stage]; if (kind === undefined) continue; this.drawn++;
            gl.uniformMatrix3fv(L.uTurn, false, [...f, ...l, ...u]); gl.uniform3fv(L.uFoot, at); gl.uniform1f(L.uLong, long * mm); gl.uniform1f(L.uPhase, phase % 64); gl.uniform1f(L.uEats, eats ? 1 : 0); gl.uniform1f(L.uAge, t); gl.uniform1i(L.uKind, kind); gl.uniform1i(L.uOf, kind); if (kind === SPIDER) { for (const [from, way, far9, thick, which] of legsOf(phase, eats)) { gl.uniform1f(L.uAge, which); gl.uniform3fv(L.uFrom, from); gl.uniform3fv(L.uWay, way); gl.uniform2f(L.uHorn, far9, thick); tube1(); } continue; } tube1();
            for (const [from, way, far9, thick] of HORNS[stage] || []) { gl.uniform1i(L.uKind, HORN); gl.uniform3fv(L.uFrom, from); gl.uniform3fv(L.uWay, way); gl.uniform2f(L.uHorn, far9, thick); tube1(); } }
        gl.bindVertexArray(vao); gl.useProgram(prog); gl.depthMask(mask); for (const [k, yes] of on) if (yes) gl.enable(k); else gl.disable(k);
    } };
}
