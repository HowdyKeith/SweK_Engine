// WebGLEngine/world/gardenAliens.mjs -- 2027-01-01 -- ALIEN PLANTS IN THE RAIN GARDEN, where its two flowers stand. Gate: tools/ship/gardenAliens-selfcheck.mjs.
//
// The rain garden is drawn from parts, flat leaves and round rods (world/swayTree.mjs), for the page's picture and for the fly's eyes alike, and not from triangles. So a forged plant (world/plantForge.mjs) is taken apart
// here: its triangles are gathered into clumps, and a clump that faces one way becomes a leaf, one that goes round becomes a rod, each as big as the skin it stands for and in its own colour (ownColour).
// They are kept lower than the eye of the fly, so that the sky it steers by stays clear. Off unless asked for: the garden that was measured is the one with flowers. Pure: no node import, no DOM.
"use strict";
import { PART, ownColour } from "./swayTree.mjs";

export const ALIENS = Object.freeze({ tall: 1.6, wide: 1, parts: 150, faces: 0.55, rounds: 6, glow: 0.35, first: Object.freeze(["heartbulb.5", "coilfern.5"]) });   // cm; cm to each side; parts a plant; how much a clump's skin must face one way to be a leaf; rounds of gathering; how much of its own light counts by day (the town's, world/townGardenScene.mjs)
const hypot = Math.hypot, unit = (a) => { const l = hypot(...a) || 1; return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The longest axis of a symmetric 3 by 3 matrix [xx, xy, xz, yy, yz, zz] and the variance along it. */
function longest(m) { let v = unit([1, 0.9, 0.8]), l = 0; for (let i = 0; i < 40; i++) { const w = [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[1] * v[0] + m[3] * v[1] + m[4] * v[2], m[2] * v[0] + m[4] * v[1] + m[5] * v[2]]; l = hypot(...w); if (l < 1e-18) return { v: [0, 1, 0], l: 0 }; v = w.map((x) => x / l); } return { v, l }; }

/** A forged plant as PART words a part, standing at `at` ([x, z], cm) in full light. The same plant gives the same parts on every computer. */
export function alienParts(plant, at, q = ALIENS) {
    const P = plant.position, I = plant.index, T = I.length / 3; if (!(T > 0)) throw new Error("alienParts: a plant without a triangle"); let out = 1e-6, top = 1e-6; for (let i = 0; i < P.length; i += 3) { out = Math.max(out, hypot(P[i], P[i + 2])); top = Math.max(top, P[i + 1]); } const k = Math.min(q.wide / out, q.tall / top);
    // the triangles: where they are (cm), which way they face, how big they are, their colour
    const C = new Float64Array(3 * T), N = new Float64Array(3 * T), A = new Float64Array(T), K = new Float64Array(3 * T);
    for (let t = 0; t < T; t++) {
        const [a, b, c] = [I[3 * t], I[3 * t + 1], I[3 * t + 2]], p = (v) => [k * P[3 * v], Math.max(0, k * P[3 * v + 1]), k * P[3 * v + 2]], [x, y, z] = [p(a), p(b), p(c)], n = cross([y[0] - x[0], y[1] - x[1], y[2] - x[2]], [z[0] - x[0], z[1] - x[1], z[2] - x[2]]), l = hypot(...n); A[t] = l / 2;
        for (let i = 0; i < 3; i++) { C[3 * t + i] = (x[i] + y[i] + z[i]) / 3; N[3 * t + i] = l ? n[i] / l : 0; K[3 * t + i] = [a, b, c].reduce((s, v) => s + plant.color[3 * v + i] + q.glow * plant.lit[3 * v + i], 0) / 3; }
    }
    // gathered round so many of them, each the farthest from those before it, and a few times round their middles; a turned face and another colour count as distance too
    const m = Math.min(q.parts, T), F = 9, M = new Float64Array(F * m), S = new Float64Array(F * T), far = new Float64Array(T).fill(Infinity), of = new Int32Array(T); for (let t = 0; t < T; t++) for (let i = 0; i < 3; i++) { S[F * t + i] = C[3 * t + i]; S[F * t + 3 + i] = 0.12 * N[3 * t + i]; S[F * t + 6 + i] = 0.3 * K[3 * t + i]; }
    const off = (t, c) => { let s = 0; for (let i = 0; i < F; i++) s += (S[F * t + i] - M[F * c + i]) ** 2; return s; }; let pick = 0; for (let t = 1; t < T; t++) if (A[t] > A[pick]) pick = t;
    for (let c = 0; c < m; c++) { M.set(S.subarray(F * pick, F * pick + F), F * c); let most = -1; for (let t = 0; t < T; t++) { far[t] = Math.min(far[t], off(t, c)); if (A[t] > 0 && far[t] > most) { most = far[t]; pick = t; } } }
    for (let r = 0; r <= q.rounds; r++) { for (let t = 0; t < T; t++) { let best = Infinity; for (let c = 0; c < m; c++) { const d = off(t, c); if (d < best) { best = d; of[t] = c; } } } if (r === q.rounds) break; const w = new Float64Array(m), X = new Float64Array(F * m); for (let t = 0; t < T; t++) { w[of[t]] += A[t]; for (let i = 0; i < F; i++) X[F * of[t] + i] += A[t] * S[F * t + i]; } for (let c = 0; c < m; c++) if (w[c] > 0) for (let i = 0; i < F; i++) M[F * c + i] = X[F * c + i] / w[c]; }
    const G = Array.from({ length: m }, () => ({ a: 0, c: [0, 0, 0], n: [0, 0, 0], k: [0, 0, 0], v: [0, 0, 0, 0, 0, 0] })); for (let t = 0; t < T; t++) { const g = G[of[t]], w = A[t]; g.a += w; for (let i = 0; i < 3; i++) { g.c[i] += w * C[3 * t + i]; g.n[i] += w * N[3 * t + i]; g.k[i] += w * K[3 * t + i]; } }
    for (const g of G) if (g.a > 0) { g.c = g.c.map((x) => x / g.a); g.k = g.k.map((x) => x / g.a); }
    for (let t = 0; t < T; t++) {   // how a clump's skin is spread about its middle: a triangle's own spread is a twelfth of its corners' and nine times its middle's
        const g = G[of[t]], w = A[t] / (12 * (g.a || 1)), add = (p, m) => { const [x, y, z] = p.map((c, i) => c - g.c[i]), u = w * m; g.v[0] += u * x * x; g.v[1] += u * x * y; g.v[2] += u * x * z; g.v[3] += u * y * y; g.v[4] += u * y * z; g.v[5] += u * z * z; };
        for (let i = 0; i < 3; i++) { const v = 3 * I[3 * t + i]; add([k * P[v], Math.max(0, k * P[v + 1]), k * P[v + 2]], 1); } add([C[3 * t], C[3 * t + 1], C[3 * t + 2]], 9);
    }
    const parts = []; for (const g of G) if (g.a > 1e-7) {
        const { v, l } = longest(g.v), leaf = hypot(...g.n) / g.a > q.faces, side = Math.sqrt(g.a); let half = Math.max(1.8 * Math.sqrt(l), leaf ? 0.55 * side : 0.3 * side), axis = v, n = [0, 0, 0], wide;
        if (leaf) { n = unit(g.n); const s = dot(v, n), flat = v.map((x, i) => x - s * n[i]); axis = hypot(...flat) > 1e-3 ? unit(flat) : unit(cross(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); wide = (3 * g.a) / (8 * half); } else wide = g.a / (4 * Math.PI * half);   // the sizes at which a leaf and a rod have the clump's skin
        parts.push(at[0] + g.c[0], g.c[1], at[1] + g.c[2], half, ...axis, wide, ...n, 0, leaf ? 0 : 2, 1, ownColour(g.k), 0);
    }
    return { parts: Float32Array.from(parts), n: parts.length / PART };
}
/** The plants' parts as one list, one plant a place. */
export function alienGarden(plants, places, q = ALIENS) { const l = places.map((p, i) => alienParts(plants[i % plants.length], p, q).parts), out = new Float32Array(l.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of l) { out.set(x, o); o += x.length; } return out; }
/** The colour a plant is shown by where it is only a dot, as the page writes colours: its skin's mean, as bright as the eye can have it. */
export function hueOf(plant) { const s = [0, 0, 0], c = plant.color; for (let i = 0; i < c.length; i++) s[i % 3] += c[i]; const top = Math.max(...s, 1e-9); return "#" + s.map((x) => Math.round(225 * Math.sqrt(x / top)).toString(16).padStart(2, "0")).join(""); }
