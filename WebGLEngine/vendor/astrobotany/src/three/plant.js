import * as THREE from 'three/webgpu'
import { grow } from '../grow.js'
import { rootless, TEMPERAMENT } from '../motion.js'
import { fineMaterials, plantMaterials } from './material.js'
import { addFrames, fineFacts } from './surface.js'
import { stoneMaterials, wearStone } from './gem.js'
import { suitOf } from '../surface/choose.js'
import { dress as frames } from '../surface/dress.js'
import { attachLenses } from './lens.js'
import { fourthAttributes, fourthFacts } from './fourth.js'
import { fourthIn, fourthOf, lift4 } from '../dim/warp.js'
import { dress, runFeatures, stilled, wire } from '../features.js'

/** Mesh data from grow() (or a worker) -> BufferGeometry with up to three groups: solid, thin, glass. */
export function toGeometry(d) {
  // WebGPU gives a mesh eight vertex buffers and an instanced field takes one, so fields of one type share a buffer:
  // colour, glow and skin in one; pivot, ride, rise and the fourth dimension in another.
  const g = new THREE.BufferGeometry(), n = d.count, a = (name, array, size, norm) => g.setAttribute(name, new THREE.BufferAttribute(array, size, norm))
  const pack = (Type, names, lists) => { const o = new Type(n * 4 * lists.length), w = lists.length * 4; for (let i = 0; i < n; i++) for (let k = 0; k < lists.length; k++) for (let c = 0; c < 4; c++) o[i * w + k * 4 + c] = lists[k][i * 4 + c]; const b = new THREE.InterleavedBuffer(o, w); names.forEach((name, k) => g.setAttribute(name, new THREE.InterleavedBufferAttribute(b, 4, k * 4, true))) }
  a('position', d.position, 3); a('normal', d.normal, 3); a('bind', d.bind, 4, true)
  pack(Uint8Array, ['ink', 'glow', 'skin'], [d.ink, d.glow, d.skin])
  pack(Int16Array, ['root', 'ride', 'rise', 'hyper'], [d.root, d.ride ?? new Int16Array(n * 4), d.rise ?? new Int16Array(n * 4), d.hyper ?? new Int16Array(n * 4)])
  g.setIndex(new THREE.BufferAttribute(d.index, 1))
  if (d.solidCount) g.addGroup(0, d.solidCount, 0)
  if (d.thinCount) g.addGroup(d.solidCount, d.thinCount, 1)
  if (d.glassCount) g.addGroup(d.solidCount + d.thinCount, d.glassCount, 2)
  // A part turning through four dimensions can swell past its resting box: allow for it.
  const c = [0, 1, 2].map(i => (d.min[i] + d.max[i]) / 2), r = Math.hypot(...[0, 1, 2].map(i => d.max[i] - d.min[i])) / 2 * (d.eye ? 1.5 : 1)
  const four = fourthIn(d); if (four) fourthAttributes(g, d, four)
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...c), r * 1.15); g.boundingBox = new THREE.Box3(new THREE.Vector3(...d.min), new THREE.Vector3(...d.max))
  if (four) g.boundingSphere.set(new THREE.Vector3(0, d.height * 0.5, 0), roomOf(d))
  return g
}
// Turned through w, a point is as far from the foot as in 4D: its distance and its w together, times how much nearer things swell.
const roomOf = d => { const f = fourthFacts(d); return Math.hypot(d.box, d.height / 2, f.far) * (f.o.eye > 0 ? Math.min(3.4, f.o.eye / Math.max(0.3 * f.o.eye, f.o.eye - 1.3)) : 1) }
/** What the plant materials read from mesh.userData.plant, from mesh data. */
export const facts = d => ({ genome: d.genome, height: d.height, reach: d.reach, water: d.water ? 1 : 0, triangles: d.triangles, box: d.box, eye: d.eye || 1, age: 1, vein: d.vein, lamp: d.lamp, centre: d.body.c, radius: d.body.r, own: d.body.s, lo: d.min, hi: d.max, ...(fourthIn(d) && { fourth: fourthFacts(d) }), ...(d.body.magic && { magic: d.body.magic }), ...Object.fromEntries([...TEMPERAMENT, 'veins'].map(k => [k, d.genome.genes[k]])) })

// The mesh data each plant or field was made of, for colliders and tools. Weak: it goes with the mesh.
const source = new WeakMap()
export const dataOf = mesh => source.get(mesh) ?? null

