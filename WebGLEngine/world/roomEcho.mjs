// WebGLEngine/world/roomEcho.mjs -- 2026-12-28 -- WHAT A SCANNED ROOM SOUNDS LIKE: its echo, worked out from its shape and from how soft what is in it is.
//
// Keith picked "Add room echo", from what we had read in Svet. TAKEN FROM SVET AS IDEAS, NO CODE (github.com/IgorKonovalov/Svet, crates/svet-audio/src/acoustics/room.rs and reverb/mod.rs, MIT or Apache-2.0): rays go out
// from the ear evenly all round, and how far each goes gives the volume and the surface of the room one is in; Eyring's formula gives from those how long sound takes to die away, and how loud it is beside the sound
// itself. Svet plays that through a network of delays, among cubes of known stuff. Here it is written out as an impulse response, which a browser's ConvolverNode plays, and a scan is not a world of cubes:
//   A SCAN HAS HOLES AND A ROOM HAS NOT. Where a ray finds nothing it is stopped at the side of the box round the room, and a room with no ceiling in its scan is given one at 2.4 m or over. Only a doorway you cut lets sound
//   out: into the next room of the house, or away for good.
//   A SCAN DOES NOT SAY WHAT THINGS ARE MADE OF, so KINDS has three guesses for a whole room, in three bands (low, middle, high), such as give living rooms about half a second, as they have.
//   fanOf(rooms, ear)            rooms: [{ map (world/roomSurface.mjs's mapOf), size, at, doors }]. ear: x y z in the house's metres. { volume, surface, mfp, open, hits }
//   roomOf(fan, kind)            { volume, surface, mfp, open, bands: [{ alpha, t60, energy }], t60 (the middle band's) }
//   takesOf(fan, t60)            what KINDS guesses, found from a real room's own ringing instead (2026-12-28, Keith: "add clap test")
//   impulse(fan, room, o)        the echo of one clap: { left, right }, without the clap itself. o: { rate, ear, source, yaw, rand }
//   within(rooms, x, z)          the room somebody stands in, or null
// Pure: no sound, no clock, no Math.random (the caller gives one). Gate: tools/ship/roomEcho-selfcheck.mjs.
"use strict";
import { pass } from "../audio/roomRing.mjs";
import { fromRoom, toRoom } from "./roomSolid.mjs";

export const SPEED = 343, CEILING = 2.4, DOOR = 2.1, RAYS = 256;   // metres a second; metres; metres; how many ways one listens
export const KINDS = Object.freeze({ soft: { label: "soft: carpet, curtains, sofas", takes: [0.18, 0.28, 0.38] }, lived: { label: "furnished, like most rooms", takes: [0.16, 0.18, 0.22] }, bare: { label: "bare: tiles, or nearly empty", takes: [0.05, 0.06, 0.08] } });   // how much of the sound that meets it a surface keeps
export const kindOf = (k, takes = null) => (k === "none" || (k === MINE && whole3(takes)) || Object.hasOwn(KINDS, k) ? k : "lived");
export const MINE = "mine";   // as measured in the real room: `takes` found by takesOf
const whole3 = (t) => Array.isArray(t) && t.length === 3 && t.every((v) => v > 0 && v < 1);
const EDGES = [350, 2800], NEAR = 0.3, THIN = 0.15, TALKER = 2.5, TRIM = 0.5;   // Hz between the bands; what is nearer than this is oneself; how much of a cell must be there; a mouth sends its sound forward, so less of it round the room; and an echo out of loudspeakers seems louder than in a room
const tallOf = (r) => Math.max(CEILING, r.size[1]), inBox = (r, x, y, z, m = 0) => Math.abs(x) <= r.size[0] / 2 + m && Math.abs(z) <= r.size[2] / 2 + m && y >= -m && y <= tallOf(r) + m;
export function within(rooms, x, z) { for (const r of rooms) { const [u, v] = toRoom(x, z, r.at); if (inBox(r, u, 1, v)) return r; } return null; }

/** Evenly all round: a Fibonacci sphere. */
function ways(n) { const out = []; for (let i = 0; i < n; i++) { const y = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5)); out.push([r * Math.cos(a), y, r * Math.sin(a)]); } return out; }

