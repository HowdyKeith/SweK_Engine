// Stone on the graphics card. A crystal is drawn solid, but its colour is worked out by sending the eye's ray into it: bent at the facet it
// enters by, through veils, needles, bubbles and the crystal's own younger selves, thrown back by the facets behind. No second pass, no
// picture of the scene behind it, a handful of texture reads: made for phones. Rock wears src/surface/ recipes, broken along planes.
// What each vertex knows of its crystal comes from src/gem.js. Without it (sawn, afflicted, in a field) a stone keeps the plain materials.
import * as THREE from 'three/webgpu'
import { attribute, cameraViewMatrix, cross, dFdx, dFdy, float, Fn, max, min, mix, modelScale, normalGeometry, normalViewGeometry, positionGeometry, positionView, positionViewDirection, property, reflect, refract, select, sign, smoothstep, texture, uniform, vec2, vec3, vec4 } from 'three/tsl'
import { gemBuffers, LONG, WIDE } from '../gem.js'
import { SURFACES } from '../surface/recipes.js'
import { detailTexture } from './detail.js'
import { plantMaterial, VIEWS, world } from './material.js'
import { FINE, lookOf, surfaceNodes } from './surface.js'

const factsOf = ({ object, material }) => object?.userData.plant ?? material?.userData?.plant
const fact = (key, was) => uniform(was).onObjectUpdate(f => factsOf(f)?.[key] ?? was), four = key => uniform(new THREE.Vector4()).onObjectUpdate((f, self) => { const v = factsOf(f)?.stone?.[key]; if (v) self.value.fromArray(v) })

/**
 * What is inside each kind of crystal (MATTERS in src/parts/geology-kit.js), as numbers.
 * a: [depth of colour, milk, younger selves, needles]   b: [veils and cracks, bubbles, shimmer that moves with the eye, how rough its faces are]
 */
export const INSIDES = {
  clear: [[0.55, 0.04, 0.95, 0], [0.55, 0.25, 0, 0.04]], milky: [[0.5, 0.75, 0.3, 0], [0.5, 0.1, 0.1, 0.16]], smoky: [[1.1, 0.05, 0.85, 0.15], [0.7, 0.2, 0, 0.04]], frosted: [[0.6, 0.55, 0.3, 0], [0.3, 0.15, 0, 0.55]],
  pearly: [[0.5, 0.7, 0.1, 0], [0.4, 0, 0.75, 0.22]], waxy: [[0.7, 0.72, 0, 0], [0.25, 0.1, 0.1, 0.38]], dull: [[0.8, 0.9, 0, 0], [0.2, 0, 0, 0.7]], metal: [[1, 0.9, 0, 0], [0, 0, 0.2, 0.2]], glow: [[0.5, 0.2, 0.6, 0], [0.4, 0.5, 0, 0.06]],
  zoned: [[0.7, 0.05, 1, 0], [0.45, 0.15, 0, 0.05]], banded: [[0.8, 0.3, 0.4, 0], [0.4, 0, 0.1, 0.08]], included: [[0.5, 0.04, 0.2, 1], [0.7, 0.3, 0, 0.05]], coated: [[0.8, 0.25, 0.3, 0.2], [0.6, 0, 0.1, 0.3]], opal: [[0.35, 0.45, 0, 0], [0.5, 0, 1, 0.08]], inky: [[1.5, 0.15, 0.4, 0.2], [0.4, 0.1, 0.25, 0.04]],
}
/** Which recipe each host rock wears, and how large its pattern is, as a share of the stone's height. */
export const ROCKS = { basalt: 'scoria', slate: 'bedded', iron: 'brokenstone', sand: 'bedded', lime: 'brokenstone', bone: 'brokenstone', char: 'brokenstone', marl: 'graincut', flesh: 'brokenstone', moon: 'scoria', obsidian: 'brokenstone', chalk: 'graincut', granite: 'graincut', jade: 'brokenstone', rust: 'bedded', coal: 'brokenstone', patina: 'brokenstone', salt: 'graincut', ochre: 'bedded', ash: 'scoria' }

