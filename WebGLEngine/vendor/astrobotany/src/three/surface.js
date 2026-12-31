// Fine surfaces on the graphics card: the recipes of src/surface/ as TSL nodes, for WebGPU and WebGL2 alike.
// Each recipe's height is one small repeating picture (slopes, height, light), a layer of one shared array. A plant reads it in its own
// parts' frames (dress()), so there are no UVs and no seams, and mipmaps let the detail go with distance instead of shimmering.
// src/surface/bake.js runs the same laws on numbers for exports: change both together.
import * as THREE from 'three/webgpu'
import { attribute, cross, dFdx, dFdy, dot, float, mix, modelScale, positionView, positionViewDirection, smoothstep, texture, uniform, uniformArray, vec2, vec3 } from 'three/tsl'
import { ORGANS } from '../surface/dress.js'
import { recipeOf, tileKey, tileOf } from '../surface/tile.js'

/** quality: 'full', or 'lite' for phones: no close-up layer, no depth, half the picture reads. Set it before the first plant is dressed.
 *  size: pixels a tile (512, or 256 when lite). now: true draws the pictures at once instead of a few milliseconds later. */
export const FINE = { quality: 'full', size: 0, now: false }
const PHONE = typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent ?? ''); if (PHONE) FINE.quality = 'lite'
const ROWS = 7, LOOKS = 48, LAYERS = 32, table = uniformArray(Array.from({ length: LOOKS * ROWS }, () => new THREE.Vector4()), 'vec4')
const looks = new Map(), layers = new Map(), waiting = []; let shelf = null, base = null, live = false, timer = null, settle = []

/** The shared pictures: they start blank (a smooth surface) and fill in one by one. Its room is fixed: a texture that grew under finished
 *  materials would leave some of them reading the old one. */
function shelfOf() {
  if (shelf) return shelf; const size = FINE.size ||= FINE.quality === 'lite' ? 256 : 512, data = new Uint8Array(size * size * 4 * LAYERS); for (let i = 0; i < data.length; i += 4) { data[i] = data[i + 1] = 127.5; data[i + 2] = 160 }
  shelf = new THREE.DataArrayTexture(data, size, size, LAYERS)
  Object.assign(shelf, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: FINE.quality === 'lite' ? 2 : 4, needsUpdate: true, name: 'fine surfaces' }); base = texture(shelf); shelf.onUpdate = () => { live = true }; return shelf
}
function draw() { const [r, at] = waiting.shift(), n = FINE.size; shelf.image.data.set(tileOf(r, n).data, at * n * n * 4); if (live) shelf.addLayerUpdate(at); shelf.needsUpdate = true } // once the whole is on the card, only the new layer goes
function next() { timer = null; if (waiting.length) draw(); if (waiting.length) timer = setTimeout(next, 4); else { const all = settle; settle = []; all.forEach(f => f()) } }
/** Resolves when every surface asked for so far has its picture. */
export const surfacesReady = () => waiting.length ? new Promise(f => settle.push(f)) : Promise.resolve()
function layerOf(r) {
  const key = tileKey(r); let at = layers.get(key); if (at !== undefined) return at
  at = layers.size; shelfOf(); if (at >= LAYERS) { console.warn(`More than ${LAYERS} different shapes of surface at once: reusing the first`); return 0 } layers.set(key, at); waiting.push([r, at]); if (FINE.now) draw(); else timer ??= setTimeout(next, 0); return at
}
/** The row of the table that holds a recipe: made when first asked for, shared by every plant that wears it. */
export function lookOf(r) {
  const q = recipeOf(r), key = JSON.stringify(q); let at = looks.get(key); if (at !== undefined) return at
  if (looks.size >= LOOKS) { console.warn(`More than ${LOOKS} different surfaces at once: reusing the first`); return 0 }
  at = looks.size; looks.set(key, at); const [f, times, much] = q.fine ?? ['grit', 4, 0], L = q.light, rad = Math.PI / 180, put = (row, ...v) => table.array[at * ROWS + row].set(...v)
  put(0, layerOf(q), layerOf(f), Math.max(1, Math.round(times)), much); put(1, q.relief, q.depth, q.wet, q.dust); put(2, q.low[0], q.low[1], q.low[2] * rad, q.keep); put(3, q.high[0], q.high[1], q.high[2] * rad, q.worn)
  put(4, q.rough[0], q.rough[1], q.sheen, q.clear); put(5, L.core, L.halo, L.deep, L.run); put(6, q.film, q.metal, L.tint, 0); return at
}
/** What a mesh carries for its materials: the row of each organ's surface, the strength, and the measures of its coordinates. */
export const fineFacts = (suit, dressed) => ({ suit: ORGANS.map(k => lookOf(suit[k])), strength: suit.strength, span: dressed.span, tile: dressed.tile, suitOf: suit })
/** Put dress()'s numbers on a geometry: one more vertex buffer. */
export function addFrames(g, dressed) {
  const n = dressed.lay.length / 4, o = new Int16Array(n * 8); for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) { o[i * 8 + c] = dressed.lay[i * 4 + c]; o[i * 8 + 4 + c] = dressed.lie[i * 4 + c] }
  const b = new THREE.InterleavedBuffer(o, 8); g.setAttribute('lay', new THREE.InterleavedBufferAttribute(b, 4, 0, true)); g.setAttribute('lie', new THREE.InterleavedBufferAttribute(b, 4, 4, true)); return g
}

