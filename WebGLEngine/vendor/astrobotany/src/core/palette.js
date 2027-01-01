// Palettes. Eight colours each, dark to light where it matters:
// base (foot), stem, top (stem near the tips), disc (petals, crowns), throat (centre), rim, tip (nubs, beads), thread (tendril ends), glow, glow2
import { hex, oklch, ramp, toHex, tune } from './color.js'
const P = (base, stem, top, disc, throat, rim, tip, thread, glow, glow2) => ({ base, stem, top, disc, throat, rim, tip, thread, glow, glow2 })
export const PALETTES = {
  'Deep lagoon': P('#0c2f52', '#1173a8', '#2a3fa8', '#7fe0cf', '#d8c34a', '#a9eef0', '#e9fff8', '#fff3d2', '#36f0e0', '#f5e66a'),
  'Ember reef': P('#2b0d2e', '#7d1747', '#b83a5e', '#ff8f6b', '#fff0b3', '#ffb08a', '#ffe2c7', '#fff6e6', '#ff7a3d', '#ffd76a'),
  'Night orchid': P('#170b3d', '#4a1fb0', '#8a35d6', '#c79bf2', '#2c1668', '#6ff0b8', '#b9ffcf', '#eaffd0', '#7dffb4', '#c26bff'),
  'Coral noon': P('#1c1446', '#33227c', '#4b2f97', '#ff8d8d', '#8fb5b0', '#ffb7a1', '#fff2df', '#e8fbf6', '#ff9c8a', '#fff0a8'),
  'Sulphur vent': P('#20140d', '#5b3414', '#97601d', '#f2c53d', '#3b1a12', '#ffe889', '#fff9cf', '#fffbe6', '#ffc823', '#ff5a1f'),
  'Glacier vein': P('#0d2233', '#2b5d7d', '#69a6bf', '#d7f1f7', '#3273a6', '#ffffff', '#bfeaff', '#ffffff', '#7fdcff', '#b59bff'),
  'Bruised plum': P('#150a1f', '#3a1a4e', '#6b2f6e', '#d667a8', '#f5d0e0', '#8b5bd1', '#f7b8dc', '#ffe6f2', '#ff6bc4', '#8a7bff'),
  'Verdigris': P('#10211c', '#1f5a4d', '#4b9a7c', '#b7e3b0', '#f0845c', '#e7f7c8', '#ffd2a8', '#fff7dc', '#8dffb0', '#ffb36b'),
  'Blood moon': P('#16080b', '#4c0f17', '#8f1d1f', '#e2493a', '#1c0a12', '#ffad7a', '#ffe1b0', '#fff0d8', '#ff3b2e', '#ffb13b'),
  'Pearl moth': P('#4a4552', '#8f889c', '#c9c3d1', '#f3ece6', '#c7a0c9', '#fff9ef', '#f5d7c4', '#ffffff', '#ffe3f4', '#bfe9ff'),
  'Kelp forge': P('#141a0a', '#38451a', '#70792a', '#c8b545', '#5e2a14', '#e9dd86', '#ff9d4d', '#fff0c4', '#d7ff4a', '#ff8a3c'),
  'Ultraviolet': P('#0a0730', '#2417a1', '#5a2fff', '#ff6df0', '#ffe95e', '#b48cff', '#ffffff', '#ffd9fb', '#8f5bff', '#ff5ee0'),
  'Salt rose': P('#3c2a33', '#93606d', '#cf939a', '#ffd9d3', '#b8405f', '#fff1ea', '#ffc2b3', '#fffaf3', '#ffb3b3', '#ffe7a0'),
  'Cobalt fire': P('#05122e', '#0b3aa0', '#1f6bff', '#ff8a3a', '#ffe77a', '#ffc27a', '#fff1cc', '#ffe9d2', '#39a0ff', '#ff8c2e'),
  'Jade smoke': P('#16231f', '#375a4c', '#86a894', '#cfe3d4', '#2f6b6a', '#f4fbe9', '#a9d9c6', '#ffffff', '#a6ffd9', '#e7ffa6'),
  'Toxic lime': P('#121c06', '#2f5a0b', '#68a30f', '#c9f23a', '#5a1a8a', '#f3ff9e', '#ff7de0', '#fff6ff', '#b4ff1f', '#ff4fd8'),
  'Copper dusk': P('#2a130c', '#7a3a1e', '#bd6d3a', '#6ec5bd', '#f7e0b0', '#a8e6dc', '#ffcf9e', '#fff4e0', '#5ef0dd', '#ff9d52'),
  'Ink and milk': P('#08090d', '#191c27', '#3a4052', '#e9ecf2', '#0e0f16', '#ffffff', '#d4d9e6', '#ffffff', '#9fd0ff', '#ffffff'),
  'Mango shade': P('#3b1207', '#a13a12', '#e26a1c', '#ffb52e', '#d4214f', '#ffe27a', '#fff3b8', '#fffbe0', '#ffae1f', '#ff4f6d'),
  'Sea glass': P('#1d3b3a', '#4f8f88', '#93c9bd', '#dff5e6', '#f2b6a0', '#c4f0e0', '#ffffff', '#f4fffa', '#8ff5e2', '#ffd0b8'),
  'Royal rot': P('#1a1030', '#43306b', '#7f5a8f', '#b9c46a', '#3c1f4a', '#e5ea9a', '#f4c9e8', '#fff8e8', '#c8ff6a', '#b07bff'),
  'Hot spring': P('#0f3b4a', '#1c8f9c', '#5fd0c0', '#ffe3a0', '#f25a3c', '#ffb46b', '#ffffff', '#fff3dc', '#49f2ff', '#ff9a3c'),
  'Dust lily': P('#2f2a22', '#6e6350', '#a89a7c', '#e8d6b8', '#8c3b5a', '#f7ecd6', '#d98aa0', '#fffaf0', '#ffd9a0', '#ff9ac0'),
  'Void bloom': P('#030308', '#0f0d24', '#251c52', '#3b2f8f', '#f0f4ff', '#5be0ff', '#a8f4ff', '#d9fbff', '#4fd8ff', '#b06bff'),
}

