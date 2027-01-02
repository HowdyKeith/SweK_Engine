// Soft matter: ten more things any plant can be made of. goo sags, drips and strings; jelly lets the light through, holds bubbles and
// seeds, and wobbles when touched; furry; slime, a film with skins stretched between limbs; wax that has run; froth; silk wound
// round and strung across; mercury, liquid metal; gauze, thin as smoke; honey.
// Ten dials of the group `matter`, marked rare (see src/families/registry.js): absent from a genome unless it asks, and then only this file runs.
//
// 1. swell(): the skin itself moves out in lumps, runs and folds, a smooth function of the place, so nothing comes apart.
// 2. repaint(): its colour, and how it takes the light. Wet matter is written with a high gloss, dry matter with a low one:
//    that is how src/three/goo-skin.js and tools/raster.mjs know which skin is which, with no attribute of their own.
// 3. src/parts/goo-parts.js: real geometry. Drips, strings, skins, tufts, runs, froth, threads, beads, wisps, pools.
// A family that builds its own matter sets `ownMatter: true`: then only the dials' light and motion act, and it paints by the same rule.
//
// Motion (src/motion.js): a hanging drip is a part whose axis points straight down; it stretches slowly and springs back when its
// drop lets go. ctx.drips tells everyone else where: see drip() in goo-parts.js.
import { GENES } from '../families/registry.js'
import { clamp, cross, mix, norm, smooth } from '../core/math.js'
import { blend, hex, lin2lab, oklch, ramp, tune } from '../core/color.js'
import { cells, noise } from '../core/noise.js'
import { addSoft } from './goo-parts.js'

export const SOFT = ['goo', 'jelly', 'furry', 'slime', 'wax', 'froth', 'silk', 'mercury', 'gauze', 'honey']
const LABEL = { goo: 'Goo', jelly: 'Jelly', furry: 'Fur', slime: 'Slime film', wax: 'Melted wax', froth: 'Froth', silk: 'Silk wrap', mercury: 'Liquid metal', gauze: 'Smoke gauze', honey: 'Honey' }
for (const k of SOFT) GENES[k] = [0, 1, 0, LABEL[k], 'matter', true]

/** The soft dials of a genome, 0..1 each, or null when it has none. */
export function softDials(g) { const d = {}; let any = false; for (const k of SOFT) { d[k] = clamp(+g[k] || 0); any ||= d[k] > 0 } return any ? d : null }

/** The hue of a colour in degrees, how strong it is, and how light. */
const lch = c => { const [L, a, b] = lin2lab(c); return [L, Math.hypot(a, b), Math.atan2(b, a) * 180 / Math.PI] }
/** The colours soft matter takes on this plant: from its palette, its strongest colour first; genome.world.matter[name] overrides one. */
export function softLook(ctx) {
  const pal = ctx.pal, w = ctx.genome.world?.matter ?? {}, r = ctx.fork('soft:look').rng
  const [first, second] = ['glow', 'disc', 'glow2', 'rim', 'top'].map(k => lch(pal[k])).sort((a, b) => b[1] - a[1]), own = k => w[k] ? hex(w[k]) : null, h = first[2], h2 = Math.abs(((second[2] - h + 540) % 360) - 180) > 25 ? second[2] : h + r.pick([-70, 60, 140])
  const L = {
    goo: own('goo') ?? oklch(0.68, 0.21, h), gooDeep: oklch(0.36, 0.17, h - 14),
    jelly: own('jelly') ?? oklch(0.72, 0.19, h2), jellyDeep: oklch(0.42, 0.19, h2 + 16), seed: oklch(0.32, 0.12, h + 20),
    fur: own('furry') ?? tune(pal.stem, 0.06, 1.15), furTip: tune(blend(pal.disc, pal.rim, 0.5), 0.02, 1.1),
    slime: own('slime') ?? oklch(0.74, 0.17, mix(128, h, 0.25)), wax: own('wax') ?? blend(oklch(0.88, 0.08, h2), oklch(0.91, 0.115, 80), 0.75), waxDeep: blend(oklch(0.7, 0.12, h2 - 10), oklch(0.74, 0.11, 62), 0.7),
    froth: own('froth') ?? oklch(0.965, 0.018, h), frothDeep: oklch(0.7, 0.07, h), silk: own('silk') ?? oklch(0.93, 0.035, 85), silkDeep: oklch(0.7, 0.06, h2),
    metal: own('mercury') ?? [0.74, 0.77, 0.82], gauze: own('gauze') ?? oklch(0.82, 0.06, h), gauzeDeep: oklch(0.5, 0.1, h2),
    honey: own('honey') ?? [1, 0.56, 0.055], honeyDeep: [0.42, 0.1, 0.004], o: [r.range(0, 99), r.range(0, 99), r.range(0, 99)], h,
  }
  /** Deep to full, as t => colour. */ L.ramp = { goo: ramp([L.gooDeep, L.goo]), jelly: ramp([L.jellyDeep, L.jelly]), wax: ramp([L.waxDeep, L.wax]), froth: ramp([L.frothDeep, L.froth]), silk: ramp([L.silkDeep, L.silk]), gauze: ramp([L.gauzeDeep, L.gauze]), honey: ramp([L.honey, L.honeyDeep]) }
  return L
}

