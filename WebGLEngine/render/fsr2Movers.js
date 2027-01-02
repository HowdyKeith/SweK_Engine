// render/fsr2Movers.js -- 2027-01-01 -- WHERE THE THINGS THAT MOVE BY THEMSELVES WERE A FRAME AGO, for FSR 2 (render/fsr2Pass.js).
//
// A dozen renderers draw them, each with a shader of its own, and a second output in every one would cost the scene whether or not FSR 2 is on. So none of them is
// asked. Each mover is given as a BOX that holds it: the box now, and the box a frame ago. The boxes are drawn once over the finished scene's depth, and a pixel whose
// place lies inside one is taken back the way the box came: moved, turned and stretched with it. Where boxes overlap, the last one
// seen holds: a creature's own comes first and then one for each of its bones, the largest first, so a limb goes with its bone. What no box says, a fold or a blink, the
// history's own box (render/fsr2Pass.js) catches.
//
//   see(key, m)    this frame, for every mover: its box, by makeBox. A key is anything that stays the same from frame to frame
//   turn()         the frame is over: what was seen is what the next frame compares with
//   moved          [Float32Array, count]: FLOATS numbers for each box that is elsewhere than it was, and for what comes after it of the same thing; nothing for what stands still, or is new
"use strict";
import { scaleFor } from "./entityVisuals.js";
import { TURRET_GEOM } from "./turretRenderer.js";

/** Per box: itself now (local to world, 3 rows), its inverse (3 rows), itself a frame ago (3 rows); the worlds are measured from the eye now and the eye then. */
export const MOVER_FLOATS = 36;

/** A box: `at` + `rows` * (c + h * l) for l in -1..1, `rows` the 3 x 3 that turns and stretches it. 12 numbers, three rows of (x, y, z, place). */
export function makeBox(rows, at, c, h) {
    const o = new Float64Array(12);
    for (let r = 0; r < 3; r++) { const a = rows[r * 3], b = rows[r * 3 + 1], d = rows[r * 3 + 2]; o[r * 4] = a * h[0]; o[r * 4 + 1] = b * h[1]; o[r * 4 + 2] = d * h[2]; o[r * 4 + 3] = at[r] + a * c[0] + b * c[1] + d * c[2]; }
    return o;
}

/** render/EntityMeshRenderer.js's way of turning: roll, then pitch, then yaw, and the stretch LAST, along the world's axes. */
export function entityRows(yaw, tilt, roll, sx, sy, sz) {
    const cy = Math.cos(yaw), y = Math.sin(yaw), cp = Math.cos(tilt), p = Math.sin(tilt), cr = Math.cos(roll), r = Math.sin(roll);
    return [(cy * cr + y * p * r) * sx, (-cy * r + y * p * cr) * sx, y * cp * sx, cp * r * sy, cp * cr * sy, -p * sy, (-y * cr + cy * p * r) * sz, (y * r + cy * p * cr) * sz, cy * cp * sz];
}

/** The inverse of a box: world to local, as three rows. null for a flat one. */
export function invertBox(m) {
    const [a, b, c, x, d, e, f, y, g, h, i, z] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C;
    if (!(Math.abs(det) > 1e-12)) return null;
    const o = [A / det, (c * h - b * i) / det, (b * f - c * e) / det, 0, B / det, (a * i - c * g) / det, (c * d - a * f) / det, 0, C / det, (b * g - a * h) / det, (a * e - b * d) / det, 0];
    for (let r = 0; r < 3; r++) o[r * 4 + 3] = -(o[r * 4] * x + o[r * 4 + 1] * y + o[r * 4 + 2] * z);
    return o;
}

export class Movers {
    constructor() { this.now = new Map(); this.was = new Map(); this.buf = new Float32Array(MOVER_FLOATS * 64); }

    see(key, box) { this.now.set(key, box); }

    turn() { [this.now, this.was] = [this.was, this.now]; this.now.clear(); }

    clear() { this.now.clear(); this.was.clear(); }

