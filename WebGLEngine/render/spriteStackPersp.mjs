// FILE: render/spriteStackPersp.mjs
// VERSION: v1 -- Round F, registered in docs/sprite-stacking.md section 9 before this file existed
//
// SPRITE STACKING UNDER A PERSPECTIVE CAMERA, MEASURED ON THE CPU. No GPU path: the shaders in render/spriteStack.mjs keep the frozen oblique
// views and nothing here is drawn; these are two rasters of the same stack and the same voxels from a pinhole camera, so the gap between
// "the slices" and "the voxels" can be counted at the elevations a game would use.
//
//   perspStackRaster  every pixel's ray meets each slice plane y = slice.y from the TOP down; the first opaque texel is the nearest.
//   perspVoxelRaster  the truth: the same ray walked cell by cell through the voxel grid (a 3D grid walk), the nearest solid cell.
//
// Both use the stack's own turntable: a point (x, z) in the world turns by -yaw about the object's footprint centre into the stack's texel frame
// (tx = c * xr + s * zr + FX / 2, tz = -s * xr + c * zr + FZ / 2), exactly as cpuRaster and voxelRaster do. World y is up and a slice at y = i is
// the BOTTOM face of layer i (the registered convention), so a voxel of layer j fills y in [j, j + 1).
//
// THE CAMERA. It orbits the stack's centre, the point (0, DY / 2, 0): `elev` degrees above the horizon, on the +z side looking toward -z and
// down. right = +x, forward = (0, -sin elev, -cos elev), up = (0, cos elev, -sin elev), so the top of the image is toward -z at a shallow
// elevation and at elev 90 the image is the plan with +z down the image. The field of view is vertical and the frame square. Distance and
// field of view are tied so the stack's bounding sphere (radius R = half the diagonal of foot x height) always fills the frame by the same
// 1.1: give `distance` and the field of view narrows to match, which is how a far camera (rays that are nearly parallel) is asked for.
"use strict";
import { quarterTurn } from "./spriteStack.mjs";

const RAD = Math.PI / 180;

/** A pinhole camera for a stack. { elev (degrees), fovDeg = 35, size = 256, distance = null }. */
export function perspCamera(stack, { elev, fovDeg = 35, size = 256, distance = null } = {}) {
    if (!(elev > 0 && elev <= 90)) throw new Error("elev must be above 0 and at most 90 degrees");
    const [FX, FZ] = stack.foot, DY = stack.dims[1];
    const R = Math.hypot(FX, DY, FZ) / 2;
    const half = distance != null ? Math.asin(Math.min(1, (R * 1.1) / distance)) : (fovDeg * RAD) / 2;
    const dist = distance != null ? distance : (R * 1.1) / Math.sin(half);
    // exact at 90: Math.cos(PI/2) is 6e-17, which would nudge the camera a hair off the vertical
    const se = elev === 90 ? 1 : Math.sin(elev * RAD), ce = elev === 90 ? 0 : Math.cos(elev * RAD);
    const target = [0, DY / 2, 0];
    return {
        elev, width: size, height: size, tanHalf: Math.tan(half), distance: dist, radius: R,
        pos: [target[0], target[1] + dist * se, target[2] + dist * ce],
        fwd: [0, -se, -ce], right: [1, 0, 0], up: [0, ce, -se], target,
    };
}

/** The ray through the centre of pixel (px, py): { o, d } with d not normalised (unit forward plus the image-plane offsets). */
export function perspRay(cam, px, py) {
    const u = ((px + 0.5) / cam.width) * 2 - 1, v = ((py + 0.5) / cam.height) * 2 - 1, k = cam.tanHalf;
    return { o: cam.pos, d: [cam.fwd[0] + u * k * cam.right[0] - v * k * cam.up[0], cam.fwd[1] + u * k * cam.right[1] - v * k * cam.up[1], cam.fwd[2] + u * k * cam.right[2] - v * k * cam.up[2]] };
}

/** Where pixel (px, py)'s ray meets the plane y = y0: { x, y, z, t }, or null if the ray never descends to it. */
export function perspPlaneHit(cam, px, py, y0) {
    const { o, d } = perspRay(cam, px, py);
    if (d[1] === 0) return null;
    const t = (y0 - o[1]) / d[1];
    if (!(t > 0)) return null;
    return { x: o[0] + t * d[0], y: y0, z: o[2] + t * d[2], t };
}

/** A world point's pixel position (fractional, pixel centres at +0.5 as perspRay uses) and its depth along the camera's forward axis. */
export function projectPoint(cam, p) {
    const w = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const depth = dot(w, cam.fwd);
    const u = dot(w, cam.right) / depth / cam.tanHalf, v = -dot(w, cam.up) / depth / cam.tanHalf;
    return { px: ((u + 1) / 2) * cam.width - 0.5, py: ((v + 1) / 2) * cam.height - 0.5, depth };
}

