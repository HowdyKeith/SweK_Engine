// WebGLEngine/world/roomLevel.mjs -- 2026-12-28 -- YOUR SCANNED ROOM AS A LEVEL FOR QUAKE: what of a scan is solid, how it looks, and where things stand in it. world/quakeBsp.mjs makes the file.
//
// Keith: "Let's do 2 through 5" (your scanned room as a Quake level). A scan is a skin with holes, noise and nothing behind it; a level must be closed, and its walls thick. So the scan is laid over cells of 10 cm (CELL), and:
//   solid is a cell that the skin goes through; specks are dropped, pits of one cell filled; the floor is made flat; round it all there is a box, as high as the scan.
//   WHERE THE SCAN SAW NOTHING IS STONE: columns of cells with neither floor nor anything over it, as far as they reach from the outside. Else there would be a passage behind every wall. What cannot be reached from inside is stone as well.
// IN IT YOU ARE SMALL: a cell is as wide as half a player, so in a room of your own he is as tall as a cat that sits (35 cm), climbs onto the bed and walks under the table. At life size he would not have got between a bed and the wall.
// A house so large that its cells would be too many has larger ones. Pure. Gate: tools/ship/quakeRoom-selfcheck.mjs.
"use strict";
import { UNIT, DOT, bodyGrid, BODIES } from "./quakeBsp.mjs"; import { fromRoom, together } from "./roomSolid.mjs";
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
export function levelOf(rooms, { cell = 0, name = "My room" } = {}) {
    if (!rooms.length) throw new Error("there is no scanned room"); const box = together(rooms.map((r) => ({ size: r.size, at: r.at }))), w = Math.max(cell || CELL, box.size[0] / WIDE, box.size[2] / WIDE), nx = Math.max(6, Math.ceil(box.size[0] / w - 0.2)), ny = Math.max(6, Math.ceil(box.size[2] / w - 0.2)), high = Math.min(6, Math.max(2.2, box.size[1])), nz = Math.max(8, Math.ceil(high / w - 0.2)), n = nx * ny * nz, at = (x, y, z) => x + nx * (y + ny * z);
    // ---- the skin: how much of it is in each cell, and its colours, in dots a quarter of a cell wide
    const much = new Uint16Array(n), floor = new Uint8Array(nx * ny), paintAt = new Map(), rough = new Map(), put = (m, k, r, g, b) => { const p = m.get(k); if (p) { p[0] += r; p[1] += g; p[2] += b; p[3]++; } else m.set(k, [r, g, b, 1]); }, FX = nx * SUBS, FY = ny * SUBS, dot = (x, y, z) => x + 4 + (FX + 8) * (y + 4 + (FY + 8) * (z + 4));
    walk(rooms, w / SUBS, (hx, hy, hz, r, g, b) => {
        const u = (hx - box.x) / w + nx / 2, v = (box.z - hz) / w + ny / 2, t = hy / w, x = Math.min(nx - 1, Math.max(0, Math.floor(u))), y = Math.min(ny - 1, Math.max(0, Math.floor(v))); if (Math.abs(u - x - 0.5) > 1.5 || Math.abs(v - y - 0.5) > 1.5 || hy > high + w) return;
        if (r !== null) { const a = Math.floor(u * SUBS), c = Math.floor(v * SUBS), d = Math.floor(t * SUBS); if (a >= -4 && c >= -4 && d >= -4 && a < FX + 4 && c < FY + 4) { put(paintAt, dot(a, c, d), r, g, b); put(rough, dot(a >> 3, c >> 3, d >> 3), r, g, b); } }
        if (hy < FLAT) floor[x + nx * y] = 1; if (hy >= LOW && t < nz) much[at(x, y, Math.floor(t))]++;
    });
    const dots = rooms.every((r) => !r.soup.indices), solid = new Uint8Array(n), some = Array.from(much).filter(Boolean).sort((a, b) => a - b), least = !dots ? 3 : some[some.length >> 1] < 9 ? 1 : 2; for (let i = 0; i < n; i++) solid[i] = much[i] >= least ? 1 : 0;   // where dots are few, one is enough: else a wardrobe had holes and was hollow
    for (let i = 0; i < nx * ny; i++) if (solid[i + nx * ny]) solid[i] = 1;   // what begins so near the floor stands on it: nobody fits under it, and a slit there let the emptiness in
    // ---- noise: what hangs together over few cells and touches nothing; and pits
    const seen = new Uint8Array(n); for (let i = 0; i < n; i++) if (solid[i] && !seen[i]) { const list = [i]; seen[i] = 1; let low = false; for (let k = 0; k < list.length; k++) { const j = list[k], x = j % nx, y = Math.floor(j / nx) % ny, z = Math.floor(j / nx / ny); if (z === 0) low = true; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const X = x + a, Y = y + b, Z = z + c; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const m = at(X, Y, Z); if (solid[m] && !seen[m]) { seen[m] = 1; list.push(m); } } } if (list.length < (low ? 3 : 6)) for (const j of list) solid[j] = 0; }
    const S = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? 1 : solid[at(x, y, z)]), round = (x, y, z) => S(x - 1, y, z) + S(x + 1, y, z) + S(x, y - 1, z) + S(x, y + 1, z) + S(x, y, z - 1) + S(x, y, z + 1); for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (!solid[at(x, y, z)] && round(x, y, z) >= 5) solid[at(x, y, z)] = 1;
    // ---- what the scan never saw
    const known = new Uint8Array(nx * ny); for (let i = 0; i < n; i++) if (solid[i]) known[i % (nx * ny)] = 1; let share = 0; for (const f of floor) share += f; const inside = (x, y) => floor[x + nx * y] || known[x + nx * y];
    if (share > 0.15 * nx * ny) { const blank = new Uint8Array(nx * ny); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let near = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (x + a >= 0 && y + b >= 0 && x + a < nx && y + b < ny && floor[x + a + nx * (y + b)]) near++; blank[x + nx * y] = !inside(x, y) && near < 5 ? 1 : 0; } const edge = []; for (let x = 0; x < nx; x++) edge.push(x, x + nx * (ny - 1)); for (let y = 0; y < ny; y++) edge.push(nx * y, nx * y + nx - 1); const out = flood(blank, nx, ny, 1, edge); for (let i = 0; i < n; i++) if (out[i % (nx * ny)]) solid[i] = 1; }
    // ---- the largest piece of it that a player gets about in; the rest is stone
    const G = bodyGrid({ nx, ny, nz, solid }, BODIES[0]), free = G.solid.map((s) => 1 - s), done = new Uint8Array(free.length); let best = null, most = 0; for (let i = 0; i < free.length; i++) if (free[i] && !done[i]) { const f = flood(free, G.X, G.Y, G.Z, [i]); let k = 0; for (let j = i; j < f.length; j++) if (f[j]) { k++; done[j] = 1; } if (k > most) { most = k; best = f; } }
    if (most < 60) throw new Error("there is no room to stand in this scan"); const cellOf = (i) => [i % G.X - 1, Math.floor(i / G.X) % G.Y - 1, (Math.floor(i / G.X / G.Y) >> 1) - 1], open = solid.map((s) => 1 - s), first = []; for (let i = 0; i < best.length; i++) if (best[i]) first.push(at(...cellOf(i))); const reached = flood(open, nx, ny, nz, first); for (let i = 0; i < n; i++) if (!reached[i]) solid[i] = 1;
    // ---- places to stand: on something, with a little air about; the floor before the furniture, and as far from one another as they can be
    const stands = []; for (let i = G.X * G.Y; i < best.length; i++) if (best[i] && !best[i - G.X * G.Y]) { const [x, y] = cellOf(i), z = Math.floor(i / G.X / G.Y); let air = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const j = i + a + G.X * b; if (best[j]) air++; } if (air >= 5) stands.push({ p: [UNIT * (x + 0.5 - nx / 2), UNIT * (y + 0.5 - ny / 2), (z - 2) * UNIT / 2], air, low: z - 2 <= 3 }); }
    if (!stands.length) throw new Error("there is no room to stand in this scan"); const spots = [], far = stands.map(() => Infinity), apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); const lows = stands.some((s) => s.low); let pick = 0, score = -Infinity; stands.forEach((s, i) => { const v = (s.low || !lows ? 1000 : 0) + 20 * s.air - Math.hypot(s.p[0], s.p[1]) / 8; if (v > score) { score = v; pick = i; } });
    while (spots.length < 24) { const s = stands[pick]; spots.push(s); let next = -1, d = 0; stands.forEach((q, i) => { far[i] = Math.min(far[i], apart(q.p, s.p)); const v = far[i] * (q.low ? 1 : 0.75); if (v > d) { d = v; next = i; } }); if (next < 0 || far[next] < 72) break; pick = next; }
    // ---- its colours
    const mean = (p) => [p[0] / p[3] * 255, p[1] / p[3] * 255, p[2] / p[3] * 255], cx = UNIT * nx / 2, cy = UNIT * ny / 2, coloured = paintAt.size > 0;
    const paint = (x, y, z, axis, way) => {   // of the skin nearest to that dot: into the wall first, for that is where it was
        const a = Math.floor((x + cx) / DOT - (axis === 0 ? way * 0.5 : 0)), b = Math.floor((y + cy) / DOT - (axis === 1 ? way * 0.5 : 0)), c = Math.floor(z / DOT - (axis === 2 ? way * 0.5 : 0)); if (coloured) { for (let r = 0; r < 2; r++) for (let d = 0; d <= SUBS + 1; d++) for (const s of d ? [d, -d] : [0]) { let sum = null; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const q = axis === 0 ? [a - way * s, b + i, c + j] : axis === 1 ? [a + i, b - way * s, c + j] : [a + i, b + j, c - way * s], p = q[0] < -4 || q[1] < -4 || q[2] < -4 || q[0] >= FX + 4 || q[1] >= FY + 4 ? null : paintAt.get(dot(...q)); if (p) { sum = sum || [0, 0, 0, 0]; for (let k = 0; k < 4; k++) sum[k] += p[k]; } } if (sum) return mean(sum); }
            for (let r = 0; r < 3; r++) { const sum = [0, 0, 0, 0]; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { const q = rough.get(dot((a >> 3) + i, (b >> 3) + j, (c >> 3) + k)); if (q) for (let l = 0; l < 4; l++) sum[l] += q[l]; } if (sum[3]) return mean(sum); } }
        const light = axis === 2 ? (way > 0 ? 0.8 : 1.1) : axis === 0 ? 0.95 : 0.87; return PLAIN.map((v) => v * light);   // no colours: each side a little different, or one saw no corners
    };
    return { nx, ny, nz, solid, cell: w, paint, spots, size: [nx * w, nz * w, ny * w], entities: thingsIn(spots, name) };
}

