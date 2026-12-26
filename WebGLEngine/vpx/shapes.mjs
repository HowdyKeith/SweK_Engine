// WebGLEngine/vpx/shapes.mjs -- 2026-12-24 -- THE ENGINE'S MODELS, TURNED INTO WHAT VISUAL PINBALL TAKES: { at, out, uv, faces }, x to the right, y TOWARD THE PLAYER, z up, 50 to a ball.
// A glTF model has y up and z toward you. Taking (x, z, y) of it is a mirror, so the corners of every triangle are put in the other order: Visual Pinball stops a ball only at a triangle's front, and a
// model with its triangles the wrong way round looks nearly right and lets the ball straight through.
//   readModel(bytes)                  a .glb's triangles, as they stand in the file
//   placed(m, { x, y, z, scale, turn })   turned by `turn` degrees about its middle (from right toward the player) and set down
//   above(m, h) / below(m, h)         only the triangles that reach above h (the house without its lawn), or only those that do not (the lawn without its house)
//   outline(m, heights)               the corners, in order, of the smallest shape without dents round what is cut at those heights: where a ball meets it
//   flyModel(pose, scale)             the engine's fly (render/flyBody.mjs) as triangles, and the picture that colours it
//   plate(wide, tall, lean)           one letter of the sign: a flat piece leaning back
"use strict";
import { openGlb, numbers, matrixOf, mulM } from "../rig/glbRig.mjs";
import { primitivesOf } from "../render/flyBody.mjs";

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, ONE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export function readModel(bytes) {
    const g = openGlb(bytes), at = [], out = [], uv = [], faces = [];
    const walk = (i, above) => { const n = g.json.nodes[i], m = mulM(above, matrixOf(n)); if (n.mesh !== undefined) for (const p of g.json.meshes[n.mesh].primitives) {
        if (p.mode !== undefined && p.mode !== 4) continue; const P = numbers(g, p.attributes.POSITION), N = numbers(g, p.attributes.NORMAL), T = p.attributes.TEXCOORD_0 === undefined ? null : numbers(g, p.attributes.TEXCOORD_0), first = at.length / 3, F = p.indices === undefined ? Array.from({ length: P.length / 3 }, (_, k) => k) : numbers(g, p.indices);
        for (let k = 0; k < P.length; k += 3) { const [x, y, z] = [0, 1, 2].map((r) => m[r] * P[k] + m[4 + r] * P[k + 1] + m[8 + r] * P[k + 2] + m[12 + r]), d = unit([0, 1, 2].map((r) => m[r] * N[k] + m[4 + r] * N[k + 1] + m[8 + r] * N[k + 2])); at.push(x, z, y); out.push(d[0], d[2], d[1]); uv.push(T ? T[k / 3 * 2] : 0, T ? T[k / 3 * 2 + 1] : 0); }
        for (let k = 0; k < F.length; k += 3) faces.push(first + F[k], first + F[k + 2], first + F[k + 1]); } for (const c of n.children || []) walk(c, m); };
    for (const i of g.json.scenes[g.json.scene || 0].nodes) walk(i, ONE); return { at, out, uv, faces };
}
export function placed(m, { x = 0, y = 0, z = 0, scale = 1, turn = 0 }) {
    const c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180), at = m.at.slice(), out = m.out.slice();
    for (let i = 0; i < at.length; i += 3) { const [px, py, nx, ny] = [m.at[i], m.at[i + 1], m.out[i], m.out[i + 1]]; at[i] = x + scale * (px * c - py * s); at[i + 1] = y + scale * (px * s + py * c); at[i + 2] = z + scale * m.at[i + 2]; out[i] = nx * c - ny * s; out[i + 1] = nx * s + ny * c; } return { ...m, at, out };
}
/** Only some of its triangles, and only the corners those use. */
const some = (m, keep) => { const now = new Map(), r = { at: [], out: [], uv: [], faces: [] }; for (let f = 0; f < m.faces.length; f += 3) { const t = [m.faces[f], m.faces[f + 1], m.faces[f + 2]]; if (!keep(t.map((i) => m.at[i * 3 + 2]))) continue; for (const i of t) { if (!now.has(i)) { now.set(i, r.at.length / 3); r.at.push(...m.at.slice(i * 3, i * 3 + 3)); r.out.push(...m.out.slice(i * 3, i * 3 + 3)); r.uv.push(...m.uv.slice(i * 2, i * 2 + 2)); } r.faces.push(now.get(i)); } } return r; };
export const above = (m, h) => some(m, (z) => Math.max(...z) > h), below = (m, h) => some(m, (z) => Math.max(...z) <= h);
export const joined = (...all) => { const r = { at: [], out: [], uv: [], faces: [] }; for (const m of all) { const n = r.at.length / 3; for (const k of ["at", "out", "uv"]) for (const v of m[k]) r[k].push(v); for (const i of m.faces) r.faces.push(i + n); } return r; };

