// The movement a kind of plant has of its own, whatever the wind: breathing, a swallow that climbs a stem, valves that open in turn, a
// slow wringing, a shiver. For families that stood nearly still in calm air.
//
// One law, two layers of it. A wave runs through the whole plant, and what it does where it passes is the family's business. A point's
// shift depends only on where it rests (and which way its skin looks), smoothly, so what touches stays touching, and nothing is stored
// in the vertices: the shape at rest, the mesh and its size are what they were. src/three/stir.js repeats the law on the graphics card.
//
// A layer: how far        swell   out from the plant's axis, a share of the distance to it
//                         lift    up and down, in plant heights
//                         lean    sideways, in plant heights at the top; it goes round, so a tip draws a loop
//                         twist   a turn about the axis, radians at the top
//                         girth   a stem swells about its own middle where the wave is, a share of its thickness
//                         pulse   out along the skin, in plant heights; for bodies of one smooth skin (a hard edge would open)
//          which way      up      waves from foot to top (below 0: down), out: from the axis outwards, round: about the axis (whole numbers)
//          when           rate    rounds a second, sharp: 0 a sine .. 1 a short beat and a long rest
//   hold (of the family): how high above the ground it is quite free, in plant heights; 0 for one that touches nothing.
//   Below 0: what it grows on stays still, and only what stands out from it moves, from that far off the axis

import { LIVE, WANDER } from './moves-live.js'

const { sin, cos, min, max, sqrt, hypot, atan2 } = Math, TAU = 6.283, KEYS = ['swell', 'lift', 'lean', 'twist', 'up', 'out', 'round', 'rate', 'pulse', 'sharp', 'girth']
/** Every family with a movement of its own: { id: [hold, layer, layer?] }. */
export const MOVES = LIVE

const kept = new WeakMap(), hash = n => { const x = sin(n * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x) }
/**
 * What this very plant does: { hold, A: [swell, lift, lean, twist, up, out, round, rate, pulse, sharp, girth, start] x 2 }, or null for one
 * that has no movement of its own. Each plant keeps its own time, so that two side by side never move in step.
 */
export function movesOf(genome) {
  if (!genome) return null; if (kept.has(genome)) return kept.get(genome); const m = Object.hasOwn(MOVES, genome.family) ? MOVES[genome.family] : null; let r = null
  if (m) { const s = typeof genome.seed === 'number' ? genome.seed : 7, pace = 0.86 + 0.28 * hash(s), start = hash(s + 31), A = [start, (start * 7.13 + 0.37) % 1].map((from, i) => { const l = m[i + 1] ?? {}; return [...KEYS.map(k => (l[k] ?? 0) * (k === 'rate' ? pace : 1)), from] }); r = { hold: m[0], A } }
  kept.set(genome, r); return r
}
const ease = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/**
 * The shift of a point that rests at p with normal n, on a stem whose middle is at c (null: not on one), at time t, in the plant's own frame. H: its height. 0 at time 0, and it comes in over two seconds,
 * so a plant at rest is exactly at rest. out: an array to put it in.
 */
export function stir(p, n, c0, q, H, t, out = [0, 0, 0]) {
  out[0] = out[1] = out[2] = 0; const x = p[0] / H, y = p[1] / H, z = p[2] / H, w = (q.hold > 0 ? ease(0, q.hold, y) : q.hold < 0 ? ease(-q.hold, -q.hold * 1.6, hypot(x, z)) * ease(0, 0.25, y) : 1) * ease(0, 2, t) * H; if (!(w > 0)) return out
  const r = hypot(x, z), h = min(1.3, max(0, y)), tall = h * sqrt(h), a = atan2(z, x + 1e-6), mid = min(1, r * 5)
  const ox = c0 ? p[0] - c0[0] : 0, oy = c0 ? p[1] - c0[1] : 0, oz = c0 ? p[2] - c0[2] : 0, thick = c0 ? min(1, 0.04 * H / max(1e-6, hypot(ox, oy, oz))) / H : 0 // a fat trunk swells no further than a limb
  for (const A of q.A) { const [swell, lift, lean, twist, up, away, round, rate, pulse, sharp, girth, start] = A; if (!rate) continue
    const f = TAU * (t * rate - h * up - r * away + start) - a * round, wave = u => { const s = sin(u), b = (0.5 + 0.5 * s) ** 5 * 1.6 - 0.4; return s + (b - s) * sharp }, on = round ? mid : 1, s = wave(f) * on * w, c = sin(f + 1.9) * on * w, tw = twist * s * min(1, h * 1.4), g = girth * s * thick
    out[0] += x * swell * s + lean * tall * s - z * tw + (n ? n[0] * pulse * s : 0) + ox * g; out[1] += lift * s + (n ? n[1] * pulse * s : 0) + oy * g; out[2] += z * swell * s + lean * tall * c + x * tw + (n ? n[2] * pulse * s : 0) + oz * g }
  return out
}
/**
 * Which way the skin at p looks once stir() has moved it: n, turned by the slope of the law. Good for the wide movements (swell, lift, lean,
 * twist); what a limb does about its own middle and what fades in near the ground are left out, being small. Not of length one.
 */
export function stirNormal(p, n, q, H, t, much = 1, out = [0, 0, 0]) {
  const x = p[0] / H, y = p[1] / H, z = p[2] / H, r = hypot(x, z), w = (q.hold > 0 ? ease(0, q.hold, y) : q.hold < 0 ? ease(-q.hold, -q.hold * 1.6, r) * ease(0, 0.25, y) : 1) * ease(0, 2, t) * much, [a, b, c] = n; out[0] = a; out[1] = b; out[2] = c; if (!(w > 0)) return out
  const h = min(1.3, max(0, y)), k = sqrt(h), tall = h * k, turn = min(1, h * 1.4), g = atan2(z, x + 1e-6), mid = min(1, r * 5), R = max(r, 0.05)
  for (const A of q.A) { const [swell, lift, lean, twist, up, away, round, rate, , sharp, , start] = A; if (!rate) continue
    const f = TAU * (t * rate - h * up - r * away + start) - g * round, u = sin(f), e = 0.5 + 0.5 * u, on = (round ? mid : 1) * w, s = (u + (e ** 5 * 1.6 - 0.4 - u) * sharp) * on, ds = cos(f) * (1 + (4 * e ** 4 - 1) * sharp) * on, l = lean * c * on
    // What the shift does along n, by where the wave stands (all) and by where the point is (the rest).
    const all = (swell * (x * a + z * c) + lift * b + lean * tall * a + twist * turn * (x * c - z * a)) * ds + tall * l * cos(f + 1.9), side = -TAU * away * all / R, spin = -round * all / (R * R)
    out[0] -= swell * a * s + twist * turn * c * s + x * side - z * spin; out[1] -= 1.5 * k * (lean * a * s + l * sin(f + 1.9)) - TAU * up * all; out[2] -= swell * c * s - twist * turn * a * s + z * side + x * spin }
  return out
}
/** Which way the light goes in a stone that has no veins to lead it: [up, out], in its own lengths; null for a plant whose light knows the way. */
export const wanderOf = genome => genome && Object.hasOwn(WANDER, genome.family) ? WANDER[genome.family] : null
