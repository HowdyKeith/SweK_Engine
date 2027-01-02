// Rocks and minerals nobody on Earth has dug up. The kit, the crystals and the rock are in src/parts/geology-*.js, partly adapted from
// ProcThreeTree (MIT, Copyright (c) 2026 SamG-Coder and contributors); which part came from where is said there and in THIRD_PARTY.md.
// late: a bare seed or a world's own draw never lands on these (see registry.js).
import { defineFamily } from './registry.js'
import * as A from '../parts/geology-alien.js'
import * as C from '../parts/geology-crystal.js'
import * as G from '../parts/geology-geode.js'
import * as O from '../parts/geology-ore.js'
import * as R from '../parts/geology-rock.js'
import { grown } from '../parts/geology-forms.js'
import * as FC from '../parts/geology-forms-crystal.js'
import * as FG from '../parts/geology-forms-geode.js'
import * as FO from '../parts/geology-forms-ore.js'
import * as FR from '../parts/geology-forms-rock.js'
import * as FA from '../parts/geology-forms-alien.js'

/** Which shelves of the field guide each kind answers to (src/earth/tags.js). */
const M = 'mineral-crystals', B = 'stone-basalt-lava', P = 'polyhedra-solids', I = 'ice-glass-iridescence'
export const GEOLOGY_TAGS = {
  phantomquartz: [M], scepterstone: [M], bismuthstair: [M, P], pyritestack: [M, P], swordspar: [M], stonerose: [M], needleburst: [M], twinspar: [M, P],
  geodeheart: [M], cathedralgeode: [M], agateslice: [M], dragonegg: [M, B], wiresilver: [M], metalfern: [M], coreburst: [B, M], quicksilver: [B, I],
  basaltfan: [B], canyonspire: [B], hoodoo: [B], stonearch: [B], pillowlava: [B], yardang: [B], stromatolite: [B], dripstone: [B], fossilslab: [B], starmetal: [B, M], splashglass: [I, B],
  lodestone: [B, 'gravity-lures'], heartstone: [B, 'organs-flesh'], singcrystal: [M], gyroidrock: [B, 'impossible-surfaces'], singularityore: ['event-horizons', B], rootstone: [B, M], ferrospike: [B], knotgem: [M, 'impossible-surfaces'], gasmarble: [M, I], stormstone: [M, I],
}

// Stone does not breathe, beat, flinch or sway, and is not made of any other matter unless somebody asks for it.
const STILL = { breath: [0, 0], beat: [0, 0], throb: [0, 0], restless: [0, 0], wave: [0, 0], shy: [0, 0], coil: [0, 0], shut: [0, 0], sink: [0, 0], bristle: [0, 0], whole: [0, 0], veins: [0, 0], molten: [0, 0], frost: [0, 0], crystal: [0, 0], iridescence: [0, 0], bubbly: [0, 0], wet: [0, 0], fruit: [0, 0], run: [0.4, 0.9], ring: [0, 0], spark: [0, 0.3], dots: [0, 0], signal: [0.12, 0.4], train: [1, 3], sharp: [0, 0.5], tempo: [0.12, 0.3] }
const DIALS = {
  gemSize: [0.75, 1.3, 1, 'Crystal size', 'shape'], gemCount: [0.6, 1.5, 1, 'Crystals', 'shape'], clarity: [0.3, 1, 0.75, 'Clarity', 'cover'], metal: [0, 0.35, 0.1, 'Metal and pearl', 'cover'],
  weather: [0.1, 1, 0.5, 'Weathering', 'shape'], coat: [-1, 1, 0, 'Frost or moss', 'cover'], seams: [0, 1, 0.5, 'Light in the cracks', 'light'],
}
/** One kind of stone: its dials are the names in `dials`, or [name, min, max] to narrow one. */
// What drifts off a stone, for the effects that read `releases`: most give nothing off at all.
const RELEASES = { pillowlava: [{ kind: 'embers', amount: 0.6 }], coreburst: [{ kind: 'embers', amount: 0.4 }], basaltfan: [{ kind: 'embers', amount: 0.25 }], lodestone: [{ kind: 'arcs', amount: 0.4 }], stormstone: [{ kind: 'arcs', amount: 0.6 }], canyonspire: [{ kind: 'dust', amount: 0.3 }], hoodoo: [{ kind: 'dust', amount: 0.2 }], yardang: [{ kind: 'dust', amount: 0.4 }] }
/** A stone's habits: `single` is the one its poster seed shows, the rest come from the table; seeds take them in turn. */
const habits = (first, table, hosts) => ({ turns: true, form: Object.fromEntries(['single', ...Object.keys(table)].map(k => [k, 1])), build: grown(first, table, hosts) })
const rock = ({ id, name, echo, about, nouns, height, poster = 101, palettes, build, dials = [], genes = {}, ...rest }) => {
  const g = {}; for (const d of dials) { const [k, lo, hi] = Array.isArray(d) ? d : [d], D = DIALS[k]; g[k] = lo === undefined ? D : [lo, hi, (lo + hi) / 2, D[3], D[4]] }
  const draw = rest.build ?? build
  return defineFamily({ id, name, habitat: 'stone', late: true, poster, echo, about, nouns, height, ...(palettes ? { palettes } : {}), form: { single: 1 }, skins: { plain: 1 }, genes: { ...STILL, ...g, ...genes }, releases: RELEASES[id] ?? [], ...rest, build: (ctx, m) => { m.gems = []; m.rims = []; draw(ctx, m) } })
}
const GEMS = ['gemSize', 'gemCount', 'clarity', 'metal', 'weather', 'coat', 'seams']

