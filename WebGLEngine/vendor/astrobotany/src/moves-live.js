// What the families of the living world do by themselves (see moves.js): how high up a plant is free, then its layers. Each line says it in
// words too. Plain numbers, so that a page can carry them without the code of the plants.
export const LIVE = {
  // ---- Half alive
  singularityvine: [0.15, { twist: 0.29, up: 0.7, rate: 0.07 }, { lean: 0.029, up: 1.1, rate: 0.11 }], // The vine winds and unwinds, very slowly, as if each bead pulled at the next.
  opticstalk: [0.1, { lean: 0.027, up: 0.35, out: 0.8, rate: 0.13 }, { girth: 0.3, up: 2.4, rate: 0.55, sharp: 0.7 }], // The stalks sway in a slow circle and look round; a swallow climbs each.
  axonweb: [0.12, { girth: 0.59, swell: 0.016, out: 2.6, rate: 0.42, sharp: 1 }, { swell: 0.046, rate: 0.11 }], // A thought crosses it: one short jolt from the middle to the rim, then nothing for a while.
  heartplexus: [0.12, { swell: 0.061, out: 0.5, up: 0.3, rate: 0.85, sharp: 0.85 }, { girth: 0.2, up: -1.6, rate: 0.85, sharp: 0.6 }], // It beats, and the beat runs down every vessel after it.
  dendritespire: [0.12, { girth: 0.33, up: 3.2, rate: 1.1, sharp: 0.8 }, { lean: 0.026, up: 0.4, rate: 0.16 }], // Signals climb it in quick trains and the crown shudders when they arrive.
  lymphcluster: [0.12, { swell: 0.075, up: 1.6, rate: 0.24 }, { lift: 0.008, out: 0.9, rate: 0.17 }], // It squeezes itself, ring after ring, from the foot up.
  ganglionbush: [0.12, { swell: 0.06, round: 3, rate: 0.36, sharp: 0.8 }, { lean: 0.014, up: 0.6, rate: 0.12 }], // Clusters twitch in turn, round and round.
  arteryarch: [0.1, { girth: 0.39, swell: 0.036, round: 1, up: 0.8, rate: 0.62, sharp: 0.7 }, { lift: 0.022, rate: 0.16 }], // A pulse goes up one leg of the arch and down the other.
  brainmound: [0.18, { lift: 0.054, out: 1.7, rate: 0.17 }, { swell: 0.081, rate: 0.1 }], // The folds swell and sink in slow waves from the crown outwards.
  intestinevine: [0.1, { girth: 0.42, up: 2.3, rate: 0.33, sharp: 0.45 }, { lean: 0.03, up: 1.2, rate: 0.12 }], // Peristalsis: a fat ring climbs it, and another follows.
  craniumcap: [0.18, { swell: 0.065, round: 4, rate: 0.14 }, { lift: 0.028, out: 0.8, rate: 0.1 }], // The plates part a little along their seams and close, as if it were thinking of hatching.
  coswormhole: [0.1, { twist: 0.17, up: 0.9, rate: 0.06 }, { swell: 0.042, up: -1.2, rate: 0.16 }], // Both chalices turn against each other, slowly.
  cosnebula: [0.1, { swell: 0.07, up: 0.9, rate: 0.11 }, { lean: 0.028, up: 1.3, out: 0.7, rate: 0.09 }], // It billows, like smoke that has decided to stay.
  cloudflask: [0.1, { swell: 0.07, up: 0.9, rate: 0.11 }, { lean: 0.028, up: 1.3, out: 0.7, rate: 0.09 }], // It billows, like smoke that has decided to stay.
  cosringplanet: [0.1, { lift: 0.041, round: 1, rate: 0.12 }, { lean: 0.021, rate: 0.08 }], // The rings tip and right themselves on their stem.
  surbelfry: [0.1, { lean: 0.026, up: 0.2, rate: 0.34 }, { twist: 0.035, up: 0.6, rate: 0.17 }], // The tower rocks as bells rock a tower, hardly at all, and never stops.
  surhourglass: [0.08, { swell: 0.12, up: 0.95, rate: 0.13 }, { twist: 0.087, rate: 0.05 }], // The glass draws a breath at the top as the bottom lets one go.
  abychrysalis: [0.08, { swell: 0.07, up: 1.1, round: 1, rate: 0.19, sharp: 0.75 }, { twist: 0.07, up: 0.5, rate: 0.09 }], // Something in there turns over.
  kinxmobius: [0.1, { lift: 0.022, swell: 0.05, round: 2, rate: 0.17 }, { twist: 0.06, rate: 0.07 }], // The band rolls through itself: a wave with no beginning goes round it, once for each side.
  bmdillumbel: [0.2, { lift: 0.022, round: 1, out: 0.5, rate: 0.18 }, { lean: 0.026, up: 0.3, rate: 0.12 }], // The umbels tilt like dishes, each after its own bee.
  bmsporemint: [0.1, { twist: 0.13, up: 1.9, rate: 0.13 }, { lean: 0.018, up: 0.4, rate: 0.16 }], // Its whorls turn against one another, storey by storey.
  bmcapmoss: [0.15, { lean: 0.02, up: 0.6, out: 3, rate: 0.9 }, { swell: 0.054, rate: 0.12 }], // The lamps on their wires quiver whenever a drop falls somewhere.
  bmcupfungus: [0.1, { lean: 0.0051, up: 5, out: 6, rate: 1.5 }, { swell: 0.07, up: 0.4, rate: 0.15 }], // The dew in the cups trembles, and the cups hold still for it.
  padcactus: [0.12, { swell: 0.073, up: 1.5, rate: 0.22, sharp: 0.5 }, { lean: 0.039, up: 0.3, rate: 0.08 }], // Water goes up it, pad by pad.
  bmironjaw: [0.14, { swell: 0.07, lift: 0.014, round: 2, rate: 0.18, sharp: 0.5 }, { lean: 0.023, up: 0.5, rate: 0.13 }], // The jaws gape by a finger and close again, one after another.

  // ---- Bloom
  surampoule: [0.12, { lean: 0.03, out: 1.4, rate: 0.27 }, { twist: 0.06, rate: 0.09 }], // The ampoules swing on their arms and chime without a sound.
  surtiffany: [0.4, { swell: 0.074, lift: 0.012, rate: 0.12 }, { twist: 0.098, up: 0.6, rate: 0.07 }], // The dome opens like a parasol, a little at a time, and thinks better of it.
  surstainedcup: [0.25, { swell: 0.085, up: 0.35, rate: 0.14 }, { pulse: 0, lift: 0.008, round: 5, rate: 0.3 }], // The panes open and close round the light.
  kinxrosewindow: [0.1, { twist: 0.11, rate: 0.08, sharp: 0.4 }, { swell: 0.06, lift: 0.012, up: 0.5, rate: 0.16 }], // The window turns a few degrees, waits, and turns back; its stems ease under it.
  phylensbloom: [0.15, { lift: 0.036, round: 1, rate: 0.16 }, { swell: 0.045, round: 3, rate: 0.23 }], // Its lenses tip in turn, to keep a star in focus that we cannot see.

  // ---- Canopy
  russianforest: [0.15, { lean: 0.034, up: 0.5, rate: 0.12 }, { lean: 0.008, up: 5, out: 5, rate: 0.5 }], // Every tree on the tree sways, and the tree with them, each scale a little later.
  stranglercage: [0.12, { swell: -0.085, up: 0.7, rate: 0.09 }, { twist: 0.09, up: 0.8, rate: 0.07 }], // It tightens. You would have to watch for a while.
  veinumbrella: [0.1, { girth: 0.3, lift: 0.012, up: 2.2, rate: 0.5, sharp: 0.7 }, { lean: 0.034, up: 0.6, rate: 0.14 }], // Blood goes up it in slow swallows, and every branch gives a little as one goes by.
  kinxgothic: [0.12, { swell: 0.065, lift: 0.01, up: 0.25, rate: 0.1 }, { pulse: 0, lift: 0.0078, round: 4, rate: 0.21 }], // The vault breathes in, and the stones do not come apart.
  kinxbuttress: [0.12, { lean: 0.036, rate: 0.09 }, { swell: 0.048, round: 3, rate: 0.13 }], // It leans on each buttress in turn.
  windowarch: [0.12, { lean: 0.036, rate: 0.09 }, { swell: 0.048, round: 3, rate: 0.13 }], // It leans on each buttress in turn.
  bmbeardmoss: [0.1, { lean: 0.03, up: -1.1, out: 0.6, rate: 0.17 }, { swell: 0.03, up: -1.8, rate: 0.23 }], // The tassels stir along their length long after there was any wind.
  bmstaghorn: [0.2, { swell: 0.055, out: 0.7, rate: 0.12 }, { lean: 0.016, up: 0.4, out: 0.8, rate: 0.19 }], // The antlers spread and draw in, tips last.
  bmscaletree: [0.1, { girth: 0.19, up: 3, rate: 0.4, sharp: 0.6 }, { lean: 0.035, up: 0.3, rate: 0.08 }], // A tremor climbs the scales to the crown.

  // ---- Dryland
  pumiceball: [0.12, { lift: 0.028, out: 1.3, rate: 0.13 }, { swell: 0.077, up: 0.8, rate: 0.17 }], // The stones settle and rise on their arch, as something hot does.
  marrowtree: [0.35, { lean: 0.041, up: 0.8, out: 0.8, rate: 0.16 }, { lift: 0.012, round: 2, rate: 0.24 }], // The lanterns nod, the bones hold still.
  lichenrosette: [0.08, { lift: 0.033, out: 1.8, rate: 0.13 }, { swell: 0.044, round: 5, rate: 0.09 }], // Its frills lift one ring at a time, from the middle out.
  frilllichen: [0.08, { lift: 0.022, round: -4, rate: 0.19 }, { swell: 0.057, rate: 0.1 }], // A ripple runs round the frill, against the clock.
  kinxcathedral: [0.15, { lean: 0.033, out: 0.9, rate: 0.1 }, { swell: 0.031, up: 0.6, rate: 0.16 }], // The spires bow to each other, about once in ten seconds.
  sfprismtree: [0.15, { twist: 0.13, up: 0.35, rate: 0.06 }, { lean: 0.014, out: 0.8, rate: 0.13 }], // It turns its tips to the light, and the rainbows on the ground turn too.
  phyferrospire: [0.05, { swell: 0.09, round: 1, up: 0.5, rate: 0.28 }, { girth: 0.15, up: 3.5, rate: 0.7 }], // The spikes stand up as the field comes round, and lie down behind it.
  polehorn: [0.05, { swell: 0.09, round: 1, up: 0.5, rate: 0.28 }, { girth: 0.15, up: 3.5, rate: 0.7 }], // The spikes stand up as the field comes round, and lie down behind it.
  bmwelwitschia: [0.06, { lift: 0.04, out: 1.2, rate: 0.09 }, { swell: 0.063, round: 2, rate: 0.12 }], // Two leaves, a thousand years old, still feel about for more desert.
  bmcaudex: [0.1, { swell: 0.075, lift: 0.01, up: 0.4, rate: 0.14 }, { lean: 0.018, up: 0.5, rate: 0.1 }], // The belly fills and empties; the crown rides on it.
  bmpricklypear: [0.14, { swell: 0.066, round: 2, up: 0.8, rate: 0.17 }, { lean: 0.024, up: 0.6, rate: 0.11 }], // The pads flex like hands in a pocket, each in its turn.
  twinpads: [0.14, { lean: 0.037, up: 0.7, out: 0.5, rate: 0.12 }, { swell: 0.026, up: 2, rate: 0.3 }], // The small trees of light in the pads sway, and the pads with them.
  twinforge: [0.18, { swell: 0.085, up: 0.5, rate: 0.23, sharp: 0.55 }, { lift: 0.011, round: 3, rate: 0.12 }], // The scales open on the heat, blow, and close.

  // ---- Kitchen garden
  candyfloss: [0.2, { swell: 0.065, up: 0.6, rate: 0.15 }, { lean: 0.026, up: 0.9, rate: 0.2 }], // The threads billow and settle, as light as they are.
  eggclutch: [0.08, { lean: 0.043, round: 3, rate: 0.24, sharp: 0.7 }, { swell: 0.05, rate: 0.12 }], // Now and then one of the eggs rocks.
  icecreamcone: [0.25, { swell: 0.074, lift: -0.015, rate: 0.11 }, { lean: 0.022, up: 0.4, rate: 0.08 }], // The scoops slump by a hair and pull themselves together.
  sausagegourd: [0.12, { girth: 0.26, up: -1.8, rate: 0.25, sharp: 0.4 }, { lean: 0.035, up: 0.3, rate: 0.17 }], // The links fill one after another down the string.
  doughnutfungus: [0.1, { swell: 0.069, round: 2, rate: 0.18 }, { lean: 0.028, up: 0.8, rate: 0.12 }], // A shiver goes round the rings, and the glaze takes a while to calm.
  pretzelroot: [0.12, { swell: -0.1, twist: 0.1, up: 0.4, rate: 0.11 }, { girth: 0.21, up: 1.6, rate: 0.3 }], // The knot pulls itself tighter, eases, and pulls again.
  caviargrape: [0.15, { lean: 0.0078, up: 4, out: 5, rate: 1.3 }, { swell: 0.065, up: 0.5, rate: 0.13 }], // The berries tremble, all of them, all the time, waiting to be picked.

  // ---- Larder: they lie on a table, and still
  roefig: [0.12, { swell: 0.046, round: 2, up: 1, rate: 0.5, sharp: 0.7 }, { lift: 0.01, rate: 0.13 }], // The eggs in it are nearly ready.
  mazenut: [0.12, { swell: 0.039, up: 0.8, rate: 0.12 }, { lift: 0.01, round: 2, rate: 0.17 }], // It frowns, and thinks on.
  tempestkin: [0.08, { swell: 0.039, up: 0.4, rate: 0.27, sharp: 1 }, { lean: 0.0046, up: 3, out: 3, rate: 1.7 }], // Thunder: a shudder, some way off, then another.
  argusspud: [0.1, { swell: 0.06, round: 3, up: 1.2, rate: 0.33, sharp: 0.7 }, { swell: 0.024, rate: 0.12 }], // Its eyes blink one after another round the whole of it.

  // ---- Meadow
  glassgrass: [0.1, { lean: 0.032, out: 1.1, up: 0.3, rate: 0.19 }, { lean: 0.006, up: 3, rate: 0.7 }], // The blades lean together and apart, in rows, like something combed.
  stormpipe: [0.08, { twist: 0.12, lift: 0.014, up: 0.4, rate: 0.13 }, { lift: 0.018, up: 1.6, rate: 0.21 }], // The glass winds itself up like a spring and lets go, and the lamps on it ride up and down.
  vegcabbage: [0.08, { swell: 0.055, lift: 0.014, round: 2, rate: 0.12 }, { swell: 0.03, up: 0.8, rate: 0.17 }], // It opens a leaf at a time to see what the weather is doing.
  vegcauliflower: [0.12, { lift: 0.037, out: 1.2, rate: 0.12 }, { swell: 0.069, up: 0.5, rate: 0.15 }], // The curds rise like dough, in the middle first.
  vegpumpkin: [0.1, { swell: 0.054, lift: 0.05, out: 1.1, rate: 0.13 }, { lean: 0.029, out: 0.9, rate: 0.19 }], // The pumpkins fill, the great leaves tip to make room.
  runnerberry: [0.08, { lift: 0.072, out: 1.9, rate: 0.21 }, { lean: 0.09, out: 1, rate: 0.14 }], // A runner feels ahead, and the tuft behind it follows.
  bmadderstongue: [0.12, { lift: 0.038, out: 0.8, rate: 0.15 }, { lean: 0.029, up: 0.5, rate: 0.11 }], // The spears rise out of their leaves and sink back, as tongues do.

  // ---- Mire
  bronchifern: [0.12, { swell: 0.09, up: -0.5, rate: 0.19 }, { lift: 0.01, rate: 0.19 }], // Air goes in at the tips and comes out at the foot. All its sacs fill at once.
  membraneveil: [0.06, { lean: 0.034, out: 1.7, up: 0.6, rate: 0.17 }, { swell: 0.03, round: 3, rate: 0.12 }], // Long folds travel along the veil.
  suralembic: [0.12, { lift: 0.012, up: 1, rate: 0.75, sharp: 0.7 }, { swell: 0.092, up: 0.5, rate: 0.16 }], // It comes to the boil, bumps, and simmers.
  sursiphonflask: [0.1, { swell: 0.07, lift: 0.02, round: 1, rate: 0.13 }, { lean: 0.017, up: 0.7, rate: 0.21 }], // One flask fills as the other empties.
  kinxribbonknot: [0.1, { swell: 0.055, round: 3, up: 0.6, rate: 0.14 }, { twist: 0.09, rate: 0.06 }], // The ribbon creeps through its own knot.
  bmhornwort: [0.12, { twist: 0.09, up: 0.9, rate: 0.12 }, { lean: 0.022, up: 0.5, out: 0.9, rate: 0.17 }], // The horns part at the tip and wind about each other.
  bmliverwort: [0.1, { lean: 0.033, out: 1.6, rate: 0.2 }, { lift: 0.013, out: 1.6, rate: 0.2 }], // The small umbrellas nod in a wave that crosses the mat.
  bmcorkscrew: [0.1, { twist: 0.13, up: 1.6, rate: 0.16 }, { girth: 0.2, up: 2.6, rate: 0.4 }], // The screws turn, and so what went in goes on in.
  bmfilmyfern: [0.08, { lift: 0.018, out: 1.3, rate: 0.2 }, { lean: 0.026, up: 0.6, rate: 0.14 }], // One cell thick, it answers the warmth of your hand from across the room.
  bmsamphire: [0.1, { girth: 0.28, up: 2.6, rate: 0.3, sharp: 0.5 }, { lean: 0.03, up: 0.4, rate: 0.12 }], // Brine is drawn up joint by joint.

  // ---- Reef
  synapsefan: [0.1, { lean: 0.028, up: 0.5, out: 0.4, rate: 0.12 }, { girth: 0.2, up: 3, rate: 0.9, sharp: 0.9 }], // A spark crosses the fan, and the whole of it leans after.
  braincoral: [0.18, { lift: 0.04, out: 2.4, round: 1, rate: 0.15 }, { swell: 0.072, rate: 0.09 }], // The ridges breathe out of step, valley by valley.
  lettucecoral: [0.08, { swell: 0.066, out: -0.9, up: 0.4, rate: 0.14 }, { lift: 0.017, round: 3, rate: 0.19 }], // The leaves curl to the current and uncurl, outermost first.

  // ---- Underglow
  brackets: [-0.36, { lift: 0.045, up: 1.3, rate: 0.15 }, { lift: 0.02, round: 3, rate: 0.22 }], // The stump is dead and still. The shelves on it dip and rise, the lowest first.
  netcarpet: [0.1, { lift: 0.036, out: 2.2, rate: 0.24 }, { swell: 0.054, out: 1, rate: 0.13 }], // A pulse crosses the mat, plate by plate, towards wherever the food was last.
  ringfairy: [0.12, { lift: 0.081, round: 3, rate: 0.32 }, { lean: 0.054, round: 1, rate: 0.16 }], // The caps bob in a ring, one after the other, like a dance somebody else can hear.
  myceliumcrown: [0.12, { lean: 0.025, up: 0.9, out: 1.3, rate: 0.11 }, { girth: 0.29, up: -2, rate: 0.35, sharp: 0.5 }], // It gropes: slow, blind, many ways at once.
  rootlantern: [0.1, { swell: 0.085, up: 0.5, rate: 0.16 }, { twist: 0.06, up: 0.4, rate: 0.08 }], // The lanterns lean out on their threads and are drawn in again.
  earfungus: [0.08, { twist: 0.07, up: 0.3, rate: 0.09 }, { swell: 0.05, round: 2, rate: 0.15 }], // The ears turn towards you.
  gillfan: [0.08, { swell: 0.068, out: 2, rate: 0.24 }, { lift: 0.022, out: 1, rate: 0.13 }], // The gills ripple from the hinge outwards.
  ribbongill: [0.06, { lean: 0.026, up: 0.8, out: 1.4, rate: 0.23 }, { swell: 0.022, up: 1.4, rate: 0.17 }], // It swims on the spot.
  surretort: [0.12, { lean: 0.03, up: 0.4, out: 0.8, rate: 0.14 }, { swell: 0.062, up: 1.2, rate: 0.3 }], // The necks sway over their cups and something in them comes to a simmer.
  surhoneycomb: [0.1, { swell: 0.09, up: 2, rate: 0.34 }, { twist: 0.072, rate: 0.07 }], // The cells fan themselves, tier by tier, as bees do in a hot June.
  abycordyceps: [0.08, { lean: 0.032, up: 0.5, rate: 0.11 }, { swell: 0.05, up: -0.8, rate: 0.4, sharp: 0.95 }], // The antlers grope upwards; what they grew from twitches.
  abyhuskantler: [0.1, { lean: 0.036, rate: 0.13, sharp: 0.45 }, { lift: 0.01, out: 0.9, rate: 0.13 }], // It lowers its antlers and lifts them, as a stag does that has heard something.
  bmbolete: [0.12, { swell: 0.055, lift: 0.014, out: 0.6, rate: 0.12 }, { lean: 0.012, out: 1, rate: 0.17 }], // The caps swell with the damp and sink on their stalks.
  bmrusthorn: [0.12, { swell: 0.075, round: 2, up: 0.4, rate: 0.15 }, { lift: 0.008, round: 3, rate: 0.21 }], // The horns soften and stand up again, all round the gall.
  bmmilkcap: [0.15, { swell: -0.065, up: 0.4, rate: 0.19, sharp: 0.4 }, { lean: 0.016, out: 0.9, rate: 0.12 }], // The funnels tighten and the milk comes.
  bmelfinsaddle: [0.15, { lift: 0.016, round: 1, rate: 0.27 }, { lean: 0.026, up: 0.3, out: 0.7, rate: 0.16 }], // The saddles rock, as if something had just got down from them.
  twinvault: [0.1, { swell: 0.07, lift: 0.008, up: 0.3, rate: 0.12 }, { pulse: 0, lift: 0.006, round: 3, rate: 0.19 }], // It breathes through the crack, and the light comes and goes with it.
  waxcathedral: [0.15, { lean: 0.034, up: 0.4, out: 0.9, rate: 0.07 }, { swell: 0.033, up: -1, rate: 0.12 }], // It softens in its own heat: the towers lean by a hair and set again.

  // ---- Sky
  prismpod: [0.1, { twist: 0.09, up: 0.2, rate: 0.07 }, { swell: 0.05, round: 4, rate: 0.13 }], // It turns to show another face, and turns back.
  surkaleidoscope: [0.1, { twist: 0.12, up: 1.5, rate: 0.1 }, { swell: 0.05, up: 1.5, rate: 0.15 }], // Its panes trade places, or seem to: ring turns against ring.
  phycatenoid: [0.08, { swell: 0.085, up: 1.2, rate: 0.21 }, { lean: 0.012, up: 0.6, rate: 0.3 }], // A soap film holds this shape and no other, so it keeps falling back into it.

  // ---- Thicket
  hedgewall: [0.1, { girth: 0.3, swell: 0.035, round: 2, up: 0.8, rate: 0.23, sharp: 0.4 }, { twist: 0.06, up: 0.5, rate: 0.09 }], // The knot swallows: a bulge goes round and round in it and never finds an end.
  kinxgearbush: [0.12, { twist: 0.16, up: 0.25, rate: 0.5, sharp: 0.9 }, { swell: 0.054, round: 6, rate: 0.5 }], // Wound up, it ticks: a small turn, a stop, a small turn.
  bmwhiskfern: [0.12, { swell: 0.065, up: 0.4, rate: 0.13 }, { lean: 0.018, up: 1, rate: 0.19 }], // The forks open and shut, wide ones first.
  silkloom: [0.12, { twist: 0.2, up: 1, rate: 0.14 }, { swell: 0.067, up: 1.5, rate: 0.2 }], // The hoops work against each other and the threads tighten and give.

  // ---- Magic. The Sigil lichens keep to light: what they grow on is a stone.
  starbriar: [0.15, { twist: 0.14, up: 0.25, rate: 0.05 }, { lift: 0.026, round: 4, rate: 0.2 }], // The figures it has hung up wheel slowly over it, as the sky does.
  ouroborosvine: [0.12, { swell: -0.06, up: 0.4, rate: 0.1 }, { girth: 0.25, lift: 0.008, up: 1.4, rate: 0.3, sharp: 0.5 }], // It swallows, and what it swallows goes round. The wheel is a little tighter after each.
  goldvine: [0.1, { lean: 0.045, up: 0.9, rate: 0.11 }, { lift: 0.018, round: 2, up: 0.8, rate: 0.17 }], // It works its way up towards the gold, leaf after leaf.
  sevenmetals: [0.25, { lift: 0.04, round: 1, rate: 0.13 }, { lean: 0.018, up: 0.4, rate: 0.09 }], // The boughs dip one after another, as if each metal were weighed in turn.
  triaprima: [0.12, { twist: 0.08, up: 0.7, rate: 0.08 }, { swell: 0.05, up: 1.2, rate: 0.15 }], // Three trunks wring themselves together and come apart again.
  vitriolfern: [0.12, { swell: 0.075, up: 0.5, rate: 0.12 }, { lift: 0.02, out: 1.5, rate: 0.2 }], // It opens as it dries and draws in as it drinks.
  dewcatcher: [0.4, { lift: 0.035, out: 1.6, rate: 0.14 }, { lean: 0.022, up: 0.3, rate: 0.1 }], // The net grows heavy and sags, lets its drop go, and is light again.
  cinnabarrose: [0.4, { swell: 0.065, up: 0.3, rate: 0.1 }, { twist: 0.06, up: 0.4, rate: 0.07 }], // The rose opens a little further to see itself in its mirror.
  volatilebush: [0.2, { swell: 0.065, up: 1.1, round: 1, rate: 0.13 }, { lift: 0.035, up: 0.5, rate: 0.1 }], // The cloud boils up, spreads, and rains itself lower.
  elixirspring: [0.15, { lift: 0.018, up: 1.2, rate: 0.36, sharp: 0.5 }, { swell: 0.055, up: -1.1, rate: 0.17 }], // It is drawn up by gulps, and basin after basin fills on the way down.

  // ---- Shells: what is in there is not to be seen, only that it is in
  shsteeple: [0.1, { swell: 0.05, up: 2.2, rate: 0.26 }, { twist: 0.09, up: 0.5, rate: 0.08 }], // It hums: whorl after whorl takes the note up to the point.
  shtentcone: [0.1, { lift: 0.035, round: 1, rate: 0.11 }, { swell: 0.045, up: 0.3, rate: 0.15, sharp: 0.4 }], // It lifts its hem on one side, looks out, and sets it down.
  shconch: [0.1, { swell: 0.065, up: 0.3, rate: 0.11 }, { lean: 0.022, up: 0.3, rate: 0.08 }], // The wing opens by a hand's breadth to let the morning in.
  shharp: [0.1, { swell: 0.016, round: 8, up: 0.6, rate: 0.7 }, { swell: 0.055, up: 0.4, rate: 0.12 }], // Its strings sound all round it, and the body breathes for the next chord.
  shcomb: [0.1, { lean: 0.036, up: 0.8, out: 1, rate: 0.17 }, { swell: 0.045, round: 3, rate: 0.13 }], // It combs the water, all three combs, each behind the last.
  shfrond: [0.1, { swell: 0.07, out: 1.2, rate: 0.14 }, { lean: 0.022, up: 0.6, rate: 0.1 }], // The curled leaves let go a little and clench again.
  shpagoda: [0.1, { twist: 0.11, up: 1.1, rate: 0.08 }, { lift: 0.014, up: 1.9, rate: 0.22 }], // Each storey turns against the one below, with its roof on.
  shstair: [0.1, { twist: 0.13, up: 0.5, rate: 0.07 }, { lift: 0.026, up: 0.9, rate: 0.14 }], // The coil winds up by a step, and down by a step.
  shsun: [0.1, { swell: 0.08, up: 0.7, rate: 0.15 }, { lean: 0.018, up: 0.3, rate: 0.09 }], // The rays flare from the low side to the high, like a slow dawn.
  shear: [0.1, { lift: 0.035, round: 1, rate: 0.12 }, { swell: 0.05, up: 0.5, rate: 0.16 }], // The bowl tips to one side and then to the other, listening.
  shnest: [0.12, { lean: 0.034, up: 0.9, out: 0.8, rate: 0.18 }, { swell: 0.045, round: 2, rate: 0.14 }], // The young horns turn their mouths about, and the mother gives under them.
  shwing: [0.08, { swell: 0.1, up: 0.3, rate: 0.16, sharp: 0.35 }, { lift: 0.014, up: 0.5, rate: 0.16 }], // The wings are about to beat. They have been about to for a long time.
  shthorn: [0.1, { swell: 0.07, round: 2, up: 0.5, rate: 0.17, sharp: 0.6 }, { lift: 0.03, out: 0.8, rate: 0.11 }], // Thorns up, thorns down: it opens by a crack and thinks better of it.
  shnautilus: [0.1, { swell: 0.055, up: 1, rate: 0.12 }, { lean: 0.026, up: 0.3, rate: 0.09 }], // Something goes from room to room and tries the walls.
  shfernseam: [0.1, { swell: 0.05, round: 1, up: 0.7, rate: 0.14 }, { twist: 0.075, up: 0.4, rate: 0.07 }], // The seams ease, room by room, and close as neatly as before.
  shcowrie: [0.08, { lean: 0.045, round: 1, rate: 0.12 }, { swell: 0.04, up: 0.6, rate: 0.2, sharp: 0.7 }], // The eggs rock on the sand, first one and then the other.
  shtusk: [0.15, { lift: 0.034, round: 1, out: 0.7, rate: 0.19 }, { girth: 0.14, up: 1.6, rate: 0.32 }], // The pipes speak in turn: each fills, stands up, and lets its breath go.
  shbraid: [0.1, { twist: 0.15, up: 0.8, rate: 0.08 }, { lean: 0.022, up: 0.4, rate: 0.12 }], // They hold each other tighter, and ease, and hold.
  shknot: [0.08, { lean: 0.036, up: 0.7, out: 0.6, rate: 0.13 }, { girth: 0.18, out: 1.7, rate: 0.27, sharp: 0.5 }], // It would like to know which end it is, and feels along itself to find out.
  shglass: [0.08, { lean: 0.036, up: 0.2, rate: 0.13 }, { lift: 0.022, round: 1, rate: 0.17 }], // It rides at anchor on a swell that is not there.
  shpenny: [0.08, { lean: 0.042, up: 0.3, out: 0.8, rate: 0.11, sharp: 0.3 }, { swell: 0.035, up: 0.7, rate: 0.17 }], // The discs nod to each other over the sand.
  shurchin: [0.1, { swell: 0.05, round: 5, up: 0.6, rate: 0.16 }, { lift: 0.024, out: 0.6, rate: 0.13 }], // Its five sides breathe one after another, as if there were still somebody in.
  shstack: [0.08, { lift: 0.036, up: 1.3, rate: 0.14 }, { twist: 0.07, up: 1.3, rate: 0.09 }], // Cap after cap lifts to let the light out, from the lowest up.

  // ---- Deep time
  dtprototaxites: [0.1, { lean: 0.03, up: 0.2, rate: 0.06 }, { swell: 0.05, up: 1.6, rate: 0.15 }], // It stands as an old tower stands, not quite; the threads in it still haul water.
  dtarchaeocyath: [0.12, { swell: 0.075, up: 0.9, rate: 0.21 }, { lift: 0.016, out: 0.7, rate: 0.13 }], // The sea is drawn in through its walls and sent out over the brim.
  dtconophyton: [0.1, { swell: 0.05, up: 1.8, rate: 0.12 }, { lift: 0.016, out: 1.2, rate: 0.17 }], // The living film on it creeps to the light, one thin breath after another.
  dtequisetites: [0.1, { lift: 0.034, up: 1.6, out: 0.6, rate: 0.16 }, { lean: 0.016, up: 0.4, rate: 0.1 }], // Joint slides in joint: it is still trying to grow a storey higher.
  dtghostline: [0.2, { lean: 0.04, up: 0.8, out: 0.8, rate: 0.13 }, { lift: 0.02, round: 2, rate: 0.18 }], // The strings of beads swing where nobody ever was; the sure branches scarcely stir.

  // ---- Bone
  bovertevine: [0.1, { lean: 0.034, up: 1, rate: 0.11 }, { twist: 0.05, up: 0.7, rate: 0.07 }], // Link settles upon link, all the way over and down again.
  boribnave: [0.08, { swell: 0.075, up: 0.15, rate: 0.13 }, { lift: 0.016, up: 0.4, rate: 0.13 }], // The ribs spread and sink. There is no chest, but it breathes.
  bosuture: [0.1, { swell: 0.05, round: 3, up: 0.6, rate: 0.24, sharp: 0.8 }, { lean: 0.028, up: 0.5, rate: 0.1 }], // A creak along one seam, a rest, and a creak along the next.
  bohornspiral: [0.12, { twist: 0.095, up: 0.6, rate: 0.07 }, { lean: 0.024, up: 0.5, rate: 0.12 }], // The horns screw themselves up by a ring, slowly, and slip back.
  boshieldparasol: [0.35, { lift: 0.032, round: 1, rate: 0.12 }, { swell: 0.045, out: 0.8, rate: 0.16 }], // The shields shift on their ribs, as plates do on a back that is carrying something.
  boscuteagave: [0.08, { swell: 0.08, up: 0.4, rate: 0.12 }, { lean: 0.03, up: 0.3, rate: 0.09 }], // The armoured leaves flex, and close ranks again.
}

// Stones keep still. In most of them the light already wanders from grain to grain; in these it went on and off all at once, so it is told
// a way to go: how many of its lengths it needs from the foot to the top, and from the axis to the rim.
export const WANDER = {
  bismuthstair: [0.5, 0.6], // up the steps, and out along each
  pyritestack: [0.7, 0.3], // from cube to cube
  needleburst: [0, 0.8], // from the heart out to the points
  hoodoo: [0.7, 0], // up the pillar to the cap
  stromatolite: [0.9, 0.2], // layer by layer, oldest first
}
