// WebGLEngine/tools/ship/headToHead126.mjs -- Round H126 (brain/HEAD_TO_HEAD.md): a faster CPU NeDO network, bit-identical.
//
// physics/learned/nedoNetFast.mjs restructures nedoNet.forward (buffers reused, dense layers register-blocked) without
// changing one operation or its order. This library checks that claim three ways -- H97's network fixtures, a contact state,
// and 300-step runs through nedoSolver -- and times the two side by side.
import os from "node:os";
import * as X96 from "./headToHead96.mjs";
import { forward, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { makeFastForward } from "../../physics/learned/nedoNetFast.mjs";
import { createState, step, stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { buildClothModel, NEDO_MATERIAL } from "../../physics/xpbd/incrementalPotential.mjs";

export const SIDES = Object.freeze([21, 41, 81]), REPS = 20, WARMUP = 3, ITERATIONS = 10, STEPS = 300;
export const FASTER = 2;                       // the verdict's bar at 21 x 21
export const LOAD_SHARE = 0.5;                 // check 3: the one-minute load average below half the core count

const same = (a, b) => !!a && !!b && a.length === b.length && Array.prototype.every.call(a, (v, i) => Object.is(v, b[i]));
export const outputsIdentical = (a, b) => same(a.update, b.update) && same(a.direction, b.direction) && same(a.rawGradient, b.rawGradient) && same(a.logScale, b.logScale);

// (1a) H97's network fixtures.
export function fixtureIdentity(fixtures, W) {
    return fixtures.network.map((c) => {
        const graph = meshGraph(c.n, c.edges), input = { gradient: c.gradient, lastGradient: c.lastGradient, lastUpdate: c.lastUpdate, logScale: c.logScale };
        return { case: c.case, identical: outputsIdentical(forward(W, input, c.pinned, graph), makeFastForward(W, c.n, graph)(input, c.pinned)) };
    });
}

// (1b) DRAPE's step-20 state (the H101 reference run 20 steps from rest), its "nedo" gradient, a recorded history.
export function contactIdentity(W, evaluate) {
    const scene = X96.sceneOf("DRAPE"), model = X96.modelOf(scene), graph = meshGraph(model.n, model.edges);
    let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
    for (let n = 0; n < 20; n++) { const q = X96.stepProblem(scene, x, v, n), r = X96.lbfgs(model, q.ctx, q.x0, X96.REFERENCES.h101); for (let i = 0; i < x.length; i++) v[i] = (r.x[i] - x[i]) / X96.DT; x = r.x; }
    const p = X96.stepProblem(scene, x, v, 20), g = evaluate(model, p.x0, p.ctx, { gradient: "nedo" }).grad;
    const input = { gradient: g, lastGradient: g.map((q) => 0.5 * q), lastUpdate: v.map((q) => q * X96.DT), logScale: [-7, -6.8, -7.1] };
    return { identical: outputsIdentical(forward(W, input, model.pinned, graph), makeFastForward(W, model.n, graph)(input, model.pinned)) };
}

// (2) The same NeDO run on one sheet through nedoSolver: the float64 port (step) against the fast network (stepAsync).
export async function trajectoryIdentity(sceneName, W, steps = STEPS, k = ITERATIONS) {
    const scene = X96.sceneOf(sceneName), model = X96.modelOf(scene), graph = meshGraph(model.n, model.edges), fast = makeFastForward(W, model.n, graph);
    const net = async (input, pinned) => fast(input, pinned);
    const a = createState(Float64Array.from(scene.rest), new Float64Array(3 * model.n)), b = createState(Float64Array.from(scene.rest), new Float64Array(3 * model.n));
    let firstDiff = null;
    for (let n = 0; n < steps; n++) {
        const ctx = (s) => ({ dt: X96.DT, gravity: scene.gravity, planes: scene.planesAt(s.positions), pinTargets: scene.pinTargets((n + 1) * X96.DT) });
        step(a, model, ctx(a), { iterations: k, weights: W, graph });
        await stepAsync(b, model, ctx(b), { iterations: k, network: net, graph });
        if (firstDiff === null && !(same(a.positions, b.positions) && same(a.velocity, b.velocity))) firstDiff = n;
    }
    return { scene: sceneName, steps, iterations: k, identical: firstDiff === null, firstDiff };
}

// A square sheet of side s for the timing (two corners pinned, spacing H96's).
export function sheetModel(side) {
    const n = side * side, rest = new Float64Array(3 * n), faces = [], pinned = new Uint8Array(n);
    for (let r = 0; r < side; r++) for (let c = 0; c < side; c++) { const i = r * side + c; rest[3 * i] = c * X96.SPACING; rest[3 * i + 2] = r * X96.SPACING; }
    for (let r = 0; r < side - 1; r++) for (let c = 0; c < side - 1; c++) { const a = r * side + c; faces.push(a, a + 1, a + side, a + 1, a + side + 1, a + side); }
    pinned[0] = 1; pinned[side - 1] = 1;
    const model = buildClothModel(rest, Int32Array.from(faces), pinned, NEDO_MATERIAL);
    return { n, model, graph: meshGraph(n, model.edges) };
}

// (3) Interleaved timing: per side, the median of REPS calls of each after WARMUP, the load average read before each arm.
export function timing(W, sides = SIDES, reps = REPS, warm = WARMUP, clock = () => performance.now(), load = () => os.loadavg()[0]) {
    return sides.map((side) => {
        const { n, model, graph } = sheetModel(side), fast = makeFastForward(W, n, graph);
        const input = { gradient: new Float64Array(3 * n).map((_, i) => Math.sin(0.7 * i)), lastGradient: new Float64Array(3 * n).map((_, i) => 0.3 * Math.cos(i)), lastUpdate: new Float64Array(3 * n).map((_, i) => 1e-4 * Math.sin(2 * i)), logScale: [-7, -6.5, -7.2] };
        const run = { old: () => forward(W, input, model.pinned, graph), fast: () => fast(input, model.pinned) };
        for (let i = 0; i < warm; i++) { run.old(); run.fast(); }
        const ms = { old: [], fast: [] }, loads = [];
        for (let i = 0; i < reps; i++) for (const k of ["old", "fast"]) { loads.push(load()); const t0 = clock(); run[k](); ms[k].push(clock() - t0); }
        const med = (a) => { const s = a.slice().sort((p, q) => p - q); return s[s.length >> 1]; };
        return { side, n, old: med(ms.old), fast: med(ms.fast), factor: med(ms.old) / med(ms.fast), maxLoad: Math.max(...loads) };
    });
}

// res: { fixtures: [...], contact, trajectories: [...], timing: [...], cores }.
export function checksOf(res) {
    const c1 = Array.isArray(res.fixtures) && res.fixtures.length >= 3 && res.fixtures.every((f) => f.identical) && !!res.contact && res.contact.identical;
    const c2 = Array.isArray(res.trajectories) && X96.SCENES.every((s) => res.trajectories.some((t) => t.scene === s && t.steps === STEPS && t.identical));
    const c3 = Array.isArray(res.timing) && res.timing.length === SIDES.length && res.timing.every((t) => t.maxLoad < LOAD_SHARE * res.cores);
    const checks = [c1, c2, c3];
    return { checks, failed: checks.map((ok, i) => (ok ? null : i + 1)).filter(Boolean), weighed: checks.every(Boolean) };
}

export function verdictOf(res) {
    const ch = checksOf(res);
    if (!ch.weighed) return { weighed: false, line: "NOT WEIGHED: check " + ch.failed.join(", ") + " failed" };
    const t21 = res.timing.find((t) => t.side === 21);
    return { weighed: true, faster: t21.factor >= FASTER,
             line: (t21.factor >= FASTER ? "FASTER" : "NOT FASTER") + ` AT 21 x 21: ${t21.factor.toFixed(2)}x (${t21.old.toFixed(1)} -> ${t21.fast.toFixed(1)} ms per call); ` +
                   res.timing.map((t) => `${t.side} x ${t.side}: ${t.factor.toFixed(2)}x`).join(", ") };
}

export function report(res) {
    const out = ["[h126] VERDICT " + verdictOf(res).line];
    out.push(`[h126] fixtures bit-identical: ${(res.fixtures || []).map((f) => f.case + " " + f.identical).join(", ")}; DRAPE step-20 contact state: ${res.contact?.identical}`);
    for (const t of res.trajectories || []) out.push(`[h126] ${t.scene} ${t.steps} steps at ${t.iterations} iterations: ${t.identical ? "bit-identical at every step" : "first differs at step " + t.firstDiff}`);
    for (const t of res.timing || []) out.push(`[h126] ${t.side} x ${t.side} (${t.n} vertices): old ${t.old.toFixed(1)} ms, fast ${t.fast.toFixed(1)} ms, ${t.factor.toFixed(2)}x; load at most ${t.maxLoad.toFixed(2)} on ${res.cores} cores`);
    return out;
}
