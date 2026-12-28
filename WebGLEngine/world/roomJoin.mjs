// WebGLEngine/world/roomJoin.mjs -- 2026-12-28 -- ROOMS THAT BELONG TOGETHER, PUT TOGETHER AT THEIR DOORS. Keith: "1, 2, and 3, 5, and 6" (2: join rooms into a house).
//
// A plan (world/roomCorners.mjs) says where a room's doors are. Two rooms on two sides of one door see the same hole, each from its own side: their walls lie back to back, a wall's thickness apart, and the holes face each other.
//   settled(list)      rooms measured in one go, walking from one to the next: they lie nearly right already, and the shared door takes out what the phone was off. A door that was tapped from one side only is there from the other too
//   ways(fixed, plan)  rooms measured on different days: every way of setting the new one with a door of its own at a free door of the others, the likeliest first
// A move is { x, z, turn }: turned by `turn` degrees, as three.js turns about y (world/roomSolid.mjs), then shifted. Pure. Gate: tools/ship/roomJoin-selfcheck.mjs.
"use strict";
import { area, inside } from "./roomCorners.mjs";
export const THICK = 0.12, NEAR = 0.8, STILL = Object.freeze({ x: 0, z: 0, turn: 0 });
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), short = (d) => ((d + 540) % 360 + 360) % 360 - 180;
export const spin = ([x, z], deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, z * c - x * s]; };
export const moved = (p, m) => { const [x, z] = spin(p, m.turn); return [x + m.x, z + m.z]; };
/** First b, then a. */
export const after = (a, b) => { const [x, z] = moved([b.x, b.z], a); return { x, z, turn: short(a.turn + b.turn) }; };
/** What takes it back. */
export const undone = (m) => { const [x, z] = spin([-m.x, -m.z], -m.turn); return { x, z, turn: short(-m.turn) }; };
/** How far a turn takes the way a to the way b, in degrees. */
const turnOf = (a, b) => short((Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])) * 180 / Math.PI);

/** How the room of a plan is turned and shifted to stand straight about its middle: its longest wall along x or z, whichever is nearer. */
export function seatOf(plan) { let long = 0, a = 0; plan.corners.forEach((p, i) => { const q = plan.corners[(i + 1) % plan.corners.length], l = len(p, q); if (l > long) { long = l; a = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; } }); const turn = a - 90 * Math.round(a / 90), c = plan.corners.map((p) => spin(p, turn)), mid = (i) => (Math.min(...c.map((p) => p[i])) + Math.max(...c.map((p) => p[i]))) / 2; return { turn, x: mid(0), z: mid(1) }; }
/** The walls of a plan where a move has put it: { a, b, l, way, out } (out: away from the room). */
function walls(plan, m = STILL) { const c = plan.corners.map((p) => moved(p, m)), s = Math.sign(area(plan.corners)); return c.map((a, i) => { const b = c[(i + 1) % c.length], l = len(a, b), way = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, l, way, out: [s * way[1], -s * way[0]] }; }); }
/** Its doors: { i (which opening), wall, mid, out, wide, high }. */
export function doorsOf(plan, m = STILL) { const W = walls(plan, m); return plan.openings.flatMap((o, i) => { if (o.kind !== "door") return []; const w = W[o.wall], u = (o.from + o.to) / 2; return [{ i, wall: o.wall, mid: [w.a[0] + u * w.way[0], w.a[1] + u * w.way[1]], out: w.out, wide: o.to - o.from, high: o.high }]; }); }
/** Square metres that two rooms both claim. */
export function shared(a, ma, b, mb) { const A = a.corners.map((p) => moved(p, ma)), B = b.corners.map((p) => moved(p, mb)), step = 0.1, x0 = Math.max(Math.min(...A.map((p) => p[0])), Math.min(...B.map((p) => p[0]))), x1 = Math.min(Math.max(...A.map((p) => p[0])), Math.max(...B.map((p) => p[0]))), z0 = Math.max(Math.min(...A.map((p) => p[1])), Math.min(...B.map((p) => p[1]))), z1 = Math.min(Math.max(...A.map((p) => p[1])), Math.max(...B.map((p) => p[1]))); let n = 0; for (let x = x0 + step / 2; x < x1; x += step) for (let z = z0 + step / 2; z < z1; z += step) if (inside(A, x, z) && inside(B, x, z)) n++; return n * step * step; }
const taken = (d, all) => all.some((o) => o !== d && len(o.mid, d.mid) < 0.65 && o.out[0] * d.out[0] + o.out[1] * d.out[1] < -0.8);

