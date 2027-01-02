// Ores and native metals: wires, ferns, a core that burst its shell, and metal that will not set.
// The metal fern grows by the branching rule of ProcThreeTree's dendrites (src/rocks/minerals/geometry.js): side branches in one
// plane at a crystal's own angle, MIT, Copyright (c) 2026 SamG-Coder and contributors. See THIRD_PARTY.md.
import { tube } from '../core/shapes.js'
import { matrix } from './geology-crystal.js'
import { add, blend, chromeOf, clamp, coatOf, cross, crystal, dot, facets, frame, gemLook, gemOf, GOLDEN, hostOf, hull, len, mad, metalOf, mix, mul, n3, norm, rotate, scree, shatter, smin, smooth, solid, spots, stone, sub, TAU, tie, UP } from './geology-kit.js'

/** Wire silver: ruled ribbons of native metal pushed out of dark rock, curling like rams' horns. */
export function wiresilver(ctx, m) {
  const { g, pal, height: H, rng } = ctx, R = H * 0.42, host = hostOf(ctx, ctx.once('host', r => r.pick(['char', 'basalt', 'slate']))), metal = metalOf(ctx, { silver: 4, gold: 2.5, copper: 2, rose: 1 }), s = matrix(ctx, m, { R, h: H * 0.3, host, sharp: 0.9 }), n = Math.round(20 * g.gemCount) + 4
  const list = spots(rng, s, n, R * 0.1, (p, q) => q[1] > 0.35 && Math.hypot(p[0], p[2]) < R * 0.8).sort((a, b) => Math.hypot(a.p[0], a.p[2]) - Math.hypot(b.p[0], b.p[2]))
  list.forEach((e, i) => {
    const t = i / Math.max(1, list.length - 1), L = H * mix(1.75, 0.5, t ** 0.6) * rng.range(0.8, 1.1), w = H * mix(0.03, 0.013, t) * g.gemSize * rng.range(0.8, 1.2), turns = rng.range(1.3, 2.1) * mix(1, 0.7, t), K = ctx.k(56, 18), out = norm([e.p[0] + rng.range(-0.1, 0.1) * R, 0.0001, e.p[2] + rng.range(-0.1, 0.1) * R]), ax = norm(add(cross(UP, out), mul(rng.dir(), 0.25))), pts = []
    // It rises nearly straight, then rolls over tighter and tighter, as a horn does, and drifts sideways so the coils pass each other.
    let p = mad(e.p, e.n, -w * 2), d = norm(add(e.n, [0, 1.6, 0])); for (let j = 0; j <= K; j++) { const u = j / K; pts.push(p); p = add(p, add(mul(d, L / K * (1 - 0.72 * u * u)), mul(ax, L / K * 0.16 * u))); d = norm(rotate(d, ax, TAU * turns / K * 3.1 * u ** 2.1)); if (p[1] < w * 1.6) p = [p[0], w * 1.6, p[2]] }
    const top = Math.max(...pts.map(q => q[1])); if (top > H - w) { const k = (H - w - e.p[1]) / (top - e.p[1]); pts.forEach(q => { q[1] = e.p[1] + (q[1] - e.p[1]) * k }) }
    const sides = ctx.sides(i < list.length * 0.4 ? 14 : 9), tone = rng.next(); m.at().root(e.p, UP, false)
    // Fine ridges run the whole length: every wire is a bundle.
    tube(m, pts, { keepRoot: true, sides, flat: 0.5, radius: u => w * mix(1.25, 0.5, u) * (1 + 0.5 * smooth(0.06, 0, u)), section: a => 1 + 0.14 * Math.cos(a * 5 + tone * 9), paint: (u, a, q) => { const r = Math.cos(a * 5 + tone * 9), dim = smooth(0, H * 0.06, q[1] - e.p[1]); m.flex(0, u, tone).ink(metal(clamp(0.52 + 0.28 * r + 0.16 * Math.sin(u * 40 + tone * 9) * 0.5 + 0.1 * tone)).map(v => v * (0.45 + 0.55 * dim)), 0.5 + 0.5 * dim).skin(0.03, 0.95, 0.35 + 0.6 * g.metal).glow(u > 0.9 ? pal.glow2 : pal.glow, clamp((1 - smooth(0, 0.1, u)) * 0.9 * g.seams + smooth(0.96, 1, u) * 0.8) * ctx.lit) } })
  })
  // Leaves of the same metal in the cracks.
  const leaf = spots(ctx.fork('l').rng, s, ctx.count(46), R * 0.07, (p, q) => q[1] > 0 && p[1] > H * 0.02); for (const e of leaf) { const k = H * rng.range(0.012, 0.03); facets(m, crystal('plate', rng, 0.12), frame(mad(e.p, e.n, k * 0.4), norm(add(e.n, rng.dir())), rng.dir()), k, (t, q, f) => m.ink(metal(0.45 + 0.4 * ((f.i * 0.6) % 1))).skin(0.03, 0.95, 0.3 + 0.6 * g.metal), { bevel: 0, grain: 0, skip: '' }) }
  scree(ctx, m, host, { R, size: 0.05, tint: metal(0.7) })
}

