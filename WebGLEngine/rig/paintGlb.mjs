// WebGLEngine/rig/paintGlb.mjs -- 2026-12-23
//
// A MODEL PAINTED FROM A PICTURE OF ITSELF. The idea is ashawkey/InTeX's and TEXTure's (paint what a camera sees, carry it onto the surface); the code is
// this file's own. InTeX itself needs CUDA and paints one view after another, so its sides have to be talked into agreeing. Here all four sides are drawn
// on ONE sheet, the sheet is repainted once by whatever image generator there is, and that is put back on the model: one picture, one style.
//
//   openModel   the triangles where the scene (and, for a rigged model, its skeleton at rest) puts them
//   layOut      a new texture layout, because a model may have none, or one where left and right share the same paint
//   drawSheet   front, left, back and right, shaded, with how far away each point is
//   paintFrom   each point of the layout takes its colour from the sides that see it, most from the one that faces it; what no side sees is filled from
//               its neighbours on the surface
//   writeModel  the same file with the new layout and picture: skeleton, clips and shape keys kept, old textures gone
//
// Pure: arrays in, arrays out; no canvas, no GPU. Gate: tools/ship/paintGlb-selfcheck.mjs
// NOT MODELLED: light. A painted shadow stays in the paint. A model used twice in one scene is painted as its first copy.
"use strict";
import { openGlb, closeGlb, numbers, mulM, matrixOf } from "./glbRig.mjs";

export const SHEET = Object.freeze({ cell: 512, fill: 0.92, back: [128, 128, 128] }), SIDES = Object.freeze(["front", "left", "back", "right"]);
const MAX_TRIS = 400000, ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const srgb = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);

