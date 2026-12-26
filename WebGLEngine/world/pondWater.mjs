// WebGLEngine/world/pondWater.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/pondWater-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 7 (committed at b056c8506, before this file existed).
//
// THE POND IN THE RAIN GARDEN, AS PURE FUNCTIONS: where the water is and how deep, and how its ripples tilt it at a place and a time. A sum of straight waves with surface tension and depth in their speed. world/rainGarden.mjs asks it (W.pond) and does the light;
// render/rainGardenGpu.mjs is the same in WGSL. Centimetres and seconds, +y up. No node import, no DOM, no Math.random. What is published and what is only chosen: the note's 7.1.
"use strict";
import { fbm, hash3, survives } from "./rainGarden.mjs";

export const POND = Object.freeze({
    at: Object.freeze([4, 28]), half: Object.freeze([34, 22]), wobble: 0.5, wobbleWave: 30, wobbleSeed: 401, bank: 0.25, deepest: 4, rim: 2.5, calmShore: 4,       // the middle, half its length and width, how wavy its shore; the bed's fall a cm, the deepest, the wet soil round it; the ripples die over the last 4 cm
    waves: 16, shortest: 1.4, longest: 7, spreadDeg: 50, gravity: 981, tension: 72.8, onset: 0.5, full: 1.5,                                                      // cm; cm/s^2; surface tension over density, cm^3/s^2; the wind (m/s at 2 m) that raises the first ripples and the one that has them all
    murk: 1.5, deep: Object.freeze([0.022, 0.030, 0.020]), nodes: Object.freeze([-1.47, -0.583, 0, 0.583, 1.47]),                                                    // cm of water that take light down to 1/e; the water's own albedo; five equal shares of a bell curve, spread 1
});
const Q = POND, TAU = 2 * Math.PI, clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/** How fast the phase of a wave `k` (per cm) turns, per second, in water `h` cm deep: gravity and surface tension. */
export const omegaOf = (k, h = Q.deepest) => Math.sqrt((Q.gravity * k + Q.tension * k * k * k) * Math.tanh(k * h));
/** The root mean square slope of the ripples in a wind of `speed` m/s: half of Cox and Munk's for the open sea; none under the onset. */
export const slopeIn = (speed) => clamp((speed - Q.onset) / (Q.full - Q.onset), 0, 1) * 0.5 * Math.sqrt(0.003 + 0.00512 * speed);
/** A pond: `seed` its ripples, `speed` the wind (m/s at 2 m), `toward` the way it blows [x, z]. { waves: [{ kx, kz, k, a (slope), w, phase }], rms }. The same seed in another wind has the same waves, steeper or flatter. */
export function makePond({ seed = 1, speed = 0, toward = [1, 0] } = {}) {
    if (!Number.isInteger(seed)) throw new Error(`makePond: seed ${seed} -- a whole number`); if (!(speed >= 0 && speed <= 50)) throw new Error(`makePond: speed ${speed} -- m/s, 0 to 50`); if (!(Math.abs(Math.hypot(...toward) - 1) < 1e-6)) throw new Error("makePond: toward -- a unit direction [x, z]");
    const rms = slopeIn(speed), a = rms * Math.sqrt(2 / Q.waves), waves = Array.from({ length: Q.waves }, (_, i) => { const k = TAU / (Q.shortest * Math.pow(Q.longest / Q.shortest, i / (Q.waves - 1))), h = ((2 * hash3(i, 31, seed) - 1) * Q.spreadDeg * Math.PI) / 180, c = Math.cos(h), s = Math.sin(h); return { kx: k * (toward[0] * c - toward[1] * s), kz: k * (toward[1] * c + toward[0] * s), k, a, w: omegaOf(k), phase: TAU * hash3(i, 32, seed) }; });
    return { seed, speed, toward, rms, waves };
}
/** How far inside the shore a place is, cm (below 0: on land). */
export const shoreAt = (x, z, foot = 0) => { const u = (x - Q.at[0]) / Q.half[0], v = (z - Q.at[1]) / Q.half[1]; return Q.half[1] * (1 - Math.sqrt(u * u + v * v) + Q.wobble * (fbm(x, z, Q.wobbleSeed, 2, Q.wobbleWave, foot) - 0.5)); };
/** The water's depth at a place, cm. */
export const depthAt = (x, z) => clamp(Q.bank * shoreAt(x, z), 0, Q.deepest);
/**
 * The pond at time t, as world/rainGarden.mjs takes it (W.pond): { pond, phases, deep, nodes, at, tilt }.
 * at(x, z, foot): { edge (cm inside the shore), water (the share of the look that is water), wet (how wet the soil beside it is), clear (the share of the bed's light that comes through) }.
 * tilt(x, z, d, dist, ang, edge): the slope [along x, along z] a look can tell, and `left`, the spread (standard deviation) of the slope along the look that it cannot: the look's patch is long along its way and narrow across, so a ripple running toward the eye is lost first.
 *   And what world/pondMirror.mjs follows the patch by: bx, bz, the look's way over the water (unit), and `along`, how far the patch reaches along it to each side of its middle (cm).
 */
export function pondAtTime(pond, t) {
    const phases = pond.waves.map((w) => { const p = (w.phase - w.w * t) % TAU; return p < 0 ? p + TAU : p; });
    return {
        pond, phases, deep: Q.deep, nodes: Q.nodes,
        at(x, z, foot) { const edge = shoreAt(x, z, foot); return { edge, water: clamp(edge / Math.max(0.3, foot) + 0.5, 0, 1), wet: clamp(1 + edge / Q.rim, 0, 1), clear: Math.exp((-2 * clamp(Q.bank * edge, 0, Q.deepest)) / Q.murk) }; },
        tilt(x, z, d, dist, ang, edge) {
            const flat = Math.max(1e-6, Math.hypot(d[0], d[2])), hx = d[0] / flat, hz = d[2] / flat, across = dist * ang, along = across / Math.max(1e-3, -d[1]), near = clamp(edge / Q.calmShore, 0, 1); let gx = 0, gz = 0, lost = 0, bx = 0, bz = 0;
            for (let i = 0; i < pond.waves.length; i++) { const w = pond.waves[i], to = (w.kx * hx + w.kz * hz) / w.k, side = Math.abs(w.kx * hz - w.kz * hx) / w.k, m = survives(TAU / w.k, Math.abs(to) * along + side * across), s = near * w.a, turn = w.kx * x + w.kz * z + phases[i], c = m * s * Math.cos(turn), b = m * s * to * Math.sin(turn); bx -= b * w.kx; bz -= b * w.kz; gx += (c * w.kx) / w.k; gz += (c * w.kz) / w.k; lost += 0.5 * s * s * (1 - m * m) * to * to; }
            return { gx, gz, hx, hz, left: Math.sqrt(lost), bx, bz, along };
        },
    };
}
