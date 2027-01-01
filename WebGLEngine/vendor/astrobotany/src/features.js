// The switchboard: everything a plant can have beyond its shape, each with a plain name, a switch, a rough cost and an honest answer to
// "does it come with me into this file?". One object says it for the whole library:
//
//   features: { effects: true, bones: true, glow: false }
//
// createPlant, createField, createLOD and every exporter read it. A key left out keeps what that call did before there were switches, so
// nothing changes until somebody touches one. No three.js and no families here: this file is small and loads with the page.
//
// A new feature is one line: addFeature({ id, name, about, group, cost, needs, carries }). What it puts in a file is one more line in
// src/pipeline/carry.js, and what it does in a scene one in its own src/three file (wire).
import { riseFlags, ROLE, TEMPERAMENT } from './motion.js'

/** The formats a plant can leave in, in the order of the table in docs/EXPORTS.md. */
export const FORMATS = ['glb', 'gltf', 'fbx', 'obj', 'usdz', 'ply', 'stl', 'lods', 'kit']
export const FORMAT_NAMES = { glb: 'GLB', gltf: 'glTF', fbx: 'FBX', obj: 'OBJ', usdz: 'USDZ', ply: 'PLY', stl: 'STL', lods: 'LOD bundle', kit: 'Engine kit' }
/** How a format holds a feature. full: as itself. baked: turned into something that format has. data: in a data file, for your game to act on. no: not at all. */
export const CARRIES = { full: 'comes with it', baked: 'comes baked in', data: 'comes as data', no: 'cannot come' }
/** The groups the Studio lists them in. */
export const GROUPS = { look: 'Look', move: 'Movement', game: 'For your game', pictures: 'Pictures', extra: 'More' }

/** Every feature by id: { id, name, about, group, default, cost: { triangles, textures, draws }, needs, carries, has }. */
export const FEATURES = new Map()
const NONE = { triangles: 0, textures: 0, draws: 0 }

/**
 * addFeature({ id, name, about, group = 'extra', default = false, cost, needs = [], carries = null, has = null }) -> the feature.
 * default: true only for what is part of a plant today. cost: triangles as a share of the plant's own, textures and draw calls as counts.
 * needs: ids it is useless without. carries: { glb: 'full', ply: ['no', 'why'], ... }, a format left out is 'no'; null: worked out from the
 * feature's hooks in src/pipeline/carry.js. has(meshData): whether this plant has any of it, from the mesh alone (hooks can say it too).
 */
export function addFeature({ id, name, about, group = 'extra', default: on = false, cost = NONE, needs = [], carries = null, has = null }) {
  if (!/^[a-z][a-z0-9]*$/.test(id ?? '')) throw new Error(`A feature's id is lower case letters and digits, not "${id}".`)
  if (!name || !about) throw new Error(`The feature "${id}" needs a plain name and a line about it.`)
  if (!GROUPS[group]) throw new Error(`The feature "${id}" belongs to one of ${Object.keys(GROUPS).join(', ')}, not "${group}".`)
  const f = { id, name, about, group, default: on, cost: { ...NONE, ...cost }, needs, carries, has }; FEATURES.set(id, f); return f
}

/** How a format holds a feature: { how: 'full' | 'baked' | 'data' | 'no', why }. */
export function carriedBy(id, format) {
  const c = FEATURES.get(id)?.carries?.[format] ?? 'no'; return Array.isArray(c) ? { how: c[0], why: c[1] } : { how: c, why: '' }
}

const some = (A, k, floor) => { for (let i = k; i < (A?.length ?? 0); i += 4) if (A[i] > floor) return true; return false }
const STILL = 'a still model', PLAIN = 'it holds only the shape', LONE = 'the shape and one colour a point are all it holds', TREE = { glb: 'full', gltf: 'full', lods: 'full', kit: 'full' }, POSES = { ...TREE, fbx: 'full', obj: ['no', STILL], usdz: ['no', STILL], ply: ['no', STILL], stl: ['no', STILL] }
const beside = { glb: 'data', gltf: 'data', fbx: 'data', obj: 'data', usdz: 'data', ply: 'data', stl: 'data', lods: 'data', kit: 'data' }

// What a plant is made of. On, because plants have them today.
addFeature({ id: 'glow', name: 'Glow', about: 'The light that comes out of it', group: 'look', default: true, has: d => some(d.glow, 3, 24),
  carries: { ...TREE, fbx: 'full', obj: 'full', usdz: 'full', ply: ['baked', 'the light is added to its colours'], stl: ['no', PLAIN] } })
addFeature({ id: 'glass', name: 'See-through parts', about: 'Jelly, bladders and clear caps', group: 'look', default: true, has: d => d.glassCount > 0, cost: { draws: 1 },
  carries: { ...TREE, fbx: 'full', obj: 'full', usdz: 'full', ply: ['no', LONE], stl: ['no', PLAIN] } })