// ---- Crystals
rock({ id: 'phantomquartz', name: 'Phantom quartzes', echo: 'phantom quartz and Herkimer diamonds', height: [0.6, 3.2], ...habits(C.phantomquartz, FC.PHANTOM), dials: GEMS, nouns: ['quartz', 'phantom', 'prism', 'ghost', 'spire'],
  about: 'Clear six-sided prisms on broken rock, each with its own younger selves standing lit inside it, one within the other. The crystal stopped, slept and grew on, and kept every age it had been.' })
rock({ id: 'scepterstone', name: 'Scepterstones', echo: 'scepter amethysts', height: [0.5, 2.6], ...habits(C.scepterstone, FC.SCEPTRE), dials: GEMS, nouns: ['scepter', 'mace', 'crown', 'staff', 'regent'],
  about: 'Thin crystal staffs that stopped growing, and an age later wore a far greater crystal on their heads. The light is all in the crown.' })
rock({ id: 'bismuthstair', name: 'Bismuth stairs', echo: 'hopper crystals of bismuth', height: [0.4, 2.4], ...habits(C.bismuthstair, FC.BISMUTH), dials: ['gemSize', 'gemCount', ['metal', 0.4, 1], 'weather', 'coat', 'seams'], nouns: ['stair', 'hopper', 'terrace', 'ziggurat', 'maze'],
  about: 'Hollow-faced metal cubes grown corner over corner. Every face winds down in square steps to a lit floor, and every step wears another colour of the same thin film.' })
rock({ id: 'pyritestack', name: 'Ruled cubes', echo: 'pyrite cubes of Navajun', height: [0.35, 2], ...habits(C.pyritestack, FC.PYRITE), dials: ['gemSize', 'gemCount', ['metal', 0.4, 1], 'weather', 'coat', 'seams'], nouns: ['cube', 'die', 'block', 'ingot', 'vault'],
  about: 'Metal cubes grown through each other out of pale rock. Each face is ruled with fine lines, and its neighbours are ruled another way, so the light jumps from face to face. Where two cubes meet, the join glows.' })
rock({ id: 'swordspar', name: 'Swordspars', echo: 'kyanite, stibnite and the giant selenites of Naica', height: [0.8, 5], ...habits(C.swordspar, FC.SWORD), dials: GEMS, nouns: ['sword', 'blade', 'spar', 'lance', 'sabre'],
  about: 'A sheaf of flat blades taller than a person, thrown up through a split block, each with a chisel end and a lit rib down its middle.' })
