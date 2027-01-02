// WebGLEngine/render/flyRealThin.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealThin-selfcheck.mjs
//
// THE LIFELIKE FLY WITH FEWER TRIANGLES (registered first: docs/fly-real-light.md). thinIndex picks which of a mesh's own triangles' corners to run together until so many are left, by the squared distance to the planes that met there (Garland and Heckbert 1997). A corner only ever
// moves onto another corner that is there already, so a thinner fly is a shorter list of triangles over the SAME points: colours, bones and normals stay where they are, and the card needs one more list and nothing else.
// thinLists makes the two lists the moving fly is drawn from, packLists and unpackLists put them into a small file and out of it (a hand-run command beside the gate writes render/flyRealThin.bin; the model they are made from is vendor/flybody, see its PROVENANCE.txt), halfHairs leaves out every other ring of the grown hairs.
// Pure: no I/O, no clock, no random source, no DOM. Runs in node and in a page.
"use strict";

/**
 * pos: 3 numbers a point; index: 3 points a triangle; want: how many triangles to leave; most: no corner is moved further than about this from the planes that met there, so there may be more left than wanted (an average over those planes, by their size: single corners may be further off); near: and every corner of the mesh stays within this of the thinner surface, each one looked at; nrm: 4 numbers a point (or none): where several points share a place, the one that faces most alike takes the corner.
 * Gives { index (Uint32Array), tris, worst (the largest distance, in pos's units, a corner's planes were left by) }.
 */
