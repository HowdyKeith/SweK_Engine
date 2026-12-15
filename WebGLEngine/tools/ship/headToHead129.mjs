// WebGLEngine/tools/ship/headToHead129.mjs -- Round H129 of brain/HEAD_TO_HEAD.md (registered 2026-12-15)
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S NETWORK IN WEBASSEMBLY SIMD, BIT-IDENTICAL. physics/learned/nedoNetSimd.mjs runs the dense layers in a generated
// WebAssembly module (f64x2, separate multiply and add, i in order) and everything else as nedoNetFast does. This library
// checks it the ways H126 checked nedoNetFast -- H97's network fixtures, DRAPE's contact state, 300-step runs through
// nedoSolver against the plain network -- and times it against nedoNetFast on a quiet box (H127's rule).
//   1  bit-identical to nedoNet.forward on the fixtures and the contact case
//   2  300-step trajectories on HANG, DRAPE and TWIST bit-identical to the plain network's
//   3  the one-minute load below QUIET before timing, and every reading before a timed call below LOAD_SHARE x cores
//   4  the timing covers SIDES with REPS interleaved calls of each after WARMUP
// Verdict: FASTER if nedoNetFast / SIMD at 21 x 21 is at least FASTER (1.5x).
// ---------------------------------------------------------------------------------------------------------------
import os from "node:os";
import * as X96 from "./headToHead96.mjs";
import { SIDES, REPS, WARMUP, ITERATIONS, STEPS, LOAD_SHARE, outputsIdentical, sheetModel } from "./headToHead126.mjs";
import { QUIET } from "./headToHead127.mjs";
import { forward, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { makeFastForward } from "../../physics/learned/nedoNetFast.mjs";
import { makeSimdForward } from "../../physics/learned/nedoNetSimd.mjs";
import { createState, step, stepAsync } from "../../physics/learned/nedoSolver.mjs";

export { SIDES, REPS, WARMUP, ITERATIONS, STEPS, LOAD_SHARE, QUIET };
export const FASTER = 1.5;
const same = (a, b) => !!a && !!b && a.length === b.length && Array.prototype.every.call(a, (v, i) => Object.is(v, b[i]));
const num = (x) => typeof x === "number" && Number.isFinite(x);

// (1a) H97's network fixtures: the SIMD network against nedoNet.forward.
export function fixtureIdentity(fixtures, W, make = makeSimdForward) {
    return fixtures.network.map((c) => {
        const graph = meshGraph(c.n, c.edges), input = { gradient: c.gradient, lastGradient: c.lastGradient, lastUpdate: c.lastUpdate, logScale: c.logScale };
        return { case: c.case, identical: outputsIdentical(forward(W, input, c.pinned, graph), make(W, c.n, graph)(input, c.pinned)) };
    });
}

// (1b) DRAPE's step-20 state (H101's reference run 20 steps from rest), its "nedo" gradient, a recorded history -- H126's case.
export function contactIdentity(W, evaluate, make = makeSimdForward) {
    const scene = X96.sceneOf("DRAPE"), model = X96.modelOf(scene), graph = meshGraph(model.n, model.edges);
    let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
    for (let n = 0; n < 20; n++) { const q = X96.stepProblem(scene, x, v, n), r = X96.lbfgs(model, q.ctx, q.x0, X96.REFERENCES.h101); for (let i = 0; i < x.length; i++) v[i] = (r.x[i] - x[i]) / X96.DT; x = r.x; }
    const p = X96.stepProblem(scene, x, v, 20), g = evaluate(model, p.x0, p.ctx, { gradient: "nedo" }).grad;
    const input = { gradient: g, lastGradient: g.map((q) => 0.5 * q), lastUpdate: v.map((q) => q * X96.DT), logScale: [-7, -6.8, -7.1] };
    return { identical: outputsIdentical(forward(W, input, model.pinned, graph), make(W, model.n, graph)(input, model.pinned)) };
}

// (2) One sheet through nedoSolver: the plain network (step) against the SIMD one (stepAsync), positions and velocities.
export async function trajectoryIdentity(sceneName, W, steps = STEPS, k = ITERATIONS, make = makeSimdForward) {
    const scene = X96.sceneOf(sceneName), model = X96.modelOf(scene), graph = meshGraph(model.n, model.edges), fast = make(W, model.n, graph);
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

// (3, 4) Interleaved timing: nedoNetFast against the SIMD network, the median of REPS calls of each after WARMUP,
// the one-minute load read before every timed call.
export function timing(W, sides = SIDES, reps = REPS, warm = WARMUP, clock = () => performance.now(), load = () => os.loadavg()[0], make = makeSimdForward) {
    return sides.map((side) => {
        const { n, model, graph } = sheetModel(side), fast = makeFastForward(W, n, graph), simd = make(W, n, graph);
        const input = { gradient: new Float64Array(3 * n).map((_, i) => Math.sin(0.7 * i)), lastGradient: new Float64Array(3 * n).map((_, i) => 0.3 * Math.cos(i)), lastUpdate: new Float64Array(3 * n).map((_, i) => 1e-4 * Math.sin(2 * i)), logScale: [-7, -7, -7] };
        const run = { fast: () => fast(input, model.pinned), simd: () => simd(input, model.pinned) };
        for (let i = 0; i < warm; i++) { run.fast(); run.simd(); }
        const ms = { fast: [], simd: [] }, loads = [];
        for (let i = 0; i < reps; i++) for (const k of ["fast", "simd"]) { loads.push(load()); const t0 = clock(); run[k](); ms[k].push(clock() - t0); }
        const med = (a) => { const s = a.slice().sort((p, q) => p - q); return s[s.length >> 1]; };
        return { side, n, reps, fast: med(ms.fast), simd: med(ms.simd), factor: med(ms.fast) / med(ms.simd), maxLoad: Math.max(...loads) };
    });
}

/** res: { fixtures, contact, trajectories, startLoad, timing, cores, notRun? } */
export function checksOf(res) {
    const t = Array.isArray(res.timing) ? res.timing : [];
    const c1 = Array.isArray(res.fixtures) && res.fixtures.length >= 3 && res.fixtures.every((f) => f.identical === true) && !!res.contact && res.contact.identical === true;
    const c2 = Array.isArray(res.trajectories) && X96.SCENES.every((s) => res.trajectories.some((x) => x.scene === s && x.steps === STEPS && x.identical === true));
    const c3 = num(res.startLoad) && res.startLoad < QUIET && num(res.cores) && res.cores > 0 && t.length > 0 && t.every((x) => num(x.maxLoad) && x.maxLoad < LOAD_SHARE * res.cores);
    const c4 = t.length === SIDES.length && SIDES.every((s) => t.some((x) => x.side === s && x.n === s * s && x.reps === REPS && num(x.fast) && num(x.simd) && x.fast > 0 && x.simd > 0));
    const checks = [c1, c2, c3, c4];
    return { checks, failed: checks.map((ok, i) => (ok ? null : i + 1)).filter(Boolean), weighed: !res.notRun && checks.every(Boolean) };
}

export function verdictOf(res) {
    if (res.notRun) return { weighed: false, line: "NOT RUN: " + res.notRun };
    const ch = checksOf(res);
    if (!ch.weighed) return { weighed: false, line: "NOT WEIGHED: check " + ch.failed.join(", ") + " failed" };
    const t21 = res.timing.find((t) => t.side === 21), f = t21.fast / t21.simd;
    return { weighed: true, faster: f >= FASTER,
             line: (f >= FASTER ? "FASTER" : "NOT FASTER") + ` AT 21 x 21: ${f.toFixed(2)}x (${t21.fast.toFixed(1)} -> ${t21.simd.toFixed(1)} ms per call); ` +
                   res.timing.map((t) => `${t.side} x ${t.side}: ${(t.fast / t.simd).toFixed(2)}x`).join(", ") };
}

export function report(res) {
    const out = ["[h129] VERDICT " + verdictOf(res).line];
    if (res.notRun) return out;
    out.push(`[h129] fixtures: ${(res.fixtures || []).map((f) => `${f.case} ${f.identical ? "identical" : "DIFFERENT"}`).join(", ")}; contact ${res.contact && res.contact.identical ? "identical" : "DIFFERENT"}`);
    for (const t of res.trajectories || []) out.push(`[h129] ${t.scene}: ${t.steps} steps at ${t.iterations} iterations ${t.identical ? "bit-identical" : "first differs at step " + t.firstDiff}`);
    if (res.waitedS !== undefined) out.push(`[h129] waited ${res.waitedS} s for the one-minute load to fall below ${QUIET} (it read ${num(res.startLoad) ? res.startLoad.toFixed(2) : "?"} when timing began)`);
    for (const t of res.timing || []) out.push(`[h129] ${t.side} x ${t.side} (${t.n} vertices): nedoNetFast ${t.fast.toFixed(1)} ms, SIMD ${t.simd.toFixed(1)} ms, ${(t.fast / t.simd).toFixed(2)}x; load at most ${t.maxLoad.toFixed(2)}`);
    const ch = checksOf(res);
    ch.checks.forEach((ok, i) => out.push(`[h129] ${ok ? "PASS" : "FAIL"}  CHECK ${i + 1}`));
    if (res.short) out.push(`[h129] SHORT: ${res.steps} steps, a smoke; this is not the round's result`);
    return out;
}
