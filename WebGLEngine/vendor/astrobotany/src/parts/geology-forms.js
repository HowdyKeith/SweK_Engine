// The other habits of every stone. One mineral grows as a lone blade, a fan, a ball, a carpet or a wreck of itself, depending on
// where it grew and what happened since: each family lists its own habits in geology-forms-*.js, and the seed deals them out in turn
// (see `turns` in src/genome.js). Here is what they share: arrangements of crystals, the rock they sit on, and rock as a field.
import { matrix } from './geology-crystal.js'
import { add, apron, asWas, beds, block, capsule, clamp, coatOf, cross, crystal, dot, chips as flake, facets, frame, gemLook, gemOf, ghosts, GOLDEN, HABITS, hostOf, len, mad, metalOf, mix, mul, n3, norm, rocky, rotate, scree, smax, smin, smooth, solid, spots, stone, sub, TAU, through, tie, UP, blend, crackle } from './geology-kit.js'
import { layered } from './geology-rock.js'

export const at = (a, q, y = 0) => [Math.cos(a) * q, y, Math.sin(a) * q]
/** A direction that leans `tilt` radians from upright towards bearing a. */
export const leaning = (a, tilt) => [Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)]
const HOSTS = ['basalt', 'slate', 'marl', 'iron', 'lime', 'sand', 'char', 'obsidian', 'chalk', 'granite', 'jade', 'rust', 'coal', 'patina', 'salt', 'ochre', 'ash', 'moon', 'bone']

/** Everything one habit needs, with the proportions and the age this seed drew. */
export function kit(ctx, m, hosts = HOSTS) {
  const rng = ctx.fork('form').rng, G = gemOf(ctx), g = ctx.g, stout = ctx.once('stout', r => Math.exp(r.range(-0.42, 0.42))), crowd = ctx.once('crowd', r => Math.exp(r.range(-0.4, 0.4)))
  const K = {
    ctx, m, g, G, rng, pal: ctx.pal, H: ctx.height, far: ctx.detail < 0.4, stout, FACE: 1.05 + ctx.once('face', r => r.range(-0.35, 0.35)),
    fat: (g.gemSize ?? 1) * stout, many: (g.gemCount ?? 1) * crowd, lit: 0.3 + 0.7 * (g.seams ?? 0.5),
    host: hostOf(ctx, ctx.once('rock', r => r.pick(hosts))), age: ctx.once('age', r => r.weighted({ fresh: 4, worn: 2, chipped: 2, buried: 1.6 })), clear: through(ctx),
    n: (x, least = 1) => Math.max(least, Math.round(x * K.many)), look: o => gemLook(ctx, { metal: (g.metal ?? 0) * 0.6, ...o }),
    metal: () => metalOf(ctx),
    /** Broken stone and small crystals about the foot. */
    rubble(R, o = {}) { scree(ctx, m, K.host, { R, sit: [0.45, 0.7], edge: 0.7, size: 0.05 * ctx.once('scree', r => r.range(0.6, 1.5)) * Math.sqrt(g.gemSize ?? 1), tint: K.G.at(0.62), lit: 0.12 * (g.seams ?? 0), reach: 1.55 + 0.35 * (g.weather ?? 0.5), ...o, ...(o.n ? { n: o.n * (g.gemCount ?? 1) } : { n: 34 * ctx.once('much', r => r.pick([0.4, 0.7, 1, 1.5])) * (g.gemCount ?? 1) }) }) },
    crust(s, look, n, size, o = {}) { druse(K, s, look, n, size, o) },
  }
  return K
}
function druse(K, s, look, n, size, { ok = (p, q) => q[1] > 0.1 && p[1] > K.H * 0.015, habit = 'quartz', l = [1.6, 2.8] } = {}) {
  const r = K.ctx.fork('druse').rng; for (const e of spots(r, s, K.ctx.count(n * (K.g.gemCount ?? 1)), size * 0.9, ok)) { const k = size * r.range(0.45, 1.1), d = norm(add(e.n, mul(r.dir(), 0.35))); facets(K.m, crystal(habit, r, r.range(...l)), frame(mad(e.p, d, -k * 0.5), d, r.dir()), k, look, { bevel: 0, grain: 0 }) }
}
/** A family's build: `first` is the drawing its poster seed has, forms the rest by name. */
export const grown = (first, forms, hosts) => (ctx, m) => {
  const f = forms[ctx.genome.form]; if (!f) return first(ctx, m)
  const K = kit(ctx, m, hosts); f(K); if (K.age === 'buried' && !K.dry) drift(K)
}
/** Sand or gravel blown over the foot of an old one. */
function drift(K) {
  const { m, ctx, rng, H } = K, P = m.posA; let R = 0; for (let i = 0; i < m.n; i += 3) if (P[i * 3 + 1] < H * 0.2) R = Math.max(R, Math.hypot(P[i * 3], P[i * 3 + 2])); if (!R) return
  R = Math.min(R, H * 1.1); const h = Math.min(H * 0.12, R * 0.2), o = rng.range(0, 50), sand = hostOf(ctx, rng.pick(['sand', 'ash', 'chalk', 'ochre', 'coal'])), a = rng.range(0, TAU)
  stone(ctx, m, (x, y, z) => { const q = Math.hypot(x - Math.cos(a) * R * 0.2, z - Math.sin(a) * R * 0.2); if (q > R * 1.7) return H * 0.1; return apron(x - Math.cos(a) * R * 0.2, y, z - Math.sin(a) * R * 0.2, R * 1.12, h, o) + Math.max(0, q - R * 1.02) * 0.6 + Math.sin((x * Math.cos(a) + z * Math.sin(a)) / H * 46 + 4 * n3(x / H * 3, 0, z / H * 3)) * H * 0.004 }, { lo: [-R * 1.6, 0, -R * 1.6], hi: [R * 1.6, h * 2.2, R * 1.6], cell: R * 0.03, lip: 1.7, low: 0.15, paint: rocky(ctx, sand, { scale: 1.6, gloss: 0.08, tone: 0.1 }) })
}

