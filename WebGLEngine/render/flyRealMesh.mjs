// WebGLEngine/render/flyRealMesh.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyReal-selfcheck.mjs
//
// THE REAL FLY'S SKIN: vendor/flybody/fly.bin read back into arrays, painted by a rule, and the small bristles the published mesh leaves out, grown by a rule
// (registered first: docs/fly-real.md).
//
//   decodeFly(json, buffer)      { verts, tris, pos, nrm, sky, bone, index }: positions in each vertex's own body frame, in mm; bone is the body's number
//   surfaceOf(mesh, u)           the colour and the way of shining of a point: { rgb (linear), thin, rough, coat, coatRough, sheen, bump, eye }
//   buildSkin(json, fly, o)      what is drawn as solid skin: one set of arrays for the whole fly but its wings (o.surface: another fly's surfaceOf, render/flyRealMale.mjs)
//   buildWings(json, fly)        the wings: clear membrane first, then the veins
//   growBristles(json, fly, o)   the small bristles, the same ones every time (a counter with a fixed seed, no random source); o.extra: hairs that are not grown but given, added after them
//
// *** THE COLOURS AND THE GROWN BRISTLES ARE CHOSEN BY EYE, not measured from a fly. *** The published model gives the shapes and one flat colour a part; the bands, the amber, how clear a leg is and
// where the small bristles stand are rules written here. Pure: no I/O, no clock, no random source, no DOM. Runs in node and in a page.
"use strict";

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** A screen colour ("#rrggbb") in linear light, which is what a shader adds up in. */
export const linear = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

/** Math.hypot of three numbers, the steps V8 takes written out (the largest divided out, the squares added with what each sum lost carried along): the same number without the call, several times as fast. */
export function length3(x, y, z) {
    const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z), m = a > b ? (a > c ? a : c) : (b > c ? b : c); if (!(m > 0)) return m === 0 ? 0 : Math.hypot(x, y, z); if (m === Infinity) return m;
    const p = a / m, q = b / m, r = c / m, s1 = p * p, t2 = q * q, s2 = s1 + t2, e2 = (s2 - s1) - t2, t3 = r * r - e2; return Math.sqrt(s2 + t3) * m;
}

export function octDecode(a, b) {
    let x = a / 32767, y = b / 32767; const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) { const t = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = t; }
    const n = length3(x, y, z) || 1; return [x / n, y / n, z / n];
}

/** Reads the packed fly. `buffer` is the ArrayBuffer of fly.bin; every length is checked against what fly.json says. */
export function decodeFly(json, buffer) {
    const B = json.bin, S = B.sections; if (buffer.byteLength !== B.bytes) throw new Error(`flyRealMesh.decodeFly: fly.bin has ${buffer.byteLength} bytes and fly.json says ${B.bytes}`);
    const names = Object.fromEntries(json.bodies.map((b, i) => [b.name, i])), raw = new Uint16Array(buffer.slice(S.pos[0], S.pos[0] + S.pos[1])), oct = new Int16Array(buffer.slice(S.nrm[0], S.nrm[0] + S.nrm[1])), sky = new Uint8Array(buffer.slice(S.sky[0], S.sky[0] + S.sky[1])), code = new Uint8Array(buffer, S.idx[0], S.idx[1]);
    const pos = new Float32Array(B.verts * 3), nrm = new Float32Array(B.verts * 3), bone = new Uint8Array(B.verts), index = new Uint32Array(B.tris * 3), meshes = []; let c = 0, at = 0;
    for (const m of json.meshes) {
        const b = names[m.body]; if (b === undefined) throw new Error(`flyRealMesh.decodeFly: ${m.name} hangs on ${m.body}, which is not a body`);
        const [l0, l1, l2] = m.lo, [w0, w1, w2] = m.size;
        for (let v = m.v0, i = m.v0 * 3; v < m.v0 + m.verts; v++, i += 3) {
            bone[v] = b; pos[i] = l0 + raw[i] / 65535 * w0; pos[i + 1] = l1 + raw[i + 1] / 65535 * w1; pos[i + 2] = l2 + raw[i + 2] / 65535 * w2;
            let x = oct[v * 2] / 32767, y = oct[v * 2 + 1] / 32767; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = t; }   // octDecode, without its list
            const n = length3(x, y, z) || 1; nrm[i] = x / n; nrm[i + 1] = y / n; nrm[i + 2] = z / n;
        }
        const first = at, end = c + m.bytes; let newest = -1;
        for (let i = 0; i < m.tris * 3; i++) { let v = 0, s = 0, x; do { x = code[c++]; v |= (x & 127) << s; s += 7; } while (x & 128); const id = v === 0 ? ++newest : newest - v + 1; if (id < 0 || id >= m.verts) throw new Error(`flyRealMesh.decodeFly: ${m.name} points at vertex ${id} of ${m.verts}`); index[at++] = m.v0 + id; }
        if (c !== end || newest !== m.verts - 1) throw new Error(`flyRealMesh.decodeFly: ${m.name} ends at byte ${c}, not ${end}, with ${newest + 1} of ${m.verts} vertices`);
        meshes.push({ ...m, bone: b, i0: first });
    }
    return { verts: B.verts, tris: B.tris, pos, raw, nrm, sky, bone, index, meshes };
}