const turn = (v, a) => { const k = vec3(0.57735), c = a.cos(), s = a.sin(); return v.mul(c).add(cross(k, v).mul(s)).add(k.mul(k.dot(v)).mul(float(1).sub(c))) }
const shiny = c => c.dot(vec3(0.3, 0.55, 0.15))
/** One picture read from three sides and joined where it stands highest, so two readings lock together instead of ghosting. */
function threeSides(at, W, layer, flat = false) {
  shelfOf(); const read = uv => base.sample(uv).depth(layer).toVar()
  const a = read(at.zy.add(vec2(0.37, 0))), b = read(at.xz.add(vec2(0, 0.61))), c = read(at.xy), raw = vec3(a.z, b.z, c.z).mul(0.5).add(W.mul(2)).sub(W.x.max(W.y).max(W.z).mul(2).sub(0.1)).max(0).mul(W.greaterThan(0.02).select(vec3(1), vec3(0))).add(W.mul(1e-3)), w = raw.div(raw.x.add(raw.y).add(raw.z)).toVar()
  const h = w.dot(vec3(a.z, b.z, c.z)), l = w.dot(vec3(a.w, b.w, c.w)); if (flat) return { h, l }
  const s = t => { const v = t.xy.mul(2).sub(1); return v.mul(v.abs()).mul(2) }, A = s(a).mul(w.x), B = s(b).mul(w.y), C = s(c).mul(w.z)
  return { h, l, slope: vec3(B.x.add(C.x), A.y.add(C.y), A.x.add(B.y)) }
}
/**
 * surfaceNodes({ at, normal, tile, look, strength, face }) -> the relief as nodes, for any material.
 * at: the place in tiles (vec3), normal: the normal in that same frame, tile: metres a tile, look: a row from lookOf(), strength 0..1.5,
 * face: the view-space normal to bend. -> { h, l (light under the skin), shade (cavity), pool (water), normal, row(k), paint(base, up), rough(own), glow(...) }
 */
