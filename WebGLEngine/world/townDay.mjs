// WebGLEngine/world/townDay.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** THE HOURS OF AVATAR TOWN. *** 2026-12-30, the owner: "lets do 1 through 4", the second of which was day and night in the town, lit for noon at every hour since it was built. This is the hour without a picture: how high the sun or the moon is and
// where, what colours the sky, the haze and the light have, how many windows are lit and whether the street lamps are. world/townDayScene.mjs draws it, world/townScene.mjs's sky and weather take their colours from it.
//
//   dayOf(date, at)      when the sun comes up and goes down on this day of the year. at: { lat, lon }, where you live, if you have told SweK (2026-12-30; it is reckoned here and nobody is asked). Without it: 42 degrees from the equator, and which half of the world from when your clock is put forward
//   skyAt(hour, day)     everything above for one moment, colours as red, green, blue from 0 to 1, as they are to be seen
//   lampSpots(pieces)    where the lamp heads of the lit roads are
//
// At noon it is the town as it was, to the digit. Pure. Gate: tools/ship/townDay-selfcheck.mjs.
"use strict";

export const HOURS = Object.freeze({ real: { label: "The real time" }, morning: { label: "Morning", at: 7.2 }, noon: { label: "Noon", at: 12 }, sunset: { label: "Sunset", at: 17.55 }, night: { label: "Night", at: 21.5 } });
export const LATITUDE = 42, NOON = Object.freeze([14, 24, 11]);
const rad = Math.PI / 180, len = Math.hypot(...NOON), flat = Math.hypot(NOON[0], NOON[2]), EAST = [NOON[2] / flat, 0, -NOON[0] / flat];
export const ease = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** The sun over a place, to about two minutes; null when the clock is not that place's (someone far from home). Where it does not set or rise at all that day, all but a few minutes is day or night. */
function sunOf(date, { lat, lon }) {
    const n = (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 1)) / 86400000, g = 2 * Math.PI * (n + 0.5) / 365.25;
    const early = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)), tilt = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const noon = 12 - lon / 15 - early / 60 - date.getTimezoneOffset() / 60; if (Math.abs(noon - 12.4) > 3) return null; const c = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(tilt)) / (Math.cos(lat * rad) * Math.cos(tilt)), half = Math.max(0.1, Math.min(11.9, Math.acos(Math.max(-1, Math.min(1, c))) / rad / 15));
    return { rise: Math.max(0.05, noon - half), set: Math.min(23.95, noon + half) };
}
/** Sunrise and sunset, in hours of the clock on the wall. */
export function dayOf(date, at = null) {
    const real = at && Number.isFinite(at.lat) && Number.isFinite(at.lon) ? sunOf(date, at) : null; if (real) return real;
    const y = date.getFullYear(), winter = new Date(y, 0, 1).getTimezoneOffset(), summer = new Date(y, 6, 1).getTimezoneOffset(), forward = (Math.max(winter, summer) - date.getTimezoneOffset()) / 60, south = winter < summer;
    const n = (Date.UTC(y, date.getMonth(), date.getDate()) - Date.UTC(y, 0, 1)) / 86400000, tilt = -23.44 * Math.cos(2 * Math.PI * (n + 10) / 365.25) * (south ? -1 : 1), half = Math.acos(-Math.tan(LATITUDE * rad) * Math.tan(tilt * rad)) / rad / 15;
    return { rise: 12 + forward - half, set: 12 + forward + half };
}
export const hourOf = (date) => date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
/** How many of a hundred windows are lit, were it dark. */
export function windowsAt(hour) { const at = [[0, 0.3], [2, 0.08], [4.5, 0.06], [6.5, 0.45], [9, 0.35], [16, 0.4], [18.5, 0.75], [21.5, 0.7], [24, 0.3]], h = ((hour % 24) + 24) % 24, i = at.findIndex(([t]) => t > h), [a, p] = at[i - 1], [b, q] = at[i]; return p + (q - p) * (h - a) / (b - a); }

