// The shapes of the surfaces: each pattern draws a square that repeats, as HEIGHT first (0 the deepest hollow, 1 the highest point), and
// LIGHT second (1 where light lives, fading off round it, so a material can read a sharp core and a soft halo from one number).
// v runs along the way the plant grows. About 60% of every tile is calm on purpose: detail gathers, then lets go.
import { clamp, ease, mix } from './field.js'

const TAU = Math.PI * 2
/** Where a surface is busy, 0..1: big soft patches, so detail gathers instead of covering everything. */
const busy = (f, share = 0.5, n = 2) => { const a = f.fbm(n, n, 2); return a.map(x => ease(-0.35 + (0.5 - share), 0.35 + (0.5 - share), x)) }
/** A wandering line up the tile that meets itself: [u, v, half width]. */
const riser = (f, u, r, sway = 0.09, steps = 26) => { const q = f.rng, a = q.range(0, TAU), b = q.range(0, TAU), k = q.range(0.4, 1); return Array.from({ length: steps + 1 }, (_, i) => { const v = i / steps; return [u + sway * (Math.sin(v * TAU + a) * k + Math.sin(v * TAU * 2 + b) * 0.4 + Math.sin(v * TAU * 3 + a * 2) * 0.16), v, typeof r === 'function' ? r(v) : r] }) }
/** The same line with its corners grown over: each cut off twice. */
const smoothed = p => { for (let k = 0; k < 2; k++) { const o = [p[0]]; for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1]; o.push(a.map((v, c) => v * 0.75 + b[c] * 0.25), a.map((v, c) => v * 0.25 + b[c] * 0.75)) } o.push(p.at(-1)); p = o } return p }
/** A shoot from a point: heading a, length len, bending as it goes, thinning to nothing. */
const shoot = (f, u, v, a, len, r, bend = 0, steps = 9) => { const p = [[u, v, r]]; for (let i = 1; i <= steps; i++) { a += bend / steps + f.rng.gauss() * 0.07; u += Math.cos(a) * len / steps; v += Math.sin(a) * len / steps; p.push([u, v, r * (1 - i / steps * 0.8)]) } return p }

/**
 * Plates that overlap like tiles on a roof, tips up: the lower plate covers the foot of the one above it.
 * fy must be even: every other row stands half a plate over.
 * -> fields t (0 foot .. 1 tip of the plate on top), x (-1..1 across it), edge (0 at its rim), id.
 */
function shingles(f, fx, fy, { long = 1.75, wide = 0.66, point = 2, jitter = 0.35, bend = null } = {}) {
  const n = f.n, s = f.seed(), o = { t: new Float32Array(f.N), x: new Float32Array(f.N), edge: new Float32Array(f.N), id: new Float32Array(f.N) }, wrap = (a, m) => ((a % m) + m) % m
  const r = Array.from({ length: fx * fy }, () => [f.rng.range(-1, 1), f.rng.range(-1, 1), f.rng.range(-1, 1), f.rng.next()]); void s
  for (let y = 0, q = 0; y < n; y++) for (let x = 0; x < n; x++, q++) {
    const u = ((x + 0.5) / n + (bend ? bend[0][q] * bend[2] : 0)) * fx, v = ((y + 0.5) / n + (bend ? bend[1][q] * bend[2] : 0)) * fy, i = Math.floor(u), j = Math.floor(v); let best = -1
    for (let b = -3; b < 2; b++) for (let a = -2; a < 3; a++) {
      const J = j + b, I = i + a, c = r[wrap(J, fy) * fx + wrap(I, fx)], L = long * (1 + c[2] * jitter * 0.4), t = (v - J - c[1] * jitter * 0.5) / L; if (t <= 0 || t >= 1 || t < best * 0.999) continue
      const w = wide * (1 + c[2] * jitter * 0.3) * Math.pow(1 - Math.pow(t, point), 0.62), dx = (u - I - 0.5 - (wrap(J, 2) ? 0.5 : 0) - c[0] * jitter * 0.35) / Math.max(1e-3, w); if (Math.abs(dx) >= 1) continue
      const lift = t * L - 0; if (lift > (best < 0 ? -1 : o._ ?? -1)) { best = t; o._ = lift; o.t[q] = t; o.x[q] = dx; o.id[q] = c[3]; o.edge[q] = Math.min((1 - Math.abs(dx)) * w, (1 - t) * L * 0.8) }
    }
    o._ = -1
  }
  return o
}

/** Flats at every slant, each running on until it meets the next: edges and no steps. n across, slant how steep (over 1 the search would miss some). */
function chipped(f, n, slant = 0.82) {
  const N = f.n, r = Array.from({ length: n * n }, () => { const a = f.rng.range(0, TAU), k = slant * (0.35 + 0.65 * f.rng.next()); return [f.rng.next(), f.rng.next(), f.rng.next() * 0.45, Math.cos(a) * k, Math.sin(a) * k] }), w = a => (a + n * 4) % n, o = new Float32Array(f.N)
  for (let y = 0, q = 0; y < N; y++) for (let x = 0; x < N; x++, q++) {
    const u = (x + 0.5) / N * n, v = (y + 0.5) / N * n, i = Math.floor(u), j = Math.floor(v); let least = 9
    for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) { const c = r[w(j + b) * n + w(i + a)], dx = i + a + c[0] - u, dy = j + b + c[1] - v, h = c[2] + dx * c[3] + dy * c[4] + (dx * dx + dy * dy) * 0.42; if (h < least) least = h }
    o[q] = -least
  }
  return f.level(o, 0.001)
}

