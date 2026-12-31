// Crystals with true habits, growing from the rock that made them. The habits come from geology-kit.js.
// How crystals crowd on a host (tallest in the middle, sunk a little, leaning out with the surface) follows the layouts of
// ProcThreeTree's src/rocks/minerals/geometry.js, MIT, Copyright (c) 2026 SamG-Coder and contributors. See THIRD_PARTY.md.
import { add, blend, block, clamp, crystal, cross, dot, chips, facets, flake as flakes, frame, gem, gemLook, gemOf, GOLDEN, hostOf, len, mad, metalOf, mix, mul, n3, norm, oklch, ramp, rocky, rotate, scree, smax, smin, smooth, solid, spots, stone, sub, TAU, through, tie, tune, UP } from './geology-kit.js'

/** The host rock of a specimen: a few broken blocks fused into one low mass, R wide, h high, with seams that may be lit. */
export function matrix(ctx, m, { R, h, host, seams = ctx.g.seams ?? 0, blocks = 4, sharp = 0.75, tall = 0.6, cell = 0.03, c = [0, 0, 0], strata = 0, keep, look = {}, dig, own = null, box = null, low = 0.5 } = {}) {
  const rng = ctx.fork('matrix' + c[0].toFixed(3)).rng, H = ctx.height, a0 = rng.range(0, TAU), parts = [block(rng, [c[0], c[1] + h * 0.12, c[2]], [R * 0.72, h * 0.88, R * 0.66], { sharp })], o = rng.range(0, 40)
  for (let i = 1; i < blocks; i++) { const a = a0 + i * 2.2 + rng.range(-0.3, 0.3), q = R * rng.range(0.42, 0.62), s = rng.range(0.42, 0.62); parts.push(block(rng, [c[0] + Math.cos(a) * q, c[1] + h * tall * s * 0.3, c[2] + Math.sin(a) * q], [R * s, h * tall * rng.range(0.7, 1), R * s * rng.range(0.7, 1)], { sharp })) }
  if (own) parts.splice(0, parts.length, ...own)
  const flake = ctx.mesh.gems ? (x, y, z) => chips(x, y, z) * 1.5 : flakes // stones are broken into edges; what element pieces stand in stays as it was
  const f = 1 / R, k = R * (ctx.mesh.gems ? 0.02 : 0.05), w = R * (0.03 + 0.03 * (1 - sharp)) * (ctx.mesh.gems ? 0.45 : 1), crack = (x, y, z) => Math.abs(n3(x * f * 1.7 + o, y * f * 1.1, z * f * 1.7) + 0.28 * n3(x * f * 6, y * f * 6 + o, z * f * 6))
  const field = (x, y, z) => { let d = parts[0](x, y, z); for (let i = 1; i < parts.length; i++) d = smin(d, parts[i](x, y, z), k); if (d > R * 0.16 || d < -R * 0.16) return dig ? dig(d, x, y, z) : d; d += (n3(x * f * 1.6 + o, y * f * 1.6, z * f * 1.6) + n3(x * f * 14, y * f * 14, z * f * 14 + o) * 0.16) * w + flake(x * f * 3.1 + o, y * f * 3.6, z * f * 3.1) * R * mix(0.03, 0.075, sharp) + flake(x * f * 8 + o, y * f * 9, z * f * 8) * R * mix(0.006, 0.02, sharp); if (strata) d += Math.sin(y * f * 26 + n3(x * f * 2, y * f, z * f * 2) * 2) * R * 0.008 * strata; const q = crack(x, y, z); d += R * 0.035 * (1 - smooth(0, 0.075, q)); return dig ? dig(d, x, y, z) : d }
  const paint = rocky(ctx, host, { scale: H / R * 0.55, crack: p => (1 - smooth(0.008, 0.05, crack(...p))) * smooth(0.02, 0.4, seams), lit: seams * 1.1, ...look }), ext = R * 1.35
  const s = stone(ctx, m, field, { lo: box?.lo ?? [c[0] - ext, 0, c[2] - ext], hi: box?.hi ?? [c[0] + ext, c[1] + h * 1.25, c[2] + ext], cell: R * cell * 1.15, paint, lip: 1.9, low }); s.field = field; return s
}
/** Crystals standing on a stone: one leads, the rest lean out from it and shrink. each(i, t, base) may change { l, size, d }. */
export function cluster(ctx, m, s, { n, tall, slim = [0.09, 0.16], fan = 0.6, habit = 'quartz', spread = 0.62, R, look, clear, ghost = 0, rows = 6, each, leaders = 1, drop = 0.75, broken = 0.08, c = [0, 0], sunk = 0.9 }) {
  const rng = ctx.fork('cluster' + habit + c[0].toFixed(2)).rng, a0 = rng.range(0, TAU), out = []
  for (let i = 0; i < n; i++) {
    const t = Math.sqrt(i / n), a = a0 + i * GOLDEN + rng.range(-0.35, 0.35), q = R * spread * t, x = c[0] + Math.cos(a) * q, z = c[1] + Math.sin(a) * q
    // Look for the rock under this place.
    let y = 0; for (let h = R * 1.6; h > 0; h -= R * 0.03) if (s.field(x, h, z) < 0) { y = h; break }
    const lead = i < leaders, L = tall * (lead ? 1 - i * 0.16 : mix(0.78, 0.2, t ** drop) * rng.range(0.7, 1.15)), o = { l: 0, size: L * rng.range(...slim), d: norm([Math.cos(a) * fan * t * rng.range(0.7, 1.3) + rng.range(-0.07, 0.07), 1, Math.sin(a) * fan * t * rng.range(0.7, 1.3) + rng.range(-0.07, 0.07)]) }
    if (lead && i === 0) L > 0 && (o.size = tall * mix(slim[0], slim[1], 0.8))
    each?.(i, t, o); o.l = Math.max(1.6, (lead && i === 0 ? tall - y + o.size * sunk : L) / o.size)
    out.push({ ...gem(ctx, m, [x, y, z], o.d, o.size, o.l, look, { habit: o.habit ?? habit, rng, rows: i < n * 0.4 ? rows : 2, clear: clear && o.size > ctx.height * 0.012, ghost: i < 3 && ctx.detail > 0.15 ? ghost : 0, broken: lead ? 0 : broken, sunk }), d: o.d, p: [x, y, z], i })
  }
  return out
}
/** A crust of small crystals over part of a stone. */
export function druse(ctx, m, list, look, { size, habit = 'quartz', l = [1.6, 2.6], tilt = 0.35, clear = false, key = 'druse' } = {}) {
  const rng = ctx.fork(key).rng; for (const e of list) { const k = size * rng.range(0.45, 1) ** 1.3, d = norm(add(e.n, mul(rng.dir(), tilt))); facets(m, crystal(habit, rng, rng.range(...l)), frame(mad(e.p, d, -k * 0.5), d, rng.dir()), k, look, { bevel: ctx.detail < 0.45 ? 0 : 0.14, glass: clear, grain: 0 }) }
}
const many = ctx => ctx.g.gemCount ?? 1, fat = ctx => ctx.g.gemSize ?? 1

