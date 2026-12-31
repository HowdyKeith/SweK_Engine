// A triangle budget: the same plant with fewer triangles, for games. Works on finished mesh data, so it fits every family and
// every hybrid. No three.js and no textures: colour, glow, skin and all the motion attributes stay per vertex. Every vertex
// that is left keeps its own motion and takes the mean colour and light of the surface it now stands for, so a light plant sways,
// breathes, grows, closes and glows like the full one.
//
//   1. look     the plant is seen from all round at game size, to learn which small parts (leaves, needles, beads, petals) show
//   2. thin     small parts nobody sees go. If that is not enough, the rest thin out evenly, the finest first, and those that
//               stay are drawn larger from the same foot, so the crown keeps its area and its outline (as trees in games do)
//   3. fold     edges are folded up where it shows least, over the whole plant at once: flat, small and hidden places first.
//               Points only ever move onto other points of the same surface, so closed shapes stay closed. If too much would show,
//               step 2 comes round again
//   4. settle   what sits on a surface that has become simpler moves back onto it, and leaves that lost area to a simpler
//               outline are drawn a little larger again
import { ROLE } from '../motion.js'

/** How far a plant leans at the top, as a share of its height: what a fold may cost in motion (see folding below). */
const LEAN = 0.15
/** A small part reaches at most this share of the plant's height from its foot; larger ones are bodies and are only simplified. */
const SMALL = 0.11

const root = (up, i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i] } return i }
const mixed = n => { n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); n = Math.imul(n ^ n >>> 12, 0x297a2d39); return ((n ^ n >>> 15) >>> 0) / 2 ** 32 }

/** Order of the numbers in `cost`, cheapest first, by the leading bits of the float: near enough, and much faster than a sort. */
function cheapest(cost, n) {
  const bits = new Uint32Array(cost.buffer, 0, n), at = new Uint32Array(4097), order = new Uint32Array(n)
  for (let i = 0; i < n; i++) at[(bits[i] >>> 19) + 1]++
  for (let b = 0; b < 4096; b++) at[b + 1] += at[b]
  for (let i = 0; i < n; i++) order[at[bits[i] >>> 19]++] = i
  return order
}

/** Triangles with surface, and which vertices are one point of one surface although they were written twice (seams, poles, flat faces). */
export function weld(d) {
  const { position: P, index: I, root: R } = d, n = d.count, q = 4194304 / d.box, T = 1 << Math.ceil(Math.log2(Math.max(16, n * 2))), slot = new Int32Array(T).fill(-1), at = new Int32Array(n)
  for (let i = 0; i < n; i++) {
    const x = Math.round(P[i * 3] * q), y = Math.round(P[i * 3 + 1] * q), z = Math.round(P[i * 3 + 2] * q)
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)); h = (h ^ h >>> 15) & T - 1
    for (;;) { const o = slot[h]; if (o < 0) { slot[h] = i; at[i] = i; break } if (Math.round(P[o * 3] * q) === x && Math.round(P[o * 3 + 1] * q) === y && Math.round(P[o * 3 + 2] * q) === z) { at[i] = o; break } h = h + 1 & T - 1 }
  }
  const tri = new Uint32Array(I.length), list = new Uint8Array(I.length / 3); let t = 0
  for (let k = 0; k < I.length; k += 3) { const a = I[k], b = I[k + 1], c = I[k + 2]; if (at[a] === at[b] || at[b] === at[c] || at[a] === at[c]) continue; tri[t * 3] = a; tri[t * 3 + 1] = b; tri[t * 3 + 2] = c; list[t++] = k < d.solidCount ? 0 : k < d.solidCount + d.thinCount ? 1 : 2 }
  // Edges only one triangle uses. Two of them in the same place, running opposite ways, are one edge of a surface cut in two.
  const up = new Int32Array(n).map((_, i) => i), from = new Uint32Array(n + 1); for (let k = 0; k < t * 3; k++) from[tri[k] + 1]++
  for (let i = 0; i < n; i++) from[i + 1] += from[i]
  const fill = from.slice(0, n), out = new Uint32Array(t * 3); for (let k = 0; k < t * 3; k++) out[fill[tri[k]]++] = tri[k % 3 === 2 ? k - 2 : k + 1]
  const open = new Map(), same = (a, b) => R[a * 4] === R[b * 4] && R[a * 4 + 1] === R[b * 4 + 1] && R[a * 4 + 2] === R[b * 4 + 2]
  for (let k = 0; k < t * 3; k++) {
    const a = tri[k], b = tri[k % 3 === 2 ? k - 2 : k + 1]; let twin = false; for (let e = from[b]; e < from[b + 1]; e++) if (out[e] === a) { twin = true; break }
    if (twin) continue
    const other = open.get(at[b] * n + at[a]); if (other !== undefined && same(a, other[1]) && same(b, other[0])) { up[root(up, a)] = root(up, other[1]); up[root(up, b)] = root(up, other[0]) } else open.set(at[a] * n + at[b], [a, b])
  }
  const point = new Int32Array(n); for (let i = 0; i < n; i++) point[i] = root(up, i) // went: the point each has been folded onto
  // Where surfaces that are not joined touch (petals at their base, plates edge to edge), their rims stay put, or a gap would open.
  const shared = new Uint8Array(n), fixed = new Uint8Array(n), first = new Int32Array(n).fill(-1); for (let k = 0; k < t * 3; k++) { const v = tri[k], a = at[v]; if (first[a] < 0) first[a] = point[v]; else if (first[a] !== point[v]) shared[a] = 1 }
  for (let i = 0; i < n; i++) if (shared[at[i]]) fixed[point[i]] = 1
  return { tri: tri.slice(0, t * 3), list: list.slice(0, t), point, fixed, went: point.slice() }
}

