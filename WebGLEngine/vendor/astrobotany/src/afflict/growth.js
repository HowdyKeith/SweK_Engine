// What ice and sickness grow on a plant: icicles and rime, brackets, crystals, thorns, lanterns, vines, drips. Built once per mesh and kind.
// Every growth stands on one vertex of the plant (its host), takes that vertex's motion, and is drawn at a size that follows how far the
// affliction has got there, so the same mesh serves the moving picture (src/three/afflict.js) and the bake (bake.js).
import { ROLE } from '../motion.js'
import { cross, dot, frame, len, mad, mix, norm, rotate, sub, TAU, toWorld } from '../core/math.js'
import { noise } from '../core/noise.js'
import { Rng } from '../core/rng.js'
import { rootOf } from '../families/editions.js'
import { STRAINS } from './kinds.js'
import { LOOK, ramp } from './skin.js'

const { abs, cos, floor, hypot, max, min, PI, round, sin, sqrt } = Math, SOLID = 0, THIN = 1, GLASS = 2
const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], dim = (c, k) => [c[0] * k, c[1] * k, c[2] * k]

/** A plain bag of triangles that remembers the host of every vertex. */
class Bag {
  constructor() { this.p = []; this.n = []; this.ink = []; this.glow = []; this.skin = []; this.host = []; this.at = []; this.lists = [[], [], []]; this.count = 0; this.h = 0; this.t = 0.3; this.l = SOLID; this.look() }
  on(host, from = 0.3, list = SOLID) { this.h = host; this.t = from; this.l = list; return this }
  look(ink = [1, 1, 1], ao = 1, glow = null, amount = 0, soft = 0.2, gloss = 0.4, pearl = 0) { this.c = [...ink, ao]; this.g = glow ? [...glow, amount] : [0, 0, 0, 0]; this.s = [soft, gloss, pearl]; return this }
  v(p, n) { this.p.push(...p); this.n.push(...n); this.ink.push(...this.c); this.glow.push(...this.g); this.skin.push(...this.s); this.host.push(this.h); this.at.push(this.t); return this.count++ }
  tri(a, b, c) { this.lists[this.l].push(a, b, c) }
  get triangles() { return (this.lists[0].length + this.lists[1].length + this.lists[2].length) / 3 }
  /** A tapering rod along points. paint(t 0..1, round 0..1) sets the look; hosts: one per ring, or the bag's. */
  rod(pts, radius, sides, paint, { hosts = null, flat = 1, point = true } = {}) {
    const m = pts.length; let T = norm(sub(pts[1], pts[0])), X = norm(cross(abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], T)), prev = -1
    for (let i = 0; i < m; i++) {
      const t = i / (m - 1), D = norm(sub(pts[min(m - 1, i + 1)], pts[max(0, i - 1)])), k = cross(T, D), l = len(k); if (l > 1e-5) X = rotate(X, [k[0] / l, k[1] / l, k[2] / l], Math.asin(min(1, l))); T = D; X = norm(sub(X, [T[0] * dot(X, T), T[1] * dot(X, T), T[2] * dot(X, T)])); const Y = cross(T, X), r = radius(t), slope = i < m - 1 ? (radius(t) - radius(min(1, t + 1 / (m - 1)))) * (m - 1) / max(1e-6, len(sub(pts[i], pts[m - 1])) + r) : 0.3
      if (hosts) this.h = hosts[i]; const row = this.count
      for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, c = cos(a), s = sin(a) * flat, e = norm([X[0] * c + Y[0] * s, X[1] * c + Y[1] * s, X[2] * c + Y[2] * s]); paint?.(t, j / sides); this.v([0, 1, 2].map(q => pts[i][q] + (X[q] * c + Y[q] * s) * r), norm([0, 1, 2].map(q => e[q] + T[q] * min(1, max(-1, slope)) * 0.6))) }
      if (prev >= 0) for (let j = 0; j < sides; j++) { this.tri(prev + j, row + j + 1, row + j); this.tri(prev + j, prev + j + 1, row + j + 1) } prev = row
    }
    if (point) { paint?.(1, 0); const e = this.v(mad(pts[m - 1], T, radius(1) * 1.2), T); for (let j = 0; j < sides; j++) this.tri(prev + j, prev + j + 1, e) }
  }
  /** A turned body on a frame: profile [[r, y], ...] from foot to top. wave(a, t) scales the radius. */
  lathe(f, profile, sides, paint, wave = null) {
    const m = profile.length; let prev = -1
    for (let i = 0; i < m; i++) {
      const t = i / (m - 1), [r, y] = profile[i], a0 = profile[max(0, i - 1)], b0 = profile[min(m - 1, i + 1)], dr = b0[0] - a0[0], dy = b0[1] - a0[1], l = hypot(dr, dy) || 1, row = this.count
      for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, w = wave ? wave(a, t) : 1; paint?.(t, a); const p = toWorld(f, [cos(a) * r * w, y, sin(a) * r * w]), q = [cos(a) * dy / l, -dr / l, sin(a) * dy / l]; this.v(p, norm([0, 1, 2].map(k => f.x[k] * q[0] + f.y[k] * q[1] + f.z[k] * q[2]))) }
      if (prev >= 0) for (let j = 0; j < sides; j++) { this.tri(prev + j, row + j, row + j + 1); this.tri(prev + j, row + j + 1, prev + j + 1) } prev = row
    }
  }
  /** A six-sided crystal with flat faces: foot o, way y, height L, radius r. */
  crystal(o, y, L, r, sides, r0, paint, tip = 0.3) {
    const f = frame(o, y), skew = r0.range(-0.25, 0.25), spin = r0.range(0, TAU), rad = Array.from({ length: sides }, () => r * r0.range(0.75, 1.15)), at = (j, y, k) => { const a = spin + j / sides * TAU, q = rad[j % sides] * k; return toWorld(f, [cos(a) * q, y, sin(a) * q]) }, top = toWorld(f, [r * skew, L, r * skew * 0.6])
    const face = (pts, ts) => { const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))), i = pts.map((p, k) => { paint(ts[k]); return this.v(p, n) }); this.tri(i[0], i[1], i[2]); if (i[3] !== undefined) this.tri(i[0], i[2], i[3]) }
    for (let j = 0; j < sides; j++) { const w = L * (1 - tip * (0.8 + 0.4 * sin(j * 2.4 + spin))), w2 = L * (1 - tip * (0.8 + 0.4 * sin((j + 1) % sides * 2.4 + spin))); face([at(j, -L * 0.06, 0.8), at(j, w, 1), at(j + 1, w2, 1), at(j + 1, -L * 0.06, 0.8)], [0, 0.7, 0.7, 0]); face([at(j, w, 1), top, at(j + 1, w2, 1)], [0.7, 1, 0.7]) }
  }
}

