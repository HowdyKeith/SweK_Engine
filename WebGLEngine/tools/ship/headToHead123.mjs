// WebGLEngine/tools/ship/headToHead123.mjs -- Round H123 (brain/HEAD_TO_HEAD.md): DRAPE graded against NeDO's own fixed point.
//
// NeDO's network is fed the "nedo" gradient (incrementalPotential), which treats friction's contact load as a constant and drops
// its derivative, as NeDO's own code does. Its zero is not the minimum of the full energy that H96's reference finds. This
// library finds that zero: L-BFGS on the energy with the friction load FROZEN (a conservative energy), re-frozen at the answer's
// own loads and solved again until the loads stop moving. At the fixed point x*, the frozen-load energy's gradient IS the "nedo"
// gradient at x*, and x* minimises that energy -- so a gap measured in it is non-negative, like H96's.
import * as X96 from "./headToHead96.mjs";
import { evaluate, difference, freeGradient, contactPotential, frictionWork, buildClothModel, NEDO_MATERIAL, NEDO_PHYSICS } from "../../physics/xpbd/incrementalPotential.mjs";

export const SCENE = "DRAPE", ITERS = Object.freeze([5, 10, 20]), STEPS = 300;
export const ROUNDS = 40, ACCEPT = 1e-8;          // freeze-and-solve rounds per step; the "nedo" gradient's bar at the answer
export const CONVERGED_BAR = 0.995;               // the fixed point must be found on this share of every arm's steps
export const KEY = Object.freeze({ medianGap: 0.01, maxGap: 0.1 });   // nedoClothProposer's key
export const CONTROL = Object.freeze({ iterations: 20, file: "head-to-head121.json", tolerance: 0.01 });

// The model with friction switched off: everything but friction, which the frozen-load energy adds itself.
export const frictionless = (scene) => buildClothModel(scene.rest, scene.faces, scene.pinned, { ...NEDO_MATERIAL, friction: 0 });

const planeGap = (x, P, i) => { const k = 3 * i; return (x[k] - P.points[k]) * P.normals[k] + (x[k + 1] - P.points[k + 1]) * P.normals[k + 1] + (x[k + 2] - P.points[k + 2]) * P.normals[k + 2]; };

// Each vertex's contact load at x (0 outside the contact radius).
export function loadsOf(n, x, ctx) {
    const L = new Float64Array(n);
    if (!ctx.planes) return L;
    for (let i = 0; i < n; i++) { const c = contactPotential(planeGap(x, ctx.planes, i), NEDO_PHYSICS.bodyRadius, NEDO_PHYSICS.bodyStiffness); L[i] = c.load > 0 ? c.load : 0; }
    return L;
}

// The energy with friction's load frozen at `loads`: { evaluate(x), difference(xa, xb) }, for X96.lbfgs.
export function frozenEnergy(model0, ctx, loads, mu = NEDO_MATERIAL.friction) {
    const eps = NEDO_PHYSICS.frictionEps * ctx.dt, P = ctx.planes, cur = ctx.current, n = model0.n;
    const fric = (x, grad) => {
        let s = 0;
        if (!P) return s;
        for (let i = 0; i < n; i++) {
            if (!(loads[i] > 0)) continue;
            const k = 3 * i;
            const fw = frictionWork(x[k] - cur[k] - P.displacement[k], x[k + 1] - cur[k + 1] - P.displacement[k + 1], x[k + 2] - cur[k + 2] - P.displacement[k + 2],
                P.normals[k], P.normals[k + 1], P.normals[k + 2], mu * loads[i], eps);
            s += fw.value;
            if (grad) { grad[k] += fw.gx; grad[k + 1] += fw.gy; grad[k + 2] += fw.gz; }
        }
        return s;
    };
    return {
        evaluate(x) {
            const ev = evaluate(model0, x, ctx, { gradient: "exact" }), f = fric(x, ev.grad);
            return { total: ev.total + f, terms: { ...ev.terms, body_friction: f }, grad: ev.grad };
        },
        difference: (xa, xb) => difference(model0, xa, xb, ctx) + (fric(xa, null) - fric(xb, null)),
    };
}

const gmax = (v) => { let m = 0; for (const q of v) m = Math.max(m, Math.abs(q)); return m; };
// The largest free component of the gradient NeDO is fed, at x.
export const nedoResidual = (model, x, ctx) => gmax(freeGradient(model, evaluate(model, x, ctx, { gradient: "nedo" }).grad));

// NeDO's fixed point for one step: freeze, solve, re-freeze at the answer, until the "nedo" gradient there is <= ACCEPT.
export function fixedPoint(model, model0, ctx, x0, cfg = X96.REFERENCES.h101, rounds = ROUNDS) {
    let x = Float64Array.from(x0), loads = loadsOf(model.n, x, ctx), r = null, k = 0, residual = Infinity;
    for (; k < rounds; k++) {
        r = X96.lbfgs(model0, ctx, x, cfg, frozenEnergy(model0, ctx, loads));
        x = r.x;
        residual = nedoResidual(model, x, ctx);
        loads = loadsOf(model.n, x, ctx);
        if (residual <= ACCEPT) { k++; break; }
    }
    return { x, loads, rounds: k, residual, converged: residual <= ACCEPT };
}

// The step gap in the frozen-load energy at the fixed point's loads: (E(y) - E(x*)) / (E(x0) - E(x*)).
export function frozenGap(model0, ctx, fp, y, x0) {
    const e = frozenEnergy(model0, ctx, fp.loads), den = e.difference(x0, fp.x);
    return den < X96.GAP_FLOOR ? null : e.difference(y, fp.x) / den;
}
