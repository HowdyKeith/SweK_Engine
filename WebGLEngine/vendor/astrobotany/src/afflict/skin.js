// How an afflicted skin looks and moves, on numbers. src/three/afflict.js runs the same laws on the graphics card with the same
// constants: change both together. A front is never a blurred vertex colour: the smooth amount is cut by the grain of the surface.
import { cells, fbm } from '../core/noise.js'
import { STRAINS } from './kinds.js'

export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ramp = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const mix = (a, b, t) => a + (b - a) * t, blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
/** Shared by the bake and the shader. edge: how far the grain moves a front. Colours linear. */
export const LOOK = {
  edge: 0.34,
  dry: [0.36, 0.19, 0.075], char: [0.021, 0.018, 0.0185], sheen: [0.075, 0.074, 0.082], ash: [0.36, 0.345, 0.335], coal: [1, 0.2, 0.025], flare: [1, 0.55, 0.13],
  rime: [0.8, 0.9, 1], deepIce: [0.12, 0.3, 0.46], iceLight: [0.25, 0.6, 0.9], scar: [0.16, 0.125, 0.105],
}
/** The burning colour of something this hot, 0..1.2: dull red, orange, yellow white. */
export const heatColor = h => blend(LOOK.coal, LOOK.flare, ramp(0.5, 1.15, h))
/**
 * Paint one vertex. s: { char, fire, ice, sick, scar }; g: { n (cloud 0..1), crack (0 on a cell's edge .. 1 in its middle), vein 0..1, up (how much it faces up -1..1), rim (how
 * far out it is, 0..1) }; ink, glow [r, g, b, amount], skin [soft, gloss, pearl]; all linear 0..1. Returns { ink, glow, amount, soft, gloss, pearl, ao }.
 */