const THINGS = ["weapon_nailgun", "item_health", "item_shells", "item_spikes", "weapon_supershotgun", "item_health", "item_armor1", "item_shells", "item_spikes", "item_health"], BEASTS = ["monster_army", "monster_knight", "monster_army"];
/** What stands in it: the first place is where you begin, near the middle; the next are for whoever plays along, and to begin again at; then things to pick up; the last are for a few of the game's beasts, which are not there where two fight each other. */
export function thingsIn(spots, name = "My room") {
    const say = (o) => "{\n" + Object.entries(o).map(([k, v]) => `"${k}" "${String(v).replace(/["\\\n{}]/g, "")}"`).join("\n") + "\n}\n", out = [say({ classname: "worldspawn", message: name, worldtype: 2 })], put = (classname, s, i, more = {}) => out.push(say({ classname, origin: s.p.map(Math.round).join(" "), angle: Math.round(Math.atan2(-s.p[1], -s.p[0]) * 180 / Math.PI + 360) % 360, ...more })), rest = [...spots];
    put("info_player_start", rest[0]); const n = Math.max(2, Math.min(6, Math.ceil(rest.length / 3))); for (let i = 0; i < n; i++) { const s = rest[i % rest.length]; put("info_player_deathmatch", s); } if (rest.length > 2) for (const i of [1, 2]) put("info_player_coop", rest[i]);
    const others = rest.slice(n), beasts = Math.min(BEASTS.length, Math.floor(others.length / 3)); others.slice(0, others.length - beasts).slice(0, THINGS.length).forEach((s, i) => { const k = THINGS[i], corner = k.startsWith("item_") && k !== "item_armor1"; put(k, corner ? { p: [s.p[0] - 16, s.p[1] - 16, s.p[2]] } : s); }); const room = others.slice(others.length - beasts); room.forEach((s, i) => put(BEASTS[i], s)); return out.join("");
}
