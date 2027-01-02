// Sawing plants through, on finished mesh data: any family, any detail, no three.js. The triangles are clipped at a height and an
// angle, every stem that was closed gets a new end of alien wood (src/parts/cut-wood.js), and what the cut leaves without support
// goes with the piece it was attached to, so nothing floats. Also: leaves by height, and alien wood on snapped branches.
//
// The idea of a saw with a height, an angle and regrowth is from ProcThreeTree (MIT, see THIRD_PARTY.md), src/saw.js, which cuts
// its own rings of a trunk; this one works on triangles, so it can cut a coral, a jelly or a net.
import { FAMILIES } from './families/registry.js'
import { ROLE, rootless } from './motion.js'
import { Rng } from './core/rng.js'
import { clamp, cross, dot, mix, norm, rotate, smooth, TAU } from './core/math.js'
import { noise } from './core/noise.js'
import { anatomy } from './parts/cut-wood.js'

const { abs, atan2, ceil, cos, floor, hypot, max, min, round, sin, sqrt, PI } = Math
const LISTS = [['position', 3], ['normal', 3], ['ink', 4], ['glow', 4], ['skin', 4], ['bind', 4], ['root', 4], ['ride', 4], ['rise', 4], ['hyper', 4]]
const roleOf = (d, i) => ((d.rise[i * 4 + 3] & 0xffff) - (d.rise[i * 4 + 3] < 0 ? 1 : 0) >> 2) & 7
const find = (up, i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }
const join = (up, a, b) => { a = find(up, a); b = find(up, b); if (a !== b) up[max(a, b)] = min(a, b) }

/** Mesh data that can grow: starts as a copy, takes new vertices, and packs what its triangles still use. */
class Bench {
  constructor(d) { this.d = d; this.n = d.count; this.cap = d.count; this.a = {}; for (const [k, w] of LISTS) if (d[k]) this.a[k] = d[k].slice(); this.lists = [[], [], []] }
  room(more) { if (this.n + more <= this.cap) return; this.cap = max(this.cap * 2, this.n + more, 1024); for (const [k, w] of LISTS) { const o = this.a[k]; if (!o) continue; const b = new o.constructor(this.cap * w); b.set(o.subarray(0, this.n * w)); this.a[k] = b } }
  /** A copy of vertex i. */
  copy(i) { this.room(1); const j = this.n++; for (const [k, w] of LISTS) { const o = this.a[k]; if (o) for (let c = 0; c < w; c++) o[j * w + c] = o[i * w + c] } return j }
  /** A vertex on the edge a..b, t of the way. Pivots and packed rides cannot be mixed, so those come from the nearer end. */
  between(a, b, t) {
    const j = this.copy(t < 0.5 ? a : b), A = this.a
    for (const [k, w] of LISTS.slice(0, 6)) { const o = A[k]; for (let c = 0; c < w; c++) { const v = o[a * w + c] + (o[b * w + c] - o[a * w + c]) * t; o[j * w + c] = o.BYTES_PER_ELEMENT < 4 ? round(v) : v } }
    const N = A.normal, l = hypot(N[j * 3], N[j * 3 + 1], N[j * 3 + 2]) || 1; for (let c = 0; c < 3; c++) N[j * 3 + c] /= l
    return j
  }
  /** Take the motion of vertex i: how it sways, what it swells about, what it rides. */
  move(j, i) { for (const k of ['bind', 'root', 'ride', 'rise']) for (let c = 0; c < 4; c++) this.a[k][j * 4 + c] = this.a[k][i * 4 + c]; this.a.skin[j * 4 + 3] = this.a.skin[i * 4 + 3]; if (this.a.hyper) for (let c = 0; c < 4; c++) this.a.hyper[j * 4 + c] = 0; return j }
  look(j, { ink, ao = 1, glow = null, amount = 0, soft = 0.3, gloss = 0.4, pearl = 0 }) {
    const b = x => x <= 0 ? 0 : x >= 1 ? 255 : x * 255 + 0.5, { ink: I, glow: G, skin: S } = this.a, q = j * 4
    for (let c = 0; c < 3; c++) { I[q + c] = b(sqrt(max(0, ink[c]))); G[q + c] = glow && amount ? b(sqrt(max(0, glow[c]))) : 0 } I[q + 3] = b(ao); G[q + 3] = glow ? b(amount) : 0; S[q] = b(soft); S[q + 1] = b(gloss); S[q + 2] = b(pearl); return j
  }
  put(j, p, n) { const { position: P, normal: N } = this.a; for (let c = 0; c < 3; c++) { P[j * 3 + c] = p[c]; if (n) N[j * 3 + c] = n[c] } return j }
}

/** Which vertices are one point of one surface, though written twice (seams, hard edges). Parts only join within one pivot, so a leaf set
 *  on a stem's own vertex stays a leaf. */
function weld(d) {
  const { position: P, root: R, count: n } = d, q = 1048576 / d.box, T = 1 << ceil(Math.log2(max(16, n * 2))), slot = new Int32Array(T).fill(-1), at = new Int32Array(n)
  for (let i = 0; i < n; i++) {
    const x = round(P[i * 3] * q), y = round(P[i * 3 + 1] * q), z = round(P[i * 3 + 2] * q), part = R[i * 4 + 3] > 0
    let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791); h = (h ^ h >>> 15) & T - 1
    for (;;) { const o = slot[h]; if (o < 0) { slot[h] = i; at[i] = i; break } if (round(P[o * 3] * q) === x && round(P[o * 3 + 1] * q) === y && round(P[o * 3 + 2] * q) === z && (part ? R[o * 4 + 3] === R[i * 4 + 3] && R[o * 4] === R[i * 4] && R[o * 4 + 1] === R[i * 4 + 1] && R[o * 4 + 2] === R[i * 4 + 2] : R[o * 4 + 3] <= 0)) { at[i] = o; break } h = h + 1 & T - 1 }
  }
  return at
}

/** The surfaces of a plant: { at, of (piece of each vertex, -1 unused), all: [{ id, verts, role, part, list, lo, hi, size, foot, root }] }. */
export function survey(d) {
  const { position: P, index: I, root: R, bind: B, count: n } = d, at = weld(d), up = new Int32Array(n).map((_, i) => i), of = new Int32Array(n).fill(-1), used = new Uint8Array(n), list = new Uint8Array(n), box = d.box / 32767
  for (let k = 0; k < I.length; k += 3) { const a = at[I[k]], b = at[I[k + 1]], c = at[I[k + 2]], l = k < d.solidCount ? 1 : k < d.solidCount + d.thinCount ? 2 : 4; join(up, a, b); join(up, a, c); for (let e = 0; e < 3; e++) { used[I[k + e]] = 1; list[at[I[k + e]]] |= l } }
  const all = [], id = new Int32Array(n).fill(-1)
  for (let i = 0; i < n; i++) {
    if (!used[i]) continue
    const r = find(up, at[i]); let c = id[r]; if (c < 0) { c = id[r] = all.length; all.push({ id: c, verts: [], role: roleOf(d, i), part: R[i * 4 + 3] > 0, list: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], four: false }) }
    const p = all[c]; of[i] = c; p.list |= list[at[i]]; if (at[i] === i) p.verts.push(i); if (d.hyper && d.hyper[i * 4 + 3]) p.four = true
    for (let k = 0; k < 3; k++) { const v = P[i * 3 + k]; if (v < p.lo[k]) p.lo[k] = v; if (v > p.hi[k]) p.hi[k] = v }
  }
  // A piece is rooted at its pivot, or for a stem at its least swaying end.
  for (const p of all) {
    p.size = hypot(p.hi[0] - p.lo[0], p.hi[1] - p.lo[1], p.hi[2] - p.lo[2]); const o = p.verts[0] * 4, r = [R[o] * box, R[o + 1] * box, R[o + 2] * box]; let best = Infinity
    for (const i of p.verts) { const m = p.part ? hypot(P[i * 3] - r[0], P[i * 3 + 1] - r[1], P[i * 3 + 2] - r[2]) : B[i * 4] + max(0, P[i * 3 + 1]) / d.box * 40; if (m < best) { best = m; p.foot = i } }
    if (p.part) { p.root = best < p.size ? r : null; continue }
    // The middle of the end ring, when the end is small.
    const c = [0, 0, 0], f = p.foot; let k = 0; const near = p.size * 0.12; for (const i of p.verts) if (B[i * 4] <= B[f * 4] + 330 && hypot(P[i * 3] - P[f * 3], P[i * 3 + 1] - P[f * 3 + 1], P[i * 3 + 2] - P[f * 3 + 2]) < near) { k++; for (let e = 0; e < 3; e++) c[e] += P[i * 3 + e] } p.root = c.map(x => x / k)
  }
  return { at, of, all }
}

/** What each piece touches where it is rooted: links [piece, vertex there, distance], nearest first. Stems are felt as thick as they are.
 *  lift: how far above the cut each vertex is, when there is one: something set on a stem just over the cut goes with the part over it. */
export function touches(d, { at, of, all }, big, lift = null) {
  const { position: P, root: R } = d, box = d.box / 32767, cell = big * 0.02, grid = new Map(), key = (x, y, z) => (x * 4099 + y) * 4099 + z, X = [], V = [], W = [], seen = new Set()
  const add = (x, y, z, v, w) => { const k = key(floor(x / cell), floor(y / cell), floor(z / cell)), l = grid.get(k), i = V.length; X.push(x, y, z); V.push(v); W.push(w); l ? l.push(i) : grid.set(k, [i]) }
  for (let i = 0; i < d.count; i++) {
    if (of[i] < 0 || at[i] !== i || all[of[i]].role === ROLE.FALL) continue
    add(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], i, 0); if (all[of[i]].part) continue
    const j = i * 4, s = `${of[i]},${R[j]},${R[j + 1]},${R[j + 2]}`; if (seen.has(s)) continue; seen.add(s)
    const x = R[j] * box, y = R[j + 1] * box, z = R[j + 2] * box, w = hypot(P[i * 3] - x, P[i * 3 + 1] - y, P[i * 3 + 2] - z); if (w < big * 0.08) add(x, y, z, i, w * 0.95)
  }
  for (const p of all) {
    p.links = []; if (p.role === ROLE.FALL) continue
    const spots = [p.root, [P[p.foot * 3], P[p.foot * 3 + 1], P[p.foot * 3 + 2]]].filter(Boolean), best = new Map(), high = lift && lift[at[p.foot]] > 0, away = lift ? abs(lift[at[p.foot]]) * 0.5 : 0
    let past = -1
    for (const reach of [1, 2, 4, 9, 18]) {
      for (const [x, y, z] of spots) {
        const a = floor(x / cell), b = floor(y / cell), c = floor(z / cell)
        for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) for (let k = -reach; k <= reach; k++) {
          if (abs(i) <= past && abs(j) <= past && abs(k) <= past) { k = past; continue } // looked through already
          const l = grid.get(key(a + i, b + j, c + k)); if (!l) continue
          for (const e of l) { const v = V[e], o = of[v]; if (o === p.id) continue; const over = lift && lift[v] > 0, k = o * 2 + (over ? 1 : 0), dx = X[e * 3] - x, dy = X[e * 3 + 1] - y, dz = X[e * 3 + 2] - z, s = max(0, sqrt(dx * dx + dy * dy + dz * dz) - W[e]) + (lift && over !== high ? big * 0.003 + away : 0), was = best.get(k); if (!was || s < was[1]) best.set(k, [v, s]) }
        }
      }
      // Far enough once something larger is within what has been looked through.
      let ok = false; for (const [o, [, s]] of best) if (s < reach * cell && all[o >> 1].size > p.size * 0.7) { ok = true; break } if (ok) break; past = reach
    }
    // A foot over the cut stands on what is left of its host up there, not on the stump.
    if (lift) for (const k of [...best.keys()]) if ((k & 1) !== (high ? 1 : 0) && best.has(k ^ 1)) best.delete(k)
    p.links = [...best].map(([o, [v, s]]) => [o >> 1, v, s]).sort((a, b) => a[2] - b[2] || a[0] - b[0]).slice(0, 14)
    // A foot in the air: it leans on something further along. Look where any of it touches.
    if (p.links[0] && p.links[0][2] < big * 0.008 || P[p.foot * 3 + 1] < big * 0.012) continue
    const met = new Map(), step = max(1, floor(p.verts.length / 900)), near = big * 0.012
    for (let q = 0; q < p.verts.length; q += step) {
      const i = p.verts[q], x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = floor(x / cell), b = floor(y / cell), c = floor(z / cell)
      for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) for (let g = -1; g < 2; g++) { const l = grid.get(key(a + e, b + f, c + g)); if (l) for (const h of l) { const v = V[h], o = of[v]; if (o === p.id || lift && lift[v] > 0 !== lift[i] > 0) continue; const s = max(0, hypot(X[h * 3] - x, X[h * 3 + 1] - y, X[h * 3 + 2] - z) - W[h]); if (s > near) continue; const k = o * 2 + (lift && lift[v] > 0 ? 1 : 0), was = met.get(k); if (!was || s < was[2]) met.set(k, [o, v, s, i]) } }
    }
    p.links.push(...[...met.values()].sort((a, b) => a[2] - b[2] || a[0] - b[0]).slice(0, 12))
  }
}

