// The alien periodic table: 128 elements in 16 columns and 8 rows, and below it 32 exotic matters that are not made of atoms at all.
// Plain numbers; the words are in lore.js.
//
// It has its own logic, so a neighbour can be guessed:
//   The COLUMN says how a matter bonds and shines. Its name ends the way its family's names end (every -ix is a spark).
//   The ROW says how strange it is: Plain, Lively, Lit, Wilful, Dreaming, Impossible, Elsewhere,
//   Unthinkable. Light, reach and oddity grow downwards.
//   Weight rises to the third row and falls after it. The sixth row falls upwards, the seventh weighs nothing, the eighth far too much.
//   Left columns give light away, right columns take it. Columns that add up to seventeen (1 and 16, 8 and 9) lock together.
export const ROWS = ['Plain', 'Lively', 'Lit', 'Wilful', 'Dreaming', 'Impossible', 'Elsewhere', 'Unthinkable']
// hue: where the column sits on the colour wheel. melt K, weight (water = 1), hard 0..10: the first row's, before the row changes them.
// surface: gloss, metal (mirror), clarity (see-through), pearl (film), soft (light passes in). light: how its light moves. part: what it
// grows on a plant (src/parts/element-motifs.js). spread: where in a plant it goes first.
export const COLUMNS = [
  { id: 'ember', name: 'Emberites', end: 'ar', hue: 45, melt: 900, weight: 3.1, hard: 5, surface: [0.25, 0, 0, 0, 0.1], light: { run: 0.7, spark: 0.2, signal: 0.22, train: 2 }, spread: 'cracks', part: 'coals', say: 'They burn without being used up.' },
  { id: 'spark', name: 'Sparks', end: 'ix', hue: 285, melt: 260, weight: 0.9, hard: 2, surface: [0.8, 0.2, 0.2, 0.1, 0.3], light: { spark: 1, run: 0.4, signal: 0.8, train: 4 }, spread: 'veins', part: 'bolts', say: 'They never sit still, and bite.' },
  { id: 'lumen', name: 'Lumens', end: 'el', hue: 92, melt: 640, weight: 0.7, hard: 3, surface: [0.6, 0, 0.35, 0, 0.8], light: { run: 0.3, signal: 0.12, train: 1.2 }, spread: 'sap', part: 'lamps', say: 'Light that has settled down and become a thing.' },
  { id: 'auric', name: 'Aurics', end: 'une', hue: 80, melt: 1300, weight: 15, hard: 3, surface: [0.92, 0.85, 0, 0, 0], light: { run: 0.4, signal: 0.15, train: 1.4 }, spread: 'rims', part: 'leaf', say: 'Warm metals that like to be looked at.' },
  { id: 'ferric', name: 'Ferrics', end: 'urn', hue: 235, melt: 1800, weight: 7.8, hard: 7, surface: [0.8, 0.7, 0, 0, 0], light: { run: 0.6, signal: 0.35, train: 2.4 }, spread: 'bark', part: 'spines', say: 'Living metals. They flex, heal and remember blows.' },
  { id: 'blood', name: 'Bloods', end: 'ine', hue: 18, melt: 300, weight: 1.1, hard: 1, surface: [0.95, 0, 0.3, 0, 0.7], light: { run: 0.8, signal: 0.4, train: 1.6 }, spread: 'veins', part: 'beads', say: 'Matter with a pulse.' },
  { id: 'memory', name: 'Memories', end: 'ory', hue: 345, melt: 420, weight: 0.6, hard: 2, surface: [0.5, 0, 0.4, 0.3, 0.6], light: { ring: 0.5, run: 0.3, signal: -0.25, train: 1.5 }, spread: 'layers', part: 'ghosts', say: 'They keep what happened near them, and show it.' },
  { id: 'glim', name: 'Glims', end: 'yx', hue: 160, melt: 2100, weight: 2.7, hard: 9, surface: [1, 0, 0.8, 0.1, 0.5], light: { spark: 0.5, run: 0.3, signal: 0.2, train: 1.5 }, spread: 'tips', part: 'gems', say: 'Crystals. Order that can be held in a hand.' },
  { id: 'song', name: 'Songs', end: 'ola', hue: 190, melt: 1100, weight: 4.2, hard: 6, surface: [0.85, 0.35, 0.1, 0.2, 0.2], light: { ring: 1, run: 0.5, signal: 0.6, train: 5 }, spread: 'rings', part: 'chimes', say: 'They are never silent, and each has one note.' },
  { id: 'tide', name: 'Tides', end: 'ave', hue: 225, melt: 210, weight: 1, hard: 0, surface: [1, 0, 0.7, 0, 0.7], light: { run: 0.9, signal: 0.25, train: 1.1 }, spread: 'sap', part: 'drops', say: 'Liquids that move by themselves, on a clock.' },
  { id: 'frost', name: 'Frosts', end: 'isp', hue: 215, melt: 90, weight: 0.9, hard: 4, surface: [0.7, 0, 0.6, 0.15, 0.6], light: { spark: 0.6, signal: 0.1, train: 1 }, spread: 'edges', part: 'ice', say: 'Cold that has a body.' },
  { id: 'knot', name: 'Knots', end: 'wist', hue: 310, melt: 1500, weight: 2, hard: 6, surface: [0.95, 0.4, 0.1, 0.35, 0.2], light: { run: 1, signal: 0.5, train: 3 }, spread: 'rings', part: 'loops', say: 'They are tied in a direction we cannot point to.' },
  { id: 'grav', name: 'Gravs', end: 'um', hue: 60, melt: 2600, weight: 22, hard: 8, surface: [0.6, 0.5, 0, 0, 0], light: { ring: 0.4, signal: -0.15, train: 1 }, spread: 'joints', part: 'moons', say: 'They pull. Things near them lean in.' },
  { id: 'noctal', name: 'Noctals', end: 'oth', hue: 290, melt: 700, weight: 0.3, hard: 3, surface: [0.35, 0, 0, 0.2, 0.05], light: { ring: 0.3, signal: -0.2, train: 1.2 }, spread: 'shade', part: 'shards', say: 'Dark matter that let itself be caught.' },
  { id: 'void', name: 'Voids', end: 'ull', hue: 260, melt: 0, weight: 0, hard: 10, surface: [0.1, 0, 0, 0, 0], light: { ring: 0.8, signal: -0.3, train: 1 }, spread: 'holes', part: 'hoops', say: 'What is left when the matter is taken out and the shape stays.' },
  { id: 'veil', name: 'Veils', end: 'een', hue: 330, melt: 14, weight: 0.05, hard: 0, surface: [0.4, 0, 0.9, 0.4, 0.95], light: { run: 0.5, signal: 0.1, train: 0.8 }, spread: 'air', part: 'mist', say: 'Gases that keep a shape because they feel like it.' },
]
// [symbol, name, natural form, structure, body, second, accent, glow, how bright, { exceptions }]. Colours are OKLCH: 'lightness chroma hue'.
const T = [
  // Emberites
  ['Ci', 'Cindar', 'solid', 'cells', '.2 .03 40', '.32 .06 35', '.5 .1 45', '.7 .2 42', 0.55, {}],
  ['Sl', 'Smoltar', 'goo', 'cells', '.3 .09 28', '.66 .21 45', '.85 .15 85', '.72 .21 40', 0.75, {}],
  ['Bz', 'Brazar', 'plasma', 'flow', '.6 .2 48', '.86 .17 95', '.5 .2 25', '.78 .18 65', 0.9, { soft: 0.8 }],
  ['Kl', 'Kilnar', 'solid', 'bands', '.44 .11 38', '.62 .15 58', '.25 .05 30', '.88 .15 90', 0.8, { hard: 8 }],
  ['Py', 'Pyrrhar', 'plasma', 'flow', '.62 .22 15', '.8 .17 80', '.45 .2 350', '.72 .22 20', 0.85, { soft: 0.7, pearl: 0.3 }],
  ['Ev', 'Evernar', 'plasma', 'cells', '.17 .06 320', '.9 .13 100', '.6 .24 5', '.93 .12 98', 1, {}],
  // Sparks
  ['Fz', 'Fizzix', 'dust', 'grain', '.85 .13 110', '.7 .17 320', '.95 .05 110', '.93 .16 112', 0.7, {}],
  ['Ck', 'Crackix', 'solid', 'dendrites', '.38 .15 285', '.84 .1 280', '.95 .03 285', '.78 .16 285', 0.85, {}],
  ['Jt', 'Joltrix', 'crystal', 'lamellae', '.86 .18 100', '.6 .17 60', '.98 .06 105', '.94 .17 103', 0.9, { clarity: 0.5 }],
  ['Aq', 'Arquix', 'plasma', 'dendrites', '.45 .1 50', '.75 .13 230', '.8 .11 65', '.82 .13 225', 0.95, { metal: 0.8 }],
  ['Bx', 'Bristix', 'solid', 'needles', '.32 .12 335', '.72 .22 345', '.92 .09 340', '.8 .22 345', 0.8, {}],
  ['Td', 'Thundrix', 'plasma', 'dendrites', '.27 .1 265', '.62 .2 275', '.9 .08 200', '.86 .13 205', 1, { metal: 0.6 }],
  // Lumens
  ['Tw', 'Tallowel', 'solid', 'flow', '.93 .05 92', '.82 .11 78', '.98 .02 95', '.9 .13 88', 0.6, { clarity: 0.1 }],
  ['Wk', 'Wickel', 'field', 'plain', '.78 .1 200', '.9 .05 200', '.6 .09 60', '.84 .17 70', 0.9, { clarity: 0.85 }],
  ['Lp', 'Lampriel', 'solid', 'zoning', '.8 .15 35', '.92 .1 80', '.65 .19 10', '.88 .14 75', 0.75, {}],
  ['Dw', 'Dawnel', 'field', 'zoning', '.75 .16 20', '.88 .13 85', '.62 .15 330', '.84 .15 45', 0.9, {}],
  ['Hl', 'Halorel', 'field', 'plain', '.95 .03 200', '.86 .12 160', '.8 .13 300', '.95 .08 170', 0.85, { clarity: 0.5 }],
  ['Nn', 'Noonstel', 'plasma', 'star', '.97 .06 100', '.9 .15 95', '.99 .01 95', '.98 .09 100', 1, {}],
  // Aurics
  ['Gl', 'Gildune', 'metal', 'inclusions', '.76 .15 82', '.55 .13 65', '.94 .1 98', '.86 .14 85', 0.12, {}],
  ['Ml', 'Mellune', 'metal', 'cells', '.72 .16 68', '.84 .16 85', '.52 .13 50', '.85 .16 75', 0.45, { clarity: 0.2 }],
  ['Dd', 'Diadune', 'metal', 'lamellae', '.83 .12 95', '.62 .19 15', '.96 .05 95', '.9 .1 90', 0.4, {}],
  ['Lc', 'Lacune', 'metal', 'plain', '.78 .11 55', '.6 .1 40', '.93 .06 65', '.84 .13 50', 0.25, {}],
  ['Tr', 'Tressune', 'metal', 'needles', '.8 .14 80', '.62 .13 60', '.94 .08 95', '.88 .12 80', 0.3, {}],
  ['Rl', 'Regalune', 'metal', 'star', '.8 .16 88', '.56 .2 28', '.96 .08 98', '.88 .17 70', 0.75, {}],
  // Ferrics
  ['Av', 'Anvurn', 'metal', 'lamellae', '.34 .02 250', '.55 .02 245', '.72 .03 240', '.72 .2 40', 0.4, {}],
  ['Rv', 'Rivurn', 'metal', 'plain', '.5 .06 195', '.36 .05 200', '.78 .07 185', '.82 .13 180', 0.4, {}],
  ['Cb', 'Cablurn', 'metal', 'needles', '.62 .05 240', '.42 .07 250', '.86 .03 235', '.75 .14 245', 0.35, {}],
  ['Hk', 'Hacklurn', 'metal', 'flow', '.24 .03 280', '.5 .1 300', '.75 .1 310', '.78 .19 320', 0.6, {}],
  ['Gt', 'Gristurn', 'metal', 'bands', '.52 .09 45', '.38 .07 35', '.8 .07 65', '.83 .17 130', 0.5, {}],
  ['Wa', 'Wakurn', 'metal', 'zoning', '.68 .02 220', '.4 .03 230', '.92 .01 220', '.9 .19 125', 0.8, {}],
  // Bloods
  ['Rr', 'Rubrine', 'liquid', 'plain', '.42 .19 22', '.62 .23 25', '.85 .1 20', '.6 .23 24', 0.45, {}],
  ['Ct', 'Clottine', 'goo', 'zoning', '.5 .2 15', '.3 .12 10', '.72 .18 20', '.62 .22 18', 0.35, { clarity: 0 }],
  ['Pl', 'Pulsine', 'goo', 'dendrites', '.55 .17 0', '.32 .15 355', '.8 .12 10', '.68 .24 10', 0.75, { clarity: 0 }],
  ['Vn', 'Ventrine', 'goo', 'bands', '.38 .15 340', '.65 .2 5', '.82 .1 350', '.7 .22 355', 0.65, { clarity: 0 }],
  ['Vv', 'Vividine', 'goo', 'flow', '.62 .22 8', '.85 .11 25', '.4 .18 355', '.75 .2 15', 0.5, { clarity: 0 }],
  ['Uy', 'Undyine', 'liquid', 'flow', '.35 .17 30', '.7 .21 40', '.93 .06 60', '.72 .23 32', 0.8, {}],
  // Memories
  ['Fd', 'Fadory', 'crystal', 'zoning', '.84 .07 345', '.66 .1 330', '.95 .02 345', '.86 .1 345', 0.4, {}],
  ['Eh', 'Echory', 'solid', 'bands', '.76 .08 310', '.9 .05 340', '.58 .12 300', '.84 .13 320', 0.5, { clarity: 0.1 }],
  ['Sv', 'Souvory', 'solid', 'zoning', '.68 .07 70', '.48 .08 50', '.88 .06 340', '.84 .12 350', 0.45, { clarity: 0, pearl: 0.5 }],
  ['Ry', 'Revory', 'dust', 'grain', '.8 .09 65', '.6 .12 340', '.93 .04 80', '.86 .12 40', 0.55, {}],
  ['Dj', 'Dejory', 'crystal', 'lamellae', '.7 .12 255', '.72 .14 345', '.96 .01 300', '.85 .11 300', 0.6, { clarity: 0.7 }],
  ['To', 'Tomory', 'field', 'grain', '.93 .03 20', '.8 .1 350', '.7 .1 200', '.92 .09 350', 0.75, { clarity: 0.6 }],
  // Glims
  ['Cy', 'Clearyx', 'crystal', 'inclusions', '.84 .06 170', '.95 .02 170', '.98 .01 170', '.87 .13 165', 0.4, {}],
  ['Px', 'Prismyx', 'crystal', 'plain', '.93 .02 250', '.8 .06 250', '1 0 0', '.95 .03 250', 0.7, {}],
  ['Fx', 'Facetyx', 'crystal', 'zoning', '.6 .17 155', '.4 .13 160', '.95 .06 150', '.82 .19 155', 0.35, {}],
  ['Tx', 'Thornyx', 'crystal', 'zoning', '.45 .18 305', '.75 .13 330', '.92 .06 320', '.76 .19 310', 0.55, {}],
  ['Sx', 'Starryx', 'crystal', 'star', '.42 .18 262', '.28 .13 268', '.95 .03 240', '.88 .08 240', 0.7, { clarity: 0.4 }],
  ['Dx', 'Dreamyx', 'crystal', 'opal', '.88 .04 200', '.75 .16 340', '.8 .15 150', '.85 .15 190', 0.75, { pearl: 0.6 }],
  // Songs
  ['Hm', 'Hummola', 'metal', 'bands', '.66 .09 195', '.45 .08 205', '.88 .06 185', '.86 .13 185', 0.45, {}],
  ['Ch', 'Chimola', 'metal', 'zoning', '.78 .09 165', '.58 .12 175', '.94 .04 150', '.9 .12 150', 0.5, {}],
  ['Dr', 'Droneola', 'dust', 'star', '.3 .05 215', '.88 .09 85', '.6 .08 205', '.88 .12 90', 0.6, {}],
  ['Hp', 'Harpola', 'crystal', 'bands', '.6 .14 185', '.84 .1 120', '.95 .05 160', '.88 .15 170', 0.65, { clarity: 0.4 }],
  ['Hn', 'Hornola', 'solid', 'bands', '.55 .12 215', '.8 .1 60', '.92 .05 70', '.85 .14 55', 0.6, { pearl: 0.55 }],
  ['Hh', 'Hushola', 'field', 'zoning', '.92 .02 190', '.35 .07 210', '.75 .1 190', '.93 .07 185', 0.8, {}],
  // Tides
  ['Rp', 'Ripplave', 'liquid', 'flow', '.55 .13 235', '.8 .09 215', '.95 .02 215', '.82 .12 215', 0.35, {}],
  ['Bn', 'Brinave', 'crystal', 'inclusions', '.9 .03 200', '.62 .12 205', '.97 .01 60', '.83 .12 200', 0.4, {}],
  ['Cv', 'Crestave', 'liquid', 'flow', '.4 .13 250', '.72 .13 220', '.98 .01 220', '.8 .13 230', 0.45, {}],
  ['Uv', 'Undave', 'liquid', 'bands', '.6 .13 180', '.45 .15 265', '.93 .05 190', '.85 .14 185', 0.6, {}],
  ['Ma', 'Maelave', 'liquid', 'swirl', '.3 .09 220', '.7 .14 195', '.94 .04 190', '.84 .15 190', 0.7, {}],
  ['Mv', 'Moonave', 'liquid', 'zoning', '.9 .03 270', '.42 .14 265', '.98 .01 90', '.92 .06 265', 0.8, { pearl: 0.5 }],
  // Frosts
  ['Rm', 'Rimisp', 'crystal', 'frostedge', '.92 .03 225', '.78 .08 235', '1 0 0', '.9 .07 225', 0.35, {}],
  ['Hr', 'Hoarisp', 'crystal', 'dendrites', '.88 .04 200', '.7 .1 195', '.99 .01 200', '.88 .1 195', 0.4, {}],
  ['St', 'Sleetisp', 'solid', 'zoning', '.86 .02 250', '.66 .06 250', '.98 0 0', '.82 .08 255', 0.25, {}],
  ['Gp', 'Glacisp', 'crystal', 'cells', '.55 .14 235', '.8 .09 220', '.97 .02 215', '.8 .14 230', 0.5, {}],
  ['Ic', 'Icisp', 'crystal', 'flow', '.74 .1 210', '.93 .04 200', '.58 .13 285', '.88 .11 205', 0.6, {}],
  ['Zs', 'Zerisp', 'field', 'frostedge', '.96 .015 220', '.68 .12 280', '1 0 0', '.94 .06 260', 0.85, {}],
  // Knots
  ['Lw', 'Loopwist', 'metal', 'bands', '.55 .18 325', '.72 .15 300', '.92 .07 330', '.8 .18 325', 0.4, {}],
  ['Pw', 'Plaitwist', 'metal', 'needles', '.6 .16 280', '.62 .15 185', '.88 .08 285', '.82 .14 190', 0.5, {}],
  ['Lk', 'Linkwist', 'metal', 'plain', '.72 .15 40', '.45 .15 300', '.92 .07 60', '.8 .17 45', 0.45, {}],
  ['Iw', 'Innerwist', 'solid', 'zoning', '.75 .15 355', '.55 .17 265', '.95 .04 340', '.82 .16 300', 0.55, { metal: 0 }],
  ['Kw', 'Klenwist', 'crystal', 'swirl', '.78 .12 300', '.72 .14 190', '.97 .02 300', '.84 .15 290', 0.55, { clarity: 0.85 }],
  ['Tt', 'Tesswist', 'field', 'plain', '.5 .2 290', '.8 .14 200', '.96 .04 290', '.8 .2 300', 1, { clarity: 0.5 }],
  // Gravs
  ['Hu', 'Heftum', 'metal', 'plain', '.36 .04 65', '.52 .05 60', '.74 .06 75', '.8 .13 70', 0.25, {}],
  ['An', 'Anchum', 'solid', 'bands', '.5 .06 50', '.7 .06 75', '.35 .05 40', '.8 .14 60', 0.3, { metal: 0 }],
  ['De', 'Dentum', 'metal', 'zoning', '.46 .08 160', '.3 .05 170', '.75 .07 140', '.85 .15 140', 0.5, {}],
  ['Ob', 'Orbum', 'solid', 'bands', '.6 .12 55', '.82 .08 80', '.42 .12 25', '.86 .11 75', 0.4, { metal: 0 }],
  ['Wl', 'Wellum', 'field', 'zoning', '.3 .1 275', '.6 .16 40', '.9 .08 70', '.84 .16 60', 0.8, {}],
  ['Up', 'Upsum', 'metal', 'lamellae', '.82 .04 110', '.6 .05 120', '.97 .03 110', '.92 .17 125', 0.8, {}],
  // Noctals
  ['Dk', 'Duskoth', 'crystal', 'zoning', '.16 .05 290', '.3 .11 295', '.62 .15 300', '.68 .2 300', 0.45, { gloss: 1 }],
  ['Ik', 'Inkoth', 'liquid', 'swirl', '.12 .03 270', '.24 .08 265', '.45 .12 255', '.6 .19 262', 0.35, { gloss: 0.9 }],
  ['Um', 'Umbroth', 'field', 'plain', '.05 .01 290', '.1 .02 290', '.3 .06 300', '.7 .17 330', 0.7, { gloss: 0 }],
  ['Ve', 'Velloth', 'solid', 'zoning', '.2 .08 320', '.4 .14 340', '.7 .12 60', '.78 .15 55', 0.55, { gloss: 0.1 }],
  ['Ro', 'Ravoth', 'solid', 'flow', '.15 .03 250', '.35 .1 200', '.55 .12 285', '.7 .15 195', 0.45, { pearl: 0.55, gloss: 0.8 }],
  ['Ec', 'Eclipsoth', 'plasma', 'star', '.06 .01 60', '.2 .05 40', '.9 .1 80', '.95 .09 85', 1, { gloss: 0.2 }],
  // Voids
  ['Kv', 'Kavull', 'solid', 'zoning', '.93 .01 260', '.7 .03 260', '.99 0 0', '.75 .15 265', 0.6, {}],
  ['Ri', 'Rimmull', 'field', 'plain', '.9 .05 170', '.75 .12 165', '.98 .01 170', '.92 .16 165', 1, {}],
  ['Gu', 'Gapull', 'solid', 'plain', '.88 .03 40', '.68 .14 30', '.97 .01 50', '.78 .18 28', 0.7, {}],
  ['Su', 'Sievull', 'solid', 'bands', '.3 .04 260', '.55 .06 250', '.8 .04 255', '.86 .14 210', 0.75, { gloss: 0.5 }],
  ['Nw', 'Nowhull', 'field', 'plain', '.04 .01 280', '.1 .03 280', '.6 .15 50', '.88 .14 65', 1, {}],
  ['Uu', 'Unmull', 'dust', 'grain', '.8 .1 300', '.9 .04 200', '.99 0 0', '.9 .11 300', 0.9, {}],
  // Veils
  ['Wi', 'Wispeen', 'gas', 'swirl', '.85 .08 170', '.94 .04 200', '.98 .01 180', '.88 .13 165', 0.5, {}],
  ['Bl', 'Blusheen', 'gas', 'grain', '.82 .11 5', '.93 .05 20', '.7 .15 0', '.85 .13 5', 0.45, {}],
  ['Hz', 'Hazeen', 'gas', 'zoning', '.8 .08 290', '.88 .09 80', '.95 .03 290', '.85 .11 300', 0.5, {}],
  ['Ae', 'Auroreen', 'gas', 'flow', '.8 .18 155', '.65 .2 310', '.95 .06 150', '.87 .2 155', 0.95, {}],
  ['Gh', 'Ghosteen', 'gas', 'plain', '.94 .015 240', '.78 .05 250', '1 0 0', '.9 .06 230', 0.55, {}],
  ['Fi', 'Firsteen', 'gas', 'opal', '.9 .06 330', '.86 .1 200', '.96 .04 100', '.93 .1 340', 0.95, { pearl: 0.9 }],
]
// Rows seven and eight, two to a column.
const T2 = [
  ['Kd', 'Coldar', 'plasma', 'flow', '.62 .14 235', '.9 .07 215', '.4 .15 265', '.82 .13 225', 0.85, { soft: 0.8 }], ['Nv', 'Nevar', 'plasma', 'cells', '.24 .09 20', '.75 .2 35', '.95 .09 95', '.8 .19 40', 1, {}],
  ['Ss', 'Stillix', 'solid', 'lamellae', '.6 .16 190', '.35 .1 270', '.94 .08 170', '.88 .16 180', 0.9, { metal: 0.4 }], ['Tk', 'Thinkix', 'field', 'dendrites', '.6 .2 320', '.75 .13 250', '.95 .05 330', '.82 .2 325', 1, {}],
  ['Ng', 'Nightel', 'solid', 'bands', '.17 .05 265', '.85 .14 75', '.95 .07 85', '.9 .15 78', 0.9, { soft: 0.2, clarity: 0 }], ['Fs', 'Firstel', 'field', 'lamellae', '.9 .1 130', '.78 .16 50', '.98 .03 110', '.93 .14 120', 1, {}],
  ['Mi', 'Midune', 'metal', 'dendrites', '.8 .16 86', '.4 .05 300', '.96 .08 96', '.88 .16 82', 0.35, {}], ['Ao', 'Aurorune', 'metal', 'flow', '.74 .15 45', '.7 .13 165', '.95 .07 80', '.87 .15 60', 0.6, { pearl: 0.4 }],
  ['Mh', 'Marchurn', 'metal', 'bands', '.45 .04 270', '.65 .1 20', '.82 .04 260', '.74 .2 20', 0.6, {}], ['Fg', 'Forgurn', 'metal', 'lamellae', '.6 .07 180', '.38 .06 200', '.92 .05 170', '.86 .16 165', 0.7, {}],
  ['Kn', 'Kindrine', 'goo', 'dendrites', '.58 .2 355', '.36 .15 340', '.85 .09 10', '.7 .23 0', 0.7, { clarity: 0 }], ['Eo', 'Eonine', 'goo', 'cells', '.4 .18 25', '.72 .17 50', '.92 .06 40', '.72 .22 30', 0.85, { clarity: 0 }],
  ['Fo', 'Forgory', 'solid', 'grain', '.76 .06 20', '.5 .07 330', '.93 .03 30', '.85 .11 10', 0.5, { clarity: 0 }], ['Ph', 'Prophory', 'field', 'zoning', '.86 .09 280', '.68 .16 345', '.97 .02 280', '.87 .14 290', 0.9, {}],
  ['By', 'Breathyx', 'crystal', 'zoning', '.7 .14 355', '.5 .16 330', '.96 .04 10', '.84 .15 350', 0.55, { clarity: 0.6 }], ['Wx', 'Worldyx', 'crystal', 'lamellae', '.55 .13 215', '.8 .12 165', '.96 .03 190', '.86 .14 180', 0.8, { clarity: 0.4 }],
  ['Wp', 'Weepola', 'crystal', 'bands', '.6 .13 250', '.85 .09 310', '.95 .04 260', '.84 .14 265', 0.7, { metal: 0.2 }], ['Om', 'Omnola', 'field', 'zoning', '.75 .14 140', '.6 .17 200', '.96 .05 120', '.89 .16 145', 0.95, {}],
  ['Sk', 'Skyave', 'liquid', 'flow', '.45 .12 210', '.78 .11 190', '.98 .01 200', '.84 .13 200', 0.55, {}], ['Ov', 'Overave', 'liquid', 'flow', '.38 .14 275', '.72 .13 230', '.96 .02 240', '.84 .14 240', 0.8, {}],
  ['Bu', 'Burnisp', 'crystal', 'zoning', '.85 .06 220', '.62 .22 25', '.97 .02 215', '.72 .21 30', 0.8, { clarity: 0.5 }], ['Ha', 'Haltisp', 'crystal', 'cells', '.8 .09 200', '.55 .14 250', '.98 .01 200', '.9 .1 195', 0.85, {}],
  ['Sf', 'Selfwist', 'solid', 'zoning', '.62 .18 340', '.6 .15 220', '.95 .04 340', '.82 .17 330', 0.5, { pearl: 0.5, metal: 0 }], ['Aw', 'Allwist', 'field', 'plain', '.65 .17 270', '.8 .14 80', '.96 .03 270', '.86 .16 275', 1, {}],
  ['Sz', 'Slingum', 'solid', 'bands', '.5 .08 35', '.72 .1 85', '.88 .06 80', '.84 .15 50', 0.6, { metal: 0 }], ['Lt', 'Lastum', 'solid', 'zoning', '.28 .05 330', '.55 .13 350', '.8 .08 40', '.8 .18 10', 0.8, { metal: 0 }],
  ['Lo', 'Lurkoth', 'goo', 'cells', '.13 .04 170', '.4 .12 160', '.65 .13 150', '.8 .2 150', 0.6, { gloss: 1 }], ['Yo', 'Yonoth', 'field', 'grain', '.09 .05 275', '.45 .17 295', '.92 .05 90', '.9 .1 240', 1, {}],
  ['Tn', 'Thinull', 'field', 'plain', '.94 .02 90', '.72 .15 95', '.99 0 0', '.9 .16 100', 0.95, {}], ['Ed', 'Endull', 'solid', 'shards', '.2 .02 20', '.86 .03 30', '.95 .02 30', '.72 .22 22', 0.9, {}],
  ['Dm', 'Dreameen', 'gas', 'zoning', '.75 .12 250', '.85 .1 340', '.96 .03 60', '.88 .1 300', 0.6, {}], ['So', 'Soleen', 'gas', 'flow', '.88 .12 85', '.75 .15 20', '.97 .04 90', '.9 .15 70', 0.95, {}],
]
const FALL = [1, 1.7, 1.9, 1.15, 0.3, -0.9, 0, 6], SURFACE = ['gloss', 'metal', 'clarity', 'pearl', 'soft'], lch = s => s.split(' ').map(Number)
/** Every element, in order: number 1..128 reads along the rows, as in any table. */
export const ELEMENTS = Array.from({ length: 128 }, (_, k) => {
  const row = Math.floor(k / 16), col = k % 16, C = COLUMNS[col], [symbol, name, state, structure, body, second, accent, glow, lit, over] = row < 6 ? T[col * 6 + row] : T2[col * 2 + row - 6], own = {}; SURFACE.forEach((s, i) => { own[s] = over[s] ?? C.surface[i] })
  const weight = +(C.weight * FALL[row] - (C.id === 'void' ? (row === 6 ? 0 : row * 0.1) : row === 5 ? 0.4 : 0)).toFixed(2), melts = Math.round(C.melt * [1, 0.82, 1.25, 1.6, 0.7, 2.3, 0.35, 4][row])
  return { number: k + 1, symbol, name, stem: name.slice(0, -C.end.length), column: C.id, family: C.name, col: col + 1, row: row + 1, state, structure, body: lch(body), second: lch(second), accent: lch(accent), glow: lch(glow), lit, surface: own,
    melts, boils: Math.round(melts * [1.8, 2.1, 1.5, 2.6, 1.2, 4, 1.1, 6][row]), weight, hard: over.hard ?? Math.min(10, +(C.hard * [1, 0.9, 1.1, 1.25, 0.8, 1.3, 0.5, 1.6][row]).toFixed(1)), rarity: Math.min(5, row), mirror: 17 - (col + 1) }
})