/** Phantom quartz: clear prisms with their own younger selves standing lit inside them. */
export function phantomquartz(ctx, m) {
  const { g, pal, height: H } = ctx, R = H * 0.34, host = hostOf(ctx, ctx.once('host', r => r.pick(['basalt', 'slate', 'marl']))), s = matrix(ctx, m, { R, h: H * 0.2, host })
  const clear = through(ctx, 0.3), big = gemLook(ctx, { lit: 0.5, metal: g.metal * 0.6 })
  cluster(ctx, m, s, { n: Math.round(17 * many(ctx)) + 4, tall: H, slim: [0.075 * fat(ctx), 0.125 * fat(ctx)], fan: 0.75, R, look: big, clear, ghost: clear ? 3 : 0, rows: 9 })
  druse(ctx, m, spots(ctx.fork('d').rng, s, ctx.count(80 * many(ctx)), R * 0.06, (p, n) => n[1] > 0.2 && p[1] > H * 0.03), gemLook(ctx, { clarity: 0.4, lit: 0.35, tipLit: 0.3 }), { size: R * 0.075 })
  scree(ctx, m, host, { R, size: 0.05, tint: gemOf(ctx).at(0.62) })
}

/** Sceptres: a slender stem that stopped, and years later a far bigger crystal grew on its head. */
export function scepterstone(ctx, m) {
  const { g, pal, height: H } = ctx, R = H * 0.3, host = hostOf(ctx, ctx.once('host', r => r.pick(['iron', 'marl', 'basalt']))), s = matrix(ctx, m, { R, h: H * 0.17, host }), rng = ctx.rng, clear = through(ctx, 0.3)
  const stem = gemLook(ctx, { a: gemOf(ctx).at(0.2), b: gemOf(ctx).at(0.42, 25), c: gemOf(ctx).at(0.62, 15), clarity: g.clarity, lit: 0.2, metal: g.metal * 0.5 }), head = gemLook(ctx, { a: gemOf(ctx).at(0.45), lit: 0.25, veil: 0, metal: g.metal * 0.5 }), k = fat(ctx), n = Math.max(3, Math.round(7 * many(ctx)))
  cluster(ctx, m, s, { n, tall: H * 0.68, slim: [0.045, 0.06], fan: 0.85, R, look: stem, rows: 7, drop: 0.6, broken: 0, each: (i, t, o) => { o.habit = 'beryl' } }).forEach((e, i) => {
    const top = mad(e.F.o, e.F.y, e.l * e.size), S = e.size * rng.range(2.5, 3.2) * k * (i ? 1 : 1.12), l = rng.range(1.75, 2.15), F = { ...e.F, o: mad(top, e.F.y, S * l * 0.42) }, faces = crystal('double', rng, l)
    if (clear) facets(m, faces.map(f => ({ ...f, pts: f.pts.map(p => mul(p, 0.52)) })), F, S, (t, q) => m.ink(pal.tip).skin(0.6, 1, 0).glow(pal.glow2, clamp(0.16 + 0.5 * Math.abs(t - 0.5) + q * 0.25) * ctx.lit), { bevel: 0.05, grain: 0 })
    facets(m, faces, F, S, head, { rows: ctx.detail < 0.4 ? 1 : 7, glass: clear, bevel: ctx.detail < 0.3 ? 0 : 0.08 })
    // The collar where the second growth began: a ring of small crystals under the head.
    const c = mad(top, e.F.y, -S * 0.42), nr = ctx.count(9); for (let j = 0; j < nr; j++) { const a = j / nr * TAU, d = norm(add(add(mul(e.F.x, Math.cos(a)), mul(e.F.z, Math.sin(a))), mul(e.F.y, 0.55))); facets(m, crystal('quartz', rng, 2.4), frame(mad(c, d, e.size * 0.5), d), S * rng.range(0.13, 0.22), stem, { bevel: 0, grain: 0 }) }
  })
  druse(ctx, m, spots(ctx.fork('d').rng, s, ctx.count(70), R * 0.07, (p, q) => q[1] > 0.1 && p[1] > H * 0.02), stem, { size: R * 0.07 }); scree(ctx, m, host, { R, size: 0.045, tint: gemOf(ctx).at(0.62) })
}

