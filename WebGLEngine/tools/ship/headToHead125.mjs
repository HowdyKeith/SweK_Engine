// WebGLEngine/tools/ship/headToHead125.mjs -- Round H125 of brain/HEAD_TO_HEAD.md (registered 2026-12-15)
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S WHOLE STEP ON THE GPU, ONE READBACK PER STEP (physics/learned/nedoResident.mjs), against H119's per-iteration
// path (nedoSolver.stepAsync with the whole-card network) and JavaScript (nedoSolver.step), on the rig's GPU.
//   1  the WGSL "nedo" gradient within GRAD_TOL of the largest component of incrementalPotential's, on a contact state
//      (DRAPE's step-20 state) and pinned sheets
//   2  CHECK_STEPS steps on each of H96's sheets within STEP_TOL m of the float64 step
//   3  positions finite and pins exactly on target in every step graded and timed
//   4  the timing ran on a hardware adapter
// Opens no device and reads nothing from disk: the command (headToHead125Cmd.mjs) hands in the device's objects.
// ---------------------------------------------------------------------------------------------------------------

import * as X96 from "./headToHead96.mjs";
import { adapterIsHardware, SOFTWARE } from "./headToHead103.mjs";
import { buildClothModel, evaluate, NEDO_MATERIAL } from "../../physics/xpbd/incrementalPotential.mjs";
import { meshGraph } from "../../physics/learned/nedoNet.mjs";
import { makeFastForward } from "../../physics/learned/nedoNetFast.mjs";
import { createState, step, stepAsync } from "../../physics/learned/nedoSolver.mjs";

export { adapterIsHardware, SOFTWARE };
export const SIDES = Object.freeze([21, 41, 81]), ITERS = Object.freeze([10, 20]), REPS = 20, WARMUP = 3;
export const CHECK_STEPS = 3, CHECK_ITERS = 20, GRAD_TOL = 1e-5, STEP_TOL = 1e-6, FASTER = 0.5;
const num = (x) => typeof x === "number" && Number.isFinite(x);

// The pinned-sheet fixtures: HANG and TWIST at a perturbed state one step in, energy context from H96's step problem.
export function pinnedCases() {
    return ["HANG", "TWIST"].map((name) => {
        const scene = X96.sceneOf(name), model = X96.modelOf(scene);
        const x = Float64Array.from(scene.rest, (q, i) => q + 1e-3 * Math.sin(1.7 * i)), v = new Float64Array(3 * model.n).map((_, i) => 0.1 * Math.cos(i));
        const p = X96.stepProblem(scene, x, v, 3);
        return { case: name + " perturbed", scene: name, model, x: p.x0, ctx: p.ctx };
    });
}
// DRAPE's step-20 state, reached by H101's reference (H126's contact state): its step problem at step 20.
export function contactCase() {
    const scene = X96.sceneOf("DRAPE"), model = X96.modelOf(scene);
    let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
    for (let n = 0; n < 20; n++) { const q = X96.stepProblem(scene, x, v, n), r = X96.lbfgs(model, q.ctx, q.x0, X96.REFERENCES.h101); for (let i = 0; i < x.length; i++) v[i] = (r.x[i] - x[i]) / X96.DT; x = r.x; }
    const p = X96.stepProblem(scene, x, v, 20);
    return { case: "DRAPE step 20", scene: "DRAPE", model, x: p.x0, ctx: p.ctx };
}
/** Vertices in body contact (positive load) at x under ctx's planes. */
export function contactsOf(model, x, ctx) {
    if (!ctx.planes) return 0;
    const { points, normals } = ctx.planes, r = X96.CONTACT_RADIUS;
    let c = 0;
    for (let i = 0; i < model.n; i++) { const k = 3 * i; if ((x[k] - points[k]) * normals[k] + (x[k + 1] - points[k + 1]) * normals[k + 1] + (x[k + 2] - points[k + 2]) * normals[k + 2] < r) c++; }
    return c;
}

/** (1) bind(model, graph) -> sim with gradientAt(x, ctx). Rows: { case, n, contacts, pinned, rel, largest }. */
export async function gradientAgreement(bind, cases) {
    const out = [];
    for (const c of cases) {
        const sim = bind(c.model, meshGraph(c.model.n, c.model.edges));
        const cpu = evaluate(c.model, c.x, c.ctx, { gradient: "nedo" }).grad, gpu = await sim.gradientAt(c.x, c.ctx);
        let big = 0, err = 0, finite = true;
        for (let i = 0; i < cpu.length; i++) { big = Math.max(big, Math.abs(cpu[i])); err = Math.max(err, Math.abs(cpu[i] - gpu[i])); if (!Number.isFinite(gpu[i])) finite = false; }
        out.push({ case: c.case, n: c.model.n, contacts: contactsOf(c.model, c.x, c.ctx), pinned: c.model.pinned.reduce((a, p) => a + (p ? 1 : 0), 0), rel: finite ? err / big : Infinity, largest: big });
        if (sim.destroy) sim.destroy();
    }
    return out;
}

