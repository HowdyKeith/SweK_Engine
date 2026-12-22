// WebGLEngine/tools/ship/headToHead176.mjs -- Round H176 of brain/HEAD_TO_HEAD.md (registered 2026-12-22)
// ---------------------------------------------------------------------------------------------------------------
// NEDO WEB SIM'S TILED NETWORK KERNEL (physics/learned/nedoWgslTiled.mjs, TILED) against H134's (nedoWgslFused.mjs, FUSED)
// on the rig's hardware GPU: accuracy against the float64 port, one-step agreement on the lab's sheets, repeatability, ms per call.
// Opens no device and reads no file: the command (headToHead176Cmd.mjs) hands the networks, weights and fixtures in.
// ---------------------------------------------------------------------------------------------------------------
import { sheetInput, adapterIsHardware, SIDES, identical } from "./headToHead119.mjs";
import { forwardCompare, solverCompare } from "./headToHead98.mjs";
import { timingAt as timing134, REPS, WARMUP } from "./headToHead134.mjs";
import * as X96 from "./headToHead96.mjs";
import { cloneState, maxDiff, ctxAt } from "./headToHead135.mjs";
import { forward, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { createState, stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { LAB_SCENES, LAB_AUTO_ITERS, LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";

export { SIDES, REPS, WARMUP, adapterIsHardware };
export const TOL = Object.freeze({ update: 2e-5, logScale: 1e-5, step: 1e-6, sheet: 5e-6 });
export const AT = 81, TWICE = 0.5, FASTER = 0.9, STEPS = 150;

/** (2) TILED against the float64 port on the fixtures and the sheets: the largest update error over the largest update, and the log scale's. */
export async function accuracy(fixtures, W, tiled, sides = SIDES) {
    const out = await forwardCompare(fixtures, W, tiled);
    for (const s of sides) {
        const t = sheetInput(s), js = forward(W, t.input, t.pinned, t.graph), g = await tiled(t.input, t.pinned, t.graph);
        let big = 0, worst = 0; js.update.forEach((v, i) => { big = Math.max(big, Math.abs(v)); worst = Math.max(worst, Number.isFinite(g.update[i]) ? Math.abs(v - g.update[i]) : Infinity); });
        out.push({ case: `sheet ${s}x${s}`, n: t.n, update: worst / big, logScale: Math.max(...js.logScale.map((v, q) => Math.abs(v - g.logScale[q]))) });
    }
    return out;
}
/** (3) H98's solver check: the largest coordinate difference after each of 3 steps, per fixture. */
export const steps3 = (fixtures, W, tiled) => solverCompare(fixtures, W, tiled);
/** (4) a lab sheet driven by FUSED; TILED takes each step from the same state. No self-contact: only the network differs. */
export async function sheetSteps(scene, tiled, fused, steps = STEPS) {
    const sc = X96.sceneOf(scene), model = X96.modelOf(sc), S = { sc, model }, graph = meshGraph(model.n, model.edges), iterations = LAB_AUTO_ITERS[scene];
    const w = createState(Float64Array.from(sc.rest), new Float64Array(3 * model.n)); let worst = 0, worstStep = -1, finite = true;
    for (let n = 0; n < steps; n++) {
        const r = cloneState(w), ctx = ctxAt(S, w.positions, n);
        await stepAsync(w, model, ctx, { iterations, graph, network: fused, gradient: LAB_GRADIENT });
        await stepAsync(r, model, ctx, { iterations, graph, network: tiled, gradient: LAB_GRADIENT });
        finite = finite && w.positions.every(Number.isFinite) && r.positions.every(Number.isFinite);
        const d = maxDiff(w.positions, r.positions); if (d > worst) { worst = d; worstStep = n; }
    }
    return { scene, iterations, steps, worst, worstStep, finite };
}
/** (5) two TILED calls on each case: the same bits? */
export async function repeatable(fixtures, tiled, sides = SIDES) {
    const cases = [...fixtures.network.map((c) => ({ case: c.case, input: c, pinned: c.pinned, graph: meshGraph(c.n, c.edges) })), ...sides.map((s) => ({ case: `sheet ${s}x${s}`, ...sheetInput(s) }))], out = [];
    for (const c of cases) out.push({ case: c.case, same: identical(await tiled(c.input, c.pinned, c.graph), await tiled(c.input, c.pinned, c.graph)) });
    return out;
}
/** ms per call at a side: H134's interleaved medians. */
export async function timingAt(fused, tiled, side, reps = REPS, warm = WARMUP, now = undefined) {
    const t = await timing134(fused, tiled, side, reps, warm, now); return { side, n: t.n, fused: t.wide, tiled: t.fused, ratio: t.ratio };
}

export function checks(r) {
    const seven = (x) => x.length === 3 + SIDES.length, pos = (v) => Number.isFinite(v) && v > 0, solver = Object.values(r.solver || {}), max = (a) => Math.max(...a);
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: seven(r.accuracy) && r.accuracy.every((c) => c.update <= TOL.update && c.logScale <= TOL.logScale), what: `worst update ${max(r.accuracy.map((c) => c.update)).toExponential(2)} of the largest, log scale ${max(r.accuracy.map((c) => c.logScale)).toExponential(2)}, ${r.accuracy.length} cases` },
        { id: 3, pass: solver.length > 0 && solver.every((a) => a.length === 3 && a.every((v) => v <= TOL.step)), what: `solver fixtures: ${Object.entries(r.solver || {}).map(([k, a]) => `${k} ${max(a).toExponential(2)}`).join(", ")} m` },
        { id: 4, pass: LAB_SCENES.every((s) => r.sheets.some((x) => x.scene === s && x.steps === STEPS && x.iterations === LAB_AUTO_ITERS[s] && x.finite && x.worst <= TOL.sheet)), what: r.sheets.map((x) => `${x.scene} ${x.worst.toExponential(2)} m at step ${x.worstStep}`).join(", ") },
        { id: 5, pass: seven(r.repeat) && r.repeat.every((x) => x.same), what: `same bits twice on ${r.repeat.filter((x) => x.same).length} of ${r.repeat.length}` },
        { id: 6, pass: SIDES.every((s) => r.timing.some((t) => t.side === s && pos(t.fused) && pos(t.tiled))), what: `${r.timing.length} sides timed` },
    ];
}
export const speedOf = (r) => { const t = r.timing.find((x) => x.side === AT); return !t ? "NOT TIMED" : t.tiled <= TWICE * t.fused ? "2X FASTER" : t.tiled <= FASTER * t.fused ? "FASTER" : "NOT FASTER"; };
export function verdictOf(r) { const bad = checks(r).filter((c) => !c.pass); return bad.length ? `NOT WEIGHED (${bad.map((c) => c.id).join(", ")}; ${speedOf(r)} unweighed)` : speedOf(r); }
export function report(r) {
    if (!r.accuracy) return [`ADAPTER ${r.adapter || "none"}`, `NOT RUN: ${r.notRun || "not a hardware adapter (H103's rule); --allow-software for a smoke"}`];
    return [`ADAPTER ${r.adapter}`, ...r.timing.map((t) => `SIDE ${t.side} (${t.n}): FUSED ${t.fused.toFixed(2)} ms, TILED ${t.tiled.toFixed(2)} ms, ratio ${t.ratio.toFixed(3)}`),
        ...checks(r).map((c) => `${c.pass ? "ok  " : "FAIL"} ${c.id} ${c.what}`), `VERDICT ${verdictOf(r)}${r.smoke ? " (SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND)" : ""}`];
}
