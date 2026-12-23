// WebGLEngine/physics/learned/nedoSolver.mjs -- H97
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S SOLVER STEP: THE LEARNED OPTIMIZER TAKING K STEPS ON THE INCREMENTAL POTENTIAL, IN FLOAT64 JAVASCRIPT.
//
// A port of Solver.prepare / iterate / finish (nedo/solver/solver.py) with DAT's truncation (nedo/collision/dat.py,
// itself adapted from Newton) for the case with NO self-contact pairs -- the only case SweK's port has, since
// self-contact is not ported. github.com/zhojyu/nedo, commit 5f9e94f, Apache-2.0; see physics/learned/nedo/NOTICE.
//
// One step:
//   prepare  -- the inertial prediction x~ = x + dt v; NeDO's "adaptive" start, which lowers it by at most g dt^2
//               when the vertex was slowing in y; pins placed at their targets; the start point walked toward the
//               target through DAT (at most eight snapshot refreshes), or x~ truncated when there is no gravity.
//   iterate  -- K times: the energy gradient at the candidate (NeDO's gradient, physics/xpbd/incrementalPotential.mjs),
//               the network's update, pins re-placed, DAT's truncation, and the history (raw gradient, the move
//               actually taken, the log scale capped at log(0.5 gamma queryRadius)).
//   finish   -- v = (x - x_n) / dt.
// DAT without pairs keeps every vertex inside a ball of radius gamma * queryRadius / 2 around its snapshot and
// refreshes the snapshot when a vertex reaches the ball's edge; the snapshot and the history carry across steps.
// Reads nothing from disk.
// ---------------------------------------------------------------------------------------------------------------
import { evaluate } from "../xpbd/incrementalPotential.mjs";
import { forward } from "./nedoNet.mjs";
import { datFractions } from "../xpbd/clothSelfContact.mjs";

export const NEDO_SOLVER = Object.freeze({ queryRadius: 0.02, gamma: 0.85, initialScale: 1e-4, prepareRefreshes: 8 });

export const datRadius = (cfg = NEDO_SOLVER) => cfg.gamma * cfg.queryRadius * 0.5;
export const maxLogScale = (cfg = NEDO_SOLVER) => Math.log(0.5 * cfg.gamma * cfg.queryRadius);

export function createState(positions, velocity) {
    return { positions: Float64Array.from(positions), velocity: Float64Array.from(velocity), previousVelocity: null, history: null, reference: null };
}

// DAT's _apply_truncation with every fraction 1 (no pairs): returns the positions and whether to refresh.
// H107: fractions (DAT's per-vertex cut from the pairs' separating planes) scale each move first; absent, every
// fraction is 1 and nothing is multiplied, so the no-pairs path is the same arithmetic as before.
export function datProject(reference, proposed, current, radius, fractions = null) {
    const n = current.length / 3, out = new Float64Array(current.length);
    let refresh = false;
    const refreshRadius = radius * (1 - 1e-6);
    for (let i = 0; i < n; i++) {
        const k = 3 * i;
        let dx = proposed[k] - current[k], dy = proposed[k + 1] - current[k + 1], dz = proposed[k + 2] - current[k + 2];
        if (fractions) { const f = fractions[i]; dx *= f; dy *= f; dz *= f; }
        const ox = current[k] - reference[k], oy = current[k + 1] - reference[k + 1], oz = current[k + 2] - reference[k + 2];
        const a = dx * dx + dy * dy + dz * dz, b = 2 * (ox * dx + oy * dy + oz * dz), c = ox * ox + oy * oy + oz * oz - radius * radius;
        let budget = 1;
        if (Math.hypot(ox + dx, oy + dy, oz + dz) > radius && a > 0) {
            const disc = Math.sqrt(Math.max(b * b - 4 * a * c, 0));
            const root = b >= 0 ? -2 * c / Math.max(b + disc, 1e-30) : (-b + disc) / Math.max(2 * a, 1e-30);
            budget = Math.min(Math.max(root, 0), 1);
        }
        out[k] = current[k] + dx * budget; out[k + 1] = current[k + 1] + dy * budget; out[k + 2] = current[k + 2] + dz * budget;
        if (budget < 1 || Math.hypot(out[k] - reference[k], out[k + 1] - reference[k + 1], out[k + 2] - reference[k + 2]) >= refreshRadius) refresh = true;
    }
    return { positions: out, refresh };
}