/** A heap of [cost, thing], cheapest first. */
const heap = () => { const h = []; return { get size() { return h.length }, push(c, v) { let i = h.length; h.push([c, v]); while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p } }, pop() { const t = h[0], l = h.pop(); if (h.length) { h[0] = l; let i = 0; for (;;) { let m = i; for (const c of [i * 2 + 1, i * 2 + 2]) if (c < h.length && h[c][0] < h[m][0]) m = c; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m } } return t } } }

/** What the saw reads from its options, against a plant of this size. */
function settings(d, o) {
  const H = max(d.max[1], 0.01), low = max(0, d.min[1]), h = clamp(o.height ?? low + (H - low) * clamp(o.share ?? 0.35), low + (H - low) * 0.02, H * 1.5), angle = clamp(o.angle ?? 0, -1.2, 1.2), turn = o.turn ?? 0.45
  return { height: h, angle, turn, keep: o.keep ?? 'stump', regrow: clamp(o.regrow ?? 0), lay: o.lay ?? true, wood: o.wood ?? null, heart: o.heart ?? null, sap: o.sap ?? null, torn: clamp(o.torn ?? 0), detail: o.detail ?? clamp(d.triangles / 90000, 0.05, 1) }
}

/**
 * sawPlant(meshData, options) -> mesh data. The input is not changed.
 *   height  metres above the ground (or share: 0..1 of the way up the plant). Default a third.
 *   angle   radians, up to 1.2. turn: which way the slanted face looks, radians from +z towards +x.
 *   keep    'stump', 'top' or 'both'. The top is laid on the ground beside the stump; lay: false leaves it in the air where it grew,
 *           for a game that lets it fall itself.
 *   regrow  0..1 shoots and light from the rim of the stump. torn: 0..1 a snapped end instead of a clean one.
 *   wood, heart: pin the anatomy (WOODS, HEARTS). sap: 0..1 how much runs down. detail: how fine the ends are, as in grow().
 * The result carries saw: { height, angle, turn, cuts: [{ centre, normal, radius, side }], bodies } (see docs/API.md). A plant that
 * the saw misses comes back as it was.
 */
export function sawPlant(d, options = {}) {
  if (d.body?.fourth?.own) return d // a body with four coordinates has no one cut across it that our saw could make
  if (FAMILIES.get(d.genome?.family)?.habitat === 'larder') return d // a fruit has no stem to saw: its own knife is sliceFruit()
  const o = settings(d, options); if (!d.count || !d.rise || o.height >= d.max[1]) return d
  const { position: P, index: I } = d, map = survey(d), { at, of, all } = map, n = d.count, big = max(d.max[1], d.max[0] - d.min[0], d.max[2] - d.min[2]), free = rootless(d.genome?.genes ?? {}) || d.min[1] > d.max[1] * 0.05
  // The cut is a plane through the middle of what stands at that height, eased level far out so a slant never saws the ground.
  const way = [sin(o.turn), cos(o.turn)], mid = [0, 0]; { let k = 0; for (const p of all) if (!p.part || p.size > big * 0.3) for (const i of p.verts) if (abs(P[i * 3 + 1] - o.height) < big * 0.04) { mid[0] += P[i * 3]; mid[1] += P[i * 3 + 2]; k++ } if (k) { mid[0] /= k; mid[1] /= k } }
  const slope = Math.tan(o.angle), low = max(0, d.min[1]), reach = slope ? min((o.height - low) * 0.7, big * 0.3) / abs(slope) : 0, level = (x, z) => o.height - slope * clamp((x - mid[0]) * way[0] + (z - mid[1]) * way[1], -reach, reach)
  const lift = new Float32Array(n); for (let i = 0; i < n; i++) { const a = at[i]; if (a !== i) { lift[i] = lift[a]; continue } const v = P[i * 3 + 1] - level(P[i * 3], P[i * 3 + 2]); lift[i] = abs(v) < big * 1e-6 ? big * 1e-6 : v }

  touches(d, map, big, lift)

  // Fragments: what is left in one piece on one side. Small leaves, flowers and fruit are never sawn: they go with what holds them.
  const saws = p => p.role !== ROLE.FALL && !p.four && (p.part ? p.size > big * (p.list & 2 ? 0.3 : 0.16) : p.size > big * 0.03 || p.role === ROLE.STEM || p.role === ROLE.ROOT)
  for (const p of all) { let a = false, b = false; for (const i of p.verts) if (lift[i] > 0) a = true; else b = true; p.cut = a && b && saws(p); p.over = a && !b && saws(p) }
  const up = new Int32Array(n).map((_, i) => i), whole = new Int32Array(all.length).fill(-1); for (const p of all) if (!p.cut) { whole[p.id] = p.verts[0]; for (const i of p.verts) up[i] = p.verts[0] }
  for (let k = 0; k < I.length; k += 3) { const a = at[I[k]], b = at[I[k + 1]], c = at[I[k + 2]]; if (!(all[of[a]] ?? all[of[I[k]]]).cut) continue; const A = lift[a] > 0, B = lift[b] > 0, C = lift[c] > 0; if (A === B) join(up, a, b); if (B === C) join(up, b, c); if (A === C) join(up, a, c) }
  const frag = i => find(up, at[i]), info = new Map(), meta = f => info.get(f)
  for (const p of all) if (p.role !== ROLE.FALL) for (const i of p.verts) { const f = frag(i); let m = info.get(f); if (!m) info.set(f, m = { f, p, above: p.cut ? lift[f] > 0 : p.over || null, n: 0, low: Infinity, next: [], cost: Infinity, from: null, stump: false }); m.n++; if (P[i * 3 + 1] < m.low) m.low = P[i * 3 + 1] }
  // Ways support can travel: over a surface, and from what a piece is rooted on. Gaps count squared: many small steps beat one leap.
  const pairs = new Set(); for (let k = 0; k < I.length; k += 3) { if (!all[of[I[k]]].cut) continue; for (let e = 0; e < 3; e++) { const a = frag(I[k + e]), b = frag(I[k + (e + 1) % 3]); if (a < b) pairs.add(a * n + b) } }
  for (const q of pairs) { const a = floor(q / n), b = q % n; meta(a).next.push([b, big * 1e-5]); meta(b).next.push([a, big * 1e-5]) }
  for (const p of all) for (const [, v, s, from] of p.links) { const a = frag(from ?? p.foot), b = frag(v); if (a === b || !info.has(b)) continue; meta(b).next.push([a, s + big * 1e-4]); meta(a).next.push([b, from === undefined ? s * 3 + big * 0.02 : s + big * 1e-4]) }
  const queue = heap(), ground = low + big * 0.012; let lead = null
  if (free) { for (const m of info.values()) if (m.above !== true && (!lead || m.n > lead.n)) lead = m }
  for (const m of info.values()) if (free ? m === lead : m.above !== true && m.low < ground && (!m.p.part || m.p.role === ROLE.TUBER || !m.p.root || m.p.root[1] < ground + big * 0.02 || m.p.size > big * 0.3)) { m.cost = 0; m.stump = true; queue.push(0, m) }
  while (queue.size) { const [c, m] = queue.pop(); if (c > m.cost || m.done) continue; m.done = true; if (m.from) m.stump = m.from.stump && m.above !== true; for (const [f, s] of m.next) { const q = meta(f), t = c + s * s / big + big * 1e-9; if (!q.done && t < q.cost) { q.cost = t; q.from = m; queue.push(t, q) } } }
  // Out of reach of everything: it goes with its own side.
  for (const m of info.values()) if (!m.done) { m.stump = m.above !== null ? !m.above : P[m.p.foot * 3 + 1] < o.height; m.lost = true }
  const side = i => meta(frag(i)).stump, both = o.keep === 'both', wantTop = both || o.keep === 'top', wantStump = o.keep !== 'top'

  // Clip. Each side keeps its own copy of a new edge vertex, since the two ends move apart.
  const b = new Bench(d); b.piece = new Map(); const seam = new Map(), edges = [], solidEnd = d.solidCount, thinEnd = d.solidCount + d.thinCount, nodes = new Map(), torn = o.torn * big * 0.02
  const point = (i, j, below) => {
    const a = min(i, j), c = max(i, j), k = (a * n + c) * 2 + (below ? 1 : 0), old = seam.get(k); if (old !== undefined) return old
    const v = b.between(a, c, lift[a] / (lift[a] - lift[c])); b.piece.set(v, of[a]); const g = at[a] < at[c] ? at[a] * n + at[c] : at[c] * n + at[a]; let q = nodes.get(g); if (!q) nodes.set(g, q = { id: nodes.size, p: null, low: [], top: [] })
    if (torn) { const x = b.a.position, y = noise(x[v * 3] * 60 / big, x[v * 3 + 1] * 9 / big, x[v * 3 + 2] * 60 / big) * torn; x[v * 3 + 1] += y } if (!q.p) q.p = [...b.a.position.subarray(v * 3, v * 3 + 3)]; else b.put(v, q.p)
    q[below ? 'low' : 'top'].push(v); seam.set(k, v); if (q.hi === undefined) q.hi = side(a) ? c : a; return v
  }
  const nodeOf = (i, j) => nodes.get(at[i] < at[j] ? at[i] * n + at[j] : at[j] * n + at[i])
  let lostFall = 0; const fallStays = i => { const y = d.root[i * 4 + 1] / 32767 * d.box; return y < o.height }
  for (let k = 0; k < I.length; k += 3) {
    const l = k < solidEnd ? 0 : k < thinEnd ? 1 : 2, v = [I[k], I[k + 1], I[k + 2]]
    if (all[of[v[0]]].role === ROLE.FALL) { if (wantStump && fallStays(v[0])) b.lists[l].push(...v); else lostFall++; continue }
    const s = v.map(side); if (s[0] === s[1] && s[1] === s[2]) { if (s[0] ? wantStump : wantTop) b.lists[l].push(...v); continue }
    const lone = s[0] === s[1] ? 2 : s[1] === s[2] ? 0 : 1, a = v[lone], c = v[(lone + 1) % 3], e = v[(lone + 2) % 3], under = s[lone]
    for (const below of [true, false]) { if (below ? !wantStump : !wantTop) continue; const x = point(a, c, below), y = point(a, e, below); if (below === under) b.lists[l].push(a, x, y); else b.lists[l].push(x, c, e, x, e, y) }
    // Round the end anticlockwise as seen from above, when the surface faces outwards.
    const x = nodeOf(a, c), y = nodeOf(a, e); edges.push(under ? [y, x, l, of[a]] : [x, y, l, of[a]])
  }
  if (!edges.length && (free || !severed(info))) return d
  const loops = chain(edges, big), flesh = FAMILIES.get(d.genome.family)?.flesh, design = anatomy(d.genome, { wood: o.wood ?? flesh?.wood, heart: o.heart ?? flesh?.heart }), cuts = []
  dress(b, d, loops, { ...o, of, big, level, slope, way, design, wantStump, wantTop, free }, cuts)
  const bodies = wantTop ? settleTops(b, d, { info, all, of, at, side, loops, frag, meta }, { ...o, big, free, both, way, mid }, cuts) : []
  Object.assign(b, { side: i => of[i] < 0 || all[of[i]].role === ROLE.FALL ? null : side(i), level: p => p[1] - level(p[0], p[2]) })
  if (wantStump && o.regrow > 0) sprout(b, d, cuts.filter(c => c.side === 'stump'), o, design, big)
  const { detail, ...asked } = options, e = finish(b, d, { ...o, cuts: cuts.map(({ centre, normal, radius, side, body }) => ({ centre, normal, radius, side, ...(body === undefined ? {} : { body }) })), bodies }, { keepTop: wantTop, keepStump: wantStump, laid: bodies })
  e.made = { ...d.made, saw: asked }; return e // so other levels of detail can be grown the same way
}
const severed = info => { for (const m of info.values()) if (!m.stump) return true; return false }

/** Edges end to end into loops: [{ list, nodes, piece, closed }]. Nearly closed ones are closed, open ones stay open (sheets). */
function chain(edges, big) {
  const out = []
  for (const l of [0, 1, 2]) {
    const from = new Map(); for (const e of edges) if (e[2] === l && e[0] !== e[1]) { const q = from.get(e[0].id); q ? q.push(e) : from.set(e[0].id, [e]) }
    const into = new Map(); for (const q of from.values()) for (const e of q) into.set(e[1].id, (into.get(e[1].id) ?? 0) + 1)
    const walk = start => { const list = [start], piece = from.get(start.id)[0][3]; let a = start; for (;;) { const q = from.get(a.id); if (!q?.length) return { list: l, nodes: list, piece, closed: false }; let i = q.findIndex(e => e[3] === piece); const e = q.splice(max(0, i), 1)[0]; a = e[1]; if (a === start) return { list: l, nodes: list, piece, closed: true }; list.push(a) } }
    const starts = [...from.values()].map(q => q[0][0]); starts.sort((a, b) => ((into.get(a.id) ?? 0) - (from.get(a.id)?.length ?? 0)) - ((into.get(b.id) ?? 0) - (from.get(b.id)?.length ?? 0)))
    for (const s of starts) while (from.get(s.id)?.length) {
      const c = walk(s); if (c.nodes.length < 2) continue
      if (!c.closed && l !== 1 && c.nodes.length > 3) { let len = 0; for (let i = 1; i < c.nodes.length; i++) len += gap(c.nodes[i - 1].p, c.nodes[i].p); if (gap(c.nodes[0].p, c.nodes[c.nodes.length - 1].p) < max(len * 0.35, big * 1e-4)) c.closed = true }
      out.push(c)
    }
  }
  return out
}
const gap = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

