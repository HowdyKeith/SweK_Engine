// WebGLEngine/tools/ship/headToHead178.mjs -- Round H178 (brain/HEAD_TO_HEAD.md): NeDO on soft bodies and rigid bodies.
// Four scenes, each arm on its own trajectory, every step graded against a converged minimiser of that arm's own step problem. The gate is
// headToHead178-selfcheck.mjs, the command headToHead178Cmd.mjs. Reads nothing from disk: the weights are handed in.
import { lbfgs, REFERENCES, quantile } from "./headToHead96.mjs";
import * as B from "../../physics/learned/nedoSoftBody.mjs";
import * as R from "../../physics/learned/nedoRigid.mjs";
import { meshGraph } from "../../physics/learned/nedoNet.mjs";
import { createState, step } from "../../physics/learned/nedoSolver.mjs";
import { makeBestForward } from "../../physics/learned/nedoNetSimd.mjs";

export const SCENES = Object.freeze(["SOFT", "STIFF", "CHAIN", "TUMBLE"]), ITERS = Object.freeze([5, 10, 20]);
export const STEPS = Object.freeze({ SOFT: 90, STIFF: 90, CHAIN: 240, TUMBLE: 150 });
export const FLOOR_J = 1e-9, NEGATIVE = -1e-6, CONVERGED = 0.995, HINGE_BAR = 5e-3, SOFT_DT = 1 / 300;
const G = 9.81;
const isSoft = (scene) => scene === "SOFT" || scene === "STIFF";
export const armsOf = (scene) => (isSoft(scene) ? ["RELEASED", "LOCAL", "LBFGS"] : ["RIGID", "LBFGS"]).flatMap((a) => ITERS.map((k) => `${a}-${k}`));

// ---------- the soft block ----------
export const SOFT = Object.freeze({ cells: 5, cell: 0.03, lift: 0.03, tilt: [0.3, 0, 0.2], poisson: 0.3, density: 600, friction: 0.6, contactStiffness: 1e4, young: Object.freeze({ SOFT: 3e4, STIFF: 6e5 }) });
/** A block of cells^3 cells turned by tilt, its lowest corner `lift` above the floor. */
export function blockModel(young, { cells, cell, lift, tilt, ...material } = SOFT) {
    const q = R.expq(tilt), g = B.tetGrid(cells, cells, cells, cell, (p) => R.rotate(q, p)); let low = Infinity;
    for (let i = 1; i < g.rest.length; i += 3) low = Math.min(low, g.rest[i]);
    for (let i = 1; i < g.rest.length; i += 3) g.rest[i] += lift - low;
    return B.softModel(g.rest, g.tets, new Uint8Array(g.rest.length / 3), { ...material, young });
}
/** The two soft networks for one model, as nedoSolver's opts.forward; a weight set not handed in has none. */
export function softForwards(model, weights) {
    const graph = meshGraph(model.n, model.edges);
    return { graph, RELEASED: weights.released && makeBestForward(weights.released, model.n, graph), LOCAL: weights.local && B.localForward(makeBestForward(B.expandLocal(weights.local), model.n, graph), model.rest, B.restFrames(model.rest, model.surface), graph) };
}
export const softContext = (x) => ({ dt: SOFT_DT, gravity: G, planes: B.floorPlanes(x) });
/** A converged minimum: L-BFGS as in H101, then again from where that ended with steps judged by gradients, E(a) - E(b) = (g(a) + g(b)).(a - b)/2,
 *  because near the bottom an energy difference is mostly rounding. bench: { evaluate, difference }. */
