// The matter generator. matterFrom() turns an element, a mix of elements or a bare seed into one plain object that says everything a
// plant, a stone, a texture or a game needs: colours, surface, light, inner structure, crystal habit, cut, behaviour and a name.
// The same recipe always gives the same matter. sampler() then says what that matter looks like at any point, and is the only place
// that is drawn from: plants, specimens and baked textures all ask it, so they agree.
import { clamp, mix, smooth } from '../core/math.js'
import { hex, lab2lin, oklch, toHex } from '../core/color.js'
import { Rng } from '../core/rng.js'
import { columnOf, elementOf, ELEMENTS, EXOTICS, ROWS } from './table.js'

export const STATES = ['solid', 'metal', 'crystal', 'liquid', 'goo', 'gas', 'dust', 'plasma', 'field']
export const STRUCTURES = ['plain', 'grain', 'swirl', 'lamellae', 'dendrites', 'zoning', 'bands', 'needles', 'star', 'opal', 'inclusions', 'cells', 'flow', 'frostedge', 'shards', 'liquidcore']
const FIRST = ELEMENTS.slice(0, 96) // what a bare seed draws from: seeds were shared before the last two rows were found
export const CUTS = ['brilliant', 'emerald', 'marquise', 'rose', 'star', 'pear', 'cushion', 'trillion', 'briolette', 'cabochon']
const HABIT = { ember: 'garnet', spark: 'needle', lumen: 'double', auric: 'octa', ferric: 'cube', blood: 'garnet', memory: 'plate', glim: 'quartz', song: 'beryl', tide: 'dogtooth', frost: 'blade', knot: 'octa', grav: 'cube', noctal: 'spire', void: 'cube', veil: 'plate', exotic: 'double' }
const labOf = ([L, C, h]) => [L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)], lchOf = ([L, a, b]) => [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]
const round = (x, n = 3) => +x.toFixed(n) || 0

/** How two elements take to each other. kind: isotope, blend, lock, alloy, swirl, quarrel or wonder; heat -1 cold .. 1 violent. */
export function reactionOf(p, q) {
  const a = elementOf(p), b = elementOf(q), d = Math.abs(a.col - b.col), odd = Math.min(a.row, b.row), r = new Rng(`react:${[a.symbol, b.symbol].sort().join()}`)
  // Exotic matters do not bond. Each does to whatever it meets the one thing it does.
  if (!a.col || !b.col) { const [x, y] = a.col ? [b, a] : [a, b], kind = a === b ? 'isotope' : { Con: 'annihilate', Str: 'convert', Fal: 'undo', Glm: 'undo', May: 'undo' }[x.symbol] ?? 'bend'; return { kind, heat: { isotope: 0, annihilate: 1, convert: 0.4, undo: -0.5, bend: 0.1 }[kind], light: round({ isotope: 0.3, annihilate: 1, convert: 0.4, undo: 0.2, bend: 0.5 }[kind] * r.range(0.85, 1)), say: a === b ? `${x.name} with itself. It does not notice.` : `${x.name} meets ${y.name}. ${x.rule.near}` } }
  const kind = a === b ? 'isotope' : a.col + b.col === 17 ? 'lock' : odd >= 5 ? 'wonder' : d === 0 ? 'blend' : d <= 2 ? 'alloy' : d <= 7 ? 'swirl' : 'quarrel'
  const heat = { isotope: 0, blend: 0.05, lock: 0.9, alloy: 0.15, swirl: 0.3, quarrel: 0.7, wonder: 0.55 }[kind] + (a.col > 9 && b.col > 9 ? -0.4 : 0), [x, y] = a.number < b.number ? [a, b] : [b, a]
  const say = { isotope: `${x.name} with itself: the same, but older, and another colour.`, blend: `${x.name} and ${y.name} are family. They mix evenly and set in layers.`, lock: `${x.name} and ${y.name} stand in columns that add up to seventeen. They lock together, with a flash.`, alloy: `${x.name} and ${y.name} are near neighbours. They set in fine crossed plates.`, swirl: `${x.name} and ${y.name} never quite agree. They stay in swirls, with light where they meet.`, quarrel: `${x.name} throws ${y.name} out as fast as it goes in. What is left is full of splinters.`, wonder: `${x.name} and ${y.name} are both too strange to say. Stand back.` }[kind]
  return { kind, heat: round(clamp(heat, -1, 1)), light: round({ isotope: 0.1, blend: 0.1, lock: 0.8, alloy: 0.15, swirl: 0.35, quarrel: 0.6, wonder: 0.7 }[kind] + r.range(0, 0.15)), say }
}
// What a pair sets into, by how they take to each other.
const SETS = { blend: ['zoning', 'bands', 'opal'], lock: ['star', 'opal', 'zoning', 'needles'], alloy: ['lamellae', 'dendrites', 'needles'], swirl: ['swirl', 'swirl', 'liquidcore', 'cells', 'dendrites'], quarrel: ['shards', 'inclusions', 'needles', 'cells'], wonder: ['opal', 'star', 'liquidcore', 'shards'], isotope: [], annihilate: ['dendrites', 'shards'], convert: ['shards', 'lamellae'], undo: ['inclusions', 'cells'], bend: ['swirl', 'opal', 'liquidcore'] }
const TAIL = { blend: 'ite', lock: 'ide', alloy: 'al', swirl: 'mar', quarrel: 'clast', wonder: 'mere', annihilate: 'flash', convert: 'spread', undo: 'less', bend: 'warp' }
// A trace of an element turns the other into a gem variety, named by the trace's column.
const TRACE = { ember: 'Smoked', spark: 'Sparked', lumen: 'Lit', auric: 'Gilded', ferric: 'Iron', blood: 'Blooded', memory: 'Remembered', glim: 'Clear', song: 'Singing', tide: 'Tidal', frost: 'Frosted', knot: 'Knotted', grav: 'Heavy', noctal: 'Dusk', void: 'Hollow', veil: 'Veiled', exotic: 'Uncanny' }
const join = (a, b) => a.replace(/[aeiou]+$/, '') + 'o' + b.toLowerCase()