/** One hopper cube: every face steps down in square terraces that wind towards its middle, each terrace another colour of the film. */
export function hopperCube(ctx, m, c, ax, s, film, { steps = 5, depth = 0.55, rim = 0.16, lit = 0.6 } = {}) {
  const { pal } = ctx, from = m.n; steps = ctx.detail < 0.4 ? 3 : steps
  for (let fc = 0; fc < 6; fc++) {
    const N0 = mul(ax[fc >> 1], fc & 1 ? -1 : 1), n = norm(N0), u = ax[((fc >> 1) + 1) % 3], v = ax[((fc >> 1) + 2) % 3], at = (a, b, h) => add(c, add(mul(N0, s * h), add(mul(u, s * a), mul(v, s * b))))
    m.at().root(c, UP, false).flex(0)
    const quad = (p, q, r, t, nn, ink, ao, glow, e = 0) => { const b = m.n; [p, q, r, t].forEach((w, i) => { m.ink(i > 1 ? ink.map(x => x * 0.8) : ink, ao).skin(0.05, 0.95, 0.28 + 0.28 * (ctx.g.metal ?? 0.8)).glow(glow > 0.5 ? pal.glow2 : pal.glow, glow * ctx.lit); m.v(...w, ...nn) }); dot(cross(sub(q, p), sub(r, p)), nn) > 0 ? m.quad(b, b + 1, b + 2, b + 3) : m.quad(b, b + 3, b + 2, b + 1) }
    // Terraces: arm k of step i lies at level(i, k), each arm a little lower than the one before, so the step runs round in a spiral.
    const dr = (1 - 0.12 - rim) / (steps - 0.5), R = i => i ? Math.max(0.1, 1 - rim - dr * (i - 1)) : 1, level = (i, k) => 1 - depth / steps * i * (1 + 0.12 * i) - (i && i < steps ? depth / steps * 0.16 * k : 0), C = [[1, 1], [-1, 1], [-1, -1], [1, -1]]
    for (let i = 0; i < steps; i++) for (let k = 0; k < 4; k++) {
      const r = R(i), r2 = R(i + 1), [a0, b0] = C[k], [a1, b1] = C[(k + 1) % 4], side = norm(sub(at((a0 + a1) / 2, (b0 + b1) / 2, 0), c)), y = level(i, k), y2 = level(i + 1, k), col = film(fc * 0.13 + i / steps), sh = 0.92 - 0.1 * i
      quad(at(a0 * r, b0 * r, y), at(a1 * r, b1 * r, y), at(a1 * r2, b1 * r2, y), at(a0 * r2, b0 * r2, y), n, col.map(x => x * (0.85 + 0.15 * (k & 1))), sh, i ? 0 : 0.03)
      quad(at(a0 * r2, b0 * r2, y), at(a1 * r2, b1 * r2, y), at(a1 * r2, b1 * r2, y2), at(a0 * r2, b0 * r2, y2), mul(side, -1), film(fc * 0.13 + i / steps + 0.18).map(x => x * 0.85), sh * 0.8, i === steps - 1 ? lit * 0.5 : 0)
      const up = level(i, (k + 3) % 4); if (Math.abs(up - y) > 1e-9) quad(at(a0 * r, b0 * r, Math.max(up, y)), at(a0 * r2, b0 * r2, Math.max(up, y)), at(a0 * r2, b0 * r2, Math.min(up, y)), at(a0 * r, b0 * r, Math.min(up, y)), mul(norm(sub(at(a1, b1, 0), at(a0, b0, 0))), k ? 1 : -1), col, sh, 0)
    }
    const r = R(steps), h = level(steps, 0)
    quad(at(r, r, h), at(-r, r, h), at(-r, -r, h), at(r, -r, h), n, film(0.9), 0.5, lit)
  }
  tie(m, from); m.glow()
}
/** Bismuth stairs: hopper cubes grown through each other, every terrace another colour. */
export function bismuthstair(ctx, m) {
  const { g, pal, height: H, rng } = ctx, R = H * 0.42, host = hostOf(ctx, 'char'), s = matrix(ctx, m, { R, h: H * 0.16, host, sharp: 0.9 }), turn = rng.range(0, 1)
  const h0 = gemOf(ctx).h, F = ramp([[0.74, 0.14, 0], [0.62, 0.19, 55], [0.5, 0.19, 105], [0.56, 0.17, 165], [0.72, 0.13, 220], [0.8, 0.13, 290], [0.74, 0.14, 360]].map(([L, C, h]) => oklch(L, C, h0 + h))), film = t => F((t + turn) % 1), yaw = rng.range(0, 1.5), lean = norm([rng.range(-1, 1), 0, rng.range(-1, 1)]), tip = rng.range(0.12, 0.4), box = () => [rng.range(0.7, 1.25), rng.range(0.75, 1.15), rng.range(0.7, 1.25)], base = [[1, 0, 0], UP, [0, 0, 1]].map(v => rotate(rotate(v, UP, yaw), lean, tip)), list = [], k = fat(ctx)
  const put = (c, s1, ax, lv) => { if (list.some(e => len(sub(e.c, c)) < (e.s + s1) * 0.62)) return null; const b = box(), e = { c, s: s1, ax: ax.map((v, i) => mul(v, b[i])), dir: ax, lv }; list.push(e); return e }
  const S = H * 0.2 * k; let q = put([0, H * 0.1 + S * 0.75, 0], S, base, 0)
  // Towers climb corner over corner; each new cube starts on an edge of the last, so the whole reads as a broken stair.
  const climb = (q, n, bias) => { for (let i = 0; i < n && q; i++) { const s2 = q.s * rng.range(0.72, 0.9), a = Math.floor(rng.next() * 4), sx = a & 1 ? 1 : -1, sz = a & 2 ? 1 : -1, up = q.s * 0.72 + s2 * 0.72; let c = add(q.c, add(mul(UP, up), add(mul(q.ax[0], sx * q.s * 0.5 + bias[0]), mul(q.ax[2], sz * q.s * 0.5 + bias[1])))); if (c[1] + s2 > H * 1.0) { const s3 = s2 * 0.6; if (c[1] + s3 > H) return; } q = put(c, Math.min(s2, (H - c[1]) * 0.8), q.dir, q.lv + 1) } }
  climb(q, 5, [0, 0]); const N = Math.round(6 * many(ctx)) + 2
  for (let i = 0; i < N; i++) { const a = i * GOLDEN + yaw, d = R * rng.range(0.42, 0.95), s1 = S * rng.range(0.4, 0.8), ax = rng.chance(0.3) ? base.map(v => rotate(rotate(v, UP, 0.6), norm([1, 0, 0.4]), rng.range(-0.35, 0.35))) : base, e = put([Math.cos(a) * d, H * 0.07 + s1 * 0.6, Math.sin(a) * d], s1, ax, 1); if (e && rng.chance(0.7)) climb(e, rng.int(1, 3), [0, 0]) }
  for (const e of list) hopperCube(ctx, m, e.c, e.ax, e.s, t => film(t * 0.8 + e.lv * 0.11), { steps: e.s > H * 0.07 ? 6 : 4, lit: 0.25 + 0.7 * (g.seams ?? 0.5) })
  scree(ctx, m, host, { R, size: 0.05, tint: film(0.3) })
}