/** { ok: true, src, parts, pos, tri, nrm, node, nodes, lo, hi } or { ok: false, why } */
export function openModel(bytes) {
    try {
        const src = openGlb(bytes), { json } = src, packed = (json.extensionsRequired || []).find((e) => /draco|meshopt/i.test(e)); if (packed) return { ok: false, why: "it is compressed (" + packed + "); export it again without compression" };
        const world = [], uses = [], visit = (i, up) => { const n = json.nodes[i], m = mulM(up, matrixOf(n)); world[i] = m; if (n.mesh !== undefined) uses.push(i); (n.children || []).forEach((c) => visit(c, m)); }; (json.scenes?.[json.scene || 0]?.nodes || []).forEach((i) => visit(i, ID));
        const parts = [], pos = [], tri = [], done = new Set();
        for (const i of uses) for (const [k, p] of json.meshes[json.nodes[i].mesh].primitives.entries()) {
            const key = json.nodes[i].mesh + ":" + k, mat = json.materials?.[p.material]; if (done.has(key) || (p.mode ?? 4) !== 4 || p.attributes.POSITION === undefined || mat?.alphaMode === "BLEND" || mat?.name === "mouth") continue; done.add(key);   // glass is seen through, and a mouth stays a mouth
            const P = numbers(src, p.attributes.POSITION), n = P.length / 3, I = p.indices === undefined ? Array.from({ length: n }, (_, q) => q) : numbers(src, p.indices), first = pos.length / 3, sk = json.nodes[i].skin === undefined ? null : json.skins[json.nodes[i].skin];
            const at = (m, x, y, z, w, o) => { for (let r = 0; r < 3; r++) o[r] += w * (m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]); }; let flip = false;
            if (sk && p.attributes.JOINTS_0 !== undefined) { const ib = sk.inverseBindMatrices === undefined ? null : numbers(src, sk.inverseBindMatrices), M = sk.joints.map((j, q) => mulM(world[j] || ID, ib ? [...ib.slice(16 * q, 16 * q + 16)] : ID)), J = numbers(src, p.attributes.JOINTS_0), W = numbers(src, p.attributes.WEIGHTS_0); for (let v = 0; v < n; v++) { const o = [0, 0, 0]; for (let q = 0; q < 4; q++) if (W[4 * v + q]) at(M[Math.round(J[4 * v + q] * (json.accessors[p.attributes.JOINTS_0].normalized ? 255 : 1))], P[3 * v], P[3 * v + 1], P[3 * v + 2], W[4 * v + q], o); pos.push(...o); } }
            else { const m = world[i]; flip = dot(cross(m.slice(0, 3), m.slice(4, 7)), m.slice(8, 11)) < 0; for (let v = 0; v < n; v++) { const o = [0, 0, 0]; at(m, P[3 * v], P[3 * v + 1], P[3 * v + 2], 1, o); pos.push(...o); } }
            const from = tri.length / 3; for (let t = 0; t + 2 < I.length; t += 3) flip ? tri.push(first + I[t], first + I[t + 2], first + I[t + 1]) : tri.push(first + I[t], first + I[t + 1], first + I[t + 2]);
            parts.push({ mesh: json.nodes[i].mesh, prim: k, p, mat, first, count: n, from, to: tri.length / 3, flip }); if (tri.length / 3 > MAX_TRIS) return { ok: false, why: "it has more than " + MAX_TRIS.toLocaleString("en-US") + " triangles; make a lighter copy first" };
        }
        if (!tri.length) return { ok: false, why: "it has no triangles to paint" }; if (pos.some((v) => !Number.isFinite(v))) return { ok: false, why: "some of its points are not numbers" };
        const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const v of tri) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], pos[3 * v + a]); hi[a] = Math.max(hi[a], pos[3 * v + a]); }
        const size = Math.max(...sub(hi, lo)); if (!(size > 0)) return { ok: false, why: "it has no size" };
        const seen = new Map(), node = new Int32Array(pos.length / 3), at = []; for (let v = 0; v < node.length; v++) { const key = [0, 1, 2].map((a) => Math.round((pos[3 * v + a] - lo[a]) / size * 2e5)).join(","); let q = seen.get(key); if (q === undefined) seen.set(key, q = at.length), at.push([pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]]); node[v] = q; }
        // some files are wound inside out, piece by piece; which way a closed piece faces is the sign of its volume
        const up = at.map((_, i) => i), find = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let t = 0; t < tri.length; t += 3) for (const k of [1, 2]) up[find(node[tri[t + k]])] = find(node[tri[t]]);
        const vol = new Map(), turned = (t) => vol.get(find(node[tri[t]])) < 0; for (let t = 0; t < tri.length; t += 3) { const r = find(node[tri[t]]), [a, b, c] = [0, 1, 2].map((k) => sub(at[node[tri[t + k]]], at[r])); vol.set(r, (vol.get(r) || 0) + dot(a, cross(b, c))); }
        const face = new Float64Array(tri.length), nrm = new Float64Array(3 * at.length); for (let t = 0; t < tri.length; t += 3) { const q = [0, 1, 2].map((k) => node[tri[t + k]]), n = cross(sub(at[q[1]], at[q[0]]), sub(at[q[2]], at[q[0]])).map((x) => (turned(t) ? -x : x)), l = Math.hypot(...n) || 1; for (let a = 0; a < 3; a++) { face[t + a] = n[a] / l; for (const v of q) nrm[3 * v + a] += n[a]; } }
        for (let v = 0; v < nrm.length; v += 3) { const l = Math.hypot(nrm[v], nrm[v + 1], nrm[v + 2]) || 1; for (let a = 0; a < 3; a++) nrm[v + a] /= l; }
        const insideOut = [...vol.values()].filter((v) => v < -1e-9 * size ** 3).length;
        return { ok: true, insideOut, src, parts, pos, tri, face, nrm, node, at, lo, hi, size };
    } catch (e) { return { ok: false, why: (e && e.message) || String(e) }; }
}

/** Every pixel centre of a w x h picture inside a triangle, with its three shares. Points are in pixels. */
export function fill(ax, ay, bx, by, cx, cy, w, h, each) {
    const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(d) < 1e-9) return; const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5 - cx, py = y + 0.5 - cy, u = ((by - cy) * px + (cx - bx) * py) / d, v = ((cy - ay) * px + (ax - cx) * py) / d; if (u >= -1e-7 && v >= -1e-7 && u + v <= 1 + 1e-7) each(y * w + x, u, v, 1 - u - v); }
}