const UPV = () => cameraViewMatrix.mul(vec4(0, 1, 0, 0)).xyz, SUNV = () => cameraViewMatrix.mul(vec4(world.sun.div(world.sun.length().max(1e-6)), 0)).xyz
/** What a crystal's inner faces throw back: a bright sky with a window in it, a dark band at the horizon, a warm floor. d: a direction in view space. */
const PANELS = [[[-0.62, 0.42, 0.66], 0.82, 0.9, 2.6], [[0.8, 0.25, 0.55], 0.86, 0.93, 1.3], [[0.1, 0.96, 0.25], 0.8, 0.94, 1.5], [[0.35, -0.55, 0.75], 0.86, 0.95, 0.75], [[-0.85, -0.2, -0.45], 0.8, 0.9, 0.9], [[0.5, 0.3, -0.8], 0.82, 0.92, 1.1]].map(([d, a, b, k]) => { const l = Math.hypot(...d); return [d.map(x => x / l), a, b, k] })
const roomNode = (d, up, sun) => { const h = d.dot(up); let v = mix(float(0.2), float(0.05), smoothstep(-0.9, -0.05, h)).add(smoothstep(-0.05, 0.8, h).mul(0.38)); for (const [p, a, b, k] of PANELS) v = v.add(smoothstep(a, b, d.dot(vec3(...p))).mul(k)); return v.add(smoothstep(0.9, 0.97, d.dot(sun)).mul(2)) }

