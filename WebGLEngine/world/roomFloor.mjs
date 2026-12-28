// WebGLEngine/world/roomFloor.mjs -- 2026-12-28 -- THE TOWN'S OWN GROUND IS NOT DRAWN WHERE YOUR SCANNED HOUSE HAS A FLOOR. Keith: "Fix the floor".
//
// A scanned floor stands 2 cm over the boards of "My home", and is not flat: every dip in it showed the boards, the rug and the paving stones of the town (a tenth of the floor when it was rough by 1 cm, a quarter at
// 6 cm; measured 2026-12-28). Lifting the scan would have left everybody wading in it. So where the scan has a floor the town's is left out, and where the scan has a hole the town's stays, or one would look into nothing.
//   floorOf(soup)            the squares of one room that have a floor, small gaps closed: { x0, z0, nx, nz, cell, on }
//   coverOf(rooms)           the same for the whole house, in the house's metres. rooms: [{ floor, at }]. null when there is none
//   toCover(cover, frame)    the turn that takes x z of the town to 0..1 across it, two rows of three
//   coveredAt(cover, frame, x, z)
//   cutCovered(g, covered)   triangles without the parts that are covered, for a file, where no shader goes: { position, normal, color }
//   coverable(material)      a material of the town's ground, which asks UNDER for every dot of it. UNDER is one for the whole page, as setSolid's rooms are
// Pure but for UNDER, and no picture library in here. Gate: tools/ship/roomFloor-selfcheck.mjs.
"use strict";
import { fromRoom, toHouse, toRoom } from "./roomSolid.mjs";

export const CELL = 0.02, DEEP = -0.6, HIGH = 0.15, GAP = 5, MOST = 1024;   // metres of a square; what lies between these is floor; how many squares wide a gap is closed from either side; squares across the house at most
const at = (g, i, j) => i >= 0 && j >= 0 && i < g.nx && j < g.nz && g.on[j * g.nx + i] === 1;