/** Striated cubes: metal cubes grown through each other, each face ruled one way and its neighbours another, light in the joins. */
export function pyritestack(ctx, m) {
  const { g, pal, height: H, rng } = ctx, R = H * 0.55, host = hostOf(ctx, ctx.once('host', r => r.pick(['lime', 'marl', 'slate']))), s = matrix(ctx, m, { R, h: H * 0.26, host, blocks: 5, seams: 0.2 }), k = fat(ctx)
  const metal = 0.25 + 0.75 * g.metal, gold = metalOf(ctx), list = []
  const cube = (c, S, ax, dent) => {
    const from = m.n, rows = Math.max(3, Math.round((ctx.detail < 0.4 ? 6 : 38) * Math.sqrt(S / (H * 0.25)))), cut = [-1]; for (let i = 0; i < rows; i++) cut.push(cut[i] + 0.35 + (i * 0.618 % 1) ** 2 * 2); for (let i = 0; i <= rows; i++) cut[i] = (cut[i] + 1) / (cut[rows] + 1) * 2 - 1 // no two lands as wide
    for (let f = 0; f < 6; f++) {
      const a = f >> 1, n = mul(ax[a], f & 1 ? -1 : 1), u = ax[(a + 1) % 3], v = ax[(a + 2) % 3]; m.at().root(c, UP, false).flex(0); if (n[1] < -0.9 && c[1] < S * 1.2) continue
      for (let i = 0; i < rows; i++) {
        // A groove and a land: two strips a hair apart, leaning opposite ways.
        const y0 = cut[i], y1 = cut[i + 1], lean = (i % 2 ? 1 : -1) * (0.02 + 0.1 * (i * 0.755 % 1) ** 2), nn = norm(add(n, mul(v, lean))), b = m.n, tone = 0.5 + 0.05 * ((i * 0.618) % 1) + 0.16 * ((f * 0.618) % 1) + 0.2 * n[1]
        for (const [x, y] of [[-1, y0], [1, y0], [1, y1], [-1, y1]]) { const p = add(c, mul(add(n, add(mul(u, x), mul(v, y))), S)), low = 1 - smooth(0, S * 0.5, s.field(...p)), e = Math.max(Math.abs(y) > 0.99 ? 1 : 0, 0); let near = 0; for (const q of list) if (q.c !== c) { const w = sub(p, q.c), d = Math.max(...q.ax.map(t => Math.abs(dot(w, t)))) - q.s; near = Math.max(near, 1 - smooth(-S * 0.04, S * 0.16, d)) } m.ink(gold(clamp(tone + e * 0.2)).map(w => w * (1 - 0.45 * Math.max(near, low))), 1 - 0.5 * Math.max(near, low)).skin(0.03, 0.9, metal).glow(pal.glow2, near * (0.2 + 0.8 * g.seams) * ctx.lit); m.v(...p, ...nn) }
        const w = [0, 1, 2, 3].map(j => b + j), A = add(c, 0), P = m.posA, t = i2 => [P[i2 * 3], P[i2 * 3 + 1], P[i2 * 3 + 2]]; dot(cross(sub(t(b + 1), t(b)), sub(t(b + 2), t(b))), n) > 0 ? m.quad(...w) : m.quad(w[0], w[3], w[2], w[1])
      }
    }
    tie(m, from)
  }
  const put = (c, S, ax) => { if (list.some(e => len(sub(e.c, c)) < (e.s + S) * 0.5)) return null; const e = { c, s: S, ax }; list.push(e); return e }
  const turn = () => { const a = norm([rng.range(-1, 1), rng.range(-0.3, 0.3), rng.range(-1, 1)]), b = rng.range(-0.5, 0.5), y = rng.range(0, TAU); return [[1, 0, 0], UP, [0, 0, 1]].map(v => rotate(rotate(v, UP, y), a, b)) }
  const S = H * 0.235 * k, first = put([0, H * 0.2 + S * 0.55, 0], S, turn()), N = Math.round(12 * many(ctx)) + 3; put([first.c[0] + S * 0.55, Math.min(H - S * 0.95, first.c[1] + S * 1.15), first.c[2] - S * 0.35], S * 0.66, turn())
  for (let i = 0; i < N; i++) { const a = i * GOLDEN + 1, q = R * Math.sqrt((i + 1) / N) * 0.82, S1 = S * mix(0.72, 0.2, (i / N) ** 0.7) * rng.range(0.8, 1.2), x = Math.cos(a) * q, z = Math.sin(a) * q; let y = 0; for (let h = H * 0.6; h > 0; h -= H * 0.015) if (s.field(x, h, z) < 0) { y = h; break } put([x, y + S1 * 0.42, z], S1, turn()) }
  for (const e of list) cube(e.c, e.s, e.ax); m.at().glow(); scree(ctx, m, host, { R: R * 0.9, size: 0.055, tint: gemOf(ctx).at(0.62) })
}