// ---- The rock they sit on.
/** kind: lump, slab, boulder, cobble, shards, ridge, ring, wall or none. Returns the stone with `y(x, z)`, the height of its top there. */
export function bed(K, kind, { R, h, look = {}, ...o } = {}) {
  const { ctx, m, rng, H, host } = K; if (kind === 'none') return { y: () => 0, none: true, field: () => 1, n: 0 }
  // A flat block's slanted cuts can meet far above it, so each is levelled at its own height. The relief may stand a sixth of R
  // higher still: the box must hold that too, or the top is left open.
  const B = (c, r, s = 0.85, q = {}) => { const b = block(rng, c, r, { sharp: s, ...q }), top = c[1] + r[1]; return (x, y, z) => smax(b(x, y, z), y - top, r[1] * 0.15) }, sharp = K.age === 'worn' ? 0.15 : 0.85, span = (x, y, z) => ({ lo: [-x, 0, -z], hi: [x, y + R * 0.16, z] }); let q = {}
  if (kind === 'slab') q = { own: [B([0, 0, 0], [R, h, R * 0.72], sharp, { cuts: 17, chip: 0.12 }), B([R * 0.25, 0, R * 0.2], [R * 0.7, h * 0.6, R * 0.75], sharp, { cuts: 15, chip: 0.15 })], box: span(R * 1.25, h * 1.3, R * 1.25), strata: 1 }
  else if (kind === 'boulder') q = { own: [B([0, h * 0.42, 0], [R, h * 0.62, R * 0.86], sharp, { cuts: 15 }), B([R * 0.6, h * 0.1, R * 0.2], [R * 0.5, h * 0.4, R * 0.5], sharp)], box: span(R * 1.4, h * 1.25, R * 1.3) }
  else if (kind === 'cobble') q = { own: [(x, y, z) => (Math.hypot(x / R, (y - h * 0.4) / (h * 0.62), z / (R * 0.84)) - 1) * Math.min(R, h) * 0.6], box: span(R * 1.2, h * 1.2, R * 1.1), sharp: 0.05 }
  else if (kind === 'shards') q = { own: Array.from({ length: 8 }, (_, i) => { const a = i * GOLDEN, d = R * (i ? rng.range(0.4, 0.85) : 0), s = i ? rng.range(0.22, 0.45) : 0.5; return B(at(a, d, h * 0.2), [R * s, h * (i ? rng.range(0.5, 1.05) : 0.9), R * s * rng.range(0.4, 0.9)], 0.98, { cuts: 9, chip: 0.4 }) }), box: span(R * 1.4, h * 1.4, R * 1.4), sharp: 1 }
  else if (kind === 'ridge') { const a = o.way ?? 0, n = 7; q = { own: Array.from({ length: n }, (_, i) => { const u = (i / (n - 1) - 0.5) * 2, p = [Math.cos(a) * u * R, h * 0.2, Math.sin(a) * u * R]; return B(p, [R * 0.3, h * rng.range(0.6, 0.95), R * 0.26], sharp) }), box: span(R * 1.4, h * 1.35, R * 1.4) } }
  else if (kind === 'ring') q = { own: Array.from({ length: 11 }, (_, i) => B(at(i / 11 * TAU, R * 0.78, h * 0.15), [R * 0.3, h * rng.range(0.5, 1), R * 0.3], sharp)), box: span(R * 1.35, h * 1.3, R * 1.35) }
  else if (kind === 'wall') { const a = o.way ?? 0, c = Math.cos(a), s = Math.sin(a), w = o.deep ?? R * 0.35; q = { own: [-0.62, 0, 0.6].map((u, i) => { const b = B([0, h * 0.42, 0], [R * 0.52, h * [0.5, 0.58, 0.46][i], w], sharp, { cuts: 15, chip: 0.2 }); return (x, y, z) => b(x * c + z * s - u * R, y, -x * s + z * c) }), box: span(R * 1.4, h * 1.15, R * 1.4) } }
  const s = matrix(ctx, m, { R, h, host, sharp, cell: kind === 'slab' ? 0.022 : 0.03, look, low: 0.15, ...q, ...o }); s.top = h * 1.4 + R * 0.16
  s.y = (x, z) => { for (let y = s.top; y > 0; y -= H * 0.008) if (s.field(x, y, z) < 0) return Math.max(0, y - H * 0.012); return 0 }; return s
}
export const anyBed = (K, list = ['lump', 'slab', 'boulder', 'cobble', 'shards']) => K.ctx.once('bed', r => r.pick(list))