const placePins = (model, x, targets) => {
    let r = 0;
    for (let i = 0; i < model.n; i++) if (model.pinned[i]) { x[3 * i] = targets[3 * r]; x[3 * i + 1] = targets[3 * r + 1]; x[3 * i + 2] = targets[3 * r + 2]; r++; }
};

// One step. ctx: { dt, gravity, planes (or null), pinTargets (3 per pinned vertex, in vertex order) }.
// opts: { iterations, weights, graph, trace, forward } -- trace(k, candidate) is called after every iteration.
// H127: opts.forward(input, pinned, graph), optional, runs the network in step() instead of nedoNet.forward -- the
// lab's CPU path and the cloth proposer hand in nedoNetFast's, bit-identical to forward (H126 checks 1-2) and 2.2x
// faster (H127).
// The step's body is ONE generator that yields each network call ({ input, pinned, graph }) and is resumed with its
// output; step() answers with the float64 port, stepAsync() with an awaited network (H98: the WGSL one), so the two
// share every line of NeDO's iteration and differ only in who runs the network.
export function step(state, model, ctx, opts) {
    const g = stepBody(state, model, ctx, opts);
    let r = g.next();
    while (!r.done) r = g.next(r.value.dat ? datOf(r.value.dat) : opts.forward ? opts.forward(r.value.input, r.value.pinned, r.value.graph) : forward(opts.weights, r.value.input, r.value.pinned, r.value.graph));
    return r.value;
}
// H109: DAT's fractions are a request the step body yields too, answered by the JavaScript port here and in stepAsync
// unless stepAsync is handed the GPU kernel (opts.dat = physics/learned/datWgsl.mjs's makeDatGpu(device)).
const datOf = (q) => datFractions(q.origin, q.disp, q.pairs, q.faces, q.edges, q.gamma);

// opts.network(input, pinned, graph) -> Promise<{ update, logScale, rawGradient }>; opts.dat (H109), optional:
// { fractions(origin, disp, pairs, faces, edges, gamma) -> Promise<Float64Array> }.
export async function stepAsync(state, model, ctx, opts) {
    const g = stepBody(state, model, ctx, opts);
    let r = g.next();
    while (!r.done) {
        const q = r.value.dat;
        r = g.next(q ? (opts.dat ? await opts.dat.fractions(q.origin, q.disp, q.pairs, q.faces, q.edges, q.gamma) : datOf(q))
                     : await opts.network(r.value.input, r.value.pinned, r.value.graph));
    }
    return r.value;
}