rock({ id: 'stonerose', name: 'Stone roses', echo: 'desert roses and iron roses', height: [0.3, 1.6], ...habits(C.stonerose, FC.ROSE), dials: ['gemSize', 'gemCount', ['clarity', 0, 1], ['metal', 0, 1], 'weather', 'coat', 'seams'], nouns: ['rose', 'petal', 'rosette', 'corsage', 'bouquet'],
  about: 'Thin plates of stone standing on edge through one another, exactly like the petals of a rose, and a coal burning where the stamens would be.' })
rock({ id: 'needleburst', name: 'Needlebursts', echo: 'natrolite and mesolite sprays', height: [0.3, 1.8], ...habits(C.needleburst, FC.NEEDLE), dials: GEMS, nouns: ['needle', 'burst', 'urchin', 'spray', 'quill'],
  about: 'Hundreds of crystal hairs from one seed, so fine they look soft. They would go through a glove. Every ninth one carries a spark at its point.' })
rock({ id: 'twinspar', name: 'Twinspars', echo: 'swallowtail gypsum and star twins of cerussite', height: [0.4, 2.4], ...habits(C.twinspar, FC.TWIN), dials: GEMS, nouns: ['twin', 'fishtail', 'star', 'snowflake', 'pair'],
  about: 'Crystals that grew as one another: two halves leaning apart from a burning seam like the tail of a fish, or six arms round one axis like a snowflake the size of a door.' })

// ---- Hollow stones
const BANDS = { bands: [0, 1, 0.5, 'Agate bands', 'shape'] }
rock({ id: 'geodeheart', name: 'Geode hearts', echo: 'amethyst geodes', height: [0.4, 2], ...habits(G.geodeheart, FG.GEODE), dials: GEMS, genes: BANDS, nouns: ['geode', 'heart', 'hollow', 'cradle', 'pool'],
  about: 'An ugly round stone, broken once. Inside: a rind, a dozen bands of agate, then a room walled with crystal and lit from its own floor. Some lie open as a pair of halves, some hold a pool with an island in it.' })
rock({ id: 'cathedralgeode', name: 'Cathedral geodes', echo: 'the amethyst cathedrals of Uruguay', height: [1.6, 5], ...habits(G.cathedralgeode, FG.CATHEDRAL), dials: GEMS, genes: BANDS, nouns: ['cathedral', 'chapel', 'vault', 'nave', 'shrine'],
  about: 'A hollow stone as tall as a door, standing on end. A chandelier of longer crystal hangs from the vault, and another grows from the floor to meet it.' })
rock({ id: 'agateslice', name: 'Agate slices', echo: 'sawn and polished agate', height: [0.4, 2.2], ...habits(G.agateslice, FG.AGATE), dials: GEMS, nouns: ['agate', 'slice', 'window', 'fortress', 'pane'],
  about: 'Nobody sawed them. The rock parts into sheets by itself, each one thin enough to glow, banded like the plan of a fortress round a small bright courtyard of teeth.' })
rock({ id: 'dragonegg', name: 'Dragon eggs', echo: 'septarian nodules, called dragon stones', height: [0.35, 1.8], ...habits(G.dragonegg, FG.EGG), dials: ['gemSize', ['gemCount', 0.6, 1.5], 'clarity', ['metal', 0.3, 1], 'weather', 'coat', 'seams'], nouns: ['egg', 'dragon', 'clutch', 'nodule', 'shell'],
  about: 'Mud that dried into plates, with walls of metal between them. A window has broken in the side. Something ribbed is curled up in there, and it is warm.' })