/** Swordspar: great flat blades in a sheaf, ruled down their length, thrown up from a split block. */
export function swordspar(ctx, m) {
  const { g, pal, height: H, rng } = ctx, R = H * 0.3, host = hostOf(ctx, ctx.once('host', r => r.pick(['basalt', 'iron', 'slate']))), s = matrix(ctx, m, { R, h: H * 0.16, host, sharp: 0.95 }), clear = through(ctx, 0.55), look = gemLook(ctx, { clarity: g.clarity * 0.8, metal: g.metal * 0.8, lit: 0.45, tipLit: 0.15, bands: 7, tone: 0.2 }), k = fat(ctx), way = rng.range(0, TAU), side = [Math.cos(way), 0, Math.sin(way)], cross1 = [-side[2], 0, side[0]], n = Math.round(20 * many(ctx)) + 6
  for (let i = 0; i < n; i++) {
    const t = i / Math.max(1, n - 1), q = rng.range(-1, 1) * Math.sqrt(t), z = rng.range(-1, 1) * t, d = norm(add(add(mul(side, q * 0.85), mul(cross1, z * 0.4)), [0, mix(1, 0.62, Math.abs(q) ** 1.5), 0])), L = H * (i ? mix(0.95, 0.24, t ** 0.75) * rng.range(0.75, 1.05) : 1), S = L * rng.range(0.055, 0.095) * k, p = add(mul(side, q * R * 0.5), mul(cross1, z * R * 0.45))
    let y = 0; for (let h = H * 0.3; h > 0; h -= H * 0.01) if (s.field(p[0], h, p[2]) < 0) { y = h; break }
    const F = frame([p[0], y - S * 0.8, p[2]], d, rotate(cross1, d, rng.range(-0.7, 0.7) + (i % 3 ? 0 : 1.3))), l = (L - (i ? 0 : y)) / S, faces = crystal('blade', rng, l, i ? 0.06 : 0)
    facets(m, faces, F, S, look, { rows: ctx.detail < 0.4 ? 1 : Math.round(4 + 8 * (1 - t)), glass: clear, bevel: ctx.detail < 0.3 ? 0 : 0.07 })
    // A lit rib down the middle of each big blade.
    if (i < n * 0.4) facets(m, solid([[1, 0, 0, 0.09, 'side'], [-1, 0, 0, 0.09, 'side'], [0, 0, 1, clear ? 0.12 : 0.235, 'side'], [0, 0, -1, clear ? 0.12 : 0.235, 'side'], [0, 1, 0, l * 0.62, 'tip'], [0, -1, 0, 0, 'base']]), F, S, u => m.ink(pal.tip).skin(0.4, 0.8).glow(pal.glow, clamp(0.85 * (1 - u) + 0.1) * ctx.lit), { bevel: 0, grain: 0, rows: ctx.detail < 0.4 ? 1 : 6 })
  }
  druse(ctx, m, spots(ctx.fork('d').rng, s, ctx.count(60), R * 0.07, (p, q) => q[1] > 0.1), look, { size: R * 0.06, habit: 'blade', l: [2.5, 5] }); scree(ctx, m, host, { R, size: 0.045, tint: gemOf(ctx).at(0.62) })
}

