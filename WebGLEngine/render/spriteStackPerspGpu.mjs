// FILE: render/spriteStackPerspGpu.mjs
// VERSION: v1 -- Round K, arm C (docs/sprite-stacking.md section 13.4, registered before this file existed)
//
// THE GPU PERSPECTIVE PATH, ITS PURE HALF. Round F measured a perspective camera on the CPU only (render/spriteStackPersp.mjs; section 10.5 said "no GPU perspective path"). The GPU half needs three
// things that can be said and checked without a GPU, and they are here:
//
//   PERSP_VERT / PERSP_FRAG   the shader text. The vertex shader places the SAME instanced quads as the oblique shader (the same turntable arithmetic, the same atlas lookup) and multiplies the world
//                             point (xp, y, zp) by uViewProj instead of the frozen oblique view; the fragment shader is STACK_FRAG (alpha test, the texel's own colour), imported, not copied.
//   viewProjOf(cam, ...)      the 4 x 4 (column-major, WebGL order) from a pinhole camera of render/spriteStackPersp.mjs: pixel centres where perspRay puts them, depth positive along `fwd`,
//                             near and far wrapped round the scene. projectWith(m, p, cam) is its CPU mirror, compared with the Round F `projectPoint` in the gate.
//   cameraAt / framingCamera  a pinhole camera of any aspect (render/spriteStackPersp.mjs's perspCamera is square), and one placed so that every object of a layout is inside the frame (KC5, KC6).
//   perspSceneRaster          the CPU reference for MANY stacks: every pixel's ray, each object's first opaque hit from the top plane down (as perspStackRaster does), the nearest hit over the
//                             objects winning (a tie goes to the earlier object). With ONE object it must equal perspStackRaster byte for byte (KC1).
//
// Imports render/spriteStack.mjs and render/spriteStackPersp.mjs (neither edited). No three, no GL, no DOM.
"use strict";
import { quarterTurn, STACK_FRAG } from "./spriteStack.mjs";

export const PERSP_VERT = `
uniform vec2 uFoot;        // padded footprint in texels
uniform mat4 uViewProj;    // world -> clip, from viewProjOf
uniform vec3 uAtlas;       // tile columns, atlas width, atlas height
attribute vec4 aSlice;     // tile, y, world x, world z
attribute vec2 aTurn;      // cos, sin of the stack's yaw
varying vec2 vUv;
void main() {
    vec2 local = position.xz * uFoot;
    vec2 d = local - 0.5 * uFoot;
    float xp = aTurn.x * d.x - aTurn.y * d.y + aSlice.z;
    float zp = aTurn.y * d.x + aTurn.x * d.y + aSlice.w;
    gl_Position = uViewProj * vec4(xp, aSlice.y, zp, 1.0);
    float col = mod(aSlice.x, uAtlas.x), row = floor(aSlice.x / uAtlas.x);
    vUv = (vec2(col, row) * uFoot + local) / uAtlas.yz;
}
`;
export const PERSP_FRAG = STACK_FRAG;

const RAD = Math.PI / 180;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * A pinhole camera of any frame size, in the field names render/spriteStackPersp.mjs uses (pos, fwd, right, up, tanHalf, width, height) plus `aspect`. It orbits `target` at `distance`, `elev` degrees
 * above the horizon, on the +z side looking toward -z and down. The vertical field of view is `fovDeg`.
 */
export function cameraAt({ target, distance, elev, fovDeg = 35, width, height }) {
    if (!(elev > 0 && elev <= 90)) throw new Error("elev must be above 0 and at most 90 degrees");
    const se = elev === 90 ? 1 : Math.sin(elev * RAD), ce = elev === 90 ? 0 : Math.cos(elev * RAD);
    return { elev, width, height, aspect: width / height, tanHalf: Math.tan((fovDeg * RAD) / 2), distance, radius: 0,
        pos: [target[0], target[1] + distance * se, target[2] + distance * ce], fwd: [0, -se, -ce], right: [1, 0, 0], up: [0, ce, -se], target };
}