/** A new layout: patches of neighbouring triangles that face much the same way, each laid flat and packed. { size, uv (six numbers a triangle, in pixels), chart } */
export function layOut(m, size = 2048, pad = 3) {
    const { tri, node, at, face } = m, T = tri.length / 3, edges = new Map(), next = Array.from({ length: T }, () => []), way = new Uint8Array(T);
    for (let t = 0; t < T; t++) { let b = 0; for (let a = 1; a < 3; a++) if (Math.abs(face[3 * t + a]) > Math.abs(face[3 * t + b]) + 1e-9) b = a; way[t] = 2 * b + (face[3 * t + b] < 0 ? 1 : 0); for (let k = 0; k < 3; k++) { const a = node[tri[3 * t + k]], c = node[tri[3 * t + (k + 1) % 3]], key = Math.min(a, c) * at.length + Math.max(a, c), l = edges.get(key); if (l) { for (const o of l) { next[t].push(o); next[o].push(t); } l.push(t); } else edges.set(key, [t]); } }
    for (let r = 0; r < 4; r++) for (let t = 0; t < T; t++) { const n = new Map(); for (const o of next[t]) n.set(way[o], (n.get(way[o]) || 0) + 1); for (const [k, c] of n) if (k !== way[t] && c >= 2 && c > next[t].length / 2 && (k % 2 ? -1 : 1) * face[3 * t + (k >> 1)] > 0.4) way[t] = k; }   // a lone triangle joins the patch round it, if it can be seen from there
    const chart = new Int32Array(T).fill(-1), charts = []; for (let s = 0; s < T; s++) { if (chart[s] >= 0) continue; const c = { way: way[s], tris: [s] }; chart[s] = charts.length; for (let i = 0; i < c.tris.length; i++) for (const o of next[c.tris[i]]) if (chart[o] < 0 && way[o] === c.way) { chart[o] = charts.length; c.tris.push(o); } charts.push(c); }
    const flat = (q, w) => { const p = at[q], a = w >> 1; return [p[(a + 1) % 3] * (w % 2 ? -1 : 1), p[(a + 2) % 3]]; };
    // laid flat, a patch that curls round (a tube's end, a skirt's inside) would lie on itself and share its paint: what does not fit starts a patch of its own
    { const sum = charts.reduce((s, c) => { const b = [Infinity, Infinity, -Infinity, -Infinity]; for (const t of c.tris) for (let k = 0; k < 3; k++) { const p = flat(node[tri[3 * t + k]], c.way); b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); } c.box = b; return s + (b[2] - b[0]) * (b[3] - b[1]); }, 0) || 1, g = Math.sqrt((0.7 * size * size) / sum);
      for (let i = 0; i < charts.length; i++) {
        const c = charts[i]; if (c.tris.length < 2) continue; const b = c.box, w = Math.ceil((b[2] - b[0]) * g) + 2, h = Math.ceil((b[3] - b[1]) * g) + 2, got = new Uint8Array(w * h), keep = [], left = [];
        for (const t of c.tris) { const p = [0, 1, 2].map((k) => flat(node[tri[3 * t + k]], c.way)).map(([x, y]) => [(x - b[0]) * g, (y - b[1]) * g]), mine = []; let clash = 0; fill(...p[0], ...p[1], ...p[2], w, h, (q, u, v, o) => { if (Math.min(u, v, o) < 0.01) return; if (got[q]) clash++; mine.push(q); }); if (clash > 1 && clash > 0.02 * mine.length) { left.push(t); continue; } for (const q of mine) got[q] = 1; keep.push(t); }
        if (!left.length) continue; c.tris = keep; const loose = new Set(left); for (const s of left) { if (!loose.has(s)) continue; loose.delete(s); const n = { way: c.way, tris: [s], box: b }; for (let j = 0; j < n.tris.length; j++) for (const o of next[n.tris[j]]) if (loose.delete(o)) n.tris.push(o); for (const t of n.tris) chart[t] = charts.length; charts.push(n); }
      } }
    for (const c of charts) { c.lo = [Infinity, Infinity]; c.hi = [-Infinity, -Infinity]; for (const t of c.tris) for (let k = 0; k < 3; k++) flat(node[tri[3 * t + k]], c.way).forEach((v, a) => { c.lo[a] = Math.min(c.lo[a], v); c.hi[a] = Math.max(c.hi[a], v); }); }
    const order = charts.map((_, i) => i).sort((a, b) => charts[b].hi[1] - charts[b].lo[1] - (charts[a].hi[1] - charts[a].lo[1])), area = charts.reduce((s, c) => s + (c.hi[0] - c.lo[0]) * (c.hi[1] - c.lo[1]), 0) || 1; let scale = Math.sqrt((0.98 * size * size) / area);
    for (;; scale *= 0.96) { let x = 0, y = 0, row = 0, fits = scale > 0; for (const i of order) { const c = charts[i], w = Math.ceil((c.hi[0] - c.lo[0]) * scale) + 1 + 2 * pad, h = Math.ceil((c.hi[1] - c.lo[1]) * scale) + 1 + 2 * pad; if (x + w > size) { x = 0; y += row; row = 0; } if (w > size || y + h > size) { fits = false; break; } c.x = x + pad; c.y = y + pad; x += w; row = Math.max(row, h); } if (fits) break; if (scale * m.size < 24) return { ok: false, why: "it is in too many small pieces to lay out" }; }
    const uv = new Float32Array(6 * T); for (let t = 0; t < T; t++) { const c = charts[chart[t]]; for (let k = 0; k < 3; k++) { const p = flat(node[tri[3 * t + k]], c.way); uv[6 * t + 2 * k] = c.x + 0.5 + (p[0] - c.lo[0]) * scale; uv[6 * t + 2 * k + 1] = c.y + 0.5 + (p[1] - c.lo[1]) * scale; } }
    return { ok: true, size, uv, chart, charts: charts.length, pad, scale };
}

