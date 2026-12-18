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

// ---------- the run: one arm along its own trajectory, both references at each step ----------
export const FIXED_BAR = Object.freeze({ share: 0.95, worst: 5e-8 });
export const NEGATIVE = -1e-6;

// arm: nedoClothProposer.nedoArm(k, W) (or a stand-in with the same make()). Returns the per-step readings.
// start (optional, for the gate): { x, v, n } -- begin mid-run instead of from rest.
export function runArm(arm, steps = STEPS, scene = X96.sceneOf(SCENE), start = null) {
    const model = X96.modelOf(scene), m0 = frictionless(scene), stepper = arm.make(scene, model);
    let x = Float64Array.from(start ? start.x : scene.rest), v = start ? Float64Array.from(start.v) : new Float64Array(3 * model.n), finite = true, pins = true;
    const full = [], frozen = [], residual = [], fixed = [], n0 = start ? start.n : 0;
    for (let n = n0; n < n0 + steps; n++) {
        const p = X96.stepProblem(scene, x, v, n), r = X96.lbfgs(model, p.ctx, p.x0, X96.REFERENCES.h101);
        const fp = fixedPoint(model, m0, p.ctx, p.x0);
        const nx = stepper(x, v, n);
        finite = finite && nx.x.every(Number.isFinite) && nx.v.every(Number.isFinite);
        if (!finite) break;
        const t = scene.pinTargets((n + 1) * X96.DT);
        pins = pins && scene.pins.every((q, i) => nx.x[3 * q] === t[3 * i] && nx.x[3 * q + 1] === t[3 * i + 1] && nx.x[3 * q + 2] === t[3 * i + 2]);
        const den = difference(model, p.x0, r.x, p.ctx);
        full.push(den < X96.GAP_FLOOR ? null : difference(model, nx.x, r.x, p.ctx) / den);
        frozen.push(frozenGap(m0, p.ctx, fp, nx.x, p.x0));
        const r0 = nedoResidual(model, p.x0, p.ctx);
        residual.push(r0 > 0 ? nedoResidual(model, nx.x, p.ctx) / r0 : null);
        fixed.push(fp.residual);
        x = Float64Array.from(nx.x); v = Float64Array.from(nx.v);
    }
    return { arm: arm.id, steps, ran: full.length, finite, pins, full, frozen, residual, fixed };
}

const stats = (gaps) => {
    const s = X96.gapStats({ gaps }), first = gaps.findIndex((g) => g !== null && g > KEY.maxGap);
    return { median: s.median, max: s.max, firstOver: first < 0 ? null : first, leftOut: s.leftOut };
};
export const accepted = (st) => st.median !== null && st.median <= KEY.medianGap && st.max <= KEY.maxGap;

// table: { [k]: runArm result }; control: H121's table["20"].gaps.
export function checksOf(table, control) {
    const arms = ITERS.map((k) => table[k]);
    const fixedOk = arms.every((a) => a && a.fixed.length > 0 && a.fixed.filter((f) => f <= ACCEPT).length >= FIXED_BAR.share * a.fixed.length && Math.max(...a.fixed) <= FIXED_BAR.worst);
    const c = table[CONTROL.iterations];
    const controlOk = !!c && Array.isArray(control) && control.length === c.full.length && c.full.every((g, i) => {
        const h = control[i];
        if (g === null || h === null) return g === h;
        return Math.abs(g - h) <= CONTROL.tolerance * Math.max(Math.abs(h), 1e-300);
    });
    const runOk = arms.every((a) => a && a.finite && a.pins && a.ran === a.steps);
    const nonNeg = arms.every((a) => a && a.frozen.every((g) => g === null || g >= NEGATIVE));
    const checks = [fixedOk, controlOk, runOk, nonNeg];
    return { checks, failed: checks.map((ok, i) => (ok ? null : i + 1)).filter(Boolean), weighed: checks.every(Boolean) };
}

export function verdictOf(table, control) {
    const ch = checksOf(table, control);
    if (!ch.weighed) return { weighed: false, failed: ch.failed, line: "NOT WEIGHED: check " + ch.failed.join(", ") + " failed" };
    const rows = ITERS.map((k) => ({ k, frozen: stats(table[k].frozen), full: stats(table[k].full) }));
    const acc = rows.filter((r) => accepted(r.frozen)).map((r) => r.k);
    const line = (acc.length ? "UNDER NEDO'S OWN FIXED POINT DRAPE IS ACCEPTED AT " + acc.join(", ") : "UNDER NEDO'S OWN FIXED POINT DRAPE IS ACCEPTED AT NONE") +
        "; LARGEST FROZEN GAP AT " + ITERS.join(" / ") + ": " + rows.map((r) => r.frozen.max.toExponential(2)).join(" / ") +
        "; FIRST STEP OVER 0.1: " + rows.map((r) => r.frozen.firstOver ?? "none").join(" / ");
    return { weighed: true, failed: [], rows, accepted: acc, line };
}

const med = (a) => { const s = a.filter((q) => q !== null).sort((p, q) => p - q); return s.length ? s[s.length >> 1] : null; };
export function report(res, control) {
    const v = verdictOf(res.table, control), out = ["[h123] VERDICT " + v.line];
    for (const k of ITERS) {
        const a = res.table[k]; if (!a) continue;
        const fr = stats(a.frozen), fu = stats(a.full);
        out.push(`[h123] NeDO-${k}: frozen median ${fr.median?.toExponential(2)} largest ${fr.max?.toExponential(2)} first>0.1 ${fr.firstOver ?? "none"} | ` +
                 `full median ${fu.median?.toExponential(2)} largest ${fu.max?.toExponential(2)} first>0.1 ${fu.firstOver ?? "none"} | ` +
                 `nedo residual / start: median ${med(a.residual)?.toExponential(2)} largest ${Math.max(...a.residual.filter((q) => q !== null)).toExponential(2)} | ` +
                 `fixed point at 1e-8 on ${a.fixed.filter((f) => f <= ACCEPT).length}/${a.fixed.length}, worst ${Math.max(...a.fixed).toExponential(2)}`);
    }
    return out;
}
