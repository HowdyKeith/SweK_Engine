// WebGLEngine/render/flyGun.mjs -- 2026-12-27 -- A LITTLE GUN FOR A FLY, and the front leg that holds it. Keith: "can we make the fly hold a little fly gun?"
//
// The gun is made up here, out of boxes and tubes, two thirds of a millimetre long, which is a quarter of the fly. The leg is flybody's own and bends only as its joints let it (render/flyRealRig.mjs's solveLeg): the foot's
// end is laid on the grip. A real fly holds things with its claws and pads; whether it could hold this is not claimed.
// Lengths in millimetres; x ahead, y left, z up, as in render/flyRealPose.mjs. The big fly of Avatar Town has it (world/townFlyStand.mjs), and the hand in Doom (tools/ship/flyHeadBake.mjs).
// Pure. Gate: tools/ship/flyGun-selfcheck.mjs.
"use strict";
import { legOf, solveLeg, placeBodies, pointOn } from "./flyRealRig.mjs";

const STEEL = [0.075, 0.085, 0.1], DARK = [0.018, 0.02, 0.025], BRASS = [0.62, 0.36, 0.07], WOOD = [0.2, 0.05, 0.018], RED = [0.7, 0.03, 0.01];
/** Where the barrel ends, seen from the grip. */
const SIZE = 0.78, END = 0.7, HIGH = 0.17; export const MUZZLE = Object.freeze([SIZE * END, 0, SIZE * HIGH]);
let made = null;
/** The gun, its grip round the origin and its barrel ahead: { position, normal, color, index }. */
export function gun() {
    if (made) return made; const P = [], N = [], C = [], I = [];
    const face = (pts, n, c) => { const at = P.length / 3; for (const p of pts) { P.push(...p); N.push(...(typeof n === "function" ? n(p) : n)); C.push(...c); } const [a, b, d] = pts, u = b.map((x, k) => x - a[k]), v = d.map((x, k) => x - a[k]), m = N.slice(3 * at, 3 * at + 3), out = (u[1] * v[2] - u[2] * v[1]) * m[0] + (u[2] * v[0] - u[0] * v[2]) * m[1] + (u[0] * v[1] - u[1] * v[0]) * m[2] > 0; for (let i = 2; i < pts.length; i++) I.push(at, ...(out ? [at + i - 1, at + i] : [at + i, at + i - 1])); };
    /** A box; lean: how far its lower end lies behind its upper one. */
    const box = ([x0, x1], [y0, y1], [z0, z1], c, lean = 0) => { const p = (x, y, z) => [x + lean * (z - z1) / (z1 - z0), y, z], l = Math.hypot(1, lean / (z1 - z0)), a = 1 / l, b = -lean / (z1 - z0) / l; face([p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x1, y0, z1)], [a, 0, b], c); face([p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0)], [-a, 0, -b], c); face([p(x0, y1, z0), p(x0, y1, z1), p(x1, y1, z1), p(x1, y1, z0)], [0, 1, 0], c); face([p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1)], [0, -1, 0], c); face([p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)], [0, 0, 1], c); face([p(x0, y0, z0), p(x0, y1, z0), p(x1, y1, z0), p(x1, y0, z0)], [0, 0, -1], c); };
    /** A tube along the barrel, r at both ends as given, with its ends shut. */
    const tube = (x0, x1, r0, r1, c, z = HIGH, n = 20) => { const at = (x, r, k) => { const a = 2 * Math.PI * k / n; return [x, r * Math.cos(a), z + r * Math.sin(a)]; }, out = (p) => { const l = Math.hypot(p[1], p[2] - z) || 1; return [0, p[1] / l, (p[2] - z) / l]; }; for (let k = 0; k < n; k++) face([at(x0, r0, k), at(x1, r1, k), at(x1, r1, k + 1), at(x0, r0, k + 1)], out, c); face(Array.from({ length: n }, (_, k) => at(x1, r1, k)), [1, 0, 0], c); face(Array.from({ length: n }, (_, k) => at(x0, r0, n - k)), [-1, 0, 0], c); };
    box([-0.075, 0.085], [-0.055, 0.055], [-0.26, 0.09], WOOD, -0.1); box([-0.082, 0.092], [-0.06, 0.06], [-0.285, -0.255], BRASS);
    box([-0.12, 0.3], [-0.07, 0.07], [0.085, 0.25], STEEL); box([-0.15, -0.1], [-0.025, 0.025], [0.2, 0.31], DARK);   // the body, and its hammer
    tube(0.03, 0.27, 0.115, 0.115, STEEL); for (let k = 0; k < 6; k++) { const a = Math.PI * k / 3; box([0.05, 0.25], [0.112 * Math.cos(a) - 0.016, 0.112 * Math.cos(a) + 0.016], [HIGH + 0.112 * Math.sin(a) - 0.016, HIGH + 0.112 * Math.sin(a) + 0.016], DARK); }   // the drum
    tube(0.28, 0.66, 0.056, 0.05, STEEL); tube(0.63, 0.7, 0.07, 0.07, BRASS); tube(0.7, 0.702, 0.036, 0.036, DARK); tube(0.29, 0.33, 0.075, 0.075, BRASS); box([0.62, 0.66], [-0.012, 0.012], [0.235, 0.29], RED);   // the barrel, its rings and the sight
    box([0.1, 0.26], [-0.012, 0.012], [-0.055, -0.035], BRASS); box([0.24, 0.262], [-0.012, 0.012], [-0.055, 0.09], BRASS); box([0.13, 0.15], [-0.01, 0.01], [-0.01, 0.09], DARK);   // the trigger and what goes round it
    return made = { position: Float32Array.from(P, (x) => SIZE * x), normal: Float32Array.from(N), color: Float32Array.from(C), index: Uint32Array.from(I) };
}
/** The way the gun lies: how its own ahead, left and up go, for a barrel that points up by `rise` and to the left by `aside` (radians). */
export const lying = (rise = 0, aside = 0) => { const [c, s, a, b] = [Math.cos(rise), Math.sin(rise), Math.cos(aside), Math.sin(aside)]; return [[c * a, c * b, s], [-b, a, 0], [-s * a, -s * b, c]]; };
/** The gun moved to `at` and turned that way. */
export function gunAt(at, way) {
    const g = gun(), turn = (from, off) => { const o = new Float32Array(from.length); for (let i = 0; i < from.length; i += 3) for (let k = 0; k < 3; k++) o[i + k] = off[k] + from[i] * way[0][k] + from[i + 1] * way[1][k] + from[i + 2] * way[2][k]; return o; };
    return { ...g, position: turn(g.position, at), normal: turn(g.normal, [0, 0, 0]) };
}
export const muzzleAt = (at, way) => at.map((x, k) => x + MUZZLE[0] * way[0][k] + MUZZLE[2] * way[2][k]);
/** Where the standing fly holds it: before its right shoulder, clear of its head, a little up. */
export const HELD = Object.freeze({ leg: "R1", at: Object.freeze([1.26, -0.6, 0.84]), way: lying(0.1, 0.06) });
/** As the fly itself sees it, with both front legs: for the hand in Doom. */
export const BEFORE_IT = Object.freeze({ at: Object.freeze([1.62, 0, 0.95]), ankle: Object.freeze([-0.42, 0.13, -0.26]), way: lying(0.06, 0), eye: Object.freeze([0.62, 0, 1.55]) });
/** Lifts a leg of a pose to the grip. pose: { q, root }, whose angles are changed. Gives how far the foot is from where it should be. */
export function takeUp(rig, pose, held = HELD) {
    const L = legOf(rig, held.leg), on = (v) => held.at.map((x, k) => x + v[0] * held.way[0][k] + v[1] * held.way[1][k] + v[2] * held.way[2][k]), side = held.leg[0] === "L" ? 1 : -1, foot = on([0.07, -0.02 * side, -0.06]), a = held.ankle || [-0.04, 0.3, -0.28], ankle = on([a[0], side * a[1], a[2]]);
    for (let i = 0; i < 4; i++) solveLeg(rig, L, pose.q, foot, { root: pose.root, steps: 40, last: 12, keep: 0.1, toe: { body: L.bodies[3], point: [0, 0, 0], target: ankle, weight: 0.4 } });
    const p = pointOn(placeBodies(rig, pose.q, pose.root), L.foot.body, L.foot.point); return Math.hypot(...p.map((x, k) => x - foot[k]));
}
