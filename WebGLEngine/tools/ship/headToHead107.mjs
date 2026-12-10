// WebGLEngine/tools/ship/headToHead107.mjs -- H107's library (brain/HEAD_TO_HEAD.md, Round H107: NeDO's self-contact,
// stage B). The FOLD scene, the three arms (NEDO-SC, NEDO-NOSC, REF-SC), the gap of NeDO's step along the reference's
// trajectory, the comparison with NeDO's own solver and DAT (tools/ship/nedo-contact-solver-fixtures.json), the
// verdict, checks and report. Reads nothing from disk: the command hands in the weights and fixtures.
import * as X96 from "./headToHead96.mjs";
import { buildClothModel, evaluate, difference } from "../../physics/xpbd/incrementalPotential.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";
import { createState, step, datProject, datRadius, NEDO_SOLVER } from "../../physics/learned/nedoSolver.mjs";
import { meshGraph } from "../../physics/learned/nedoNet.mjs";

export const STEPS = 300, FOLD_STEPS = 240, AXIS_Y = 0.004, REFERENCE = "h101";
const ITERATIONS = 20, LIFT = 0.001;
// H108 (registered 2026-12-09): the same FOLD run graded under a stronger reference. h101 stays H107's.
export const REFERENCES = Object.freeze({ h101: X96.REFERENCES.h101, h108: Object.freeze({ ...X96.LBFGS, memory: 100, restarts: 20 }) });
const refOf = (opts) => { const k = opts.reference ?? REFERENCE; if (!REFERENCES[k]) throw new Error("no reference " + k); return REFERENCES[k]; };
export const STEP_BOUND = 1e-5, PIN_TOL = 1e-9;
const MOVE_BOUND = 1e-6, COLD_BAR = 0.995;
export const ARMS = Object.freeze(["NEDO-SC", "NEDO-NOSC", "REF-SC"]);

// ---------- the scene ----------
export function foldScene() {
    const S = X96.SIDE, n = S * S, rest = new Float64Array(3 * n), faces = [], pinned = new Uint8Array(n);
    const half = 0.5 * (S - 1) * X96.SPACING;
    for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) {
        const i = r * S + c; rest[3 * i] = -half + c * X96.SPACING; rest[3 * i + 1] = LIFT; rest[3 * i + 2] = -half + r * X96.SPACING;
    }
    for (let r = 0; r < S - 1; r++) for (let c = 0; c < S - 1; c++) { const a = r * S + c; faces.push(a, a + 1, a + S, a + 1, a + S + 1, a + S); }
    for (let c = 0; c < S; c++) pinned[(S - 1) * S + c] = 1;
    const pins = [...pinned.keys()].filter((i) => pinned[i]);
    // The far edge on a half circle about the line y = AXIS_Y, z = 0 (the sheet's middle), angle 0 -> pi over FOLD_STEPS.
    const pinTargets = (t) => {
        const th = Math.PI * Math.min(t / (FOLD_STEPS * X96.DT), 1), out = new Float64Array(3 * pins.length);
        pins.forEach((v, r) => {
            const dy = rest[3 * v + 1] - AXIS_Y, dz = rest[3 * v + 2];
            out[3 * r] = rest[3 * v];
            out[3 * r + 1] = AXIS_Y + dy * Math.cos(th) + dz * Math.sin(th);
            out[3 * r + 2] = -dy * Math.sin(th) + dz * Math.cos(th);
        });
        return out;
    };
    const planesAt = (x) => {
        const m = x.length / 3, points = new Float64Array(3 * m), normals = new Float64Array(3 * m), displacement = new Float64Array(3 * m);
        for (let i = 0; i < m; i++) { points[3 * i] = x[3 * i]; points[3 * i + 2] = x[3 * i + 2]; normals[3 * i + 1] = 1; }
        return { points, normals, displacement };
    };
    return { name: "FOLD", n, rest, faces: Int32Array.from(faces), pinned, pins, pinTargets, planesAt, gravity: X96.G, sphere: null };
}

export function selfContactOf(model) {
    const filter = SC.filterKeys(model.faces, model.edges, model.n);
    return { faces: model.faces, edges: model.edges, filter, detect: (x) => SC.detect(x, model.faces, model.edges, filter) };
}