export function floorOf({ positions: P, indices }, { cell = CELL } = {}) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let i = 0; i + 2 < P.length; i += 3) if (P[i + 1] > DEEP && P[i + 1] < HIGH) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); }
    if (!(x1 > x0) || !(z1 > z0)) return null; const pad = GAP + 1, step = Math.max(cell, (x1 - x0) / (MOST - 2 * pad - 2), (z1 - z0) / (MOST - 2 * pad - 2)), nx = Math.ceil((x1 - x0) / step) + 1 + 2 * pad, nz = Math.ceil((z1 - z0) / step) + 1 + 2 * pad; x0 -= pad * step; z0 -= pad * step; let on = new Uint8Array(nx * nz);
    // first the corners of the squares: which of them have floor over or under them
    if (indices) for (let t = 0; t + 2 < indices.length; t += 3) {
        const a = 3 * indices[t], b = 3 * indices[t + 1], c = 3 * indices[t + 2]; if (Math.min(P[a + 1], P[b + 1], P[c + 1]) >= HIGH || Math.max(P[a + 1], P[b + 1], P[c + 1]) <= DEEP) continue;
        const ax = (P[a] - x0) / step, az = (P[a + 2] - z0) / step, bx = (P[b] - x0) / step, bz = (P[b + 2] - z0) / step, cx = (P[c] - x0) / step, cz = (P[c + 2] - z0) / step, much = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); 
        // what stands up (a wall, the side of a bed) hides the join, so the squares it passes through are covered whole: else the town's floor showed in the corner where a floor that dips meets its wall
        const e = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], h = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], size = Math.hypot(e[1] * h[2] - e[2] * h[1], e[2] * h[0] - e[0] * h[2], e[0] * h[1] - e[1] * h[0]) / step / step;
        if (Math.abs(much) < 0.3 * size) { const n = Math.min(400, Math.max(1, Math.ceil(Math.max(Math.hypot(...e), Math.hypot(...h), Math.hypot(P[c] - P[b], P[c + 1] - P[b + 1], P[c + 2] - P[b + 2])) / (0.7 * step)))); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const v = i / n, w = j / n, y = P[a + 1] + v * e[1] + w * h[1]; if (y <= DEEP || y >= HIGH) continue; const q = Math.floor(az + v * (bz - az) + w * (cz - az)) * nx + Math.floor(ax + v * (bx - ax) + w * (cx - ax)); on[q] = on[q + 1] = on[q + nx] = on[q + nx + 1] = 1; } }
        if (Math.abs(much) < 1e-7) continue;
        const i1 = Math.min(nx - 1, Math.floor(Math.max(ax, bx, cx) + 1e-3)), j1 = Math.min(nz - 1, Math.floor(Math.max(az, bz, cz) + 1e-3)); for (let j = Math.max(0, Math.ceil(Math.min(az, bz, cz) - 1e-3)); j <= j1; j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 1e-3)); i <= i1; i++) {
            const v = ((i - ax) * (cz - az) - (cx - ax) * (j - az)) / much, w = ((bx - ax) * (j - az) - (i - ax) * (bz - az)) / much, u = 1 - v - w; if (u < -1e-3 || v < -1e-3 || w < -1e-3) continue; const y = u * P[a + 1] + v * P[b + 1] + w * P[c + 1]; if (y > DEEP && y < HIGH) on[j * nx + i] = 1; }
    } else for (let i = 0; i + 2 < P.length; i += 3) if (P[i + 1] > DEEP && P[i + 1] < HIGH) on[Math.round((P[i + 2] - z0) / step) * nx + Math.round((P[i] - x0) / step)] = 1;
    // gaps narrower than 2 GAP squares are the scan's own, between two dots or two faces: grown, then shrunk by as much
    const spread = (want) => { for (const [long, many, step, row] of [[nx, nz, 1, nx], [nz, nx, nx, 1]]) { const out = new Uint8Array(nx * nz).fill(1 - want); for (let j = 0; j < many; j++) { let last = -1e9; for (let i = 0; i < long + GAP; i++) { if ((i < long ? on[j * row + i * step] : 0) === want) last = i; if (i >= GAP && last >= i - 2 * GAP) out[j * row + (i - GAP) * step] = want; } } on = out; } };   // the border is outside, and GAP + 1 wide
    spread(1); spread(0);
    if (!on.includes(1)) return null; return { x0, z0, nx: nx - 1, nz: nz - 1, cell: step, on: whole(on, nx, nz) };
}
/** Squares from corners: one is covered when all four of its corners are. So the town's floor always reaches a little under the edge of yours; the other way round there was a line of nothing along it. */
function whole(on, nx, nz) { const out = new Uint8Array((nx - 1) * (nz - 1)); for (let j = 0; j + 1 < nz; j++) for (let i = 0; i + 1 < nx; i++) { const q = j * nx + i; out[j * (nx - 1) + i] = on[q] & on[q + 1] & on[q + nx] & on[q + nx + 1]; } return out; }
export function coverOf(rooms) {
    const all = rooms.filter((r) => r.floor); if (!all.length) return null; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const { floor: g, at: p } of all) for (const u of [g.x0, g.x0 + g.nx * g.cell]) for (const v of [g.z0, g.z0 + g.nz * g.cell]) { const [x, z] = fromRoom(u, v, p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const cell = Math.max(CELL, (x1 - x0) / (MOST - 2), (z1 - z0) / (MOST - 2)), nx = Math.ceil((x1 - x0) / cell) + 1, nz = Math.ceil((z1 - z0) / cell) + 1, on = new Uint8Array(nx * nz);
    for (const { floor: g, at: p } of all) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (on[j * nx + i]) continue; const [u, v] = toRoom(x0 + i * cell, z0 + j * cell, p); if (at(g, Math.floor((u - g.x0) / g.cell), Math.floor((v - g.z0) / g.cell))) on[j * nx + i] = 1; }
    return { x0, z0, nx: nx - 1, nz: nz - 1, cell, on: whole(on, nx, nz) };
}
export function toCover(c, frame) { const f = (x, z) => { const [u, v] = toHouse(x, z, frame); return [(u - c.x0) / (c.nx * c.cell), (v - c.z0) / (c.nz * c.cell)]; }, o = f(0, 0), x = f(1, 0), z = f(0, 1); return [0, 1].map((k) => [x[k] - o[k], z[k] - o[k], o[k]]); }
export function coveredAt(c, frame, x, z) { if (!c) return false; const [u, v] = toHouse(x, z, frame); return at(c, Math.floor((u - c.x0) / c.cell), Math.floor((v - c.z0) / c.cell)); }