export function thinIndex(pos, index, want, { nrm = null, rim = 8, turn = 0.25, most = Infinity, near = Infinity } = {}) {
    const n = pos.length / 3, T = index.length / 3, first = new Int32Array(n), places = new Map(), P = []; let V = 0;
    // points at one place are one corner
    for (let v = 0; v < n; v++) { const k = pos[3 * v] + "," + pos[3 * v + 1] + "," + pos[3 * v + 2]; let c = places.get(k); if (c === undefined) { c = V++; places.set(k, c); P.push(pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]); } first[v] = c; }
    const members = Array.from({ length: V }, () => []); for (let v = 0; v < n; v++) members[first[v]].push(v);
    const tri = new Int32Array(3 * T), own = Uint32Array.from(index), alive = new Uint8Array(T), at = Array.from({ length: V }, () => []), Q = new Float64Array(10 * V), dead = new Uint8Array(V), stamp = new Uint32Array(V); let left = 0;
    const face = (a, b, c) => { const ux = P[3 * b] - P[3 * a], uy = P[3 * b + 1] - P[3 * a + 1], uz = P[3 * b + 2] - P[3 * a + 2], vx = P[3 * c] - P[3 * a], vy = P[3 * c + 1] - P[3 * a + 1], vz = P[3 * c + 2] - P[3 * a + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
    const plane = (v, a, b, c, d, w) => { const o = 10 * v; Q[o] += w * a * a; Q[o + 1] += w * a * b; Q[o + 2] += w * a * c; Q[o + 3] += w * a * d; Q[o + 4] += w * b * b; Q[o + 5] += w * b * c; Q[o + 6] += w * b * d; Q[o + 7] += w * c * c; Q[o + 8] += w * c * d; Q[o + 9] += w * d * d; };
    const edges = new Map(); for (let t = 0; t < T; t++) {
        const [a, b, c] = [0, 1, 2].map((k) => first[index[3 * t + k]]); tri.set([a, b, c], 3 * t); if (a === b || b === c || a === c) continue; alive[t] = 1; left++; for (const v of [a, b, c]) at[v].push(t);
        const f = face(a, b, c), l = Math.hypot(...f); if (l > 0) { const [x, y, z] = f.map((q) => q / l), d = -(x * P[3 * a] + y * P[3 * a + 1] + z * P[3 * a + 2]); for (const v of [a, b, c]) plane(v, x, y, z, d, l / 2); }
        for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = p < q ? p * V + q : q * V + p; const e = edges.get(k); if (e) e.n++; else edges.set(k, { p, q, n: 1, t }); }
    }
    // an open rim keeps its line: a plane stands upright on it
    for (const e of edges.values()) if (e.n === 1) { const [a, b, c] = tri.subarray(3 * e.t, 3 * e.t + 3), f = face(a, b, c), d = [0, 1, 2].map((k) => P[3 * e.q + k] - P[3 * e.p + k]), m = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], l = Math.hypot(...m); if (!l) continue; const [x, y, z] = m.map((q) => q / l), h = -(x * P[3 * e.p] + y * P[3 * e.p + 1] + z * P[3 * e.p + 2]), w = rim * (d[0] ** 2 + d[1] ** 2 + d[2] ** 2); plane(e.p, x, y, z, h, w); plane(e.q, x, y, z, h, w); }
    // what it costs to run corner `u` into corner `v`
    const cost = (u, v) => { const x = P[3 * v], y = P[3 * v + 1], z = P[3 * v + 2], q = (i) => Q[10 * u + i] + Q[10 * v + i]; return Math.max(0, x * x * q(0) + 2 * x * y * q(1) + 2 * x * z * q(2) + 2 * x * q(3) + y * y * q(4) + 2 * y * z * q(5) + 2 * y * q(6) + z * z * q(7) + 2 * z * q(8) + q(9)); };
    let hc = [], hu = [], hv = [], hs = []; const swap = (i, j) => { for (const h of [hc, hu, hv, hs]) { const x = h[i]; h[i] = h[j]; h[j] = x; } };
    const push = (c, u, v) => { let i = hc.length; hc.push(c); hu.push(u); hv.push(v); hs.push(stamp[u] + stamp[v]); while (i) { const p = (i - 1) >> 1; if (hc[p] <= hc[i]) break; swap(i, p); i = p; } };
    const pop = () => { const r = [hc[0], hu[0], hv[0], hs[0]], e = hc.length - 1; swap(0, e); hc.pop(); hu.pop(); hv.pop(); hs.pop(); for (let i = 0; ;) { let m = i; const a = 2 * i + 1; if (a < e && hc[a] < hc[m]) m = a; if (a + 1 < e && hc[a + 1] < hc[m]) m = a + 1; if (m === i) return r; swap(i, m); i = m; } };
    const offer = (a, b) => { const x = cost(a, b), y = cost(b, a); if (x <= y) push(x, a, b); else push(y, b, a); }; for (const e of edges.values()) offer(e.p, e.q);
    // how far, squared, a point is from a triangle (the nearest of its inside, its edges and its corners)
    const away = (x, y, z, a, b, c) => {
        const ax = P[3 * a], ay = P[3 * a + 1], az = P[3 * a + 2], ux = P[3 * b] - ax, uy = P[3 * b + 1] - ay, uz = P[3 * b + 2] - az, vx = P[3 * c] - ax, vy = P[3 * c + 1] - ay, vz = P[3 * c + 2] - az, px = x - ax, py = y - ay, pz = z - az, d1 = ux * px + uy * py + uz * pz, d2 = vx * px + vy * py + vz * pz, uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, to = (s, t) => (px - s * ux - t * vx) ** 2 + (py - s * uy - t * vy) ** 2 + (pz - s * uz - t * vz) ** 2, D = uu * vv - uv * uv;
        if (D > 0) { const s = (vv * d1 - uv * d2) / D, t = (uu * d2 - uv * d1) / D; if (s >= 0 && t >= 0 && s + t <= 1) return to(s, t); }
        const on = (q) => (q > 0 ? (q < 1 ? q : 1) : 0), e = uu - 2 * uv + vv, k = on(e > 0 ? (uu - uv - d1 + d2) / e : 0); return Math.min(to(on(uu > 0 ? d1 / uu : 0), 0), to(0, on(vv > 0 ? d2 / vv : 0)), to(1 - k, k));
    };
    // with `near`, every corner keeps the corners that ran into it, and none of them, nor of its neighbours', may end further from the triangles there than that
    const kept = near < Infinity ? Array.from({ length: V }, (_, v) => [v]) : null, n2 = near * near, keeps = (u, v) => {
        const round = new Set([u]); for (const t of at[u]) if (alive[t]) for (let k = 0; k < 3; k++) round.add(tri[3 * t + k]);
        const fan = (w, out) => { for (const t of at[w]) { if (!alive[t]) continue; const g = [0, 1, 2].map((k) => (tri[3 * t + k] === u ? v : tri[3 * t + k])); if (g[0] !== g[1] && g[1] !== g[2] && g[2] !== g[0]) out.push(g); } return out; }, whole = fan(u, fan(v, []));
        for (const w of round) { const l = w === u || w === v ? whole : fan(w, []); for (const q of kept[w]) { let ok = false; for (const g of l) if (away(P[3 * q], P[3 * q + 1], P[3 * q + 2], ...g) <= n2) { ok = true; break; } if (!ok) return false; } } return true;
    };
    let worst = 0; while (left > want && hc.length) {
        const [c, u, v, s] = pop(); if (dead[u] || dead[v] || s !== stamp[u] + stamp[v]) continue;
        // no triangle may turn over or fold up
        let ok = true; for (const t of at[u]) { if (!alive[t]) continue; const g = tri.subarray(3 * t, 3 * t + 3); if (g[0] === v || g[1] === v || g[2] === v) continue; const a = face(...g), b = face(...Array.from(g, (x) => (x === u ? v : x))), la = Math.hypot(...a), lb = Math.hypot(...b); if (lb <= 1e-12 * (1 + la) || a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < turn * la * lb) { ok = false; break; } } if (!ok) continue;
        let area = 0; for (const t of at[u]) if (alive[t]) area += Math.hypot(...face(...tri.subarray(3 * t, 3 * t + 3))) / 2; const off = area > 0 ? Math.sqrt(c / area) : 0; if (off > most || (kept && !keeps(u, v))) continue; if (kept) { kept[v].push(...kept[u]); kept[u] = null; } worst = Math.max(worst, off);
        for (const t of at[u]) { if (!alive[t]) continue; const g = tri.subarray(3 * t, 3 * t + 3); if (g[0] === v || g[1] === v || g[2] === v) { alive[t] = 0; left--; continue; }
            for (let k = 0; k < 3; k++) if (g[k] === u) { g[k] = v; const m = members[v]; let best = m[0]; if (nrm && m.length > 1) { const o = own[3 * t + k]; let top = -Infinity; for (const x of m) { const d = nrm[4 * x] * nrm[4 * o] + nrm[4 * x + 1] * nrm[4 * o + 1] + nrm[4 * x + 2] * nrm[4 * o + 2]; if (d > top) { top = d; best = x; } } } own[3 * t + k] = best; } at[v].push(t); }
        for (let k = 0; k < 10; k++) Q[10 * v + k] += Q[10 * u + k]; dead[u] = 1; stamp[v]++; at[u] = []; at[v] = at[v].filter((t) => alive[t]); const seen = new Set(); for (const t of at[v]) for (let k = 0; k < 3; k++) { const w = tri[3 * t + k]; if (w !== v && !seen.has(w)) { seen.add(w); offer(v, w); } }
    }
    const out = new Uint32Array(3 * left); let o = 0; for (let t = 0; t < T; t++) if (alive[t]) for (let k = 0; k < 3; k++) out[o++] = own[3 * t + k]; return { index: out, tris: left, worst };
}