// ---- the colours, in linear light ----
const C = Object.freeze({ thorax: linear("#b4803f"), head: linear("#c4965a"), leg: linear("#d9ae6c"), abdomen: linear("#cfa050"), band: linear("#2c1a0e"), belly: linear("#dcc48c"), antenna: linear("#bb7a3c"), haltere: linear("#e8d6a4"), mouth: linear("#a9763c"), eye: linear("#a01c08"), bristle: linear("#1a0f09"), vein: linear("#4a2b15"), ocellus: linear("#3a1206"), hair: linear("#3a2212"), wing: linear("#9a8f7c") });
export const COLOURS = C;
const CUTICLE = Object.freeze({ rough: 0.46, coat: 0.45, coatRough: 0.26, sheen: 1, bump: 1, eye: 0 });
/** The surface at a point of a mesh: `u` is the point's place in the mesh's own box, 0 to 1 a side (y runs down a limb). `same`: it does not ask `u`, so one answer does for the whole mesh. */
export function surfaceOf(name, mat, u) {
    if (mat === "red") return { rgb: C.eye, thin: 0, rough: 0.24, coat: 1, coatRough: 0.12, sheen: 0, bump: 0, eye: 1, same: true };
    if (mat === "ocelli") return { rgb: C.ocellus, thin: 0, rough: 0.08, coat: 1, coatRough: 0.05, sheen: 0, bump: 0, eye: 0, same: true };
    if (mat === "black" || mat === "bristle-brown" || mat === "brown") return /^wing/.test(name) ? { rgb: C.vein, thin: 0, rough: 0.42, coat: 0, coatRough: 0.3, sheen: 0, bump: 0.9, eye: 0, same: true } : { rgb: C.bristle, thin: 0, rough: 0.33, coat: 0.4, coatRough: 0.25, sheen: 0, bump: 0.36, eye: 0, same: true };
    if (/^(coxa|femur|tibia|tarsus)/.test(name)) {
        const base = mix(C.leg, C.thorax, /^coxa/.test(name) ? 0.45 : /^tarsus/.test(name) ? 0.25 + 0.35 * u[1] : 0.10);
        return { ...CUTICLE, rgb: mix(base, C.band, 0.35 * Math.pow(Math.abs(u[1] * 2 - 1), 14)), thin: /^tarsus/.test(name) ? 0.95 : 0.8 };
    }
    if (/^abdomen/.test(name)) {
        if (mat === "lower") return { ...CUTICLE, rgb: C.belly, thin: 0.5, same: true };
        const k = Number((name.match(/_(\d)/) || [0, 1])[1]), side = Math.abs(u[0] - 0.5) * 2, edge = 0.47 - 0.13 * smooth(0.45, 0, side) + 0.20 * side, b = k >= 7 ? 0.85 : smooth(edge - 0.07, edge + 0.07, u[1]) * (k <= 1 ? 0.35 : 1);
        return { ...CUTICLE, rgb: mix(C.abdomen, C.band, b * 0.96), thin: 0.42 * (1 - b) };
    }
    if (/^head/.test(name)) return { ...CUTICLE, rgb: C.head, thin: 0.22, same: true };
    if (/^antenna/.test(name)) return { ...CUTICLE, rgb: C.antenna, thin: 0.7, same: true };
    if (/^haltere/.test(name)) return { ...CUTICLE, rgb: C.haltere, thin: 0.9, same: true };
    if (/^(rostrum|haustellum|labrum)/.test(name)) return { ...CUTICLE, rgb: C.mouth, thin: 0.5, same: true };
    return { ...CUTICLE, rgb: mix(C.thorax, C.band, 0.16 * smooth(0.62, 0.98, u[2]) * (0.5 + 0.5 * Math.cos((u[1] - 0.5) * 34))), thin: 0.10 };
}

