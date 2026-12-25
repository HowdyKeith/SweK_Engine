// WebGLEngine/physics/learned/nedoSoftBody.mjs -- H178
// ---------------------------------------------------------------------------------------------------------------
// A SOFT BODY OF TETRAHEDRA, STEPPED BY NEDO. Stable Neo-Hookean tetrahedra (Smith et al. 2018, as in nedo/energy/tet.py) on top of the
// cloth energy's own inertia, gravity, floor contact and friction (physics/xpbd/incrementalPotential.mjs with no triangles), minimised by
// physics/learned/nedoSolver.mjs with either of two weight sets:
//   "ordinary"  NeDO's released weights, the cloth's, as NeDO's own soft-body scenes use them;
//   "local"     the Newton developers' particle weights (nedo-local-pr8), which read and write each vertex's vectors in a frame carried by
//               the rotation of its rest neighbourhood. Their network is ours with ONE step scale for the three axes, so it runs on our
//               kernels: expandLocal() repeats the one scale row three times, and localForward() turns the vectors in and out of the frames.
// localForward and restFrames port newton-physics/newton-neural pull/8 @ 6491141 (deformable.py, kernels.py fit_local_frames), Apache-2.0;
// see physics/learned/nedo/NOTICE. The rotation fit here is Horn's quaternion, the same rotation as their SVD. Reads nothing from disk.
// ---------------------------------------------------------------------------------------------------------------
import { evaluate, difference } from "../xpbd/incrementalPotential.mjs";
import { clothTerms, clothValue, detect, filterKeys } from "../xpbd/clothSelfContact.mjs";

export const REFERENCE_TILT = 0.1;
const NONE = new Float64Array(0);

// ---------- the mesh ----------
/** nx x ny x nz cubic cells of side `cell`, five tetrahedra each, mirrored in alternate cells so faces match. { rest, tets } */
export function tetGrid(nx, ny, nz, cell, place = (p) => p) {
    const id = (i, j, k) => (k * (ny + 1) + j) * (nx + 1) + i, rest = new Float64Array(3 * (nx + 1) * (ny + 1) * (nz + 1)), tets = [];
    for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) rest.set(place([(i - nx / 2) * cell, (j - ny / 2) * cell, (k - nz / 2) * cell]), 3 * id(i, j, k));
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const v = [0, 1, 2, 3, 4, 5, 6, 7].map((b) => id(i + (b & 1), j + ((b >> 1) & 1), k + (b >> 2)));
        const list = (i + j + k) & 1 ? [[1, 0, 5, 3], [2, 3, 6, 0], [4, 5, 0, 6], [7, 6, 3, 5], [0, 3, 6, 5]] : [[0, 1, 2, 4], [3, 2, 1, 7], [5, 4, 7, 1], [6, 7, 4, 2], [1, 2, 4, 7]];
        for (const t of list) tets.push(t.map((q) => v[q]));
    }
    for (const t of tets) if (det(edgesOf(rest, t)) < 0) [t[2], t[3]] = [t[3], t[2]];
    return { rest, tets: Int32Array.from(tets.flat()) };
}
const edgesOf = (x, [a, b, c, d]) => [b, c, d].map((v) => [0, 1, 2].map((q) => x[3 * v + q] - x[3 * a + q]));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const det = ([a, b, c]) => dot(a, cross(b, c));

