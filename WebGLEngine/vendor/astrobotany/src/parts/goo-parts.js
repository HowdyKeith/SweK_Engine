// The geometry of soft matter (src/parts/goo-matter.js): drips, runs, strings, skins, tufts, froth, wound thread, beads, wisps, pools.
// The first half are single things, written anywhere with any paint; src/families/goo.js grows with them too. The second half,
// addSoft(), scatters them over a finished plant. Every piece takes its motion from the spot it grows from (stick() in matter-parts.js).
import { add, clamp, cross, dist, dot, frame, mad, mix, mul, norm, perp, smooth, sub, TAU } from '../core/math.js'
import { noise } from '../core/noise.js'
import { surface, turned } from '../core/shapes.js'
import { dripping } from '../motion.js'
import { pick, roomOf, stick, surfaceOf } from './matter-parts.js'

const DOWN = [0, -1, 0], UP = [0, 1, 0], mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
export const BALL = [[0, -1], [0.5, -0.87], [0.87, -0.5], [1, 0], [0.87, 0.5], [0.5, 0.87], [0, 1]], BALL4 = [[0, -1], [0.71, -0.71], [1, 0], [0.71, 0.71], [0, 1]]
/** How each matter paints itself: (v 0 root .. 1 end) sets the brush. Wet ones have a gloss of 1, dry ones less than 0.3. */
export const PAINTS = {
  goo: (m, s, v, ao = 1) => m.ink(mixc(s.goo, s.gooDeep, 0.55 - 0.45 * v), ao).skin(0.5, 1, 0).glow(s.goo, 0.05 + 0.1 * v),
  honey: (m, s, v, ao = 1) => m.ink(mixc(s.honeyDeep, s.honey, 0.35 + 0.6 * v), ao).skin(0.95, 1, 0).glow(s.honey, 0.05 + 0.12 * v),
  wax: (m, s, v, ao = 1) => m.ink(mixc(s.waxDeep, s.wax, 0.55 + 0.45 * v), ao).skin(0.95, 0.24, 0).glow(),
  slime: (m, s, v, ao = 1) => m.ink(mixc(s.slime, [0.9, 1, 0.8], 0.15 + 0.2 * v), ao).skin(0.75, 1, 0.2).glow(s.slime, 0.06),
  mercury: (m, s, v, ao = 1) => m.ink(s.metal, ao).skin(0.02, 1, 0).glow(),
  jelly: (m, s, v, ao = 1) => m.ink(mixc(s.jellyDeep, s.jelly, 0.4 + 0.6 * v), ao).skin(0.85, 1, 0).glow(s.jelly, 0.06),
}

/**
 * A hanging drip: a flare where it leaves the body, a thread, a heavy bead. Its pivot is its root and its axis points straight down:
 * that is how src/motion.js knows a drip, and stretches it over `period` seconds until its drop lets go. at: { p, flex, phase } on a
 * still body. r: radius of the bead, root: of the flare it leaves by (in r), long: metres. Adds itself to ctx.drips. Returns its first vertex.
 */
