// WebGLEngine/brain/flyEngineView.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: brain/flyEngineView-selfcheck.mjs
//
// THE FLY IN THE ENGINE'S OWN SCENE (registered before this was written: brain/FLY_ENGINE_VIEW_WIP.md). The engine's own render path is a gpuDriven scene drawn
// through gfx/device.js; render/liveCubeCapture.mjs captures six cube faces of it from any point. This file puts a fly at that point: a POSE (where, which way is
// forward, which way is up), the cube resampled into the equirectangular luminance panorama brain/flyEyeView.mjs gathers, and 757 numbers out. It also holds an
// ANSWER KEY, the same scene by analytic ray casting with no renderer in it, so the capture can be graded against something it never touched.
//
// FRAMES. The engine's world is right-handed, +y up (cubeBake's +Y face is up, and lookAt takes [0, 1, 0]). The fly's frame is flyEyeView's: +x front, +y LEFT, +z
// up, azimuth positive to the right. A pose names `forward` and `up` in the world and the module takes left = up x forward; a fly-frame direction (x, y, z) is the
// world direction x forward + y left + z up. Hand check: forward world +x and up world +y give left world -z, so a ball at fly azimuth 60 (to the right) is at
// world +z. The gate tests that with balls, not with this paragraph.
//
// THE FIELD (units cm): a checker ground on the plane y = 0 (2.0 cm squares, 15 x 15 instances of one 16 cm tile, because one 240 cm instance would be frustum culled by
// its bounding sphere), balls (lit, emissive 0) and markers (emissive 1), a sky that is the clear colour. LUMINANCE is Y = 0.2126 R + 0.7152 G + 0.0722 B of the
// STORED 8-bit values, as the screen shows them: display-referred, not scene radiance, and nothing here says otherwise. Colours are whole 8-bit values so quantisation
// costs nothing.
//
// No Math.random, no clock, no I/O. Loads in a page (the gate runs buildField and captureField inside the engine's origin) and in node.
"use strict";
import { dirOf, makePanorama, panoramaFromFunction, eyeView, pixelSolidAngle, azelOf, dot3 } from "./flyEyeView.mjs";
import { dirToFace } from "../render/cubeBake.js";
import { sphereMesh, litPipelineDesc, litBind, shadeAt } from "../render/litSphere.mjs";
import { LAYOUTS, EXTRA_FLOATS, makeGpuDrivenScene } from "../render/gpuDriven.mjs";
import { captureLiveCubemap } from "../render/liveCubeCapture.mjs";

const DEG = Math.PI / 180;
export const FIELD = Object.freeze({
    registered: "brain/FLY_ENGINE_VIEW_WIP.md",
    squareCm: 2, tileSquares: 8, tiles: 15,                       // half extent = tiles * tileSquares * squareCm / 2 = 120 cm
    sky: Object.freeze([140, 178, 242]), light: Object.freeze([200, 200, 190]), dark: Object.freeze([40, 50, 35]),
    ball: Object.freeze([255, 40, 40]), marker: Object.freeze([255, 255, 255]),
    lamp: Object.freeze([10, 30, 5, 0.25]),                       // the lit pipeline's point light: position xyz, ambient
    ballSubdiv: 4,
    eye: Object.freeze([0.7, 2.0, 0.3]),
    near: 0.05, far: 400,
});
export const HALF = (FIELD.tiles * FIELD.tileSquares * FIELD.squareCm) / 2;

// ---- small vectors ----------------------------------------------------------------------------------------------------------------------------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]); if (!(l > 1e-12)) throw new Error("flyEngineView: a zero vector has no direction"); return [a[0] / l, a[1] / l, a[2] / l]; };

/** The luminance of a colour in 0..1. */
export const lumaOf = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

// ---- the pose ---------------------------------------------------------------------------------------------------------------------------------
/** { eye, f, l, u }: forward kept, up made perpendicular to it and rolled `rollDeg` about forward (toward the left), left = up x forward. */
export function makePose({ eye = FIELD.eye, forward = [1, 0, 0], up = [0, 1, 0], rollDeg = 0 } = {}) {
    const f = norm(forward), u0 = norm(sub(up, mul(f, dot3(up, f)))), l0 = cross(u0, f), r = rollDeg * DEG;
    const u = add(mul(u0, Math.cos(r)), mul(l0, Math.sin(r))), l = cross(u, f);
    return Object.freeze({ eye: Object.freeze([...eye]), f, l, u });
}
/** A fly-frame direction (x front, y left, z up) as a world direction. */
export const toWorld = (P, d) => [d[0] * P.f[0] + d[1] * P.l[0] + d[2] * P.u[0], d[0] * P.f[1] + d[1] * P.l[1] + d[2] * P.u[1], d[0] * P.f[2] + d[1] * P.l[2] + d[2] * P.u[2]];
/** A world direction as a fly-frame direction. */
export const toFly = (P, w) => [dot3(w, P.f), dot3(w, P.l), dot3(w, P.u)];

