// WebGLEngine/render/solidWall.mjs
//
// THE BLASTED WALL OF destructible.html, DRAWN AS A SOLID: physics/mesh/meshCSG.mjs's polygons as a mesh the lit pipeline takes, in solid wood.
//
// The wall is polygons with an exact plane and a tag, SKIN (the face that was always there) or CUT (made by a blast), and no uv anywhere. render/solidWood.mjs
// needs none: it reads the position, so the grain on the face of the hole is the grain that was inside the wall, and a ring that reaches the rim goes on down
// the cut. The tag chooses only the stain -- the old faces are browned, a fresh break is pale -- never the pattern.
//
//   wallMesh(polys, { skin, cut })   { positions, normals, colors, indices, color }: flat normals from each polygon's own plane, one colour per tag
//   wallCamera({ yaw, pitch, width, height, zoom })   { viewProj, eye }: the page's own 2D projection as a matrix, so both pictures line up to the pixel
//   wallScene(device, polys, { look })   a gpuDriven scene of that one mesh; `look` = options over WALL_WOOD, or a function giving them each draw
"use strict";
import { CUT, toTriangles } from "../physics/mesh/meshCSG.mjs";
import * as G from "./gpuDriven.mjs";
import { litPipelineDesc, litBind } from "./litSphere.mjs";

/** The wall's wood: broad, long grain for a slab eight units across, and the two stains. */
export const WALL_WOOD = Object.freeze({ scale: 1.5, rings: 4, lengths: 3, angle: 0, fibers: 0.3, fibersDensity: 10, seed: 3, darken: Object.freeze([0.55, 0.44, 0.36]) });
export const STAIN = Object.freeze({ skin: Object.freeze([0.66, 0.42, 0.24]), cut: Object.freeze([0.93, 0.70, 0.44]) });

export function wallMesh(polys, { skin = STAIN.skin, cut = STAIN.cut } = {}) {
    const tris = [], of = [];
    for (const p of polys) for (const t of toTriangles([p])) { tris.push(t); of.push(p); }
    const n = tris.length * 3, positions = new Float32Array(n * 3), normals = new Float32Array(n * 3), colors = new Float32Array(n * 4), indices = new Uint32Array(n);
    tris.forEach((t, i) => { const c = of[i].src === CUT ? cut : skin; for (let v = 0; v < 3; v++) { const k = i * 3 + v; positions.set(t[v], k * 3); normals.set(of[i].pl.n, k * 3); colors.set([c[0], c[1], c[2], 1], k * 4); indices[k] = k; } });
    return { positions, normals, colors, indices, color: [1, 1, 1, 1] };
}

/** The page projects a turned point (x, y, z) to 520 zoom x / (16 - z) pixels from the middle; the same as a matrix, with depth from 0 at 8 units before the camera to 1 at 24. */
export function wallCamera({ yaw, pitch, width, height, zoom = 1 }) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const X = [cy, 0, -sy], Y = [-sy * sp, cp, -cy * sp], Z = [sy * cp, sp, cy * cp];   // the turned axes, as rows
    const m = new Float32Array(16), row = (r, v, t) => { m[r] = v[0]; m[4 + r] = v[1]; m[8 + r] = v[2]; m[12 + r] = t; };
    row(0, X.map((v) => v * 1040 * zoom / width), 0); row(1, Y.map((v) => v * 1040 * zoom / height), 0); row(2, Z.map((v) => v * -1.5), 12); row(3, Z.map((v) => -v), 16);
    return { viewProj: m, eye: Z.map((v) => v * 16), toWorld: (p) => [0, 1, 2].map((i) => X[i] * p[0] + Y[i] * p[1] + Z[i] * p[2]) };
}

export function wallScene(device, polys, { look = null, light = [600, 1400, 1600, 0.35] } = {}) {
    const wood = () => ({ ...WALL_WOOD, ...(typeof look === "function" ? look() : look || {}) });
    return G.makeGpuDrivenScene(device, {
        fleets: [{ name: "wall", lods: [{ name: "only", mesh: wallMesh(polys) }], layout: G.LAYOUTS.lit, pipeline: litPipelineDesc({ cull: "back", extra: "quat", wood: true }), bind: litBind(light, wood) }],
        fleetOf: new Uint32Array([0]), thresholds: [], records: new Float32Array([0, 0, 0, 1]), headings: new Float32Array([0, 0, 0, 1]),
    });
}