/** Put a fine surface on a mesh made of d, if its genome or the caller asks for one (src/surface/). wish null or 0 leaves it bare. */
function wear(m, d, wish = d.genome.surface) {
  const suit = suitOf(d.genome, wish); if (!suit || !d.rise || m.userData.plant.fourth) return m // one turning in four dimensions keeps those materials
  const g = m.geometry, how = frames(d, suit); addFrames(g, how); m.userData.plant.wears = fineFacts(suit, how); m.material = fineMaterials(); wardrobe.set(g, { of: growing => fineMaterials(growing) }); return m
}
/** What a feature that is off stills in a plant that is drawn: the mesh and its genome stay as they are. */
const calm = (m, features) => { for (const k of stilled(features)) m.userData.plant[k] = 0 }
/** createPlant({ seed: 7 }) -> Mesh. Also takes finished mesh data. It moves by itself: nothing to update.
 *  options.features: the switchboard, { effects: true, glow: false } (src/features.js). What a switch adds is in userData, by its name.
 *  options.surface: a fine surface, true or see suitOf(); left out, what its genome asks for. */
export function createPlant(genome, options) {
  const features = options?.features, d = dress(genome.position ? genome : grow(genome, options), features), m = new THREE.Mesh(toGeometry(d), plantMaterials(false, fourthIn(d)?.view))
  m.castShadow = m.receiveShadow = true; m.userData.plant = facts(d); m.name = d.genome.name.common
  if (rootless(m.userData.plant)) m.frustumCulled = false // it wanders in the shader, out of any box we could give it
  if (d.lenses?.length) attachLenses(m, d.lenses)
  source.set(m, d); if (features) { calm(m, features); runFeatures(m, d, features) }
  if (options?.gems !== false && features?.gems !== false && !suitOf(d.genome, options?.surface ?? d.genome.surface) && !m.userData.plant.fourth && wearStone(m, d)) { wardrobe.set(m.geometry, { of: growing => stoneMaterials(growing) }); return m }
  return wear(m, d, options?.surface)
}
/** 0 a sprout, 1 grown. Cheap enough to change every frame. */
export function setAge(mesh, age) { mesh.userData.plant.age = age; if (!mesh.userData.play && !mesh.userData.ail) mesh.material = wardrobe.get(mesh.geometry)?.of(age < 1) ?? plantMaterials(age < 1, mesh.userData.plant.fourth?.o.view) } // one in play, or afflicted, keeps the materials of its layer
/**
 * setFourth(mesh, { turn, slice, speed, ... }) moves a live plant in the fourth dimension; null puts it back as it grew. turn, slice, speed,
 * hold, plane, tint, thick and eye are as cheap as setting a number; amount and bend lean the plant anew (tens of milliseconds).
 */
export function setFourth(mesh, change) {
  const d = source.get(mesh), facts = mesh.userData.plant; if (!d || mesh.userData.play || mesh.userData.ail || wardrobe.get(mesh.geometry)) return false
  if (!change) { delete facts.fourth; mesh.material = wardrobe.get(mesh.geometry)?.of(facts.age < 1) ?? plantMaterials(facts.age < 1); return true }
  const now = facts.fourth?.o, o = fourthOf({ ...now, ...(change === true ? {} : change), ...(change.slice != null && !change.view ? { view: 'slice' } : {}) }, d.body?.fourth); if (!o) return setFourth(mesh, null)
  if (!mesh.geometry.attributes.limb4 || (!o.own && now && (now.amount !== o.amount || now.bend !== o.bend)) || !now) {
    const e = { ...d, genome: { ...d.genome, fourth: o } }; fourthAttributes(mesh.geometry, d, o); facts.fourth = { o, ...(({ L, far, wide }) => ({ L, far, wide }))(lift4(d, o)) }; mesh.geometry.boundingSphere.set(new THREE.Vector3(0, d.height * 0.5, 0), roomOf(e))
  } else facts.fourth.o = o
  const want = plantMaterials(facts.age < 1, o.view); if (mesh.material !== want) mesh.material = want
  return true
}
wire('fourth', (plant, value) => { setFourth(plant, value) })
/** Plants with materials of their own (card plants), by their geometry, which clones and copies share. */
export const wardrobe = new WeakMap()
/** Many of one species in one draw call. matrices: array of THREE.Matrix4. */
export function createField(genome, matrices, options = { detail: 0.2 }) {
  const features = options?.features, d = dress(genome.position ? genome : grow(genome, options), features), m = new THREE.InstancedMesh(toGeometry(d), plantMaterials(false, fourthIn(d)?.view), matrices.length)
  matrices.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = m.receiveShadow = true; m.userData.plant = facts(d); m.computeBoundingSphere()
  if (d.lenses?.length && matrices.length) attachLenses(m, d.lenses, matrices)
  source.set(m, d); if (features) { calm(m, features); runFeatures(m, d, features) }
  return wear(m, d, options?.surface)
}
