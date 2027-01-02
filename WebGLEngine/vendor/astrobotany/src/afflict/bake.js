// An affliction frozen in one moment, as ordinary mesh data: colours, curled leaves, what is gone, and what has grown. So it goes through
// every export (GLB, FBX, OBJ, USDZ, PLY, STL, LODs, kits) and any other tool that takes a plant.
import { pivot, ROLE } from '../motion.js'
import { growthsOf, grownAt } from './growth.js'
import { STRAINS } from './kinds.js'
import { networkOf } from './network.js'
import { createAffliction, STATE } from './sim.js'
import { curlLeaf, grainAt, paintSkin, ramp } from './skin.js'

const { hypot, max, min, round, sqrt } = Math
const LISTS = [['position', 3], ['normal', 3], ['ink', 4], ['glow', 4], ['skin', 4], ['bind', 4], ['root', 4], ['ride', 4], ['rise', 4], ['hyper', 4]]

/**
 * afflictMesh(meshData, { kind, strain, amount = 0.5, from, seed, env, growths = 1, fine = 1 }) -> new mesh data; the input is not changed.
 *   amount 0..1: how far it has got, 0 just begun, 1 as far as this plant lets it. from: a point in the plant's own space (metres), 'ground', or fractions
 *   { share: [x, y, z] } of its box; left out, fire and sickness begin low on the stem and ice comes from the ground. state: a createAffliction() of the same
 *   mesh to bake as it stands, instead of amount. growths: how many growths, 0 for none. fine: how finely burnt and sick skin is cut so its cracks are sharp, 0 leaves the triangles as they are. Carries afflicted: { kind, strain, amount, share, how, why }.
 */
export function afflictMesh(d, options = {}) {
  const { amount = 0.5, from = null, env = {}, growths = 1, fine = 1 } = options
  if (!options.state && !(amount > 0) || !d.count) return d
  const net = networkOf(d), a = options.state ?? played(d, options, amount, from, env); return bakeState(d, a, net, { growths, fine })
}
/** Where it begins when nobody says. */
export function beginAt(d, kind, from) {
  if (from === 'ground' || Array.isArray(from)) return from; if (from?.share) return [0, 1, 2].map(c => d.min[c] + (d.max[c] - d.min[c]) * from.share[c]); if (kind === 'freeze') return 'ground'
  const net = networkOf(d); let best = 0, least = Infinity; for (let k = 0; k < net.count; k++) { if (net.role[k] === ROLE.ROOT || net.leaf[k] > 0.5) continue; const s = hypot(net.at[k * 3], (net.at[k * 3 + 1] - net.floor - d.height * 0.06) * 2, net.at[k * 3 + 2] - d.height * 0.05); if (s < least) { least = s; best = k } } return [net.at[best * 3], net.at[best * 3 + 1], net.at[best * 3 + 2]]
}
const lasts = new WeakMap()
/** The same affliction played up to a share of its whole course. How long that is, is worked out once per plant, kind and start. */
function played(d, o, amount, from, env) {
  const make = () => { const a = createAffliction(d, o); a.start(beginAt(d, a.kind, from)); return a }, a = make(), key = JSON.stringify([a.kind, a.strain, a.seed, from, env, o.pace ?? 1]); let m = lasts.get(d); if (!m) lasts.set(d, m = new Map())
  if (!m.has(key)) { const t = make(); let s = 0, most = 0, end = 0; while (!t.settled && s < 400) { t.step(0.5, env); s += 0.5; const q = t.share, now = q.taken + q.burning; if (q.taken > most + 0.002) { most = q.taken; end = s } if (a.kind === 'burn' && s > end + 25 && now < most + 0.02) break } m.set(key, { end: max(1, end), curve: 0 }) }
  const { end } = m.get(key), T = end * (0.03 + 0.97 * min(1, amount)) + (a.kind === 'burn' ? 14 * ramp(0.93, 1, amount) : 0); for (let s = 0; s < T; s += 0.1) a.step(0.1, env); return a
}

/** Cut the triangles the affliction has reached until they can carry its cracks. New points lie on the old edges, so nothing opens. Returns the
 *  plant with more vertices, and what each vertex is going through (6 numbers). most: how many triangles may be added. */