/** g: { position, normal, color (or null), index (or null) }, plain arrays in the town's metres. A triangle that is covered in part is halved until its pieces are small. */
export function cutCovered({ position: P, normal: N, color: C, index }, covered, small = 0.06) {
    const out = { position: [], normal: [], color: C ? [] : null }, n = index ? index.length : P.length / 3, read = (A, i) => (A ? [A[3 * i], A[3 * i + 1], A[3 * i + 2]] : null), half = (a, b) => (a ? a.map((v, k) => (v + b[k]) / 2) : null), mid = (a, b) => ({ p: half(a.p, b.p), n: half(a.n, b.n), c: half(a.c, b.c) }), far = (a, b) => Math.hypot(...a.p.map((v, k) => v - b.p[k]));
    const some = (t) => { const x = t.map((q) => q.p[0]), z = t.map((q) => q.p[2]), a = Math.min(...x), b = Math.max(...x), c = Math.min(...z), d = Math.max(...z), I = Math.ceil((b - a) / (0.6 * small)) || 1, K = Math.ceil((d - c) / (0.6 * small)) || 1; let yes = 0, no = 0; for (let i = 0; i <= I; i++) for (let k = 0; k <= K; k++) { if (covered(a + (b - a) * i / I, c + (d - c) * k / K)) yes++; else no++; if (yes && no) return 1; } return yes ? 2 : 0; };
    const keep = (t) => { for (const q of t) { out.position.push(...q.p); out.normal.push(...q.n); if (C) out.color.push(...q.c); } };
    const cut = (t) => { const how = some(t); if (how === 2) return; if (how === 0) return keep(t); const l = [far(t[0], t[1]), far(t[1], t[2]), far(t[2], t[0])], k = l.indexOf(Math.max(...l)), [a, b, c] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]]; if (l[k] < small) { if (!covered((a.p[0] + b.p[0] + c.p[0]) / 3, (a.p[2] + b.p[2] + c.p[2]) / 3)) keep(t); return; } const m = mid(a, b); cut([a, m, c]); cut([m, b, c]); };
    for (let i = 0; i + 2 < n; i += 3) cut([0, 1, 2].map((k) => { const q = index ? index[i + k] : i + k; return { p: read(P, q), n: read(N, q), c: read(C, q) }; })); return out;
}

/** What all the town's ground asks. swekMap: a texture of coverOf's squares; swekX, swekZ: toCover's rows (anything with x y z); swekOn: whether there is such a house, and it is to be seen. */
export const UNDER = { swekOn: { value: 0 }, swekMap: { value: null }, swekX: { value: { x: 0, y: 0, z: 0 } }, swekZ: { value: { x: 0, y: 0, z: 0 } } };
const heard = new Set();
/** Tells f(covered(x, z)) now, and whenever that changes: for a thing that stands on the ground, and is there or is not. Answers how to stop. */
export function whenCovered(f) { heard.add(f); return () => heard.delete(f); }
export function tellCovered(covered) { for (const f of heard) f(covered); }
export function coverable(material) {
    const was = Object.hasOwn(material, "onBeforeCompile") ? material.onBeforeCompile : null, key = Object.hasOwn(material, "customProgramCacheKey") ? material.customProgramCacheKey() : "";
    material.onBeforeCompile = (s, r) => {
        if (was) was(s, r); Object.assign(s.uniforms, UNDER);
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSwekUnder;").replace("#include <project_vertex>", "#include <project_vertex>\nvec4 swekP = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nswekP = instanceMatrix * swekP;\n#endif\nvSwekUnder = (modelMatrix * swekP).xz;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSwekUnder; uniform float swekOn; uniform sampler2D swekMap; uniform vec3 swekX, swekZ;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (swekOn > 0.5) { vec2 q = vec2(dot(swekX, vec3(vSwekUnder, 1.0)), dot(swekZ, vec3(vSwekUnder, 1.0))); if (q.x > 0.0 && q.y > 0.0 && q.x < 1.0 && q.y < 1.0 && texture2D(swekMap, q).r > 0.5) discard; }");
    }; material.customProgramCacheKey = () => key + "townGround"; return material;
}
