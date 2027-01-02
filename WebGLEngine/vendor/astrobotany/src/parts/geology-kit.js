// Tools for stone: a rock skin cut out of a distance field, true crystals cut out of half-spaces, and the scree they stand in.
// Partly adapted from ProcThreeTree's src/rocks (field.js: the table noise, shared joints and beds that run through a whole stone;
// minerals/crystal.js: crystal habits as sets of face normals and distances, and cutting them into facets),
// https://github.com/SamG-Coder/ProcThreeTree, MIT, Copyright (c) 2026 SamG-Coder and contributors. See THIRD_PARTY.md.
//
// Stone is written as stem, never as a part: parts close for the season and beat, stone does neither.
import { outlineOf } from '../gem.js'
import { add, clamp, cross, dot, frame, GOLDEN, len, mad, mix, mul, norm, rotate, smooth, sub, TAU } from '../core/math.js'
import { hex, tune, blend, lin2lab, oklch, ramp } from '../core/color.js'

export const UP = [0, 1, 0], RAD = Math.PI / 180

// ---- Noise from one shared table: rocks ask for it a million times, so it has to be cheap.
const N = 65535, T = new Float32Array(N + 1)
{ let s = 1234567; for (let i = 0; i <= N; i++) { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0; T[i] = ((s ^ s >>> 13) >>> 0) / 2147483648 - 1 } }
export function n3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, q = i + 157 * j + 4751 * k, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), c = h * h * (3 - 2 * h)
  const p = T[q & N], r = T[q + 157 & N], s = T[q + 4751 & N], t = T[q + 4908 & N], u = p + (T[q + 1 & N] - p) * a, v = r + (T[q + 158 & N] - r) * a, w = s + (T[q + 4752 & N] - s) * a, o = t + (T[q + 4909 & N] - t) * a, l = u + (v - u) * b
  return l + (w + (o - w) * b - l) * c
}
export const fbm3 = (x, y, z, o = 3) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * n3(x, y, z); x = x * 2.03 + 17.1; y = y * 2.03 + 3.7; z = z * 2.03 + 9.2; a *= 0.5 } return s }
/** Cracked cells: [distance to the nearest wall between two cells, about 0..1; the cell's own number -1..1]. */
const out2 = [0, 0]
export function crackle(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = 9, b = 9, id = 0
  for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) {
    const X = i + dx, Y = j + dy, Z = k + dz, q = Math.imul(X, 7331) + Math.imul(Y, 157) + Math.imul(Z, 4751), ex = X + 0.5 + T[q & N] * 0.45 - x, ey = Y + 0.5 + T[q + 9973 & N] * 0.45 - y, ez = Z + 0.5 + T[q + 31337 & N] * 0.45 - z, d = ex * ex + ey * ey + ez * ez
    if (d < a) { b = a; a = d; id = T[q + 511 & N] } else if (d < b) b = d
  }
  out2[0] = Math.sqrt(b) - Math.sqrt(a); out2[1] = id; return out2
}
/** Flakes: every cell of the stone broke off along its own plane, so the skin is flats and ridges and never a lump. About -1..1. */
export function flake(x, y, z) {
  // Seeds stay near the middle of their cells, so the nearest one is among the eight cells round the point.
  const i = Math.floor(x - 0.5), j = Math.floor(y - 0.5), k = Math.floor(z - 0.5); let a = 9, v = 0
  for (let e = 0; e < 8; e++) {
    const X = i + (e & 1), Y = j + (e >> 1 & 1), Z = k + (e >> 2), q = X * 7331 + Y * 157 + Z * 4751, ex = X + 0.5 + T[q & N] * 0.32 - x, ey = Y + 0.5 + T[q + 9973 & N] * 0.32 - y, ez = Z + 0.5 + T[q + 31337 & N] * 0.32 - z, d = ex * ex + ey * ey + ez * ez
    if (d < a) { a = d; v = T[q + 77 & N] * 0.45 + ex * T[q + 1777 & N] + ey * T[q + 2777 & N] + ez * T[q + 3777 & N] }
  }
  return v
}
/** Chips: the same broken flats, but each runs on until it meets the next, so the stone has edges and never a step. About -1..1. */
export function chips(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let v = -9
  for (let c = 0; c < 27; c++) { // the middle first, so most of the others can be passed over
    const e = ORDER[c], X = i + e[0], Y = j + e[1], Z = k + e[2], dx = X + 0.5 - x, dy = Y + 0.5 - y, dz = Z + 0.5 - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), near = Math.max(0, d - 0.55); if (0.4 + (d + 0.55) * 1.45 - near * near * 0.8 < v) continue
    const q = X * 7331 + Y * 157 + Z * 4751, ex = dx + T[q & N] * 0.32, ey = dy + T[q + 9973 & N] * 0.32, ez = dz + T[q + 31337 & N] * 0.32, o = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) - 1.22 // it bows out before it is too far off to be looked at, or the stone would be cut there
    const w = T[q + 77 & N] * 0.35 + ex * T[q + 1777 & N] + ey * T[q + 2777 & N] + ez * T[q + 3777 & N] - (ex * ex + ey * ey + ez * ez) * 0.8 - (o > 0 ? o * o * 30 : 0); if (w > v) v = w
  }
  return v * 1.65 - 0.27 // as much stands out as goes in
}
const ORDER = Array.from({ length: 27 }, (_, c) => [c % 3 - 1, Math.floor(c / 3) % 3 - 1, Math.floor(c / 9) - 1]).sort((a, b) => Math.hypot(...a) - Math.hypot(...b))
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 }
export const smax = (a, b, k) => -smin(-a, -b, k)
/** A low mound of ground round a stone's foot that runs out to nothing at R, never to an edge: h high, o shifts its shape. */
export const apron = (x, y, z, R, h, o = 0) => { const q = Math.hypot(x, z), e = q * (1 + 0.22 * n3(x / R * 2.2 + o, 0, z / R * 2.2)); return (y - h * (1.12 * smooth(R, R * 0.35, e) * (1 + 0.5 * n3(x / R * 4.1, o, z / R * 4.1)) - 0.2) + Math.max(0, e - R * 0.9) * 0.5) * 0.8 }
/** A plain body with fine relief on it: relief(x, y, z), never more than amp, is only asked for near the skin, where it can show. */
export const carved = (body, amp, relief) => (x, y, z) => { const d = body(x, y, z); return d > amp || d < -amp ? d : d + relief(x, y, z, d) }
/** Distance to the segment ab whose radius runs ra to rb. */
export const capsule = (x, y, z, a, b, ra, rb) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz || 1e-9)); return Math.hypot(px - ux * t, py - uy * t, pz - uz * t) - ra - (rb - ra) * t }
/** Hard and soft beds of a layered stone, 0..1: they stand out and weather back at one level all round. id: the bed's own number. */
export const beds = (q, seed = 0) => { const i = Math.floor(q), f = q - i, a = T[i * 37 + seed * 101 & N], b = T[i * 37 + 37 + seed * 101 & N]; return 0.5 + 0.5 * mix(a, b, smooth(0.72, 0.98, f)) }
export const bedId = (q, seed = 0) => 0.5 + 0.5 * T[(Math.floor(q + 0.14) * 37 + seed * 101 + 11) & N]

