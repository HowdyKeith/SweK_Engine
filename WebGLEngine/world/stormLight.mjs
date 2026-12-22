// WebGLEngine/world/stormLight.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/stormLight-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 3 (committed at 22af56b31, before this file existed).
//
// A LIGHTNING FLASH FOR THE RAIN GARDEN: where its channel runs, when its strokes come, and how much light each frame of it throws on ground, cloud and drops, as a share of the storm's own daylight. Made from published physics
// (section 3.1 names it); diluuuu10/triggered-discharge has no licence, and nothing of its code was read or used here. The current is physics/discharge/heidler.mjs's. Pure: no node import, no DOM, no device.
//
//   growChannel(seed)          the channel and its branches, by dielectric breakdown on a grid: Laplace's equation round what has grown, the next cell drawn by the field to the power eta
//   makeFlash({ ... })         one flash: the channel stood up in the world, its strokes in time
//   finer(flash)               the channel with finer kinks, for a person's picture
//   lightAt(flash, t0, t1)     what it adds in that time, in the words world/rainGarden.mjs's `flash` and the shader take; null when it is dark
"use strict";
import { heidler, PARAMS } from "../physics/discharge/heidler.mjs";
import { hash3, GARDEN } from "./rainGarden.mjs";

export const STORM = Object.freeze({
    tall: 1500, long: 5000, cloudUp: 2000,                                  // metres: the channel below the cloud, all of it, the height its light inside the cloud comes from
    joules: 3.7e5, lumensPerWatt: 100, lux: Object.freeze({ afternoon: 2000, dusk: 200 }),
    goingAmps: 150, goingFor: 0.12, gap: 0.06, gapSpread: 0.5, gapLeast: 0.02, gapMost: 0.2, fewest: 3, most: 5,      // amperes; seconds; seconds; the spread of ln(gap); strokes
    glowShare: 0.2, glowDeg: GARDEN.glowDeg, boltDeg: 0.6, branchDeg: 0.3,              // the share of straight light the rain spreads into a glow, its 1/e angle, the drawn widths
    nx: 41, ny: 56, eta: 2,                                                 // the grid the channel grows on, and the field's power
});
const S = STORM, DEG = Math.PI / 180;
const need = (what, x, lo, hi) => { if (!(Number.isFinite(x) && x >= lo && x <= hi)) throw new Error(`makeFlash: ${what} ${x} -- a number from ${lo} to ${hi}`); };

/** The charge, coulombs, a stroke has let through by `t` seconds after it began ("first" or "subsequent": heidler.mjs's parameter sets, kA and microseconds). */
export function chargeBy(kind, t) {
    if (!(t > 0)) return 0; const p = PARAMS[kind]; if (!p) throw new Error(`chargeBy: ${kind} -- ${Object.keys(PARAMS).join(", ")}`);
    const end = Math.min(t * 1e6, 12 * p.t2), n = 4000; let s = 0;
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, x = 0.5 * (a * a + b * b); s += heidler(x * end, p.i0, p.t1, p.t2) * (b * b - a * a) * end; }   // steps grow as the square, so the fast rise is not stepped over
    return s / 1000;
}
export const CHARGE = Object.freeze({ first: chargeBy("first", 1), subsequent: chargeBy("subsequent", 1) });

/**
 * The channel, grown down from the cloud: { nx, ny, cells: [{ x, y, from }] (y = 0 at the cloud, ny - 1 at the ground), main: cell numbers from the cloud to the ground, steps }. The potential is 0 on the cloud and on what has
 * grown and 1 on the ground; the sides let nothing through. After each step the field is relaxed again from where it was.
 */