// ---- the scene --------------------------------------------------------------------------------------------------------------------------------
/** A scene: { ground, balls: [{ c, r, kind }] } with kind "ball" (red, lit) or "marker" (white, emissive). `at` places a body by a fly-frame azimuth, elevation and distance. */
export function makeScene({ ground = true, balls = [] } = {}) { return Object.freeze({ ground: !!ground, balls: Object.freeze(balls.map((b) => Object.freeze({ c: Object.freeze([...b.c]), r: b.r, kind: b.kind || "ball" }))) }); }
export function bodyAt(P, azDeg, elDeg, dist, r, kind = "ball") { return { c: add(P.eye, mul(toWorld(P, dirOf(azDeg, elDeg)), dist)), r, kind }; }
/** A body by a fly-frame DIRECTION (a unit vector), distance and radius. */
export function bodyAlong(P, dirFly, dist, r, kind = "marker") { return { c: add(P.eye, mul(toWorld(P, norm(dirFly)), dist)), r, kind }; }

/** The checker's colour (0..255) at ground point (x, z). */
export function groundColour(x, z, { squareCm = FIELD.squareCm } = {}) { const n = Math.floor(x / squareCm) + Math.floor(z / squareCm); return ((n % 2) + 2) % 2 === 0 ? FIELD.light : FIELD.dark; }

/** THE ANSWER KEY: the colour (0..1, three numbers) seen from `eye` along the world direction `d`, by ray casting. The nearest of ground, balls and sky. */
export function radianceAlong(scene, eye, d) {
    let best = Infinity, col = FIELD.sky.map((v) => v / 255);
    if (scene.ground && d[1] < 0) {
        const t = -eye[1] / d[1], x = eye[0] + t * d[0], z = eye[2] + t * d[2];
        if (Math.abs(x) <= HALF && Math.abs(z) <= HALF) { best = t; col = groundColour(x, z).map((v) => v / 255); }
    }
    for (const b of scene.balls) {
        const oc = sub(eye, b.c), B = dot3(oc, d), C = dot3(oc, oc) - b.r * b.r, disc = B * B - C;
        if (disc < 0) continue;
        const t = -B - Math.sqrt(disc);
        if (!(t > 0 && t < best)) continue;
        best = t;
        if (b.kind === "marker") { col = FIELD.marker.map((v) => v / 255); continue; }
        const p = add(eye, mul(d, t)), n = mul(sub(p, b.c), 1 / b.r), s = shadeAt(n, p, FIELD.lamp, 0);
        col = FIELD.ball.map((v) => (v / 255) * s);
    }
    return col;
}
export const lumaAlong = (scene, eye, d) => { const c = radianceAlong(scene, eye, d); return lumaOf(c[0], c[1], c[2]); };