const pinsExact = (model, x, targets) => { let r = 0; for (let i = 0; i < model.n; i++) if (model.pinned[i]) { for (let q = 0; q < 3; q++) if (!Object.is(x[3 * i + q], targets[3 * r + q])) return false; r++; } return true; };

/** (2, 3) per sheet, CHECK_STEPS steps from rest: the float64 step (nedoNetFast, bit-identical to nedoNet: H126) against
 *  the resident step. Rows: { scene, steps, iterations, maxDiff: [per step], finite, pinsExact }. */
export async function stepAgreement(bind, W, scenes = X96.SCENES, steps = CHECK_STEPS, k = CHECK_ITERS) {
    const out = [];
    for (const name of scenes) {
        const scene = X96.sceneOf(name), model = X96.modelOf(scene), graph = meshGraph(model.n, model.edges), fast = makeFastForward(W, model.n, graph);
        const sim = bind(model, graph), a = createState(Float64Array.from(scene.rest), new Float64Array(3 * model.n)), b = createState(Float64Array.from(scene.rest), new Float64Array(3 * model.n));
        const maxDiff = []; let finite = true, exact = true;
        for (let s = 0; s < steps; s++) {
            const ctx = (st) => ({ dt: X96.DT, gravity: scene.gravity, planes: scene.planesAt(st.positions), pinTargets: scene.pinTargets((s + 1) * X96.DT) });
            const cb = ctx(b);
            step(a, model, ctx(a), { iterations: k, weights: W, graph, forward: (i, p) => fast(i, p) });
            await sim.step(b, cb, { iterations: k });
            let e = 0; for (let i = 0; i < a.positions.length; i++) e = Math.max(e, Math.abs(a.positions[i] - b.positions[i]));
            maxDiff.push(e);
            finite = finite && b.positions.every(Number.isFinite) && b.velocity.every(Number.isFinite);
            exact = exact && pinsExact(model, b.positions, cb.pinTargets);
        }
        out.push({ scene: name, steps, iterations: k, maxDiff, finite, pinsExact: exact });
        if (sim.destroy) sim.destroy();
    }
    return out;
}

// A square sheet of side s for the timing: H103's (spacing H96's, two corners pinned), hanging under H96's gravity.
export function sheetScene(side) {
    const n = side * side, rest = new Float64Array(3 * n), faces = [], pinned = new Uint8Array(n);
    for (let r = 0; r < side; r++) for (let c = 0; c < side; c++) { const i = r * side + c; rest[3 * i] = c * X96.SPACING; rest[3 * i + 2] = r * X96.SPACING; }
    for (let r = 0; r < side - 1; r++) for (let c = 0; c < side - 1; c++) { const a = r * side + c; faces.push(a, a + 1, a + side, a + 1, a + side + 1, a + side); }
    pinned[0] = 1; pinned[side - 1] = 1;
    const model = buildClothModel(rest, Int32Array.from(faces), pinned, NEDO_MATERIAL);
    const targets = new Float64Array([rest[0], rest[1], rest[2], rest[3 * (side - 1)], rest[3 * (side - 1) + 1], rest[3 * (side - 1) + 2]]);
    return { side, n, rest, model, graph: meshGraph(n, model.edges), ctx: () => ({ dt: X96.DT, gravity: X96.G, planes: null, pinTargets: targets }), targets };
}

/** One side at k iterations: WARMUP untimed steps of each arm, then REPS timed steps, interleaved, each arm on its own
 *  state from rest, each awaited to its result on the host. Median ms per step. arms: { resident: bind, network, W }. */
export async function timingAt(arms, side, k, reps = REPS, warm = WARMUP, now = () => performance.now()) {
    const sh = sheetScene(side), sim = arms.bind(sh.model, sh.graph);
    const st = { resident: createState(sh.rest, new Float64Array(3 * sh.n)), perCall: createState(sh.rest, new Float64Array(3 * sh.n)), js: createState(sh.rest, new Float64Array(3 * sh.n)) };
    const run = {
        resident: () => sim.step(st.resident, sh.ctx(), { iterations: k }),
        perCall: () => stepAsync(st.perCall, sh.model, sh.ctx(), { iterations: k, graph: sh.graph, network: arms.network }),
        js: async () => step(st.js, sh.model, sh.ctx(), { iterations: k, weights: arms.W, graph: sh.graph }),
    };
    const ms = { resident: [], perCall: [], js: [] };
    for (let i = 0; i < warm + reps; i++) for (const a of ["resident", "perCall", "js"]) { const t0 = now(); await run[a](); if (i >= warm) ms[a].push(now() - t0); }
    const med = (v) => { const s = v.slice().sort((p, q) => p - q); return s[s.length >> 1]; };
    const finite = Object.values(st).every((s) => s.positions.every(Number.isFinite));
    const exact = pinsExact(sh.model, st.resident.positions, sh.targets);
    if (sim.destroy) sim.destroy();
    return { side, n: sh.n, iterations: k, reps, residentMs: med(ms.resident), perCallMs: med(ms.perCall), jsMs: med(ms.js), finite, pinsExact: exact };
}

