// Stones with something inside: geodes broken open, a cathedral, sawn agate and a dragon's egg.
// The layers of a broken rim (rind, bands, then crystals that point at the middle) follow the geode of ProcThreeTree's
// src/rocks/minerals/geometry.js, MIT, Copyright (c) 2026 SamG-Coder and contributors. See THIRD_PARTY.md. The bodies are our fields.
import { add, asWas, blend, clamp, crackle, cross, crystal, dot, facets, chips as flake, frame, gem, gemLook, gemOf, GOLDEN, hostOf, len, mad, metalOf, mix, mul, n3, norm, oklch, rocky, scree, smooth, stone, sub, TAU, tie, through, UP } from './geology-kit.js'

/** The bands of agate of this plant, by depth 0 rind .. 1 cavity: sharp layers of a few related colours with white and dark lines between. */
export const agate = ctx => ctx.once('agate', r => {
  const G = gemOf(ctx), n = r.int(9, 13), dh = r.pick([35, -40, 150, 70]), list = Array.from({ length: n }, (_, i) => { const k = r.next(); return i % 4 === 3 ? oklch(0.95, 0.02, G.h) : k < 0.35 ? G.at(r.range(0.36, 0.5)) : k < 0.7 ? G.at(r.range(0.62, 0.78)) : k < 0.88 ? G.at(r.range(0.45, 0.72), dh) : G.at(0.2) })
  return t => { const f = clamp(t, 0, 0.9999) ** 1.15 * n, i = Math.floor(f), u = f - i, c = list[i], e = list[Math.min(n - 1, i + 1)], k = smooth(0.82, 1, u); return [0, 1, 2].map(j => mix(c[j], e[j], k) * (0.93 + 0.07 * Math.sin(u * 19))) }
})