// ------------------------------------------------------------ the new ends

/** Area of a flat loop, and whether q is inside it. */
const areaOf = L => { let s = 0; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; s += a[0] * b[1] - a[1] * b[0] } return s / 2 }
const inside = (L, x, y) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if (L[i][1] > y !== L[j][1] > y && x < (L[j][0] - L[i][0]) * (y - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]) c = !c; return c }
/** How far a place is from the outline, and how far along the outline that is. */
let alongEdge = 0
const edgeAway = (L, x, y) => { let d = Infinity, run = 0; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], ux = b[0] - a[0], uy = b[1] - a[1], t = clamp(((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy || 1)); const l = hypot(ux, uy), e = hypot(x - a[0] - ux * t, y - a[1] - uy * t); if (e < d) { d = e; alongEdge = run + t * l } run += l } return d }

/** The outline round several flat loops that overlap (stems grown into one trunk), walked from their outermost point, or null. */
function unionOf(all) {
  let k = 0, i = 0, far = -Infinity; all.forEach((L, a) => L.forEach((p, b) => { if (p[0] > far) { far = p[0]; k = a; i = b } })); const start = all[k][i], out = [start]; let p = start, total = all.reduce((s, L) => s + L.length, 0) * 3 + 60
  while (total-- > 0) {
    const L = all[k], q = L[(i + 1) % L.length], ux = q[0] - p[0], uy = q[1] - p[1], len = hypot(ux, uy); let best = 1, hit = null
    for (let a = 0; a < all.length; a++) { if (a === k) continue; const M = all[a]; for (let b = 0; b < M.length; b++) { const c = M[b], e = M[(b + 1) % M.length], vx = e[0] - c[0], vy = e[1] - c[1], den = ux * vy - uy * vx; if (den >= -1e-18) continue; const t = ((c[0] - p[0]) * vy - (c[1] - p[1]) * vx) / den, s = ((c[0] - p[0]) * uy - (c[1] - p[1]) * ux) / den; if (t * len > 1e-9 && t < best && s >= 0 && s < 1) { best = t; hit = [a, b] } } }
    if (hit) { p = [p[0] + ux * best, p[1] + uy * best, p[2] + (q[2] - p[2]) * best]; [k, i] = hit; out.push(p) }
    else { p = q; i = (i + 1) % L.length; if (p === start) return out; out.push(p) }
  }
  return null
}

/** A point from which the whole outline can be seen, or null. */
function heartOf(L, A) {
  let cx = 0, cy = 0; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], k = a[0] * b[1] - a[1] * b[0]; cx += (a[0] + b[0]) * k; cy += (a[1] + b[1]) * k } cx /= 6 * A; cy /= 6 * A
  const R = sqrt(A / PI), sees = (x, y) => { let least = Infinity; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], c = (a[0] - x) * (b[1] - y) - (a[1] - y) * (b[0] - x), l = hypot(b[0] - a[0], b[1] - a[1]); if (l > 1e-9) least = min(least, c / l) } return least }
  let best = [cx, cy], top = sees(cx, cy); for (let step = R * 0.35, k = 0; k < 7; k++, step *= 0.6) for (let i = 0; i < 8; i++) { const x = best[0] + cos(i / 8 * TAU) * step, y = best[1] + sin(i / 8 * TAU) * step, s = sees(x, y); if (s > top * (k ? 1.02 : 1.3) + (top < 0 ? 0 : 1e-12)) { top = s; best = [x, y] } }
  return top > R * 0.02 ? best : null
}

/** Triangles for an outline that folds in on itself: ears first, then finer and rounder triangles inside. The outline keeps its points. */
function quilt(L, wide) {
  const pts = L.map(p => [p[0], p[1]]), tris = [], ring = L.map((_, i) => i), turn = (a, b, c) => (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[b][1] - pts[a][1]) * (pts[c][0] - pts[a][0])
  while (ring.length > 3) {
    let best = -1, top = -Infinity
    for (let i = 0; i < ring.length; i++) { const a = ring[(i + ring.length - 1) % ring.length], v = ring[i], c = ring[(i + 1) % ring.length], s = turn(a, v, c); if (s <= 0) continue; let ok = true; for (const q of ring) if (q !== a && q !== v && q !== c && turn(a, v, q) >= 0 && turn(v, c, q) >= 0 && turn(c, a, q) >= 0) { ok = false; break } if (!ok) continue; const e = s / (hypot(pts[c][0] - pts[a][0], pts[c][1] - pts[a][1]) ** 2 + 1e-12); if (e > top) { top = e; best = i } }
    if (best < 0) best = 0 // crosses itself: take it as it comes
    tris.push([ring[(best + ring.length - 1) % ring.length], ring[best], ring[(best + 1) % ring.length]]); ring.splice(best, 1)
  }
  tris.push([...ring])
  const rimEdge = new Set(L.map((_, i) => { const j = (i + 1) % L.length; return min(i, j) * 1048576 + max(i, j) })), key = (a, b) => a < b ? a * 1048576 + b : b * 1048576 + a; let more = true
  for (let round = 0; round < 20; round++) {
    const byEdge = new Map(); tris.forEach((t, k) => { for (let e = 0; e < 3; e++) { const q = key(t[e], t[(e + 1) % 3]); const l = byEdge.get(q); l ? l.push(k) : byEdge.set(q, [k]) } })
    // Turn an edge when the other way across makes fatter triangles.
    const dirty = new Set(); for (const [q, l] of byEdge) { if (l.length !== 2 || rimEdge.has(q) || dirty.has(l[0]) || dirty.has(l[1])) continue; const a = floor(q / 1048576), c = q % 1048576, s = tris[l[0]], t = tris[l[1]], x = s.find(v => v !== a && v !== c), y = t.find(v => v !== a && v !== c); if (x === y) continue; const ang = (p, u, v) => { const X = [pts[u][0] - pts[p][0], pts[u][1] - pts[p][1]], Y = [pts[v][0] - pts[p][0], pts[v][1] - pts[p][1]]; return abs(atan2(X[0] * Y[1] - X[1] * Y[0], X[0] * Y[0] + X[1] * Y[1])) }; if (ang(x, a, c) + ang(y, a, c) <= PI + 1e-6) continue; const T = turn(x, y, a) > 0 ? [[x, y, a], [y, x, c]] : [[y, x, a], [x, y, c]]; if (turn(...T[0]) <= 0 || turn(...T[1]) <= 0) continue; tris[l[0]] = T[0]; tris[l[1]] = T[1]; dirty.add(l[0]); dirty.add(l[1]) }
    if (round % 2) { if (!dirty.size && !more) break; continue }
    const halves = new Map(); for (const [q, l] of byEdge) { if (rimEdge.has(q) || l.length !== 2 || dirty.has(l[0]) || dirty.has(l[1])) continue; const a = floor(q / 1048576), c = q % 1048576; if (hypot(pts[a][0] - pts[c][0], pts[a][1] - pts[c][1]) > wide * 1.5) { halves.set(q, pts.length); pts.push([(pts[a][0] + pts[c][0]) / 2, (pts[a][1] + pts[c][1]) / 2]) } }
    more = halves.size > 0
    for (let k = tris.length - 1; k >= 0; k--) {
      const [a, c, e] = tris[k], x = halves.get(key(a, c)), y = halves.get(key(c, e)), z = halves.get(key(e, a)), n = (x !== undefined) + (y !== undefined) + (z !== undefined); if (!n) continue
      if (n === 3) { tris[k] = [a, x, z]; tris.push([x, c, y], [z, y, e], [x, y, z]) } else if (n === 1) { const [p, q, r, m] = x !== undefined ? [a, c, e, x] : y !== undefined ? [c, e, a, y] : [e, a, c, z]; tris[k] = [p, m, r]; tris.push([m, q, r]) } else { const [p, q, r, m, o] = x === undefined ? [e, a, c, z, y] : y === undefined ? [a, c, e, x, z] : [c, e, a, y, x]; tris[k] = [p, m, o]; tris.push([m, q, r], [m, r, o]) }
    }
  }
  // Even it out: inner points move to the middle of their neighbours as long as nothing turns over.
  const near = pts.map(() => new Set()), round = pts.map(() => []); tris.forEach((t, k) => { for (let e = 0; e < 3; e++) { near[t[e]].add(t[(e + 1) % 3]); near[t[e]].add(t[(e + 2) % 3]); round[t[e]].push(k) } })
  for (let pass = 0; pass < 6; pass++) for (let i = L.length; i < pts.length; i++) { const was = pts[i]; let x = 0, y = 0; for (const j of near[i]) { x += pts[j][0]; y += pts[j][1] } pts[i] = [x / near[i].size, y / near[i].size]; if (round[i].some(k => turn(...tris[k]) <= 0)) pts[i] = was }
  return { pts, tris }
}