function minimise(model, ctx, from, bench, reference = "h101") {
    const base = REFERENCES[reference]; if (!base) throw new Error(`minimise: no reference called ${reference}`);
    const first = lbfgs(model, ctx, from, { ...base, stall: 30 }, bench); if (first.atTolerance) return first;
    const seen = [], at = (x) => { let e = seen.find((s) => s.x.every((v, i) => v === x[i])); if (!e) { e = { x: Float64Array.from(x), v: bench.evaluate(x) }; seen.unshift(e); seen.length = Math.min(seen.length, 3); } return e.v; };
    const flat = (a, b) => { const g = at(a).grad, h = at(b).grad; let t = 0; for (let i = 0; i < a.length; i++) if (!model.pinned[Math.floor(i / 3)]) t += 0.5 * (g[i] + h[i]) * (a[i] - b[i]); return t; };
    const second = lbfgs(model, ctx, first.x, { ...base, stall: 60, maxIterations: 2000 }, { evaluate: at, difference: flat });
    let best = second.gmax < first.gmax ? second : first;
    // H193: when neither CONVERGED (H116's own trigger), a reference with a fallback (H116's: memory 400, 20 restarts, stall 2000) goes on from the better of
    // the two. H101's reference has none and is the default, so every round recorded before H193 minimises exactly as it did.
    if (!best.converged && base.fallback) { const third = lbfgs(model, ctx, best.x, base.fallback, { evaluate: at, difference: flat }); if (third.gmax < best.gmax) best = { ...third, rescued: third.converged }; }
    return best;
}
// H188: without surface contact the flat energy answers, the same numbers bit for bit
const flats = new WeakMap();
const softBench = (model, ctx) => {
    if (model.touch) return { evaluate: (y) => B.softEnergy(model, y, ctx, { gradient: "exact" }), difference: (a, b) => B.softDifference(model, a, b, ctx) };
    if (!flats.has(model)) flats.set(model, B.flatSoft(model));
    return flats.get(model)(ctx);
};

/** One step of the soft body, in place: kind RELEASED or LOCAL (NeDO with those weights), LBFGS, or REPLAY (nets.replay(x) says where it ended: H188 grades
 *  the device's steps with it). Returns the step's problem. The lab's step too. */
export function softAdvance(model, nets, state, kind, K) {
    const x = state.positions, v = state.velocity, common = { graph: nets.graph, energy: B.softEnergy, gradient: "exact", selfContact: model.touch || null }, planes = softContext(x);
    const inertial = x.map((p, i) => p + SOFT_DT * v[i]), ctx = { ...planes, inertial, current: x, ...(model.touch ? { clothPairs: model.touch.wide(x) } : {}) }, bench = softBench(model, ctx);
    if (kind === "LBFGS") {
        if (model.touch) state.reference = state.pairs = null;   // H187: the start is limited by the pairs at this step's own positions
        // NeDO's own start point (its step with no iterations), then K accepted L-BFGS steps
        const from = step(state, model, planes, { ...common, iterations: 0 }).positions, y = lbfgs(model, ctx, from, { ...REFERENCES.h101, maxIterations: K }, bench).x;
        state.positions = y; state.velocity = y.map((p, i) => (p - x[i]) / SOFT_DT);
    } else if (kind === "REPLAY") { const y = nets.replay(x); state.velocity = y.map((p, i) => (p - x[i]) / SOFT_DT); state.positions = y; }
    else step(state, model, planes, { ...common, iterations: K, forward: nets[kind] });
    return { ctx, inertial, bench };
}
export const softStart = (model) => createState(model.rest, new Float64Array(3 * model.n));
function softArm(model, nets, id, watch, reference = "h101") {
    const [kind, k] = id.split("-"), state = softStart(model); let least = Infinity;
    return {
        step(grade = true) {
            const { ctx, inertial, bench } = softAdvance(model, nets, state, kind, Number(k)); if (watch) watch(state); if (!grade) return { finite: state.positions.every(Number.isFinite) };
            least = Math.min(least, B.leastVolume(model, state.positions));
            const ref = [model.touch ? ctx.current : inertial, state.positions].map((s) => minimise(model, ctx, s, bench, reference)).reduce((a, b) => (bench.difference(b.x, a.x) < 0 ? b : a));
            return { above: bench.difference(state.positions, ref.x), room: bench.difference(inertial, ref.x), converged: ref.converged, gmax: ref.gmax, rescued: !!ref.rescued, finite: state.positions.every(Number.isFinite), ref: ref.x };
        },
        sound: () => ({ least }), end: () => Array.from(state.positions),
    };
}

