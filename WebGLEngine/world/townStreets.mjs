// WebGLEngine/world/townStreets.mjs -- 2026-12-24 -- AVATAR TOWN'S STREETS, AS A DRIVER SEES THEM: a line to follow round the four streets, on the right hand side of the road.
//
// physics/raceCar.mjs's car and brain/drivePolicy.mjs's driver were made for a racing track. Both ask only for a surface: along(x, z), how far round the loop a point is and how far off
// the line; at(x, z), what is under a wheel; and centreline, the line itself. This makes one of the town, and one of any loop of tiles, so that a driver can learn on streets that are not
// the town's (tools/ship/trainTownDriver.mjs). The car is Kenney's truck, 2.8 units long; SCALE metres to a unit makes it 3.5 m long beside people of 1.75 m, so everything here is in the
// car's units and `metres` says what one is. Pure. Gate: tools/ship/townCar-selfcheck.mjs.
"use strict";
import { heightAt } from "./avatarTown.mjs";
import { CAR } from "../physics/raceCar.mjs";

export const SCALE = 1.25, LANE = 1.5, BEND = 5.5, HALF_ROAD = 3;   // metres: to a car unit; from the middle of the road to the middle of the lane; a corner's radius; from the middle to the kerb
/** Going round the outside: with the town's middle on your left, the outer lane is the right hand one. Down the west side, along the south, up the east, back along the north. */
export const ROUND = Object.freeze([[-24, -16], [-24, 16], [24, 16], [24, -16]].map(([x, z]) => Object.freeze([x + Math.sign(x) * LANE, z + Math.sign(z) * LANE])));

/** A closed line through `corners` ([x, z] each), every corner an arc of radius r, in steps of about `step`. */
export function rounded(corners, r, step = 0.8) {
    const n = corners.length, out = []; for (let i = 0; i < n; i++) {
        const p = corners[(i + n - 1) % n], c = corners[i], q = corners[(i + 1) % n], unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, u = unit(p, c), v = unit(c, q), turn = Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]);
        if (Math.abs(turn) < 1e-6) { out.push(c); continue; } const back = r * Math.tan(Math.abs(turn) / 2), a = [c[0] - u[0] * back, c[1] - u[1] * back], side = Math.sign(turn), o = [a[0] - u[1] * r * side, a[1] + u[0] * r * side], a0 = Math.atan2(a[1] - o[1], a[0] - o[0]), m = Math.max(2, Math.ceil(Math.abs(turn) * r / step));
        for (let k = 0; k <= m; k++) out.push([o[0] + r * Math.cos(a0 + turn * k / m), o[1] + r * Math.sin(a0 + turn * k / m)]);
    }
    const full = []; for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / step)); if (L < 1e-9) continue; for (let k = 0; k < m; k++) full.push([a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]); } return full;
}
/** The line with a bulge in it: from s0 to s1 (places along it, by index) it runs `by` to the left, easing over `ease` points at either end. How a car goes round what will not move. */
export function bulge(line, s0, s1, by, ease = 8) {
    const n = line.length, len = ((s1 - s0) % n + n) % n, soft = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); }; return line.map((p, i) => {
        const at = ((i - s0 + ease) % n + n) % n - ease; if (at < -ease || at > len + ease) return p; const k = by * Math.min(soft((at + ease) / ease), soft((len + ease - at) / ease)); if (!k) return p;
        const a = line[(i + n - 1) % n], b = line[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + k * (b[1] - a[1]) / l, p[1] - k * (b[0] - a[0]) / l];   // facing (sin h, cos h), the left is (cos h, -sin h)
    });
}
/** A surface for the car from a line in ITS units. under(x, z) -> metres of height there, or leave it out for a road HALF_ROAD to either side of the line. */
export function surfaceOf(line, { under = null, spec = CAR, metres = SCALE } = {}) {
    const n = line.length, half = HALF_ROAD / metres, road = { y: 0, kind: "asphalt", grip: spec.grip.asphalt, rolling: spec.rolling.asphalt }, kerb = { y: 0.4 / metres, kind: "kerb", grip: spec.grip.kerb, rolling: spec.rolling.kerb };
    const along = (x, z) => { let best = Infinity, s = 0; for (let i = 0; i < n; i++) { const a = line[i], b = line[(i + 1) % n], vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1))), d = Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t); if (d < best) { best = d; s = i + t; } } return { d: best, s }; };
    return { centreline: line, metres, along, at: under ? (x, z) => { const y = under(x * metres, z * metres); return y < 0.1 ? road : { ...kerb, y: y / metres }; } : (x, z) => (along(x, z).d <= half ? road : kerb) };
}
const units = (line, metres) => line.map(([x, z]) => [x / metres, z / metres]);
/** The town's own loop. `line` is for one with a bulge in it; it is in the car's units, as townLine() is. */
export const townLine = () => units(rounded(ROUND, BEND), SCALE);
export const townSurface = (line = townLine()) => surfaceOf(line, { under: heightAt });
/** Any loop of tiles ([column, row] each, neighbours touching) as a street of the town's width, for learning on. `way` -1 drives it backwards. */
export const streetLine = (cells, { tile = 8, bend = 4, way = 1 } = {}) => { const c = cells.map(([i, j]) => [i * tile, j * tile]); if (way < 0) c.reverse(); return units(rounded(c, bend), SCALE); };