export function surfaceNodes({ at, normal, tile, look, strength, face, lite = FINE.quality === 'lite' }) {
  const row = k => table.element(look.mul(ROWS).add(k).toInt()), P = Array.from({ length: ROWS }, (_, k) => row(k).toVar()), N = normal.abs().max(1e-4).pow(5), W = N.div(N.x.add(N.y).add(N.z)).toVar()
  // How a step on the screen moves over the skin, in metres and in tiles: everything below is read off these, so no tangents are stored.
  const px = dFdx(positionView).toVar(), py = dFdy(positionView).toVar(), ax = dFdx(at).toVar(), ay = dFdy(at).toVar(), r1 = cross(py, face).toVar(), r2 = cross(face, px).toVar(), det = dot(px, r1).toVar(), sharp = det.abs().max(1e-14), side = det.sign()
  const V = positionViewDirection, nv = face.dot(V).max(0.3), across = V.sub(face.mul(face.dot(V))), drift = ax.mul(across.dot(r1)).add(ay.mul(across.dot(r2))).mul(side).div(sharp).div(nv).toVar() // tiles moved for a metre of depth
  // Close to the eye hollows slide behind ridges; further off that would only blur.
  const near = float(1).sub(smoothstep(0.004, 0.02, ax.abs().add(ay.abs()).length())).toVar(), safe = drift.mul(tile).clamp(-3, 3).mul(strength.min(1))
  const seen = lite ? at : at.sub(safe.mul(float(1).sub(threeSides(at, W, P[0].x, true).h)).mul(P[1].y.mul(P[1].x)).mul(near)).toVar()
  const big = threeSides(seen, W, P[0].x), small = lite ? null : threeSides(seen.mul(P[0].z), W, P[0].y), h = big.h.toVar(), fine = lite ? float(0) : small.h.sub(0.55).mul(P[0].w)
  const pool = smoothstep(P[1].z.add(0.12), P[1].z.sub(0.06), h).mul(P[1].z.greaterThan(0).select(1, 0)).toVar()
  const slope = (lite ? big.slope.mul(P[1].x) : big.slope.mul(P[1].x).add(small.slope.mul(P[0].w))).mul(strength).mul(float(1).sub(pool.mul(0.9))), dx = slope.dot(ax).mul(tile), dy = slope.dot(ay).mul(tile)
  const bent = sharp.mul(face).sub(side.mul(dx.mul(r1).add(dy.mul(r2)))).normalize()
  // Light lies under the skin: read where the eye's ray gets to at that depth, so it slides under the relief as you move.
  const deep = lite ? big.l : threeSides(at.sub(safe.mul(P[5].z).mul(0.7)), W, P[0].x, true).l, l = deep.toVar()
  const on = strength.min(1), rise = smoothstep(0.12, 0.88, h).toVar(), shade = mix(float(1), smoothstep(-0.25, 0.6, h.add(fine.mul(0.25))), P[1].y.mul(11).min(0.85).mul(on))
  return {
    h, l, pool, shade, normal: bent, rows: P, rise, on, near,
    /** Colour from height: one ramp from the hollows to the high places, then dust, wear and water. up: how much it faces the sky. */
    paint(base, up, cloud = float(0.5)) {
      const g = shiny(base), of = p => turn(mix(vec3(g), base, p.y).max(0), p.z).max(0).mul(p.x), ramp = mix(of(P[2]), of(P[3]), rise.add(fine.mul(0.35)).saturate())
      const dust = P[1].w.mul(float(1).sub(h).pow(2)).mul(up.mul(0.6).add(0.4)), worn = smoothstep(0.74, 0.96, h).mul(P[3].w), c = mix(ramp, vec3(0.5, 0.43, 0.35).mul(g.mul(0.7).add(0.16)), dust)
      return mix(base, c.mul(cloud.sub(0.5).mul(0.7).add(1)).add(vec3(g.mul(0.5).add(0.05)).mul(worn).mul(0.45)).mul(float(1).sub(pool.mul(0.35))), on)
    },
    rough(own) { const r = mix(P[4].x, P[4].y, rise).add(smoothstep(0.74, 0.96, h).mul(P[3].w).mul(-0.16)).add(fine.mul(0.2)); return mix(own, mix(mix(r, own, P[2].w), float(0.07), pool), on).add(float(1).sub(near).mul(0.08)).clamp(0.05, 1) },
    /** Light in the skin: a bright middle and a soft spill that takes the colour of what it lights. wave 0..: the travelling pulse; where 0..1: the parts that are lit at all. */
    glow(color, base, wave, where) {
      const run = mix(float(1), wave, P[5].w), core = l.pow(5).mul(P[5].x), halo = l.mul(l).mul(P[5].y), c = mix(color, base.mul(1.6).add(color.mul(0.35)), P[6].z)
      return c.mul(core).add(vec3(1, 0.96, 0.9).mul(color.length()).mul(core.mul(core).mul(0.16))).add(c.mul(base.mul(1.7).add(0.22)).mul(halo)).mul(run).mul(where).mul(on)
    },
  }
}
/** What a plant's material needs: its attributes read, its organ's row chosen, the strength knob applied. factsOf: how the material finds a mesh's facts; world: the shared knobs. */
export function plantSurface({ factsOf, amount, roles, face }) {
  const f = q => factsOf(q)?.wears, lay = attribute('lay', 'vec4'), lie = attribute('lie', 'vec4'), of = (key, was) => uniform(was).onObjectUpdate(q => f(q)?.[key] ?? was), span = of('span', 1), tile = of('tile', 0.1), strength = of('strength', 0)
  const suit = uniform(new THREE.Vector4()).onObjectUpdate((q, self) => { const s = f(q)?.suit; if (s) self.value.fromArray(s) })
  const { leaf, flower, fruit } = roles, look = fruit.greaterThan(0.5).select(suit.w, flower.greaterThan(0.5).select(suit.z, leaf.greaterThan(0.5).select(suit.y, suit.x)))
  const at = lay.xyz.mul(span).toVar()
  return { at, normal: lie.xyz, ...surfaceNodes({ at, normal: lie.xyz.normalize(), tile: lie.w.mul(tile).mul(modelScale.x.abs().max(1e-6)), look, strength: strength.mul(amount).mul(lay.w), face }), lie: lie.xyz }
}

