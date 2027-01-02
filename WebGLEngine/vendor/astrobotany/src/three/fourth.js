// The fourth dimension on the graphics card: warpAt(), depthTint() and turnAt() of src/dim/warp.js as shader nodes (change both
// together). Only plants that are switched on carry its two attributes and wear these materials, so any other plant costs what it did.
import * as THREE from 'three/webgpu'
import { atan, attribute, cos, cross, faceDirection, float, mix, sin, smoothstep, uniform, vec3 } from 'three/tsl'
import { fourthIn, lift4, turnAt } from '../dim/warp.js'

/** What a plant's facts carry when it lives in four dimensions, or null. */
export function fourthFacts(d) {
  const o = fourthIn(d); if (!o) return null
  const l = lift4(d, o); return { o, L: l.L, far: l.far, wide: l.wide, balls: !!l.ball }
}
/** The two attributes: which way the limb runs and how thick it is; how w changes and what it is. */
export function fourthAttributes(g, d, o) {
  const l = lift4(d, o), n = d.count, A = new Int16Array(n * 8), q = v => Math.max(-32767, Math.min(32767, Math.round(v * 32767)))
  for (let i = 0; i < n; i++) { const j = i * 3, k = i * 8, f = 0.5 + 0.5 * l.round[i]; for (let c = 0; c < 3; c++) { A[k + c] = q(l.along[j + c] * f); A[k + 4 + c] = q(l.lean[j + c] / 4) } A[k + 3] = q((l.ball?.[i] ? -1 : 1) * l.rho[i] / d.box); A[k + 7] = q(l.w[i] / d.box / 2) }
  const b = new THREE.InterleavedBuffer(A, 8); g.setAttribute('limb4', new THREE.InterleavedBufferAttribute(b, 4, 0, true)); g.setAttribute('lean4', new THREE.InterleavedBufferAttribute(b, 4, 4, true)); return g
}

/**
 * kit(view, clock) -> what plantMaterial() needs: warp(p, n, age) -> moved point (its normal in n, its w in the returned w), paint, edge
 * light and cut. view 'turn' or 'slice': only slices cut pixels away, so a turning plant keeps its early depth test.
 */
