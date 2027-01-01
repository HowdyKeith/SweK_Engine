// Finds the limbs of a grown plant from its mesh alone, for generators that recorded no skeleton.
// Every connected piece is walked outward from its foot over its own surface. The rings of points met at each step give the
// middle line, and a ring that falls apart into several is a fork. Pieces are then set on each other where they are rooted, which
// makes one tree. Its longest ways through are the limbs, and the ones that matter most get bones.
import { ROLE, rootless } from '../motion.js'

const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x
const MAX_PIECES = 260 // the largest pieces get a middle line; thousands of leaves just ride what they sit on

/** Vertices at the same place count as one: hard edges and caps split them, limbs do not end there. */
function weld(P, n, cell, skip) {
  let size = 1; while (size < n * 2) size <<= 1
  const slot = new Int32Array(size).fill(-1), rep = new Int32Array(n), k = 1 / cell
  for (let i = 0; i < n; i++) {
    if (skip[i]) { rep[i] = i; continue }
    const x = Math.round(P[i * 3] * k), y = Math.round(P[i * 3 + 1] * k), z = Math.round(P[i * 3 + 2] * k)
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (size - 1)
    for (;;) {
      const j = slot[h]
      if (j < 0) { slot[h] = i; rep[i] = i; break }
      if (Math.round(P[j * 3] * k) === x && Math.round(P[j * 3 + 1] * k) === y && Math.round(P[j * 3 + 2] * k) === z) { rep[i] = j; break }
      h = (h + 1) & (size - 1)
    }
  }
  return rep
}

/** Squared distance from p to the segment a..b (offsets into N), and where along it. */
let hitU = 0
function toSegment(px, py, pz, N, a, b) {
  const vx = N[b] - N[a], vy = N[b + 1] - N[a + 1], vz = N[b + 2] - N[a + 2], wx = px - N[a], wy = py - N[a + 1], wz = pz - N[a + 2]
  const l = vx * vx + vy * vy + vz * vz, u = l > 1e-14 ? clamp((wx * vx + wy * vy + wz * vz) / l) : 0
  hitU = u; return (wx - vx * u) ** 2 + (wy - vy * u) ** 2 + (wz - vz * u) ** 2
}

/**
 * findLimbs(meshData, { includeRoots }) -> { limbs, limbOf, sOf, H } or null.
 * limbs: [{ parent, at (metres along the parent), length, points, cum, radii, flex, phase, mass, swing }], parents first.
 * limbOf and sOf place every vertex on a limb (-1: it stays on the root bone), sOf in metres from that limb's foot.
 */