// ---- Ores and metals
const METAL = ['gemSize', 'gemCount', ['metal', 0.3, 1], 'weather', 'coat', 'seams'], FLOAT = { restless: [0.4, 0.9] }
rock({ id: 'wiresilver', name: 'Wire silvers', echo: 'native silver wires of Kongsberg', height: [0.3, 1.8], ...habits(O.wiresilver, FO.WIRE), dials: METAL, nouns: ['wire', 'horn', 'tendril', 'curl', 'spring'],
  about: 'Pure metal squeezed out of dark rock in ruled ribbons, as slowly as a hair grows. It curls like the horns of a ram, and the root of every wire is still hot.' })
rock({ id: 'metalfern', name: 'Metal ferns', echo: 'dendrites of native gold and copper', height: [0.3, 1.8], ...habits(O.metalfern, FO.FERN), dials: METAL, nouns: ['fern', 'frond', 'feather', 'filigree', 'leaf'],
  about: 'Gold that thinks it is a fern. It branches at one angle only, over and over, into flat leaves of crystal that ring when the wind finds them.' })
rock({ id: 'coreburst', name: 'Corebursts', echo: 'breccia and ore veins', height: [0.5, 3], ...habits(O.coreburst, FO.CORE), dials: [...METAL, 'clarity'], nouns: ['core', 'burst', 'furnace', 'breach', 'ember'],
  about: 'A block of ore that burst and then thought better of it. The shards have drawn a hand apart and stopped there, held off by the light in the middle.' })
rock({ id: 'quicksilver', name: 'Quicksilvers', echo: 'native mercury on cinnabar', height: [0.4, 2], ...habits(O.quicksilver, FO.MERCURY), dials: METAL, genes: FLOAT, nouns: ['mercury', 'quicksilver', 'bead', 'mirror', 'well'],
  about: 'A spring of metal that never set. It fills its bowl, climbs out of it in a string of beads, and at the top the beads let go of the ground.' })

// ---- Rocks and ground
const LAND = ['gemSize', 'gemCount', 'weather', 'coat', 'seams'], size = (k, label) => ({ [k]: [...DIALS[k].slice(0, 3), label, DIALS[k][4]] })
const land = o => rock({ dials: LAND, ...o, genes: { ...size('gemSize', 'Thickness'), ...size('gemCount', 'Pieces'), ...o.genes } })
land({ id: 'basaltfan', name: 'Sunburst basalts', echo: 'the radiating columns of Svartifoss and Alcantara', height: [1, 7], ...habits(R.basaltfan, FR.BASALT), nouns: ['basalt', 'organ', 'sunburst', 'fan', 'choir'],
  about: 'Six-sided columns that cooled towards one hot point and stand round it like the rays of a star. The point has not finished cooling.' })
land({ id: 'canyonspire', name: 'Canyon spires', echo: 'the buttes and spires of Monument Valley', height: [2, 12], ...habits(R.canyonspire, FR.CANYON), nouns: ['spire', 'butte', 'canyon', 'tower', 'mesa'],
  about: 'Towers cut from one layered plateau: a band on one is the same band on the next, across the empty air between them. Some of the bands are lit.' })
land({ id: 'hoodoo', name: 'Hoodoos', echo: 'the hoodoos of Bryce Canyon and Cappadocia', height: [1.4, 7], ...habits(R.hoodoo, FR.HOODOO), nouns: ['hoodoo', 'sentinel', 'mushroom', 'chimney', 'elder'],
  about: 'Soft pillars worn to necks, each still carrying the hard dark boulder that kept the rain off. A little light leaks out where stone sits on stone.' })
land({ id: 'stonearch', name: 'Stone arches', echo: 'the sandstone arches of Utah', height: [2, 10], ...habits(R.stonearch, FR.ARCH), nouns: ['arch', 'gate', 'bridge', 'window', 'span'],
  about: 'A wall of beds with its middle gone, wide enough to walk through. Lit teeth of crystal hang under the crown, where the last of the water came down.' })
land({ id: 'pillowlava', name: 'Pillow lavas', echo: 'pillow basalts of the deep sea floor', height: [0.6, 3.2], ...habits(R.pillowlava, FR.LAVA), nouns: ['pillow', 'lava', 'furnace', 'crust', 'hearth'],
  about: 'Skins of black glass that split as they swelled, still molten in the cracks. One tube has just opened at the front and is letting its fire out over the ground.' })
