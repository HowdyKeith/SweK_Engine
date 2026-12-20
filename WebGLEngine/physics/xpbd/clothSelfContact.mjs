// WebGLEngine/physics/xpbd/clothSelfContact.mjs -- NeDO's cloth self-contact: the pair filter, the pair search and
// the energy (brain/HEAD_TO_HEAD.md, Round H106, stage A).
// ---------------------------------------------------------------------------------------------------------------
// Ported from github.com/zhojyu/nedo, commit 5f9e94f, Apache-2.0 (see physics/learned/nedo/NOTICE):
//   filterKeys  -- nedo/collision/topology.py contact_filter_keys: a vertex-triangle pair is dropped when the face has
//                  a vertex within (rings - 1) edges of the vertex; an edge-edge pair when any of their vertices are.
//   detect      -- the PAIRS nedo/collision/hash.py's Detector returns: every vertex-triangle pair (vertex not on the
//                  face) and every unordered edge-edge pair (no shared vertex) closer than the query radius and not
//                  filtered. NeDO finds them with a spatial hash in Triton; this uses a uniform grid. Only the pairs
//                  are claimed equal, not the search.
//   clothTerms  -- nedo/energy/kernels.py _resolve_cloth_pair and _cloth_contact_terms: the closest points
//                  (NeDO's triangle_closest_point; Warp's closest_point_edge_edge), the cubic contact potential and
//                  lagged friction of nedo/energy/contact.py, at radius 0.002 m and stiffness 1000.
//
// The two gradients, as for the body terms (incrementalPotential.mjs): "nedo" is NeDO's own -- the contact force
// -load n spread by the corner weights, and the friction slip gradient with the load, the normal and the corner
// weights all held. "exact" is the true gradient of the returned value: the contact part is already exact (the
// distance's gradient is the weighted normal), and the friction part is taken by complex-step differentiation of the
// pair's friction value over its 12 coordinates -- exact to rounding, with no hand-derived closest-point Jacobian.
// Reads nothing from disk.
// ---------------------------------------------------------------------------------------------------------------

import { contactPotential, frictionWork } from "./incrementalPotential.mjs";

export const SELF_CONTACT = Object.freeze({ radius: 0.002, stiffness: 1000.0, queryRadius: 0.02, edgeEps: 1e-5, rings: 2 });

// ---------- the filter ----------
export function filterKeys(faces, edges, n, rings = SELF_CONTACT.rings) {
    const nf = faces.length / 3, ne = edges.length / 2;
    const adj = Array.from({ length: n }, () => new Set());
    for (let e = 0; e < ne; e++) { const a = edges[2 * e], b = edges[2 * e + 1]; adj[a].add(a).add(b); adj[b].add(b).add(a); }
    // near = adjacent^(rings - 1), boolean; rings = 1 is the identity (topology.py's loop, exactly).
    let near = Array.from({ length: n }, (_, v) => new Set([v]));
    for (let r = 0; r < rings - 1; r++) {
        const next = Array.from({ length: n }, () => new Set());
        for (let v = 0; v < n; v++) for (const w of near[v]) for (const u of adj[w]) next[v].add(u);
        near = next;
    }
    const vt = new Set(), ee = new Set();
    for (let v = 0; v < n; v++) for (let f = 0; f < nf; f++)
        if (near[v].has(faces[3 * f]) || near[v].has(faces[3 * f + 1]) || near[v].has(faces[3 * f + 2])) vt.add(v * nf + f);
    for (let a = 0; a < ne; a++) {
        const A = new Set([...near[edges[2 * a]], ...near[edges[2 * a + 1]]]);
        for (let b = 0; b < ne; b++) if (b !== a && (A.has(edges[2 * b]) || A.has(edges[2 * b + 1]))) ee.add(a * ne + b);
    }
    return { vt, ee, nf, ne };
}

// ---------- closest points (real) ----------
// NeDO's triangle_closest_point: barycentric (u, v, w) of a, b, c.
export function triangleClosest(px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz) {
    const abx = bx - ax, aby = by - ay, abz = bz - az, acx = cx - ax, acy = cy - ay, acz = cz - az;
    const nx = aby * acz - abz * acy, ny = abz * acx - abx * acz, nz = abx * acy - aby * acx;
    const area2 = nx * nx + ny * ny + nz * nz, apx = px - ax, apy = py - ay, apz = pz - az;
    if (area2 > 0) {
        const v = ((apy * acz - apz * acy) * nx + (apz * acx - apx * acz) * ny + (apx * acy - apy * acx) * nz) / area2;
        const w = ((aby * apz - abz * apy) * nx + (abz * apx - abx * apz) * ny + (abx * apy - aby * apx) * nz) / area2;
        const u = 1 - v - w;
        if (Math.min(u, v, w) >= 0) return [u, v, w];
    }
    const V = [[ax, ay, az], [bx, by, bz], [cx, cy, cz]];
    let bary = [1, 0, 0], best = (px - ax) ** 2 + (py - ay) ** 2 + (pz - az) ** 2;
    for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3, ex = V[j][0] - V[i][0], ey = V[j][1] - V[i][1], ez = V[j][2] - V[i][2], l2 = ex * ex + ey * ey + ez * ez;
        if (l2 > 0) {
            const t = Math.min(Math.max(((px - V[i][0]) * ex + (py - V[i][1]) * ey + (pz - V[i][2]) * ez) / l2, 0), 1);
            const qx = V[i][0] + t * ex, qy = V[i][1] + t * ey, qz = V[i][2] + t * ez, d = (px - qx) ** 2 + (py - qy) ** 2 + (pz - qz) ** 2;
            if (d < best) { best = d; bary = [0, 0, 0]; bary[i] = 1 - t; bary[j] = t; }
        }
    }
    return bary;
}