/** Joined surfaces: of[point] is its piece. Pieces with their box, area, foot (where they grow from) and kind. */
export function piecesOf(d, w) {
  const { position: P, root: R, skin: S, bind: B, rise } = d, { tri, list, point } = w, n = d.count, up = Int32Array.from(point), q = d.box / 32767
  for (let k = 0; k < tri.length; k += 3) { const a = root(up, point[tri[k]]); for (const j of [k + 1, k + 2]) { const b = root(up, point[tri[j]]); if (a !== b) up[b] = a } }
  const of = new Int32Array(n).fill(-1), all = [], id = new Int32Array(n).fill(-1)
  for (let k = 0; k < tri.length; k++) {
    const v = tri[k], r = root(up, point[v]); let c = id[r]
    if (c < 0) { c = id[r] = all.length; all.push({ id: c, first: v, list: list[k / 3 | 0], role: ((rise[v * 4 + 3] & 0xffff) >> 2) & 7, part: R[v * 4 + 3] > 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], tris: 0, area: 0, foot: v, low: 1e9, on: -1, four: false }) }
    const p = all[c]; if (k % 3 === 0) p.tris++; if (of[v] === c) continue; of[v] = c
    for (let a = 0; a < 3; a++) { const x = P[v * 3 + a]; if (x < p.lo[a]) p.lo[a] = x; if (x > p.hi[a]) p.hi[a] = x }
    // The foot is the point nearest the pivot, or for a stem the point that sways least.
    const m = p.part ? Math.hypot(P[v * 3] - R[v * 4] * q, P[v * 3 + 1] - R[v * 4 + 1] * q, P[v * 3 + 2] - R[v * 4 + 2] * q) + S[v * 4 + 3] * 1e-6 : B[v * 4] + S[v * 4 + 3] * 1e-3
    if (m < p.low) { p.low = m; p.foot = v }
    if (d.hyper && d.hyper[v * 4 + 3]) p.four = true
  }
  for (const p of all) { p.size = Math.hypot(p.hi[0] - p.lo[0], p.hi[1] - p.lo[1], p.hi[2] - p.lo[2]) / 2; p.at = [P[p.foot * 3], P[p.foot * 3 + 1], P[p.foot * 3 + 2]]; if (p.part) { const r = [0, 1, 2].map(a => R[p.foot * 4 + a] * q); if (p.low < p.size * 0.5) p.at = r } }
  return { of, all }
}

/** Which other piece each piece sits on, and at which of its points: the owner of the nearest point to its foot, clearly larger ones first. */
export function hosts(d, of, all, reach) {
  const P = d.position, cell = reach / 2, grid = new Map(), key = (x, y, z) => (x * 4099 + y) * 4099 + z
  for (let i = 0; i < d.count; i++) { if (of[i] < 0) continue; const k = key(Math.floor(P[i * 3] / cell), Math.floor(P[i * 3 + 1] / cell), Math.floor(P[i * 3 + 2] / cell)); const l = grid.get(k); l ? l.push(i) : grid.set(k, [i]) }
  for (const p of all) {
    const [x, y, z] = p.at, cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell); let best = reach * reach
    // Nearest cells first, and no further once something is found: crowded crowns hold thousands of points a cell.
    for (let ring = 0; ring <= 2; ring++) {
      if (ring && best <= ((ring - 1) * cell) ** 2) break
      for (let a = -ring; a <= ring; a++) for (let b = -ring; b <= ring; b++) for (let c = -ring; c <= ring; c++) {
        if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) !== ring) continue
        const l = grid.get(key(cx + a, cy + b, cz + c)); if (!l) continue
        for (const i of l) { if (of[i] === p.id) continue; const e = (P[i * 3] - x) ** 2 + (P[i * 3 + 1] - y) ** 2 + (P[i * 3 + 2] - z) ** 2, o = all[of[i]]; if (e >= best) continue; const f = o.size > p.size * 1.5 ? e : e * 9; if (f < best && (o.size > p.size || o.size === p.size && o.id < p.id)) { best = f; p.on = o.id; p.grip = i } }
      }
    }
  }
}

/** Where the plant is looked at from, as [yaw, pitch], and how many points across. */
const VIEWS = [...Array.from({ length: 8 }, (_, i) => [i / 8 * Math.PI * 2 + 0.2, 0.12]), ...Array.from({ length: 3 }, (_, i) => [i / 3 * Math.PI * 2, 0.75])], PIXELS = 190
/** Looks at the plant from all round and counts how often each piece is the one in front, as its `seen`. */
export function look(d, w, of, all, px = PIXELS) {
  const P = d.position, n = d.count, { tri, list } = w, seen = new Float64Array(all.length), mid = [0, 1, 2].map(a => (d.min[a] + d.max[a]) / 2), R = Math.hypot(...[0, 1, 2].map(a => d.max[a] - d.min[a])) / 2 || 1, V = new Float32Array(n * 3), Z = new Float32Array(px * px), W = new Int32Array(px * px), k = px / 2 / R
  for (const [yaw, pitch] of VIEWS) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
    for (let i = 0; i < n; i++) { const x = P[i * 3] - mid[0], y = P[i * 3 + 1] - mid[1], z = P[i * 3 + 2] - mid[2], f = x * sy + z * cy; V[i * 3] = (x * cy - z * sy) * k + px / 2; V[i * 3 + 1] = (y * cp - f * sp) * k + px / 2; V[i * 3 + 2] = (f * cp + y * sp) * k }
    Z.fill(-1e9); W.fill(-1)
    for (const glass of [false, true]) for (let t = 0; t < list.length; t++) {
      if (list[t] === 2 !== glass) continue
      const a = tri[t * 3] * 3, b = tri[t * 3 + 1] * 3, c = tri[t * 3 + 2] * 3, ax = V[a], ay = V[a + 1], bx = V[b], by = V[b + 1], ex = V[c], ey = V[c + 1]
      const x0 = Math.ceil(Math.min(ax, bx, ex)), x1 = Math.floor(Math.max(ax, bx, ex)); if (x0 > x1) continue
      const y0 = Math.ceil(Math.min(ay, by, ey)), y1 = Math.floor(Math.max(ay, by, ey)); if (y0 > y1) continue
      const area = (bx - ax) * (ey - ay) - (by - ay) * (ex - ax); if (area > -1e-9 && area < 1e-9) continue
      const s = 1 / area, p = of[tri[t * 3]]
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const u = ((bx - x) * (ey - y) - (by - y) * (ex - x)) * s; if (u < 0) continue; const v = ((ex - x) * (ay - y) - (ey - y) * (ax - x)) * s; if (v < 0 || u + v > 1) continue
        const z = V[a + 2] * u + V[b + 2] * v + V[c + 2] * (1 - u - v), j = y * px + x; if (z <= Z[j]) continue
        if (glass) seen[p]++; else { Z[j] = z; W[j] = p }
      }
    }
    for (let j = 0; j < W.length; j++) if (W[j] >= 0) seen[W[j]]++
  }
  for (const p of all) p.seen = seen[p.id]
}