function refined(d, a, net, size, most) {
  const n0 = d.count, s = [], keep = LISTS.filter(([k]) => d[k]), A = Object.fromEntries(keep.map(([k]) => [k, d[k]])), all = v => { const q = a.at(v); return [q.char, q.fire, q.ice, q.sick, q.gone, q.scar] }, node = Array.from(net.node), whole = [], hit = []
  for (let i = 0; i < n0; i++) { const q = all(i); s.push(q); hit.push(q[0] + q[1] + q[2] + q[3] + q[5] > 0.01 ? 1 : 0); whole.push(net.share[i * 4] > 65000 ? 1 : 0) }
  const made = Object.fromEntries(keep.map(([k]) => [k, []])), get = (k, w, i, c) => i < n0 ? A[k][i * w + c] : made[k][(i - n0) * w + c], mids = new Map(); let n = n0, added = 0
  const mid = (x, y) => { const key = x < y ? x * 8388608 + y : y * 8388608 + x; let m = mids.get(key); if (m !== undefined) return m; m = n++; mids.set(key, m); const by = x < n0 ? x : y; for (const [k, w] of keep) for (let c = 0; c < w; c++) { const u = get(k, w, x, c), v = get(k, w, y, c); made[k].push(k === 'position' ? (u + v) / 2 : k === 'normal' ? (u + v) / 2 : k === 'root' || k === 'ride' || k === 'rise' || k === 'hyper' ? get(k, w, by, c) : round((u + v) / 2)) } const o = made.normal.length - 3, l = hypot(made.normal[o], made.normal[o + 1], made.normal[o + 2]) || 1; for (let c = 0; c < 3; c++) made.normal[o + c] /= l; s.push(s[x].map((v, c) => (v + s[y][c]) / 2)); hit.push(hit[x] | hit[y]); node.push(node[by]); whole.push(whole[by]); return m }
  const lists = [[], [], []], ends = [0, d.solidCount, d.solidCount + d.thinCount, d.index.length], far = (x, y) => (get('position', 3, x, 0) - get('position', 3, y, 0)) ** 2 + (get('position', 3, x, 1) - get('position', 3, y, 1)) ** 2 + (get('position', 3, x, 2) - get('position', 3, y, 2)) ** 2, big = size * size
  const cut = (l, x, y, z, deep) => {
    if (deep && added < most && (hit[x] || hit[y] || hit[z])) { // longest edge first, by a rule both neighbours share, so cuts meet
      const a1 = far(x, y), b1 = far(y, z), c1 = far(z, x), L = max(a1, b1, c1); if (L > big) { added++; if (a1 === L) { const m = mid(x, y); cut(l, x, m, z, deep - 1); cut(l, m, y, z, deep - 1) } else if (b1 === L) { const m = mid(y, z); cut(l, x, y, m, deep - 1); cut(l, x, m, z, deep - 1) } else { const m = mid(z, x); cut(l, x, y, m, deep - 1); cut(l, m, y, z, deep - 1) } return }
    } lists[l].push(x, y, z)
  }
  for (let l = 0; l < 3; l++) for (let t = ends[l]; t < ends[l + 1]; t += 3) cut(l, d.index[t], d.index[t + 1], d.index[t + 2], l === 0 ? 8 : 0)
  const out = { ...d, count: n, index: Uint32Array.from([...lists[0]].concat(lists[1], lists[2])), solidCount: lists[0].length, thinCount: lists[1].length, glassCount: lists[2].length }
  for (const [k, w] of keep) { const o = new A[k].constructor(n * w); o.set(A[k]); o.set(made[k], n0 * w); out[k] = o } return { d: out, s, node, whole }
}