/** What the two lists are made with: how far a corner may go, mm (the model's unit), for the eye and for the lamps; the parts that stay whole for the eye; from which width of a picture's dot on, mm, the moving fly is drawn from them. */
export const THIN = Object.freeze({ near: 0.001, shade: 0.004, whole: "head_red", dot: 0.005 });
/**
 * meshes: the skin's parts, { name, verts, tris }, in the order buildSkin puts them; skin: buildSkin's { position, normal, index }. Gives { near, shade, whole: [first number, how many] in skin.index, worst: { near, shade } }: near leaves out the part that stays whole, which is a stretch of skin.index.
 */
export function thinLists(meshes, skin, q = THIN) {
    const out = { near: [], shade: [], whole: [0, 0], worst: { near: 0, shade: 0 } }; let v0 = 0, i0 = 0;
    for (const m of meshes) {
        const pos = skin.position.subarray(3 * v0, 3 * (v0 + m.verts)), nrm = skin.normal.subarray(4 * v0, 4 * (v0 + m.verts)), idx = skin.index.subarray(i0, i0 + 3 * m.tris).map((v) => v - v0);
        for (const k of ["near", "shade"]) { if (k === "near" && m.name === q.whole) { out.whole = [i0, 3 * m.tris]; continue; } const r = thinIndex(pos, idx, 0, { most: q[k], near: q[k], nrm }); for (const v of r.index) out[k].push(v + v0); out.worst[k] = Math.max(out.worst[k], r.worst); }
        v0 += m.verts; i0 += 3 * m.tris;
    }
    if (i0 !== skin.index.length) throw new Error(`thinLists: the parts have ${i0 / 3} triangles and the skin ${skin.index.length / 3}`); return { ...out, near: Uint32Array.from(out.near), shade: Uint32Array.from(out.shade) };
}
const MARK = 0x6e696874;   // "thin"
/** The file: seven numbers of four bytes (a mark, how many points and numbers the full skin has, where the whole part begins, how long it is, how long the two lists are), then each list's numbers as the step from the one before, in as few bytes as it needs. */
export function packLists({ near, shade, whole }, { n, index }) {
    const b = []; for (const l of [near, shade]) { let was = 0; for (const v of l) { const d = v - was; was = v; let z = d < 0 ? -2 * d - 1 : 2 * d; while (z > 127) { b.push((z & 127) | 128); z = Math.floor(z / 128); } b.push(z); } }
    const out = new Uint8Array(28 + b.length), h = new DataView(out.buffer); [MARK, n, index.length, ...whole, near.length, shade.length].forEach((x, i) => h.setUint32(4 * i, x, true)); out.set(b, 28); return out;
}
/** The file and the skin it was made for: { index (the skin's own list, then the eye's thin one with its whole part, then the lamps'), lists: { full, near, shade }, each [first number, how many] }. Throws where the file is not this skin's. */
export function unpackLists(buffer, { n, index }) {
    const h = new DataView(buffer), u = new Uint8Array(buffer), at = (i) => h.getUint32(4 * i, true); if (u.length < 28 || at(0) !== MARK) throw new Error("unpackLists: not a file of thin lists"); if (at(1) !== n || at(2) !== index.length) throw new Error(`unpackLists: made for a skin of ${at(1)} points and ${at(2)} numbers, not ${n} and ${index.length}`);
    const [from, long, a, b] = [3, 4, 5, 6].map(at), out = new Uint32Array(index.length + a + long + b); if (from + long > index.length) throw new Error("unpackLists: the whole part is not in the skin"); out.set(index); let i = 28, o = index.length;
    const read = (count) => { let was = 0; for (let k = 0; k < count; k++) { let z = 0, m = 1, x; do { x = u[i++]; if (x === undefined) throw new Error("unpackLists: the file ends too early"); z += (x & 127) * m; m *= 128; } while (x > 127); was += z % 2 ? -(z + 1) / 2 : z / 2; if (was < 0 || was >= n) throw new Error(`unpackLists: point ${was} of ${n}`); out[o++] = was; } };
    read(a); out.set(index.subarray(from, from + long), o); o += long; read(b); if (i !== u.length) throw new Error("unpackLists: the file goes on after the lists");
    return { index: out, lists: { full: [0, index.length], near: [index.length, a + long], shade: [index.length + a + long, b] } };
}
/** growBristles's hairs and the same with every other ring left out, one list after the other: { index, lists: { full, half } }. A hair keeps its foot and its tip. */
export function halfHairs({ n, tris, hairs, index }) {
    const per = n / hairs, sides = per - tris / hairs / 2, rings = per / sides, keep = Array.from({ length: rings }, (_, r) => r).filter((r) => r % 2 === 0 || r === rings - 1), more = new Uint32Array(hairs * (keep.length - 1) * sides * 6); let i = 0;
    for (let h = 0; h < hairs; h++) for (let k = 0; k + 1 < keep.length; k++) for (let q = 0; q < sides; q++) { const e = (q + 1) % sides, a = h * per + keep[k] * sides, b = h * per + keep[k + 1] * sides; more.set([a + q, b + q, b + e, a + q, b + e, a + e], i); i += 6; }
    const out = new Uint32Array(index.length + more.length); out.set(index); out.set(more, index.length); return { index: out, lists: { full: [0, index.length], half: [index.length, more.length] } };
}
/** How wide a dot of the picture is where the fly is, mm: the camera's distance, its height in degrees, the picture's height in dots. */
export const dotOf = (view, high) => (2 * Math.hypot(...view.eye.map((x, k) => x - view.at[k])) * Math.tan((view.fov * Math.PI) / 360)) / high;