/** Folds up edges, cheapest first, until `target` triangles are left or the next fold would show more than `limit` (a share of the
 *  plant's height). Changes w.tri and w.list. */
function fold(d, w, of, all, target, weight, limit) {
  const { position: P, bind: B, skin: S, normal: N } = d, n = d.count, H = d.height, { point, went } = w
  let { tri, list } = w, T = list.length
  // Colour and light of a point are the mean over the surface it stands for, so a leaf keeps its colour when only its rim is left.
  // C, G: as stored, for telling points apart. M: ink and light in linear terms and the surface, for the means.
  const C = Float32Array.from(d.ink, x => x / 255), G = new Float32Array(n * 4), M = new Float32Array(n * 9)
  for (let i = 0; i < n; i++) { const j = i * 4, m = i * 9, l = d.glow[j + 3] / 255; for (let k = 0; k < 3; k++) { M[m + k] = C[j + k] ** 2; G[j + k] = d.glow[j + k] / 255 * l; M[m + 4 + k] = (d.glow[j + k] / 255) ** 2 * l } M[m + 3] = C[j + 3]; M[m + 7] = l }
  const blend = (a, b) => { const x = a * 9, y = b * 9, j = b * 4, s = M[x + 8] + M[y + 8], f = s > 0 ? M[x + 8] / s : 0.5; for (let k = 0; k < 8; k++) M[y + k] += (M[x + k] - M[y + k]) * f; M[y + 8] = s; const l = M[y + 7]; for (let k = 0; k < 3; k++) { C[j + k] = Math.sqrt(M[y + k]); G[j + k] = Math.sqrt(M[y + 4 + k] * l) } C[j + 3] = M[y + 3] }
  // Every point carries the planes of the triangles round it (as a quadric), so the cost of moving it is how far it leaves them.
  const Q = new Float64Array(n * 11), add = (i, a, b, c, e, s) => { const q = i * 11; Q[q] += a * a * s; Q[q + 1] += b * b * s; Q[q + 2] += c * c * s; Q[q + 3] += a * b * s; Q[q + 4] += a * c * s; Q[q + 5] += b * c * s; Q[q + 6] += a * e * s; Q[q + 7] += b * e * s; Q[q + 8] += c * e * s; Q[q + 9] += e * e * s; Q[q + 10] += s }
  const next = new Int32Array(n), last = new Int32Array(n).fill(-1); for (let i = n - 1; i >= 0; i--) { const p = point[i]; next[i] = last[p] < 0 ? -1 : last[p]; last[p] = i } // the vertices of a point, as a chain
  const live = new Int32Array(all.length), start = new Uint32Array(n + 1), around = new Uint32Array(T * 3), after = new Int32Array(n).fill(-1), before = new Int32Array(n).fill(-1), kind = new Uint8Array(n) // kind 0 inside, 1 on a rim, 2 stays
  const link = () => { start.fill(0); for (let k = 0; k < T * 3; k++) start[point[tri[k]] + 1]++; for (let i = 0; i < n; i++) start[i + 1] += start[i]; const f = start.slice(0, n); for (let k = 0; k < T * 3; k++) around[f[point[tri[k]]]++] = k / 3 | 0 }
  link()
  const nx = (t, p) => { const a = point[tri[t * 3]], b = point[tri[t * 3 + 1]], c = point[tri[t * 3 + 2]]; return a === p ? b : b === p ? c : a }
  for (let t = 0; t < T; t++) {
    const p = [point[tri[t * 3]], point[tri[t * 3 + 1]], point[tri[t * 3 + 2]]], [a, b, c] = p; live[of[tri[t * 3]]]++
    const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2]
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (!(l > 1e-30)) continue; x /= l; y /= l; z /= l
    const e = -(x * P[a * 3] + y * P[a * 3 + 1] + z * P[a * 3 + 2]); for (const i of p) add(i, x, y, z, e, l); for (let k = 0; k < 3; k++) M[tri[t * 3 + k] * 9 + 8] += l
    for (let k = 0; k < 3; k++) {
      const i = p[k], j = p[(k + 1) % 3]; let same = 0, back = 0
      for (let s = start[j]; s < start[j + 1]; s++) if (nx(around[s], j) === i) back++
      for (let s = start[i]; s < start[i + 1]; s++) if (nx(around[s], i) === j) same++
      if (same > 1 || back > 1) { kind[i] = kind[j] = 2; continue }
      if (back) continue
      if (after[i] >= 0 || before[j] >= 0) { kind[i] = 2; kind[j] = 2 } // two rims meet in one point
      after[i] = j; before[j] = i; if (!kind[i]) kind[i] = 1; if (!kind[j]) kind[j] = 1
      // A rim holds its line: a plane through the edge, square to the leaf. A solid's rim is where it meets something, so it holds harder.
      const rx = P[j * 3] - P[i * 3], ry = P[j * 3 + 1] - P[i * 3 + 1], rz = P[j * 3 + 2] - P[i * 3 + 2], m = Math.hypot(rx, ry, rz) || 1, gx = (ry * z - rz * y) / m, gy = (rz * x - rx * z) / m, gz = (rx * y - ry * x) / m, h = -(gx * P[i * 3] + gy * P[i * 3 + 1] + gz * P[i * 3 + 2])
      const s = m * m * (list[t] ? 2 : 30); add(i, gx, gy, gz, h, s); add(j, gx, gy, gz, h, s)
    }
  }
  for (let i = 0; i < n; i++) if (kind[i] === 1 && w.fixed[i]) kind[i] = 2
  const reach = d.reach, costOf = (u, v) => {
    const q = u * 11, x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], s = Q[q + 10], e = s > 0 ? Math.abs(Q[q] * x * x + Q[q + 1] * y * y + Q[q + 2] * z * z + 2 * (Q[q + 3] * x * y + Q[q + 4] * x * z + Q[q + 5] * y * z + Q[q + 6] * x + Q[q + 7] * y + Q[q + 8] * z) + Q[q + 9]) / s : 0
    const l2 = (x - P[u * 3]) ** 2 + (y - P[u * 3 + 1]) ** 2 + (z - P[u * 3 + 2]) ** 2, i = u * 4, j = v * 4
    let c = 0; for (let k = 0; k < 3; k++) c += (C[i + k] - C[j + k]) ** 2 + (G[i + k] - G[j + k]) ** 2
    // Between two points motion runs straight, but a stem bends: folding a long stretch would pull it off what it carries.
    const f = (B[i] - B[j]) / 65535, a = (S[i + 3] - S[j + 3]) / 255, bend = H * LEAN * f * f / 4 + B[i + 2] / 65535 * reach * a * a / 4
    return (e + l2 * (c * 0.3 + 0.002) + bend * bend) * weight[of[u]]
  }
  const to = new Int32Array(n), shift = new Int32Array(n), done = new Uint8Array(n), mark = new Int32Array(n); let stamp = 0, bar = 1e-10 * H * H; const most = (limit * H) ** 2
  for (let pass = 0; pass < 60 && T > target; pass++) {
    if (pass) link()
    const U = new Int32Array(T * 3), V = new Int32Array(T * 3), cost = new Float32Array(T * 3); let m = 0
    for (let k = 0; k < T * 3; k++) {
      const a = point[tri[k]], b = point[tri[k % 3 === 2 ? k - 2 : k + 1]], rim = after[a] === b; if (a > b && !rim) continue
      const ab = kind[a] === 0 || kind[a] === 1 && (rim || before[a] === b), ba = kind[b] === 0 || kind[b] === 1 && (rim || after[b] === a); if (!ab && !ba) continue
      if (live[of[a]] <= all[of[a]].floor) continue
      const x = ab ? costOf(a, b) : Infinity, y = ba ? costOf(b, a) : Infinity; if (x <= y) { U[m] = a; V[m] = b; cost[m++] = x } else { U[m] = b; V[m] = a; cost[m++] = y }
    }
    if (!m) break
    const order = cheapest(cost, m), need = T - target, goal = Math.min(most, Math.max(bar, cost[order[Math.min(m - 1, Math.ceil(need * 0.55))]] * 1.5)); let gone = 0, folds = 0
    for (let i = 0; i < n; i++) to[i] = shift[i] = i; done.fill(0)
    for (let o = 0; o < m && gone < need; o++) {
      const e = order[o], u = U[e], v = V[e]; if (cost[e] > goal) break
      if (done[u] || done[v]) continue
      const rim = after[u] === v || before[u] === v, lose = rim ? 1 : 2, p = of[u]; if (live[p] - lose < all[p].floor) continue
      // The two may share just the neighbours across their edge, else the surface would pinch or fold onto itself.
      stamp++; let shared = 0, bad = false
      for (let s = start[u]; s < start[u + 1]; s++) { const t = around[s] * 3; for (let k = 0; k < 3; k++) mark[to[point[tri[t + k]]]] = stamp }
      mark[u] = mark[v] = 0
      for (let s = start[v]; s < start[v + 1] && !bad; s++) { const t = around[s] * 3; for (let k = 0; k < 3; k++) { const x = to[point[tri[t + k]]]; if (mark[x] === stamp) { mark[x] = 0; shared++ } } }
      if (shared !== lose) continue
      for (let s = start[u]; s < start[u + 1] && !bad; s++) {
        const t = around[s] * 3; let a = to[point[tri[t]]], b = to[point[tri[t + 1]]], c = to[point[tri[t + 2]]]; if (a === b || b === c || a === c || a === v || b === v || c === v) continue
        if (b === u) { const x = a; a = b; b = c; c = x } else if (c === u) { const x = c; c = b; b = a; a = x }
        const bx = P[c * 3] - P[b * 3], by = P[c * 3 + 1] - P[b * 3 + 1], bz = P[c * 3 + 2] - P[b * 3 + 2], ux = P[u * 3] - P[b * 3], uy = P[u * 3 + 1] - P[b * 3 + 1], uz = P[u * 3 + 2] - P[b * 3 + 2], vx = P[v * 3] - P[b * 3], vy = P[v * 3 + 1] - P[b * 3 + 1], vz = P[v * 3 + 2] - P[b * 3 + 2]
        const ox = by * uz - bz * uy, oy = bz * ux - bx * uz, oz = bx * uy - by * ux, wx = by * vz - bz * vy, wy = bz * vx - bx * vz, wz = bx * vy - by * vx, dot = ox * wx + oy * wy + oz * wz
        if (dot <= 0.2 * Math.sqrt((ox * ox + oy * oy + oz * oz) * (wx * wx + wy * wy + wz * wz))) bad = true // it would turn over
      }
      if (bad) continue
      // Each vertex at u takes the place of the vertex at v on its own side of a seam, else the most alike.
      for (let a = last[u]; a >= 0; a = next[a]) {
        let best = last[v]
        if (next[best] >= 0) {
          let near = Infinity
          for (let b = last[v]; b >= 0; b = next[b]) { const e = 3 - N[a * 3] * N[b * 3] - N[a * 3 + 1] * N[b * 3 + 1] - N[a * 3 + 2] * N[b * 3 + 2] + (Math.abs(C[a * 4] - C[b * 4]) + Math.abs(C[a * 4 + 1] - C[b * 4 + 1]) + Math.abs(C[a * 4 + 2] - C[b * 4 + 2])); if (e < near) { near = e; best = b } }
        }
        shift[a] = best; blend(a, best)
      }
      if (kind[u] === 1) { const x = before[u], y = after[u]; if (y === v) { before[v] = x; if (x >= 0) after[x] = v } else { after[v] = y; if (y >= 0) before[y] = v } }
      for (let k = 0; k < 10; k++) Q[v * 11 + k] += Q[u * 11 + k]; Q[v * 11 + 10] = Math.max(Q[v * 11 + 10], Q[u * 11 + 10])
      to[u] = went[u] = v; done[u] = done[v] = 1; live[p] -= lose; gone += lose; folds++
    }
    // Cheap folds that cannot be made block the way: raise the bar until something moves.
    if (gone < need * 0.1) { if (goal >= most || !folds && goal >= cost[order[m - 1]]) break; bar = goal * 3 }
    let k = 0
    for (let t = 0; t < T; t++) { const a = shift[tri[t * 3]], b = shift[tri[t * 3 + 1]], c = shift[tri[t * 3 + 2]]; if (point[a] === point[b] || point[b] === point[c] || point[a] === point[c]) continue; tri[k * 3] = a; tri[k * 3 + 1] = b; tri[k * 3 + 2] = c; list[k++] = list[t] }
    T = k
  }
  w.tri = tri.slice(0, T * 3); w.list = list.slice(0, T)
  for (let i = 0; i < n; i++) { const j = i * 4, m = i * 9, l = M[m + 7]; for (let k = 0; k < 3; k++) { d.ink[j + k] = C[j + k] * 255 + 0.5; if (l > 0) d.glow[j + k] = Math.min(255, Math.sqrt(M[m + 4 + k] / l) * 255 + 0.5) } d.ink[j + 3] = C[j + 3] * 255 + 0.5; d.glow[j + 3] = l * 255 + 0.5 }
}

