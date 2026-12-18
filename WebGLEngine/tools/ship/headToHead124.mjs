// WebGLEngine/tools/ship/headToHead124.mjs -- Round H124 (brain/HEAD_TO_HEAD.md): H123 re-graded with a stronger yardstick.
//
// H123's fixed point stalled near 1e-8: every L-BFGS call there returned at once, its Armijo test lost in float64 rounding.
// Two changes: friction differenced vertex by vertex (H123 subtracted totals), and a polish after the freeze-and-solve loop --
// quasi-Newton steps on NeDO's own gradient field, kept only when its largest component falls.
import * as X96 from "./headToHead96.mjs";
import * as H123 from "./headToHead123.mjs";
import { evaluate, difference, freeGradient, frictionWork, NEDO_MATERIAL, NEDO_PHYSICS } from "../../physics/xpbd/incrementalPotential.mjs";

export const { SCENE, ITERS, STEPS, ROUNDS, ACCEPT, KEY, CONTROL, NEGATIVE, frictionless, loadsOf, nedoResidual, accepted } = H123;
export const POLISH = Object.freeze({ target: 1e-9, iterations: 300, memory: 20, halvings: 30 });
export const BAR = Object.freeze({ share: 0.995, worst: 5e-8, move: 1e-6 });

// H123's frozen-load energy with friction differenced vertex by vertex.
export function frozenEnergy(model0, ctx, loads, mu = NEDO_MATERIAL.friction) {
    const base = H123.frozenEnergy(model0, ctx, loads, mu), eps = NEDO_PHYSICS.frictionEps * ctx.dt, P = ctx.planes, cur = ctx.current, n = model0.n;
    const w = (x, i) => { const k = 3 * i; return frictionWork(x[k] - cur[k] - P.displacement[k], x[k + 1] - cur[k + 1] - P.displacement[k + 1], x[k + 2] - cur[k + 2] - P.displacement[k + 2],
        P.normals[k], P.normals[k + 1], P.normals[k + 2], mu * loads[i], eps).value; };
    return {
        evaluate: base.evaluate,
        difference(xa, xb) {
            let d = difference(model0, xa, xb, ctx);
            if (P) for (let i = 0; i < n; i++) if (loads[i] > 0) d += w(xa, i) - w(xb, i);
            return d;
        },
    };
}

const gmax = (v) => { let m = 0; for (const q of v) m = Math.max(m, Math.abs(q)); return m; };

// Quasi-Newton on the "nedo" field F (L-BFGS two-loop directions), a step kept only if max|F| falls.
export function polish(model, ctx, x0, cfg = POLISH) {
    const F = (y) => freeGradient(model, evaluate(model, y, ctx, { gradient: "nedo" }).grad), N = x0.length;
    let x = Float64Array.from(x0), g = F(x), S = [], Y = [], R = [], k = 0;
    const trace = [gmax(g)];
    for (; k < cfg.iterations && gmax(g) > cfg.target; k++) {
        const q = Float64Array.from(g), al = [];
        for (let j = S.length - 1; j >= 0; j--) { let a = 0; for (let i = 0; i < N; i++) a += S[j][i] * q[i]; a *= R[j]; al[j] = a; for (let i = 0; i < N; i++) q[i] -= a * Y[j][i]; }
        if (S.length) { const j = S.length - 1; let sy = 0, yy = 0; for (let i = 0; i < N; i++) { sy += S[j][i] * Y[j][i]; yy += Y[j][i] * Y[j][i]; } for (let i = 0; i < N; i++) q[i] *= sy / yy; }
        else for (let i = 0; i < N; i++) q[i] *= ctx.dt * ctx.dt / model.vertexMass[Math.floor(i / 3)];
        for (let j = 0; j < S.length; j++) { let b = 0; for (let i = 0; i < N; i++) b += Y[j][i] * q[i]; b *= R[j]; for (let i = 0; i < N; i++) q[i] += S[j][i] * (al[j] - b); }
        let t = 1, kept = null;
        for (let h = 0; h < cfg.halvings; h++) {
            const xt = new Float64Array(N); for (let i = 0; i < N; i++) xt[i] = x[i] - t * q[i];
            const gt = F(xt);
            if (gmax(gt) < gmax(g)) { kept = { xt, gt }; break; }
            t *= 0.5;
        }
        if (!kept) { if (S.length) { S = []; Y = []; R = []; continue; } break; }
        const s = new Float64Array(N), y = new Float64Array(N); let sy = 0;
        for (let i = 0; i < N; i++) { s[i] = kept.xt[i] - x[i]; y[i] = kept.gt[i] - g[i]; sy += s[i] * y[i]; }
        if (sy > 1e-300) { S.push(s); Y.push(y); R.push(1 / sy); if (S.length > cfg.memory) { S.shift(); Y.shift(); R.shift(); } }
        x = kept.xt; g = kept.gt; trace.push(gmax(g));
    }
    return { x, residual: gmax(g), iterations: k, trace };
}