/** The face of one end: { pts: [u, v], w (off the plane), lift, look, tris, rim } in metres, rim: point i of the loop is pts[rim + i]. */
function faceOf(L, off, A, fine, design, { torn = 0, scar = 0, bark = [0.1, 0.08, 0.06], deepest = 1 }) {
  const R = sqrt(A / PI), centre = heartOf(L, A), pts = [], w = [], lift = [], look = [], tris = [], b = clamp(0.085 + (scar ? 0.05 * scar : 0), 0, 0.2), s = {}, own = design.own
  const barkAt = (x, y, k, a) => { const f = noise(x * 17 / R + own, y * 17 / R, 1.3), g = noise(x * 6 / R + own, y * 6 / R, 5), t = 0.55 + 0.5 * f + 0.25 * g; return { ink: k < 0.35 ? bark.map((c, i) => mix(design.pale[i] * 0.55, c, k / 0.35)) : bark.map(c => c * clamp(t, 0.3, 1.2)), ao: 0.6 + 0.4 * k, amount: scar ? 0.5 * scar * clamp(f * 2) : 0, glow: design.light, soft: 0.1, gloss: 0.25, pearl: 0, phase: 0.5, along: 1, rough: f } }
  // Splinters: long teeth that stand up from a snapped end.
  const teeth = (x, y) => torn ? torn * (0.42 * max(0, noise(x * 9 / R + own, y * 9 / R, 2)) + 0.75 * max(0, noise(x * 4 / R + own, y * 4 / R, 8) - 0.05) + 0.12 * noise(x * 23 / R, y * 23 / R, own)) : 0
  const put = (x, y, q, dist, z, side = R) => {
    // q: 0 at the heart, 1 where the bark begins; dist: 0 there to 1 at the rim.
    let h, v
    if (dist <= 0) { const a = atan2(y - (centre?.[1] ?? 0), x - (centre?.[0] ?? 0)), e = design.at(q * cos(a), q * sin(a), s), t = teeth(x, y) * smooth(1, 0.8, q); h = (e.lift < 0 ? e.lift * deepest : e.lift) * (1 - torn * 0.4) + t; v = { ...e }; if (torn) { v.ink = v.ink.map((c, i) => mix(c, design.pale[i], clamp(t * 1.6))); v.amount *= 1 - clamp(t * 2) } }
    else { v = barkAt(x, y, dist); h = (0.035 + 0.08 * scar) * sin(PI * clamp(dist * 0.8 + 0.12)) + 0.025 * v.rough * sin(PI * dist) + 0.5 * teeth(x, y) * (1 - dist) }
    pts.push([x, y]); w.push(z); lift.push(max(h * R, -0.8 * side - 0.015 * R)); look.push(v) // never deeper than the bark is far, or it comes out at the side
  }
  if (centre && fine >= 3) {
    // Rings with ever more points, so the face is equally fine everywhere, zipped together and to the rim's own points.
    const [cx, cy] = centre, G = 256, table = new Float32Array(G), offs = new Float32Array(G), ang = L.map(p => atan2(p[1] - cy, p[0] - cx))
    let first = 0; for (let i = 1; i < L.length; i++) if (ang[i] < ang[first]) first = i
    const at = i => (first + i) % L.length
    for (let g = 0, i = 0; g < G; g++) { const a = -PI + (g + 0.5) / G * TAU; while (i < L.length && ang[at(i)] <= a) i++; const p = L[at((i + L.length - 1) % L.length)], q = L[at(i % L.length)], op = off[at((i + L.length - 1) % L.length)], oq = off[at(i % L.length)], ux = cos(a), uy = sin(a), ex = q[0] - p[0], ey = q[1] - p[1], den = ux * ey - uy * ex, r = abs(den) > 1e-14 ? ((p[0] - cx) * ey - (p[1] - cy) * ex) / den : hypot(p[0] - cx, p[1] - cy), t = abs(den) > 1e-14 ? clamp(((p[0] - cx) * uy - (p[1] - cy) * ux) / den) : 0; table[g] = r > 0 ? r : R; offs[g] = op + (oq - op) * t }
    const calm = new Float32Array(G); for (let g = 0; g < G; g++) { let x = 0; for (let k = -20; k <= 20; k++) x += table[(g + k + G) % G]; calm[g] = x / 41 }
    const read = (T, a) => { const f = ((a + PI) / TAU * G - 0.5 + G) % G, i = floor(f), t = f - i; return T[i % G] + (T[(i + 1) % G] - T[i % G]) * t }
    const N = max(3, round(fine)), rows = []; for (let i = 0; i <= N; i++) rows.push([i / N * (1 - b), i / N, 0]); const lip = fine > 8 ? [0.18, 0.42, 0.68, 0.9] : [0.45]; for (const k of lip) rows.push([1 - b + b * k, 1, k])
    const starts = [], counts = []
    rows.forEach(([sh, q, k], i) => { const c = i ? max(6, round(TAU * sh * N)) : 1; starts.push(pts.length); counts.push(c); for (let j = 0; j < c; j++) { const a = -PI + (j + (i % 2) * 0.5) / c * TAU, r = i ? sh * mix(read(calm, a), read(table, a), smooth(0.3, 1, sh)) : 0; put(cx + r * cos(a), cy + r * sin(a), q, k, read(offs, a) * sh * sh, i ? r / sh - r : R) } })
    const rim = pts.length; L.forEach((p, i) => { put(p[0], p[1], 1, 1, off[i]); lift[lift.length - 1] = 0 })
    const zip = (a, na, aa, c, nc, ac) => { let i = 0, j = 0; const A = i => aa(i % na) + (i >= na ? TAU : 0), C = j => ac(j % nc) + (j >= nc ? TAU : 0); while (i < na || j < nc) if (j >= nc || i < na && A(i + 1) + A(i) < C(j + 1) + C(j)) { tris.push(a(i % na), c(j % nc), a((i + 1) % na)); i++ } else { tris.push(a(i % na), c(j % nc), c((j + 1) % nc)); j++ } }
    for (let i = 0; i < counts[1]; i++) tris.push(0, starts[1] + i, starts[1] + (i + 1) % counts[1])
    for (let r = 1; r + 1 < rows.length; r++) zip(i => starts[r] + i, counts[r], i => -PI + (i + (r % 2) * 0.5) / counts[r] * TAU, j => starts[r + 1] + j, counts[r + 1], j => -PI + (j + ((r + 1) % 2) * 0.5) / counts[r + 1] * TAU)
    const z = rows.length - 1; zip(i => starts[z] + i, counts[z], i => -PI + (i + (z % 2) * 0.5) / counts[z] * TAU, j => rim + at(j), L.length, j => ang[at(j)])
    return { pts, w, lift, look, tris, rim, R, centre, deepest }
  }
  // An outline that folds in: rings follow it from the rim inwards.
  let slim = 0; for (let k = 0; k < L.length; k++) { const p = L[k], q = L[(k + 1) % L.length], l = hypot(q[0] - p[0], q[1] - p[1]) || 1, m = [(p[0] + q[0]) / 2 - (q[1] - p[1]) / l * R * 0.12, (p[1] + q[1]) / 2 + (q[0] - p[0]) / l * R * 0.12]; if (inside(L, m[0], m[1])) slim = max(slim, edgeAway(L, m[0], m[1])) }
  const Q = quilt(L, max(min(R / max(3, fine) * 1.6, max(slim, R * 0.05) * 0.8), 1e-6)), lane = [], away = Q.pts.map((p, i) => { const e = i < L.length ? 0 : edgeAway(L, p[0], p[1]); lane.push(alongEdge); return e }); let deep = 1e-9, pole = 0; away.forEach((x, i) => { if (x > deep) { deep = x; pole = i } })
  const c = Q.pts[pole] ?? [0, 0], cx = c[0], cy = c[1], thick = max(deep * b * 1.6, 1e-9), about = L.reduce((s, p, i) => { const q = L[(i + 1) % L.length]; return s + hypot(q[0] - p[0], q[1] - p[1]) }, 0), beat = max(1, round(about / (deep * 5))) * TAU / about // the pattern runs along a ribbon again and again
  Q.pts.forEach(([x, y], i) => { const a = lane[i] * beat, e = away[i], dist = i < L.length ? 1 : e < thick ? 1 - e / thick : 0; if (dist > 0) { put(x, y, 1, dist, i < L.length ? off[i] : 0); if (i < L.length) lift[lift.length - 1] = 0; return } const q = 1 - (e - thick) / max(1e-9, deep - thick), v = design.at(q * cos(a), q * sin(a), s); pts.push([x, y]); w.push(0); lift.push((v.lift * min(deepest, 0.6) + teeth(x, y)) * min(R, deep * 1.3)); look.push({ ...v }) })
  for (const t of Q.tris) tris.push(...t)
  return { pts, w, lift, look, tris, rim: 0, R, centre: c, deepest }
}

/** Writes a face into the bench. up: which way it looks. rider(i): the vertex whose motion it takes. Returns the first vertex. */
function lay(b, f, { o, x, y, n }, dir, like, list, glide) {
  const m = f.pts.length, base = b.n, N = new Float64Array(m * 3), at = i => { const [u, v] = f.pts[i], h = f.w[i] + f.lift[i] * dir; return [o[0] + x[0] * u + y[0] * v + n[0] * h, o[1] + x[1] * u + y[1] * v + n[1] * h, o[2] + x[2] * u + y[2] * v + n[2] * h] }, P = f.pts.map((_, i) => at(i))
  for (let k = 0; k < f.tris.length; k += 3) { const a = f.tris[k], c = f.tris[k + 1], e = f.tris[k + 2], q = cross([P[c][0] - P[a][0], P[c][1] - P[a][1], P[c][2] - P[a][2]], [P[e][0] - P[a][0], P[e][1] - P[a][1], P[e][2] - P[a][2]]); for (const i of [a, c, e]) for (let j = 0; j < 3; j++) N[i * 3 + j] += q[j] * dir }
  b.room(m)
  for (let i = 0; i < m; i++) {
    const j = b.move(b.copy(like), like), v = f.look[i], l = hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); b.look(j, v); b.put(j, P[i], l > 1e-20 ? [N[i * 3] / l, N[i * 3 + 1] / l, N[i * 3 + 2] / l] : n.map(c => c * dir))
    // Its light runs with the plant's: each vessel at its own moment, rings outwards. Nothing here swings by itself.
    if (glide) { b.a.skin[j * 4 + 3] = clamp(v.along) * 200; b.a.bind[j * 4 + 3] = clamp(v.phase) * 65535 }
  }
  for (let k = 0; k < f.tris.length; k += 3) dir > 0 ? list.push(base + f.tris[k], base + f.tris[k + 1], base + f.tris[k + 2]) : list.push(base + f.tris[k], base + f.tris[k + 2], base + f.tris[k + 1])
  return base
}

/** Flat-faced crystal: six sides and a point, standing at p along dir. */
function crystal(b, list, like, p, dir, r, len, c, turn = 0, tip = 0.32) {
  const x = norm(cross(abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], dir)), y = cross(dir, x), S = 6, ring = (k, h, s) => { const a = turn + k / S * TAU; return [0, 1, 2].map(i => p[i] + (x[i] * cos(a) + y[i] * sin(a)) * r * s + dir[i] * h) }
  const face = (q, ink, amount) => { const n = norm(cross([q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]])), at = q.map((v, i) => b.look(b.put(b.move(b.copy(like), like), v, n), { ink: ink[i], ao: i < 2 && q.length > 3 ? 0.6 : 1, glow: c.light, amount: amount[i], soft: 0.75, gloss: 1, pearl: 0.35 })); list.push(at[0], at[1], at[2]); if (at.length > 3) list.push(at[0], at[2], at[3]) }
  for (let k = 0; k < S; k++) { const a = ring(k, -len * 0.1, 0.85), e = ring(k + 1, -len * 0.1, 0.85), f = ring(k + 1, len * (1 - tip), 1), g = ring(k, len * (1 - tip), 1), t = p.map((v, i) => v + dir[i] * len), s = 0.7 + 0.3 * (k % 2); face([a, e, f, g], [c.low, c.low, c.high, c.high].map(q => q.map(v => v * s)), [0.75, 0.75, 0.12, 0.12]); face([g, f, t], [c.high, c.high, c.tip].map(q => q.map(v => min(1, v * (s + 0.15)))), [0.12, 0.12, 0.5]) }
}

function dress(b, d, loops, o, cuts) {
  const { design, big, wantStump, wantTop } = o, up = norm([way3(o)[0] * o.slope, 1, way3(o)[2] * o.slope]), x = norm(cross([0, 0, 1], up)), y = cross(up, x), P = b.a.position // x cross y is up
  const flat = []
  for (const l of loops) {
    // Sheets and open strips: no end to close, but the wound glows.
    if (!l.closed || l.list === 1 || l.nodes.length < 3) { for (const q of l.nodes) for (const v of [...q.low, ...q.top]) { const G = b.a.glow, j = v * 4; for (let c = 0; c < 3; c++) G[j + c] = sqrt(clamp(design.light[c])) * 255; G[j + 3] = max(G[j + 3], 190) } l.sheet = true; continue }
    // Points that fall together make one.
    const c = [0, 0, 0]; for (const q of l.nodes) for (let i = 0; i < 3; i++) c[i] += q.p[i] / l.nodes.length
    l.o = c; l.flat = l.nodes.map(q => { const v = [q.p[0] - c[0], q.p[1] - c[1], q.p[2] - c[2]]; return [dot(v, x), dot(v, y), dot(v, up)] }); l.area = areaOf(l.flat); l.R = sqrt(abs(l.area) / PI); flat.push(l)
  }
  flat.sort((a, c) => c.R - a.R); if (!flat.length || !(flat[0].R > 0)) return
  // Stems grown into one another share one end, so a fused trunk has one heart. Those wholly inside another are under its end.
  const shift = (q, l) => { const v = [q.o[0] - l.o[0], q.o[1] - l.o[1], q.o[2] - l.o[2]], u = [dot(v, x), dot(v, y), dot(v, up)]; return q.flat.map(p => [p[0] + u[0], p[1] + u[1], p[2] + u[2]]) }
  const meets = (A, B) => { for (const p of A) if (inside(B, p[0], p[1])) return true; for (const p of B) if (inside(A, p[0], p[1])) return true; return false }
  for (const l of flat) {
    if (l.covered || l.joined || l.area <= 0) continue
    const set = [[l, l.flat]]; for (let i = 0; i < set.length && set.length < 40; i++) for (const q of flat) if (q !== l && !q.joined && !q.covered && q.area > 0 && q.R > l.R * 0.12 && !set.some(e => e[0] === q) && gap(q.o, set[i][0].o) < (q.R + set[i][0].R) * 3) { const F = shift(q, l); if (meets(F, set[i][1])) set.push([q, F]) }
    if (set.length < 2) continue
    const U = unionOf(set.map(e => e[1])), A = U && areaOf(U); if (!U || !(A > l.area * 0.98) || !heartOf(U, A)) continue
    l.flat = U.filter((p, i) => { const q = U[(i + 1) % U.length]; return hypot(p[0] - q[0], p[1] - q[1]) > l.R * 1e-5 }); l.area = A; l.R = sqrt(A / PI); for (const [q] of set) if (q !== l) { q.joined = l; l.fused = true; l.nodes = [...l.nodes, ...q.nodes] }
  }
  flat.sort((a, c) => c.R - a.R); const top = flat[0].R, live = flat.filter(l => !l.joined); for (const l of live) if (l.R > top * 0.3 && l.area > 0 && !l.covered) hollow(b, l, up, x, y, o.of, max(0, d.min[1]))
  const most = 10 + 45 * o.detail ** 0.8, grand = live.filter(l => l.R > top * 0.9).length
  // What comes out inside another end belongs to the same stem, and must fall with it.
  for (const l of live) { l.kin = []; for (const q of loops) { if (q === l || !((q.R ?? 0) <= l.R)) continue; q.o ??= [0, 1, 2].map(i => q.nodes.reduce((s, n) => s + n.p[i], 0) / q.nodes.length); if (gap(q.o, l.o) > l.R * 6) continue; const v = [q.o[0] - l.o[0], q.o[1] - l.o[1], q.o[2] - l.o[2]], u = dot(v, x), w = dot(v, y); if (inside(l.flat, u, w) || edgeAway(l.flat, u, w) < (q.R ?? 0) * 0.2) l.kin.push(q) } }
  // Every end gets its share of a budget, about 26,000 triangles for the finest plant, large ends the most.
  const wish = l => max(l.R / top > 0.12 ? 3 : 2, most * (l.R / top) ** 0.6), cost = live.reduce((s, l) => s + 7 * wish(l) ** 2, 0), thrift = min(1, sqrt(26000 * o.detail ** 0.9 / cost))
  for (const l of live) {
    const holds = flat.find(q => q !== l && q.R > l.R && l.area < 0 !== q.area < 0 && inside(shift(q, l), 0, 0))
    if (l.area < 0 && holds) { l.covered = true; continue } // the inner wall of a hollow stem: the end above closes it
    if (l.R < big * 2e-6) { l.covered = true; continue }
    const back = l.area < 0, loop = back ? [...l.flat].reverse() : l.flat, nodes = back ? [...l.nodes].reverse() : l.nodes, size = l.R / top, fine = max(size > 0.12 ? 3 : 2, wish(l) * mix(thrift, 1, size > 0.9 ? 0.6 / grand : 0)), room = min(depthUnder(b, l, up, big), max(l.R * 0.05, l.o[1] - max(0, d.min[1])))
    const bark = [0, 0, 0]; { let k = 0; for (const q of nodes) for (const v of [...q.low, ...q.top].slice(0, 1)) { for (let i = 0; i < 3; i++) bark[i] += (b.a.ink[v * 4 + i] / 255) ** 2; k++ } for (let i = 0; i < 3; i++) bark[i] = bark[i] / max(1, k) * 0.8 }
    const f = faceOf(loop.map(p => [p[0], p[1]]), loop.map(p => p[2]), abs(l.area), fine, design, { torn: o.torn, scar: size > 0.3 ? o.regrow : 0, bark, deepest: clamp(room / (0.62 * l.R) * 0.8, 0.05, 1) }), frame = { o: l.o, x, y, n: up }
    for (const s of ['stump', 'top']) {
      if (s === 'stump' ? !wantStump : !wantTop) continue
      const mine = q => s === 'stump' ? q.low : q.top, like = mine(nodes[0])[0]; if (like === undefined) continue
      // The rim and the end move as one: every point of the cut takes the motion of one of its points.
      const role = roleOf(b.a, like), still = b.a.bind[like * 4 + 2] === 0 && role !== ROLE.ROOT && !(d.root && b.a.root[like * 4 + 3] > 0) && !o.free
      for (const q of nodes) for (const v of mine(q)) b.move(v, like)
      const at = lay(b, f, frame, s === 'stump' ? 1 : -1, like, b.lists[l.list === 2 ? 0 : l.list], still && fine > 7), dir = up.map(c => s === 'stump' ? c : -c)
      const cut = { centre: [...l.o], normal: dir, radius: l.R, side: s, like, loop: l, frame, verts: [...nodes.flatMap(mine)], from: at, to: b.n }; cuts.push(cut)
      if (fine > 9 && size > 0.3 && cuts.length < 12) extras(b, cut, f, o, s, size)
      cut.to = b.n
      if (s === 'stump' && size > 0.4 && fine > 9 && cuts.length < 12) drip(b, cut, f, o)
      cut.to = b.n
    }
  }
  void P
}
/** Takes away the skins buried inside a fused stem, just under and over its end, so none shows through a sunken heart. */
function hollow(b, l, up, x, y, of, ground) {
  const P = b.a.position, R = l.R, F = l.flat, [ox, oy, oz] = l.o, hid = new Uint8Array(b.n), deep = min(R * 0.75, (oy - ground) * 0.6), own = l.fused ? -1 : l.piece; let far = 0, any = 0; for (const p of F) far = max(far, p[0] * p[0] + p[1] * p[1])
  for (let i = 0; i < b.n; i++) {
    const p = i < of.length ? of[i] : b.piece.get(i) ?? own; if (p === own) continue // a stem's own skin is never taken
    const a = P[i * 3] - ox, c = P[i * 3 + 1] - oy, e = P[i * 3 + 2] - oz, h = abs(a * up[0] + c * up[1] + e * up[2]); if (h > deep || a * a + c * c + e * e - h * h > far) continue
    const u = a * x[0] + c * x[1] + e * x[2], w = a * y[0] + c * y[1] + e * y[2]; if (inside(F, u, w) && edgeAway(F, u, w) > R * 0.03 + h * 0.2) hid[i] = any = 1
  }
  if (any) for (const e of [0, 1, 2]) { const L = b.lists[e], out = []; for (let k = 0; k < L.length; k += 3) if (!(hid[L[k]] && hid[L[k + 1]] && hid[L[k + 2]])) out.push(L[k], L[k + 1], L[k + 2]); b.lists[e] = out }
}
const way3 = o => [o.way[0], 0, o.way[1]]

