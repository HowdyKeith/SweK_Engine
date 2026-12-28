// WebGLEngine/world/roomLevel.mjs -- 2026-12-28 -- YOUR SCANNED ROOM AS A LEVEL FOR QUAKE: what of a scan is solid, how it looks, and where things stand in it. world/quakeBsp.mjs makes the file.
//
// Keith: "Let's do 2 through 5" (your scanned room as a Quake level). A scan is a skin with holes, noise and nothing behind it; a level must be closed, and its walls thick. So the scan is laid over cells of 10 cm (CELL), and:
//   (or of 5 cm: `fine`, 2026-12-28, Keith: "a better room level"; roomLevel() tries that first. The game's sizes stay: 10 cm are 16 of its units.)
//   solid is a cell that the skin goes through; specks are dropped, pits of one cell filled; the floor is made flat; round it all there is a box, as high as the scan.
//   WHERE THE SCAN SAW NOTHING IS STONE: columns of cells with neither floor nor anything over it, as far as they reach from the outside. Else there would be a passage behind every wall. What cannot be reached from inside is stone as well.
// IN IT YOU ARE SMALL: a cell is as wide as half a player, so in a room of your own he is as tall as a cat that sits (35 cm), climbs onto the bed and walks under the table. At life size he would not have got between a bed and the wall.
// A house so large that its cells would be too many has larger ones. Pure. Gate: tools/ship/quakeRoom-selfcheck.mjs.
"use strict";
import { UNIT, DOT, HIGH, bodyGrid, BODIES, bspOf } from "./quakeBsp.mjs"; import { fromRoom, together } from "./roomSolid.mjs";
export const CELL = 0.1, WIDE = 110, LOW = 0.07, FLAT = 0.15;   // metres of a cell; cells across at most; what is lower than this is the floor, and what is lower than that says that there is one
const SUBS = UNIT / DOT, PLAIN = [150, 146, 138];

/** Points all over the skin of the rooms, in the house's metres: see(x, y, z, r, g, b), or without a colour (r null). rooms: [{ soup: { positions, indices|null, colors|null }, at }]. */
function walk(rooms, step, see) {
    for (const { soup: { positions: P, indices: I, colors: C }, at } of rooms) {
        const put = (x, y, z, r, g, b) => { const [u, v] = fromRoom(x, z, at); see(u, y, v, r, g, b); };
        if (!I) { for (let i = 0; i + 2 < P.length; i += 3) put(P[i], P[i + 1], P[i + 2], C ? C[i] : null, C ? C[i + 1] : 0, C ? C[i + 2] : 0); continue; }
        for (let t = 0; t + 2 < I.length; t += 3) {
            const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2], long = Math.max(Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]), Math.hypot(P[b] - P[c], P[b + 1] - P[c + 1], P[b + 2] - P[c + 2]), Math.hypot(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2])), n = Math.min(600, Math.max(1, Math.ceil(long / step)));
            for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v, m = (A, k) => w * A[a + k] + u * A[b + k] + v * A[c + k]; put(m(P, 0), m(P, 1), m(P, 2), C ? m(C, 0) : null, C ? m(C, 1) : 0, C ? m(C, 2) : 0); }
        }
    }
}
/** Fills what is reached from `from` (a list of cells) through cells that are open. Returns which. */
function flood(open, X, Y, Z, from) { const seen = new Uint8Array(open.length), q = []; for (const i of from) if (open[i] && !seen[i]) { seen[i] = 1; q.push(i); } while (q.length) { const i = q.pop(), x = i % X, y = Math.floor(i / X) % Y, z = Math.floor(i / X / Y); for (const [ok, j] of [[x > 0, i - 1], [x < X - 1, i + 1], [y > 0, i - X], [y < Y - 1, i + X], [z > 0, i - X * Y], [z < Z - 1, i + X * Y]]) if (ok && open[j] && !seen[j]) { seen[j] = 1; q.push(j); } } return seen; }