    /** The boxes that are elsewhere than a frame ago, from the two eyes. */
    moved(eye, eyeWas) {
        let n = 0; const stirred = new Set();
        for (const [key, m] of this.now) {
            const w = this.was.get(key); if (!w) continue;
            let same = true; for (let i = 0; i < 12 && same; i++) same = m[i] === w[i]; if (same && !stirred.has(key.of)) continue;   // a part that keeps still beside one that moves says so, or the other's box would take it along
            if (key.of) stirred.add(key.of);
            const from = (b, e) => { const o = Float64Array.from(b); for (let r = 0; r < 3; r++) o[r * 4 + 3] -= e[r]; return o; }, here = from(m, eye), inv = invertBox(here); if (!inv) continue;
            if ((n + 1) * MOVER_FLOATS > this.buf.length) { const b = new Float32Array(this.buf.length * 2); b.set(this.buf); this.buf = b; }
            this.buf.set(here, n * MOVER_FLOATS); this.buf.set(inv, n * MOVER_FLOATS + 12); this.buf.set(from(w, eyeWas), n * MOVER_FLOATS + 24); n++;
        }
        return [this.buf, n];
    }
}

const bones = new WeakMap();
/**
 * A mesh's bones as boxes, in the mesh's own places: [{ joint, c, h }], the largest first; each holds the corners that follow that bone more than any other. Asked of the card once a mesh, since not every
 * way a mesh comes in by keeps its numbers.
 */
export function boneBoxes(gl, mesh) {
    let out = bones.get(mesh); if (out) return out;
    bones.set(mesh, out = []); const n = mesh.vertexCount, joints = (mesh.jointsComponentType ?? gl.UNSIGNED_SHORT) === gl.UNSIGNED_BYTE ? new Uint8Array(n * 4) : new Uint16Array(n * 4), weights = new Float32Array(n * 4), at = new Float32Array(n * 3), held = gl.getParameter(gl.ARRAY_BUFFER_BINDING), by = new Map();
    for (const [buf, to] of [[mesh.vbo, at], [mesh.jbo, joints], [mesh.wbo, weights]]) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.getBufferSubData(gl.ARRAY_BUFFER, 0, to); } gl.bindBuffer(gl.ARRAY_BUFFER, held);
    for (let v = 0; v < n; v++) {
        let k = v * 4; for (let i = k + 1; i < v * 4 + 4; i++) if (weights[i] > weights[k]) k = i;
        let b = by.get(joints[k]); if (!b) by.set(joints[k], b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]); for (let a = 0; a < 3; a++) { const x = at[v * 3 + a]; if (x < b[a]) b[a] = x; if (x > b[a + 3]) b[a + 3] = x; }
    }
    for (const [joint, b] of by) { const c = [0, 1, 2].map((a) => (b[a] + b[a + 3]) / 2), h = [0, 1, 2].map((a) => (b[a + 3] - b[a]) / 2), least = 0.05 * Math.max(...h); out.push({ joint, c, h: h.map((x) => x * 1.05 + least) }); }   // least: a flat one has an inside too
    return out.sort((a, b) => b.h[0] * b.h[1] * b.h[2] - a.h[0] * a.h[1] * a.h[2]);
}

/** For seeScene: an entity's bones and where its animator has them, from render/EntityMeshRenderer.js; null for one without. `cut`: the bones of limbs that are off (rig/RigSystem.js), which are drawn a second time, by `flown`. */
export const bonesIn = (r) => (e) => { const mesh = r.assetVAOs.get(e.assetId)?.mesh, an = r._animators.get(e.id), now = an?.jointMatrices; if (!now || !mesh?.isRigged || !mesh.jbo || !mesh.wbo) return null;
    return { boxes: boneBoxes(r.gl, mesh), now, cut: an.detachedBones, flown: an.computeLimbJointMatrices?.() }; };

const keys = new WeakMap();
/** A key for the i-th part of a thing that has no name of its own. */
function part(of, i) { let k = keys.get(of); if (!k) keys.set(of, k = []); return k[i] = k[i] || { of, i }; }