/** Metal ferns: crystals of native metal that branch at one angle, over and over, in a flat leaf standing out of white rock. */
export function metalfern(ctx, m) {
  const { g, pal, height: H, rng } = ctx, R = H * 0.34, host = hostOf(ctx, ctx.once('host', r => r.pick(['bone', 'char', 'lime', 'slate']))), metal = metalOf(ctx, { gold: 4, copper: 2.5, silver: 2, rose: 1 }), s = matrix(ctx, m, { R, h: H * 0.2, host, sharp: 0.9 }), N = Math.max(2, Math.round(4 * g.gemCount)), turn = rng.range(0, TAU), fine = ctx.detail < 0.4 ? 0.55 : 1
  const look = tone => (t, e, f) => m.flex(0, t, tone).ink(metal(clamp(0.32 + 0.42 * ((f.i * 0.618 + tone) % 1) + 0.12 * t + 0.25 * e)), 0.75 + 0.25 * t).skin(0.03, 0.95, 0.3 + 0.6 * g.metal).glow(pal.glow2, e * 0.18 * g.seams * ctx.lit)
  // One arm is a string of spindle-shaped crystals, each growing from the shoulder of the last.
  const arm = (p, d, nrm, L, w, depth) => {
    const step = w * 3.4, n = Math.max(2, Math.round(L / step * fine)), st = L / n
    for (let i = 0; i < n; i++) { const u = i / n, k = w * mix(1, 0.4, u) * rng.range(0.85, 1.15), q = mad(p, d, st * i); facets(m, crystal('octa', rng), { o: mad(q, d, st * 0.5), y: d, z: nrm, x: cross(d, nrm) }, 1, look((i * 0.37 + depth * 0.2) % 1), { bevel: 0, grain: 0, skip: '', tied: false, scale: [k * 1.3, st * 0.95, k * 0.5] }) }
    // The end of an arm is a small lit crystal.
    facets(m, crystal('octa', rng, 1), { o: mad(p, d, L), y: d, z: nrm, x: cross(d, nrm) }, 1, (t, e) => m.ink(blend(metal(0.9), pal.tip, 0.4)).skin(0.4, 1, 0.2).glow(pal.glow2, (0.35 + 0.5 * e) * (0.3 + 0.7 * g.seams) * ctx.lit), { bevel: 0, grain: 0, skip: '', tied: false, scale: [w * 0.55, w * 0.95, w * 0.4] })
    if (depth < 2) { const nb = depth ? Math.round(4 * fine) : Math.round(9 * fine); for (let i = 1; i <= nb; i++) for (const e of [-1, 1]) { const u = (i - 0.35 + (e > 0 ? 0.25 : 0)) / (nb + 0.8), side = norm(add(mul(d, 0.5), mul(cross(nrm, d), e * 0.866))), l = L * (depth ? 0.17 : 0.42) * Math.sin(Math.PI * mix(0.3, 0.96, u)) ** 0.8 * rng.range(0.85, 1.1); if (l > w * 2.5) arm(mad(p, d, L * u), side, nrm, l, w * 0.62, depth + 1) } }
  }
  for (let i = 0; i < N; i++) {
    const a = turn + i * GOLDEN, t = i / N, q = i ? R * rng.range(0.25, 0.6) : 0, x = Math.cos(a) * q, z = Math.sin(a) * q, L = H * (i ? mix(0.72, 0.4, t) * rng.range(0.85, 1.1) : 0.84); let y = 0; for (let h = H * 0.4; h > 0; h -= H * 0.01) if (s.field(x, h, z) < 0) { y = h; break }
    const d = norm([Math.cos(a) * (i ? 0.45 : 0.06), 1, Math.sin(a) * (i ? 0.45 : 0.06)]), face = norm(add([Math.cos(1.05), 0.1, Math.sin(1.05)], mul(rng.dir(), i ? 0.9 : 0.25))), nrm = norm(sub(face, mul(d, dot(face, d)))), from = m.n; arm([x, y - H * 0.02, z], d, nrm, i ? L : H - y, H * 0.02 * g.gemSize * (i ? 0.8 : 1), 0); tie(m, from)
  }
  scree(ctx, m, host, { R, size: 0.05, tint: metal(0.7) })
}