const u16 = (x) => Math.round(clamp01(x) * 65535), u8 = (x) => Math.round(clamp01(x) * 255), i8 = (x) => Math.round(Math.max(-1, Math.min(1, x)) * 127), i16 = (x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767);
/** Empty arrays for n vertices: position; normal; colour with how clear the point is; rough, coat, coat's own rough, sheen; bone, sky, bump, eye; and a second direction (an eye's smooth outward one). */
const blank = (n) => ({ n, position: new Float32Array(n * 3), normal: new Int16Array(n * 4), paint: new Uint16Array(n * 4), shine: new Uint8Array(n * 4), meta: new Uint8Array(n * 4), round: new Int8Array(n * 4) });

/** The solid skin: every mesh but the wings', as one set of arrays and one list of triangles. */
export function buildSkin(json, fly, { surface = surfaceOf } = {}) {
    const list = fly.meshes.filter((m) => !/^wing/.test(m.body)), n = list.reduce((s, m) => s + m.verts, 0), t = list.reduce((s, m) => s + m.tris, 0), o = blank(n), index = new Uint32Array(t * 3); let v0 = 0, i0 = 0;
    const { position, normal, paint, shine, meta, round } = o, { raw, pos, nrm, sky } = fly, u = [0, 0, 0];
    for (const m of list) {
        const eyes = m.mat === "red" ? eyeBalls(fly, m) : null; let f = null, a0 = -1, a1 = -1, a2 = -1, c0 = 0, c1 = 0, c2 = 0, c3 = 0, g0 = 0, g1 = 0, g2 = 0, g3 = 0, bump = 0, eye = 0;
        for (let v = 0; v < m.verts; v++) {
            const s = (m.v0 + v) * 3, d = v0 + v, d3 = d * 3, d4 = d * 4, b0 = raw[s], b1 = raw[s + 1], b2 = raw[s + 2];
            if (!f || (!f.same && (b0 !== a0 || b1 !== a1 || b2 !== a2))) {        // `same`: this surface is the same all over the mesh
                a0 = b0; a1 = b1; a2 = b2; u[0] = b0 / 65535; u[1] = b1 / 65535; u[2] = b2 / 65535; f = surface(m.name, m.mat, u);
                c0 = u16(f.rgb[0]); c1 = u16(f.rgb[1]); c2 = u16(f.rgb[2]); c3 = u16(f.thin); g0 = u8(f.rough); g1 = u8(f.coat); g2 = u8(f.coatRough); g3 = u8(f.sheen); bump = u8(f.bump); eye = u8(f.eye);
            }
            position[d3] = pos[s]; position[d3 + 1] = pos[s + 1]; position[d3 + 2] = pos[s + 2]; normal[d4] = i16(nrm[s]); normal[d4 + 1] = i16(nrm[s + 1]); normal[d4 + 2] = i16(nrm[s + 2]);
            paint[d4] = c0; paint[d4 + 1] = c1; paint[d4 + 2] = c2; paint[d4 + 3] = c3; shine[d4] = g0; shine[d4 + 1] = g1; shine[d4 + 2] = g2; shine[d4 + 3] = g3; meta[d4] = m.bone; meta[d4 + 1] = sky[m.v0 + v]; meta[d4 + 2] = bump; meta[d4 + 3] = eye;
            if (eyes) eyes(pos[s], pos[s + 1], pos[s + 2], round, d4);
        }
        for (let i = 0; i < m.tris * 3; i++) index[i0 + i] = fly.index[m.i0 + i] - m.v0 + v0;
        v0 += m.verts; i0 += m.tris * 3;
    }
    return { ...o, index, tris: t };
}
/** The outward direction of each eye as a smooth egg shape, which is what the dark spot in a fly's eye follows; the facets' own normals are far too rough for it. */
function eyeBalls(fly, m) {
    // the two eyes lie on either side of the head's own middle plane: x in the head's frame
    const box = { 1: [[9, 9, 9], [-9, -9, -9]], "-1": [[9, 9, 9], [-9, -9, -9]] };
    for (let v = m.v0; v < m.v0 + m.verts; v++) { const [lo, hi] = box[fly.pos[v * 3] < 0 ? -1 : 1]; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], fly.pos[v * 3 + k]); hi[k] = Math.max(hi[k], fly.pos[v * 3 + k]); } }
    const ball = ([lo, hi]) => [...[0, 1, 2].map((k) => (lo[k] + hi[k]) / 2), ...[0, 1, 2].map((k) => ((hi[k] - lo[k]) / 2) ** 2)], left = ball(box[-1]), right = ball(box[1]);
    return (x, y, z, out, at) => { const b = x < 0 ? left : right, a = (x - b[0]) / b[3], c = (y - b[1]) / b[4], d = (z - b[2]) / b[5], l = length3(a, c, d) || 1; out[at] = i8(a / l); out[at + 1] = i8(c / l); out[at + 2] = i8(d / l); };
}