/** The camera's ray through the centre of pixel (px, py): the Round F construction with the horizontal extent scaled by the aspect (1 for a square frame, which leaves the arithmetic as it was). */
export function rayOf(cam, px, py) {
    const u = ((px + 0.5) / cam.width) * 2 - 1, v = ((py + 0.5) / cam.height) * 2 - 1, k = cam.tanHalf, ka = k * (cam.aspect || 1);
    return { o: cam.pos, d: [cam.fwd[0] + u * ka * cam.right[0] - v * k * cam.up[0], cam.fwd[1] + u * ka * cam.right[1] - v * k * cam.up[1], cam.fwd[2] + u * ka * cam.right[2] - v * k * cam.up[2]] };
}

/** The view-projection of a pinhole camera, column-major (m[col * 4 + row]); near and far are distances along `fwd`. */
export function viewProjOf(cam, near, far) {
    if (!(near > 0 && far > near)) throw new Error("need 0 < near < far");
    const k = cam.tanHalf, ka = k * (cam.aspect || 1), A = (far + near) / (far - near), B = (-2 * far * near) / (far - near);
    const rows = [
        [cam.right[0] / ka, cam.right[1] / ka, cam.right[2] / ka, -dot(cam.right, cam.pos) / ka],
        [cam.up[0] / k, cam.up[1] / k, cam.up[2] / k, -dot(cam.up, cam.pos) / k],
        [A * cam.fwd[0], A * cam.fwd[1], A * cam.fwd[2], -A * dot(cam.fwd, cam.pos) + B],
        [cam.fwd[0], cam.fwd[1], cam.fwd[2], -dot(cam.fwd, cam.pos)],
    ];
    const m = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) m[c * 4 + r] = rows[r][c];
    return m;
}

/** What the vertex shader does with a world point, on the CPU: { px, py, depth (positive along fwd), ndcZ }; pixel centres at +0.5 as the Round F `projectPoint` has them. */
export function projectWith(m, p, cam) {
    const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13];
    const z = m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    return { px: ((x / w + 1) / 2) * cam.width - 0.5, py: ((1 - y / w) / 2) * cam.height - 0.5, depth: w, ndcZ: z / w };
}

/** Near and far for a scene: the camera's distance to the target, plus and minus the radius of the sphere that holds the objects and the stack's height. */
export function clipFor(cam, stack, objects) {
    const R = Math.hypot(stack.foot[0], stack.foot[1]) / 2 + stack.dims[1];
    let far = 0;
    for (const o of objects) far = Math.max(far, Math.hypot(o.x - cam.target[0], o.z - cam.target[2]));
    const S = far + R;
    return { near: Math.max(0.5, cam.distance - S), far: cam.distance + S };
}

/** True when the projected point (x, y, z) lies inside the frame's pixel rectangle. */
const inside = (cam, p) => { const q = projectWith(viewProjOf(cam, 0.5, 1e6), p, cam); return q.depth > 0 && q.px >= 0 && q.px <= cam.width - 1 && q.py >= 0 && q.py <= cam.height - 1; };

/**
 * A camera at `elev` and `fovDeg` aimed at the middle of the layout's bounding box (at half the stack's height), as near as it can be (found by bisection on the distance) with the ground point
 * and the top of EVERY object's centre inside the frame.
 */
export function framingCamera(stack, objects, { elev = 45, fovDeg = 35, width = 1280, height = 720 } = {}) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const o of objects) { x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); z0 = Math.min(z0, o.z); z1 = Math.max(z1, o.z); }
    const target = [(x0 + x1) / 2, stack.dims[1] / 2, (z0 + z1) / 2], H = stack.dims[1];
    const ok = (d) => { const cam = cameraAt({ target, distance: d, elev, fovDeg, width, height }); return objects.every((o) => inside(cam, [o.x, 0, o.z]) && inside(cam, [o.x, H, o.z])); };
    let hi = 8;
    for (let i = 0; i < 60 && !ok(hi); i++) hi *= 2;
    let lo = hi / 2;
    for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; }
    return cameraAt({ target, distance: hi, elev, fovDeg, width, height });
}

