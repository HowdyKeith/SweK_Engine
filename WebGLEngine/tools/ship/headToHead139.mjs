// WebGLEngine/tools/ship/headToHead139.mjs -- Round H139 of brain/HEAD_TO_HEAD.md (registered 2026-12-17)
// ---------------------------------------------------------------------------------------------------------------
// SELF-CONTACT ON THE RESIDENT STEP, TIMED ON REAL HARDWARE: H136's two arms, each on its own trajectory from rest,
// 150 steps of DRAPE (self-contact, 10 iterations) and FOLD (5): W' the per-iteration path with H109's GPU DAT, R the
// resident step with self-contact. Opens no device: the command (headToHead139Cmd.mjs) hands one in.
// ---------------------------------------------------------------------------------------------------------------
import * as H35 from "./headToHead135.mjs";
import { createState, stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";
import { adapterIsHardware, SOFTWARE } from "./headToHead103.mjs";

export { adapterIsHardware, SOFTWARE };
export const SCENES = H35.SCENES;
export const STEPS = H35.STEPS;
export const ARMS = Object.freeze(["W", "R"]);
export const FASTER = 0.8, MIN_CONTACT_STEPS = 10;

export const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };
const pairCount = (p) => (p ? p.vt.length + p.ee.length : 0);

/** One arm ("W" or "R") on its own trajectory from rest. arms: { network, dat, resident }. Returns per-step ms and pair counts. */
export async function runArm(name, arm, arms, { steps = STEPS, now = () => performance.now() } = {}) {
    if (!ARMS.includes(arm)) throw new Error("headToHead139: no arm " + arm);
    const S = H35.sceneFor(name), s = createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n));
    const sim = arm === "R" ? arms.resident.bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact }) : null;
    const ms = [], pairs = []; let finite = true, pins = true;
    for (let n = 0; n < steps; n++) {
        const ctx = H35.ctxAt(S, s.positions, n), t = now();
        if (sim) await sim.step(s, ctx, { iterations: S.iterations });
        else await stepAsync(s, S.model, ctx, { iterations: S.iterations, graph: S.graph, network: arms.network, gradient: LAB_GRADIENT, selfContact: S.contact, dat: arms.dat });
        ms.push(now() - t); pairs.push(pairCount(s.pairs));
        finite = finite && s.positions.every(Number.isFinite); pins = pins && H35.pinsOn(S, s.positions, n);
    }
    const stats = sim ? { halts: sim.stats.halts, submissions: sim.stats.submissions } : null;
    if (sim) sim.destroy();
    return { arm, steps: ms.length, ms, pairs, finite, pins, stats };
}

/** A run's numbers: median over all steps, over the steps with at least one pair, min, max, contact steps. */
export function summariseRun(r) {
    const c = r.ms.filter((_, i) => r.pairs[i] > 0), per = (x) => (r.stats ? x / Math.max(1, r.steps) : null);
    return { steps: r.steps, median: median(r.ms), contactMedian: c.length ? median(c) : null, min: Math.min(...r.ms), max: Math.max(...r.ms),
             contactSteps: c.length, maxPairs: Math.max(0, ...r.pairs), finite: r.finite, pins: r.pins,
             haltsPerStep: r.stats ? per(r.stats.halts) : null, readbacksPerStep: r.stats ? per(r.stats.submissions) : null };
}

// reading: { steps, scenes: { NAME: { W: summary, R: summary } } }
export function checks(reading, adapter) {
    const runs = SCENES.flatMap((n) => ARMS.map((a) => (reading.scenes[n] || {})[a]));
    const c1 = adapterIsHardware(adapter);
    const c2 = runs.every((r) => r && r.steps === reading.steps && r.finite && r.pins);
    const d = reading.scenes.DRAPE || {}, c3 = ARMS.every((a) => d[a] && d[a].contactSteps >= MIN_CONTACT_STEPS);
    return { c1, c2, c3, weighed: c1 && c2 && c3 };
}
export const verdictOf = (reading) => SCENES.every((n) => { const s = reading.scenes[n]; return s && s.R && s.W && s.R.median <= FASTER * s.W.median; }) ? "WORTH IT" : "NOT WORTH IT";

export function report(r) {
    if (!r.scenes) return [`ADAPTER ${r.adapter || "none"}`, r.notRun ? `NOT RUN: ${r.notRun}` : "NOT RUN: not a hardware adapter (H103's rule); --allow-software for a smoke"];
    const f = (x) => (x == null ? "-" : x.toFixed(2)), c = r.checks;
    return [`ADAPTER ${r.adapter}`,
        ...SCENES.map((n) => { const { W, R } = r.scenes[n]; return `${n}: R ${f(R.median)} ms, W' ${f(W.median)} ms per step (R/W' ${f(R.median / W.median)}); on contact steps R ${f(R.contactMedian)}, W' ${f(W.contactMedian)} ms (${R.contactSteps}/${W.contactSteps} steps); R ${f(R.haltsPerStep)} halts, ${f(R.readbacksPerStep)} readbacks per step; up to ${R.maxPairs}/${W.maxPairs} pairs`; }),
        `CHECKS 1 ${c.c1} 2 ${c.c2} 3 ${c.c3}`,
        `VERDICT ${c.weighed ? r.verdict : "NOT WEIGHED (" + r.verdict + " unweighed)"}${r.smoke ? " (SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND)" : ""}`];
}