// Warp's closest_point_edge_edge: [s on edge 1, t on edge 2].
export function edgeEdgeClosest(p1x, p1y, p1z, q1x, q1y, q1z, p2x, p2y, p2z, q2x, q2y, q2z, eps = SELF_CONTACT.edgeEps) {
    const d1x = q1x - p1x, d1y = q1y - p1y, d1z = q1z - p1z, d2x = q2x - p2x, d2y = q2y - p2y, d2z = q2z - p2z;
    const rx = p1x - p2x, ry = p1y - p2y, rz = p1z - p2z;
    const a = d1x * d1x + d1y * d1y + d1z * d1z, e = d2x * d2x + d2y * d2y + d2z * d2z, f = d2x * rx + d2y * ry + d2z * rz;
    const clamp = (v) => Math.min(Math.max(v, 0), 1);
    let s = 0, t = 0;
    const degen1 = a <= eps, degen2 = e <= eps;
    if (degen1 && degen2) { /* s = t = 0 */ }
    else if (degen1) t = clamp(f / e);
    else if (degen2) s = clamp(-(d1x * rx + d1y * ry + d1z * rz) / a);
    else {
        const c = d1x * rx + d1y * ry + d1z * rz, b = d1x * d2x + d1y * d2y + d1z * d2z, denom = a * e - b * b;
        const sInit = denom > 0 ? clamp((b * f - c * e) / denom) : 0, tInit = (b * sInit + f) / e;
        if (tInit < 0) s = clamp(-c / a);
        else if (tInit > 1) { s = clamp((b - c) / a); t = 1; }
        else { s = sInit; t = tInit; }
    }
    return [s, t];
}

const segDist2 = (x, i, j, k, l) => {
    const [s, t] = edgeEdgeClosest(x[3 * i], x[3 * i + 1], x[3 * i + 2], x[3 * j], x[3 * j + 1], x[3 * j + 2], x[3 * k], x[3 * k + 1], x[3 * k + 2], x[3 * l], x[3 * l + 1], x[3 * l + 2]);
    let d = 0;
    for (let q = 0; q < 3; q++) { const c = x[3 * i + q] + s * (x[3 * j + q] - x[3 * i + q]) - x[3 * k + q] - t * (x[3 * l + q] - x[3 * k + q]); d += c * c; }
    return d;
};
const triDist2 = (x, v, a, b, c) => {
    const [u, p, w] = triangleClosest(x[3 * v], x[3 * v + 1], x[3 * v + 2], x[3 * a], x[3 * a + 1], x[3 * a + 2], x[3 * b], x[3 * b + 1], x[3 * b + 2], x[3 * c], x[3 * c + 1], x[3 * c + 2]);
    let d = 0;
    for (let q = 0; q < 3; q++) { const s = x[3 * v + q] - u * x[3 * a + q] - p * x[3 * b + q] - w * x[3 * c + q]; d += s * s; }
    return d;
};