const DAY = { low: [0.61, 0.78, 0.90], mid: [0.72, 0.86, 0.95], top: [0.24, 0.50, 0.80], haze: [0x9c / 255, 0xc7 / 255, 0xe6 / 255], above: [0xea / 255, 0xf5 / 255, 1], below: [0x6d / 255, 0x7a / 255, 0x5a / 255], cloud: [1, 1, 1] };
const DUSK = { low: [0.98, 0.62, 0.40], mid: [0.90, 0.62, 0.55], top: [0.25, 0.32, 0.56], haze: [0.80, 0.60, 0.52], above: [1, 0.80, 0.70], below: [0.42, 0.36, 0.36], cloud: [1, 0.74, 0.62] };
const NIGHT = { low: [0.085, 0.12, 0.22], mid: [0.05, 0.08, 0.17], top: [0.012, 0.022, 0.07], haze: [0.07, 0.10, 0.18], above: [0.42, 0.54, 0.86], below: [0.16, 0.18, 0.26], cloud: [0.17, 0.20, 0.30] };

export function skyAt(hour, { rise = 6, set = 18 } = {}) {
    const h = ((hour % 24) + 24) % 24, long = set - rise, since = h >= rise && h <= set ? null : (h - set + 24) % 24, a = Math.PI * (since === null ? (h - rise) / long : since / (24 - long)), high = since === null ? Math.sin(a) : -Math.sin(a);
    const lit = ease(-0.16, 0.22, high), dusk = Math.exp(-(((high - 0.03) / 0.13) ** 2)), c = {}; for (const k of Object.keys(DAY)) c[k] = mix(mix(NIGHT[k], DAY[k], lit), DUSK[k], dusk * 0.85);
    // sun and moon go the same way over the town, by where the sun of noon always stood; a light from the very edge would only make streaks, so neither shines from lower than this
    const way = [0, 1, 2].map((i) => NOON[i] / len * Math.sin(a) + EAST[i] * Math.cos(a)), low = Math.max(0.14, way[1]), k = Math.sqrt((1 - low * low) / Math.max(1e-9, way[0] ** 2 + way[2] ** 2)), from = low === way[1] ? way : [way[0] * k, low, way[2] * k];
    const moon = since !== null, sunlight = ease(0, 0.2, high), moonlight = 0.17 * ease(0, 0.2, -high);
    return { hour: h, high, lit, dusk, night: 1 - lit, ...c, way, from, moon, light: moon ? [0.62, 0.74, 1] : mix([1, 0.56, 0.30], [1, 0xf1 / 255, 0xd6 / 255], ease(0.02, 0.5, high)), much: moon ? moonlight : sunlight, round: 0.34 + 0.66 * lit, stars: ease(0.02, 0.3, -high), lamps: 1 - ease(0.03, 0.16, high), windows: windowsAt(h) };
}

/** The heads of the lamps: [x, z], two on every lit road. `tile` is how many metres a tile is; HEAD is where they are on it, in tiles. */
export const HEAD = Object.freeze({ side: 0.375, high: 0.5 });
export const lampSpots = (pieces, tile) => pieces.filter((p) => /lightposts/.test(p.name)).flatMap((p) => [-1, 1].map((s) => [p.x + s * HEAD.side * tile * Math.cos(p.turn), p.z - s * HEAD.side * tile * Math.sin(p.turn)]));
/** The few lamps whose light is worked out for whoever stands at (x, z): the nearest, and how strongly each, so that one never jumps in or out. */
export function nearLamps(spots, x, z, many = 2) {
    const all = spots.map(([a, b]) => [Math.hypot(a - x, b - z), a, b]).sort((p, q) => p[0] - q[0]), edge = all[many] ? all[many][0] : Infinity; return all.slice(0, many).map(([d, a, b]) => ({ x: a, z: b, much: Math.min(ease(0, 3, edge - d), 1 - ease(16, 24, d)) }));
}