/** Corebursts: a block of ore split into shards that have drawn apart and stayed there, held off by the light in the middle. */
export function coreburst(ctx, m) {
  const { g, pal, height: H, rng } = ctx, host = hostOf(ctx, ctx.once('host', r => r.pick(['char', 'basalt', 'iron', 'slate']))), S = H * 0.36, c = [0, H * 0.45, 0], r = [S, H * 0.42, S * 0.94], G = gemOf(ctx), metal = metalOf(ctx), lit = 0.35 + 0.65 * g.seams, coat = coatOf(ctx), gap = H * mix(0.03, 0.085, g.seams)
  const n = Math.round(mix(34, 17, clamp((g.gemSize - 0.75) / 0.55))), seeds = Array.from({ length: n }, (_, i) => { const d = rng.dir(), q = 0.42 + 0.58 * rng.next() ** 0.5; return add(c, [d[0] * r[0] * q, d[1] * r[1] * q, d[2] * r[2] * q]) }), list = shatter(rng, hull(rng, c, r, 15, 0.22), seeds)
  // The core: a crystal of light with a rough skin, small enough to leave every shard its gap.
  const core = solid(hull(rng, c, mul(r, 0.5), 22, 0.12)); facets(m, core, frame([0, 0, 0]), 1, (t, e, f, p) => m.flex(0, t, 0).ink(blend(G.at(0.5), pal.tip, 0.35 * ((f.i * 0.618) % 1))).skin(0.6, 0.8).glow(f.i % 3 ? pal.glow : pal.glow2, clamp((0.32 + 0.4 * ((f.i * 0.37) % 1) + e * 0.4) * lit) * ctx.lit), { rows: 3, grain: 0, bevel: S * 0.03, skip: '' })
  list.forEach((s, i) => {
    const away = sub(s.c, c), far = len(away) / S, d = norm(away), low = s.c[1] < H * 0.2 ? 0 : 1, move = mul(d, gap * (0.5 + 1.1 * far + 0.6 * rng.next() * low)), turn = norm(rng.dir()), spin = rng.range(-0.16, 0.16) * low, place = p => { const q = rotate(sub(p, s.c), turn, spin); return add(add(s.c, mul(q, 0.95)), move) }
    // A shard may not pass through its neighbours or the ground.
    let sink = 0; const faces = s.faces.map(f => ({ ...f, n: rotate(f.n, turn, spin), pts: f.pts.map(place) })); for (const f of faces) for (const p of f.pts) sink = Math.min(sink, p[1]); const tone = rng.next(), vein = rng.chance(0.3)
    if (sink < -H * 0.03) faces.forEach(f => f.pts.forEach(p => { p[1] -= sink + H * 0.02 }))
    // Each big face is broken again into smaller planes: chips along its edges and a dent or two.
    facets(m, faces, frame([0, 0, 0]), 1, (t, e, f, p) => {
      const q = len(sub(p, c)) / S, join = f.tag === 'join', heat = join ? smooth(1.02, 0.55, q) : 0, up = f.n[1], face = (f.i * 0.618 + tone) % 1, grain = n3(p[0] / S * 9, p[1] / S * 9, p[2] / S * 9), metalFace = vein && !join && face > 0.45, k = coat && up > 0.3 && !join ? coat.k : 0
      let col = metalFace ? metal(0.35 + 0.4 * face + 0.3 * up) : host.at(clamp(0.24 + 0.3 * face + 0.16 * up + grain * 0.2 + (join ? -0.08 : 0.06))); col = col.map((v, j) => mix(mix(v, host.pale[j], e * mix(0.15, 0.6, g.weather)), G.at(0.34)[j], heat * 0.7)); if (k) col = col.map((v, j) => mix(v, coat.at(0.5 + grain * 0.4)[j], k * 0.85))
      m.flex(0, clamp(1.2 - q), 0).ink(col, 0.55 + 0.45 * smooth(0.4, 1, q)).skin(0.05, metalFace ? 0.95 : join ? 0.75 : 0.3, metalFace ? 0.3 + 0.6 * g.metal : 0).glow(q < 0.8 ? pal.glow2 : pal.glow, clamp(heat * lit * 0.62 + (join ? e * lit * 0.4 * smooth(1.25, 0.8, q) : 0)) * ctx.lit)
    }, { rows: ctx.detail < 0.4 ? 1 : 5, grain: 0, bevel: S * 0.035, skip: '' })
  })
  // Splinters of light caught in the gaps, standing straight out.
  const ns = ctx.count(Math.round(24 * g.gemCount)), gl = gemLook(ctx, { lit: 0.6, tipLit: 0.3, clarity: g.clarity ?? 0.6 }); for (let i = 0; i < ns; i++) { const y = 1 - 1.3 * (i + 0.5) / ns, a = i * GOLDEN, w = Math.sqrt(1 - y * y), d = [Math.cos(a) * w, y, Math.sin(a) * w], k = S * rng.range(0.022, 0.045); facets(m, crystal('quartz', rng, rng.range(12, 24)), frame(add(c, [d[0] * r[0] * 0.42, d[1] * r[1] * 0.42, d[2] * r[2] * 0.42]), norm(add(d, mul(rng.dir(), 0.12))), rng.dir()), k, gl, { bevel: 0, grain: 0 }) }
  scree(ctx, m, host, { R: S * 0.95, size: 0.08, n: 54, from: 0.45, tint: G.at(0.6) })
}