/** Well-spread hosts: the best vertex of each cell, in an order that starts big and keeps every region in. */
function hosts(d, net, rng, n, score, cells) {
  const { position: P } = d, best = new Map(), step = d.count > 60000 ? 2 : 1, cell = net.size / cells
  for (let i = 0; i < d.count; i += step) { const k = net.node[i]; if (k < 0) continue; const s = score(i, k); if (!(s > 0)) continue; const h = noise(P[i * 3] / cell * 3.1 + 7, P[i * 3 + 1] / cell * 3.1, P[i * 3 + 2] / cell * 3.1) * 0.3 + 1, q = `${floor(P[i * 3] / cell)},${floor(P[i * 3 + 1] / cell)},${floor(P[i * 3 + 2] / cell)},${net.leaf[k] > 0.5 ? 1 : 0}`, was = best.get(q); if (!was || s * h > was[0]) best.set(q, [s * h, i]) }
  const list = [...best.values()].map(([s, i]) => [s * (0.25 + 1.3 * rng.next()), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]); return list.slice(0, n).map(x => x[1])
}

const made = new WeakMap()
/** growthsOf(meshData, net, 'freeze' | strain, { seed, rich = 1 }) -> mesh data like grow()'s for the growths alone, plus host (vertex of the plant each vertex
 *  stands on), foot (that vertex's place) and from (the amount at which it starts to show). null when there is nothing to grow. */