/** The wings: the clear membranes of both sides first, then the veins (`split` is where the veins' triangles begin). `round` carries the point's place in the wing's own box (what the film's thickness follows) and `eye` is 1 on the membrane. */
export function buildWings(json, fly) {
    const kind = (m) => (m.mat === "membrane" ? 0 : 1), list = fly.meshes.filter((m) => /^wing/.test(m.body)).sort((a, b) => kind(a) - kind(b) || (a.body < b.body ? -1 : 1)), split = list.filter((m) => !kind(m)).reduce((s, m) => s + m.tris, 0);
    const n = list.reduce((s, m) => s + m.verts, 0), t = list.reduce((s, m) => s + m.tris, 0), o = blank(n), index = new Uint32Array(t * 3); let v0 = 0, i0 = 0;
    for (const m of list) {
        const clear = m.mat === "membrane", f = clear ? { rgb: C.wing, rough: 0.20, bump: 1 } : surfaceOf(m.name, m.mat, [0, 0, 0]);
        for (let v = 0; v < m.verts; v++) {
            const s = m.v0 + v, d = v0 + v; for (let k = 0; k < 3; k++) { o.position[d * 3 + k] = fly.pos[s * 3 + k]; o.normal[d * 4 + k] = i16(fly.nrm[s * 3 + k]); o.paint[d * 4 + k] = u16(f.rgb[k]); o.round[d * 4 + k] = i8(fly.raw[s * 3 + k] / 65535); }
            o.shine.set([u8(f.rough), 0, 0, 0], d * 4); o.meta.set([m.bone, 255, u8(f.bump), clear ? 255 : 0], d * 4);
        }
        for (let i = 0; i < m.tris * 3; i++) index[i0 + i] = fly.index[m.i0 + i] - m.v0 + v0;
        v0 += m.verts; i0 += m.tris * 3;
    }
    return { ...o, index, tris: t, split };
}

