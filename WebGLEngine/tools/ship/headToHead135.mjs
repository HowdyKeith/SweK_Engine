// WebGLEngine/tools/ship/headToHead135.mjs -- H135: self-contact inside the resident step (brain/HEAD_TO_HEAD.md)
// ---------------------------------------------------------------------------------------------------------------
// Three arms on DRAPE (contact on, 10 iterations) and FOLD (5), the lab's exact gradient, 150 steps from the start:
//   W       the lab's per-iteration path: nedoSolver.stepAsync with the H119 network on the device, the gradient and DAT
//           on the CPU in float64
//   R       the resident step with self-contact (physics/learned/nedoResident.mjs), loaded with W's state before every
//           step and taking that step too (paired)
//   R-free  the resident step on its own trajectory
// Checks: 1 paired positions within 5e-6 m; 2 paired pair sets equal; 3 R-free finite, pins on target, no crossing in
// DAT's reach. HOLDS if all three pass on both scenes.
// ---------------------------------------------------------------------------------------------------------------

import * as X96 from "./headToHead96.mjs";
import { foldScene, selfContactOf } from "./headToHead107.mjs";
import { meshGraph } from "../../physics/learned/nedoNet.mjs";
import { createState, stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { intersections } from "../../physics/xpbd/clothSelfContact.mjs";
import { LAB_GRADIENT, LAB_AUTO_ITERS } from "../../physics/learned/nedoLabScene.mjs";

export const SCENES = Object.freeze(["DRAPE", "FOLD"]);
export const STEPS = 150;
export const PAIRED_TOL = 5e-6;

export function sceneFor(name) {
    const sc = name === "FOLD" ? foldScene() : X96.sceneOf(name), model = X96.modelOf(sc);
    return { name, sc, model, graph: meshGraph(model.n, model.edges), contact: selfContactOf(model), iterations: LAB_AUTO_ITERS[name] };
}
// The lab's step context (nedoLabScene.makeCloth): planes at the step's start, pins at the step's end.
export const ctxAt = (S, x, n) => ({ dt: X96.DT, gravity: S.sc.gravity, planes: S.sc.planesAt(x), pinTargets: S.sc.pinTargets((n + 1) * X96.DT) });
export const pinsOn = (S, x, n) => { const t = S.sc.pinTargets((n + 1) * X96.DT); return S.sc.pins.every((v, r) => [0, 1, 2].every((q) => x[3 * v + q] === t[3 * r + q])); };
export const pairKey = (p) => (p ? [...p.vt.map(([a, b]) => "v" + a + "," + b), ...p.ee.map(([a, b]) => "e" + a + "," + b)].sort().join(" ") : "");
export const maxDiff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i])); return d; };

export function cloneState(s) {
    const f = (a) => (a ? Float64Array.from(a) : a);
    return { ...s, positions: f(s.positions), velocity: f(s.velocity), previousVelocity: f(s.previousVelocity), reference: f(s.reference),
             history: s.history && { lastGradient: f(s.history.lastGradient), lastUpdate: f(s.history.lastUpdate), logScale: [...s.history.logScale] },
             pairs: s.pairs && { vt: s.pairs.vt.map((p) => [...p]), ee: s.pairs.ee.map((p) => [...p]) } };
}

// Paired: W steps; R is loaded with W's state before each step and takes the same step. Rows per step.
// arms: { network(input, pinned, graph) -> Promise, resident: makeNedoResident(...) }
export async function runPaired(name, arms, { steps = STEPS, now = () => Date.now(), onStep = null } = {}) {
    const S = sceneFor(name), sim = arms.resident.bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact });
    let w = createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n));
    const rows = [];
    for (let n = 0; n < steps; n++) {
        const r = cloneState(w);
        sim.load(r);
        const h0 = { ...sim.stats };
        let t = now();
        await stepAsync(w, S.model, ctxAt(S, w.positions, n), { iterations: S.iterations, graph: S.graph, network: arms.network, gradient: LAB_GRADIENT, selfContact: S.contact });
        const tW = now() - t; t = now();
        await sim.step(r, ctxAt(S, r.positions, n), { iterations: S.iterations });
        const tR = now() - t;
        const row = { step: n, diff: maxDiff(w.positions, r.positions), samePairs: pairKey(w.pairs) === pairKey(r.pairs), pairs: w.pairs ? w.pairs.vt.length + w.pairs.ee.length : 0,
                      halts: sim.stats.halts - h0.halts, submissions: sim.stats.submissions - h0.submissions, tW, tR };
        rows.push(row);
        if (onStep) onStep(row);
    }
    sim.destroy();
    return rows;
}
// R-free: the resident step on its own trajectory.
export async function runFree(name, arms, { steps = STEPS, onStep = null } = {}) {
    const S = sceneFor(name), sim = arms.resident.bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact });
    const s = createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n));
    const rows = [];
    for (let n = 0; n < steps; n++) {
        await sim.step(s, ctxAt(S, s.positions, n), { iterations: S.iterations });
        const x = s.positions, cross = intersections(x, S.model.faces, S.model.edges, S.contact.filter);
        const row = { step: n, finite: x.every(Number.isFinite), pins: pinsOn(S, x, n), inScope: cross.inScope, all: cross.all, pairs: s.pairs ? s.pairs.vt.length + s.pairs.ee.length : 0 };
        rows.push(row);
        if (onStep) onStep(row);
    }
    sim.destroy();
    return rows;
}

