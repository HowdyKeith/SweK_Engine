// WebGLEngine/render/flyRealThin.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealThin-selfcheck.mjs
//
// THE LIFELIKE FLY WITH FEWER TRIANGLES (registered first: docs/fly-real-light.md). thinIndex picks which of a mesh's own triangles' corners to run together until so many are left, by the squared distance to the planes that met there (Garland and Heckbert 1997). A corner only ever
// moves onto another corner that is there already, so a thinner fly is a shorter list of triangles over the SAME points: colours, bones and normals stay where they are, and the card needs one more list and nothing else.
// Pure: no I/O, no clock, no random source, no DOM. Runs in node and in a page.
"use strict";

/**
 * pos: 3 numbers a point; index: 3 points a triangle; want: how many triangles to leave; most: no corner is moved further than about this from the planes that met there, so there may be more left than wanted; nrm: 4 numbers a point (or none): where several points share a place, the one that faces most alike takes the corner.
 * Gives { index (Uint32Array), tris, worst (the largest distance, in pos's units, a corner's planes were left by) }.
 */
export function thinIndex(pos, index, want, { nrm = null, rim = 8, turn = 0.25, most = Infinity } = {}) {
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
    let worst = 0; while (left > want && hc.length) {
        const [c, u, v, s] = pop(); if (dead[u] || dead[v] || s !== stamp[u] + stamp[v]) continue;
        // no triangle may turn over or fold up
        let ok = true; for (const t of at[u]) { if (!alive[t]) continue; const g = tri.subarray(3 * t, 3 * t + 3); if (g[0] === v || g[1] === v || g[2] === v) continue; const a = face(...g), b = face(...Array.from(g, (x) => (x === u ? v : x))), la = Math.hypot(...a), lb = Math.hypot(...b); if (lb <= 1e-12 * (1 + la) || a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < turn * la * lb) { ok = false; break; } } if (!ok) continue;
        let area = 0; for (const t of at[u]) if (alive[t]) area += Math.hypot(...face(...tri.subarray(3 * t, 3 * t + 3))) / 2; const off = area > 0 ? Math.sqrt(c / area) : 0; if (off > most) continue; worst = Math.max(worst, off);
        for (const t of at[u]) { if (!alive[t]) continue; const g = tri.subarray(3 * t, 3 * t + 3); if (g[0] === v || g[1] === v || g[2] === v) { alive[t] = 0; left--; continue; }
            for (let k = 0; k < 3; k++) if (g[k] === u) { g[k] = v; const m = members[v]; let best = m[0]; if (nrm && m.length > 1) { const o = own[3 * t + k]; let top = -Infinity; for (const x of m) { const d = nrm[4 * x] * nrm[4 * o] + nrm[4 * x + 1] * nrm[4 * o + 1] + nrm[4 * x + 2] * nrm[4 * o + 2]; if (d > top) { top = d; best = x; } } } own[3 * t + k] = best; } at[v].push(t); }
        for (let k = 0; k < 10; k++) Q[10 * v + k] += Q[10 * u + k]; dead[u] = 1; stamp[v]++; at[u] = []; at[v] = at[v].filter((t) => alive[t]); const seen = new Set(); for (const t of at[v]) for (let k = 0; k < 3; k++) { const w = tri[3 * t + k]; if (w !== v && !seen.has(w)) { seen.add(w); offer(v, w); } }
    }
    const out = new Uint32Array(3 * left); let o = 0; for (let t = 0; t < T; t++) if (alive[t]) for (let k = 0; k < 3; k++) out[o++] = own[3 * t + k]; return { index: out, tris: left, worst };
}