// ---- One crystal. e: { p foot, d way, L length, w half-width, hint, habit }. It is cut off level with the ground, so it can lean or lie.
export function spar(K, e, look, { rows = 7, clear = K.clear, ghost = 0, sunk = 0.8, snap = e.snap ?? 0, inner = 0, bevel = 0.09, habit = e.habit ?? 'quartz', skip = 'base', floor = true } = {}) {
  const { m, rng, ctx, H } = K, d = norm(e.d), w = Math.max(e.w, e.L / 80), l = Math.max(1.3, e.L / w + sunk), f = frame(mad(e.p, d, -w * sunk), d, e.hint), a = e.hint ? 0 : e.spin ?? rng.range(0, TAU), F = a ? { o: f.o, y: f.y, x: rotate(f.x, f.y, a), z: rotate(f.z, f.y, a) } : f, pl = HABITS[habit](rng, l)
  if (!snap && !e.whole && e.t !== undefined && K.age === 'chipped' && rng.chance(0.3)) snap = rng.range(0.55, 0.85)
  if (snap) for (let i = 0; i < 3; i++) { const b = rng.range(0, TAU), v = norm([Math.cos(b) * rng.range(0.2, 0.8), 1, Math.sin(b) * rng.range(0.2, 0.8)]); pl.push([...v, l * snap * v[1] * rng.range(0.92, 1.08), 'tip']) }
  if (floor) pl.push([-F.x[1], -F.y[1], -F.z[1], (F.o[1] + H * 0.004) / w, 'base'])
  const faces = solid(pl); if (faces.length < 4) return null; if (ghost && ctx.detail > 0.15) { const up = floor && F.y[1] > 0.3 ? clamp(-F.o[1] / (w * F.y[1]) + 0.05, 0, l * 0.5) : 0; ghosts(ctx, m, faces.map(f => ({ ...f, pts: f.pts.map(p => [p[0], p[1] - up, p[2]]) })), { ...F, o: mad(F.o, F.y, up * w) }, w, l, ghost, 0, floor ? -H * 0.03 : -1e9) }
  if (inner) facets(m, solid([...Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU), 0, Math.sin(i / 6 * TAU), inner, 'side']), [0, 1, 0, l * (snap || 1) * 0.8, 'tip'], ...(floor ? [[-F.x[1], -F.y[1], -F.z[1], F.o[1] / w, 'base']] : []), [0, -1, 0, 0, 'base']]), F, w, u => m.ink(K.pal.tip).skin(0.5, 0.8).glow(K.pal.glow, clamp(0.85 * (1 - u) + 0.12) * K.lit * ctx.lit), { bevel: 0, grain: 0, rows: K.far ? 1 : 4 })
  facets(m, faces, F, w, look, { rows: K.far ? Math.max(1, Math.ceil(e.L / H / 0.26)) : rows, glass: clear, bevel: K.far ? 0 : K.age === 'worn' ? bevel * 2.2 : bevel, skip, safe: true }); return { F, l, w, d, tip: mad(F.o, d, l * w * (snap ? snap * 0.9 : 1)) }
}
/** Loose crystals lying on the ground round something. */
export function litter(K, n, R, w, look, { l = [3, 6], habit = 'quartz', from = 0.7 } = {}) { const r = K.rng; for (let i = 0; i < n; i++) { const a = r.range(0, TAU), q = R * r.range(from, 1.5), k = w * r.range(0.5, 1.1), b = r.range(0, TAU); spar(K, { p: at(a, q, k * 0.55), d: leaning(b, 1.57 - r.range(0, 0.08)), L: k * r.range(...l), w: k, habit, snap: r.chance(0.5) ? 0.7 : 0 }, look, { rows: 4, sunk: 0 }) } }