// ---- Colour. A host rock: dark, body, pale and the colour of its veins, leaning a little towards the plant's own palette.
const HOSTS = { basalt: ['#16171c', '#34363d', '#6f7278', 0.22], slate: ['#141c26', '#33465a', '#8095a5', 0.25], iron: ['#1c0e0a', '#4c2618', '#a0592f', 0.18], sand: ['#5a2a18', '#b0623a', '#eab987', 0.12], lime: ['#5b5346', '#a79c88', '#e9e1cd', 0.12], bone: ['#6d6459', '#cfc5b2', '#fbf6e8', 0.08], char: ['#07070a', '#17171c', '#45464f', 0.2], marl: ['#3a3440', '#7d7484', '#c9bfcc', 0.3], flesh: ['#1c1016', '#4a2b38', '#9c6a72', 0.45], moon: ['#24262e', '#676b78', '#c3c7d2', 0.2],
  obsidian: ['#040406', '#0d0d13', '#3a3c48', 0.12], chalk: ['#8d8880', '#dcd8cf', '#ffffff', 0.06], granite: ['#3c3230', '#a07a70', '#e6d2c8', 0.1], jade: ['#0e1f18', '#2f5b46', '#93b8a0', 0.15], rust: ['#2a0f07', '#8a3f1c', '#d98a4a', 0.08], coal: ['#030304', '#0b0b0d', '#2b2b30', 0.05], patina: ['#0c2a2a', '#2f7a70', '#a8d8c4', 0.12], salt: ['#9a8a88', '#e8d8d4', '#fffaf6', 0.12], ochre: ['#4a2c0a', '#b57a24', '#f0cf80', 0.08], ash: ['#2c2b2c', '#6a686a', '#b8b5b4', 0.15] }
/** The poster seed of a stone keeps the look it was first shown in; stones of other seeds, and only stones, vary in what they are made of. */
export const asWas = ctx => !ctx.family?.turns || ctx.genome.seed === ctx.family.poster
export function hostOf(ctx, name) {
  if (ctx.mesh?.gems) ctx.mesh.rock ??= name
  const [d, b, p, k] = HOSTS[name], pal = ctx.pal, dark = blend(hex(d), pal.base, k), body = blend(hex(b), pal.stem, k), pale = blend(hex(p), pal.rim, k)
  return { dark, body, pale, at: ramp([dark, body, pale]), vein: pal.glow }
}
const chroma = c => { const [L, a, b] = lin2lab(c); return { L, C: Math.hypot(a, b), h: Math.atan2(b, a) / RAD } }
/** This plant's gem colour, always a deep and saturated one: the strongest hues of its palette, one picked per plant. at(L, dh) gives it at any lightness. */
export const gemOf = ctx => ctx.once('gem', r => { const p = ctx.pal; if (p.gem && !asWas(ctx)) { const q = chroma(p.gem), C = clamp(q.C, 0.004, 0.2), dl = clamp((q.L - 0.58) * 0.75, -0.3, 0.22); return { h: q.h, C, at: (L, dh = 0, k = 1) => oklch(clamp(L + dl * (L > 0.75 ? 0.5 : 1), 0.05, 0.97), C * k * (L > 0.8 ? 0.65 : L < 0.3 ? 0.6 : 1), q.h + dh) } } const list = [p.disc, p.top, p.glow, p.stem, p.glow2, p.throat].map(chroma).sort((a, b) => b.C - a.C), q = list[Math.min(2, Math.floor(r.next() ** 1.6 * 3))], C = clamp(q.C, 0.13, 0.2); return { h: q.h, C, at: (L, dh = 0, k = 1) => oklch(L, C * k * (L > 0.8 ? 0.65 : L < 0.3 ? 0.6 : 1), q.h + dh) } })
/** What metal the plant's ore is: old gold, copper, silver, blue steel, rose or green brass; shade 0 dark .. 1 bright. */
const METALS = { gold: ['#3a2106', '#b3761a', '#f3c44f', '#fff0b8'], copper: ['#2f0d06', '#a8431c', '#ee8a52', '#ffdcc0'], silver: ['#1e2127', '#7d838d', '#cfd4da', '#ffffff'], steel: ['#0b1020', '#33507f', '#87a9d6', '#e6f2ff'], rose: ['#2b0c1c', '#9a3f62', '#e893a6', '#ffe4e6'], brass: ['#141b0a', '#6a7a24', '#c3cf5e', '#fbffd0'], peacock: ['#140a2c', '#5a2a9c', '#1f9aa0', '#f0c860'], patina: ['#1c0f0a', '#2f6e62', '#7cc4a8', '#e8b47c'], black: ['#030304', '#15161c', '#4a4e5c', '#c8ccd8'], bronze: ['#1c1208', '#6e4a22', '#b88a4c', '#f4dca8'], cobalt: ['#060a24', '#2438a0', '#6a7cf0', '#e0e4ff'], rust: ['#1c0a06', '#7a2f14', '#c0622c', '#f0b078'] }
export const metalOf = (ctx, table = { gold: 3, copper: 2, silver: 2, steel: 1.5, rose: 1, brass: 1 }) => ctx.once('metal', r => ramp(METALS[r.weighted(asWas(ctx) ? table : { ...table, peacock: 1.6, patina: 1.2, black: 1.2, bronze: 1.2, cobalt: 1, rust: 0.8 })].map(hex)))
/** Frost or moss on what faces up: coat below 0 is frost, above 0 moss, and nothing near 0. */
export const coatOf = (ctx, coat = ctx.g.coat ?? 0) => { const a = Math.abs(coat), k = clamp((a - 0.6) / 0.4); if (!k) return null; const moss = coat > 0, c = moss ? [tune(ctx.pal.top, -0.05, 1.1), tune(ctx.pal.disc, -0.05, 1.2)] : [[0.62, 0.75, 0.9], [0.95, 0.98, 1]]; return { k, moss, at: t => [0, 1, 2].map(i => mix(c[0][i], c[1][i], t)) } }

/** The usual way to paint rock. o: noise scale, strata(p) 0..1 or null, crack(p) 0..1 or null, lit how bright the cracks are, wear, gloss, pearl, tone(p) a shift.
 *  The brush it sets: shade from beds, mottling and grain, pale worn edges, dark crevices, moss or frost on top, light deep in the cracks. */