addFeature({ id: 'pearl', name: 'Pearly sheen', about: 'Shifting colour, like the inside of a shell', group: 'look', default: true, has: d => some(d.skin, 2, 60),
  carries: { glb: ['baked', 'a metal sheen; Rich materials makes it real'], gltf: ['baked', 'a metal sheen; Rich materials makes it real'], lods: ['baked', 'a metal sheen'], kit: ['baked', 'a metal sheen; Rich materials makes it real'], fbx: ['baked', 'a metal sheen in the ORM picture and the material'], obj: ['baked', 'a metal sheen in the ORM picture and the material'], usdz: ['baked', 'a metal sheen'], ply: ['no', LONE], stl: ['no', PLAIN] } })
addFeature({ id: 'gems', name: 'Crystals you see into', about: 'Stones: facets with an inside, rock with grain, metal that mirrors', group: 'look', default: true, has: d => !!d.gems?.length,
  carries: Object.fromEntries(FORMATS.map(k => [k, k === 'stl' ? ['no', PLAIN] : ['baked', 'in its colours: facets, worn edges, growth bands and grain; the depth itself needs our shaders']])) })
addFeature({ id: 'finish', name: 'Rich materials', about: 'Real glass, pearl, wet shine and brighter light, for programs that know them', group: 'look',
  carries: { ...TREE, fbx: ['no', 'its materials are too old for this'], obj: ['no', 'its materials are too old for this'], usdz: ['baked', 'only the wet shine'], ply: ['no', LONE], stl: ['no', PLAIN] } })
addFeature({ id: 'textures', name: 'Painted textures', about: 'Colour, light and shine as pictures, with a UV map', group: 'look', cost: { textures: 4 },
  carries: { ...TREE, fbx: 'full', obj: 'full', usdz: ['no', 'its colours come as up to 12 plain materials'], ply: ['no', LONE], stl: ['no', PLAIN] } })
addFeature({ id: 'surface', name: 'Fine surfaces', about: 'Bark, scales, velvet, ice and more, with relief and light in the skin', group: 'look', needs: ['textures'], has: d => !!d.genome?.surface, cost: { textures: 1 },
  carries: { ...Object.fromEntries(Object.keys(TREE).map(k => [k, ['baked', 'in its painted textures']])), fbx: ['baked', 'in its painted textures'], obj: ['baked', 'in its painted textures'], usdz: ['no', 'it has no textures here'], ply: ['no', LONE], stl: ['no', PLAIN] } })
addFeature({ id: 'relief', name: 'Fine relief', about: 'A normal map with small bumps', group: 'look', needs: ['textures'], cost: { textures: 1 },
  carries: { ...TREE, fbx: 'full', obj: 'full', usdz: ['no', 'it has no textures here'], ply: ['no', LONE], stl: ['no', PLAIN] } })
addFeature({ id: 'hologram', name: 'Hologram', about: 'Drawn as projected light, in one of 24 looks', group: 'look',
  carries: { ...Object.fromEntries(['glb', 'gltf', 'fbx', 'obj', 'usdz', 'lods', 'kit'].map(k => [k, ['baked', 'colour, light and see-through; blocks, sheets and rods as real shapes. What moves or follows the eye is lost']])), ply: ['baked', 'its colours and shapes'], stl: ['baked', 'only the looks that are shapes: blocks, sheets, rods, panes'] } })

// How it moves.
addFeature({ id: 'wind', name: 'Wind and breath', about: 'A loop of swaying, breathing and beating', group: 'move', default: true,
  carries: { ...TREE, fbx: ['full', 'as bones, so switch those on too'], obj: ['no', STILL], usdz: ['no', STILL], ply: ['no', STILL], stl: ['no', STILL] } })
addFeature({ id: 'bones', name: 'Bones', about: 'A skeleton you can pose, light on the processor', group: 'move', carries: POSES })
addFeature({ id: 'grow', name: 'Growing', about: 'A clip from sprout to full size', group: 'move', carries: POSES })
addFeature({ id: 'open', name: 'Opening', about: 'A clip that opens its flowers from closed', group: 'move', carries: POSES })
addFeature({ id: 'fourth', name: 'Fourth dimension', about: 'Turned through, or sliced by, a direction you cannot point in', group: 'move',
  carries: Object.fromEntries(FORMATS.map(k => [k, ['baked', ['obj', 'usdz', 'ply', 'stl', 'fbx'].includes(k) ? 'the plant as it looks at that moment' : 'the plant as it looks at that moment; a plant that keeps turning does so in its movement loop']])) })