/** A recipe in one form: { mix: [[symbol, share], ...] largest first, shares adding to 1, purity, state, temperature, isotope, seed }. */
export function recipeOf(what) {
  if (what?.any !== undefined) { // from everything there is, the far rows and the exotic matters too
    const r = new Rng('any matter:' + what.any), el = () => r.chance(0.2) ? r.pick(EXOTICS) : r.pick(ELEMENTS.filter(e => r.chance([1, 0.9, 0.8, 0.6, 0.5, 0.4, 0.35, 0.3][e.row - 1]))), mixed = {}; for (let i = 0, n = r.weighted({ 1: 1, 2: 6, 3: 2 }) | 0; i < n; i++) mixed[el().symbol] = [r.range(0.5, 0.95), r.range(0.05, 0.45), r.range(0.05, 0.2)][i]; what = { mix: mixed, purity: r.range(0.6, 1) }
  } else if (typeof what === 'number') { // a bare seed is a recipe of its own: mostly two elements, now and then one or three
    const r = new Rng('matter:' + what), n = r.weighted({ 1: 1, 2: 6, 3: 2 }) | 0, el = () => r.pick(FIRST.filter(e => r.chance([1, 0.9, 0.8, 0.6, 0.45, 0.3][e.row - 1]))), mixed = {}
    for (let i = 0; i < n; i++) mixed[el().symbol] = [r.range(0.5, 0.95), r.range(0.05, 0.45), r.range(0.05, 0.2)][i]
    what = { mix: mixed, purity: r.range(0.6, 1), ...(n === 1 ? { isotope: r.int(1, 9) } : {}) }
  } else if (typeof what === 'string' || what?.symbol) what = { mix: { [elementOf(what)?.symbol ?? what]: 1 } }
  if (what?.recipe) what = what.recipe
  const list = Array.isArray(what?.mix) ? what.mix : Object.entries(what?.mix ?? {}), sum = new Map()
  for (const [k, v] of list) { const e = elementOf(k); if (!e) throw new Error(`Unknown element "${k}". See ELEMENTS.`); if (v > 0) sum.set(e.symbol, (sum.get(e.symbol) ?? 0) + +v) }
  if (!sum.size) throw new Error('matterFrom needs at least one element: { mix: { Cindar: 1 } }')
  // At most four, and the shares add up to exactly 1, so a recipe read back is the same recipe.
  const few = [...sum].sort((p, q) => q[1] - p[1] || elementOf(p[0]).number - elementOf(q[0]).number).slice(0, 4), all = few.reduce((s, x) => s + x[1], 0), parts = few.map(([s, v]) => [s, round(v / all)]); parts[0][1] = round(1 - parts.slice(1).reduce((s, x) => s + x[1], 0))
  return { mix: parts, purity: round(clamp(what.purity ?? 1)), ...(STATES.includes(what.state) ? { state: what.state } : {}), ...(Number.isFinite(what.temperature) ? { temperature: Math.round(what.temperature) } : {}), ...(what.isotope ? { isotope: Math.max(1, Math.round(what.isotope)) } : {}), ...(what.seed ? { seed: what.seed } : {}) }
}