export function drip(ctx, m, at, r, long, paint, { sides = 7, color = [1, 1, 1], neck = 0.2, root = 0.7, phase = ctx.rng.next(), glass = false } = {}) {
  const L = long / r, b = Math.min(L * 0.5, 2.1), pro = [[0, -0.5], [root, -0.15], [Math.max(neck * 1.6, root * 0.55), 0.28], [neck * 1.5, Math.min(0.8, L * 0.3)], [neck, (L - b) * 0.55 + 0.2], [neck * 1.25, L - b], ...(sides > 9 ? [[0.36, L - b * 0.84], [0.62, L - b * 0.7], [0.86, L - b * 0.55], [0.985, L - b * 0.42], [0.98, L - b * 0.28], [0.82, L - b * 0.15], [0.52, L - b * 0.055], [0.26, L - b * 0.012]] : [[0.72, L - b * 0.62], [1, L - b * 0.36], [0.76, L - b * 0.13]]), [0, L]]
  const from = m.n; m.at(); m.root(at.p, DOWN, true); m.part = 1; m.head(false).bind(at.flex ?? 0, at.phase ?? 0)
  const k = pro.length - 1; m.held = true
  turned(m, at.p, DOWN, r, pro, { sides, glass, paint: v => { const h = clamp(pro[Math.round(v * k)][1] / L); paint(m, h); m.flex(r * 1.1, h, phase) } }); m.held = false
  m.head(null).flex(0); const d = dripping(ctx.g) ?? { amp: 0, period: 10 }
  ctx.drips.push({ p: mad(at.p, DOWN, long), dir: [0, -1, 0], r, role: 'drip', color, phase, period: d.period, long: long * d.amp, at: from }); return from
}
/** A string between two spots, thick where it is held and thin between, hanging by sag (a share of its length). a, b: { p, flex, phase }. */
export function strand(ctx, m, a, b, r, paint, { sag = 0.18, sides = 5, seg = 10, thin = 0.16, bead = 0, glass = false } = {}) {
  const L = dist(a.p, b.p), n = Math.max(4, ctx.k(seg)), from = m.n, path = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, p = [0, 1, 2].map(k => mix(a.p[k], b.p[k], u)); p[1] = Math.max(0, p[1] - sag * L * 4 * u * (1 - u)); return p })
  const fr = path.map((p, i) => frame(p, sub(path[Math.min(n, i + 1)], path[Math.max(0, i - 1)]))); let x = fr[0].x
  for (const f of fr) { x = norm(sub(x, mul(f.y, dot(x, f.y)))); f.x = x; f.z = cross(x, f.y) } // carried along, so it does not twist
  m.at()
  surface(m, sides, n, (u, v) => { const f = fr[Math.round(v * n)], R = r * (thin + (1 - thin) * Math.abs(2 * v - 1) ** 3.2 + bead * Math.exp(-(((v - 0.5) * 9) ** 2))), t = u * TAU; return add(f.o, add(mul(f.x, Math.cos(t) * R), mul(f.z, Math.sin(t) * R))) }, { // open at its ends, which are inside what holds it
    loop: true, glass, paint(u, v, p) { const w = v; m.root(p, UP, false).bind(mix(a.flex ?? 0, b.flex ?? 0, w), mix(a.phase ?? 0, b.phase ?? 0, w)).flex(0); paint(m, 1 - Math.abs(2 * w - 1)) },
  }); return from
}
/** A skin stretched over four spots a b (top) and c d (below a and b), pulled in at its free edges as a soap film is. */
export function skinOf(ctx, m, a, b, c, d, paint, { pull = 0.2, sag = 0.12, n = 8 } = {}) {
  const N = Math.max(3, ctx.k(n)), from = m.n, mid = [0, 1, 2].map(k => (a.p[k] + b.p[k] + c.p[k] + d.p[k]) / 4), L = dist(a.p, b.p); m.at()
  surface(m, N, N, (u, v) => { const p = [0, 1, 2].map(k => mix(mix(a.p[k], b.p[k], u), mix(c.p[k], d.p[k], u), v)), e = 4 * u * (1 - u), w = Math.abs(2 * v - 1); for (let k = 0; k < 3; k++) p[k] += (mid[k] - p[k]) * pull * 2 * e * w; p[1] -= sag * L * e; return p }, {
    glass: true, paint(u, v, p) { m.root(p, UP, false).bind(mix(mix(a.flex ?? 0, b.flex ?? 0, u), mix(c.flex ?? 0, d.flex ?? 0, u), v), mix(a.phase ?? 0, b.phase ?? 0, u)).flex(0); paint(m, 4 * u * (1 - u), v) },
  }); return from
}
/** A puddle on the ground, thick at its rim, its outline pulled into tongues. */
export function pool(ctx, m, c, R, h, paint, { lobes = 5, deep = 0.35, phase = 0, glass = false } = {}) {
  const N = Math.max(18, ctx.k(72)), from = m.n, edge = a => R * (1 - deep * 0.55 + deep * (0.4 * Math.sin(a * lobes + phase * 6) + 0.32 * Math.sin(a * (lobes - 2) + phase * 17) + 0.28 * Math.sin(a * 2 + phase * 29))), PR = [[0.0, 1], [0.45, 0.94], [0.76, 1], [0.92, 0.92], [0.99, 0.6], [1, 0.22], [0.985, 0]]
  m.at(); surface(m, N, PR.length - 1, (u, v) => { const [r, y] = PR[Math.round(v * (PR.length - 1))], a = -u * TAU, k = edge(a) * r; return [c[0] + Math.cos(a) * k, c[1] + h * y * (1 + 0.25 * noise(Math.cos(a) * 2 + 9, r * 3, Math.sin(a) * 2)), c[2] + Math.sin(a) * k] }, { loop: true, glass, flip: false, paint: (u, v, p) => { m.root([c[0], 0, c[2]], UP, false).bind(0, 0).flex(0); paint(m, v, 0.55 + 0.45 * v) } }); return from
}
/** A ball: bubble, bead, seed. squash under 1 flattens it. */
export function bead(m, c, r, paint, { sides = 8, rings = BALL, dir = UP, squash = 1, glass = false } = {}) { return turned(m, c, dir, r, squash === 1 ? rings : rings.map(([a, h]) => [a, h * squash]), { sides, glass, paint: v => paint(m, v) }) }