/** A cloth, each square of its net a box as it lies: `at` the places of its (cols + 1) x (rows + 1) knots. */
export function seeCloth(movers, of, at, cols, rows) {
    for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
        const k = (r * (cols + 1) + c) * 3, d = k + (cols + 1) * 3, mid = [0, 1, 2].map((a) => (at[k + a] + at[k + 3 + a] + at[d + a] + at[d + 3 + a]) / 4), u = [0, 1, 2].map((a) => (at[k + 3 + a] + at[d + 3 + a] - at[k + a] - at[d + a]) / 4), v = [0, 1, 2].map((a) => (at[d + a] + at[d + 3 + a] - at[k + a] - at[k + 3 + a]) / 4);
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], thick = 0.25 * Math.sqrt(Math.hypot(...u) * Math.hypot(...v)) / (Math.hypot(...n) || 1);   // room for a fold
        movers.see(part(of, i), makeBox([u[0], v[0], n[0] * thick, u[1], v[1], n[1] * thick, u[2], v[2], n[2] * thick], mid, [0, 0, 0], [1.1, 1.1, 1]));
    }
}

/** What is drawn after the creatures: the OGRE's turrets' tubes ({ key, x, y, z, scale, aimYaw, recoil }), cloths (gpu/CapeShield.js, gpu/MagicCarpetMain.js) and the flies that live here ({ key, at, f, u, mm }). */
export function seeMore(movers, { turrets = [], cloths = [], flies = [] }) {
    const G = TURRET_GEOM; for (const t of turrets) { const s = t.scale || 1, c = Math.cos(t.aimYaw || 0) * s, d = Math.sin(t.aimYaw || 0) * s; movers.see(t.key, makeBox([c, 0, -d, 0, s, 0, d, 0, c], [t.x, t.y, t.z], [G.TUBE_LENGTH / 2 - (t.recoil || 0), G.TUBE_BASE_ELEV, 0], [G.TUBE_LENGTH * 0.51, G.TUBE_RADIUS * 1.05, G.TUBE_RADIUS * 1.05])); }
    for (const c of cloths) seeCloth(movers, c, c.sim.worldPos, c.geom.cols, c.geom.rows);
    // a fly: 4.5 mm long, standing on its feet
    for (const { key, at, f, u, mm } of flies) { const l = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]; movers.see(key, makeBox([f[0] * mm, l[0] * mm, u[0] * mm, f[1] * mm, l[1] * mm, u[1] * mm, f[2] * mm, l[2] * mm, u[2] * mm], at, [0, 0, 1.5], [3.2, 3.2, 1.5])); }
}

/** A little wider than its thing, sideways and up, for limbs and for what the depth cannot tell; not downwards, where the ground is. */
const WIDER = 0.15, UNIT = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/**
 * What main.js's scene holds of them, this frame: the entities, each by its mesh's bounds or as the cube it is drawn as, and the loose cubes of render/debrisRenderer.js.
 * `boundsOf(e)` is the mesh's { minX .. maxZ }, or null for one drawn as a cube; `bonesOf(e)` its bones, by bonesIn.
 */
export function seeScene(movers, { entities = [], boundsOf = () => null, bonesOf = () => null, debris = [], ragdolls = [] }) {
    for (const e of entities) {
        const b = boundsOf(e), s = (b && e.scale) ?? scaleFor(e.kind || "other"), sx = (b && e.scaleX) ?? s, sy = (b && e.scaleY) ?? s, sz = (b && e.scaleZ) ?? s;
        if (!b) { movers.see(e.id, makeBox(UNIT, [e.x, e.y + s * 0.5, e.z], [0, 0.005, 0], [s * 0.505, s * 0.5, s * 0.505])); continue; }
        const lo = [b.minX, b.minY, b.minZ], hi = [b.maxX, b.maxY, b.maxZ], c = lo.map((v, i) => (v + hi[i]) / 2), h = lo.map((v, i) => (hi[i] - v) / 2), up = h[1] * WIDER / 2;
        const E = entityRows(e.yaw ?? 0, e.tiltX ?? 0, e.tiltZ ?? 0, sx, sy, sz), at = [e.x, e.y + sy * 0.5, e.z], B = bonesOf(e);
        movers.see(e.id, makeBox(E, at, [c[0], c[1] + up, c[2]], [h[0] * (1 + WIDER), h[1] * 0.995 + up, h[2] * (1 + WIDER)]));
        if (B) for (let i = 0; i < B.boxes.length; i++) {   // mesh to bone's place, and then as the whole creature is turned and put
            const { joint, c: mid, h: half } = B.boxes[i], o = joint * 16, J = B.cut?.has(joint) ? B.flown : B.now, rows = new Array(9), to = new Array(3);
            for (let r = 0; r < 3; r++) { for (let k = 0; k < 3; k++) rows[r * 3 + k] = E[r * 3] * J[o + k * 4] + E[r * 3 + 1] * J[o + k * 4 + 1] + E[r * 3 + 2] * J[o + k * 4 + 2]; to[r] = at[r] + E[r * 3] * J[o + 12] + E[r * 3 + 1] * J[o + 13] + E[r * 3 + 2] * J[o + 14]; }
            movers.see(part(B.now, i), makeBox(rows, to, mid, half));
        }
    }
    // a loose cube shrinks as it goes, and its size is known only to who packs it, in the order of its list
    for (const sys of debris) { const list = sys.particles || sys.objects || [], { data, count } = sys.getInstanceData(); for (let i = 0; i < count; i++) { const o = i * 7, h = data[o + 3] * 0.51; movers.see(list[i], makeBox(UNIT, [data[o], data[o + 1], data[o + 2]], [0, 0, 0], [h, h, h])); } }
    for (const sys of ragdolls) { const { data, count } = sys.getInstanceData(); let i = 0; for (const r of sys._active || []) for (const bone of r.ragdoll.worldPos) { if (i >= count) return; const o = i++ * 7, h = data[o + 3] * 0.51; movers.see(bone, makeBox(UNIT, [data[o], data[o + 1], data[o + 2]], [0, 0, 0], [h, h, h])); } }
}

