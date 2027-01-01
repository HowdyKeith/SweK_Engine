// What a crystal remembers of how it was cut, so the graphics card can look into it: three-free, made once when a stone goes on screen.
// facets() in src/parts/geology-kit.js notes every crystal of a stone in mesh.gems: which vertices are its own, its frame, its size and
// its outline; mesh.rims says how near each vertex is to the edge of its facet. Everything here is worked out from those.

/** Longest crystal, in half-widths, and widest half-width across, that the packed numbers can hold. */
export const LONG = 96, WIDE = 8
/** The outline of a crystal from its faces: half-widths across (hx, hz), its foot and top (y0, y1), and whether it has six sides. */
export function outlineOf(faces) {
  let hx = 0, hz = 0, y0 = 1e9, y1 = -1e9, h = [0, 0, 0], sides = 0
  for (const f of faces) { if (f.tag === 'side' && Math.abs(f.n[1]) < 0.5) sides++; for (const [x, y, z] of f.pts) { hx = Math.max(hx, Math.abs(x)); hz = Math.max(hz, Math.abs(z)); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; h[k] = Math.max(h[k], Math.abs(x * Math.cos(a) + z * Math.sin(a))) } } }
  const six = sides === 6 && Math.max(...h) / Math.max(1e-6, Math.min(...h)) < 1.35; return { hx: six ? (h[0] + h[1] + h[2]) / 3 : hx, hz: six ? (h[0] + h[1] + h[2]) / 3 : hz, y0, y1, six }
}
/**
 * gemBuffers(d) -> null, or what a mesh needs to be drawn as stone:
 *   data   Int16Array, eight a vertex: place in its crystal x y z / LONG, rim 0..1;  hx / WIDE, hz / WIDE, y1 / LONG, code
 *          code: 0 not a crystal; else ± (0.25 + six sides 0.5 + 0.25 * its own number), below 0 where it is the same above and below its middle
 *   index, groups   the triangles again, solid ones first, crystals (glass ones too: they are drawn solid) in a list of their own
 */
export function gemBuffers(d) {
  const G = d.gems, n = d.count; if (!G || d.rims?.length !== n) return null
  const out = new Int16Array(n * 8), P = d.position, q = x => Math.max(-32767, Math.min(32767, Math.round(x * 32767))), own = new Uint8Array(n)
  for (const g of G) {
    const k = 1 / g.size, mid = g.y0 < -0.35 * g.y1, six = g.six ? 0.5 : 0, code = (mid ? -1 : 1) * (0.25 + six + 0.24 * g.own)
    for (let i = g.from; i < g.to; i++) {
      const x = P[i * 3] - g.o[0], y = P[i * 3 + 1] - g.o[1], z = P[i * 3 + 2] - g.o[2], j = i * 8, at = v => (x * v[0] + y * v[1] + z * v[2]) * k; own[i] = 1
      out[j] = q(at(g.x) / LONG); out[j + 1] = q((at(g.y) - (mid ? 0 : g.y0)) / LONG); out[j + 2] = q(at(g.z) / LONG); out[j + 3] = q(d.rims[i] / 255); out[j + 4] = q(g.hx / WIDE); out[j + 5] = q(g.hz / WIDE); out[j + 6] = q((mid ? g.y1 : g.y1 - g.y0) / LONG); out[j + 7] = q(code)
    }
  }
  const I = d.index, a = d.solidCount, b = a + d.thinCount, plain = [], gem = [], glass = []; for (let t = 0; t < I.length; t += 3) { if (t >= a && t < b) continue; (own[I[t]] ? gem : t < a ? plain : glass).push(I[t], I[t + 1], I[t + 2]) }
  const index = new Uint32Array(I.length); index.set(plain); index.set(gem, plain.length); index.set(I.subarray(a, b), plain.length + gem.length); index.set(glass, plain.length + gem.length + b - a)
  let at = 0; const groups = []; for (const [count, name] of [[plain.length, 0], [gem.length, 'gem'], [b - a, 1], [glass.length, 2]]) { if (count) groups.push([at, count, name]); at += count }
  return { data: out, index, groups }
}

const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const dice = (a, b = 0, c = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x) }
/** Soft noise, 0..1. */
function cloud(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = ease(0, 1, x - i), g = ease(0, 1, y - j), h = ease(0, 1, z - k), at = (a, b, c) => dice(i + a, j + b, k + c), m = (a, b, t) => a + (b - a) * t; return m(m(m(at(0, 0, 0), at(1, 0, 0), f), m(at(0, 1, 0), at(1, 1, 0), f), g), m(m(at(0, 0, 1), at(1, 0, 1), f), m(at(0, 1, 1), at(1, 1, 1), f), g), h) }
const WINDOWS = [[-0.55, 0.52, 0.65, 0.5, 0.95, 0.62], [0.82, 0.22, 0.53, 0.6, 0.97, 0.36], [0.35, 0.3, -0.89, 0.6, 0.97, 0.34], [-0.8, -0.1, -0.59, 0.7, 0.98, 0.22]] // where a bright window stands, how far it reaches, how bright
const BEDDED = new Set(['slate', 'sand', 'rust', 'ochre'])
/**
 * stoneInk(d) -> the same mesh with what the graphics card would show worked into its colours, for files and for renderers without our shaders:
 * every facet its own share of the light with a patch thrown back from inside, growth bands across the sides, worn edges, grain and beds in
 * the rock. Same triangles, new `ink` and a little less see-through; anything but a stone comes back untouched. Never changes its input.
 */