export function growChannel(seed, { nx = S.nx, ny = S.ny, eta = S.eta, sweeps = 8 } = {}) {
    if (!(Number.isInteger(nx) && Number.isInteger(ny) && nx >= 9 && ny >= 9 && nx % 2 === 1)) throw new Error(`growChannel: a grid ${nx} x ${ny} -- whole numbers from 9, nx odd`);
    const v = new Float64Array(nx * ny), held = new Uint8Array(nx * ny), at = new Int32Array(nx * ny).fill(-1), cells = [], edge = new Set(), w = 1.7;
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { v[y * nx + x] = y / (ny - 1); if (y === 0 || y === ny - 1) held[y * nx + x] = 1; }
    const relax = (n) => { for (let k = 0; k < n; k++) for (let y = 1; y < ny - 1; y++) for (let x = 0; x < nx; x++) { const i = y * nx + x; if (held[i]) continue; const l = x ? v[i - 1] : v[i + 1], r = x < nx - 1 ? v[i + 1] : v[i - 1]; v[i] += w * (0.25 * (l + r + v[i - nx] + v[i + nx]) - v[i]); } };
    const add = (x, y, from) => { const i = y * nx + x; v[i] = 0; held[i] = 1; at[i] = cells.length; cells.push({ x, y, from }); edge.delete(i); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = x + a, q = y + b; if (p >= 0 && p < nx && q > 0 && q < ny && at[q * nx + p] < 0) edge.add(q * nx + p); } };
    add((nx - 1) / 2, 0, -1); relax(60); let steps = 0;
    for (;;) {
        let sum = 0; const list = [...edge].sort((a, b) => a - b), cum = list.map((i) => (sum += Math.pow(Math.max(0, v[i]), eta))), u = hash3(seed, steps, 4242) * sum; let k = cum.findIndex((c) => c > u); if (k < 0) k = list.length - 1;
        const i = list[k], x = i % nx, y = (i - x) / nx, near = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = x + a, q = y + b; if (p >= 0 && p < nx && q >= 0 && q < ny && at[q * nx + p] >= 0) near.push([a * a + b * b, at[q * nx + p]]); }
        near.sort((a, b) => a[0] - b[0] || b[1] - a[1]); steps++;
        const from = near[0][1]; if (y === ny - 1) { cells.push({ x, y, from }); break; } add(x, y, from); relax(sweeps);
    }
    const main = []; for (let c = cells.length - 1; c >= 0; c = cells[c].from) main.push(c); return { nx, ny, cells, main: main.reverse(), steps };
}

/**
 * One flash. { seed, metres: how far off it strikes, lux: the storm's daylight, going: whether a current goes on after the last stroke, toward: [x, z] of the world direction its foot stands in (the channel wanders to either side of it on the way up), start: when its first stroke comes (s),
 * foot: [x, z] in cm it is measured from }. Returns { ..., strokes: [{ t, kind }], goingFrom, goingTo, segs: Float32Array of 8 a segment (one end x y z in cm, half its width in radians, the other end, 1 for the channel or 0 for a branch), top }.
 */
export function makeFlash({ seed = 1, metres = 100, lux = S.lux.dusk, going = true, toward = [0, 1], start = 0, foot = [0, 0] } = {}) {
    need("distance (m)", metres, 20, 2e4); need("daylight (lux)", lux, 1, 1.2e5); need("start (s)", start, -1e6, 1e6); const l = Math.hypot(...toward); if (!(l > 1e-9)) throw new Error("makeFlash: toward -- a direction [x, z]");
    const u = [toward[0] / l, toward[1] / l], n = S.fewest + Math.floor(hash3(seed, 1, 77) * (S.most - S.fewest + 1)), strokes = [{ t: start, kind: "first" }];
    for (let i = 1; i < n; i++) { const z = Math.sqrt(-2 * Math.log(1 - hash3(seed, i, 78))) * Math.cos(2 * Math.PI * hash3(seed, i, 79)); strokes.push({ t: strokes[i - 1].t + Math.min(S.gapMost, Math.max(S.gapLeast, S.gap * Math.exp(S.gapSpread * z))), kind: "subsequent" }); }
    const last = strokes[n - 1].t, ch = growChannel(seed), step = (100 * S.tall) / (ch.ny - 1), isMain = new Uint8Array(ch.cells.length); for (const c of ch.main) isMain[c] = 1;
    const end = (c) => { const q = ch.cells[c], j = c && q.y < ch.ny - 1 ? 0.7 : 0, side = (q.x - ch.cells[ch.main[ch.main.length - 1]].x + j * (hash3(seed, c, 80) - 0.5)) * step, up = (ch.ny - 1 - q.y + j * (hash3(seed, c, 81) - 0.5)) * step; return [foot[0] + 100 * metres * u[0] - side * u[1], up, foot[1] + 100 * metres * u[1] + side * u[0]]; };
    const segs = new Float32Array(8 * (ch.cells.length - 1)); for (let c = 1; c < ch.cells.length; c++) { const f = ch.cells[c].from, m = isMain[c] && isMain[f]; segs.set([...end(f), ((m ? S.boltDeg : S.branchDeg) * DEG) / 2, ...end(c), m ? 1 : 0], 8 * (c - 1)); }
    return { seed, metres, lux, going, u, start, strokes, goingFrom: going ? last : Infinity, goingTo: going ? last + S.goingFor : Infinity, segs, top: Math.atan(S.tall / metres), over: (going ? last + S.goingFor : last) + 0.012 };
}
/**
 * The same channel with finer kinks, for a person's picture: every piece halved `times` times, each new middle pushed aside by up to a fifth of its piece's length, in the plane the channel stands in. The ends stay where they
 * are. A piece is 27 m tall and at 100 m looks like a ruled line to a person; a fly's lens is 5 degrees wide and is given the pieces as they are.
 */