// ---------- the pair search ----------
// opts.brute: no grid (the gate's twin). Returns { vt: [[v, f], ...], ee: [[a, b], ...] } sorted, a < b.
export function detect(x, faces, edges, filter, opts = {}) {
    const radius = opts.radius ?? SELF_CONTACT.queryRadius, r2 = radius * radius, n = x.length / 3;
    const nf = faces.length / 3, ne = edges.length / 2;
    const box = (ids) => {
        const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (const i of ids) for (let q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], x[3 * i + q]); hi[q] = Math.max(hi[q], x[3 * i + q]); }
        return [lo, hi];
    };
    const vt = [], ee = [];
    const vtOk = (v, f) => { const a = faces[3 * f], b = faces[3 * f + 1], c = faces[3 * f + 2];
        return v !== a && v !== b && v !== c && !filter.vt.has(v * nf + f) && triDist2(x, v, a, b, c) < r2; };
    const eeOk = (a, b) => { const i = edges[2 * a], j = edges[2 * a + 1], k = edges[2 * b], l = edges[2 * b + 1];
        return i !== k && i !== l && j !== k && j !== l && !filter.ee.has(a * ne + b) && segDist2(x, i, j, k, l) < r2; };
    if (opts.brute) {
        for (let v = 0; v < n; v++) for (let f = 0; f < nf; f++) if (vtOk(v, f)) vt.push([v, f]);
        for (let a = 0; a < ne; a++) for (let b = a + 1; b < ne; b++) if (eeOk(a, b)) ee.push([a, b]);
        return { vt, ee };
    }
    // A uniform grid of cell = radius: each primitive's box, padded by the radius, is binned; a query visits the
    // cells its own box touches and keeps candidates once.
    const cell = radius, key = (i, j, k) => `${i},${j},${k}`, cellOf = (v) => Math.floor(v / cell);
    const bin = (count, idsOf) => {
        const grid = new Map();
        for (let p = 0; p < count; p++) {
            const [lo, hi] = box(idsOf(p));
            for (let i = cellOf(lo[0] - radius); i <= cellOf(hi[0] + radius); i++)
                for (let j = cellOf(lo[1] - radius); j <= cellOf(hi[1] + radius); j++)
                    for (let k = cellOf(lo[2] - radius); k <= cellOf(hi[2] + radius); k++) {
                        const kk = key(i, j, k); let l = grid.get(kk); if (!l) grid.set(kk, (l = [])); l.push(p);
                    }
        }
        return grid;
    };
    const faceIds = (f) => [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]], edgeIds = (e) => [edges[2 * e], edges[2 * e + 1]];
    const fg = bin(nf, faceIds);
    for (let v = 0; v < n; v++) {
        const l = fg.get(key(cellOf(x[3 * v]), cellOf(x[3 * v + 1]), cellOf(x[3 * v + 2]))) || [];
        for (const f of l) if (vtOk(v, f)) vt.push([v, f]);
    }
    const eg = bin(ne, edgeIds), seen = new Set();
    for (let a = 0; a < ne; a++) {
        const [lo, hi] = box(edgeIds(a));
        for (let i = cellOf(lo[0]); i <= cellOf(hi[0]); i++) for (let j = cellOf(lo[1]); j <= cellOf(hi[1]); j++) for (let k = cellOf(lo[2]); k <= cellOf(hi[2]); k++)
            for (const b of eg.get(key(i, j, k)) || []) if (b > a && !seen.has(a * ne + b)) { seen.add(a * ne + b); if (eeOk(a, b)) ee.push([a, b]); }
    }
    vt.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    ee.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    return { vt, ee };
}

// ---------- the energy ----------
// One pair's corners and weights at x: { ids: [4], w: [4], sep: [3] } (_resolve_cloth_pair).
// closest: optional { ee, vt } with edgeEdgeClosest's and triangleClosest's signatures (H110 hands in float32 emulations).
export function resolvePair(x, faces, edges, kind, p, q, closest = null) {
    if (kind === "vt") {
        const v = p, a = faces[3 * q], b = faces[3 * q + 1], c = faces[3 * q + 2];
        const [u, s, t] = (closest?.vt ?? triangleClosest)(x[3 * v], x[3 * v + 1], x[3 * v + 2], x[3 * a], x[3 * a + 1], x[3 * a + 2], x[3 * b], x[3 * b + 1], x[3 * b + 2], x[3 * c], x[3 * c + 1], x[3 * c + 2]);
        const ids = [v, a, b, c], w = [1, -u, -s, -t];
        return { ids, w, sep: [0, 1, 2].map((k) => w[0] * x[3 * v + k] + w[1] * x[3 * a + k] + w[2] * x[3 * b + k] + w[3] * x[3 * c + k]) };
    }
    const i = edges[2 * p], j = edges[2 * p + 1], k = edges[2 * q], l = edges[2 * q + 1];
    const [s, t] = (closest?.ee ?? edgeEdgeClosest)(x[3 * i], x[3 * i + 1], x[3 * i + 2], x[3 * j], x[3 * j + 1], x[3 * j + 2], x[3 * k], x[3 * k + 1], x[3 * k + 2], x[3 * l], x[3 * l + 1], x[3 * l + 2]);
    const ids = [i, j, k, l], w = [1 - s, s, t - 1, -t];
    return { ids, w, sep: [0, 1, 2].map((m) => w[0] * x[3 * i + m] + w[1] * x[3 * j + m] + w[2] * x[3 * k + m] + w[3] * x[3 * l + m]) };
}