/** A hollow nodule: c middle, r its half-sizes, cuts [normal, distance] the plane it broke along, wall its thickness (part of the smallest r). */
export function hollow(ctx, m, { c, r, wall = 0.27, cuts, host, cell = 0.034, seed = 0, lit = 0.5, rough = 1, floor = true, pool = null, waves = 0.12, lean = null, pear = 0, fine = 1 }) {
  const S = Math.min(...r), f = 1 / S, o = seed * 9.7, bands = agate(ctx), pal = ctx.pal, k = [r[0] / S, r[1] / S, r[2] / S]
  const plain = (x, y, z) => { const a = (x - c[0]) / k[0], b = (y - c[1]) / k[1], d = (z - c[2]) / k[2]; return (Math.hypot(a, b, d) + n3(a * f * 1.7 + o, b * f * 1.7, d * f * 1.7) * S * waves) }
  // lean pushes it over, pear makes its foot (above 0) or its head the fatter end.
  const round = lean || pear ? (x, y, z) => { const v = y - c[1], q = 1 - pear * clamp(v / r[1], -1, 1); return plain(c[0] + (x - c[0] - (lean ? lean[0] * v : 0)) / q, y, c[2] + (z - c[2] - (lean ? lean[1] * v : 0)) / q) } : plain, ease = pear ? y => Math.min(1, 1 - pear * clamp((y - c[1]) / r[1], -1, 1)) : () => 1
  const outer = (x, y, z) => (round(x, y, z) - S) * ease(y), inner = (x, y, z) => (round(x, y, z) - S * (1 - wall)) * ease(y)
  const [n, at] = cuts, cut = (x, y, z) => (x - c[0]) * n[0] + (y - c[1]) * n[1] + (z - c[2]) * n[2] - at
  const field = (x, y, z) => { const a = outer(x, y, z); if (a > S * 0.12) return a; const i = inner(x, y, z), skin = a < -S * 0.12 ? a : a + (n3(x * f * 9 + o, y * f * 9, z * f * 9) * 0.012 + flake(x * f * 3.4, y * f * 3.4 + o, z * f * 3.4) * 0.055) * S * rough; return Math.max(skin, cut(x, y, z), -i) }
  const rind = rocky(ctx, host, { scale: ctx.height / S * 0.6 })
  const s = stone(ctx, m, field, {
    lo: [0, 1, 2].map(i => c[i] - r[i] * (i === 1 ? 1.18 : 1.18 * (1 + Math.abs(pear)) + (lean ? Math.abs(lean[i / 2]) * r[1] / r[i] : 0))), hi: [0, 1, 2].map(i => c[i] + r[i] * (i === 1 ? 1.18 : 1.18 * (1 + Math.abs(pear)) + (lean ? Math.abs(lean[i / 2]) * r[1] / r[i] : 0))), cell: S * cell, lip: 1.8, floor, paint: (p, n, ao, edge) => {
      const a = outer(...p), i = inner(...p), t = -a / (S * wall)
      if (t < 0.1 + 0.03 * n3(p[0] * f * 8, p[1] * f * 8, p[2] * f * 8)) return rind(p, n, ao, edge)
      m.ink(gemOf(ctx).at(0.17), 0.2 + 0.3 * ao).skin(0.4, 0.8, ctx.g.metal * 0.4).glow(pal.glow, lit * 0.1 * ctx.lit)
    },
  })
  const h = { ...s, field, inner, outer, cut, S, c, ...(lean || pear || fine < 1 || Math.max(...r) > S * 2.1 ? { r } : {}) }; brim(ctx, m, h, n, at, bands, lit, host, fine); return h
}
/** The broken brim of a hollow: a plate of agate whose rows follow its bands, so every band is as sharp as a drawn line. */
function brim(ctx, m, { S, c, inner, outer, r = [S, S, S] }, n, at, bands, lit, host, fine = 1) {
  const F = frame(mad(c, n, at), n), NA = ctx.k(168 * fine, fine < 1 ? 20 : 40), NR = ctx.k(30 * fine, fine < 1 ? 6 : 9), from = m.n, zero = (f, d, hi) => { let a = 0, b = hi; for (let i = 0; i < 22; i++) { const q = (a + b) / 2; f(...mad(F.o, d, q)) < 0 ? a = q : b = q } return (a + b) / 2 }
  const rays = Array.from({ length: NA }, (_, i) => { const a = i / NA * TAU, d = add(mul(F.x, Math.cos(a)), mul(F.z, Math.sin(a))), far = S * 2.4 * (Math.max(...r) > S * 2 ? Math.max(...r) / S / 1.6 : 1); return [d, zero(outer, d, far) * 0.985, zero(inner, d, far)] })
  m.at().root(c, UP, false).flex(0); const bump = (p, k) => n3(p[0] / S * k, p[1] / S * k, p[2] / S * k)
  for (let j = -1; j <= NR + 1; j++) for (let i = 0; i < NA; i++) {
    const t = clamp(j / NR), [d, ro, ri] = rays[i], p = mad(F.o, d, mix(ro, ri * 0.985, t) + (j < 0 ? S * 0.02 : 0)), y = S * (j < 0 || j > NR ? -0.06 : 0.012 + 0.022 * bump(p, 5) + 0.018 * Math.sin(t * Math.PI)), q = mad(p, n, y), w = clamp(t + bump(p, 4) * 0.045), rind = smooth(0.09, 0.05, t + bump(p, 9) * 0.03), col = bands(w), e = 0.12
    const nn = norm(add(add(n, mul(d, j < 0 ? 2 : j > NR ? -2 : 0)), [bump(p, 11) * e, bump(p, 12) * e, bump(p, 13) * e])); m.ink(col.map((v, k) => mix(v, host.dark[k], rind)), 0.9).skin(0.45, 0.95 * (1 - rind * 0.8), ctx.g.metal * 0.4).glow(ctx.pal.glow2, smooth(0.55, 1, t) * lit * 0.22 * ctx.lit); m.v(...q, ...nn)
  }
  // Which way round the rows run depends on the frame, so look once.
  const P = m.posA, v = i => [P[(from + i) * 3], P[(from + i) * 3 + 1], P[(from + i) * 3 + 2]], up = dot(cross(sub(v(NA + 1), v(NA)), sub(v(2 * NA), v(NA))), n) > 0
  for (let j = 0; j < NR + 2; j++) for (let i = 0; i < NA; i++) { const a = from + j * NA + i, b = from + j * NA + (i + 1) % NA; up ? m.quad(a, b, b + NA, a + NA) : m.quad(a, a + NA, b + NA, b) }
}
/** Crystals that line a hollow: they stand out of its wall side by side, points inward, great ones in the depth and ever smaller towards the rim. */
export function lining(ctx, m, h, { n, size, look, l = [1.7, 2.6], habit = 'quartz', to = h.c, key = 'lining', up = 0 }) {
  const rng = ctx.fork(key).rng, S = h.S, most = ctx.count(n * 2.1), coarse = ctx.detail < 0.5 ? 1.5 : 1, kind = { cube: 'corner', plate: 'spire' }[habit] ?? habit, wall = [], put = [], e = S * 0.03 // cubes show a corner, and flat plates would lie like paper
  for (let i = 0; i < h.n; i++) { const p = [h.P[i * 3], h.P[i * 3 + 1], h.P[i * 3 + 2]]; if (Math.abs(h.inner(...p)) > S * 0.04) continue; const deep = -h.cut(...p); if (deep > S * 0.02) wall.push([p, deep]) }
  for (let i = wall.length - 1; i > 0; i--) { const j = Math.floor(rng.next() * (i + 1)), q = wall[i]; wall[i] = wall[j]; wall[j] = q }
  // Twice round: first the great ones, then small ones into every gap they left.
  for (const fill of ctx.detail < 0.3 ? [1] : [1, 0.5]) for (const [p, deep] of wall) {
    if (put.length >= most) break; const t = smooth(0, S * 0.7, deep), w = size * coarse * fill * mix(0.32, 1.12, t) * rng.range(0.72, 1.18); if (put.some(o => len(sub(o.p, p)) < (o.w + w) * 0.7)) continue; put.push({ p, w })
    const g = norm([0, 1, 2].map(k => { const a = [...p], b = [...p]; a[k] -= e; b[k] += e; return h.inner(...a) - h.inner(...b) })), d = norm(add(add(mul(g, 0.85), mul(norm(sub(to, p)), 0.3)), add(mul(rng.dir(), 0.17), [0, up, 0]))); let L = rng.range(...l) * mix(0.8, 1.15, t); while (L > 1.35 && h.cut(...mad(p, d, w * L)) > -S * 0.01) L *= 0.85
    facets(m, crystal(kind, rng, L + 0.5), frame(mad(p, d, -w * 0.5), d, rng.dir()), w, look, { bevel: ctx.detail < 0.6 || w < size * 0.5 ? 0 : 0.11, grain: 0, safe: !asWas(ctx) })
  }
}
// Which way a specimen opens: towards where it is mostly looked at from.
const front = (rng, up, w = 0.5) => { const a = 1.05 + rng.range(-w, w), s = Math.sqrt(1 - up * up); return [Math.cos(a) * s, up, Math.sin(a) * s] }