// ---------- the rigid scenes ----------
export const worldOf = (scene) => (scene === "CHAIN" ? R.chainWorld() : R.tumbleWorld());
/** L-BFGS over six numbers per body (cfg null: minimise()), turns measured in tenths of a metre so both kinds of number are lengths. made: the same
 *  energy written another way (H194's flat one, nedoRigidFast.mjs), handed in; null is rigidEnergy, as it was. */
export function rigidLbfgs(world, problem, from, cfg = null, made = null) {
    const S = 0.1, flat = { n: 2 * world.n, pinned: new Uint8Array(2 * world.n), vertexMass: Float64Array.from({ length: 2 * world.n }, (_, i) => world.mass[i >> 1]) }, real = (y) => y.map((v, i) => (i % 6 > 2 ? v / S : v));
    const at = (y) => R.moved(from.pos, from.quat, real(y)), evaluate = (y) => {
        const p = at(y), e = R.rigidEnergy(world, p.pos, p.quat, problem.ctx), z = real(y);
        // the derivative by the rotation vector itself: the world torque through the left Jacobian's transpose
        for (let b = 0; b < world.n; b++) { const w = Array.from(z.subarray(6 * b + 3, 6 * b + 6)), t = Array.from(e.grad.subarray(6 * b + 3, 6 * b + 6)); R.leftJacobianT(w, t).forEach((v, c) => { e.grad[6 * b + 3 + c] = v / S; }); }
        return e;
    };
    const bench = made ?? { evaluate, difference: (a, b) => R.rigidDifference(world, at(a), at(b), problem.ctx) }, zero = new Float64Array(6 * world.n), r = cfg ? lbfgs(flat, { dt: world.cfg.dt }, zero, cfg, bench) : minimise(flat, { dt: world.cfg.dt }, zero, bench);
    return { ...r, pose: at(r.x) };
}
/** One step of the rigid world, in place: kind RIGID (NeDO rigid) or LBFGS. Returns the problem and the pose it ended at. The lab's step too. */
export function rigidAdvance(world, W, state, kind, K) {
    const problem = R.rigidProblem(world, state), pose = kind === "RIGID" ? R.rigidIterate(world, state, problem, W, K) : rigidLbfgs(world, problem, problem.start, { ...REFERENCES.h101, maxIterations: K }).pose;
    R.rigidFinish(world, state, pose); return { problem, pose };
}
/** The lower of two solves; where the lower one did not converge and the other did, at the same energy to within EVEN_J, the one that did (H191: a solve
 *  that stalls a hair above the tolerance beside one that met it is the same minimum, not a miss). difference(b, a) is E(b) - E(a). */
export const EVEN_J = 1e-13;
export function pickReference([a, b], difference) { const d = difference(b, a), [low, other] = d < 0 ? [b, a] : [a, b]; return !low.converged && other.converged && Math.abs(d) <= EVEN_J ? other : low; }
function rigidArm(world, weights, id, watch) {
    const [kind, k] = id.split("-"), state = R.rigidState(world); let open = 0;
    return {
        step(grade = true) {
            const { problem, pose } = rigidAdvance(world, weights.rigid, state, kind, Number(k)); if (watch) watch(state); if (!grade) return { finite: pose.pos.every(Number.isFinite) && pose.quat.every(Number.isFinite) };
            const E = (a, b) => R.rigidDifference(world, a, b, problem.ctx), ref = pickReference([problem.target, pose].map((s) => rigidLbfgs(world, problem, s)), (b, a) => E(b.pose, a.pose));
            const out = { above: E(pose, ref.pose), room: E(problem.target, ref.pose), converged: ref.converged, gmax: ref.gmax, finite: pose.pos.every(Number.isFinite) && pose.quat.every(Number.isFinite) };
            open = Math.max(open, R.openHinge(world, state)); return out;
        },
        sound: () => ({ open }), end: () => [...state.pos, ...state.quat],
    };
}

