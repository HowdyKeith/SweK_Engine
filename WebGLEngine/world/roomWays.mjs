// WebGLEngine/world/roomWays.mjs -- 2026-12-28 -- THE WAY ROUND YOUR HOUSE, for two flies who look for each other in it: through the door, round the sofa. Keith: "Do all six" (3: your whole house as a Quake level).
//
// The level of a house (world/roomLevel.mjs) says over which of its cells a player may stand on the floor. From where one is to where the other is there is a shortest way over those, and what is told is the farthest place on it that lies straight ahead.
//   walkOf(...)               the floor to walk on, from the grid a player's body fits in: { nx, ny, unit, open }
//   wayTo(walk, from, to)     { p: [x, y], far: how long that stretch is, all: the whole way } in the game's units, or null when there is none
// It is a rule given to them, not their eyes' or their brains': as a player goes by what he hears and knows his own house. Pure. Gate: tools/ship/quakeRoom-selfcheck.mjs.
"use strict";
/** G: bodyGrid() of world/quakeBsp.mjs; best: which of its places are reached; low: how far over the floor, in HIGH, still is the floor. */
export function walkOf(G, best, nx, ny, unit, low = 2) { const open = new Uint8Array(nx * ny); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) for (let k = 0; k <= low; k++) if (best[x + 1 + G.X * (y + 1 + G.Y * (G.per + 3 + k))]) { open[x + nx * y] = 1; break; } return { nx, ny, unit, open }; }
const cellOf = (w, p) => [Math.floor(p[0] / w.unit + w.nx / 2), Math.floor(p[1] / w.unit + w.ny / 2)], placeOf = (w, x, y) => [w.unit * (x + 0.5 - w.nx / 2), w.unit * (y + 0.5 - w.ny / 2)];
/** The open cell nearest to that one, no farther than so many, or -1. */
function nearest(w, [x, y], most = 14) { let best = -1, d = Infinity; for (let b = Math.max(0, y - most); b <= Math.min(w.ny - 1, y + most); b++) for (let a = Math.max(0, x - most); a <= Math.min(w.nx - 1, x + most); a++) if (w.open[a + w.nx * b]) { const e = (a - x) ** 2 + (b - y) ** 2; if (e < d) { d = e; best = a + w.nx * b; } } return best; }
/** Whether one walks straight from the middle of one cell to that of another. */
function straight(w, a, b) { const x0 = a % w.nx, y0 = Math.floor(a / w.nx), x1 = b % w.nx, y1 = Math.floor(b / w.nx), n = 2 * Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 1; i < n; i++) if (!w.open[Math.round(x0 + (x1 - x0) * i / n) + w.nx * Math.round(y0 + (y1 - y0) * i / n)]) return false; return true; }
export function wayTo(w, from, to) {
    const a = nearest(w, cellOf(w, from)), b = nearest(w, cellOf(w, to)); if (a < 0 || b < 0) return null; const { nx, ny, open } = w, back = new Int32Array(nx * ny).fill(-1), q = [b]; back[b] = b;   // from the end to here, so that each cell knows the next
    for (let i = 0; i < q.length && back[a] < 0; i++) { const c = q[i], x = c % nx, y = Math.floor(c / nx), can = (dx, dy) => x + dx >= 0 && y + dy >= 0 && x + dx < nx && y + dy < ny && open[c + dx + nx * dy]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const d = c + dx + nx * dy; if (can(dx, dy) && back[d] < 0 && (!dx || !dy || (can(dx, 0) && can(0, dy)))) { back[d] = c; q.push(d); } } }
    if (back[a] < 0) return null; const path = [a]; while (path.at(-1) !== b) path.push(back[path.at(-1)]); let k = path.length - 1; while (k > 1 && !straight(w, a, path[k])) k--;
    const step = (i, j) => Math.hypot(i % nx - j % nx, Math.floor(i / nx) - Math.floor(j / nx)), c = path[k], p = placeOf(w, c % nx, Math.floor(c / nx)); return { p, far: Math.hypot(p[0] - from[0], p[1] - from[1]), all: w.unit * path.reduce((s, v, i) => s + (i ? step(v, path[i - 1]) : 0), 0) };
}