land({ id: 'yardang', name: 'Yardangs', echo: 'wind-carved yardangs of the Lut desert', height: [0.8, 5], ...habits(R.yardang, FR.YARD), nouns: ['yardang', 'hull', 'keel', 'prow', 'fleet'],
  about: 'Hulls of rock the wind has been sailing for a million years, blunt at the prow, long behind, all pointing the same way.' })
land({ id: 'stromatolite', name: 'Stromatolites', echo: 'the living stromatolites of Shark Bay', height: [0.4, 2], ...habits(R.stromatolite, FR.STROMA), nouns: ['stromatolite', 'cushion', 'elder', 'reef', 'loaf'],
  about: 'Stone laid down film by film by something alive, a hair a year. One head has broken, and its pages show, each a different summer, warmer towards the middle.' })
land({ id: 'dripstone', name: 'Dripstones', echo: 'stalactites, stalagmites, flowstone and cave pearls', height: [1, 5], ...habits(R.dripstone, FR.DRIP), nouns: ['dripstone', 'cavern', 'grotto', 'organ', 'icicle'],
  about: 'A corner of a cave that came outside. Everything that hangs is waiting for what stands under it, and a few pairs have met. Pearls lie in their nests on the floor.' })
land({ id: 'fossilslab', name: 'Fossil slabs', echo: 'the slabs of the Burgess Shale and Solnhofen', height: [0.6, 3], ...habits(R.fossilslab, FR.FOSSIL), nouns: ['fossil', 'slab', 'relic', 'page', 'elder'],
  about: 'A sheet of old sea floor standing on its edge. On it: a coiled thing with a fringe of arms, or a long back with too many ribs, or seven arms round one mouth. The ends of its limbs are still lit.' })
rock({ id: 'starmetal', name: 'Star metals', echo: 'iron meteorites and their Widmanstätten lattice', height: [0.4, 2.4], ...habits(R.starmetal, FR.STAR), dials: METAL, nouns: ['meteor', 'starfall', 'iron', 'anvil', 'visitor'],
  about: 'A lump of fallen iron, thumbed all over by the air it came through. One side is sawn flat and shows the lattice inside: laths of two metals crossing at sixty degrees, which take a million years to cool that way.' })
rock({ id: 'splashglass', name: 'Splash glasses', echo: 'tektites and impact glass', height: [0.5, 3], ...habits(R.splashglass, FR.SPLASH), dials: GEMS.filter(k => k !== 'weather' && k !== 'coat').concat('coat'), genes: FLOAT, nouns: ['splash', 'crown', 'tektite', 'instant', 'glass'],
  about: 'The moment the ground was thrown up as liquid, which was also the moment it set: a crown of glass with a bead on every prong, and drops that never came down.' })

// ---- Stones nothing on Earth answers to
rock({ id: 'lodestone', name: 'Lodestones', echo: 'magnetite', height: [0.8, 4], ...habits(A.lodestone, FA.LODE), dials: METAL, genes: { ...FLOAT, spark: [0, 0.4] }, nouns: ['lodestone', 'magnet', 'anchor', 'moon', 'compass'],
  about: 'A black block that hangs over the dish it wore in the ground, with a ring of its own splinters going round it. You can see the lines it holds itself up by.' })
rock({ id: 'heartstone', name: 'Heartstones', echo: 'cracked mudstone, and a heart', height: [0.4, 2.4], ...habits(A.heartstone, FA.HEART), dials: [...METAL.filter(k => k[0] !== 'metal'), 'clarity'], genes: { throb: [0.45, 0.9], breath: [0.25, 0.6], tempo: [0.35, 0.75], run: [0.5, 1] }, nouns: ['heart', 'pulse', 'heartstone', 'drum', 'engine'],
  about: 'Plates of rock riding on something that swells. Put a hand on it: two knocks and a rest, and the light goes out along the cracks with every beat.' })
