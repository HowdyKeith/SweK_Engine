// Turning a plant through the fourth dimension. Three-free; src/three/fourth.js repeats warpAt() as a shader: change both together.
//
// Every vertex gets a real fourth coordinate w, continuous over the whole plant, so touching parts stay touching. What you see is
// the plant's shadow in our space while it turns through a plane made of one of our directions (e) and the fourth:
//     e' = e cos a - w sin a,   w' = e sin a + w cos a,   then the view from an eye out along w (nearer in w is larger).
// At a = 0 that is exactly the plant that grew. That part is plain mathematics, done to every point.
// What is chosen: how far each part leans into w (field() below, or a family's own), and that limbs are round in all four
// directions, as a tube is in three. A flat 3D body turned edge on would be a paper cut-out; a round 4D limb stays round, so its
// skin is carried by its middle line: each vertex knows how thick the limb is there (rho) and which way the limb runs (along).
import { clamp, smooth } from '../core/math.js'

const { abs, atan2, cos, hypot, max, min, sin, sqrt, PI } = Math
export const FOURTH = { amount: 0.6, bend: 0.4, turn: 0, slice: null, speed: 0, hold: 0.25, plane: 'drift', view: 'turn', tint: 0.5, thick: 0.16, eye: 2.4, centre: 0 }
/** The whole option object from what a genome or a switch gives: true, a number (amount) or some of the fields. null when off. */
export function fourthOf(f, base = null) {
  if (f === false || f === 0 || (!f && !base)) return null
  const o = { ...FOURTH, ...base, ...(typeof f === 'number' ? { amount: f } : f && typeof f === 'object' ? f : {}) }
  o.view = o.view === 'slice' || (typeof f === 'object' && f && f.slice != null && f.view !== 'turn') ? 'slice' : 'turn'; o.slice = +o.slice || 0
  return o.amount > 0 || o.own ? o : null
}
/** What this mesh data is to do: its genome's switch over its family's own fourth dimension, or null. */
export const fourthIn = d => d.genome?.fourth === undefined && !d.body?.fourth ? null : fourthOf(d.genome.fourth, d.body?.fourth)
/** The size everything is measured in, metres: the furthest any point is from the foot. */
export const sizeOf = d => d.box

/**
 * Three slow waves through space, zero at the foot: how far the plant leans into w at x, and which way that changes.
 * out = [w, dw/dx, dw/dy, dw/dz]. s: the plant's own number (0..6.28), so each plant leans its own way.
 */
export function field(x, y, z, L, amount, bend, s, out) {
  const k = (1.7 + 2.3 * bend) / L, a = amount * 0.34 * L; let w = 0, gx = 0, gy = 0, gz = 0
  for (let i = 0; i < 3; i++) {
    const t = s + i * 2.0944, kx = cos(t) * k * (1 + i * 0.35), kz = sin(t) * k * (1 + i * 0.35), ky = (0.35 + 0.3 * i) * k * (i & 1 ? -1 : 1), f = s * (i + 1.7), h = a / (1 + i * 0.6), q = kx * x + ky * y + kz * z + f, c = cos(q) * h
    w += (sin(q) - sin(f)) * h; gx += kx * c; gy += ky * c; gz += kz * c
  }
  out[0] = w; out[1] = gx; out[2] = gy; out[3] = gz; return out
}

const lifted = new WeakMap()
/** The smallest eigenvalue of the symmetric matrix [[a, d, f], [d, b, e], [f, e, c]]: how little a cloud of points spreads its thinnest way. */
function least(a, b, c, d, e, f) {
  const m = (a + b + c) / 3, p = sqrt(((a - m) ** 2 + (b - m) ** 2 + (c - m) ** 2 + 2 * (d * d + e * e + f * f)) / 6); if (p < 1e-15) return m
  const A = (a - m) / p, B = (b - m) / p, C = (c - m) / p, D = d / p, E = e / p, F = f / p, r = (A * (B * C - E * E) - D * (D * C - E * F) + F * (D * E - B * F)) / 2
  return m + 2 * p * cos(Math.acos(clamp(r, -1, 1)) / 3 + 2 * PI / 3)
}
/**
 * lift4(meshData, fourth) -> { w, lean, along, rho, round, L }: the fourth coordinate of every vertex (at the limb's middle), how
 * w changes from there (3 a vertex), which way the limb runs (3), how thick it is (rho) and how much it is a limb at all (round:
 * 1 a stem or bead, 0 a leaf). null for a thinned-out sample of a plant. Limbs are found from the surface alone: where it bends round tightly there is a middle line
 * under it, one bend radius down. Works on any mesh data; kept until the plant or its lean changes.
 */