/** How much of the plant a matter covers at a spot: patches at half a dial, all of it from about 0.8. */
export const coverAt = (d, s, H, p, k = 0) => d >= 0.8 ? 1 : smooth(0, 0.22, d * 1.35 - 0.12 - (0.5 + 0.5 * noise(p[0] * 9 / H + s.o[0] + k * 7, p[1] * 9 / H + s.o[1], p[2] * 9 / H + s.o[2])) * 0.95)

/** The pass. Runs once the plant, its weather and its other matter are done; does nothing to a plant without soft dials. */
export function softMatter(ctx, m) {
  const g = softDials(ctx.g); if (!g) return
  if (ctx.family.ownMatter) return
  const d = {}; for (const k of SOFT) d[k] = g[k] ** 0.7
  const s = softLook(ctx), kind = new Uint8Array(m.n); for (const i of m.veil) kind[i] = 1; for (const i of m.clear) kind[i] = 2
  swell(ctx, m, d, s, kind); repaint(ctx, m, d, s, kind); addSoft(ctx, m, d, s); relist(m, d)
  m.at().thin(false).flex(0).glow()
}

/** How thick the body is at a vertex: a stem's own radius, else a share of the plant. */
export const girthOf = (m, H, least = 0.003) => { const P = m.posA, R = m.rootA; return v => R[v * 7 + 6] ? H * 0.012 : clamp(Math.hypot(P[v * 3] - R[v * 7], P[v * 3 + 1] - R[v * 7 + 1], P[v * 3 + 2] - R[v * 7 + 2]), H * least, H * 0.05) }

/** Lumps, runs and folds. The height of each is a function of the place alone, so shells, joints and seams move together, and its slope
 *  turns the normals. A thin skin barely moves: it has nothing to swell with. */