export function findLimbs(d, { includeRoots = false } = {}) {
  const n = d.count, P = d.position, I = d.index, R = d.root, B = d.bind, box = (d.box || 1) / 32767
  const H = Math.max(0.05, d.height || d.max[1] - d.min[1] || 1), size = Math.max(H, d.max[0] - d.min[0], d.max[2] - d.min[2])
  const free = rootless(d.genome?.genes ?? {}), home = free ? [0, 1, 2].map(k => (d.min[k] + d.max[k]) / 2) : [0, 0, 0]
  // Which vertices take part: not the litter under the plant, not its roots unless asked for.
  const skip = new Uint8Array(n)
  for (let i = 0; i < n; i++) { let c = d.rise ? d.rise[i * 4 + 3] : 0; if (c < 0) c += 65535; const role = (c >> 2) & 7; if (role === ROLE.FALL || (role === ROLE.ROOT && !includeRoots) || !(P[i * 3] + P[i * 3 + 1] + P[i * 3 + 2] < 1e9)) skip[i] = 1 }

  const rep = weld(P, n, size * 1e-5, skip), up = new Int32Array(n)
  const find = a => { while (up[a] !== a) a = up[a] = up[up[a]]; return a }
  for (let i = 0; i < n; i++) up[i] = i

  // Pieces, and the edges between welded vertices.
  const deg = new Int32Array(n + 1)
  for (let t = 0; t < I.length; t += 3) {
    const a = rep[I[t]], b = rep[I[t + 1]], c = rep[I[t + 2]]; if (skip[a] || skip[b] || skip[c]) continue
    deg[a] += 2; deg[b] += 2; deg[c] += 2; up[find(a)] = find(b); up[find(b)] = find(c)
  }
  const from = new Int32Array(n + 1); for (let i = 0; i < n; i++) from[i + 1] = from[i] + deg[i]
  const to = new Int32Array(from[n]), fill = from.slice()
  for (let t = 0; t < I.length; t += 3) {
    const a = rep[I[t]], b = rep[I[t + 1]], c = rep[I[t + 2]]; if (skip[a] || skip[b] || skip[c]) continue
    to[fill[a]++] = b; to[fill[a]++] = c; to[fill[b]++] = a; to[fill[b]++] = c; to[fill[c]++] = a; to[fill[c]++] = b
  }
  const pieceOf = new Int32Array(n).fill(-1), pieces = [], idOf = new Int32Array(n).fill(-1)
  for (let i = 0; i < n; i++) {
    if (skip[i]) continue
    const f = find(rep[i]); let id = idOf[f]
    if (id < 0) { id = idOf[f] = pieces.length; pieces.push({ id, verts: [], count: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], flex: [1e9, -1e9] }) }
    const p = pieces[id]; pieceOf[i] = id; p.count++; if (rep[i] === i) p.verts.push(i)
    for (let k = 0; k < 3; k++) { const v = P[i * 3 + k]; if (v < p.lo[k]) p.lo[k] = v; if (v > p.hi[k]) p.hi[k] = v }
    const f0 = B[i * 4]; if (f0 < p.flex[0]) p.flex[0] = f0; if (f0 > p.flex[1]) p.flex[1] = f0
  }
  if (!pieces.length) return null

  // The foot of a piece: a part's own pivot; a stem's least swaying end; failing that, whatever lies nearest the middle of it all.
  for (const p of pieces) {
    p.diag = Math.hypot(p.hi[0] - p.lo[0], p.hi[1] - p.lo[1], p.hi[2] - p.lo[2])
    const v = p.verts, first = v[0], part = R && R[first * 4 + 3] > 0, spread = p.flex[1] - p.flex[0]
    const o = part ? [R[first * 4] * box, R[first * 4 + 1] * box, R[first * 4 + 2] * box] : home, byFlex = !part && spread > 1300
    const key = i => byFlex ? B[i * 4] : Math.hypot(P[i * 3] - o[0], P[i * 3 + 1] - o[1], P[i * 3 + 2] - o[2])
    let best = Infinity; for (const i of v) { const k = key(i); if (k < best) best = k }
    const edge = best + (byFlex ? spread * 0.03 : p.diag * 0.03), f = [0, 0, 0]; p.feet = []
    for (const i of v) if (key(i) <= edge) { p.feet.push(i); for (let k = 0; k < 3; k++) f[k] += P[i * 3 + k] }
    p.foot = part && best < p.diag ? o : f.map(x => x / p.feet.length); p.part = part
  }

  // Middle lines of the large pieces.
  const big = pieces.filter(p => p.diag > size * 0.07 && p.count > 5).sort((a, b) => b.diag - a.diag || a.id - b.id).slice(0, MAX_PIECES)
  if (!big.length) return null
  const far = new Float64Array(n).fill(Infinity), pred = new Int32Array(n).fill(-1), nodeOf = new Int32Array(n).fill(-1), bin = new Int32Array(n)
  const N = [], nodes = [], units = [] // N: flat node positions; nodes: { up, r, w, g, flex, phase, swing }; units: connected trees of nodes
  for (const p of big) {
    // Shortest ways over the surface, in buckets so no heap is needed.
    let edges = 0, len = 0
    for (const a of p.verts) if (from[a + 1] > from[a]) { const b = to[from[a]]; len += Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]); edges++ }
    const step = Math.max(len / Math.max(1, edges) * 0.5, p.diag * 1e-3), buckets = [[]]; let reach = 0
    for (const i of p.feet) { far[i] = 0; buckets[0].push(i) }
    for (let q = 0; q < buckets.length; q++) {
      const list = buckets[q]; if (!list) continue
      for (let k = 0; k < list.length; k++) {
        const a = list[k], g = far[a]; if (Math.floor(g / step) !== q) continue
        if (g > reach) reach = g
        for (let e = from[a]; e < from[a + 1]; e++) {
          const b = to[e], h = g + Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2])
          if (h < far[b] - 1e-12) { far[b] = h; pred[b] = a; const w = Math.floor(h / step); (buckets[w] ??= []).push(b) }
        }
      }
    }
    // Rings: vertices equally far out that hang together. The odd start keeps even meshes from falling on the line between two.
    const ring = Math.max(reach / 14, size * 0.02)
    for (const i of p.verts) { up[i] = i; bin[i] = far[i] < Infinity ? Math.floor(far[i] / ring + 0.31) : 0 }
    for (const a of p.verts) for (let e = from[a]; e < from[a + 1]; e++) { const b = to[e]; if (bin[a] === bin[b]) { const x = find(a), y = find(b); if (x !== y) up[x] = y } }
    const start = nodes.length, order = p.verts.slice().sort((a, b) => far[a] - far[b] || a - b)
    for (const i of order) {
      const f = find(i); let k = nodeOf[f] // set on the ring's own top vertex first, on every vertex below
      if (k < start) {
        k = nodeOf[f] = nodes.length; const above = pred[i] < 0 ? -1 : nodeOf[find(pred[i])]
        nodes.push({ up: above, piece: p.id, r: 0, w: 0, g: 0, flex: 0, phase: 0, swing: 0, unit: above < 0 ? units.length : nodes[above].unit }); N.push(0, 0, 0)
        if (above < 0) units.push({ piece: p, first: k, nodes: [] })
        units[nodes[k].unit].nodes.push(k)
      }
      const o = nodes[k]; o.w++; for (let c = 0; c < 3; c++) N[k * 3 + c] += P[i * 3 + c]
      o.g += far[i]; o.flex += B[i * 4] / 65535; o.phase += B[i * 4 + 1] / 65535; o.swing += B[i * 4 + 2] / 65535 * d.reach
    }
    for (let k = start; k < nodes.length; k++) { const o = nodes[k]; for (let c = 0; c < 3; c++) N[k * 3 + c] /= o.w; o.g /= o.w; o.flex /= o.w; o.phase /= o.w; o.swing /= o.w }
    for (const i of p.verts) { const k = nodeOf[find(i)]; bin[i] = k; nodes[k].r += Math.hypot(P[i * 3] - N[k * 3], P[i * 3 + 1] - N[k * 3 + 1], P[i * 3 + 2] - N[k * 3 + 2]) }
    for (const i of p.verts) nodeOf[i] = bin[i]
    for (let k = start; k < nodes.length; k++) nodes[k].r /= nodes[k].w
  }

  // A unit starts at its foot: the pivot for a part, the first ring for the rest. Several feet make several units.
  for (const u of units) { const k = u.first; u.foot = u.piece.part ? u.piece.foot : [N[k * 3], N[k * 3 + 1], N[k * 3 + 2]]; u.flex = nodes[k].flex }
  // Set the units on each other, nearest first, starting from what stands on the ground (or, afloat, from the largest).
  const lowest = free ? -Infinity : Math.max(0, d.min[1]) + H * 0.04
  const cost = new Float64Array(units.length), host = new Int32Array(units.length).fill(-1), hostU = new Float32Array(units.length), done = new Uint8Array(units.length)
  let lead = 0; units.forEach((u, i) => { if (u.piece.diag * Math.sqrt(u.piece.count) > units[lead].piece.diag * Math.sqrt(units[lead].piece.count)) lead = i })
  const roots = []; if (!free) for (let i = 0; i < n; i++) if (skip[i] && rep[i] === i && P[i * 3 + 1] < H * 0.3 && d.rise[i * 4 + 3] >= 0 && ((d.rise[i * 4 + 3] >> 2) & 7) === ROLE.ROOT) roots.push(i)
  const stride = Math.max(1, Math.floor(roots.length / 1500)) // enough of the roots to feel whether a stem stands on them
  const stands = f => { if (f[1] <= lowest) return true; const r2 = (size * 0.03) ** 2; for (let k = 0; k < roots.length; k += stride) { const j = roots[k] * 3; if ((P[j] - f[0]) ** 2 + (P[j + 1] - f[1]) ** 2 + (P[j + 2] - f[2]) ** 2 < r2) return true } return false }
  const ground = units.map(u => stands(u.foot)), grounded = ground.includes(true)
  units.forEach((u, i) => { cost[i] = grounded ? (ground[i] ? 0 : 1e6 + u.foot[1]) : i === lead ? 0 : 1e6 })
  // How far a foot is from a line of nodes: from the flesh round it, a little from the line itself, and more if it sways otherwise.
  const near = (f, flex, k) => {
    const a = nodes[k], b = a.up < 0 ? k : a.up, d2 = Math.sqrt(toSegment(f[0], f[1], f[2], N, b * 3, k * 3)), r = nodes[b].r + (a.r - nodes[b].r) * hitU
    return Math.max(0, d2 - r) + d2 * 0.12 + Math.abs(flex - (nodes[b].flex + (a.flex - nodes[b].flex) * hitU)) * H * 0.05
  }
  for (let round = 0; round < units.length; round++) {
    let u = -1; for (let i = 0; i < units.length; i++) if (!done[i] && (u < 0 || cost[i] < cost[u])) u = i
    done[u] = 1
    for (let i = 0; i < units.length; i++) if (!done[i] && cost[i] > 0) for (const k of units[u].nodes) { const c = near(units[i].foot, units[i].flex, k); if (c < cost[i]) { cost[i] = c; host[i] = k; hostU[i] = hitU } }
  }

  // One tree of points. A unit's foot becomes a point of its own, so a limb begins where it is rooted.
  const T = nodes.map((o, k) => ({ up: o.up, p: [N[k * 3], N[k * 3 + 1], N[k * 3 + 2]], r: o.r, flex: o.flex, phase: o.phase, swing: o.swing, w: o.w, g: o.g, kids: [] }))
  units.forEach((u, i) => {
    const f = T[u.first], h = host[i], v = h >= 0 && nodes[h].up >= 0 && hostU[i] < 0.5 ? nodes[h].up : h
    const at = { up: v, p: u.foot.slice(), r: f.r, flex: f.flex, phase: f.phase, swing: 0, w: 0, g: 0, kids: [], foot: true, loose: h >= 0 && cost[i] > size * 0.03 }
    f.up = T.length; T.push(at)
  })
  const tops = []; T.forEach((t, k) => { if (t.up < 0) tops.push(k); else T[t.up].kids.push(k) })
  // Down the tree and back: how far each point still has to go, and how much hangs on it.
  const walk = [], stack = tops.slice().reverse(); while (stack.length) { const k = stack.pop(); walk.push(k); for (const c of T[k].kids) stack.push(c) }
  const gap = (a, b) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2])
  for (let q = walk.length - 1; q >= 0; q--) { const t = T[walk[q]]; t.go = 0; t.all = t.w; for (const c of t.kids) { const l = T[c].go + gap(t, T[c]); if (l > t.go) t.go = l; t.all += T[c].all } }
  // Limbs: from each start follow the way that goes on longest and straightest; the other ways start limbs of their own.
  const limbs = [], limbAt = new Int32Array(T.length).fill(-1), sAt = new Float32Array(T.length), starts = tops.map(k => [k, -1, 0]).sort((a, b) => T[b[0]].go - T[a[0]].go)
  for (let q = 0; q < starts.length; q++) {
    const [first, parent, at] = starts[q], points = [], cum = [], ids = []; let k = first, s = 0, last = null
    if (parent >= 0 && !T[first].foot) { last = T[T[first].up]; points.push(last.p); ids.push(last); cum.push(0) } // a fork begins at the ring it leaves
    for (;;) {
      const t = T[k]; if (last) s += gap(last, t)
      points.push(t.p); cum.push(s); ids.push(t); limbAt[k] = limbs.length; sAt[k] = s
      let next = -1, best = -1
      for (const c of t.kids) {
        const u = T[c], l = gap(t, u), dir = last ? ((u.p[0] - t.p[0]) * (t.p[0] - last.p[0]) + (u.p[1] - t.p[1]) * (t.p[1] - last.p[1]) + (u.p[2] - t.p[2]) * (t.p[2] - last.p[2])) / (l * gap(last, t) + 1e-9) : 0.5
        const v = u.loose ? -1 : (u.go + l) * (1 + 0.35 * dir) * (u.foot ? 0.7 : 1); if (v > best) { best = v; next = c }
      }
      for (const c of t.kids) if (c !== next) starts.push([c, limbs.length, s])
      if (next < 0) break
      last = t; k = next
    }
    limbs.push({ parent, at, length: s, points, cum, radii: ids.map(t => t.r), flex: ids.map(t => t.flex), phase: ids.map(t => t.phase), mass: ids.reduce((m, t) => m + t.w, 0), all: T[first].all, swing: ids.reduce((m, t) => Math.max(m, t.swing), 0), foot: points[0], bump: parent >= 0 && !T[first].foot && s < ids[0].r * 1.6 })
  }

  // Every vertex finds its place. On a large piece it is where its ring is; a small piece goes whole where its foot touches.
  const limbOf = new Int32Array(n).fill(-1), sOf = new Float32Array(n), chosen = new Uint8Array(pieces.length); for (const p of big) chosen[p.id] = 1
  const room = Float64Array.from(nodes, (o, k) => { const b = o.up < 0 ? k : o.up; return Math.max(o.r, nodes[b].r) + Math.hypot(N[k * 3] - N[b * 3], N[k * 3 + 1] - N[b * 3 + 1], N[k * 3 + 2] - N[b * 3 + 2]) })
  const firm = nodes.map((_, k) => k).filter(k => { const L = limbs[limbAt[k]]; return L.parent < 0 || (!L.bump && L.length > size * 0.03) }) // knobs hold nothing
  let last = firm[0] ?? 0
  const seat = pieces.map(p => {
    if (chosen[p.id]) return null
    // The neighbour's seat is a good first guess, and what is further off than the best so far need not be measured closely.
    const flex = B[p.verts[0] * 4] / 65535, [x, y, z] = p.foot; let k = last, best = near(p.foot, flex, k), u = hitU
    for (const j of firm) {
      const far = best + room[j], dx = x - N[j * 3], dy = y - N[j * 3 + 1], dz = z - N[j * 3 + 2]; if (dx * dx + dy * dy + dz * dz > far * far) continue
      const c = near(p.foot, flex, j); if (c < best) { best = c; k = j; u = hitU }
    }
    last = k
    const b = nodes[k].up, a = limbAt[k]; T[k].w += p.count; limbs[a].mass += p.count
    return [a, b >= 0 && limbAt[b] === a ? sAt[b] + (sAt[k] - sAt[b]) * u : sAt[k]]
  })
  for (let i = 0; i < n; i++) {
    if (pieceOf[i] < 0) continue
    const s = seat[pieceOf[i]]; if (s) { limbOf[i] = s[0]; sOf[i] = s[1]; continue }
    const v = rep[i], k = nodeOf[v]; limbOf[i] = limbAt[k]; sOf[i] = clamp(sAt[k] + (far[v] - T[k].g), 0, limbs[limbAt[k]].length)
  }
  return { limbs, limbOf, sOf, H, size, free, home }
}

