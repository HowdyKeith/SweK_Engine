// WebGLEngine/world/townNight.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townSky-selfcheck.mjs.
//
// THE REAL TIME AND WEATHER IN YOUR OWN TOWN (2026-12-30, the owner: "yes, start on the real time and weather in my own town"), the sums: where the sun really stands over that place (x east, z south, so it goes down over the houses it
// really goes down over), where street lamps may stand (guessed: the map seldom has them), which panes are windows, and how far one sees. Colours and hours are world/townDay.mjs's, kinds of weather world/townWeather.mjs's. ui/townSky.mjs draws it. Pure.
"use strict";
const rad = Math.PI / 180;
/** Which way the sun is, or, at night, a moon that stands opposite to it: { way, from, up }. from is the way its light comes, never from the very edge, which would make streaks. day: dayOf()'s; date: null for the day in March when it is up for twelve hours. */
export function sunWay(hour, day, lat, date = null) {
    const n = date ? (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 1)) / 86400000 : 80, tilt = date ? -23.44 * rad * Math.cos(2 * Math.PI * (n + 10) / 365.25) : 0, a = (hour - (day.rise + day.set) / 2) * 15 * rad, s = Math.sin(lat * rad), c = Math.cos(lat * rad);
    let way = [-Math.cos(tilt) * Math.sin(a), s * Math.sin(tilt) + c * Math.cos(tilt) * Math.cos(a), -(c * Math.sin(tilt) - s * Math.cos(tilt) * Math.cos(a))]; const up = way[1]; const h = ((hour % 24) + 24) % 24; if (h < day.rise - 1e-6 || h > day.set + 1e-6) way = way.map((v) => -v);
    const low = Math.max(0.14, way[1]), k = Math.sqrt((1 - low * low) / Math.max(1e-9, way[0] ** 2 + way[2] ** 2)); return { way, up, from: low === way[1] ? way : [way[0] * k, low, way[2] * k] };
}
/** Where street lamps stand: [[x, z]], along the streets where there are houses, first on one side and then on the other. None on a motorway, a footway or a drive, in a house or on a street. */
export function lampsAlong(plan, places, { apart = 38, most = 2500, near = 50 } = {}) {
    const C = 50, cell = (x, z) => `${Math.floor(x / C)},${Math.floor(z / C)}`, homes = new Map(), out = [], taken = new Map(), around = (m, x, z) => { const l = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) l.push(...(m.get(cell(x + i * C, z + j * C)) || [])); return l; }, put = (m, q) => { const k = cell(...q); if (!m.has(k)) m.set(k, []); m.get(k).push(q); }, by = (m, x, z, r) => around(m, x, z).some((q) => Math.hypot(q[0] - x, q[1] - z) < r); for (const h of plan.houses) put(homes, h.centre);
    for (const r of plan.roads) { if (r.foot || r.width < 5 || r.width >= 14) continue; let left = apart / 2, side = 1; for (let i = 1; i < r.line.length; i++) { const [ax, az] = r.line[i - 1], [bx, bz] = r.line[i], L = Math.hypot(bx - ax, bz - az); if (L < 0.01) continue; const ux = (bx - ax) / L, uz = (bz - az) / L; let d = left; for (; d < L; d += apart) { const o = side * (r.width / 2 + 1.7), x = ax + ux * d - uz * o, z = az + uz * d + ux * o; side = -side; if (Math.abs(x) < places.reach && Math.abs(z) < places.reach && places.free(x, z) && by(homes, x, z, near) && !by(taken, x, z, 20)) { out.push([x, z]); put(taken, [x, z]); if (out.length >= most) return out; } } left = d - L; } }
    return out;
}
/** A number for each corner of the windows' layer: which room a pane is, 0 to 1, by which it is lit sooner or later, and -1 on a door. colours: the layer's, six corners to a pane; glass: the colour of a window there. */
export function rooms(colours, glass) { const n = colours.length / 3, out = new Float32Array(n); for (let i = 0; i < n; i += 6) { const g = [0, 1, 2].every((k) => Math.abs(colours[i * 3 + k] - glass[k]) < 0.004), v = Math.sin((i / 6 + 1) * 12.9898) * 43758.5453; out.fill(g ? v - Math.floor(v) : -1, i, i + 6); } return out; }
/** How far one sees: { near, far } from the clear day's. From high up (away: metres to what is looked at) the weather may hide the horizon and not the town. */
export function sight(clear, now, away = 0) { const k = Math.exp(-(1.1 * (now.rain || 0) + 3.55 * (now.mist || 0))), far = Math.max(clear.far * k, away * 1.7 + (away ? 500 : 0)), near = Math.max(clear.near * k * (1 - 0.95 * (now.mist || 0)), away * 0.8); return { near: Math.min(near, far * 0.9), far }; }
