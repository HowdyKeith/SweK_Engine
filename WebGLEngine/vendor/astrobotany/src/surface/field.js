// A square of numbers that repeats without a seam, and the few tools the surface recipes are written with. Plain JS, no three.js.
// Every frequency is a whole number of turns per tile, so a recipe is the same surface at any resolution, only sharper.
import { Rng } from '../core/rng.js'

const TAU = Math.PI * 2, wrap = (a, m) => ((a % m) + m) % m
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x
export const mix = (a, b, t) => a + (b - a) * t
/** Smooth step that also runs backwards (a > b). */
export const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296 }

export class Field {
  constructor(n, key) { this.n = n; this.N = n * n; this.rng = new Rng('surface:' + key); this.s0 = Math.floor(this.rng.next() * 1e6); this.calls = 0 }
  /** A fresh number for each layer, so adding one never moves those before it. */
  seed() { return this.s0 + ++this.calls * 7919 }
  make(f) { const o = new Float32Array(this.N), n = this.n; for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) o[i] = f(i, (x + 0.5) / n, (y + 0.5) / n); return o }

  /** Gradient noise, fx lumps across the tile and fy down it, about -1..1. */
  noise(fx, fy = fx, { amp = 1, into = new Float32Array(this.N), seed = this.seed() } = {}) {
    const n = this.n, gx = new Float32Array(fx * fy), gy = new Float32Array(fx * fy)
    for (let i = 0; i < fx * fy; i++) { const a = hash(i % fx, i / fx | 0, seed) * TAU; gx[i] = Math.cos(a) * 1.5; gy[i] = Math.sin(a) * 1.5 }
    for (let y = 0, k = 0; y < n; y++) {
      const q = (y + 0.5) / n * fy, j = Math.floor(q), v = q - j, t = v * v * v * (v * (v * 6 - 15) + 10), a = j % fy * fx, b = (j + 1) % fy * fx
      for (let x = 0; x < n; x++, k++) {
        const p = (x + 0.5) / n * fx, i = Math.floor(p), u = p - i, s = u * u * u * (u * (u * 6 - 15) + 10), i0 = i % fx, i1 = (i + 1) % fx
        const A = gx[a + i0] * u + gy[a + i0] * v, B = gx[a + i1] * (u - 1) + gy[a + i1] * v, C = gx[b + i0] * u + gy[b + i0] * (v - 1), D = gx[b + i1] * (u - 1) + gy[b + i1] * (v - 1), top = A + (B - A) * s
        into[k] += (top + (C + (D - C) * s - top) * t) * amp
      }
    }
    return into
  }
  /** Noise on noise, each octave twice as fine; octaves finer than the tile can show are left out. */
  fbm(fx, fy = fx, octaves = 4, gain = 0.5) { const into = new Float32Array(this.N), s = this.seed(); let a = 1; for (let o = 0; o < octaves && Math.max(fx, fy) << o < this.n * 0.4; o++, a *= gain) this.noise(fx << o, fy << o, { amp: a, into, seed: s + o * 131 }); return into }
  /** A field between its pixels, wrapped; x and y in pixels. */
  at(a, x, y) { const n = this.n, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, x0 = wrap(i, n), x1 = (x0 + 1) % n, y0 = wrap(j, n) * n, y1 = wrap(j + 1, n) * n, p = a[y0 + x0], q = a[y1 + x0]; return (p + (a[y0 + x1] - p) * u) * (1 - v) + (q + (a[y1 + x1] - q) * u) * v }
  /** Read a field elsewhere: dx and dy are fields of offsets, times k tiles. */
  warp(a, dx, dy, k) { const n = this.n; return this.make((i, u, v) => this.at(a, u * n - 0.5 + (dx ? dx[i] * k * n : 0), v * n - 0.5 + (dy ? dy[i] * k * n : 0))) }
  /** Soft copy, about r tiles wide: three box passes. */
  blur(a, r) {
    const n = this.n, w = Math.round(r * n * 0.6); if (w < 1) return a.slice(); let s = a, d; const k = 1 / (2 * w + 1), t = new Float32Array(this.N)
    for (let pass = 0; pass < 3; pass++) {
      d = new Float32Array(this.N)
      for (let y = 0; y < n; y++) { const o = y * n; let sum = 0; for (let x = -w; x <= w; x++) sum += s[o + wrap(x, n)]; for (let x = 0; x < n; x++) { t[o + x] = sum * k; sum += s[o + wrap(x + w + 1, n)] - s[o + wrap(x - w, n)] } }
      for (let x = 0; x < n; x++) { let sum = 0; for (let y = -w; y <= w; y++) sum += t[wrap(y, n) * n + x]; for (let y = 0; y < n; y++) { d[y * n + x] = sum * k; sum += t[wrap(y + w + 1, n) * n + x] - t[wrap(y - w, n) * n + x] } }
      s = d
    }
    return d
  }
  /**
   * Cells round scattered points, fx across and fy down. jitter 0 keeps rows; stagger moves every other row half a cell (fy even).
   * bend [dx, dy, k] bends their borders. -> { d to the point, edge to the border, id 0..1, px, py from the point }, in cells.
   */
  cells(fx, fy = fx, { jitter = 1, stagger = false, bend = null } = {}) {
    const n = this.n, N = this.N, s = this.seed(), out = { d: new Float32Array(N), edge: new Float32Array(N), id: new Float32Array(N), px: new Float32Array(N), py: new Float32Array(N) }, ky = fx / fy
    const jx = new Float32Array(fx * fy), jy = new Float32Array(fx * fy), ids = new Float32Array(fx * fy)
    for (let j = 0; j < fy; j++) for (let i = 0; i < fx; i++) { const c = j * fx + i; jx[c] = 0.5 + (hash(i, j, s) - 0.5) * jitter + (stagger && j & 1 ? 0.5 : 0); jy[c] = 0.5 + (hash(i, j, s + 7) - 0.5) * jitter; ids[c] = hash(i, j, s + 13) }
    for (let y = 0, q = 0; y < n; y++) for (let x = 0; x < n; x++, q++) {
      const u = ((x + 0.5) / n + (bend ? bend[0][q] * bend[2] : 0)) * fx, v = ((y + 0.5) / n + (bend ? bend[1][q] * bend[2] : 0)) * fy, i = Math.floor(u), j = Math.floor(v); let best = 99, bi = 0, bj = 0, bx = 0, by = 0
      for (let b = -1; b < 2; b++) for (let a = -2; a < 2; a++) { const c = wrap(j + b, fy) * fx + wrap(i + a, fx), X = i + a + jx[c] - u, Y = (j + b + jy[c] - v) * ky, e = X * X + Y * Y; if (e < best) { best = e; bi = i + a; bj = j + b; bx = X; by = Y } }
      let near = 9
      for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) { if (!a && !b) continue; const c = wrap(bj + b, fy) * fx + wrap(bi + a, fx), X = bi + a + jx[c] - u, Y = (bj + b + jy[c] - v) * ky, ex = X - bx, ey = Y - by, l = Math.hypot(ex, ey); if (l > 1e-6) { const e = ((X + bx) * ex + (Y + by) * ey) / (2 * l); if (e < near) near = e } }
      out.d[q] = Math.sqrt(best); out.edge[q] = Math.max(0, near); out.id[q] = ids[wrap(bj, fy) * fx + wrap(bi, fx)]; out.px[q] = -bx; out.py[q] = -by
    }
    return out
  }
  /** Visit the pixels of a disc at u, v (tiles), radius r: f(pixel, x, y) with x, y -1..1 across it, turned by a and squeezed by flat. */
  stamp(u, v, r, f, a = 0, flat = 1) { const n = this.n, X = u * n - 0.5, Y = v * n - 0.5, R = r * n, c = Math.cos(a), s = Math.sin(a); for (let y = Math.ceil(Y - R); y <= Y + R; y++) for (let x = Math.ceil(X - R); x <= X + R; x++) { const p = (x - X) / R, q = (y - Y) / R, x1 = p * c + q * s, y1 = (q * c - p * s) / flat; if (x1 * x1 + y1 * y1 <= 1) f(wrap(y, n) * n + wrap(x, n), x1, y1) } }
  /** count points spread evenly but not in rows: each tries a few places and takes the roomiest. */
  scatter(count, tries = 8) { const r = this.rng, all = []; for (let k = 0; k < count; k++) { let best = null, far = -1; for (let t = 0; t < tries; t++) { const u = r.next(), v = r.next(); let d = 9; for (const p of all) { const x = Math.abs(p[0] - u), y = Math.abs(p[1] - v), e = Math.hypot(Math.min(x, 1 - x), Math.min(y, 1 - y)); if (e < d) d = e } if (d > far) { far = d; best = [u, v] } } all.push(best) } return all }
  /** Nearness to a line [[u, v, half width], ...], kept where it is the most: 1 on its middle, falling to 0 at reach half widths. */
  line(into, p, reach = 1) {
    const n = this.n
    for (let k = 0; k + 1 < p.length; k++) {
      const [au, av, ar] = p[k], [bu, bv, br] = p[k + 1], ax = au * n - 0.5, ay = av * n - 0.5, dx = (bu - au) * n, dy = (bv - av) * n, l2 = dx * dx + dy * dy || 1, R = Math.max(ar, br) * reach * n + 1
      for (let y = Math.floor(Math.min(ay, ay + dy) - R); y <= Math.max(ay, ay + dy) + R; y++) for (let x = Math.floor(Math.min(ax, ax + dx) - R); x <= Math.max(ax, ax + dx) + R; x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / l2), d = Math.hypot(x - ax - dx * t, y - ay - dy * t) / (mix(ar, br, t) * reach * n); if (d < 1) { const i = wrap(y, n) * n + wrap(x, n), v = 1 - d; if (v > into[i]) into[i] = v }
      }
    }
    return into
  }
  /** Stretch to 0..1, leaving out the outermost few pixels so one spike does not flatten the rest. */
  level(a, cut = 0.002) { const s = a.slice().sort(), lo = s[Math.floor(cut * (this.N - 1))], hi = s[Math.ceil((1 - cut) * (this.N - 1))], k = 1 / Math.max(1e-6, hi - lo); return a.map(x => clamp((x - lo) * k)) }
}