export function rocky(ctx, host, { scale = 1, strata, crack, lit = 0.9, wear = 0.8, gloss = 0.18, pearl = 0, tone = 0, stain, hue, soft = 0.04 } = {}) {
  const coat = coatOf(ctx), H = ctx.height, f = scale / H, m = ctx.mesh, pal = ctx.pal, W = wear * (ctx.g.weather === undefined ? 1 : mix(0.5, 1.3, ctx.g.weather))
  return (p, n, ao, edge) => {
    const x = p[0] * f, y = p[1] * f, z = p[2] * f, big = fbm3(x * 3.1 + 5, y * 3.1, z * 3.1, 3), grit = n3(x * 46, y * 46, z * 46), s = strata ? strata(p) : 0.5
    let c = host.at(clamp(0.4 + tone + (s - 0.5) * 0.95 + big * 0.42 + grit * 0.09 + n[1] * 0.07))
    if (hue) { const h = hue(p, s); if (h) c = [0, 1, 2].map(i => mix(c[i], h[i], h[3])) }
    if (stain) { const k = smooth(0.12, 0.5, fbm3(x * 5 + 31, y * 2.2, z * 5, 3)) * stain; c = [0, 1, 2].map(i => mix(c[i], pal.stem[i], k)) }
    const e = smooth(0.24, 0.8, edge) * W; c = [0, 1, 2].map(i => mix(c[i], host.pale[i], e * 0.6))
    let g = gloss, k = crack ? crack(p) : 0; const dark = 0.3 + 0.7 * ao; c = c.map(v => v * dark * (1 - 0.7 * k))
    if (coat) { const q = smooth(0.66 - coat.k * 0.42, 0.98 - coat.k * 0.36, n[1] + fbm3(x * 9, y * 9, z * 9, 3) * 0.75) * smooth(0.25, 0.7, ao + (coat.moss ? 0.25 : 0)); const cc = coat.at(clamp(0.45 + n3(x * 60, y * 60, z * 60) * 0.55 + edge * 0.2)); c = [0, 1, 2].map(i => mix(c[i], cc[i] * (coat.moss ? 0.45 + 0.55 * ao : 1), q)); g = mix(g, coat.moss ? 0.05 : 0.6, q) }
    m.ink(c, clamp(ao)).skin(soft, clamp(g), pearl).glow(k > 0.5 && k * lit > 0.9 ? pal.glow2 : pal.glow, clamp(k * lit) * ctx.lit)
  }
}

// Pieces that hang in the air are born after what is under them: the mesh takes a stem's flex as its earliest birth.
const ALOFT = 0.4

// ---- Rock skin: surface nets over a field, then every point is pulled onto the true surface and takes its true normal, how
// buried it is and how sharp the edge under it.
/**
 * f(x, y, z) -> signed distance, near enough (steep fields: raise lip). lo, hi: the box. cell: grid size at detail 1.
 * low: how far under the ground its floor lies, in cells. whole: pieces the relief cut off from the ground are dropped. paint(p, n, ao, edge) sets the brush. Returns { P, N, A, n }: the points, for things that grow on them.
 */