/** rooms: see walk; doors in them are cut already. Returns { nx, ny, nz, solid, cell, paint, spots, entities, size } for bspOf, or throws what is wrong in words. */
export function levelOf(rooms, { cell = 0, name = "My room", fine = false } = {}) {
    const K = fine ? 2 : 1, U = UNIT / K, DOTS = DOT / K, dots = rooms.every((r) => !r.soup.indices); if (fine && dots) throw new Error("dots alone are too few for small cells");
    if (!rooms.length) throw new Error("there is no scanned room"); const box = together(rooms.map((r) => ({ size: r.size, at: r.at }))), w = Math.max(cell || CELL, box.size[0] / WIDE, box.size[2] / WIDE) / K, nx = Math.max(6, Math.ceil(box.size[0] / w - 0.2)), ny = Math.max(6, Math.ceil(box.size[2] / w - 0.2)), high = Math.min(6, Math.max(2.2, box.size[1])), nz = Math.max(8, Math.ceil(high / w - 0.2)), n = nx * ny * nz, at = (x, y, z) => x + nx * (y + ny * z);
    // ---- the skin: how much of it is in each cell, and its colours, in dots a quarter of a cell wide
    const much = new Uint16Array(n), floor = new Uint8Array(nx * ny), paintAt = new Map(), rough = new Map(), put = (m, k, r, g, b) => { const p = m.get(k); if (p) { p[0] += r; p[1] += g; p[2] += b; p[3]++; } else m.set(k, [r, g, b, 1]); }, FX = nx * SUBS, FY = ny * SUBS, dot = (x, y, z) => x + 4 + (FX + 8) * (y + 4 + (FY + 8) * (z + 4));
    walk(rooms, w / SUBS, (hx, hy, hz, r, g, b) => {
        const u = (hx - box.x) / w + nx / 2, v = (box.z - hz) / w + ny / 2, t = hy / w, x = Math.min(nx - 1, Math.max(0, Math.floor(u))), y = Math.min(ny - 1, Math.max(0, Math.floor(v))); if (Math.abs(u - x - 0.5) > 1.5 || Math.abs(v - y - 0.5) > 1.5 || hy > high + w) return;
        if (r !== null) { const a = Math.floor(u * SUBS), c = Math.floor(v * SUBS), d = Math.floor(t * SUBS); if (a >= -4 && c >= -4 && d >= -4 && a < FX + 4 && c < FY + 4) { put(paintAt, dot(a, c, d), r, g, b); put(rough, dot(a >> 3, c >> 3, d >> 3), r, g, b); } }
        if (hy < FLAT) floor[x + nx * y] = 1; if (hy >= LOW && t < nz) much[at(x, y, Math.floor(t))]++;
    });
    const solid = new Uint8Array(n), some = Array.from(much).filter(Boolean).sort((a, b) => a - b), least = !dots ? 3 : some[some.length >> 1] < 9 ? 1 : 2; for (let i = 0; i < n; i++) solid[i] = much[i] >= least ? 1 : 0;   // where dots are few, one is enough: else a wardrobe had holes and was hollow
    for (let z = 2 * K - 1; z > 0; z--) for (let i = 0; i < nx * ny; i++) if (solid[i + z * nx * ny]) solid[i + (z - 1) * nx * ny] = 1;   // what begins so near the floor stands on it: nobody fits under it, and a slit there let the emptiness in
    // ---- noise: what hangs together over few cells and touches nothing; and pits
    const seen = new Uint8Array(n); for (let i = 0; i < n; i++) if (solid[i] && !seen[i]) { const list = [i]; seen[i] = 1; let low = false; for (let k = 0; k < list.length; k++) { const j = list[k], x = j % nx, y = Math.floor(j / nx) % ny, z = Math.floor(j / nx / ny); if (z === 0) low = true; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const X = x + a, Y = y + b, Z = z + c; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const m = at(X, Y, Z); if (solid[m] && !seen[m]) { seen[m] = 1; list.push(m); } } } if (list.length < K * K * (low ? 3 : 6)) for (const j of list) solid[j] = 0; }
    // small cells find the small holes of a scan, and through one a wardrobe is hollow: a gap of one or two between solids is closed. And a crumb that sits on a wall goes
    if (fine) { const gaps = (len, step, starts) => { for (const s of starts) { let last = -9; for (let i = 0; i < len; i++) if (solid[s + i * step]) { if (i - last > 1 && i - last <= 3) for (let j = last + 1; j < i; j++) shut.push(s + j * step); last = i; } } }, shut = [], X = [], Y = [], Z = []; for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) X.push(at(0, y, z)); for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) Y.push(at(x, 0, z)); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) Z.push(at(x, y, 0)); gaps(nx, 1, X); gaps(ny, nx, Y); gaps(nz, nx * ny, Z); for (const i of shut) solid[i] = 1; }
    const S = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? 1 : solid[at(x, y, z)]); if (fine) { const crumbs = []; for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (solid[at(x, y, z)] && S(x - 1, y, z) + S(x + 1, y, z) + S(x, y - 1, z) + S(x, y + 1, z) + S(x, y, z - 1) + S(x, y, z + 1) <= 1) crumbs.push(at(x, y, z)); for (const i of crumbs) solid[i] = 0; }
    // a table whose top lies where one small cell ends and the next begins was a patchwork: of the cells that lie on a surface, those of the lesser kind go with the more, as far as 20 cm about them
    if (fine) for (let again = 0; again < 3; again++) for (const [axis, u, v] of [[2, 0, 1], [0, 1, 2], [1, 0, 2]]) {
        const N = [nx, ny, nz], step = [1, nx, nx * ny], skin = new Int8Array(n); for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const c = [x, y, z], i = at(x, y, z), k = c[axis]; if (k === 0 || k === N[axis] - 1) continue; const a = solid[i - step[axis]], b = solid[i + step[axis]]; if (a !== b) skin[i] = solid[i] ? 1 : -1; }
        const flip = []; for (let i = 0; i < n; i++) if (skin[i]) { const c = [i % nx, Math.floor(i / nx) % ny, Math.floor(i / nx / ny)], way = solid[i - step[axis]]; let sum = 0; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { if (c[u] + a < 0 || c[v] + b < 0 || c[u] + a >= N[u] || c[v] + b >= N[v]) continue; const j = i + a * step[u] + b * step[v]; if (skin[j] && solid[j - step[axis]] === way) sum += skin[j]; } if (sum * skin[i] < 0) flip.push(i); } for (const i of flip) solid[i] ^= 1;
    }
    const round = (x, y, z) => S(x - 1, y, z) + S(x + 1, y, z) + S(x, y - 1, z) + S(x, y + 1, z) + S(x, y, z - 1) + S(x, y, z + 1); for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (!solid[at(x, y, z)] && round(x, y, z) >= 5) solid[at(x, y, z)] = 1;
    // ---- what the scan never saw
    const known = new Uint8Array(nx * ny); for (let i = 0; i < n; i++) if (solid[i]) known[i % (nx * ny)] = 1; let share = 0; for (const f of floor) share += f; const inside = (x, y) => floor[x + nx * y] || known[x + nx * y];
    if (share > 0.15 * nx * ny) { const blank = new Uint8Array(nx * ny); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let near = 0; for (let a = -K; a <= K; a++) for (let b = -K; b <= K; b++) if (x + a >= 0 && y + b >= 0 && x + a < nx && y + b < ny && floor[x + a + nx * (y + b)]) near++; blank[x + nx * y] = !inside(x, y) && near < 2 * K * (K + 1) + 1 ? 1 : 0; } const edge = []; for (let x = 0; x < nx; x++) edge.push(x, x + nx * (ny - 1)); for (let y = 0; y < ny; y++) edge.push(nx * y, nx * y + nx - 1); const out = flood(blank, nx, ny, 1, edge); for (let i = 0; i < n; i++) if (out[i % (nx * ny)]) solid[i] = 1; }
    // ---- the largest piece of it that a player gets about in; the rest is stone
    const G = bodyGrid({ nx, ny, nz, solid, unit: U }, BODIES[0]), free = G.solid.map((s) => 1 - s), done = new Uint8Array(free.length); let best = null, most = 0; for (let i = 0; i < free.length; i++) if (free[i] && !done[i]) { const f = flood(free, G.X, G.Y, G.Z, [i]); let k = 0; for (let j = i; j < f.length; j++) if (f[j]) { k++; done[j] = 1; } if (k > most) { most = k; best = f; } }
    if (most < 60 * K * K) throw new Error("there is no room to stand in this scan"); const cellOf = (i) => [i % G.X - 1, Math.floor(i / G.X) % G.Y - 1, Math.floor(Math.floor(i / G.X / G.Y) / G.per) - 1], open = solid.map((s) => 1 - s), first = []; for (let i = 0; i < best.length; i++) if (best[i]) first.push(at(...cellOf(i))); const reached = flood(open, nx, ny, nz, first); for (let i = 0; i < n; i++) if (!reached[i]) solid[i] = 1;
    // ---- places to stand: on something, with a little air about; the floor before the furniture, and as far from one another as they can be
    const stands = []; for (let i = G.X * G.Y; i < best.length; i++) if (best[i] && !best[i - G.X * G.Y]) { const [x, y] = cellOf(i), z = Math.floor(i / G.X / G.Y); let air = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const j = i + K * (a + G.X * b); if (best[j]) air++; } if (air >= 5) stands.push({ p: [U * (x + 0.5 - nx / 2), U * (y + 0.5 - ny / 2), (z - G.per) * HIGH], air, low: z - G.per <= 3 }); }
    if (!stands.length) throw new Error("there is no room to stand in this scan"); const spots = [], far = stands.map(() => Infinity), apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); const lows = stands.some((s) => s.low); let pick = 0, score = -Infinity; stands.forEach((s, i) => { const v = (s.low || !lows ? 1000 : 0) + 20 * s.air - Math.hypot(s.p[0], s.p[1]) / 8; if (v > score) { score = v; pick = i; } });
    while (spots.length < 24) { const s = stands[pick]; spots.push(s); let next = -1, d = 0; stands.forEach((q, i) => { far[i] = Math.min(far[i], apart(q.p, s.p)); const v = far[i] * (q.low ? 1 : 0.75); if (v > d) { d = v; next = i; } }); if (next < 0 || far[next] < 72) break; pick = next; }
    // ---- its colours
    const mean = (p) => [p[0] / p[3] * 255, p[1] / p[3] * 255, p[2] / p[3] * 255], cx = U * nx / 2, cy = U * ny / 2, coloured = paintAt.size > 0;
    const colour = (x, y, z, axis, way) => {   // of the skin nearest to that dot: into the wall first, for that is where it was
        const a = Math.floor((x + cx) / DOTS - (axis === 0 ? way * 0.5 : 0)), b = Math.floor((y + cy) / DOTS - (axis === 1 ? way * 0.5 : 0)), c = Math.floor(z / DOTS - (axis === 2 ? way * 0.5 : 0)); if (coloured) { const own = a < -4 || b < -4 || c < -4 || a >= FX + 4 || b >= FY + 4 ? null : paintAt.get(dot(a, b, c)); if (own) return mean(own); for (let r = 0; r < 2; r++) for (let d = 0; d <= SUBS + 1; d++) for (const s of d ? [d, -d] : [0]) { let sum = null; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const q = axis === 0 ? [a - way * s, b + i, c + j] : axis === 1 ? [a + i, b - way * s, c + j] : [a + i, b + j, c - way * s], p = q[0] < -4 || q[1] < -4 || q[2] < -4 || q[0] >= FX + 4 || q[1] >= FY + 4 ? null : paintAt.get(dot(...q)); if (p) { sum = sum || [0, 0, 0, 0]; for (let k = 0; k < 4; k++) sum[k] += p[k]; } } if (sum) return mean(sum); }
            for (let r = 0; r < 3; r++) { const sum = [0, 0, 0, 0]; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { const q = rough.get(dot((a >> 3) + i, (b >> 3) + j, (c >> 3) + k)); if (q) for (let l = 0; l < 4; l++) sum[l] += q[l]; } if (sum[3]) return mean(sum); } }
        const light = axis === 2 ? (way > 0 ? 0.8 : 1.1) : axis === 0 ? 0.95 : 0.87; return PLAIN.map((v) => v * light);   // no colours: each side a little different, or one saw no corners
    };
    const light = lightOf({ nx, ny, nz, solid }, w), deep = coloured ? 0.55 : 1, paint = (x, y, z, axis, way) => { const c = colour(x, y, z, axis, way), k = 1 - deep + deep * light((x + cx) / U, (y + cy) / U, z / U, axis, way); return [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)]; };
    return { nx, ny, nz, solid, unit: U, cell: w, light, paint, spots, size: [nx * w, nz * w, ny * w], entities: thingsIn(spots, name) };
}

