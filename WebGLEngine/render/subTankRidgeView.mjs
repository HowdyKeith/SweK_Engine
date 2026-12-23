// WebGLEngine/render/subTankRidgeView.mjs -- UNNUMBERED (FOLLOW-UP 46 of brain/SUB_FIELD_NAV_WIP.md; the gate is brain/subTankRidge-selfcheck.mjs)
//
// HOW THE SUB AQUARIUM SHOWS A FLOOR THAT IS NOT FLAT (brain/subTankRidge.mjs): the raised part as a triangle mesh for the 3D view, the skyline and the line under one sub for the depth view, and a shade for the plan. Pure arithmetic over floor(x, y) -> depth; the page and render/subAquarium3d.mjs draw it.
"use strict";
const LOW = [0x1d, 0x2a, 0x25].map((v) => ((v / 255 + 0.055) / 1.055) ** 2.4), HIGH = [0.5, 0.42, 0.26];   // linear colours: the flat floor's own (render/subAquarium3d.mjs 0x1d2a25), so the foot has no edge, and sand at the top

/** The raised part of the floor as a mesh in the 3D view's frame (X = x, Y = -depth, Z = y): { positions, colors (Float32Array, xyz and rgb a vertex), index }. Only cells with a corner more than `least` metres above `base` are in it, so the flat floor stays the plane it was. */
export function raisedMesh(floor, { length, width, base = 50, step = 4, least = 0.3 }) {
    const nx = Math.round(length / step), nz = Math.round(width / step), positions = new Float32Array((nx + 1) * (nz + 1) * 3), colors = new Float32Array(positions.length), index = [], up = new Float32Array((nx + 1) * (nz + 1));
    let top = 0; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i, x = i * length / nx, y = j * width / nz, d = floor(x, y); positions.set([x, -d, y], 3 * k); up[k] = base - d; top = Math.max(top, up[k]); }
    for (let k = 0; k < up.length; k++) { const t = top > 0 ? Math.max(0, up[k] / top) : 0; for (let c = 0; c < 3; c++) colors[3 * k + c] = LOW[c] + (HIGH[c] - LOW[c]) * t; }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (Math.max(up[a], up[b], up[c], up[d]) > least) index.push(a, c, b, b, c, d); }
    return { positions, colors, index };
}
/** The skyline of the floor seen from the side: for `n` + 1 places along the length the shallowest floor over the width, [[x, depth], ...]. */
export function skyline(floor, { length, width, n = 125, across = 24 }) {
    return Array.from({ length: n + 1 }, (_, i) => { const x = i * length / n; let d = Infinity; for (let j = 0; j <= across; j++) d = Math.min(d, floor(x, j * width / across)); return [x, d]; });
}
/** The floor along the length at one y (under the selected sub): [[x, depth], ...]. */
export const lineAt = (floor, y, { length, n = 125 }) => Array.from({ length: n + 1 }, (_, i) => { const x = i * length / n; return [x, floor(x, y)]; });
/** The plan view's shade: [{ x, y, size, up }] for every square of `size` metres whose middle stands more than 1 m above `base`; `up` is its height as a share of `base` in steps of a tenth, so the steps read as contour lines. */
export function shade(floor, { length, width, base = 50, size = 5 }) {
    const out = []; for (let y = 0; y < width; y += size) for (let x = 0; x < length; x += size) { const h = base - floor(x + size / 2, y + size / 2); if (h > 1) out.push({ x, y, size, up: Math.ceil(10 * h / base) / 10 }); }
    return out;
}