// pairs: { vt, ee } from detect. ctx: { current, dt, frictionEps }. Adds into terms (and grad, if given).
export function clothTerms(x, pairs, faces, edges, ctx, material, terms, grad, mode, opts = {}) {
    const R = opts.radius ?? SELF_CONTACT.radius, K = opts.stiffness ?? SELF_CONTACT.stiffness;
    const mu = material.clothFriction ?? material.friction, eps = (ctx.frictionEps ?? 0.01) * ctx.dt, cur = ctx.current;
    const one = (kind, p, q) => {
        const { ids, w, sep } = resolvePair(x, faces, edges, kind, p, q, opts.closest);
        const dist = Math.hypot(sep[0], sep[1], sep[2]);
        if (!(dist < R)) return;
        let { value, load } = contactPotential(dist, R, K);
        let nx = 0, ny = 0, nz = 0;
        if (dist > 0) { nx = sep[0] / dist; ny = sep[1] / dist; nz = sep[2] / dist; } else load = 0;
        let rx = 0, ry = 0, rz = 0;
        for (let c = 0; c < 4; c++) { const m = 3 * ids[c]; rx += w[c] * (x[m] - cur[m]); ry += w[c] * (x[m + 1] - cur[m + 1]); rz += w[c] * (x[m + 2] - cur[m + 2]); }
        const fw = frictionWork(rx, ry, rz, nx, ny, nz, mu * load, eps);
        terms.cloth_contact += value; terms.cloth_friction += fw.value;
        if (!grad) return;
        for (let c = 0; c < 4; c++) {
            const m = 3 * ids[c];
            grad[m] += w[c] * -load * nx; grad[m + 1] += w[c] * -load * ny; grad[m + 2] += w[c] * -load * nz;
            if (mode !== "exact") { grad[m] += w[c] * fw.gx; grad[m + 1] += w[c] * fw.gy; grad[m + 2] += w[c] * fw.gz; }
        }
        if (mode === "exact") {
            const g = frictionGradientCS(x, cur, faces, edges, kind, p, q, ids, R, K, mu, eps);
            for (let c = 0; c < 4; c++) for (let m = 0; m < 3; m++) grad[3 * ids[c] + m] += g[3 * c + m];
        }
    };
    for (const [v, f] of pairs.vt) one("vt", v, f);
    for (const [a, b] of pairs.ee) one("ee", a, b);
}

// The cloth terms alone, as a number: E_cloth(x). difference() forms E_cloth(xa) - E_cloth(xb) from it.
export function clothValue(x, pairs, faces, edges, ctx, material, opts) {
    const t = { cloth_contact: 0, cloth_friction: 0 };
    clothTerms(x, pairs, faces, edges, ctx, material, t, null, false, opts);
    return t.cloth_contact + t.cloth_friction;
}