/** The crystals: opaque, one draw. */
export function gemMaterial(growing = false) {
  const m = plantMaterial('solid', growing), lite = FINE.quality === 'lite', map = detailTexture()
  for (const k of ['thicknessColorNode', 'thicknessDistortionNode', 'thicknessAmbientNode', 'thicknessAttenuationNode', 'thicknessPowerNode', 'thicknessScaleNode']) m[k] = null
  m.side = THREE.FrontSide
  const A = attribute('gem', 'vec4'), B = attribute('gem2', 'vec4'), ink = attribute('ink', 'vec4').clamp(0, 1), glow = attribute('glow', 'vec4'), skin = attribute('skin', 'vec4'), tip = uniform(new THREE.Vector3(1, 1, 1)).onObjectUpdate((f, self) => { const v = factsOf(f)?.stone?.tip; if (v) self.value.fromArray(v) }), IN = four('inA'), IB = four('inB')
  // The colour is asked for first; what it finds on the way is kept for the normal, the gloss and the light.
  const kN = property('vec3', 'gemNormal'), kL = property('vec3', 'gemLight'), kR = property('float', 'gemRough')
  m.colorNode = Fn(() => {
    const P = A.xyz.mul(LONG).toVar(), rim = A.w.clamp(0, 1).toVar(), code = B.w.abs().sub(0.25), six = code.greaterThan(0.45), own = code.sub(six.select(0.5, 0)).div(0.24).toVar(), both = B.w.lessThan(0), hx = B.x.mul(WIDE), hz = B.y.mul(WIDE), top = B.z.mul(LONG).toVar()
    // The crystal's own space from how it lies on the screen: one step along the facet here is one step along it there.
    const X1 = dFdx(positionView).toVar(), X2 = dFdy(positionView).toVar(), P1 = dFdx(P).toVar(), P2 = dFdy(P).toVar(), g = cross(X1, X2).toVar(), s = sign(g.dot(positionViewDirection)), N = g.div(g.length().max(1e-20)).mul(s).toVar(), q = cross(P1, P2), n = q.div(q.length().max(1e-20)).mul(s).toVar()
    const T = X1.div(X1.length().max(1e-20)).toVar(), S = cross(N, T).toVar(), t = P1.div(P1.length().max(1e-20)).toVar(), b = cross(n, t).toVar(), into = v => t.mul(v.dot(T)).add(b.mul(v.dot(S))).add(n.mul(v.dot(N))), out = v => T.mul(v.dot(t)).add(S.mul(v.dot(b))).add(N.mul(v.dot(n)))
    const px = P1.length().max(P2.length()), V = positionViewDirection, up = UPV().toVar(), sun = SUNV().toVar()

    // ---- The face itself: ruled across on a prism's sides, stepped towards the point on its ends, with a few pits.
    const wall = smoothstep(0.75, 0.35, n.y.abs()), face = vec2(P.dot(cross(n, vec3(0, 1, 0)).add(vec3(1e-5, 0, 0)).normalize()), P.y).toVar(), id = n.dot(vec3(7.1, 3.3, 5.7)).add(own.mul(9)).toVar()
    const rows = texture(map, vec2(id.mul(0.37), P.y.mul(0.11).add(own))).x, wave = f => P.y.mul(f).add(rows.mul(f).mul(0.9)).add(id), ruled = f => { const fine = smoothstep(0.55, 0.16, px.mul(f)), c = wave(f).mul(6.283); return c.cos().mul(fine) }
    const calm = smoothstep(0.32, 0.62, rows), side = ruled(3.1).mul(0.4).add(ruled(7.7).mul(0.45)).add(ruled(17).mul(0.3)).mul(calm.mul(0.75).add(0.25)).mul(wall)
    const ring = P.xz.length().mul(5).add(P.y.mul(1.7)).add(rows.mul(2)), steps = smoothstep(0.42, 0.5, ring.fract()).sub(0.5).mul(smoothstep(0.35, 0.1, px.mul(6))).mul(wall.oneMinus())
    const spot = texture(map, face.mul(0.42).add(id)), pit = smoothstep(0.8, 0.95, spot.w).mul(0.35), matt = smoothstep(0.65, 0.2, IB.w), tilt = side.mul(0.085).mul(matt.mul(0.8).add(0.2)).toVar(), wob = spot.x.sub(0.5).mul(0.1)
    const nl = n.add(vec3(0, 1, 0).mul(tilt)).add(t.mul(wob.mul(matt).add(steps.mul(0.1)))).add(b.mul(spot.y.sub(0.5).mul(0.06).mul(matt).add(pit.mul(0.25)))).normalize().toVar()
    // The rim of a facet is ground round: it leans towards the next facet, and catches the light as a line. Thinner than a pixel it would only sparkle, so there it stays flat.
    const e1 = dFdx(A.w).toVar(), e2 = dFdy(A.w).toVar(), lean = T.mul(e1.div(X1.length().max(1e-20))).add(S.mul(e2.sub(e1.mul(X2.dot(T).div(X1.length().max(1e-20)))).div(X2.dot(S).abs().max(1e-20)).mul(sign(X2.dot(S))))).toVar(), edge = smoothstep(0.25, 1, rim).mul(smoothstep(0.9, 0.35, e1.abs().add(e2.abs()))).toVar()
    const nv = out(nl).add(lean.div(lean.length().max(1e-6)).mul(edge).mul(0.55)).normalize().toVar()

    // ---- Into it.
    const Vl = into(V).toVar(), D0 = refract(Vl.negate(), nl, float(1 / 1.52)).toVar(), D = D0.div(D0.length().max(1e-6)).toVar(), O = P.sub(n.mul(0.004)).toVar()
    const d2 = select(six, vec3(0.5, 0, 0.866), vec3(0, 0, 1)), d3 = select(six, vec3(-0.5, 0, 0.866), vec3(0.7071, 0, 0.7071)), h2 = select(six, hx, hz), h3 = select(six, hx, hx.add(hz).mul(0.72)), mid = select(both, float(0), top.mul(0.5)), hy = select(both, top, top.mul(0.5))
    const slab = (o, v, dir, h, c = float(0)) => { const a = o.dot(dir).sub(c), w = v.dot(dir), k = select(w.lessThan(0), float(-1), float(1)); return h.sub(a.mul(k)).max(0).div(w.abs().max(1e-4)) }
    /** Where a ray leaves the crystal: [how far, the facet's normal, which facet]. */
    const leave = (o, v) => { const a = slab(o, v, vec3(1, 0, 0), hx).toVar(), c = slab(o, v, d2, h2).toVar(), d = slab(o, v, d3, h3).toVar(), y = slab(o, v, vec3(0, 1, 0), hy, mid).toVar(), far = min(min(a, c), min(d, y)).toVar(), dir = select(far.equal(a), vec3(1, 0, 0), select(far.equal(c), d2, select(far.equal(d), d3, vec3(0, 1, 0)))).toVar(), k = select(v.dot(dir).lessThan(0), float(-1), float(1)); return [far, dir.mul(k).toVar(), dir.x.mul(3.1).add(dir.z.mul(5.3)).add(dir.y.mul(7.7)).mul(k).add(own.mul(3)).fract()] }
    const [L1, N1, f1] = leave(O, D), O2 = O.add(D.mul(L1)).toVar(), D2 = reflect(D, N1).toVar(), [L2, N2, f2] = leave(O2.sub(N1.mul(0.004)), D2), D3 = reflect(D2, N2).toVar()
    // Light comes back out by the facets behind: each shows another piece of the room, and colours part a little at the edges.
    const split = edge.mul(0.05).add(0.035), room = (d, k) => { const w = out(d).toVar(), a = roomNode(w, up, sun); return vec3(roomNode(w.add(T.mul(k)), up, sun), a, roomNode(w.sub(T.mul(k)), up, sun)) }
    const back1 = room(D2, split).mul(f1.mul(0.75).add(0.55)), back2 = room(D3, split.mul(1.6)).mul(f2.mul(0.8).add(0.5)), through = room(D, split.mul(0.5)).mul(0.55), kiss = smoothstep(0.35, 0.75, D.dot(N1))
    const TIP = tip, wash = rim.mul(rim).mul(0.42), base = ink.xyz.mul(ink.xyz).sub(TIP.mul(wash)).div(wash.oneMinus()).max(ink.xyz.mul(ink.xyz).mul(0.4)).toVar(), light = max(base.x, max(base.y, base.z)).max(0.02), hue = base.div(light).toVar(), wide = min(hx, hz).max(0.15), deep = L1.div(wide).min(5).toVar(), depth = IN.x.mul(float(1.25).sub(light.sqrt().mul(0.75)))
    const pass = d => hue.max(0.012).pow(vec3(d.mul(depth).add(0.35))).mul(d.mul(depth).mul(-0.16).exp())
    let c = pass(deep).mul(back1.mul(0.62).add(through.mul(kiss).mul(0.55))).add(pass(deep.add(L2.div(wide).min(5).mul(0.7))).mul(back2).mul(0.42)).toVar()

    // ---- What it grew round. Each is a sheet at some depth, read where the ray meets it, so it slides behind the face.
    const at = k => O.add(D.mul(L1.mul(k))), sheet = (p, f) => texture(map, vec2(p.x.add(p.z.mul(0.63)).mul(f), p.y.sub(p.z.mul(0.37)).mul(f)).add(own.mul(7))), flat = hue.mul(0.75).add(0.25).toVar()
    // Its younger selves: the same crystal, smaller, sides and point, met from outside. Each face takes its own share of light, its edges the most.
    const younger = k => {
      const tN = float(-1e3).toVar(), t2 = float(-1e3).toVar(), tF = float(1e3).toVar(), shade = float(0).toVar(), tip = top.mul(k), meet = (den, num, look) => { const a = select(den.abs().lessThan(1e-4), float(1e-4), den).toVar(), t = num.div(a).toVar(), enters = a.lessThan(0), first = enters.and(t.greaterThan(tN)); t2.assign(select(enters, max(min(t, tN), t2), t2)); shade.assign(select(first, look, shade)); tN.assign(select(first, t, tN)); tF.assign(select(enters, tF, min(tF, t))) }
      ;[[vec3(1, 0, 0), hx], [d2, h2], [d3, h3]].forEach(([dir, h], n) => { const w = D.dot(dir).toVar(), o = O.dot(dir).toVar(); for (const e of [1, -1]) { meet(w.mul(e), h.mul(k).sub(o.mul(e)), float(0.1 + 0.07 * ((n * 2 + (e > 0 ? 0 : 1)) * 0.618 % 1))); meet(w.mul(e * 0.786).add(D.y.mul(0.618)), tip.sub(O.y).mul(0.618).sub(o.mul(e * 0.786)), float(0.34 + 0.4 * ((n * 2 + (e > 0 ? 1 : 0)) * 0.618 % 1))) } })
      return select(tN.greaterThan(0).and(tN.lessThan(L1)).and(tN.lessThan(tF)), shade.add(smoothstep(0.09, 0, tN.sub(t2).div(wide)).mul(0.42)), float(0))
    }
    const ghosts = (lite ? younger(0.66) : younger(0.8).mul(0.75).add(younger(0.56))).mul(IN.z).toVar(); c.assign(mix(c, mix(flat, vec3(1), 0.35).mul(0.95), ghosts.min(0.85)))
    // Veils: healed cracks like smoke, each lying in a plane of its own.
    const vn = vec3(own.mul(6.283).cos(), own.mul(17).sin().mul(0.9), own.mul(6.283).sin()).normalize(), vt = O.dot(vn).sub(own.sub(0.5).mul(0.5).mul(wide)).negate().sub(vn.y.mul(top).mul(-0.42)).div(select(D.dot(vn).abs().lessThan(0.02), float(0.02), D.dot(vn))), vp = O.add(D.mul(vt)).toVar(), veilT = sheet(vp, 0.34).toVar(), veil = select(vt.greaterThan(0).and(vt.lessThan(L1)), smoothstep(0.5, 0.78, veilT.x).mul(veilT.z.mul(0.6).add(0.5)), float(0)).mul(IB.x).toVar()
    c.addAssign(mix(flat, vec3(1), 0.45).mul(veil).mul(0.42))
    const s1 = sheet(at(0.3), 0.21).toVar(), s2 = sheet(at(0.68), 0.27).toVar(), cloud = smoothstep(0.42, 0.72, s1.x).mul(0.6).add(smoothstep(0.45, 0.75, s2.x).mul(0.6)).toVar()
    // Bubbles and grains that flash.
    const seeds = smoothstep(0.84, 0.98, s1.w).mul(0.4).add(smoothstep(0.86, 0.99, s2.w).mul(0.7)).mul(IB.y); c.addAssign(vec3(0.9).mul(seeds))
    if (!lite) { // needles: long, straight, crossing at one angle
      const n1 = at(0.22), n2 = at(0.55), hair = (p, k) => { const u = vec2(p.x.add(p.z.mul(0.6)).add(p.y.mul(k)).mul(1.7), p.y.mul(0.09).add(own.mul(5))), v = texture(map, u).z; return smoothstep(0.86, 0.98, v) }
      const needles = hair(n1, 0.32).add(hair(n2, -0.4).mul(0.8)).min(1).mul(IN.w).toVar(); c.assign(mix(c, mix(vec3(0.95, 0.68, 0.25), vec3(0.09, 0.05, 0.04), f1.greaterThan(0.6).select(1, 0)).mul(0.8), needles.mul(0.85)))
    }
    // Milk: light scattered on its way, more the deeper, thin at the edges. The vertex says how clear this part is.
    const milk = float(1).sub(skin.x.mul(1.05).min(1)).mul(0.45).add(IN.y.mul(deep.mul(-0.9).exp().oneMinus().mul(0.75).add(0.25))).add(cloud.mul(IN.y.mul(0.5).add(0.1))).saturate().toVar(); c.assign(mix(c, base.mul(cloud.mul(0.35).add(0.82)).add(flat.mul(0.05)), milk))
    // Matt ones have no window into them, but light still gets a little way in: thin places and edges glow in their own colour, the middle
    // is deep, zones follow the outline as the crystal grew, and the skin glitters like sugar.
    const dull = matt.oneMinus(), out2 = max(P.x.abs().div(hx), P.z.abs().div(hz)).clamp(0, 1), zone = P.y.sub(out2.mul(wide).mul(1.1)).mul(1.15).add(own.mul(6)), zones = smoothstep(0.55, 0.75, zone.mul(0.31).fract()).mul(smoothstep(1, 0.92, zone.mul(0.31).fract())), thin = deep.mul(-0.75).exp(), skinny = V.dot(N).abs().oneMinus().pow(2.5), warm = base.mul(thin.mul(1.25).add(0.62)).add(hue.mul(light.sqrt()).mul(skinny.mul(0.42).add(thin.mul(0.16)))).mul(zones.mul(0.3).add(0.94))
    const sugar = texture(map, face.mul(1.9).add(V.xy.mul(0.22)).add(id)).w.toVar(); c.assign(mix(c, mix(warm, c, 0.18), dull.mul(0.9))); c.addAssign(mix(hue, vec3(1), 0.6).mul(smoothstep(0.78, 0.97, sugar)).mul(dull).mul(0.6))
    // Shimmer: sheets a wave apart, their colour from the angle.
    const play = out(D).dot(V).add(s1.x.mul(0.6)).add(own).add(s2.x.mul(0.5)), rainbow = vec3(play.mul(9).cos(), play.mul(9).add(2.1).cos(), play.mul(9).add(4.2).cos()).mul(0.5).add(0.5); c.assign(mix(c, rainbow.mul(rainbow).mul(0.95).add(base.mul(0.3)), IB.z.mul(smoothstep(0.36, 0.66, s1.y.mul(0.5).add(s2.x.mul(0.6)))).mul(0.6)))
    c.addAssign(flat.mul(0.55).add(0.4).mul(smoothstep(0.55, 1, rim).pow(2)).mul(smoothstep(0.9, 0.35, e1.abs().add(e2.abs())).mul(0.6).add(0.4)).mul(spot.x.mul(0.5).add(0.2))); c.mulAssign(steps.mul(0.12).add(1)).mulAssign(side.mul(0.07).mul(matt).add(1)).mulAssign(pit.mul(-0.35).add(1))
    // Its own light sits in the middle of it, seen past the facets.
    const core = D.xz.length().max(1e-3), miss = O.x.mul(D.z).sub(O.z.mul(D.x)).abs().div(core).div(wide), heart = miss.mul(miss).mul(-3.2).exp().mul(1.5).add(0.25), lamp = glow.xyz.mul(glow.xyz).mul(glow.w).mul(heart).mul(cloud.mul(0.6).add(0.7)).add(glow.xyz.mul(glow.xyz).mul(ghosts).mul(glow.w).mul(0.9))
    c.assign(c.min(1.5)); const fine = smoothstep(0.35, 1.1, e1.abs().add(e2.abs())).mul(smoothstep(0.02, 0.3, rim)).toVar(); c.mulAssign(fine.mul(-0.6).add(1)); kN.assign(mix(nv, N, fine).normalize()); kL.assign(lamp); kR.assign(IB.w.add(fine.mul(0.5)).add(spot.x.sub(0.5).mul(0.05)).add(pit.mul(0.15)).add(milk.mul(0.06)).clamp(0.03, 1))
    const clay = float(1).sub(world.view.sub(VIEWS.Clay).abs().min(1)), dark = world.view.greaterThan(VIEWS.Clay + 0.5); return vec4(mix(select(dark, vec3(0), c), vec3(0.42), clay), 1)
  })()
  m.normalNode = kN; m.roughnessNode = kR; m.metalnessNode = float(0); m.aoNode = ink.w; m.ior = 1.55
  m.emissiveNode = kL.mul(world.glow).mul(world.light).mul(select(world.view.sub(VIEWS.Clay).abs().lessThan(0.5), float(0), float(1)))
  m.name = 'gem'; return m
}