/**
 * The CPU reference for a perspective scene of several stacks: per pixel, each object's first opaque texel from the TOP plane down, and the nearest of those (smallest ray parameter t) wins,
 * a tie going to the earlier object. RGBA, row 0 at the top, uncovered pixels 0,0,0,0.
 */
export function perspSceneRaster(stack, cam, objects, yaws = null) {
    const W = cam.width, H = cam.height, [FX, FZ] = stack.foot, atlas = stack.atlas, data = new Uint8Array(W * H * 4);
    const turns = objects.map((o, i) => quarterTurn(yaws ? yaws[i] : (o.yaw || 0)));
    for (let py = 0; py < H; py++) {
        for (let px = 0; px < W; px++) {
            const { o, d } = rayOf(cam, px, py);
            if (!(d[1] < 0)) continue;
            let bestT = Infinity, bestA = -1;
            for (let oi = 0; oi < objects.length; oi++) {
                const obj = objects[oi], { c, s } = turns[oi];
                for (let si = stack.slices.length - 1; si >= 0; si--) {
                    const sl = stack.slices[si], t = (sl.y - o[1]) / d[1];
                    if (!(t > 0)) continue;
                    const xr = o[0] + t * d[0] - obj.x, zr = o[2] + t * d[2] - obj.z;
                    const tx = Math.floor(c * xr + s * zr + FX / 2), tz = Math.floor(-s * xr + c * zr + FZ / 2);
                    if (tx < 0 || tz < 0 || tx >= FX || tz >= FZ) continue;
                    const tc = sl.tile % atlas.cols, tr = Math.floor(sl.tile / atlas.cols), a = ((tr * FZ + tz) * atlas.width + tc * FX + tx) * 4;
                    if (atlas.data[a + 3] === 0) continue;
                    if (t < bestT) { bestT = t; bestA = a; }
                    break;
                }
            }
            if (bestA >= 0) { const dd = (py * W + px) * 4; data[dd] = atlas.data[bestA]; data[dd + 1] = atlas.data[bestA + 1]; data[dd + 2] = atlas.data[bestA + 2]; data[dd + 3] = 255; }
        }
    }
    return { width: W, height: H, data };
}

/** The ten registered poses of KC1 and KC2: elevations 75, 60, 45, 30, 15 at yaws 0 and 45. */
export const PERSP_POSES = Object.freeze([75, 60, 45, 30, 15].flatMap((elev) => [0, 45].map((yaw) => Object.freeze({ elev, yaw }))));
export const PERSP_SIZE = 256;
export const PERSP_FOV = 35;

/**
 * KC1 to KC7 over what was read. read: { kc1: { poses: [{ elev, yaw, differ }] }, kc2: { launches: { software: [...], hardware: [...] } each [{ elev, yaw, differ, covered }] },
 * kc3: { reversedDiffer, differ, covered }, kc4: [{ stacks, calls, triangles, slices }], kc5: [{ N, oblique, persp }] (ms), kc6: { ms }, kc7: { gpuMs, cpuMs } }. A missing piece is NOT READ (held null).
 */
