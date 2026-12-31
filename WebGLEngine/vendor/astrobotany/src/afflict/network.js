// The sap paths of a plant: a graph of small patches of its surface, built once per mesh. Fire, ice and sickness walk along it, so they
// go up the trunk, out along the branches and into the leaves, and never jump between two twigs that only happen to be close.
// Pieces and what holds them come from the saw (src/saw.js), which reads any family's mesh.
//   networkOf(meshData) -> { count, at, thick, tip, leaf, low, first, to, long, over, node, share, foot, size, ... }
import { ROLE } from '../motion.js'
import { survey, touches } from '../saw.js'

const { floor, hypot, max, min, round, sqrt } = Math
/** Patches a vertex listens to, so a front crosses the skin smoothly instead of in steps. */
export const NEAR = 4
/** A patch is this share of the plant's size across; a graph never holds more than MOST patches. */
const PATCH = 0.034, MOST = 4000
const known = new WeakMap()

export function networkOf(d) {
  let n = known.get(d); if (!n) known.set(d, n = build(d)); return n
}
function build(d) {
  const { position: P, index: I, root: R, count } = d, size = max(d.max[1] - min(0, d.min[1]), d.max[0] - d.min[0], d.max[2] - d.min[2], 1e-6), map = survey(d), { at, of, all } = map, box = d.box / 32767
  touches(d, map, size)
  let cell = size * PATCH, node, nodes
  for (;;) { // patches: each piece cut by a grid, small pieces whole. Coarser until they fit.
    const ids = new Map(), whole = cell * 1.4; node = new Int32Array(count).fill(-1); nodes = 0
    for (let i = 0; i < count; i++) {
      const p = all[of[i]]; if (!p || p.role === ROLE.FALL) continue
      const tiny = p.size < whole, crowd = cell > size * PATCH * 1.2, k = !tiny ? `${p.id},${floor(P[i * 3] / cell)},${floor(P[i * 3 + 1] / cell)},${floor(P[i * 3 + 2] / cell)}` : crowd ? `${p.role},${floor(p.lo[0] / cell)},${floor(p.lo[1] / cell)},${floor(p.lo[2] / cell)}` : p.id
      let id = ids.get(k); if (id === undefined) ids.set(k, id = nodes++); node[i] = id
    }
    if (nodes <= MOST) break; cell *= 1.3
  }
  const N = nodes, C = new Float64Array(N * 3), mass = new Int32Array(N), thick = new Float32Array(N), leaf = new Float32Array(N), along = new Float32Array(N), lo = new Float32Array(N).fill(1e9), wide = new Float32Array(N), piece = new Int32Array(N).fill(-1), role = new Uint8Array(N)
  for (let i = 0; i < count; i++) {
    const k = node[i]; if (k < 0) continue; const p = all[of[i]], j = i * 4, r = hypot(P[i * 3] - R[j] * box, P[i * 3 + 1] - R[j + 1] * box, P[i * 3 + 2] - R[j + 2] * box)
    mass[k]++; for (let a = 0; a < 3; a++) C[k * 3 + a] += P[i * 3 + a]; if (P[i * 3 + 1] < lo[k]) lo[k] = P[i * 3 + 1]
    piece[k] = p.id; role[k] = p.role; leaf[k] += p.role === ROLE.LEAF || p.role === ROLE.FLOWER || p.role === ROLE.SPORE || p.list === 2 ? 1 : 0; along[k] += d.skin[j + 3] / 255; wide[k] += !p.part && r < size * 0.12 ? r : -1
  }
  const pos = new Float32Array(N * 3)
  for (let k = 0; k < N; k++) { for (let a = 0; a < 3; a++) pos[k * 3 + a] = C[k * 3 + a] / mass[k]; leaf[k] = leaf[k] / mass[k]; along[k] /= mass[k] }
  // How thick each patch is: round a stem the distance to its middle line, else how far its skin lies from its own middle, flat things by their list.
  const far = new Float32Array(N); for (let i = 0; i < count; i++) { const k = node[i]; if (k >= 0) far[k] += hypot(P[i * 3] - pos[k * 3], P[i * 3 + 1] - pos[k * 3 + 1], P[i * 3 + 2] - pos[k * 3 + 2]) }
  for (let k = 0; k < N; k++) { const w = wide[k] / mass[k]; thick[k] = (w > 0 ? w : far[k] / mass[k] * 0.5) * (1 - 0.92 * leaf[k]) / size }
  // Links: where a triangle crosses from patch to patch, and where a piece grows out of another.
  const links = new Map(), link = (a, b) => { if (a < 0 || b < 0 || a === b) return; const k = a < b ? a * N + b : b * N + a; links.set(k, (links.get(k) ?? 0) + 1) }
  for (let t = 0; t < I.length; t += 3) { const a = node[I[t]], b = node[I[t + 1]], c = node[I[t + 2]]; link(a, b); link(b, c); link(a, c) }
  for (let i = 0; i < count; i++) if (at[i] !== i) link(node[i], node[at[i]])
  for (const p of all) { let n = 0; for (const [, v, gap, own] of p.links) { if (n && gap > size * 0.006 || n > 5) continue; link(node[own ?? p.foot], node[v]); n++ } }
  // Whatever floats free of the rest (a yolk in its sac, a drop) hangs on the nearest thing that does not.
  const up = Int32Array.from({ length: N }, (_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, cells3 = new Map(), cellOf = k => [0, 1, 2].map(a => floor(pos[k * 3 + a] / cell / 1.5)), name = (x, y, z) => (x * 4099 + y) * 4099 + z
  for (const k of links.keys()) up[find(floor(k / N))] = find(k % N)
  const weight = new Float64Array(N); let main = 0; for (let k = 0; k < N; k++) { const f = find(k); weight[f] += mass[k] * (role[k] === ROLE.STEM ? 3 : 1); if (weight[f] > weight[main]) main = f; const q = name(...cellOf(k)), l = cells3.get(q); l ? l.push(k) : cells3.set(q, [k]) }
  for (let pass = 0; pass < 6; pass++) { // two loose groups may find each other first: again, until they hang on the plant
    const loose = new Map(); for (let k = 0; k < N; k++) { const f = find(k); if (f === find(main)) continue; const [x, y, z] = cellOf(k); for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) for (let c = -2; c < 3; c++) for (const j of cells3.get(name(x + a, y + b, z + c)) ?? []) { if (find(j) === f) continue; const s = (pos[k * 3] - pos[j * 3]) ** 2 + (pos[k * 3 + 1] - pos[j * 3 + 1]) ** 2 + (pos[k * 3 + 2] - pos[j * 3 + 2]) ** 2, was = loose.get(f); if (!was || s < was[0]) loose.set(f, [s, k, j]) } }
    if (!loose.size) break; for (const [, k, j] of loose.values()) { link(k, j); up[find(k)] = find(j) }
  }
  const ends = [...links.keys()].sort((a, b) => a - b), first = new Int32Array(N + 1); for (const k of ends) { first[floor(k / N) + 1]++; first[k % N + 1]++ } for (let k = 0; k < N; k++) first[k + 1] += first[k]
  const to = new Int32Array(first[N]), long = new Float32Array(first[N]), fill = first.slice(0, N)
  for (const k of ends) { const a = floor(k / N), b = k % N, l = hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]) / cell; long[fill[a]] = l; to[fill[a]++] = b; long[fill[b]] = l; to[fill[b]++] = a }
  // What hangs in the flame of each patch: patches a little above it that it is not linked to. Flat: pairs from, to.
  const grid = new Map(), g = cell * 2, key = (x, y, z) => (x * 4099 + y) * 4099 + z; for (let k = 0; k < N; k++) { const q = key(floor(pos[k * 3] / g), floor(pos[k * 3 + 1] / g), floor(pos[k * 3 + 2] / g)), l = grid.get(q); l ? l.push(k) : grid.set(q, [k]) }
  const overFirst = new Int32Array(N + 1), over = []
  for (let k = 0; k < N; k++) {
    const x = floor(pos[k * 3] / g), y = floor(pos[k * 3 + 1] / g), z = floor(pos[k * 3 + 2] / g), found = []
    for (let b = 0; b < 3; b++) for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const j of grid.get(key(x + a, y + b, z + c)) ?? []) { const up = (pos[j * 3 + 1] - pos[k * 3 + 1]) / cell, side = hypot(pos[j * 3] - pos[k * 3], pos[j * 3 + 2] - pos[k * 3 + 2]) / cell; if (up > 0.4 && up < 4 && side < 0.6 + up * 0.35) found.push([up + side * 2, j]) }
    found.sort((a, b) => a[0] - b[0] || a[1] - b[1]); for (const [, j] of found.slice(0, 5)) over.push(j); overFirst[k + 1] = over.length
  }
  // How far along the sap each patch is from the ground, 0..1, and what feeds it: the way things break off and dry out.
  const rise = new Float64Array(N).fill(1e9), feed = new Int32Array(N).fill(-1), heap = [], low = Float32Array.from(lo), floorY = max(0, d.min[1]) + size * 0.02
  const push = (c, v) => { let i = heap.push([c, v]) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; for (let i = 0; ;) { let m = i; for (const c of [i * 2 + 1, i * 2 + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m } } return t }
  let least = 0; for (let k = 0; k < N; k++) if (lo[k] < lo[least]) least = k
  for (let k = 0; k < N; k++) if (lo[k] <= floorY && leaf[k] < 0.5 || k === least) { rise[k] = 0; push(0, k) }
  let top = 0; const reach = () => { while (heap.length) { const [c, k] = pop(); if (c > rise[k]) continue; top = max(top, c); for (let e = first[k]; e < first[k + 1]; e++) { const j = to[e], n = c + long[e]; if (n < rise[j] - 1e-6) { rise[j] = n; feed[j] = k; push(n, j) } } } }
  reach(); for (let k = 0; k < N; k++) if (rise[k] > 1e8) { rise[k] = top; push(top, k); reach() } // pieces that touch nothing: held up by nothing we can see
  for (let k = 0; k < N; k++) rise[k] /= top || 1
  // Which patches each vertex listens to, nearest first, and how much: fading to nothing before the list changes, so nothing jumps.
  const ids = new Uint16Array(count * NEAR), share = new Uint16Array(count * NEAR), R2 = (cell * 1.45) ** 2, pick = []
  for (let i = 0; i < count; i++) {
    const k = node[i], j = i * NEAR; if (k < 0) continue; pick.length = 0; let sum = 0
    const see = (q, own) => { const s = max(own ? 0.02 : 0, 1 - ((P[i * 3] - pos[q * 3]) ** 2 + (P[i * 3 + 1] - pos[q * 3 + 1]) ** 2 + (P[i * 3 + 2] - pos[q * 3 + 2]) ** 2) / R2) ** 2; if (s > 0) pick.push([s, q]) }
    see(k, true); if (all[of[i]].size >= cell * 1.4) for (let e = first[k]; e < first[k + 1]; e++) if (piece[to[e]] === piece[k]) see(to[e], false)
    pick.sort((a, b) => b[0] - a[0] || a[1] - b[1]); const m = min(NEAR, pick.length); for (let q = 0; q < m; q++) sum += pick[q][0]
    for (let q = 0; q < NEAR; q++) { ids[j + q] = q < m ? pick[q][1] : k; share[j + q] = q < m ? round(pick[q][0] / sum * 65535) : 0 }
  }
  return { count: N, at: pos, thick, leaf, along, low, role, mass, piece, cell, size, first, to, long, over: Int32Array.from(over), overFirst, rise, feed, node, ids, share, height: d.height, floor: floorY, triangles: I.length / 3, area: sqrt(N) }
}
/** The patch nearest a point of the plant's own space. */
export function patchAt(net, p, ok = null) {
  let best = -1, least = Infinity; for (let k = 0; k < net.count; k++) { if (ok && !ok(k)) continue; const s = (net.at[k * 3] - p[0]) ** 2 + (net.at[k * 3 + 1] - p[1]) ** 2 + (net.at[k * 3 + 2] - p[2]) ** 2; if (s < least) { least = s; best = k } } return best
}