/** Geode hearts: a nodule cracked in two, both halves lying open, or one half a bowl with a lit pool and an island in it. */
export function geodeheart(ctx, m) {
  const { g, pal, height: H, rng } = ctx, kind = ctx.once('kind', r => r.pick(['pair', 'pool', 'pair', 'single'])), host = hostOf(ctx, ctx.once('host', r => r.pick(['basalt', 'iron', 'marl', 'sand']))), G = gemOf(ctx), lit = 0.35 + 0.65 * g.seams, look = gemLook(ctx, { lit: lit * 0.8, tipLit: 0.12, metal: g.metal, clarity: g.clarity * 0.8, tone: 0.3 }), wall = mix(0.2, 0.36, g.bands), fat = g.gemSize
  if (kind === 'pool') {
    const R = H * 0.6, c = [0, R * 0.62, 0], n = norm([0.22, 1, 0.3]), h = hollow(ctx, m, { c, r: [R * 1.05, R * 0.8, R], wall, cuts: [n, R * 0.1], host, lit, seed: rng.next(), cell: 0.044 }), y = c[1] - R * 0.24
    lining(ctx, m, h, { n: 170 * g.gemCount, size: R * 0.08 * fat, look, to: [0, R * 1.5, 0] })
    // The pool: a sheet of still light with rings running out from the island.
    const NR = ctx.k(16, 7), NA = ctx.k(64, 24), edge = Array.from({ length: NA }, (_, i) => { const a = i / NA * TAU; let q = 0; while (q < R && h.inner(Math.cos(a) * q, y, Math.sin(a) * q) < R * 0.02) q += R * 0.012; return q }), base = m.n
    m.at().flex(0).glass(); for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) { const q = j / NR * edge[i], a = i / NA * TAU, w = Math.sin(j / NR * 26) * (1 - j / NR * 0.7); m.flex(0, j / NR, 0).ink(G.at(0.72)).skin(0.62, 1, 0.1).glow(pal.glow, (0.22 + 0.22 * w * w + 0.3 * (1 - j / NR) ** 3) * lit * ctx.lit); const nn = norm([-Math.cos(a) * w * 0.14, 1, -Math.sin(a) * w * 0.14]); m.v(Math.cos(a) * q, y + w * R * 0.005, Math.sin(a) * q, ...nn) }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = base + j * NA + i, b = base + j * NA + (i + 1) % NA; m.quad(a, b, b + NA, a + NA) } m.thin(false)
    // The island: one tall crystal and its court, rooted in the floor of the bowl.
    const clear = through(ctx, 0.35), isl = gemLook(ctx, { lit: 0.6, tipLit: 0.3, clarity: g.clarity }), bot = c[1] - R * 0.8 * (1 - wall); for (let i = 0; i < 7; i++) { const a = i * GOLDEN + 1, t = Math.sqrt(i / 7), top = H * mix(1, 0.62, t), p = [Math.cos(a) * t * R * 0.2, bot, Math.sin(a) * t * R * 0.2], d = norm([Math.cos(a) * t * 0.35, 1, Math.sin(a) * t * 0.35]), s1 = R * mix(0.1, 0.05, t) * fat; gem(ctx, m, p, d, s1, (top - bot) / s1, isl, { rng, clear, ghost: i === 0 ? 2 : 0, rows: 7 }) }
    scree(ctx, m, host, { R: R * 0.95, size: 0.06, tint: G.at(0.6), n: 40 }); return
  }
  const R = H * (kind === 'single' ? 0.5 : 0.47), n = front(rng, 0.34, 0.4), c = [0, H - R * 1.02, 0], tall = rng.range(0.95, 1.08), h = hollow(ctx, m, { c: kind === 'single' ? [0, R * 0.95, 0] : c, r: [R * 1.05, R * tall, R], wall, cuts: [n, R * 0.12], host, lit, seed: rng.next(), cell: 0.044 })
  lining(ctx, m, h, { n: 300 * g.gemCount, size: R * 0.085 * fat, look, to: mad(h.c, n, R * 0.35) })
  if (kind === 'pair') { // the lid lies beside it, face up
    const side = norm(cross(UP, n)), r2 = R * 0.68, p = add(mul(side, R * 1.28 * rng.sign()), mul([n[0], 0, n[2]], R * 0.75)), nn = norm(add([n[0] * 0.5, 0.85, n[2] * 0.5], mul(side, 0.1))), c2 = [p[0], r2 * 0.42, p[2]], b = hollow(ctx, m, { c: c2, r: [r2, r2 * 0.92, r2], wall, cuts: [nn, r2 * 0.05], host, lit, seed: rng.next(), cell: 0.06 })
    lining(ctx, m, b, { n: 150 * g.gemCount, size: r2 * 0.1 * fat, look, to: mad(c2, nn, r2 * 0.5), key: 'lid' })
  }
  scree(ctx, m, host, { R: R * 0.95, size: 0.07, tint: G.at(0.6), n: 46, from: 0.6 })
}