/** Stone roses: thin plates standing on edge through one another like petals, a coal in the heart of each. */
export function stonerose(ctx, m) {
  const { g, pal, height: H, rng } = ctx, host = hostOf(ctx, ctx.once('host', r => r.pick(['sand', 'iron', 'lime']))), k = fat(ctx), metal = g.metal, R0 = H * 0.42, kind = ctx.once('kind', r => r.pick(['petal', 'petal', 'plate'])), face = 1.05 + rng.range(-0.3, 0.3), roses = [[[0, H * 0.5, 0], H * 0.5, norm([Math.cos(face) * 0.75, 0.62, Math.sin(face) * 0.75])]]
  const n = Math.round(3 * many(ctx)); for (let i = 0; i < n; i++) { const a = rng.range(0, 1) + i * GOLDEN, r = H * rng.range(0.2, 0.32), q = R0 * rng.range(0.95, 1.25); roses.push([[Math.cos(a) * q, r * 0.75, Math.sin(a) * q], r, norm([Math.cos(a) * 0.6 + Math.cos(face) * 0.5, 0.8, Math.sin(a) * 0.6 + Math.sin(face) * 0.5])]) }
  const look = gemLook(ctx, { a: mix3(host.dark, gemOf(ctx).at(0.3), 0.7), b: mix3(host.body, gemOf(ctx).at(0.55), 0.6), c: mix3(host.pale, gemOf(ctx).at(0.75), 0.4), clarity: g.clarity * 0.5, metal: metal * 0.8, gloss: 0.25 + 0.7 * metal, lit: 0, edge: 0.7, line: mix3(host.pale, pal.tip, 0.6) })
  const s = matrix(ctx, m, { R: H * 0.36, h: H * 0.24, host, sharp: 0.3 })
  roses.forEach(([c, r, up], ri) => {
    const F0 = frame(c, up), N = ctx.count(Math.round(ri ? 24 : 44)) + 8
    for (let i = 0; i < N; i++) {
      // Petals further out lie flatter and are larger, as in a rose.
      const t = (i + 0.5) / N, a = i * GOLDEN, tilt = mix(0.2, 1.7, t ** 0.75), rad = add(mul(F0.x, Math.cos(a)), mul(F0.z, Math.sin(a))), d = norm(add(mul(F0.y, Math.cos(tilt)), mul(rad, Math.sin(tilt)))), S = r * mix(0.2, 0.56, t ** 0.7) * k * rng.range(0.85, 1.15), face = norm(add(mul(rad, Math.cos(tilt) + 0.25), mul(F0.y, -Math.sin(tilt)))), nn = rotate(face, d, rng.range(-0.5, 0.5)), p = mad(mad(c, d, r * mix(0.42, 0.6, t)), rad, 0)
      if (p[1] - S < -H * 0.2) continue
      const z = norm(sub(nn, mul(d, dot(nn, d)))), F = { o: p, y: d, z, x: cross(d, z) }
      facets(m, crystal(kind, rng, 0.07), F, S, (u, e, f, q) => { look(u, e, f, q); const out = clamp(len(sub(m.world(q), c)) / r); m.glow(ctx.pal.glow, clamp((1 - smooth(0.2, 0.78, out)) * (0.35 + 0.75 * g.seams)) * ctx.lit) }, { bevel: ctx.detail < 0.35 ? 0 : 0.05, grain: 0, skip: '' })
    }
    facets(m, solid(ctxSphere), { o: c, x: F0.x, y: F0.y, z: F0.z }, r * 0.3, () => m.ink(pal.tip).skin(0.6, 0.6).glow(pal.glow2, (0.3 + 0.7 * g.seams) * ctx.lit), { bevel: 0, skip: '' })
  })
  scree(ctx, m, host, { R: H * 0.5, size: 0.05, reach: 1.9 })
}
const mix3 = (a, b, t) => blend(a, b, t)
const ctxSphere = Array.from({ length: 20 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 20, s = Math.sqrt(1 - y * y), a = i * GOLDEN; return [Math.cos(a) * s, y, Math.sin(a) * s, 1, 'side'] })