// ---------- complex step: the exact friction gradient of one pair ----------
// Complex numbers as [re, im]; branches are taken on the real part, as the real code takes them.
const C = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    // first order in the imaginary part. The real part is clamped at 0: a squared length formed as re^2 - im^2 reads
    // -1e-60 when re is exactly 0 (no tangential motion), and Math.sqrt of that was NaN (found 2026-12-15 when the lab
    // fed NeDO the exact gradient on FOLD). Wherever the real part is >= 0 the result is unchanged, bit for bit.
    sqrt: (a) => { const r = Math.sqrt(Math.max(a[0], 0)); return [r, r > 0 ? a[1] / (2 * r) : 0]; },
    k: (v) => [v, 0],
    clamp01: (a) => (a[0] < 0 ? [0, 0] : a[0] > 1 ? [1, 0] : a),
};
const v3 = {
    sub: (a, b) => [C.sub(a[0], b[0]), C.sub(a[1], b[1]), C.sub(a[2], b[2])],
    add: (a, b) => [C.add(a[0], b[0]), C.add(a[1], b[1]), C.add(a[2], b[2])],
    scale: (s, a) => [C.mul(s, a[0]), C.mul(s, a[1]), C.mul(s, a[2])],
    dot: (a, b) => C.add(C.add(C.mul(a[0], b[0]), C.mul(a[1], b[1])), C.mul(a[2], b[2])),
    cross: (a, b) => [C.sub(C.mul(a[1], b[2]), C.mul(a[2], b[1])), C.sub(C.mul(a[2], b[0]), C.mul(a[0], b[2])), C.sub(C.mul(a[0], b[1]), C.mul(a[1], b[0]))],
};
function triangleClosestC(p, a, b, c) {
    const ab = v3.sub(b, a), ac = v3.sub(c, a), n = v3.cross(ab, ac), area2 = v3.dot(n, n), ap = v3.sub(p, a);
    if (area2[0] > 0) {
        const v = C.div(v3.dot(v3.cross(ap, ac), n), area2), w = C.div(v3.dot(v3.cross(ab, ap), n), area2), u = C.sub(C.sub(C.k(1), v), w);
        if (Math.min(u[0], v[0], w[0]) >= 0) return [u, v, w];
    }
    const V = [a, b, c];
    let bary = [C.k(1), C.k(0), C.k(0)], best = v3.dot(v3.sub(p, a), v3.sub(p, a));
    for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3, e = v3.sub(V[j], V[i]), l2 = v3.dot(e, e);
        if (l2[0] > 0) {
            const t = C.clamp01(C.div(v3.dot(v3.sub(p, V[i]), e), l2)), q = v3.add(V[i], v3.scale(t, e)), d = v3.dot(v3.sub(p, q), v3.sub(p, q));
            if (d[0] < best[0]) { best = d; bary = [C.k(0), C.k(0), C.k(0)]; bary[i] = C.sub(C.k(1), t); bary[j] = t; }
        }
    }
    return bary;
}
function edgeEdgeClosestC(p1, q1, p2, q2, eps) {
    const d1 = v3.sub(q1, p1), d2 = v3.sub(q2, p2), r = v3.sub(p1, p2);
    const a = v3.dot(d1, d1), e = v3.dot(d2, d2), f = v3.dot(d2, r);
    let s = C.k(0), t = C.k(0);
    const degen1 = a[0] <= eps, degen2 = e[0] <= eps;
    if (degen1 && degen2) { /* zero */ }
    else if (degen1) t = C.clamp01(C.div(f, e));
    else if (degen2) s = C.clamp01(C.div(C.sub(C.k(0), v3.dot(d1, r)), a));
    else {
        const c = v3.dot(d1, r), b = v3.dot(d1, d2), denom = C.sub(C.mul(a, e), C.mul(b, b));
        const sInit = denom[0] > 0 ? C.clamp01(C.div(C.sub(C.mul(b, f), C.mul(c, e)), denom)) : C.k(0);
        const tInit = C.div(C.add(C.mul(b, sInit), f), e);
        if (tInit[0] < 0) s = C.clamp01(C.div(C.sub(C.k(0), c), a));
        else if (tInit[0] > 1) { s = C.clamp01(C.div(C.sub(b, c), a)); t = C.k(1); }
        else { s = sInit; t = tInit; }
    }
    return [s, t];
}
function frictionValueC(P, cur, ids, kind, R, K, mu, eps) {
    let w;
    if (kind === "vt") { const [u, s, t] = triangleClosestC(P[0], P[1], P[2], P[3]); w = [C.k(1), C.sub(C.k(0), u), C.sub(C.k(0), s), C.sub(C.k(0), t)]; }
    else { const [s, t] = edgeEdgeClosestC(P[0], P[1], P[2], P[3], SELF_CONTACT.edgeEps); w = [C.sub(C.k(1), s), s, C.sub(t, C.k(1)), C.sub(C.k(0), t)]; }
    let sep = [C.k(0), C.k(0), C.k(0)], rel = [C.k(0), C.k(0), C.k(0)];
    for (let c = 0; c < 4; c++) {
        sep = v3.add(sep, v3.scale(w[c], P[c]));
        rel = v3.add(rel, v3.scale(w[c], v3.sub(P[c], [C.k(cur[3 * ids[c]]), C.k(cur[3 * ids[c] + 1]), C.k(cur[3 * ids[c] + 2])])));
    }
    const dist = C.sqrt(v3.dot(sep, sep));
    if (!(dist[0] < R) || !(dist[0] > 0)) return C.k(0);
    const pen = C.sub(C.k(R), dist), load = C.mul(C.k(mu * K / R), C.mul(pen, pen)), nrm = v3.scale(C.div(C.k(1), dist), sep);
    const tan = v3.sub(rel, v3.scale(v3.dot(rel, nrm), nrm)), d = C.sqrt(v3.dot(tan, tan));
    if (d[0] < eps) { const ratio = C.div(d, C.k(eps)); return C.mul(load, C.mul(C.mul(d, ratio), C.sub(C.k(1), C.div(ratio, C.k(3))))); }
    return C.mul(load, C.sub(d, C.k(eps / 3)));
}
export function frictionGradientCS(x, cur, faces, edges, kind, p, q, ids, R, K, mu, eps) {
    const h = 1e-30, g = new Float64Array(12);
    for (let c = 0; c < 4; c++) for (let m = 0; m < 3; m++) {
        const P = ids.map((id, cc) => [0, 1, 2].map((mm) => [x[3 * id + mm], cc === c && mm === m ? h : 0]));
        g[3 * c + m] = frictionValueC(P, cur, ids, kind, R, K, mu, eps)[1] / h;
    }
    return g;
}

