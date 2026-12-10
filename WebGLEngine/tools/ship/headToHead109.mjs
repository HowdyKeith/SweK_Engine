// WebGLEngine/tools/ship/headToHead109.mjs -- Round H109: DAT's fractions in WGSL (brain/HEAD_TO_HEAD.md, Round H109).
//
// The kernel is physics/learned/datWgsl.mjs; the port it is graded against is datFractions in
// physics/xpbd/clothSelfContact.mjs; NeDO's own cases are tools/ship/nedo-contact-solver-fixtures.json (H107).
// Every function here takes the fractions as an async function, so the gate can hand in a broken one.
import fs from "node:fs";
import * as X96 from "./headToHead96.mjs";
import * as H7 from "./headToHead107.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";
import { buildClothModel } from "../../physics/xpbd/incrementalPotential.mjs";
import { meshGraph } from "../../physics/learned/nedoNet.mjs";
import { createState, step, stepAsync, datProject, datRadius, NEDO_SOLVER } from "../../physics/learned/nedoSolver.mjs";
import { forward } from "../../physics/learned/nedoNet.mjs";

export const POS_BOUND = 1e-6, STEP_BOUND = 1e-5, SOLVER_STEPS = 3, SOLVER_ITERS = 20;
const TIMING_CALLS = 5;
export const port = async (o, d, p, f, e, g) => SC.datFractions(o, d, p, f, e, g);
export const same = (a, b) => a.length === b.length && a.every((q, i) => Object.is(q, b[i]));

// ---------- the folded states ----------
// FOLD's far half turned over the line y = AXIS_Y, z = 0, 6 mm above the near half (as the lab gate builds it), the
// far half moving down at `speed` m/s; the move DAT is asked about is one step's inertial move, dt x velocity.
export function foldedState(speed) {
    const s = H7.foldScene(), m = X96.modelOf(s), x = Float64Array.from(s.rest), v = new Float64Array(x.length);
    for (let i = 0; i < m.n; i++) {
        const y = x[3 * i + 1], z = x[3 * i + 2];
        if (z > 1e-9) { x[3 * i + 1] = 2 * H7.AXIS_Y - y; x[3 * i + 2] = -z; if (!m.pinned[i]) v[3 * i + 1] = -speed; }
    }
    return { scene: s, model: m, x, v };
}
// The third state: FOLD after `steps` of NeDO-SC's own run (H107's arm at 20 iterations). Minutes; the command's.
export function runState(W, steps) {
    const s = H7.foldScene(), m = X96.modelOf(s), g = meshGraph(m.n, m.edges), sc = H7.selfContactOf(m), st = createState(s.rest, new Float64Array(s.rest.length));
    for (let n = 0; n < steps; n++) step(st, m, { dt: X96.DT, gravity: s.gravity, planes: s.planesAt(st.positions), pinTargets: s.pinTargets((n + 1) * X96.DT) }, { iterations: 20, weights: W, graph: g, selfContact: sc });
    return { scene: s, model: m, x: Float64Array.from(st.positions), v: Float64Array.from(st.velocity) };
}

// ---------- check 1: NeDO's three DAT cases ----------
export async function nedoCases(FX, fractions) {
    const out = [];
    for (const d of FX.dat) {
        const m = buildClothModel(d.rest, d.faces, new Uint8Array(d.rest.length / 3)), { all } = H7.allKeptPairs(m), x0 = Float64Array.from(d.x0), pr = Float64Array.from(d.proposed);
        const fr = await fractions(x0, pr.map((q, i) => q - x0[i]), all, m.faces, m.edges, NEDO_SOLVER.gamma), p = datProject(x0, pr, x0, datRadius(), fr);
        out.push({ case: d.case, cut: [...fr].filter((f) => f < 1).length, nedoCut: d.fractions.filter((f) => f < 1).length,
                   sameCut: [...fr].every((f, i) => (f < 1) === (d.fractions[i] < 1)), positions: Math.max(...p.positions.map((v, i) => Math.abs(v - d.projected[i]))) });
    }
    return out;
}