/** The four cameras round a model that faces `facing` ("+z", "-z", "+x", "-x"): each looks along -toward, its picture's right is `right`. */
export function camerasFor(m, facing = "+z") {
    const s = facing[0] === "-" ? -1 : 1, f = facing[1] === "x" ? [s, 0, 0] : [0, 0, s], l = [f[2], 0, -f[0]], neg = (v) => v.map((x) => -x);   // l is the model's own left
    return [f, l, neg(f), neg(l)].map((toward) => ({ toward, right: [toward[2], 0, -toward[0]] }));
}
/** The sheet: { width, height, rgb, depth (0 far to 255 near, what a depth-guided generator reads), z, cameras, cell }. image(i) gives a decoded picture of the file, or null. */
export function drawSheet(m, { facing = "+z", cell = SHEET.cell, image = () => null, back = SHEET.back } = {}) {
    const W = 2 * cell, rgb = new Uint8ClampedArray(4 * W * W), z = new Float32Array(W * W).fill(-Infinity), who = new Int32Array(W * W).fill(-1), share = new Float32Array(2 * W * W), mid = m.lo.map((v, a) => (v + m.hi[a]) / 2), k = (SHEET.fill * cell) / m.size, cameras = camerasFor(m, facing).map((c, i) => ({ ...c, ox: (i % 2) * cell, oy: (i >> 1) * cell }));
    for (const c of cameras) { c.to = (p) => { const d = sub(p, mid); return [cell / 2 + dot(d, c.right) * k, cell / 2 - d[1] * k, dot(d, c.toward)]; };
        const P = m.at.map(c.to); for (let t = 0; t < m.tri.length; t += 3) { const [a, b, e] = [P[m.node[m.tri[t]]], P[m.node[m.tri[t + 1]]], P[m.node[m.tri[t + 2]]]]; fill(a[0], a[1], b[0], b[1], e[0], e[1], cell, cell, (i, u, v, w) => { const d = u * a[2] + v * b[2] + w * e[2], q = (c.oy + Math.floor(i / cell)) * W + c.ox + (i % cell); if (d > z[q]) { z[q] = d; who[q] = t; share[2 * q] = u; share[2 * q + 1] = v; } }); } }
    // what is painted over: the model as it looks now, lit from the camera
    const skin = m.parts.map((p) => { const b = p.mat?.pbrMetallicRoughness || {}, tex = m.src.json.textures?.[b.baseColorTexture?.index], set = p.p.attributes["TEXCOORD_" + (b.baseColorTexture?.texCoord || 0)], pic = tex && set !== undefined ? image(tex.source) : null, col = p.p.attributes.COLOR_0, f = (b.baseColorFactor || [0.8, 0.8, 0.8]).slice(0, 3); return { f, pic, uv: pic && numbers(m.src, set), col: col === undefined ? null : numbers(m.src, col), cn: col === undefined ? 0 : m.src.json.accessors[col].type === "VEC4" ? 4 : 3 }; });
    const partOf = new Int32Array(m.tri.length / 3); m.parts.forEach((p, i) => partOf.fill(i, p.from, p.to)); const depth = new Uint8ClampedArray(4 * W * W);
    for (let q = 0; q < W * W; q++) {
        const c = cameras[(Math.floor(q / W) >= cell ? 2 : 0) + (q % W >= cell ? 1 : 0)]; rgb[4 * q + 3] = depth[4 * q + 3] = 255; const t = who[q]; if (t < 0) { for (let a = 0; a < 3; a++) rgb[4 * q + a] = back[a]; continue; }
        const u = share[2 * q], v = share[2 * q + 1], w = 1 - u - v, V = [m.tri[t], m.tri[t + 1], m.tri[t + 2]], N = [0, 1, 2].map((a) => u * m.nrm[3 * m.node[V[0]] + a] + v * m.nrm[3 * m.node[V[1]] + a] + w * m.nrm[3 * m.node[V[2]] + a]), light = 0.5 + 0.5 * Math.min(1, Math.abs(dot(N, c.toward)) / (Math.hypot(...N) || 1));
        const p = partOf[t / 3], s = skin[p], o = m.parts[p].first, mix = (arr, n, a) => u * arr[n * (V[0] - o) + a] + v * arr[n * (V[1] - o) + a] + w * arr[n * (V[2] - o) + a]; let col = s.f.map((x, a) => srgb(Math.min(1, x * (s.col ? mix(s.col, s.cn, a) : 1))));
        if (s.pic) { const g = (x, n) => Math.min(n - 1, Math.floor((x - Math.floor(x)) * n)), i = 4 * (g(mix(s.uv, 2, 1), s.pic.height) * s.pic.width + g(mix(s.uv, 2, 0), s.pic.width)); col = col.map((x, a) => (x * s.pic.data[i + a]) / 255); }
        for (let a = 0; a < 3; a++) { rgb[4 * q + a] = 255 * col[a] * light; depth[4 * q + a] = 40 + 215 * Math.max(0, Math.min(1, z[q] / m.size + 0.5)); }
    }
    return { width: W, height: W, rgb, depth, z, cameras, cell };
}

