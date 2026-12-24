// WebGLEngine/rig/solidMaterials.mjs -- 2026-12-24
//
// READY-MADE MATERIALS THAT RUN THROUGH A MODEL. Each is a rule that gives a colour for a POINT IN SPACE, so a model looks cut from the stuff: the grain of one
// arm carries on round the back and underneath, there is no seam, and nothing is left for a picture not to have seen. No AI, no pictures, no GPU.
//
// boytchev/tsl-textures (MIT) is what suggested it -- small procedural materials with a few settings each, on toys. Nothing of it was read or copied: these are
// this file's own rules over ordinary gradient noise (Perlin's improved noise, 2002) and cell noise (Worley, 1996).
//
// A rule is given p, in units of the model's height with y up and the feet near 0, and n, which way the surface faces; it returns linear-looking sRGB, 0..255.
// Gate: tools/ship/solidMaterials-selfcheck.mjs.
"use strict";
import { fill } from "./paintGlb.mjs";

/** Noise from one seed: n3 in about -1..1, fbm a sum of octaves, cell -> [nearest, second nearest, an id 0..1 for the nearest]. */
export function noiseOf(seed = 1) {
    let s = (seed >>> 0) || 1; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const P = new Uint8Array(512), a = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255];
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10), mix = (t, x, y) => x + t * (y - x), grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return (h & 1 ? -u : u) + (h & 2 ? -v : v); };
    const n3 = (x, y, z) => {
        const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z; const u = fade(x), v = fade(y), w = fade(z), i = X & 255, j = Y & 255, k = Z & 255, A = P[i] + j, B = P[i + 1] + j, AA = P[A] + k, AB = P[A + 1] + k, BA = P[B] + k, BB = P[B + 1] + k;
        return mix(w, mix(v, mix(u, grad(P[AA], x, y, z), grad(P[BA], x - 1, y, z)), mix(u, grad(P[AB], x, y - 1, z), grad(P[BB], x - 1, y - 1, z))), mix(v, mix(u, grad(P[AA + 1], x, y, z - 1), grad(P[BA + 1], x - 1, y, z - 1)), mix(u, grad(P[AB + 1], x, y - 1, z - 1), grad(P[BB + 1], x - 1, y - 1, z - 1))));
    };
    const fbm = (x, y, z, o = 4) => { let sum = 0, k = 0.5; for (let i = 0; i < o; i++) { sum += k * n3(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; k *= 0.5; } return sum; };
    const at = (i, j, k, c) => P[(P[(P[(i + c * 37) & 255] + j) & 255] + k) & 255] / 255;
    const cell = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let d1 = 9, d2 = 9, id = 0; for (let i = X - 1; i <= X + 1; i++) for (let j = Y - 1; j <= Y + 1; j++) for (let k = Z - 1; k <= Z + 1; k++) { const d = Math.hypot(i + at(i, j, k, 0) - x, j + at(i, j, k, 1) - y, k + at(i, j, k, 2) - z); if (d < d1) { d2 = d1; d1 = d; id = at(i, j, k, 3); } else if (d < d2) d2 = d; } return [d1, d2, id]; };
    return { n3, fbm, cell };
}
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ramp = (stops) => (t) => { t = clamp(t) * (stops.length - 1); const i = Math.min(stops.length - 2, Math.floor(t)); return mix(stops[i], stops[i + 1], t - i); };