const T = (r, s, k) => (r.timing || []).find((t) => t.side === s && t.iterations === k);
export function checksOf(r) {
    const g = r.gradient || [], s = r.steps || [], t = r.timing || [];
    return [
        { name: `1 THE WGSL GRADIENT IS WITHIN ${GRAD_TOL} OF THE LARGEST COMPONENT ON EVERY FIXTURE, AMONG THEM A CONTACT STATE AND A PINNED SHEET`,
          ok: g.length >= 2 && g.every((c) => num(c.rel) && c.rel <= GRAD_TOL) && g.some((c) => c.contacts > 0) && g.some((c) => c.pinned > 0) },
        { name: `2 ${CHECK_STEPS} STEPS ON EACH OF ${X96.SCENES.join(", ")} STAY WITHIN ${STEP_TOL} M OF THE FLOAT64 STEP`,
          ok: X96.SCENES.every((n) => s.some((x) => x.scene === n && x.steps === CHECK_STEPS && x.maxDiff.length === CHECK_STEPS && x.maxDiff.every((e) => num(e) && e <= STEP_TOL))) },
        { name: "3 POSITIONS STAY FINITE AND PINS EXACTLY ON TARGET IN EVERY STEP GRADED AND TIMED",
          ok: s.length === X96.SCENES.length && s.every((x) => x.finite === true && x.pinsExact === true) && t.length > 0 && t.every((x) => x.finite === true && x.pinsExact === true) },
        { name: "4 THE TIMING RAN ON A HARDWARE ADAPTER (NOT SWIFTSHADER, LLVMPIPE, LAVAPIPE, MICROSOFT BASIC RENDER OR SOFTWARE)",
          ok: adapterIsHardware(r.adapter) && SIDES.every((sd) => ITERS.every((k) => { const x = T(r, sd, k); return x && x.reps === REPS && ["residentMs", "perCallMs", "jsMs"].every((q) => num(x[q]) && x[q] > 0); })) },
    ];
}

export function verdictOf(r) {
    const x = T(r, 21, 20);
    if (!x || !num(x.residentMs) || !num(x.perCallMs) || !(x.perCallMs > 0)) return { faster: null, line: "NO 21 X 21 TIMING AT 20 ITERATIONS" };
    const ratio = x.residentMs / x.perCallMs, faster = ratio <= FASTER;
    const cells = (r.timing || []).map((t) => `${t.side}X${t.side}@${t.iterations} ${t.residentMs.toFixed(2)} / ${t.perCallMs.toFixed(2)} / ${t.jsMs.toFixed(1)} MS`).join("; ");
    return { faster, ratio, line: `${faster ? "FASTER" : "NOT FASTER"} AT 21 X 21, 20 ITERATIONS: THE RESIDENT STEP TAKES ${ratio.toFixed(2)}X THE PER-ITERATION PATH'S TIME (${x.residentMs.toFixed(2)} AGAINST ${x.perCallMs.toFixed(2)} MS); RESIDENT / PER-ITERATION / JAVASCRIPT PER STEP: ${cells}` };
}

export function report(r) {
    const L = [`ADAPTER ${r.adapter || "?"}`];
    if (r.notRun) { L.push(`NOT RUN: no GPU could be opened here -- ${r.notRun}`); return L; }
    if (!adapterIsHardware(r.adapter) && !r.smoke) { L.push(`NOT RUN: the adapter "${r.adapter || "?"}" is not hardware (H125 check 4); nothing was measured`); return L; }
    for (const c of r.gradient || []) L.push(`GRADIENT ${c.case} (${c.n} vertices, ${c.contacts} in contact, ${c.pinned} pinned): largest difference ${num(c.rel) ? c.rel.toExponential(2) : "NOT FINITE"} of the largest component (${num(c.largest) ? c.largest.toExponential(2) : "?"})`);
    for (const s of r.steps || []) L.push(`STEP ${s.scene}, ${s.iterations} iterations: largest |x - x_float64| per step ${s.maxDiff.map((e) => e.toExponential(2)).join(", ")} m${s.finite ? "" : ", NOT FINITE"}${s.pinsExact ? "" : ", PINS OFF TARGET"}`);
    for (const t of r.timing || []) L.push(`TIMING ${t.side}x${t.side} (${t.n} vertices), ${t.iterations} iterations, ${t.reps} steps after ${WARMUP}: resident ${t.residentMs.toFixed(2)} ms, per-iteration ${t.perCallMs.toFixed(2)} ms, JavaScript ${t.jsMs.toFixed(1)} ms per step`);
    const checks = checksOf(r), bad = checks.filter((c) => !c.ok);
    for (const c of checks) L.push(`${c.ok ? "PASS" : "FAIL"}  CHECK ${c.name}`);
    if (r.smoke) L.push("SMOKE: run with --allow-software; this is not the round's result");
    L.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT ${verdictOf(r).line}`);
    return L;
}