/** The point, thickness, sway and rhythm s metres along a limb. */
function along(L, s) {
  const c = L.cum; let k = 1; while (k < c.length - 1 && c[k] < s) k++
  if (c.length < 2) return { p: L.points[0].slice(), r: L.radii[0], flex: L.flex[0], phase: L.phase[0] }
  const w = c[k] - c[k - 1], u = w > 1e-9 ? clamp((s - c[k - 1]) / w) : 0, mix = A => A[k - 1] + (A[k] - A[k - 1]) * u
  return { p: [0, 1, 2].map(i => L.points[k - 1][i] + (L.points[k][i] - L.points[k - 1][i]) * u), r: mix(L.radii), flex: mix(L.flex), phase: mix(L.phase) }
}

/**
 * bonesFromPieces(meshData, maxBones, includeRoots) -> { bones, skinIndex, skinWeight, limbs } or null when the plant has no
 * limbs to speak of (blobs, mats): fewer than two that earn a bone.
 */
export function bonesFromPieces(d, maxBones, includeRoots = false) {
  const found = findLimbs(d, { includeRoots }); if (!found) return null
  const { limbs, limbOf, sOf, H, size, free, home } = found, n = d.count, budget = maxBones - 1

  // Who gets bones. A limb earns them by its length, by how much of the plant it carries and by how much it swings by itself.
  // A bump, no longer than the body it stands on is thick, earns none. One beside a limb that already has bones earns less: its neighbour can carry it.
  const mid = limbs.map(L => along(L, L.length * 0.6).p), worth = limbs.map(L => L.length < size * 0.055 || L.bump ? 0 : L.length / size * (0.12 + Math.sqrt(L.all / n)) * (1 + 6 * Math.min(0.5, L.swing / size)))
  const count = new Int32Array(limbs.length), close = new Float32Array(limbs.length).fill(1), twin = new Int32Array(limbs.length).fill(-1), apart = new Float32Array(limbs.length).fill(Infinity)
  const top = worth.reduce((a, b) => Math.max(a, b), 0), able = limbs.map((_, i) => i).filter(i => worth[i] > top * 0.025), most = limbs.map(L => Math.max(1, Math.min(8, Math.round(L.length / (size * 0.075))))); let used = 0
  while (used < budget) {
    let best = -1, value = top * 0.025
    for (const i of able) {
      if (count[i] >= most[i]) continue
      const v = count[i] ? worth[i] * 0.55 / (count[i] * (count[i] + 0.4)) : worth[i] * close[i]; if (v > value) { value = v; best = i }
    }
    if (best < 0) break
    used++
    if (count[best]++) continue
    for (let i = 0; i < limbs.length; i++) {
      if (count[i] || limbs[i].parent !== limbs[best].parent) continue
      const D = Math.hypot(mid[i][0] - mid[best][0], mid[i][1] - mid[best][1], mid[i][2] - mid[best][2]), k = D / (Math.max(limbs[i].length, 0.02 * size) * 0.7)
      if (k < apart[i]) { apart[i] = k; twin[i] = best; close[i] = clamp(k, 0.05, 1) }
    }
  }
  const withBones = count.reduce((s, c) => s + (c > 0), 0); if (withBones < 2) return null

  const bones = [{ index: 0, name: 'Root', parent: -1, head: home.slice(), tail: [home[0], home[1] + H * 0.05, home[2]], length: H * 0.05, radius: H * 0.06, flex: 0, phase: 0, depth: -1, kind: 'root', limbId: -1 }]
  const firstBone = new Int32Array(limbs.length).fill(-1), joints = limbs.map(() => null)
  // Weights at a place on a limb: its bones, blended into each other across every joint, and into what it grows from at its foot.
  const W = new Map(), blend = (i, s, k) => {
    for (let hop = 0; hop < 400 && i >= 0; hop++) {
      const L = limbs[i], J = joints[i]
      if (J) {
        const m = J.length - 1; let b = 0; while (b < m - 1 && s > J[b + 1]) b++
        const lo = J[b], hi = J[b + 1], half = (hi - lo) * 0.5, base = firstBone[i]
        if (s > hi - half && b < m - 1) { const next = Math.min(half, (J[b + 2] - hi) * 0.5), u = 0.5 * (1 - clamp((hi - s) / Math.min(half, next))); add(base + b + 1, k * u); add(base + b, k * (1 - u)); return }
        if (b > 0) { const u = 0.5 * (1 - clamp((s - lo) / Math.min(half, (lo - J[b - 1]) * 0.5))); add(base + b - 1, k * u); add(base + b, k * (1 - u)); return }
        // The collar: half its host at the very foot, itself after a thickness or so.
        const collar = Math.min(half, Math.max(L.radii[0] * 0.8, L.length * 0.03)), u = L.parent < 0 ? 0 : 0.5 * (1 - clamp(s / collar)) ** 2
        add(base, k * (1 - u)); if (u < 0.01) return
        k *= u; s = L.at; i = L.parent; continue
      }
      // Too small for bones: go with a neighbour if one is close enough, else ride the limb it grows from.
      const t = twin[i]; if (t >= 0 && (apart[i] < 0.75 || L.parent < 0)) { s = s / Math.max(L.length, 1e-9) * limbs[t].length; i = t; continue }
      s = L.at; i = L.parent
    }
    add(0, k)
  }
  const add = (b, k) => { if (k > 1e-4) W.set(b, (W.get(b) ?? 0) + k) }
  const heaviest = (i, s) => { W.clear(); blend(i, s, 1); let b = 0, k = -1; for (const [q, w] of W) if (w > k) { k = w; b = q } return b }

  let trunks = 0, branches = 0
  for (let i = 0; i < limbs.length; i++) {
    if (!count[i]) continue
    const L = limbs[i], tiny = size * 0.004; let m = count[i], cuts
    // A limb that winds back on itself could give a bone no length: fewer, longer ones then, or none.
    for (; m > 0; m--) { cuts = Array.from({ length: m + 1 }, (_, k) => along(L, L.length * k / m)); if (cuts.every((c, k) => !k || Math.hypot(c.p[0] - cuts[k - 1].p[0], c.p[1] - cuts[k - 1].p[1], c.p[2] - cuts[k - 1].p[2]) > tiny)) break }
    if (!m) continue
    const host = L.parent < 0 ? 0 : heaviest(L.parent, L.at), depth = L.parent < 0 ? 0 : host ? bones[host].depth + 1 : 0
    const name = depth ? `Branch_${++branches}` : `Trunk_${++trunks}`; firstBone[i] = bones.length; joints[i] = Array.from({ length: m + 1 }, (_, k) => L.length * k / m)
    for (let k = 0; k < m; k++) {
      const a = cuts[k], b = cuts[k + 1], length = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2])
      bones.push({ index: bones.length, name: m === 1 ? name : `${name}_${k + 1}`, parent: k ? bones.length - 1 : host, head: a.p, tail: b.p, length, radius: Math.max((a.r + b.r) / 2, H * 0.006), flex: clamp((a.flex + b.flex) / 2), phase: (a.phase + b.phase) / 2, depth, kind: depth ? 'branch' : 'stem', limbId: i })
    }
  }

  const skinIndex = new Uint16Array(n * 4), skinWeight = new Float32Array(n * 4), seen = new Map() // the first vertex at each place; the rest copy it
  for (let i = 0; i < n; i++) {
    const o = i * 4, l = limbOf[i]; if (l < 0) { skinWeight[o] = 1; continue }
    const step = limbs[l].length / 1024, place = step > 0 ? Math.round(sOf[i] / step) : 0, key = l * 1025 + place, j = seen.get(key)
    if (j !== undefined) { for (let k = 0; k < 4; k++) { skinIndex[o + k] = skinIndex[j + k]; skinWeight[o + k] = skinWeight[j + k] } continue }
    seen.set(key, o); W.clear(); blend(l, place * step, 1)
    const list = [...W].sort((a, b) => b[1] - a[1]).slice(0, 4); let sum = 0; for (const [, w] of list) sum += w
    list.forEach(([b, w], k) => { skinIndex[o + k] = b; skinWeight[o + k] = w / sum })
  }
  // Bones that ended up carrying nothing go, tips first.
  const busy = new Uint8Array(bones.length); busy[0] = 1; for (let k = 0; k < n * 4; k++) if (skinWeight[k] > 0) busy[skinIndex[k]] = 1
  for (let b = bones.length - 1; b > 0; b--) if (busy[b]) busy[bones[b].parent] = 1
  const now = new Int32Array(bones.length), kept = bones.filter((b, i) => busy[i] && ((now[i] = busy.subarray(0, i).reduce((s, u) => s + u, 0)), true))
  if (kept.length < bones.length) { for (const b of kept) { b.index = now[b.index]; if (b.parent >= 0) b.parent = now[b.parent] } for (let k = 0; k < n * 4; k++) skinIndex[k] = skinWeight[k] > 0 ? now[skinIndex[k]] : 0 }
  const held = new Set(kept.map(b => b.limbId)).size - 1; if (held < 2) return null
  return { bones: kept, skinIndex, skinWeight, limbs: held, free }
}