export function summarise(paired, free) {
    const sum = (a, f) => a.reduce((s, r) => s + f(r), 0);
    return {
        steps: paired.length,
        worstDiff: Math.max(0, ...paired.map((r) => r.diff)), worstStep: paired.reduce((b, r) => (r.diff > b.diff ? r : b), { diff: -1, step: -1 }).step,
        pairMismatches: paired.filter((r) => !r.samePairs).map((r) => r.step),
        maxPairs: Math.max(0, ...paired.map((r) => r.pairs)),
        haltsPerStep: sum(paired, (r) => r.halts) / Math.max(1, paired.length),
        readbacksPerStep: sum(paired, (r) => r.submissions) / Math.max(1, paired.length),
        msW: sum(paired, (r) => r.tW) / Math.max(1, paired.length), msR: sum(paired, (r) => r.tR) / Math.max(1, paired.length),
        freeSteps: free.length, nonFinite: free.filter((r) => !r.finite).map((r) => r.step), pinMisses: free.filter((r) => !r.pins).map((r) => r.step),
        crossingsInScope: sum(free, (r) => r.inScope), crossingsAll: sum(free, (r) => r.all), freeMaxPairs: Math.max(0, ...free.map((r) => r.pairs)),
        // Per step (2026-12-17, after H136 kept only each scene's worst): the paired drift, pair count and halts of every
        // step, and the first step whose drift passes PAIRED_TOL (-1: none). Reported, never graded; diffs to 3 figures.
        firstOver: (paired.find((r) => r.diff > PAIRED_TOL) || { step: -1 }).step,
        series: { diff: paired.map((r) => Number(r.diff.toPrecision(3))), pairs: paired.map((r) => r.pairs), halts: paired.map((r) => r.halts) },
    };
}

// reading: { scenes: { DRAPE: summary, FOLD: summary }, steps }
export function checks(reading) {
    const out = [];
    for (const name of SCENES) {
        const s = reading.scenes[name];
        if (!s) { out.push({ scene: name, id: 0, pass: false, what: "no reading" }); continue; }
        out.push({ scene: name, id: 1, pass: s.steps === reading.steps && s.worstDiff <= PAIRED_TOL, what: `paired: worst ${s.worstDiff.toExponential(2)} m at step ${s.worstStep} (bound ${PAIRED_TOL}) over ${s.steps} steps` });
        out.push({ scene: name, id: 2, pass: s.steps === reading.steps && s.pairMismatches.length === 0, what: `paired: pair sets differ on ${s.pairMismatches.length} step(s)${s.pairMismatches.length ? " (first " + s.pairMismatches[0] + ")" : ""}; up to ${s.maxPairs} pairs` });
        out.push({ scene: name, id: 3, pass: s.freeSteps === reading.steps && !s.nonFinite.length && !s.pinMisses.length && s.crossingsInScope === 0,
                   what: `free: ${s.nonFinite.length} non-finite, ${s.pinMisses.length} pin misses, ${s.crossingsInScope} crossings in DAT's reach (${s.crossingsAll} in all) over ${s.freeSteps} steps` });
    }
    return out;
}
export function verdictOf(reading) {
    const c = checks(reading), bad = c.filter((x) => !x.pass);
    if (!bad.length) return "HOLDS";
    return "DOES NOT HOLD (" + bad.map((x) => `${x.scene} check ${x.id}`).join(", ") + ")";
}
export function report(reading) {
    const lines = [`H135 -- self-contact inside the resident step (${reading.adapter || "adapter unknown"}), ${reading.steps} steps`];
    for (const name of SCENES) {
        const s = reading.scenes[name]; if (!s) continue;
        lines.push(`  ${name}: halts ${s.haltsPerStep.toFixed(2)} / step, readbacks ${s.readbacksPerStep.toFixed(2)} / step; W ${s.msW.toFixed(0)} ms, R ${s.msR.toFixed(0)} ms per step (not graded)`);
    }
    for (const c of checks(reading)) lines.push(`  ${c.pass ? "PASS" : "FAIL"}  ${c.scene} ${c.id}: ${c.what}`);
    lines.push("  verdict: " + verdictOf(reading));
    return lines;
}
