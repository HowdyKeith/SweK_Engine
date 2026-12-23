// WebGLEngine/physics/learned/nedoBoxContact.mjs -- H187
// ---------------------------------------------------------------------------------------------------------------
// WHERE TWO BOXES TOUCH. For every pair of boxes nearer than `reach`: a unit normal from the first to the second and up to eight contact
// points, each held as one point on either box. The axis is the one of the fifteen (three faces of each box, nine edge pairs) along which the
// boxes are furthest apart; a face axis clips the other box's nearest face against the first one's sides, an edge pair gives one point.
// The energy that uses them (nedoRigid.mjs) keeps the normal and the points for the whole step, as Newton's solver does. Reads nothing from disk.
// ---------------------------------------------------------------------------------------------------------------
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b, s = 1) => [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const EDGE_WINS = 1e-4;   // m: an edge pair is taken only where it separates by more than the best face does, so resting faces keep their face

/** A box as { c: centre, h: half sizes, R: its three axes in the world }. quat is x, y, z, w. */
export function boxAt(c, [x, y, z, w], h) {
    return { c, h, R: [[1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]] };
}
const inside = (B, p) => { const d = add(p, B.c, -1); return B.R.map((r) => dot(d, r)); };   // a world point in the box's own frame
/** The axis of greatest separation: { gap (negative: how deep they overlap), n (unit, from A to B), kind: "A", "B" or "E", i, j } */
export function separation(A, B) {
    const d = add(B.c, A.c, -1); let best = null;
    const test = (L, kind, i, j) => { const l = Math.hypot(...L); if (l < 1e-6) return; const n = mul(L, (dot(L, d) < 0 ? -1 : 1) / l), reach = (X) => X.R.reduce((s, r, k) => s + X.h[k] * Math.abs(dot(r, n)), 0), gap = dot(d, n) - reach(A) - reach(B); if (!best || gap > best.gap + (kind === "E" ? EDGE_WINS : 0)) best = { gap, n, kind, i, j }; };
    A.R.forEach((r, i) => test(r, "A", i)); B.R.forEach((r, i) => test(r, "B", i));
    A.R.forEach((r, i) => B.R.forEach((s, j) => test(cross(r, s), "E", i, j)));
    return best;
}
/** The contact points of two boxes: { n, points: [{ a, b }] } with a on A and b on B, in the world; null when they are further apart than reach. */
export function boxPair(A, B, reach) {
    const s = separation(A, B); if (s.gap > reach) return null;
    if (s.kind === "E") {
        // the edge of each box, along its axis, that lies furthest toward the other box
        const edge = (X, k, n) => { const m = [0, 1, 2].filter((q) => q !== k).reduce((p, q) => add(p, X.R[q], X.h[q] * (dot(X.R[q], n) < 0 ? -1 : 1)), X.c); return { m, u: X.R[k], h: X.h[k] }; };
        const p = edge(A, s.i, s.n), q = edge(B, s.j, mul(s.n, -1)), w = add(q.m, p.m, -1), c = dot(p.u, q.u), den = 1 - c * c, lim = (v, h) => Math.min(Math.max(v, -h), h);
        const x = lim((dot(w, p.u) - c * dot(w, q.u)) / den, p.h), y = lim(c * x - dot(w, q.u), q.h);
        return { n: s.n, points: [{ a: add(p.m, p.u, x), b: add(q.m, q.u, y) }] };
    }
    const flip = s.kind === "B", X = flip ? B : A, Y = flip ? A : B, n = flip ? mul(s.n, -1) : s.n;   // n points out of X, whose face it is
    let k = 0; for (let q = 1; q < 3; q++) if (Math.abs(dot(Y.R[q], n)) > Math.abs(dot(Y.R[k], n))) k = q;
    const [u, v] = [0, 1, 2].filter((q) => q !== k), mid = add(Y.c, Y.R[k], Y.h[k] * (dot(Y.R[k], n) > 0 ? -1 : 1));
    let poly = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => add(add(mid, Y.R[u], a * Y.h[u]), Y.R[v], b * Y.h[v]));
    for (const q of [0, 1, 2].filter((q) => q !== s.i)) for (const side of [1, -1]) {
        const over = (p) => side * dot(add(p, X.c, -1), X.R[q]) - X.h[q], next = [];
        poly.forEach((p, i) => { const r = poly[(i + 1) % poly.length], e = over(p), f = over(r); if (e <= 0) next.push(p); if ((e < 0 && f > 0) || (e > 0 && f < 0)) next.push(add(p, add(r, p, -1), e / (e - f))); });
        poly = next;
    }
    const points = poly.map((p) => ({ p, up: dot(add(p, X.c, -1), n) - X.h[s.i] })).filter((o) => o.up <= reach).map(({ p, up }) => { const on = add(p, n, -up); return flip ? { a: p, b: on } : { a: on, b: p }; });
    return points.length ? { n: s.n, points } : null;
}
/** The pairs left out of contact, bodies hinged to each other, as keys of the lower and the higher body (H191). */
export const pairKeys = (pairs, n) => new Set(pairs.map(([a, b]) => Math.min(a, b) * n + Math.max(a, b)));
/** Every pair's contacts for the step, less the pairs in skip: [{ a, b (bodies), n (world), pa, pb (points in each body's own frame) }] */
export function boxContacts(half, pos, quat, reach, skip = null) {
    const boxes = half.map((h, i) => boxAt(Array.from(pos.slice(3 * i, 3 * i + 3)), quat.slice(4 * i, 4 * i + 4), h)), out = [];
    for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
        if (skip && skip.has(a * boxes.length + b)) continue;
        if (Math.hypot(...add(boxes[a].c, boxes[b].c, -1)) > Math.hypot(...half[a]) + Math.hypot(...half[b]) + reach) continue;
        const t = boxPair(boxes[a], boxes[b], reach); if (t) for (const p of t.points) out.push({ a, b, n: t.n, pa: inside(boxes[a], p.a), pb: inside(boxes[b], p.b) });
    }
    return out;
}
/** How deep any two boxes overlap, less the pairs in skip: 0 when none do. Read from the axes alone, not from the contacts. */
export function deepestOverlap(half, pos, quat, skip = null) {
    const boxes = half.map((h, i) => boxAt(Array.from(pos.slice(3 * i, 3 * i + 3)), quat.slice(4 * i, 4 * i + 4), h)); let deep = 0;
    for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) if (!skip || !skip.has(a * boxes.length + b)) deep = Math.max(deep, -separation(boxes[a], boxes[b]).gap);
    return deep;
}