// ---------- a scene ----------
/** weights: { released, local, rigid }. { scene, steps, arms: { id: { gaps (null where a step has nothing to solve), solves, converged, finite, sound, end } } }
 *  H187 and H188 hand in their own: opts.model (a soft model) or opts.world (makes a rigid world), opts.stride (grade every so many steps), opts.watch(id) -> a function of the state after each step. */
export function runScene(scene, weights, opts = {}) {
    const steps = opts.steps ?? STEPS[scene], arms = {}, model = opts.model ?? (isSoft(scene) ? blockModel(SOFT.young[scene]) : null), stride = opts.stride ?? 1, nets = model && { ...softForwards(model, weights), replay: opts.replay };
    for (const id of opts.arms ?? armsOf(scene)) {
        const watch = opts.watch && opts.watch(id), arm = model ? softArm(model, nets, id, watch, opts.reference) : rigidArm(opts.world ? opts.world() : worldOf(scene), weights, id, watch), o = { gaps: [], solves: 0, converged: 0, gmax: 0, finite: true };
        for (let n = 0; n < steps && o.finite; n++) { const grade = n % stride === stride - 1, s = arm.step(grade); o.finite = s.finite; if (!grade) continue; o.solves++; o.gmax = Math.max(o.gmax, s.gmax); if (s.converged) o.converged++; if (s.rescued) o.rescued = (o.rescued || 0) + 1; o.gaps.push(gapOf(s)); }
        arms[id] = { ...o, sound: arm.sound(), end: arm.end() }; if (opts.log) opts.log(`${scene} ${id} median gap ${medianGap(arms[id])} converged ${o.converged}/${o.solves} worst gradient ${o.gmax.toExponential(1)}`);
    }
    return { scene, steps, arms };
}
export const gapOf = ({ above, room }) => (room > FLOOR_J ? above / room : null);
export const medianGap = (arm) => quantile(arm.gaps.filter((g) => g !== null).sort((a, b) => a - b), 0.5);

// ---------- grading ----------
/** res: { SOFT, STIFF, CHAIN, TUMBLE } of runScene; held: { networks, gradients } from the gate's two agreement tests. */
export function checksOf(res, held) {
    const all = SCENES.flatMap((s) => (res[s] ? Object.entries(res[s].arms).map(([id, a]) => ({ s, id, a })) : [])), whole = SCENES.every((s) => res[s] && res[s].steps === STEPS[s] && armsOf(s).every((id) => res[s].arms[id]));
    const rate = (s) => { const l = all.filter((v) => v.s === s); return l.reduce((n, v) => n + v.a.converged, 0) / l.reduce((n, v) => n + v.a.solves, 0); };
    return [
        { name: "the networks reproduce Newton's recorded tensors: step within 1e-4, log scale within 1e-4", ok: held.networks <= 1e-4, detail: held.networks.toExponential(1) },
        { name: "both gradients match central differences to 1e-5", ok: held.gradients <= 1e-5, detail: held.gradients.toExponential(1) },
        { name: "the reference converges on at least 99.5% of every scene's solves", ok: whole && SCENES.every((s) => rate(s) >= CONVERGED), detail: SCENES.map((s) => `${s} ${res[s] ? (100 * rate(s)).toFixed(2) : "n/a"}%`).join(", ") },
        { name: "every arm is finite at every registered step and no gap is below -1e-6", ok: whole && all.every(({ s, a }) => a.finite && a.gaps.length === STEPS[s] && a.gaps.every((g) => g === null || g >= NEGATIVE)), detail: `lowest gap ${Math.min(...all.flatMap(({ a }) => a.gaps.filter((g) => g !== null))).toExponential(1)}` },
    ];
}
export function verdictOf(res, checks) {
    if (!checks.every((c) => c.ok)) return "NOT WEIGHED";
    const m = (s, id) => medianGap(res[s].arms[id]), under = (scenes, a, b) => scenes.every((s) => m(s, a) < m(s, b)), soft = ["SOFT", "STIFF"], rigid = ["CHAIN", "TUMBLE"];
    const sound = soft.every((s) => ["RELEASED-10", "LOCAL-10"].every((id) => res[s].arms[id].sound.least > 0)) && rigid.every((s) => res[s].arms["RIGID-10"].sound.open < HINGE_BAR);
    return [under(soft, "RELEASED-10", "LBFGS-10") ? "SOFT AHEAD" : "SOFT NOT AHEAD", under(soft, "LOCAL-10", "RELEASED-10") ? "LOCAL BETTER" : "LOCAL NOT BETTER", under(rigid, "RIGID-10", "LBFGS-10") ? "RIGID AHEAD" : "RIGID NOT AHEAD", sound ? "SOUND" : "NOT SOUND"].join("; ");
}