/** How much flesh lies under the middle of a cut, so a well never comes out at the bottom. */
function depthUnder(b, l, up, big) {
  const P = b.a.position, R = l.R, R2 = R * R * 36, [ox, oy, oz] = l.o; let best = Infinity
  for (const L of b.lists) for (let k = 0; k < L.length; k += 3) {
    const a = L[k] * 3, c = L[k + 1] * 3, e = L[k + 2] * 3, dx = P[a] - ox, dy = P[a + 1] - oy, dz = P[a + 2] - oz; if (dx * dx + dy * dy + dz * dz > R2) continue
    // The line straight down from the middle, against this triangle.
    const E1 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], E2 = [P[e] - P[a], P[e + 1] - P[a + 1], P[e + 2] - P[a + 2]], q = cross(up, E2), det = dot(E1, q); if (abs(det) < 1e-18) continue
    const T = [l.o[0] - P[a], l.o[1] - P[a + 1], l.o[2] - P[a + 2]], u = dot(T, q) / det; if (u < 0 || u > 1) continue; const r = cross(T, E1), v = dot(up, r) / det; if (v < 0 || u + v > 1) continue
    const t = abs(dot(E2, r) / det); if (t > R * 0.03 && t < best) best = t
  }
  return min(best, big)
}

/** What stands on an end: crystals in a geode, beads of sap. */
function extras(b, cut, f, { design, detail }, side, size) {
  const r = new Rng(`extras:${design.own}`), { o, x, y, n } = cut.frame, dir = side === 'stump' ? 1 : -1, R = f.R, c = f.centre, list = b.lists[0], up = n.map(v => v * dir), at = (u, v, h) => [0, 1, 2].map(i => o[i] + x[i] * u + y[i] * v + n[i] * h * dir), hs = design.size
  if (design.heart === 'geode') {
    // The largest stand in the middle, the rest lean in from the wall of the bowl.
    const k = round((11 + 12 * detail) * (size > 0.6 ? 1 : 0.6)), col = { low: design.rich, high: design.pale.map((v, i) => mix(v, design.light2[i], 0.6)), tip: design.light2.map(v => mix(v, 1, 0.3)), light: design.light2 }
    for (let i = 0; i < k; i++) { const e = sqrt((i + 0.25) / k), a = i * 2.39996 + r.range(-0.3, 0.3), q = e * hs * 0.9 * 0.915, u = c[0] + R * q * cos(a), v = c[1] + R * q * sin(a), len = R * hs * mix(1.5, 0.75, e) * r.range(0.7, 1.15), lean = mix(0.1, 0.75, e) * r.range(0.7, 1.2), w = norm([0, 1, 2].map(j => up[j] - (x[j] * cos(a) + y[j] * sin(a)) * lean * (e > 0.55 ? 0.8 : -0.6) + (x[j] * r.range(-1, 1) + y[j] * r.range(-1, 1)) * 0.12)); crystal(b, list, cut.like, at(u, v, -R * 0.285 * smooth(1, 0.35, e) * f.deepest), w, R * hs * r.range(0.14, 0.22) * mix(1.2, 0.75, e), len, col, a) }
  }
  if (design.sap > 0.3 || design.heart === 'pool') {
    // Beads of sap stand on the wood where it bleeds.
    const k = round((5 + 9 * design.sap) * (0.5 + 0.5 * detail)); for (let i = 0; i < k; i++) { const e = r.range(design.heart === 'pool' ? 0.1 : hs * 1.15, 0.9), a = r.range(0, TAU), q = e * 0.915, w = R * r.range(0.016, 0.042); let near = 0, best = 9; const u = c[0] + R * q * cos(a), v = c[1] + R * q * sin(a); f.pts.forEach((p, j) => { const g = hypot(p[0] - u, p[1] - v); if (g < best) { best = g; near = j } }); if (best < R * 0.2) bead(b, b.lists[0], cut.like, at(f.pts[near][0], f.pts[near][1], f.lift[near]), up, w, design) }
  }
}
function bead(b, list, like, p, up, r, design, flat = 0.72) {
  const x = norm(cross(abs(up[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], up)), y = cross(up, x), S = 9, T = 4, ids = []
  for (let i = 0; i <= T; i++) { const h = -0.25 + i / T * 1.25, s = i === T ? 0 : sqrt(max(0, 1 - max(0, h) ** 2)) * (h < 0 ? 1.12 : 1), row = []; for (let k = 0; k < (i === T ? 1 : S); k++) { const a = k / S * TAU, q = [0, 1, 2].map(j => (x[j] * cos(a) + y[j] * sin(a)) * s + up[j] * max(-0.2, h) * flat); row.push(b.look(b.put(b.move(b.copy(like), like), p.map((v, j) => v + q[j] * r), norm([0, 1, 2].map(j => (x[j] * cos(a) + y[j] * sin(a)) * s + up[j] * max(0, h) + (i === T ? up[j] : 0)))), { ink: design.light2.map(v => v * 0.8 + 0.1), ao: 1, glow: design.light2, amount: 0.35 + 0.5 * (1 - s), soft: 0.95, gloss: 1, pearl: 0.1 })) } ids.push(row) }
  for (let i = 0; i < T; i++) for (let k = 0; k < S; k++) { const a = ids[i][k], c = ids[i][(k + 1) % S]; if (i === T - 1) list.push(a, c, ids[T][0]); else { const e = ids[i + 1][k], g = ids[i + 1][(k + 1) % S]; list.push(a, c, g, a, g, e) } }
}

/** Triangles of the stump near a cut, for finding the bark from outside. */
function wallNear(b, cut, reach) { const P = b.a.position, o = cut.centre, out = []; for (const L of [b.lists[0], b.lists[2]]) for (let k = 0; k < L.length; k += 3) { if (L[k] >= cut.from && L[k] < cut.to) continue; const a = L[k] * 3; if (abs(P[a] - o[0]) < reach && abs(P[a + 1] - o[1]) < reach && abs(P[a + 2] - o[2]) < reach) out.push(L[k] * 3, L[k + 1] * 3, L[k + 2] * 3) } return out }
/** Where a ray first meets those triangles, as [distance, normal], or null. */
function strike(P, T, o, w, far) {
  let best = far, hit = null
  for (let k = 0; k < T.length; k += 3) { const a = T[k], c = T[k + 1], e = T[k + 2], E1 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], E2 = [P[e] - P[a], P[e + 1] - P[a + 1], P[e + 2] - P[a + 2]], q = cross(w, E2), det = dot(E1, q); if (det < 1e-18) continue; const s = [o[0] - P[a], o[1] - P[a + 1], o[2] - P[a + 2]], u = dot(s, q) / det; if (u < 0 || u > 1) continue; const r = cross(s, E1), v = dot(w, r) / det; if (v < 0 || u + v > 1) continue; const t = dot(E2, r) / det; if (t > 0 && t < best) { best = t; hit = norm(cross(E1, E2)) } }
  return hit && [best, hit]
}

/** Luminous sap that wells up along the living line, runs over the bark and hangs in drops. */
function drip(b, cut, f, { design, detail }) {
  if (design.sap < 0.05) return
  const r = new Rng(`sap:${design.own}`), R = f.R, L = cut.loop.flat, { o, x, y, n } = cut.frame, wall = wallNear(b, cut, R * 3.2), k = round(2 + 6 * design.sap), P = b.a.position, down = n.map(v => -v), c = f.centre
  let spot = r.range(0, 1)
  for (let i = 0; i < k; i++) {
    spot += r.range(0.4, 1.6) / k; const e = L[floor((spot % 1) * L.length)], out2 = norm([e[0] - c[0], e[1] - c[1], 0]), out = [0, 1, 2].map(j => x[j] * out2[0] + y[j] * out2[1]), rim = [0, 1, 2].map(j => o[j] + x[j] * e[0] + y[j] * e[1] + n[j] * e[2]), w = R * r.range(0.022, 0.05), len = R * r.range(0.35, 1.7), steps = max(5, round(len / R * 9 + 3)), path = []
    // Up out of the groove, over the lip, down the bark.
    for (const [q, h] of [[-0.13, -0.01], [-0.08, 0.058], [-0.02, 0.06]]) path.push([[0, 1, 2].map(j => rim[j] + out[j] * q * R + n[j] * h * R), n])
    for (let s = 1; s <= steps; s++) { const h = len * s / steps, p = [0, 1, 2].map(j => rim[j] + down[j] * h + out[j] * R * 0.9), hit = strike(b.a.position, wall, p, out.map(v => -v), R * 1.9); if (!hit) break; const w = [0, 1, 2].map(j => p[j] - out[j] * hit[0]); if (gap(w, path[path.length - 1][0]) > len / steps * 2 + R * 0.12 || w[1] < R * 0.05) break; path.push([w, hit[1]]) }
    if (path.length < 8) continue
    const S = 7, rows = [], m = path.length
    for (let s = 0; s < m; s++) {
      const [p, nn] = path[s], t = s / (m - 1), g = norm([0, 1, 2].map(j => path[min(m - 1, s + 1)][0][j] - path[max(0, s - 1)][0][j])), a = norm(cross(g, nn)), thick = w * (1.8 - 1.45 * smooth(0, 0.42, t) + 0.95 * Math.exp(-(((t - 0.9) / 0.1) ** 2))) * (s === m - 1 ? 0.3 : s === 0 ? 0.7 : 1), tall = s < 3 ? 0.45 : 0.9, row = []
      for (let q = 0; q < S; q++) { const ph = q / (S - 1) * PI, u = cos(ph), v = sin(ph), j = b.move(b.copy(cut.like), cut.like); b.put(j, [0, 1, 2].map(e => p[e] + a[e] * u * thick + nn[e] * (v * thick * tall - thick * 0.15)), norm([0, 1, 2].map(e => a[e] * u + nn[e] * (v + 0.05)))); b.look(j, { ink: design.light.map(v => v * 0.75 + 0.1), ao: 1, glow: design.light, amount: 0.35 + 0.55 * smooth(0.55, 0.95, t) + 0.3 * smooth(0.3, 0, t), soft: 0.95, gloss: 1, pearl: 0.1 }); row.push(j) }
      rows.push(row)
    }
    for (let s = 0; s + 1 < m; s++) for (let q = 0; q + 1 < S; q++) { const [A, B, C, D] = [rows[s][q], rows[s][q + 1], rows[s + 1][q + 1], rows[s + 1][q]]; const p0 = b.a.position, nA = cross([0, 1, 2].map(e => p0[B * 3 + e] - p0[A * 3 + e]), [0, 1, 2].map(e => p0[C * 3 + e] - p0[A * 3 + e])), way = nA[0] * b.a.normal[B * 3] + nA[1] * b.a.normal[B * 3 + 1] + nA[2] * b.a.normal[B * 3 + 2] > 0; way ? b.lists[0].push(A, B, C, A, C, D) : b.lists[0].push(A, C, B, A, D, C) }
  }
  void P; void detail
}

