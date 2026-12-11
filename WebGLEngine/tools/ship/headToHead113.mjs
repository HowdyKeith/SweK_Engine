// WebGLEngine/tools/ship/headToHead113.mjs -- Round H113 (brain/HEAD_TO_HEAD.md, registered 2026-12-10): does the physics
// lab's GPU fold hold up over a whole run? FOLD from rest for H107's 300 steps through the lab's own cloth
// (physics/learned/nedoLabScene.mjs), the JavaScript port against the WGSL network + WGSL DAT, at 5 and 20 iterations.
// Graded by what a viewer sees (crossings in DAT's scope, finiteness, pins), never by a gap against the reference.
//
// The command is tools/ship/headToHead113Cmd.mjs; the gate is tools/ship/headToHead113-selfcheck.mjs.
import * as LS from "../../physics/learned/nedoLabScene.mjs";
import * as X96 from "./headToHead96.mjs";
import * as H107 from "./headToHead107.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";

export const STEPS = H107.STEPS, ITERS = Object.freeze([5, 20]), PIN_TOL = H107.PIN_TOL;
export const MARKS = Object.freeze([10, 60, 240, 300]);

const scene = H107.foldScene(), model = X96.modelOf(scene), filter = SC.filterKeys(model.faces, model.edges, model.n);
export const pinsAt = (x, n) => { const t = scene.pinTargets((n + 1) * X96.DT); return scene.pins.every((v, r) => [0, 1, 2].every((q) => Math.abs(x[3 * v + q] - t[3 * r + q]) <= PIN_TOL)); };
export const rowOf = (x, n) => ({ ...SC.intersections(x, model.faces, model.edges, filter), finite: x.every(Number.isFinite), pins: pinsAt(x, n) });
export const largest = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (Number.isNaN(d)) return NaN; if (d > m) m = d; } return m; };   // NaN wins

// One k: the CPU and GPU arms in lockstep, so the distance is read every step without keeping trajectories.
// gpu = { network, dat } (the page's loadNedo shape); now() is the clock, handed in so the gate can fake it.
// start = { x, v, frame } puts both arms on one state (the gate's folded sheet); the round runs from rest.
export async function runPair(k, W, gpu, { steps = STEPS, now = () => performance.now(), onStep = null, start = null } = {}) {
    const cpu = LS.makeCloth({ scene: "FOLD", iterations: k, weights: W, selfContact: true });
    const g = LS.makeCloth({ scene: "FOLD", iterations: k, weights: W, selfContact: true });
    g.setNetwork(gpu.network); g.setDat(gpu.dat);
    const n0 = start ? start.frame : 0;
    if (start) for (const c of [cpu, g]) { c.x = Float64Array.from(start.x); c.v = Float64Array.from(start.v); c.frame = n0; }
    const out = { k, cpu: [], gpu: [], distance: [], ms: { cpu: 0, gpu: 0 }, gpuPath: [] };
    for (let n = 0; n < steps; n++) {
        let t = now(); cpu.step(); out.ms.cpu += now() - t;
        t = now(); await g.step(); out.ms.gpu += now() - t;
        out.cpu.push(rowOf(cpu.x, n0 + n)); out.gpu.push(rowOf(g.x, n0 + n)); out.distance.push(largest(g.x, cpu.x));
        out.gpuPath.push(g.path === "webgpu" && g.datOnGpu);
        if (onStep) onStep(n, out);
        if (!out.gpu[n].finite && !out.cpu[n].finite) break;
    }
    return out;
}

const tally = (rows) => ({ steps: rows.length, inScope: rows.filter((r) => r.inScope > 0).length, any: rows.filter((r) => r.all > 0).length,
                           first: rows.findIndex((r) => r.inScope > 0), most: Math.max(0, ...rows.map((r) => r.inScope)),
                           finite: rows.every((r) => r.finite), pins: rows.every((r) => r.pins) });

export function checksOf(pair, steps = STEPS) {
    const c = tally(pair.cpu), g = tally(pair.gpu);
    return { k: pair.k, cpu: c, gpu: g,
             ran: g.steps === steps && c.steps === steps && pair.gpuPath.every(Boolean),
             c1: g.steps === steps && g.finite && g.pins, c2: g.inScope === 0, c3: c.inScope === 0 };
}

export function verdictOf(ch) {
    if (!ch.ran && ch.c1) return "NOT RUN";
    if (!ch.c1) return "DOES NOT HOLD";
    if (!ch.c3) return "NOT A TEST";
    return ch.c2 ? "HOLDS" : "DOES NOT HOLD";
}

export function lineOf(verdicts) {
    return verdicts.every((v) => v.verdict === "HOLDS") ? "GPU FOLD HOLDS" : verdicts.map((v) => `${v.k} it: ${v.verdict}`).join("; ");
}

export function report(res) {
    const L = [];
    for (const p of res.pairs) {
        const ch = checksOf(p, res.steps), v = verdictOf(ch);
        const m = MARKS.filter((s) => s <= p.distance.length).map((s) => `step ${s} ${p.distance[s - 1].toExponential(2)}`).join(", ");
        L.push(`k = ${p.k}: ${v}`);
        L.push(`  1 GPU finite and pins every step: ${ch.c1 ? "PASS" : "FAIL"}`);
        L.push(`  2 GPU no crossing in DAT's scope: ${ch.c2 ? "PASS" : "FAIL"} (${ch.gpu.inScope} steps, first ${ch.gpu.first < 0 ? "-" : ch.gpu.first + 1}, most ${ch.gpu.most})`);
        L.push(`  3 CPU no crossing in DAT's scope: ${ch.c3 ? "PASS" : "FAIL"} (${ch.cpu.inScope} steps, first ${ch.cpu.first < 0 ? "-" : ch.cpu.first + 1}, most ${ch.cpu.most})`);
        L.push(`  steps with any crossing: GPU ${ch.gpu.any}, CPU ${ch.cpu.any}`);
        L.push(`  largest GPU-CPU distance (m): ${m}; over the run ${Math.max(...p.distance).toExponential(2)}`);
        L.push(`  ms/step: CPU ${(p.ms.cpu / p.cpu.length).toFixed(1)}, GPU ${(p.ms.gpu / p.gpu.length).toFixed(1)}`);
    }
    const verdicts = res.pairs.map((p) => ({ k: p.k, verdict: verdictOf(checksOf(p, res.steps)) }));
    L.push("H113: " + lineOf(verdicts));
    return L.join("\n");
}