/** Minerals: what stones wear. Kept apart from PALETTES, whose list every other plant draws from. gem: the main crystal, gem2: the
 *  second colour of the ones that grew in two ages, rock: what they sit in, glow, glow2. The ten plant colours follow from those. */
const S = (gem, gem2, rock, glow, glow2) => { const g = hex(gem), q = hex(gem2), r = hex(rock), h = c => toHex(c); return { base: h(tune(r, -0.16, 0.9)), stem: rock, top: h(tune(g, -0.14, 1)), disc: gem, throat: gem2, rim: h(tune(g, 0.16, 0.6)), tip: h(tune(g, 0.36, 0.22)), thread: h(tune(q, 0.3, 0.2)), glow, glow2, gem, gem2 } }
export const MINERALS = {
  Ruby: S('#c4163a', '#ff8a7a', '#4a4650', '#ff3d5e', '#ffd0a0'), Emerald: S('#0f8f56', '#d9f2a0', '#5a5348', '#43ffa0', '#f3ffb0'), Sapphire: S('#1c3fb8', '#8fc4ff', '#6b6660', '#4f8bff', '#d8f0ff'), Citrine: S('#e0951a', '#fff0b0', '#5b4a3c', '#ffc14a', '#fff2c0'),
  Smoky: S('#5a4636', '#d8c4a6', '#8d8478', '#ffb878', '#ffe8c8'), Milk: S('#e6e2da', '#b9c8d8', '#6e5a4c', '#dfeaff', '#ffd9b0'), Jet: S('#1d1c22', '#c9b48a', '#a89c8c', '#ff7a3a', '#ffe0a0'), Watermelon: S('#d8447c', '#3f9a58', '#c9c0b0', '#ff7ab0', '#a8ff9a'),
  Fluorite: S('#5fae8c', '#7a55b8', '#5c5a66', '#7dffd0', '#c79bff'), Azurite: S('#1f4fc0', '#2f9a74', '#a8794c', '#5a9cff', '#6affc0'), Malachite: S('#1d7a50', '#a6dcb0', '#6a4a34', '#6affa8', '#e6ffc8'), Sulphur: S('#e6cf2e', '#fff7a8', '#54504e', '#fff04a', '#ffb03a'),
  Vanadinite: S('#c2401a', '#f0b04a', '#d8ccb8', '#ff6a2a', '#ffd06a'), Celestine: S('#a9c9e6', '#f2ead8', '#b8a488', '#bfe4ff', '#fff0d0'), Rhodonite: S('#d8648a', '#33262c', '#2c282c', '#ff8ab8', '#ffd0dc'), Garnet: S('#6e1428', '#c8603a', '#8a8f94', '#ff4a4a', '#ffb070'),
  Peridot: S('#93b32c', '#e8f0a8', '#2c2a2c', '#d2ff4a', '#fff6a0'), Turquoise: S('#3fb0ae', '#8a5a36', '#7a5236', '#6afff0', '#ffd09a'), Orpiment: S('#e8791e', '#c22a20', '#3a3430', '#ffa03a', '#ff5a3a'), Selenite: S('#efdcb4', '#fff8ea', '#9a6a48', '#fff0c0', '#ffc890'),
  Opal: S('#dfe6ea', '#f08a9a', '#5a4030', '#8af0ff', '#ffb0e0'), Hematite: S('#4a3c42', '#a83a2c', '#6e3226', '#ff6a4a', '#c8d8ff'), Kunzite: S('#d9a8d8', '#f8e8f0', '#6a6a72', '#ffb8f0', '#c8d0ff'), Cinnabar: S('#b81e1e', '#e8e0d4', '#8a8078', '#ff4030', '#ffe0c0'),
  Aurora: S('#28c0a0', '#e04ab0', '#1a1c2c', '#4affd8', '#ff7af0'), Ember: S('#ffb030', '#d02a18', '#141214', '#ff7a1a', '#ffe06a'), Abyss: S('#10204a', '#35d0e8', '#0e1016', '#35e8ff', '#a0f4ff'), Ghost: S('#f4f6fa', '#c8d4f0', '#c4c8d0', '#d0e8ff', '#ffffff'),
}