// ------------------------------------------------------------ the felled top

const turnOf = (a, c) => { const k = cross(a, c), l = hypot(...k), t = atan2(l, dot(a, c)); return l > 1e-9 ? [k.map(v => v / l), t] : t > 1 ? [norm(cross(abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1], a)), PI] : [[0, 1, 0], 0] }
const matrixOf = (k, t) => [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => rotate(e, k, t)) // images of x, y, z
const applied = (M, v) => [0, 1, 2].map(i => M[0][i] * v[0] + M[1][i] * v[1] + M[2][i] * v[2])
const after = (A, B) => B.map(c => applied(A, c)) // first B, then A

/** Lays every piece the saw took off on the ground, each resting on what it really touches. Returns bodies: [{ M, t, matrix, ... }]. */
function settleTops(b, d, { info, all, of, at, side, loops, frag, meta }, o, cuts) {
  const { big, free, both } = o, P = b.a.position, N = b.a.normal, bodyOf = new Int32Array(b.n).fill(-1), up = new Map(), root = f => { while (up.get(f) !== f) { up.set(f, up.get(up.get(f))); f = up.get(f) } return f }, unite = (a, c) => { a = root(a); c = root(c); if (a !== c) up.set(max(a, c), min(a, c)) }
  const tops = [...info.values()].filter(m => !m.stump); for (const m of tops) up.set(m.f, m.f)
  for (const m of tops) { if (m.from && !m.from.stump) unite(m.f, m.from.f); for (const [f, s] of m.next) if (s < big * 0.006 && up.has(f)) unite(m.f, f) }
  // Skins, cores and ridges of one stem come off together.
  const over = l => { const q = l.nodes.find(q => q.hi !== undefined && up.has(frag(q.hi))); return q && frag(q.hi) }
  for (const l of loops) { const a = over(l); if (a === undefined) continue; for (const q of l.nodes) if (q.hi !== undefined && up.has(frag(q.hi))) unite(a, frag(q.hi)); for (const k of l.kin ?? []) { const c = over(k); if (c !== undefined) unite(a, c) } }
  // Crumbs stay with whatever they touch.
  const count = () => { const c = new Map(); for (const m of tops) { const r = root(m.f), q = c.get(r); q ? (q[0] += m.n, q[1] = max(q[1], m.p.size)) : c.set(r, [m.n, m.p.size]) } return c }, crumbs = count()
  for (const m of [...tops].sort((a, c) => a.p.size - c.p.size || a.f - c.f)) { const c = crumbs.get(root(m.f)); if (!c || c[1] > big * 0.12) continue; let best = null; for (const [f, s] of m.next) if (up.has(f) && root(f) !== root(m.f) && (!best || s < best[1])) best = [f, s]; if (best && best[1] < big * 0.014) unite(m.f, best[0]) }
  const sizes = new Map(); for (const m of tops) sizes.set(root(m.f), (sizes.get(root(m.f)) ?? 0) + m.n)
  const order = [...sizes].sort((a, c) => c[1] - a[1] || a[0] - c[0]).map(([f]) => f), id = new Map(order.map((f, i) => [f, i])); for (const m of tops) if (m.lost) id.set(m.f, id.get(root(m.f)))
  for (let i = 0; i < d.count; i++) if (of[i] >= 0 && all[of[i]].role !== ROLE.FALL && !side(i)) bodyOf[i] = id.get(root(frag(i)))
  for (const l of loops) for (const q of l.nodes) if (q.hi !== undefined && up.has(frag(q.hi))) for (const v of q.top) bodyOf[v] = id.get(root(frag(q.hi)))
  for (const c of cuts) if (c.side === 'top') { c.body = bodyOf[c.like]; for (let v = c.from; v < c.to; v++) bodyOf[v] = c.body }
  const verts = order.map(() => []); for (let i = 0; i < b.n; i++) if (bodyOf[i] >= 0) verts[bodyOf[i]].push(i)
  const stumps = cuts.filter(c => c.side === 'stump' || !both).sort((a, c) => c.radius - a.radius), wide = stumps.length ? max(...stumps.map(c => hypot(c.centre[0] - o.mid[0], c.centre[2] - o.mid[1]) + c.radius)) : 0, r = new Rng('felled:' + (d.genome?.seed ?? 1)), out = []
  const foot = both ? (() => { let m = 0; for (const c of stumps) m = max(m, hypot(c.centre[0] - o.mid[0], c.centre[2] - o.mid[1]) + c.radius); for (const L of [b.lists[0]]) for (const i of L) if (bodyOf[i] < 0 && P[i * 3 + 1] > o.height * 0.3) { const q = hypot(P[i * 3] - o.mid[0], P[i * 3 + 2] - o.mid[1]); if (q > m && q < m * 1.6) m = q } return m })() : 0
  const fall = o.turn + PI * 0.64, soft = i => { const q = roleOf(b.a, i); return q === ROLE.LEAF || q === ROLE.SPORE }, box = d.box / 32767, thick = i => { const R = b.a.root, j = i * 4; return R[j + 3] > 0 ? 0 : hypot(P[i * 3] - R[j] * box, P[i * 3 + 1] - R[j + 1] * box, P[i * 3 + 2] - R[j + 2] * box) }
  order.forEach((_, k) => {
    const V = verts[k]; if (!V.length) return
    const cut = cuts.filter(c => c.side === 'top' && c.body === k).sort((a, c) => c.radius - a.radius)[0], mid = [0, 0, 0]; for (const i of V) for (let e = 0; e < 3; e++) mid[e] += P[i * 3 + e] / V.length
    const butt = cut?.centre ?? mid.map((v, e) => e === 1 ? min(...V.slice(0, 5000).map(i => P[i * 3 + 1])) : v)
    let M = matrixOf([0, 1, 0], 0), t = [0, 0, 0], F = null
    if (free) { const w = cut ? cut.normal.map(v => -v) : [0, 1, 0]; t = w.map(v => v * (cut?.radius ?? big * 0.03) * 1.1) } // it drifts off a little
    else {
      const a = fall + (k ? r.range(-0.5, 0.5) : 0); F = [sin(a), 0, cos(a)]; const G = [F[2], 0, -F[0]]
      let axis = [mid[0] - butt[0], mid[1] - butt[1], mid[2] - butt[2]]; axis = hypot(...axis) > big * 0.01 ? norm(axis) : [0, 1, 0]
      M = matrixOf(...turnOf(axis, F)); const hard = V.filter(i => !soft(i)), all = hard.length > V.length * 0.1 ? hard : V, stout = cut ? all.filter(i => thick(i) > cut.radius * 0.14) : [], feel = stout.length > 60 ? stout : all, step = max(1, floor(feel.length / 30000))
      // It rolls and tips until the ground holds it on both sides of its weight.
      for (let round = 0; round < 6; round++) {
        const w = round % 2 ? G : F, bins = new Map(); let lo = Infinity, hi = -Infinity, c = 0, n = 0; const pts = []
        for (let q = 0; q < feel.length; q += step) { const i = feel[q], v = applied(M, [P[i * 3] - butt[0], P[i * 3 + 1] - butt[1], P[i * 3 + 2] - butt[2]]), u = dot(v, w); pts.push([u, v[1]]); lo = min(lo, u); hi = max(hi, u); c += u; n++ }
        c /= n; const span = (hi - lo) / 160 || 1; for (const p of pts) { const g = floor((p[0] - lo) / span), e = bins.get(g); if (!e || p[1] < e[1]) bins.set(g, p) }
        const hull = []; for (const p of [...bins.values()].sort((x, y) => x[0] - y[0])) { while (hull.length > 1) { const [x, y] = [hull[hull.length - 2], hull[hull.length - 1]]; if ((y[0] - x[0]) * (p[1] - x[1]) - (y[1] - x[1]) * (p[0] - x[0]) <= 0) hull.pop(); else break } hull.push(p) }
        let e = 0; while (e < hull.length - 2 && hull[e + 1][0] < c) e++; const x = hull[e], y = hull[e + 1]; if (!y) break
        let tip = atan2(y[1] - x[1], y[0] - x[0])
        // A spreading crown would stand itself up again: felled, it stays down.
        if (w === F) { const v = applied(M, axis), high = atan2(v[1], dot(v, F)); tip = high - clamp(high - tip, -0.35, 0.35) }
        if (abs(tip) < 1e-4) continue
        M = after(matrixOf(cross(w, [0, 1, 0]), -clamp(tip, -0.9, 0.9)), M)
      }
      // Its limbs carry it; twigs and leaves under them give way, up to a point.
      const lowest = [feel, all].map(L => { let v = Infinity, w = -Infinity; for (const i of L) { const y = applied(M, [P[i * 3] - butt[0], P[i * 3 + 1] - butt[1], P[i * 3 + 2] - butt[2]])[1]; v = min(v, y); w = max(w, y) } return [v, w] }), low = min(lowest[0][0], lowest[1][0] + (lowest[1][1] - lowest[1][0]) * 0.18)
      const R = cut?.radius ?? big * 0.02, S = foot || R, off = dot([butt[0] - o.mid[0], 0, butt[2] - o.mid[1]], G), at = feel.filter((_, q) => q % step === 0).map(i => applied(M, [P[i * 3] - butt[0], P[i * 3 + 1] - butt[1], P[i * 3 + 2] - butt[2]]))
      // Beside the stump when that stays, its new end a little in front, and as far aside as its branches need. Else where it stood.
      let spot = [butt[0], 0, butt[2]]
      if (both) { const ahead = -S * 1.2; let least = -R; for (const v of at) if (v[1] - low < o.height * 1.05 && abs(dot(v, F) + ahead) < S * 1.1) least = min(least, dot(v, G)); const aside = order.length > 1 ? S * 1.1 + R * 1.6 + wide * 0.5 + off : S * 1.08 + big * 0.01 - least; spot = [0, 1, 2].map(e => (e === 1 ? 0 : o.mid[e ? 1 : 0]) + F[e] * ahead + G[e] * aside) }
      t = [spot[0], -low, spot[2]]; const back = applied(M, butt); t = t.map((v, e) => v - back[e])
    }
    out.push({ M, t, matrix: [...M[0], 0, ...M[1], 0, ...M[2], 0, ...t, 1], fall: F, from: [...butt], centre: applied(M, butt).map((v, e) => v + t[e]) })
  })
  b.bodyOf = bodyOf; b.laid = o.lay
  if (!o.lay) return out
  for (let i = 0; i < b.n; i++) {
    const k = bodyOf[i]; if (k < 0) continue; const { M, t } = out[k], p = applied(M, [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]), n = applied(M, [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]); for (let e = 0; e < 3; e++) { P[i * 3 + e] = p[e] + t[e]; N[i * 3 + e] = n[e] }
    // Leaves underneath are pressed flat.
    if (!free && P[i * 3 + 1] < 0) P[i * 3 + 1] = d.max[1] * 0.007 * (1 - Math.exp(P[i * 3 + 1] / big * 12))
  }
  for (const c of cuts) if (c.side === 'top' && c.body >= 0) { const { M, t } = out[c.body]; c.centre = applied(M, c.centre).map((v, e) => v + t[e]); c.normal = applied(M, c.normal) }
  return out
}

