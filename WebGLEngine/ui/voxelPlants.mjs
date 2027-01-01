// WebGLEngine/ui/voxelPlants.mjs -- 2026-12-31 -- ALIEN PLANTS IN THE VOXEL WORLD: they stand on the land about you, where world/plantsAbout.mjs says, sway in the wind and glow at night.
//
// The engine draws blocks with WebGL2 and no three.js, so this has a small program of its own. The points are those of world/plantForge.mjs, grown once for each kind in a worker. Nothing is put into the world: no block changes, nothing is
// saved, one walks through them, and a fly's eyes, which see blocks, do not see them. Where you have dug or built, in water and on steep land none is drawn. main.js calls draw() in every picture, beside the fly's.
// window.voxelPlants.start() has them in whatever world is there; the menu's demo ALIEN PLANTS GROW HERE begins with them. Gate: tools/ship/plantsElsewhere-selfcheck.mjs.
"use strict";
import { WILDS, wildsNear } from "../world/plantsAbout.mjs";
import { topOf } from "../world/plantModel.mjs";
import { BEAT } from "../world/plantForge.mjs";
import { createGrower } from "./plantGrower.mjs";

const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aCol; layout(location=3) in vec3 aLit; layout(location=4) in vec3 aSwayA; layout(location=5) in vec3 aSwayB;
uniform mat4 uVP; uniform vec3 uAt; uniform vec4 uHow; /* size, cos and sin of its turn, how grown */ uniform vec2 uAir; out vec3 vCol, vLit, vNor, vAt;
vec3 turn(vec3 p) { return vec3(uHow.y * p.x + uHow.z * p.z, p.y, uHow.y * p.z - uHow.z * p.x); }
void main() { float a = uAir.x + uAt.x * 0.7 + uAt.z * 0.4; vec3 p = aPos + uAir.y * (aSwayA * cos(a) + aSwayB * sin(a)); vAt = uAt + turn(p) * uHow.x * uHow.w; vNor = turn(aNor); vCol = aCol; vLit = aLit; gl_Position = uVP * vec4(vAt, 1.0); }`;
const FS = `#version 300 es
precision highp float; in vec3 vCol, vLit, vNor, vAt; uniform vec3 uEye, uSun, uFog; uniform vec2 uFar, uShine; /* daylight, own light */ uniform float uGlass; out vec4 o;
void main() { vec3 n = normalize(vNor), e = normalize(uEye - vAt); if (dot(n, e) < 0.0) n = -n; float sun = max(dot(n, uSun), 0.0), haze = smoothstep(uFar.x, uFar.y, distance(uEye, vAt)); vec3 c = vCol * uShine.x * (0.3 + 0.16 * n.y + 0.5 * sun) + vLit * uShine.y; c = max(vec3(0.0), mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.5)); /* the engine washes the picture out a little afterwards */
  o = vec4(mix(pow(c, vec3(1.0 / 2.2)), uFog, haze), uGlass > 0.5 ? 0.45 : 1.0); }`;
/** By day all light and hardly any glow, by night the other way round. t: the time of day, 0 and 1 midnight, 0.5 noon. Pure. */
export function shineAt(t) { const h = Math.max(0, Math.min(1, (0.5 - Math.abs(((t % 1) + 1) % 1 - 0.5) - 0.17) / 0.13)), day = h * h * (3 - 2 * h); return [0.13 + 0.87 * day, 3.2 - 2.7 * day]; }
/** Whether a plant may stand at x, z, and how high: the ground there, or null in water, on a slope, and where the land's own block is gone or something stands on it. ground(x, z), solid(x, y, z). Pure. */
export function standsAt(x, z, { ground, solid, water }) { const y = ground(x, z); if (!Number.isFinite(y) || y <= water + 0.5) return null; for (const [a, b] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) if (!(Math.abs(ground(x + a, z + b) - y) < 1.6)) return null; const X = Math.floor(x), Z = Math.floor(z), Y = Math.floor(y); if (!solid(X, Y, Z) && !solid(X, Y - 1, Z)) return null; for (let k = 2; k < 5; k++) if (solid(X, Y + k, Z)) return null; return y; }

export function createVoxelPlants({ gl, world, camera, renderer, water = 0, hour = () => 0.5, grower = createGrower({ options: { triangles: 3500 } }), now = () => performance.now() / 1000 }) {
    let on = false, program = null, L = null, near = [], lookAt = -1e9, from = null, error = "", drawn = 0; const kinds = WILDS.kinds.map(() => null), asked = new Set(), since = new Map();
    const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; };
    function build() { const p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, VS)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("the plants: " + gl.getProgramInfoLog(p)); L = Object.fromEntries(["uVP", "uAt", "uHow", "uAir", "uEye", "uSun", "uFog", "uFar", "uShine", "uGlass"].map((n) => [n, gl.getUniformLocation(p, n)])); return p; }
    function take(kind, plant) {
        const had = [gl.getParameter(gl.VERTEX_ARRAY_BINDING), gl.getParameter(gl.ARRAY_BUFFER_BINDING)], vao = gl.createVertexArray(), buffers = []; gl.bindVertexArray(vao); [plant.position, plant.normal, plant.color, plant.lit, plant.swayA, plant.swayB].forEach((a, i) => { const b = gl.createBuffer(); buffers.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); });
        const e = gl.createBuffer(); buffers.push(e); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(plant.index), gl.STATIC_DRAW); gl.bindVertexArray(had[0]); gl.bindBuffer(gl.ARRAY_BUFFER, had[1]); const solid = plant.groups[0] + plant.groups[1]; kinds[kind] = { vao, buffers, solid, glass: plant.groups[2] || 0, k: 1 / topOf(plant), name: plant.name };
    }
    const solid = (x, y, z) => { const v = world.getVoxel(x, y, z); return !!v; }, ground = (x, z) => world.groundAt(x, z);
    /** Who stands about you, looked up again when you have gone a few steps, and every two seconds for what you build. */
    function look(t) {
        const c = camera.position; if (t - lookAt < 2 && from && Math.hypot(c.x - from.x, c.z - from.z) < 6) return; lookAt = t; from = { x: c.x, z: c.z }; near = []; for (const p of wildsNear(c.x, c.z)) { let y = null; try { y = standsAt(p.x, p.z, { ground, solid, water }); } catch (e) {} if (y === null) continue; if (!since.has(p.key)) since.set(p.key, t); near.push({ ...p, y }); }
        for (const k of since.keys()) if (since.size > 600 && !near.some((p) => p.key === k)) since.delete(k); for (const p of near) if (!asked.has(p.kind)) { asked.add(p.kind); grower.grow(WILDS.kinds[p.kind]).then((plant) => { if (on) take(p.kind, plant); else asked.delete(p.kind); }, (e) => { error = String(e.message || e); }); }
    }
    return {
        get on() { return on; }, get error() { return error; }, get drawn() { return drawn; }, get near() { return near; }, kinds,
        start() { on = true; lookAt = -1e9; }, stop() { on = false; near = []; drawn = 0; since.clear(); asked.clear(); for (let i = 0; i < kinds.length; i++) if (kinds[i]) { gl.deleteVertexArray(kinds[i].vao); for (const b of kinds[i].buffers) gl.deleteBuffer(b); kinds[i] = null; } },
        draw(vp = camera.viewProj) {
            drawn = 0; if (!on || !world.groundAt) return; const t = now(), c = camera.position; look(t); const show = near.filter((p) => kinds[p.kind]); if (!show.length) return; try { program = program || build(); } catch (e) { error = String(e.message || e); on = false; return; }
            const was = { p: gl.getParameter(gl.CURRENT_PROGRAM), v: gl.getParameter(gl.VERTEX_ARRAY_BINDING), mask: gl.getParameter(gl.DEPTH_WRITEMASK), on: [gl.CULL_FACE, gl.BLEND, gl.DEPTH_TEST].map((k) => [k, gl.isEnabled(k)]), f: [gl.BLEND_SRC_RGB, gl.BLEND_DST_RGB, gl.BLEND_SRC_ALPHA, gl.BLEND_DST_ALPHA].map((k) => gl.getParameter(k)) };
            gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.useProgram(program); gl.uniformMatrix4fv(L.uVP, false, vp); gl.uniform3f(L.uEye, c.x, c.y, c.z); gl.uniform3f(L.uSun, 0.42, 0.8, 0.42); gl.uniform3fv(L.uFog, renderer.fogColor || [0.78, 0.65, 0.55]); gl.uniform2f(L.uFar, renderer.fogNear || 60, renderer.fogFar || 220); gl.uniform2fv(L.uShine, shineAt(hour())); gl.uniform2f(L.uAir, (t * BEAT) % (2 * Math.PI), 1);
            const one = (p, glass) => { const K = kinds[p.kind], n = glass ? K.glass : K.solid; if (!n) return; const up = Math.min(1, 0.04 + (t - (since.get(p.key) ?? t)) / 6); gl.bindVertexArray(K.vao); gl.uniform3f(L.uAt, p.x, p.y - 0.12, p.z); gl.uniform4f(L.uHow, K.k * p.tall, Math.cos(p.turn), Math.sin(p.turn), up); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, glass ? 4 * K.solid : 0); if (!glass) drawn++; };
            gl.uniform1f(L.uGlass, 0); for (const p of show) one(p, false); if (show.some((p) => kinds[p.kind].glass)) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(L.uGlass, 1); for (const p of [...show].reverse()) one(p, true); }
            gl.bindVertexArray(was.v); gl.useProgram(was.p); gl.depthMask(was.mask); gl.blendFuncSeparate(...was.f); for (const [k, yes] of was.on) if (yes) gl.enable(k); else gl.disable(k);
        },
    };
}
