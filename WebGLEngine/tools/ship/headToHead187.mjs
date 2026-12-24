// WebGLEngine/tools/ship/headToHead187.mjs -- Round H187 (brain/HEAD_TO_HEAD.md)
// ---------------------------------------------------------------------------------------------------------------
// BODIES THAT TOUCH EACH OTHER. H178's soft and rigid bodies met the floor only; here five boxes fall into a stack, six tumble onto a heap and one
// soft block lands on another. Is the contact sound under both solvers, and is NeDO still closer than L-BFGS at the same number of iterations?
// The bodies, the solvers' steps and the reference are H178's (runScene with our own worlds, its opts.model / world / stride / watch).
// ---------------------------------------------------------------------------------------------------------------
import * as H78 from "./headToHead178.mjs";
import * as R from "../../physics/learned/nedoRigid.mjs";
import * as B from "../../physics/learned/nedoSoftBody.mjs";
import { deepestOverlap, boxContacts } from "../../physics/learned/nedoBoxContact.mjs";
import { intersections } from "../../physics/xpbd/clothSelfContact.mjs";

export const SCENES = Object.freeze(["STACK", "HEAP", "BLOCKS"]), RIGID = Object.freeze(["STACK", "HEAP"]), ITERS = H78.ITERS;
export const STEPS = Object.freeze({ STACK: 720, HEAP: 720, BLOCKS: 120 }), STRIDE = Object.freeze({ STACK: 6, HEAP: 6, BLOCKS: 4 });
export const CONVERGED = 0.995, NEGATIVE = -1e-6, GRADIENT = 1e-5, TOUCHED = 0.1, DEEPER = 1.5, DEEPER_BY = 1e-3, LEVEL = 0.08, STILL = 0.1, WHOLE = "LBFGS-2000";
/** NeDO and L-BFGS at 5, 10 and 20 iterations; and, for the boxes, L-BFGS run to its end: the depth the contact law itself allows. */
export const armsOf = (scene) => [...(RIGID.includes(scene) ? ["RIGID"] : ["RELEASED"]), "LBFGS"].flatMap((a) => ITERS.map((k) => `${a}-${k}`)).concat(RIGID.includes(scene) ? [WHOLE] : []);
const NEDO = (scene, k) => `${RIGID.includes(scene) ? "RIGID" : "RELEASED"}-${k}`;

// ---------- the bodies ----------
export const worldOf = (scene, options) => (scene === "STACK" ? R.stackWorld(options) : R.heapWorld(options));
export const BLOCKS = Object.freeze({ cells: 3, cell: 0.03, lift: 0.006, drop: 0.04, turn: [0.2, 0.3, 0.1], aside: [0.02, 0.01], young: 3e4 });
/** One soft model of two blocks, the second turned and dropped onto the first; touch false leaves the contact between surfaces out. */
export function blocksModel(touch = true, { cells, cell, lift, drop, turn, aside, young } = BLOCKS) {
    const rest = [], tets = []; let n = 0, low = lift;
    for (const [i, t] of [[0, [0, 0, 0]], [1, turn]]) {
        const q = R.expq(t), g = B.tetGrid(cells, cells, cells, cell, (p) => R.rotate(q, p)), ys = g.rest.filter((_, k) => k % 3 === 1), lo = Math.min(...ys);
        for (let k = 0; k < g.rest.length; k += 3) rest.push(g.rest[k] + aside[0] * i, g.rest[k + 1] - lo + low, g.rest[k + 2] + aside[1] * i);
        for (const v of g.tets) tets.push(v + n);
        n += g.rest.length / 3; low += Math.max(...ys) - lo + drop;
    }
    const { poisson, density, friction, contactStiffness } = H78.SOFT, m = B.softModel(Float64Array.from(rest), Int32Array.from(tets), new Uint8Array(n), { young, poisson, density, friction, contactStiffness });
    return touch ? Object.assign(m, { touch: B.surfaceContact(m) }) : m;
}
export const crossings = (model, x) => { const t = model.touch ?? B.surfaceContact(model); return intersections(x, t.faces, t.edges, t.filter).all; };