const smooth = (a, b, x) => smoothstep(a, b, x)
/** Everything of a stone that is not a crystal: broken rock, polished agate, bare metal. How each point is painted says which it is. */
export function rockMaterial(growing = false) {
  const m = plantMaterial('solid', growing), lite = FINE.quality === 'lite', map = detailTexture()
  const ink = attribute('ink', 'vec4'), skin = attribute('skin', 'vec4'), height = fact('height', 1), kind = four('rock') // [row of the look, tiles in its height, how grown over, own number]
const kN = property('vec3', 'rockNormal'), kR = property('float', 'rockRough'), kM = property('float', 'rockMetal'), kA = property('float', 'rockShade'), kL = property('vec3', 'rockLight')
  m.colorNode = Fn(() => {
  const metal = smooth(0.12, 0.3, skin.z), polish = smooth(0.1, 0.3, skin.x).max(smooth(0.72, 0.95, skin.y).mul(0.75)), rough = float(1).sub(metal).mul(polish.oneMinus()).toVar(), at = positionGeometry.div(height).mul(kind.y).toVar(), nG = normalGeometry.normalize()
  const S = surfaceNodes({ at, normal: nG, tile: height.div(kind.y).mul(modelScale.x.abs().max(1e-6)), look: kind.x, strength: rough.mul(0.98).add(0.02).mul(world.fine), face: normalViewGeometry, lite })
  const q = positionGeometry.div(height), W0 = nG.abs().pow(5), W = W0.div(W0.x.add(W0.y).add(W0.z)), tri = k => texture(map, q.zy.mul(k)).mul(W.x).add(texture(map, q.xz.mul(k)).mul(W.y)).add(texture(map, q.xy.mul(k)).mul(W.z)), d = tri(2.3).toVar(), base = ink.xyz.mul(ink.xyz).toVar(), up = nG.y, V = positionViewDirection
  // Rock: every grain its own shade, pale where it broke last, dark in the cracks, now and then a vein; dust and lichen settle on what faces up.
  const g = S.l, vein = smooth(0.86, 0.97, g), grain = g.min(0.82).div(0.82), lum = base.dot(vec3(0.3, 0.55, 0.15)), crest = smooth(0.55, 0.95, S.h), deep = smooth(0.42, 0.08, S.h)
  let rock = base.mul(grain.mul(0.95).add(0.5)).mul(d.x.sub(0.5).mul(0.7).add(1)); rock = mix(rock, vec3(lum.mul(1.4).add(0.1)).mul(vec3(1.02, 1, 0.96)), vein.mul(0.75)); rock = rock.mul(crest.mul(0.4).add(1)).mul(deep.mul(-0.6).add(1))
  const settle = smooth(0.35, 0.85, up.add(d.x.sub(0.5).mul(0.9))), dust = settle.mul(smooth(0.6, 0.25, S.h).mul(0.6).add(0.12)), lichen = smooth(0.62, 0.7, d.x.add(d.y.sub(0.5).mul(0.35))).mul(smooth(0.0, 0.6, up)).mul(kind.z)
  rock = mix(rock, vec3(0.42, 0.37, 0.3).mul(lum.mul(0.8).add(0.35)), dust.mul(0.5)); rock = mix(rock, mix(vec3(0.34, 0.36, 0.2), vec3(0.62, 0.42, 0.12), smooth(0.4, 0.6, d.z)).mul(d.y.mul(0.5).add(0.5)), lichen.mul(0.75))
  // Metal: films of tarnish that run and pool, thickest in the hollows, and the bare metal where hands and wind have been.
  const facing = normalViewGeometry.dot(V).saturate(), film = d.x.mul(1.1).add(facing.mul(0.8)).add(q.y.mul(0.9)).add(kind.w.mul(3)), hue = vec3(film.mul(6.283).cos(), film.mul(6.283).add(2.2).cos(), film.mul(6.283).add(4.3).cos()).mul(0.5).add(0.5), tarnish = smooth(0.42, 0.8, d.x.add(ink.w.oneMinus().mul(0.4))).mul(0.5)
  const lum2 = base.dot(vec3(0.3, 0.55, 0.15)), pure = base.mul(float(0.42).div(lum2.max(0.05)).clamp(1, 2.2)), ore = mix(pure, pure.mul(0.35).add(hue.mul(lum2.mul(0.5).add(0.12))), tarnish), shell = base.mul(d.x.sub(0.5).mul(0.16).add(1))
  const color = mix(mix(shell, rock, rough), ore, metal).max(0).toVar(), clay = float(1).sub(world.view.sub(VIEWS.Clay).abs().min(1)), dark = world.view.greaterThan(VIEWS.Clay + 0.5)
  kN.assign(mix(normalViewGeometry, S.normal, rough).normalize()); kA.assign(ink.w.mul(mix(float(1), deep.mul(-0.55).add(1), rough)))
  kR.assign(mix(mix(mix(float(0.75), float(0.1), skin.y), S.rough(float(0.85)).sub(vein.mul(0.25)).sub(smooth(0.7, 0.8, grain).mul(0.12)), rough), mix(float(0.16), float(0.42), tarnish.mul(1.3).add(d.z.sub(0.5).mul(0.3)).saturate()), metal).clamp(0.05, 1))
  // Metal is nothing but what it mirrors, and most scenes give it little: it gets the same bright room as the crystals.
  kL.assign(color.mul(roomNode(reflect(V.negate(), normalViewGeometry), UPV(), SUNV())).mul(metal).mul(tarnish.mul(-0.6).add(1)).mul(ink.w).mul(0.3).mul(dark.select(float(0), clay.oneMinus())))
  kM.assign(metal.mul(tarnish.mul(-0.35).add(1)).mul(smooth(0.4, 0.75, skin.z).mul(0.6).add(0.35))) // a film of colour on metal scatters light, bare metal only mirrors it
  return vec4(mix(select(dark, vec3(0), color), vec3(0.42), clay), 1)
  })()
  m.normalNode = kN; m.roughnessNode = kR; m.metalnessNode = kM; m.aoNode = kA; { const own = m.emissiveNode; m.emissiveNode = own ? own.add(kL.mul(world.light)) : kL.mul(world.light) }
  for (const k of ['thicknessColorNode', 'thicknessDistortionNode', 'thicknessAmbientNode', 'thicknessAttenuationNode', 'thicknessPowerNode', 'thicknessScaleNode']) m[k] = null
  m.name = 'rock'; return m
}
const sets = []
/** The materials of a stone: rock, thin, glass as ever, and its crystals under the name `gem`. */
export const stoneMaterials = (growing = false) => sets[+growing] ??= (() => { const l = ['solid', 'thin', 'glass'].map((k, i) => i ? plantMaterial(k, growing) : rockMaterial(growing)); l.gem = gemMaterial(growing); return l })()

/** Dress a mesh made of d as stone, if it is one: one more buffer, the crystals in a group of their own. */
export function wearStone(m, d) {
  const b = gemBuffers(d); if (!b) return false; const g = m.geometry, buf = new THREE.InterleavedBuffer(b.data, 8)
  g.setAttribute('gem', new THREE.InterleavedBufferAttribute(buf, 4, 0, true)); g.setAttribute('gem2', new THREE.InterleavedBufferAttribute(buf, 4, 4, true)); g.setIndex(new THREE.BufferAttribute(b.index, 1)); g.clearGroups(); for (const [from, count, name] of b.groups) g.addGroup(from, count, name)
  const [inA, inB] = INSIDES[d.matter] ?? INSIDES.clear, own = (d.body?.s ?? 0) * 0.618 % 1; m.userData.plant.stone = { tip: d.tip ?? [1, 1, 1], inA, inB, rock: [lookOf(SURFACES[ROCKS[d.rock]] ?? SURFACES.brokenstone), 3.4, own > 0.55 ? 0.9 : 0.15, own] }; m.material = stoneMaterials(); return true
}