/** The point of triangle a b c (offsets into P) nearest to p, written to out; returns the distance squared. */
function nearestOn(P, a, b, c, px, py, pz, out) {
  const ax = P[a], ay = P[a + 1], az = P[a + 2], ux = P[b] - ax, uy = P[b + 1] - ay, uz = P[b + 2] - az, vx = P[c] - ax, vy = P[c + 1] - ay, vz = P[c + 2] - az, x = px - ax, y = py - ay, z = pz - az
  const uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz, ux0 = x * ux + y * uy + z * uz, vx0 = x * vx + y * vy + z * vz, det = uu * vv - uv * uv; let best = Infinity
  const at = (s, t) => { const X = ax + ux * s + vx * t, Y = ay + uy * s + vy * t, Z = az + uz * s + vz * t, e = (X - px) ** 2 + (Y - py) ** 2 + (Z - pz) ** 2; if (e < best) { best = e; out[0] = X; out[1] = Y; out[2] = Z } }, cut = x => x < 0 ? 0 : x > 1 ? 1 : x || 0
  if (det > 0) { const s = (vv * ux0 - uv * vx0) / det, t = (uu * vx0 - uv * ux0) / det; if (s >= 0 && t >= 0 && s + t <= 1) { at(s, t); return best } }
  at(cut(ux0 / uu), 0); at(0, cut(vx0 / vv)); const f = cut((vv - uv + ux0 - vx0) / (uu + vv - 2 * uv)); at(f, 1 - f); return best
}

