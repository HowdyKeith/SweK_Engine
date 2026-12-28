// WebGLEngine/tools/ship/roomLike.mjs -- 2026-12-28 -- a scanned room made up, for the gates of the levels made of one: quakeRoom-selfcheck.mjs and roomDoom-selfcheck.mjs.
"use strict";
import { atOf, seatOf, settled } from "../../world/roomJoin.mjs"; import { checkPlan, roomObj } from "../../world/roomCorners.mjs"; import { level as seated, parseObj } from "../../world/roomScan.mjs";
/** A room made up: 5.2 x 4.1 x 2.5 m seen from inside, bed, table with legs, wardrobe, a rug; skins only, with holes, rough by `noise` metres. */
export function roomLike(noise, seed = 1) {
  let s = seed; const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647), P = [], C = [], I = [];
  const quad = (o, a, b, col) => { const la = Math.hypot(...a), lb = Math.hypot(...b), n = Math.ceil(la / 0.05), m = Math.ceil(lb / 0.05), at = P.length / 3, nrm = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]].map((x) => x / la / lb); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const d = noise * (rand() - 0.5) * 2, p = [0, 1, 2].map((k) => o[k] + a[k] * i / n + b[k] * j / m + nrm[k] * d); P.push(...p); const c = col(i / n * la, j / m * lb), v = 0.95 + 0.1 * rand(); C.push(...c.map((x) => Math.min(1, x * v))); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (rand() < 0.03) continue; const p = at + j * (n + 1) + i; I.push(p, p + 1, p + n + 2, p, p + n + 2, p + n + 1); } };
  const box = (x, y, z, w, h, d, col) => { quad([x, y + h, z], [w, 0, 0], [0, 0, d], col); quad([x, y, z], [w, 0, 0], [0, h, 0], col); quad([x, y, z + d], [w, 0, 0], [0, h, 0], col); quad([x, y, z], [0, 0, d], [0, h, 0], col); quad([x + w, y, z], [0, 0, d], [0, h, 0], col); }, one = (...c) => () => c;
  quad([-2.6, 0, -2.05], [5.2, 0, 0], [0, 0, 4.1], (u, v) => ((Math.floor(v / 0.15) & 1) ? [0.55, 0.36, 0.2] : [0.62, 0.42, 0.25])); const wall = (u, v) => (v > 1 && v < 1.7 && u > 1.2 && u < 2.2 ? [0.2, 0.35, 0.7] : [0.88, 0.85, 0.76]);
  quad([-2.6, 0, -2.05], [5.2, 0, 0], [0, 2.5, 0], wall); quad([-2.6, 0, 2.05], [5.2, 0, 0], [0, 2.5, 0], wall); quad([-2.6, 0, -2.05], [0, 0, 4.1], [0, 2.5, 0], one(0.75, 0.82, 0.86)); quad([2.6, 0, -2.05], [0, 0, 4.1], [0, 2.5, 0], one(0.75, 0.82, 0.86));
  box(-2.5, 0, -1.9, 2.0, 0.5, 1.5, (u, v) => (u > 1.6 ? [0.95, 0.95, 0.95] : [0.7, 0.15, 0.18])); box(1.7, 0, -1.9, 0.8, 1.9, 1.2, one(0.35, 0.22, 0.12)); box(0.2, 0.68, 0.7, 1.4, 0.06, 0.8, one(0.8, 0.6, 0.3)); for (const [x, z] of [[0.2, 0.7], [1.5, 0.7], [0.2, 1.4], [1.5, 1.4]]) box(x, 0, z, 0.1, 0.7, 0.1, one(0.8, 0.6, 0.3));
  return { soup: { positions: Float32Array.from(P), indices: Uint32Array.from(I), colors: Float32Array.from(C) }, size: [5.2, 2.5, 4.1], at: { x: 0, z: 0, turn: 0 } };
}
/** Three rooms at two doors, as wide as asked: their plans, and the rooms as the town has them. */
const DOOR9 = (wall, from, wide = 0.9) => ({ wall, kind: "door", from, to: from + wide, low: 0, high: 2 });
export const ROOM9 = (w, h, openings) => checkPlan({ corners: [[0, 0], [w, 0], [w, h], [0, h]], height: 2.5, openings, things: [] });
export const PLANS = (wide) => [ROOM9(5, 4, [DOOR9(1, 1.5, wide), DOOR9(2, 2, wide)]), ROOM9(3, 3, [DOOR9(3, 1, wide)]), ROOM9(4, 3.5, [DOOR9(0, 1, wide)])];
export const houseOf = (plans) => settled(plans.map((plan, frame) => ({ plan, frame }))).map((q) => { const made = seated(parseObj(roomObj(q.plan)), { seat: seatOf(q.plan) }); return { size: made.size, at: atOf(q.move, made.seat), soup: { positions: made.positions, indices: made.indices, colors: made.colors } }; });