/** material: { young, poisson, density, friction, contactStiffness }. Lumped masses; outward surface faces; the graph's edges. */
export function softModel(rest, tets, pinned, material) {
    const n = rest.length / 3, T = tets.length / 4, inv = new Float64Array(9 * T), volume = new Float64Array(T), vertexMass = new Float64Array(n), open = new Map(), pairs = new Set();
    for (let t = 0; t < T; t++) {
        const ids = Array.from(tets.subarray(4 * t, 4 * t + 4)), e = edgesOf(rest, ids), D = det(e);
        if (!(D > 1e-15)) throw new Error("nedoSoftBody: tetrahedron " + t + " has no positive volume");
        volume[t] = D / 6; for (const v of ids) vertexMass[v] += material.density * volume[t] / 4;
        // rows of Dm^-1 for Dm = [e0 e1 e2] as columns
        [cross(e[1], e[2]), cross(e[2], e[0]), cross(e[0], e[1])].forEach((row, r) => row.forEach((v, c) => { inv[9 * t + 3 * r + c] = v / D; }));
        for (const f of [[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]].map((f) => f.map((q) => ids[q]))) { const k = f.slice().sort((a, b) => a - b).join(); if (open.has(k)) open.delete(k); else open.set(k, f); }
        for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) pairs.add(Math.min(ids[a], ids[b]) * n + Math.max(ids[a], ids[b]));
    }
    // this energy's lambda is the Lame constant plus mu, as NeDO's config sets it (lame_shift): with the bare constant the body is softer than asked
    const mu = material.young / (2 * (1 + material.poisson)), lambda = material.young * material.poisson / ((1 + material.poisson) * (1 - 2 * material.poisson)) + mu;
    const edges = Int32Array.from([...pairs].sort((a, b) => a - b).flatMap((k) => [Math.floor(k / n), k % n]));
    // faces, hinges, dmInv, area, bendingWeight are the cloth energy's, empty: it adds inertia, gravity, contact and friction only
    return { n, rest: Float64Array.from(rest), tets, inv, volume, mu, lambda, edges, surface: Int32Array.from([...open.values()].flat()), vertexMass, pinned: Uint8Array.from(pinned), contactStiffness: material.contactStiffness,
             material: { density: material.density, triKe: 1, triKa: 1, edgeKe: 0, friction: material.friction }, faces: new Int32Array(0), hinges: new Int32Array(0), dmInv: NONE, area: NONE, bendingWeight: NONE };
}

// ---------- the energy ----------
// Energy density of one tetrahedron: mu/2 (|F|^2 - 3) + lambda/2 (J - 1 - mu/lambda)^2 - mu^2/(2 lambda), zero at rest. Adds the gradient to g.
function tet(m, t, x, g) {
    const i = 3 * m.tets[4 * t], j = 3 * m.tets[4 * t + 1], k = 3 * m.tets[4 * t + 2], l = 3 * m.tets[4 * t + 3], d = m.inv, o = 9 * t;
    const F = [];   // columns f0, f1, f2, each of three
    for (let c = 0; c < 3; c++) for (let q = 0; q < 3; q++) F.push((x[j + q] - x[i + q]) * d[o + c] + (x[k + q] - x[i + q]) * d[o + 3 + c] + (x[l + q] - x[i + q]) * d[o + 6 + c]);
    const [a, b, c, e, f, h, p, r, s] = F;
    const C = [f * s - h * r, h * p - e * s, e * r - f * p, r * c - s * b, s * a - p * c, p * b - r * a, b * h - c * f, c * e - a * h, a * f - b * e];   // cofactors, by column
    const J = a * C[0] + b * C[1] + c * C[2], z = J - 1 - m.mu / m.lambda;
    if (g) {
        const V = m.volume[t], pr = m.lambda * z;
        for (let q = 0; q < 3; q++) {
            const P0 = V * (m.mu * F[q] + pr * C[q]), P1 = V * (m.mu * F[3 + q] + pr * C[3 + q]), P2 = V * (m.mu * F[6 + q] + pr * C[6 + q]);
            const gj = P0 * d[o] + P1 * d[o + 1] + P2 * d[o + 2], gk = P0 * d[o + 3] + P1 * d[o + 4] + P2 * d[o + 5], gl = P0 * d[o + 6] + P1 * d[o + 7] + P2 * d[o + 8];
            g[j + q] += gj; g[k + q] += gk; g[l + q] += gl; g[i + q] -= gj + gk + gl;
        }
    }
    return { F, J };
}
const inContact = (model, ctx) => ({ ...ctx, clothPairs: null, bodyStiffness: model.contactStiffness });
// ---------- contact between surfaces (H187) ----------
/** What a soft model's surface needs to touch itself or another block in the same model: the cloth's vertex-face and edge-edge pairs over the surface
 *  faces, with this radius and stiffness. nedoSolver's opts.selfContact; wide(x) is a list long enough for a whole step, whichever way a solver moves. */