const pinsOn = (scene, x, targets) => scene.pins.every((v, r) => [0, 1, 2].every((q) => Math.abs(x[3 * v + q] - targets[3 * r + q]) <= PIN_TOL));

// ---------- the arms ----------
// One arm's own trajectory. Returns per step { all, inScope, finite, pins } (+ converged for REF-SC).
export function runArm(id, W, opts = {}) {
    const steps = opts.steps ?? STEPS, scene = foldScene(), model = X96.modelOf(scene), sc = selfContactOf(model), graph = meshGraph(model.n, model.edges);
    const rows = [];
    if (id === "REF-SC") {
        const cfg = refOf(opts);
        let x = Float64Array.from(scene.rest), v = new Float64Array(x.length);
        for (let n = 0; n < steps; n++) {
            const p = X96.stepProblem(scene, x, v, n);
            p.ctx.clothPairs = sc.detect(x);
            const r = X96.lbfgs(model, p.ctx, p.x0, cfg), it = SC.intersections(r.x, model.faces, model.edges, sc.filter);
            rows.push({ ...it, finite: r.x.every(Number.isFinite), pins: pinsOn(scene, r.x, p.targets), converged: r.converged, iterations: r.iterations });
            const vn = new Float64Array(x.length);
            for (let i = 0; i < x.length; i++) vn[i] = (r.x[i] - x[i]) / X96.DT;
            x = r.x; v = vn;
        }
        return { id, rows };
    }
    const st = createState(scene.rest, new Float64Array(scene.rest.length));
    for (let n = 0; n < steps; n++) {
        const targets = scene.pinTargets((n + 1) * X96.DT);
        step(st, model, { dt: X96.DT, gravity: scene.gravity, planes: scene.planesAt(st.positions), pinTargets: targets },
             { iterations: ITERATIONS, weights: W, graph, ...(id === "NEDO-SC" ? { selfContact: sc } : {}) });
        const it = SC.intersections(st.positions, model.faces, model.edges, sc.filter);
        rows.push({ ...it, finite: st.positions.every(Number.isFinite), pins: pinsOn(scene, st.positions, targets), E: opts.keepPositions ? Array.from(st.positions) : undefined });
        if (!st.positions.every(Number.isFinite)) break;
    }
    return { id, rows };
}

// NEDO-SC's step from the reference's own states (fresh history each step, as H102 part II), graded by H96's gap
// against the reference's solve of the same step, both with the pairs detected at x_n.
export function gapAlong(W, opts = {}) {
    const steps = opts.steps ?? STEPS, scene = foldScene(), model = X96.modelOf(scene), sc = selfContactOf(model), graph = meshGraph(model.n, model.edges);
    const cfg = refOf(opts), gaps = [];
    let x = Float64Array.from(scene.rest), v = new Float64Array(x.length);
    for (let n = 0; n < steps; n++) {
        const p = X96.stepProblem(scene, x, v, n);
        p.ctx.clothPairs = sc.detect(x);
        const r = X96.lbfgs(model, p.ctx, p.x0, cfg), st = createState(x, v);
        step(st, model, { dt: X96.DT, gravity: scene.gravity, planes: scene.planesAt(x), pinTargets: p.targets }, { iterations: ITERATIONS, weights: W, graph, selfContact: sc });
        const den = difference(model, p.x0, r.x, p.ctx);
        gaps.push(r.converged && den >= X96.GAP_FLOOR && st.positions.every(Number.isFinite) ? difference(model, st.positions, r.x, p.ctx) / den : null);
        const vn = new Float64Array(x.length);
        for (let i = 0; i < x.length; i++) vn[i] = (r.x[i] - x[i]) / X96.DT;
        x = r.x; v = vn;
    }
    return gaps;
}