export function stone(ctx, m, f, { lo, hi, cell, paint, lip = 1.5, floor = true, ao = 1, glass = false, root = null, swing = null, whole = false, low = 0.5 }) {
  cell /= clamp(ctx.detail, 0.12, 1.2) ** 0.4; const pad = cell * 1.6, box = [0, 1, 2].map(a => hi[a] - lo[a] + pad * 2); { const want = box[0] * box[1] * box[2] / cell ** 3, most = 3.2e6; if (want > most) cell *= Math.cbrt(want / most) }
  const sink = floor ? -cell * low : -1e9, F = floor ? (x, y, z) => Math.max(f(x, y, z), sink - y) : f
  const o = lo.map(a => a - pad); if (floor) o[1] = Math.max(o[1], sink - cell * 0.75) // a row of the grid lies just inside the floor, so ground as thin as paper is found too
  const [nx, ny, nz] = [0, 1, 2].map(a => Math.ceil((hi[a] + pad - o[a]) / cell) + 2), sy = nx, sz = nx * ny, D = new Float32Array(nx * ny * nz), B = 4, half = (B - 1) * cell / 2, R = half * 1.7321 * lip + cell * 2, live = []
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const mid = F(o[0] + i * cell + half, o[1] + j * cell + half, o[2] + k * cell + half), K = Math.min(nz, k + B), J = Math.min(ny, j + B), I = Math.min(nx, i + B), far = Math.abs(mid) > R
    if (!far) live.push(i, j, k)
    for (let c = k; c < K; c++) for (let b = j; b < J; b++) { const row = b * sy + c * sz, y = o[1] + b * cell, z = o[2] + c * cell; if (far) D.fill(mid, i + row, I + row); else for (let a = i; a < I; a++) D[a + row] = F(o[0] + a * cell, y, z) }
  }
  // What reaches the box's wall is closed there, never left open.
  for (let c = 0; c < nz; c++) for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) { if (c && b && c < nz - 1 && b < ny - 1 && a === 1) a = nx - 1; const q = a + b * sy + c * sz; if (D[q] < cell * 0.3) D[q] = cell * 0.3 }
  // Blocks next to a live one share its walls, so points are looked for one cell further out than the live blocks.
  const V = new Int32Array(D.length).fill(-1), pts = [], cellsOf = [], off = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1], E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7], d = new Float32Array(8)
  for (let n = 0; n < live.length; n += 3) for (let c = Math.max(0, live[n + 2] - 1); c < Math.min(nz - 1, live[n + 2] + B); c++) for (let b = Math.max(0, live[n + 1] - 1); b < Math.min(ny - 1, live[n + 1] + B); b++) for (let a = Math.max(0, live[n] - 1); a < Math.min(nx - 1, live[n] + B); a++) {
    const q = a + b * sy + c * sz; if (V[q] >= 0) continue; let mask = 0; for (let i = 0; i < 8; i++) if ((d[i] = D[q + off[i]]) < 0) mask |= 1 << i
    if (mask === 0 || mask === 255) continue
    let x = 0, y = 0, z = 0, w = 0; for (let e = 0; e < 24; e += 2) { const s = E[e], t = E[e + 1], A = d[s], Z = d[t]; if (A < 0 === Z < 0) continue; const u = A / (A - Z); x += (s & 1) + ((t & 1) - (s & 1)) * u; y += (s >> 1 & 1) + ((t >> 1 & 1) - (s >> 1 & 1)) * u; z += (s >> 2) + ((t >> 2) - (s >> 2)) * u; w++ }
    V[q] = cellsOf.length; cellsOf.push(q); pts.push(o[0] + (a + x / w) * cell, o[1] + (b + y / w) * cell, o[2] + (c + z / w) * cell)
  }
  let n = cellsOf.length; const P = new Float32Array(pts), Nr = new Float32Array(n * 3), A = new Float32Array(n), h = cell * 0.4, g = [0, 0, 0]
  const grad = (x, y, z) => { const a = F(x + h, y - h, z - h), b = F(x - h, y - h, z + h), c = F(x - h, y + h, z - h), e = F(x + h, y + h, z + h); g[0] = a - b - c + e; g[1] = c - a - b + e; g[2] = b - a - c + e; const l = Math.hypot(g[0], g[1], g[2]) || 1e-9; g[0] /= l; g[1] /= l; g[2] /= l; return l / (4 * h) }
  const coarse = ctx.detail < 0.35
  for (let i = 0; i < n && !coarse; i++) { // onto the true surface
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; const s = grad(x, y, z), v = clamp(F(x, y, z) / Math.max(s, 0.3), -cell * 0.55, cell * 0.55); x -= g[0] * v; y -= g[1] * v; z -= g[2] * v; P[i * 3] = x; P[i * 3 + 1] = floor && y < 0 ? Math.max(y, sink) : y; P[i * 3 + 2] = z
  }
  const quads = []; for (let i = 0; i < n; i++) { const q = cellsOf[i], a = D[q] < 0; for (const [e, s, t] of [[1, sy, sz], [sy, sz, 1], [sz, 1, sy]]) { if (a === D[q + e] < 0) continue; const b = V[q - s], c = V[q - s - t], w = V[q - t]; if (!(b >= 0 && c >= 0 && w >= 0)) continue; a ? quads.push(i, b, c, w) : quads.push(i, w, c, b) } }
  { // Crumbs the relief cut loose are dropped: a stone is not dusty with stone.
    const up = Int32Array.from({ length: n }, (_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, size = new Int32Array(n), to = new Int32Array(n).fill(-1); for (let i = 0; i < quads.length; i += 4) for (let j = 1; j < 4; j++) up[find(quads[i + j])] = find(quads[i])
    for (let i = 0; i < n; i++) size[find(i)]++; if (whole) { const foot = new Float32Array(n).fill(1e9); for (let i = 0; i < n; i++) { const r = find(i); foot[r] = Math.min(foot[r], P[i * 3 + 1]) } for (let i = 0; i < n; i++) if (foot[i] < 1e9 && foot[i] > cell * 1.5) size[i] = 0 } let k = 0; for (let i = 0; i < n; i++) if (size[find(i)] >= 30) { P.copyWithin(k * 3, i * 3, i * 3 + 3); to[i] = k++ }
    if (k && k < n) { let w = 0; for (let i = 0; i < quads.length; i += 4) if (to[quads[i]] >= 0) { for (let j = 0; j < 4; j++) quads[w + j] = to[quads[i + j]]; w += 4 } quads.length = w; n = k }
  }
  if (coarse) { // from far away a calm shape reads better than a true one: ease every point halfway towards its neighbours
    const S = new Float32Array(n * 3), C = new Uint8Array(n); for (let i = 0; i < quads.length; i += 4) for (let j = 0; j < 4; j++) { const a = quads[i + j], b = quads[i + (j + 1 & 3)]; for (const [p, r] of [[a, b], [b, a]]) { S[p * 3] += P[r * 3]; S[p * 3 + 1] += P[r * 3 + 1]; S[p * 3 + 2] += P[r * 3 + 2]; C[p]++ } }
    for (let i = 0; i < n; i++) if (C[i]) for (let k = 0; k < 3; k++) if (k !== 1 || !floor || P[i * 3 + 1] > 0) P[i * 3 + k] += (S[i * 3 + k] / C[i] - P[i * 3 + k]) * 0.5
  }
  // Where the grid is too coarse for the field, the field's own slope would turn against the triangles: there the triangles win.
  const Q = new Float32Array(n * 3); for (let i = 0; i < quads.length; i += 4) { const a = quads[i] * 3, b = quads[i + 1] * 3, c = quads[i + 2] * 3, d = quads[i + 3] * 3, ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], vx = P[d] - P[b], vy = P[d + 1] - P[b + 1], vz = P[d + 2] - P[b + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c, d]) { Q[k] += x; Q[k + 1] += y; Q[k + 2] += z } }
  const base = m.n, list = m.list, held = m.b.slice(); glass ? m.glass() : m.thin(false); if (swing) m.bind(ALOFT, swing[2]); m.at().flex(...(swing ?? [0])); if (root) m.root(root, UP, false)
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], s = Math.max(0.35, grad(x, y, z)); let [a, b, c] = g
    { const l = Math.hypot(Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]) || 1, qx = Q[i * 3] / l, qy = Q[i * 3 + 1] / l, qz = Q[i * 3 + 2] / l, k = a * qx + b * qy + c * qz; const least = coarse ? 0.95 : 0.55; if (k < least) { const w = clamp((least - k) * 2.5); a = mix(a, qx, w); b = mix(b, qy, w); c = mix(c, qz, w); const r = Math.hypot(a, b, c) || 1; a /= r; b /= r; c /= r } }
    let dark = 0, wide = cell * 1.6; for (let q = 0, w = 0.62; q < 3; q++, wide *= 2.3, w *= 0.62) dark += w * clamp(1 - F(x + a * wide, y + b * wide, z + c * wide) / (s * wide), 0, 1.5)
    const e = cell * 1.9, edge = clamp(1 + F(x - a * e, y - b * e, z - c * e) / (s * e), 0, 1), low = floor ? 0.55 + 0.45 * smooth(-cell, ctx.height * 0.05, y) : 1, open = clamp(1 - dark * 0.62 * ao, 0.12, 1) * low
    Nr[i * 3] = a; Nr[i * 3 + 1] = b; Nr[i * 3 + 2] = c; A[i] = open; paint([x, y, z], [a, b, c], open, edge); m.v(x, y, z, a, b, c)
  }
  for (let i = 0; i < quads.length; i += 4) m.quad(base + quads[i], base + quads[i + 1], base + quads[i + 2], base + quads[i + 3])
  if (swing) m.bind(held[0], held[1])
  m.list = list; m.thin(false).glow(); return { P, N: Nr, A, n, cell }
}
/** Places on a stone for things to grow: up to n points { p, n } at least gap apart that pass ok(p, n, ao). */
export function spots(rng, s, n, gap, ok = () => true) {
  const out = []; for (let t = 0; t < n * 30 && out.length < n; t++) { const i = Math.floor(rng.next() * s.n) * 3, p = [s.P[i], s.P[i + 1], s.P[i + 2]], q = [s.N[i], s.N[i + 1], s.N[i + 2]]; if (!ok(p, q, s.A[i / 3])) continue; if (out.some(e => (e.p[0] - p[0]) ** 2 + (e.p[1] - p[1]) ** 2 + (e.p[2] - p[2]) ** 2 < gap * gap)) continue; out.push({ p, n: q }) } return out
}

/** A block broken out of the ground: r its half-sizes, cuts how many fracture planes, sharp 0 worn .. 1 fresh. -> distance function. */
export function block(rng, c, r, { cuts = 13, sharp = 0.7, chip = 0.24, tilt = 0.3 } = {}) {
  const S = Math.min(...r), k = S * mix(0.42, 0.05, sharp), pl = [], a0 = rng.range(0, TAU)
  for (let i = 0; i < cuts; i++) { const y = clamp(1 - 2 * (i + 0.5) / cuts + rng.range(-tilt, tilt), -1, 1), s = Math.sqrt(1 - y * y), a = a0 + i * GOLDEN + rng.range(-tilt, tilt), n = [Math.cos(a) * s, y, Math.sin(a) * s]; pl.push(n[0], n[1], n[2], Math.hypot(n[0] * r[0], n[1] * r[1], n[2] * r[2]) * (1 - chip * rng.next())) }
  return (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; let d = -1e9; for (let i = 0; i < pl.length; i += 4) { const e = x * pl[i] + y * pl[i + 1] + z * pl[i + 2] - pl[i + 3]; d = d < -1e8 ? e : smax(d, e, k) } return d }
}