export function lift4(d, o) {
  const own = !!(o.own && d.hyper), key = own ? 'own' : `${o.amount} ${o.bend}`, had = lifted.get(d); if (had?.key === key) return had
  const n = d.count, P = d.position, N = d.normal, I = d.index, L = sizeOf(d), most = L * 0.13
  if (had?.key === 'none' || !had && (!I || P.length < n * 3 || N.length !== P.length || I.some(i => i >= n))) { lifted.set(d, { key: 'none' }); return null } // a sample of a plant, not a plant: nothing to read limbs from
  let base = had?.base
  if (!base) {
    // The tightest bend at each vertex, over its edges: k = (n1 - n0).(p1 - p0) / |p1 - p0|^2, and the way it bends.
    const K = new Float32Array(n), B = new Float32Array(n * 3), sum = new Float32Array(n), num = new Float32Array(n)
    const edge = (a, b) => {
      const i = a * 3, j = b * 3, x = P[j] - P[i], y = P[j + 1] - P[i + 1], z = P[j + 2] - P[i + 2], l = x * x + y * y + z * z; if (l < 1e-16) return
      const k = ((N[j] - N[i]) * x + (N[j + 1] - N[i + 1]) * y + (N[j + 2] - N[i + 2]) * z) / l
      if (k > K[a]) { K[a] = k; B[i] = x; B[i + 1] = y; B[i + 2] = z } if (k > K[b]) { K[b] = k; B[j] = x; B[j + 1] = y; B[j + 2] = z }
    }
    for (let t = 0; t < I.length; t += 3) { edge(I[t], I[t + 1]); edge(I[t + 1], I[t + 2]); edge(I[t + 2], I[t]) }
    const solid = new Uint8Array(n); for (let t = 0; t < d.solidCount; t++) solid[I[t]] = 1; for (let t = d.solidCount + d.thinCount; t < I.length; t++) solid[I[t]] = 1
    const along = new Float32Array(n * 3), rho = new Float32Array(n), round = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const j = i * 3, r = K[i] > 1e-9 ? 1 / K[i] : 1e9, f = solid[i] ? 1 - smooth(most * 0.7, most * 1.4, r) : 0; round[i] = f; rho[i] = f * min(r, most)
      let x = N[j + 1] * B[j + 2] - N[j + 2] * B[j + 1], y = N[j + 2] * B[j] - N[j] * B[j + 2], z = N[j] * B[j + 1] - N[j + 1] * B[j], l = hypot(x, y, z)
      if (l < 1e-12) { x = 0; y = 1; z = 0; l = 1 } if (y < 0) l = -l; along[j] = x / l; along[j + 1] = y / l; along[j + 2] = z / l
    }
    // A piece is no thicker than it is across at its thinnest: a gently curved solid leaf bends like a fat limb, but is none.
    const up = Int32Array.from({ length: n }, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }; for (let t = 0; t < I.length; t += 3) { const a = top(I[t]); up[top(I[t + 1])] = a; up[top(I[t + 2])] = a }
    const S = new Map(); for (let i = 0; i < n; i++) { const k = top(i), j = i * 3; let q = S.get(k); if (!q) S.set(k, q = new Float64Array(10)); const x = P[j], y = P[j + 1], z = P[j + 2]; q[0]++; q[1] += x; q[2] += y; q[3] += z; q[4] += x * x; q[5] += y * y; q[6] += z * z; q[7] += x * y; q[8] += y * z; q[9] += x * z }
    for (const [k, q] of S) { const m = q[0], x = q[1] / m, y = q[2] / m, z = q[3] / m; S.set(k, 1.25 * sqrt(3 * max(0, least(q[4] / m - x * x, q[5] / m - y * y, q[6] / m - z * z, q[7] / m - x * y, q[8] / m - y * z, q[9] / m - x * z)))) }
    for (let i = 0; i < n; i++) rho[i] = min(rho[i], S.get(top(i)))
    // Neighbours agree on how thick the limb is, so ribs and warts do not come loose from it.
    for (let pass = 0; pass < 2; pass++) {
      sum.fill(0); num.fill(0); for (let t = 0; t < I.length; t += 3) for (let c = 0; c < 3; c++) { const a = I[t + c], b = I[t + (c + 1) % 3]; sum[a] += rho[b]; num[a]++; sum[b] += rho[a]; num[b]++ }
      for (let i = 0; i < n; i++) if (num[i]) rho[i] = (rho[i] + sum[i] / num[i]) / 2
    }
    base = { along, rho, round, piece: Int32Array.from({ length: n }, (_, i) => top(i)) }
  }
  const w = new Float32Array(n), lean = new Float32Array(n * 3), ball = own ? new Uint8Array(n) : null, { rho } = base
  if (own) {
    // A family's own w, written with mesh.hyper(w): how it changes is read off the triangles, in each vertex's own tangent plane.
    const k = d.box / 8191, C = new Float32Array(n * 6), R = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { const h = d.hyper[i * 4 + 3], mode = h & 3; w[i] = mode ? (h >> 2) * k : 0; ball[i] = mode === 2 ? 1 : 0; if (ball[i]) { const j = i * 4, q = d.box / 32767; rho[i] = base.rho[i] = hypot(d.hyper[j] * q, d.hyper[j + 1] * q, d.hyper[j + 2] * q); base.round[i] = 1 } }
    adopt(d, w, base.piece)
    const edge = (a, b) => { const i = a * 3, j = b * 3, x = P[j] - P[i], y = P[j + 1] - P[i + 1], z = P[j + 2] - P[i + 2], l = x * x + y * y + z * z; if (l < 1e-16) return; const u = 1 / l, h = (w[b] - w[a]) * u; for (const [v] of [[a], [b]]) { const c = v * 6, r = v * 3; C[c] += x * x * u; C[c + 1] += y * y * u; C[c + 2] += z * z * u; C[c + 3] += x * y * u; C[c + 4] += y * z * u; C[c + 5] += x * z * u; R[r] += x * h; R[r + 1] += y * h; R[r + 2] += z * h } }
    for (let t = 0; t < I.length; t += 3) { edge(I[t], I[t + 1]); edge(I[t + 1], I[t + 2]); edge(I[t + 2], I[t]) }
    for (let i = 0; i < n; i++) {
      if (ball[i]) continue
      const c = i * 6, r = i * 3, nx = N[r], ny = N[r + 1], nz = N[r + 2], e = 0.02 // a little stiffness keeps a poor corner calm
      const a = C[c] + nx * nx + e, b = C[c + 1] + ny * ny + e, f = C[c + 2] + nz * nz + e, g = C[c + 3] + nx * ny, h = C[c + 4] + ny * nz, q = C[c + 5] + nx * nz, D = a * (b * f - h * h) - g * (g * f - h * q) + q * (g * h - b * q); if (abs(D) < 1e-9) continue
      const x = R[r], y = R[r + 1], z = R[r + 2]
      let X = (x * (b * f - h * h) + y * (q * h - g * f) + z * (g * h - q * b)) / D, Y = (x * (h * q - g * f) + y * (a * f - q * q) + z * (g * q - a * h)) / D, Z = (x * (g * h - b * q) + y * (g * q - a * h) + z * (a * b - g * g)) / D
      const l = hypot(X, Y, Z), m = l > 3.5 ? 3.5 / l : 1; lean[r] = X * m; lean[r + 1] = Y * m; lean[r + 2] = Z * m
      // At the middle line, not at the skin.
      w[i] -= rho[i] * (lean[r] * nx + lean[r + 1] * ny + lean[r + 2] * nz)
    }
  } else {
    const F = [0, 0, 0, 0], s = d.body?.s ?? 0
    for (let i = 0; i < n; i++) { const j = i * 3, r = rho[i]; field(P[j] - N[j] * r, P[j + 1] - N[j + 1] * r, P[j + 2] - N[j + 2] * r, L, o.amount, o.bend, s, F); w[i] = F[0]; lean[j] = F[1]; lean[j + 1] = F[2]; lean[j + 2] = F[3] }
  }
  let far = 0, wide = 0; for (let i = 0; i < n; i++) { far = max(far, abs(w[i])); wide = max(wide, hypot(P[i * 3], P[i * 3 + 2])) }
  const out = { key, base, w, lean, ...base, ball, L, far, wide }; lifted.set(d, out); return out
}