// ---------- NeDO's own solver and DAT ----------
export function allKeptPairs(m) {
    const F = SC.filterKeys(m.faces, m.edges, m.n), all = { vt: [], ee: [] }, nf = m.faces.length / 3, ne = m.edges.length / 2;
    for (let v = 0; v < m.n; v++) for (let f = 0; f < nf; f++) { const t = [m.faces[3 * f], m.faces[3 * f + 1], m.faces[3 * f + 2]]; if (!t.includes(v) && !F.vt.has(v * nf + f)) all.vt.push([v, f]); }
    for (let a = 0; a < ne; a++) for (let b = a + 1; b < ne; b++) {
        const A = [m.edges[2 * a], m.edges[2 * a + 1]], B = [m.edges[2 * b], m.edges[2 * b + 1]];
        if (!A.some((q) => B.includes(q)) && !F.ee.has(a * ne + b)) all.ee.push([a, b]);
    }
    return { F, all };
}

// H107 check 3: the solver without selfContact, 3 HANG steps of 20 iterations, against the file written before the round.
// Moved here from headToHead107Cmd.mjs at v4944: a command that exports to its gate is an orphaned utility (graveyard).
export function hang3Solver(W) {
    const s = X96.sceneOf("HANG"), m = X96.modelOf(s), st = createState(s.rest, new Float64Array(s.rest.length)), graph = meshGraph(m.n, m.edges), out = [];
    for (let n = 0; n < 3; n++) { step(st, m, { dt: X96.DT, gravity: s.gravity, planes: null, pinTargets: s.pinTargets((n + 1) * X96.DT) }, { iterations: 20, weights: W, graph }); out.push(...st.positions); }
    return out;
}

export function fixtureAgreement(FX, W) {
    const dat = FX.dat.map((d) => {
        const m = buildClothModel(d.rest, d.faces, new Uint8Array(d.rest.length / 3)), { all } = allKeptPairs(m), x0 = Float64Array.from(d.x0), pr = Float64Array.from(d.proposed);
        const fr = SC.datFractions(x0, pr.map((q, i) => q - x0[i]), all, m.faces, m.edges, NEDO_SOLVER.gamma), p = datProject(x0, pr, x0, datRadius(), fr);
        return { case: d.case, cut: [...fr].filter((f) => f < 1).length, nedoCut: d.fractions.filter((f) => f < 1).length,
                 sameCut: [...fr].every((f, i) => (f < 1) === (d.fractions[i] < 1)), positions: Math.max(...p.positions.map((v, i) => Math.abs(v - d.projected[i]))) };
    });
    const solver = FX.solver.map((c) => {
        const m = buildClothModel(c.rest, c.faces, c.pinned), graph = meshGraph(m.n, m.edges), { F, all } = allKeptPairs(m);
        const sc = { faces: m.faces, edges: m.edges, filter: F, detect: () => all }, st = createState(c.x0, c.velocity);
        const steps = c.steps.map((s) => { step(st, m, { dt: X96.DT, gravity: c.gravity, planes: null, pinTargets: s.targets }, { iterations: 5, weights: W, graph, selfContact: sc });
            return Math.max(...s.positions.map((v, i) => Math.abs(v - st.positions[i]))); });
        let move = 0;
        c.trace.forEach((t, k) => {
            const tg = c.steps[Math.floor(k / 5)].targets, prop = Float64Array.from(t.candidate.map((v, i) => v + t.update[i]));
            let r = 0; c.pinned.forEach((p, v) => { if (p) { prop[3 * v] = tg[3 * r]; prop[3 * v + 1] = tg[3 * r + 1]; prop[3 * v + 2] = tg[3 * r + 2]; r++; } });
            const cand = Float64Array.from(t.candidate), fr = SC.datFractions(cand, prop.map((q, i) => q - cand[i]), all, m.faces, m.edges, NEDO_SOLVER.gamma);
            const p = datProject(Float64Array.from(t.reference), prop, cand, datRadius(), fr);
            move = Math.max(move, Math.max(...p.positions.map((v, i) => Math.abs(v - t.proposal[i]))));
        });
        return { case: c.case, steps, move, iterations: c.trace.length };
    });
    return { dat, solver };
}