// ---------- a scene ----------
/** H178's runScene on our bodies, each arm with what it did to the contact: { touched (share of steps), deepest (m), crossed, heights, speed }. */
export function runScene(scene, weights, opts = {}) {
    const rigid = RIGID.includes(scene), steps = opts.steps ?? STEPS[scene], model = rigid ? null : blocksModel(), world = rigid ? worldOf(scene) : null, seen = {};
    const watch = (id) => {
        const s = seen[id] = { steps: 0, touching: 0, deepest: 0, crossed: 0, heights: [], speed: 0 };
        return (state) => {
            s.steps++;
            if (rigid) {
                s.touching += boxContacts(world.half, state.pos, state.quat, world.cfg.band).length > 0 ? 1 : 0; s.deepest = Math.max(s.deepest, deepestOverlap(world.half, state.pos, state.quat));
                s.heights = world.half.map((_, b) => state.pos[3 * b + 1]); s.speed = Math.max(...state.vel.map(Math.abs));
            } else {
                const half = model.n / 2, mean = (a) => { let t = 0; for (let i = a; i < a + half; i++) t += state.positions[3 * i + 1]; return t / half; };
                s.crossed = Math.max(s.crossed, crossings(model, state.positions)); s.heights = [mean(0), mean(half)]; s.speed = Math.max(...state.velocity.map(Math.abs));
                s.touching += B.softEnergy(model, state.positions, { ...H78.softContext(state.positions), inertial: state.positions, current: state.positions, clothPairs: model.touch.detect(state.positions) }).terms.cloth_contact > 0 ? 1 : 0;
            }
        };
    };
    const res = H78.runScene(scene, weights, { steps, stride: opts.stride ?? STRIDE[scene], arms: opts.arms ?? armsOf(scene), log: opts.log, watch, ...(rigid ? { world: () => worldOf(scene) } : { model }) });
    for (const id of Object.keys(res.arms)) { const { steps: n, touching, ...rest } = seen[id]; res.arms[id].contact = { touched: touching / n, ...rest }; }
    return res;
}
/** Two boxes, or the two blocks, through each other when contact is left out: what the contact has to prevent. */
export function without(scene, steps = STEPS[scene]) {
    if (!RIGID.includes(scene)) { const m = blocksModel(false), s = H78.softStart(m), nets = H78.softForwards(m, {}); let most = 0; for (let k = 0; k < steps; k++) { H78.softAdvance(m, nets, s, "LBFGS", 20); if (k % 10 === 9) most = Math.max(most, crossings(m, s.positions)); } return { crossed: most }; }
    const w = worldOf(scene, { collide: false }), s = R.rigidState(w); let deepest = 0; for (let k = 0; k < steps; k++) { H78.rigidAdvance(w, null, s, "LBFGS", 20); deepest = Math.max(deepest, deepestOverlap(w.half, s.pos, s.quat)); } return { deepest };
}