export function perspRows(read) {
    const rows = [], row = (id, hard, held, text, detail) => rows.push({ id, hard, held, text, detail });
    const has = (x) => x !== undefined && x !== null;
    row("KC1", false, has(read.kc1) ? read.kc1.poses.length === 10 && read.kc1.poses.every((p) => p.differ === 0) : null, "the new CPU scene raster with one object equals perspStackRaster byte for byte at the ten poses", has(read.kc1) ? read.kc1.poses.map((p) => `${p.elev}/${p.yaw}: ${p.differ}`).join(", ") : "not read");
    const hw = has(read.kc2) ? read.kc2.hardware : null;
    row("KC2", false, hw ? hw.length === 10 && hw.every((p) => p.differ * 1000 <= p.covered) : null, "GPU, one stack, 256 x 256, the ten poses: at most 0.1 percent of the CPU raster's covered pixels differ at every pose (hardware scored; software described)",
        hw ? "hardware " + hw.map((p) => `${p.elev}/${p.yaw}: ${p.differ}/${p.covered}`).join(", ") + (read.kc2.software ? "; software worst " + read.kc2.software.reduce((m, p) => Math.max(m, p.differ), 0) : "") : "not read");
    row("KC3a", true, has(read.kc3) ? read.kc3.reversedDiffer === 0 : null, "six overlapping stacks in perspective: the draw is byte-identical when the object list is reversed", has(read.kc3) ? `${read.kc3.reversedDiffer} pixels differ` : "not read");
    row("KC3b", false, has(read.kc3) ? read.kc3.differ * 500 <= read.kc3.covered : null, "six overlapping stacks at elevation 45: the GPU frame is within 0.2 percent of the CPU scene raster's covered pixels", has(read.kc3) ? `${read.kc3.differ} of ${read.kc3.covered}` : "not read");
    row("KC4", true, has(read.kc4) ? read.kc4.length >= 2 && read.kc4.every((r) => r.calls === 1 && r.triangles === 2 * r.stacks * r.slices) : null, "mechanics: one draw call and exactly 2 * stacks * slices triangles at 100 and at 1000 stacks in perspective", has(read.kc4) ? read.kc4.map((r) => `${r.stacks}: ${r.calls} call, ${r.triangles} triangles`).join(", ") : "not read");
    row("KC5", false, has(read.kc5) ? read.kc5.length === 2 && read.kc5.every((r) => 2 * r.persp <= 3 * r.oblique) : null, "rig: the perspective path at N = 1000 and 10000 takes at most 1.5 times the oblique path's time at the same N, same launch", has(read.kc5) ? read.kc5.map((r) => `${r.N}: ${r.persp.toFixed(3)} ms against ${r.oblique.toFixed(3)} (${(r.persp / r.oblique).toFixed(2)} times)`).join("; ") : "not read");
    const p10 = has(read.kc5) ? read.kc5.find((r) => r.N === 10000) : null;
    row("KC6", false, p10 ? p10.persp <= 16.7 : null, "rig: the perspective path at N = 10000 takes at most 16.7 ms a frame", p10 ? `${p10.persp.toFixed(3)} ms` : "not read");
    row("KC7", false, has(read.kc7) ? read.kc7.cpuMs >= 20 * read.kc7.gpuMs : null, "rig: one 256 x 256 perspective frame on the GPU is at least 20 times faster than perspStackRaster for the same frame", has(read.kc7) ? `GPU ${read.kc7.gpuMs.toFixed(3)} ms, CPU ${read.kc7.cpuMs.toFixed(1)} ms (${(read.kc7.cpuMs / read.kc7.gpuMs).toFixed(0)} times)` : "not read");
    return rows;
}

export function perspWords(rows) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    if (by.KC1.held === false) return "THE NEW CPU SCENE RASTER IS NOT THE ROUND F ONE: NOTHING ELSE OF ARM C CAN BE READ";
    const w = (id, yes, no) => (by[id].held === null ? "NOT READ" : by[id].held ? yes : no);
    return `${w("KC2", "THE GPU PERSPECTIVE FRAME MATCHES THE CPU RASTER AT ALL TEN POSES WITHIN A TENTH OF A PERCENT", "THE GPU PERSPECTIVE FRAME DIFFERS FROM THE CPU RASTER BY MORE THAN A TENTH OF A PERCENT AT A POSE")}; ${w("KC3a", "THE DRAW DOES NOT DEPEND ON OBJECT ORDER", "THE DRAW DEPENDS ON OBJECT ORDER")}; ${w("KC5", "PERSPECTIVE COSTS AT MOST HALF AGAIN OF OBLIQUE", "PERSPECTIVE COSTS MORE THAN HALF AGAIN OF OBLIQUE")}`;
}
