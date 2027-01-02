// Which surface suits a plant: read from its family's own words, its habitat and what it is made of. The same genome always gets the same suit.
import { Rng } from '../core/rng.js'
import { FAMILIES } from '../families/registry.js'
import { rootOf } from '../families/editions.js'
import { ORGANS } from './dress.js'
import { SURFACES } from './recipes.js'

// Words in a family's name, echo, about and nouns -> surfaces they ask for: [words, organ or 'all', surface, weight].
const WORDS = [
  [/\b(lava|ember|magma|volcan|molten|scorch|cinder|forge)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'crust', 5], [/\b(oak|tree|trunk|wood|bark|pine|cedar|willow|birch|maple|cypress|conifer)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'barklight', 3], [/\b(tree|wood|root|vine|liana|trunk|cord|rope)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'fibre', 1.6],
  [/\b(palm|bamboo|cane|reed|horn|antler|tusk|spiral|ammonite)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'horn', 4], [/\b(cactus|succulent|agave|aloe|wax|candle|pumpkin|gourd|melon)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'waxbloom', 3], [/\b(scale|dragon|snake|serpent|pangolin|cone|artichoke|reptil)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'shingle', 4],
  [/\b(armour|armor|shell|beetle|carapace|crab|plate|insect|chitin)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'chitin', 5], [/\b(crystal|quartz|geode|gem|spar|prism|amethyst|mineral|druse)(s|es|y|ed|en|ing|ous|ic)?\b/, 'all', 'druse', 4], [/\b(ice|frost|rime|snow|glacier|arctic|frozen)(s|es|y|ed|en|ing|ous|ic)?\b/, 'all', 'frost', 4], [/\b(ice|glass|starlight|galaxy|cosmic|nebula)(s|es|y|ed|en|ing|ous|ic)?\b/, 'all', 'sparkice', 2.4],
  [/\b(metal|steel|iron|copper|silver|gold|chrome|robot|machine|engine)(s|es|y|ed|en|ing|ous|ic)?\b/, 'all', 'livingmetal', 5], [/\b(circuit|electric|plasma|reactor|antenna|neon|signal|wire|synap|neuron|axon)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'circuit', 4], [/\b(coral|brain|reef|sponge)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'labyrinth', 3], [/\b(sponge|honeycomb|morel|lattice|comb|hive|porous)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'reticulate', 4],
  [/\b(slime|jelly|goo|ooze|bog|swamp|slug|mucus)(s|es|y|ed|en|ing|ous|ic)?\b/, 'all', 'slime', 4], [/\b(mushroom|fung|toadstool|cap|puffball|bracket)(s|es|y|ed|en|ing|ous|ic)?\b/, 'all', 'pored', 2.4], [/\b(velvet|moss|fur|fuzz|down|soft|plush)(s|es|y|ed|en|ing|ous|ic)?\b/, 'all', 'velvet', 4], [/\b(pearl|nacre|opal|shell|moon|oyster)(s|es|y|ed|en|ing|ous|ic)?\b/, 'all', 'nacre', 3.5],
  [/\b(woven|weave|basket|net|thread|silk|loom|cloth)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'weave', 5], [/\b(muscle|flesh|meat|heart|tendon|sinew|tongue|tentacle|worm|arm)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'sinew', 4], [/\b(porcelain|ceramic|pitcher|vase|urn|bell)(s|es|y|ed|en|ing|ous|ic)?\b/, 'flower', 'crackle', 2.5], [/\b(clay|stone|rock|granite|pebble)(s|es|y|ed|en|ing|ous|ic)?\b/, 'stem', 'ceramic', 2],
  [/\b(wart|toad|bump|polyp|anemone|sundew|bead|urchin)(s|es|y|ed|en|ing|ous|ic)?\b/, 'all', 'papillae', 3.5],
]
// What each organ wears when nothing asks: weights by habitat, then for all.
const PLAIN = {
  stem: { canopy: { barklight: 4, fibre: 3, horn: 1.5, shingle: 1.5 }, thicket: { fibre: 3, barklight: 2, horn: 2, sinew: 1 }, meadow: { pored: 2, fibre: 2, horn: 1.5, veined: 1 }, dryland: { waxbloom: 2.5, horn: 2, crackle: 1.5, chitin: 1.5 }, reef: { labyrinth: 2.5, papillae: 2, pored: 2, reticulate: 1.5 }, mire: { slime: 2, pored: 2, sinew: 2, papillae: 1 }, sky: { ceramic: 2, nacre: 2, circuit: 1.5, veined: 1 }, rot: { pored: 2.5, reticulate: 2, sinew: 1.5 }, adrift: { nacre: 2, veined: 2, circuit: 1.5 }, between: { sinew: 3, chitin: 2, pored: 2 }, stone: { druse: 2, ceramic: 1.5, crackle: 1.5, livingmetal: 1 }, any: { pored: 2, horn: 1.5, fibre: 1.5, sinew: 1.2, chitin: 1, circuit: 1 } },
  leaf: { any: { veined: 7, waxbloom: 1, shingle: 0.5, nacre: 0.5, velvet: 0.7 } },
  flower: { any: { veined: 4, velvet: 3, nacre: 1.2, waxbloom: 1, papillae: 1 }, reef: { veined: 2, papillae: 3, pored: 1, slime: 1 }, stone: { druse: 3, sparkice: 2 }, rot: { pored: 2, velvet: 2, veined: 1 }, dryland: { waxbloom: 1, velvet: 2, veined: 2 } },
  fruit: { any: { waxbloom: 2, crackle: 1.5, pored: 1.5, papillae: 1.5, shingle: 1, veined: 1, reticulate: 1 }, stone: { druse: 3, nacre: 1 } },
}
const MATTER = [['molten', 'crust', 0.25], ['frost', 'frost', 0.3], ['crystal', 'druse', 0.35], ['wet', 'slime', 0.45], ['iridescence', 'nacre', 0.55]]

