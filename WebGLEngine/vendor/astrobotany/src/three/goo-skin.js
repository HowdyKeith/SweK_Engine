// Soft matter on the graphics card: the laws of src/parts/goo-light.js and of dripping and wobbling in src/motion.js, in TSL. Change
// both together. Nothing here is an attribute or a new output of the vertex stage: four numbers-of-four per plant say what it wears, and
// a plant that wears nothing takes the short side of one branch.
import * as THREE from 'three/webgpu'
import { abs, cameraViewMatrix, cos, float, Fn, frontFacing, If, mix, normalViewGeometry, pow, reflect, sin, texture, uniform, vec3, vec4 } from 'three/tsl'
import { dripping, letGo, wobbly } from '../motion.js'

const four = read => uniform(new THREE.Vector4()).onObjectUpdate(({ object, material }, self) => { read((object?.userData.plant ?? material?.userData?.plant)?.genome?.genes, self.value) })
/** What the plant being drawn wears. a: goo jelly furry slime. b: wax froth silk mercury. c: gauze honey any wet (how far wet matter smooths the fine bumps out of the skin). d: wobble, drip length, one over its period, drips or not. */
export const worn = () => ({
  a: four((g, v) => v.set(g?.goo ?? 0, g?.jelly ?? 0, g?.furry ?? 0, g?.slime ?? 0)), b: four((g, v) => v.set(g?.wax ?? 0, g?.froth ?? 0, g?.silk ?? 0, g?.mercury ?? 0)),
  c: four((g, v) => v.set(g?.gauze ?? 0, g?.honey ?? 0, ['goo', 'jelly', 'furry', 'slime', 'wax', 'froth', 'silk', 'mercury', 'gauze', 'honey'].some(k => g?.[k] > 0) ? 1 : 0, Math.min(1, (g?.goo ?? 0) + (g?.honey ?? 0) + (g?.jelly ?? 0) + (g?.mercury ?? 0) + (g?.slime ?? 0)))),
  d: four((g, v) => { const d = dripping(g); v.set(wobbly(g), d?.amp ?? 0, d ? 1 / d.period : 0, d ? 1 : 0) }),
})
const ss = (a, b, x) => { const t = x.sub(a).div(float(b).sub(a)).saturate(); return t.mul(t).mul(float(3).sub(t.mul(2))) }
const stretchNode = x => { const u = x.fract(); return u.lessThan(letGo).select(pow(u.div(letGo).max(1e-5), 1.7), float(1).sub(ss(letGo, 0.93, u)).sub(sin(ss(letGo + 0.03, 1, u).mul(Math.PI)).mul(0.16))) }
const ringNode = tau => tau.greaterThan(0).select(sin(tau.mul(8.6)).mul(tau.max(0).mul(-1.05).exp()).mul(tau.mul(10).saturate()), float(0))

/** A hanging drip stretches about its root before anything else moves it. at: position (a var), axis, pivot, part, along, own: the drip's rhythm. */
export function dripNode(w, { at, axis, pivot, part, along, own, now }) {
  If(w.d.w.mul(part).greaterThan(0.5).and(axis.y.lessThan(-0.999)), () => {
    const s = stretchNode(now.mul(w.d.z).add(own)).mul(w.d.y).toVar(), k = float(1).sub(float(1).div(s.max(0).add(1).sqrt())).mul(along).oneMinus()
    at.assign(pivot.add(at.sub(pivot).mul(vec3(k, s.add(1), k))))
  })
}
/** The body shivers, and rings after a touch. T: the hand in the plant's own space, w its strength; times: when it came and went. */
export function wobbleNode(w, { at, height, alive, now, T, strength, times, clock, reach }) {
  If(w.d.x.greaterThan(0), () => {
    const J = w.d.x.mul(alive), y = at.y.max(0).div(height), up = y.mul(float(2).sub(y.min(1))).mul(J).mul(height), p = at.toVar(), l = p.sub(T).length(), late = l.div(height).mul(0.35)
    const a = strength.mul(ss(reach.mul(4), reach.mul(0.4), l)).mul(ringNode(clock.sub(times.x).sub(late)).add(ringNode(clock.sub(times.y).sub(late)).mul(0.7))).toVar(), h = T.xz.length().add(1e-6), near = y.mul(4).min(1), side = a.mul(J).mul(0.09).mul(near).oneMinus()
    at.assign(vec3(p.x.mul(side).add(up.mul(T.x.negate().div(h).mul(a).mul(0.085).add(sin(now.mul(2.3).add(y.mul(7))).mul(0.006)))), p.y.mul(a.mul(J).mul(0.11).add(1)).add(up.mul(0.004).mul(sin(now.mul(3.1).add(p.x.div(height).mul(9))))), p.z.mul(side).add(up.mul(T.z.negate().div(h).mul(a).mul(0.085).add(sin(now.mul(1.9).add(y.mul(6)).add(1.7)).mul(0.006))))))
  })
}

const windowsNode = v => { const s = v.z.add(1.2).max(0), a = ss(0.2, 0.12, abs(v.x.add(0.42).add(v.y.mul(0.12)))).mul(ss(0.26, 0.18, abs(v.y.sub(0.52)))), b = ss(0.07, 0.03, abs(v.x.sub(0.72))).mul(ss(0.42, 0.3, abs(v.y.sub(0.2)))); return a.add(b.mul(0.7)).min(1).mul(s.mul(3).min(1)) }
const mirrorNode = (up, bend) => { const u = up.add(bend.mul(0.12)), sky = mix(float(1.25), float(0.2), pow(u.max(1e-4), 0.55)), low = mix(float(0.035), float(0.34), pow(u.negate().max(1e-4), 1.4)); return mix(low, sky, ss(-0.11, 0.11, u)) }
/**
 * The skin's colour (rgb) and how opaque it is on the glass list (a, below 0: leave it be). map, W: the detail texture and the weights of
 * its three planes, q: the place in plant heights, d: the detail there, eye: view space.
 */