/**
 * fallMatrix(body, t) -> 16 numbers, column-major: how a felled top (saw.bodies[i]) moves from where it grew (t 0) to where it lies
 * (t 1). It hinges on its cut end, slowly at first and fastest at the end, as a tree falls. For meshes made with lay: false.
 */
export function fallMatrix({ matrix: m, from }, t) {
  const f = clamp(t) ** 2.4, tr = clamp((m[0] + m[5] + m[10] - 1) / 2, -1, 1), a = Math.acos(tr); let k = [m[6] - m[9], m[8] - m[2], m[1] - m[4]]
  if (hypot(...k) < 1e-6) k = a < 1 ? [0, 1, 0] : [sqrt(max(0, (m[0] + 1) / 2)), sqrt(max(0, (m[5] + 1) / 2)), sqrt(max(0, (m[10] + 1) / 2))]
  const M = matrixOf(norm(k), a * f), end = [0, 1, 2].map(i => m[i] * from[0] + m[4 + i] * from[1] + m[8 + i] * from[2] + m[12 + i]), g = smooth(0, 1, clamp(t)), c = applied(M, from), at = from.map((v, i) => mix(v, end[i], i === 1 ? f : g) - c[i])
  return [...M[0], 0, ...M[1], 0, ...M[2], 0, ...at, 1]
}

// ------------------------------------------------------------ regrowth

const octant = (x, y, z) => { const l = abs(x) + abs(y) + abs(z) || 1; let u = x / l, v = z / l; if (y < 0) { const a = u; u = (1 - abs(v)) * (a < 0 ? -1 : 1); v = (1 - abs(a)) * (v < 0 ? -1 : 1) } return max(1, round((u * 0.5 + 0.5) * 127) * 256 + round((v * 0.5 + 0.5) * 255)) }
const axisOf = code => { code = abs(code); const u = floor(code / 256) / 127 * 2 - 1, v = code % 256 / 255 * 2 - 1, y = 1 - abs(u) - abs(v); return y < 0 ? norm([(1 - abs(v)) * (u < 0 ? -1 : 1), y, (1 - abs(u)) * (v < 0 ? -1 : 1)]) : norm([u, y, v]) }
const short = v => max(-32767, min(32767, round(v)))

/** Young shoots from just under the rim, every species in its own way: fiddleheads, spears, fans or lanterns. */
function sprout(b, d, cuts, o, design, big) {
  const most = cuts.reduce((m, c) => max(m, c.radius), 0), r = new Rng(`regrow:${design.own}`), kind = r.pick(['fiddle', 'spear', 'fan', 'lantern']), grow = o.regrow, q = d.box / 32767, pal = design.pal
  for (const cut of cuts) {
    if (cut.radius < most * 0.35) continue
    const R = cut.radius, wall = wallNear(b, cut, R * 2), { o: mid, x, y, n } = cut.frame, count = round(mix(4, 13, grow) * (R > most * 0.7 ? 1 : 0.6)), like = cut.like, turn0 = r.range(0, TAU), rise = clamp(big * 0.075 / R, 0.8, 3)
    for (let i = 0; i < count; i++) {
      const a = turn0 + i * 2.39996 + r.range(-0.2, 0.2), out = [0, 1, 2].map(j => x[j] * cos(a) + y[j] * sin(a)), h = R * r.range(0.06, 0.34), from = [0, 1, 2].map(j => mid[j] - n[j] * h + out[j] * R * 2.2), hit = strike(b.a.position, wall, from, out.map(v => -v), R * 2.4); if (!hit) continue
      const base = [0, 1, 2].map(j => from[j] - out[j] * (hit[0] + R * 0.03)), len = R * rise * mix(0.35, 1.25, grow) * r.range(0.55, 1.15) * mix(1, 0.7, i / count), w = R * mix(0.05, 0.085, grow) * r.range(0.8, 1.2), steps = 12, path = [base]
      let dir = norm([0, 1, 2].map(j => out[j] * 0.95 + n[j] * 0.35)); const side = norm(cross(out, n)), lean = r.range(-0.25, 0.25), curl = kind === 'fiddle' ? r.range(5, 7) * mix(0.75, 1, grow) : 0
      for (let s = 1; s <= steps + (curl ? 14 : 0); s++) {
        const p = path[path.length - 1]
        if (s <= steps) { dir = norm([0, 1, 2].map(j => dir[j] + (j === 1 ? 0.3 : 0) + side[j] * lean * 0.12)); path.push(p.map((v, j) => v + dir[j] * len / steps)) }
        else { const u = (s - steps) / 14; dir = rotate(dir, side, curl / 14 * -1); path.push(p.map((v, j) => v + dir[j] * len * 0.085 * (1 - 0.8 * u))) }
      }
      // It is a part of its own, rooted on the bark: it sways by itself and follows the stump.
      const birth = clamp((((b.a.rise[like * 4 + 3] & 0xffff) >> 5) & 127) / 127 + 0.05, 0, 0.95), flex = b.a.bind[like * 4] / 65535, stem = b.a.root[like * 4 + 3] < 0
      const born = (p, nn, along, look) => {
        const j = b.look(b.put(b.move(b.copy(like), like), p, nn), look), k = j * 4, A = b.a
        for (let e = 0; e < 3; e++) { A.root[k + e] = short(base[e] / q); A.ride[k + e] = stem ? short(base[e] / q - b.a.root[like * 4 + e]) : 0; A.rise[k + e] = 0 }
        A.root[k + 3] = octant(...out.map((v, e) => v + n[e])); A.ride[k + 3] = stem ? round(birth * 127) * 256 + round(clamp(flex) * 254) + 1 : 0; A.rise[k + 3] = round(birth * 127) << 5 | 1
        A.skin[k + 3] = clamp(along) * 255; A.bind[k + 2] = clamp(len * 0.09 / d.reach) * 65535; A.bind[k + 3] = (i * 0.618 % 1) * 65535; return j
      }
      const S = 7, rows = [], m = path.length
      const wide = t => kind === 'spear' ? w * (0.75 + 1.5 * sin(PI * clamp((t - 0.25) / 0.75) ** 0.8) * 1) * (t > 0.98 ? 0.05 : 1) : kind === 'fiddle' ? w * mix(1.25, 0.55, t) : w * mix(1.1, 0.5, t)
      for (let s = 0; s < m; s++) { const t = s / (m - 1), g = norm(path[min(m - 1, s + 1)].map((v, j) => v - path[max(0, s - 1)][j])), u = norm(cross(g, abs(dot(g, side)) > 0.9 ? out : side)), v = cross(g, u), rr = wide(t), c = pal.leafAt(0.15 + 0.7 * t), row = []; for (let e = 0; e < S; e++) { const p = e / S * TAU, nn = [0, 1, 2].map(j => u[j] * cos(p) + v[j] * sin(p)), stripe = 0.5 + 0.5 * cos(p * (kind === 'spear' ? 3 : 1)); row.push(born(path[s].map((v, j) => v + nn[j] * rr), nn, t, { ink: c.map(v => v * (0.7 + 0.4 * stripe)), ao: 0.55 + 0.45 * smooth(0, 0.2, t), glow: design.light, amount: (kind === 'fiddle' ? 0.55 * smooth(0.55, 1, t) : 0.5 * smooth(0.6, 1, t)) * (0.4 + 0.6 * stripe) + 0.35 * smooth(0.12, 0, t), soft: 0.75, gloss: 0.6, pearl: 0 })) } rows.push(row) }
      const list = b.lists[0]; for (let s = 0; s + 1 < m; s++) for (let e = 0; e < S; e++) { const f = (e + 1) % S; list.push(rows[s][e], rows[s][f], rows[s + 1][f], rows[s][e], rows[s + 1][f], rows[s + 1][e]) }
      { const e = born(path[m - 1], norm(path[m - 1].map((v, j) => v - path[m - 2][j])), 1, { ink: pal.leafAt(0.9), glow: design.light, amount: 0.7, soft: 0.8, gloss: 0.7 }); for (let s = 0; s < S; s++) list.push(rows[m - 1][s], rows[m - 1][(s + 1) % S], e) }
      const tip = path[m - 1], g = norm(tip.map((v, j) => v - path[m - 2][j]))
      if (kind === 'fan') for (const [k, spread] of [[-1, 0.9], [0, 0], [1, 0.9]]) {
        // Blades from the tip, with a bright rib.
        const ax = norm([0, 1, 2].map(j => g[j] * (k ? 0.6 : 1) + side[j] * k * spread + out[j] * 0.35)), wx = norm(cross(ax, out)), L = len * mix(0.3, 0.6, grow) * (k ? 0.8 : 1), B = 7, ids = []; for (let s = 0; s <= B; s++) { const t = s / B, hw = L * 0.24 * sin(PI * t ** 0.75) + 1e-6, droop = -0.35 * t * t * L, row = []; for (const e of [-1, -0.5, 0, 0.5, 1]) { const p = [0, 1, 2].map(j => tip[j] + ax[j] * L * t + wx[j] * hw * e + (j === 1 ? droop : 0) + out[j] * abs(e) * hw * 0.35), nn = norm([0, 1, 2].map(j => out[j] - wx[j] * e * 0.4 + n[j] * 0.4)); row.push(born(p, nn, 1, { ink: pal.leafAt(0.35 + 0.6 * t).map(v => v * (e ? 1 : 1.2)), glow: design.light, amount: e ? 0.12 * t : 0.6, soft: 0.85, gloss: 0.5, pearl: 0.1 })) } ids.push(row) }
        for (let s = 0; s < B; s++) for (let e = 0; e < 4; e++) b.lists[1].push(ids[s][e], ids[s][e + 1], ids[s + 1][e + 1], ids[s][e], ids[s + 1][e + 1], ids[s + 1][e])
      }
      if (kind === 'lantern') { const Q = 9, T = 7, rr = w * mix(1.6, 2.6, grow), ids = []; for (let s = 0; s <= T; s++) { const t = s / T, rad = rr * sin(PI * (0.06 + 0.94 * t)) * (1 - 0.25 * t), hh = rr * 2.1 * t, row = []; for (let e = 0; e < Q; e++) { const p = e / Q * TAU, nn = norm([0, 1, 2].map(j => side[j] * cos(p) + cross(g, side)[j] * sin(p) + g[j] * (t - 0.4))); row.push(born([0, 1, 2].map(j => tip[j] + g[j] * (hh - rr * 0.2) + (side[j] * cos(p) + cross(g, side)[j] * sin(p)) * rad * (1 + 0.12 * cos(p * 3))), nn, 1, { ink: design.light2.map(v => v * mix(0.45, 0.95, t)), glow: design.light2, amount: 0.25 + 0.6 * t, soft: 0.95, gloss: 0.9, pearl: 0.2 })) } ids.push(row) } for (let s = 0; s < T; s++) for (let e = 0; e < Q; e++) { const f = (e + 1) % Q; list.push(ids[s][e], ids[s + 1][f], ids[s][f], ids[s][e], ids[s + 1][e], ids[s + 1][f]) } }
    }
  }
}

// ------------------------------------------------------------ back to mesh data

const SQ = Float64Array.from({ length: 256 }, (_, i) => (i / 255) ** 2)
function lampOf(d) { const p = [0, 0, 0], c = [0, 0, 0]; let w = 0; for (let i = 0; i < d.count; i += 3) { const a = d.glow[i * 4 + 3] / 255; if (!a) continue; w += a; for (let k = 0; k < 3; k++) { p[k] += a * d.position[i * 3 + k]; c[k] += a * SQ[d.glow[i * 4 + k]] } } return w ? { p: p.map(x => x / w), color: c.map(x => x / w), power: min(1, w * 3 / d.count * 4), spread: d.height } : null }

