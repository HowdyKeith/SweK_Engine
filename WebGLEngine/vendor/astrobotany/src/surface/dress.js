// Where a surface lies on a plant. No UVs: every vertex gets a place in its own part's frame, measured in tiles: along the limb it belongs
// to (bends straightened out), or along its leaf, petal or fruit. So patterns run with the growth, follow every bend, stay put while the
// plant sways, and have no seam. Three-free; the same numbers feed the shader and the exporter.
import { ROLE } from '../motion.js'
import { findLimbs } from '../pipeline/limbs.js'
import { recipeOf } from './tile.js'

const TILES = 2.6 // a tile is this many stem radii across: two or three of them go round a stem
export const ORGANS = ['stem', 'leaf', 'flower', 'fruit']
/** Which of the four suits an organ role wears. */
export const suitFor = role => role === ROLE.LEAF || role === ROLE.FALL ? 1 : role === ROLE.FLOWER || role === ROLE.SPORE ? 2 : role === ROLE.FRUIT ? 3 : 0
export const roleOf = (d, i) => { const c = d.rise[i * 4 + 3]; return ((c < 0 ? c + 65535 : c) % 32) >> 2 }

const kept = new WeakMap(), hash = i => { let h = Math.imul(i + 1, 374761393); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
/**
 * dress(meshData, suit) -> { lay, lie, span, tile }. lay: Int16 x 4 a vertex: the place in tiles / span, and how much of the relief to show
 * (0 where two frames meet, so nothing tears). lie: Int16 x 4: the normal in that frame, and metres a tile / tile. suit: { stem, leaf, flower, fruit }.
 */
export function dress(d, suit) {
  const key = ORGANS.map(k => recipeOf(suit[k]).tile).join(), old = kept.get(d); if (old?.key === key) return old
  const n = d.count, P = d.position, M = d.normal, I = d.index, H = Math.max(0.01, d.height), size = ORGANS.map(k => recipeOf(suit[k]).tile), at = new Float32Array(n * 3), nor = new Float32Array(n * 3), tile = new Float32Array(n), show = new Float32Array(n).fill(1), role = new Uint8Array(n)
  for (let i = 0; i < n; i++) role[i] = roleOf(d, i)
  // Limbs: a frame carried along each middle line without twisting, and the length walked, counted in tiles.
  const found = d.rise && findLimbs(d), limbs = found?.limbs ?? [], thick = Math.max(...limbs.map(l => Math.max(...l.radii)), H * 0.004), frames = []
  limbs.forEach((l, k) => {
    const m = l.points.length, up = limbs[l.parent] && frames[l.parent], r = Float32Array.from(l.radii); for (let pass = 0; pass < 4; pass++) for (let i = 1; i < m - 1; i++) r[i] = (r[i - 1] + r[i] * 2 + r[i + 1]) / 4
    let X = up ? up.x[near(up, l.at)] : [1, 0, 0], y = 0; const f = { cum: l.cum, p: l.points, x: [], t: [], z: [], y: [], s: [], r }
    for (let i = 0; i < m; i++) {
      const a = l.points[Math.max(0, i - 1)], b = l.points[Math.min(m - 1, i + 1)]; let T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = Math.hypot(...T); T = q > 1e-9 ? T.map(v => v / q) : f.t[i - 1] ?? [0, 1, 0]
      const g = X[0] * T[0] + X[1] * T[1] + X[2] * T[2]; let N = X.map((v, c) => v - T[c] * g); q = Math.hypot(...N); if (q < 1e-3) { N = Math.abs(T[1]) < 0.9 ? [T[2], 0, -T[0]] : [1, 0, 0]; q = Math.hypot(...N) } X = N.map(v => v / q)
      const s = Math.max(H * 0.006, TILES * size[0] * Math.max(r[i], thick * 0.06) ** 0.65 * thick ** 0.35); if (i) y += (l.cum[i] - l.cum[i - 1]) * 2 / (s + f.s[i - 1])
      f.t.push(T); f.x.push(X); f.z.push([X[1] * T[2] - X[2] * T[1], X[2] * T[0] - X[0] * T[2], X[0] * T[1] - X[1] * T[0]]); f.s.push(s); f.y.push(y + hash(k) * 0.999)
    }
    frames.push(f)
  })
  // Everything else, piece by piece: a leaf, a petal, a bead. Pieces are found by walking the triangles.
  const grains = new Map(), top = new Int32Array(n).map((_, i) => i), find = i => { while (top[i] !== i) i = top[i] = top[top[i]]; return i }
  for (let t = 0; t < I.length; t += 3) { const a = find(I[t]), b = find(I[t + 1]), c = find(I[t + 2]); if (b !== a) top[b] = a; if (c !== a) top[find(c)] = a }
  const rigid = new Set(), limbed = i => found && found.limbOf[i] >= 0 && role[i] < ROLE.LEAF && !(d.root[i * 4 + 3] > 0), bodyish = i => limbed(i) && !rigid.has(find(i)), pieces = new Map()
  // A body whose rings hop from limb to limb (a lump, a net, a folded cap) is laid in one stiff frame instead, with the grain of its limbs.
  { const bad = new Map(), all = new Map(), grain = new Map(); for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (!limbed(a)) continue; const k = find(a), l = found.limbOf, s = found.sOf, e = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]) + Math.hypot(P[a * 3] - P[c * 3], P[a * 3 + 1] - P[c * 3 + 1], P[a * 3 + 2] - P[c * 3 + 2]), w = e * e; all.set(k, (all.get(k) ?? 0) + w); if (l[a] !== l[b] || l[a] !== l[c] || Math.abs(s[a] - s[b]) + Math.abs(s[a] - s[c]) > e * 1.6) bad.set(k, (bad.get(k) ?? 0) + w); const f = frames[l[a]], g = grain.get(k) ?? [0, 0]; g[0] += f.s[near(f, s[a])] * w; g[1] += w; grain.set(k, g) } for (const [k, w] of bad) if (w > all.get(k) * 0.12) { rigid.add(k); grains.set(k, grain.get(k)[0] / grain.get(k)[1]) } }
  for (let i = 0; i < n; i++) {
    if (bodyish(i)) continue; const k = find(i); let p = pieces.get(k); if (!p) pieces.set(k, p = { n: 0, i, c: [0, 0, 0], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], a: [0, 0, 0], wa: 0, m: [0, 0, 0, 0, 0, 0] })
    const w = d.skin[i * 4 + 3] / 255; p.n++; p.wa += w; for (let c = 0; c < 3; c++) { const v = P[i * 3 + c]; p.c[c] += v; p.a[c] += v * w; if (v < p.lo[c]) p.lo[c] = v; if (v > p.hi[c]) p.hi[c] = v }
    const x = M[i * 3], y = M[i * 3 + 1], z = M[i * 3 + 2]; p.m[0] += x * x; p.m[1] += y * y; p.m[2] += z * z; p.m[3] += x * y; p.m[4] += y * z; p.m[5] += x * z
  }
  for (const [k, p] of pieces) {
    p.c = p.c.map(v => v / p.n); const wm = p.wa / p.n, big = Math.max(H * 0.002, Math.hypot(...p.hi.map((v, c) => v - p.lo[c])))
    // Its axis: the way its own 'along' climbs; failing that the axis it hangs on.
    let T = p.a.map((v, c) => v / p.n - p.c[c] * wm), q = Math.hypot(...T); if (q < big * 0.004) { T = d.root[p.i * 4 + 3] > 0 ? axisOf(d.root[p.i * 4 + 3]) : [0, 1, 0]; q = Math.hypot(...T) } T = T.map(v => v / q)
    let X = Math.abs(T[1]) < 0.9 ? [T[2], 0, -T[0]] : [1, 0, 0]; const g = X[0] * T[0] + X[1] * T[1] + X[2] * T[2]; X = X.map((v, c) => v - T[c] * g); q = Math.hypot(...X); X = X.map(v => v / q); let Z = [X[1] * T[2] - X[2] * T[1], X[2] * T[0] - X[0] * T[2], X[0] * T[1] - X[1] * T[0]]
    // Turned so that its broad face lies in one plane of the frame: a blade then reads one picture, not a mix of two.
    const m = p.m, on = (a, b) => a[0] * b[0] * m[0] + a[1] * b[1] * m[1] + a[2] * b[2] * m[2] + (a[0] * b[1] + a[1] * b[0]) * m[3] + (a[1] * b[2] + a[2] * b[1]) * m[4] + (a[0] * b[2] + a[2] * b[0]) * m[5], turn = 0.5 * Math.atan2(2 * on(X, Z), on(Z, Z) - on(X, X)), c = Math.cos(turn), s = Math.sin(turn)
    p.x = X.map((v, i) => v * c - Z[i] * s); p.z = Z.map((v, i) => v * c + X[i] * s); p.t = T; p.s = grains.get(k) ?? Math.max(H * 0.004, 0.6 * size[suitFor(role[p.i])] * big ** 0.75 * (H * 0.12) ** 0.25); p.o = [hash(k), hash(k + 7), hash(k + 13)]
  }
  for (let i = 0; i < n; i++) {
    const j = i * 3; let X, T, Z, C, s, o0 = 0, o1 = 0, o2 = 0
    if (bodyish(i)) {
      const f = frames[found.limbOf[i]], S = found.sOf[i], k = Math.min(f.p.length - 2, near(f, S)), u = Math.max(0, Math.min(1, (S - f.cum[k]) / Math.max(1e-9, f.cum[k + 1] - f.cum[k]))), lerp = (a, b) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
      X = lerp(f.x[k], f.x[k + 1]); T = lerp(f.t[k], f.t[k + 1]); Z = lerp(f.z[k], f.z[k + 1]); C = lerp(f.p[k], f.p[k + 1]); s = f.s[k] + (f.s[k + 1] - f.s[k]) * u; o1 = f.y[k] + (f.y[k + 1] - f.y[k]) * u
    } else { const p = pieces.get(find(i)); X = p.x; T = p.t; Z = p.z; C = p.c; s = p.s; [o0, o1, o2] = p.o }
    const x = P[j] - C[0], y = P[j + 1] - C[1], z = P[j + 2] - C[2], a = M[j], b = M[j + 1], c = M[j + 2]
    at[j] = (x * X[0] + y * X[1] + z * X[2]) / s + o0; at[j + 1] = (x * T[0] + y * T[1] + z * T[2]) / s + o1; at[j + 2] = (x * Z[0] + y * Z[1] + z * Z[2]) / s + o2
    const e = a * X[0] + b * X[1] + c * X[2], g = a * T[0] + b * T[1] + c * T[2], h = a * Z[0] + b * Z[1] + c * Z[2], l = Math.hypot(e, g, h) || 1; nor[j] = e / l; nor[j + 1] = g / l; nor[j + 2] = h / l; tile[i] = s
  }
  // Where a triangle runs from one frame into another its places do not match its size: the relief lets go there.
  for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = I[t + e], b = I[t + (e + 1) % 3], real = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]), flat = Math.hypot(at[a * 3] - at[b * 3], at[a * 3 + 1] - at[b * 3 + 1], at[a * 3 + 2] - at[b * 3 + 2]) * (tile[a] + tile[b]) / 2
    if (flat > real * 2.4 + H * 1e-4) for (let c = 0; c < 3; c++) show[I[t + c]] = 0
  }
  let span = 1, most = 1e-6; for (let i = 0; i < n * 3; i++) { const v = Math.abs(at[i]); if (v > span) span = v } for (let i = 0; i < n; i++) if (tile[i] > most) most = tile[i]
  const lay = new Int16Array(n * 4), lie = new Int16Array(n * 4), q = v => Math.round(Math.max(-1, Math.min(1, v)) * 32767)
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { lay[i * 4 + c] = q(at[i * 3 + c] / span); lie[i * 4 + c] = q(nor[i * 3 + c]) } lay[i * 4 + 3] = q(show[i]); lie[i * 4 + 3] = q(tile[i] / most) }
  const out = { key, lay, lie, span, tile: most }; kept.set(d, out); return out
}
/** The stretch of a middle line that holds s. */
const near = (f, s) => { let a = 0, b = f.cum.length - 1; while (b - a > 1) { const m = a + b >> 1; if (f.cum[m] > s) b = m; else a = m } return a }
/** The packed pivot axis, as mesh.js folds it. */
const axisOf = w => { const u = Math.floor(w / 256) / 127 * 2 - 1, v = w % 256 / 255 * 2 - 1, y = 1 - Math.abs(u) - Math.abs(v); return y >= 0 ? [u, y, v] : [(1 - Math.abs(v)) * (u < 0 ? -1 : 1), y, (1 - Math.abs(u)) * (v < 0 ? -1 : 1)] }
