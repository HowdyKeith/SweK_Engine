// A recipe's height as a small picture that repeats: slope across, slope along, height, light. The graphics card, the exporter and the
// tests all read this one picture, so a baked plant has the surface that was on the screen.
import { Field } from './field.js'
import { PATTERNS } from './patterns.js'
import { SURFACES } from './recipes.js'

/** The steepest slope the picture can hold (a little over 60 degrees). Slopes are kept as signed square roots, so gentle ones do not band. */
export const STEEP = 2
export const recipeOf = r => { const q = typeof r === 'string' ? SURFACES[r] : r; if (!q || !PATTERNS[q.height?.[0]]) throw new RangeError(`Unknown surface "${typeof r === 'string' ? r : r?.height?.[0]}". Known: ${Object.keys(SURFACES).join(', ')}`); return q }
/** Two recipes with the same key share a picture: only the shape is in it, not colour, gloss or light. */
export const tileKey = r => { const q = recipeOf(r); return `${q.height[0]}:${JSON.stringify(q.height[1] ?? {})}:${q.depth}:${q.seed ?? 0}` }
const packed = x => { const v = Math.max(-1, Math.min(1, x / STEEP)); return Math.round(127.5 + Math.sign(v) * Math.sqrt(Math.abs(v)) * 127.5) }
export const unpacked = b => { const v = b / 127.5 - 1; return v * Math.abs(v) * STEEP }

const kept = new Map(), MOST = 40
/** tileOf(recipe | id, size) -> { size, data (RGBA8: slope across, slope along, height, light), height, light (0..1 floats) }. Kept. */
export function tileOf(r, size = 512) {
  const q = recipeOf(r), key = `${tileKey(q)}@${size}`, old = kept.get(key); if (old) return old
  const f = new Field(size, q.height[0] + (q.seed ?? '')), { h: raw, l } = PATTERNS[q.height[0]](f, q.height[1] ?? {}), n = size, h = raw.map(x => x < 0 ? 0 : x > 1 ? 1 : x), data = new Uint8Array(n * n * 4), k = q.depth * n / 2
  for (let y = 0, i = 0; y < n; y++) { const u = ((y + 1) % n) * n, d = ((y + n - 1) % n) * n, o = y * n; for (let x = 0; x < n; x++, i++) { const j = i * 4; data[j] = packed((h[o + (x + 1) % n] - h[o + (x + n - 1) % n]) * k); data[j + 1] = packed((h[u + x] - h[d + x]) * k); data[j + 2] = Math.round(h[i] * 255); data[j + 3] = Math.round(Math.max(0, Math.min(1, l[i])) * 255) } }
  const t = { size, data, height: h, light: l }; if (kept.size >= MOST) kept.delete(kept.keys().next().value); kept.set(key, t); return t
}
/** The tile halved again and again, as the graphics card does it, for reading from afar. */
function halved(t, level) {
  t.small ??= [t]; while (t.small.length <= level && t.small.at(-1).size > 4) { const b = t.small.at(-1), n = b.size, m = n / 2, D = b.data, o = new Uint8Array(m * m * 4); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) for (let c = 0; c < 4; c++) { const i = (y * 2 * n + x * 2) * 4 + c; o[(y * m + x) * 4 + c] = (D[i] + D[i + 4] + D[i + n * 4] + D[i + n * 4 + 4] + 2) >> 2 } t.small.push({ size: m, data: o }) } return t.small[Math.min(level, t.small.length - 1)]
}
/** Read a tile at u, v (in tiles) into out: [slope across, slope along, height 0..1, light 0..1]. level: how many times to halve it first. */
export function readTile(t, u, v, out, level = 0) {
  if (level >= 1) t = halved(t, Math.floor(level))
  const n = t.size, D = t.data, x = (u - Math.floor(u)) * n - 0.5, y = (v - Math.floor(v)) * n - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, x0 = (i + n) % n, x1 = (i + 1) % n, y0 = (j + n) % n * n, y1 = (j + 1) % n * n
  const p = (y0 + x0) * 4, q = (y0 + x1) * 4, r = (y1 + x0) * 4, s = (y1 + x1) * 4, A = (1 - a) * (1 - b), B = a * (1 - b), C = (1 - a) * b, E = a * b
  for (let c = 0; c < 4; c++) { const w = D[p + c] * A + D[q + c] * B + D[r + c] * C + D[s + c] * E; out[c] = c < 2 ? unpacked(w) : w / 255 } return out
}
