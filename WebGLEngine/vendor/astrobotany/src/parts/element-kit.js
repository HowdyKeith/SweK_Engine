// Tools for specimens of alien matter: every shape an element takes, painted from one matter (src/elements/matter.js).
// Everything is drawn in a space where the specimen is about 1 high; build() scales it to its real size at the end.
// Like stone it is written as stem, never as a part: it does not close for the season. Loose pieces swing a little.
import { add, clamp, cross, dot, frame, GOLDEN, len, mad, mix, mul, norm, perp, rotate, smooth, sub, TAU } from '../core/math.js'
import { blend, hex, ramp, tune } from '../core/color.js'
import { frames, surface, tube } from '../core/shapes.js'
import { chromeOf, crystal, facets, n3, solid, stone, UP } from './geology-kit.js'
import { sampler } from '../elements/matter.js'

const ALOFT = 0.4
export const V = (x, y, z) => [x, y, z], polar = (a, r, y = 0) => [Math.cos(a) * r, y, Math.sin(a) * r]
/** The points of a closed or open curve: f(t) for t 0..1. */
export const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))

/** Build in unit space, then make it ctx.height high. */
export function unit(ctx, m, draw) {
  const H = ctx.height, from = m.n; ctx.height = 1; draw(); ctx.height = H
  const P = m.posA, R = m.rootA, B = m.bindA, Q = m.hypA; let top = 0; for (let i = from; i < m.n; i++) top = Math.max(top, P[i * 3 + 1]); const s = H / (top || 1)
  for (let i = from; i < m.n; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] *= s; R[i * 7 + k] *= s; Q[i * 5 + k] *= s } B[i * 4 + 2] *= s; Q[i * 5 + 3] *= s }
  m.eye4 *= s; for (const l of ctx.lenses ?? []) if (!l.scaled) { l.p = mul(l.p, s); l.r *= s; l.scaled = true }
}