export function surfaceContact(model, { radius = 0.005, stiffness = model.contactStiffness, wide = 0.03 } = {}) {
    const faces = model.surface, keys = new Set(), n = model.n;
    for (let f = 0; f < faces.length; f += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) keys.add(Math.min(faces[f + a], faces[f + b]) * n + Math.max(faces[f + a], faces[f + b]));
    const edges = Int32Array.from([...keys].sort((a, b) => a - b).flatMap((k) => [Math.floor(k / n), k % n])), filter = filterKeys(faces, edges, n), look = (r) => (x) => detect(x, faces, edges, filter, { radius: r });
    return { faces, edges, filter, detect: look(undefined), wide: look(wide), opts: { radius, stiffness } };
}
const touching = (model, ctx) => model.touch && ctx.clothPairs && (ctx.clothPairs.vt.length || ctx.clothPairs.ee.length) ? model.touch : null;
/** nedoSolver's opts.energy. { total, terms, grad } */
export function softEnergy(model, x, ctx, opts = {}) {
    const r = evaluate(model, x, inContact(model, ctx), opts); let e = 0;
    for (let t = 0; t < model.volume.length; t++) {
        const { F, J } = tet(model, t, x, r.grad), z = J - 1 - model.mu / model.lambda;
        e += model.volume[t] * (0.5 * model.mu * (F.reduce((s, v) => s + v * v, 0) - 3) + 0.5 * model.lambda * z * z - 0.5 * model.mu * model.mu / model.lambda);
    }
    r.terms.elastic = e; r.total += e; const c = touching(model, ctx);
    if (c) { clothTerms(x, ctx.clothPairs, c.faces, c.edges, ctx, model.material, r.terms, r.grad, opts.gradient, c.opts); r.total += r.terms.cloth_contact + r.terms.cloth_friction; }
    return r;
}
/** E(xa) - E(xb), formed tetrahedron by tetrahedron, for a line search near the minimum. */
export function softDifference(model, xa, xb, ctx) {
    let s = difference(model, xa, xb, inContact(model, ctx)); const c = touching(model, ctx);
    if (c) { const E = (x) => clothValue(x, ctx.clothPairs, c.faces, c.edges, ctx, model.material, c.opts); s += E(xa) - E(xb); }
    for (let t = 0; t < model.volume.length; t++) {
        const A = tet(model, t, xa, null), B = tet(model, t, xb, null); let q = 0;
        for (let i = 0; i < 9; i++) q += (A.F[i] - B.F[i]) * (A.F[i] + B.F[i]);
        s += model.volume[t] * (0.5 * model.mu * q + 0.5 * model.lambda * (A.J - B.J) * (A.J + B.J - 2 - 2 * model.mu / model.lambda));
    }
    return s;
}
/** The same energy, gradient and difference as softEnergy (gradient "exact") and softDifference, bit for bit, with nothing allocated per tetrahedron and
 *  each point's F kept for the next question about it (H188: a solver timed on them is timed on its own work). Not for a model whose surface touches.
 *  flatSoft(model)(ctx) -> { evaluate(x), difference(a, b) }, the bench lbfgs takes. */