function bakeState(d0, a, net, { growths, fine = 1 }) {
  const fineness = net.size * 0.0085 / max(0.25, fine), { d, s: states, node, whole } = refined(d0, a, net, fine > 0 ? fineness : Infinity, max(20000, min(140000, d0.triangles * 1.2)))
  const { position: P, normal: N, count: n } = d, strain = a.strain ?? null, kind = a.kind, out = {}; for (const [k] of LISTS) if (d[k]) out[k] = d[k].slice()
  // Cracks no finer than the mesh can carry, or they turn into confetti.
  let edge = 0, m = 0; for (let t = 0; t < d.index.length; t += 3 * max(1, round(d.index.length / 9000))) { const i = d.index[t] * 3, j = d.index[t + 1] * 3; edge += hypot(P[i] - P[j], P[i + 1] - P[j + 1], P[i + 2] - P[j + 2]); m++ } const f = min(34 / net.size, 0.36 / max(1e-6, fine > 0 ? min(fineness, edge / m) : edge / m)), own = (a.seed % 97) * 3.1, dead = new Uint8Array(n), wide = max(d.max[0] - d.min[0], d.max[2] - d.min[2]) / 2 || 1, wilts = kind === 'infect' ? 1 : 0
  for (let i = 0; i < n; i++) {
    const [char, fire, ice, sick, gone, scar] = states[i], s = { char, fire, ice, sick, gone, scar }, j = i * 4; if (s.char + s.fire + s.ice + s.sick + s.gone + s.scar < 0.004) continue; const k = node[i], rim = d.skin[j + 3] / 255
    const g = grainAt(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], f, N[i * 3 + 1], max(rim, ramp(0.5, 1, hypot(P[i * 3], P[i * 3 + 2]) / wide)), own), sq = (o, c) => (o[j + c] / 255) ** 2, q = paintSkin(s, g, [sq(d.ink, 0), sq(d.ink, 1), sq(d.ink, 2)], [sq(d.glow, 0), sq(d.glow, 1), sq(d.glow, 2)], d.glow[j + 3] / 255, d.skin[j] / 255, d.skin[j + 1] / 255, d.skin[j + 2] / 255, strain)
    for (let c = 0; c < 3; c++) { out.ink[j + c] = round(sqrt(min(1, max(0, q.ink[c]))) * 255); out.glow[j + c] = round(sqrt(min(1, max(0, q.glow[c]))) * 255) } out.glow[j + 3] = round(q.amount * 255); out.skin[j] = round(q.soft * 255); out.skin[j + 1] = round(q.gloss * 255); out.skin[j + 2] = round(q.pearl * 255)
    if (s.gone > 0.97) dead[i] = 1
    const stiff = 1 - 0.94 * ramp(0.25, 0.8, s.ice); if (stiff < 1) { out.bind[j] = round(out.bind[j] * stiff); out.bind[j + 2] = round(out.bind[j + 2] * stiff) } // ice holds it still
    if (d.root[j + 3] > 0 && net.leaf[k] > 0.4 && (s.char > 0.1 || s.gone > 0 || s.sick > 0.3 && wilts)) { const v = pivot(d, i), [p, w] = curlLeaf([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], v.r, v.a, rim, s, !!whole[i], wilts); for (let c = 0; c < 3; c++) { out.position[i * 3 + c] = p[c]; out.normal[i * 3 + c] = w[c] } }
  }
  const extra = growths > 0 && (kind === 'freeze' || strain) ? growthsOf(d0, net, kind === 'freeze' ? 'freeze' : strain, { seed: a.seed, rich: growths }) : null, lists = [[], [], []], ends = [0, d.solidCount, d.solidCount + d.thinCount, d.index.length]
  for (let l = 0; l < 3; l++) for (let t = ends[l]; t < ends[l + 1]; t += 3) { const x = d.index[t], y = d.index[t + 1], z = d.index[t + 2]; if (dead[x] && dead[y] && dead[z]) continue; lists[l].push(x, y, z) }
  // Growths that have come up, at the size they have reached.
  let count = n; if (extra) {
    const size = new Float32Array(extra.count), to = new Int32Array(extra.count).fill(-1), cache = new Map(), level = v => { let q = cache.get(v); if (q === undefined) { const s = a.at(v); cache.set(v, q = (kind === 'freeze' ? s.ice : s.sick) * (1 - s.gone) * (1 - ramp(0.3, 0.8, s.char))) } return q }
    for (let i = 0; i < extra.count; i++) size[i] = grownAt(level(extra.host[i]), extra.from[i]); const used = [], E = extra.index, stops = [0, extra.solidCount, extra.solidCount + extra.thinCount, E.length]
    for (let l = 0; l < 3; l++) for (let t = stops[l]; t < stops[l + 1]; t += 3) { if (size[E[t]] < 0.03 && size[E[t + 1]] < 0.03 && size[E[t + 2]] < 0.03) continue; for (let c = 0; c < 3; c++) { const v = E[t + c]; if (to[v] < 0) { to[v] = count++; used.push(v) } lists[l].push(to[v]) } }
    for (const [k, w] of LISTS) { if (!out[k]) continue; const b = new out[k].constructor(count * w); b.set(out[k]); for (const v of used) for (let c = 0; c < w; c++) b[to[v] * w + c] = extra[k][v * w + c]; if (k === 'position') for (const v of used) for (let c = 0; c < 3; c++) b[to[v] * 3 + c] = extra.foot[v * 3 + c] + (extra.position[v * 3 + c] - extra.foot[v * 3 + c]) * size[v]; if (k === 'bind' && kind === 'freeze') for (const v of used) { const h = extra.host[v] * 4; b[to[v] * 4] = out.bind[h]; b[to[v] * 4 + 2] = out.bind[h + 2] } out[k] = b }
  }
  const lo = [...d.min], hi = [...d.max]; for (let i = n; i < count; i++) for (let c = 0; c < 3; c++) { const v = out.position[i * 3 + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v }
  const index = new Uint32Array(lists[0].length + lists[1].length + lists[2].length); index.set(lists[0]); index.set(lists[1], lists[0].length); index.set(lists[2], lists[0].length + lists[1].length); const how = kind === 'infect' ? a.susceptible.infect[strain] : a.susceptible[kind]
  // The plant's own lamp goes out with what it lit; fire lights another.
  let lamp = d.lamp; { const p = [0, 0, 0], c = [0, 0, 0]; let w = 0; for (let i = 0; i < count; i += 3) { const q = out.glow[i * 4 + 3] / 255; if (!q) continue; w += q; for (let k = 0; k < 3; k++) { p[k] += q * out.position[i * 3 + k]; c[k] += q * (out.glow[i * 4 + k] / 255) ** 2 } } lamp = w ? { p: p.map(x => x / w), color: c.map(x => x / w), power: min(1, w * 3 / count * 4), spread: d.height } : null }
  return { ...d, ...out, count, index, triangles: index.length / 3, solidCount: lists[0].length, thinCount: lists[1].length, glassCount: lists[2].length, min: lo, max: hi, lamp, afflicted: { kind, ...(strain ? { strain } : {}), share: a.share, how: how.how, why: how.why } }
}