export function stoneInk(d) {
  const G = d.gems, n = d.count; if (!G || d.inked || d.rims?.length !== n) return d
  const ink = d.ink.slice(), skin = d.skin.slice(), P = d.position, N = d.normal, S = d.skin, I = d.index, H = d.height, one = d.normal.BYTES_PER_ELEMENT === 1 ? 127 : d.normal.BYTES_PER_ELEMENT === 2 ? 32767 : 1, matt = MATT[d.matter] ?? 0, own = new Uint8Array(n), poly = Int32Array.from({ length: n }, (_, i) => i)
  for (let t = 0; t < I.length; t += 3) { const a = Math.min(I[t], I[t + 1], I[t + 2]); for (let k = 0; k < 3; k++) if (a < poly[I[t + k]]) poly[I[t + k]] = a }
  const put = (i, gain, pale, rich) => { let c = [0, 1, 2].map(k => (ink[i * 4 + k] / 255) ** 2); const top = Math.max(...c, 1e-4); c = c.map(v => top * (v / top) ** rich * gain); const l = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15; for (let k = 0; k < 3; k++) ink[i * 4 + k] = Math.round(255 * Math.sqrt(clamp(c[k] + (l * 0.35 + 0.62 - c[k]) * pale))) }
  for (const g of G) {
    const long = (g.y1 - g.y0) * g.size, up = i => ((P[i * 3] - g.o[0]) * g.y[0] + (P[i * 3 + 1] - g.o[1]) * g.y[1] + (P[i * 3 + 2] - g.o[2]) * g.y[2] - g.y0 * g.size) / long, mid = new Map()
    for (let i = g.from; i < g.to; i++) { const e = mid.get(poly[i]) ?? [0, 0]; e[0] += up(i); e[1]++; mid.set(poly[i], e) }
    for (let i = g.from; i < g.to; i++) {
      own[i] = 1; const x = N[i * 3] / one, y = N[i * 3 + 1] / one, z = N[i * 3 + 2] / one, t = up(i), [sum, many] = mid.get(poly[i]), row = sum / many, side = 1 - ease(0.3, 0.6, Math.abs(x * g.y[0] + y * g.y[1] + z * g.y[2])), face = Math.round(Math.atan2(x * g.z[0] + y * g.z[1] + z * g.z[2], x * g.x[0] + y * g.x[1] + z * g.x[2]) * 3), luck = dice(face, g.own * 97, 3), rim = d.rims[i] / 255
      let light = 0.8 + 0.3 * ease(-0.3, 0.9, y); for (const w of WINDOWS) light += w[5] * ease(w[3], w[4], x * w[0] + y * w[1] + z * w[2])
      const back = ease(0.34, 0, Math.abs(t - 0.15 - 0.7 * luck)) * (0.25 + 0.45 * dice(face, g.own * 31, 9)) * (1 - matt * 0.7), band = (dice(Math.round(row * 60), g.own * 53) - 0.5) * 0.36 * side * (1 - matt * 0.4), step = side * (row > 0.02 && row < 0.98 ? clamp((t - row) * 14, -1, 1) * -0.17 : 0), chip = rim * (0.12 + 0.2 * dice(Math.round(P[i * 3] / H * 90), Math.round(P[i * 3 + 1] / H * 90), Math.round(P[i * 3 + 2] / H * 90)))
      // Programs put their own shade on top of this, so nothing starts out dark.
      const gain = clamp(1 + (light - 1 + back - 0.24 * (1 - luck)) * (1 - matt * 0.35) + band + step, 0.6, 2.1); put(i, gain, clamp(chip + Math.max(0, band - 0.1) + back * 0.42), 1 + (0.3 + 0.7 * (1 - matt)) * 0.7 * clamp(1.3 - gain, 0, 0.7)); skin[i * 4] = Math.round(skin[i * 4] * 0.62) // in our shader they are solid: here they are less like empty glass
    }
  }
  const beds = BEDDED.has(d.rock); for (let i = 0; i < n; i++) if (!own[i]) {
    const x = P[i * 3] / H, y = P[i * 3 + 1] / H, z = P[i * 3 + 2] / H; if (S[i * 4 + 2] > 50) { let w = 0.86 + 0.14 * N[i * 3 + 1] / one; for (const q of WINDOWS) w += 0.7 * q[5] * ease(q[3], q[4], (N[i * 3] * q[0] + N[i * 3 + 1] * q[1] + N[i * 3 + 2] * q[2]) / one); put(i, w, 0, 1); continue } // metal
    if (S[i * 4 + 1] > 170) continue; const big = cloud(x * 9, y * 9, z * 9), grain = dice(Math.round(x * 400), Math.round(y * 400), Math.round(z * 400)) - 0.5, slope = Math.abs(N[i * 3 + 1] / one), bed = beds ? ease(0.3, 0.06, Math.abs(((y * 13 + big * 1.2) % 1) - 0.5)) * ease(0.85, 0.5, slope) : 0
    put(i, (0.62 + 0.9 * ease(0.2, 0.8, big) + 0.55 * grain) * (1 - 0.5 * bed), 0, 1 + 0.35 * (1 - big))
  }
  return { ...d, ink, skin, inked: true }
}
/** How matt each kind of crystal is: those keep to soft shades, without patches of light from inside. */
const MATT = { frosted: 0.8, waxy: 0.7, dull: 1, coated: 0.8, milky: 0.4, pearly: 0.4, metal: 0.5 }