/** Cathedral geodes: a standing hollow as tall as a door, a chandelier of crystal hanging from its vault over a lit floor. */
export function cathedralgeode(ctx, m) {
  const { g, pal, height: H, rng } = ctx, host = hostOf(ctx, ctx.once('host', r => r.pick(['basalt', 'slate', 'char', 'iron']))), G = gemOf(ctx), lit = 0.35 + 0.65 * g.seams, look = gemLook(ctx, { lit: lit * 0.6, tipLit: 0.1, metal: g.metal, clarity: g.clarity * 0.8 }), n = front(rng, 0.08, 0.35), W = H * rng.range(0.31, 0.37), c = [0, H * 0.46, 0]
  const h = hollow(ctx, m, { c, r: [W, H * 0.54, W * 1.02], wall: mix(0.2, 0.34, g.bands), cuts: [n, W * 0.2], host, lit, seed: rng.next(), cell: 0.056, waves: 0.2 }), fat = g.gemSize, S = h.S
  lining(ctx, m, h, { n: 420 * g.gemCount, size: S * 0.09 * fat, look, to: mad(c, n, S * 0.4) })
  // The chandelier: crystals that grew down, longest in the middle.
  const clear = through(ctx, 0.35), big = gemLook(ctx, { a: G.at(0.5, 40), b: G.at(0.66, 25), c: G.at(0.85, 10), lit: 0.25, tipLit: 0.5, clarity: g.clarity }), px = -n[0] * S * 0.08, pz = -n[2] * S * 0.08; let top = c[1]; while (h.inner(px, top, pz) < 0 && top < H) top += H * 0.01
  for (let i = 0; i < 9; i++) { const q = i * GOLDEN, t = Math.sqrt(i / 9), L = H * mix(0.42, 0.13, t) * rng.range(0.85, 1.1), s = S * mix(0.13, 0.06, t) * fat; gem(ctx, m, [px + Math.cos(q) * t * S * 0.2, top + H * 0.02 - t * t * H * 0.03, pz + Math.sin(q) * t * S * 0.2], norm([Math.cos(q) * t * 0.32, -1, Math.sin(q) * t * 0.32]), s, L / s, big, { rng, clear, ghost: i < 2 ? 2 : 0, rows: 6, sunk: 0.2 }) }
  // And one that answers it from the floor.
  let low = c[1]; while (h.inner(px, low, pz) < 0 && low > 0) low -= H * 0.01; for (let i = 0; i < 5; i++) { const q = i * GOLDEN + 2, t = Math.sqrt(i / 5), s = S * mix(0.12, 0.06, t) * fat, L = H * mix(0.2, 0.1, t); gem(ctx, m, [px + Math.cos(q) * t * S * 0.2, low, pz + Math.sin(q) * t * S * 0.2], norm([Math.cos(q) * t * 0.4, 1, Math.sin(q) * t * 0.4]), s, L / s, big, { rng, clear, rows: 5 }) }
  scree(ctx, m, host, { R: W * 1.05, size: 0.05, tint: G.at(0.6), n: 44, from: 0.75 })
}