// ---- the scene as meshes and records (for the engine's own renderer) ---------------------------------------------------------------------------
/** One tile of the checker as a gpuDriven lit mesh: squares x squares, four vertices a square so each is one flat colour, scaled so a record's radius `tileRadius()` sizes it. */
export function tileRadius() { return (FIELD.tileSquares * FIELD.squareCm) / Math.SQRT2; }
export function tileMesh() {
    const S = FIELD.tileSquares, sq = FIELD.squareCm, side = S * sq, w = tileRadius(), nv = S * S * 4;
    const positions = new Float32Array(nv * 3), normals = new Float32Array(nv * 3), colors = new Float32Array(nv * 4), indices = new Uint32Array(S * S * 6);
    let v = 0, k = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
        const c = ((i + j) % 2 === 0 ? FIELD.light : FIELD.dark).map((x) => x / 255);
        for (const [dx, dz] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
            positions.set([(i * sq + dx * sq - side / 2) / w, 0, (j * sq + dz * sq - side / 2) / w], v * 3); normals.set([0, 1, 0], v * 3); colors.set([c[0], c[1], c[2], 1], v * 4); v++;
        }
        indices.set([v - 4, v - 1, v - 2, v - 4, v - 2, v - 3], k); k += 6;
    }
    return { positions, normals, indices, color: [1, 1, 1, 1], colors };
}
const FLEET_OF = Object.freeze({ ground: 0, ball: 1, marker: 2 });
/** The records, fleet index and extras (extra.w = emissive) of a scene, as flat arrays. */
export function sceneRecords(scene) {
    const rows = [];
    if (scene.ground) { const T = FIELD.tiles, S = FIELD.tileSquares * FIELD.squareCm; for (let a = 0; a < T; a++) for (let b = 0; b < T; b++) rows.push({ fleet: 0, rec: [-HALF + S / 2 + a * S, 0, -HALF + S / 2 + b * S, tileRadius()], emissive: 1 }); }
    for (const b of scene.balls) rows.push({ fleet: b.kind === "marker" ? 2 : 1, rec: [b.c[0], b.c[1], b.c[2], b.r], emissive: b.kind === "marker" ? 1 : 0 });
    const records = new Float32Array(rows.length * 4), fleetOf = new Uint32Array(rows.length), extras = new Float32Array(rows.length * EXTRA_FLOATS);
    rows.forEach((r, i) => { records.set(r.rec, i * 4); fleetOf[i] = r.fleet; extras[i * EXTRA_FLOATS + 3] = r.emissive; });
    return { records, fleetOf, extras, count: rows.length };
}
/** The gpuDriven scene of a field, on a gfx/device.js device. */
export function buildField(device, scene) {
    const { records, fleetOf, extras, count } = sceneRecords(scene);
    if (!count) throw new Error("flyEngineView.buildField: a scene with no ground and no body has nothing to draw");
    const mk = (name, mesh) => ({ name, lods: [{ name: "only", mesh }], layout: LAYOUTS.lit, pipeline: litPipelineDesc({ tints: [] }), bind: litBind(FIELD.lamp) });
    const body = (c) => sphereMesh(FIELD.ballSubdiv, [c[0] / 255, c[1] / 255, c[2] / 255, 1]);
    const fleets = [mk("ground", tileMesh()), mk("ball", body(FIELD.ball)), mk("marker", body(FIELD.marker))];
    return makeGpuDrivenScene(device, { fleets, fleetOf, thresholds: [], records, headings: extras });
}
/** Six cube faces of a field from `eye`, through the engine's own camera. */
export async function captureField(device, scene, eye, { size = 256 } = {}) {
    const sc = buildField(device, scene), bg = [FIELD.sky[0] / 255, FIELD.sky[1] / 255, FIELD.sky[2] / 255, 1];
    return captureLiveCubemap(device, sc, eye, { size, near: FIELD.near, far: FIELD.far, background: bg });
}

// ---- moving a cube out of a page and into a panorama --------------------------------------------------------------------------------------------
/** { size, b64 }: the six faces as bytes (the capture is 8-bit), base64, so a page can hand them to node cheaply. */
export function packCube(cube) {
    const n = cube.size * cube.size * 3, bytes = new Uint8Array(6 * n);
    for (let f = 0; f < 6; f++) for (let k = 0; k < n; k++) bytes[f * n + k] = Math.round(cube.faces[f][k] * 255);
    let s = ""; for (let k = 0; k < bytes.length; k += 8192) s += String.fromCharCode.apply(null, bytes.subarray(k, k + 8192));
    return { size: cube.size, b64: btoa(s) };
}
/** The inverse: { size, faces: [Float32Array(size*size*3) x 6] } in 0..1. */
export function unpackCube(p) {
    const bin = atob(p.b64), n = p.size * p.size * 3;
    if (bin.length !== 6 * n) throw new Error(`flyEngineView.unpackCube: ${bin.length} bytes for a size ${p.size} cube (wanted ${6 * n})`);
    const faces = []; for (let f = 0; f < 6; f++) { const a = new Float32Array(n); for (let k = 0; k < n; k++) a[k] = bin.charCodeAt(f * n + k) / 255; faces.push(a); }
    return { size: p.size, faces };
}
/** The luminance of every texel: six Float32Array(size*size), index j * size + i in cubeBake's texel convention. */
export function cubeLuma(cube) {
    return cube.faces.map((buf) => { const y = new Float32Array(cube.size * cube.size); for (let k = 0; k < y.length; k++) y[k] = lumaOf(buf[3 * k], buf[3 * k + 1], buf[3 * k + 2]); return y; });
}
/** (world direction) -> the luminance of the nearest texel. */
export function cubeSampler(cube) {
    const Y = cubeLuma(cube), N = cube.size;
    return (wx, wy, wz) => {
        const { face, u, v } = dirToFace([wx, wy, wz]);
        const i = Math.min(N - 1, Math.max(0, Math.floor(((u + 1) / 2) * N))), j = Math.min(N - 1, Math.max(0, Math.floor(((v + 1) / 2) * N)));
        return Y[face][j * N + i];
    };
}
/** The panorama (the fly's frame) of a captured cube, seen by pose P. */
export function panoramaFromCube(cube, P, { width = 1024, height = 512, ss = 2 } = {}) {
    const sample = cubeSampler(cube);
    return panoramaFromFunction(width, height, (x, y, z) => { const w = toWorld(P, [x, y, z]); return sample(w[0], w[1], w[2]); }, ss);
}
/** The panorama of the ANSWER KEY (no renderer): the same frame, the same size. */
export function panoramaFromScene(scene, P, { width = 1024, height = 512, ss = 4 } = {}) {
    return panoramaFromFunction(width, height, (x, y, z) => lumaAlong(scene, P.eye, toWorld(P, [x, y, z])), ss);
}
/** One number per cell of `eye`: { pano, values }. */
export function engineEyeView(cube, P, eye, opts = {}) { const pano = panoramaFromCube(cube, P, opts); return { pano, values: eyeView(pano, eye) }; }
export function keyEyeView(scene, P, eye, opts = {}) { const pano = panoramaFromScene(scene, P, opts); return { pano, values: eyeView(pano, eye) }; }