// H123's freeze-and-solve loop on the vertex-differenced energy, then the polish. The loads are re-read at the answer.
export function fixedPoint(model, model0, ctx, x0, cfg = X96.REFERENCES.h101, rounds = ROUNDS) {
    let x = Float64Array.from(x0), loads = loadsOf(model.n, x, ctx), k = 0, residual = Infinity;
    for (; k < rounds; k++) {
        x = X96.lbfgs(model0, ctx, x, cfg, frozenEnergy(model0, ctx, loads)).x;
        residual = nedoResidual(model, x, ctx);
        loads = loadsOf(model.n, x, ctx);
        if (residual <= ACCEPT) { k++; break; }
    }
    const before = x, p = polish(model, ctx, x);
    let move = 0; for (let i = 0; i < x.length; i++) move = Math.max(move, Math.abs(p.x[i] - before[i]));
    return { x: p.x, loads: loadsOf(model.n, p.x, ctx), rounds: k, residual: p.residual, loopResidual: residual, move, converged: p.residual <= ACCEPT };
}

export function frozenGap(model0, ctx, fp, y, x0) {
    const e = frozenEnergy(model0, ctx, fp.loads), den = e.difference(x0, fp.x);
    return den < X96.GAP_FLOOR ? null : e.difference(y, fp.x) / den;
}

// One arm along its own trajectory (H123's scheme); start (optional, for the gate): { x, v, n }.
export function runArm(arm, steps = STEPS, scene = X96.sceneOf(SCENE), start = null) {
    const model = X96.modelOf(scene), m0 = frictionless(scene), stepper = arm.make(scene, model);
    let x = Float64Array.from(start ? start.x : scene.rest), v = start ? Float64Array.from(start.v) : new Float64Array(3 * model.n), finite = true, pins = true;
    const full = [], frozen = [], residual = [], fixed = [], move = [], n0 = start ? start.n : 0;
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
        fixed.push(fp.residual); move.push(fp.move);
        x = Float64Array.from(nx.x); v = Float64Array.from(nx.v);
    }
    return { arm: arm.id, steps, ran: full.length, finite, pins, full, frozen, residual, fixed, move };
}

const stats = (gaps) => {
    const s = X96.gapStats({ gaps }), first = gaps.findIndex((g) => g !== null && g > KEY.maxGap);
    return { median: s.median, max: s.max, firstOver: first < 0 ? null : first };
};

export function checksOf(table, control) {
    const arms = ITERS.map((k) => table[k]);
    const fixedOk = arms.every((a) => a && a.fixed.length > 0 && a.fixed.filter((f) => f <= ACCEPT).length >= BAR.share * a.fixed.length && Math.max(...a.fixed) <= BAR.worst);
    const moveOk = arms.every((a) => a && a.move.length > 0 && Math.max(...a.move) <= BAR.move);
    const c = table[CONTROL.iterations];
    const controlOk = !!c && Array.isArray(control) && control.length === c.full.length && c.full.every((g, i) => {
        const h = control[i];
        if (g === null || h === null) return g === h;
        return Math.abs(g - h) <= CONTROL.tolerance * Math.max(Math.abs(h), 1e-300);
    });
    const runOk = arms.every((a) => a && a.finite && a.pins && a.ran === a.steps);
    const nonNeg = arms.every((a) => a && a.frozen.every((g) => g === null || g >= NEGATIVE));
    const checks = [fixedOk, moveOk, controlOk, runOk, nonNeg];
    return { checks, failed: checks.map((ok, i) => (ok ? null : i + 1)).filter(Boolean), weighed: checks.every(Boolean) };
}

export function verdictOf(table, control) {
    const ch = checksOf(table, control);
    if (!ch.weighed) return { weighed: false, failed: ch.failed, line: "NOT WEIGHED: check " + ch.failed.join(", ") + " failed" };
    const rows = ITERS.map((k) => ({ k, frozen: stats(table[k].frozen), full: stats(table[k].full) }));
    const acc = rows.filter((r) => accepted(r.frozen)).map((r) => r.k);
    const line = "UNDER NEDO'S OWN FIXED POINT DRAPE IS ACCEPTED AT " + (acc.length ? acc.join(", ") : "NONE") +
        "; LARGEST FROZEN GAP AT " + ITERS.join(" / ") + ": " + rows.map((r) => r.frozen.max.toExponential(2)).join(" / ") +
        "; FIRST STEP OVER 0.1: " + rows.map((r) => r.frozen.firstOver ?? "none").join(" / ");
    return { weighed: true, failed: [], rows, accepted: acc, line };
}

// h123: H123's saved table, for the side-by-side (prediction Q2).
export function report(res, control, h123 = null) {
    const v = verdictOf(res.table, control), out = ["[h124] VERDICT " + v.line];
    for (const k of ITERS) {
        const a = res.table[k]; if (!a) continue;
        const fr = stats(a.frozen), fu = stats(a.full), old = h123 && h123.table[k] ? stats(h123.table[k].frozen) : null;
        out.push(`[h124] NeDO-${k}: frozen median ${fr.median?.toExponential(2)} largest ${fr.max?.toExponential(2)} first>0.1 ${fr.firstOver ?? "none"}` +
                 (old ? ` (H123 largest ${old.max?.toExponential(2)})` : "") + ` | full median ${fu.median?.toExponential(2)} largest ${fu.max?.toExponential(2)} | ` +
                 `fixed point at 1e-8 on ${a.fixed.filter((f) => f <= ACCEPT).length}/${a.fixed.length}, worst ${Math.max(...a.fixed).toExponential(2)}, polish moved at most ${Math.max(...a.move).toExponential(2)} m`);
    }
    return out;
}