// ---- Arrangements: lists of crystals. H tall, w half-width of the biggest one; y(x, z) the ground under them.
const G0 = () => 0
export const LAY = {
  /** One leads, leaning; a few small ones look up to it. */
  lone: (K, { w, n = 6, lean = 0.22, L = K.H, y = G0, R = w * 2.4 }) => { const r = K.rng, a = r.range(0, TAU), b = r.range(lean * 0.3, lean); return [{ p: [0, y(0, 0), 0], d: leaning(a, b), L: (L - y(0, 0)) / Math.cos(b), w, big: 1, t: 0 }, ...Array.from({ length: n }, (_, i) => { const c = i * GOLDEN + a, q = R * r.range(0.5, 1.1), p = at(c, q); p[1] = y(p[0], p[2]); return { p, d: leaning(c, r.range(0.2, 0.8)), L: L * r.range(0.08, 0.3), w: w * r.range(0.15, 0.36), t: (i + 1) / n } })] },
  /** Blades opened like a hand of cards in one plane. */
  fan: (K, { w, n = 15, open = 1.15, y = G0, L = K.H, way = K.FACE + 1.57 }) => Array.from({ length: n }, (_, i) => { const r = K.rng, u = n > 1 ? i / (n - 1) * 2 - 1 : 0, b = u * open + r.range(-0.05, 0.05), p = at(way, u * L * 0.07); p[1] = y(p[0], p[2]) - L * 0.02; const l = L * mix(1, 0.72, Math.abs(u)) * (i % 3 === 1 ? r.range(0.62, 0.8) : r.range(0.9, 1)); return { p: add(p, at(way + 1.57, (i % 3 - 1) * w * 0.8)), d: norm(add(leaning(way, b), at(way + 1.57, (i % 3 - 1) * 0.08))), L: l - Math.max(0, p[1]), w: w * r.range(0.8, 1.15), t: Math.abs(u), hint: at(way, 1) } }),
  /** Out from one point all ways: a whole ball, or `cap` 0..1 of one. */
  ball: (K, { w, n = 60, c, L, cap = 1, flat = 1 }) => Array.from({ length: n }, (_, i) => { const r = K.rng, y = 1 - 2 * cap * (i + 0.5) / n, s = Math.sqrt(1 - y * y), a = i * GOLDEN, d = norm([Math.cos(a) * s, y * flat, Math.sin(a) * s]); return { p: c, d: norm(add(d, mul(r.dir(), 0.08))), L: L * r.range(0.72, 1), w: w * r.range(0.7, 1.2), t: 0.5 - y / 2 } }),
  /** Great ones grown through each other. */
  cross: (K, { w, n = 2, lean = 0.62, L = K.H, y = G0 }) => Array.from({ length: n }, (_, i) => { const r = K.rng, a = K.FACE + 1.57 + i * Math.PI * (n === 2 ? 1 : 2 / n) + r.range(-0.12, 0.12), b = lean * r.range(0.8, 1.12), l = (L / Math.cos(b)) * (i ? r.range(0.74, 0.96) : 1), p = at(a, -Math.tan(b) * L * r.range(0.42, 0.52)); p[1] = y(p[0], p[2]); return { p: add(p, at(a + 1.57, (i - (n - 1) / 2) * w * 0.5)), d: leaning(a, b), L: l - Math.max(0, p[1]), w: w * (i ? r.range(0.7, 0.95) : 1), t: i / n, big: 1 } }),
  /** A standing row whose tops rise and fall. */
  curtain: (K, { w, n = 24, R = K.H * 0.62, y = G0, L = K.H, way = K.FACE + 1.57, wave = K.rng.range(2, 5) }) => { const o = K.rng.range(0, 6); return Array.from({ length: n }, (_, i) => { const r = K.rng, u = (i + 0.5) / n * 2 - 1, p = add(at(way, u * R), at(way + 1.57, Math.sin(u * 2.4 + o) * R * 0.12 + (i % 2 - 0.5) * w * 1.2)); p[1] = y(p[0], p[2]); const h = L * (0.5 + 0.38 * Math.sin(u * wave + o) + 0.12 * r.next()); return { p, d: leaning(way, u * 0.1 + r.range(-0.04, 0.04)), L: Math.max(L * 0.12, h - p[1]), w: w * r.range(0.75, 1.2), t: 1 - h / L, hint: at(way, 1) } }) },
  /** A ring that leans out (lean > 0) or in until the points meet (lean < 0). */
  crown: (K, { w, n = 9, R = K.H * 0.24, lean = 0.4, y = G0, L = K.H }) => Array.from({ length: n }, (_, i) => { const r = K.rng, a = i / n * TAU + r.range(-0.1, 0.1), p = at(a, R); p[1] = y(p[0], p[2]); const b = lean + r.range(-0.06, 0.06); return { p, d: leaning(a, b), L: (L * (i % 2 ? r.range(0.66, 0.85) : r.range(0.9, 1)) - p[1]) / Math.cos(b), w: w * r.range(0.85, 1.1), t: i / n, hint: at(a, 1) } }),
  /** Dozens of small ones over a wide low ground. */
  carpet: (K, { w, n = 60, R = K.H, y = G0, L = K.H * 0.4, tilt = 0.35 }) => { const o = K.rng.range(0, 40), out = []; for (let i = 0; i < n * 3 && out.length < n; i++) { const r = K.rng, p = at(i * GOLDEN, R * Math.sqrt((i + 0.5) / n / 1.05)); if (Math.hypot(p[0], p[2]) > R) break; p[1] = y(p[0], p[2]); if (y !== G0 && p[1] <= 0) continue; const k = 0.45 + 0.55 * smooth(-0.3, 0.6, n3(p[0] / R * 2.4 + o, 0, p[2] / R * 2.4)) * r.range(0.6, 1); out.push({ p, d: leaning(r.range(0, TAU), r.range(0, tilt)), L: L * k, w: w * r.range(0.7, 1.2) * k, t: 1 - k }) } return out },
  /** Fallen lengths across each other like jackstraws, each with one end on the ground. */
  jack: (K, { w, n = 7, L = K.H * 1.3 }) => Array.from({ length: n }, (_, i) => { const r = K.rng, a = i * 2.2 + r.range(-0.4, 0.4), l = L * r.range(0.6, 1), b = i < 3 ? 1.5 : 1.57 - Math.asin(clamp(w * (2 + i * 0.7) / l * 2)), p = at(a + Math.PI, l * r.range(0.35, 0.5)); p[1] = w * 0.2; return { p: add(p, at(a + 1.57, r.range(-1, 1) * w * 2)), d: leaning(a, Math.max(b, 1.05)), L: l, w: w * r.range(0.7, 1.1), t: i / n } }),
  /** Two fans foot to foot, narrow in the waist, as a sheaf of corn is tied. */
  sheaf: (K, { w, n = 40, L = K.H, open = 0.62 }) => Array.from({ length: n * 2 }, (_, i) => { const r = K.rng, up = i < n, t = Math.sqrt(((i % n) + 0.5) / n), a = i * GOLDEN, b = open * t, d = leaning(a, b); return { p: [at(a, L * 0.03 * t)[0], L * 0.48, at(a, L * 0.03 * t)[2]], d: up ? d : [d[0], -d[1], d[2]], L: L * 0.52 / Math.max(0.6, Math.cos(b)) * r.range(0.88, 1), w: w * r.range(0.8, 1.2), t } }),
  /** A flat wheel standing on its edge. */
  wheel: (K, { w, n = 24, r: R = K.H / 2, way = K.FACE, lay = 0.12, c = [0, K.H / 2, 0] }) => { const f = frame(c, norm([Math.cos(way), lay, Math.sin(way)])); return Array.from({ length: n }, (_, i) => { const a = i / n * TAU + K.rng.range(-0.04, 0.04), d = add(mul(f.x, Math.cos(a)), mul(f.z, Math.sin(a))); return { p: c, d, L: R * (i % 2 ? K.rng.range(0.6, 0.78) : K.rng.range(0.9, 1)), w: w * K.rng.range(0.85, 1.15), t: i / n, hint: f.y } }) },
}
/** A solid lump with flat faces, round enough for a core or a pebble. sq flattens it. */
export function nut(K, c, r, look, { faces = 20, sq = 1, glass = false, y = UP, floor = true } = {}) { const F = frame(c, y); const pl = Array.from({ length: faces }, (_, i) => { const y = 1 - 2 * (i + 0.5) / faces, s = Math.sqrt(1 - y * y), a = i * GOLDEN, v = norm([Math.cos(a) * s, y / sq, Math.sin(a) * s]); return [...v, Math.hypot(v[0], v[1] * sq, v[2]) * K.rng.range(0.93, 1), 'side'] }); if (floor) pl.push([-F.x[1], -F.y[1], -F.z[1], (c[1] + K.H * 0.004) / r, 'base']); facets(K.m, solid(pl), F, r, look, { bevel: K.far ? 0 : 0.07, glass, skip: '', safe: true }) }
export const coal = (K, k = 1) => () => K.m.ink(K.pal.tip).skin(0.35 + 0.35 * (K.g.clarity ?? 0.7), 0.8, 0.5 * (K.g.metal ?? 0)).glow(K.pal.glow2, (0.3 + 0.6 * K.lit) * k * K.ctx.lit)

