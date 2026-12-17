// WebGLEngine/tools/ship/headToHead140.mjs -- Round H140 of brain/HEAD_TO_HEAD.md (registered 2026-12-17)
// ---------------------------------------------------------------------------------------------------------------
// WHERE THE RESIDENT STEP LOST ITS SPEED: one harness (each arm alone, 5 untimed then 60 timed steps, the median) over
// A/B (H125's sheet: resident direct, per-iteration), C/D (lab cells: resident direct, NeDO's then the exact gradient),
// E/F/G (the lab's makeCloth: resident, per-iteration with the five-dispatch network, with H119's), and H, H125's own
// harness unchanged. Opens no device: the command (headToHead140Cmd.mjs) hands one in.
// ---------------------------------------------------------------------------------------------------------------
import * as H25 from "./headToHead125.mjs";
import * as H35 from "./headToHead135.mjs";
import * as LS from "../../physics/learned/nedoLabScene.mjs";
import { createState, stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { adapterIsHardware, SOFTWARE } from "./headToHead103.mjs";

export { adapterIsHardware, SOFTWARE };
export const CELLS = Object.freeze([["TWIST", 20], ["HANG", 10]]);
export const SHEET = Object.freeze({ side: 21, iterations: 20 });
export const WARMUP = 5, TIMED = 60, FASTER = 0.8;
export const H125_READ = Object.freeze({ resident: 40.3, perCall: 66.3 }), H125_TOL = 0.2;
export const LAB_ARMS = Object.freeze({ E: "resident", F: "webgpu", G: "webgpu" });

export const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };
const pinsAt = (model, x, t) => { let r = 0; for (let i = 0; i < model.n; i++) if (model.pinned[i]) { for (let q = 0; q < 3; q++) if (!Object.is(x[3 * i + q], t[3 * r + q])) return false; r++; } return true; };

/** Times stepFn warm then timed times; ok() after each timed step (path, pins). Returns the arm's numbers. */
export async function timeSteps(stepFn, ok, { warm = WARMUP, timed = TIMED, now = () => performance.now(), finite = () => true } = {}) {
    for (let i = 0; i < warm; i++) await stepFn(i);
    const ms = []; let good = true;
    for (let i = 0; i < timed; i++) { const t = now(); await stepFn(warm + i); ms.push(now() - t); good = good && ok(warm + i); }
    return { median: median(ms), min: Math.min(...ms), max: Math.max(...ms), steps: ms.length, ok: good, finite: finite() };
}

// arms: { resident (makeNedoResident), wide (network fn, H119), fused (network fn, five dispatches), weights }
export async function armAB(which, arms, opts = {}) {
    const sh = H25.sheetScene(SHEET.side), s = createState(sh.rest, new Float64Array(3 * sh.n)), k = SHEET.iterations;
    const sim = which === "A" ? arms.resident.bind(sh.model, sh.graph, { gradient: "nedo" }) : null;
    const step = sim ? () => sim.step(s, sh.ctx(), { iterations: k }) : () => stepAsync(s, sh.model, sh.ctx(), { iterations: k, graph: sh.graph, network: arms.wide });
    const r = await timeSteps(step, () => pinsAt(sh.model, s.positions, sh.targets), { ...opts, finite: () => s.positions.every(Number.isFinite) });
    if (sim) sim.destroy();
    return r;
}
export async function armCD(which, scene, k, arms, opts = {}) {
    const S = H35.sceneFor(scene), s = createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n));
    const sim = arms.resident.bind(S.model, S.graph, { gradient: which === "C" ? "nedo" : "exact" });
    const r = await timeSteps((n) => sim.step(s, H35.ctxAt(S, s.positions, n), { iterations: k }), (n) => H35.pinsOn(S, s.positions, n), { ...opts, finite: () => s.positions.every(Number.isFinite) });
    sim.destroy();
    return r;
}
export function labCloth(which, scene, k, arms) {
    if (!(which in LAB_ARMS)) throw new Error("headToHead140: no lab arm " + which);
    return LS.makeCloth({ scene, iterations: k, weights: arms.weights, network: which === "F" ? arms.fused : arms.wide, resident: which === "E" ? arms.resident : null, selfContact: true });
}
// make: the cloth factory (labCloth; replaceable only so the gate can hand in a cloth on the wrong path)
export async function armEFG(which, scene, k, arms, opts = {}, make = labCloth) {
    const c = make(which, scene, k, arms), want = LAB_ARMS[which];
    return timeSteps(async () => { const r = c.step(); if (r && r.then) await r; }, () => c.path === want && !!c.pinsOk, { ...opts, finite: () => !!c.finite });
}