/** Packs the bench: only vertices in use, pivots in the new box, height, light and skeleton of what is left. */
function finish(b, d, saw, { laid = [], keepTop = true, keepStump = true } = {}) {
  const A = b.a, to = new Int32Array(b.n).fill(-1), lists = b.lists, bodyOf = b.bodyOf ?? new Int32Array(0), moved = b.laid ? laid : [], q0 = d.box / 32767; let n = 0
  for (const L of lists) for (const i of L) to[i] = 0; for (let i = 0; i < b.n; i++) if (to[i] === 0) to[i] = n++
  const out = {}, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const [k, w] of LISTS) { const s = A[k]; if (!s) { out[k] = d[k] ?? null; continue } const t = out[k] = new s.constructor(n * w); for (let i = 0; i < b.n; i++) if (to[i] >= 0) for (let c = 0; c < w; c++) t[to[i] * w + c] = s[i * w + c] }
  for (let i = 0; i < n * 3; i++) { const v = out.position[i], a = i % 3; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v } if (!n) lo.fill(0), hi.fill(0)
  const height = max(hi[1], 0.01), reach = height * 0.5, box = max(d.box, max(hi[0], -lo[0], hi[1], -lo[1], hi[2], -lo[2]) * 1.02), k = d.box / box, sway = d.reach / reach
  for (let i = 0; i < b.n; i++) {
    const j = to[i] * 4; if (j < 0) continue; const m = moved[bodyOf[i] ?? -1], { bind, root, ride, rise, hyper } = out, fall = roleOf(out, to[i]) === ROLE.FALL
    if (!fall) bind[j + 2] = min(65535, round(bind[j + 2] * sway))
    if (m && saw.lay !== false) {
      const r = applied(m.M, [root[j] * q0, root[j + 1] * q0, root[j + 2] * q0]), s = applied(m.M, [ride[j], ride[j + 1], ride[j + 2]]), t = applied(m.M, [rise[j], rise[j + 1], rise[j + 2]]), a = octant(...applied(m.M, axisOf(root[j + 3]))); for (let c = 0; c < 3; c++) { root[j + c] = short((r[c] + m.t[c]) / box * 32767); ride[j + c] = short(s[c] * k); rise[j + c] = short(t[c] * k) } root[j + 3] = root[j + 3] > 0 ? a : -a
      if (hyper && hyper[j + 3] & 3) { const h = applied(m.M, [hyper[j], hyper[j + 1], hyper[j + 2]]); for (let c = 0; c < 3; c++) hyper[j + c] = short(h[c] * k) }
      // Lying down it hardly sways, so what rides it must not either.
      if (m.fall) { bind[j] = round(bind[j] * 0.2); const w = ride[j + 3]; if (w > 0) { const g = w - 1; ride[j + 3] = floor(g / 256) * 256 + round((g % 256) * 0.2) + 1 } }
    } else if (k !== 1) for (let c = 0; c < 3; c++) { root[j + c] = short(root[j + c] * k); ride[j + c] = short(ride[j + c] * k); rise[j + c] = short(rise[j + c] * k); if (hyper) hyper[j + c] = short(hyper[j + c] * k) }
    if (hyper && k !== 1 && hyper[j + 3] & 3) hyper[j + 3] = round((hyper[j + 3] >> 2) * k) * 4 + (hyper[j + 3] & 3)
  }
  const index = new Uint32Array(lists[0].length + lists[1].length + lists[2].length); let at = 0; for (const L of lists) for (const i of L) index[at++] = to[i]
  const lenses = d.lenses?.filter(h => to[h.host] >= 0).map(h => { const m = moved[bodyOf[h.host] ?? -1], o = { ...h, host: to[h.host] }; if (!m) return o; const go = p => applied(m.M, p).map((v, i) => v + m.t[i]); o.p = go(h.p); if (h.axis) o.axis = applied(m.M, h.axis); if (h.pivot) o.pivot = [...go(h.pivot), ...h.pivot.slice(3)]; if (h.pivAxis) o.pivAxis = applied(m.M, h.pivAxis); for (const c of ['ride', 'rise']) if (h[c]) o[c] = [...applied(m.M, h[c]), ...h[c].slice(3)]; return o })
  const e = { ...d, ...out, count: n, index, solidCount: lists[0].length, thinCount: lists[1].length, glassCount: lists[2].length, min: lo, max: hi, height, reach, box, triangles: index.length / 3, ...(lenses ? { lenses } : {}) }
  if (d.body) e.body = { ...d.body, c: [0, 1, 2].map(i => (lo[i] + hi[i]) / 2), r: max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }
  if ('lamp' in d) e.lamp = lampOf(e)
  if (saw) { e.saw = { height: saw.height, angle: saw.angle, turn: saw.turn, keep: saw.keep, cuts: saw.cuts, bodies: laid.map(({ matrix, fall, from, centre }) => ({ matrix, fall, from, centre })) }; if (d.skeleton) e.skeleton = sawLimbs(b, d, laid, keepStump, keepTop, saw.lay !== false) }
  return e
}

/** The recorded limbs, cut like the mesh, so bones and collision capsules follow. */
function sawLimbs(b, d, laid, keepStump, keepTop, lay) {
  const P = d.position, big = max(d.max[1], d.max[0] - d.min[0], d.max[2] - d.min[2]), cell = big * 0.04, grid = new Map(), key = (x, y, z) => (x * 4099 + y) * 4099 + z, out = [], side = b.side
  for (let i = 0; i < d.count; i++) { const s = side(i); if (s === null) continue; const k = key(floor(P[i * 3] / cell), floor(P[i * 3 + 1] / cell), floor(P[i * 3 + 2] / cell)), l = grid.get(k); l ? l.push(i) : grid.set(k, [i]) }
  // Which vertex a point of the skeleton goes with, or -1.
  const near = p => { let at = -1, best = Infinity; const c = p.map(v => floor(v / cell)); for (let g = 0; g < 4 && at < 0; g++) for (let x = -g; x <= g; x++) for (let y = -g; y <= g; y++) for (let z = -g; z <= g; z++) { const l = grid.get(key(c[0] + x, c[1] + y, c[2] + z)); if (l) for (const i of l) { const e = (P[i * 3] - p[0]) ** 2 + (P[i * 3 + 1] - p[1]) ** 2 + (P[i * 3 + 2] - p[2]) ** 2; if (e < best) { best = e; at = i } } } return at }
  for (const l of d.skeleton) {
    const m = l.r.length, nodes = Array.from({ length: m }, (_, i) => { const p = [l.p[i * 3], l.p[i * 3 + 1], l.p[i * 3 + 2]], v = near(p); return { p, r: l.r[i], f: l.f[i], ph: l.ph[i], up: v < 0 ? b.level(p) > 0 : !side(v), body: v < 0 ? 0 : max(0, b.bodyOf?.[v] ?? 0) } }), runs = []
    // Where it crosses, both ends meet on the plane.
    nodes.forEach((q, i) => { const w = nodes[i - 1]; if (w && w.up === q.up) { runs[runs.length - 1].push(q); return } if (w) { const a = b.level(w.p), c = b.level(q.p), t = a * c < 0 ? a / (a - c) : 0.5, x = { p: w.p.map((v, j) => mix(v, q.p[j], t)), r: mix(w.r, q.r, t), f: mix(w.f, q.f, t), ph: w.ph }; runs[runs.length - 1].push({ ...x, up: w.up, body: w.body }); runs.push([{ ...x, up: q.up, body: q.body }, q]) } else runs.push([q]) })
    for (const run of runs) {
      const up = run[0].up; if (run.length < 2 || !(up ? keepTop : keepStump)) continue
      const M = up && lay ? laid[run[run.length - 1].body] : null, p = new Float32Array(run.length * 3); run.forEach((q, i) => p.set(M ? applied(M.M, q.p).map((v, j) => v + M.t[j]) : q.p, i * 3)); let length = 0; for (let i = 1; i < run.length; i++) length += gap([p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], [p[i * 3 - 3], p[i * 3 - 2], p[i * 3 - 1]]); if (length < big * 0.004) continue
      out.push({ ...l, p, r: Float32Array.from(run, q => q.r), f: Float32Array.from(run, q => M ? q.f * 0.2 : q.f), ph: Float32Array.from(run, q => q.ph), length, r0: run[0].r })
    }
  }
  return out.length ? out : null
}

// ------------------------------------------------------------ leaves by height

const bigOf = d => max(d.max[1], d.max[0] - d.min[0], d.max[2] - d.min[2])
/**
 * trimLeaves(meshData, { from, to }) -> mesh data without the leaves, flowers, fruit, spores and cover that are rooted below `from` or
 * above `to` metres; share: true reads both as shares of the height, 0..1. Stems and roots stay, and so does what carries them. The
 * edge varies a little from one leaf to the next, so it does not look trimmed (soft: 0..1, 0.35).
 */
export function trimLeaves(d, { from = -Infinity, to = Infinity, share = false, soft = 0.35 } = {}) {
  const H = d.max[1], a = share ? from * H : from, c = share ? to * H : to; if (!d.rise || !(a > 0) && !(c < H)) return d
  const map = survey(d), { all, of } = map, big = bigOf(d), P = d.position, held = new Uint8Array(all.length); touches(d, map, big)
  // What bears a stem, or bears something larger than itself, is not a leaf.
  for (const p of all) { const h = p.links.find(l => l[3] === undefined && all[l[0]].size > p.size * 0.7) ?? p.links[0]; p.on = h ? h[0] : -1 }
  const loose = p => p.role !== ROLE.STEM && p.role !== ROLE.ROOT && p.role !== ROLE.TUBER || p.part && p.size < big * 0.12
  for (const p of all) if (!loose(p) && p.on >= 0 && P[p.foot * 3 + 1] > H * 0.015) for (let o = p.on, k = 0; o >= 0 && k < 40 && !held[o]; o = all[o].on, k++) held[o] = 1
  const gone = new Uint8Array(all.length), out = p => { const y = p.role === ROLE.FALL ? d.root[p.foot * 4 + 1] / 32767 * d.box : (p.root ?? [0, P[p.foot * 3 + 1]])[1], j = soft * H * 0.05 * (((Math.imul(p.id + 7, 2654435761) >>> 0) / 2 ** 32) * 2 - 1); return y < a + j || y > c + j }
  for (const p of all) if (loose(p) && !held[p.id] && out(p)) gone[p.id] = 1
  // Whatever sat on something that has gone goes too.
  for (let k = 0; k < 6; k++) for (const p of all) if (!gone[p.id] && p.on >= 0 && gone[p.on] && loose(p) && !held[p.id]) gone[p.id] = 1
  if (!gone.includes(1) || !gone.includes(0)) return d
  const b = new Bench(d); for (let k = 0; k < d.index.length; k += 3) if (!gone[of[d.index[k]]]) b.lists[k < d.solidCount ? 0 : k < d.solidCount + d.thinCount ? 1 : 2].push(d.index[k], d.index[k + 1], d.index[k + 2])
  // A plant keeps its own height and swing.
  const e = finish(b, d, null); if (e.height < d.height) { const s = e.reach / d.reach; for (let i = 0; i < e.count; i++) if (roleOf(e, i) !== ROLE.FALL) e.bind[i * 4 + 2] = round(e.bind[i * 4 + 2] * s); e.height = d.height; e.reach = d.reach } e.made = { ...d.made, leaves: { from, to, share, soft } }; return e
}

// ------------------------------------------------------------ broken branches

/** splinter(meshData, breaks): alien wood on the ends of snapped branches. breaks: the middle vertex of each seal (grow() knows them). */
export function splinter(d, breaks, { detail = 1 } = {}) {
  const I = d.index, P = d.position, seal = new Map(breaks.map(i => [i, []])); if (!breaks.length) return d
  const b = new Bench(d), design = anatomy(d.genome), big = bigOf(d), ends = []; let made = 0
  for (let k = 0; k < I.length; k += 3) { const v = [I[k], I[k + 1], I[k + 2]], e = v.findIndex(i => seal.has(i)); if (e >= 0 && k < d.solidCount) seal.get(v[e]).push([v[(e + 1) % 3], v[(e + 2) % 3]]); else b.lists[k < d.solidCount ? 0 : k < d.solidCount + d.thinCount ? 1 : 2].push(...v) }
  for (const [hub, edges] of seal) {
    if (edges.length < 3) { for (const [a, c] of edges) b.lists[0].push(hub, a, c); continue }
    const next = new Map(edges), ring = []; let a = edges[0][0]; while (a !== undefined && ring.length <= edges.length) { ring.push(a); a = next.get(a); if (a === ring[0]) break }
    const o = [0, 1, 2].map(j => ring.reduce((s, i) => s + P[i * 3 + j], 0) / ring.length); let n = [0, 0, 0]; ring.forEach((i, k) => { const q = ring[(k + 1) % ring.length], c = cross([0, 1, 2].map(j => P[i * 3 + j] - o[j]), [0, 1, 2].map(j => P[q * 3 + j] - o[j])); n = n.map((v, j) => v + c[j]) })
    if (hypot(...n) < 1e-14 || ring.length !== edges.length) { for (const [x, y] of edges) b.lists[0].push(hub, x, y); continue }
    n = norm(n); const x = norm(cross(abs(n[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1], n)), y = cross(n, x), L = ring.map(i => { const v = [0, 1, 2].map(j => P[i * 3 + j] - o[j]); return [dot(v, x), dot(v, y), dot(v, n)] }), A = abs(areaOf(L)), R = sqrt(A / PI); if (!(R > 0)) { for (const [q, r] of edges) b.lists[0].push(hub, q, r); continue }
    const bark = [0, 1, 2].map(j => ring.reduce((s, i) => s + (d.ink[i * 4 + j] / 255) ** 2, 0) / ring.length * 0.8), f = faceOf(L.map(p => [p[0], p[1]]), L.map(p => p[2]), A, clamp(R / big * 1400, 5, 30) * detail ** 0.5, design, { torn: 1.5, bark, deepest: 0.35 }), at = lay(b, f, { o, x, y, n }, 1, ring[0], b.lists[0], false); ring.forEach((i, k) => b.move(at + f.rim + k, i)); ends.push({ centre: o, normal: n, radius: R }); made++
  }
  if (!made) return d
  const e = finish(b, d, null), s = e.reach / d.reach; for (let i = 0; i < e.count; i++) if (roleOf(e, i) !== ROLE.FALL) e.bind[i * 4 + 2] = min(65535, round(e.bind[i * 4 + 2] * s)); e.height = d.height; e.reach = d.reach; e.breaks = ends; e.made = { ...d.made, splinters: true }; return e
}