export const MOVERS_VERT_GLSL = `#version 300 es
precision highp float;
layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec4 a2;     // the box now
layout(location=3) in vec4 b0; layout(location=4) in vec4 b1; layout(location=5) in vec4 b2;     // its inverse
layout(location=6) in vec4 c0; layout(location=7) in vec4 c1; layout(location=8) in vec4 c2;     // the box a frame ago
uniform mat4 uSee;         // from the eye, to clip space
uniform vec2 uShift;       // the jitter, in clip space
flat out vec4 i0, i1, i2, w0, w1, w2;
void main() {
  // a cube in 36 corners, the far side's faces kept, so that an eye inside one still sees it
  int f = gl_VertexID / 6, k = gl_VertexID % 6, ax = f >> 1; float s = float(f & 1) * 2.0 - 1.0;
  vec2 q = vec2(k == 1 || k == 2 || k == 4 ? 1.0 : -1.0, k == 2 || k == 4 || k == 5 ? 1.0 : -1.0); if (s < 0.0) q.x = -q.x;
  vec3 l = ax == 0 ? vec3(s, q.x, q.y) : ax == 1 ? vec3(q.y, s, q.x) : vec3(q.x, q.y, s);
  vec4 p = vec4(l, 1.0);
  gl_Position = uSee * vec4(dot(a0, p), dot(a1, p), dot(a2, p), 1.0);
  gl_Position.xy += uShift * gl_Position.w;
  i0 = b0; i1 = b1; i2 = b2; w0 = c0; w1 = c1; w2 = c2;
}`;

/** rg how far to look back, in the picture's own 0..1; b the distance it should have been at; a 1 where a mover is. */
export const MOVERS_FRAG_GLSL = `#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D uDepth;
uniform vec2 uJit;
uniform mat4 uPlace, uSeeWas;        // clip space to (the way from the eye, 1) / distance; from the last eye to its clip space
flat in vec4 i0, i1, i2, w0, w1, w2;
out vec4 frag;
void main() {
  vec2 size = vec2(textureSize(uDepth, 0)), uv = (gl_FragCoord.xy - uJit) / size;
  vec4 p = uPlace * vec4(uv * 2.0 - 1.0, texelFetch(uDepth, ivec2(gl_FragCoord.xy), 0).r * 2.0 - 1.0, 1.0);
  p /= p.w;
  vec4 l = vec4(dot(i0, p), dot(i1, p), dot(i2, p), 1.0);
  if (any(greaterThan(abs(l.xyz), vec3(1.0)))) discard;
  vec4 q = uSeeWas * vec4(dot(w0, l), dot(w1, l), dot(w2, l), 1.0);
  if (q.w <= 0.0) discard;
  frag = vec4(q.xy / q.w * 0.5 + 0.5 - uv, q.w, 1.0);
}`;
