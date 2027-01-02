// What can befall a plant, and how each plant takes it. No three.js. The simulation (sim.js), the bake (bake.js) and the graphics card
// (src/three/afflict.js) all read these tables, so what is drawn is what the game knows. Colours are linear RGB.
import { FAMILIES } from '../families/registry.js'

/** The three ways, and what each is in plain words. */
export const AFFLICTIONS = {
  burn: 'fire climbs from where it is touched, dry thin parts first; wood chars, leaves curl and drop',
  freeze: 'ice creeps along the sap from the wound or the ground, stiffens the plant and hangs in icicles; frozen, it can shatter',
  infect: 'something else moves in along the sap paths, changes the colour behind a living front and grows its own things there',
}
/**
 * What can move in. skin: the colour it turns the plant, deep: in its hollows, front: the light of the living edge, glow: of what it grows,
 * body and tip: the colours of what it grows. grows: which growths (growth.js). gloss, soft: the skin. pace: how fast it walks.
 */
export const STRAINS = {
  bloom: { name: 'Fungal bloom', skin: [0.4, 0.3, 0.2], deep: [0.07, 0.03, 0.045], front: [1, 0.36, 0.08], glow: [1, 0.3, 0.06], body: [0.62, 0.2, 0.07], tip: [0.95, 0.72, 0.42], gloss: 0.12, soft: 0.4, pace: 1, grows: 'shelves', needs: 'damp living tissue', no: 'stone', does: 'poison' },
  blight: { name: 'Crystal blight', skin: [0.12, 0.05, 0.2], deep: [0.03, 0.012, 0.07], front: [0.2, 0.85, 1], glow: [0.85, 0.12, 0.75], body: [0.4, 0.09, 0.55], tip: [0.95, 0.6, 1], gloss: 0.6, soft: 0.35, pace: 0.8, grows: 'crystals', needs: 'anything solid', no: 'soft', does: 'shock' },
  void: { name: 'Void rot', skin: [0.034, 0.018, 0.075], deep: [0.006, 0.003, 0.016], front: [0.55, 0.16, 1], glow: [0.34, 0.06, 1], body: [0.014, 0.008, 0.03], tip: [0.1, 0.03, 0.26], gloss: 0.5, soft: 0.05, pace: 0.9, grows: 'thorns', needs: 'nothing: it eats whatever it touches', no: '', does: 'poison' },
  spores: { name: 'Lantern spores', skin: [0.09, 0.16, 0.13], deep: [0.012, 0.035, 0.04], front: [0.25, 1, 0.55], glow: [0.35, 1, 0.42], body: [0.2, 0.42, 0.3], tip: [0.75, 1, 0.6], gloss: 0.3, soft: 0.6, pace: 1.15, grows: 'lanterns', needs: 'damp living tissue', no: 'stone', does: 'seed' },
  vines: { name: 'Strangler vines', skin: [0.12, 0.13, 0.07], deep: [0.03, 0.035, 0.015], front: [0.75, 1, 0.2], glow: [0.95, 0.12, 0.3], body: [0.09, 0.028, 0.035], tip: [0.26, 0.05, 0.075], gloss: 0.4, soft: 0.35, pace: 0.85, grows: 'vines', needs: 'something to climb', no: '', does: 'stick' },
  slime: { name: 'Creeping slime', skin: [0.16, 0.3, 0.025], deep: [0.03, 0.08, 0.008], front: [0.75, 1, 0.1], glow: [0.4, 1, 0.08], body: [0.3, 0.62, 0.04], tip: [0.7, 1, 0.25], gloss: 1, soft: 0.75, pace: 1.1, grows: 'drips', needs: 'damp', no: 'molten', does: 'stick' },
}
/** Accepts { kind: 'infect', strain: 'void' } and the short { kind: 'void' }. */
export function resolveKind({ kind = 'burn', strain } = {}) {
  if (STRAINS[kind]) return { kind: 'infect', strain: kind }
  if (!AFFLICTIONS[kind]) throw new Error(`No affliction called "${kind}". Kinds: ${Object.keys(AFFLICTIONS).join(', ')}; strains of infect: ${Object.keys(STRAINS).join(', ')}`)
  if (kind === 'infect' && strain !== undefined && !STRAINS[strain]) throw new Error(`No strain called "${strain}". Strains: ${Object.keys(STRAINS).join(', ')}`)
  return { kind, strain: kind === 'infect' ? strain ?? 'bloom' : null }
}

const SAYS = { stone: /\bstone\b|\brock|basalt|granite|marble|geode|obsidian|\bore\b|fossil|pumice|slate|\bbone|\bmetal|\biron|\bsteel|\bcopper/i, crystal: /crystal|quartz|\bgem|\bglass|prism|facet|\bshard/i, molten: /\blava|magma|molten|volcan|\bslag/i, ice: /\bfrost|\brime\b|\bice\b|\bicy|glaci|\bsnow/i, wet: /slime|jelly|mucus|\bgoo|swamp|succulent|cactus|cacti|\bsap\b|nectar|honey|\bmud/i, dry: /\bdry|\bstraw|grass|\breed|cotton|\bpaper|\bhusk|\bdust|tinder|\bpine|conifer|resin|\bhay\b|parch/i }
/**
 * What a species is made of, 0..1 each: { stone, crystal, molten, ice, wet, dry, dead, water }. Read from its matter genes, its life
 * stage and the words of its family, so it holds for families not written yet.
 */
