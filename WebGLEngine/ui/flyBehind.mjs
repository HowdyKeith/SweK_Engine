// WebGLEngine/ui/flyBehind.mjs -- 2026-12-29 -- A CAMERA THAT FOLLOWS THE FLY: behind it and over it, with all of it in the picture, whichever way up it goes. Keith: "lets do 2 through 6" (3: the chase camera).
//   createBehind(more)   -> follow({ mid, at, f, u }, clear, dt) -> { eye, f, u, at, bf, bu, fov }: what ui/flyViews.mjs draws the fly by, and the game its picture.
//     mid: the middle of the fly; at: the ground under it; f, u: its ahead and its up, all in the game's units (a fly 53 long)
//     clear(a, b): how much of the way from a to b is free, 0 to 1. Nothing is ever between the camera and the fly, which is drawn over the picture: so where a wall is behind it the camera comes nearer, or looks from higher up
//   more: { slopes, back, level }: how steeply it may look down, the first is the best; how far off it would like to be; level: a game that only looks straight ahead (Doom)
//   mapNow(doom)         -> () => the map of the level that Doom has now (ui/flyDoomMap.mjs), found by its rooms, with the doors as they are; null where it cannot tell
// Pure but for what it was shown last. Gates: tools/ship/flyViews-selfcheck.mjs.
"use strict";
import { mapsOf, readMap } from "./flyDoomMap.mjs";
export const TALL = 0.5625;   // how high its picture is for its width, which is 90 degrees
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], go = (a, n, k) => [a[0] + k * n[0], a[1] + k * n[1], a[2] + k * n[2]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
export function createBehind({ slopes = [0.38, 0.75, 1.15], back = 92, level = false } = {}) {
    let slope = slopes[0], far = back, last = null;
    return function follow({ mid, at, f, u }, clear, dt = 1 / 30) {
        const way = (s) => go(f.map((x) => -x * Math.cos(s)), u, Math.sin(s)), free = (s, d) => { const k = clear(mid, go(mid, way(s), d + 8)); return Math.max(3, Math.min(d, k * (d + 8) - 8)); };
        /* put down elsewhere: it begins anew */ if (last && Math.hypot(...mid.map((x, i) => x - last[i])) > 200) { slope = slopes[0]; far = back; } last = mid;
        let best = slopes[0], room = 0; for (const s of slopes) { const d = free(s, back); if (d > room * 1.25) { best = s; room = d; } if (d > 0.75 * back) break; }
        const k = 1 - Math.exp(-5 * dt); slope += (best - slope) * k; const now = free(slope, back); far = Math.min(now, far + (now - far) * k);
        const eye = go(mid, way(slope), far); if (level) return { eye, f, u, at, bf: f, bu: u, fov: 2 * Math.atan(TALL) };
        /* near it, it looks at it, and from farther off at what is before it */ const near = Math.min(1, far / 80); const look = unit(go(go(mid, f, 28 * near * near), u, 5 * near).map((x, i) => x - eye[i])), up = unit(go(u, look, -dot(u, look))); return { eye, f: look, u: up, at, bf: f, bu: u, fov: 2 * Math.atan(TALL) };
    };
}

const SIZE = 22;   // words a room of Doom's takes in its memory
export { SIZE as ROOMS };
/** A map fits when nearly all its rooms are as high as the file has them: a few doors and lifts may have moved. */
export function mapNow(doom) {
    let map = null, base = 0, asked = -1e9, wrong = 0; const kept = new Map(), high = (m, i) => [m[base + SIZE * i] / 65536, m[base + SIZE * i + 1] / 65536];
    const fits = (M, me, room) => { const m = doom.memory, b = room - SIZE * M.sectorAt(me.x, me.y); let same = 0; if (b > 0) M.sectors.forEach((h, k) => { if (m[b + SIZE * k] === h[0] << 16 && m[b + SIZE * k + 1] === h[1] << 16) same++; }); if (same < 0.7 * M.sectors.length) return false; base = b; return true; };
    return () => {
        const me = doom.me, room = doom.room.sector; if (map && base + SIZE * map.sectorAt(me.x, me.y) === room) { wrong = 0; return map; } if (map && ++wrong < 8) return map;   /* on the line between two rooms */ if (doom.tics - asked < 70) return null; asked = doom.tics; map = null; wrong = 0;
        for (const name of mapsOf(doom.wad)) { let M = kept.get(name); if (M === undefined) { try { M = readMap(doom.wad, name); } catch (e) { M = null; } kept.set(name, M); } if (M && M.sectors.length > 1 && fits(M, me, room)) { M.heights = (i) => high(doom.memory, i); M.base = base; return map = M; } } return null;
    };
}
/** Where a Doom fly is and which way up, for the camera behind it. low: how far its feet are from its middle. */
export function placeIn(me, roll, flies) { const a = me.angle * Math.PI / 180, r = roll * Math.PI / 180, f = [Math.cos(a), Math.sin(a), 0], s = Math.sin(r), u = [-s * f[1], s * f[0], Math.cos(r)], mid = [me.x, me.y, me.z + 28 - (flies ? 0 : 12) * u[2]]; return { mid, f, u, at: go([me.x, me.y, me.z + 28], u, flies ? -8 : -28) }; }
/** How much of the way from a to b is free in such a map: no wall, floor or ceiling between. */
export function clearIn(map) {
    const open = (p) => { const h = map.heights(map.sectorAt(p[0], p[1])); return p[2] > h[0] + 3 && p[2] < h[1] - 3; };
    return (a, b) => { const N = 14; let k = 0; for (; k < N; k++) { const p = a.map((x, i) => x + (b[i] - x) * (k + 1) / N); if (!open(p) || !map.sight(a, p, 1)) break; } return k / N; };
}