// ---------- verdict, checks, report ----------
const firstBad = (rows) => { const i = rows.findIndex((r) => r.inScope > 0 || !r.finite || !r.pins); return i < 0 ? null : i; };
export function verdictOf(r) {
    const sc = r.arms["NEDO-SC"].rows, no = r.arms["NEDO-NOSC"].rows;
    const noHits = no.some((q) => q.inScope > 0);
    const bad = sc.length === STEPS ? firstBad(sc) : sc.length;
    let word = !noHits ? "NOT A TEST" : bad === null ? "YES" : "NO";
    const line = word === "NOT A TEST" ? "NEDO WITH SELF-CONTACT STAYS INTERSECTION-FREE: NOT A TEST (NEDO-NOSC never intersects in DAT's scope)"
        : `NEDO WITH SELF-CONTACT STAYS INTERSECTION-FREE: ${word}` + (word === "NO" ? ` (first failing step ${bad + 1})` : "");
    return { word, line, bad };
}
const quant = (a, q) => { const s = a.filter((g) => g !== null).sort((p, k) => p - k); return s.length ? X96.quantile(s, q) : null; };
export function checksOf(r) {
    const fx = r.fixtures, ref = r.arms["REF-SC"].rows, conv = ref.filter((q) => q.converged).length;
    return [
        { id: 1, name: `NeDO's solver within ${STEP_BOUND} m per step and ${MOVE_BOUND} m per proposal; DAT cuts the same vertices within ${MOVE_BOUND} m`,
          pass: fx.solver.length === 2 && fx.solver.every((c) => c.steps.length === 3 && c.steps.every((d) => d <= STEP_BOUND) && c.move <= MOVE_BOUND && c.iterations === 15) &&
                fx.dat.length === 3 && fx.dat.every((d) => d.sameCut && d.positions <= MOVE_BOUND) && fx.dat.find((d) => d.case === "apart").cut === 0 && fx.dat.find((d) => d.case === "through").cut > 0,
          detail: fx.solver.map((c) => `${c.case} ${Math.max(...c.steps).toExponential(2)}/${c.move.toExponential(2)}`).concat(fx.dat.map((d) => `${d.case} ${d.cut}/${d.nedoCut} ${d.positions.toExponential(2)}`)).join(", ") },
        { id: 2, name: `REF-SC converges on >= ${COLD_BAR * 100}% of ${STEPS} steps`, pass: ref.length === STEPS && conv / STEPS >= COLD_BAR, detail: `${conv} of ${ref.length}` },
        { id: 3, name: "without selfContact the solver is bit-identical to before this round (3-step HANG), and H97's gate is green", pass: !!(r.identity && r.identity.hang && r.identity.h97) },
        { id: 4, name: "determinism: NEDO-SC's first 3 steps twice, bit-identical", pass: !!r.determinism },
    ];
}
export function report(r) {
    const v = verdictOf(r), checks = checksOf(r), L = [];
    L.push(checks.every((c) => c.pass) ? v.line : "NOT WEIGHED: " + checks.filter((c) => !c.pass).map((c) => `check ${c.id}`).join(", ") + " -- " + v.line);
    for (const id of ARMS) {
        const rows = r.arms[id].rows, inS = rows.filter((q) => q.inScope > 0), all = rows.filter((q) => q.all > 0);
        L.push(`  ${id}: ${rows.length} steps; steps with an intersection in DAT's scope ${inS.length} (first ${inS.length ? rows.indexOf(inS[0]) + 1 : "-"}, most ${Math.max(0, ...rows.map((q) => q.inScope))});` +
               ` with any intersection ${all.length} (most ${Math.max(0, ...rows.map((q) => q.all))}); finite ${rows.every((q) => q.finite)}; pins ${rows.every((q) => q.pins)}` +
               (id === "REF-SC" ? `; converged ${rows.filter((q) => q.converged).length}` : ""));
    }
    if (r.gaps) L.push(`  NEDO-SC's step along REF-SC's trajectory: gap median ${quant(r.gaps, 0.5)?.toExponential(2)}, largest ${quant(r.gaps, 1)?.toExponential(2)} over ${r.gaps.filter((g) => g !== null).length} graded steps`);
    for (const c of checks) L.push(`  check ${c.id} ${c.pass ? "PASS" : "FAIL"}: ${c.name}${c.detail ? " -- " + c.detail : ""}`);
    return L;
}