/** The layout's picture, from a repainted sheet of the same size. { size, rgba, seen: the share of the surface some side saw } */
export function paintFrom(m, lay, sheet, painted) {
    const { size, uv } = lay, S = size * size, sum = new Float32Array(4 * S), owner = new Int32Array(S).fill(-1), bary = new Float32Array(2 * S), { cell, z } = sheet, W = sheet.width, px = m.size / (SHEET.fill * cell); let seen = 0, all = 0;
    // which points of the drawing are well inside something, not at an edge where the repainted picture may have moved
    const inside = new Uint8Array(W * W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const q = y * W + x, d = z[q]; if (d === -Infinity) continue; let good = 1; for (let j = -2; j <= 2 && good; j++) for (let i = -2; i <= 2; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= W || z[Y * W + X] - d > 0.04 * m.size || z[Y * W + X] === -Infinity) { good = 0; break; } } inside[q] = good; }
    for (let t = 0; t < m.tri.length; t += 3) {
        const P = [0, 1, 2].map((k) => m.at[m.node[m.tri[t + k]]]), n = [m.face[t], m.face[t + 1], m.face[t + 2]], N = [0, 1, 2].map((k) => 3 * m.node[m.tri[t + k]]), u6 = 2 * t;
        const views = sheet.cameras.map((c) => ({ c, f: dot(n, c.toward), A: P.map(c.to) })).filter((v) => v.f > 0.1);
        fill(uv[u6], uv[u6 + 1], uv[u6 + 2], uv[u6 + 3], uv[u6 + 4], uv[u6 + 5], size, size, (i, u, v, w) => {
            if (owner[i] < 0) all++; owner[i] = t; bary[2 * i] = u; bary[2 * i + 1] = v; let r = 0, g = 0, b = 0, total = 0;
            for (const { c, f, A } of views) {
                const x = u * A[0][0] + v * A[1][0] + w * A[2][0], y = u * A[0][1] + v * A[1][1] + w * A[2][1], d = u * A[0][2] + v * A[1][2] + w * A[2][2], X = Math.floor(x), Y = Math.floor(y); if (X < 0 || Y < 0 || X >= cell || Y >= cell) continue;
                const q = (c.oy + Y) * W + c.ox + X; if (z[q] - d > 0.004 * m.size + (px * Math.sqrt(1 - f * f)) / f) continue;   // something is in front of it
                const s = Math.max(0.02, dot(c.toward, [0, 1, 2].map((a) => u * m.nrm[N[0] + a] + v * m.nrm[N[1] + a] + w * m.nrm[N[2] + a]))), k = Math.pow(Math.min(1, Math.min(f, s + 0.3)), 4) * (inside[q] ? 1 : 0.004);
                const fx = Math.max(0, Math.min(cell - 1.001, x - 0.5)), fy = Math.max(0, Math.min(cell - 1.001, y - 0.5)), x0 = Math.floor(fx), y0 = Math.floor(fy), ax = fx - x0, ay = fy - y0, o = 4 * ((c.oy + y0) * W + c.ox + x0), D = painted, mix = (a) => (1 - ay) * ((1 - ax) * D[o + a] + ax * D[o + 4 + a]) + ay * ((1 - ax) * D[o + 4 * W + a] + ax * D[o + 4 * W + 4 + a]);
                r += k * mix(0); g += k * mix(1); b += k * mix(2); total += k;
            }
            if (total > 0) seen++; sum[4 * i] = r; sum[4 * i + 1] = g; sum[4 * i + 2] = b; sum[4 * i + 3] = total;
        });
    }
    // what no side sees: spread over the surface from what is painted
    const K = m.at.length, col = new Float64Array(4 * K), next = Array.from({ length: K }, () => []); for (let t = 0; t < m.tri.length; t += 3) for (let k = 0; k < 3; k++) { const a = m.node[m.tri[t + k]], b = m.node[m.tri[t + (k + 1) % 3]]; next[a].push(b); next[b].push(a); }
    for (let i = 0; i < S; i++) if (owner[i] >= 0 && sum[4 * i + 3] > 0.01) { const u = bary[2 * i], v = bary[2 * i + 1]; [u, v, 1 - u - v].forEach((s, k) => { const n = 4 * m.node[m.tri[owner[i] + k]], w = Math.max(0, s) ** 2 / sum[4 * i + 3] * Math.min(1, sum[4 * i + 3] * 8); for (let a = 0; a < 3; a++) col[n + a] += w * sum[4 * i + a]; col[n + 3] += w * sum[4 * i + 3]; }); }
    let front = []; for (let n = 0; n < K; n++) if (col[4 * n + 3] > 1e-6) { for (let a = 0; a < 3; a++) col[4 * n + a] /= col[4 * n + 3]; col[4 * n + 3] = 1; front.push(n); } const known = front.slice(), spread = () => { while (front.length) { const got = new Map(); for (const n of front) for (const o of next[n]) if (!col[4 * o + 3]) { const g = got.get(o) || [0, 0, 0, 0]; for (let a = 0; a < 3; a++) g[a] += col[4 * n + a]; g[3]++; got.set(o, g); } front = []; for (const [o, g] of got) { for (let a = 0; a < 3; a++) col[4 * o + a] = g[a] / g[3]; col[4 * o + 3] = 1; front.push(o); } } };
    spread(); const step = Math.max(1, Math.floor(known.length / 3000)), some = known.filter((_, i) => i % step === 0);   // a piece no side sees at all takes the nearest colour there is
    for (let n = 0; n < K && some.length; n++) if (!col[4 * n + 3]) { let best = some[0], d = Infinity; for (const o of some) { const e = Math.hypot(...sub(m.at[n], m.at[o])); if (e < d) { d = e; best = o; } } for (let a = 0; a < 3; a++) col[4 * n + a] = col[4 * best + a]; col[4 * n + 3] = 1; front = [n]; spread(); }
    const rgba = new Uint8ClampedArray(4 * S), have = new Uint8Array(S), LOW = 0.004; for (let i = 0; i < S; i++) { rgba[4 * i + 3] = 255; if (owner[i] < 0) continue; have[i] = 1; const u = bary[2 * i], v = bary[2 * i + 1], c = [0, 1, 2].map((k) => 4 * m.node[m.tri[owner[i] + k]]); for (let a = 0; a < 3; a++) rgba[4 * i + a] = (sum[4 * i + a] + LOW * (u * col[c[0] + a] + v * col[c[1] + a] + (1 - u - v) * col[c[2] + a])) / (sum[4 * i + 3] + LOW); }
    let edge = []; for (let i = 0; i < S; i++) if (have[i]) edge.push(i); for (let r = 0; r < lay.pad + 1; r++) { const more = new Map(); for (const i of edge) { const x = i % size; for (const j of [x ? i - 1 : -1, x < size - 1 ? i + 1 : -1, i - size, i + size]) if (j >= 0 && j < S && !have[j]) { const g = more.get(j) || [0, 0, 0, 0]; for (let a = 0; a < 3; a++) g[a] += rgba[4 * i + a]; g[3]++; more.set(j, g); } } edge = []; for (const [j, g] of more) { for (let a = 0; a < 3; a++) rgba[4 * j + a] = g[a] / g[3]; have[j] = 1; edge.push(j); } }   // a margin, so nothing dark shows at a seam
    return { size, rgba, seen: all ? seen / all : 0 };
}

