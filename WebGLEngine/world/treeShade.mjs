// WebGLEngine/world/treeShade.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/treeShade-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 11 (committed at 635679601, before this file existed).
//
// THE SHADOW OF A TREE ON FLAT GROUND: how much of the sun gets through its leaves and wood to each square of a map laid over the shadow, made afresh from the posed parts (world/swayTree.mjs's words) every step. A part is laid down along the sun's
// direction; its place in its own length and width goes up evenly with x and z, so a square costs a few multiplications. Its edge is as wide as the sun is from there, and the square. Open shares multiply. Coarser copies, each half as fine, are for wide looks.
// The answer key (world/rainGarden.mjs's lightAt) and the card read the same words. Centimetres; the ground is y = 0. No node import, no DOM.
"use strict";
import { CLOUDS } from "./cloudSky.mjs";
import { TREE, PART, coverPart } from "./swayTree.mjs";
import { sunHidden } from "./ballShadow.mjs";

/** The map: n squares a side, `cell` cm each; levels: the map and its coarser copies down to 4 squares a side. */
export const SHADE = Object.freeze({ n: 256, cell: 1.25, levels: 7 });
/** Where each level begins in the words, and how many words there are. */
export const LEVEL_AT = Object.freeze(Array.from({ length: SHADE.levels + 1 }, (_, l) => { let s = 0; for (let i = 0; i < l; i++) s += (SHADE.n >> i) ** 2; return s; })), SHADE_WORDS = LEVEL_AT[SHADE.levels];
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/** Lays the posed parts down along sunDir (pointing to the sun) into a map: { words (the share of the sun let through, level after level), x0, z0 (the first square's corner), over (parts that stuck out past the map, all or part of them) }. `out`: words to use again. `got` (a number a part): the parts are laid from the nearest to the sun down, and got[i] is made the share of the sun that those before part i let through to it. */
export function layShade(parts, sunDir, out = null, got = null) {
    if (!(sunDir[1] > 0.05)) throw new Error(`layShade: the sun at ${sunDir[1]} up -- it must stand clear of the ground`);
    const { n, cell } = SHADE, N = parts.length / PART, words = out && out.length === SHADE_WORDS ? out : new Float32Array(SHADE_WORDS), [dx, dy, dz] = sunDir, sx = dx / dy, sz = dz / dy; words.fill(1, 0, n * n); let ax = Infinity, bx = -Infinity, az = Infinity, bz = -Infinity, over = 0;
    for (let i = 0; i < N; i++) { const o = PART * i, x = parts[o] - sx * parts[o + 1], z = parts[o + 2] - sz * parts[o + 1]; if (x < ax) ax = x; if (x > bx) bx = x; if (z < az) az = z; if (z > bz) bz = z; }
    const x0 = N ? (Math.round((ax + bx) / 2 / cell) - n / 2) * cell : 0, z0 = N ? (Math.round((az + bz) / 2 / cell) - n / 2) * cell : 0, thin = cell * Math.sqrt(dy);   // thin: the side of a square with the area one of the map's has seen from the sun
    const order = got ? fromTheSun(parts, sunDir) : null; if (got) { if (got.length !== N) throw new Error(`layShade: got -- ${N} numbers, one a part`); got.fill(1); }
    for (let k = 0; k < N; k++) {
        const i = order ? order[k] : k, o = PART * i, H = parts[o + 3], ex = parts[o + 4], ey = parts[o + 5], ez = parts[o + 6], half = parts[o + 7], wood = parts[o + 12] > 0.5, cy = parts[o + 1], px = parts[o] - sx * cy, pz = parts[o + 2] - sz * cy, far = cy / dy, soft = Math.hypot(1.8 * CLOUDS.sunR * far, thin), ed = ex * dx + ey * dy + ez * dz;   // 1.8 sun radii: a square's side with the area of the sun's disc
        let ux, uz, vx, vz, fu, fv, lean = 0, L = H, tip = 0;
        if (wood) {   // u along it, v across it, both as the sun sees them
            const q = Math.max(1e-6, 1 - ed * ed), sn = Math.sqrt(q), lx = (dy * ez - dz * ey) / sn, lz = (dx * ey - dy * ex) / sn; L = H + TREE.lap * half; ux = (ex - ed * dx) / q; uz = (ez - ed * dz) / q; vx = lx; vz = lz; fu = soft / sn; fv = soft; tip = parts[o + 11] / H;
        } else {      // the leaf's own plane: where the sun's ray through the place meets it
            const nx = parts[o + 8], ny = parts[o + 9], nz = parts[o + 10], dn = dx * nx + dy * ny + dz * nz; if (Math.abs(dn) < 1e-3) continue; const wx = ny * ez - nz * ey, wy = nz * ex - nx * ez, wz = nx * ey - ny * ex, wd = wx * dx + wy * dy + wz * dz, k = ed / dn, m = wd / dn; ux = ex - k * nx; uz = ez - k * nz; vx = wx - m * nx; vz = wz - m * nz;
            const along = 1 + k * k; fu = soft * Math.sqrt(along); lean = (k * m) / along; fv = soft / (Math.abs(dn) * Math.sqrt(along));
        }
        // the shadow's box on the ground: solve u and v back to x and z
        const D = ux * vz - uz * vx; if (Math.abs(D) < 1e-9) continue; const eu = L + fu / 2, ev = half + Math.abs(tip) * H + fv / 2 + Math.abs(lean) * fu, rx = (Math.abs(vz) * eu + Math.abs(uz) * ev) / Math.abs(D), rz = (Math.abs(vx) * eu + Math.abs(ux) * ev) / Math.abs(D), i0 = Math.ceil((px - rx - x0) / cell - 0.5), i1 = Math.floor((px + rx - x0) / cell - 0.5), j0 = Math.ceil((pz - rz - z0) / cell - 0.5), j1 = Math.floor((pz + rz - z0) / cell - 0.5);
        if (i0 < 0 || j0 < 0 || i1 >= n || j1 >= n) over++; const iu = 1 / fu, iv = 1 / fv; let lit = 0, all = 0;
        for (let j = Math.max(0, j0); j <= Math.min(n - 1, j1); j++) for (let c = Math.max(0, i0); c <= Math.min(n - 1, i1); c++) {
            const x = x0 + (c + 0.5) * cell - px, z = z0 + (j + 0.5) * cell - pz, u = ux * x + uz * z, a = Math.max(-L, u - fu / 2), b = Math.min(L, u + fu / 2); if (b <= a) continue; let v = vx * x + vz * z, w;
            if (wood) w = half + tip * clamp(u, -H, H); else { const p = a / H, r = b / H; v += lean * ((a + b) / 2 - u); w = half * (1 - (p + r) / 8 - (p * p + p * r + r * r) / 3 + ((p + r) * (p * p + r * r)) / 16); }
            const f = Math.min(v + fv / 2, w) - Math.max(v - fv / 2, -w); if (f > 0) { const share = (b - a) * iu * Math.min(1, f * iv), q = j * n + c; lit += share * words[q]; all += share; words[q] *= 1 - share; }
        }
        if (got && all > 0) got[i] = lit / all;
    }
    for (let l = 1; l < SHADE.levels; l++) { const m = n >> l, A = LEVEL_AT[l - 1], B = LEVEL_AT[l]; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const q = A + 4 * j * m + 2 * i; words[B + j * m + i] = (words[q] + words[q + 1] + words[q + 2 * m] + words[q + 2 * m + 1]) / 4; } }
    return { words, x0, z0, over };
}
/** The parts in order from the nearest to the sun. */
export function fromTheSun(parts, sunDir) { const n = parts.length / PART, s = new Float64Array(n), order = new Uint32Array(n); for (let i = 0; i < n; i++) { const o = PART * i; s[i] = parts[o] * sunDir[0] + parts[o + 1] * sunDir[1] + parts[o + 2] * sunDir[2]; order[i] = i; } return order.sort((a, b) => s[b] - s[a] || a - b); }
function levelAt(map, l, x, z) {
    const m = SHADE.n >> l, c = SHADE.cell * (1 << l), u = (x - map.x0) / c - 0.5, v = (z - map.z0) / c - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, at = (p, q) => (p < 0 || q < 0 || p >= m || q >= m ? 1 : map.words[LEVEL_AT[l] + q * m + p]);
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}
/** The share of the sun the tree lets through to (x, z), for a look `foot` cm across; past the map all of it. */
export function throughAt(map, x, z, foot = 0) { const l = clamp(Math.log2(Math.max(foot, 1e-6) / SHADE.cell), 0, SHADE.levels - 1), a = Math.floor(l), t = l - a, p = levelAt(map, a, x, z); return t > 0 ? p + t * (levelAt(map, a + 1, x, z) - p) : p; }
/** The tree's shadow under a sky (world/cloudSky.mjs's skyAtTime), for rainGarden's W.leaves and the card: { map, sun, lost(x, z, foot, shade): how much of lightOn is gone there, `shade` being the predator's (world/ballShadow.mjs's shadeOf), which takes first, got (layShade's, when handed in) }. No tree, no sky or no sun: null. */
export function treeShade(parts, sky, out = null, got = null) {
    const dir = parts ? sunOn(sky) : null; return dir && shadeOver(layShade(parts, dir, out, got), sky, got);
}
/** Where the sun of a sky stands, or null while it gives no light of its own (none, or behind a cloud). */
export function sunOn(sky) { return sky && sky.light - sky.sky.open > 0 ? sky.sky.sunDir : null; }
/** treeShade's answer from a map that is laid already, under the sky whose sun it was laid for. */
export function shadeOver(map, sky, got = null) {
    const sun = sky.light - sky.sky.open, dir = sky.sky.sunDir; return { map, sun, got, lost: (x, z, foot, shade = null) => { const t = 1 - throughAt(map, x, z, foot); return t <= 0 ? 0 : sun * t * (shade ? 1 - sunHidden(shade.ball, dir, x, z, foot) : 1); } };
}
/**
 * THE SLOW ANSWER, for checking the map: the share of the sun seen from a square of ground `side` cm across about (x, z), by `rays` rays to places all over its disc from places all over the square, each stopped by the first part it meets
 * (world/swayTree.mjs's coverPart, asked by a look with no width).
 */
