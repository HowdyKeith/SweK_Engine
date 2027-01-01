// Second editions. A family drawn again keeps its id, its name and its old drawing: remake(id, { build, genes, ... }) lays a second
// definition over the first, and that is what grows. A genome with `edition: 1` grows the plant it always was, byte for
// byte. The same seed keeps its colours and its height, so old and new can stand side by side.
//
// EDITION.now is the edition a genome gets when it names none. Set to 1, every plant is its first drawing unless it says `edition: 2`.
// Nothing is replaced any more: a drawing that turned out to be another plant is a family of its own, apart(from, id, { ... }) below. The old plant
// grows under its old name as it always did, and a genome that was saved while the new drawing stood in its place (edition: 2) grows that drawing still,
// under the name it has now.
//
// Plain data and small, so the page knows the dials of a second edition before its code has been fetched (tools/split.mjs).
import { defineFamily, FAMILIES } from './registry.js'
export const EDITION = { now: 2 }
/** id -> what the second edition says differently: any key of defineFamily(), genes and build above all. asked: true for one that only grows when a genome
 *  names it (edition: 2), because the first drawing is the better one. */
export const REMADE = new Map()
export const remake = (id, over) => { REMADE.set(id, over); return over }
const made = new WeakMap()
/** A family as the edition of a genome has it. genes, when given, take the place of the first edition's; everything else is laid over it. */
export function editionOf(family, edition = EDITION.now) {
  if (arguments[1] === 2 && family && !REMADE.has(family.id)) return FAMILIES.get(heirs().get(family.id)) ?? family
  const over = edition === 2 && family && REMADE.get(family.id); if (!over || over.asked && arguments[1] !== 2) return family
  const old = made.get(over); if (old?.first === family) return old
  // Laid over property by property: on the built site a family's description may still be on its way, and is read when asked for.
  const f = Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(family), ...Object.getOwnPropertyDescriptors({ ...over, edition: 2, first: family }) }); made.set(over, f); return f
}
/** What a plant of its own never takes from the one it was drawn on. */
export const OWN = new Set(['earth', 'bears', 'pantry', 'releases', 'poster'])
/**
 * A new drawing as a family of its own. It was first drawn on `from`, so its seeds are dealt as they were there (`was`) and the same seed keeps its colours
 * and its height; name, nouns, habitat, tags, echo, about, genes and build are its own. draft: 3 for a third drawing: what edition: 2 of the old id
 * grew is then another one's. before: the seed that shows the old plant best, where nobody had chosen one. late: no seed and no world lands on it unasked.
 */
export function apart(from, id, { draft = 2, before = 0, ...over }) {
  // Key by key, and never one that `over` says itself: on the split site the old plant's words are not here yet, and only looking at them would fail.
  const old = FAMILIES.get(from), first = {}; for (const k of Object.keys(old)) if (!OWN.has(k) && !(k in over)) first[k] = old[k]
  if (before) old.poster = before
  return defineFamily({ ...first, poster: 101, ...over, id, late: true, was: from, ...(draft === 2 ? { heir: true } : {}) })
}
let known = null, size = 0
/** Old id -> the family that now grows what edition: 2 of it grew. */
export const heirs = () => { if (size !== FAMILIES.size) { size = FAMILIES.size; known = new Map(); for (const f of FAMILIES.values()) if (f.heir) known.set(f.was, f.id) } return known }
/** The id a family's seeds are dealt under: its own, or that of the plant it was first drawn on. */
export const rootOf = id => FAMILIES.get(id)?.was ?? id
/** Whether a genome grows a body from the later drawings, which are held together, pruned and seated in their own way. */
export const later = genome => genome.edition === 2 || !!FAMILIES.get(genome.family)?.was