// ---- Crystals. A face is [nx, ny, nz, distance, tag]; the c axis is +y, the half-width 1, l the length in half-widths.
const ring = (n, up, d, tag, turn = 0) => Array.from({ length: n }, (_, i) => { const a = (turn + 360 / n * i) * RAD, s = Math.sin(up * RAD); return [Math.cos(a) * s, Math.cos(up * RAD), Math.sin(a) * s, d, tag] })
const unit = (x, y, z, d, tag = 'side') => { const k = 1 / Math.hypot(x, y, z); return [x * k, y * k, z * k, d, tag] }
const foot = (y = 0) => [0, -1, 0, y, 'base'], cap = y => [0, 1, 0, y, 'tip'], turnOver = f => f.map(([x, y, z, d, t]) => [-x, -y, -z, d, t])
const uneven = (r, f, k) => f.map(([x, y, z, d, t]) => [x, y, z, d * (1 - k * r.next()), t])
const point = (r, n, up, y, turn = 0, k = 0.09) => uneven(r, ring(n, up, y * Math.cos(up * RAD), 'tip', turn), k)
export const HABITS = {
  /** Hexagonal prism under three big and three small end faces, as quartz ends. */
  quartz: (r, l) => [...uneven(r, ring(6, 90, 1, 'side'), 0.22), ...ring(6, 51.8, l * Math.cos(51.8 * RAD), 'tip').map((f, i) => { f[3] *= 1 - (i % 2 ? 0.02 : 0.13) * 2.2 / Math.max(2.2, l) - 0.03 * r.next(); return f }), foot()],
  /** The same with an end at both ends. */
  double: (r, l) => [...uneven(r, ring(6, 90, 1, 'side'), 0.1), ...point(r, 6, 51.8, l, 0, 0.05), ...turnOver(point(r, 6, 51.8, l, 0, 0.05))],
  beryl: (r, l) => [...uneven(r, ring(6, 90, 1, 'side'), 0.12), ...ring(6, 48, l * Math.cos(48 * RAD) + 0.62 * Math.sin(48 * RAD), 'tip'), cap(l), foot()],
  /** Dogtooth: twelve steep faces that meet in a zigzag. */
  dogtooth: (r, l) => { const up = 90 - Math.atan(1 / l) / RAD * 0.92, f = []; for (let i = 0; i < 3; i++) for (const s of [-22, 22]) f.push(...ring(1, up, Math.sin(up * RAD), 'side', 120 * i + s), ...ring(1, 180 - up, Math.sin(up * RAD), 'side', 120 * i + 60 + s)); return uneven(r, f, 0.05) },
  cube: r => uneven(r, [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(v => unit(...v, 1, 'side')), 0.14),
  /** A cube that shows its corner. */
  corner: r => uneven(r, [...ring(3, 54.74, 0.95, 'tip', 30), ...ring(3, 125.26, 0.95, 'side', 90)], 0.1),
  octa: r => uneven(r, [0, 1, 2, 3, 4, 5, 6, 7].map(i => unit(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, 0.62, 'side')), 0.07),
  garnet: r => uneven(r, [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1]].map(v => unit(...v, 0.92, 'side')), 0.06),
  /** A sword: long flat lath with a chisel end. */
  blade: (r, l) => [unit(0, 0, 1, 0.2), unit(0, 0, -1, 0.2), unit(1, 0, 0.62, 0.72), unit(-1, 0, 0.62, 0.72), unit(1, 0, -0.62, 0.72), unit(-1, 0, -0.62, 0.72), unit(0.85, 1, 0.12, l * 0.76, 'tip'), unit(-0.62, 1, -0.1, l * 0.86, 'tip'), foot()],
  /** Gypsum: a slanted lozenge. */
  gypsum: (r, l) => [unit(0, 0, 1, 0.34), unit(0, 0, -1, 0.34), unit(1, 0, 0.72, 0.84), unit(-1, 0, 0.72, 0.84), unit(1, 0, -0.72, 0.84), unit(-1, 0, -0.72, 0.84), unit(0.72, 1, 0.3, l * 0.8, 'tip'), unit(0.72, 1, -0.3, l * 0.8, 'tip'), unit(-1, 1, 0, l * 0.71 + 0.3, 'tip'), foot()],
  /** A thin lens for roses. */
  petal: r => [unit(0, 0, 1, 0.085), unit(0, 0, -1, 0.085), ...Array.from({ length: 9 }, (_, i) => [Math.cos(i * 40 * RAD), Math.sin(i * 40 * RAD), 0, 0.88 + 0.12 * r.next(), 'tip']), ...Array.from({ length: 10 }, (_, i) => unit(Math.cos(i * 36 * RAD) * 0.3, Math.sin(i * 36 * RAD) * 0.3, i % 2 ? 1 : -1, 0.27))],
  /** A six-sided plate, thickness l. */
  plate: (r, l) => [unit(0, 0, 1, l), unit(0, 0, -1, l), ...uneven(r, Array.from({ length: 6 }, (_, i) => [Math.cos((i * 60 + 30) * RAD), Math.sin((i * 60 + 30) * RAD), 0, 1, 'tip']), 0.12)],
  needle: (r, l) => [...ring(4, 90, 0.8, 'side', 90 * r.next()), ...point(r, 4, 70, l), foot()],
  /** Tetragonal prism under a pyramid. */
  spire: (r, l) => [...uneven(r, ring(4, 90, 1, 'side'), 0.1), ...ring(4, 90, 1.22, 'side', 45), ...point(r, 4, 62, l, 45, 0.04), foot()],
  /** A splinter struck off: thin, with a sharp edge all round. */
  splinter: r => { const n = r.int(4, 6), a0 = r.range(0, 6.283); return [unit(r.range(-0.12, 0.12), 1, r.range(-0.12, 0.12), r.range(0.07, 0.16)), unit(r.range(-0.3, 0.3), -1, r.range(-0.3, 0.3), 0.05), ...Array.from({ length: n }, (_, i) => { const a = a0 + (i + r.range(-0.3, 0.3)) / n * 6.283; return unit(Math.cos(a), r.range(0.4, 1.1), Math.sin(a), r.range(0.28, 0.75)) })] },
  /** A broken stone chip. */
  chip: r => { const n = r.int(9, 13), a0 = r.range(0, 360), flat = r.range(0.55, 0.9); return Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + 0.5) / n, a = (a0 + i * 137.5) * RAD + r.range(-0.35, 0.35), s = Math.sqrt(1 - y * y); const v = norm([Math.cos(a) * s, y + r.range(-0.2, 0.2), Math.sin(a) * s]), w = [v[0], v[1] / flat, v[2]]; return unit(...w, r.range(0.68, 1) / len(w)) }) },
}
function clip(poly, x, y, z, d) {
  const out = []
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], p = a[0] * x + a[1] * y + a[2] * z - d, q = b[0] * x + b[1] * y + b[2] * z - d; if (p <= 0) out.push(a); if (p < 0 && q > 0 || p > 0 && q < 0) { const t = p / (p - q); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])]) } }
  return out
}
/** Half-spaces -> closed convex faces { n, tag, pts } wound to face outwards. */
export function solid(planes) {
  const faces = []
  for (const pl of planes) {
    const [x, y, z, d, tag] = pl, n = [x, y, z], v = norm(sub(Math.abs(y) > 0.9 ? [1, 0, 0] : UP, mul(n, Math.abs(y) > 0.9 ? x : y))), u = cross(v, n), R = 90
    let poly = [[-R, -R], [R, -R], [R, R], [-R, R]].map(([a, b]) => add(mul(n, d), add(mul(u, a), mul(v, b))))
    for (const e of planes) if (e !== pl) { poly = clip(poly, e[0], e[1], e[2], e[3]); if (poly.length < 3) break }
    if (poly.length < 3) continue
    const pts = poly.filter((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-4 }); if (pts.length < 3) continue
    // n points out: turn the outline round if it was cut the other way.
    const a = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])), sure = Math.abs(dot(a, n)) > 1e-6 ? a : pts.reduce((s, p, i) => add(s, cross(p, pts[(i + 1) % pts.length])), [0, 0, 0]); if (dot(sure, n) < 0) pts.reverse()
    faces.push({ n, tag, pts })
  }
  return faces
}
export const crystal = (habit, r, l = 1, broken = 0) => { const f = HABITS[habit](r, l); if (broken && r.chance(broken)) { const a = r.range(0, TAU); f.push(unit(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4, l * r.range(0.5, 0.8), 'tip')) } return solid(f) }