export function fourthKit(view, clock, factsOf) {
  const now = new Map(), here = f => { // one plant's moment, worked out once a frame for all its uniforms
    const q = factsOf(f), four = q?.fourth; if (!four) return null
    let m = now.get(four); if (!m || m.at !== clock.t || m.o !== four.o) { m = { at: clock.t, o: four.o, ...turnAt(four.o, four.L, clock.t, q.own, four.far, four.wide), L: four.L, tint: four.o.tint }; if (now.size > 64) now.clear(); now.set(four, m) } return m
  }
  const num = (get, d) => uniform(d).onObjectUpdate(f => { const h = here(f); return h ? get(h) : d }), vec = (get, d) => uniform(new THREE.Vector3(...d)).onObjectUpdate((f, self) => { const h = here(f); if (h) self.value.fromArray(get(h)) })
  const c = num(h => h.c, 1), s = num(h => h.s, 0), E = num(h => h.E, 1e6), S = num(h => h.S, 0), high = num(h => h.Y, 0), T = num(h => h.T, 1), L = num(h => h.L, 1), tint = num(h => h.tint, 0), e = vec(h => h.e, [1, 0, 0]), b = vec(h => h.b, [0, 1, 0]), box = uniform(1).onObjectUpdate(f => factsOf(f)?.box ?? 1), vein = uniform(new THREE.Vector3(0.4, 0.9, 1)).onObjectUpdate((f, self) => { const v = factsOf(f)?.vein; if (v) self.value.fromArray(v) })
  const slice = view === 'slice', limb = attribute('limb4', 'vec4'), lean = attribute('lean4', 'vec4')
  const gone = w => w.sub(S).abs().div(T)
  return {
    slice,
    /** Moves p and n (both toVar) and returns w. */
    warp(p, n, grown) {
      const rho = limb.w.abs().mul(box).mul(grown).toVar(), ball = limb.w.lessThan(0), G = lean.xyz.mul(4), W = lean.w.mul(box).mul(2), len = limb.xyz.length().max(1e-4), t = limb.xyz.div(len).toVar(), k = len.sub(0.5).mul(2).saturate()
      const a = p.sub(n.mul(rho)).toVar(), h0 = a.y.div(high.mul(0.5).max(1e-6)).saturate().toVar(), Yc = high.mul(h0).mul(h0).mul(h0.mul(-2).add(3)).toVar(), dY = high.greaterThan(0).select(h0.mul(h0.oneMinus()).mul(12), float(0)), xe = a.dot(e), m = xe.mul(c.sub(1)).sub(W.mul(s)), wt = xe.mul(s).add(W.mul(c)).toVar(), Q = E.div(E.add(W).sub(wt).max(E.mul(0.3))).toVar(), h = Q.mul(Q).div(E).negate(), at = a.add(e.mul(m)).sub(vec3(0, Yc, 0)).toVar()
      const J = v => { const x = v.dot(e), g = G.dot(v); return v.add(e.mul(x.mul(c.sub(1)).sub(g.mul(s)))).sub(vec3(0, dY.mul(v.y), 0)).mul(Q).add(vec3(0, dY.mul(v.y), 0)).add(at.mul(h.mul(g.sub(x.mul(s)).sub(g.mul(c))))) }
      const j = J(t).toVar(), te = t.dot(e), f = t.sub(e.mul(te)).add(b.mul(t.dot(b).lessThan(0).select(-0.1, 0.1))).normalize().toVar()
      const turn = atan(j.dot(e), j.dot(f).max(1e-4)).sub(atan(te, t.dot(f).max(1e-4))).toVar(), C = cos(turn), Z = sin(turn), ne = n.dot(e), nf = n.dot(f)
      const M = ball.select(n, n.add(e.mul(ne.mul(C).add(nf.mul(Z)).sub(ne))).add(f.mul(nf.mul(C).sub(ne.mul(Z)).sub(nf)))).toVar(), R = rho.mul(Q).toVar()
      R.mulAssign(ball.select(float(1).sub(wt.div(rho.max(1e-9)).pow(2)).max(0).sqrt(), float(1)))
      if (slice) R.mulAssign(float(1).sub(gone(wt).pow(2)).max(0).sqrt())
      const X = J(vec3(1, 0, 0)).toVar(), Y = J(vec3(0, 1, 0)).toVar(), V = J(vec3(0, 0, 1)).toVar(), leaf = cross(Y, V).mul(n.x).add(cross(V, X).mul(n.y)).add(cross(X, Y).mul(n.z))
      p.assign(at.mul(Q).add(M.mul(R)).add(vec3(0, Yc, 0)))
      n.assign(mix(leaf.div(leaf.length().max(1e-6)), M, ball.select(float(1), k)).normalize())
      return wt
    },
    /** Deep in w goes cool and dim, near goes warm and bright. */
    paint: (col, w) => { const d = w.sub(S).div(L.mul(0.5)).clamp(-1, 1).mul(tint).toVar(), g = col.dot(vec3(0.3, 0.55, 0.15)); return d.lessThan(0).select(vec3(col.x.mul(d.mul(0.62).add(1)), col.y.mul(d.mul(0.42).add(1)), col.z.mul(d.mul(0.22).add(1)).sub(g.mul(d).mul(0.22))), vec3(col.x.mul(d.mul(0.32).add(1)).add(g.mul(d).mul(0.16)), col.y.mul(d.mul(0.16).add(1)).add(g.mul(d).mul(0.06)), col.z.mul(float(1).sub(d.mul(0.12))))) },
    /** The lit rim where our space cuts the plant, and light inside what is cut open. */
    edge: (w, solid) => { const x = smoothstep(0.86, 1, gone(w)); return vein.mul(solid ? x.add(faceDirection.lessThan(0).select(0.12, 0)) : x).mul(1.1) },
    cut: w => gone(w).lessThan(1),
  }
}