/** Parts that others grew on a four-dimensional plant (fruit, frost, moss) know no w: each piece takes that of the skin it hangs from. */
function adopt(d, w, piece) {
  const n = d.count, P = d.position, lost = new Map(); for (let i = 0; i < n; i++) if (!(d.hyper[i * 4 + 3] & 3) && !lost.has(piece[i])) lost.set(piece[i], i); if (!lost.size) return
  const s = d.box * 0.04, cells = new Map(), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, k = d.box / 32767; for (let i = 0; i < n; i++) if (d.hyper[i * 4 + 3] & 3) { const c = key(Math.floor(P[i * 3] / s), Math.floor(P[i * 3 + 1] / s), Math.floor(P[i * 3 + 2] / s)); (cells.get(c) ?? cells.set(c, []).get(c)).push(i) }
  for (const [p, i] of lost) { const r = [0, 1, 2].map(c => d.root ? d.root[i * 4 + c] * k : P[i * 3 + c]), at = r.map(v => Math.floor(v / s)); let best = Infinity, v = 0
    for (let ring = 0; ring < 6 && best === Infinity; ring++) for (let x = -ring; x <= ring; x++) for (let y = -ring; y <= ring; y++) for (let z = -ring; z <= ring; z++) for (const j of max(abs(x), abs(y), abs(z)) < ring ? [] : cells.get(key(at[0] + x, at[1] + y, at[2] + z)) ?? []) { const q = (P[j * 3] - r[0]) ** 2 + (P[j * 3 + 1] - r[1]) ** 2 + (P[j * 3 + 2] - r[2]) ** 2; if (q < best) { best = q; v = w[j] } }
    lost.set(p, v) }
  for (let i = 0; i < n; i++) if (!(d.hyper[i * 4 + 3] & 3)) w[i] = lost.get(piece[i])
}