export function flatSoft(model) {
    if (model.touch) throw new Error("nedoSoftBody: flatSoft has no surface contact");
    const T = model.volume.length, { tets, inv, volume, mu, lambda } = model, slot = () => ({ x: new Float64Array(3 * model.n), F: new Float64Array(9 * T), J: new Float64Array(T), full: false }), slots = [slot(), slot()], shift = mu / lambda;
    const same = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
    const at = (x) => {
        for (let k = 0; k < 2; k++) if (slots[k].full && same(slots[k].x, x)) { if (k) slots.reverse(); return slots[0]; }
        slots.reverse(); const s = slots[0], F = s.F; s.x.set(x); s.full = true;
        for (let t = 0; t < T; t++) {
            const i = 3 * tets[4 * t], j = 3 * tets[4 * t + 1], k = 3 * tets[4 * t + 2], l = 3 * tets[4 * t + 3], o = 9 * t;
            const ax = x[j] - x[i], ay = x[j + 1] - x[i + 1], az = x[j + 2] - x[i + 2], bx = x[k] - x[i], by = x[k + 1] - x[i + 1], bz = x[k + 2] - x[i + 2], cx = x[l] - x[i], cy = x[l + 1] - x[i + 1], cz = x[l + 2] - x[i + 2];
            for (let c = 0; c < 3; c++) { const p = inv[o + c], q = inv[o + 3 + c], r = inv[o + 6 + c]; F[o + 3 * c] = ax * p + bx * q + cx * r; F[o + 3 * c + 1] = ay * p + by * q + cy * r; F[o + 3 * c + 2] = az * p + bz * q + cz * r; }
            s.J[t] = F[o] * (F[o + 4] * F[o + 8] - F[o + 5] * F[o + 7]) + F[o + 1] * (F[o + 5] * F[o + 6] - F[o + 3] * F[o + 8]) + F[o + 2] * (F[o + 3] * F[o + 7] - F[o + 4] * F[o + 6]);
        }
        return s;
    };
    return (ctx) => {
        const base = inContact(model, ctx);
        return {
            evaluate(x) {
                const r = evaluate(model, x, base, { gradient: "exact" }), g = r.grad, { F, J } = at(x); let e = 0;
                for (let t = 0; t < T; t++) {
                    const i = 3 * tets[4 * t], j = 3 * tets[4 * t + 1], k = 3 * tets[4 * t + 2], l = 3 * tets[4 * t + 3], o = 9 * t, a = F[o], b = F[o + 1], c = F[o + 2], d = F[o + 3], f = F[o + 4], h = F[o + 5], p = F[o + 6], q = F[o + 7], s = F[o + 8];
                    const z = J[t] - 1 - shift, V = volume[t], pr = lambda * z;
                    const C0 = f * s - h * q, C1 = h * p - d * s, C2 = d * q - f * p, C3 = q * c - s * b, C4 = s * a - p * c, C5 = p * b - q * a, C6 = b * h - c * f, C7 = c * d - a * h, C8 = a * f - b * d;
                    const i0 = inv[o], i1 = inv[o + 1], i2 = inv[o + 2], i3 = inv[o + 3], i4 = inv[o + 4], i5 = inv[o + 5], i6 = inv[o + 6], i7 = inv[o + 7], i8 = inv[o + 8];
                    for (let u = 0; u < 3; u++) {
                        const P0 = V * (mu * F[o + u] + pr * (u === 0 ? C0 : u === 1 ? C1 : C2)), P1 = V * (mu * F[o + 3 + u] + pr * (u === 0 ? C3 : u === 1 ? C4 : C5)), P2 = V * (mu * F[o + 6 + u] + pr * (u === 0 ? C6 : u === 1 ? C7 : C8));
                        const gj = P0 * i0 + P1 * i1 + P2 * i2, gk = P0 * i3 + P1 * i4 + P2 * i5, gl = P0 * i6 + P1 * i7 + P2 * i8;
                        g[j + u] += gj; g[k + u] += gk; g[l + u] += gl; g[i + u] -= gj + gk + gl;
                    }
                    e += V * (0.5 * mu * (a * a + b * b + c * c + d * d + f * f + h * h + p * p + q * q + s * s - 3) + 0.5 * lambda * z * z - 0.5 * mu * mu / lambda);
                }
                r.terms.elastic = e; r.total += e; return r;
            },
            difference(xa, xb) {
                let s = difference(model, xa, xb, base); const B = at(xb), A = at(xa), FA = A.F, FB = B.F;
                for (let t = 0; t < T; t++) {
                    let q = 0; for (let i = 9 * t; i < 9 * t + 9; i++) q += (FA[i] - FB[i]) * (FA[i] + FB[i]);
                    s += volume[t] * (0.5 * mu * q + 0.5 * lambda * (A.J[t] - B.J[t]) * (A.J[t] + B.J[t] - 2 - 2 * mu / lambda));
                }
                return s;
            },
        };
    };
}
/** The smallest det F over the body: 1 at rest, below 0 where a tetrahedron is inside out. */
export const leastVolume = (model, x) => { let m = Infinity; for (let t = 0; t < model.volume.length; t++) m = Math.min(m, tet(model, t, x, null).J); return m; };
/** A floor at y = 0 as the energy's per-vertex planes. */
export function floorPlanes(x) {
    const p = { points: Float64Array.from(x), normals: new Float64Array(x.length), displacement: new Float64Array(x.length) };
    for (let i = 1; i < x.length; i += 3) { p.points[i] = 0; p.normals[i] = 1; }
    return p;
}