/** LIGHT AND SHADOW (2026-12-28, Keith: "a better room level"): how light it is on a wall, 1 being plain, darker where little of the room is to be seen from it (corners, under the table) and where a lamp under the middle of the ceiling does not reach.
 * A scan has the light of the day it was made in its colours, so there it is laid on by half. Asked for a point in cells, which way the wall lies (0 1 2) and faces (1 -1); found once for each cell of wall, and between cells it goes over from one to the next. */
export function lightOf({ nx, ny, nz, solid }, w) {
    const S = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz || solid[x + nx * (y + ny * z)] === 1, far = 1.2 / w, known = new Map(), RAYS = 28, turn = Math.PI * (3 - Math.sqrt(5)), dirs = Array.from({ length: RAYS }, (_, i) => { const r = Math.sqrt((i + 0.5) / RAYS); return [r * Math.cos(i * turn), r * Math.sin(i * turn), Math.sqrt(1 - r * r)]; });
    let top = nz; const mid = [nx / 2, ny / 2]; let best = Infinity, lamp = [mid[0], mid[1], nz - 1]; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let z = nz - 1; while (z > 0 && S(x, y, z)) z--; const d = Math.hypot(x - mid[0], y - mid[1]) + 3 * (top - z); if (!S(x, y, z) && d < best) { best = d; lamp = [x + 0.5, y + 0.5, z + 0.2]; } }
    const wide = 0.25 / w, lamps = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [lamp[0] + a * wide, lamp[1] + b * wide, lamp[2]]);
    const run = (p, d, most) => { for (let t = 0.5; t < most; t += 0.7) if (S(Math.floor(p[0] + t * d[0]), Math.floor(p[1] + t * d[1]), Math.floor(p[2] + t * d[2]))) return t; return most; };
    const of = (c, axis, way) => {   // c: the open cell before the wall
        const key = (c[0] + nx * (c[1] + ny * c[2])) * 6 + axis * 2 + (way > 0 ? 1 : 0); if (known.has(key)) return known.get(key); const p = c.map((v) => v + 0.5), [u, v] = [[1, 2], [0, 2], [0, 1]][axis]; let open = 0; for (const [a, b, h] of dirs) { const d = [0, 0, 0]; d[axis] = way * h; d[u] = a; d[v] = b; open += run(p, d, far) / far; }
        let lit = 0; for (const l of lamps) { const d = l.map((x, i) => x - p[i]), n = Math.hypot(...d) || 1, e = d.map((x) => x / n), k = e[axis] * way; if (k > 0 && run(p, e, n - 1) >= n - 1) lit += 0.4 + 0.6 * k; } const s = 0.25 + 0.55 * open / RAYS + 0.4 * lit / lamps.length; known.set(key, s); return s;
    };
    const q = [0, 0, 0], b = [0, 0, 0], wall = (axis, way) => { b[0] = q[0]; b[1] = q[1]; b[2] = q[2]; b[axis] -= way; return !S(q[0], q[1], q[2]) && S(b[0], b[1], b[2]); };
    return (x, y, z, axis, way) => {
        const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, at = axis === 0 ? x : axis === 1 ? y : z, e = (u ? y : x) - 0.5, f = (v === 1 ? y : z) - 0.5, i = Math.floor(e), j = Math.floor(f), r = e - i, s = f - j; let sum = 0, all = 0;
        for (let n = 0; n < 4; n++) { const k = (n & 1 ? r : 1 - r) * (n & 2 ? s : 1 - s); if (!(k > 0)) continue; q[axis] = Math.round(at) + (way > 0 ? 0 : -1); q[u] = i + (n & 1); q[v] = j + (n >> 1); if (wall(axis, way)) { sum += k * of(q, axis, way); all += k; } } return all > 0 ? sum / all : 1;
    };
}
/** The level and its file: of small cells, 5 cm, if the scan and the game allow it, else of the larger ones. */
export function roomLevel(rooms, { name = "My room", palette = null } = {}) {
    for (const fine of [true, false]) try { const level = levelOf(rooms, { name, fine }), made = bspOf({ ...level, palette }); return { level, ...made }; } catch (e) { if (!fine) throw e; }
}