export function outline(m, heights) {
    const dots = []; for (const h of heights) for (let f = 0; f < m.faces.length; f += 3) for (let e = 0; e < 3; e++) { const a = m.faces[f + e] * 3, b = m.faces[f + (e + 1) % 3] * 3, za = m.at[a + 2] - h, zb = m.at[b + 2] - h; if (za * zb > 0 || za === zb) continue; const k = za / (za - zb); dots.push([m.at[a] + k * (m.at[b] - m.at[a]), m.at[a + 1] + k * (m.at[b + 1] - m.at[a + 1])]); }
    if (dots.length < 3) throw new Error("outline: there is nothing at that height"); dots.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (list) => { const r = []; for (const p of list) { while (r.length > 1 && turn(r[r.length - 2], r[r.length - 1], p) <= 1e-6) r.pop(); r.push(p); } r.pop(); return r; };
    return [...half(dots), ...half(dots.slice().reverse())];
}
/** How far a ball's edge is past the outline (0 or less: outside it), for a ball of radius r whose middle is at (x, y). The table's script has the same sum. */
export function depth(out, x, y, r = 25) { let inside = true, near = 1e9; for (let i = 0; i < out.length; i++) { const [ax, ay] = out[i], [bx, by] = out[(i + 1) % out.length], ex = bx - ax, ey = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey))); near = Math.min(near, Math.hypot(x - ax - k * ex, y - ay - k * ey)); if (ex * (y - ay) - ey * (x - ax) < 0) inside = false; } return r + (inside ? near : -near); }

/** Balls, rods and wings into triangles. The colours go in a row of squares, one for each, and every corner points into its own; the wings come last, because they can be seen through. */
export function flyModel(pose, scale) {
    const mesh = { at: [], out: [], uv: [], faces: [] }, colours = [], put = (c, a) => { const key = [...c, a].join(); let i = colours.findIndex((q) => q.key === key); if (i < 0) i = colours.push({ key, c, a }) - 1; return i; }, corners = [];
    const V = (p, n, c) => { mesh.at.push(p[0] * scale, -p[1] * scale, p[2] * scale); mesh.out.push(...unit([n[0], -n[1], n[2]])); corners.push(c); return mesh.at.length / 3 - 1; }, add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), F = (a, b, c) => { const P = (i) => mesh.at.slice(i * 3, i * 3 + 3), n = cross(add(P(b), P(a), -1), add(P(c), P(a), -1)), o = mesh.out.slice(a * 3, a * 3 + 3); if (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] >= 0) mesh.faces.push(a, b, c); else mesh.faces.push(a, c, b); };
    const ball = (c, a, colour, R = 7, S = 10) => { const rows = [], [A, B, C] = a, L = [A, B, C].map((v) => Math.hypot(...v)); for (let r = 0; r <= R; r++) { rows.push([]); for (let s = 0; s < S; s++) { const t = Math.PI * r / R, f = 2 * Math.PI * s / S, k = [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)], dir = (q) => [0, 1, 2].map((i) => A[i] * q[0] + B[i] * q[1] + C[i] * q[2]); rows[r].push(V(add(c, dir(k)), dir(k.map((v, i) => v / (L[i] * L[i]))), colour)); } } for (let r = 0; r < R; r++) for (let s = 0; s < S; s++) { const q = (s + 1) % S; if (r) F(rows[r][s], rows[r + 1][s], rows[r][q]); if (r < R - 1) F(rows[r][q], rows[r + 1][s], rows[r + 1][q]); } };
    const rod = (p, q, r, colour, S = 6) => { const d = unit(add(q, p, -1)), u = unit(cross(Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], d)), v = cross(d, u), ring = (o) => Array.from({ length: S }, (_, s) => { const f = 2 * Math.PI * s / S, n = add(u.map((x) => x * Math.cos(f)), v, Math.sin(f)); return V(add(o, n, r), n, colour); }), a = ring(p), b = ring(q), tip = V(add(q, d, r), d, colour); for (let s = 0; s < S; s++) { const t = (s + 1) % S; F(a[s], b[s], a[t]); F(a[t], b[s], b[t]); F(b[s], tip, b[t]); } };
    const wing = (p, colour) => { for (const side of [1, -1]) { const n = p.n.map((x) => x * side), mid = V(p.c, n, colour), rim = Array.from({ length: 14 }, (_, s) => { const f = 2 * Math.PI * s / 14; return V(add(add(p.c, p.u, Math.cos(f)), p.v, Math.sin(f)), n, colour); }); for (let s = 0; s < 14; s++) F(mid, rim[s], rim[(s + 1) % 14]); } };
    const all = primitivesOf(pose); for (const p of all) if (p.kind === "ell") ball(p.c, p.a, put(p.color, 1)); else if (p.kind === "cap") rod(p.p0, p.p1, p.r, put(p.color, 1)); for (const p of all) if (p.kind === "plate") wing(p, put(p.color, Math.min(0.8, p.alpha + 0.2)));
    const S = 8, wide = S * colours.length, rgba = new Uint8Array(wide * S * 4); colours.forEach(({ c, a }, i) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) rgba.set([...c.map((v) => Math.round(255 * v)), Math.round(255 * a)], (y * wide + i * S + x) * 4); }); for (const i of corners) mesh.uv.push((i + 0.5) / colours.length, 0.5);
    return { mesh, picture: { wide, tall: S, rgba } };
}
/** Its middle at nothing, its face up and toward the player: `lean` degrees from flat. */
export function plate(wide, tall, lean) { const c = Math.cos(lean * Math.PI / 180), s = Math.sin(lean * Math.PI / 180), at = [], out = [], uv = []; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const y = (j - 0.5) * tall; at.push((i - 0.5) * wide, y * c, -y * s); out.push(0, s, c); uv.push(i, j); } return { at, out, uv, faces: [0, 1, 2, 0, 2, 3] }; }