// ---- reading the results ----------------------------------------------------------------------------------------------------------------------
export function quantile(sorted, q) { if (!sorted.length) return NaN; const x = q * (sorted.length - 1), lo = Math.floor(x), hi = Math.ceil(x); return sorted[lo] + (sorted[hi] - sorted[lo]) * (x - lo); }
/** The error of `a` against `b` in PERCENT OF FULL SCALE (luminance is 0 to 1): { median, p95, max, mean, n, worst (the index of the max) }. */
export function errorStats(a, b) {
    if (a.length !== b.length) throw new Error(`errorStats: ${a.length} values against ${b.length}`);
    const e = new Float64Array(a.length); let worst = 0, sum = 0;
    for (let k = 0; k < a.length; k++) { e[k] = 100 * Math.abs(a[k] - b[k]); sum += e[k]; if (!(e[k] <= e[worst])) worst = k; }
    const s = Float64Array.from(e).sort();
    return { median: quantile(s, 0.5), p95: quantile(s, 0.95), max: s[s.length - 1], mean: sum / a.length, n: a.length, worst };
}
/** The number of cells that differ by more than `thr` (0..1 of full scale). */
export const countChanged = (a, b, thr = 0.05) => { let n = 0; for (let k = 0; k < a.length; k++) if (Math.abs(a[k] - b[k]) > thr) n++; return n; };

/** The 26 directions of a cube's centres (6), edge midpoints (12) and corners (8), as unit vectors in whatever frame is asked. */
export function cubeDirections() {
    const out = [];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) out.push(norm([x, y, z]));
    return out;
}
/** Where each marker is in a panorama: the solid-angle-weighted mean direction of the pixels brighter than `thr` that lie within `radiusDeg` of its true direction.
 *  Returns, per direction, { n (pixels), dir, errDeg } (errDeg NaN when no pixel was found). */
export function markerCentroids(pano, dirs, { radiusDeg = 8, thr = 0.95 } = {}) {
    const W = pano.width, H = pano.height, cosR = Math.cos(radiusDeg * DEG), sum = dirs.map(() => [0, 0, 0]), cnt = dirs.map(() => 0);
    for (let r = 0; r < H; r++) {
        const dO = pixelSolidAngle(pano, r), el = 90 - ((r + 0.5) * 180) / H;
        for (let c = 0; c < W; c++) {
            if (pano.data[r * W + c] < thr) continue;
            const d = dirOf(-180 + ((c + 0.5) * 360) / W, el);
            for (let m = 0; m < dirs.length; m++) if (dot3(d, dirs[m]) > cosR) { sum[m][0] += d[0] * dO; sum[m][1] += d[1] * dO; sum[m][2] += d[2] * dO; cnt[m]++; break; }
        }
    }
    return dirs.map((d, m) => {
        if (!cnt[m]) return { n: 0, dir: null, errDeg: NaN };
        const dir = norm(sum[m]); return { n: cnt[m], dir, errDeg: Math.acos(Math.min(1, dot3(dir, d))) / DEG };
    });
}
export { azelOf, makePanorama };