export function finer(f, times = 3) {
    if (!(Number.isInteger(times) && times >= 0 && times <= 5)) throw new Error(`finer: ${times} -- halved 0 to 5 times`); let s = f.segs;
    for (let k = 0; k < times; k++) { const n = s.length / 8, o = new Float32Array(16 * n); for (let i = 0; i < n; i++) {
        const a = s.subarray(8 * i, 8 * i + 3), b = s.subarray(8 * i + 4, 8 * i + 7), side = (b[0] - a[0]) * -f.u[1] + (b[2] - a[2]) * f.u[0], up = b[1] - a[1], g = 0.4 * (hash3(f.seed, i, 90 + k) - 0.5);
        const m = [(a[0] + b[0]) / 2 + g * up * f.u[1], Math.max(0, (a[1] + b[1]) / 2 + g * side), (a[2] + b[2]) / 2 - g * up * f.u[0]]; o.set([...a, s[8 * i + 3], ...m, s[8 * i + 7]], 16 * i); o.set([...m, s[8 * i + 3], ...b, s[8 * i + 7]], 16 * i + 8);
    } s = o; }
    return s;
}
/** The charge that flows between t0 and t1, as a share of a whole first stroke. */
export function chargeShare(f, t0, t1) {
    let q = Math.max(0, Math.min(t1, f.goingTo) - Math.max(t0, f.goingFrom)) * S.goingAmps; if (!(q > 0)) q = 0;
    for (const s of f.strokes) if (t1 > s.t && t0 < s.t + 0.012) q += chargeBy(s.kind, t1 - s.t) - chargeBy(s.kind, t0 - s.t); return q / CHARGE.first;
}
/**
 * What the flash adds between t0 and t1, against the storm's daylight in the same time: { ground (light on the ground and on what stands there), cloud (on the sky), glow (at the channel, in units of the mean sky), line and branches
 * (how white they are drawn, 0 to 1), u, top }. Null when under a ten-thousandth of the daylight.
 */
export function lightAt(f, t0, t1) {
    if (!(t1 > t0)) throw new Error(`lightAt: from ${t0} to ${t1} -- time goes forward`); if (!f || t1 <= f.start || t0 >= f.over) return null;
    const share = chargeShare(f, t0, t1), day = (f.lux / S.lumensPerWatt) * (t1 - t0), d = f.metres, e = (S.joules * share) / S.long / (4 * Math.PI), straight = ((e / d) * f.top) / day, flat = (e * (1 / d - 1 / Math.hypot(d, S.tall))) / day;
    const cloud = (S.joules * share * (1 - S.tall / S.long)) / (4 * Math.PI * (d * d + S.cloudUp * S.cloudUp)) / day; if (!(straight + cloud > 1e-4)) return null;
    const s = S.glowDeg * DEG, glow = (S.glowShare * straight * Math.PI) / (2 * s * f.top + Math.PI * s * s), line = Math.min(1, ((1 - S.glowShare) * straight * Math.PI * GARDEN.zenith * (7 / 9)) / (S.boltDeg * DEG * f.top)), first = f.strokes[0].t;
    return { ground: flat + cloud, cloud, glow, line, branches: t1 > first && t0 < first + 0.005 ? line : 0, u: f.u, top: f.top };
}
