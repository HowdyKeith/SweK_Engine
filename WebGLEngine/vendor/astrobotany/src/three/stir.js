// The movement a kind of plant has of its own (src/moves.js), in TSL: stir() and stirNormal() once more, on the graphics card. Change both
// together.
// Six numbers-of-four per plant; nothing in the vertices, no new output of the vertex stage, and a plant that has no movement of its own
// takes the short side of one branch.
import * as THREE from 'three/webgpu'
import { atan, cos, float, If, mix, normalGeometry, pow, sin, uniform, vec2, vec3 } from 'three/tsl'
import { movesOf, wanderOf } from '../moves.js'

const TAU = 6.283
/** What the plant being drawn does. Per layer: a swell lift lean twist, b up out round rate, c pulse sharp girth and (first) where it starts, (second) the height at which it is free. A plant whose facts say `posed` holds still: it sits for a picture. own: the plant's facts, if not those of the mesh being drawn. */
export const moving4 = (own = null) => {
  const four = read => uniform(new THREE.Vector4()).onObjectUpdate(({ object, material }, self) => { const plant = own ?? object?.userData.plant ?? material?.userData?.plant, q = plant?.posed ? null : movesOf(plant?.genome); if (q) read(q, self.value); else self.value.set(0, 0, 0, 0) })
  return [0, 1].map(i => ({ a: four((q, v) => v.fromArray(q.A[i], 0)), b: four((q, v) => v.fromArray(q.A[i], 4)), c: four((q, v) => v.set(q.A[i][8], q.A[i][9], q.A[i][10], i ? q.hold : q.A[0][11])) }))
}
const ease = (a, b, x) => { const t = x.sub(a).div(float(b).sub(a)).saturate(); return t.mul(t).mul(float(3).sub(t.mul(2))) }
/** Which way light goes through a stone without veins: wanderOf(), times where the pixel rests (q, in plant heights). */
export const wanderNode = q => { const w = uniform(new THREE.Vector2()).onObjectUpdate(({ object, material }, self) => { const d = wanderOf((object?.userData.plant ?? material?.userData?.plant)?.genome); self.value.set(d?.[0] ?? 0, d?.[1] ?? 0) }); return w.dot(vec2(q.y, q.xz.length())) }
/**
 * Shift `at` (a var) by what the plant does at `now`. rest: where the point rests, much: how much life there is in it.
 * pivot, part: the middle of its stem and 1 where it is not on a stem; without them stems do not swell (far off nobody would see it).
 * normal(bend): given the turn of the surface there, a vector to take from the normal; leave it out where nothing is shaded.
 * card: the plant is a flat picture. It leans, rises and widens as its axis does.
 */
export function stirNode(L, { at, rest, pivot = null, part = null, height, much, now, normal = null, card = false }) {
  If(L[0].b.w.add(L[1].b.w).greaterThan(0), () => {
    const q = rest.div(height).toVar(), hold = L[1].c.w, r = (card ? float(0) : q.xz.length()).toVar(), far = hold.negate().max(1e-4), w = hold.greaterThan(0).select(ease(0, hold.max(1e-4), q.y), hold.lessThan(0).select(card ? 0 : ease(far, far.mul(1.6), r).mul(ease(0, 0.25, q.y)), float(1))).mul(ease(0, 2, now)).mul(much).toVar()
    const h = q.y.clamp(0, 1.3).toVar(), root = h.sqrt().toVar(), tall = h.mul(root).toVar(), a = (card ? float(0) : atan(q.z, q.x.add(1e-6))).toVar(), sum = vec3(0).toVar(), bend = normal && vec3(0).toVar(), n = normalGeometry
    const from = pivot && rest.sub(pivot).div(height).toVar(), off = pivot && from.mul(float(0.04).div(from.length().max(1e-6)).min(1)).mul(float(1).sub(part)).toVar()
    L.forEach((l, i) => {
      const start = i ? L[0].c.w.mul(7.13).add(0.37).fract() : L[0].c.w, f = now.mul(l.b.w).sub(h.mul(l.b.x)).sub(r.mul(l.b.y)).add(start).mul(TAU).sub(a.mul(l.b.z)).toVar()
      const on = l.b.z.equal(0).select(float(1), card ? 0 : r.mul(5).min(1)).mul(w).toVar(), u = sin(f).toVar(), e = u.mul(0.5).add(0.5).max(1e-5).toVar(), s = mix(u, pow(e, 5).mul(1.6).sub(0.4), l.c.y).mul(on).toVar(), turn = card ? float(0) : l.a.w.mul(h.mul(1.4).min(1)).toVar(), side = sin(f.add(1.9)).mul(on).toVar(), bow = tall.mul(l.a.z).toVar()
      sum.addAssign(vec3(q.x.mul(l.a.x).add(bow).mul(s).sub(q.z.mul(turn).mul(s)), l.a.y.mul(s), q.z.mul(l.a.x).mul(s).add(bow.mul(side)).add(q.x.mul(turn).mul(s))))
      if (pivot) sum.addAssign(n.mul(l.c.x.mul(s)).add(off.mul(l.c.z.mul(s))))
      if (normal) {
        const ds = cos(f).mul(mix(float(1), pow(e, 4).mul(4), l.c.y)).mul(on), all = l.a.x.mul(q.x.mul(n.x).add(q.z.mul(n.z))).add(l.a.y.mul(n.y)).add(bow.mul(n.x)).add(turn.mul(q.x.mul(n.z).sub(q.z.mul(n.x)))).mul(ds).add(bow.mul(n.z).mul(on).mul(cos(f.add(1.9)))).toVar()
        const R = r.max(0.05), out = all.mul(l.b.y).mul(-TAU).div(R), round = all.mul(l.b.z).negate().div(R.mul(R))
        bend.addAssign(vec3(l.a.x.mul(n.x).add(turn.mul(n.z)).mul(s).add(q.x.mul(out)).sub(q.z.mul(round)), root.mul(1.5).mul(l.a.z).mul(n.x.mul(s).add(n.z.mul(side))).sub(all.mul(l.b.x).mul(TAU)), l.a.x.mul(n.z).sub(turn.mul(n.x)).mul(s).add(q.z.mul(out)).add(q.x.mul(round))))
      }
    })
    at.addAssign(sum.mul(height)); if (normal) normal(bend)
  })
}