/** Agate slices: sawn sheets of banded stone standing in a rock, thin enough for the light behind to come through. */
export function agateslice(ctx, m) {
  const { g, pal, height: H, rng } = ctx, host = hostOf(ctx, ctx.once('host', r => r.pick(['char', 'iron', 'basalt']))), bands = agate(ctx), way = 1.05 + rng.range(-0.35, 0.35), N = Math.max(1, Math.round(3 * g.gemCount)), lit = 0.3 + 0.7 * g.seams, R0 = H * 0.4 * g.gemSize ** 0.4
  for (let s = 0; s < N; s++) {
    const r = ctx.fork('slice' + s).rng, big = s === 0, R = big ? H * 0.5 : R0 * r.range(0.55, 0.85), th = R * 0.075, turn = way + (big ? 0 : (s % 2 ? 1 : 1) * r.range(-0.25, 0.25)), out = [Math.cos(turn), 0, Math.sin(turn)], side = [-out[2], 0, out[0]], lean = r.range(0.04, 0.16) * (big ? 1 : 1.5), up = norm(add(UP, mul(out, -lean))), q = big ? 0 : (s % 2 ? 1 : -1) * H * r.range(0.36, 0.5), base = add(mul(side, q), mul(out, big ? 0 : H * (s % 2 ? 0.2 : -0.16) * r.range(0.9, 1.3))), c = mad(base, up, R * 0.86)
    const ph = Array.from({ length: 6 }, () => r.range(0, TAU)), edge = a => 1 + 0.07 * Math.sin(2 * a + ph[0]) + 0.05 * Math.sin(3 * a + ph[1]) + 0.03 * Math.sin(5 * a + ph[2]) + 0.012 * Math.sin(11 * a + ph[3]), cx = r.range(-0.16, 0.16), cy = r.range(-0.16, 0.16), hole = r.range(0.16, 0.26), corners = r.int(4, 7), nz = norm(cross(side, up)), z = dot(nz, out) < 0 ? mul(nz, -1) : nz, hand = dot(cross(side, up), z) > 0
    const pt = (t, a, k) => { // t 0 rim .. 1 cavity: bands follow the rim outside and turn into a many-cornered fort inside
      const f = 1 - t * (1 - hole), poly = Math.cos(Math.PI / corners) / Math.cos((((a + ph[4]) % (TAU / corners)) + TAU / corners) % (TAU / corners) - Math.PI / corners), e = mix(edge(a), poly * (1 + 0.05 * Math.sin(3 * a + ph[5])), smooth(0, 0.8, t)) * R * f, x = Math.cos(a) * e + cx * R * t, y = Math.sin(a) * e + cy * R * t; return add(add(c, add(mul(side, x), mul(up, y))), mul(z, k)) }
    const NA = ctx.k(big ? 110 : 72, 28), NR = ctx.k(big ? 58 : 34, 9), from = m.n; m.at().root(base, UP, false).flex(0)
    for (const f of [1, -1]) { const b = m.n; for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) { const t = j / NR, a = i / NA * TAU, v = pt(t, a, f * th / 2), w = t + n3(Math.cos(a) * 3 + s * 7, Math.sin(a) * 3, t * 3) * 0.03, col = bands(w), rind = smooth(0.035, 0.015, t); m.flex(0, t, s * 0.3).ink(col.map((x, k) => mix(x, host.dark[k], rind))).skin(0.78 * (1 - rind), 1, g.metal * 0.5).glow(pal.glow2, clamp((0.06 + 0.7 * smooth(0.72, 1, t) + 0.1 * smooth(0.3, 0, Math.abs(((w * 9) % 1) - 0.5))) * lit * (1 - rind)) * ctx.lit); m.v(...v, ...mul(z, f)) }
      for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = b + j * NA + i, e = b + j * NA + (i + 1) % NA; f > 0 === hand ? m.quad(a, e, e + NA, a + NA) : m.quad(a, a + NA, e + NA, e) } }
    const wallOf = (t, inside) => { const b = m.n; for (const k of [1, -1]) for (let i = 0; i < NA; i++) { const a = i / NA * TAU, d = add(mul(side, Math.cos(a)), mul(up, Math.sin(a))), v = pt(t, a, k * th / 2); m.ink(inside ? gemOf(ctx).at(0.4) : host.at(0.3 + 0.3 * n3(i * 0.4, s, k)), 0.8).skin(0.3, inside ? 0.9 : 0.1).glow(pal.glow, inside ? 0.6 * lit * ctx.lit : 0); m.v(...v, ...mul(d, inside ? -1 : 1)) } for (let i = 0; i < NA; i++) { const a = b + i, e = b + (i + 1) % NA; inside === hand ? m.quad(a, e, e + NA, a + NA) : m.quad(a, a + NA, e + NA, e) } }
    wallOf(0, false); wallOf(1, true); tie(m, from)
    // Small crystals close the cavity like teeth.
    const teeth = ctx.count(big ? 46 : 22), look = gemLook(ctx, { lit: 0.5, tipLit: 0.4, clarity: g.clarity }); for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU + r.range(-0.05, 0.05), p = pt(1.0, a, r.range(-0.3, 0.3) * th), mid = pt(1, a + Math.PI, 0), d = norm(add(sub(mid, p), mul(z, r.range(-0.4, 0.4) * len(sub(mid, p))))), k = R * r.range(0.02, 0.036); facets(m, crystal('quartz', r, r.range(2, 3.6)), frame(mad(p, d, -k * 0.5), d), k, look, { bevel: 0, grain: 0 }) }
  }
  // The rock they were sawn from holds them up.
  const S = H * 0.3, o = rng.range(0, 30), F = (x, y, z) => { const d = Math.hypot(x / 1.7, y * 1.5, z / 1.0); const e = (d - S * 0.62) * 0.8; return e > S * 0.3 ? e : e + flake(x / S * 2.6 + o, y / S * 2.6, z / S * 2.6) * S * 0.09 + flake(x / S * 7, y / S * 7 + o, z / S * 7) * S * 0.02 }, ca = Math.cos(way), sa = Math.sin(way); stone(ctx, m, (x, y, z) => F(-x * sa + z * ca, y, x * ca + z * sa), { lo: [-S * 1.5, 0, -S * 1.5], hi: [S * 1.5, S * 0.8, S * 1.5], cell: S * 0.04, paint: rocky(ctx, host, { scale: 1.6 }), lip: 1.9 })
  scree(ctx, m, host, { R: S, size: 0.05, tint: gemOf(ctx).at(0.6) })
}