rock({ id: 'singcrystal', name: 'Singing crystals', echo: 'organ pipes and glass harps', height: [0.8, 4.5], ...habits(A.singcrystal, FA.SING), dials: GEMS, genes: { run: [0.85, 1], signal: [0.35, 0.8], train: [1.2, 2.6], sharp: [0.4, 0.8], spark: [0, 0] }, nouns: ['choir', 'chime', 'organ', 'harp', 'song'],
  about: 'A spiral stair of tall prisms, each cut to its own note. Light runs up them one after another, and where it passes the crystal hums.' })
rock({ id: 'gyroidrock', name: 'Labyrinth stones', echo: 'pumice, and the wings of green butterflies', height: [0.5, 3], ...habits(A.gyroidrock, FA.MAZE), dials: LAND, genes: { ...size('gemSize', 'Pore size'), ...size('gemCount', 'Rubble') }, nouns: ['labyrinth', 'maze', 'gyroid', 'warren', 'sponge'],
  about: 'A stone that is all doorway. One wall that never crosses itself parts two mazes that never meet, and only one of them has the lights on.' })
rock({ id: 'singularityore', name: 'Singularity ores', echo: 'nothing in any collection', height: [0.8, 3.5], ...habits(A.singularityore, FA.HOLE), dials: ['gemSize', ['gemCount', 0.6, 1.5], 'weather', 'coat', 'seams'], genes: { ...FLOAT, signal: [0.3, 0.7], run: [0.6, 1] }, nouns: ['singularity', 'maw', 'well', 'claw', 'drain'],
  about: 'A hole the size of an orange, held in a claw of rock that used to stand straight. The gravel round it is going in, one pebble at a time, and each one stretches to a thread first.' })
rock({ id: 'rootstone', name: 'Rootstones', echo: 'fig roots over a boulder', height: [0.6, 3.5], ...habits(A.rootstone, FA.WALK), dials: GEMS.filter(k => k !== 'metal'), nouns: ['rootstone', 'walker', 'golem', 'boulder', 'elder'],
  about: 'Rock that stood up. It has roots and holds the ground with them, it draws light up through them, and it carries its crystals the way a bush carries leaves.' })
rock({ id: 'ferrospike', name: 'Ferrospikes', echo: 'ferrofluid over a magnet', height: [0.3, 1.8], ...habits(A.ferrospike, FA.FERRO), dials: ['gemSize', 'gemCount', ['metal', 0.3, 1], 'seams', 'coat'], nouns: ['spike', 'urchin', 'thorn', 'crown', 'mine'],
  about: 'Black liquid metal standing up along the lines of a magnet nobody has found. Every spike flows into the next at its foot, and carries a spark at its point.' })
rock({ id: 'knotgem', name: 'Knot gems', echo: 'penetration twins and Borromean rings', height: [0.4, 2.4], ...habits(A.knotgem, FA.KNOT), dials: GEMS, nouns: ['knot', 'riddle', 'lock', 'link', 'puzzle'],
  about: 'Crystal frames grown through one another. They cannot be taken apart, and they cannot have been put together.' })
rock({ id: 'gasmarble', name: 'Gas marbles', echo: 'agate marbles and Jupiter', height: [0.4, 2.2], ...habits(A.gasmarble, FA.GAS), dials: GEMS, nouns: ['marble', 'planet', 'world', 'orb', 'jupiter'],
  about: 'Whole striped planets the size of a head, each with its own great storm, sealed under clear glass and lying in the rock like eggs in a nest.' })
rock({ id: 'stormstone', name: 'Storm stones', echo: 'thunderstones, which were said to fall with lightning', height: [0.6, 3], ...habits(A.stormstone, FA.STORM), dials: GEMS, genes: { spark: [0.3, 0.7], run: [0.3, 0.7] }, nouns: ['storm', 'thunder', 'tempest', 'cloud', 'weather'],
  about: 'Weather that was caught young. A cloud turns under a dome of clear stone, and it has never run out of lightning.' })
