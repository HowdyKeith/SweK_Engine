// Alien wood: what you see when a stem is sawn through or snapped. No textures: the end is a real, finely divided surface with
// sunken pores, raised walls, wells and crystals, coloured from the plant's own palette. Every species has its own anatomy (a heart,
// a wood round it, a living line under the bark), drawn from its seed, so all its stems and all its detail levels show the same one.
//
// Two ideas are adapted from ProcThreeTree (MIT, see THIRD_PARTY.md), src/cut-wood.js: growth rings that centre on an off-centre pith
// yet take on the outline of the stem, and uneven years.
import { Rng } from '../core/rng.js'
import { clamp, mix, smooth, TAU, GOLDEN } from '../core/math.js'
import { lin2lab, oklch } from '../core/color.js'
import { fbm, noise } from '../core/noise.js'
import { paint, PALETTES } from '../core/palette.js'
import { rootOf } from '../families/editions.js'

export const WOODS = ['rings', 'comb', 'maze', 'nautilus', 'citrus', 'agate']
export const HEARTS = ['well', 'geode', 'star', 'pool', 'lotus', 'coil']
const { abs, atan2, ceil, cos, exp, floor, hypot, log, max, min, PI, pow, sin, sqrt } = Math
const bump = (x, a, w) => exp(-(((x - a) / w) ** 2)), fract = x => x - floor(x)
const lch = c => { const [L, a, b] = lin2lab(c); return [L, hypot(a, b), atan2(b, a) * 180 / PI] }
/** The colour of a palette entry, held to a lightness and a least strength, so wood never comes out grey or washed out. */
const held = (c, L, C, dh = 0) => { const [, k, h] = lch(c); return oklch(L, max(C * 0.75, min(C * 1.35, k)), h + dh) }
const apart = (a, b) => abs(((a - b) % 360 + 540) % 360 - 180)

/** A brain-coral labyrinth on a grid: each spot sides with its neighbours and against those further out, until folds settle. */
const MAZE = 64
function labyrinth(r, folds) {
  const n = MAZE, step = n / folds, near = step * 0.42, far = step * 0.85, R = ceil(far), at = [], w = []; let a = 0, b = 0, u = Float32Array.from({ length: n * n }, () => r.range(-0.3, 0.3))
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = hypot(x, y); if (d <= near) a++; else if (d <= far) b++ }
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = hypot(x, y); if (d <= far) { at.push([x + n, y + n]); w.push((d <= near ? 1 / a : -1 / b) * 2.2) } }
  for (let t = 0; t < 8; t++) { const v = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let q = 0; for (let k = 0; k < w.length; k++) q += w[k] * u[(y + at[k][1]) % n * n + (x + at[k][0]) % n]; v[y * n + x] = clamp(q, -1, 1) } u = v }
  const ease = f => f * f * (3 - 2 * f)
  return (x, y) => { x = (x * 0.5 + 0.5) * (n - 1); y = (y * 0.5 + 0.5) * (n - 1); const i = clamp(floor(x), 0, n - 2), j = clamp(floor(y), 0, n - 2), f = ease(x - i), g = ease(y - j), k = j * n + i; return mix(mix(u[k], u[k + 1], f), mix(u[k + n], u[k + n + 1], f), g) }
}

/** Points set as in a sunflower, and the two nearest to a place: [distance to the wall between them, number of the nearest, distance to it]. */
function florets(count) {
  const px = new Float32Array(count), py = new Float32Array(count), R = x => sqrt((x + 0.5) / count); for (let i = 0; i < count; i++) { const r = R(i), a = i * GOLDEN; px[i] = r * cos(a); py[i] = r * sin(a) }
  const wide = 1 / sqrt(count) * 1.8
  return (x, y) => { const q = hypot(x, y), lo = max(0, floor((q - 2 * wide) ** 2 * count * (q > 2 * wide ? 1 : 0))), hi = min(count, floor((q + 2 * wide) ** 2 * count) + 2); let a = 9, b = 9, id = 0; for (let i = lo; i < hi; i++) { const d = (px[i] - x) ** 2 + (py[i] - y) ** 2; if (d < a) { b = a; a = d; id = i } else if (d < b) b = d } a = sqrt(a); b = sqrt(b); return [(b - a) / wide, id, a / wide] }
}