const THINGS = ["weapon_nailgun", "item_health", "item_shells", "item_spikes", "weapon_supershotgun", "item_health", "item_armor1", "item_shells", "item_spikes", "item_health"], BEASTS = ["monster_army", "monster_knight", "monster_army"];
/** What stands in it: the first place is where you begin, near the middle; the next are for whoever plays along, and to begin again at; then things to pick up; the last are for a few of the game's beasts, which are not there where two fight each other. */
export function thingsIn(spots, name = "My room") {
    const say = (o) => "{\n" + Object.entries(o).map(([k, v]) => `"${k}" "${String(v).replace(/["\\\n{}]/g, "")}"`).join("\n") + "\n}\n", out = [say({ classname: "worldspawn", message: name, worldtype: 2 })], put = (classname, s, i, more = {}) => out.push(say({ classname, origin: s.p.map(Math.round).join(" "), angle: Math.round(Math.atan2(-s.p[1], -s.p[0]) * 180 / Math.PI + 360) % 360, ...more })), rest = [...spots];
    put("info_player_start", rest[0]); const n = Math.max(2, Math.min(6, Math.ceil(rest.length / 3))); for (let i = 0; i < n; i++) { const s = rest[i % rest.length]; put("info_player_deathmatch", s); } if (rest.length > 2) for (const i of [1, 2]) put("info_player_coop", rest[i]);
    const others = rest.slice(n), beasts = Math.min(BEASTS.length, Math.floor(others.length / 3)); others.slice(0, others.length - beasts).slice(0, THINGS.length).forEach((s, i) => { const k = THINGS[i], corner = k.startsWith("item_") && k !== "item_armor1"; put(k, corner ? { p: [s.p[0] - 16, s.p[1] - 16, s.p[2]] } : s); }); const room = others.slice(others.length - beasts); room.forEach((s, i) => put(BEASTS[i], s)); return out.join("");
}
