// WebGLEngine/world/townWeather.mjs -- 2026-12-24 -- CLOUD, RAIN, LIGHTNING AND WIND FOR A SCENE, WITHOUT A PICTURE. world/townScene.mjs draws it in avatar-town.html.
//
// From the backlog's rain-scene entries, by the route they name: nothing here is lifted.
//   lightning  grows in world/bolt3d.mjs (until 2027-01-02 a flat one grew here).
//   its light  the Heidler return-stroke current (physics/discharge/heidler.mjs). The real one is over in a tenth of a millisecond; it is played SLOW times slower, to be seen.
//   thunder    each piece of the channel is heard after its own distance over the speed of sound, so a far bolt is late and a long one rumbles.
// NOT DONE HERE: trees from TreeGen (tools/ship/nextRounds.mjs). Gate: tools/ship/townWorld-selfcheck.mjs.
"use strict";
import { heidler } from "../physics/discharge/heidler.mjs";

export const KINDS = Object.freeze({
    fine: { label: "Fine", cover: 0.3, dark: 0, rain: 0, wind: 0.25, swell: 1, fog: [45, 230] }, cloudy: { label: "Cloudy", cover: 0.68, dark: 0.25, rain: 0, wind: 0.5, swell: 1.15, fog: [40, 190] },
    rain: { label: "Rain", cover: 0.88, dark: 0.5, rain: 0.6, wind: 0.7, swell: 1.3, fog: [25, 130] }, storm: { label: "Thunderstorm", cover: 1, dark: 0.75, rain: 1, wind: 1.25, swell: 1.6, fog: [22, 150] },
    // 2026-12-30 -- for the real weather (world/townRealWeather.mjs), and to be picked. snow: how much of it falls; white: how much of it lies
    snow: { label: "Snow", cover: 0.92, dark: 0.3, rain: 0, snow: 0.8, white: 1, mist: 0.6, wind: 0.35, swell: 1.1, fog: [18, 110] }, fog: { label: "Fog", cover: 0.8, dark: 0.35, rain: 0, mist: 1, wind: 0.12, swell: 0.9, fog: [4, 48] },
    // 2026-12-30, the owner: "can a weather option be to rain fire and catch the town on fire?" It is only ever chosen by hand. fire: how much of it falls (world/townFire.mjs burns the town)
    fire: { label: "Raining fire", cover: 0.95, dark: 0.5, rain: 0, fire: 1, wind: 0.6, swell: 1.2, fog: [24, 130] },
});
export const SOUND = 343, SLOW = 550;
/** The weather between two kinds: k 0 is the first and 1 the second, so that a change comes on and does not switch. */
export const blend = (a, b, k) => ({ ...Object.fromEntries(["cover", "dark", "rain", "wind", "swell", "snow", "white", "fire", "mist"].map((n) => [n, (a[n] || 0) + ((b[n] || 0) - (a[n] || 0)) * k])), fog: a.fog.map((v, i) => v + (b.fog[i] - v) * k) });
/** The wind now: a mean with gusts on it, never still and never backwards. */
export const gust = (wind, t) => wind * (1 + 0.45 * Math.sin(t * 0.37) * Math.sin(t * 0.83 + 1) + 0.18 * Math.sin(t * 2.3));

/** How bright the flash is, 0 to 1, `s` seconds after the stroke: the Heidler current over its peak, played SLOW times slower, with a second stroke down the same channel. */
export function flash(s) { const one = (u) => (u <= 0 ? 0 : heidler(u / SLOW, 1, 1.9e-5, 4.85e-4) || 0); return Math.min(1, one(s) + 0.7 * one(s - 0.28)); }
/** When the thunder starts and how long it lasts, in seconds, for someone at `ear`: from the nearest piece of the channel and the farthest. */
export function thunder(pieces, ear) { const d = pieces.map((p) => Math.hypot(p[0] - ear.x, p[1] - ear.y, p[2] - ear.z)), near = Math.min(...d), far = Math.max(...d); return { after: near / SOUND, lasts: 0.8 + (far - near) / SOUND * 6, loud: Math.min(1, 45 / near) }; }