const wood = (light, dark, rings) => ({ fbm, n3 }) => (x, y, z) => {
    const wx = x + 0.06 * fbm(x * 2, y * 0.8, z * 2, 3) + 0.21, wz = z + 0.06 * fbm(x * 2 + 9, y * 0.8, z * 2, 3) - 0.13, r = Math.hypot(wx, wz) * rings, f = r - Math.floor(r), ring = step(0, 0.75, f) * (1 - step(0.86, 1, f)), pores = clamp(0.5 + 0.9 * n3(x * 90, y * 5, z * 90));
    return mix(light, dark, clamp(0.12 + 0.72 * ring * (0.75 + 0.5 * fbm(x * 3, y, z * 3, 2)) + 0.22 * (1 - pores)));
};
/** id -> { label, metal, rough, make(noise) -> (x, y, z, nx, ny, nz) => [r, g, b] } */
export const MATERIALS = Object.freeze({
    oak: { label: "Oak wood", metal: 0, rough: 0.7, make: wood([214, 170, 112], [150, 98, 52], 26) },
    walnut: { label: "Walnut wood", metal: 0, rough: 0.6, make: wood([128, 84, 54], [62, 36, 22], 20) },
    marble: { label: "White marble", metal: 0, rough: 0.25, make: ({ fbm }) => (x, y, z) => { const v = Math.abs(Math.sin(9 * (x + 0.7 * y + 0.4 * z) + 7 * fbm(x * 3, y * 3, z * 3, 5))), fine = Math.abs(fbm(x * 9 + 4, y * 9, z * 9, 4)); return mix(mix([92, 96, 108], [238, 236, 232], step(0.0, 0.32, v)), [176, 172, 170], 0.55 * (1 - step(0, 0.07, fine))); } },
    granite: { label: "Granite", metal: 0, rough: 0.5, make: ({ cell, fbm }) => (x, y, z) => { const [, , id] = cell(x * 60, y * 60, z * 60), [, , big] = cell(x * 28 + 5, y * 28, z * 28), k = 0.12 * fbm(x * 6, y * 6, z * 6, 3); return mix(id < 0.28 ? [48, 46, 50] : id < 0.62 ? [150, 142, 140] : [206, 196, 188], [196, 128, 112], big > 0.72 ? 0.6 : 0).map((c) => c * (1 + k)); } },
    bronze: { label: "Weathered bronze", metal: 0.35, rough: 0.5, make: ({ fbm }) => (x, y, z, nx, ny) => { const t = step(-0.12, 0.22, fbm(x * 5, y * 5, z * 5, 5) + 0.16 * ny - 0.02), run = 0.25 * step(0.05, 0.3, fbm(x * 26, y * 3, z * 26, 3)); return mix(mix([122, 78, 40], [164, 112, 62], 0.5 + fbm(x * 14, y * 14, z * 14, 3)), [92, 160, 140], clamp(t * 0.9 + run)); } },
    gold: { label: "Hammered gold", metal: 0.8, rough: 0.28, make: ({ cell }) => (x, y, z) => { const [a, b] = cell(x * 24, y * 24, z * 24); return mix([186, 128, 42], [255, 210, 104], clamp(0.25 + 1.3 * (b - a) + 0.4 * (0.6 - a))); } },
    rust: { label: "Rusty steel", metal: 0.4, rough: 0.75, make: ({ fbm }) => (x, y, z) => { const t = fbm(x * 6, y * 6, z * 6, 5), g = 0.5 + fbm(x * 30, y * 30, z * 30, 3); return mix(mix([104, 112, 120], [140, 148, 154], g), mix([92, 40, 20], [186, 92, 40], g), step(-0.06, 0.1, t)); } },
    lava: { label: "Lava", metal: 0, rough: 0.8, make: ({ cell, fbm }) => (x, y, z) => { const w = 0.35 * fbm(x * 5, y * 5, z * 5, 3), [a, b] = cell(x * 9 + w, y * 9 + w, z * 9 - w), crack = 1 - step(0.02, 0.2, b - a); return mix(mix([26, 20, 22], [62, 48, 46], 0.5 + fbm(x * 20, y * 20, z * 20, 3)), mix([232, 62, 14], [255, 214, 84], step(0.6, 1, crack)), crack); } },
    ice: { label: "Ice", metal: 0, rough: 0.12, make: ({ fbm, cell }) => (x, y, z) => { const [a, b] = cell(x * 5, y * 5, z * 5), c = 1 - step(0, 0.05, b - a); return mix(mix([120, 178, 214], [224, 244, 252], 0.5 + 1.1 * fbm(x * 4, y * 4, z * 4, 5)), [255, 255, 255], 0.75 * c); } },
    planet: { label: "Little planet", metal: 0, rough: 0.8, make: ({ fbm }) => { const land = ramp([[18, 52, 110], [28, 92, 158], [58, 146, 176], [214, 196, 134], [92, 146, 66], [58, 104, 50], [122, 102, 82], [246, 248, 250]]); return (x, y, z) => { const h = fbm(x * 3.2, y * 3.2, z * 3.2, 6), cloud = step(0.1, 0.32, fbm(x * 5 + 30, y * 8, z * 5, 4)); return mix(land(0.42 + 1.15 * h), [250, 252, 255], 0.75 * cloud); }; } },
    camo: { label: "Camouflage", metal: 0, rough: 0.9, make: ({ fbm }) => (x, y, z) => (fbm(x * 5, y * 5, z * 5, 3) > 0.1 ? [58, 66, 40] : fbm(x * 5 + 20, y * 5, z * 5, 3) > 0.09 ? [104, 82, 54] : fbm(x * 6 + 50, y * 6, z * 6, 3) > 0.16 ? [30, 32, 26] : [128, 132, 86]) },
    tiger: { label: "Tiger", metal: 0, rough: 0.85, make: ({ fbm }) => (x, y, z, nx, ny, nz) => { const s = Math.sin(38 * y + 9 * fbm(x * 4, y * 3, z * 4, 4)) + 1.1 * fbm(x * 9, y * 9, z * 9, 2), belly = step(0.55, 0.95, nz) * 0.6; return mix(mix([226, 134, 44], [246, 226, 196], belly), [28, 20, 18], step(0.55, 0.75, s)); } },
    giraffe: { label: "Giraffe", metal: 0, rough: 0.85, make: ({ cell, fbm }) => (x, y, z) => { const w = 0.3 * fbm(x * 8, y * 8, z * 8, 2), [a, b, id] = cell(x * 9 + w, y * 9 - w, z * 9 + w); return mix([238, 214, 164], mix([150, 88, 40], [112, 60, 28], id), step(0.07, 0.13, b - a)); } },
    galaxy: { label: "Night sky", metal: 0, rough: 0.6, make: ({ fbm, cell }) => (x, y, z) => { const n = 0.5 + 1.2 * fbm(x * 3, y * 3, z * 3, 5), [a, , id] = cell(x * 34, y * 34, z * 34), star = id > 0.55 ? 1 - step(0.04, 0.16, a) : 0; return mix(mix(mix([10, 10, 32], [70, 34, 118], step(0.35, 0.8, n)), [212, 92, 160], step(0.72, 1.05, n)), [255, 250, 232], star); } },
});

