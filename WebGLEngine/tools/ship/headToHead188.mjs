// WebGLEngine/tools/ship/headToHead188.mjs -- Round H188 (brain/HEAD_TO_HEAD.md): a soft body, NeDO's whole step on the card against L-BFGS on the
// CPU given the same milliseconds. The library its command (headToHead188Cmd.mjs) and gate share. Opens no device and starts no thread: the device
// step, the weights and the clock are handed in.
import * as X from "./headToHead178.mjs";
import * as B from "../../physics/learned/nedoSoftBody.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { median } from "./headToHead177.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";

export const STEPS = 90, ITERS = Object.freeze([5, 10, 20]), REPEATS = 5, CURVE = Object.freeze([5, 7, 10, 14, 20, 28, 40, 56, 80, 112, 160]);
export const CELLS = Object.freeze([["SOFT", 3e4, 5, 1], ["STIFF", 6e5, 5, 1], ["SOFT8", 3e4, 8, 3], ["SOFT12", 3e4, 12, 6]].map(([key, young, cells, stride]) => Object.freeze({ key, young, cells, stride })));
export const AGREE_ON = Object.freeze(["SOFT", "STIFF"]), AGREE_EVERY = 9, AGREE_AT = 10, AGREE = 2e-6, CONVERGED = 0.995, NEGATIVE = -1e-6, EQUAL_WITHIN = 0.15, REAL_MS = 1000 * X.SOFT_DT;
export const modelOf = (c) => X.blockModel(c.young, { ...X.SOFT, cells: c.cells });
const contextOf = (model, x) => ({ ...X.softContext(x), bodyStiffness: model.contactStiffness }), HOW = Object.freeze({ gradient: "exact", dispatch: "direct", encodeAhead: true });

/** One run of the block on the device: { ms: per awaited step, trace: the positions before the first step and after each }. */
export async function deviceRun(model, graph, resident, iterations, now, steps = STEPS) {
    const sim = resident.bind(model, graph, HOW), s = X.softStart(model), ms = [], trace = [Float64Array.from(s.positions)];
    for (let k = 0; k < steps; k++) { const t = now(); await sim.step(s, contextOf(model, s.positions), { iterations }); ms.push(now() - t); trace.push(Float64Array.from(s.positions)); }
    sim.destroy(); return { ms, trace };
}
/** The same on the CPU: kind LBFGS or RELEASED (NeDO's own CPU step). */
export function cpuRun(model, nets, kind, iterations, now, steps = STEPS) {
    const s = X.softStart(model), ms = [];
    for (let k = 0; k < steps; k++) { const t = now(); X.softAdvance(model, nets, s, kind, iterations); ms.push(now() - t); }
    return { ms, finite: s.positions.every(Number.isFinite) };
}
/** An arm's time: each step's median over the runs, then the mean over the steps. */
export const timeOf = (runs) => runs[0].ms.reduce((t, _, k) => t + median(runs.map((r) => r.ms[k])), 0) / runs[0].ms.length;
/** The curve with no point slower than a later one: a hiccup in one count's timing must not cost L-BFGS iterations. */
export const settled = (curve) => curve.map(([k], i) => [k, Math.min(...curve.slice(i).map((p) => p[1]))]);
/** The iterations L-BFGS gets for ms milliseconds, off its curve [[count, ms], ...]: { count, edge: null, "below" or "above" }. */
export function equalCount(raw, ms) {
    const curve = settled(raw);
    if (ms < curve[0][1]) return { count: curve[0][0], edge: "below" };
    for (let i = 0; i + 1 < curve.length; i++) { const [a, ta] = curve[i], [b, tb] = curve[i + 1]; if (tb > ms) return { count: Math.floor(a + (b - a) * Math.max(0, ms - ta) / (tb - ta)), edge: null }; }
    return { count: curve.at(-1)[0], edge: "above" };
}
/** How far one device step ends from the CPU's step, from the CPU run's own state (its snapshot and history with it): metres, one per state. */
export async function agreement(model, nets, resident, { every = AGREE_EVERY, states = AGREE_AT, iterations = 10 } = {}) {
    const s = X.softStart(model), out = [], copy = (a) => (a ? Float64Array.from(a) : a);
    for (let k = 0; out.length < states; k++) {
        let c = null; if (k % every === 0) c = { ...createState(s.positions, s.velocity), previousVelocity: copy(s.previousVelocity), reference: copy(s.reference), history: s.history && { lastGradient: copy(s.history.lastGradient), lastUpdate: copy(s.history.lastUpdate), logScale: Array.from(s.history.logScale) } };
        const x = copy(s.positions); X.softAdvance(model, nets, s, "RELEASED", iterations); if (!c) continue;
        const sim = resident.bind(model, nets.graph, HOW); sim.load(c); await sim.step(c, contextOf(model, x), { iterations }); sim.destroy();
        out.push(c.positions.reduce((m, v, i) => Math.max(m, Math.abs(v - s.positions[i])), 0));
    }
    return out;
}
/** An arm graded as H178 grades: a run of the device replayed from its trace, or L-BFGS at count. { median, gaps, solves, converged, lowest, finite } */
export function grade(c, weights, { trace = null, count = 0, steps = STEPS } = {}) {
    let k = 0; const id = trace ? "REPLAY-1" : `LBFGS-${count}`, a = X.runScene(c.key, weights, { model: modelOf(c), steps, stride: c.stride, arms: [id], replay: () => trace[++k] }).arms[id];
    return { median: X.medianGap(a), gaps: a.gaps, solves: a.solves, converged: a.converged, lowest: Math.min(...a.gaps.filter((g) => g !== null)), finite: a.finite };
}
/** The least det F over a whole run. */
export const leastOf = (model, trace) => trace.reduce((m, x) => Math.min(m, B.leastVolume(model, x)), Infinity);