/** Make everything written since vertex `from` one piece, with one triangle of no size: facets share no corners, and the ride (what
 *  sits on what) is worked out piece by piece. */
export const tie = (m, from) => { if (m.n > from + 1) m.list.push(from, from, m.n - 1) }

/**
 * Write facets, each flat, with hard edges between them. look(t, edge, face, p) sets the brush: t 0..1 along the c axis, edge 1 on
 * a facet's rim and 0 inside. rows cuts every face across the axis, for growth lines and colour zones: 1 is the plain face.
 * grain leans every other row a hair, so growth lines catch the light one after another.
 */
export function facets(m, faces, F, size, look, { rows = 1, bevel = 0.09, glass = false, root = null, skip = 'base', grain = 0.05, swing = null, scale = null, tied = true, safe = false } = {}) {
  if (scale) { // stretched along its own axes: the faces stay flat, their normals turn
    const [a, b, c] = scale; faces = faces.map(f => ({ ...f, n: norm([f.n[0] / a, f.n[1] / b, f.n[2] / c]), pts: f.pts.map(p => [p[0] * a, p[1] * b, p[2] * c]) })) }
  const at = m.list, from = m.n, rims = look.gem && m.gems ? m.rims : null; m.at(F, size).root(root ?? [0, 0, 0], UP, false).flex(0); if (swing) m.bind(ALOFT, swing[2]).at(F, size).root(root ?? [0, 0, 0], UP, false).flex(swing[0] / size, swing[1], swing[2]); glass ? m.glass() : m.thin(false)
  let lo = 1e9, hi = -1e9; for (const f of faces) for (const p of f.pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1] } const H = hi - lo || 1
  faces.forEach((f, fi) => {
    if (f.tag === skip) return
    const { n, pts } = f, k = pts.length, c = mul(pts.reduce(add, [0, 0, 0]), 1 / k); f.i = fi
    // Pull every corner in along its own bisector: a rim of even width round the face.
    const small = Math.min(...pts.map((p, i) => { const q = pts[(i + 1) % k], e = norm(sub(q, p)); return len(sub(sub(c, p), mul(e, dot(sub(c, p), e)))) })), w = Math.min(bevel, small * 0.4)
    const inn = pts.map((p, i) => { const a = norm(sub(pts[(i + k - 1) % k], p)), b = norm(sub(pts[(i + 1) % k], p)), s = add(a, b), l = len(s); if (l < 1e-3 || !bevel) return p; const si = Math.sqrt(Math.max(1e-3, (1 - dot(a, b)) / 2)); return mad(p, mul(s, 1 / l), Math.min(w / si, len(sub(c, p)) * 0.7)) })
    // On a sliver the pulled-in corners cross over each other: there the rim is drawn thinner, or left out.
    if (safe && bevel) for (const back of [0.25, 0]) { const over = inn.some((p, i) => i > 0 && i + 1 < k && dot(cross(sub(p, inn[0]), sub(inn[i + 1], inn[0])), n) < 0) || inn.some((p, i) => { const j = (i + 1) % k; return dot(cross(sub(pts[j], pts[i]), sub(p, pts[i])), n) < -1e-9 }); if (!over) break; inn.forEach((p, i) => { inn[i] = back ? add(pts[i], mul(sub(p, pts[i]), back)) : pts[i] }) }
    const cut = (poly, edges) => {
      for (let r = 0; r < rows; r++) {
        const y0 = lo + H * r / rows, y1 = lo + H * (r + 1) / rows; let q = poly; if (rows > 1) { if (r) q = clip(q, 0, -1, 0, -y0); if (r < rows - 1 && q.length > 2) q = clip(q, 0, 1, 0, y1) } if (q.length < 3) continue
        const nn = rows > 1 && f.tag === 'side' && grain ? norm(add(n, [0, (r % 2 ? 1 : -1) * grain, 0])) : n, b = m.n
        for (const p of q) { look((p[1] - lo) / H, edges ? edges(p) : 0, f, p, r); m.v(p[0], p[1], p[2], nn[0], nn[1], nn[2]); if (rims) rims[m.n - 1] = edges ? Math.round(clamp(edges(p)) * 255) : 0 }
        for (let i = 1; i + 1 < q.length; i++) m.tri(b, b + i, b + i + 1)
      }
    }
    cut(inn, null)
    if (bevel) for (let i = 0; i < k; i++) { const j = (i + 1) % k, a = pts[i], b = pts[j], e = norm(sub(b, a)), out = cross(e, n); cut([a, b, inn[j], inn[i]], p => clamp(1 + dot(sub(p, a), out) / w)) }
  })
  if (rims) m.gems.push({ from, to: m.n, o: F.o, x: F.x, y: F.y, z: F.z, size, own: (m.gems.length * 0.618) % 1, ...outlineOf(faces) })
  if (tied) tie(m, from); if (swing) m.bind(0, 0); m.list = at; m.at().glow()
}