/**
 * matterFrom('Cindar' | 42 | { any: 42 } | { mix: { Cindar: 0.7, Fizzix: 0.3 }, purity 0..1, state, temperature (K), isotope 1.., seed } | 42) -> matter, plain JSON:
 *   name, formula, kind ('element' | 'isotope' | 'variety' | 'alloy' | 'compound' ...), state, recipe (give it back to get the same matter)
 *   color { deep, body, second, accent, glow, glow2 } hex   surface { gloss, metal, clarity, pearl, soft } 0..1
 *   structure { kind, scale, contrast, turn, lit }   light { amount, run, ring, spark, dots, signal, train }   habit, cut
 *   physics { melts, boils (K), weight (water = 1, below 0 it rises), hard 0..10, flow 0 runs .. 1 stands, hz (its note), charge }
 *   rarity 0..5, strange 1..6, spread (where it goes in a plant), parts (what it grows there), palette (ten colours for a genome)
 */
export function matterFrom(what) {
  const recipe = recipeOf(what), els = recipe.mix.map(([s, v]) => ({ e: elementOf(s), v })), [A, B] = els, a = A.e, b = B?.e, key = JSON.stringify(recipe), r = new Rng('matter:' + key), C = columnOf(a), odd = els.find(x => !x.e.col)
  const re = b ? reactionOf(a, b) : null, trace = b && B.v < 0.12, kind = !b ? recipe.isotope ? 'isotope' : a.col ? 'element' : 'exotic matter' : trace ? 'variety' : { lock: 'compound', alloy: 'alloy', blend: 'solid solution', swirl: 'marble', quarrel: 'breccia', wonder: 'wonder', annihilate: 'flash', convert: 'conversion', undo: 'absence', bend: 'exotic' }[re.kind]
  // Numbers blend by share, and a reaction adds its own: compounds are harder and hotter than either parent.
  const avg = f => els.reduce((s, x) => s + f(x.e) * x.v, 0), lock = re?.kind === 'lock' && !trace, melts = Math.round(avg(e => e.melts) * (lock ? 1.5 : re?.kind === 'alloy' ? 0.85 : 1)), boils = Math.round(avg(e => e.boils) * (lock ? 1.6 : 1)), T = recipe.temperature
  let state = recipe.state ?? (lock ? 'crystal' : re?.kind === 'swirl' && B.v > 0.3 && b.state !== 'metal' ? b.state === 'gas' ? 'crystal' : b.state : a.state)
  if (T !== undefined && melts > 0 && !recipe.state) state = T > boils * 2.2 ? 'plasma' : T > boils ? 'gas' : T > melts ? (a.state === 'metal' ? 'liquid' : 'goo') : ['gas', 'liquid', 'goo'].includes(a.state) && T < melts * 0.7 ? 'crystal' : state
  const heat = T === undefined || !melts ? 0 : smooth(melts * 0.55, melts * 1.6, T), cold = T === undefined || !melts ? 0 : smooth(melts * 0.4, melts * 0.05, T)
  // Colour. The first element keeps the body, the second takes the second phase; a lock makes a colour neither had, between the two on the wheel.
  const body0 = labOf(a.body), iso = recipe.isotope ? (recipe.isotope * 47) % 360 * 0.6 : 0, turn = ([L, c, h], dh, dl = 0) => [clamp(L + dl, 0.03, 1), c, h + dh], tint = (lab, e, k) => { const q = labOf(e.body); return [0, 1, 2].map(i => mix(lab[i], q[i], k)) }
  let body = lchOf(!b ? body0 : trace ? tint(body0, b, 0.25) : lock ? [mix(body0[0], labOf(b.body)[0], 0.5), 0, 0] : re.kind === 'blend' ? tint(body0, b, B.v) : tint(body0, b, B.v * 0.15)), second = b ? trace ? b.second : b.body : a.second, accent = a.accent, glow = a.glow, glow2 = b ? b.glow : a.second[0] > 0.55 && a.second[1] > 0.08 ? a.second : a.glow
  if (lock) { const h1 = a.glow[2], h2 = b.glow[2], half = h1 + (((h2 - h1 + 540) % 360) - 180) / 2; body = [clamp(body[0], 0.42, 0.78), 0.17, half]; second = a.body; accent = [0.94, 0.05, half + 30]; glow = [0.86, 0.17, half + 20]; glow2 = b.glow }
  if (re?.kind === 'wonder') { second = [0.72, 0.18, b.glow[2]]; accent = [0.9, 0.1, a.glow[2] + 120]; glow2 = [0.85, 0.17, a.glow[2] + 180] }
  if (els[2]) accent = els[2].e.glow
  if (re?.kind === 'annihilate') { glow = [0.97, 0.07, a.glow[2]]; glow2 = [0.9, 0.17, b.glow[2]] }
  if (re?.kind === 'convert' && a.symbol === 'Str') second = b.body
  if (iso) { body = turn(body, iso, -0.04 * (recipe.isotope % 3)); second = turn(second, iso * 0.7); glow = turn(glow, iso) }
  if (b && !trace && Math.abs(body[0] - second[0]) < 0.14 && Math.abs(((body[2] - second[2] + 540) % 360) - 180) < 40) second = [second[0] > 0.55 ? second[0] - 0.3 : second[0] + 0.3, second[1], second[2] + 30] // two phases that look alike would not read as two
  const dirt = 1 - recipe.purity; body = [body[0] * (1 - dirt * 0.15), body[1] * (1 - dirt * 0.4), body[2]]
  if (heat) { body = lchOf(labOf(body).map((x, i) => mix(x, labOf([0.7, 0.2, 42])[i], heat * 0.45))); glow = lchOf(labOf(glow).map((x, i) => mix(x, labOf([0.85, 0.17, 70])[i], heat * 0.5))) }
  if (cold) body = lchOf(labOf(body).map((x, i) => mix(x, labOf([0.88, 0.05, 220])[i], cold * 0.35)))
  const h = c => toHex(oklch(...c)), deep = [Math.max(0.05, body[0] * 0.45), body[1] * 0.75, body[2]], s = {}
  for (const k of ['gloss', 'metal', 'clarity', 'pearl', 'soft']) s[k] = avg(e => e.surface[k])
  if (lock) { s.clarity = Math.max(s.clarity, 0.55); s.gloss = 1; s.metal *= 0.5 } if (re?.kind === 'wonder') s.pearl = Math.max(s.pearl, 0.45)
  s.clarity *= 1 - dirt * 0.8; s.gloss *= 1 - dirt * 0.5; if (state === 'crystal' && s.metal < 0.3) s.clarity = Math.max(s.clarity, 0.35); if (state === 'metal') s.clarity *= 0.3; if (state === 'liquid' || state === 'goo') s.gloss = Math.max(s.gloss, 0.85); if (state === 'dust') s.gloss *= 0.4; if (cold) s.gloss *= 1 - cold * 0.4
  const lit = clamp(avg(e => e.lit) * (1 - dirt * 0.4) + (re && !trace ? re.light * 0.35 : 0) + heat * 0.4), light = { amount: lit }; for (const k of ['run', 'ring', 'spark', 'dots', 'signal', 'train']) light[k] = round(avg(e => columnOf(e).light[k] ?? 0))
  const structure = { kind: !b ? recipe.isotope && r.chance(0.5) ? 'zoning' : a.structure : trace ? (a.structure === 'plain' ? 'inclusions' : a.structure) : r.pick(SETS[re.kind]), scale: round(r.range(0.75, 1.35) * (b ? 1 : 1)), contrast: round(clamp(b ? 0.5 + B.v : 0.7)), turn: round(r.range(0, 6.28)), share: round(b ? clamp(B.v, 0.12, 0.5) : 0.35), lit: round(clamp(lit * (re && !trace ? 0.6 + re.light * 0.6 : 0.8))) }
  if (dirt > 0.35 && structure.kind === 'plain') structure.kind = 'inclusions'
  const number = Math.round(els.reduce((n, x) => n + x.e.number * x.v * 2.3, 11)) + (recipe.isotope ?? 0)
  const digits = n => [...String(n)].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join(''), low = Math.min(...els.map(x => x.v)), formula = !b ? a.symbol + (recipe.isotope ? '-' + number : '') : els.map(x => { const n = Math.min(9, Math.max(1, Math.round(x.v / low))); return x.e.symbol + (n > 1 ? digits(n) : '') }).join('')
  let name = !b ? recipe.isotope ? `${a.name}-${number}` : a.name : trace ? `${TRACE[b.column]} ${a.name}` : join(b.stem, a.stem).replace(/^./, c => c.toUpperCase()).replace(/[aeiou]+$/, '') + (re.kind === 'swirl' ? 'i' : '') + TAIL[re.kind]
  if (els[2]) name = `${TRACE[els[2].e.column]} ${name}`; if (dirt > 0.5) name = `Raw ${name[0].toLowerCase()}${name.slice(1)}`
  const weight = round(avg(e => e.weight) * (lock ? 1.15 : 1), 2), hard = round(clamp(avg(e => e.hard) + (lock ? 1.5 : re?.kind === 'alloy' ? 0.8 : 0) - heat * 4, 0, 10), 1), strange = Math.max(...els.map(x => x.v > 0.05 ? x.e.row : 1))
  return {
    name, formula, kind, state, recipe, ...(re ? { reaction: re.kind, heat: re.heat } : {}),
    color: { deep: h(deep), body: h(body), second: h(second), accent: h(accent), glow: h(glow), glow2: h(glow2) }, surface: Object.fromEntries(Object.entries(s).map(([k, v]) => [k, round(clamp(v))])), structure, light: { ...light, amount: round(light.amount) },
    habit: lock ? HABIT[b.column] : HABIT[a.column], cut: r.pick(CUTS), parts: [...new Set(els.map(x => columnOf(x.e).part))], spread: [...new Set(els.map(x => columnOf(x.e).spread))],
    physics: { melts, boils, weight, hard, flow: round(clamp({ gas: 0, plasma: 0, liquid: 0.12, dust: 0.35, goo: 0.6 }[state] ?? 1)), hz: Math.round(55 * 2 ** ((number * 7 % 48) / 12)), charge: round(clamp((8.5 - avg(e => e.col || 8.5)) / 7.5, -1, 1)) },
    ...(odd ? { rule: odd.e.rule, exotic: odd.e.symbol } : {}),
    rarity: Math.min(5, Math.max(...els.map(x => x.e.rarity)) + (lock ? 1 : 0)), strange, row: ROWS[strange - 1],
    palette: { base: h(deep), stem: h([mix(deep[0], body[0], 0.6), body[1], body[2]]), top: h(body), disc: h([clamp(Math.max(body[0], second[0]) + 0.02), second[1], second[2]]), throat: h(second), rim: h(accent), tip: h([Math.max(0.88, accent[0]), accent[1] * 0.7, accent[2]]), thread: h([0.96, 0.03, glow[2]]), glow: h(glow), glow2: h(glow2) },
  }
}