// ---- Rock as a field: a body, and the relief every weathered stone has: beds that stand out, flakes and grit.
/** body(x, y, z) -> distance. X, Z the half-width of the box. freq: beds in the height, 0 for a stone without. more(p, n, ao, e) paints over. */
export function massif(K, body, { X = K.H * 0.7, Z = X, top = K.H * 1.04, cell = 0.018, freq = 15, ledge = 0.034, rough = 0.014, tilt = [0, 0], paint = {}, plain = false, host = K.host, more = null, lip = 1.8, floor = true, glass = false } = {}) {
  const { ctx, m, H } = K, o = ctx.once('relief', r => r.range(0, 60)), seed = ctx.once('beds', r => r.int(0, 60)), W = ctx.g.weather ?? 0.5, flk = rough * (K.age === 'worn' ? 0.35 : 1.15), q = p => (p[1] + p[0] * tilt[0] + p[2] * tilt[1]) * freq / H + n3(p[0] / H * 3, p[1] / H * 2, p[2] / H * 3) * 0.4
  // Thickness: the whole body a little fuller or leaner. Light in the cracks: fine veins that open past the middle of the dial.
  const full = H * 0.045 * ((ctx.g.gemSize ?? 1) - 1), seams = ctx.g.seams ?? 0, veins = { crack: p => (1 - smooth(0.01, 0.045, Math.abs(n3(p[0] / H * 5 + o, p[1] / H * 3.4, p[2] / H * 5) + 0.3 * n3(p[0] / H * 14, p[1] / H * 14 + o, p[2] / H * 14)))) * smooth(0.35, 1, seams), lit: 0.9 * seams }
  const f = (x, y, z) => { let d = body(x, y, z) - full; if (Math.abs(d) > H * 0.05) return d * 0.88; if (freq && ledge) d -= (beds((y + x * tilt[0] + z * tilt[1]) * freq / H + n3(x / H * 3, y / H * 2, z / H * 3) * 0.4, seed) - 0.5) * H * ledge; return d * 0.88 + flake(x / H * 9 + o, y / H * 8, z / H * 9) * H * flk + n3(x / H * 27, y / H * 13, z / H * 27) * H * 0.0032 * (0.5 + W) }
  const skin = plain || !freq ? rocky(ctx, host, { scale: 1.2, gloss: 0.2, ...veins, ...paint }) : layered(ctx, host, q, { wear: 0.7, gloss: 0.12, mixIn: ctx.once('loud', r => r.range(0.25, 0.85)), ...veins, ...paint })
  const s = stone(ctx, m, f, { lo: [-X, 0, -Z], hi: [X, top, Z], cell: H * cell, lip, floor, glass, whole: floor, low: 0.15, paint: more ? (p, n, ao, e) => { skin(p, n, ao, e); more(p, n, ao, e) } : skin }); s.field = f; s.top = top; s.y = (x, z) => { for (let y = top; y > 0; y -= H * 0.008) if (f(x, y, z) < 0) return y; return 0 }; return s
}
/** A pillar as a field: foot [x, z], h tall, r wide, prof(u) its width along the height, lean per metre, corners 0 round or n-sided. */
export const pillar = (x0, z0, h, r, prof = () => 1, lean = [0, 0], ribs = 0) => (x, y, z) => { const u = clamp(y / h), dx = x - x0 - lean[0] * y, dz = z - z0 - lean[1] * y, a = ribs ? 1 + 0.09 * Math.sin(Math.atan2(dz, dx) * ribs + y / r) : 1; return Math.max((Math.hypot(dx, dz) - r * prof(u) * a) * 0.85, y - h) }
/** Crystals that come out of a rock where it lets them. */
export function sprout(K, s, n, size, ok = () => true, o = {}) { const look = K.look({ lit: 0.5, tipLit: 0.3, ...o.look }); for (const e of spots(K.rng, s, K.ctx.count(Math.round(n * (K.g.gemCount ?? 1))), size * 1.4, ok)) { const k = size * (K.g.gemSize ?? 1) * K.rng.range(0.4, 1.1); facets(K.m, crystal(o.habit ?? 'quartz', K.rng, K.rng.range(...(o.l ?? [1.8, 3.4]))), frame(mad(e.p, e.n, -k * 0.5), norm(add(e.n, mul(K.rng.dir(), 0.45))), K.rng.dir()), k, look, { bevel: 0, grain: 0 }) } }
export { blend, crackle, add, apron, asWas, block, capsule, clamp, coatOf, cross, crystal, dot, facets, flake, frame, GOLDEN, hostOf, len, mad, metalOf, mix, mul, n3, norm, rocky, rotate, scree, smax, smin, smooth, solid, spots, stone, sub, TAU, tie, UP }