// ---------- check 2: against the port on a state ----------
export async function agreement(state, fractions) {
    const { model: m, x, v } = state, sc = H7.selfContactOf(m), pairs = sc.detect(x), d = v.map((q) => q * X96.DT);
    const a = SC.datFractions(x, d, pairs, m.faces, m.edges, NEDO_SOLVER.gamma), b = await fractions(x, d, pairs, m.faces, m.edges, NEDO_SOLVER.gamma);
    let pos = 0, cutA = 0, cutB = 0, differ = 0, move = 0;
    for (let i = 0; i < m.n; i++) {
        const len = Math.hypot(d[3 * i], d[3 * i + 1], d[3 * i + 2]); move = Math.max(move, len);
        pos = Math.max(pos, Math.abs(a[i] - b[i]) * len);
        if (a[i] < 1) cutA++; if (b[i] < 1) cutB++; if ((a[i] < 1) !== (b[i] < 1)) differ++;
    }
    return { pairs: pairs.vt.length + pairs.ee.length, cutPort: cutA, cutKernel: cutB, cutDiffer: differ, positions: pos, move };
}

// ---------- check 3: the solver with the kernel against the solver with the port ----------
export async function solverAgreement(W, dat, steps = SOLVER_STEPS, iterations = SOLVER_ITERS) {
    const st0 = foldedState(3), { scene: s, model: m } = st0, g = meshGraph(m.n, m.edges), sc = H7.selfContactOf(m);
    const network = async (i, p, gr) => forward(W, i, p, gr);
    const a = createState(st0.x, st0.v), b = createState(st0.x, st0.v), out = [];
    for (let n = 0; n < steps; n++) {
        const ctx = (st) => ({ dt: X96.DT, gravity: s.gravity, planes: s.planesAt(st.positions), pinTargets: s.pinTargets((H7.FOLD_STEPS + n + 1) * X96.DT) });
        await stepAsync(a, m, ctx(a), { iterations, graph: g, network, selfContact: sc });
        await stepAsync(b, m, ctx(b), { iterations, graph: g, network, selfContact: sc, dat });
        out.push(Math.max(...a.positions.map((q, i) => Math.abs(q - b.positions[i]))));
    }
    return out;
}

// Reported, not graded (amendment 1): the same comparison with the port's own fractions rounded to float32 -- how far the
// solver carries a rounding of the fractions alone, with no kernel in the loop.
export const portFloat32 = async (...a) => SC.datFractions(...a).map(Math.fround);
export const roundingFloor = (W, steps = SOLVER_STEPS, iterations = SOLVER_ITERS) => solverAgreement(W, { fractions: portFloat32 }, steps, iterations);

// ---------- check 4: without opts.dat, the tree before the round ----------
export async function identity(W, ENG) {
    const hang = JSON.parse(fs.readFileSync(ENG + "/tools/ship/h107-hang3-solver.json", "utf8")).values;
    const fold = JSON.parse(fs.readFileSync(ENG + "/tools/ship/h109-fold2-solver.json", "utf8")).positions;
    const hs = X96.sceneOf("HANG"), hm = X96.modelOf(hs), hg = meshGraph(hm.n, hm.edges), network = async (i, p, gr) => forward(W, i, p, gr);
    const runHang = async (async_) => { const st = createState(hs.rest, new Float64Array(hs.rest.length)), out = [];
        for (let n = 0; n < 3; n++) { const c = { dt: X96.DT, gravity: hs.gravity, planes: null, pinTargets: hs.pinTargets((n + 1) * X96.DT) };
            if (async_) await stepAsync(st, hm, c, { iterations: 20, graph: hg, network }); else step(st, hm, c, { iterations: 20, weights: W, graph: hg }); out.push(...st.positions); }
        return out; };
    const f0 = foldedState(3), fg = meshGraph(f0.model.n, f0.model.edges), fsc = H7.selfContactOf(f0.model);
    const runFold = async (async_) => { const st = createState(f0.x, f0.v), out = [];
        for (let n = 0; n < 2; n++) { const c = { dt: X96.DT, gravity: f0.scene.gravity, planes: f0.scene.planesAt(st.positions), pinTargets: f0.scene.pinTargets((H7.FOLD_STEPS + n + 1) * X96.DT) };
            if (async_) await stepAsync(st, f0.model, c, { iterations: 5, graph: fg, network, selfContact: fsc }); else step(st, f0.model, c, { iterations: 5, weights: W, graph: fg, selfContact: fsc }); out.push(...st.positions); }
        return out; };
    const hangStep = same(await runHang(false), hang), hangAsync = same(await runHang(true), hang);
    const foldStep = same(await runFold(false), fold), foldAsync = same(await runFold(true), fold);
    return { hangStep, hangAsync, foldStep, foldAsync, ok: [hangStep, hangAsync, foldStep, foldAsync].every((q) => q === true) };
}