// ---- What it looks like at a point.
const N = 4095, T = new Float32Array(N + 1); { let s = 77231; for (let i = 0; i <= N; i++) { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0; T[i] = ((s ^ s >>> 13) >>> 0) / 2147483648 - 1 } }
const wrap = (i, p) => p ? ((i % p) + p) % p : i, at = (i, j, k) => T[(Math.imul(i, 7331) + Math.imul(j, 1571) + Math.imul(k, 4751)) & N], ease = t => t * t * (3 - 2 * t)
/** Value noise -1..1. px, py: it repeats after so many cells, for textures that must join. */
function noise(x, y, z, px = 0, py = 0) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = ease(x - i), b = ease(y - j), c = ease(z - k), i0 = wrap(i, px), i1 = wrap(i + 1, px), j0 = wrap(j, py), j1 = wrap(j + 1, py)
  const l = kk => { const p = at(i0, j0, kk), q = at(i0, j1, kk); return (p + (at(i1, j0, kk) - p) * a) * (1 - b) + (q + (at(i1, j1, kk) - q) * a) * b }; return l(k) * (1 - c) + l(k + 1) * c
}
const fbm = (x, y, z, o, p = 0) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z, p, p); x *= 2; y *= 2; z = z * 2 + 7.7; p *= 2; a *= 0.5 } return s }
const near = [0, 0, 0, 0]
/** Nearest seeds: [distance to it, distance to the wall with the next, its own number -1..1, a second number]. */
function seeds(x, y, z, p = 0) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = 9, b = 9, id = 0, id2 = 0
  for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) { const X = i + dx, Y = j + dy, Z = k + dz, q = Math.imul(wrap(X, p), 7331) + Math.imul(wrap(Y, p), 1571) + Math.imul(Z, 4751), ex = X + 0.5 + T[q & N] * 0.42 - x, ey = Y + 0.5 + T[q + 997 & N] * 0.42 - y, ez = Z + 0.5 + T[q + 3137 & N] * 0.42 - z, d = ex * ex + ey * ey + ez * ez; if (d < a) { b = a; a = d; id = T[q + 511 & N]; id2 = T[q + 1511 & N] } else if (d < b) b = d }
  near[0] = Math.sqrt(a); near[1] = Math.sqrt(b) - near[0]; near[2] = id; near[3] = id2; return near
}
/** A crisp step whose edge is `soft` wide. */
const step = (x, soft = 0.04) => smooth(-soft, soft, x)

