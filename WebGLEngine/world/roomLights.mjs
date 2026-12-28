// WebGLEngine/world/roomLights.mjs -- 2026-12-28 -- WHERE THE LIGHT COMES FROM in your room, for the games: its windows and lamps. Keith: "1, 2, 4, and 5" (5: better scanned rooms in the games).
//
// They are known where the room has a plan: put together from its corners on the phone, or by a Quest (world/roomCorners.mjs, world/roomHeadset.mjs). In a scan of one skin nobody can say what is a window, so there the light stays one lamp in the middle.
//   glowsOf(plan, place)     [{ kind: "window" | "lamp", mid: [x, y, z], way: [x, z] into the room, wide, high }] in the house's metres; place((x, z)) -> where a place of the plan is in the house
//   glowAt(p, n, list, see)  how much light falls there: p in metres, n which way the surface faces; see(p, q) whether anything stands between
// MADE UP: how bright a window is against a lamp, and that it is day. The rest is how light spreads: with the angle, the size of the window and the distance. Pure. Gate: tools/ship/quakeRoom-selfcheck.mjs.
"use strict";
import { area } from "./roomCorners.mjs"; import { formOf } from "./roomThings.mjs";
const DAY = 6.5, LAMP = 1, REACH = 1.3;
export function glowsOf(plan, place = (x, z) => [x, z]) {
    const c = plan.corners, n = c.length, side = area(c) < 0 ? -1 : 1, out = [];
    for (const o of plan.openings) if (o.kind === "window") {
        const a = c[o.wall], b = c[(o.wall + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = (o.from + o.to) / 2, p = [a[0] + m * d[0], a[1] + m * d[1]], q = place(...p), r = place(p[0] - side * d[1], p[1] + side * d[0]);
        out.push({ kind: "window", mid: [q[0], (o.low + o.high) / 2, q[1]], way: [r[0] - q[0], r[1] - q[1]], wide: o.to - o.from, high: o.high - o.low });
    }
    for (const t of plan.things) if (formOf(t) === "lamp") { const q = place(t.x, t.z), r = Math.max(t.wide, t.deep); out.push({ kind: "lamp", mid: [q[0], t.high - 0.2 * (t.high - (t.low || 0)), q[1]], way: [0, 0], wide: r, high: 0.4 * (t.high - (t.low || 0)) }); }
    return out;
}
export function glowAt(p, n, list, see) {
    let sum = 0; for (const g of list) {
        if (g.kind === "window") {   // a sheet of light: nine places of it, a little before the pane
            const along = [-g.way[1], g.way[0]], size = g.wide * g.high; let got = 0; for (const a of [-0.33, 0, 0.33]) for (const b of [-0.33, 0, 0.33]) { const q = [g.mid[0] + a * g.wide * along[0] + 0.12 * g.way[0], g.mid[1] + b * g.high, g.mid[2] + a * g.wide * along[1] + 0.12 * g.way[1]], d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], r = Math.hypot(...d) || 1e-6, here = (d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / r, there = -(d[0] * g.way[0] + d[2] * g.way[1]) / r; if (here > 0 && there > 0 && see(p, q)) got += here * there * size / (Math.PI * r * r + size) / 9; } sum += DAY * got;
        } else { const d = [g.mid[0] - p[0], g.mid[1] - p[1], g.mid[2] - p[2]], r = Math.hypot(...d) || 1e-6, here = (d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / r; if (r < g.wide || (here > 0 && see(p, g.mid, g.wide / 2 + 0.1))) sum += LAMP * Math.max(0.2, here) / (1 + (r / REACH) ** 2); }
    } return sum;
}
/** Is that place on a pane, or on a lamp's shade? */
export const onGlow = (p, list, near) => list.some((g) => { const d = [p[0] - g.mid[0], p[2] - g.mid[2]]; if (Math.abs(p[1] - g.mid[1]) > g.high / 2) return false; return g.kind === "lamp" ? Math.hypot(...d) < 0.75 * g.wide + near : Math.abs(d[0] * g.way[0] + d[1] * g.way[1]) < near && Math.abs(d[1] * g.way[0] - d[0] * g.way[1]) < g.wide / 2; });