/** Needleburst: hemispheres of hair-thin prisms from one seed each, lit where they end. */
export function needleburst(ctx, m) {
  const { g, pal, height: H, rng } = ctx, R = H * 0.55, host = hostOf(ctx, ctx.once('host', r => r.pick(['basalt', 'char', 'slate']))), s = matrix(ctx, m, { R, h: H * 0.32, host, blocks: 5 }), k = fat(ctx), balls = [{ p: null, r: H * 0.62 }]
  let y0 = 0; for (let h = H * 0.5; h > 0; h -= H * 0.01) if (s.field(0, h, 0) < 0) { y0 = h; break } balls[0] = { p: [0, y0 - H * 0.03, 0], r: H - y0, n: UP }
  for (const e of spots(rng, s, Math.round(5 * many(ctx)) + 1, R * 0.42, (p, n) => n[1] > 0.1 && Math.hypot(p[0], p[2]) > R * 0.45)) balls.push({ p: mad(e.p, e.n, -H * 0.02), n: norm(add(e.n, [0, 0.5, 0])), r: H * rng.range(0.16, 0.36) })
  const G = gemOf(ctx), look = ramp([G.at(0.18), G.at(0.38, -30), G.at(0.56), G.at(0.74, 15), G.at(0.92, 30)])
  balls.forEach((b, bi) => {
    const F0 = frame(b.p, b.n), N = Math.round(ctx.count(bi ? 150 : 420) * (0.5 + 0.5 * many(ctx))) + 24
    for (let i = 0; i < N; i++) {
      const t = (i + 0.5) / N, c = 1 - t * 1.06, q = Math.sqrt(Math.max(0, 1 - c * c)), an = i * GOLDEN, d = norm(add(add(mul(F0.y, c), add(mul(F0.x, q * Math.cos(an)), mul(F0.z, q * Math.sin(an)))), mul(rng.dir(), 0.07))), L = b.r * (0.86 + 0.14 * rng.next()) * (i % 9 === 0 ? 1.0 : 0.9) * (1 - 0.12 * t), w = b.r * 0.0135 * k * (ctx.detail < 0.4 ? 1.9 : 1) * rng.range(0.7, 1.3), pt = i % 9 === 0
      facets(m, solid(HAIR(L / w)), frame(b.p, d, rng.dir()), w, u => m.ink(look(clamp(0.05 + u * 0.95)), 0.35 + 0.65 * u).skin(0.3 + 0.5 * g.clarity, 0.95, g.metal * 0.7).glow(u > 0.6 ? pal.glow2 : pal.glow, clamp((1 - u) ** 3 * 0.9 + (u > 0.82 ? (pt ? 1 : 0.35) : 0)) * ctx.lit), { bevel: 0, grain: 0, rows: ctx.detail < 0.4 ? 1 : 2 })
    }
  })
  scree(ctx, m, host, { R, size: 0.05, tint: gemOf(ctx).at(0.62) })
}
const HAIR = l => [[1, 0, 0, 0.8, 'side'], [-0.5, 0, 0.866, 0.8, 'side'], [-0.5, 0, -0.866, 0.8, 'side'], [0, -1, 0, 0, 'base'], [0.6, 0.35, 0, l * 0.35, 'tip'], [-0.3, 0.35, 0.52, l * 0.35, 'tip'], [-0.3, 0.35, -0.52, l * 0.35, 'tip']].map(([x, y, z, d, t]) => { const k = Math.hypot(x, y, z); return [x / k, y / k, z / k, d / k, t] })

