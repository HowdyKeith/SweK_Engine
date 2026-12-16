// WebGLEngine/tools/ship/headToHead136.mjs -- H136: H135 re-graded against the lab's own per-iteration path (brain/HEAD_TO_HEAD.md)
// ---------------------------------------------------------------------------------------------------------------
// W' is the per-iteration path with H109's GPU DAT (float32), the lab's setting with a device. R is the resident step
// with self-contact, paired with W' every step (H135's pairing). Free runs: R and W' each from 5 starts (rest + a
// 1e-7 m nudge on every coordinate, seeds 1-5; seed 0 none). Check 3 reads R's median crossings in DAT's reach
// against the largest of W''s 5.
// ---------------------------------------------------------------------------------------------------------------

import * as H35 from "./headToHead135.mjs";
import { createState, stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { intersections } from "../../physics/xpbd/clothSelfContact.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";

export const SCENES = H35.SCENES;
export const STEPS = H35.STEPS;
export const PAIRED_TOL = H35.PAIRED_TOL;
export const SEEDS = Object.freeze([0, 1, 2, 3, 4]);
export const NUDGE = 1e-7;

// The start for a seed: rest, plus NUDGE times a sign drawn per coordinate (an LCG; seed 0: no nudge). Pinned rows are
// nudged too: the pins are placed on their targets at the first step.
export function startFor(rest, seed) {
    const x = Float64Array.from(rest);
    if (!seed) return x;
    let s = (seed * 2654435761) >>> 0;
    for (let i = 0; i < x.length; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; x[i] += (s & 0x10000 ? 1 : -1) * NUDGE; }
    return x;
}
export const median = (a) => { const b = [...a].sort((p, q) => p - q), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };

// arms: { network, dat: makeDatGpu(...), resident: makeNedoResident(...) }
const wStep = (S, s, n, arms) => stepAsync(s, S.model, H35.ctxAt(S, s.positions, n), { iterations: S.iterations, graph: S.graph, network: arms.network, gradient: LAB_GRADIENT, selfContact: S.contact, dat: arms.dat });

export async function runPaired(name, arms, { steps = STEPS, now = () => Date.now(), onStep = null } = {}) {
    const S = H35.sceneFor(name), sim = arms.resident.bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact });
    const w = createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n)), rows = [];
    for (let n = 0; n < steps; n++) {
        const r = H35.cloneState(w); sim.load(r);
        const h0 = { ...sim.stats };
        let t = now(); await wStep(S, w, n, arms); const tW = now() - t;
        t = now(); await sim.step(r, H35.ctxAt(S, r.positions, n), { iterations: S.iterations }); const tR = now() - t;
        const row = { step: n, diff: H35.maxDiff(w.positions, r.positions), samePairs: H35.pairKey(w.pairs) === H35.pairKey(r.pairs), pairs: w.pairs ? w.pairs.vt.length + w.pairs.ee.length : 0,
                      halts: sim.stats.halts - h0.halts, submissions: sim.stats.submissions - h0.submissions, tW, tR };
        rows.push(row); if (onStep) onStep(row);
    }
    sim.destroy();
    return rows;
}
// One free run of arm "R" or "W" from a seed's start. Returns per-run totals.
export async function runFree(name, arm, seed, arms, { steps = STEPS } = {}) {
    const S = H35.sceneFor(name), s = createState(startFor(S.sc.rest, seed), new Float64Array(3 * S.model.n));
    const sim = arm === "R" ? arms.resident.bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact }) : null;
    let inScope = 0, all = 0, finite = true, pins = true, crossSteps = 0;
    for (let n = 0; n < steps; n++) {
        if (sim) await sim.step(s, H35.ctxAt(S, s.positions, n), { iterations: S.iterations }); else await wStep(S, s, n, arms);
        const x = s.positions, c = intersections(x, S.model.faces, S.model.edges, S.contact.filter);
        inScope += c.inScope; all += c.all; if (c.inScope) crossSteps++;
        finite = finite && x.every(Number.isFinite); pins = pins && H35.pinsOn(S, x, n);
    }
    if (sim) sim.destroy();
    return { arm, seed, steps, inScope, all, crossSteps, finite, pins };
}

// reading: { steps, scenes: { NAME: { paired: summary (H135's summarise of the paired rows, free part empty), free: [runs] } } }
export function checks(reading) {
    const out = [];
    for (const name of SCENES) {
        const s = reading.scenes[name];
        if (!s) { out.push({ scene: name, id: 0, pass: false, what: "no reading" }); continue; }
        const p = s.paired, R = s.free.filter((f) => f.arm === "R"), W = s.free.filter((f) => f.arm === "W");
        out.push({ scene: name, id: 1, pass: p.steps === reading.steps && p.worstDiff <= PAIRED_TOL, what: `paired: worst ${p.worstDiff.toExponential(2)} m at step ${p.worstStep} (bound ${PAIRED_TOL}) over ${p.steps} steps` });
        out.push({ scene: name, id: 2, pass: p.steps === reading.steps && p.pairMismatches.length === 0, what: `paired: pair sets differ on ${p.pairMismatches.length} step(s); up to ${p.maxPairs} pairs` });
        const full = (runs) => runs.length === SEEDS.length && SEEDS.every((k) => runs.some((f) => f.seed === k)) && runs.every((f) => f.steps === reading.steps);
        const rMed = R.length ? median(R.map((f) => f.inScope)) : NaN, wMax = W.length ? Math.max(...W.map((f) => f.inScope)) : NaN;
        out.push({ scene: name, id: 3, pass: full(R) && full(W) && R.every((f) => f.finite && f.pins) && rMed <= wMax,
                   what: `free: R crossings in reach [${R.map((f) => f.inScope).join(", ")}] (median ${rMed}), W' [${W.map((f) => f.inScope).join(", ")}] (largest ${wMax}); R non-finite ${R.filter((f) => !f.finite).length}, pin misses ${R.filter((f) => !f.pins).length}` });
    }
    return out;
}
export function verdictOf(reading) {
    const bad = checks(reading).filter((x) => !x.pass);
    return bad.length ? "DOES NOT HOLD (" + bad.map((x) => `${x.scene} check ${x.id}`).join(", ") + ")" : "HOLDS";
}
export function report(reading) {
    const lines = [`H136 -- H135 re-graded against the lab's per-iteration path (${reading.adapter || "adapter unknown"}), ${reading.steps} steps`];
    for (const name of SCENES) {
        const s = reading.scenes[name]; if (!s) continue;
        lines.push(`  ${name}: halts ${s.paired.haltsPerStep.toFixed(2)} / step, readbacks ${s.paired.readbacksPerStep.toFixed(2)} / step; W' ${s.paired.msW.toFixed(0)} ms, R ${s.paired.msR.toFixed(0)} ms per step (not graded)`);
        for (const f of s.free) lines.push(`    free ${f.arm} seed ${f.seed}: ${f.inScope} crossings in reach on ${f.crossSteps} steps (${f.all} in all)${f.finite ? "" : ", NON-FINITE"}${f.pins ? "" : ", PIN MISS"}`);
    }
    for (const c of checks(reading)) lines.push(`  ${c.pass ? "PASS" : "FAIL"}  ${c.scene} ${c.id}: ${c.what}`);
    lines.push("  verdict: " + verdictOf(reading));
    return lines;
}