function* stepBody(state, model, ctx, opts) {
    const cfg = opts.config || NEDO_SOLVER, radius = datRadius(cfg), capLog = maxLogScale(cfg);
    const dt = ctx.dt, n = model.n, x = state.positions, v = state.velocity;
    const prev = state.previousVelocity || Float64Array.from(v);
    state.previousVelocity = prev;
    const gravityStep = ctx.gravity * dt * dt;
    const inertial = new Float64Array(3 * n);
    for (let i = 0; i < 3 * n; i++) inertial[i] = x[i] + dt * v[i];
    let target = inertial;
    if (gravityStep !== 0) {
        target = Float64Array.from(inertial);
        for (let i = 0; i < n; i++) {
            const dy = Math.min(Math.max((prev[3 * i + 1] - v[3 * i + 1]) * dt, 0), gravityStep);
            target[3 * i + 1] = inertial[3 * i + 1] - dy;
        }
    }
    if (ctx.pinTargets) { placePins(model, inertial, ctx.pinTargets); if (target !== inertial) placePins(model, target, ctx.pinTargets); }
    // H107: self-contact. sc = { faces, edges, filter, detect(x) -> pairs }. The pairs belong to the snapshot: detected
    // with it, carried with it across steps, and re-detected whenever DAT refreshes it (Solver._truncate).
    const sc = opts.selfContact || null;
    const project = function* (proposed, from) {
        let fractions = null;
        if (sc && (state.pairs.vt.length || state.pairs.ee.length))
            fractions = yield { dat: { origin: from, disp: proposed.map((q, i) => q - from[i]), pairs: state.pairs, faces: sc.faces, edges: sc.edges, gamma: cfg.gamma } };
        const p = datProject(state.reference, proposed, from, radius, fractions);
        // H137: opts.onProject(from, to, pairs, reference), optional, watches every projection; it changes nothing.
        if (opts.onProject) opts.onProject(from, p.positions, state.pairs, state.reference);
        return p;
    };
    const refreshTo = (positions) => { state.reference = Float64Array.from(positions); if (sc) state.pairs = sc.detect(state.reference); };
    if (!state.reference) refreshTo(x);
    // self-contact switched on mid-run (the lab's switch): the snapshot is kept, its pairs detected now. A run that has sc from
    // its first step already has them, so this never fires there.
    if (sc && !state.pairs) state.pairs = sc.detect(state.reference);
    let candidate;
    if (target !== inertial) {
        candidate = Float64Array.from(x);
        for (let r = 0; r < cfg.prepareRefreshes; r++) {
            const p = yield* project(target, candidate);
            candidate = p.positions;
            if (!p.refresh) break;
            refreshTo(candidate);
        }
    } else {
        const p = yield* project(inertial, x);
        candidate = p.positions;
        if (p.refresh) refreshTo(candidate);
    }
    if (!state.history) {
        const s = Math.log(cfg.initialScale);
        state.history = { lastGradient: new Float64Array(3 * n), lastUpdate: new Float64Array(3 * n), logScale: [s, s, s] };
    }
    const ectx = { inertial, current: x, planes: ctx.planes || null, dt, gravity: ctx.gravity };
    for (let it = 0; it < opts.iterations; it++) {
        if (sc) ectx.clothPairs = state.pairs;
        // H128: opts.gradient "exact" hands the network the true gradient (friction's load differentiated); default "nedo".
        // H178: opts.energy(model, x, ctx, { gradient }) is another body's energy (nedoSoftBody.mjs); default the cloth's. The network call
        // also carries the candidate's positions, which only a network that works in local frames reads.
        const grad = (opts.energy || evaluate)(model, candidate, ectx, { gradient: opts.gradient || "nedo" }).grad;
        const out = yield { input: { gradient: grad, lastGradient: state.history.lastGradient, lastUpdate: state.history.lastUpdate, logScale: state.history.logScale, positions: candidate }, pinned: model.pinned, graph: opts.graph };
        const proposed = new Float64Array(3 * n);
        for (let i = 0; i < 3 * n; i++) proposed[i] = candidate[i] + out.update[i];
        if (ctx.pinTargets) placePins(model, proposed, ctx.pinTargets);
        const p = yield* project(proposed, candidate);
        if (p.refresh) refreshTo(p.positions);
        const moved = new Float64Array(3 * n);
        for (let i = 0; i < 3 * n; i++) moved[i] = p.positions[i] - candidate[i];
        state.history = { lastGradient: out.rawGradient, lastUpdate: moved, logScale: out.logScale.map((s) => Math.min(s, capLog)) };
        candidate = p.positions;
        if (opts.trace) opts.trace(it, candidate);
    }
    const velocity = new Float64Array(3 * n);
    for (let i = 0; i < 3 * n; i++) velocity[i] = (candidate[i] - x[i]) / dt;
    state.previousVelocity = state.velocity;
    state.velocity = velocity;
    state.positions = candidate;
    return { inertial, positions: candidate };
}
