// WebGLEngine/tools/ship/headToHead131.mjs -- Round H131 of brain/HEAD_TO_HEAD.md (registered 2026-12-16)
// ---------------------------------------------------------------------------------------------------------------
// THE RESIDENT WGSL STEP WITH THE EXACT FRICTION GRADIENT (physics/learned/nedoResident.mjs, bind(..., { gradient })).
//   1  the WGSL "exact" gradient within H125's GRAD_TOL of incrementalPotential's "exact" one (DRAPE step 20, HANG and
//      TWIST perturbed)
//   2  switch off: bit-identical to the kernel without H131's block on all three cases; no contact: exact == nedo, bitwise
//   3  on DRAPE step 20 the exact and nedo WGSL gradients differ by more than 100 x GRAD_TOL (relative)
//   4  STEPS resident steps from DRAPE step 20 at ITERS iterations, exact gradient, within STEP_TOL m of nedoSolver.step's
//      with gradient "exact"; finite; pins on target
// Opens no device: the command (headToHead131Cmd.mjs) hands in bind functions built on one.
// ---------------------------------------------------------------------------------------------------------------
import * as X96 from "./headToHead96.mjs";
import * as H125 from "./headToHead125.mjs";
import { evaluate } from "../../physics/xpbd/incrementalPotential.mjs";
import { meshGraph } from "../../physics/learned/nedoNet.mjs";
import { makeFastForward } from "../../physics/learned/nedoNetFast.mjs";
import { createState, step } from "../../physics/learned/nedoSolver.mjs";
import { STEP_WGSL } from "../../physics/learned/nedoResident.mjs";

export const GRAD_TOL = H125.GRAD_TOL;
const STEP_TOL = H125.STEP_TOL;
export const STEPS = 3;
const ITERS = 20;
export const DIFFER = 100 * H125.GRAD_TOL;

/** The step kernel without H131's block: what H125 shipped, for check 2's bitwise comparison. */
export function withoutExactBlock(code = STEP_WGSL) {
    const out = code.replace(/\n[ ]*\/\/ H131:[^\n]*\n[ ]*\/\/[^\n]*\n[ ]*if \(S\.p\d != 0\.0\) \{[\s\S]*?\n[ ]{12}\}/, "");
    if (out === code) throw new Error("headToHead131: H131's block not found in the step kernel");
    return out;
}

/** DRAPE's step-20 state reached by H101's reference: { model, scene, x, v, problem (its step problem at 20) }. */
export function drapeAt20() {
    const scene = X96.sceneOf("DRAPE"), model = X96.modelOf(scene);
    let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
    for (let n = 0; n < 20; n++) { const q = X96.stepProblem(scene, x, v, n), r = X96.lbfgs(model, q.ctx, q.x0, X96.REFERENCES.h101); for (let i = 0; i < x.length; i++) v[i] = (r.x[i] - x[i]) / X96.DT; x = r.x; }
    return { scene, model, x, v, problem: X96.stepProblem(scene, x, v, 20) };
}

const rel = (a, b) => { let big = 0, err = 0, fin = true; for (let i = 0; i < a.length; i++) { big = Math.max(big, Math.abs(a[i])); err = Math.max(err, Math.abs(a[i] - b[i])); if (!Number.isFinite(b[i])) fin = false; } return fin ? err / big : Infinity; };
const same = (a, b) => a.length === b.length && a.every((q, i) => Object.is(q, b[i]));

/** Checks 1-3. binds: { exact, nedo, plain } -- bind(model, graph) on the current kernel with each gradient, and on the
 *  kernel without the block. cases: [{ case, model, x, ctx }], the contact case first. */
export async function gradients(binds, cases) {
    const rows = [];
    for (const c of cases) {
        const g = meshGraph(c.model.n, c.model.edges), at = async (b) => { const s = b(c.model, g); const r = await s.gradientAt(c.x, c.ctx); if (s.destroy) s.destroy(); return r; };
        const ex = await at(binds.exact), nd = await at(binds.nedo), pl = await at(binds.plain);
        const cpu = evaluate(c.model, c.x, c.ctx, { gradient: "exact" }).grad;
        rows.push({ case: c.case, contacts: H125.contactsOf(c.model, c.x, c.ctx), rel: rel(cpu, ex), offIsPlain: same(nd, pl), exactIsNedo: same(ex, nd), exactVsNedo: rel(nd, ex) });
    }
    return rows;
}

/** Check 4: STEPS steps from DRAPE step 20 on both sides. bindExact(model, graph) -> resident sim with the exact gradient. */
export async function steps(bindExact, W, d20 = drapeAt20(), k = ITERS, n = STEPS) {
    const { scene, model } = d20, graph = meshGraph(model.n, model.edges), fast = makeFastForward(W, model.n, graph), sim = bindExact(model, graph);
    const a = createState(Float64Array.from(d20.x), Float64Array.from(d20.v)), b = createState(Float64Array.from(d20.x), Float64Array.from(d20.v));
    const maxDiff = []; let finite = true, pins = true;
    for (let s = 0; s < n; s++) {
        const ctx = (st) => ({ dt: X96.DT, gravity: scene.gravity, planes: scene.planesAt(st.positions), pinTargets: scene.pinTargets((20 + s + 1) * X96.DT) });
        step(a, model, ctx(a), { iterations: k, weights: W, graph, gradient: "exact", forward: (i, p) => fast(i, p) });
        await sim.step(b, ctx(b), { iterations: k });
        let e = 0; for (let i = 0; i < a.positions.length; i++) e = Math.max(e, Math.abs(a.positions[i] - b.positions[i]));
        maxDiff.push(e); finite = finite && b.positions.every(Number.isFinite);
        const t = scene.pinTargets((20 + s + 1) * X96.DT); pins = pins && scene.pins.every((q, r) => [0, 1, 2].every((j) => b.positions[3 * q + j] === t[3 * r + j]));
    }
    if (sim.destroy) sim.destroy();
    return { steps: n, iterations: k, maxDiff, finite, pins, contacts: H125.contactsOf(model, d20.problem.x0, d20.problem.ctx) };
}

export function checks(grad, st) {
    const contact = grad[0], rest = grad.slice(1);
    const c1 = grad.every((r) => r.rel <= GRAD_TOL), c2 = grad.every((r) => r.offIsPlain) && rest.every((r) => r.contacts === 0 && r.exactIsNedo);
    const c3 = contact.contacts > 0 && contact.exactVsNedo > DIFFER, c4 = st.maxDiff.every((e) => e <= STEP_TOL) && st.finite && st.pins;
    return { c1, c2, c3, c4, weighed: c1 && c2 && c3 && c4 };
}