// ---------- grading ----------
const worst = (E, D, n, h) => { let bad = 0, size = 0; for (let i = 0; i < n; i++) { bad = Math.max(bad, Math.abs(D(i, h) / (2 * h) - E.grad[i])); size = Math.max(size, Math.abs(E.grad[i])); } return bad / size; };
/** The largest relative error of each energy's gradient against central differences, at a state where bodies press and slide on each other. */
export function gradientAgreement() {
    const out = { pressed: {} };
    for (const scene of RIGID) {
        const w = worldOf(scene), s = R.rigidState(w); for (let k = 0; k < (scene === "STACK" ? 60 : 110); k++) H78.rigidAdvance(w, null, s, "LBFGS", 60);
        const p = R.rigidProblem(w, s), at = R.moved(s.pos, s.quat, Float64Array.from({ length: 6 * w.n }, (_, i) => 3e-4 * Math.sin(3 * i + 1))), E = R.rigidEnergy(w, at.pos, at.quat, p.ctx), bare = R.rigidEnergy(w, at.pos, at.quat, { ...p.ctx, contacts: [] });
        const to = (i, v) => { const d = new Float64Array(6 * w.n); d[i] = v; return R.moved(at.pos, at.quat, d); };
        out[scene] = worst(E, (i, h) => R.rigidDifference(w, to(i, h), to(i, -h), p.ctx), 6 * w.n, 1e-7); out.pressed[scene] = E.terms.contact > bare.terms.contact && E.terms.friction > bare.terms.friction;
    }
    const m = blocksModel(), x = m.rest.slice(), half = m.n / 2; for (let i = half; i < m.n; i++) x[3 * i + 1] -= BLOCKS.drop - 0.0015;
    const cur = x.map((v, i) => v + 2e-4 * Math.sin(5 * i)), ctx = { ...H78.softContext(x), inertial: x.map((v, i) => v + 1e-3 * Math.cos(3 * i)), current: cur, clothPairs: m.touch.wide(x) }, E = B.softEnergy(m, x, ctx, { gradient: "exact" });
    out.BLOCKS = worst(E, (i, h) => { const a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h; return B.softDifference(m, a, b, ctx); }, x.length, 1e-7); out.pressed.BLOCKS = E.terms.cloth_contact > 0 && E.terms.cloth_friction > 0;
    return out;
}
export const medianGap = H78.medianGap;
const pct = (v) => (100 * v).toFixed(2) + "%", mm = (v) => (1000 * v).toFixed(2) + " mm";
/** res: { STACK, HEAP, BLOCKS } of runScene; g: gradientAgreement() */
export function checksOf(res, g) {
    const all = SCENES.flatMap((s) => (res[s] ? Object.entries(res[s].arms).map(([id, a]) => ({ s, id, a })) : [])), whole = SCENES.every((s) => res[s] && res[s].steps === STEPS[s] && armsOf(s).every((id) => res[s].arms[id]));
    const rate = (s) => { const l = all.filter((v) => v.s === s); return l.reduce((n, v) => n + v.a.converged, 0) / l.reduce((n, v) => n + v.a.solves, 0); };
    return [
        { name: "each energy's gradient matches central differences to 1e-5 where bodies press and slide on each other", ok: SCENES.every((s) => g[s] <= GRADIENT && g.pressed[s]), detail: SCENES.map((s) => `${s} ${g[s].toExponential(1)}`).join(", ") },
        { name: "the reference converges on at least 99.5% of every scene's solves", ok: whole && SCENES.every((s) => rate(s) >= CONVERGED), detail: SCENES.map((s) => `${s} ${res[s] ? pct(rate(s)) : "n/a"}`).join(", ") },
        { name: "every arm is finite at every step, graded at every registered one, with no gap below -1e-6", ok: whole && all.every(({ s, a }) => a.finite && a.gaps.length === STEPS[s] / STRIDE[s] && a.gaps.every((v) => v === null || v >= NEGATIVE)), detail: `lowest gap ${Math.min(...all.flatMap(({ a }) => a.gaps.filter((v) => v !== null))).toExponential(1)}` },
        { name: "bodies touch each other in at least a tenth of every arm's steps", ok: whole && all.every(({ a }) => a.contact.touched >= TOUCHED), detail: `least ${pct(Math.min(...all.map(({ a }) => a.contact.touched)))}` },
    ];
}
/** The boxes in their start order, each at least 8 cm above the one below, none faster than 0.1 m/s: Newton's own test of this stack. */
export const stands = ({ heights, speed }) => heights.every((h, i) => i === 0 || h - heights[i - 1] > LEVEL) && speed < STILL;
export function partsOf(res) {
    const c = (s, id) => res[s].arms[id].contact, at = (s) => [NEDO(s, 10), "LBFGS-10"], shallow = (s, id) => c(s, id).deepest <= DEEPER * c(s, WHOLE).deepest + DEEPER_BY;
    return [
        { name: "NO PASSING THROUGH", yes: RIGID.every((s) => at(s).every((id) => shallow(s, id))) && at("BLOCKS").every((id) => c("BLOCKS", id).crossed === 0) },
        { name: "THE STACK STANDS", yes: at("STACK").every((id) => stands(c("STACK", id))) },
        ...SCENES.map((s) => ({ name: `NEDO AHEAD ON ${s}`, yes: medianGap(res[s].arms[NEDO(s, 10)]) < medianGap(res[s].arms["LBFGS-10"]) })),
    ];
}
export const verdictOf = (res, checks) => (checks.every((c) => c.ok) ? partsOf(res).map((p) => (p.yes ? "" : "NOT: ") + p.name).join("; ") : "NOT WEIGHED");
export function report(res, checks) {
    const f = (v) => (v === null ? "n/a" : Math.abs(v) >= 0.001 ? v.toFixed(4) : v.toExponential(1));
    return [...SCENES.filter((s) => res[s]).flatMap((s) => Object.entries(res[s].arms).map(([id, { contact: c, ...a }]) => `${s} ${id}: median gap ${f(medianGap(a))}; touching ${pct(c.touched)} of steps; ${RIGID.includes(s) ? `deepest ${mm(c.deepest)}` : `${c.crossed} crossings at most`}; ends at ${c.heights.map((h) => h.toFixed(3)).join(" ")} m, fastest ${c.speed.toFixed(3)} m/s`)),
        ...checks.map((c, i) => `check ${i + 1} ${c.ok ? "holds" : "FAILS"}: ${c.name} (${c.detail})`), "VERDICT: " + verdictOf(res, checks)];
}