export function sunSeen(parts, sunDir, x, z, { rays = 600, side = SHADE.cell } = {}) {
    const [dx, dy, dz] = sunDir, l = Math.hypot(dx, dz), p = [-dz / l, 0, dx / l], q = [dy * p[2], dz * p[0] - dx * p[2], -dy * p[0]], near = [], h = { s: 0, ny: 0 }; let open = 0;
    for (let o = 0; o < parts.length; o += PART) { const a = parts[o] - x, b = parts[o + 1], c = parts[o + 2] - z, s = a * dx + b * dy + c * dz, off = Math.hypot(a - s * dx, b - s * dy, c - s * dz); if (off < 1.4 * parts[o + 3] + parts[o + 7] + 1.5 * side + 2 * CLOUDS.sunR * Math.abs(s)) near.push(o); }
    for (let i = 0; i < rays; i++) {
        const r = CLOUDS.sunR * Math.sqrt((i + 0.5) / rays), a = 2.399963 * i, u = r * Math.cos(a), v = r * Math.sin(a), d = [dx + u * p[0] + v * q[0], dy + v * q[1], dz + u * p[2] + v * q[2]], m = Math.hypot(d[0], d[1], d[2]), from = [x + side * (((i * 0.7548777) % 1) - 0.5), 0, z + side * (((i * 0.5698403) % 1) - 0.5)];
        for (let k = 0; k < 3; k++) d[k] /= m; if (!near.some((o) => coverPart(parts, o, from, d, 1e-6, h) > 0.5)) open++;
    }
    return open / rays;
}
