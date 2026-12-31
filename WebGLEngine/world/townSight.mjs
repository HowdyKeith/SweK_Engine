// WebGLEngine/world/townSight.mjs -- 2026-12-25 -- WHAT STANDS IN A CAMERA'S WAY IN AVATAR TOWN: houses, trees, lamps, the fountain, the boards and the big screen, as boxes with a top and a bottom.
//
// world/avatarTown.mjs knows where a walker may go, which needs only the ground. A camera that finds its own place (world/townDirector.mjs) has to know what it would look into, and over what it can see.
// The sizes are measured on Kenney's models (vendor/kenney-city), eight metres to a tile. Pure. Gate: tools/ship/townTv-selfcheck.mjs.
"use strict";
import { pieces, heightAt, blocked } from "./avatarTown.mjs"; import { HOME, HOME_WALLS } from "./townHome.mjs"; import { SCREEN, SCREEN_WALLS } from "./townScreen.mjs"; import { DOORS, PIER, SEA_LEVEL } from "./townPlaces.mjs"; import { OWN } from "./townOwnGate.mjs"; import { YARD } from "./labYard.mjs"; import { STATUE } from "./townFlyStand.mjs"; import { MIND } from "./townMind.mjs"; import { VEGAS } from "./townVegas.mjs"; import { onLot, inland, POND, WATER } from "./townPond.mjs"; import { BOARD } from "./townBoard.mjs";

const ROOF = { a: 7.7, b: 13.1, c: 14.1, d: 8.1, g: 4.5 };
// from the middle of a tile: where the crown is, half its width, its bottom and its top; and where the trunk stands
const TREES = { t: [[-1.09, 1.93, 1.15, 1.05, 4.05], [2.24, 1.82, 1, 1.05, 3.6], [-1.36, -1.07, 1.3, 1.05, 4.65], [1.84, -1.06, 1.4, 1.05, 5.1]], T: [[3.29, 2.76, 1.25, 2.1, 5.4], [-1.77, 2.55, 1.15, 1.05, 4.05], [-1.35, -0.95, 1.75, 2.6, 6.1], [1.55, -0.85, 1.75, 2.6, 6.1]] };
const box = (x, z, w, d, y0, y1, what) => Object.freeze({ x0: x - w, x1: x + w, z0: z - d, z1: z + d, y0, y1, what });
/** Everything, as boxes: { x0, x1, z0, z1, y0, y1, what }. */
export const SOLIDS = Object.freeze(pieces().flatMap((p) => {
    if (ROOF[p.tile]) return [box(p.x, p.z, 3.85, 3.85, 0, ROOF[p.tile], "house")]; if (TREES[p.tile]) return TREES[p.tile].flatMap(([x, z, r, low, top]) => [box(p.x + x, p.z + z, r, r, low, top, "tree"), box(p.x + x, p.z + z, 0.2, 0.2, 0, low, "trunk")]);
    if (p.tile === "F") return [box(p.x, p.z, 2.76, 2.76, 0, 2.2, "fountain"), box(p.x, p.z, 1.2, 1.2, 2.2, 4.3, "fountain")]; if (p.tile === "L" || p.tile === "=") return [-3.7, 3.7].map((o) => (p.tile === "L" ? box(p.x + o, p.z, 0.22, 0.22, 0, 4.4, "lamp") : box(p.x, p.z + o, 0.22, 0.22, 0, 4.4, "lamp"))); return [];
}).concat(HOME_WALLS.map((w, i) => Object.freeze({ ...w, y0: 0, y1: i ? 1.35 : HOME.tall + 0.5, what: "home" })), [box(SCREEN_WALLS[0].x, SCREEN_WALLS[0].z, 3.95, 0.3, 0.9, SCREEN.foot + SCREEN.high + 0.35, "screen"), box(SCREEN_WALLS[1].x, SCREEN_WALLS[1].z, 0.62, 0.2, 0, 1.6, "screen")],
    [box(STATUE.x, STATUE.z, STATUE.r, STATUE.r, 0, STATUE.high + 0.4, "fly"), box(STATUE.x, STATUE.z, 2.6, 2.6, STATUE.high + 0.4, 4.1, "fly")],   // 2026-12-27 -- the big fly on its pedestal
    [box(MIND.x, MIND.z, MIND.r, MIND.r, 0, MIND.high, "brain"), box(MIND.x, MIND.z, 2.3, 2.3, MIND.high, 3.2, "brain")],   // 2026-12-31 -- the GPU brain on its own
    [box(VEGAS.x, VEGAS.z, VEGAS.r, VEGAS.r, 0, VEGAS.high, "vegas")],   // 2026-12-31 -- and the pedestal for a model out of New Vegas
    [box(BOARD.x, BOARD.z, BOARD.wide / 2 + 0.14, 0.12, BOARD.foot - 0.1, BOARD.foot + BOARD.high + 0.6, "board")],   // 2026-12-30 -- the notice board
    [...DOORS, OWN /* 2026-12-30: also where it is not drawn, so that everybody walks the same ways */].map((d) => { const s = Math.abs(Math.sin(d.face)), c = Math.abs(Math.cos(d.face)); return box(d.x, d.z, 1.35 * c + 0.35 * s, 0.35 * c + 1.35 * s, 0, 3.5, "door"); }),
    [[5.75, -0.5], [-5.9, -0.5]].map(([x, z]) => box(YARD.x + x, YARD.z + z, 1.75, 0.95, 0.5, 3.2, "board")), [box(YARD.x, YARD.z + 4.72, 1.5, 0.6, 0, 1.45, "desk")]));