// ---------- DAT with pairs (H107): nedo/collision/dat.py and separators.py ----------
// For each pair, a separating plane between the two primitives at the move's start; each vertex's move is cut short
// (by gamma) where it would cross its plane. fractions[i] = the smallest cut over every pair vertex i is in (1 = none).
const FP32_EPS = 1.1920929e-7, SEPARATION_EPS = 1e-6, ULP_FACTOR = 4, SMALL = 1e-9, MARGIN = 1 / 0.94;
export const separationEps = (scale) => Math.max(SEPARATION_EPS, ULP_FACTOR * FP32_EPS * scale);
const V = {
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    scale: (s, a) => [s * a[0], s * a[1], s * a[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len2: (a) => a[0] * a[0] + a[1] * a[1] + a[2] * a[2], amax: (a) => Math.max(Math.abs(a[0]), Math.abs(a[1]), Math.abs(a[2])),
};
const pt = (x, i) => [x[3 * i], x[3 * i + 1], x[3 * i + 2]];

export function expandBox(lo, hi, motion) {
    const scale = Math.max(1, V.amax(lo), V.amax(hi)), extent = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
    const pad = (motion + 24 * separationEps(scale) + 0.01 * extent) * MARGIN + 1e-5 * scale;
    return [[lo[0] - pad, lo[1] - pad, lo[2] - pad], [hi[0] + pad, hi[1] + pad, hi[2] + pad]];
}
const separated = (A, B) => A[1][0] < B[0][0] || B[1][0] < A[0][0] || A[1][1] < B[0][1] || B[1][1] < A[0][1] || A[1][2] < B[0][2] || B[1][2] < A[0][2];
const boxOf = (ps, ds) => {
    const lo = [0, 1, 2].map((q) => Math.min(...ps.map((p) => p[q]))), hi = [0, 1, 2].map((q) => Math.max(...ps.map((p) => p[q])));
    return expandBox(lo, hi, Math.sqrt(Math.max(...ds.map(V.len2))));
};

function certify(raw, pos, neg) {
    const length = Math.sqrt(V.len2(raw));
    if (length <= SMALL) return { valid: false, n: [0, 0, 0], support: neg[0], gap: 0 };
    const n = V.scale(1 / length, raw), origin = neg[0];
    let posMin = V.dot(n, V.sub(pos[0], origin));
    for (let i = 1; i < pos.length; i++) posMin = Math.min(posMin, V.dot(n, V.sub(pos[i], origin)));
    let support = neg[0], negMax = 0;
    for (let i = 1; i < neg.length; i++) { const p = V.dot(n, V.sub(neg[i], origin)); if (p > negMax) { negMax = p; support = neg[i]; } }
    const gap = posMin - negMax;
    return { valid: gap > 0, n, support, gap };
}
const certifyUnoriented = (axis, pos, neg) => { const r = certify(axis, pos, neg); return r.valid ? r : certify(V.scale(-1, axis), pos, neg); };
function featureCross(u, v) {
    const u2 = V.len2(u), v2 = V.len2(v);
    if (u2 <= SMALL * SMALL || v2 <= SMALL * SMALL) return [0, 0, 0];
    const c = V.cross(u, v), c2 = V.len2(c);
    if (c2 <= 1e-8 * u2 * v2) return [0, 0, 0];
    return V.scale(1 / Math.sqrt(c2), c);
}
function closestOnSegment(p, a, b) {
    const d = V.sub(b, a), d2 = V.len2(d);
    if (d2 <= SMALL * SMALL) return a;
    if (V.len2(V.sub(p, a)) <= V.len2(V.sub(p, b))) return V.add(a, V.scale(Math.min(Math.max(V.dot(V.sub(p, a), d) / d2, 0), 1), d));
    return V.sub(b, V.scale(Math.min(Math.max(V.dot(V.sub(p, b), V.scale(-1, d)) / d2, 0), 1), d));
}
export function vtSeparator(v, a, b, c, eps) {
    const [u, s, t] = triangleClosest(...v, ...a, ...b, ...c);
    const closest = [0, 1, 2].map((q) => u * a[q] + s * b[q] + t * c[q]);
    let best = certifyUnoriented(V.sub(v, closest), [v], [a, b, c]);
    if (best.valid && best.gap >= 2 * eps) return best;
    if (!best.valid) best = { n: [0, 0, 0], support: a, gap: 0 };
    const fn = featureCross(V.sub(b, a), V.sub(c, a));
    for (let i = 0; i < 4; i++) {
        const axis = i === 0 ? fn : i === 1 ? V.cross(fn, V.sub(b, a)) : i === 2 ? V.cross(fn, V.sub(c, a)) : V.cross(fn, V.sub(c, b));
        const r = certifyUnoriented(axis, [v], [a, b, c]);
        if (r.valid && r.gap > best.gap) best = r;
    }
    return best;
}
export function eeSeparator(a0, a1, b0, b1, eps) {
    const da = V.sub(a1, a0), db = V.sub(b1, b0);
    const [s, t] = edgeEdgeClosest(...a0, ...a1, ...b0, ...b1, SMALL * SMALL);
    const axis0 = V.sub(V.add(a0, V.scale(s, da)), V.add(b0, V.scale(t, db)));
    let best = certifyUnoriented(axis0, [a0, a1], [b0, b1]);
    if (best.valid && best.gap >= 2 * eps) return best;
    if (!best.valid) best = { ...best, gap: 0 };
    const da2 = V.len2(da), db2 = V.len2(db), crossAxis = featureCross(db, da);
    for (let i = 1; i < 8; i++) {
        let axis = crossAxis;
        if (i === 2) axis = V.sub(a0, closestOnSegment(a0, b0, b1));
        else if (i === 3) axis = V.sub(a1, closestOnSegment(a1, b0, b1));
        else if (i === 4) axis = V.sub(closestOnSegment(b0, a0, a1), b0);
        else if (i === 5) axis = V.sub(closestOnSegment(b1, a0, a1), b1);
        else if (i === 6) axis = da2 > SMALL * SMALL ? V.sub(axis0, V.scale(V.dot(axis0, da) / da2, da)) : [0, 0, 0];
        else if (i === 7) axis = db2 > SMALL * SMALL ? V.sub(axis0, V.scale(V.dot(axis0, db) / db2, db)) : [0, 0, 0];
        const r = certifyUnoriented(axis, [a0, a1], [b0, b1]);
        if (r.valid && r.gap > best.gap) best = r;
    }
    return best;
}
export function divisionPlane(n, support, gap, posApproach, negApproach, eps) {
    let ratio = 0.5;
    if (gap >= 2 * eps) {
        const total = posApproach + negApproach;
        if (total > 0) ratio = negApproach / total;
        const lo = Math.max(0.05, eps / gap);
        ratio = Math.min(Math.max(ratio, lo), 1 - lo);
    }
    return V.add(support, V.scale(ratio * gap, n));
}
export function planeTruncationT(v, dv, n, d, gamma, minDist = 0) {
    const s0 = V.dot(n, V.sub(v, d)) - minDist, s1 = s0 + V.dot(n, dv);
    if (s0 < 0) return s1 >= s0 ? 1 : 0;
    if (s1 >= 0) return 1;
    return Math.min(Math.max(s0 / (s0 - s1) * gamma, 0), 1);
}
const pairEps = (a, b, c, d) => separationEps(Math.max(1, Math.max(V.amax(a), V.amax(b)), Math.max(V.amax(c), V.amax(d))));

// origin: the positions the move starts from; disp: the proposed move. Returns fractions (Float64Array, 1 = no cut).
// H137: onPair(kind, index, status), optional, reports each pair's fate -- "box" (boxes apart), "zero" (no motion),
// "uncertified" (no separating plane) or "cut" (a plane, clipping applied); it changes nothing.
export function datFractions(origin, disp, pairs, faces, edges, gamma, onPair = null) {
    const n = origin.length / 3, fr = new Float64Array(n).fill(1);
    const clip = (i, p, d, nrm, plane, eps) => { const t = planeTruncationT(p, d, nrm, plane, gamma, eps); if (t < 1) fr[i] = Math.min(fr[i], t); };
    const zero = (ds) => ds.every((d) => V.len2(d) === 0);
    const tell = onPair || (() => {});
    for (let pi = 0; pi < pairs.vt.length; pi++) {
        const [v, f] = pairs.vt[pi];
        const ids = [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]];
        const pv = pt(origin, v), dv = pt(disp, v), P = ids.map((i) => pt(origin, i)), D = ids.map((i) => pt(disp, i));
        if (separated(boxOf([pv], [dv]), boxOf(P, D))) { tell("vt", pi, "box"); continue; }
        if (zero([dv, ...D])) { tell("vt", pi, "zero"); continue; }
        const eps = pairEps(pv, P[0], P[1], P[2]), sep = vtSeparator(pv, P[0], P[1], P[2], eps);
        if (!(sep.gap > 0)) { tell("vt", pi, "uncertified"); continue; }
        tell("vt", pi, "cut");
        const vApp = Math.max(-V.dot(sep.n, dv), 0), tApp = Math.max(V.dot(sep.n, D[0]), V.dot(sep.n, D[1]), V.dot(sep.n, D[2]), 0);
        const plane = divisionPlane(sep.n, sep.support, sep.gap, vApp, tApp, eps), neg = V.scale(-1, sep.n);
        clip(v, pv, dv, sep.n, plane, eps);
        ids.forEach((i, k) => clip(i, P[k], D[k], neg, plane, eps));
    }
    for (let pi = 0; pi < pairs.ee.length; pi++) {
        const [ea, eb] = pairs.ee[pi];
        const ids = [edges[2 * ea], edges[2 * ea + 1], edges[2 * eb], edges[2 * eb + 1]];
        const P = ids.map((i) => pt(origin, i)), D = ids.map((i) => pt(disp, i));
        if (separated(boxOf(P.slice(0, 2), D.slice(0, 2)), boxOf(P.slice(2), D.slice(2)))) { tell("ee", pi, "box"); continue; }
        if (zero(D)) { tell("ee", pi, "zero"); continue; }
        const eps = pairEps(P[0], P[1], P[2], P[3]), sep = eeSeparator(P[0], P[1], P[2], P[3], eps);
        if (!(sep.gap > 0)) { tell("ee", pi, "uncertified"); continue; }
        tell("ee", pi, "cut");
        const aApp = Math.max(-V.dot(sep.n, D[0]), -V.dot(sep.n, D[1]), 0), bApp = Math.max(V.dot(sep.n, D[2]), V.dot(sep.n, D[3]), 0);
        const plane = divisionPlane(sep.n, sep.support, sep.gap, aApp, bApp, eps), neg = V.scale(-1, sep.n);
        clip(ids[0], P[0], D[0], sep.n, plane, eps); clip(ids[1], P[1], D[1], sep.n, plane, eps);
        clip(ids[2], P[2], D[2], neg, plane, eps); clip(ids[3], P[3], D[3], neg, plane, eps);
    }
    return fr;
}

// Edge-triangle intersections (H107's measure): a segment through a triangle, sharing no vertex with it. With a
// filter (filterKeys), also counts those in DAT's scope: a crossing is OUT of scope when both of the edge's ends are
// filtered against the triangle, since DAT never sees such a pair (H107, amendment 2). Returns { all, inScope, visible }.
// FROM H138 ON, CHECKS READ `visible`: a crossing none of whose 5 witnesses is filtered. H137 found that every DRAPE
// crossing `inScope` counts entered through a filtered witness, so inScope counts crossings DAT is told not to look at.
// inScope stays, unchanged, so H107-H137 reproduce; nothing new should be graded on it.
export function intersections(x, faces, edges, filter = null) {
    const nf = faces.length / 3, ne = edges.length / 2, cell = 0.03, grid = new Map(), key = (i, j, k) => `${i},${j},${k}`;
    for (let f = 0; f < nf; f++) {
        const P = [0, 1, 2].map((k) => pt(x, faces[3 * f + k])), lo = [0, 1, 2].map((q) => Math.min(...P.map((p) => p[q]))), hi = [0, 1, 2].map((q) => Math.max(...P.map((p) => p[q])));
        for (let i = Math.floor(lo[0] / cell); i <= Math.floor(hi[0] / cell); i++) for (let j = Math.floor(lo[1] / cell); j <= Math.floor(hi[1] / cell); j++)
            for (let k = Math.floor(lo[2] / cell); k <= Math.floor(hi[2] / cell); k++) { const kk = key(i, j, k); let l = grid.get(kk); if (!l) grid.set(kk, (l = [])); l.push(f); }
    }
    let count = 0, inScope = 0, visible = 0;
    // H138: visible -- none of the crossing's 5 witnesses (the edge's ends against the triangle, the edge against the
    // triangle's three edges) is filtered, so every way it could have entered is one DAT watches.
    let sides = null;
    if (filter) {
        const ek = new Map(), k2 = (u, w) => (u < w ? u * 4194304 + w : w * 4194304 + u);
        for (let q = 0; q < ne; q++) ek.set(k2(edges[2 * q], edges[2 * q + 1]), q);
        sides = (f) => { const t = [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]]; return [ek.get(k2(t[0], t[1])), ek.get(k2(t[1], t[2])), ek.get(k2(t[2], t[0]))]; };
    }
    for (let e = 0; e < ne; e++) {
        const a = edges[2 * e], b = edges[2 * e + 1], A = pt(x, a), B = pt(x, b), seen = new Set();
        const lo = [0, 1, 2].map((q) => Math.min(A[q], B[q])), hi = [0, 1, 2].map((q) => Math.max(A[q], B[q]));
        for (let i = Math.floor(lo[0] / cell); i <= Math.floor(hi[0] / cell); i++) for (let j = Math.floor(lo[1] / cell); j <= Math.floor(hi[1] / cell); j++)
            for (let k = Math.floor(lo[2] / cell); k <= Math.floor(hi[2] / cell); k++) for (const f of grid.get(key(i, j, k)) || []) {
                if (seen.has(f)) continue; seen.add(f);
                const t = [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]];
                if (t.includes(a) || t.includes(b)) continue;
                if (segmentHitsTriangle(A, B, pt(x, t[0]), pt(x, t[1]), pt(x, t[2]))) {
                    count++;
                    if (filter && !(filter.vt.has(a * nf + f) && filter.vt.has(b * nf + f))) inScope++;
                    if (filter && !filter.vt.has(a * nf + f) && !filter.vt.has(b * nf + f) && sides(f).every((g) => g === undefined || !filter.ee.has(e * ne + g))) visible++;
                }
            }
    }
    return { all: count, inScope: filter ? inScope : null, visible: filter ? visible : null };
}
// Moller-Trumbore on the segment A->B, parameter strictly inside (0, 1) and the hit strictly inside the triangle.
export function segmentHitsTriangle(A, B, p0, p1, p2) {
    const d = V.sub(B, A), e1 = V.sub(p1, p0), e2 = V.sub(p2, p0), h = V.cross(d, e2), det = V.dot(e1, h);
    if (Math.abs(det) < 1e-20) return false;
    const s = V.sub(A, p0), u = V.dot(s, h) / det;
    if (u <= 0 || u >= 1) return false;
    const q = V.cross(s, e1), v = V.dot(d, q) / det;
    if (v <= 0 || u + v >= 1) return false;
    const t = V.dot(e2, q) / det;
    return t > 0 && t < 1;
}