/** fixed: [{ plan, move }], the rooms that stand. Every place for `plan` at a door of theirs that no other room has: [{ move, off }], the least off first. */
export function ways(fixed, plan) {
    const theirs = fixed.flatMap((r) => doorsOf(r.plan, r.move)), free = theirs.filter((d) => !taken(d, theirs)), out = [];
    for (const d of free) for (const o of doorsOf(plan)) { const turn = turnOf(o.out, [-d.out[0], -d.out[1]]), [x, z] = spin(o.mid, turn), move = { x: d.mid[0] + THICK * d.out[0] - x, z: d.mid[1] + THICK * d.out[1] - z, turn }, over = fixed.reduce((s, r) => s + shared(r.plan, r.move, plan, move), 0); if (over < Math.max(0.6, 0.06 * Math.abs(area(plan.corners)))) out.push({ move, off: Math.abs(d.wide - o.wide) + 0.5 * Math.abs(d.high - o.high) + 0.5 * over }); }
    return out.sort((a, b) => a.off - b.off);
}

/** A door of one room, as a hole in the wall of the other that lies behind it, when that has none there. Gives the plan with it, or the same plan. */
function through(d, plan, m) {
    if (doorsOf(plan, m).some((o) => len(o.mid, d.mid) < NEAR && o.out[0] * d.out[0] + o.out[1] * d.out[1] < -0.8)) return plan; let best = null; walls(plan, m).forEach((w, i) => { if (w.out[0] * d.out[0] + w.out[1] * d.out[1] > -0.95) return; const dx = d.mid[0] - w.a[0], dz = d.mid[1] - w.a[1], off = Math.abs(dx * w.out[0] + dz * w.out[1]), u = dx * w.way[0] + dz * w.way[1]; if (off < 0.6 && u > 0.1 && u < w.l - 0.1 && (!best || off < best.off)) best = { off, i, u, l: w.l }; }); if (!best) return plan;
    const o = { wall: best.i, kind: "door", from: clamp(best.u - d.wide / 2, 0, best.l), to: clamp(best.u + d.wide / 2, 0, best.l), low: 0, high: Math.min(d.high, plan.height) }; return { ...plan, openings: [...plan.openings, o] };
}
/** list: [{ plan, frame }], in the order they were walked; rooms of one frame were measured in one go, so where they lie to each other is known. Gives [{ plan, move, sure }]: sure is false for one that had no door to go by and was not measured with
 *  the others: it stands beside them, and its owner must say. */
export function settled(list) {
    const out = [], first = new Map(); for (const { plan: p, frame = 0 } of list) {
        let plan = p, move = STILL, sure = true; const mates = out.filter((r) => r.frame === frame); if (!out.length) { out.push({ plan, move, frame, sure }); first.set(frame, STILL); continue; }
        if (mates.length) {
            move = first.get(frame); const theirs = mates.flatMap((r) => doorsOf(r.plan, r.move)); let best = null; for (const o of doorsOf(plan, move)) for (const d of theirs) { const l = len(o.mid, d.mid), t = turnOf(o.out, [-d.out[0], -d.out[1]]); if (l < NEAR && Math.abs(t) < 15 && (!best || l < best.l)) best = { l, t, o, d }; }
            if (best) { const { t, o, d } = best, gap = clamp((o.mid[0] - d.mid[0]) * d.out[0] + (o.mid[1] - d.mid[1]) * d.out[1], 0.03, 0.6), [x, z] = spin(o.mid, t); move = after({ x: d.mid[0] + gap * d.out[0] - x, z: d.mid[1] + gap * d.out[1] - z, turn: t }, move); first.set(frame, move); }   // and whatever comes after it in this go is as much off
        } else { const w = ways(out, plan)[0]; if (w) move = w.move; else { sure = false; const xs = out.flatMap((r) => r.plan.corners.map((c) => moved(c, r.move)[0])); move = { x: Math.max(...xs) + 0.5 - Math.min(...plan.corners.map((c) => c[0])), z: 0, turn: 0 }; } first.set(frame, move); }
        for (const d of mates.flatMap((r) => doorsOf(r.plan, r.move))) plan = through(d, plan, move); for (const r of mates) for (const d of doorsOf(plan, move)) r.plan = through(d, r.plan, r.move);
        out.push({ plan, move, frame, sure });
    } return out;
}
/** Where a room file stands, when the plan it was made from is to stand at `move`; and the other way about. seat: how it was turned and shifted when it was opened, { turn, x, z } (world/roomScan.mjs's level). */
export const atOf = (move, seat) => { const turn = move.turn - seat.turn, [x, z] = spin([seat.x, seat.z], turn); return { x: x + move.x, z: z + move.z, turn: short(turn) }; };
export const moveOf = (at, seat) => { const [x, z] = spin([seat.x, seat.z], at.turn); return { x: at.x - x, z: at.z - z, turn: short(at.turn + seat.turn) }; };