/** An invented palette: two hues that argue, one accent that lights up. */
export function inventPalette(rng) {
  const h = rng.range(0, 360), gap = rng.pick([28, 60, 110, 150, 180, 210]) * rng.sign(), h2 = h + gap, h3 = h2 + rng.pick([40, 90, 160, 200]), dark = rng.range(0.16, 0.3), pale = rng.chance(0.45), C = rng.range(0.09, 0.19), o = (L, c, a) => toHex(oklch(L, c, a))
  return P(o(dark, C * 0.5, h), o(dark + 0.2, C, h + 10), o(dark + 0.36, C * 1.05, h + 24), o(pale ? 0.9 : 0.74, pale ? 0.05 : 0.16, h2), o(rng.chance(0.5) ? 0.28 : 0.85, 0.12, h3), o(0.88, 0.08, h2 + 20), o(0.93, rng.range(0.03, 0.1), h3), o(0.97, 0.025, h2 + 40), o(0.86, 0.17, rng.chance(0.5) ? h3 : h2), o(0.84, 0.16, h + 180))
}

/** Palette of hex colours -> the ramps parts use. `shift` turns every hue by a few degrees so no two species share exact colours. */
export function paint(pal, shift = 0) {
  const c = {}; for (const k in pal) c[k] = shift ? tune(hex(pal[k]), 0, 1, shift) : hex(pal[k])
  return {
    ...c,
    /** foot to tip of the whole plant */ stemAt: ramp([c.base, c.stem, c.stem, c.top]),
    /** inner face of petals and crowns, centre to edge */ discAt: ramp([c.throat, c.disc, c.disc, c.rim]),
    /** outer face, stalk to edge */ backAt: ramp([c.top, tune(c.disc, -0.14, 1.15), c.disc, c.rim]),
    /** nubs, beads: root to tip */ nubAt: ramp([tune(c.disc, -0.12, 1.2), c.rim, c.tip]),
    /** tendrils: root to end */ threadAt: ramp([tune(c.rim, -0.08, 1.4), c.rim, c.thread, c.thread]),
    /** leaves and fronds: base to tip */ leafAt: ramp([c.stem, c.top, c.disc, c.rim]),
  }
}