const made = new Map()
/** The anatomy of a species: { wood, heart, sap, ..., at(x, y) }. x, y across the wood, 1 at the inner side of the bark. */
export function anatomy(genome, { wood = null, heart = null } = {}) {
  const pal = genome.palette, key = [genome.family, genome.seed, genome.hue, typeof pal === 'string' ? pal : JSON.stringify(pal), wood, heart].join('|'), old = made.get(key); if (old) return old
  const r = new Rng(`wood:${rootOf(genome.family)}:${genome.seed}`), g = genome.genes ?? {}, p = paint(typeof pal === 'string' ? PALETTES[pal] ?? PALETTES['Deep lagoon'] : pal, genome.hue)
  // Temperament leans the draw: what glows in waves gets rings and coils, what sparks gets cells, what is quiet gets agate and stars.
  const w = r.fork('wood').weighted({ rings: 1 + (g.run ?? 0) * 1.2, comb: 1 + (g.spark ?? 0) * 1.5 + (g.dots ?? 0), maze: 1 + (g.restless ?? 0) * 0.4, nautilus: 0.9 + (g.ring ?? 0), citrus: 0.95 + (g.throb ?? 0), agate: 0.75 + ((g.run ?? 0) + (g.spark ?? 0) + (g.dots ?? 0) ? 0 : 0.6) })
  const h = r.fork('heart').weighted({ well: 1 + (g.breath ?? 0), geode: 1.1, star: 1, pool: 0.9 + (g.beat ?? 0) * 0.6, lotus: 0.95, coil: 0.6 + (g.ring ?? 0) * 0.6 })
  const o = { wood: wood ?? w, heart: heart ?? h, dark: r.chance(0.3), sap: r.chance(0.72) ? r.range(0.35, 1) : 0, folds: r.int(5, 9), size: r.range(0.24, 0.4), n: r.fork('n').next(), split: r.chance(0.4) ? r.range(0, TAU) : -1, own: r.range(0, 99) }
  const pa = r.range(0, TAU), pd = r.range(0.04, 0.16), pith = [pd * cos(pa), pd * sin(pa)], inside = 1 - pd * pd, hs = o.size = o.heart === 'geode' ? max(0.36, o.size) : o.size
  // Colours: a wood in two tones, a heart of another hue, a light. Lightness is set here so the end reads as cut flesh, not as bark.
  const vivid = c => lch(c)[1] > 0.13 ? c : held(c, 0.82, 0.15), glow = vivid(p.glow), glow2 = apart(lch(p.glow)[2], lch(p.glow2)[2]) > 25 ? vivid(p.glow2) : held(p.glow2, 0.8, 0.16, 70), base = [p.disc, p.rim, p.top, p.throat, p.tip].sort((a, b) => lch(b)[1] - lch(a)[1])[r.int(0, 1)]
  const far = [p.throat, p.stem, p.top, p.disc, p.glow2, p.tip].map(c => [c, apart(lch(c)[2], lch(base)[2]) * min(1, lch(c)[1] * 12)]).sort((a, b) => b[1] - a[1])[0][0]
  const pale = o.dark ? held(base, 0.42, 0.11) : held(base, 0.8, 0.105), deep = o.dark ? held(base, 0.2, 0.075) : held(base, 0.52, 0.15, 8), rich = held(far, o.dark ? 0.5 : 0.5, 0.17), ink = held(far, 0.2, 0.08), light = glow.map(x => x * 0.75 + 0.05), light2 = glow2.map(x => x * 0.75 + 0.05)
  Object.assign(o, { pal: p, light: glow, light2: glow2, pale, deep, rich, dim: ink })
  // Uneven years, as edges 0..1 and how strong each is.
  const years = 6 + Math.round(o.n * 6), edge = [0], might = []; { let slow = r.next(), sum = 0; const wide = []; for (let i = 0; i < years; i++) { slow = mix(slow, r.next(), 0.5); wide.push((1.25 - 0.55 * i / years) * (0.5 + slow) * r.range(0.75, 1.3)); sum += wide[i]; might.push(r.range(0.35, 1)) } for (const x of wide) edge.push(edge[edge.length - 1] + x / sum) }
  const comb = florets(Math.round(70 + o.n * 80)), domes = r.chance(0.35), maze = o.wood === 'maze' ? labyrinth(r.fork('maze'), 8 + Math.round(o.n * 3)) : null, rooms = r.int(9, 14), wedges = 9 + Math.round(o.n * 9), holes = r.int(5, 8), curl = r.sign(), layers = r.range(7, 11)
  /** Fills s = { lift (share of the radius), ink, glow, amount, soft, gloss, pearl, ao, phase } for a place on the end. */
  o.at = (x, y, s) => {
    const q = hypot(x, y), a = atan2(y, x)
    // Rings centre on the pith but take on the outline of the stem.
    const dx = x - pith[0], dy = y - pith[1], lean = dx * pith[0] + dy * pith[1], away = (lean + sqrt(max(0, lean * lean + inside * (dx * dx + dy * dy)))) / inside, turn = atan2(dy, dx)
    const wave = 0.05 * noise(cos(turn) * 2.2 + o.own, sin(turn) * 2.2, away * 2) + 0.008 * noise(cos(turn) * 5 + o.own, sin(turn) * 5, away * 3), t = clamp(away + wave * min(1, away * 3))
    const fine = noise(x * 21 + o.own, y * 21, 3.1), grain = noise(x * 9 + o.own, y * 9, 7.7), u = clamp((t - hs) / (1 - hs))
    let lift = 0, tone = 0.5, lit = 0, col2 = 0, soft = 0.35, gloss = 0.4, pearl = 0, ao = 1, phase = 0.5
    // ---- the wood
    if (o.wood === 'rings') {
      let k = 0; while (k < years - 1 && t > edge[k + 1]) k++; const f = clamp((t - edge[k]) / (edge[k + 1] - edge[k])), m = might[k], ray = pow(0.5 + 0.5 * sin(turn * 22 + noise(x * 2, y * 2, o.own) * 3), 8)
      lift = 0.05 * m * (smooth(0, 0.7, f) - 1.5 * smooth(0.78, 0.95, f)) + 0.006 * ray; tone = 0.95 - 0.8 * smooth(0.25, 0.85, f) - 0.14 * ray * (1 - f); lit = bump(f, 0.93, 0.085) * (k % 3 === 1 ? 0.95 : 0.45 * m) ; ao = 1 - 0.55 * smooth(0.78, 0.96, f); phase = k / years; col2 = k % 3 === 0 ? 0.8 * smooth(0.2, 0.7, f) : 0.12
    } else if (o.wood === 'comb') {
      const [wall, id, d] = comb(x * 0.98, y * 0.98), open = smooth(0.1, 0.34, wall), rnd = fract(sin(id * 12.9898 + o.own) * 43758.5453), on = rnd < 0.3 ? 1 : 0; phase = rnd
      if (domes) { lift = 0.055 * sqrt(max(0, 1 - (d / 0.62) ** 2)) - 0.02; tone = 0.25 + 0.75 * smooth(0.6, 0.1, d); lit = on ? 0.75 * smooth(0.5, 0.05, d) : 0.4 * smooth(0.16, 0.02, wall); soft = 0.7; gloss = 0.75; ao = 0.55 + 0.45 * open }
      else { lift = 0.03 * (1 - smooth(0.02, 0.16, wall)) - open * (0.07 + 0.05 * rnd); tone = 1 - 0.85 * open; lit = open * (on ? 0.95 : 0.12) * smooth(0.7, 0.05, d); ao = 1 - 0.6 * open; col2 = on ? 0 : open * 0.55 }
    } else if (o.wood === 'maze') {
      const m = maze(x * 0.94, y * 0.94), top = smooth(-0.7, 0.6, m); lift = 0.085 * top - 0.055; tone = 0.08 + 0.92 * smooth(-0.3, 0.7, m); lit = smooth(-0.3, -0.9, m) * (0.35 + 0.65 * smooth(-0.1, 0.35, noise(x * 2.3 + o.own, y * 2.3, 1))); ao = 0.45 + 0.55 * top; gloss = 0.35 + 0.35 * top; soft = 0.5; phase = 0.5 + 0.5 * grain
    } else if (o.wood === 'nautilus') {
      // One wall winds outwards, and curved partitions make rooms along it, each lit or dark.
      const g = log(max(q, 0.08)), sp = fract(curl * a / TAU + g * 1.25 + o.own), wall = min(sp, 1 - sp) * 1.7, f = (curl * a / TAU + floor(curl * a / TAU + g * 1.25 + o.own) * 0) * rooms + sp * 1.5, cr = fract(f), part = min(cr, 1 - cr) * 1.1, m = min(wall, part), ridge = 1 - smooth(0.07, 0.2, m), id = floor(f) + floor(g * 1.25 + curl * a / TAU + o.own) * 5
      phase = fract(id * 0.618 + 0.13); lift = 0.05 * ridge - (1 - ridge) * (0.05 + 0.07 * smooth(0.1, 0.5, m)); tone = 0.97 * ridge + (1 - ridge) * 0.25; col2 = (1 - ridge) * (phase > 0.5 ? 0.9 : 0.3); lit = (1 - ridge) * (phase < 0.36 ? 0.9 * smooth(0.15, 0.45, m) : 0.05); ao = 0.5 + 0.5 * ridge; pearl = 0.3 * ridge; gloss = 0.7
    } else if (o.wood === 'citrus') {
      const f = fract(turn / TAU * wedges + 0.06 * noise(t * 5, o.own, 0) + 0.35), wall = min(f, 1 - f) * min(1, t * 2.2), id = floor(turn / TAU * wedges + 0.35), skin = 1 - smooth(0.03, 0.1, wall), end = 1 - smooth(0.9, 0.96, t), juice = noise(cos(turn) * 17 * (0.6 + t) + o.own, sin(turn) * 17 * (0.6 + t), t * 4.5)
      const flesh = (1 - skin) * end; lift = 0.03 * (skin * 1.1 + (1 - end)) + flesh * (0.045 * sqrt(clamp(wall * 3.2)) - 0.035 + 0.022 * juice); tone = skin * 0.98 + (1 - end) * 0.9 + flesh * (0.28 + 0.4 * t + 0.3 * juice); col2 = flesh * 0.75; lit = flesh * (0.2 + 0.55 * smooth(0.15, 0.6, juice)) * (0.4 + 0.6 * (1 - t)); soft = 0.4 + 0.5 * flesh; gloss = 0.35 + 0.6 * flesh; ao = 0.7 + 0.3 * smooth(0, 0.12, wall); phase = fract(id / wedges)
    } else { // agate
      const c = t * layers + 1.5 * fbm(x * 1.9 + o.own, y * 1.9, 2, 3) * smooth(0, 0.5, q), f = fract(c), k = floor(c), kind = fract(k * 0.618 + o.own); tone = kind < 0.35 ? 0.12 : kind < 0.7 ? 0.98 : 0.55; tone = mix(tone, fract((k + 1) * 0.618 + o.own) < 0.35 ? 0.12 : 0.8, smooth(0.86, 1, f) * 0.6); lift = 0.012 * sin(f * PI) + (kind < 0.35 ? -0.016 : 0.006); lit = kind > 0.82 ? 0.75 * sin(f * PI) : 0; col2 = kind > 0.45 && kind < 0.62 ? 0.85 : 0; pearl = 0.35; gloss = 0.95; soft = 0.55; phase = kind
    }
    // Growth slows towards the bark: everything sinks into a calm band there, and into the heart's collar.
    const calm = smooth(0.985, 0.94, q); lift *= calm; lit *= calm
    let c = blend3(deep, pale, clamp(tone + 0.06 * grain + 0.05 * fine)); if (col2 > 0) c = mix3(c, rich, col2); let gc = light, amount = lit
    // ---- the heart
    const rim = o.heart === 'star' ? hs * (0.62 + 0.62 * pow(abs(cos(turn * o.folds / 2)), 2.4)) : hs * (1 + 0.1 * noise(cos(turn) * 2 + o.own, sin(turn) * 2, 9)), v = t / rim
    if (v < 1.35) {
      const collar = bump(v, 1.08, 0.09), in1 = 1 - smooth(0.94, 1.0, v); let hl = 0, hc = rich, ha = 0, hs2 = 0.4, hg = 0.5, hp = 0, hao = 1, hph = 0.1, col = light2
      if (o.heart === 'well') { const deepest = smooth(1, 0.72, v), rib = 0.5 + 0.5 * sin(v * 17); hl = -0.62 * deepest + 0.03 * rib * deepest; hc = blend3(ink, rich, 0.35 + 0.65 * rib * (1 - deepest)); ha = smooth(0.72, 0.1, v) * 0.95 + 0.25 * rib * deepest * smooth(0.45, 0.9, v); hao = 1 - 0.55 * deepest; hg = 0.7; if (v < 0.4) hl += 0.2 * sqrt(max(0, 1 - (v / 0.4) ** 2)) }
      else if (o.heart === 'geode') { hl = -0.3 * smooth(1, 0.35, v) + 0.03 * fine; hc = blend3(ink, rich, 0.3 + 0.7 * smooth(0.4, 1, v)); ha = 0.45 * smooth(0.6, 0, v); hao = 0.55 + 0.45 * v; hg = 0.8; hp = 0.3 }
      else if (o.heart === 'star') { hl = 0.05 * bump(v, 0.86, 0.12) - 0.09 * smooth(0.75, 0.2, v); hc = blend3(ink, rich, 0.25 + 0.75 * smooth(0.15, 0.9, v)); ha = 0.9 * bump(v, 0.62, 0.09) + 0.85 * smooth(0.2, 0, v); hs2 = 0.6; hao = 0.75 }
      else if (o.heart === 'pool') { const f = noise(x * 13 + o.own, y * 13, 4); hl = -0.055 + 0.035 * smooth(0.8, 1, v) + 0.004 * f; hc = blend3(light2, rich, 0.25 + 0.5 * smooth(0.2, 1, v)); ha = 0.45 + 0.4 * smooth(0.9, 0.2, v) + 0.12 * f; hs2 = 0.9; hg = 1; hao = 0.95 }
      else if (o.heart === 'lotus') { const b = turn * holes / TAU + 0.3, i = Math.round(b), aa = (i - 0.3) * TAU / holes, e = min(hypot(dx - cos(aa) * rim * 0.63, dy - sin(aa) * rim * 0.63) / (rim * min(0.27, 1.75 / holes)), hypot(dx, dy) / (rim * 0.24)), pit = smooth(1, 0.7, e); hl = 0.035 + 0.03 * bump(e, 1.15, 0.2) - 0.42 * pit; hc = blend3(mix3(rich, pale, 0.25), ink, pit * 0.8); ha = 0.95 * smooth(0.8, 0.2, e) + 0.3 * bump(e, 1, 0.12); hao = 1 - 0.5 * pit; hs2 = 0.6; hg = 0.6; hph = fract(i * 0.37) }
      else { const sp = fract(turn / TAU * curl - v * 2.6 + o.own), wd = min(sp, 1 - sp); hl = 0.09 * (1 - smooth(0.12, 0.3, wd)) - 0.06; hc = blend3(ink, pale, 1 - smooth(0.12, 0.34, wd)); ha = 0.85 * smooth(0.28, 0.48, wd); hao = 0.6 + 0.4 * (1 - smooth(0.2, 0.45, wd)); hg = 0.7 }
      const dark = smooth(1.35, 1.08, v) * 0.6; c = mix3(c, deep.map((w, i) => w * 0.55 + ink[i] * 0.3), dark * (1 - in1)); lift = mix(lift + 0.05 * collar, hl, in1); amount = mix(amount * (1 - dark), ha, in1); c = mix3(c, hc, in1); gc = in1 > 0.5 ? col : gc; soft = mix(soft, hs2, in1); gloss = mix(gloss, hg, in1); pearl = mix(pearl, hp, in1); ao = mix(ao, hao, in1); phase = in1 > 0.5 ? hph : phase
    }
    // A drying split along one ray, lit from below.
    if (o.split >= 0 && o.heart !== 'lotus') { const off = abs(((turn - o.split - 0.12 * sin(t * 9)) % TAU + TAU * 1.5) % TAU - PI) * t, wide = 0.022 * smooth(hs * 1.1, 0.75, t) * smooth(1.02, 0.9, q), k = wide > 0 ? smooth(wide * 1.5, wide * 0.6, off) : 0; if (k > 0) { lift -= 0.13 * k; c = mix3(c, ink, k * 0.8); amount = max(amount * (1 - k), 0.85 * k); gc = k > 0.4 ? light : gc; ao *= 1 - 0.4 * k } }
    // The living line under the bark: a bright groove, with a soft inner bark outside it.
    const line = bump(q, 0.965, 0.02); amount = max(amount, 0.95 * line); if (line > 0.35) { gc = light; phase = 0.5 } c = mix3(c, light, 0.7 * line); lift = lift * (1 - line) - 0.035 * line
    s.lift = lift; s.ink = c; s.glow = gc; s.amount = clamp(amount); s.soft = soft; s.gloss = clamp(gloss + 0.1 * fine); s.pearl = pearl; s.ao = ao; s.phase = phase; s.along = t; return s
  }
  made.size > 60 && made.clear(); made.set(key, o); return o
}
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const blend3 = (a, b, t) => t <= 0 ? a : t >= 1 ? b : mix3(a, b, t)