// ---- Exotic matters: numbers 129..160, below the table as the odd rows of Earth's own table hang below it. None of them is made of atoms, so
// none has a column. Every name ends in -on, and every one breaks a rule of its own. rule: what it does to light, to weight, to time and
// to what is next to it. acts: how a plant shows it (src/parts/exotic-acts.js); part: what it grows there; spread: where it starts.
const X = [
  ['Umb', 'Umbron', 'dark matter', 'field', 'plain', '.07 .02 270', '.2 .06 265', '.5 .1 250', '.8 .1 235', 0.6, { clarity: 0.7 }, 3, 'warpstars', 'shade', 'Bends it, and is never lit by it.', 'Heavy, and nowhere to be found on the scales.', 'None.', 'Everything near leans round it.'],
  ['Con', 'Contron', 'antimatter', 'plasma', 'dendrites', '.95 .06 330', '.3 .17 300', '.99 .01 330', '.88 .16 330', 1, { gloss: 1 }, 1, 'flares', 'edges', 'Gives off more than it was ever given.', 'The same as ours.', 'Runs the other way for it.', 'Whatever it touches is gone, and so is as much of it.'],
  ['Lif', 'Lifton', 'negative mass', 'solid', 'cells', '.62 .1 140', '.42 .09 150', '.9 .08 120', '.9 .19 135', 0.7, { gloss: 0.3 }, -9, 'risers', 'tips', 'Nothing odd.', 'Below zero. Push it and it comes towards you.', 'None.', 'It lifts whatever is tied to it.'],
  ['Tic', 'Tickon', 'time crystal', 'crystal', 'lamellae', '.6 .15 230', '.85 .13 70', '.96 .04 220', '.88 .15 225', 0.8, { clarity: 0.5 }, 2.2, 'dials', 'rings', 'Comes off it in steps.', 'Fixed.', 'It ticks. It takes no power, and has not missed one.', 'Clocks near it agree with it, and not with each other.'],
  ['Str', 'Strangon', 'strange matter', 'solid', 'shards', '.68 .22 350', '.4 .02 260', '.95 .06 345', '.78 .23 352', 0.7, { gloss: 1, metal: 0.3 }, 40, 'tiles', 'joints', 'Pink, whatever it is lit with.', 'Forty times water.', 'None.', 'What it touches turns into it, slowly.'],
  ['Pon', 'Pondon', 'neutron-star matter', 'metal', 'plain', '.22 .03 250', '.45 .06 240', '.85 .04 230', '.8 .13 235', 0.5, { metal: 0.9, gloss: 1 }, 9000, 'dents', 'bark', 'Arrives late, and redder.', 'A thimble of it would go through the floor, and then the next floor.', 'Slower beside it.', 'The ground folds up round it like cloth.'],
  ['Fal', 'Falson', 'false vacuum', 'field', 'opal', '.88 .07 200', '.6 .19 310', '.97 .03 180', '.88 .14 195', 0.85, { clarity: 0.9, pearl: 0.9 }, 0, 'bites', 'holes', 'Has another speed inside it.', 'None: it is not a thing but a better nothing.', 'Starts again at its wall.', 'It eats outwards, very politely, from the edge.'],
  ['Bea', 'Beamon', 'solid light', 'field', 'needles', '.95 .08 105', '.8 .15 60', '.99 .01 100', '.96 .13 105', 1, { clarity: 0.5 }, 0, 'beams', 'tips', 'Is it. You can sit on it.', 'None, but it pushes.', 'None passes for it at all.', 'It holds up shelves.'],
  ['Skn', 'Strikon', 'frozen lightning', 'solid', 'dendrites', '.8 .1 270', '.45 .17 285', '.97 .03 265', '.88 .14 270', 1, { gloss: 1, clarity: 0.4 }, 0.4, 'forks', 'veins', 'It was all light, once, for a moment.', 'Less than a feather.', 'Stopped, between the flash and the bang.', 'Hair stands up.'],
  ['Cre', 'Creepon', 'superfluid', 'liquid', 'flow', '.72 .1 195', '.88 .06 180', '.98 .01 190', '.86 .12 190', 0.45, { clarity: 0.6, gloss: 1 }, 0.14, 'films', 'sap', 'Goes through without slowing.', 'A seventh of water.', 'It has no reason to stop, so it does not.', 'It climbs out of whatever it is put in.'],
  ['Fro', 'Frothon', 'quantum foam', 'field', 'grain', '.7 .1 300', '.85 .1 180', '.97 .03 320', '.86 .15 290', 0.7, { pearl: 0.6 }, 0, 'handles', 'cracks', 'Gets lost in it.', 'Never the same twice.', 'Comes in crumbs.', 'Small doors open and shut all over it.'],
  ['Gho', 'Ghoston', 'ghost matter', 'field', 'plain', '.86 .06 160', '.7 .09 165', '.97 .02 160', '.9 .13 160', 0.6, { clarity: 0.9 }, 0, 'doubles', 'layers', 'Goes through, and comes out cooler.', 'None you could prove.', 'A little behind.', 'It walks through things, and things walk through it.'],
  ['Ins', 'Inson', 'hollow space', 'solid', 'zoning', '.3 .06 230', '.8 .14 60', '.93 .06 75', '.88 .16 65', 0.85, { gloss: 0.7 }, 1, 'wells', 'holes', 'Falls in and is a long time landing.', 'What the outside weighs. The inside does not count.', 'Longer indoors.', 'It is bigger inside.'],
  ['Met', 'Mettlon', 'living metal', 'metal', 'flow', '.75 .02 250', '.5 .05 240', '.96 .01 250', '.8 .16 210', 0.4, { metal: 1, gloss: 1 }, 6, 'feelers', 'bark', 'Bounces off it, laughing.', 'It shifts about.', 'None.', 'It reaches for warm things.'],
  ['Rec', 'Recallon', 'shape-memory matter', 'metal', 'cells', '.66 .13 30', '.85 .1 75', '.95 .05 60', '.84 .17 35', 0.5, { metal: 0.6 }, 4, 'folds', 'joints', 'Nothing odd.', 'Nothing odd.', 'It knows what it was before, and goes back.', 'It teaches its neighbours their old shapes.'],
  ['Rez', 'Rezon', 'solid sound', 'solid', 'bands', '.62 .16 165', '.8 .13 110', '.96 .05 140', '.88 .18 155', 0.75, { gloss: 0.8 }, 0.3, 'ripples', 'rings', 'Shakes as it passes.', 'Loud is heavy, soft is light.', 'One note long.', 'Knock on it and it says what it is.'],
  ['Fol', 'Foldon', 'folded space', 'field', 'lamellae', '.42 .15 275', '.8 .13 330', '.95 .05 300', '.84 .18 285', 0.8, { pearl: 0.5 }, 0, 'pleats', 'rims', 'Comes out of the wrong side.', 'None.', 'The short way round.', 'Two far places touch where it creases.'],
  ['Rev', 'Reveron', 'mirror matter', 'crystal', 'plain', '.8 .08 210', '.8 .08 30', '.98 .01 210', '.88 .11 205', 0.6, { gloss: 1, clarity: 0.5 }, 1, 'mirrors', 'tips', 'Is left-handed.', 'The same, on the other side.', 'Backwards, but only a little.', 'It has a twin under every floor.'],
  ['May', 'Maybeon', 'probability cloud', 'dust', 'grain', '.75 .15 60', '.6 .18 255', '.95 .06 80', '.88 .16 65', 0.85, {}, 0.5, 'clouds', 'air', 'Finds it in several places.', 'On average, a little.', 'Undecided.', 'Look closely and it is only in one of them.'],
  ['Glm', 'Gloamon', 'shadow that casts light', 'field', 'flow', '.04 .01 60', '.12 .03 50', '.95 .1 85', '.94 .14 85', 1, { gloss: 0 }, 0, 'negatives', 'shade', 'Is dark itself, and throws light on the floor.', 'None.', 'None.', 'Lamps near it go out, contented.'],
  ['Noe', 'Noeton', 'thought-glass', 'crystal', 'dendrites', '.75 .13 335', '.6 .17 285', '.97 .03 340', '.86 .17 330', 0.85, { clarity: 0.7 }, 1.6, 'mazes', 'veins', 'Is thought over before it is let out.', 'More when it is worried.', 'Quick.', 'It finishes your sentences, and is often right.'],
  ['Mot', 'Moton', 'programmable dust', 'dust', 'grain', '.55 .14 245', '.8 .13 170', '.95 .05 200', '.86 .15 185', 0.7, { metal: 0.4 }, 0.8, 'swarms', 'air', 'Each grain has a small lamp.', 'As much as it is told to.', 'None.', 'It will be anything you ask, for a while.'],
  ['Tor', 'Torkon', 'plasma knot', 'plasma', 'flow', '.6 .23 330', '.75 .15 220', '.96 .05 330', '.82 .21 335', 1, {}, 0.01, 'twists', 'rings', 'Runs round and round in it.', 'Hardly any.', 'Dizzy.', 'It cannot be untied without a very loud noise.'],
  ['Mon', 'Monopon', 'magnetic monopole', 'metal', 'needles', '.4 .16 25', '.85 .03 240', '.95 .05 40', '.72 .23 25', 0.8, { metal: 0.8 }, 5, 'combs', 'tips', 'Nothing odd.', 'Pulled both ways.', 'None.', 'It is a north with no south. Compasses are upset by it.'],
  ['Thr', 'Threadon', 'wormhole thread', 'field', 'zoning', '.35 .12 255', '.82 .15 55', '.95 .06 220', '.88 .15 220', 0.95, {}, 0, 'tunnels', 'joints', 'Goes in here and comes out there.', 'Of whatever is in it at the time.', 'Not much between the ends.', 'Pull one end and the other comes.'],
  ['Twi', 'Twinnon', 'entangled pairs', 'crystal', 'shards', '.7 .16 145', '.65 .17 325', '.96 .04 140', '.86 .18 150', 0.8, { clarity: 0.5 }, 2, 'pairs', 'tips', 'Lights one, and the other glows.', 'Shared.', 'No time at all between them.', 'What happens to one has happened to both.'],
  ['Soo', 'Soonon', 'faster than light', 'plasma', 'bands', '.65 .19 240', '.85 .16 160', '.97 .03 210', '.8 .19 240', 1, {}, 0, 'cones', 'tips', 'Cannot keep up.', 'Falls as you hurry it.', 'It gets here before it sets off.', 'The echo comes first.'],
  ['Uni', 'Unison', 'one-wave matter', 'liquid', 'inclusions', '.6 .15 280', '.82 .1 200', '.96 .03 250', '.85 .16 275', 0.65, { clarity: 0.4, gloss: 1 }, 0.9, 'whirls', 'sap', 'Slows to a walk in it.', 'All of it or none of it.', 'Nearly stopped: it is that cold.', 'A thousand drops that have agreed to be one.'],
  ['Sta', 'Strandon', 'cosmic string', 'field', 'plain', '.92 .06 55', '.7 .15 40', '.99 .01 60', '.94 .13 60', 1, {}, 700, 'strings', 'veins', 'Splits round it, and meets again as two.', 'A mile of it weighs what a mountain does.', 'None along it.', 'A slice of the room is missing, all the way down.'],
  ['Trs', 'Threeson', 'quark soup', 'goo', 'swirl', '.62 .23 28', '.72 .2 142', '.6 .19 262', '.93 .08 100', 0.9, { gloss: 1 }, 20, 'trios', 'cracks', 'Three colours that make white.', 'Mostly the glue.', 'The first second, still going.', 'Pull one out and it brings two more.'],
  ['Loo', 'Loopon', 'its own cause', 'solid', 'bands', '.6 .13 100', '.4 .11 145', '.94 .07 95', '.88 .18 115', 0.65, { gloss: 0.7 }, 1, 'rounds', 'rings', 'Has already been here.', 'It holds itself up.', 'A ring of it, with no first moment.', 'It is made by what it makes.'],
  ['Fir', 'Firston', 'the first matter', 'plasma', 'opal', '.95 .04 90', '.75 .18 330', '.85 .15 180', '.96 .08 90', 1, { pearl: 0.8 }, 1, 'sprays', 'tips', 'They were the same thing, then.', 'All there was.', 'It is where it starts.', 'A little of everything is still in it.'],
]
/** The exotic matters, as elements with column 'exotic', their `kind` in plain words and a `rule` of their own: { light, weight, time, near }. */
export const EXOTICS = X.map(([symbol, name, kind, state, structure, body, second, accent, glow, lit, over, weight, part, spread, light, heavy, time, near], i) => ({ number: 129 + i, symbol, name, stem: name.replace(/s?on$/, ''), column: 'exotic', family: 'Exotic matters', col: 0, row: 8, kind, state, structure, body: lch(body), second: lch(second), accent: lch(accent), glow: lch(glow), lit,
  surface: { gloss: over.gloss ?? 0.7, metal: over.metal ?? 0, clarity: over.clarity ?? 0.2, pearl: over.pearl ?? 0.1, soft: over.soft ?? 0.4 }, melts: 0, boils: 0, weight, hard: over.hard ?? 5, rarity: 5, mirror: 0, part, spread, rule: { light, weight: heavy, time, near } }))