export function softSkin(w, { body, soft, gloss, eye, q, W, map, d, now, glass, ao }) {
  const read = (p, k) => texture(map, p.zy.mul(k)).mul(W.x).add(texture(map, p.xz.mul(k)).mul(W.y)).add(texture(map, p.xy.mul(k)).mul(W.z))
  const heavy = d => {
    // The smooth normal, not the bumped one: that comes from screen derivatives, and would break a reflection into blocks.
    const normal = normalViewGeometry.mul(frontFacing.select(1, -1)).normalize(), facing = normal.dot(eye).saturate()
    const wet = ss(0.62, 0.86, gloss), dry = ss(0.3, 0.4, gloss).oneMinus(), edge = facing.oneMinus(), e = edge.max(1e-4)
    const goo = w.a.x.mul(wet), jelly = w.a.y.mul(wet), slime = w.a.w.mul(wet), honey = w.c.y.mul(wet), metal = w.b.w.mul(wet), coat = goo.add(honey).add(slime.mul(0.8)).add(jelly.mul(0.7)).min(1)
    const fur = w.a.z.mul(dry), wax = w.b.x.mul(dry), froth = w.b.y.mul(dry), silk = w.b.z.mul(dry), gauze = w.c.x.mul(dry)
    // Wet skins creep: the lumps of light on them slide slowly down.
    const flow = read(q.add(vec3(0, now.mul(0.012), 0)), 2.6).x.sub(0.5), n = normal.add(vec3(flow, flow.mul(0.6).negate(), 0).mul(coat.mul(0.5))).normalize(), v = reflect(eye.negate(), n), up = v.dot(cameraViewMatrix.mul(vec4(0, 1, 0, 0)).xyz)
    let c = body.mul(mix(float(1), mix(float(1.35), float(0.8), facing), goo))
    c = mix(c, c.mul(mix(float(1.25), float(0.85), facing)).add(vec3(1.5, 0.95, 0.2).mul(pow(e, 1.6)).mul(0.75)), honey)
    c = mix(c, c.mul(cos(facing.mul(1.6).add(q.y.mul(5)).mul(6.283)).mul(0.175).add(0.975)).add(vec3(0.35, 1, 0.45).mul(edge.mul(edge)).mul(0.5)), slime)
    const inner = read(q.sub(vec3(v.x, v.y, 0).mul(0.028)), 0.9).w, bubble = ss(0.2, 0.34, inner).mul(ss(0.75, 0.45, inner)).mul(facing)
    c = mix(c, pow(c.max(1e-4), vec3(mix(float(0.55), float(1.2), facing))).mul(1.15).add(pow(e, 2.5).mul(0.4)).add(bubble.mul(0.5)), jelly)
    c = mix(c, body.mul(mirrorNode(up, flow.mul(2))).mul(mix(vec3(1.15, 0.98, 0.84), vec3(0.86, 0.98, 1.16), ss(-0.05, 0.05, up))).mul(1.25), metal)
    c = mix(c, vec3(1.6), windowsNode(v).mul(coat.add(metal).min(1)).mul(0.85))
    const cells = read(q, 8), fine = ss(0, 0.45, cells.y)
    c = mix(c, c.mul(mix(float(0.8), float(1.05), fine)).mul(vec3(cos(cells.x.mul(25)), cos(cells.x.mul(25).add(2.1)), cos(cells.x.mul(25).add(4.2))).mul(0.07).add(1)).add(ss(0.7, 1, cells.y).mul(0.1)), froth)
    c = mix(c, c.mul(sin(q.y.mul(700).add(d.x.mul(9))).mul(0.14).add(0.96)).add(pow(abs(facing.mul(2).sub(1)).oneMinus().max(1e-4), 3).mul(0.35)), silk)
    c = mix(c, c.mul(edge.mul(edge).mul(0.9).add(1)).add(edge.mul(0.05)), fur)
    c = mix(c, c.mul(edge.mul(0.3).add(0.92)).add(vec3(0.1, 0.045, 0.01).mul(edge)), wax)
    // Seen through: jelly is deepest in its middle, gauze is thinnest at its edges, which is how smoke differs from glass.
    const smoke = read(q.sub(vec3(0, now.mul(0.02), 0)), 1.6), thick = mix(float(0.3), float(0.72), facing.mul(facing)).mul(mix(float(1.05), float(0.4), ss(0.87, 0.98, soft))).add(bubble.mul(0.25)).add(pow(e, 4).mul(0.3)), thin = pow(facing.max(1e-4), 1.7).mul(mix(float(0.1), float(0.62), ss(0.25, 0.75, smoke.x))).mul(ao)
    return vec4(c, glass ? mix(mix(float(-1), thick, jelly.greaterThan(0.001).select(1, 0)), thin, gauze.greaterThan(0.001).select(1, 0)) : float(-1))
  }
  // Written out in order: what every plant needs (its colour, the detail) is worked out before the branch, or it would be read twice.
  return Fn(() => { const every = d.toVar(), out = vec4(body, -1).toVar(); If(w.c.z.greaterThan(0), () => { out.assign(heavy(every)) }); return out })()
}