// ---------- the two agreement tests (checks 1 and 2) ----------
const worst = (a, b) => a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0), size = (a) => a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
/** Newton's recorded tensors (physics/learned/nedo/nedo-bodies-parity.json) against our networks: { soft, rigid, features, ringCost } */
export function networkAgreement(P, weights, run = (W, n, graph) => makeBestForward(W, n, graph)) {
    const D = P.deformable, rest = Float64Array.from(D.rest), n = rest.length / 3, frames = B.restFrames(rest, Int32Array.from(D.faces), D.up_axis), graph = meshGraph(n, D.mesh_edges), W = B.expandLocal(weights.local);
    let soft = 0, fit = 0, off = 0;
    for (const it of D.iterations) {
        const ours = B.framesAt(rest, frames, graph, Float64Array.from(it.positions));
        for (let i = 0; i < n; i++) { const a = Array.from(ours.subarray(9 * i, 9 * i + 9)), b = it.frames.slice(9 * i, 9 * i + 9); if (worst(a, b) > 1e-4) { off++; fit = Math.max(fit, ringCost(rest, frames, graph, it.positions, i, a) - ringCost(rest, frames, graph, it.positions, i, b)); } }
        for (const g of new Set(D.node_ids)) {
            const ids = [...D.node_ids.keys()].filter((i) => D.node_ids[i] === g), at = new Map(ids.map((v, i) => [v, i])), pick = (a, w = 3) => Float64Array.from(ids.flatMap((i) => Array.from(a.slice(w * i, w * i + w)))), pinned = Uint8Array.from(ids, (i) => (D.pinned[i] ? 1 : 0)), part = ids.map((i) => graph[i].map((u) => at.get(u)));
            const o = B.localForward(run(W, ids.length, part), pick(rest), null, part, () => pick(it.frames, 9))({ gradient: pick(it.gradient), lastGradient: pick(it.last_gradient), lastUpdate: pick(it.last_update), logScale: it.log_scale.slice(3 * g, 3 * g + 3), positions: pick(it.positions) }, pinned, part);
            const free = (a) => a.filter((_, i) => !pinned[Math.floor(i / 3)]), e = free(pick(it.update)); soft = Math.max(soft, worst(free(o.update), e) / size(e), Math.abs(o.logScale[0] - it.new_log_scale[3 * g]));
        }
    }
    const Q = P.rigid, b = Q.kinematic.length, cut = (a, w, o) => Float64Array.from({ length: 6 * b }, (_, i) => a[w * Math.floor(i / 6) + o + (i % 6)]), past = [{ gradient: Q.last_gradient, direction: Q.last_update }, ...[0, 12].map((o) => ({ gradient: cut(Q.older, 24, o), direction: cut(Q.older, 24, o + 6) }))];
    const f = R.rigidFeatures(Q.gradient, past, Q.kinematic, Q.object), pairs = Array.from({ length: Q.pairs.length / 2 }, (_, i) => Q.pairs.slice(2 * i, 2 * i + 2)), r = R.rigidNetwork(weights.rigid, f, R.bodyGraph(b, pairs), Q.world, Q.log_scale);
    return { soft, rigid: Math.max(worst(r.direction, Q.direction), worst(r.logScale, Q.new_log_scale)), features: worst(f, Q.features), framesOff: off, frames: D.iterations.length * n, fit };
}
/** How badly frame A (by row) turns vertex i's rest neighbourhood onto its current one: the sum of squares the fit minimises. */
function ringCost(rest, frames, graph, x, i, A) {
    const Rm = [0, 1, 2].map((p) => [0, 1, 2].map((q) => [0, 1, 2].reduce((s, c) => s + A[3 * p + c] * frames[9 * i + 3 * q + c], 0))), ring = graph[i].map((u) => [0, 1, 2].map((q) => [rest[3 * u + q] - rest[3 * i + q], x[3 * u + q] - x[3 * i + q]])), mean = [0, 1, 2].map((q) => [0, 1].map((k) => ring.reduce((s, r) => s + r[q][k], 0) / ring.length));
    return ring.reduce((s, r) => s + [0, 1, 2].reduce((t, p) => t + (Rm[p].reduce((v, m, q) => v + m * (r[q][0] - mean[q][0]), 0) - (r[p][1] - mean[p][1])) ** 2, 0), 0);
}
/** The largest relative error of the three gradients against central differences, at states with contact, sliding and stretched hinges. */
export function gradientAgreement() {
    let s = 7; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296 - 0.5; }, out = {}, model = blockModel(SOFT.young.SOFT, { ...SOFT, cells: 2, lift: -0.004 });
    const x = model.rest.map((v) => v + 0.004 * rnd()), ctx = { ...softContext(x), inertial: x.map((v) => v + 0.002 * rnd()), current: x.map((v) => v + 0.0002 * rnd()) }, g = B.softEnergy(model, x, ctx, { gradient: "exact" }), h = 1e-7; let bad = 0;
    for (let i = 0; i < x.length; i++) { const a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h; bad = Math.max(bad, Math.abs(B.softDifference(model, a, b, ctx) / (2 * h) - g.grad[i])); }
    out.SOFT = bad / size(g.grad); out.softContact = g.terms.body_contact > 0 && g.terms.body_friction > 0 && g.terms.elastic > 0;
    for (const scene of ["CHAIN", "TUMBLE"]) {
        const world = worldOf(scene), st = R.rigidState(world); if (world.floor) for (let b = 0; b < world.n; b++) st.pos[3 * b + 1] = 0.06; st.vel = st.vel.map(rnd); st.spin = st.spin.map(() => 4 * rnd());
        const p = R.rigidProblem(world, st), at = R.moved(p.target.pos, p.target.quat, Float64Array.from({ length: 6 * world.n }, () => 0.004 * rnd())), E = R.rigidEnergy(world, at.pos, at.quat, p.ctx); bad = 0;
        for (let i = 0; i < 6 * world.n; i++) { const d = new Float64Array(6 * world.n), to = (v) => { d[i] = v; return R.moved(at.pos, at.quat, d); }; bad = Math.max(bad, Math.abs(R.rigidDifference(world, to(h), to(-h), p.ctx) / (2 * h) - E.grad[i])); }
        out[scene] = bad / size(E.grad); if (world.floor) out.rigidContact = E.terms.contact > 0 && E.terms.friction > 0;
    }
    return out;
}
export function report(res, checks) {
    const f = (v) => (v === null ? "n/a" : Math.abs(v) >= 0.001 ? v.toFixed(4) : v.toExponential(1));
    return [...SCENES.filter((s) => res[s]).flatMap((s) => Object.entries(res[s].arms).map(([id, a]) => `${s} ${id}: median gap ${f(medianGap(a))} over ${a.gaps.filter((g) => g !== null).length} steps; ${a.sound.open === undefined ? "least volume ratio " + f(a.sound.least) : "widest hinge " + (1000 * a.sound.open).toFixed(3) + " mm"}`)),
        ...checks.map((c, i) => `check ${i + 1} ${c.ok ? "holds" : "FAILS"}: ${c.name} (${c.detail})`), "VERDICT: " + verdictOf(res, checks)];
}