/** Everything a specimen needs: its colours, its paints and its shapes. */
export function kit(ctx, m, matter) {
  const C = matter.color, S = matter.surface, c = { deep: hex(C.deep), body: hex(C.body), second: hex(C.second), accent: hex(C.accent), glow: hex(C.glow), glow2: hex(C.glow2), white: [0.97, 0.98, 1], black: [0.006, 0.006, 0.01] }
  const rng = ctx.fork('specimen').rng, L = ctx.lit, look = sampler(matter, { soft: 0.07 }), o = new Float64Array(11), far = ctx.detail < 0.4, lit = matter.light.amount
  const metal = ramp([mul(c.deep, 0.8), blend(c.deep, c.body, 0.45), c.body, blend(c.body, c.accent, 0.7), blend(c.accent, c.white, 0.6)]), gleam = ramp([c.deep, c.body, c.second, c.accent])
  const K = { ctx, m, M: matter, c, S, rng, far, lit, L, metal, gleam, d: ctx.detail, k: ctx.k, count: ctx.count }

  /** How far the matter stands out at a point, -1..1: the same cracks and plates mat() paints, for a body's own shape. */
  K.relief = (p, scale = 1) => look(p[0] * 2 * scale, p[1] * 2 * scale, p[2] * 2 * scale, o)[9]

  // ---- Paints: (p, n, t, ao) sets the brush. p in the specimen's space, t along the piece.
  /** The matter itself, structure and all. */
  K.mat = ({ scale = 1, glow = 1, shade = 1, clear = 0, ph = 0, at = [0, 0, 0], gloss, chrome = S.metal > 0.4 ? 1 : 0, dark = 0 } = {}) => (p, n, t = 0, ao = 1) => {
    look((p[0] - at[0]) * 2 * scale, (p[1] - at[1]) * 2 * scale, (p[2] - at[2]) * 2 * scale, o); let q = [o[0], o[1], o[2]]; const up = 0.62 + 0.38 * smooth(-0.9, 0.5, n[1]), lum = q[0] * 0.3 + q[1] * 0.55 + q[2] * 0.15
    if (chrome) { const k = chromeOf(metal, n, Math.sin(p[1] * 23 + n[0] * 5) * 0.8); q = q.map((v, i) => mix(k[i], v, 0.35 + 0.45 * o[10])) }
    m.ink(q.map(v => v * up * shade * (0.45 + 0.55 * ao) * (1 - dark)), clamp(ao * (0.75 + 0.25 * up))).skin(clear || (S.clarity > 0.5 ? 0.45 : clamp(o[8] * 0.6)), gloss ?? o[5], Math.max(o[7], o[6] * 0.5)).glow(o[4] ? c.glow2 : c.glow, clamp(o[3] * glow) * L); if (!m.b[2]) m.flex(0, t, ph); void lum
  }
  /** One colour, rubbed pale where it catches the light. */
  K.flat = (col, { gloss = S.gloss, pearl = 0, soft = 0.1, glow = 0, which = 0, ph = 0, rim = 0 } = {}) => (p, n, t = 0, ao = 1) => { const up = 0.6 + 0.4 * smooth(-0.9, 0.5, n[1]), q = typeof col === 'function' ? col(t, p, n) : col, g = typeof glow === 'function' ? glow(t, p, n) : glow; m.ink(q.map(v => v * up * (0.4 + 0.6 * ao)), ao).skin(soft, gloss, pearl).glow(which ? c.glow2 : c.glow, clamp(g) * L); if (!m.b[2]) m.flex(0, t, ph); void rim }
  /** Mirror metal: r a ramp, wave how it ripples. */
  K.mirror = ({ r = metal, wave = 1, pearl = 0.45, glow = 0, ph = 0, ruled = 0 } = {}) => (p, n, t = 0, ao = 1) => { const g = typeof glow === 'function' ? glow(t, p, n) : glow, q = chromeOf(r, n, Math.sin(p[1] * 27 + n[0] * 5 + p[0] * 9) * wave); m.ink(q.map(v => v * (0.35 + 0.65 * ao) * (ruled ? 0.8 + 0.2 * Math.sin(t * ruled) : 1)), ao).skin(0.02, 0.97, pearl).glow(c.glow, clamp(g) * L); if (!m.b[2]) m.flex(0, t, ph) }
  /** Clear: glass, water, blown crystal. */
  K.clear = (col = c.accent, { soft = 0.88, pearl = Math.max(0.15, S.pearl), glow = 0, which = 0 } = {}) => (p, n, t = 0) => { const g = typeof glow === 'function' ? glow(t, p, n) : glow; m.ink(typeof col === 'function' ? col(t, p, n) : col, 1).skin(typeof soft === 'function' ? soft(t, p, n) : soft, 1, pearl).glow(which ? c.glow2 : c.glow, clamp(g) * L); if (!m.b[2]) m.flex(0, t, 0) }
  /** Pure light. */
  K.light = (amount = 0.9, which = 0, col = c.accent) => (p, n, t = 0) => { m.ink(typeof col === 'function' ? col(t) : col, 1).skin(0.6, 0.6, 0).glow(which ? c.glow2 : c.glow, clamp(typeof amount === 'function' ? amount(t, p) : amount) * L); if (!m.b[2]) m.flex(0, t, which * 0.4) }
  /** Facets that mirror each other: neighbours differ hard, a few flash. For facets(). */
  K.facet = ({ clear = 0, glow = 0.25, edge = 0.6, tone = 0, grade = 1, r = gleam, pearl = Math.max(S.pearl, S.metal * 0.45), gloss = 1 } = {}) => (t, e, f, p) => { const a = (f.i * 0.618 + tone) % 1, flash = a > 0.86 ? 1 : 0, v = clamp(0.12 + 0.62 * a + 0.24 * t * grade); let q = r(v); if (flash) q = blend(q, c.white, 0.55); m.ink(q.map((w, i) => mix(w * (0.72 + 0.4 * a), c.accent[i], e * edge)), 0.7 + 0.3 * t).skin(clear, gloss, pearl).glow(flash ? c.glow2 : c.glow, clamp(((1 - t) ** 2.4 * 0.7 + flash * 0.25 + e * 0.25) * glow) * L); if (!m.b[2]) m.flex(0, t, a) }

  // ---- Shapes.
  const open = (root, swing) => { if (swing) m.bind(ALOFT, swing[2] ?? 0); m.at().root(root ?? [0, 0, 0], UP, false).flex(...(swing ? [swing[0], 1, swing[2] ?? 0] : [0])) }, shut = swing => { if (swing) m.bind(0, 0); m.thin(false).glow() }
  /** A surface pos(u, v) with the paint of look(p, n, t). */
  K.sheet = (nu, nv, pos, paint, { loop = false, thin = false, glass = false, flip = false, root, swing, t: tt = (u, v) => v } = {}) => { open(root, swing); surface(m, nu, nv, pos, { loop, thin, glass, flip, paint: (u, v, p, n) => paint(p, n, tt(u, v)) }); shut(swing) }
  /** A ball. shape(n, u, v) -> how far out, 1 plain. y its axis, sq its height, cut [v0, v1] a part of it. */
  K.ball = (at, r, paint, { sides = 26, rows, y = UP, sq = 1, shape, glass, swing, cut = [0, 1], thin, flip } = {}) => { const F = frame(at, y), nu = Math.max(7, ctx.sides(sides)), nv = Math.max(4, Math.round((rows ?? sides * 0.55) * nu / sides)); K.sheet(nu, nv, (u, v) => { const a = u * TAU, w = mix(cut[0], cut[1], v) * Math.PI, l = [Math.cos(a) * Math.sin(w), -Math.cos(w) * sq, Math.sin(a) * Math.sin(w)], k = r * (shape ? shape(l, u, v) : 1); return add(at, add(add(mul(F.x, l[0] * k), mul(F.y, l[1] * k)), mul(F.z, l[2] * k))) }, paint, { loop: true, glass, swing, thin, flip, root: at }) }
  /** A turned body: profile r(v), y(v), about the axis through `at`. rib(a, v) multiplies its radius. */
  K.turn = (at, prof, paint, { sides = 28, rows = 30, y = UP, rib, glass, thin, swing, flip, from = 0, to = 1 } = {}) => { const F = frame(at, y), nu = ctx.sides(sides), nv = ctx.k(rows); K.sheet(nu, nv, (u, v) => { const a = mix(from, to, u) * TAU, [r, h] = prof(v), k = r * (rib ? rib(a, v) : 1); return add(at, add(add(mul(F.x, Math.cos(a) * k), mul(F.y, h)), mul(F.z, Math.sin(a) * k))) }, paint, { loop: from === 0 && to === 1, glass, thin, swing, flip, root: at }) }
  /** A tube along points. r a number or r(t). */
  K.rope = (pts, r, paint, { sides = 8, flat = 1, section, twist = 0, cap = 'round', glass, swing, facets } = {}) => { open(pts[0], swing); tube(m, pts, { keepRoot: true, ...(facets ? { facets } : {}), sides: facets ? facets : ctx.sides(sides), flat, twist, section, cap, glass, radius: typeof r === 'function' ? r : () => r, paint: (t, a, p, n) => paint(p, n, t) }); shut(swing) }
  /** A tube that closes on itself: pts without the first point again. */
  K.loop = (pts, r, paint, { sides = 8, flat = 1, section, turns = 0, glass, swing } = {}) => {
    const n = pts.length, fs = frames([...pts, pts[0], pts[1]]), last = fs[n], f0 = fs[0], slip = Math.atan2(dot(last.x, f0.z), dot(last.x, f0.x)), nu = ctx.sides(sides)
    K.sheet(nu, n, (u, v) => { const i = Math.round(v * n) % n, f = fs[i], a = u * TAU, w = a + (v % 1) * (slip + turns * TAU) + (v >= 1 ? 0 : 0), k = (typeof r === 'function' ? r(v % 1) : r) * (section ? section(a, v) : 1), x = Math.cos(w) * k, z = Math.sin(w) * k * flat; return add(f.o, add(mul(f.x, x), mul(f.z, z))) }, paint, { loop: true, glass, swing, root: pts[0] })
  }
  K.ring = (at, axis, R, r, paint, o = {}) => { const F = frame(at, axis), n = ctx.k(o.n ?? 48, 14); K.loop(Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return add(at, add(mul(F.x, Math.cos(a) * R), mul(F.z, Math.sin(a) * R * (o.oval ?? 1)))) }), r, paint, { sides: 7, ...o }) }
  /** Flat plates given corner by corner, both sides drawn: [[p, q, r, s], colour(i) or a paint, ...]. For mosaics: no colour runs over an edge. */
  K.plates = (list, paint, { swing, root } = {}) => { open(root, swing); m.thin(true); list.forEach((q, i) => { const n = norm(cross(sub(q[1], q[0]), sub(q[q.length - 1], q[0]))), b = m.n; for (const p of q) { paint(p, n, i / list.length, i); m.v(...p, ...n) } for (let j = 1; j + 1 < q.length; j++) m.tri(b, b + j, b + j + 1) }); m.list.push(m.n - list[list.length - 1].length, m.n - 1, m.n - 1); shut(swing) }
  /** One lick of light or ice: along d from p, l long, w thick, swaying. */
  K.lick = (p, d, l, w, paint, { ph = 0, bend = [0, 0, 0], sway = 0.14, sides = 7, glass, swing, facets } = {}) => { const F = frame(p, d); K.rope(line(ctx.k(12, 5), t => add(mad(p, F.y, l * t), add(mul(F.x, Math.sin(t * 4 + ph) * l * sway * t), mul(bend, l * t * t)))), t => w * Math.sin(Math.PI * (0.14 + 0.86 * t)) ** 0.8 * (1 - 0.25 * t) + 0.0006, paint, { sides, cap: 'point', glass, swing, facets }) }
  /** Flat-faced solids: planes or faces, set in frame F at a size. */
  K.cut = (faces, F, size, paint, opt = {}) => facets(m, Array.isArray(faces[0]) ? solid(faces) : faces, F.o ? F : frame(F), size, paint, { bevel: far ? 0 : 0.05, grain: 0, skip: '', ...opt })
  /** A jewel: every facet broken into the reflections of the facets behind it, under a clear skin with bright edges. */
  K.jewel = (faces, F, size, { r = gleam, tone = 0, glow = 0.35, swing, bits = 1, clear = 0.86, edge = 0.05, heart = 1 } = {}) => {
    const own = [], T = far ? 0 : bits; for (const f of faces) { const k = f.pts.length, mid = mul(f.pts.reduce(add, [0, 0, 0]), 1 / k); if (!T || k < 3) { own.push(f); continue } const a = mix(0.2, 0.5, (own.length * 0.618) % 1), cc = add(mid, mul(sub(f.pts[0], mid), a * 0.4)); for (let i = 0; i < k; i++) { const p = f.pts[i], q = f.pts[(i + 1) % k], h = mul(add(p, q), 0.5), n1 = add(cc, mul(sub(h, cc), 0.45)); own.push({ n: f.n, tag: 's', pts: [cc, p, n1] }, { n: f.n, tag: 's', pts: [p, q, n1] }, { n: f.n, tag: 's', pts: [cc, n1, q] }) } }
    facets(m, own.map(f => ({ ...f, pts: f.pts.map(p => mul(p, 0.975)) })), F, size, K.facet({ clear: 0.25, glow, edge: 0, tone, r, grade: heart }), { bevel: 0, grain: 0, skip: '', swing })
    facets(m, faces, F, size, (t, e, f) => { m.ink(blend(e > 0.4 ? c.accent : c.body, c.white, e * 0.6), 1).skin(clamp(clear + 0.1 - e * 0.55), 1, 0.12).glow(c.glow2, e * 0.12 * L) }, { bevel: edge, grain: 0, skip: '', glass: true, swing })
  }
  /** A crystal of a habit, standing at p along d: l its length in half-widths. */
  K.crystal = (habit, p, d, size, l, paint, { sunk = 0.4, hint, rows = 1, glass = false, swing, bevel = 0.09, r = rng } = {}) => { const F = frame(mad(p, norm(d), -size * sunk), norm(d), hint ?? r.dir()), faces = crystal(habit, r, l); facets(m, faces, F, size, paint, { rows: far ? 1 : rows, glass, bevel: far ? 0 : bevel, grain: 0.03, swing, skip: swing ? '' : 'base' }); return { F, faces } }
  /** A body from a distance function. */
  K.blob = (f, lo, hi, cell, paint, { glass, floor = false, swing, ao = 1, lip = 1.5, root = [0, 0, 0] } = {}) => stone(ctx, m, f, { lo, hi, cell, lip, floor, ao, glass, swing, root, paint: (p, n, a, e) => paint(p, n, p[1], a, e) })
  /** Many small grains: place(i, t) -> { p, s, d? } or null. An eight-sided chip each. */
  K.grains = (n, place, paint, { swing, long = 1 } = {}) => {
    n = Math.max(4, ctx.count(n)); for (let i = 0; i < n; i++) { const g = place(i, (i + 0.5) / n); if (!g) continue; const F = frame(g.p, g.d ?? rng.dir()), b = m.n, sw = swing ? [swing[0], 1, (i * 0.377) % 1] : null; open(g.p, sw)
      const c6 = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]], top = [0, long * (g.l ?? 1), 0], bot = [0, -long * (g.l ?? 1), 0], put = v => add(g.p, mul(add(add(mul(F.x, v[0]), mul(F.y, v[1])), mul(F.z, v[2])), g.s))
      for (let j = 0; j < 4; j++) for (const [q, e] of [[top, 1], [bot, -1]]) { const A = put(c6[j]), B = put(c6[(j + 1) % 4]), D = put(q), nn = norm(cross(sub(B, A), sub(D, A))), out = dot(nn, sub(A, g.p)) < 0 ? mul(nn, -1) : nn, ix = [A, B, D].map(w => { paint(w, out, g.t ?? i / n); return m.v(...w, ...out) }); dot(nn, out) > 0 ? m.tri(...ix) : m.tri(ix[0], ix[2], ix[1]); void e }
      m.list.push(b, b, m.n - 1); shut(sw) }
  }
  /** A tongue of fire: a hot core in a clear skin. */
  K.flame = (at, h, r, { lean = [0, 0, 0], ph = 0, curl = 0.5, hot = 1, which = 0, skin = true } = {}) => {
    const n = ctx.k(16, 7), sway = t => add(mul(lean, h * t * t), mul([Math.sin(t * 5 + ph * 6.3), 0, Math.cos(t * 4.4 + ph * 9)], h * 0.09 * curl * t)), body = (k, ink, ampl, glass) => K.sheet(ctx.sides(glass ? 12 : 8), n, (u, v) => { const a = u * TAU + v * 1.6 * curl, w = r * k * Math.sin(Math.PI * Math.min(1, 0.16 + v * 0.84)) ** 0.85 * (1 - v * 0.35) * (1 + 0.16 * Math.sin(a * 3 + ph * 9 + v * 3)), q = sway(v); return add(at, [Math.cos(a) * w + q[0], h * k ** 0.35 * v + q[1], Math.sin(a) * w + q[2]]) }, (p, nn, t) => { m.flex(0.05 * h, t, ph).ink(ink(t), 1).skin(glass ? 0.8 : 0.6, 0.5, 0.05).glow(t > 0.55 !== !!which ? c.glow2 : c.glow, clamp(ampl(t) * hot) * L) }, { loop: true, glass, root: at })
    m.bind(0.1, ph); body(0.55, t => blend(c.white, c.second, t), t => 1 - 0.45 * t, false); if (skin) body(1, t => blend(c.second, c.body, t), t => 0.42 * (1 - t) + 0.12, true); m.bind(0, 0)
  }
  /** A jagged bolt from a to b, with side branches. */
  K.bolt = (a, b, r, { jag = 0.16, n = 9, forks = 2, amount = 0.95, which = 0, swing } = {}) => {
    const d = sub(b, a), l = len(d), F = frame(a, norm(d)), pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = (i && i < n ? 1 : 0) * jag * l; return add(add(a, mul(d, t)), add(mul(F.x, rng.range(-1, 1) * w), mul(F.z, rng.range(-1, 1) * w))) })
    K.rope(pts, t => r * (1.05 - 0.75 * t), K.light(amount, which), { sides: 4, cap: 'point', swing }); if (forks > 0) for (let i = 0; i < forks; i++) { const p = pts[rng.int(1, n - 2)], w = norm(add(mul(norm(d), 0.8), mul(rng.dir(), 0.9))); K.bolt(p, mad(p, w, l * rng.range(0.2, 0.42)), r * 0.55, { jag, n: Math.max(3, n >> 1), forks: forks - 1.5, amount: amount * 0.8, which: 1 - which, swing }) }
  }
  return K
}