/** What the crystals of this plant are made of: [see-through, how much light passes, gloss, metal and pearl, light of its own]. */
const MATTERS = { clear: [1, 0.95, 1, 0, 1], milky: [0, 0.55, 0.75, 0.05, 0.8], smoky: [1, 0.75, 1, 0, 0.7], frosted: [0, 0.6, 0.08, 0, 0.9], pearly: [0, 0.3, 0.8, 0.75, 0.4], waxy: [0, 0.45, 0.45, 0, 0.35], dull: [0, 0.03, 0.12, 0, 0.12], metal: [0, 0.02, 0.95, 0.75, 0.1], glow: [0, 0.7, 0.8, 0, 2.2], zoned: [1, 0.85, 1, 0, 0.7], banded: [0, 0.6, 1, 0, 0.5], included: [1, 0.85, 1, 0, 0.7], coated: [0, 0.35, 0.7, 0, 0.5], opal: [0, 0.65, 1, 0.35, 0.6], inky: [0, 0.12, 1, 0.1, 0.35] }
const DRAW = { clear: 3, milky: 1.6, smoky: 1.2, frosted: 1.2, pearly: 1.1, waxy: 0.9, dull: 0.9, metal: 1, glow: 0.8, zoned: 2, banded: 1.2, included: 1.4, coated: 1.2, opal: 0.7, inky: 0.8 }
export const matterOf = (ctx, table = DRAW) => ctx.once('matter', r => { const id = r.weighted(table); if (ctx.mesh?.gems) ctx.mesh.matter = id; const [through, soft, gloss, pearl, own] = MATTERS[id]; return { id, through, soft, gloss, pearl, own, crust: hex(r.pick(['#a8481c', '#efe6d8', '#6e5a2c', '#3f7a68', '#1c1a1e'])), o: r.range(0, 60) } })
/** Whether this plant's crystals are drawn as glass you can look into. */
export const through = (ctx, least = 0.3) => (ctx.g.clarity ?? 0.6) > (asWas(ctx) ? least : 0.4) && (asWas(ctx) || !!matterOf(ctx).through)
/** Mark a look as that of a crystal one can see into: src/three/gem.js draws those. */
const seen = (look, clear = true) => Object.assign(look, { gem: clear })
function variedLook(ctx, { a, b, c, clarity, metal, lit, tipLit, edge, bands, tone, gloss, line, veil }) {
  const m = ctx.mesh, M = matterOf(ctx), G = gemOf(ctx), pal = ctx.pal, coat = coatOf(ctx), W = ctx.g.weather ?? 0.5, seams = ctx.g.seams ?? 0.5, ore = M.id === 'metal' ? metalOf(ctx) : null, R = ramp([tune(a, 0, 1.1), b, b, c]), two = pal.gem2 ? pal.gem2 : G.at(0.6, 140), R2 = ramp([tune(two, -0.1, 1.1), two, tune(two, 0.12, 0.8)]), L = ctx.lit * M.own * (0.35 + 1.1 * seams), soft0 = M.soft * (0.45 + 0.65 * clarity), dark = M.id === 'inky' ? 0.22 : M.id === 'smoky' ? 0.55 : 1
  return seen((t, e, f, p, r) => {
    const face = 0.8 + 0.4 * ((f.i * 0.618 + tone) % 1), band = bands ? 0.72 + 0.28 * Math.sin((t + tone) * bands) : 1, w = m.world(p), H = ctx.height, n = n3(w[0] / H * 23 + M.o, w[1] / H * 23, w[2] / H * 23); let k = R(clamp(t + (face - 1) * 0.3)), s = soft0, g = gloss * M.gloss, pe = M.pearl + metal * (1 - M.pearl), q = e * edge * mix(0.45, 1.25, W)
    if (M.id === 'zoned') { const z = smooth(0.42, 0.58, t + n * 0.05); k = [0, 1, 2].map(i => mix(k[i], R2(t)[i], z)) } else if (M.id === 'banded') { const z = smooth(-0.35, 0.35, Math.sin((t * 2.6 + tone) * TAU)); k = [0, 1, 2].map(i => mix(k[i], R2(0.6)[i], z)) } else if (M.id === 'opal') k = oklch(0.62 + 0.18 * face * t, 0.13, G.h + 300 * (n3(w[0] / H * 5 + M.o, w[1] / H * 5, w[2] / H * 5) + 0.35 * face)) ; else if (ore) k = ore(clamp(0.18 + 0.62 * (face - 0.6) + 0.25 * t + 0.1 * n)); else if (M.id === 'included') { const z = smooth(0.12, 0.42, n); k = k.map((x, i) => mix(x, i === 2 ? two[2] * 0.4 : two[i] * 0.6, z)); s *= 1 - 0.6 * z }
    const v = face * band * mix(0.55, 1, smooth(0, 0.35, t)) * dark; k = [0, 1, 2].map(i => mix(k[i] * v, line[i], q * (M.id === 'dull' ? 0.35 : 1)))
    if (M.id === 'coated') { const z = smooth(-0.1, 0.25, n + 0.55 - t * 1.1); k = [0, 1, 2].map(i => mix(k[i], M.crust[i] * (0.8 + 0.3 * n), z)); s *= 1 - z; g *= 1 - 0.85 * z; pe *= 1 - z }
    if (coat) { const up = m.worldDir(f.n)[1], z = smooth(0.35, 0.75, up + n * 0.5) * coat.k; if (z > 0.01) { const cc = coat.at(clamp(0.5 + n * 0.5)); k = [0, 1, 2].map(i => mix(k[i], cc[i], z)); s *= 1 - z * 0.7; g = mix(g, coat.moss ? 0.05 : 0.5, z) } }
    m.ink(k, 0.55 + 0.45 * smooth(0, 0.3, t)).skin(clamp(s - q * 0.25 - veil * (1 - t) * (1 - t) * 0.4), clamp(g * (1.1 - 0.35 * W)), clamp(pe)); if (!m.b[2]) m.flex(0, t, tone)
    const deep = (1 - t) ** 2.2 * lit * 0.75 + (M.id === 'glow' ? 0.16 : 0), high = t ** 5 * tipLit; m.glow(deep > high ? pal.glow : pal.glow2, clamp(Math.max(deep, high) + q * 0.12) * L)
  }, M.id !== 'metal')
}

/** How a gem of this plant looks. o: a, b, c the colours at root, body and tip; clarity 0 stone .. 1 clear; metal; lit light at its root; tipLit at its tip; edge how bright its edges. */
export function gemLook(ctx, { a = gemOf(ctx).at(0.3), b = gemOf(ctx).at(0.56), c = gemOf(ctx).at(0.8), clarity = ctx.g.clarity ?? 0.5, metal = 0, lit = 0.4, tipLit = 0.08, edge = 0.6, bands = 0, tone = 0, gloss = 1, line = ctx.pal.tip, veil = 0.3 } = {}) {
  if (!asWas(ctx)) return variedLook(ctx, { a, b, c, clarity, metal, lit, tipLit, edge, bands, tone, gloss, line, veil })
  const m = ctx.mesh, R = ramp([tune(a, 0, 1.1), b, b, c]), g1 = ctx.pal.glow, g2 = ctx.pal.glow2, L = ctx.lit
  return seen((t, e, f, p, r) => {
    // Neighbouring faces differ in shade, as they do when each mirrors another part of the sky.
    const face = 0.8 + 0.4 * ((f.i * 0.618 + tone) % 1), band = bands ? 0.72 + 0.28 * Math.sin((t + tone) * bands) : 1, k = R(clamp(t + (face - 1) * 0.3)), v = face * band * mix(0.55, 1, smooth(0, 0.35, t)), q = e * edge
    m.ink([0, 1, 2].map(i => mix(k[i] * v, line[i], q)), 0.55 + 0.45 * smooth(0, 0.3, t)).skin(clamp(0.12 + clarity * 0.8 - q * 0.3 - veil * (1 - t) * (1 - t) * 0.5), gloss, metal)
    if (!m.b[2]) m.flex(0, t, tone); const deep = (1 - t) ** 2.6 * lit * 0.75, high = t ** 5 * tipLit; m.glow(deep > high ? g1 : g2, clamp(Math.max(deep, high) + q * 0.12 * (lit > 0 ? 1 : 0)) * L)
  }, metal < 0.4)
}