/** Simpler surfaces cut corners, so a leaf's foot may be left hanging over its twig. Moves every piece, with what it carries, by as
 *  much as the surface under it has given way, less what its own foot has. */
function settle(w, all, keep, P, big, from, verts) {
  const { tri, point, went } = w, n = point.length, start = new Uint32Array(n + 1), around = new Uint32Array(tri.length), c = [0, 0, 0], sum = new Float64Array(all.length * 3)
  for (let k = 0; k < tri.length; k++) start[point[tri[k]] + 1]++; for (let i = 0; i < n; i++) start[i + 1] += start[i]
  const f = start.slice(0, n); for (let k = 0; k < tri.length; k++) around[f[point[tri[k]]]++] = k / 3 | 0
  /** How far the surface that vertex v was on now lies from it, starting at the point it was folded onto. */
  const gave = (v, sign, o) => {
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; let best = Infinity, X = x, Y = y, Z = z, i = root(went, point[v]), last = -1
    // From there the search walks on over the surface for as long as it gets nearer.
    while (i !== last) {
      last = i; let far = Infinity
      for (let s = start[last]; s < start[last + 1]; s++) for (let k = 0; k < 3; k++) { const j = point[tri[around[s] * 3 + k]]; for (let e = start[j]; e < start[j + 1]; e++) { const t = around[e] * 3, r = nearestOn(P, tri[t] * 3, tri[t + 1] * 3, tri[t + 2] * 3, x, y, z, c); if (r < best) { best = r; far = Infinity; X = c[0]; Y = c[1]; Z = c[2]; for (let h = 0; h < 3; h++) { const m = tri[t + h] * 3, l = (P[m] - x) ** 2 + (P[m + 1] - y) ** 2 + (P[m + 2] - z) ** 2; if (l < far) { far = l; i = point[tri[t + h]] } } } } }
    }
    sum[o] += (X - x) * sign; sum[o + 1] += (Y - y) * sign; sum[o + 2] += (Z - z) * sign
  }
  // A piece leans over from its foot, so what is far from the foot stays where it was.
  const share = (p, v) => Math.max(0, 1 - Math.hypot(P[v * 3] - p.at[0], P[v * 3 + 1] - p.at[1], P[v * 3 + 2] - p.at[2]) / (p.size * 2 || 1))
  for (const p of [...all].sort((a, b) => b.size - a.size || a.id - b.id)) {
    if (!keep[p.id] || p.on < 0 || p.at[1] < big * 0.01) continue; const o = p.id * 3, h = share(all[p.on], p.grip)
    gave(p.grip, 1, o); gave(p.foot, -1, o); const l = Math.hypot(sum[o], sum[o + 1], sum[o + 2]), s = l < big * 0.001 ? 0 : Math.min(1, big * 0.03 / l); for (let k = 0; k < 3; k++) sum[o + k] = sum[o + k] * s + sum[p.on * 3 + k] * h
  }
  for (const p of all) { const o = p.id * 3; if (keep[p.id] && (sum[o] || sum[o + 1] || sum[o + 2])) for (let k = from[p.id]; k < from[p.id + 1]; k++) { const v = verts[k], h = share(p, v); for (let a = 0; a < 3; a++) P[v * 3 + a] += sum[o + a] * h } }
  for (const p of all) for (let k = 0; k < 3; k++) p.at[k] += sum[p.id * 3 + k]
}