addFeature({ id: 'touch', name: 'Touch', about: 'A clip of how it flinches when touched', group: 'move', has: d => Math.abs(d.genome?.genes?.shy ?? 0) > 0.05 || d.genome?.genes?.leafCurl > 0, carries: POSES })

// What a game needs.
addFeature({ id: 'colliders', name: 'Collision shapes', about: 'Capsules round the trunk and thick limbs', group: 'game', carries: beside })
addFeature({ id: 'lods', name: 'Lighter copies', about: 'Three levels for near, middle and far', group: 'game', cost: { triangles: 0.6 },
  carries: { glb: ['no', 'one file holds one level: take the LOD bundle'], gltf: ['no', 'one file holds one level: take the LOD bundle'], fbx: ['no', 'one file holds one level: take the LOD bundle'], obj: ['no', 'one file holds one level: take the LOD bundle'], usdz: ['no', 'one file holds one level'], ply: ['no', 'one file holds one level'], stl: ['no', 'one file holds one level'], lods: 'full', kit: 'full' } })
addFeature({ id: 'cards', name: 'Light cards', about: 'Leaves drawn on cards: about a thousand triangles in all, for crowds and phones', group: 'game', cost: { textures: 4 },
  carries: { glb: ['full', 'the whole file is the card copy'], gltf: ['full', 'the whole file is the card copy'], fbx: ['full', 'the whole file is the card copy'], obj: ['full', 'the whole file is the card copy'], usdz: ['no', 'its pictures need a graphics program to write'], ply: ['no', LONE], stl: ['no', PLAIN], lods: ['full', 'as the last level'], kit: ['full', 'as the last level, or a file of its own'] } })
addFeature({ id: 'saw', name: 'Saw cuts', about: 'Where it was sawn, how wide, and how the top falls. The cut itself is part of the plant', group: 'game', has: d => !!d.saw?.cuts?.length, carries: beside })
addFeature({ id: 'element', name: 'Its element', about: 'What matter is in it: name, formula, weight, light and its rule. How that looks is part of the plant', group: 'game', has: d => !!d.genome?.infused?.mix, carries: beside })
addFeature({ id: 'voice', name: 'Voice', about: 'The sounds it makes: its call, a touch, an alarm', group: 'game', carries: Object.fromEntries(FORMATS.map(k => [k, k === 'lods' || k === 'kit' ? 'full' : ['full', 'as sound files beside the file, in a zip']])) })
addFeature({ id: 'seed', name: 'Its seed', about: 'A seed you can hold, as an object of its own beside the plant', group: 'game', cost: { triangles: 0.1, draws: 1 },
  carries: { ...TREE, fbx: 'full', obj: 'full', usdz: 'full', ply: ['no', 'it holds one mesh'], stl: ['no', 'it holds one mesh'], lods: ['full', 'on the finest level'] } })
addFeature({ id: 'afflict', name: 'Burnt, frozen or ill', about: 'One moment of it, baked in: charred wood, icicles, whatever has moved in. Half burnt unless you ask for something else', group: 'game', cost: { triangles: 1.2 },
  carries: { ...Object.fromEntries(FORMATS.map(k => [k, ['baked', 'the moment you choose; flames and smoke stay behind']])), stl: ['baked', 'only its shape: curled leaves and what has grown'] } })
addFeature({ id: 'effects', name: 'Effects', about: 'Spores, embers, bubbles and drips: where they start and how they move', group: 'game', cost: { draws: 1 }, carries: beside })
addFeature({ id: 'behaviours', name: 'Behaviour', about: 'What it does when somebody comes near', group: 'game', carries: beside })
addFeature({ id: 'harvest', name: 'Pickable parts', about: 'Fruit, heads and leaves as objects of their own, with names and rarity', group: 'game', cost: { draws: 12 },
  carries: { ...TREE, fbx: 'full', obj: 'full', usdz: 'full', ply: ['baked', 'they stay in the one mesh, with a list beside it'], stl: ['baked', 'they stay in the one mesh, with a list beside it'], lods: ['full', 'on the finest level'] } })
addFeature({ id: 'impostor', name: 'Far-away pictures', about: 'Eight views on one picture, to draw a distant plant as two triangles', group: 'pictures', cost: { textures: 3 },
  carries: Object.fromEntries(FORMATS.map(k => [k, k === 'lods' || k === 'kit' ? 'full' : ['full', 'as pictures beside the file, in a zip']])) })
addFeature({ id: 'litter', name: 'Fallen leaves', about: 'Ground covered with this plant’s own leaves: seamless textures, and real leaves in a scene', group: 'pictures', cost: { textures: 6, draws: 8 },
  has: d => { for (let i = 3; i < (d.rise?.length ?? 0); i += 4) if (riseFlags(d.rise[i]).role === ROLE.LEAF) return true; return false }, carries: Object.fromEntries(FORMATS.map(k => [k, k === 'lods' || k === 'kit' ? 'full' : ['full', 'as pictures beside the file, in a zip']])) })