/** The whole reading. */
export async function readOn(arms, { warm = WARMUP, timed = TIMED, h125 = (a) => H25.timingAt(a, SHEET.side, SHEET.iterations) } = {}) {
    const o = { warm, timed };
    const sheet = { A: await armAB("A", arms, o), B: await armAB("B", arms, o) }, cells = [];
    for (const [scene, k] of CELLS) {
        const cell = { scene, iterations: k, arms: {} };
        for (const w of ["C", "D"]) cell.arms[w] = await armCD(w, scene, k, arms, o);
        for (const w of ["E", "F", "G"]) cell.arms[w] = await armEFG(w, scene, k, arms, o);
        cells.push(cell);
    }
    const h = await h125({ bind: (m, g) => arms.resident.bind(m, g), network: arms.wide, W: arms.weights });
    return { warm, timed, sheet, cells, h125: h };
}

export function checks(r, adapter) {
    const runs = [r.sheet.A, r.sheet.B, ...r.cells.flatMap((c) => Object.values(c.arms))];
    const c1 = adapterIsHardware(adapter);
    const c2 = runs.every((x) => x && x.finite && x.steps === r.timed) && r.sheet.A.ok && r.sheet.B.ok && r.cells.every((c) => c.arms.C.ok && c.arms.D.ok) && !!r.h125 && r.h125.finite && r.h125.pinsExact;
    const c3 = r.cells.every((c) => ["E", "F", "G"].every((w) => c.arms[w].ok));
    return { c1, c2, c3, weighed: c1 && c2 && c3 };
}
export const fastestResident = (c) => Math.min(c.arms.C.median, c.arms.D.median, c.arms.E.median);
export const verdictOf = (r) => (r.cells.every((c) => fastestResident(c) <= FASTER * c.arms.F.median) ? "REPAIRABLE" : "NOT REPAIRABLE");
export const reproduces = (h) => !!h && Math.abs(h.residentMs / H125_READ.resident - 1) <= H125_TOL && Math.abs(h.perCallMs / H125_READ.perCall - 1) <= H125_TOL;

export function report(r) {
    if (!r.cells) return [`ADAPTER ${r.adapter || "none"}`, r.notRun ? `NOT RUN: ${r.notRun}` : "NOT RUN: not a hardware adapter (H103's rule); --allow-software for a smoke"];
    const f = (x) => (x == null || !Number.isFinite(x) ? "-" : x.toFixed(2)), c = r.checks, h = r.h125;
    return [`ADAPTER ${r.adapter}`,
        `H125's sheet (21, 20 it): A resident ${f(r.sheet.A.median)} ms, B per-iteration ${f(r.sheet.B.median)} ms (A/B ${f(r.sheet.A.median / r.sheet.B.median)})`,
        ...r.cells.map((x) => { const a = x.arms; return `${x.scene} ${x.iterations} it: C ${f(a.C.median)}, D ${f(a.D.median)}, E ${f(a.E.median)}, F ${f(a.F.median)}, G ${f(a.G.median)} ms; exact gradient (D-C) ${f(a.D.median - a.C.median)} ms, lab wrapper (E-D) ${f(a.E.median - a.D.median)} ms; fastest resident/F ${f(fastestResident(x) / a.F.median)}; F/G ${f(a.F.median / a.G.median)}`; }),
        `H (H125's harness): resident ${f(h && h.residentMs)} ms, per-iteration ${f(h && h.perCallMs)} ms against H125's ${H125_READ.resident} / ${H125_READ.perCall} -- ${reproduces(h) ? "reproduced" : "not reproduced"} within ${H125_TOL * 100}%`,
        `CHECKS 1 ${c.c1} 2 ${c.c2} 3 ${c.c3}`,
        `VERDICT ${c.weighed ? r.verdict : "NOT WEIGHED (" + r.verdict + " unweighed)"}${r.smoke ? " (SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND)" : ""}`];
}
