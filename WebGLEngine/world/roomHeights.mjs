// WebGLEngine/world/roomHeights.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- HOW HIGH ONE STANDS IN A SCANNED ROOM, AND WHAT IS IN THE WAY THERE. The owner, of the next rounds: "lets do 1, 2, 3" (1: finish the inside of your home: upstairs).
//
// world/roomSolid.mjs's footprint knows one floor. Here each square of the floor keeps what is over it in slices of a hand's breadth, so that a scan with stairs in it can be climbed:
//   at(x, z, y)          the height one stands at, coming from y: the highest thing not more than a STEP over it, nor a DROP under it; null where the scan has nothing there
//   blocked(x, z, r, y)  whether something stands in the way of somebody r wide who stands at y. Two steps ahead of one on the stairs are no wall
// Lengths are the room's metres, its own floor at 0. Pure. Gate: tools/ship/townIndoors-selfcheck.mjs.
"use strict";
export const CELL = 0.08, SLICE = 0.1, UNDER = 1, MANY = 96, STEP = 0.3, DROP = 0.6, HEAD = 1.4, KNEE = 0.45, SAME = 0.07;
export function heightsOf({ positions: P, indices }, { cell = CELL } = {}) {
    const all = new Map(), key = (i, j) => (i + 32768) * 65536 + (j + 32768), mark = (x, y, z, n) => { const s = Math.floor((y + UNDER) / SLICE); if (!(s >= 0 && s < MANY)) return; const k = key(Math.floor(x / cell), Math.floor(z / cell)); let c = all.get(k); if (!c) all.set(k, c = { n: new Uint8Array(MANY), top: new Float32Array(MANY).fill(-9) }); c.n[s] = Math.min(9, c.n[s] + n); if (y > c.top[s]) c.top[s] = y; };
    if (indices) for (let t = 0; t + 2 < indices.length; t += 3) {
        const a = 3 * indices[t], b = 3 * indices[t + 1], c = 3 * indices[t + 2], long = Math.max(Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]), Math.hypot(P[b] - P[c], P[b + 1] - P[c + 1], P[b + 2] - P[c + 2]), Math.hypot(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2])), n = Math.min(256, Math.max(1, Math.ceil(long / cell)));
        for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v; mark(w * P[a] + u * P[b] + v * P[c], w * P[a + 1] + u * P[b + 1] + v * P[c + 1], w * P[a + 2] + u * P[b + 2] + v * P[c + 2], 2); }
    } else for (let i = 0; i < P.length; i += 3) mark(P[i], P[i + 1], P[i + 2], 1);
    const slice = (y) => Math.max(0, Math.min(MANY - 1, Math.floor((y + UNDER) / SLICE))), over = (c, lo, hi) => { let n = 0; for (let s = slice(lo); s <= slice(hi); s++) if (c.n[s] && c.top[s] > lo && c.top[s] - SLICE < hi && (n += c.n[s]) > 1) return true; return false; };   // two dots at least: scans have specks
    const find = (c, y) => { if (c) for (let s = slice(y + STEP); s >= slice(y - DROP); s--) if (c.n[s] && c.n[s] + (s ? c.n[s - 1] : 0) > 1 && c.top[s] <= y + STEP && c.top[s] >= y - DROP && !(c.n[s + 1] || c.n[s + 2])) return c.top[s]; return null; };   // where a thing goes on upwards there is no top to stand on: a wall is not climbed
    return {
        size: all.size, cell,
        at(x, z, y) { const i = Math.floor(x / cell), j = Math.floor(z / cell); let h = find(all.get(key(i, j)), y); if (h === null) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = find(all.get(key(i + a, j + b)), y); if (q !== null && (h === null || q > h)) h = q; } return h; },
        blocked(x, z, r, y) { for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++) for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) { const c = all.get(key(i, j)); if (!c) continue; const d = Math.hypot(x - Math.max(i * cell, Math.min(x, (i + 1) * cell)), z - Math.max(j * cell, Math.min(z, (j + 1) * cell))); if (d <= r && over(c, y + (d < 0.05 ? STEP : KNEE), y + HEAD)) return true; } return false; },
    };
}