// ---------- timing (reported, not graded) ----------
export async function timing(fractions, calls = TIMING_CALLS, now = () => performance.now()) {
    const st = foldedState(3), sc = H7.selfContactOf(st.model), pairs = sc.detect(st.x), d = st.v.map((q) => q * X96.DT), args = [st.x, d, pairs, st.model.faces, st.model.edges, NEDO_SOLVER.gamma];
    const time = async (f) => { await f(...args); const t = now(); for (let k = 0; k < calls; k++) await f(...args); return (now() - t) / calls; };
    return { portMs: await time(port), kernelMs: await time(fractions), pairs: pairs.vt.length + pairs.ee.length };
}

// ---------- checks and verdict ----------
export function checksOf(r) {
    return [
        { id: 1, name: `NeDO's three DAT cases: the same vertices cut, positions within ${POS_BOUND} m`,
          pass: r.nedo.length === 3 && r.nedo.every((c) => c.sameCut && c.positions <= POS_BOUND) && r.nedo.map((c) => c.cut).join() === "45,27,0",
          detail: r.nedo.map((c) => `${c.case} ${c.cut}/${c.nedoCut} ${c.positions.toExponential(2)}`).join(", ") },
        { id: 2, name: `against the port on three folded states: every position after the cut within ${POS_BOUND} m`,
          pass: r.states.length === 3 && r.states.every((s) => s.positions <= POS_BOUND && s.pairs > 0),
          detail: r.states.map((s) => `${s.state} ${s.positions.toExponential(2)} (${s.cutKernel}/${s.cutPort} cut, ${s.pairs} pairs)`).join(", ") },
        { id: 3, name: `the solver with the kernel against the port's, ${SOLVER_STEPS} steps at ${SOLVER_ITERS} iterations, within ${STEP_BOUND} m`,
          pass: r.solver.length === SOLVER_STEPS && r.solver.every((d) => d <= STEP_BOUND), detail: r.solver.map((d) => d.toExponential(2)).join(", ") },
        { id: 4, name: "without opts.dat, step() and stepAsync() are the tree before the round, bit for bit (3 HANG steps, 2 FOLD steps with pairs)",
          pass: !!(r.identity && r.identity.ok), detail: r.identity ? JSON.stringify(r.identity) : "not run" },
    ];
}
export function verdictOf(r) {
    const c = checksOf(r);
    if (!c[3].pass) return { word: "NOT WEIGHED", line: "NOT WEIGHED -- check 4" };
    const bad = c.slice(0, 3).find((q) => !q.pass);
    return bad ? { word: "NOT PORTED", line: `WGSL DAT: NOT PORTED -- check ${bad.id}` } : { word: "PORTED", line: "WGSL DAT: PORTED" };
}
export function report(r) {
    const L = [verdictOf(r).line];
    for (const c of checksOf(r)) L.push(`  check ${c.id} ${c.pass ? "PASS" : "FAIL"}: ${c.name} -- ${c.detail}`);
    if (r.floor) L.push(`  the port's fractions rounded to float32, in the same solver (reported, not graded): ${r.floor.map((d) => d.toExponential(2)).join(", ")} m`);
    if (r.timing) L.push(`  timing (reported, not graded; ${r.adapter || "this box's adapter"}): port ${r.timing.portMs.toFixed(1)} ms a call, kernel ${r.timing.kernelMs.toFixed(1)} ms, ${r.timing.pairs} pairs`);
    return L;
}