// ---------- grading ----------
// r: { adapter, smoke, agreement: { SOFT, STIFF }, cells: { KEY: { n, tets, same, finite, times: { "NEDO-5".., "EQUAL-5".. }, curve, equal: { 5: { count, edge } .. }, cpuNedo, least, arms: { "NEDO-5".., "EQUAL-5".. } } } }
export const ARMS = Object.freeze(ITERS.flatMap((k) => [`NEDO-${k}`, `EQUAL-${k}`]));
const cell = (r, c) => (r.cells || {})[c.key], pos = (v) => Number.isFinite(v) && v > 0;
export function checks(r) {
    const every = (f) => CELLS.every((c) => { const d = cell(r, c); return !!d && f(d, c); }), arms = (d, f) => ARMS.every((id) => d.arms && d.arms[id] && f(d.arms[id], id));
    const rate = (d) => ARMS.reduce((n, id) => n + d.arms[id].converged, 0) / ARMS.reduce((n, id) => n + d.arms[id].solves, 0), worst = AGREE_ON.map((k) => Math.max(...((r.agreement || {})[k] || [Infinity])));
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: every((d, c) => d.same && d.finite && arms(d, (a) => a.finite && a.solves === Math.floor(STEPS / c.stride)) && ARMS.every((id) => pos(d.times[id]))), what: `every arm finite over ${STEPS} steps, and NeDO's runs end bit for bit alike` },
        { id: 3, pass: AGREE_ON.every((k, i) => ((r.agreement || {})[k] || []).length === AGREE_AT && worst[i] <= AGREE), what: `one device step ends within ${AGREE} m of the CPU's (${worst.map((v) => v.toExponential(1)).join(", ")})` },
        { id: 4, pass: every((d) => arms(d, (a) => a.lowest >= NEGATIVE) && rate(d) >= CONVERGED), what: `the reference converges on ${100 * CONVERGED}% of each block's steps, no gap below ${NEGATIVE}` },
        { id: 5, pass: every((d) => ITERS.every((k) => d.equal[k].edge !== null || Math.abs(d.times[`EQUAL-${k}`] / d.times[`NEDO-${k}`] - 1) <= EQUAL_WITHIN)), what: `each EQUAL arm's time is within ${100 * EQUAL_WITHIN}% of its NeDO arm's, or sits at an end of the curve` },
    ];
}
export const PARTS = Object.freeze([...CELLS.map((c) => `NEDO AHEAD AT EQUAL TIME ON ${c.key}`), "REAL TIME", "SAFE"]);
export function partsOf(r) {
    const answers = [...CELLS.map((c) => { const d = cell(r, c); return !!d && d.arms["NEDO-10"].median < d.arms["EQUAL-10"].median; }),
        AGREE_ON.every((k) => r.cells[k].times["NEDO-10"] <= REAL_MS), CELLS.every((c) => cell(r, c).least > 0)];
    return Object.fromEntries(PARTS.map((p, i) => [p, answers[i]]));
}
export const verdictOf = (r) => (checks(r).some((c) => !c.pass) ? "NOT WEIGHED" : Object.entries(partsOf(r)).map(([p, a]) => (a ? p : "NOT " + p)).join("; "));
export function report(r) {
    if (r.notRun) return ["NOT RUN: " + r.notRun];
    const soft = !adapterIsHardware(r.adapter), f = (v) => (v === null || !Number.isFinite(v) ? "-" : Math.abs(v) >= 0.001 ? v.toFixed(4) : v.toExponential(1));
    if (soft && !r.smoke) return [`adapter ${r.adapter}: software, measuring nothing (H103's rule)`];
    const out = soft ? [`adapter ${r.adapter}: software -- a rehearsal, the times mean nothing`] : [`adapter ${r.adapter}`, ...checks(r).map((c) => `check ${c.id} ${c.pass ? "ok" : "FAILED"}: ${c.what}`)];
    for (const c of CELLS) {
        const d = cell(r, c); if (!d) continue;
        out.push(`${c.key}: ${d.n} vertices, ${d.tets} tetrahedra, least volume ${f(d.least)}${d.cpuNedo ? `, NeDO-10 on the CPU ${d.cpuNedo.toFixed(1)} ms` : ""}; L-BFGS ${d.curve.map(([k, t]) => `${k}: ${t.toFixed(2)}`).join(", ")} ms`);
        for (const k of ITERS) { const a = `NEDO-${k}`, b = `EQUAL-${k}`, e = d.equal[k]; if (d.arms[a] && d.arms[b]) out.push(`  NeDO ${k} it: ${d.times[a].toFixed(2)} ms, gap ${f(d.arms[a].median)} | L-BFGS ${e.count} it${e.edge ? ` (${e.edge} the curve)` : ""}: ${d.times[b].toFixed(2)} ms, gap ${f(d.arms[b].median)}`); }
    }
    return [...out, soft ? "VERDICT: none (a rehearsal)" : "VERDICT: " + verdictOf(r)];
}