function swell(ctx, m, d, s, kind) {
  const H = ctx.height, P = m.posA, N = m.norA, [a, b, c] = s.o, girth = girthOf(m, H, 0), k = 1 / H
  const lumps = d.goo * 0.75, runs = d.wax * 0.3, puffs = d.froth * 0.85, slack = d.honey * 0.5 + d.jelly * 0.3 + d.mercury * 0.2, wound = d.silk * 0.09; if (!(lumps + runs + puffs + slack + wound)) return
  const height = (x, y, z) => {
    let h = 0; x *= k; y *= k; z *= k
    if (lumps) { const n = noise(x * 17 + a, y * 10 + b, z * 17 + c); h += lumps * (0.35 + 0.75 * n + 0.3 * noise(x * 37 + b, y * 19, z * 37 + a)) }
    if (runs) { const n = 1 - Math.abs(noise(x * 30 + a, y * 4 + b, z * 30 + c)); h += runs * (n * n * n * 1.7 - 0.15) }
    if (puffs) { const [f1] = cells(x * 24 + a, y * 24 + b, z * 24 + c); h += puffs * (1 - f1 * f1 * 1.5) }
    if (slack) h += slack * (0.4 + 0.8 * noise(x * 11 + c, y * 7 + a, z * 11 + b))
    if (wound) h += wound * Math.sin((y * 150 + noise(x * 9 + a, y * 9, z * 9) * 9))
    return h
  }
  // How fine the skin is drawn at each vertex: its shortest edge. A thread is drawn finer than a petal, and may swell no more than that.
  const fine = new Float32Array(m.n).fill(H * 0.02); for (const L of [m.solid, m.veil, m.clear]) for (let t = 0; t < L.length; t += 3) for (let k = 0; k < 3; k++) { const p = L[t + k], q = L[t + (k + 1) % 3], l = Math.hypot(P[p * 3] - P[q * 3], P[p * 3 + 1] - P[q * 3 + 1], P[p * 3 + 2] - P[q * 3 + 2]); if (l > 1e-7) { if (l < fine[p]) fine[p] = l; if (l < fine[q]) fine[q] = l } }
  const e = H * 0.006 // wide enough that a coarse mesh is not shaded finer than it is
  for (let i = 0; i < m.n; i++) {
    const j = i * 3, x = P[j], y = P[j + 1], z = P[j + 2], n = [N[j], N[j + 1], N[j + 2]], g = Math.min(girth(i), fine[i] * (m.rootA[i * 7 + 6] ? 0.9 : 6)) * (kind[i] === 1 ? 0.12 : 1)
    const low = smooth(0, H * 0.02, y), part = m.rootA[i * 7 + 6], raw = height(x, y, z), h = Math.max(part ? 0 : -0.4, raw), t = norm(cross(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), q = cross(n, t)
    const u = (height(x + t[0] * e, y + t[1] * e, z + t[2] * e) - raw) * g / e, v = (height(x + q[0] * e, y + q[1] * e, z + q[2] * e) - raw) * g / e, slope = raw < h ? 0 : 1 / Math.max(1, Math.hypot(u, v) / 1.1)
    const out = h * g * (0.4 + 0.6 * low), sag = (lumps + d.honey * 0.4) * g * 0.35 * Math.max(0, h) * low
    P[j] = x + n[0] * out; P[j + 1] = Math.max(Math.min(y, 0), y + n[1] * out - sag); P[j + 2] = z + n[2] * out
    const w = norm([n[0] - (t[0] * u + q[0] * v) * slope, n[1] - (t[1] * u + q[1] * v) * slope, n[2] - (t[2] * u + q[2] * v) * slope]); N[j] = w[0]; N[j + 1] = w[1]; N[j + 2] = w[2]
  }
}

const to = (I, j, c, k) => { I[j] += (c[0] - I[j]) * k; I[j + 1] += (c[1] - I[j + 1]) * k; I[j + 2] += (c[2] - I[j + 2]) * k }
/** What each matter does to the skin that is there. Wet: gloss 1. Dry: gloss under 0.3. What stays bare keeps to 0.42 at most. */
function repaint(ctx, m, d, s, kind) {
  const P = m.posA, N = m.norA, I = m.inkA, G = m.glowA, S = m.skinA, H = ctx.height, any = Math.max(...SOFT.map(k => d[k]))
  for (let i = 0; i < m.n; i++) {
    const j = i * 4, p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], ny = N[i * 3 + 1], thin = kind[i] === 1; if (any) S[j + 1] = Math.min(S[j + 1], 0.42)
    const n = 0.5 + 0.5 * noise(p[0] * 13 / H + s.o[2], p[1] * 9 / H + s.o[0], p[2] * 13 / H + s.o[1]), at = (k, q) => d[k] ? coverAt(d[k], s, H, p, q) * Math.min(1, d[k] * 2.5) : 0, lum = clamp((I[j] * 0.3 + I[j + 1] * 0.55 + I[j + 2] * 0.15) * 2.2)
    let c
    if ((c = at('wax', 1))) { to(I, j, s.ramp.wax((0.25 + 0.6 * n + 0.35 * p[1] / H)), c * 0.92); S[j] = mix(S[j], 0.95, c); S[j + 1] = mix(S[j + 1], 0.24, c); S[j + 2] *= 1 - c; G[j + 3] *= 1 - c * 0.55 }
    if ((c = at('furry', 2))) { to(I, j, s.fur.map((x, q) => mix(x, s.furTip[q], 0.25 + 0.3 * n) * (0.45 + 0.4 * n)), c * 0.9); S[j] = mix(S[j], 0.25, c); S[j + 1] = mix(S[j + 1], 0.04, c); S[j + 2] *= 1 - c; G[j + 3] *= 1 - c * 0.8 }
    if ((c = at('silk', 3))) { to(I, j, s.ramp.silk((0.35 + 0.7 * n)), c * 0.88); S[j] = mix(S[j], 0.6, c); S[j + 1] = mix(S[j + 1], 0.28, c); S[j + 2] = mix(S[j + 2], 0.12, c); G[j + 3] *= 1 - c * 0.6 }
    if ((c = at('froth', 4))) { to(I, j, s.ramp.froth((0.45 + 0.4 * n + 0.35 * ny)), c * 0.95); S[j] = mix(S[j], 0.85, c); S[j + 1] = mix(S[j + 1], 0.12, c); S[j + 2] = mix(S[j + 2], 0.05, c); G[j + 3] *= 1 - c * 0.85 }
    if ((c = at('honey', 5))) { to(I, j, s.ramp.honey((n * 0.75 + 0.25 * (1 - lum))), c * 0.97); S[j] = mix(S[j], 0.9, c); S[j + 1] = mix(S[j + 1], 1, c); S[j + 2] *= 1 - c; G[j + 3] *= 1 - c * 0.7 }
    if ((c = at('goo', 6))) { to(I, j, s.ramp.goo((0.2 + 0.75 * n + 0.3 * ny)), c * 0.94); S[j] = mix(S[j], 0.45, c); S[j + 1] = mix(S[j + 1], 1, c); S[j + 2] *= 1 - c; G[j + 3] *= 1 - c * 0.7 }
    if ((c = at('slime', 7))) { const k = 0.35 + 0.35 * n; for (let q = 0; q < 3; q++) I[j + q] = mix(I[j + q], mix(I[j + q] * 0.55, s.slime[q] * 0.55, k), c); S[j] = mix(S[j], 0.55, c); S[j + 1] = mix(S[j + 1], 1, c); S[j + 2] = mix(S[j + 2], 0.18, c) }
    if ((c = at('mercury', 8))) { to(I, j, s.metal, c * 0.97); S[j] = mix(S[j], 0.02, c); S[j + 1] = mix(S[j + 1], 1, c); S[j + 2] *= 1 - c; G[j + 3] *= 1 - c * 0.9; I[j + 3] = mix(I[j + 3], 1, c * 0.5) }
    if ((c = at('jelly', 9))) { to(I, j, s.ramp.jelly((0.25 + 0.7 * n)), c * 0.93); S[j] = mix(S[j], thin ? 0.9 : 0.8, c); S[j + 1] = mix(S[j + 1], 1, c); S[j + 2] *= 1 - c; G[j + 3] *= 1 - c * 0.6 }
    if ((c = at('gauze', 10))) { to(I, j, s.ramp.gauze((0.2 + 0.8 * n)), c * 0.92); S[j] = mix(S[j], 0.9, c); S[j + 1] = mix(S[j + 1], 0, c); S[j + 2] *= 1 - c; G[j + 3] *= 1 - c * 0.7 }
  }
}

/** Jelly and gauze are seen through: their skin moves to the glass list, and only what they hold stays solid (goo-parts.js marks it by
 *  a gloss between the two, 0.5). */
function relist(m, d) {
  if (!(d.jelly > 0.45 || d.gauze > 0.45)) return
  const S = m.skinA, wants = v => (d.jelly > 0.45 && S[v * 4] > 0.7 && S[v * 4 + 1] > 0.8) || (d.gauze > 0.45 && S[v * 4] > 0.8 && S[v * 4 + 1] < 0.1)
  const cross1 = []
  for (const name of ['solid', 'veil']) { const L = m[name], keep = []; for (let t = 0; t < L.length; t += 3) (wants(L[t]) && wants(L[t + 1]) && wants(L[t + 2]) ? cross1 : keep).push(L[t], L[t + 1], L[t + 2]); L.length = 0; for (const v of keep) L.push(v) }
  const C = m.clear.slice(); m.clear.length = 0; for (const v of cross1) m.clear.push(v); for (const v of C) m.clear.push(v)
}