/** Surface area of every piece, from the triangles it has now. */
function areas(P, tri, of, n) {
  const A = new Float64Array(n)
  for (let k = 0; k < tri.length; k += 3) { const a = tri[k] * 3, b = tri[k + 1] * 3, c = tri[k + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; A[of[tri[k]]] += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2 }
  return A
}

/** Small pieces with everything that sits on them, to be thinned as one. climb: how much larger a piece may be and still count as
 *  part of what it carries (a disc under its petals), up to whole twigs with their leaves. */
function unitsOf(all, keep, big, climb) {
  const loaded = new Uint8Array(all.length), unitOf = new Int32Array(all.length).fill(-1), units = [], small = p => p.size < big * SMALL && p.role !== ROLE.ROOT, joins = (p, o) => small(p) && small(o) && o.size < p.size * climb
  for (const p of all) { if (p.holds) loaded[p.id] = 1; if (keep[p.id] && p.on >= 0 && !joins(p, all[p.on])) loaded[p.on] = 1 }
  // What carries something that stays, stays itself, down to the ground.
  for (const p of all) if (loaded[p.id]) for (let o = p.on; o >= 0 && !loaded[o]; o = all[o].on) loaded[o] = 1
  for (const p of all) {
    if (!keep[p.id] || !small(p) || loaded[p.id]) continue
    let o = p; while (o.on >= 0 && !loaded[o.on] && joins(o, all[o.on])) o = all[o.on]
    let g = unitOf[o.id]; if (g < 0) { g = unitOf[o.id] = units.length; units.push({ id: g, top: o, parts: [], seen: 0, size: 0, area: 0 }) }
    unitOf[p.id] = g; const u = units[g]; u.parts.push(p); u.seen += p.seen; u.size = Math.max(u.size, p.size, (Math.hypot(p.at[0] - o.at[0], p.at[1] - o.at[1], p.at[2] - o.at[2]) + p.size * 2) / 2)
  }
  return units
}

/**
 * lighten(meshData, triangles) -> mesh data with at most about that many triangles, or the same object if it has no more already.
 * The result is mesh data like grow()'s, for everything that takes it. hard: rather lose shape than stay above the budget (cards.js,
 * whose stems carry a picture of what they lose).
 */
export function lighten(d, triangles, hard = false) {
  if (!(triangles > 0) || d.triangles <= triangles || !d.rise) return d
  const w = weld(d); if (!w.list.length) return d
  const { of, all } = piecesOf(d, w), H = d.height, big = Math.max(H, d.max[0] - d.min[0], d.max[2] - d.min[2]), keep = new Uint8Array(all.length).fill(1), n = d.count
  hosts(d, of, all, big * 0.02); look(d, w, of, all)
  for (const h of d.lenses ?? []) { const p = all[of[h.host]]; if (p) { p.holds = true; p.seen++ } } // a black hole keeps what it hangs from
  const want = areas(d.position, w.tri, of, all.length)
  // The fewest triangles a piece may be left with, and how many it should be able to have. A solid is taken for a tube: enough
  // sides for its girth and enough stretches for its length at game size.
  const bare = (long, girth) => Math.max(4, Math.round((girth > 0.01 ? 6 : girth > 0.004 ? 4 : 3) * (1 + long * 16)))
  for (const p of all) { p.floor = Math.min(p.tris, p.list === 1 ? p.size > big * 0.1 ? 12 : p.size > big * 0.03 ? 4 : 2 : bare(p.size / big, want[p.id] / p.size / big / 12.6)); p.fair = Math.min(p.tris, Math.ceil(p.floor * (p.list === 1 ? 1.25 : 1.4))); p.shown = p.seen }
  // Small parts nobody sees, with nothing on them that is seen, go. Largest last, so each hands its count down to what bears it.
  for (const p of [...all].sort((a, b) => a.size - b.size || b.id - a.id)) { if (!p.shown && p.size < big * SMALL && p.role !== ROLE.ROOT) keep[p.id] = 0; if (p.on >= 0) all[p.on].shown += keep[p.id] ? Math.max(1, p.shown) : 0 }
  const P = d.position.slice(), N = d.normal.slice(), R = d.root.slice(), q = 32767 / d.box, low = d.min[1]
  const from = new Uint32Array(all.length + 1), verts = new Uint32Array(n); for (let i = 0; i < n; i++) if (of[i] >= 0) from[of[i] + 1]++
  for (let i = 0; i < all.length; i++) from[i + 1] += from[i]
  { const f = from.slice(); for (let i = 0; i < n; i++) if (of[i] >= 0) verts[f[of[i]]++] = i }
  /** Draws a unit larger from its foot, to s times its area. Long ones grow broader more than longer, so the crown keeps its outline. */
  const enlarge = (u, s) => {
    if (s < 1.02 || u.top.role === ROLE.FALL || u.parts.some(p => p.four)) return
    const [ox, oy, oz] = u.top.at; let cx = 0, cy = 0, cz = 0, long = 0, wide = 0
    for (const p of u.parts) for (let k = from[p.id]; k < from[p.id + 1]; k++) { const i = verts[k] * 3; cx += P[i] - ox; cy += P[i + 1] - oy; cz += P[i + 2] - oz }
    const l = Math.hypot(cx, cy, cz); if (l > 1e-9) { cx /= l; cy /= l; cz /= l } else { cx = cz = 0; cy = 1 }
    for (const p of u.parts) for (let k = from[p.id]; k < from[p.id + 1]; k++) { const i = verts[k] * 3, x = P[i] - ox, y = P[i + 1] - oy, z = P[i + 2] - oz, h = x * cx + y * cy + z * cz; long = Math.max(long, Math.abs(h)); wide = Math.max(wide, Math.hypot(x - cx * h, y - cy * h, z - cz * h)) }
    const e = long > wide * 1.6 ? 0.22 : 0.5, a = s ** e, c = s ** (1 - e), near = Math.max(long, wide) * 1.5
    for (const p of u.parts) {
      want[p.id] *= s
      for (let k = from[p.id]; k < from[p.id + 1]; k++) {
        const v = verts[k], i = v * 3, j = v * 4; let x = P[i] - ox, y = P[i + 1] - oy, z = P[i + 2] - oz, h = (x * cx + y * cy + z * cz) * (a - c)
        P[i] = ox + x * c + cx * h; P[i + 1] = Math.max(low, oy + y * c + cy * h); P[i + 2] = oz + z * c + cz * h
        // The pivot goes along, or the part would swell about a spot it has left.
        x = R[j] / q - ox; y = R[j + 1] / q - oy; z = R[j + 2] / q - oz
        if (Math.hypot(x, y, z) < near) { h = (x * cx + y * cy + z * cz) * (a - c); R[j] = Math.max(-32767, Math.min(32767, Math.round((ox + x * c + cx * h) * q))); R[j + 1] = Math.max(-32767, Math.min(32767, Math.round((oy + y * c + cy * h) * q))); R[j + 2] = Math.max(-32767, Math.min(32767, Math.round((oz + z * c + cz * h) * q))) }
        h = (N[i] * cx + N[i + 1] * cy + N[i + 2] * cz) * (1 / a - 1 / c); x = N[i] / c + cx * h; y = N[i + 1] / c + cy * h; z = N[i + 2] / c + cz * h; const m = Math.hypot(x, y, z) || 1; N[i] = x / m; N[i + 1] = y / m; N[i + 2] = z / m
      }
    }
  }
  const born = Float64Array.from(want), now = Float64Array.from(want), code = u => { let c = 0; const v = u.top.at.map((x, a) => Math.max(0, Math.min(1023, Math.floor((x - d.min[a]) / big * 1023)))); for (let b = 9; b >= 0; b--) for (let a = 0; a < 3; a++) c = c * 2 + (v[a] >> b & 1); return c }
  /** Thins small parts, the finest first, until about `room` triangles of them are left. round 0: single leaves, beads and flowers,
   *  as far as that does not show; later rounds take the parts at their simplest, and whole twigs with what they carry. */
  const thin = (round, climb, fill = 0, even = false) => {
    const least = p => round > 2 ? p.live : round ? p.floor : p.fair, units = unitsOf(all, keep, big, climb), kinds = new Map(), groups = []; let bodies = 0
    for (const p of all) if (keep[p.id]) bodies += least(p)
    for (const u of units) { u.least = 0; for (const p of u.parts) { u.least += least(p); u.area += now[p.id] } bodies -= u.least; const p = u.top, k = `${p.role} ${p.list} ${Math.round(Math.log2(u.size / big) * 1.5)}`; (kinds.get(k) ?? kinds.set(k, []).get(k)).push(u) }
    for (const list of kinds.values()) groups.push({ list, size: list.reduce((s, u) => s + u.size, 0) / list.length, least: list.reduce((s, u) => s + u.least, 0) })
    // The finest grain a part may have: finer ones are thinned until the rest, drawn larger, reach it. It never grows so coarse that
    // the leaves read as other leaves: past that, outlines get simpler instead. Kinds with few members stay whole.
    const coarse = big * 0.036 * (even ? 1.5 : 1) * Math.max(1, (16000 / triangles) ** 0.25), few = round ? 8 : 24, room = [Math.max(triangles * 0.35, triangles * 0.95 - bodies), Math.max(triangles * 0.3, triangles * 0.75 - bodies), Math.max(triangles * 0.2, triangles * 0.98 - bodies), Math.max(triangles * 0.35, triangles * fill - bodies)][round]
    const share = (g, grain) => g.list.length <= few ? 1 : Math.max(few * 0.7 / g.list.length, even ? 1 - grain / big : Math.min(1, (g.size / grain) ** 2)), cost = grain => groups.reduce((s, g) => s + g.least * share(g, grain), 0); if (cost(1e-9) <= room) return
    let lo = 0, hi = round === 2 || even ? big : coarse; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (cost(m) > room) lo = m; else hi = m }
    for (const g of groups) {
      const m = g.list.length, stay = Math.max(1, Math.round(m * share(g, hi))); if (stay >= m) continue
      // Neighbours in space stand together in this order, and one of each handful stays: even everywhere, and in no pattern.
      for (const u of g.list) u.code = code(u)
      g.list.sort((a, b) => a.code - b.code || a.top.id - b.top.id); const kept = []; let before = 0, after = 0
      for (let i = 0; i < stay; i++) {
        const a = Math.floor(i / stay * m), b = Math.max(a + 1, Math.floor((i + 1) / stay * m)); let best = a, top = -1
        for (let k = a; k < b; k++) { const s = Math.sqrt(g.list[k].seen + 0.5) * (0.4 + mixed(g.list[k].top.id * 7 + 3)); if (s > top) { top = s; best = k } }
        for (let k = a; k < b; k++) { before += g.list[k].area; if (k === best) { kept.push(g.list[k]); after += g.list[k].area } else for (const p of g.list[k].parts) keep[p.id] = 0 }
      }
      const s = Math.min(round ? 3 : 12, before / Math.max(1e-30, after)); for (const u of kept) { let was = 0; for (const p of u.parts) was += born[p.id]; enlarge(u, Math.min(s, (coarse / u.size) ** 2, 6 * was / u.area)); for (const p of u.parts) now[p.id] = want[p.id] }
    }
  }
  const sweep = () => { const { tri, list } = w; let k = 0; for (let t = 0; t < list.length; t++) { if (!keep[of[tri[t * 3]]]) continue; tri[k * 3] = tri[t * 3]; tri[k * 3 + 1] = tri[t * 3 + 1]; tri[k * 3 + 2] = tri[t * 3 + 2]; list[k++] = list[t] } w.tri = tri.slice(0, k * 3); w.list = list.slice(0, k); return k }
  const spare = () => all.reduce((s, p) => s + (keep[p.id] ? p.floor : 0), 0) < triangles * 0.8
  thin(0, 4); for (const climb of [4, 12]) if (!spare()) thin(1, climb); if (!spare()) thin(2, 1e9)
  // What hardly shows may be simplified further than what does; bodies carry the outline and hold their shape longest.
  const weight = Float64Array.from(all, p => (p.size > big * SMALL ? 6 : 1) * (0.15 + 0.85 * Math.min(1, p.seen / Math.max(1, want[p.id] / big ** 2 * VIEWS.length * PIXELS ** 2 * 0.06))))
  const e = { ...d, position: P, normal: N, root: R, ink: d.ink.slice(), glow: d.glow.slice() }
  // Fold as far as it does not show. If that is not enough, thin a little more by what is really left, let folds show a little more,
  // and so on. A shape that will not go further (a lattice, say) stays above the budget rather than fall to pieces.
  sweep()
  for (const [limit, room, even] of [[0.008, 1.3, false], [0.012, 1.1, true], [0.016, 0.98, true], [0.02, 0], ...(hard ? [[0.05, 0], [0.12, 0]] : [])]) {
    if (w.list.length > triangles) fold(e, w, of, all, triangles, weight, limit); if (w.list.length <= triangles) break; if (!room) continue
    for (const p of all) p.live = 0
    for (let t = 0; t < w.list.length; t++) all[of[w.tri[t * 3]]].live++
    for (const climb of [4, 12, 1e9]) { thin(3, climb, room, even); if (sweep() <= triangles * room) break }
  }
  settle(w, all, keep, P, big, from, verts)
  const left = areas(P, w.tri, of, all.length), units = unitsOf(all, keep, big, 4), loose = new Uint8Array(all.length), out = new Float64Array(n * 3)
  for (const u of units) { let a = 0, b = 0; for (const p of u.parts) { loose[p.id] = 1; a += want[p.id]; b += left[p.id] } if (b > 0) enlarge(u, Math.min(1.7, a / b)) }
  // A thin branch cut to three sides is slimmer than the round one, so it swells a little to fill the same width.
  for (const p of all) {
    const girth = want[p.id] / p.size / 12.6, more = Math.min(0.3, want[p.id] / left[p.id] - 1) * girth; if (!keep[p.id] || loose[p.id] || p.list || p.four || girth > big * 0.02 || !(more > 0)) continue
    for (let k = from[p.id]; k < from[p.id + 1]; k++) { const v = verts[k], o = w.point[v] * 3; for (let a = 0; a < 3; a++) out[o + a] += N[v * 3 + a] }
    for (let k = from[p.id]; k < from[p.id + 1]; k++) { const v = verts[k], o = w.point[v] * 3, m = more / (Math.hypot(out[o], out[o + 1], out[o + 2]) || 1); for (let a = 0; a < 3; a++) P[v * 3 + a] += out[o + a] * m }
  }
  return pack(e, w)
}