export function matterOf(genome) {
  const f = FAMILIES.get(genome.family) ?? {}, g = genome.genes ?? {}, words = `${f.id} ${f.name} ${f.echo} ${f.about} ${(f.nouns ?? []).join(' ')}`, says = (k, v) => SAYS[k].test(words) ? v : 0, most = (...a) => Math.min(1, Math.max(0, ...a.map(x => Number.isFinite(x) ? x : 0))), stage = g.stage ?? 0.4
  const name = `${f.id} ${f.name} ${(f.nouns ?? []).join(' ')}`, stony = SAYS.stone.test(name) || f.habitat === 'stone'
  return {
    stone: most(stony ? 0.9 : says('stone', 0.25)), crystal: most(g.crystal, says('crystal', SAYS.crystal.test(name) ? 0.7 : 0.15)), molten: most(g.molten, SAYS.molten.test(name) ? 0.8 : 0), ice: most(g.frost, SAYS.ice.test(name) ? 0.7 : 0),
    wet: most(g.wet, g.bubbly, g.goo, g.jelly, g.slime, g.honey, g.mucus, says('wet', 0.45), f.habitat === 'mire' ? 0.45 : 0), dry: most(says('dry', 0.55), f.habitat === 'dryland' ? 0.5 : 0, g.wax, g.furry), dead: stage > 0.72 ? Math.min(1, (stage - 0.72) * 8) : 0, water: f.water ? 1 : 0,
  }
}

/**
 * susceptible(genome) -> { burn, freeze, infect: { bloom, blight, ... } }, each { how, factor 0..1.6, cap 0..1, why }.
 * how: one word for what it does. factor: how readily it takes (1 ordinary). cap: how far it can go. why: a plain sentence to show a player.
 */
export function susceptible(genome) {
  const m = matterOf(genome), say = (how, factor, cap, why) => ({ how, factor, cap, why })
  const burn = m.water ? say('steams', 0.12, 0.3, 'It stands in water: fire can only scald it, and dies as soon as you stop.')
    : m.molten > 0.4 ? say('feeds', 0.8, 0.2, 'It is half molten already: fire only makes its seams burn brighter.')
    : m.stone > 0.6 ? say('scorches', 0.35, 0.34, 'It is stone: it blackens with soot and glows for a while, but there is nothing to burn.')
    : m.crystal > 0.6 ? say('scorches', 0.35, 0.34, 'It is mostly crystal: it smokes over and does not catch.')
    : m.ice > 0.4 ? say('melts', 0.4, 0.55, 'Its ice melts first and puts the flame out, until it runs dry.')
    : m.dead > 0.4 ? say('blazes', 1.6, 1, 'It is dead and bone dry: one spark and all of it goes.')
    : m.wet > 0.6 ? say('steams', 0.42, 0.62, 'It is full of water: it steams and blisters, and the flame keeps going out.')
    : m.dry > 0.4 ? say('blazes', 1.35, 1, 'It is dry and thin: fire runs up it.')
    : say('burns', 1 - m.wet * 0.5, 1, 'It burns like green wood: the leaves go first, then the bark chars and glows in its cracks.')
  const freeze = m.molten > 0.4 ? say('quenches', 0.55, 0.45, 'Its heat holds the ice back: it crusts over dark, then warms through again.')
    : m.ice > 0.4 ? say('thrives', 1.2, 0.7, 'It already lives in ice: it only grows a thicker coat.')
    : m.stone > 0.6 ? say('rimes', 0.8, 0.6, 'It is stone: rime settles on it, but there is no sap in it to freeze.')
    : m.water ? say('sets', 0.7, 1, 'The water round it freezes with it, slowly and right through.')
    : m.wet > 0.5 ? say('bursts', 1.35, 1, 'It is full of water: it freezes fast and right through, and one knock shatters it.')
    : m.dry > 0.5 || m.dead > 0.4 ? say('rimes', 0.85, 0.85, 'There is little water in it: it grows a coat of frost and turns brittle.')
    : say('freezes', 1, 1, 'Its sap freezes from the wound outwards, and its tips grow frost.')
  const infect = {}; for (const [k, s] of Object.entries(STRAINS)) {
    const hard = Math.max(m.stone, m.crystal), soft = m.wet, no = why => say('resists', 0.12, 0.2, why)
    infect[k] = m.molten > 0.4 && k !== 'void' && k !== 'blight' ? no(`${s.name} needs ${s.needs}; here it is burnt off as it lands.`)
      : (k === 'bloom' || k === 'spores') && hard > 0.6 ? no(`${s.name} needs ${s.needs}, and this is ${m.stone >= m.crystal ? 'stone' : 'crystal'}.`)
      : k === 'slime' && m.dry > 0.5 ? say('slows', 0.5, 0.7, 'It is too dry for slime: the slime creeps, and dries at its edge.')
      : k === 'blight' && hard > 0.5 ? say('spreads', 1.45, 1, 'It has crystal or stone in it already, so the blight has a seed to grow on.')
      : k === 'blight' && soft > 0.6 ? say('slows', 0.55, 0.8, 'It is too soft for crystals to hold on well.')
      : (k === 'bloom' || k === 'spores') && (soft > 0.5 || m.dead > 0.4) ? say('spreads', 1.4, 1, m.dead > 0.4 ? 'Dead wood is what it lives on.' : 'It is damp all through, just what spores like.')
      : m.ice > 0.5 && k !== 'void' ? say('slows', 0.45, 0.7, `${s.name} hardly moves in the cold.`)
      : say('spreads', 1, 1, k === 'void' ? 'Nothing it is made of stops the void.' : k === 'vines' ? 'The vines need only something to climb.' : `It is living tissue, so ${s.name.toLowerCase()} runs along its sap.`)
  }
  return { burn, freeze, infect, matter: m }
}