export function paintSkin(s, g, ink, glow, amount, soft, gloss, pearl, strain = null) {
  let I = ink, G = glow, A = amount; const L = LOOK, jag = (g.n - 0.5) * L.edge * 2
  if (s.sick > 0.004 && strain) {
    const T = STRAINS[strain], a = s.sick + jag * ramp(0, 0.2, s.sick) * (1 - ramp(0.7, 0.95, s.sick)), on = ramp(0.2, 0.34, a), old = ramp(0.45, 0.95, s.sick), lum = I[0] * 0.3 + I[1] * 0.55 + I[2] * 0.15, vein = ramp(0.55, 0.95, g.vein)
    I = blend(I, blend(T.skin, T.deep, clamp(0.75 - g.crack * 0.6 - lum * 0.8 + vein * 0.3)), on * (0.72 + 0.28 * old)); const edge = ramp(0.1, 0.24, a) * (1 - ramp(0.27, 0.42, a)), web = vein * on * (0.22 + 0.4 * (1 - old))
    A = Math.max(A * (1 - on * 0.92), edge * 0.95, web); if (edge > 0.02 || web > 0.02) G = blend(G, blend(T.glow, T.front, clamp(edge * 1.6)), on > 0.02 || edge > 0.1 ? 1 : 0)
    soft = mix(soft, T.soft, on); gloss = mix(gloss, T.gloss, on); pearl *= 1 - on * 0.8
  }
  if (s.char > 0.004 || s.fire > 0.004) {
    const c = s.char + jag * ramp(0, 0.2, s.char) * (1 - ramp(0.8, 1, s.char)), dry = ramp(0.03, 0.3, c), black = ramp(0.36, 0.48, c), ash = ramp(0.72, 1, c) * ramp(0.5, 0.74, g.n) * ramp(0.1, 0.4, g.crack) * (0.35 + 0.65 * ramp(-0.2, 0.8, g.up)), lum = I[0] * 0.3 + I[1] * 0.55 + I[2] * 0.15
    I = blend(I, L.dry.map(x => x * (0.35 + lum * 1.6)), dry * 0.85); I = blend(I, blend(L.char.map(x => x * ramp(-0.1, 0.25, g.crack)), L.sheen, ramp(0.25, 0.8, g.crack) * (0.35 + 0.65 * g.n)), black); I = blend(I, L.ash, ash * 0.62 * (1 - s.fire * 0.6))
    // Light: a thin burning line where brown turns black, and coals down in the cracks for as long as it burns.
    const line = ramp(0.27, 0.37, c) * (1 - ramp(0.42, 0.56, c)) * ramp(0.04, 0.3, s.fire), coal = black * (1 - ramp(0.05, 0.19, g.crack)) * ramp(0.03, 0.4, s.fire), hot = clamp(line * 0.95 + coal * (0.3 + 0.6 * s.fire)), keep = 1 - Math.max(black, dry * 0.7)
    if (hot > 0.02) G = heatColor(hot * (0.55 + s.fire * 0.6)); A = Math.max(A * keep, hot); soft = mix(soft, 0.02, black); gloss = mix(gloss * (1 - dry * 0.8), 0.24, black * (1 - ash)); pearl *= 1 - dry
  }
  if (s.ice > 0.004) {
    const a = s.ice + jag * 0.8 * (1 - ramp(0.8, 1, s.ice)), rime = ramp(0.12, 0.3, a) * clamp(0.12 + 0.6 * ramp(0, 0.8, g.up) + 0.45 * g.rim), solid = ramp(0.35, 0.75, s.ice), fern = ramp(0.35, 0.8, g.vein), white = clamp(rime * (0.35 + 0.65 * fern) + solid * 0.3 * (1 - ramp(0.05, 0.3, g.crack)))
    I = blend(I, [0, 1, 2].map(k => I[k] * 0.45 + L.deepIce[k] * 0.55), solid * 0.8); I = blend(I, L.rime, white * 0.9); A *= 1 - solid * 0.75; const edge = ramp(0.08, 0.2, a) * (1 - ramp(0.24, 0.4, a)); if (edge > 0.05 && edge * 0.4 > A) { G = L.iceLight; A = edge * 0.4 }
    soft = mix(soft, 0.55, solid * 0.8); gloss = mix(gloss, 0.95 - white * 0.5, clamp(solid + rime * 0.5)); pearl *= 1 - solid * 0.5
  }
  if (s.scar > 0.02 && s.char < 0.4) I = blend(I, L.scar.map(x => x * (0.6 + g.crack * 0.9)), s.scar * ramp(0.42, 0.68, g.n) * 0.7 * (1 - s.ice)) // healed: pitted, never quite the same again
  return { ink: I, glow: G, amount: clamp(A), soft: clamp(soft), gloss: clamp(gloss), pearl: clamp(pearl) }
}
/** The grain of a point: the noise that cuts fronts and cracks. f: cells per metre. */
export function grainAt(x, y, z, f, up, rim, own = 0) {
  const n = clamp(0.5 + 0.75 * fbm(x * f * 0.8 + own, y * f * 0.8, z * f * 0.8, 3)), [a, b] = cells(x * f + own, y * f * 0.72, z * f), v = Math.abs(fbm(x * f * 0.42 + 31 + own, y * f * 0.3, z * f * 0.42, 3)); return { n, crack: clamp((b - a) * 1.7), vein: 1 - clamp(v * 7), up, rim }
}
const turn = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c); return [v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d, v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d, v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d] }
/** Leaves and petals curl about where they grow from as they char or sicken, then let go: a leaf that is one patch falls whole. along 0..1 out along it. */
export function curlLeaf(p, n, pivot, axis, along, s, whole, wilts = 0) {
  const k = Math.max(ramp(0.16, 0.8, s.char), wilts * ramp(0.35, 1, s.sick) * 0.45) * 1.75, a = k * along, h = Math.hypot(axis[0], axis[2]), side = h > 0.05 ? [axis[2] / h, 0, -axis[0] / h] : [1, 0, 0], small = (1 - 0.3 * Math.min(1, k)) * (1 - ramp(whole ? 0.86 : 0.05, 1, s.gone)), q = turn([(p[0] - pivot[0]) * small, (p[1] - pivot[1]) * small, (p[2] - pivot[2]) * small], side, a), drop = whole ? Math.max(0, pivot[1]) * s.gone * s.gone : 0
  return [[pivot[0] + q[0], pivot[1] + q[1] - drop, pivot[2] + q[2]], turn(n, side, a)]
}