let all = SOLIDS; const more = new Map();
/** 2026-12-31 -- boxes that come and go, as SOLIDS has them: what the owner has put in the town, and the houses of their other SweKs. */
export function alsoBoxes(key, list) { if (list && list.length) more.set(key, list); else more.delete(key); all = more.size ? [...SOLIDS, ...[...more.values()].flat()] : SOLIDS; }
/** How far along the way from a to b (0 to 1) something stands in it, or 2 when nothing does. `skip` leaves out kinds of thing. */
export function hit(a, b, skip = "") {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; let best = 2;
    for (const s of all) {
        let t0 = 0, t1 = 1; if (skip && skip.includes(s.what)) continue; for (const [o, d, lo, hi] of [[a[0], dx, s.x0, s.x1], [a[2], dz, s.z0, s.z1], [a[1], dy, s.y0, s.y1]]) { if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) { t1 = -1; break; } continue; } let p = (lo - o) / d, q = (hi - o) / d; if (p > q) [p, q] = [q, p]; if (p > t0) t0 = p; if (q < t1) t1 = q; if (t0 > t1) break; }
        if (t0 <= t1 && t0 < best) best = t0;
    } return best;
}
/** Whether b can be seen from a; the last `shy` metres before b do not count, for what is looked at may itself be in there. */
export function clear(a, b, shy = 0.5, skip = "") { const far = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return hit(a, b, skip) > (far - shy) / Math.max(1e-6, far); }
/** What is under a camera: the ground, the deck, the water of the pond or the sea. */
export function floorAt(x, z) { if (onLot(x, z) && inland(POND, x, z) < 0) return WATER; if (z > PIER.from && Math.abs(x) > PIER.half) return Math.max(SEA_LEVEL + 0.7, heightAt(x, z)); return Math.abs(x) > 36 || Math.abs(z) > 36 && z < 0 ? 0.4 : heightAt(x, z); }
/** Whether a camera can be there: in nothing, and r metres from everything; above the ground, and at least 1.7 over the sea. */
export const room = (p, r = 0.35) => p[1] >= floorAt(p[0], p[2]) + 0.22 && !all.some((s) => p[0] > s.x0 - r && p[0] < s.x1 + r && p[2] > s.z0 - r && p[2] < s.z1 + r && p[1] > s.y0 - r && p[1] < s.y1 + r);
/** For a walker who finds the way alone: what world/avatarTown.mjs leaves out because nobody minds walking through it, trunks and lamp posts, and the lab's pad and desk. */
export const underfoot = SOLIDS.filter((s) => /trunk|lamp|desk|board|door/.test(s.what));
export const inTheWay = (x, z, r = 0.4) => blocked(x, z, r) || inTheYard(x, z, r);
export const inTheYard = (x, z, r = 0.4) => Math.hypot(x - YARD.x, z - YARD.z) < YARD.pad + r || underfoot.some((s) => x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r);