export const PATTERNS = {
  /** Broken rock: flats at every slant that run on until they meet, the same again smaller on each, a few long cracks, a healed vein or two. */
  fracture(f, { across = 3, veins = 2 } = {}) {
    const A = chipped(f, across), B = chipped(f, across * 2 + 1), C = chipped(f, across * 5 + 2), D = chipped(f, across * 13), wx = f.noise(9), wy = f.noise(9), grain = f.cells(120, 120), fine = f.cells(47, 47), crack = f.cells(2, 3, { bend: [wx, wy, 0.025] }), rough = busy(f, 0.5, 3), stain = f.fbm(3, 3, 4), line = new Float32Array(f.N)
    for (let k = 0; k < veins; k++) f.line(line, riser(f, (k + 0.4) / veins, 0.0022, 0.07, 40).map(([u, v, r]) => { const w = r * f.rng.range(0.6, 2.4), z = u + f.rng.gauss() * 0.006; return k % 2 ? [v, z, w] : [z, v, w] }), 1.2)
    const h = f.level(f.make(i => A[i] * 0.6 + B[i] * 0.34 + C[i] * 0.13 * (0.35 + rough[i]) + D[i] * 0.045 * (0.2 + rough[i]) - (1 - ease(0, 0.014, crack.edge[i])) * 0.1 * (crack.id[i] > 0.45 ? 1 : 0)))
    return { h, l: f.make(i => Math.max(clamp(0.38 + stain[i] * 0.3 + 0.16 * (grain.id[i] - 0.5) + 0.12 * (fine.id[i] - 0.5), 0.08, 0.72), ease(0.25, 0.6, line[i]))) }
  },
  /** Beds: each its own thickness and hardness, its front edge broken in small flats, its top stepping back. v runs across them. */
  bedded(f, { beds = 11 } = {}) {
    const wave = f.fbm(2, 3, 3), flat = chipped(f, 6), chip = chipped(f, 19), tiny = chipped(f, 41), grain = f.cells(120, 120), stain = f.fbm(4, 4, 3), r = Array.from({ length: beds }, () => [f.rng.next(), f.rng.next(), f.rng.range(0.4, 1.8)]), sum = r.reduce((a, b) => a + b[2], 0), top = []; let at = 0; for (const b of r) { top.push(at / sum); at += b[2] } top.push(1)
    const of = v => { let k = 0; while (k < beds - 1 && v >= top[k + 1]) k++; return [k, (v - top[k]) / (top[k + 1] - top[k])] }, H = new Float32Array(f.N), l = new Float32Array(f.N), n = f.n
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const v = (((y + 0.5) / n + wave[i] * 0.022 + (chip[i] - 0.5) * 0.016) % 1 + 1) % 1, [k, t] = of(v), [hard, shade] = r[k]; H[i] = hard * 0.42 + ease(0, 0.12, t) * ease(1, 0.8, t) * 0.14 + flat[i] * 0.42 + chip[i] * 0.16 + tiny[i] * 0.06; l[i] = clamp(0.16 + shade * 0.4 + stain[i] * 0.14 + (grain.id[i] - 0.5) * 0.16, 0.05, 0.75) }
    return { h: f.level(H), l }
  },
  /** Grains of three minerals grown tight against each other, each broken flat its own way. */
  graincut(f, { grains = 64 } = {}) {
    const big = f.cells(grains, grains, { bend: [f.noise(30), f.noise(30), 0.006] }), fine = f.cells(grains * 2, grains * 2), slab = chipped(f, 3), slip = chipped(f, 8), h = f.make(i => slab[i] * 0.62 + slip[i] * 0.34 + (big.id[i] * 3.7 % 1) * 0.05 + (fine.id[i]) * 0.015)
    return { h: f.level(h), l: f.make(i => { const k = big.id[i]; return k > 0.86 ? 0.06 : k > 0.5 ? 0.62 + fine.id[i] * 0.14 : 0.36 + fine.id[i] * 0.16 }) }
  },
  /** Lava that cooled full of gas: round pits of every size on broken flats. */
  scoria(f, { pits = 420 } = {}) {
    const c = chipped(f, 3), d = chipped(f, 9), e = chipped(f, 31), grain = f.cells(120, 120), stain = f.fbm(3, 3, 4), H = f.make(i => 0.3 + c[i] * 0.55 + d[i] * 0.26 + e[i] * 0.07), busyAt = busy(f, 0.6)
    for (const [u, v] of f.scatter(pits, 4)) { const at = busyAt[Math.floor(v * f.n) * f.n + Math.floor(u * f.n)]; if (at < 0.25) continue; const r = mix(0.003, 0.018, f.rng.next() ** 3); f.stamp(u, v, r, (i, x, y) => { H[i] -= (1 - x * x - y * y) ** 0.5 * mix(0.06, 0.3, r / 0.018) }, f.rng.range(0, 6), f.rng.range(0.6, 1)) }
    return { h: f.level(H), l: f.make(i => clamp(0.36 + stain[i] * 0.26 + (grain.id[i] - 0.5) * 0.2, 0.05, 0.75)) }
  },
  /** Skin: slack folds, creases where it bends, pores of two sizes that gather in fields. */
  pored(f, { pores = 70 } = {}) {
    const field = busy(f, 0.42), soft = f.fbm(3, 3, 3), wx = f.noise(4), wy = f.noise(4), c = f.cells(7, 7, { bend: [wx, wy, 0.05] }), h = f.make(i => 0.62 + soft[i] * 0.2 - (1 - ease(0, 0.16, c.edge[i])) * 0.12 * (0.25 + field[i])), l = new Float32Array(f.N)
    for (const [u, v] of f.scatter(pores)) { const at = field[Math.floor(v * f.n) * f.n + Math.floor(u * f.n)], big = f.rng.next() ** 3, r = mix(0.007, 0.03, big) * (0.7 + at * 0.6); f.stamp(u, v, r * 1.7, (i, x, y) => { const d = Math.hypot(x, y) * 1.7; h[i] += d < 1 ? -(0.2 + big * 0.34) * (1 - d * d) ** 1.4 + 0.05 * d * d : 0.05 * ease(1.7, 1, d); if (big > 0.2) l[i] = Math.max(l[i], (1 - d / 1.7) ** 1.5 * big) }, f.rng.range(0, 6), 0.8) }
    return { h, l }
  },
  /** A thin skin over veins: trunks climb, branches leave them and fork; between them the membrane bellies out. */
  veined(f, { trunks = 2, branches = 9 } = {}) {
    const ridge = new Float32Array(f.N), l = new Float32Array(f.N), put = (p, k) => { f.line(ridge, p, 1.25); f.line(l, p.map(q => [q[0], q[1], q[2]]), k) }
    for (let t = 0; t < trunks; t++) {
      const p = riser(f, (t + 0.5) / trunks + f.rng.range(-0.06, 0.06), v => 0.0125, 0.05); put(p, 4.5)
      for (let b = 0; b < branches; b++) {
        const q = p[Math.floor((b + f.rng.next() * 0.7) / branches * (p.length - 1))], s = b % 2 ? 1 : -1, a = Math.PI / 2 - s * f.rng.range(0.7, 1.05), side = shoot(f, q[0], q[1], a, f.rng.range(0.2, 0.34), 0.0075, s * 0.75); put(side, 5)
        for (let k = 2; k < 8; k += 2) { const z = side[k], sub = shoot(f, z[0], z[1], a + (k % 4 ? 0.8 : -0.8) + s * 0.3, f.rng.range(0.06, 0.13), 0.0042, f.rng.range(-0.5, 0.5), 6); put(sub, 5) }
      }
    }
    const wx = f.noise(6), wy = f.noise(6), c = f.cells(13, 13, { bend: [wx, wy, 0.03] }), slack = f.fbm(3, 2, 2), net = f.make(i => 1 - ease(0, 0.11, c.edge[i]))
    return { h: f.make(i => 0.42 + slack[i] * 0.16 + ease(0, 1, ridge[i]) * 0.42 + net[i] * 0.05 - ease(0.2, 0.6, l[i]) * 0.05), l: f.make(i => Math.max(l[i], net[i] * 0.16)) }
  },
  /** Armour in lapped plates, each with its growth lines and a worn lip. */
  chitin(f, { across = 3, rows = 4 } = {}) {
    const wx = f.noise(3), wy = f.noise(3), p = shingles(f, across, rows, { long: 1.6, wide: 0.7, point: 3.2, jitter: 0.5, bend: [wx, wy, 0.035] }), grain = f.noise(5, 5), fine = f.noise(40, 12)
    return {
      h: f.make(i => { const lines = Math.sin((p.t[i] + p.x[i] ** 2 * 0.12 + grain[i] * 0.03) * 44), lip = ease(0.16, 0.02, p.edge[i]); return 0.18 + p.t[i] ** 1.4 * 0.62 + (1 - p.x[i] ** 2) * 0.16 + lines * 0.014 * ease(0.35, 0.95, p.t[i]) + lip * 0.05 - ease(0.03, 0, p.edge[i]) * 0.12 + fine[i] * 0.008 }),
      l: f.make(i => ease(0.42, 0.0, p.t[i]) ** 1.5 * (0.55 + 0.45 * p.id[i])),
    }
  },
  /** Horn: rings laid down one after another, never evenly, over fine grooves that run along it. */
  horn(f, { rings = 9 } = {}) {
    const slow = f.noise(1, 3), wob = f.fbm(3, 4, 3), str = f.noise(56, 2), str2 = f.noise(24, 2), hard = f.noise(2, 5)
    const phase = f.make((i, u, v) => v * rings + slow[i] * 0.9 + wob[i] * 0.22), ring = phase.map(x => { const t = x - Math.floor(x); return t < 0.78 ? ease(0, 0.78, t) : ease(1, 0.78, t) })
    return { h: f.make(i => 0.2 + ring[i] * (0.42 + hard[i] * 0.22) + str[i] * 0.05 + str2[i] * 0.06 + wob[i] * 0.05), l: f.make(i => (1 - ring[i]) ** 3 * (0.75 + hard[i] * 0.5)) }
  },
  /** Metal that grew: brushed one way, with seams that healed in ripples like a weld. */
  livingmetal(f, { seams = 2 } = {}) {
    const brush = f.noise(3, 110), brush2 = f.noise(5, 44), swell = f.fbm(2, 2, 3), wide = new Float32Array(f.N), l = new Float32Array(f.N), way = new Float32Array(f.N)
    for (let s = 0; s < seams; s++) { const p = riser(f, (s + 0.5) / seams + f.rng.range(-0.08, 0.08), 0.03, 0.1, 40); f.line(wide, p, 1.5); f.line(l, p.map(q => [q[0], q[1], 0.006]), 4); for (let y = 0; y < f.n; y++) { const t = (y + 0.5) / f.n * 40, k = Math.min(39, Math.floor(t)), c = mix(p[k][0], p[k + 1][0], t - k); for (let x = 0; x < f.n; x++) { let d = (x + 0.5) / f.n - c; d -= Math.round(d); const i = y * f.n + x; if (Math.abs(d) < 0.06) way[i] = d } } }
    return { h: f.make((i, u, v) => { const w = ease(0.05, 0.6, wide[i]), ripple = Math.sin(TAU * (v * 34 + (way[i] * 21) ** 2)); return 0.45 + swell[i] * 0.22 + (brush[i] * 0.05 + brush2[i] * 0.03) * (1 - w) + w * (0.17 + ripple * 0.075) - ease(0.55, 0.9, l[i]) * 0.2 }), l }
  },
  /** Fired glaze: glassy and still, with pits where bubbles burst and a run or two that set as it fell. */
  ceramic(f, { pits = 30 } = {}) {
    const soft = f.fbm(2, 2, 2), field = busy(f, 0.4), run = f.noise(5, 1), h = f.make((i, u, v) => 0.6 + soft[i] * 0.16 + ease(0.25, 0.75, run[i]) * 0.1), l = new Float32Array(f.N)
    for (const [u, v] of f.scatter(pits, 3)) { const k = f.rng.next() ** 2, at = field[Math.floor(v * f.n) * f.n + Math.floor(u * f.n)], r = mix(0.006, 0.034, k) * (0.5 + at); f.stamp(u, v, r * 1.5, (i, x, y) => { const d = Math.hypot(x, y) * 1.5; h[i] += d < 1 ? -mix(0.2, 0.5, k) * Math.sqrt(1 - d * d) + 0.07 * d ** 6 : 0.07 * ease(1.5, 1, d); if (k > 0.3) l[i] = Math.max(l[i], (1 - d / 1.5) * k) }, f.rng.range(0, 6), 0.86) }
    return { h, l }
  },
  /** Cracked glaze: long cracks first, short ones between them, each piece a little domed. */
  crackle(f, { across = 4 } = {}) {
    const wx = f.fbm(3, 3, 3), wy = f.fbm(3, 3, 3), a = f.cells(across, across, { bend: [wx, wy, 0.07] }), b = f.cells(across * 2 + 1, across * 2 + 1, { bend: [wy, wx, 0.05] }), where = busy(f, 0.45), soft = f.fbm(3, 3, 2)
    const big = f.make(i => ease(0.05, 0.006, a.edge[i])), small = f.make(i => ease(0.065, 0.01, b.edge[i]) * where[i])
    return { h: f.make(i => 0.74 + soft[i] * 0.08 + Math.min(0.16, a.edge[i] * 0.4) - big[i] * 0.72 - small[i] * 0.36), l: f.make(i => Math.max((1 - ease(0, 0.2, a.edge[i])) ** 1.2, (1 - ease(0, 0.17, b.edge[i])) ** 1.6 * where[i] * 0.6)) }
  },
  /** A bloom of wax: powder on a fat smooth skin, rubbed away in patches and by long soft strokes. */
  waxbloom(f) {
    const soft = f.fbm(2, 3, 2), patch = f.fbm(4, 4, 4), dust = f.noise(90), dust2 = f.noise(44), rub = new Float32Array(f.N)
    for (const [u, v] of f.scatter(7)) f.line(rub, shoot(f, u, v, f.rng.range(0, 6.28), f.rng.range(0.12, 0.32), f.rng.range(0.012, 0.028), f.rng.range(-0.6, 0.6)), 1.6)
    return { h: f.make(i => { const on = ease(-0.12, 0.16, patch[i] - ease(0.1, 0.7, rub[i]) * 0.5); return 0.34 + soft[i] * 0.2 + on * (0.34 + dust[i] * 0.05 + dust2[i] * 0.05) }), l: f.make(i => ease(0.1, 0.9, 0.5 + soft[i] * 0.9) * 0.5) }
  },
  /** Velvet: a short nap combed by something that passed, lying light and dark. */
  velvet(f) {
    const a = f.fbm(2, 2, 2), b = f.fbm(3, 2, 2), nap = f.noise(70, 26), nap2 = f.noise(34, 11), lay = f.fbm(3, 3, 3), hair = f.warp(f.make(i => nap[i] * 0.6 + nap2[i] * 0.5), a, b, 0.12)
    return { h: f.make(i => 0.5 + lay[i] * 0.34 + hair[i] * 0.13), l: f.make(i => ease(0.15, 0.55, lay[i]) * 0.4) }
  },
  /** Woven fibre: strands over and under, no two alike, a few of them light guides. */
  weave(f, { strands = 8 } = {}) {
    const wx = f.fbm(2, 2, 2), wy = f.fbm(2, 2, 2), ply = f.noise(3, 60), ply2 = f.noise(60, 3), F = strands, thick = Array.from({ length: F * 2 }, () => f.rng.range(0.78, 1.12)), lit = Array.from({ length: F * 2 }, (_, i) => i % 5 === 2 ? 1 : 0), l = new Float32Array(f.N)
    return { h: f.make((i, u, v) => {
      const U = (u + wx[i] * 0.035) * F, V = (v + wy[i] * 0.035) * F, a = Math.floor(U), b = Math.floor(V), x = U - a - 0.5, y = V - b - 0.5, A = ((a % F) + F) % F, B = ((b % F) + F) % F, up = (A + B) % 2 ? 1 : -1
      const p = Math.sqrt(Math.max(0, 1 - (x * 2 / thick[A]) ** 2)), q = Math.sqrt(Math.max(0, 1 - (y * 2 / thick[F + B]) ** 2)), P = p * 0.4 + up * Math.cos(y * Math.PI) * 0.3 - (p ? 0 : 9), Q = q * 0.4 - up * Math.cos(x * Math.PI) * 0.3 - (q ? 0 : 9), top = P > Q
      l[i] = Math.max(top ? lit[A] * p : lit[F + B] * q, 0) ** 2 * 0.86; return clamp(0.4 + Math.max(P, Q, -0.4) * 0.8 + (top ? ply2[i] : ply[i]) * 0.045)
    }), l }
  },
  /** Scales in lapped rows, no two the same size, each with a keel. */
  shingle(f, { across = 7, rows = 10 } = {}) {
    const wx = f.noise(2), wy = f.noise(2), p = shingles(f, across, rows, { long: 1.8, wide: 0.68, point: 1.7, jitter: 0.75, bend: [wx, wy, 0.06] }), fine = f.noise(60, 20), age = f.fbm(2, 2, 2)
    return { h: f.make(i => 0.16 + p.t[i] ** 1.25 * 0.5 + (1 - Math.abs(p.x[i]) ** 1.5) * 0.2 + ease(0.3, 0, Math.abs(p.x[i])) * 0.09 * ease(0.1, 0.6, p.t[i]) + fine[i] * 0.02 + age[i] * 0.08 - ease(0.035, 0, p.edge[i]) * 0.1), l: f.make(i => ease(0.5, 0.05, p.t[i]) * ease(0.3, 0.75, p.id[i] * 0.6 + 0.4 + age[i])) }
  },
  /** A druse: crystals crowding out of a bed, six-sided, every one at its own height and turn. */
  druse(f, { crystals = 130 } = {}) {
    const bed = f.fbm(5, 5, 3), h = f.make(i => 0.12 + bed[i] * 0.08), l = new Float32Array(f.N), field = busy(f, 0.55)
    for (const [u, v] of f.scatter(crystals, 4)) {
      const at = field[Math.floor(v * f.n) * f.n + Math.floor(u * f.n)], k = f.rng.next() ** 2, r = mix(0.03, 0.105, k) * (0.45 + at * 0.75), a = f.rng.range(0, TAU), top = mix(0.28, 1, k) * (0.5 + at * 0.5), lx = f.rng.range(-0.3, 0.3), ly = f.rng.range(-0.3, 0.3), long = f.rng.range(0.7, 1)
      f.stamp(u, v, r, (i, x, y) => { let d = 0; for (let s = 0; s < 6; s++) { const b = s * TAU / 6; d = Math.max(d, ((x - lx) * Math.cos(b) + (y - ly) * Math.sin(b)) * 1.12 / (1 - lx * Math.cos(b) - ly * Math.sin(b))) } const z = d < 1 ? top * (1 - d * 0.62) - 0.02 : 0; if (z > h[i]) { h[i] = z; l[i] = k > 0.25 ? (1 - d) ** 1.3 * k : 0 } }, a, long)
    }
    return { h, l }
  },
  /** Slime: a wet film sagging downhill, beads standing on it, soft things hanging inside. */
  slime(f) {
    const sag = f.fbm(4, 2, 2), h = f.make(i => 0.35 + sag[i] * 0.26), l = new Float32Array(f.N)
    for (const [u, v] of f.scatter(26)) { const r = mix(0.014, 0.055, f.rng.next() ** 2), add = f.rng.range(0.12, 0.34); f.stamp(u, v, r * 1.25, (i, x, y) => { const d = Math.hypot(x, y) * 1.25; if (d < 1) h[i] = Math.max(h[i], h[i] * 0.55 + 0.2 + add * Math.sqrt(1 - d * d)); else h[i] -= 0.03 * ease(1.25, 1, d) }, Math.PI / 2 + f.rng.range(-0.3, 0.3), f.rng.range(0.6, 0.95)) }
    for (const [u, v] of f.scatter(12)) { const r = f.rng.range(0.05, 0.12), k = f.rng.range(0.35, 1); f.stamp(u, v, r, (i, x, y) => { l[i] = Math.max(l[i], (1 - Math.hypot(x, y)) * k) }) }
    return { h, l }
  },
  /** Frost: feathers of ice that grew over each other from a few seeds, bare skin between. */
  frost(f, { feathers = 15 } = {}) {
    const ice = new Float32Array(f.N), l = new Float32Array(f.N), soft = f.fbm(3, 3, 2)
    for (const [u, v] of f.scatter(feathers)) {
      const a = f.rng.range(0, TAU), len = f.rng.range(0.16, 0.36), sp = shoot(f, u, v, a, len, 0.008, f.rng.range(-0.8, 0.8), 22); f.line(ice, sp, 1.3); f.line(l, sp, 3)
      for (let k = 1; k < 22; k++) for (const s of [-1, 1]) { const q = sp[k], b = Math.atan2(q[1] - sp[k - 1][1], q[0] - sp[k - 1][0]) + s * 1.0, m = len * 0.34 * Math.sin((k / 22) ** 0.7 * Math.PI) + 0.012; f.line(ice, [[q[0], q[1], 0.0052], [q[0] + Math.cos(b) * m * 0.55, q[1] + Math.sin(b) * m * 0.55, 0.0045], [q[0] + Math.cos(b - s * 0.18) * m, q[1] + Math.sin(b - s * 0.18) * m, 0.002]], 1.25) }
    }
    return { h: f.make(i => 0.3 + soft[i] * 0.12 + ice[i] ** 0.7 * 0.56), l }
  },
  /** Bark in long plates with their edges lifting, and light down in the cracks between. */
  barklight(f, { across = 5, rows = 3 } = {}) {
    const wx = f.fbm(4, 3, 3), wy = f.fbm(4, 3, 3), a = f.cells(across, rows, { jitter: 0.95, bend: [wx, wy, 0.085] }), fibre = f.noise(44, 5), fibre2 = f.noise(20, 3), flake = f.fbm(5, 9, 3), hot = f.fbm(2, 2, 2)
    const e = f.make(i => a.edge[i] + fibre2[i] * 0.03), lift = e.map(x => ease(0.3, 0.1, x))
    return { h: f.make(i => { const plate = ease(0.015, 0.12, e[i]), step = Math.floor((flake[i] * 0.5 + 0.5 + a.id[i] * 0.4) * 4) / 4; return 0.06 + plate * (0.46 + lift[i] * 0.1 + step * 0.22 + fibre[i] * 0.045 + fibre2[i] * 0.05) }), l: f.make(i => (1 - ease(0.0, 0.17, e[i])) ** 1.1 * clamp(0.62 + hot[i] * 1.5)) }
  },
  /** Sap channels: runs that climb straight, step aside at a slant and end in a node. A pattern nobody drew, but someone might have. */
  circuit(f, { paths = 13 } = {}) {
    const G = 24, used = new Set(), cut = new Float32Array(f.N), l = new Float32Array(f.N), nodes = [], q = f.rng, key = (x, y) => `${((x % G) + G) % G},${((y % G) + G) % G}`
    for (let k = 0; k < paths; k++) {
      let x = q.int(0, G - 1), y = q.int(0, G - 1), tries = 0; while (used.has(key(x, y)) && tries++ < 40) { x = q.int(0, G - 1); y = q.int(0, G - 1) } const p = [[x, y]]; used.add(key(x, y)); let side = q.sign()
      for (let s = 0, len = q.int(4, 15); s < len; s++) { const slant = q.chance(0.3), nx = x + (slant ? side : 0), ny = y + 1; if (used.has(key(nx, ny))) { side = -side; if (used.has(key(x + side, ny))) break; x += side; y = ny } else { x = nx; y = ny } if (q.chance(0.15)) side = -side; used.add(key(x, y)); p.push([x, y]) }
      if (p.length < 3) continue; const w = q.range(0.0055, 0.0115), line = smoothed(p.map(([a, b]) => [(a + 0.5 + q.range(-0.18, 0.18)) / G, (b + 0.5) / G, w * q.range(0.75, 1.3)])); f.line(cut, line, 1.6); f.line(l, line, 4); nodes.push([line[0], w], [line.at(-1), w])
    }
    const soft = f.fbm(3, 3, 3), h = f.make(i => 0.66 + soft[i] * 0.16 + ease(0, 0.25, cut[i]) * 0.09 - ease(0.3, 0.62, cut[i]) * 0.5)
    for (const [[u, v], w] of nodes) f.stamp(u, v, w * 3.2, (i, x, y) => { const d = Math.hypot(x, y); h[i] = Math.max(d < 0.5 ? 0 : h[i], 0.42 + 0.34 * ease(0.95, 0.72, d) - 0.36 * ease(0.62, 0.42, d)); l[i] = Math.max(l[i], ease(0.98, 0.15, d)) })
    return { h, l }
  },
  /** Brain coral: ridges that wander and never cross, grown by the rule that makes zebras and fingerprints. */
  labyrinth(f, { wide = 0.021 } = {}) {
    const m = Math.min(f.n, 128), g = m === f.n ? f : new f.constructor(m, 'labyrinth'); let a = g.noise(14)
    for (let k = 0; k < 12; k++) { const p = g.blur(a, wide), q = g.blur(a, wide * 2.1); a = g.make(i => clamp((p[i] - q[i]) * 9, -1, 1)) }
    a = g.blur(a, 0.008); const up = f.make((i, u, v) => g.at(a, u * m - 0.5, v * m - 0.5)), low = f.fbm(2, 2, 2), sep = f.noise(64)
    return { h: f.make(i => 0.14 + ease(-0.9, 0.85, up[i]) * 0.62 + low[i] * 0.16 + sep[i] * 0.02), l: f.make(i => ease(0.1, -0.85, up[i]) * clamp(0.55 + low[i])) }
  },
  /** Honeycomb gone wrong: thin walls round open cells, floors with smaller cells in them. */
  reticulate(f, { across = 6 } = {}) {
    const wx = f.fbm(3, 3, 2), wy = f.fbm(3, 3, 2), a = f.cells(across, across, { jitter: 0.85, bend: [wx, wy, 0.05] }), b = f.cells(across * 3, across * 3, { bend: [wy, wx, 0.03] }), th = f.fbm(3, 3, 2)
    return { h: f.make(i => { const w = 0.11 + th[i] * 0.05; return 0.1 + a.id[i] * 0.12 + ease(w + 0.09, w * 0.35, a.edge[i]) * 0.72 + ease(0.12, 0.0, b.edge[i]) * 0.09 * ease(0.1, 0.3, a.edge[i]) }), l: f.make(i => ease(0.62, 0.0, a.d[i]) * (a.id[i] > 0.45 ? 1 : 0.15)) }
  },
  /** A crust that cooled over something hot: slabs, wrinkled like cloth where it was dragged, split where it swelled. */
  crust(f, { across = 4 } = {}) {
    const wx = f.fbm(4, 4, 4), wy = f.fbm(4, 4, 4), a = f.cells(across, across, { bend: [wx, wy, 0.12] }), rough = f.fbm(10, 10, 4), low = f.fbm(2, 2, 2), drag = busy(f, 0.4)
    const e = f.make(i => a.edge[i] + rough[i] * 0.05)
    return { h: f.make((i, u, v) => 0.1 + ease(0.01, 0.15, e[i]) * (0.5 + a.id[i] * 0.14) + rough[i] * 0.12 + low[i] * 0.1 + Math.sin(TAU * (v * 11 + wx[i] * 1.6)) * 0.045 * drag[i]), l: f.make(i => (1 - ease(0.0, 0.15, e[i])) ** 1.2 * clamp(0.55 + low[i] * 1.7)) }
  },
  /** Mother of pearl: terraces laid down sheet upon sheet, their fronts wandering like contour lines. */
  nacre(f, { sheets = 9 } = {}) {
    const a = f.fbm(2, 2, 4, 0.42), b = f.noise(30), k = a.map(x => (x * 0.75 + 0.5) * sheets), t = k.map(x => x - Math.floor(x))
    return { h: f.make(i => 0.5 + a[i] * 0.4 + (ease(0, 0.07, t[i]) - t[i]) * 0.17 + b[i] * 0.006), l: f.make(i => ease(0.2, 0, t[i]) * 0.7) }
  },
  /** Raised bumps in shoals, big ones ringed by small, their tips clear. */
  papillae(f, { bumps = 120 } = {}) {
    const field = busy(f, 0.45), soft = f.fbm(3, 3, 3), h = f.make(i => 0.2 + soft[i] * 0.14), l = new Float32Array(f.N)
    for (const [u, v] of f.scatter(bumps, 5)) { const at = field[Math.floor(v * f.n) * f.n + Math.floor(u * f.n)]; if (at < 0.16) continue; const k = f.rng.next() ** 2, r = mix(0.013, 0.042, k) * (0.45 + at * 0.75); f.stamp(u, v, r * 1.35, (i, x, y) => { const d = Math.hypot(x, y) * 1.35; if (d < 1) { h[i] = Math.max(h[i], 0.24 + (0.22 + k * 0.5) * (1 - d * d) ** 0.7); l[i] = Math.max(l[i], (1 - d) ** 1.2 * (0.35 + k)) } else h[i] -= 0.05 * ease(1.35, 1, d) }, f.rng.range(0, 6), 0.9) }
    return { h, l }
  },
  /** Clear ice: hollows the sun licked, flaws hanging in it, and sparks at every depth. */
  sparkice(f, { sparks = 42 } = {}) {
    const wx = f.fbm(3, 3, 2), wy = f.fbm(3, 3, 2), c = f.cells(6, 6, { bend: [wx, wy, 0.04] }), l = new Float32Array(f.N), flaw = f.fbm(3, 5, 3)
    for (const [u, v] of f.scatter(sparks, 3)) { const k = f.rng.next() ** 3, r = mix(0.01, 0.05, k); f.stamp(u, v, r, (i, x, y) => { const d = Math.hypot(x, y), s = (1 - d) ** 2 * (0.5 + 0.5 * k) + ease(0.35, 0, d) * 0.5; l[i] = Math.max(l[i], s) }) }
    return { h: f.make(i => 0.35 + Math.min(1, c.d[i] ** 2 * 1.4) * 0.42 + wx[i] * 0.1), l: f.make(i => Math.max(l[i], ease(0.05, 0, Math.abs(flaw[i])) * 0.28)) }
  },
  /** Cords: fibres that run the way it grew, part round a knot and close again. */
  fibre(f, { cords = 13 } = {}) {
    const wx = f.fbm(2, 2, 3), push = new Float32Array(f.N), knot = new Float32Array(f.N)
    for (const [u, v] of f.scatter(3)) { const r = f.rng.range(0.1, 0.17); f.stamp(u, v, r, (i, x, y) => { const d = Math.hypot(x, y); push[i] += -Math.sign(x) * (1 - d) ** 2 * r * 0.9 * Math.min(1, Math.abs(x) * 5); knot[i] = Math.max(knot[i], ease(0.42, 0.1, d)) }, 0, 1) }
    const size = Array.from({ length: cords }, () => f.rng.range(0.6, 1)), hair = f.warp(f.noise(80, 3), wx, null, 0.05), l = new Float32Array(f.N)
    return { h: f.make((i, u, v) => { const x = (u + wx[i] * 0.07 + push[i]) * cords, a = Math.floor(x), t = Math.abs(x - a - 0.5) * 2, s = size[((a % cords) + cords) % cords], groove = ease(0.7, 1, t); l[i] = groove ** 1.5 * (s > 0.8 ? 1 : 0.2); return 0.12 + Math.sqrt(Math.max(0, 1 - t * t * 0.96)) * 0.52 * s + hair[i] * 0.05 + knot[i] * 0.2 }), l }
  },
  /** Sinew: bundles that swell and taper, crossed by fine bands that light can run through. */
  sinew(f, { across = 9, rows = 2 } = {}) {
    const wx = f.fbm(2, 2, 3), wy = f.fbm(3, 2, 2), a = f.cells(across, rows, { jitter: 0.9, bend: [wx, wy, 0.05] }), low = f.fbm(2, 3, 2)
    const band = f.make((i, u, v) => Math.sin(TAU * (v * 30 + a.id[i] * 3 + a.px[i] ** 2 * 1.2)))
    return { h: f.make(i => 0.1 + Math.sqrt(ease(0, 0.46, a.edge[i])) * 0.62 + band[i] * 0.035 * ease(0.05, 0.25, a.edge[i]) * ease(-0.2, 0.3, low[i]) + low[i] * 0.1), l: f.make(i => ease(0.1, 0.4, a.edge[i]) * (0.5 + band[i] * 0.5) * ease(0.0, 0.5, low[i] + a.id[i] * 0.4)) }
  },
  // The three finest layers, laid over the others close to the eye.
  grit(f) { const a = f.noise(40), b = f.noise(90), c = busy(f, 0.5, 3); return { h: f.make(i => 0.5 + (a[i] * 0.3 + b[i] * 0.25) * (0.35 + c[i] * 0.65)), l: new Float32Array(f.N) } },
  pores(f) { const wx = f.noise(9), wy = f.noise(9), a = f.cells(17, 17, { bend: [wx, wy, 0.02] }), s = f.noise(5); return { h: f.make(i => 0.45 + s[i] * 0.12 + ease(0, 0.3, a.edge[i]) * 0.3 - ease(0.2, 0.05, a.d[i]) * 0.35 * (a.id[i] > 0.55 ? 1 : 0)), l: new Float32Array(f.N) } },
  hair(f) { const a = f.fbm(2, 2, 2), b = f.noise(80, 7), c = f.noise(38, 4); return { h: f.warp(f.make(i => 0.5 + b[i] * 0.3 + c[i] * 0.28), a, null, 0.08), l: new Float32Array(f.N) } },
}