/** Twins: two crystals that share one plane (a fishtail), or six round one axis (a star). */
export function twinspar(ctx, m) {
  const { g, pal, height: H, rng } = ctx, kind = ctx.once('kind', r => r.pick(['fishtail', 'star', 'fishtail', 'star'])), R = H * 0.3, host = hostOf(ctx, ctx.once('host', r => r.pick(['marl', 'sand', 'basalt']))), s = matrix(ctx, m, { R, h: H * 0.17, host }), clear = through(ctx, 0.35), look = gemLook(ctx, { lit: 0.4, metal: g.metal * 0.6 }), k = fat(ctx), n = Math.max(1, Math.round(4 * many(ctx)))
  const tail = (p, d, L, S, spin) => { // two blades leaning apart from one seam, the notch between them open at the top
    const F0 = frame(p, d), x = rotate(F0.x, F0.y, spin), l = L / S; for (const e of [-1, 1]) { const y = norm(add(F0.y, mul(x, e * 0.24))), z = cross(x, F0.y), F = { o: mad(p, x, e * S * 0.1), y, z, x: cross(y, z) }, pl = [[0, 0, 1, 0.34, 'side'], [0, 0, -1, 0.34, 'side'], ...[[1, 0.72], [-1, 0.72], [1, -0.72], [-1, -0.72]].map(([a, b]) => { const q = Math.hypot(a, b); return [a / q, 0, b / q, a * e > 0 ? 0.92 : 0.5, 'side'] }), [-e * 0.62, 0.785, 0, l * 0.66, 'tip'], [e * 0.86, 0.51, 0, l * 0.5 + 0.55, 'tip'], [0, -1, 0, 0, 'base']], faces = solid(pl); facets(m, faces, F, S, look, { rows: ctx.detail < 0.4 ? 1 : 10, glass: clear }); if (clear) facets(m, faces.map(f => ({ ...f, pts: f.pts.map(q => [q[0] * 0.4, q[1] * 0.8 + 0.05, q[2] * 0.4]) })), F, S, u => m.ink(pal.tip).skin(0.5, 0.8).glow(pal.glow, clamp(0.9 - 0.7 * u) * ctx.lit), { bevel: 0, grain: 0, skip: '' }) }
    // The seam itself burns.
    facets(m, solid([[1, 0, 0, 0.035, 'side'], [-1, 0, 0, 0.035, 'side'], [0, 0, 1, 0.37, 'side'], [0, 0, -1, 0.37, 'side'], [0, 1, 0, l * 0.62, 'tip'], [0, -1, 0, 0, 'base']]), { o: p, x, y: F0.y, z: cross(x, F0.y) }, S, u => m.ink(pal.tip).skin(0.4, 0.8).glow(pal.glow2, (0.25 + 0.75 * g.seams) * (1 - 0.6 * u) * ctx.lit), { bevel: 0, grain: 0 })
  }
  const star = (c, nrm, r) => { // six lozenge arms at sixty degrees, two thick, with a second smaller star turned between them
    const F0 = frame(c, nrm, rng.dir()); for (const [K, off, w] of [[1, 0, 0.2], [0.55, 0.5, 0.17]]) for (let i = 0; i < 6; i++) { const a = (i + off) / 6 * TAU, d = add(mul(F0.x, Math.cos(a)), mul(F0.z, Math.sin(a))), F = { o: c, y: d, z: F0.y, x: cross(d, F0.y) }, S = r * w * k * K, l = r * K / S, u = l * 0.42, pl = [[0, 0, 1, 0.42, 'side'], [0, 0, -1, 0.42, 'side'], [0.5, 0, 0.866, 0.68, 'side'], [-0.5, 0, 0.866, 0.68, 'side'], [0.5, 0, -0.866, 0.68, 'side'], [-0.5, 0, -0.866, 0.68, 'side'], ...[1, -1].map(e => { const q = Math.hypot(1, 0.36); return [e / q, 0.36 / q, 0, (0.36 * l) / q, 'tip'] }), [0, -1, 0, 0, 'base']], faces = solid(pl); facets(m, faces, F, S, look, { rows: ctx.detail < 0.4 ? 1 : 8, glass: clear && K === 1 }) }
    facets(m, solid(ctxSphere), F0, r * 0.13, () => m.ink(pal.tip).skin(0.6, 0.9).glow(pal.glow2, (0.35 + 0.65 * g.seams) * ctx.lit), { bevel: 0, skip: '' })
  }
  for (let i = 0; i < n; i++) {
    const a = i * GOLDEN + 0.6, q = i ? R * rng.range(0.4, 0.75) : 0, x = Math.cos(a) * q, z = Math.sin(a) * q, L = H * (i ? rng.range(0.32, 0.6) : 1); let y = 0; for (let h = H * 0.35; h > 0; h -= H * 0.01) if (s.field(x, h, z) < 0) { y = h; break }
    const d = norm([Math.cos(a) * (i ? 0.5 : 0.05), 1, Math.sin(a) * (i ? 0.5 : 0.05)])
    if (kind === 'fishtail') tail([x, y - H * 0.02, z], d, (L - y) * 1.0, L * 0.17 * k, rng.range(0, TAU)); else { const r = (L - (i ? 0 : y)) * 0.52, c = mad([x, y, z], d, r * 0.86); { const f = 1.05 + rng.range(-0.45, 0.45) + (i ? (i % 2 ? 0.7 : -0.7) : 0), v = [Math.cos(f), 0.12, Math.sin(f)]; star(c, norm(sub(v, mul(d, dot(v, d)))), r) } }
  }
  druse(ctx, m, spots(ctx.fork('d').rng, s, ctx.count(70), R * 0.07, (p, q) => q[1] > 0.1 && p[1] > H * 0.02), look, { size: R * 0.07 }); scree(ctx, m, host, { R, size: 0.045, tint: gemOf(ctx).at(0.62) })
}