/** How far round the turn is at time t. hold: the share of each turn spent resting as the plant that grew. */
export function angleAt(o, t) {
  if (!o.speed || !t) return o.turn
  const u = t * o.speed / (2 * PI), k = Math.floor(u), f = u - k, h = clamp(o.hold, 0, 0.8) / 2, x = clamp((f - h) / (1 - 2 * h)); return o.turn + (k + (h ? x * x * (3 - 2 * x) * 0.5 + x * 0.5 : x)) * 2 * PI
}
/** Everything about this moment that is the same for every vertex. s: the plant's own number. */
export function turnAt(o, L, t = 0, s = 0, far = L * 0.5, wide = L) {
  let a = angleAt(o, t); const f = o.plane === 'xw' ? 0 : o.plane === 'zw' ? PI / 2 : s + (o.speed && !o.loop ? t * 0.07 : 0), up = o.plane === 'yw'
  if (up) a = 1.05 * sin(a) // turned right over, its height would point into the ground
  // slice -1..1 runs from just off one side of the plant to just off the other, however it is turned.
  const T = o.T || max(0.02, o.thick) * L, c = cos(a), n = sin(a), S = (o.view === 'slice' ? clamp(o.slice + (o.sweep ? o.sweep * sin(t * (o.loop ? 2 * PI / o.loop : 0.35)) : 0), -1, 1) : 0) * (min(far * abs(c) + wide * abs(n), hypot(far, wide)) + T)
  return { c, s: n, e: up ? [0, 1, 0] : [cos(f), 0, sin(f)], b: up ? [cos(s), 0, sin(s)] : [0, 1, 0], E: o.E || (o.eye > 0 ? o.eye * L : 1e6 * L), Y: o.Y ?? (o.centre || 0) * L, slice: o.view === 'slice' ? 1 : 0, S, T, angle: a }
}

/**
 * One vertex. p where it is now, n its resting normal, W, G, t (along), r (rho), k (round), ball: from lift4(). Returns in out:
 * [x, y, z, nx, ny, nz, w', gone] where gone is how far it is out of our space in slice view (1 and more: cut away).
 */
