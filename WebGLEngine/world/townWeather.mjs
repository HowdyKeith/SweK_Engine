// WebGLEngine/world/townWeather.mjs -- 2026-12-24 -- CLOUD, RAIN, LIGHTNING AND WIND FOR A SCENE, WITHOUT A PICTURE. world/townScene.mjs draws it in avatar-town.html.
//
// From the backlog's rain-scene entries, by the route they name: nothing here is lifted.
//   lightning  the dielectric-breakdown model (Niemeyer, Pietronero and Wiesmann, 1984): a potential solves Laplace's equation on a grid with the channel held at 0 and the ground at
//              1, and the channel grows by one cell at a time where the field is strong, with probability field^ETA. ETA sets how much it branches.
//   its light  the Heidler return-stroke current (physics/discharge/heidler.mjs). The real one is over in a tenth of a millisecond; it is played SLOW times slower, to be seen.
//   thunder    each piece of the channel is heard after its own distance over the speed of sound, so a far bolt is late and a long one rumbles.
// NOT DONE HERE: the vendored cloud-lab clouds and trees from TreeGen (both stay in tools/ship/nextRounds.mjs), and a solve in three dimensions. Gate: tools/ship/townWorld-selfcheck.mjs.
"use strict";
import { rng } from "../physics/ocean/oceanSurface.mjs";
import { heidler } from "../physics/discharge/heidler.mjs";

export const KINDS = Object.freeze({
    fine: { label: "Fine", cover: 0.3, dark: 0, rain: 0, wind: 0.25, swell: 1, fog: [45, 230] }, cloudy: { label: "Cloudy", cover: 0.68, dark: 0.25, rain: 0, wind: 0.5, swell: 1.15, fog: [40, 190] },
    rain: { label: "Rain", cover: 0.88, dark: 0.5, rain: 0.6, wind: 0.7, swell: 1.3, fog: [25, 130] }, storm: { label: "Thunderstorm", cover: 1, dark: 0.75, rain: 1, wind: 1.25, swell: 1.6, fog: [22, 150] },
    // 2026-12-30 -- for the real weather (world/townRealWeather.mjs), and to be picked. snow: how much of it falls; white: how much of it lies
    snow: { label: "Snow", cover: 0.92, dark: 0.3, rain: 0, snow: 0.8, white: 1, mist: 0.6, wind: 0.35, swell: 1.1, fog: [18, 110] }, fog: { label: "Fog", cover: 0.8, dark: 0.35, rain: 0, mist: 1, wind: 0.12, swell: 0.9, fog: [4, 48] },
    // 2026-12-30, the owner: "can a weather option be to rain fire and catch the town on fire?" It is only ever chosen by hand. fire: how much of it falls (world/townFire.mjs burns the town)
    fire: { label: "Raining fire", cover: 0.95, dark: 0.5, rain: 0, fire: 1, wind: 0.6, swell: 1.2, fog: [24, 130] },
});
export const SOUND = 343, ETA = 1.7, SLOW = 550;
/** The weather between two kinds: k 0 is the first and 1 the second, so that a change comes on and does not switch. */
export const blend = (a, b, k) => ({ ...Object.fromEntries(["cover", "dark", "rain", "wind", "swell", "snow", "white", "fire", "mist"].map((n) => [n, (a[n] || 0) + ((b[n] || 0) - (a[n] || 0)) * k])), fog: a.fog.map((v, i) => v + (b.fog[i] - v) * k) });
/** The wind now: a mean with gusts on it, never still and never backwards. */
export const gust = (wind, t) => wind * (1 + 0.45 * Math.sin(t * 0.37) * Math.sin(t * 0.83 + 1) + 0.18 * Math.sin(t * 2.3));

/** A bolt from the top of a w x h grid to the bottom: { cells: [[x, y, parent index]], main: the indices from the ground back to the cloud }. Same seed, same bolt. */
export function growBolt(seed = 1, { w = 25, h = 34, eta = ETA, sweeps = 14 } = {}) {
    const rand = rng(seed), P = new Float64Array(w * h), held = new Uint8Array(w * h), cells = [], at = new Map(), id = (x, y) => y * w + x; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) P[id(x, y)] = y / (h - 1);
    const add = (x, y, from) => { at.set(id(x, y), cells.length); cells.push([x, y, from]); held[id(x, y)] = 1; P[id(x, y)] = 0; }; add(w >> 1, 0, -1); for (let x = 0; x < w; x++) { held[id(x, h - 1)] = 1; held[id(x, 0)] = 1; P[id(x, 0)] = 0; }
    for (let step = 0; step < w * h; step++) {
        for (let k = 0; k < sweeps; k++) for (let y = 1; y < h - 1; y++) for (let x = 0; x < w; x++) { const i = id(x, y); if (!held[i]) P[i] = (P[i - w] + P[i + w] + P[x ? i - 1 : i + 1] + P[x < w - 1 ? i + 1 : i - 1]) / 4; }
        const next = []; let sum = 0; for (let c = 0; c < cells.length; c++) { const [x, y] = cells[c]; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if ((!dx && !dy) || X < 0 || X >= w || Y < 1 || Y >= h || at.has(id(X, Y))) continue; const p = Math.max(0, P[id(X, Y)] / Math.hypot(dx, dy)) ** eta; if (p > 0) { sum += p; next.push([X, Y, c, sum]); } } }
        if (!next.length) break; const r = rand() * sum, [X, Y, c] = next.find((n) => n[3] >= r) || next[next.length - 1]; add(X, Y, c); if (Y === h - 1) break;
    }
    const main = []; for (let i = cells.length - 1; i >= 0; i = cells[i][2]) main.push(i); return { cells, main, w, h };
}
/** The bolt in the scene, in metres: line pieces [ax, ay, az, bx, by, bz, on the main channel?], hung from `top` metres down to the ground at (x, z). */
export function placeBolt(bolt, { x = 0, z = -120, top = 70, ground = 0 } = {}) {
    const main = new Set(bolt.main), k = (top - ground) / (bolt.h - 1), foot = bolt.cells[bolt.main[0]][0], p = ([X, Y]) => { const wob = ((X * 73 + Y * 151) % 17) / 17 - 0.5; return [x + (X - foot + wob * 0.8 * (Y < bolt.h - 1)) * k, top - Y * k, z + wob * k]; };
    return bolt.cells.flatMap((c, i) => (c[2] < 0 ? [] : [[...p(bolt.cells[c[2]]), ...p(c), main.has(i)]]));
}
/** How bright the flash is, 0 to 1, `s` seconds after the stroke: the Heidler current over its peak, played SLOW times slower, with a second stroke down the same channel. */
export function flash(s) { const one = (u) => (u <= 0 ? 0 : heidler(u / SLOW, 1, 1.9e-5, 4.85e-4) || 0); return Math.min(1, one(s) + 0.7 * one(s - 0.28)); }
/** When the thunder starts and how long it lasts, in seconds, for someone at `ear`: from the nearest piece of the channel and the farthest. */
export function thunder(pieces, ear) { const d = pieces.map((p) => Math.hypot(p[0] - ear.x, p[1] - ear.y, p[2] - ear.z)), near = Math.min(...d), far = Math.max(...d); return { after: near / SOUND, lasts: 0.8 + (far - near) / SOUND * 6, loud: Math.min(1, 45 / near) }; }