/** fineSurfaceOf(genome) -> { stem, leaf, flower, fruit }: names in SURFACES. A family may choose for itself: defineFamily({ ..., surface: { leaf: 'velvet' } }). */
export function fineSurfaceOf(genome) {
  const f = FAMILIES.get(genome.family) ?? {}, name = [f.name, f.echo].join(' ').toLowerCase(), about = [f.about, ...(f.nouns ?? [])].join(' ').toLowerCase(), r = new Rng(`surface:${rootOf(genome.family)}:${genome.seed}`), out = {}
  for (const k of ORGANS) {
    const w = { ...(PLAIN[k][f.habitat] ?? PLAIN[k].any) }; for (const [re, organ, id, much] of WORDS) if (organ === 'all' && k !== 'leaf' || organ === k) w[id] = (w[id] ?? 0) + (re.test(name) ? much * 2.6 : re.test(about) ? much * 0.9 : 0)
    for (const [gene, id, least] of MATTER) if ((genome.genes?.[gene] ?? 0) > least && k !== 'leaf') w[id] = (w[id] ?? 0) + 14 * genome.genes[gene]
    if (k === 'stem' && f.id?.startsWith('kin')) { w.barklight = (w.barklight ?? 0) + 14; w.fibre = (w.fibre ?? 0) + 6 } // the kin of Earth's trees have bark
    out[k] = r.fork(k).weighted(w)
  }
  return { ...out, ...(typeof f.surface === 'string' ? { stem: f.surface } : f.surface) }
}
/**
 * suitOf(genome, wish) -> { strength, stem, leaf, flower, fruit } or null. wish: true, a strength 0..1.5, a surface's name for the whole
 * plant, or { strength, stem, leaf, flower, fruit } with names or recipes of your own; what is left out is chosen for the plant.
 */
export function suitOf(genome, wish = genome.surface) {
  if (!wish && wish !== '') return null; if (wish === true || wish === 'auto' || wish === '') wish = {}; if (typeof wish === 'number') wish = { strength: wish }; if (typeof wish === 'string') wish = Object.fromEntries(ORGANS.map(k => [k, wish]))
  const { strength = 1, all, ...own } = wish, out = { strength: Math.max(0, Math.min(1.5, +strength || 0)), ...fineSurfaceOf(genome), ...(all ? Object.fromEntries(ORGANS.map(k => [k, all])) : {}) }; if (!out.strength) return null
  for (const k of ORGANS) { if (own[k]) out[k] = own[k]; if (typeof out[k] === 'string' && !SURFACES[out[k]]) throw new RangeError(`Unknown surface "${out[k]}" for ${k}`) } return out
}