/** Dragon eggs: a nodule whose mud shrank into plates, with walls of gold between them and something alight inside. */
export function dragonegg(ctx, m) {
  const { g, pal, height: H, rng } = ctx, host = hostOf(ctx, ctx.once('host', r => r.pick(['marl', 'iron', 'char', 'slate']))), metal = metalOf(ctx, { gold: 4, copper: 2, silver: 1 }), G = gemOf(ctx), lit = 0.3 + 0.7 * g.seams, R = H * 0.4, k = mix(3.8, 2.3, clamp((g.gemSize - 0.75) / 0.55)), o = rng.range(0, 40), n = front(rng, 0.3, 0.3), c = [0, H * 0.5, 0], tilt = norm([rng.range(-0.25, 0.25), 1, rng.range(-0.25, 0.25)])
  const egg = (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; const v = (x * tilt[0] + y * tilt[1] + z * tilt[2]) / (H * 0.5), q = Math.hypot(x, y * 0.79, z); return (q - R * (1 - 0.13 * v)) * 0.95 }
  const wallAt = (x, y, z) => crackle(x / R * k * 0.5 + o, y / R * k * 0.5, z / R * k * 0.5), bite = (x, y, z) => { const b = mad(c, n, R * 1.06); return Math.hypot(x - b[0], y - b[1], z - b[2]) - R * mix(0.5, 0.72, g.gemCount / 1.5) + flake(x / R * 3 + o, y / R * 3, z / R * 3) * R * 0.09 }, inside = (x, y, z) => egg(x, y, z) + R * 0.2
  const field = (x, y, z) => { const e = egg(x, y, z); if (e > R * 0.2) return e; const hole = -Math.min(bite(x, y, z), inside(x, y, z)); if (e < -R * 0.13 || hole > R * 0.1) return Math.max(e, hole); const w = wallAt(x, y, z)[0], plate = -0.075 * R * smooth(0.05, 0.42, w) + 0.05 * R * smooth(0.13, 0.05, w) * smooth(0, 0.05, w + 0.03); return Math.max(e + plate + flake(x / R * 6, y / R * 6, z / R * 6 + o) * R * 0.02, hole) }
  const paint = rocky(ctx, host, { scale: 1.3, gloss: 0.35, tone: 0.05, hue: p => { const id = wallAt(...p)[1], q = G.at(0.5 + id * 0.14, id * 40); return [...q, 0.42] } })
  const s = stone(ctx, m, field, { lo: [-R * 1.15, 0, -R * 1.15], hi: [R * 1.15, H * 1.03, R * 1.15], cell: R * 0.048, lip: 1.6, paint: (p, nn, ao, e) => {
    const w = wallAt(...p)[0], d = egg(...p), q = smooth(0.14, 0.085, w), deep = smooth(-R * 0.17, -R * 0.195, d), cutF = smooth(-R * 0.045, -R * 0.07, d) * (1 - deep); paint(p, nn, ao, e)
    if (deep > 0.5) return m.ink(G.at(0.2), 0.4).skin(0.4, 0.9).glow(pal.glow, 0.14 * lit * ctx.lit)
    if (q > 0.4 || cutF > 0.5) { const b = q > 0.4 ? metal(0.45 + 0.4 * e + 0.25 * nn[1]) : agate(ctx)(clamp(-d / (R * 0.2))); m.ink(b, 0.5 + 0.5 * ao).skin(0.1, 0.95, q > 0.4 ? 0.3 + 0.6 * g.metal : 0.1).glow(pal.glow2, smooth(0.05, 0.0, w) * lit * 0.9 * ctx.lit) }
  } })
  s.S = R; s.inner = inside; s.cut = (x, y, z) => -bite(x, y, z)
  lining(ctx, m, s, { n: 170 * g.gemCount, size: R * 0.075, look: gemLook(ctx, { lit: lit * 0.6, clarity: g.clarity, tipLit: 0.2 }), to: mad(c, n, R * 0.3), l: [1.4, 2.2] })
  // It lies on a stalk of crystal (the poster's egg was drawn before anybody asked what held it).
  if (!asWas(ctx)) gem(ctx, m, add(mad(c, n, R * 0.3), [0, -R * 1.3, 0]), UP, R * 0.09, 14.5, gemLook(ctx, { lit: 0.7 }), { rng: ctx.fork('stalk').rng, rows: 4 })
  // What is in the egg: a curled ember, ribbed like something with a spine.
  const heart = mad(c, n, R * 0.3), F0 = frame(heart, n, UP), parts = ctx.k(20, 9), from = m.n
  for (let i = 0; i < parts; i++) { const t = i / (parts - 1), a = t * 4.6 + 0.4, q = R * mix(0.42, 0.12, t), p = add(heart, add(mul(F0.x, Math.cos(a) * q), mul(F0.z, Math.sin(a) * q))), r = R * (0.17 * Math.sin(Math.PI * clamp(0.12 + 0.86 * (1 - t))) + 0.02), d = norm(add(mul(F0.x, -Math.sin(a)), mul(F0.z, Math.cos(a)))); facets(m, crystal('double', rng, 1.35), frame(p, d, F0.y), r, (u, e) => m.ink(blend(pal.tip, G.at(0.7), t)).skin(0.7, 0.9).glow(i % 2 ? pal.glow : pal.glow2, (0.55 + 0.35 * Math.abs(u - 0.5) + e * 0.3) * Math.max(0.6, lit) * ctx.lit), { bevel: 0.1, grain: 0 }) }
  tie(m, from); scree(ctx, m, host, { R: R * 0.8, size: 0.085, tint: metal(0.7), n: 60, from: 0.35, reach: 1.7, lit: 0 })
}