/** The first thing of a room's scan on a ray, from cell to cell. p, d in the room's own metres. { t, cos } or null. */
function meet(map, p, d, most) {
    const { cell, cells: C, lo, hi } = map; let t0 = NEAR, t1 = most; for (let k = 0; k < 3; k++) { if (Math.abs(d[k]) < 1e-9) { if (p[k] < lo[k] - cell || p[k] > hi[k] + cell) return null; continue; } const a = (lo[k] - cell - p[k]) / d[k], b = (hi[k] + cell - p[k]) / d[k]; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } if (t0 >= t1) return null;
    const at = [0, 1, 2].map((k) => Math.floor((p[k] + t0 * d[k]) / cell)), step = d.map(Math.sign), by = d.map((v) => (v ? cell / Math.abs(v) : Infinity)), next = d.map((v, k) => (v ? ((at[k] + (v > 0 ? 1 : 0)) * cell - p[k]) / v : Infinity)); let t = t0, axis = [0, 1, 2].reduce((a, b) => (Math.abs(d[b]) > Math.abs(d[a]) ? b : a));
    while (t < t1) {
        const q = map.find(at[0], at[1], at[2]); if (q !== undefined && C[7 * q + 3] >= THIN) {
            const c = 7 * q, n = [C[c + 4], C[c + 5], C[c + 6]], l = Math.hypot(...n), far = (C[c] - p[0]) * d[0] + (C[c + 1] - p[1]) * d[1] + (C[c + 2] - p[2]) * d[2]; return { t: Math.max(NEAR, Math.min(t + 2 * cell, Math.max(t, far))), cos: Math.max(0.1, l > 0.5 ? Math.abs(n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / l : Math.abs(d[axis])) };
        }
        axis = next[0] <= next[1] && next[0] <= next[2] ? 0 : next[1] <= next[2] ? 1 : 2; t = next[axis]; next[axis] += by[axis]; at[axis] += step[axis];
    }
    return null;
}
/** Where a ray comes into the box of a room, or Infinity. */
function enters(r, p, d) {
    const [px, pz] = toRoom(p[0], p[2], r.at), [dx, dz] = toRoom(d[0] + r.at.x, d[2] + r.at.z, r.at), P = [px, p[1], pz], D = [dx, d[1], dz], L = [[-r.size[0] / 2, r.size[0] / 2], [0, tallOf(r)], [-r.size[2] / 2, r.size[2] / 2]]; let a = 0, b = Infinity;
    for (let k = 0; k < 3; k++) { if (Math.abs(D[k]) < 1e-9) { if (P[k] < L[k][0] || P[k] > L[k][1]) return Infinity; continue; } const u = (L[k][0] - P[k]) / D[k], v = (L[k][1] - P[k]) / D[k]; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); } return a < b ? a : Infinity;
}
/** Where a ray leaves the boxes of the house: { t, cos, open }. It goes on into the next room through a doorway, or where two scans lie over one another. */
function leaves(rooms, p, d) {
    let t = 0, cos = 1; for (let hop = 0; hop < 2 * rooms.length + 1; hop++) {
        let out = null; for (const r of rooms) {   // of the boxes one is in, the one left last
            const [px, pz] = toRoom(p[0], p[2], r.at), [dx, dz] = toRoom(d[0] + r.at.x, d[2] + r.at.z, r.at), P = [px, p[1], pz], D = [dx, d[1], dz]; if (!inBox(r, P[0] + (t + 1e-4) * D[0], P[1] + (t + 1e-4) * D[1], P[2] + (t + 1e-4) * D[2], 1e-3)) continue;
            const L = [[-r.size[0] / 2, r.size[0] / 2], [0, tallOf(r)], [-r.size[2] / 2, r.size[2] / 2]]; let e = Infinity, face = 0; for (let k = 0; k < 3; k++) if (Math.abs(D[k]) > 1e-9) { const a = (L[k][D[k] > 0 ? 1 : 0] - P[k]) / D[k]; if (a < e) { e = a; face = k; } } if (!out || e > out.e) out = { e, cos: Math.abs(D[face]), side: face !== 1, face, to: Math.sign(D[face]), x: P[0] + e * D[0], y: P[1] + e * D[1], z: P[2] + e * D[2], r };
        }
        if (!out) return { t: Math.max(t, NEAR), cos: Math.max(0.1, cos), open: false }; t = Math.max(t, out.e); cos = out.cos;
        const door = out.side && out.y < DOOR && out.r.doors.some((q) => Math.hypot(out.x - q.x, out.z - q.z) < q.r); if (!door) return { t: Math.max(t, NEAR), cos: Math.max(0.1, cos), open: false };
        const [X, Z] = fromRoom(out.x + (out.face === 0 ? 0.4 * out.to : 0), out.z + (out.face === 2 ? 0.4 * out.to : 0), out.r.at), beyond = rooms.find((r) => { const [u, v] = toRoom(X, Z, r.at); return r !== out.r && inBox(r, u, out.y, v); }), on = beyond ? enters(beyond, p, d) : Infinity;   // straight across the wall, however slantwise the ray goes
        if (!(on < t + 3)) return { t: Math.max(t, NEAR), cos: 1, open: true }; t = Math.max(t, on);
    }
    return { t: Math.max(t, NEAR), cos: Math.max(0.1, cos), open: false };
}
/** Listens all round. null when one is in none of the rooms. */
export function fanOf(rooms, ear, { rays = RAYS } = {}) {
    if (!within(rooms, ear[0], ear[2])) return null; const hits = []; let r3 = 0, w = 0, open = 0;
    for (const d of ways(rays)) {
        let h = leaves(rooms, ear, d); for (const r of rooms) if (r.map) { const [px, pz] = toRoom(ear[0], ear[2], r.at), [dx, dz] = toRoom(d[0] + r.at.x, d[2] + r.at.z, r.at), m = meet(r.map, [px, ear[1], pz], [dx, d[1], dz], h.t); if (m && m.t < h.t) h = { ...m, open: false }; }
        const a = h.t * h.t / h.cos; r3 += h.t ** 3; w += a; if (h.open) open += a; hits.push({ d, t: h.t, open: h.open });
    }
    const volume = 4 * Math.PI * r3 / (3 * rays), surface = 4 * Math.PI * w / rays; return { volume, surface, mfp: 4 * volume / surface, open: open / w, hits };
}
/** What such a room does with sound. energy: of the whole echo, beside the sound itself heard from a metre away. */
export function roomOf(fan, kind = "lived", takes = null) {
    const { volume: V, surface: S, mfp, open } = fan, bands = (kind === MINE && whole3(takes) ? takes : KINDS[Object.hasOwn(KINDS, kind) ? kind : "lived"].takes).map((a) => {
        const alpha = Math.min(0.98, a * (1 - open) + open), t60 = Math.max(0.08, Math.min(4, 0.161 * V / (-S * Math.log(1 - alpha)))); return { alpha, t60, energy: Math.min(16, 16 * Math.PI * (1 - alpha) / (S * alpha)) };
    }); return { volume: V, surface: S, mfp, open, bands, t60: bands[1].t60 };
}
/** How much its surfaces keep, from how long the real room was heard to ring (audio/roomRing.mjs): the other way round. A band that could not be heard is taken to be to the middle one as in a furnished room. */
export function takesOf(fan, t60) {
    const { volume: V, surface: S, open } = fan, of = (t) => Math.max(0.005, Math.min(0.95, (1 - Math.exp(-0.161 * V / (S * t)) - open) / (1 - open))), mid = of(t60[1]), L = KINDS.lived.takes; return t60.map((t, b) => (t ? of(t) : Math.min(0.95, mid * L[b] / L[1])));
}
/** yaw: the way one looks, so that a wall on the left is heard there. The sound itself is taken to be as loud from here as from a metre: a voice in the town is not made softer by going away, so its echo is made louder. */
export function impulse(fan, room, { rate = 48000, ear, source, yaw = 0, rand }) {
    const long = Math.min(4, Math.max(...room.bands.map((b) => b.t60))), n = Math.ceil(long * rate), out = [new Float32Array(n), new Float32Array(n)], far = Math.max(0.5, Math.min(4, Math.hypot(...ear.map((v, k) => v - source[k])))), loud = TRIM * far * far / TALKER, one = 2 * room.mfp / SPEED;
    // what comes after more than one wall: noise that dies away, each band at its own pace
    for (const o of out) {
        const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = 2 * rand() - 1; const cut = (y, f, high) => pass(pass(y, rate, f, high), rate, f, high), up = cut(x, EDGES[0], true), parts = [cut(x, EDGES[0], false), cut(up, EDGES[1], false), cut(up, EDGES[1], true)];   // cut steeply: what leaks out of a band that rings long would be all one hears of a short one
        room.bands.forEach((q, j) => { const p = parts[j], fall = Math.log(1000) / (q.t60 * rate); let sum = 0; for (let i = 0; i < n; i++) { const g = Math.min(1, i / (one * rate)) * Math.exp(-fall * i) * Math.min(1, (n - i) / (0.05 * n)); p[i] *= g; sum += g * g; } const much = Math.sqrt(3 * loud * q.energy * (1 - q.alpha) / sum); for (let i = 0; i < n; i++) o[i] += much * p[i]; });   // 3: such noise has a third of the energy of ones
    }
    // what comes after one: from where each ray met something, later the longer the way round is. A share alpha of all the echo, as in 1 + q + q q...
    const { alpha, energy } = room.bands[1], c = Math.cos(yaw), s = Math.sin(yaw), first = fan.hits.filter((h) => !h.open).map((h) => { const H = h.d.map((v, k) => ear[k] + h.t * v), back = Math.max(NEAR, Math.hypot(...H.map((v, k) => v - source[k]))); return { late: Math.max(0, (h.t + back - far) / SPEED), w: 1 / (back * back), side: h.d[0] * c - h.d[2] * s }; }), all = first.reduce((q, h) => q + h.w, 0);
    for (const h of first) { const i = Math.round((h.late + 0.0004 * rand()) * rate); if (i >= n) continue; const g = Math.sqrt(loud * energy * alpha * h.w / all) * (rand() < 0.5 ? -1 : 1); out[0][i] += g * Math.sqrt(1 - 0.6 * h.side); out[1][i] += g * Math.sqrt(1 + 0.6 * h.side); }
    return { left: out[0], right: out[1], energy: loud * room.bands[1].energy };
}