// ---- Gem cuts as planes [nx, ny, nz, distance, tag]: the table faces +y, the widest line (girdle) is at y = 0 and about 1 across.
const DEG = Math.PI / 180, plane = (phi, up, w, g, tag = 'side') => { const s = Math.sin(up * DEG), c = Math.cos(up * DEG); return [Math.cos(phi) * s, c, Math.sin(phi) * s, s * w + c * g, tag] }
const support = pts => phi => Math.max(...pts.map(p => p[0] * Math.cos(phi) + p[1] * Math.sin(phi)))
const round = n => Array.from({ length: n }, (_, i) => i / n * TAU)
/** Outlines of a stone seen from above, as points. */
const OUTLINES = {
  brilliant: round(48).map(a => [Math.cos(a), Math.sin(a)]),
  marquise: round(48).map(a => { const x = Math.cos(a), s = Math.sign(Math.sin(a)); return [x * 1.25, s * 0.56 * (1 - x * x) ** 0.8] }),
  pear: round(48).map(a => { const x = Math.cos(a), k = 1 - 0.42 * (x + 1) / 2; return [x * 1.15, Math.sin(a) * 0.86 * k * (x > 0.4 ? 1 - (x - 0.4) * 0.6 : 1)] }),
  cushion: round(48).map(a => { const c = Math.cos(a), s = Math.sin(a), e = 0.55; return [Math.sign(c) * Math.abs(c) ** e, Math.sign(s) * Math.abs(s) ** e * 0.86] }),
  trillion: round(48).map(a => { const k = 1 / Math.cos(((a / (TAU / 3)) % 1 - 0.5) * TAU / 3 * 0.62) * 0.82; return [Math.cos(a) * k, Math.sin(a) * k] }),
}
/** gemCut('brilliant' | ...) -> closed faces for facets() and K.jewel(). */
export function gemCut(name, { crown = 0.32, depth = 0.86 } = {}) {
  if (name === 'emerald') { const w = [1, 0.7], sides = [[0, w[0]], [Math.PI / 2, w[1]], [Math.PI, w[0]], [Math.PI * 1.5, w[1]], ...[1, 3, 5, 7].map(i => [i * Math.PI / 4, 0.98])], P = [[0, 1, 0, 0.34, 'table']]; for (const [phi, d] of sides) { P.push([Math.cos(phi), 0, Math.sin(phi), d, 'side']); for (const [up, inn, g] of [[58, 0, 0.05], [44, 0.1, 0.18], [30, 0.24, 0.28]]) P.push(plane(phi, up, d - inn, g)); for (const [up, inn, g] of [[118, 0, -0.05], [130, 0.16, -0.32], [142, 0.36, -0.56]]) P.push(plane(phi, up, d - inn, g)) } return solid(P) }
  if (name === 'rose') { const P = [[0, -1, 0, 0, 'base']]; for (let i = 0; i < 12; i++) P.push(plane(i / 12 * TAU, 74, 1, 0.02), plane((i + 0.5) / 12 * TAU, 56, 0.93, 0.2)); for (let i = 0; i < 6; i++) P.push(plane(i / 6 * TAU, 38, 0.78, 0.4), plane((i + 0.5) / 6 * TAU, 18, 0.45, 0.6)); return solid(P) }
  if (name === 'briolette') { const P = []; for (let r = 0; r < 9; r++) { const v = (r + 0.5) / 9, y = mix(-0.95, 1.75, v), w = v < 0.38 ? Math.sin(Math.PI * (0.12 + v)) * 0.95 : 0.93 * (1 - ((v - 0.38) / 0.62) ** 1.5 * 0.94), up = v < 0.36 ? mix(158, 92, v / 0.36) : mix(88, 66, (v - 0.36) / 0.64); for (let i = 0; i < 12; i++) P.push(plane((i + r % 2 / 2) / 12 * TAU, up, w, y)) } return solid(P) }
  if (name === 'star') return starCut(5, { crown })
  const W = support(OUTLINES[name] ?? OUTLINES.brilliant), P = [[0, 1, 0, crown, 'table']], t = 0.56, main = Math.atan2(crown, 1 - t) / DEG
  for (const a of round(name === 'brilliant' ? 32 : 24)) P.push([Math.cos(a), 0, Math.sin(a), W(a), 'side'])
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = (i + 0.5) / 8 * TAU, k = W(a), kb = W(b); P.push(plane(a, main, k, 0.03), plane(b, main * 0.62, kb * 0.68, crown * 0.86), plane(a, 180 - 41, k, -0.03)) }
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU, k = W(a); P.push(plane(a, main + 9, k, 0.03), plane(a, 180 - 45, k, -0.03)) }
  void depth; return solid(P)
}
/** A star with n points cut from one stone: not convex, so its faces are written out. */
export function starCut(n = 5, { crown = 0.36, waist = 0.42, tip = 1, long = null } = {}) {
  const f = [], face = pts => { let nn = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))); const mid = mul(pts.reduce(add, [0, 0, 0]), 1 / pts.length); if (dot(nn, [mid[0], mid[1] * 3, mid[2]]) < 0) { nn = mul(nn, -1); pts = pts.slice().reverse() } f.push({ n: nn, tag: 'side', pts }) }
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = i / n * TAU, b = a + s * Math.PI / n, R = tip * (long && i === long ? 1.5 : 1), A = [Math.cos(a) * R, 0, Math.sin(a) * R], B = [Math.cos(b) * waist, 0, Math.sin(b) * waist], M = [Math.cos(a) * waist * 0.75, 0, Math.sin(a) * waist * 0.75]; for (const e of [1, -1]) { const top = [0, crown * e, 0], mid = [M[0], crown * 0.62 * e, M[2]]; face([A, B, mid]); face([B, top, mid]) } }
  return f
}
/** Edges of the regular solids: { v: points on the unit ball, e: [i, j] }. */
export function wireOf(kind) {
  const p = (1 + Math.sqrt(5)) / 2, V3 = { cube: [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z]))), octa: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], ico: [[0, 1, p], [0, 1, -p], [0, -1, p], [0, -1, -p]].flatMap(([a, b, c]) => [[a, b, c], [c, a, b], [b, c, a]]), dodeca: [...[-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z]))), ...[[0, 1 / p, p], [0, 1 / p, -p], [0, -1 / p, p], [0, -1 / p, -p]].flatMap(([a, b, c]) => [[a, b, c], [c, a, b], [b, c, a]])] }[kind].map(norm)
  let least = 9; for (let i = 1; i < V3.length; i++) least = Math.min(least, len(sub(V3[0], V3[i]))); const e = []; for (let i = 0; i < V3.length; i++) for (let j = i + 1; j < V3.length; j++) if (len(sub(V3[i], V3[j])) < least * 1.02) e.push([i, j]); return { v: V3, e }
}
export { add, blend, clamp, cross, crystal, dot, frame, GOLDEN, len, mad, mix, mul, n3, norm, perp, ramp, rotate, smooth, solid, sub, TAU, tune, UP }