export function growthsOf(d, net, what, { seed = 1, rich = 1 } = {}) {
  const key = `${what}:${seed}:${rich}`; let all = made.get(d); if (!all) made.set(d, all = new Map()); if (!all.has(key)) all.set(key, grow(d, net, what, seed, rich)); return all.get(key)
}
function grow(d, net, what, seed, rich) {
  const { position: P, normal: N } = d, b = new Bag(), rng = new Rng(`growths:${rootOf(d.genome.family)}:${d.genome.seed}:${what}:${seed}`), S = net.size, T = STRAINS[what], detail = min(1, max(0.25, sqrt(d.triangles / 60000))) * rich, sides = n => max(3, round(n * max(0.6, detail)))
  const at = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], nor = i => norm([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]), leafy = i => net.leaf[net.node[i]] > 0.5, thick = i => net.thick[net.node[i]] * S
  // Big, medium, small: a few large, then many less. Never larger than what carries it can hold.
  const sized = (i, q) => S * 0.034 * (q < 0.06 ? 1.7 : q < 0.25 ? 1.05 : 0.62) * (0.75 + 0.5 * rng.next()) * (leafy(i) ? 0.5 : min(1, 0.5 + thick(i) / S * 14))
  const spot = (i, sink = 0.15, r = 0) => mad(at(i), nor(i), -r * sink)

  if (what === 'freeze') {
    const ice = LOOK.rime, clear = [0.62, 0.84, 0.98]
    // Icicles where a drop would hang: undersides and ends, long ones few, in rows.
    const low = hosts(d, net, rng, round(150 * detail), (i, k) => { const y = N[i * 3 + 1], h = P[i * 3 + 1]; return h < S * 0.07 || d.role === ROLE.ROOT ? 0 : max(0, -y - 0.15) * (net.leaf[k] > 0.5 ? 0.6 : 1) * (0.4 + net.thick[k] * 20) }, 17)
    low.forEach((i, q) => { const n = leafy(i) ? 1 : 1 + floor(rng.next() * 3), foot = at(i); for (let c = 0; c < n; c++) {
      const L = min(foot[1] * 0.8, S * (q < low.length * 0.08 ? 0.1 : q < low.length * 0.35 ? 0.055 : 0.028) * rng.range(0.5, 1.25) * (c ? 0.5 : 1)), r = S * 0.0016 + L * rng.range(0.032, 0.048), o = [foot[0] + (c ? rng.range(-1, 1) : 0) * r * 2.4, foot[1] + r * 0.7, foot[2] + (c ? rng.range(-1, 1) : 0) * r * 2.4], w = rng.range(0, 9), m = 7, pts = Array.from({ length: m }, (_, k) => [o[0] + sin(k * 0.9 + w) * r * 0.16, o[1] - L * (k / (m - 1)), o[2] + cos(k * 0.8 + w) * r * 0.16])
      b.on(i, 0.45 + rng.next() * 0.3, GLASS).rod(pts, t => r * (1 - t) ** 0.8 * (1 + 0.16 * sin(t * 17 + w)) + r * 0.05, sides(6), t => b.look(lerp3(ice, clear, min(1, t * 1.6)), 1, LOOK.iceLight, 0.05 + t * 0.07, 0.35 + t * 0.35, 1, 0.05)) } })
    // Hoar frost: fans of flat blades on edges and tips, longest on what stands out into the air.
    const out = hosts(d, net, rng, round(330 * detail), (i, k) => { const x = P[i * 3], z = P[i * 3 + 2], y = P[i * 3 + 1]; return (0.25 + net.along[k] * 0.5 + hypot(x, y * 0.6, z) / S * 0.6) * (0.55 + 0.45 * max(-0.6, N[i * 3 + 1])) * (net.role[k] === ROLE.ROOT ? 0.2 : 1) }, 21)
    out.forEach((i, q) => { const o = at(i), n = nor(i), away = norm([n[0] + o[0] / S * 0.8, n[1] + 0.35, n[2] + o[2] / S * 0.8]), size = S * (q < out.length * 0.08 ? 0.03 : q < out.length * 0.35 ? 0.019 : 0.012) * (leafy(i) ? 0.75 : 1), blades = q < out.length * 0.35 ? 5 : 3, from = 0.28 + rng.next() * 0.35
      for (let c = 0; c < blades; c++) { const dir = norm([0, 1, 2].map(a => away[a] + rng.range(-0.75, 0.75) * (c ? 1 : 0.3))), L = size * rng.range(0.55, 1.15) * (c ? 0.75 : 1.2), f = frame(o, dir), w = L * rng.range(0.1, 0.17), tw = rng.range(0, 3.14), X = [0, 1, 2].map(a => f.x[a] * cos(tw) + f.z[a] * sin(tw)), Z = norm(cross(X, f.y)); b.on(i, from + c * 0.04, THIN); const pt = (x, y) => [0, 1, 2].map(a => o[a] + X[a] * x + f.y[a] * y)
        b.look([0.72, 0.84, 0.95], 0.8, null, 0, 0.5, 0.5, 0.1); const a = b.v(pt(0, -L * 0.05), Z), l = b.v(pt(-w, L * 0.4), norm(mad(Z, X, -0.5))), r = b.v(pt(w, L * 0.4), norm(mad(Z, X, 0.5))); b.look([0.95, 0.98, 1], 1, LOOK.iceLight, 0.12, 0.6, 0.75, 0.15); const e = b.v(pt(0, L), Z); b.tri(a, r, l); b.tri(l, r, e) } })
    // Ice pushed up out of the ground round its foot.
    const foot = hosts(d, net, rng, round(10 * detail) + 5, (i, k) => P[i * 3 + 1] < S * 0.035 ? 1 + net.thick[k] * 9 : 0, 30)
    foot.forEach((i, q) => { const o = at(i), away = norm([o[0], S * 0.02, o[2]]); for (let c = 0; c < 4; c++) { const y = norm([away[0] * 0.8 + rng.range(-0.6, 0.6), rng.range(0.7, 1.6), away[2] * 0.8 + rng.range(-0.6, 0.6)]), L = S * rng.range(0.022, 0.05) * (q < 3 && !c ? 1.7 : 1) * (c ? 0.6 : 1), p = [o[0] + away[0] * S * 0.012 * c, -S * 0.004, o[2] + away[2] * S * 0.012 * c]; b.on(i, 0.3 + rng.next() * 0.3, GLASS).crystal(p, y, L, L * rng.range(0.14, 0.2), 6, rng, t => b.look(lerp3([0.45, 0.72, 0.9], [0.93, 0.98, 1], t), 0.7 + t * 0.3, LOOK.iceLight, 0.05 + t * 0.1, 0.35, 1, 0.1), 0.35) } })
  } else if (T?.grows === 'shelves') {
    const woody = hosts(d, net, rng, round(95 * detail), (i, k) => net.leaf[k] > 0.5 || P[i * 3 + 1] < S * 0.01 ? 0 : (1 - abs(N[i * 3 + 1])) * min(1, 0.45 + net.thick[k] * 12), 22)
    woody.forEach((i, q) => { const n = nor(i), side = norm([n[0], 0.05, n[2]]), size = sized(i, q / woody.length) * 1.25, stack = q < woody.length * 0.3 ? 3 : 1 + floor(rng.next() * 2), from = 0.42 + rng.next() * 0.25, wide = rng.range(0.85, 1.35), w0 = rng.range(0, 9), X = norm(cross([0, 1, 0], side))
      for (let c = 0; c < stack; c++) { const R = size * (1 - c * 0.24) * rng.range(0.85, 1.1), o = [0, 1, 2].map(a => at(i)[a] - side[a] * R * 0.22 + X[a] * rng.range(-0.25, 0.25) * R * (c ? 1 : 0) + (a === 1 ? c * R * 0.42 : 0)), lift = rng.range(0.06, 0.2), A = sides(12), M = 4; b.on(i, from + c * 0.08, SOLID)
        // A bracket: half a disc, ruffled and banded, its rim pale, its pores lit from inside.
        const put = (u, r, under) => { const a = (u - 0.5) * PI * 1.06, ruff = 1 + 0.09 * sin(a * 5 + w0) + 0.05 * sin(a * 11 + w0 * 2), x = sin(a) * r * R * wide * ruff, z = cos(a) * r * R * ruff, y = R * (lift * r * r + 0.03 * sin(a * 5 + w0) * r - (under ? 0.17 * (1 - r) ** 0.7 + 0.015 : 0)); return [0, 1, 2].map(k => o[k] + X[k] * x + side[k] * z + (k === 1 ? y : 0)) }
        for (const under of [0, 1]) { const rows = []; for (let m = 0; m <= M; m++) { const r = (m / M) ** 0.8, row = []; for (let j = 0; j <= A; j++) { const u = j / A, band = 0.5 + 0.5 * sin(r * 15 + w0 + sin(u * 9) * 0.5), e = put(u, min(1, r + 0.02), under), g = put(min(1, u + 0.03), r, under), h = put(u, r, under), n1 = norm(cross(sub(g, h), sub(e, h))), up = under ? -1 : 1, n2 = r < 0.02 ? [0, up, 0] : n1[1] * up < 0 ? [-n1[0], -n1[1], -n1[2]] : n1
          under ? b.look(lerp3(dim(T.tip, 0.55), T.tip, r), 0.45 + 0.4 * r, T.glow, (0.24 + 0.5 * (1 - r)) * (0.5 + 0.5 * (j & 1)), 0.5, 0.1) : b.look(r > 0.86 ? T.tip : lerp3(dim(T.body, 0.4), lerp3(T.body, T.tip, 0.35), band * 0.6 + r * 0.3), 0.55 + 0.45 * r, null, 0, 0.3, 0.32); row.push(b.v(h, n2)) } rows.push(row) }
          for (let m = 0; m < M; m++) for (let j = 0; j < A; j++) { const [p, q2, r2, s2] = [rows[m][j], rows[m][j + 1], rows[m + 1][j + 1], rows[m + 1][j]]; under ? (b.tri(p, q2, r2), b.tri(p, r2, s2)) : (b.tri(p, r2, q2), b.tri(p, s2, r2)) } } } })
    // Little caps on stalks where it is thin or leafy, in twos and threes.
    const tufts = hosts(d, net, rng, round(120 * detail), (i, k) => max(0, N[i * 3 + 1] + 0.35) * (net.leaf[k] > 0.5 ? 0.8 : 0.5) * (P[i * 3 + 1] > S * 0.01 ? 1 : 0), 20)
    tufts.forEach((i, q) => { const n = nor(i), m = 1 + floor(rng.next() * 3); for (let c = 0; c < m; c++) { const h = sized(i, q / tufts.length) * (c ? 0.6 : 1.15), dir = norm([n[0] * 0.5 + rng.range(-0.35, 0.35), 1, n[2] * 0.5 + rng.range(-0.35, 0.35)]), o = spot(i), r = h * 0.42, mid = mad(o, norm([n[0] + dir[0], n[1] + dir[1], n[2] + dir[2]]), h * 0.55), e = mad(mid, dir, h * 0.55); b.on(i, 0.45 + rng.next() * 0.3)
      b.rod([o, mid, e], t => r * mix(0.17, 0.11, t), sides(5), t => b.look(lerp3(dim(T.tip, 0.5), T.tip, t), 0.6 + t * 0.3, T.glow, t * 0.12, 0.6, 0.3), { point: false }); b.lathe(frame(e, dir), [[r * 0.12, -r * 0.05], [r * 0.8, -r * 0.28], [r, -r * 0.24], [r * 0.93, r * 0.02], [r * 0.6, r * 0.38], [r * 0.02, r * 0.5]], sides(9), t => t < 0.3 ? b.look(T.tip, 0.6, T.glow, 0.75 - t, 0.6, 0.2) : b.look(lerp3(T.tip, T.body, ramp(0.38, 0.75, t)), 0.95, null, 0, 0.4, 0.5)) } })
  } else if (T?.grows === 'crystals') {
    const spots = hosts(d, net, rng, round(130 * detail), (i, k) => (net.leaf[k] > 0.5 ? 0.35 : min(1, 0.6 + net.thick[k] * 9)) * (0.7 + 0.3 * N[i * 3 + 1]) * (P[i * 3 + 1] > -S * 0.01 ? 1 : 0), 20)
    spots.forEach((i, q) => { const n = nor(i), size = sized(i, q / spots.length) * 1.75, m = leafy(i) ? 2 : q < spots.length * 0.25 ? 7 : 4, from = 0.4 + rng.next() * 0.3; b.on(i, from)
      for (let c = 0; c < m; c++) { const y = norm([0, 1, 2].map(a => n[a] + (a === 1 ? 0.25 : 0) + (c ? rng.range(-0.85, 0.85) : rng.range(-0.15, 0.15)))), L = size * (c === 0 ? 1.25 : c < 3 ? 0.75 : 0.42) * rng.range(0.8, 1.15), r = L * rng.range(0.13, 0.19); b.t = from + min(0.2, c * 0.03); b.crystal(spot(i, 1, r), y, L, r, sides(6) > 5 ? 6 : 5, rng, t => b.look(lerp3(dim(T.body, 0.25), t > 0.9 ? T.tip : T.body, t * 0.85), 0.55 + 0.45 * t, lerp3(T.front, T.glow, ramp(0.1, 0.75, t)), t < 0.05 ? 0.55 : 0.05 + 0.2 * t, 0.4, 0.95, 0.25), 0.28) } })
  } else if (T?.grows === 'thorns') {
    const spots = hosts(d, net, rng, round(170 * detail), (i, k) => (net.leaf[k] > 0.5 ? 0.35 : min(1, 0.6 + net.thick[k] * 7)) * (P[i * 3 + 1] > S * 0.005 ? 1 : 0), 21)
    spots.forEach((i, q) => { const n = nor(i), L = sized(i, q / spots.length) * (q < spots.length * 0.12 ? 4.2 : 2.6), curl = rng.range(1.2, 3.6) * rng.sign(), axis = norm(cross(n, rng.dir())), m = max(5, round(9 * detail)), pts = [spot(i, 1, L * 0.02)]; let dir = n; for (let k = 1; k < m; k++) { dir = norm(rotate(dir, axis, curl / m * (k / m) * 1.7)); dir = norm([dir[0], pts[k - 1][1] < L * 0.12 ? abs(dir[1]) + 0.3 : dir[1] + 0.06, dir[2]]); pts.push(mad(pts[k - 1], dir, L / m)) }
      b.on(i, 0.36 + rng.next() * 0.35).rod(pts, t => L * 0.058 * (1 - t) ** 0.85 * (1 + 0.5 * (1 - ramp(0, 0.14, t))) + L * 0.002, sides(5), t => b.look(lerp3(T.body, T.tip, t), 0.5 + 0.5 * t, T.glow, t > 0.75 ? 0.9 : t < 0.12 ? 0.5 : 0.02, 0.05, 0.75, 0.15)) })
  } else if (T?.grows === 'lanterns') {
    const spots = hosts(d, net, rng, round(170 * detail), (i, k) => (0.5 + 0.5 * N[i * 3 + 1]) * (net.leaf[k] > 0.5 ? 0.6 : 0.8) * (P[i * 3 + 1] > S * 0.005 ? 1 : 0), 21)
    spots.forEach((i, q) => { const n = nor(i), h = sized(i, q / spots.length) * 1.9, lean = norm([n[0] + rng.range(-0.4, 0.4), n[1] + 0.35, n[2] + rng.range(-0.4, 0.4)]), o = spot(i), m1 = mad(o, lean, h * 0.55), up = norm([lean[0], lean[1] + 0.9, lean[2]]), e = mad(m1, up, h * 0.5), r = h * rng.range(0.17, 0.25), F = frame(e, up); b.on(i, 0.42 + rng.next() * 0.33)
      b.rod([o, mad(o, lean, h * 0.28), m1, e], t => h * mix(0.045, 0.022, t), sides(4), t => b.look(lerp3(T.skin, T.body, t), 0.6 + 0.4 * t, T.glow, t * t * 0.4, 0.5, 0.3), { point: false }); const urn = (k, y) => [[0.02, 0], [0.5, 0.12], [0.88, 0.45], [1, 0.9], [0.86, 1.4], [0.56, 1.8], [0.4, 2.02], [0.5, 2.26]].map(([x, z]) => [x * r * k, y * r + z * r * k]), ribs = 5 + floor(rng.next() * 3)
      b.lathe(F, urn(0.4, 0.4), sides(6), t => b.look(T.tip, 1, T.glow, 1 - t * 0.45, 0.8, 0.3)); b.l = GLASS; b.lathe(F, urn(1, 0), sides(6) * 2, (t, a) => { const rib = 0.5 + 0.5 * cos(a * ribs); b.look(lerp3(dim(T.body, 0.55), lerp3(T.body, T.tip, 0.5), t * 0.6 + rib * 0.4), 0.7 + 0.3 * t, T.glow, t > 0.8 ? 0.4 : 0.03 + 0.1 * (1 - rib), rib > 0.7 ? 0.3 : 0.72, 0.8, 0.12) }, (a, t) => (1 + 0.09 * cos(a * ribs) * sin(t * PI)) * (t > 0.95 ? 1 + 0.35 * cos(a * ribs) : 1)) })
  } else if (T?.grows === 'drips') {
    const under = hosts(d, net, rng, round(150 * detail), (i, k) => P[i * 3 + 1] < S * 0.06 ? 0 : max(0, 0.25 - N[i * 3 + 1]) * (0.5 + net.thick[k] * 16) * (net.leaf[k] > 0.5 ? 0.7 : 1), 18)
    under.forEach((i, q) => { const o = at(i), big = q < under.length * 0.1, L = min(o[1] * 0.75, S * (big ? 0.15 : q < under.length * 0.4 ? 0.075 : 0.035) * rng.range(0.6, 1.2)), r = S * (big ? 0.0085 : 0.006) * rng.range(0.7, 1.2) * (leafy(i) ? 0.6 : 1), R = r * 1.75, bulb = max(5, round(8 * detail)), neck = max(5, round(7 * detail)), rings = [...Array.from({ length: neck }, (_, k) => [k / neck * max(0, L - R * 2), r * (0.4 + 0.75 * (1 - ramp(0, 0.45, k / neck)))]), ...Array.from({ length: bulb }, (_, k) => { const e = (k + 0.6) / bulb; return [max(0, L - R * 2) + R * 2 * (1 - cos(e * PI)) / 2 * 0.98, max(r * 0.4 * (1 - e), R * sin(e * PI) * (0.72 + 0.28 * e))] })], pts = rings.map(([y]) => [o[0], o[1] + r * 0.5 - y, o[2]]), last = rings.length - 1
      b.on(i, 0.4 + rng.next() * 0.35, GLASS).rod(pts, t => rings[round(t * last)][1], sides(9), t => b.look(lerp3(dim(T.body, 0.8), T.tip, t), 1, T.glow, 0.02 + 0.16 * ramp(0.6, 1, t), 0.62, 1, 0.05)) })
    const top = hosts(d, net, rng, round(130 * detail), (i, k) => max(0, N[i * 3 + 1] + 0.3) * (net.leaf[k] > 0.5 ? 0.5 : min(1, 0.6 + net.thick[k] * 6)), 20)
    top.forEach((i, q) => { const n = nor(i), R = sized(i, q / top.length) * 0.62, f = frame(spot(i, 0.35, R), n), w = rng.range(0, 9); b.on(i, 0.36 + rng.next() * 0.3, GLASS).lathe(f, [[R * 1.25, 0], [R * 1.17, R * 0.14], [R, R * 0.29], [R * 0.76, R * 0.43], [R * 0.48, R * 0.53], [R * 0.22, R * 0.58], [R * 0.01, R * 0.6]], sides(13), t => b.look(lerp3(dim(T.body, 0.7), T.tip, t), 0.8 + 0.2 * t, T.glow, 0.02 + 0.07 * t, 0.6, 1, 0.08), a => 1 + 0.13 * sin(a * 3 + w) + 0.07 * sin(a * 5 + w * 2)) })
  } else if (T?.grows === 'vines') {
    // Up the sap paths from the ground, winding: each strand follows the chain of patches that feeds one far twig.
    const near = new Int32Array(net.count).fill(-1); for (let i = 0; i < d.count; i++) { const k = net.node[i]; if (k >= 0 && (near[k] < 0 || net.share[i * 4] > net.share[near[k] * 4])) near[k] = i }
    const ends = Array.from({ length: net.count }, (_, k) => k).filter(k => net.leaf[k] < 0.5 && net.role[k] !== ROLE.ROOT).sort((a, b) => net.rise[b] * (0.7 + 0.3 * noise(b * 3.7, 0, 0)) - net.rise[a] * (0.7 + 0.3 * noise(a * 3.7, 0, 0)) || a - b), used = new Uint8Array(net.count); let strands = 0, most = round(20 * detail) + 8
    for (const e of ends) {
      if (strands >= most) break; const chain = []; let k = e, over = 0; while (k >= 0) { chain.push(k); over += used[k] > 2 ? 1 : 0; k = net.feed[k] } if (chain.length < 5 || over > chain.length * 0.75) continue; chain.reverse(); for (const c of chain) used[c]++; strands++
      const line = chain.map(k => [net.at[k * 3], net.at[k * 3 + 1], net.at[k * 3 + 2]]); for (let q = 0; q < 2; q++) for (let i = 1; i < line.length - 1; i++) line[i] = [0, 1, 2].map(a => (line[i - 1][a] + line[i][a] * 2 + line[i + 1][a]) / 4) // the chain hops about inside a trunk
      const pts = [], hs = [], big = strands < 5 ? 1.5 : 1, r = S * 0.0052 * big, way = rng.sign(), a0 = rng.range(0, TAU), sub1 = 4; let turnBy = a0
      for (let i = 0; i < line.length - 1; i++) for (let s = 0; s < sub1; s++) { const t = s / sub1, p = lerp3(line[i], line[i + 1], t), D = norm(sub(line[min(line.length - 1, i + 2)], line[max(0, i - 1)])), k = chain[t < 0.5 ? i : i + 1], X = norm(cross(abs(D[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0], D)), Y = cross(D, X), off = min(S * 0.05, mix(net.thick[chain[i]], net.thick[chain[i + 1]], t) * S * (net.wideOf ?? 1)) + r * 0.7; turnBy += way * min(0.5, net.cell / sub1 / max(off, r * 3) * 0.75); pts.push([0, 1, 2].map(a => p[a] + (X[a] * cos(turnBy) + Y[a] * sin(turnBy)) * off)); hs.push(near[k] < 0 ? near[chain[0]] : near[k]) }
      if (pts.length < 8 || hs.some(h => h < 0)) continue; pts[0][1] = min(pts[0][1], 0); b.on(hs[0], 0.24 + rng.next() * 0.1); b.rod(pts, t => r * (1 - 0.78 * t) * (1 + 0.12 * sin(t * 90)), sides(6), (t, a) => b.look(lerp3(T.body, T.tip, 0.5 + 0.5 * sin(a * TAU)), 0.75, T.glow, 0.03, 0.25, 0.55), { hosts: hs })
      for (let i = 3; i < pts.length - 1; i += 2 + floor(rng.next() * 3)) { // barbs, dark leaves, and now and then a red bud with a light in it
        const c = line[min(line.length - 1, floor(i / sub1))], o = pts[i], n = norm(sub(o, c)), pick = rng.next(), t = i / pts.length; b.on(hs[i], 0.42 + rng.next() * 0.3)
        if (pick < 0.45) { const L = r * rng.range(3, 5) * (1 - t * 0.5), q = norm([n[0], n[1] - 0.35, n[2]]); b.rod([o, mad(o, n, L * 0.5), mad(mad(o, n, L * 0.7), q, L * 0.35)], x => r * 0.55 * (1 - x) + r * 0.03, 4, x => b.look(lerp3(T.tip, [0.5, 0.32, 0.2], x), 0.8, null, 0, 0.2, 0.7)) }
        else if (pick < 0.93) { const L = S * 0.03 * rng.range(0.7, 1.35) * (1 - t * 0.35), y = norm([n[0] + rng.range(-0.5, 0.5), n[1] + 0.35, n[2] + rng.range(-0.5, 0.5)]), f = frame(o, y), M = 5; b.l = THIN; const rows = []; for (let m = 0; m <= M; m++) { const v = m / M, w = L * 0.36 * sin(PI * v ** 0.62) * (1 - v * 0.15), dip = -L * 0.35 * v * v; rows.push([-1, 0, 1].map(s => { b.look(s ? lerp3([0.035, 0.075, 0.02], T.tip, 0.1 + v * 0.45) : lerp3(T.tip, T.glow, 0.25), 0.85, T.glow, s ? 0 : 0.07, 0.5, 0.6); return b.v(toWorld(f, [s * w, L * v, dip + abs(s) * w * 0.35]), norm([0, 1, 2].map(a => f.z[a] - f.x[a] * s * 0.35 + f.y[a] * v * 0.4))) })) } for (let m = 0; m < M; m++) for (let s = 0; s < 2; s++) { b.tri(rows[m][s], rows[m][s + 1], rows[m + 1][s + 1]); b.tri(rows[m][s], rows[m + 1][s + 1], rows[m + 1][s]) } }
        else { const R = S * 0.0075 * rng.range(0.8, 1.4), f = frame(mad(o, n, r * 0.5), n); b.lathe(f, [[R * 0.3, 0], [R * 0.95, R * 0.7], [R, R * 1.3], [R * 0.6, R * 2.1], [R * 0.02, R * 2.7]], sides(8), (x, a) => b.look(lerp3([0.12, 0.02, 0.03], [0.75, 0.09, 0.14], x), 0.8, T.glow, 0.15 + 0.75 * max(0, sin(a * 4)) ** 4 * (1 - x * 0.4), 0.55, 0.7), a => 1 + 0.08 * cos(a * 4)) }
      }
    }
  }
  if (!b.count) return null
  // As mesh data: colours packed as the plant's are, motion copied from the host.
  const n = b.count, u8 = (a, root) => Uint8Array.from(a, (x, i) => round(255 * min(1, max(0, root && i % 4 < 3 ? sqrt(max(0, x)) : x)))), H = b.host, take = (k, Type) => { const o = new Type(n * 4), s = d[k]; if (s) for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) o[i * 4 + c] = s[H[i] * 4 + c]; return o }, skin = new Uint8Array(n * 4), foot = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { skin[i * 4 + c] = round(255 * min(1, max(0, b.skin[i * 3 + c]))); foot[i * 3 + c] = P[H[i] * 3 + c] } skin[i * 4 + 3] = d.skin[H[i] * 4 + 3] }
  const index = Uint32Array.from(b.lists.flat()), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { lo[i % 3] = min(lo[i % 3], b.p[i]); hi[i % 3] = max(hi[i % 3], b.p[i]) }
  return { ...d, count: n, triangles: index.length / 3, position: Float32Array.from(b.p), normal: Float32Array.from(b.n), ink: u8(b.ink, true), glow: u8(b.glow, true), skin, bind: take('bind', Uint16Array), root: take('root', Int16Array), ride: take('ride', Int16Array), rise: take('rise', Int16Array), hyper: take('hyper', Int16Array), index, solidCount: b.lists[0].length, thinCount: b.lists[1].length, glassCount: b.lists[2].length, min: lo, max: hi, lenses: null, skeleton: null, host: Int32Array.from(H), foot, from: Float32Array.from(b.at) }
}
/** The size a growth has reached, 0..1, where the affliction stands at amount. from: when it starts. */
export const grownAt = (amount, from) => { const t = ramp(from, min(1, from + 0.32), amount); return t * (1 + 0.12 * sin(t * PI)) }