/**
 * The layout's picture, from a rule. size: how large the pattern is, 1 as made. over: a picture of the same size (paintFrom's) whose colours are kept, with the
 * pattern worked into them. { size, rgba, seen: 1 }, the shape paintFrom() returns.
 */
export function paintSolid(m, lay, id, { seed = 1, scale = 1, facing = "+z", over = null } = {}) {
    const mat = Object.prototype.hasOwnProperty.call(MATERIALS, id) ? MATERIALS[id] : null; if (!mat) throw new Error("there is no material called " + id);
    const rule = mat.make(noiseOf(seed)), { size, uv } = lay, S = size * size, rgba = new Uint8ClampedArray(4 * S), have = new Uint8Array(S), k = 1 / (Math.max(1e-9, m.hi[1] - m.lo[1], 0.5 * m.size) * Math.max(0.05, scale)), mid = [(m.lo[0] + m.hi[0]) / 2, m.lo[1], (m.lo[2] + m.hi[2]) / 2], turn = { "+z": [1, 0], "-z": [-1, 0], "+x": [0, 1], "-x": [0, -1] }[facing] || [1, 0], sum = [0, 0, 0]; let count = 0;
    for (let t = 0; t < m.tri.length; t += 3) {
        const P = [0, 1, 2].map((j) => m.at[m.node[m.tri[t + j]]]), N = [0, 1, 2].map((j) => 3 * m.node[m.tri[t + j]]), u6 = 2 * t;
        fill(uv[u6], uv[u6 + 1], uv[u6 + 2], uv[u6 + 3], uv[u6 + 4], uv[u6 + 5], size, size, (i, u, v, w) => {
            const q = [0, 1, 2].map((a) => (u * P[0][a] + v * P[1][a] + w * P[2][a] - mid[a]) * k), n = [0, 1, 2].map((a) => u * m.nrm[N[0] + a] + v * m.nrm[N[1] + a] + w * m.nrm[N[2] + a]), [c, s] = turn;
            const col = rule(c * q[0] - s * q[2], q[1], s * q[0] + c * q[2], c * n[0] - s * n[2], n[1], s * n[0] + c * n[2]); for (let a = 0; a < 3; a++) { rgba[4 * i + a] = col[a]; if (!have[i]) sum[a] += col[a]; } if (!have[i]) count++; rgba[4 * i + 3] = 255; have[i] = 1;
        });
    }
    if (over) { const lum = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b, mean = Math.max(1, lum(...sum) / Math.max(1, count)); for (let i = 0; i < S; i++) if (have[i]) { const j = 4 * i, f = Math.max(0.35, Math.min(1.7, lum(rgba[j], rgba[j + 1], rgba[j + 2]) / mean)); for (let a = 0; a < 3; a++) rgba[j + a] = over[j + a] * f; } }
    // a rim round every patch, so its edge does not pick up the empty part of the picture
    let edge = []; for (let i = 0; i < S; i++) { if (have[i]) edge.push(i); else rgba[4 * i + 3] = 255; }
    for (let r = 0; r <= lay.pad; r++) { const more = []; for (const i of edge) { const x = i % size; for (const j of [x ? i - 1 : -1, x < size - 1 ? i + 1 : -1, i - size, i + size]) if (j >= 0 && j < S && !have[j]) { have[j] = 1; for (let a = 0; a < 3; a++) rgba[4 * j + a] = rgba[4 * i + a]; more.push(j); } } edge = more; }
    return { size, rgba, seen: 1 };
}