// ---- the grown bristles ----
/** A counter that looks random and is the same on every machine (mulberry32). */
export function counter(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Where small bristles grow: [which meshes, how many, length mm, half-width mm, how far from lying flat (1 stands straight up), rows round the limb, only where, how untidy]. */
const GROW = Object.freeze([
    [/^coxa/, 46, 0.050, 0.0016, 0.42, 0, null, 0.12], [/^femur/, 300, 0.040, 0.0015, 0.36, 11, null, 0.12], [/^tibia/, 330, 0.042, 0.0015, 0.34, 11, null, 0.12],
    [/^tarsus_T\d_1/, 90, 0.028, 0.0013, 0.36, 9, null, 0.12], [/^tarsus_T\d_[234]/, 42, 0.028, 0.0013, 0.36, 9, null, 0.12],
    [/^abdomen_\d$/, 210, 0.052, 0.0018, 0.26, 0, null, 0.08], [/^abdomen_\d$/, 60, 0.095, 0.0026, 0.24, 0, (u) => u[1] > 0.80, 0.06], [/^abdomen_\d_lower/, 46, 0.050, 0.0016, 0.30, 0, null, 0.12],
    [/^antenna_(left|right)$/, 420, 0.011, 0.0006, 1, 0, null, 0.35], [/^haltere/, 60, 0.011, 0.0006, 1, 0, null, 0.30], [/^head$/, 420, 0.016, 0.0008, 1, 0, null, 0.50], [/^head_red/, 1500, 0.012, 0.0006, 1, 0, null, 0.10],
]);
/** The running total of a mesh's areas, twice over, and where its middle is across (x and z). */
function areas(P, I, i0, tris) {
    const total = new Float64Array(tris); let sum = 0, mx = 0, mz = 0;
    for (let t = 0; t < tris; t++) {
        const a = I[i0 + t * 3] * 3, b = I[i0 + t * 3 + 1] * 3, c = I[i0 + t * 3 + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2], bx = P[b], by = P[b + 1], bz = P[b + 2], cx = P[c], cy = P[c + 1], cz = P[c + 2], e0 = bx - ax, e1 = by - ay, e2 = bz - az, f0 = cx - ax, f1 = cy - ay, f2 = cz - az;
        sum += length3(e1 * f2 - e2 * f1, e2 * f0 - e0 * f2, e0 * f1 - e1 * f0); total[t] = sum; mx += (ax + bx + cx) / 3 / tris; mz += (az + bz + cz) / 3 / tris;
    }
    return { total, sum, mx, mz };
}
export function growBristles(json, fly, { seed = 7, segments = 4, sides = 4, share = 1, extra = [] } = {}) {
    // Written out on plain numbers on 2027-01-01 (docs/fly-real-first-picture.md): the same operations in the same order, so the same bytes; tools/ship/flyRealFirst-selfcheck.mjs holds it to the older spelling.
    const STEP = 0x6d2b79f5, TAU = 6.283185307179586, hairs = [], P = fly.pos, N = fly.nrm, R = fly.raw, I = fly.index, sky = fly.sky; let at = seed >>> 0;
    const next = () => { at = (at + STEP) >>> 0; let t = Math.imul(at ^ (at >>> 15), 1 | at); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, bell = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(TAU * next());
    for (const [which, count, length, width, lean, rows, only, untidy] of GROW) for (const m of fly.meshes) {
        if (!which.test(m.name)) continue;
        // where along the running total of areas a throw lands picks the triangle, so big triangles get more
        const tris = m.tris, i0 = m.i0, { total, sum, mx, mz } = areas(P, I, i0, tris);
        const along = (m.lo[1] + m.lo[1] + m.size[1]) >= 0 ? 1 : -1; let grown = 0;
        for (let tries = 0; grown < count && tries < count * 14; tries++) {
            const aim = next() * sum; let lo = 0, hi = tris - 1; while (lo < hi) { const k = (lo + hi) >> 1; if (total[k] < aim) lo = k + 1; else hi = k; }
            let a = next(), b = next(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const w = 1 - a - b, v0 = I[i0 + lo * 3], v1 = I[i0 + lo * 3 + 1], v2 = I[i0 + lo * 3 + 2], A = v0 * 3, B = v1 * 3, D = v2 * 3;
            const r0 = w * P[A] * 1 + a * P[B] * 1 + b * P[D] * 1, r1 = w * P[A + 1] * 1 + a * P[B + 1] * 1 + b * P[D + 1] * 1, r2 = w * P[A + 2] * 1 + a * P[B + 2] * 1 + b * P[D + 2] * 1;
            // the fourteen numbers of this throw are only worked out for a hair that grows; the counter goes on by as many either way
            const here = at; at = (at + Math.imul(STEP, 14)) >>> 0;
            if (rows) { const turn = Math.atan2(r2 - mz, r0 - mx) / TAU * rows; if (Math.abs(turn - Math.round(turn)) >= 0.13) continue; }
            if (only) { const s = 1 / 65535; if (!only([w * R[A] * s + a * R[B] * s + b * R[D] * s, w * R[A + 1] * s + a * R[B + 1] * s + b * R[D + 1] * s, w * R[A + 2] * s + a * R[B + 2] * s + b * R[D + 2] * s])) continue; }
            grown++; at = here; const w0 = bell(), w1 = bell(), w2 = bell(), stretch = 0.75 + 0.5 * next(), side = [bell(), bell(), bell()], luck = next(); if (luck >= share) continue;
            let n0 = w * N[A] * 1 + a * N[B] * 1 + b * N[D] * 1, n1 = w * N[A + 1] * 1 + a * N[B + 1] * 1 + b * N[D + 1] * 1, n2 = w * N[A + 2] * 1 + a * N[B + 2] * 1 + b * N[D + 2] * 1, l = length3(n0, n1, n2) || 1; n0 /= l; n1 /= l; n2 /= l;
            let l0 = n0, l1 = n1, l2 = n2; if (lean !== 1) { l0 = lean * n0; l1 = lean * n1 + (1 - lean) * along; l2 = lean * n2; l = length3(l0, l1, l2) || 1; l0 /= l; l1 /= l; l2 /= l; }
            let d0 = l0 + untidy * w0, d1 = l1 + untidy * w1, d2 = l2 + untidy * w2; l = length3(d0, d1, d2) || 1; d0 /= l; d1 /= l; d2 /= l;
            hairs.push({ bone: m.bone, sky: (sky[v0] + sky[v1] + sky[v2]) / 3, root: [r0 - n0 * width * 0.5, r1 - n1 * width * 0.5, r2 - n2 * width * 0.5], d: [d0, d1, d2], n: [n0, n1, n2], len: length * stretch, width, side });
        }
    }
    hairs.push(...extra); const ring = segments + 1, per = ring * sides, o = blank(hairs.length * per), index = new Uint32Array(hairs.length * segments * sides * 6), { position, normal, paint, shine, meta } = o, gloss = u8(0.38), cos = [], sin = []; let i = 0;
    for (let q = 0; q < sides; q++) { const a = q / sides * TAU; cos.push(Math.cos(a)); sin.push(Math.sin(a)); }
    for (let k = 0; k < hairs.length; k++) {
        const h = hairs[k], [d0, d1, d2] = h.d, [n0, n1, n2] = h.n, [r0, r1, r2] = h.root, e0 = n0 + 1e-3 * h.side[0], e1 = n1 + 1e-3 * h.side[1], e2 = n2 + 1e-3 * h.side[2], len = h.len, rgb = h.rgb || C.hair, c0 = u16(rgb[0]), c1 = u16(rgb[1]), c2 = u16(rgb[2]);
        let a0 = d1 * e2 - d2 * e1, a1 = d2 * e0 - d0 * e2, a2 = d0 * e1 - d1 * e0, l = length3(a0, a1, a2) || 1; a0 /= l; a1 /= l; a2 /= l;
        const b0 = d1 * a2 - d2 * a1, b1 = d2 * a0 - d0 * a2, b2 = d0 * a1 - d1 * a0; let g0 = a1 * d2 - a2 * d1, g1 = a2 * d0 - a0 * d2, g2 = a0 * d1 - a1 * d0; l = length3(g0, g1, g2) || 1; g0 /= l; g1 /= l; g2 /= l;
        if (g0 * n0 + g1 * n1 + g2 * n2 > 0) { g0 = -g0; g1 = -g1; g2 = -g2; }   // a hair curves back down toward the skin
        const v0 = k * per;
        for (let r = 0; r < ring; r++) {
            const t = h.blunt ? 1 - (1 - r / segments) ** 2.2 : r / segments, rad = h.width * (h.blunt ? Math.sqrt(Math.max(0, 1 - t ** 10)) : 1 - 0.93 * t), x = r0 + d0 * len * t + g0 * 0.20 * len * t * t, y = r1 + d1 * len * t + g1 * 0.20 * len * t * t, z = r2 + d2 * len * t + g2 * 0.20 * len * t * t;
            for (let q = 0; q < sides; q++) {
                const m0 = cos[q] * a0 + sin[q] * b0, m1 = cos[q] * a1 + sin[q] * b1, m2 = cos[q] * a2 + sin[q] * b2, v = v0 + r * sides + q, v3 = v * 3, v4 = v * 4;
                position[v3] = x + rad * m0; position[v3 + 1] = y + rad * m1; position[v3 + 2] = z + rad * m2; normal[v4] = i16(m0); normal[v4 + 1] = i16(m1); normal[v4 + 2] = i16(m2); paint[v4] = c0; paint[v4 + 1] = c1; paint[v4 + 2] = c2;
                shine[v4] = gloss; meta[v4] = h.bone; meta[v4 + 1] = h.sky;
                if (r < segments) { const e = (q + 1) % sides, X = v, Y = v + sides, Z = v0 + (r + 1) * sides + e, E = v0 + r * sides + e; index[i++] = X; index[i++] = Y; index[i++] = Z; index[i++] = X; index[i++] = Z; index[i++] = E; }
            }
        }
    }
    return { ...o, index, tris: index.length / 3, hairs: hairs.length };
}

// ---- the roughness of a surface, as a small block of noise that repeats without a seam ----
export const NOISE = Object.freeze({ size: 48, cells: 8, slope: 2.4, height: 0.9 });
/** size^3 points of smooth noise as bytes: its slope along x, y and z (over NOISE.slope) and its height (over NOISE.height), 128 for zero. It tiles in all three directions. */
export function noiseBlock({ size, cells, slope, height } = NOISE, seed = 11) {
    const next = counter(seed), g = new Float32Array(cells ** 3 * 3), out = new Uint8Array(size ** 3 * 4), byte = (x) => Math.max(0, Math.min(255, Math.round(128 + 127 * x)));
    for (let i = 0; i < cells ** 3; i++) { const z = 2 * next() - 1, a = 6.283185307179586 * next(), r = Math.sqrt(1 - z * z); g[i * 3] = r * Math.cos(a); g[i * 3 + 1] = r * Math.sin(a); g[i * 3 + 2] = z; }
    const at = (x, y, z) => (((z % cells) * cells + (y % cells)) * cells + (x % cells)) * 3, step = cells / size, frac = [], cell = [], ease = [], dease = [];
    for (let i = 0; i < size; i++) { const x = (i + 0.5) * step, c = Math.floor(x), w = x - c; cell.push(c); frac.push(w); ease.push(w * w * w * (w * (w * 6 - 15) + 10)); dease.push(30 * w * w * (w * (w - 2) + 1)); }
    let o = 0; const v = new Float64Array(8), G = new Int32Array(8);
    for (let k = 0; k < size; k++) for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
        const x = cell[i], y = cell[j], z = cell[k], fx = frac[i], fy = frac[j], fz = frac[k], ux = ease[i], uy = ease[j], uz = ease[k]; let sx = 0, sy = 0, sz = 0, s = 0;
        for (let c = 0; c < 8; c++) { const dx = c & 1, dy = (c >> 1) & 1, dz = c >> 2; G[c] = at(x + dx, y + dy, z + dz); v[c] = g[G[c]] * (fx - dx) + g[G[c] + 1] * (fy - dy) + g[G[c] + 2] * (fz - dz); }
        for (let c = 0; c < 8; c++) {
            const wx = c & 1 ? ux : 1 - ux, wy = c & 2 ? uy : 1 - uy, wz = c & 4 ? uz : 1 - uz, w = wx * wy * wz; s += w * v[c];
            sx += w * g[G[c]] + (c & 1 ? 1 : -1) * dease[i] * wy * wz * v[c]; sy += w * g[G[c] + 1] + (c & 2 ? 1 : -1) * dease[j] * wx * wz * v[c]; sz += w * g[G[c] + 2] + (c & 4 ? 1 : -1) * dease[k] * wx * wy * v[c];
        }
        out[o++] = byte(sx / slope); out[o++] = byte(sy / slope); out[o++] = byte(sz / slope); out[o++] = byte(s / height);
    }
    return out;
}