/** The model's file with the new layout and its picture (an encoded PNG or JPEG). */
export function writeModel(m, lay, png, mime = "image/png", { metal = 0, rough = 0.9 } = {}) {
    const old = m.src.json, json = JSON.parse(JSON.stringify(old)), chunks = []; let at = 0; json.bufferViews = []; json.accessors = [];
    const put = (b, extra = {}) => { const pad = (4 - (at % 4)) % 4; if (pad) { chunks.push(new Uint8Array(pad)); at += pad; } chunks.push(b); json.bufferViews.push({ buffer: 0, byteOffset: at, byteLength: b.length, ...extra }); at += b.length; return json.bufferViews.length - 1; };
    const width = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, parts = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 }, kept = new Map();
    /** An accessor of the old file, whole or picked by point, tightly packed. */
    const carry = (i, pick = null) => { if (!pick && kept.has(i)) return kept.get(i); const a = old.accessors[i], w = width[a.componentType] * parts[a.type]; if (a.sparse) throw new Error("it uses sparse data, which this cannot read"); const n = pick ? pick.length : a.count, step = pick && w % 4 ? w + 4 - (w % 4) : w, out = new Uint8Array(n * step); if (a.bufferView !== undefined) { const b = old.bufferViews[a.bufferView], s = b.byteStride || w, from = (b.byteOffset || 0) + (a.byteOffset || 0); for (let k = 0; k < n; k++) out.set(m.src.bin.subarray(from + (pick ? pick[k] : k) * s, from + (pick ? pick[k] : k) * s + w), k * step); }
        const c = { ...a, count: n, bufferView: put(out, step !== w ? { byteStride: step } : {}) }; delete c.byteOffset; json.accessors.push(c); if (!pick) kept.set(i, json.accessors.length - 1); return json.accessors.length - 1; };
    const make = (arr, type, componentType) => { json.accessors.push({ bufferView: put(new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength)), componentType, count: arr.length / parts[type], type }); return json.accessors.length - 1; };
    const mine = new Map(m.parts.map((p) => [p.mesh + ":" + p.prim, p])), mats = json.materials || (json.materials = []); let rest = false;
    const paint = (double) => { const have = mats.findIndex((x) => x.name === "painted" + (double ? " both sides" : "")); if (have >= 0 && have >= (old.materials || []).length) return have; mats.push({ name: "painted" + (double ? " both sides" : ""), ...(double ? { doubleSided: true } : {}), pbrMetallicRoughness: { baseColorTexture: { index: -1 }, metallicFactor: metal, roughnessFactor: rough } }); return mats.length - 1; };
    old.meshes.forEach((mesh, mi) => mesh.primitives.forEach((p, pi) => {
        const q = json.meshes[mi].primitives[pi], part = mine.get(mi + ":" + pi);
        if (!part) { for (const k in p.attributes) q.attributes[k] = carry(p.attributes[k]); if (p.indices !== undefined) q.indices = carry(p.indices); if (p.targets) q.targets = p.targets.map((t) => Object.fromEntries(Object.entries(t).map(([k, i]) => [k, carry(i)]))); if (/"index"/.test(JSON.stringify(mats[p.material] || {}))) rest = true; return; }
        const ids = new Map(), pick = [], uv = [], idx = new Uint32Array(3 * (part.to - part.from)); for (let t = part.from; t < part.to; t++) for (let k = 0; k < 3; k++) { const v = m.tri[3 * t + k] - part.first, key = v + ":" + lay.chart[t]; let n = ids.get(key); if (n === undefined) { ids.set(key, n = pick.length); pick.push(v); uv.push(lay.uv[6 * t + 2 * k] / lay.size, lay.uv[6 * t + 2 * k + 1] / lay.size); } idx[3 * (t - part.from) + (part.flip && k ? 3 - k : k)] = n; }   // a mirrored part keeps the winding it came with
        q.attributes = {}; for (const k in p.attributes) if (!/^(TEXCOORD_|COLOR_|TANGENT)/.test(k)) q.attributes[k] = carry(p.attributes[k], pick); q.attributes.TEXCOORD_0 = make(Float32Array.from(uv), "VEC2", 5126); q.indices = make(idx, "SCALAR", 5125);
        if (p.targets) q.targets = p.targets.map((t) => Object.fromEntries(Object.entries(t).filter(([k]) => /^(POSITION|NORMAL)$/.test(k)).map(([k, i]) => [k, carry(i, pick)]))); q.material = paint(!!part.mat?.doubleSided); delete q.extensions;
    }));
    for (const s of json.skins || []) if (s.inverseBindMatrices !== undefined) s.inverseBindMatrices = carry(s.inverseBindMatrices); for (const a of json.animations || []) for (const s of a.samplers) { s.input = carry(s.input); s.output = carry(s.output); }
    if (!rest) { json.images = []; json.textures = []; delete json.samplers; const used = new Set(json.meshes.flatMap((x) => x.primitives.map((p) => p.material)).filter((x) => x !== undefined)), to = new Map(); json.materials = mats.filter((_, i) => used.has(i) && to.set(i, to.size)); for (const x of json.meshes) for (const p of x.primitives) if (p.material !== undefined) p.material = to.get(p.material); }   // nothing else uses the old pictures
    else for (const i of json.images || []) if (i.bufferView !== undefined) { const b = old.bufferViews[i.bufferView]; i.bufferView = put(m.src.bin.slice(b.byteOffset || 0, (b.byteOffset || 0) + b.byteLength)); }
    (json.images ||= []).push({ name: "painted", mimeType: mime, bufferView: put(png) }); (json.textures ||= []).push({ source: json.images.length - 1 }); for (const x of json.materials) if (x.pbrMetallicRoughness?.baseColorTexture?.index === -1) x.pbrMetallicRoughness.baseColorTexture.index = json.textures.length - 1;
    for (const k of ["extensionsUsed", "extensionsRequired"]) if (json[k]) { const text = JSON.stringify({ ...json, extensionsUsed: 0, extensionsRequired: 0 }); json[k] = json[k].filter((e) => text.includes('"' + e + '"')); if (!json[k].length) delete json[k]; }
    json.buffers = [{ byteLength: at }]; const bin = new Uint8Array(at); let o = 0; for (const c of chunks) { bin.set(c, o); o += c.length; } return closeGlb(json, bin);
}