/** The stack seen by the camera: for every pixel, the first opaque texel on the slice planes met from the top down. RGBA, row 0 at the top. */
export function perspStackRaster(stack, cam, yawDeg = 0, obj = { x: 0, z: 0 }) {
    const W = cam.width, H = cam.height, [FX, FZ] = stack.foot, { c, s } = quarterTurn(yawDeg), atlas = stack.atlas;
    const data = new Uint8Array(W * H * 4);
    for (let py = 0; py < H; py++) {
        for (let px = 0; px < W; px++) {
            const { o, d } = perspRay(cam, px, py);
            if (!(d[1] < 0)) continue;                                   // a ray that does not descend meets no plane below the camera
            for (let si = stack.slices.length - 1; si >= 0; si--) {
                const sl = stack.slices[si], t = (sl.y - o[1]) / d[1];
                if (!(t > 0)) continue;
                const xr = o[0] + t * d[0] - obj.x, zr = o[2] + t * d[2] - obj.z;
                const tx = Math.floor(c * xr + s * zr + FX / 2), tz = Math.floor(-s * xr + c * zr + FZ / 2);
                if (tx < 0 || tz < 0 || tx >= FX || tz >= FZ) continue;
                const tc = sl.tile % atlas.cols, tr = Math.floor(sl.tile / atlas.cols);
                const a = ((tr * FZ + tz) * atlas.width + tc * FX + tx) * 4;
                if (atlas.data[a + 3] === 0) continue;
                const dd = (py * W + px) * 4;
                data[dd] = atlas.data[a]; data[dd + 1] = atlas.data[a + 1]; data[dd + 2] = atlas.data[a + 2]; data[dd + 3] = 255;
                break;                                                   // the planes are met in order of depth: this is the nearest
            }
        }
    }
    return { width: W, height: H, data };
}

/** The truth: the same rays walked through the voxel cells (Amanatides and Woo), the nearest solid cell's colour. */
export function perspVoxelRaster(grid, cam, yawDeg = 0, obj = { x: 0, z: 0 }) {
    const W = cam.width, H = cam.height, [DX, DY, DZ] = grid.dims, [FX, FZ] = grid.foot, { c, s } = quarterTurn(yawDeg);
    const data = new Uint8Array(W * H * 4);
    const ox = FX / 2 + c * (cam.pos[0] - obj.x) + s * (cam.pos[2] - obj.z), oz = FZ / 2 - s * (cam.pos[0] - obj.x) + c * (cam.pos[2] - obj.z), oy = cam.pos[1];
    const lim = [DX, DY, DZ];
    for (let py = 0; py < H; py++) {
        for (let px = 0; px < W; px++) {
            const { d } = perspRay(cam, px, py);
            const dir = [c * d[0] + s * d[2], d[1], -s * d[0] + c * d[2]], org = [ox, oy, oz];
            // the slab test against [0, DX] x [0, DY] x [0, DZ]
            let tIn = 0, tOut = Infinity, hit = true;
            for (let a = 0; a < 3 && hit; a++) {
                if (dir[a] === 0) { if (org[a] < 0 || org[a] > lim[a]) hit = false; continue; }
                let t1 = (0 - org[a]) / dir[a], t2 = (lim[a] - org[a]) / dir[a];
                if (t1 > t2) { const q = t1; t1 = t2; t2 = q; }
                if (t1 > tIn) tIn = t1;
                if (t2 < tOut) tOut = t2;
                if (tIn > tOut) hit = false;
            }
            if (!hit || !(tOut > 0)) continue;
            const t0 = tIn + 1e-9;
            const cell = [0, 1, 2].map((a) => Math.min(lim[a] - 1, Math.max(0, Math.floor(org[a] + t0 * dir[a]))));
            const step = [0, 1, 2].map((a) => (dir[a] > 0 ? 1 : dir[a] < 0 ? -1 : 0));
            const tMax = [0, 1, 2].map((a) => (dir[a] === 0 ? Infinity : ((dir[a] > 0 ? cell[a] + 1 : cell[a]) - org[a]) / dir[a]));
            const tDelta = [0, 1, 2].map((a) => (dir[a] === 0 ? Infinity : Math.abs(1 / dir[a])));
            for (;;) {
                const id = (cell[0] * DY + cell[1]) * DZ + cell[2];
                if (grid.solid[id]) {
                    const col = grid.rgb[id], dd = (py * W + px) * 4;
                    data[dd] = (col >> 16) & 255; data[dd + 1] = (col >> 8) & 255; data[dd + 2] = col & 255; data[dd + 3] = 255;
                    break;
                }
                const a = tMax[0] < tMax[1] ? (tMax[0] < tMax[2] ? 0 : 2) : (tMax[1] < tMax[2] ? 1 : 2);
                if (tMax[a] > tOut) break;
                cell[a] += step[a]; tMax[a] += tDelta[a];
                if (cell[a] < 0 || cell[a] >= lim[a]) break;
            }
        }
    }
    return { width: W, height: H, data };
}