/** Grow them over a plant. */
export function addSoft(ctx, m, d, s) {
  const H = ctx.height, T0 = m.triangles, D = ctx.detail, cap = 44000 + (300000 - 44000) * clamp((D - 0.2) / 0.8), budget = Math.max(0, Math.min((T0 * (0.6 + 0.5 * d.furry) + 9000 + 26000 * d.furry) * Math.min(1, D * 1.1), 64000 + 26000 * d.furry, cap - T0)); if (budget < 60) return
  const want = { goo: d.goo, honey: d.honey, wax: d.wax, slime: d.slime * 0.8, mercury: d.mercury * 0.5, jelly: d.jelly * 0.35, froth: d.froth * 1.5, furry: d.furry * 2.4, silk: d.silk * 1.1, gauze: d.gauze * 0.7 }, total = Math.max(1.2, Object.values(want).reduce((a, b) => a + b, 0)), allot = k => budget * want[k] / total
  const sf = surfaceOf(m, H); if (!(sf.sum > 0)) return
  const rng = ctx.fork('soft:parts').rng, c2 = { ...ctx, rng }, water = ctx.water, sides = Math.max(4, ctx.sides(7))
  const R = () => m.rootA, B = () => m.bindA, S = () => m.skinA
  const girth = v => { const r = R(), p = m.posA; return r[v * 7 + 6] ? H * 0.011 : clamp(Math.hypot(p[v * 3] - r[v * 7], p[v * 3 + 1] - r[v * 7 + 1], p[v * 3 + 2] - r[v * 7 + 2]), H * 0.004, H * 0.05) }
  const still = v => !R()[v * 7 + 6] && !B()[v * 4 + 2], room = roomOf(m, H), gap = H * 0.007, fit = (q, ext) => { const e = Math.min(ext, H * 0.07); return room.fit(q, e, gap) * Math.min(1, e / ext > 0.99 ? 1 : 1) }
  const n0 = m.n
  // Where the skin is, for things that crawl over it.
  const cell = H * 0.018, grid = new Map(), key = (x, y, z) => ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) | 0; let mapped = false
  const near = p => {
    if (!mapped) { mapped = true; const step = Math.max(1, Math.floor(n0 / 120000)); for (let i = 0; i < n0; i += step) { const k = key(Math.floor(m.posA[i * 3] / cell), Math.floor(m.posA[i * 3 + 1] / cell), Math.floor(m.posA[i * 3 + 2] / cell)), l = grid.get(k); l ? l.push(i) : grid.set(k, [i]) } }
    const x = Math.floor(p[0] / cell), y = Math.floor(p[1] / cell), z = Math.floor(p[2] / cell), Q = m.posA; let best = 1e9, v = -1
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const l = grid.get(key(x + a, y + b, z + c)); if (l) for (const i of l) { const e = (Q[i * 3] - p[0]) ** 2 + (Q[i * 3 + 1] - p[1]) ** 2 + (Q[i * 3 + 2] - p[2]) ** 2; if (e < best) { best = e; v = i } } }
    return best < (cell * 1.4) ** 2 ? v : -1
  }
  const at = (A, v) => [A[v * 3], A[v * 3 + 1], A[v * 3 + 2]]
  /** Crawl over the skin from q: way(normal, i) is the direction wanted. Returns [{ p, n, v }]. */
  const crawl = (q, way, steps, step) => {
    const out = [{ p: q.p, n: q.n, v: q.v }]
    for (let i = 0; i < steps; i++) {
      const a = out[out.length - 1], w = way(a.n, i); if (!w) break
      const t = norm(sub(w, mul(a.n, dot(w, a.n)))), g = mad(a.p, t, step), v = near(g); if (v < 0) break
      const vn = at(m.norA, v), k = dot(sub(g, at(m.posA, v)), vn); if (Math.abs(k) > cell || dot(vn, a.n) < -0.2) break
      const p = mad(g, vn, -k); if (p[1] < 0) break; if (i > 2 && dist(p, out[out.length - 2].p) < step * 0.8) break
      out.push({ p, n: norm(add(a.n, mul(vn, 1.6))), v })
    }
    return out
  }
  /** A rope lying on a crawl: radius(u), sunk by a share of it. Each ring moves with the skin under it. */
  const rope = (path, radius, sink, n, paint, flat = 1) => {
    const L = path.length - 1, base = m.n; if (L < 2) return false
    m.at(); surface(m, n, L + 2, (u, v) => {
      const i = Math.round(v * (L + 2)), j = clamp(i - 1, 0, L), a = path[j], y = norm(sub(path[Math.min(L, j + 1)].p, path[Math.max(0, j - 1)].p)), up = norm(sub(a.n, mul(y, dot(a.n, y)))), x = cross(y, up), r = i === 0 || i === L + 2 ? 0 : radius(j / L), t = u * TAU
      return add(mad(a.p, up, r * (1 - sink) - r * 0.2), add(mul(x, Math.cos(t) * r), mul(up, Math.sin(t) * r * flat)))
    }, { loop: true, paint: (u, v) => paint(m, clamp((v * (L + 2) - 1) / L)) })
    const r = m.rootA, b = m.bindA, k = m.skinA, p = m.posA
    for (let i = base; i < m.n; i++) { const j = clamp(Math.floor((i - base) / n) - 1, 0, L), v = path[j].v, skin = Math.abs(r[v * 7] - p[v * 3]) + Math.abs(r[v * 7 + 1] - p[v * 3 + 1]) + Math.abs(r[v * 7 + 2] - p[v * 3 + 2]) < 1e-6; for (let c = 0; c < 7; c++) r[i * 7 + c] = r[v * 7 + c]; if (skin) for (let c = 0; c < 3; c++) r[i * 7 + c] = p[i * 3 + c]; for (let c = 0; c < 4; c++) b[i * 4 + c] = b[v * 4 + c]; k[i * 4 + 3] = k[v * 4 + 3] }
    return true
  }
  /** Place things until `tris` are spent, or it is plain there is no room. */
  const scatter = (tris, face, weight, make, patience = 70) => {
    const end = m.triangles + tris; let placed = 0, failed = 0
    for (let tries = 0; m.triangles < end && tries < tris * 2 + 120 && failed < patience + placed * 3; tries++) {
      const q = pick(m, sf, rng, face); if (rng.next() > weight(q)) continue
      const from = m.n, lens = [m.solid.length, m.veil.length, m.clear.length], dl = ctx.drips.length; make(q, from)
      if (m.n === from) { failed++; continue }
      if (m.triangles > end + 40) { m.n = from; m.solid.length = lens[0]; m.veil.length = lens[1]; m.clear.length = lens[2]; ctx.drips.length = dl; break }
      room.add(from, q.v); placed++
    }
    return placed
  }
  const has = (k, q) => ({ goo: 1, honey: 1, mercury: 1, slime: 1, jelly: 1 }[k] ? S()[q.v * 4 + 1] > 0.8 : S()[q.v * 4 + 1] < 0.35) ? 1 : 0
  /** A drip under the plant. On a still stem it has its own pivot and stretches; on a part that moves it goes with that part. */
  const hang = (k, q, r0, long, o = {}) => {
    const roomy = fit(q, long * 0.8), r = r0 * roomy, L = Math.min(long * roomy, q.p[1] - H * 0.01); if (!roomy || L < r * 2.2) return
    const from = m.n, v = q.v, bv = [...B().subarray(v * 4, v * 4 + 4)], paint = (m2, h) => PAINTS[k](m2, s, h), own = still(v), dl = ctx.drips.length
    drip(c2, m, { p: q.p, flex: bv[0], phase: bv[1] }, r, L, paint, { sides, color: { goo: s.goo, honey: s.honey, wax: s.wax, slime: s.slime, mercury: s.metal, jelly: s.jelly }[k], ...o })
    if (!own) { stick(m, q, from); ctx.drips.length = dl }
  }
  const under = q => smooth(-0.1, -0.75, q.n[1]) * (q.p[1] > H * 0.08 ? 1 : 0), side = q => smooth(0.75, 0.3, Math.abs(q.n[1]))
  /** Strings, and skins, from limb to limb: pairs of spots that face each other across a gap. */
  const spans = (tris, k, lo, hi, make, facing = 0.25) => {
    const end = m.triangles + tris, S0 = []; for (let i = 0; i < 260; i++) { const q = pick(m, sf, rng, null); if (q.p[1] > H * 0.1 && has(k, q) && still(q.v)) S0.push(q) }
    const pairs = []; for (let i = 0; i < S0.length; i++) for (let j = i + 1; j < S0.length; j++) { const a = S0[i], b = S0[j], w = sub(b.p, a.p), L = Math.hypot(...w); if (L < lo * H || L > hi * H || Math.abs(w[1]) > L * 0.75) continue; const f = dot(a.n, w) / L, g = -dot(b.n, w) / L; if (f < facing || g < facing) continue; pairs.push({ a, b, L, w: f + g - L / H }) }
    pairs.sort((x, y) => y.w - x.w); const used = []; let made = 0
    for (const q of pairs) { if (m.triangles > end) break; const c = [0, 1, 2].map(i => (q.a.p[i] + q.b.p[i]) / 2); if (used.some(u => dist(u, c) < H * 0.022)) continue; used.push(c); make(q, S0); made++ }
    return made
  }
  const spot = q => ({ p: mad(q.p, q.n, -girth(q.v) * 0.12), flex: B()[q.v * 4], phase: B()[q.v * 4 + 1] })
  /** Whether it stands on the ground: what floats leaves no puddle under it. */
  const stands = !['hover', 'roam', 'roll'].some(k => ctx.g[k] > 0) && (() => { for (let i = 0; i < n0; i++) if (m.posA[i * 3 + 1] < H * 0.02) return true; return false })()
  const foot = () => { let r = 0, n = 0; for (let i = 0; i < n0; i += 7) if (m.posA[i * 3 + 1] < H * 0.05) { r += Math.hypot(m.posA[i * 3], m.posA[i * 3 + 2]); n++ } return n ? r / n : H * 0.06 }

  if (want.goo) {
    const w = allot('goo'); if (stands) pool(c2, m, [0, 0, 0], foot() * 1.25 + H * 0.05 * d.goo, H * 0.014, (m2, v, ao) => PAINTS.goo(m2, s, v * 0.4, ao), { lobes: 6, phase: rng.next() })
    spans(w * 0.3, 'goo', 0.05, 0.24, q => strand(c2, m, spot(q.a), spot(q.b), Math.min(girth(q.a.v), girth(q.b.v), H * 0.014) * rng.range(0.6, 1), (m2, v) => PAINTS.goo(m2, s, v), { sag: rng.range(0.15, 0.42), bead: rng.chance(0.4) ? 0.55 : 0, sides: Math.max(4, sides - 2) }))
    scatter(w * 0.6, DOWN, q => under(q) * has('goo', q), q => { const r = Math.min(Math.max(girth(q.v), H * 0.007), H * 0.02) * rng.range(0.45, 1.05); hang('goo', q, r, r * rng.range(4, 11)) })
  }
  if (want.honey) {
    const w = allot('honey'); if (stands) pool(c2, m, [0, 0, 0], foot() * 1.3 + H * 0.07 * d.honey, H * 0.012, (m2, v, ao) => PAINTS.honey(m2, s, 0.1 + 0.55 * v ** 3, ao), { lobes: 4, phase: rng.next() })
    // Ropes that reach the ground and coil there: only honey does that.
    let ropes = 0; scatter(w * 0.35, DOWN, q => under(q) * has('honey', q) * (still(q.v) && q.p[1] < H * 0.75 ? 1 : 0), q => {
      if (ropes > 5 || !stands) return; const r = Math.min(Math.max(girth(q.v) * 0.5, H * 0.004), H * 0.009), n = ctx.k(9), y0 = q.p[1], R1 = r * 3.2, turns = 2.6, pts = []; if (near([q.p[0], y0 - H * 0.12, q.p[2]]) >= 0) return
      for (let i = 0; i <= n; i++) pts.push([q.p[0], mix(y0, r * 6, i / n), q.p[2]]); const c = ctx.k(20); for (let i = 1; i <= c; i++) { const u = i / c, a = u * turns * TAU; pts.push([q.p[0] + Math.cos(a) * R1 * smooth(0, 0.15, u) * (0.75 + 0.35 * u), mix(r * 6, r * 0.8, u ** 0.7), q.p[2] + Math.sin(a) * R1 * smooth(0, 0.15, u) * (0.75 + 0.35 * u)]) }
      m.at(); const L = pts.length - 1, bv = [B()[q.v * 4], B()[q.v * 4 + 1]]; let x = [1, 0, 0]
      const fr = pts.map((p, i) => { const y = norm(sub(pts[Math.min(L, i + 1)], pts[Math.max(0, i - 1)])); x = norm(sub(x, mul(y, dot(x, y)))); return { x, z: cross(x, y) } })
      surface(m, 6, L, (u, v) => { const i = Math.round(v * L), t = u * TAU, h = i / n, k = i === L ? 0 : r * (h < 1 ? 0.55 + 1.7 * (1 - h) ** 6 : 0.95); return add(pts[i], add(mul(fr[i].x, Math.cos(t) * k), mul(fr[i].z, Math.sin(t) * k))) }, { loop: true, paint: (u, v, p) => { const f = clamp((p[1] - r * 6) / (y0 - r * 6)); m.root(p, UP, false).bind(bv[0] * f, bv[1]).flex(0); PAINTS.honey(m, s, 1 - f * 0.4) } }); ropes++
    }, 40)
    spans(w * 0.12, 'honey', 0.05, 0.2, q => strand(c2, m, spot(q.a), spot(q.b), Math.min(girth(q.a.v), girth(q.b.v), H * 0.009) * 0.7, (m2, v) => PAINTS.honey(m2, s, v), { sag: rng.range(0.3, 0.6), sides: 4 }))
    scatter(w * 0.18, null, q => side(q) * has('honey', q), q => { const p = crawl(q, n => n[1] < -0.75 ? null : DOWN, 26, H * 0.012), r = Math.min(girth(q.v) * 0.32, H * 0.012) * rng.range(0.7, 1.2); if (p.length < 6) return; rope(p, u => r * (0.25 + 0.5 * u + 0.9 * smooth(0.72, 0.95, u) * (1 - smooth(0.96, 1.04, u))), 0.55, 6, (m2, v) => PAINTS.honey(m2, s, 0.3 + 0.7 * v)) })
    scatter(w * 0.35, DOWN, q => under(q) * has('honey', q), q => { const r = Math.min(Math.max(girth(q.v), H * 0.006), H * 0.014) * rng.range(0.5, 1); hang('honey', q, r, r * rng.range(6, 16), { neck: 0.13 }) })
  }
  if (want.wax) {
    const w = allot('wax'); if (stands) pool(c2, m, [0, 0, 0], foot() * 1.2 + H * 0.05 * d.wax, H * 0.018, (m2, v, ao) => PAINTS.wax(m2, s, v, ao), { lobes: 9, deep: 0.28, phase: rng.next() })
    // Runs: they start thin, crawl down the skin and stop in a bead.
    scatter(w * 0.66, null, q => side(q) * has('wax', q), q => { const p = crawl(q, n => n[1] < -0.8 ? null : DOWN, rng.int(8, 30), H * 0.012), r = Math.min(girth(q.v) * 0.3, H * 0.011) * rng.range(0.7, 1.35); if (p.length < 6) return; rope(p, u => r * (0.3 + 0.35 * u + 0.75 * smooth(0.7, 0.93, u)), 0.5, 6, (m2, v) => PAINTS.wax(m2, s, 0.4 + 0.6 * v)) })
    scatter(w * 0.34, DOWN, q => under(q) * has('wax', q), q => { const r = Math.min(Math.max(girth(q.v), H * 0.005), H * 0.013) * rng.range(0.5, 1); hang('wax', q, r, r * rng.range(4, 10), { neck: 0.55 }) })
  }
  if (want.slime) {
    const w = allot('slime'), film = (m2, e) => m2.ink(mixc(s.slime, [0.85, 1, 0.75], 0.3), 1).skin(0.82, 1, 0.55).glow(s.slime, 0.05 + 0.05 * e)
    // Skins: a pair of spots, and for each the nearest spot of the same limb a little lower.
    spans(w * 0.45, 'slime', 0.05, 0.3, (q, all) => {
      const below = a => { let best = null, e = 1e9; for (const o of all) { const dy = a.p[1] - o.p[1], h = Math.hypot(a.p[0] - o.p[0], a.p[2] - o.p[2]); if (dy < H * 0.02 || dy > H * 0.14 || h > dy * 0.7 + H * 0.012) continue; const k = Math.abs(dy - H * 0.07) + h; if (k < e) { e = k; best = o } } return best }
      const c = below(q.a), k = below(q.b); if (c && k && dist(c.p, k.p) < H * 0.34) { skinOf(c2, m, spot(q.a), spot(q.b), spot(c), spot(k), film, { n: 8, sag: rng.range(0.06, 0.2) }); strand(c2, m, spot(c), spot(k), H * 0.0045, (m2, v) => PAINTS.slime(m2, s, v), { sag: 0.12, thin: 0.35, sides: 4, bead: rng.chance(0.5) ? 0.8 : 0 }) }
      strand(c2, m, spot(q.a), spot(q.b), H * 0.005, (m2, v) => PAINTS.slime(m2, s, v), { sag: rng.range(0.06, 0.2), thin: 0.3, sides: 4 })
    })
    scatter(w * 0.35, DOWN, q => under(q) * has('slime', q), q => { const r = Math.min(Math.max(girth(q.v) * 0.6, H * 0.004), H * 0.009) * rng.range(0.5, 1.1); hang('slime', q, r, r * rng.range(9, 22), { neck: 0.12, glass: false }) })
    scatter(w * 0.2, UP, q => smooth(0, 0.7, q.n[1]) * has('slime', q) * 0.6, q => { const r0 = Math.min(girth(q.v) * 0.7, H * 0.013) * rng.range(0.4, 1), r = r0 * fit(q, r0 * 1.6); if (!r) return; const f = m.n; bead(m, mad(q.p, q.n, r * 0.3), r, m2 => m2.ink([0.85, 1, 0.78], 1).skin(0.9, 1, 0.5).glow(), { dir: q.n, sides, glass: true }); stick(m, q, f) })
  }
  if (want.mercury) {
    const w = allot('mercury'), F = foot(), n = Math.max(3, ctx.count(22) * d.mercury | 0)
    if (stands) for (let i = 0; i < n; i++) { const a = rng.range(0, TAU), r = H * rng.range(0.004, 0.02) * (rng.chance(0.15) ? 1.7 : 1), q = F * 1.15 + r + H * rng.range(0.01, 0.14) * rng.next() ** 0.7; m.at(); bead(m, [Math.cos(a) * q, r * 0.62, Math.sin(a) * q], r, m2 => PAINTS.mercury(m2, s, 1).bind(0, 0).flex(0), { squash: 0.66, sides: sides + 3 }); }
    scatter(w * 0.55, DOWN, q => under(q) * has('mercury', q), q => { const r = Math.min(Math.max(girth(q.v), H * 0.008), H * 0.02) * rng.range(0.5, 1.1); hang('mercury', q, r, r * rng.range(3, 5.5), { neck: 0.16, sides: sides + 3 }) })
    scatter(w * 0.45, UP, q => has('mercury', q) * 0.5, q => { const r0 = Math.min(girth(q.v) * 0.6, H * 0.014) * rng.range(0.4, 1), r = r0 * fit(q, r0 * 1.6); if (!r) return; const f = m.n; bead(m, mad(q.p, q.n, r * 0.55), r, m2 => PAINTS.mercury(m2, s, 1), { dir: q.n, sides: sides + 2 }); stick(m, q, f) })
  }
  if (want.jelly) {
    // Things held inside: bubbles, and dark seeds with a light in them. Between the middle and the skin, where the middle is known.
    const w = allot('jelly'), inside = (q, lo, hi) => { const r = R(), v = q.v, c = r[v * 7 + 6] ? mad(q.p, q.n, -H * 0.02) : [r[v * 7], r[v * 7 + 1], r[v * 7 + 2]], L = dist(q.p, c); return L < H * 0.003 ? null : { p: [0, 1, 2].map(k => mix(q.p[k], c[k], rng.range(lo, hi))), L } }
    scatter(w * 0.6, null, q => has('jelly', q), q => { const k = inside(q, 0.25, 0.8); if (!k) return; const r = Math.min(k.L * rng.range(0.06, 0.2), H * 0.009), f = m.n; bead(m, k.p, r, m2 => m2.ink([0.95, 1, 1], 1).skin(0.9, 0.5, 0.1).glow(s.jelly, 0.22), { sides: 6, rings: BALL4 }); stick(m, q, f) }, 200)
    scatter(w * 0.4, null, q => has('jelly', q), q => { const k = inside(q, 0.4, 0.95); if (!k) return; const r = Math.min(k.L * rng.range(0.14, 0.3), H * 0.014), f = m.n, y = rng.dir(); turned(m, k.p, y, r, [[0, -1.5], [0.6, -0.9], [0.8, -0.1], [0.55, 0.7], [0, 1.3]], { sides: 6, paint: v => m.ink(s.seed, 1).skin(0.3, 0.5, 0).glow(ctx.pal.glow, v > 0.4 ? 0.75 : 0.1) }); stick(m, q, f) }, 200)
    scatter(w * 0.35, DOWN, q => under(q) * has('jelly', q), q => { const r = Math.min(Math.max(girth(q.v) * 0.7, H * 0.005), H * 0.012) * rng.range(0.5, 1); hang('jelly', q, r, r * rng.range(3, 6), { neck: 0.3, glass: true }) })
  }
  if (want.froth) {
    const w = allot('froth'), heap = (m2, v) => m2.ink(mixc(s.frothDeep, s.froth, 0.5 + 0.5 * v), 0.72 + 0.28 * v).skin(0.85, 0.12, 0.05).glow()
    // A clump: one big bubble, and smaller ones packed round its foot.
    const clump = (c, n, r, place, low) => { const f = frame(c, n), k = rng.int(4, 8), t0 = rng.range(0, TAU); place(mad(c, n, r * 0.35), r); for (let i = 0; i < k; i++) { const a = t0 + i * 2.4, u = r * rng.range(0.75, 1.55), q = r * rng.range(0.28, 0.68); let p = mad(mad(mad(c, f.x, Math.cos(a) * u), f.z, Math.sin(a) * u), n, q * 0.2); if (low) p[1] = Math.max(p[1], q * 0.2); place(p, q) } }
    const F = foot(), feet = stands ? Math.max(3, ctx.count(20)) : 0; for (let i = 0; i < feet && m.triangles < T0 + w * 0.3; i++) { const a = i * 2.399 + rng.range(0, 0.6), q = F * rng.range(0.8, 1.35); m.at(); clump([Math.cos(a) * q, H * 0.006, Math.sin(a) * q], UP, H * rng.range(0.012, 0.03), (p, r) => { m.bind(0, 0).flex(0); bead(m, p, r, heap, { sides: Math.max(5, sides) }) }, true) }
    scatter(w * 0.8, UP, q => has('froth', q) * (0.5 + 0.5 * smooth(-0.8, 0.5, q.n[1])), (q, f) => { const r0 = clamp(girth(q.v) * 0.75, H * 0.006, H * 0.026) * rng.range(0.55, 1.15), r = r0 * fit(q, r0 * 1.8); if (!r) return; clump(q.p, q.n, r, (p, r2) => bead(m, p, r2, heap, { dir: q.n, sides: Math.max(5, sides - 1) })); stick(m, q, f) }, 120)
  }
  if (want.furry) {
    // Hair, in locks: it leaves along the skin's normal, then lies down and falls. Shaded by the skin's normal, so a coat reads as one.
    const w = allot('furry'), long = H * (0.024 + 0.026 * d.furry), seg = D > 0.6 ? 3 : 2, lay = norm([ctx.drift[0], 0, ctx.drift[2]]), wide = 1 / Math.sqrt(Math.max(0.12, Math.min(1, D)))
    m.thin(true); scatter(w, null, q => has('furry', q), (q, f) => {
      const g = clamp(girth(q.v) * 2.6, H * 0.008, long), n = q.kind === 1 && rng.chance(0.5) ? mul(q.n, -1) : q.n, fr = frame(q.p, n), swirl = noise(q.p[0] * 6 / H + s.o[0], q.p[1] * 6 / H, q.p[2] * 6 / H) * 3, comb = norm(add(add(mul(fr.x, Math.cos(swirl) * 0.35), mul(fr.z, Math.sin(swirl) * 0.35)), add(mul(DOWN, 0.75), mul(lay, 0.25)))), tone = rng.range(-0.18, 0.2)
      for (let h = 0; h < 4; h++) {
        const L = g * rng.range(0.65, 1.25), r = L * 0.085 * wide, a = rng.range(0, TAU), o = mad(mad(q.p, fr.x, Math.cos(a) * g * 0.16), fr.z, Math.sin(a) * g * 0.16), side2 = norm(cross(n, add(comb, mul(rng.dir(), 0.4)))), base = m.n
        let p = mad(o, n, -L * 0.06), dir = norm(add(n, mul(rng.dir(), 0.35)))
        for (let i = 0; i <= seg; i++) { const u = i / seg, k = r * (1 - u) ** 0.7, nn = norm(add(mul(n, 1), mul(dir, 0.25))); m.ink(mixc(mul(s.fur, 0.75), s.furTip, clamp(u ** 1.2 * (0.9 + tone))), 0.45 + 0.55 * u).skin(0.5, 0.06, 0).glow(); if (i < seg) m.v(p[0] + side2[0] * k, p[1] + side2[1] * k, p[2] + side2[2] * k, ...nn); if (i < seg) m.v(p[0] - side2[0] * k, p[1] - side2[1] * k, p[2] - side2[2] * k, ...nn); else m.v(...p, ...nn); p = mad(p, dir, L / seg); dir = norm(add(dir, mul(comb, 0.55 + 0.25 * u))) }
        for (let i = 0; i < seg - 1; i++) m.quad(base + i * 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2); m.tri(base + seg * 2 - 2, base + seg * 2 - 1, base + seg * 2)
      }
      stick(m, q, f)
    }, 400); m.thin(false)
  }
  if (want.silk) {
    const w = allot('silk'), thread = (m2, v) => m2.ink(mixc(s.silkDeep, s.silk, 0.7 + 0.3 * v), 1).skin(0.55, 0.28, 0.15).glow(s.silk, 0.03)
    // Threads wound round whatever they meet, climbing a little each turn.
    scatter(w * 0.45, null, q => side(q) * has('silk', q), q => { const pitch = rng.range(-0.3, 0.45), p = crawl(q, n => add(cross(UP, n), [0, pitch, 0]), rng.int(24, 70), H * 0.008), r = H * rng.range(0.0012, 0.0026); rope(p, () => r, 0.1, 4, thread) }, 60)
    // Sheets of them strung across, straight and tight, a fan from one spot to many.
    spans(w * 0.4, 'silk', 0.06, 0.42, (q, all) => { const near2 = all.filter(o => dist(o.p, q.b.p) < H * 0.07 && dot(sub(o.p, q.a.p), q.a.n) > 0).slice(0, 6); for (const o of [q.b, ...near2]) strand(c2, m, spot(q.a), spot(o), H * rng.range(0.0011, 0.002), thread, { sag: rng.range(0, 0.05), thin: 0.6, sides: 3, seg: 6 }) }, 0.1)
    spans(w * 0.15, 'silk', 0.05, 0.25, (q, all) => { const lower = a => all.filter(o => a.p[1] - o.p[1] > H * 0.03 && a.p[1] - o.p[1] < H * 0.12 && Math.hypot(a.p[0] - o.p[0], a.p[2] - o.p[2]) < H * 0.05)[0], c = lower(q.a), k = lower(q.b); if (c && k) skinOf(c2, m, spot(q.a), spot(q.b), spot(c), spot(k), m2 => m2.ink(s.silk, 1).skin(0.72, 0.28, 0.1).glow(), { sag: 0.03, pull: 0.3, n: 6 }) })
  }
  if (want.gauze) {
    // Wisps: long thin sheets that leave the tips and stream away downwind, wider and thinner as they go.
    const w = allot('gauze'), wind = norm([ctx.drift[0], water ? 0.5 : 0.25, ctx.drift[2]]), nv = ctx.k(9)
    scatter(w, UP, q => has('gauze', q) * smooth(0.1, 0.5, q.p[1] / H), (q, f) => {
      const L = H * rng.range(0.07, 0.2) * d.gauze, W = L * rng.range(0.12, 0.3), dir0 = norm(add(q.n, mul(wind, 0.6))), x = perp(dir0), ph = rng.next(); let p = mad(q.p, q.n, -girth(q.v) * 0.3), dir = dir0; const row = []; for (let i = 0; i <= nv; i++) { row.push(p); p = mad(p, dir, L / nv); dir = norm(add(dir, add(mul(wind, 0.16), mul(x, 0.22 * Math.sin(i * 0.9 + ph * 6))))) }
      surface(m, 3, nv, (u, v) => { const c = row[Math.round(v * nv)], k = W * (0.12 + 0.88 * smooth(0, 0.7, v)) * (u - 0.5) * 2; return add(c, add(mul(x, k), mul(wind, W * 0.35 * Math.sin(u * 5 + v * 7 + ph * 6) * v))) }, { glass: true, paint: (u, v) => m.ink(mixc(s.gauzeDeep, s.gauze, 0.4 + 0.6 * v), 0.75 * (u > 0.1 && u < 0.9 ? 1 : 0) * smooth(1, 0.45, v) * smooth(0, 0.15, v)).skin(0.95, 0, 0).glow(ctx.pal.glow, 0.05 * (1 - v)) })
      const own = still(q.v), swing = L * 0.28; stick(m, q, f); if (own) { const n = m.n - f; for (let i = 0; i < n; i++) { const v = Math.floor(i / 4) / nv; m.bindA[(f + i) * 4 + 2] = swing; m.bindA[(f + i) * 4 + 3] = ph; m.skinA[(f + i) * 4 + 3] = v } }
    })
  }
}