/** Set one crystal in the ground or a wall: it stands at p along d, sunk a little. Clear ones hold a lit ghost of themselves. */
export function gem(ctx, m, p, d, size, l, look, { habit = 'quartz', rng = ctx.rng, rows = 1, clear = false, ghost = 0, sunk = 0.5, spin = null, broken = 0, bevel = 0.09, hint = null } = {}) {
  const f = frame(mad(p, d, -size * sunk), d, hint ?? undefined), a = spin ?? rng.range(0, TAU), F = hint ? f : { o: f.o, x: rotate(f.x, f.y, a), y: f.y, z: rotate(f.z, f.y, a) }, faces = crystal(habit, rng, l, broken)
  if (ghost) ghosts(ctx, m, faces, F, size, l, ghost)
  facets(m, faces, F, size, look, { rows: ctx.detail < 0.4 ? 1 : rows, glass: clear, bevel: ctx.detail < 0.3 ? 0 : bevel }); return { F, faces, l, size }
}
/** Earlier selves of a crystal, seen inside it: n ghosts, the innermost lit. */
export function ghosts(ctx, m, faces, F, size, l, n, bevel = 0.05, least = -1e9) {
  const { pal } = ctx
  for (let g = 0; g < n; g++) {
    const k = mix(0.8, 0.36, n > 1 ? g / (n - 1) : 1), last = g === n - 1, ink = blend(tune(pal.disc, -0.1, 1.4), pal.tip, 0.25 + 0.6 * g / Math.max(1, n)), S = faces.map(f => ({ ...f, pts: f.pts.map(p => [p[0] * k * 0.86, p[1] * k + (f.tag === 'base' ? 0 : 0), p[2] * k * 0.86]) })); if (least > -1e8 && S.some(f => f.pts.some(p => F.o[1] + size * (p[0] * F.x[1] + p[1] * F.y[1] + p[2] * F.z[1]) < least))) continue
    facets(m, S, F, size, (t, e) => m.ink(ink, 1).skin(last ? 0.5 : 0.82, 0.8, 0).glow(last ? pal.glow2 : pal.glow, clamp((last ? 0.16 + 0.5 * (1 - t) ** 1.5 : 0.03 + 0.12 * t ** 4) + e * (last ? 0.3 : 0.16)) * ctx.lit), { glass: !last, bevel, grain: 0, skip: '' })
  }
}

/** The colour of polished metal under a sky: bright above, a dark horizon, a glow of the ground below. */
export const chromeOf = (metal, n, wave = 0) => { const y = n[1] + wave * 0.12; return metal(clamp(y > 0.02 ? 0.42 + 0.58 * smooth(0.05, 0.9, y) : y > -0.22 ? 0.12 + 0.3 * smooth(-0.22, 0.02, y) * 0.6 : 0.3 + 0.25 * smooth(-0.22, -0.7, y))) }
/** Shards: the box of planes `out` (from hull()) split into the cells of n seeds. -> [{ faces, c }], each convex, all together the whole. */
export function shatter(rng, out, seeds) {
  return seeds.map((p, i) => { const pl = [...out]; for (let j = 0; j < seeds.length; j++) if (j !== i) { const q = seeds[j], d = sub(q, p), l = len(d), n = mul(d, 1 / l); if (l < 1e-6) continue; pl.push([n[0], n[1], n[2], dot(n, mul(add(p, q), 0.5)), 'join']) } const faces = solid(pl), pts = faces.flatMap(f => f.pts); return { faces, c: pts.length ? mul(pts.reduce(add, [0, 0, 0]), 1 / pts.length) : p } }).filter(s => s.faces.length > 3)
}
/** Planes of a broken block round a middle c, half-sizes r. */
export const hull = (rng, c, r, cuts = 14, chip = 0.2) => { const a0 = rng.range(0, TAU); return Array.from({ length: cuts }, (_, i) => { const y = clamp(1 - 2 * (i + 0.5) / cuts + rng.range(-0.2, 0.2), -1, 1), s = Math.sqrt(1 - y * y), a = a0 + i * GOLDEN + rng.range(-0.25, 0.25), n = [Math.cos(a) * s, y, Math.sin(a) * s]; return [n[0], n[1], n[2], dot(n, c) + Math.hypot(n[0] * r[0], n[1] * r[1], n[2] * r[2]) * (1 - chip * rng.next()), 'side'] }) }

/** Broken stone round a foot: a few big blocks, more middling ones, many small, thick near the rock and thinning out. */
export function scree(ctx, m, host, { R, n = 34, size = 0.05, c = [0, 0, 0], tint = null, lit = 0, reach = 1.7, from = 0.8, gloss = 0.15, sit = [0.12, 0.4], edge = 1 } = {}) {
  const own = ctx.fork('scree').rng, rng = own, H = ctx.height, coat = coatOf(ctx), N = Math.round(n), some = Math.max(N * 0.36, N * ctx.detail), a0 = rng.range(0, TAU), side = rng.range(0, TAU); let far = 0
  for (let i = 0; i < Math.min(N, some); i++) { // the big ones come first, and only small ones are left out at a distance
    const big = i < N * 0.1 ? 1 : i < N * 0.36 ? 0.55 : 0.27, a = a0 + i * GOLDEN + rng.range(-0.5, 0.5), thick = 0.75 + 0.35 * Math.cos(a - side), q0 = mix(from, reach, rng.next() ** 1.7) * thick * R, q = big < 0.3 ? Math.min(q0, far * edge) : q0, s = H * size * big * rng.range(0.7, 1.25)
    far = Math.max(far, q)
    const p = [c[0] + Math.cos(a) * q, s * rng.range(...sit), c[2] + Math.sin(a) * q], tone = rng.range(0.15, 0.85), gemmy = tint && rng.chance(0.22), col = gemmy ? tint : host.at(tone), F = frame(p, norm([rng.range(-0.5, 0.5), 1, rng.range(-0.5, 0.5)])), faces = solid(HABITS.chip(rng))
    facets(m, faces, F, s, (t, e, f) => { const up = f.n[1], k = coat && up > 0.35 ? coat.k * 0.8 : 0, v = (0.72 + 0.36 * ((f.i * 0.618 + tone) % 1)) * (0.45 + 0.55 * smooth(-0.4, 0.5, up)); m.ink([0, 1, 2].map(j => mix(mix(col[j] * v, host.pale[j], e * 0.3), k ? coat.at(0.5)[j] : 0, k)), 0.45 + 0.55 * t).skin(gemmy ? 0.5 : 0.04, gemmy ? 1 : gloss, 0).glow(ctx.pal.glow, (gemmy ? 0.35 : lit * (1 - t)) * ctx.lit) }, { bevel: s > H * 0.018 && ctx.detail > 0.4 ? 0.07 : 0, skip: '' })
  }
  if (!m.gems || size > 0.12) return; const r = ctx.fork('splinters' + c[0].toFixed(2)).rng, flakes = Math.round(N * 1.5 * mix(0.25, 1, clamp(ctx.detail))) // and what the hammer struck off it: splinters, most of them close by
  for (let i = 0; i < flakes; i++) { const a = r.range(0, TAU), q = R * mix(0.72, reach * 0.72, r.next() ** 1.5), s = H * size * mix(0.75, 0.2, Math.sqrt(i / flakes)) * r.range(0.8, 1.3), tone = r.range(0.25, 0.95), F = frame([c[0] + Math.cos(a) * q, s * 0.05, c[2] + Math.sin(a) * q], norm([r.range(-0.22, 0.22), 1, r.range(-0.22, 0.22)]), r.dir()); facets(m, solid(HABITS.splinter(r)), F, s, (t, e, f) => m.ink(host.at(clamp(tone + 0.25 * ((f.i * 0.618) % 1) - 0.1)).map((v, j) => mix(v, host.pale[j], 0.18)), 0.75 + 0.25 * t).skin(0.03, gloss, 0).glow(), { bevel: 0, grain: 0, skip: '' }) }
}
export { oklch, add, clamp, cross, dot, frame, GOLDEN, len, mad, mix, mul, norm, rotate, smooth, sub, TAU, hex, tune, blend, ramp }