// ---- the options object

/** Is this feature on in these options? undefined: nobody said, so the call keeps its own habit. */
export const asked = (features, id) => features?.[id] === undefined || features[id] === null ? undefined : !!features[id]
/** A whole set of switches: what is given, and the defaults for the rest. An unknown name throws, so a typo is found. */
export function featuresOf(features = {}) {
  check(features); const o = {}; for (const [id, f] of FEATURES) o[id] = features?.[id] ?? f.default; return o
}
function check(features) { for (const id in features) if (!FEATURES.has(id)) throw new Error(`There is no feature called "${id}". Features: ${[...FEATURES.keys()].join(', ')}`) }
/** Lays the switches over an exporter's older options: { rig, textures, ... }. A switch wins over an option that says the same thing. */
export function withFeatures(options = {}) {
  const f = options.features; if (!f) return options; check(f); const o = { ...options }, put = (id, name) => { const v = asked(f, id); if (v !== undefined) o[name] = v }
  put('bones', 'rig'); put('textures', 'textures'); put('relief', 'normalMap'); put('colliders', 'colliders'); put('lods', 'lods')
  if (f.cards !== undefined && f.cards !== null) o.cards = f.cards
  if (asked(f, 'surface') && asked(f, 'textures') === undefined) o.textures ??= true // it lives in them
  const wind = asked(f, 'wind'); if (wind !== undefined) { o.windClip = wind; o.animate = wind }
  return o
}

/** Switches as a few letters for a link: only what differs from the defaults, "effects,bones,-glow". Options inside a switch are not kept. */
export const packFeatures = features => [...FEATURES.values()].flatMap(f => { const v = asked(features, f.id); return v === undefined || v === f.default ? [] : [v ? f.id : '-' + f.id] }).join(',')
/** Reads packFeatures() back. Names it does not know are left out, so a link from a newer version still opens. */
export const readFeatures = text => Object.fromEntries(String(text ?? '').split(',').map(s => s.trim()).filter(Boolean).map(s => s[0] === '-' ? [s.slice(1), false] : [s, true]).filter(([id]) => FEATURES.has(id)))

/** Mesh data without what is switched off. Returns the same object when nothing is; never changes its input. */
export function dress(d, features) {
  if (!features) return d; check(features); let o = d; const off = id => asked(features, id) === false, own = () => o === d ? o = { ...d } : o
  if (off('glow') && d.glow) own().glow = new d.glow.constructor(d.glow.length)
  if (off('pearl') && d.skin) { const s = d.skin.slice(); for (let i = 2; i < s.length; i += 4) s[i] = 0; own().skin = s }
  { const v = asked(features, 'surface'), g = d.genome; if (v !== undefined && g && !!v !== !!g.surface) { const { surface, ...bare } = g; own().genome = v ? { ...g, surface: features.surface } : bare } }
  // What was clear becomes thin: still there, and still drawn from both sides.
  if (off('glass') && d.glassCount) { own().thinCount = (d.thinCount ?? 0) + d.glassCount; o.glassCount = 0 }
  // Held still, it does not sway either: the third of its four sway numbers is how far.
  if (off('wind') && d.bind) { const b = d.bind.slice(); for (let i = 2; i < b.length; i += 4) b[i] = 0; own().bind = b }
  return o
}
/** The rhythms of a plant that a switch stills: wind also stops its breath, its beat and its wandering. */
export const stilled = features => asked(features, 'wind') === false ? TEMPERAMENT.filter(k => MOVES.has(k)) : []
const MOVES = new Set(['breath', 'beat', 'restless', 'throb', 'wave', 'hover', 'roam', 'roll', 'spin', 'hyper'])

// ---- in a scene

const wires = new Map(), told = new Set()
/** wire('effects', (object, value, meshData) => {}): what a switch does in three.js. Called once when a plant is made with it on. */
export const wire = (id, f) => { if (!FEATURES.has(id)) throw new Error(`addFeature("${id}") comes before wire("${id}").`); wires.set(id, f) }
/** Whether a feature does something in a scene from its switch alone. */
export const wired = id => wires.has(id)
/** Runs the switches of a plant that has just been made. */
export function runFeatures(object, d, features) {
  if (!features) return object; check(features)
  for (const id in features) if (features[id]) { const f = wires.get(id); if (f) f(object, features[id], d); else if (!FEATURES.get(id).default && !told.has(id)) { told.add(id); console.warn(`The feature "${id}" has nothing to do in a scene, or its file is not loaded: import from 'astrobotanyjs/three/index'.`) } }
  object.userData.features = { ...features }; return object
}