export function warpAt(px, py, pz, nx, ny, nz, W, gx, gy, gz, tx, ty, tz, r, k, ball, q, out) {
  const { c, s, e, b, E } = q, ex = e[0], ey = e[1], ez = e[2], ax = px - nx * r, ay = py - ny * r, az = pz - nz * r
  // The eye looks level at the head, and at the ground for what lies on the ground, so roots never sink when they come near in w.
  const h0 = clamp(ay / (q.Y * 0.5 || 1)), Y = q.Y * h0 * h0 * (3 - 2 * h0), dY = q.Y ? 12 * h0 * (1 - h0) : 0
  const xe = ax * ex + ay * ey + az * ez, m = xe * (c - 1) - W * s, wt = xe * s + W * c, den = max(E + W - wt, E * 0.3), Q = E / den, h = -Q * Q / E, qx = ax + ex * m, qy = ay + ey * m - Y, qz = az + ez * m // seen from straight above the point at height Y on the axis
  // J v: how a small step v from here is seen.
  const J = (x, y, z) => { const v = x * ex + y * ey + z * ez, g = gx * x + gy * y + gz * z, u = (c - 1) * v - s * g, d = h * (g - s * v - c * g); return [Q * (x + ex * u) + qx * d, Q * (y + ey * u - dY * y) + dY * y + qy * d, Q * (z + ez * u) + qz * d] }
  // The limb runs from t to J t. Turn its skin with it, in the plane that holds the limb and e, so a limb that flips passes through its side.
  const j = J(tx, ty, tz), te = tx * ex + ty * ey + tz * ez, up = (tx * b[0] + ty * b[1] + tz * b[2]) < 0 ? -0.1 : 0.1
  let fx = tx - ex * te + b[0] * up, fy = ty - ey * te + b[1] * up, fz = tz - ez * te + b[2] * up; const fl = hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl
  const a0 = atan2(te, max(1e-4, tx * fx + ty * fy + tz * fz)), a1 = atan2(j[0] * ex + j[1] * ey + j[2] * ez, max(1e-4, j[0] * fx + j[1] * fy + j[2] * fz)), C = cos(a1 - a0), Z = sin(a1 - a0)
  const ne = nx * ex + ny * ey + nz * ez, nf = nx * fx + ny * fy + nz * fz, de = ne * C + nf * Z - ne, df = nf * C - ne * Z - nf
  let mx = nx + ex * de + fx * df, my = ny + ey * de + fy * df, mz = nz + ez * de + fz * df
  let R = r * Q, gone = 0
  if (ball) { const f = sqrt(max(0, 1 - (wt / max(r, 1e-9)) ** 2)); mx = nx; my = ny; mz = nz; R *= f }
  if (q.slice) { gone = abs(wt - q.S) / q.T; R *= sqrt(max(0, 1 - gone * gone)) }
  out[0] = qx * Q + mx * R; out[1] = Y + qy * Q + my * R; out[2] = qz * Q + mz * R
  if (k < 0.999 && !ball) { // a leaf: the normal of the surface as it is now seen, on the side its corners run round
    const X = J(1, 0, 0), Y = J(0, 1, 0), V = J(0, 0, 1), i = 1 - k
    let sx = (Y[1] * V[2] - Y[2] * V[1]) * nx + (V[1] * X[2] - V[2] * X[1]) * ny + (X[1] * Y[2] - X[2] * Y[1]) * nz, sy = (Y[2] * V[0] - Y[0] * V[2]) * nx + (V[2] * X[0] - V[0] * X[2]) * ny + (X[2] * Y[0] - X[0] * Y[2]) * nz, sz = (Y[0] * V[1] - Y[1] * V[0]) * nx + (V[0] * X[1] - V[1] * X[0]) * ny + (X[0] * Y[1] - X[1] * Y[0]) * nz
    const l = hypot(sx, sy, sz) || 1; mx = mx * k + sx / l * i; my = my * k + sy / l * i; mz = mz * k + sz / l * i
  }
  const l = hypot(mx, my, mz) || 1; out[3] = mx / l; out[4] = my / l; out[5] = mz / l; out[6] = wt; out[7] = gone; return out
}

/** Colour by depth in w, so the eye can read it: deep (far off in w) goes cool and dim, near goes warm and bright. */
export const depthTint = (col, w, L, k) => { const d = clamp(w / (L * 0.5), -1, 1) * k, g = col[0] * 0.3 + col[1] * 0.55 + col[2] * 0.15; return d < 0 ? [col[0] * (1 + d * 0.62), col[1] * (1 + d * 0.42), col[2] * (1 + d * 0.22) - g * d * 0.22] : [col[0] * (1 + d * 0.32) + g * d * 0.16, col[1] * (1 + d * 0.16) + g * d * 0.06, col[2] * (1 - d * 0.12)] }