// ---------- the local-frame network ----------
/** nedo-local-pr8's tensors as our 113,574-parameter network's: its one step scale written to all three axes. */
export function expandLocal(W) {
    const w = W["scale_head.2.weight"], b = W["scale_head.2.bias"];
    if (b.length !== 1) throw new Error("nedoSoftBody: expandLocal takes a network with one step scale");
    return { ...W, "scale_head.2.weight": Float64Array.from([...w, ...w, ...w]), "scale_head.2.bias": Float64Array.from([b[0], b[0], b[0]]) };
}
/** Each vertex's rest frame, 9 numbers by row with columns u, v, normal: the normal of its surface faces (a fixed axis inside the body). */
export function restFrames(rest, surface, up = 1) {
    const n = rest.length / 3, N = new Float64Array(3 * n), out = new Float64Array(9 * n), axis = (q) => [0, 1, 2].map((c) => (c === q % 3 ? 1 : 0)), U = axis(up), side = axis(up + 1), other = axis(up + 2);
    for (let f = 0; f < surface.length; f += 3) {
        const [a, b, c] = [0, 1, 2].map((q) => Array.from(rest.subarray(3 * surface[f + q], 3 * surface[f + q] + 3))), w = cross(b.map((v, q) => v - a[q]), c.map((v, q) => v - a[q]));
        for (let q = 0; q < 3; q++) for (let r = 0; r < 3; r++) N[3 * surface[f + q] + r] += w[r];
    }
    const flat = (r, m) => { const s = dot(m, r); return r.map((v, q) => v - s * m[q]); }, ref = U.map((v, q) => v + REFERENCE_TILT * side[q]);
    for (let i = 0; i < n; i++) {
        const raw = [N[3 * i], N[3 * i + 1], N[3 * i + 2]], L = Math.hypot(...raw), m = L > 0 ? raw.map((v) => v / L) : other;
        let u = flat(ref, m); if (!(Math.hypot(...u) > 1e-3)) u = flat(side, m);
        const k = Math.hypot(...u); u = u.map((v) => v / k); const v = cross(m, u);
        for (let q = 0; q < 3; q++) { out[9 * i + 3 * q] = u[q]; out[9 * i + 3 * q + 1] = v[q]; out[9 * i + 3 * q + 2] = m[q]; }
    }
    return out;
}
// The rotation R (by row) that best carries rest vectors onto current ones, from S[3a + b] = sum rest_a current_b: the eigenvector of the
// largest eigenvalue of Horn's symmetric 4x4 matrix, by Jacobi rotations.
export function bestRotation(S) {
    const [xx, xy, xz, yx, yy, yz, zx, zy, zz] = S, M = [[xx + yy + zz, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz, xy + yx, zx + xz], [zx - xz, xy + yx, yy - xx - zz, yz + zy], [xy - yx, zx + xz, yz + zy, zz - xx - yy]];
    const Q = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
    for (let sweep = 0; sweep < 30; sweep++) {
        let off = 0, all = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { all += M[a][b] ** 2; if (a !== b) off += M[a][b] ** 2; }
        if (!(off > 1e-32 * all)) break;
        for (let a = 0; a < 3; a++) for (let b = a + 1; b < 4; b++) {
            if (M[a][b] === 0) continue;
            const h = (M[b][b] - M[a][a]) / (2 * M[a][b]), t = (h >= 0 ? 1 : -1) / (Math.abs(h) + Math.sqrt(h * h + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
            for (let k = 0; k < 4; k++) { const p = M[k][a], q = M[k][b]; M[k][a] = c * p - s * q; M[k][b] = s * p + c * q; }
            for (let k = 0; k < 4; k++) { const p = M[a][k], q = M[b][k]; M[a][k] = c * p - s * q; M[b][k] = s * p + c * q; }
            for (let k = 0; k < 4; k++) { const p = Q[k][a], q = Q[k][b]; Q[k][a] = c * p - s * q; Q[k][b] = s * p + c * q; }
        }
    }
    let j = 0; for (let k = 1; k < 4; k++) if (M[k][k] > M[j][j]) j = k;
    const [w, x, y, z] = Q.map((r) => r[j]);
    return [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
}
/** Every vertex's frame at x: its rest frame turned by the best rotation of its rest neighbourhood (graph: nedoNet.meshGraph's lists). */
export function framesAt(rest, frames, graph, x) {
    const out = new Float64Array(frames.length);
    for (let i = 0; i < graph.length; i++) {
        const S = new Float64Array(9), a = [0, 0, 0], b = [0, 0, 0], m = graph[i].length;
        for (const u of graph[i]) for (let p = 0; p < 3; p++) { const r = rest[3 * u + p] - rest[3 * i + p]; a[p] += r; b[p] += x[3 * u + p] - x[3 * i + p]; for (let q = 0; q < 3; q++) S[3 * p + q] += r * (x[3 * u + q] - x[3 * i + q]); }
        for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) S[3 * p + q] -= a[p] * b[q] / m;
        const R = bestRotation(S);
        for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) out[9 * i + 3 * p + q] = R[3 * p] * frames[9 * i + q] + R[3 * p + 1] * frames[9 * i + 3 + q] + R[3 * p + 2] * frames[9 * i + 6 + q];
    }
    return out;
}
const turn = (F, v, back) => { const o = new Float64Array(v.length); for (let i = 0; i < v.length / 3; i++) for (let q = 0; q < 3; q++) for (let c = 0; c < 3; c++) o[3 * i + q] += (back ? F[9 * i + 3 * q + c] : F[9 * i + 3 * c + q]) * v[3 * i + c]; return o; };
/** Wraps a network call (nedoNet.forward's shape, with expandLocal's weights) so its vectors are in the local frames of input.positions. */
export function localForward(run, rest, frames, graph, fit = framesAt) {
    return (input, pinned) => {
        const F = fit(rest, frames, graph, input.positions), out = run({ gradient: turn(F, input.gradient), lastGradient: turn(F, input.lastGradient), lastUpdate: turn(F, input.lastUpdate), logScale: input.logScale }, pinned);
        return { ...out, update: turn(F, out.update, true), rawGradient: turn(F, out.rawGradient, true) };
    };
}