/** Quicksilver: metal that never set. It wells out of a red stone, beads, climbs and lets go of the ground. */
export function quicksilver(ctx, m) {
  const { g, pal, height: H, rng } = ctx, R = H * 0.52, host = hostOf(ctx, ctx.once('host', r => r.pick(['iron', 'char', 'sand', 'marl']))), metal = metalOf(ctx, { silver: 5, steel: 2, rose: 1.5, gold: 1.5 }), bowl = (d, x, y, z) => Math.max(d, -(Math.hypot(x, (y - H * 0.25) * 1.9, z) - R * 0.5)), s = matrix(ctx, m, { R, h: H * 0.27, host, dig: bowl, seams: g.seams * 0.6 }), pour = []
  // Balls joined by necks: a pool, a column that climbs out of it, and drops that have run off down the rock.
  const pool = H * 0.155, top = H * 0.86, big = R * 0.19 * g.gemSize, sway = rng.range(0, TAU), links = [], k = H * 0.07, heads = []; pour.push([[0, pool, 0], R * 0.2])
  for (const [j, tall] of [1, 0.6, 0.36].entries()) { const a = sway + j * 2.1, q = j ? R * 0.27 : 0, NB = j ? 4 : 6; let last = null; for (let i = 0; i < NB; i++) { const t = i / (NB - 1), w = H * 0.06 * t, r = big * mix(1, 0.72, j / 2) * mix(0.75, 0.62, t) * [[1.2, 0.5, 1.05, 0.45, 1.6, 0.6], [0.9, 0.42, 1.25, 0.5], [0.9, 0.5, 1.2, 0.6]][j][i], b = [[Math.cos(a) * q + Math.cos(sway + t * 3) * w, mix(pool + H * 0.04, H * 0.06 + (top - H * 0.06) * tall, t ** 0.9), Math.sin(a) * q + Math.sin(sway + t * 3) * w], r]; if (last) links.push([last[0], b[0], b[1] * 0.28]); pour.push(b); last = b } heads.push(last) }
  const last = heads[0]
  const flow = (x, y, z) => { const q = Math.hypot(x, z), flat = Math.max((Math.hypot(x, (y - pool) * 4.5, z) - R * 0.52) / 2.2, -(1e3)); let d = flat; for (const [p, r] of pour) d = smin(d, Math.hypot(x - p[0], y - p[1], z - p[2]) - r, k); for (const [a, b, r] of links) { const u = sub(b, a), v = [x - a[0], y - a[1], z - a[2]], t = clamp(dot(u, v) / (dot(u, u) || 1e-9)); d = smin(d, Math.hypot(v[0] - u[0] * t, v[1] - u[1] * t, v[2] - u[2] * t) - r, k * 0.8) } return d + Math.sin(q / R * 34) * H * 0.0022 * smooth(R * 0.55, R * 0.1, q) * smooth(H * 0.05, 0, Math.abs(y - pool)) }
  const chrome = (p, n, ao) => m.ink(chromeOf(metal, n, Math.sin(p[1] / H * 31 + n[0] * 4)), 0.4 + 0.6 * ao).skin(0.02, 1, 0.45 + 0.5 * g.metal).glow(pal.glow2, smooth(0.5, 0.1, ao) * g.seams * 0.7 * ctx.lit)
  stone(ctx, m, flow, { lo: [-R * 0.56, H * 0.08, -R * 0.56], hi: [R * 0.56, H, R * 0.56], cell: R * 0.038, floor: false, paint: chrome, lip: 1.5, root: [0, 0, 0] })
  const drops = spots(ctx.fork('d').rng, s, ctx.count(Math.round(26 * g.gemCount)) + 4, R * 0.09, (p, n) => n[1] > 0.4 && Math.hypot(p[0], p[2]) > R * 0.5), ball = (c, r, sq, swing) => { const nu = ctx.sides(r > H * 0.03 ? 24 : 12), nv = Math.max(5, Math.round(nu * 0.5)), b = m.n; if (swing) m.bind(0.4, swing[2]); m.at().root(c, UP, false).flex(...(swing ?? [0])); for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const a = i / nu * TAU, v = j / nv * Math.PI, n = [Math.cos(a) * Math.sin(v), -Math.cos(v), Math.sin(a) * Math.sin(v)]; chrome(add(c, mul(n, r)), n, 0.4 + 0.6 * smooth(-0.9, 0.1, n[1])); m.v(c[0] + n[0] * r, c[1] + n[1] * r * sq, c[2] + n[2] * r, ...norm([n[0], n[1] / sq, n[2]])) } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const A = b + j * nu + i, B2 = b + j * nu + (i + 1) % nu; m.quad(A, A + nu, B2 + nu, B2) } m.bind(0, 0) }
  for (const e of drops) { const r = R * rng.range(0.018, 0.06) * g.gemSize; ball(mad(e.p, e.n, r * 0.55), r, 0.8) }
  for (let i = 0; i < 7; i++) { const a = i * GOLDEN + sway, q = R * rng.range(0.98, 1.4), r = H * rng.range(0.012, 0.038) * g.gemSize; ball([Math.cos(a) * q, r * 0.68, Math.sin(a) * q], r, 0.75) }
  // Drops that have let go hang round the head of the column, each turning on its own slow loop.
  const n = Math.max(2, Math.round(7 * g.gemCount)); for (let i = 0; i < n; i++) { const a = i * GOLDEN + sway, r = big * rng.range(0.16, 0.5), q = big * rng.range(2, 3.4), y = clamp(top + rng.range(-0.3, 0.06) * H, 0, H - r); ball([last[0][0] + Math.cos(a) * q, y, last[0][2] + Math.sin(a) * q], r, 1, [H * 0.05, 1, i * 0.37]) }
  scree(ctx, m, host, { R, size: 0.05 })
}