/**
 * sampler(matter, { period, detail 0..1, soft }) -> look(x, y, z, out): what the matter looks like at a point, 1 = the size of a specimen.
 * out: r g b (linear), glow 0..1, which 0 | 1 (glow or glow2), gloss, metal, pearl, soft, up (relief -1..1), phase 0..1 (how much of the second kind).
 * period: whole cells a texture repeats in. soft: how wide phase edges are (vertex colours need wider ones than pixels).
 */
export function sampler(matter, { period = 0, soft = 0.05 } = {}) {
  const c = matter.color, deep = hex(c.deep), body = hex(c.body), second = hex(c.second), accent = hex(c.accent), S = matter.surface, st = matter.structure, kind = st.kind, k = period || 2.4 * st.scale, o = st.turn * 9.7, ca = Math.cos(st.turn), sa = Math.sin(st.turn), P = period, lit = st.lit, cut = mix(0.24, -0.02, st.share * 2), fire = Array.from({ length: 12 }, (_, i) => { const p = lchOf(labOfHex(c.accent)); return oklch(0.72, 0.17, p[2] + i * 30) })
  // In a texture every pattern must fit a whole number of times: its scale is rounded so that it does.
  const w1 = f => P ? Math.max(1, Math.round(P * f)) / P : f, wp = f => P ? Math.max(1, Math.round(P * f)) : 0
  return (x, y, z, out) => {
    const X = x * k + (P ? 0 : o), Y = y * k, Z = z * k + o, grain = noise(X * 8, Y * 8, Z * 8, P * 8, P * 8), big = fbm(X, Y, Z + 31, 2, P); let t = 0, s = 0, v = 1 + big * 0.22 + grain * 0.05, up = grain * 0.12, a = 0, gloss = S.gloss, metal = S.metal, pearl = S.pearl, sf = S.soft, which = 0, col = null
    if (kind === 'swirl' || kind === 'liquidcore') { const w = fbm(X * 0.7, Y * 0.7, Z * 0.7, 2, 0), f = P ? fbm(X + Math.sin(Y / P * 6.283) * 0.6, Y, Z, 3, P) * 1.5 : fbm(X * 0.8 + w * 2.6, Y * 0.8 - w * 2.2, Z * 0.8 + w, 3) * 1.7, e = f - cut; t = step(e, soft); s = smooth(soft * 1.6 + 0.02, 0, Math.abs(e)); up += t * 0.5 - s * 0.6; const line = Math.abs(((f * 5 + 9) % 1) - 0.5) * 2; v *= 0.86 + 0.2 * line }
    else if (kind === 'lamellae') { const w = seeds(X * w1(0.55), Y * w1(0.55), Z * 0.55, wp(0.55)), g = Math.floor((w[2] + 1) * 1.5), an = g * 1.0472 + st.turn, u = P ? [X, Y, X + Y][g % 3] * 2 : (X * Math.cos(an) + Y * Math.sin(an) * 0.8 + Z * Math.sin(an + 1)) * 2.2, i = Math.floor(u), f = u - i, wide = 0.35 + 0.3 * at(P ? wrap(i, P * 2) : i, g, 3); t = step(wide * 0.5 + 0.18 - Math.abs(f - 0.5), soft * 1.4); s = smooth(0.05, 0, w[1]) * 0.6; up += t * 0.7; v *= 0.9 + 0.2 * at(P ? wrap(i, P * 2) : i, g, 9) }
    else if (kind === 'dendrites') { const n1 = Math.abs(fbm(X * 0.9, Y * 0.9, Z * 0.9, 2, 0)), n2 = Math.abs(noise(X * 2.3 + 5, Y * 2.3, Z * 2.3, 0, 0)), P1 = P ? Math.abs(fbm(X, Y, Z, 2, P)) : n1, P2 = P ? Math.abs(noise(X * 2, Y * 2, Z, P * 2, P * 2)) : n2, a1 = smooth(0.05 + soft * 0.7, 0.01, P1), a2 = smooth(0.09 + soft, 0.02, P2) * smooth(0.34, 0.05, P1); t = clamp(a1 + a2 * 0.75); s = t; up += t * 0.5 }
    else if (kind === 'zoning') { const q = P ? (Y + noise(X, Y, Z, P, P) * 0.35) / P : 0.5 + (x * 0.25 * ca + y * 0.42 + z * 0.25 * sa) + noise(X * 0.6, Y * 0.6, Z * 0.6) * 0.09, u = q * (P ? 6 : 6.5), i = Math.floor(u), f = u - i, m1 = T[(P ? wrap(i, 6) : i) * 37 + 5 & N], m0 = T[(P ? wrap(i - 1, 6) : i - 1) * 37 + 5 & N]; t = clamp(0.5 + mix(m0, m1, smooth(0, 0.12 + soft, f)) * 0.75); s = smooth(0.1, 0, Math.abs(f)) * (m1 > 0.35 ? 1 : 0); up += t * 0.2 }
    else if (kind === 'bands') { const q = P ? Y * 1 + noise(X, Y, Z, P, P) * 0.6 : (P ? 0 : y * 3.2 + noise(X * 0.7, Y * 0.7, Z * 0.7) * 0.7), u = q * w1(1.5), i = Math.floor(u), f = u - i, m1 = T[(P ? wrap(i, wp(1.5)) : i) * 53 + 11 & N]; t = step(0.42 * (0.7 + 0.3 * m1) - Math.abs(f - 0.5), soft * 1.3); s = smooth(0.09, 0, Math.abs(Math.abs(f - 0.5) - 0.42)) * 0.7; up += t * 0.6 }
    else if (kind === 'needles') { const u = P ? X : X * ca + Z * sa, w = P ? Y : Y, n = noise(u * 5, w * w1(0.7), Z * (P ? 1 : 3.5), P * 5, wp(0.7)), n2 = noise(u * 9 + 3, w * 1.1, Z, 0, 0); t = smooth(0.18, 0.42, n); s = smooth(0.45, 0.7, n); up += t * 0.7 + (P ? 0 : n2 * 0.2) }
    else if (kind === 'star') { const q = P ? [(x % 1 + 1) % 1 - 0.5, (y % 1 + 1) % 1 - 0.5] : [x * ca - z * sa, y], an = Math.atan2(q[1], q[0]), r = Math.hypot(...q) * 2, ray = Math.abs(((an / 6.2832 * 6 + 60) % 1) - 0.5) * 2; const beam = smooth(0.72 + r * 0.16, 1, ray) * smooth(1.25, 0.1, r); t = beam; s = beam * 0.8 + smooth(0.22, 0, r); up += beam * 0.3 }
    else if (kind === 'opal') { const n = seeds(X * w1(1.25), Y * w1(1.25), Z * 1.25, wp(1.25)), id = Math.floor((n[2] + 1) * 5.99), hot = smooth(0.02, 0.14, n[1]) * (0.55 + 0.45 * n[3]); col = fire[id % 12]; t = clamp(hot); s = hot * 0.7; which = id & 1; pearl = Math.max(pearl, 0.35 * hot); up += (n[3] * 0.2) }
    else if (kind === 'inclusions') { const n = seeds(X * w1(1.6), Y * w1(1.6), Z * 1.6, wp(1.6)), r = 0.13 + 0.14 * Math.abs(n[2]); t = step(r - n[0], soft); s = t * (n[3] > 0 ? 1 : 0.25); up += t * 0.8 }
    else if (kind === 'cells') { const n = seeds(X * w1(0.95), Y * w1(0.95), Z * 0.95, wp(0.95)), w = n[1]; s = smooth(0.13 + soft, 0.02, w); t = s; up += smooth(0, 0.35, w) * 0.9 - 0.4; v *= 0.8 + 0.3 * n[2] + 0.25 * smooth(0.1, 0.4, w) }
    else if (kind === 'flow') { const u = noise(X * w1(1.7), Y * w1(0.35), Z * 1.7, wp(1.7), wp(0.35)) + 0.35 * noise(X * 4, Y * w1(0.8), Z * 4, P * 4, wp(0.8)); t = smooth(-0.35, 0.45, u + (P ? 0 : y * 0.35)); s = smooth(0.35, 0.75, u); up += u * 0.5 }
    else if (kind === 'frostedge') { const n = noise(X * 3, Y * 3, Z * 3, P * 3, P * 3) * 0.5 + grain * 0.6; t = smooth(0.0, 0.35, n + big * 0.5); gloss = mix(gloss, 0.12, t); sf = mix(sf, 0.3, t); up += t * 0.8; s = 0; col = [0.93, 0.97, 1] }
    else if (kind === 'shards') { const n = seeds(X * w1(1), Y * w1(1), Z * 1.1, P), id = n[2]; t = id > 0.1 ? 1 : 0; s = smooth(0.1 + soft, 0.02, n[1]); up += id * 0.7 - s * 0.7; v *= 0.8 + 0.35 * Math.abs(n[3]); if (t) metal = Math.max(metal, 0.3) }
    else if (kind === 'grain') { const n = noise(X * 5, Y * 5, Z * 5, P * 5, P * 5); t = smooth(0.05, 0.5, n); s = smooth(0.62, 0.8, n); up += n * 0.4; v *= 0.85 + 0.35 * noise(X * 13, Y * 13, Z * 13, P * 13, P * 13) }
    const q = col ?? second, m = t * (0.55 + 0.45 * st.contrast), d = clamp(1.1 - v) * 0.7; for (let i = 0; i < 3; i++) { let w = mix(body[i], deep[i], d); w = mix(w, q[i], m); out[i] = w * (v > 1 ? 1 + (v - 1) * 0.8 : 1) }
    a = clamp(s * lit * 1.15); out[3] = a; out[4] = which || (kind === 'swirl' && t > 0.5) ? 1 : 0; out[5] = gloss; out[6] = metal; out[7] = pearl; out[8] = sf; out[9] = clamp(up, -1, 1); out[10] = t; return out
  }
}
const labOfHex = c => { const [r, g, b] = hex(c), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s] }