/** The same turning, fitted to a clip of `seconds`: a whole number of turns, so the clip has no seam. For exporters. */
export function loopFourth(d, seconds) { const o = fourthIn(d); return !o || !(o.speed || o.sweep) ? d : { ...d, genome: { ...d.genome, fourth: { ...o, loop: seconds, speed: o.speed && Math.sign(o.speed) * max(1, Math.round(abs(o.speed) * seconds / 2 / PI)) * 2 * PI / seconds } } } }

/** Move posed points (pose() calls this): P is changed in place. */
export function warpAll(d, P, o, t = 0, age = 1) {
  const l = lift4(d, o); if (!l) return P; const q = turnAt(o, l.L, t, d.body?.s ?? 0, l.far, l.wide), out = new Float32Array(8), N = d.normal; if (q.s === 0 && q.c === 1 && !q.slice && !l.ball) return P
  for (let i = 0; i < d.count; i++) { const j = i * 3; warpAt(P[j], P[j + 1], P[j + 2], N[j], N[j + 1], N[j + 2], l.w[i], l.lean[j], l.lean[j + 1], l.lean[j + 2], l.along[j], l.along[j + 1], l.along[j + 2], l.rho[i] * age, l.round[i], l.ball?.[i], q, out); P[j] = out[0]; P[j + 1] = out[1]; P[j + 2] = out[2] }
  return P
}

/**
 * still4(meshData, { time, turn, slice, ... }) -> new mesh data: the plant exactly as it is seen at that moment, as an ordinary
 * plant (its own normals, colours by depth, bounds). For pictures, files and anything that knows nothing of a fourth dimension. In
 * slice view what lies outside our space is really cut off, with a lit edge. from: posed points, else as it grew.
 */
export function still4(d, { time = 0, from = null, ...change } = {}) {
  const o = fourthOf({ ...(typeof d.genome.fourth === 'object' ? d.genome.fourth : {}), ...change }, d.body?.fourth); if (!o) return d
  const l = lift4(d, o), q = turnAt(o, l.L, time, d.body?.s ?? 0, l.far, l.wide), n = d.count, P = from ?? d.position, N = d.normal, out = new Float32Array(8), position = new Float32Array(n * 3), normal = new Float32Array(n * 3), ink = d.ink.slice(), glow = d.glow.slice(), gone = q.slice ? new Float32Array(n) : null, edge = (d.vein ?? [0.4, 0.9, 1]).map(v => 255 * sqrt(clamp(v)))
  for (let i = 0; i < n; i++) {
    const j = i * 3, c = i * 4; warpAt(P[j], P[j + 1], P[j + 2], N[j], N[j + 1], N[j + 2], l.w[i], l.lean[j], l.lean[j + 1], l.lean[j + 2], l.along[j], l.along[j + 1], l.along[j + 2], l.rho[i], l.round[i], l.ball?.[i], q, out)
    for (let k = 0; k < 3; k++) { position[j + k] = out[k]; normal[j + k] = out[3 + k] }
    const v = depthTint([ink[c] / 255, ink[c + 1] / 255, ink[c + 2] / 255].map(x => x * x), out[6] - q.S, l.L, o.tint); for (let k = 0; k < 3; k++) ink[c + k] = 255 * sqrt(clamp(v[k]))
    if (gone) { gone[i] = out[7]; const h = smooth(0.86, 1, out[7]); if (h * 255 > glow[c + 3]) { for (let k = 0; k < 3; k++) glow[c + k] = edge[k]; glow[c + 3] = 255 * h } }
  }
  let e = { ...d, position, normal, ink, glow, index: d.index.slice(), hyper: null, eye: 0, genome: { ...d.genome, fourth: undefined }, body: { ...d.body, fourth: undefined }, lenses: undefined }
  delete e.genome.fourth; delete e.body.fourth; if (!d.lenses) delete e.lenses
  turnOver(e, d, l, q)
  if (gone) e = clip4(e, gone)
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let t = 0; t < e.index.length; t++) for (let k = 0, i = e.index[t] * 3; k < 3; k++) { const v = e.position[i + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v }
  if (lo[0] < 1e8) { e.min = lo; e.max = hi; e.box = max(d.box, ...lo.map(abs), ...hi.map(abs)); if (e.box !== d.box) rebox(e, d.box) } else { e.min = [-0.01, 0, -0.01]; e.max = [0.01, 0.01, 0.01] }
  e.triangles = e.index.length / 3; return e
}
/** A leaf turned past edge on is seen from its other side: flip its corners and its normal, so one-sided drawing still shows it. */
function turnOver(e, d, l, q) {
  const { c, s, e: v } = q, at = i => c - s * (l.lean[i * 3] * v[0] + l.lean[i * 3 + 1] * v[1] + l.lean[i * 3 + 2] * v[2]), done = new Uint8Array(d.count)
  const flat = i => l.round[i] < 0.5 && at(i) < 0
  for (let t = 0; t < d.solidCount; t += 3) if (flat(e.index[t]) && flat(e.index[t + 1]) && flat(e.index[t + 2])) { const k = e.index[t + 1]; e.index[t + 1] = e.index[t + 2]; e.index[t + 2] = k; for (let j = 0; j < 3; j++) done[e.index[t + j]] = 1 }
  for (let i = 0; i < d.count; i++) if (done[i]) for (let k = 0; k < 3; k++) e.normal[i * 3 + k] *= -1
}
const rebox = (e, was) => { const k = was / e.box; for (const name of ['root', 'ride', 'rise']) if (e[name]) { const A = e[name] = e[name].slice(); for (let i = 0; i < e.count; i++) for (let c = 0; c < 3; c++) A[i * 4 + c] = Math.round(A[i * 4 + c] * k) } }