const LIGHTS = { crystal: { spark: 0.6, run: 0.4, signal: 0.35, train: 2 }, metal: { run: 0.6, signal: 0.3, train: 1.6 }, field: { ring: 0.6, run: 0.4, signal: -0.3, train: 1.6 }, plasma: { run: 0.8, spark: 0.4, signal: 0.8, train: 3 }, dust: { dots: 0.8, spark: 0.5, signal: 0.4, train: 2 }, liquid: { run: 0.8, signal: 0.2, train: 1 }, goo: { run: 0.7, signal: 0.3, train: 1.4 }, solid: { run: 0.5, ring: 0.3, signal: 0.25, train: 2 } }
const NONE = new Map(EXOTICS.map(e => [e.symbol, { id: 'exotic', name: 'Exotic matters', end: 'on', hue: e.glow[2], light: LIGHTS[e.state], spread: e.spread, part: e.part, say: 'Not made of atoms.' }]))
const BY = new Map(); for (const e of [...ELEMENTS, ...EXOTICS]) for (const k of [e.symbol, e.name, e.name.toLowerCase()]) BY.set(k, e)
/** elementOf('Cindar' | 'Ci' | 1..160 | element) -> the element or exotic matter, or null. */
export const elementOf = q => typeof q === 'number' ? ELEMENTS[Math.round(q) - 1] ?? EXOTICS[Math.round(q) - 129] ?? null : typeof q === 'string' ? BY.get(q) ?? BY.get(q.toLowerCase()) ?? null : q?.symbol ? BY.get(q.symbol) ?? null : null
/** The one that sits in a column ('ember' or 1..16) and row (1..8). */
export const elementAt = (column, row) => ELEMENTS[(row - 1) * 16 + (typeof column === 'number' ? column - 1 : COLUMNS.findIndex(c => c.id === column))] ?? null
/** What its column is like; for an exotic matter, which has none, what it is like itself. */
export const columnOf = q => { const e = elementOf(q); return NONE.get(e.symbol) ?? COLUMNS[e.col - 1] }