/**
 * bakeMatter(matter, { size: 512 }) -> seamless PBR maps, ready for any engine: { size, colour, normal, glow } RGBA8, { roughness, height, occlusion,
 * metal } one byte each. The same shape as team ground's bakeGround(), so its zip and its three.js helper take them.
 */
export function bakeMatter(matter, { size = 512, cells = 3, relief = 1 } = {}) {
  const look = sampler(matter, { period: cells, soft: 0.035 }), n = size * size, colour = new Uint8Array(n * 4), normal = new Uint8Array(n * 4), glow = new Uint8Array(n * 4), roughness = new Uint8Array(n), height = new Uint8Array(n), occlusion = new Uint8Array(n), metal = new Uint8Array(n), H = new Float32Array(n), o = new Float64Array(11), enc = x => Math.round(255 * (x <= 0.0031308 ? 12.92 * clamp(x) : 1.055 * clamp(x) ** (1 / 2.4) - 0.055)), g1 = hex(matter.color.glow), g2 = hex(matter.color.glow2)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const k = j * size + i; look(i / size, j / size, 0.37, o); H[k] = o[9]; const g = o[4] ? g2 : g1; for (let c = 0; c < 3; c++) { colour[k * 4 + c] = enc(o[c]); glow[k * 4 + c] = enc(g[c] * o[3]) } colour[k * 4 + 3] = glow[k * 4 + 3] = 255; roughness[k] = Math.round(255 * clamp(1 - o[5] * 0.92, 0.04, 1)); metal[k] = Math.round(255 * clamp(o[6])); height[k] = Math.round(127.5 + o[9] * 127) }
  const w = i => (i + size) % size; for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const k = j * size + i, s = relief * size / 90, dx = (H[j * size + w(i - 1)] - H[j * size + w(i + 1)]) * s, dy = (H[w(j - 1) * size + i] - H[w(j + 1) * size + i]) * s, l = Math.hypot(dx, dy, 1); normal[k * 4] = Math.round(127.5 + dx / l * 127.5); normal[k * 4 + 1] = Math.round(127.5 - dy / l * 127.5); normal[k * 4 + 2] = Math.round(127.5 + 127.5 / l); normal[k * 4 + 3] = 255; const r = Math.max(2, size >> 6); let low = 0; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) low += Math.max(0, H[w(j + b) * size + w(i + a)] - H[k]); occlusion[k] = Math.round(255 * clamp(1 - low * 0.35, 0.2, 1)) }
  return { size, colour, normal, roughness, height, occlusion, glow, metal }
}