/** A plant as a file should hold it: turned or sliced as far as it is set. One that keeps turning stays as it grew, for its clip to turn. */
export function standing(d, change = null) {
  if (change === false) d = { ...d, genome: { ...d.genome, fourth: false } }
  if (change) d = { ...d, genome: { ...d.genome, fourth: change === true ? d.genome.fourth ?? { turn: 0.9 } : change } }
  const o = fourthIn(d); return !o || (o.view === 'turn' && (o.speed || !(o.turn % (2 * PI)))) ? d : still4(d)
}

const FOURS = [['position', 3], ['normal', 3], ['ink', 4], ['glow', 4], ['skin', 4], ['bind', 4], ['root', 4], ['ride', 4], ['rise', 4]]
/** Cut the triangles where gone passes 1, with new corners on the cut. */
function clip4(e, gone) {
  const add = [], index = [], counts = [0, 0, 0], n = e.count, seen = new Map(), ends = [e.solidCount, e.solidCount + e.thinCount, e.index.length]
  const on = (a, b) => { const key = a < b ? a * n + b : b * n + a; let i = seen.get(key); if (i === undefined) { i = n + add.length; add.push(a < b ? [a, b, (1 - gone[a]) / (gone[b] - gone[a])] : [b, a, (1 - gone[b]) / (gone[a] - gone[b])]); seen.set(key, i) } return i }
  for (let t = 0, g = 0; t < e.index.length; t += 3) {
    while (t >= ends[g]) g++; const T = [e.index[t], e.index[t + 1], e.index[t + 2]], poly = []
    for (let k = 0; k < 3; k++) { const a = T[k], b = T[(k + 1) % 3], x = gone[a] < 1, y = gone[b] < 1; if (x) poly.push(a); if (x !== y) poly.push(on(a, b)) }
    for (let k = 2; k < poly.length; k++) { index.push(poly[0], poly[k - 1], poly[k]); counts[g] += 3 }
  }
  const out = { ...e, count: n + add.length, index: Uint32Array.from(index), solidCount: counts[0], thinCount: counts[1], glassCount: counts[2] }
  for (const [k, c] of FOURS) if (e[k]) { const A = new e[k].constructor(out.count * c); A.set(e[k]); add.forEach(([a, b, u], i) => { for (let j = 0; j < c; j++) A[(n + i) * c + j] = k === 'root' || k === 'ride' || k === 'rise' ? e[k][a * c + j] : e[k][a * c + j] * (1 - u) + e[k][b * c + j] * u }); out[k] = A }
  return out
}
