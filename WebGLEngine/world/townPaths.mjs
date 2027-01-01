// WebGLEngine/world/townPaths.mjs -- 2026-12-25 -- HOW SOMEBODY ON FOOT GETS FROM ONE PLACE TO ANOTHER IN AVATAR TOWN with nobody at the keys: round the houses, not through the trees, and across the
// car's street rather than along it.
//
// A board of squares of half a metre is laid over the town once; what stands in the way comes from world/townSight.mjs and world/avatarTown.mjs. The way over it is found with A* (Hart, Nilsson and
// Raphael, 1968) and then pulled straight. SPOTS are the places people walk to by themselves (ui/townShow.mjs): two stand there facing each other, or one looks at something.
// Pure. Gate: tools/ship/townTv-selfcheck.mjs.
"use strict";
import { inTheWay } from "./townSight.mjs"; import { move } from "./avatarTown.mjs"; import { ROUND, BEND } from "./townStreets.mjs"; import { onDeck, DECK, POND, onLot } from "./townPond.mjs"; import { SCREEN } from "./townScreen.mjs"; import { YARD } from "./labYard.mjs"; import { inHome } from "./townHome.mjs"; import { mindWall } from "./townMind.mjs"; import { vegasWall } from "./townVegas.mjs";

const CELL = 0.5, X0 = -34, Z0 = -34, W = 137, H = 184, BODY = 0.42, STREET = 5;   // squares from 34 m west to 34 m east, and from 34 m north to the end of the pier; how much longer a metre of the car's lane feels
const at = (i) => X0 + (i % W) * CELL, zt = (i) => Z0 + Math.floor(i / W) * CELL, cellOf = (x, z) => { const c = Math.round((x - X0) / CELL), r = Math.round((z - Z0) / CELL); return c < 0 || r < 0 || c >= W || r >= H ? -1 : r * W + c; };
/** In the car's lane, or on its kerb; the bends of the corners included. */
export const lane = (x, z) => { const a = Math.abs(x) - Math.abs(ROUND[0][0]) + BEND, b = Math.abs(z) - Math.abs(ROUND[0][1]) + BEND; return Math.abs(Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)) - BEND) < 1.6; };
/** Where nobody walks by themselves: in what stands there, in the pond's lot but for its deck, and in somebody's open room. */
export const shut = (x, z, r = BODY) => inTheWay(x, z, r) || mindWall(x, z, r + 0.14) || vegasWall(x, z, r + 0.14) /* round ones, a hand wider: whoever cuts the corner a little early would stop against them */ || (onLot(x, z) && !onDeck(x, z)) || inHome(x, z);
let board = null; const cost = () => { if (board) return board; board = new Float32Array(W * H); for (let i = 0; i < board.length; i++) { const x = at(i), z = zt(i); board[i] = shut(x, z) ? 0 : lane(x, z) ? STREET : 1; } return board; };
/** 2026-12-31 -- something was put in the town, or taken away: the board is laid again when it is next asked. */
export const relay = () => { board = null; };
/** The nearest square somebody can stand on; `taken` says which ones are too near to somebody who stands about. */
function free(x, z, taken = () => false) { const b = cost(), s = cellOf(x, z); if (s >= 0 && b[s] && !taken(s)) return s; let best = -1, far = 9; for (let r = -8; r <= 8; r++) for (let c = -8; c <= 8; c++) { const i = cellOf(x + c * CELL, z + r * CELL), d = Math.hypot(c, r) * CELL; if (i >= 0 && b[i] && d < far && !taken(i)) { far = d; best = i; } } return best; }
const NEXT = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
/** Whether one can go straight from a to b, and with as little street under foot as `most` metres. */
export function straight(a, b, most = Infinity, folk = []) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 0.25)), c = cost(); let street = 0; for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n, i = cellOf(x, z); if (i < 0 || !c[i] || shut(x, z, 0.36) || folk.some((p) => Math.hypot(x - p.x, z - p.z) < p.r)) return false; if (c[i] > 1) street += d / n; } return street <= most; }
/** Whether whoever stands at a gets to the middle of square i by the town's own steps: not from the bank onto the side of the deck, for one, nor through somebody. */
const steps = (a, i, folk) => { let p = { x: a.x, z: a.z }; const x = at(i), z = zt(i); for (let k = 0; k < 400; k++) { const d = Math.hypot(x - p.x, z - p.z), f = 0.02 / d; if (d < 0.05) return true; const q = move(p, (x - p.x) * f, (z - p.z) * f, folk); if (Math.hypot(q.x - p.x, q.z - p.z) < 0.004) return false; p = q; } return false; };
/** The way from a to b, { x, z } each: the corners to walk to, [[x, z], ...], ending at b or at the nearest place to it where one can stand. [] when there is none. people: who stands about and has to be walked round, a metre off or `r`. */
export function wayTo(a, b, people = []) {
    const folk = people.map((p) => ({ x: p.x, z: p.z, r: p.r || 1 })), here = (i) => folk.some((p) => Math.hypot(at(i) - p.x, zt(i) - p.z) < p.r), c = cost(), s = free(a.x, a.z, (i) => here(i) || !steps(a, i, folk)), g = free(b.x, b.z); if (s < 0 || g < 0) return []; const far = new Float32Array(W * H).fill(Infinity), from = new Int32Array(W * H).fill(-1), heap = [[0, s]], guess = (i) => Math.hypot(at(i) - at(g), zt(i) - zt(g)); far[s] = 0;
    const push = (e) => { let i = heap.push(e) - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const top = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; for (let i = 0;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    while (heap.length) { const [f, i] = pop(); if (i === g) break; if (f - guess(i) > far[i] + 1e-3) continue; const x = i % W, z = (i - x) / W; for (const [dx, dz, d] of NEXT) { const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const j = Z * W + X; if (!c[j] || (dx && dz && (!c[z * W + X] || !c[Z * W + x])) || (folk.length && here(j))) continue; const n = far[i] + d * CELL * 0.5 * (c[i] + c[j]); if (n < far[j] - 1e-4) { far[j] = n; from[j] = i; push([n + guess(j), j]); } } }
    if (far[g] === Infinity) return []; const way = []; for (let i = g; i >= 0; i = from[i]) way.unshift([at(i), zt(i)]); if (straight(way[way.length - 1], [b.x, b.z], Infinity, folk)) way.push([b.x, b.z]); const beside = !straight([a.x, a.z], way[0]) && Math.hypot(way[0][0] - a.x, way[0][1] - a.z) > 0.05; if (!beside) way[0] = [a.x, a.z];   // whoever leans on a wall steps off it first
    // pulled straight: from each corner to the farthest one that can be seen from it with no more street than the way itself had
    const on = [0]; for (let k = 1; k < way.length; k++) on.push(on[k - 1] + (c[cellOf(...way[k])] > 1 ? Math.hypot(way[k][0] - way[k - 1][0], way[k][1] - way[k - 1][1]) : 0)); const out = beside ? [way[0]] : []; for (let i = 0; i < way.length - 1;) { let j = Math.min(way.length - 1, i + 60); while (j > i + 1 && !straight(way[i], way[j], on[j] - on[i] + 0.6, folk)) j--; out.push(way[j]); i = j; } return out;
}
/** The nearest place to p, { x, z }, that is out of the car's way and that one can walk straight to, or null. */
export function kerb(p) { for (let r = 0.5; r <= 5; r += 0.5) for (let k = 0; k < 16; k++) { const x = p.x + r * Math.sin(k * Math.PI / 8), z = p.z + r * Math.cos(k * Math.PI / 8); if (!lane(x, z) && !shut(x, z, 0.5) && straight([p.x, p.z], [x, z])) return { x, z }; } return null; }
/** Where two meet: x, z between them, `turn` the way the first one looks, `back` what lies behind them for a camera, `by` what they are near. */
export const MEET = Object.freeze([
    { x: 1.2, z: 8.6, turn: Math.PI / 2, back: { x: 0, z: 0 }, by: "fountain" }, { x: -5.4, z: 8.2, turn: Math.PI / 2, back: { x: 0, z: 0 }, by: "fountain" }, { x: 5.9, z: 4.4, turn: 0.3, back: { x: 0, z: 0 }, by: "fountain" }, { x: -6.2, z: -3.2, turn: 0.2, back: { x: 0, z: 0 }, by: "fountain" },
    { x: SCREEN.x + 0.4, z: SCREEN.z - 5.8, turn: Math.PI / 2, back: { x: SCREEN.x, z: SCREEN.z }, by: "screen" }, { x: YARD.x + 0.4, z: YARD.z + 6.7, turn: Math.PI / 2, back: { x: YARD.x, z: YARD.z }, by: "lab" }, { x: DECK.x + 0.1, z: DECK.from - 0.3, turn: Math.PI / 2, back: { x: POND.x, z: POND.z }, by: "pond" }, { x: 4.4, z: 38.4, turn: Math.PI / 2, back: { x: 4, z: 60 }, by: "beach" },
].map(Object.freeze));
/** Where one stands and looks. */
export const LOOKS = Object.freeze([
    { x: 5.2, z: 6.2, to: { x: 0, z: 0 }, by: "fountain" }, { x: -6.6, z: 4.6, to: { x: 0, z: 0 }, by: "fountain" }, { x: 0.3, z: -6.4, to: { x: 0, z: 0 }, by: "fountain" }, { x: SCREEN.x - 1.4, z: SCREEN.z - 6.2, to: { x: SCREEN.x, z: SCREEN.z }, by: "screen" }, { x: YARD.x + 2.6, z: YARD.z + 6.9, to: { x: YARD.x, z: YARD.z }, by: "lab" }, { x: YARD.x - 2.4, z: YARD.z + 7.1, to: { x: YARD.x, z: YARD.z }, by: "lab" },
    { x: DECK.x, z: DECK.to - 0.7, to: { x: POND.x, z: POND.z + 3 }, by: "pond" }, { x: 9.4, z: 38.2, to: { x: 9.6, z: 46 }, by: "beach" }, { x: 0, z: 52, to: { x: 0, z: 90 }, by: "pier" }, { x: -20.6, z: 6.5, to: { x: -26, z: 6.5 }, by: "street" },
].map(Object.freeze));