/** Only the vertices still in use, in their old order. */
function pack(d, { tri, list }) {
  const to = new Int32Array(d.count).fill(-1); let n = 0; for (let k = 0; k < tri.length; k++) to[tri[k]] = 0
  for (let i = 0; i < d.count; i++) if (to[i] === 0) to[i] = n++
  const cut = (A, s) => { if (!A) return A; const o = new A.constructor(n * s); for (let i = 0; i < d.count; i++) if (to[i] >= 0) for (let k = 0; k < s; k++) o[to[i] * s + k] = A[i * s + k]; return o }
  const index = new Uint32Array(tri.length), counts = [0, 0, 0]; let at = 0
  for (let l = 0; l < 3; l++) for (let t = 0; t < list.length; t++) if (list[t] === l) { for (let k = 0; k < 3; k++) index[at++] = to[tri[t * 3 + k]]; counts[l] += 3 }
  const position = cut(d.position, 3), min = [...d.min], max = [...d.max]; for (let i = 0; i < n * 3; i++) { const a = i % 3; if (position[i] < min[a]) min[a] = position[i]; if (position[i] > max[a]) max[a] = position[i] }
  const lenses = d.lenses?.map(h => { let host = 0, best = Infinity; for (let i = 0; i < d.count; i++) { if (to[i] < 0) continue; const e = (d.position[i * 3] - d.position[h.host * 3]) ** 2 + (d.position[i * 3 + 1] - d.position[h.host * 3 + 1]) ** 2 + (d.position[i * 3 + 2] - d.position[h.host * 3 + 2]) ** 2; if (e < best) { best = e; host = to[i] } } return { ...h, host } })
  return { ...d, ...(lenses ? { lenses } : {}), count: n, position, normal: cut(d.normal, 3), ink: cut(d.ink, 4), glow: cut(d.glow, 4), skin: cut(d.skin, 4), bind: cut(d.bind, 4), root: cut(d.root, 4), ride: cut(d.ride, 4), rise: cut(d.rise, 4), hyper: cut(d.hyper, 4), index, solidCount: counts[0], thinCount: counts[1], glassCount: counts[2], min, max, triangles: index.length / 3 }
}
