// WebGLEngine/tools/ship/headToHead98.mjs -- Round H98 of brain/HEAD_TO_HEAD.md
// ---------------------------------------------------------------------------------------------------------------
// NEDO ON THE GPU: THE WGSL FORWARD PASS (physics/learned/nedoWgsl.mjs) AGAINST H97'S JAVASCRIPT PORT, THE SOLVER
// DRIVEN BY IT, THE LAB SCENE (physics/learned/nedoLabScene.mjs) AND ITS PAGE.
//
// Reads nothing from disk and opens no device: the command (headToHead98Cmd.mjs) hands in the fixtures, the
// float64 weights, a GPU network (makeNedoGpu's forward) and the page's source and browser result.
//   A  the WGSL forward pass within float32 tolerance of the port on H97's three network fixtures
//   B  the GPU-driven solver on H97's HANG solver fixture within 1e-6 m of the port's solver (three steps of five)
//   C  the GPU network's milliseconds per call against the port's on a 21x21 sheet
// ---------------------------------------------------------------------------------------------------------------

import { forward, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { createState, step, stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { buildClothModel } from "../../physics/xpbd/incrementalPotential.mjs";
import { makeCloth, LAB_SCENES, SOLVERS } from "../../physics/learned/nedoLabScene.mjs";
import * as X96 from "./headToHead96.mjs";

export const TOL = Object.freeze({ update: 1e-5, logScale: 1e-5, step: 1e-6 });
export const LAB_STEPS = 300, BROWSER_FRAMES = 60, TIMING_REPS = 5;

// (1) every network fixture: the largest update difference over the largest update, and the log scale difference.
export async function forwardCompare(fixtures, W, network) {
    const cases = [];
    for (const c of fixtures.network) {
        const g = meshGraph(c.n, c.edges), input = { gradient: c.gradient, lastGradient: c.lastGradient, lastUpdate: c.lastUpdate, logScale: c.logScale };
        const js = forward(W, input, c.pinned, g), gp = await network(input, c.pinned, g);
        const big = Math.max(...js.update.map(Math.abs));
        cases.push({ case: c.case, n: c.n, update: Math.max(...js.update.map((v, i) => Math.abs(v - gp.update[i]))) / big, logScale: Math.max(...js.logScale.map((v, q) => Math.abs(v - gp.logScale[q]))) });
    }
    return cases;
}

// (2) every solver fixture: three steps of five iterations from rest, the port's solver against the same solver with
// the GPU network; the largest vertex distance after each step.
export async function solverCompare(fixtures, W, network) {
    const out = {};
    for (const c of fixtures.solver) {
        const m = buildClothModel(c.rest, c.faces, c.pinned), graph = meshGraph(m.n, m.edges);
        const a = createState(c.rest, c.velocity), b = createState(c.rest, c.velocity), steps = [];
        for (const s of c.steps) {
            const ctx = { dt: X96.DT, gravity: c.gravity, planes: null, pinTargets: s.targets };
            step(a, m, ctx, { iterations: 5, weights: W, graph });
            await stepAsync(b, m, ctx, { iterations: 5, graph, network });
            steps.push(Math.max(...a.positions.map((v, i) => Math.abs(v - b.positions[i]))));
        }
        out[c.case] = steps;
    }
    return out;
}

// (3) the lab scene headless on the CPU path: each scene with each solver, `steps` steps.
export function labRuns(W, steps = LAB_STEPS) {
    const out = {};
    for (const scene of LAB_SCENES) for (const solver of SOLVERS) {
        const c = makeCloth({ scene, solver, iterations: 5, weights: W });
        for (let k = 0; k < steps; k++) c.step();
        out[`${scene}/${solver}`] = { frames: c.frame, finite: c.finite, pinsOk: c.pinsOk, path: c.path };
    }
    return out;
}

// C: one network call on H96's HANG sheet (441 vertices) with a fixed gradient, the port against the GPU.
export function timingInput() {
    const sc = X96.sceneOf("HANG"), m = X96.modelOf(sc), n = m.n;
    const wave = (k, s) => Float64Array.from({ length: 3 * n }, (_, i) => s * Math.sin(0.37 * i + k));
    return { n, pinned: m.pinned, graph: meshGraph(n, m.edges), input: { gradient: wave(1, 1), lastGradient: wave(2, 0.5), lastUpdate: wave(3, 1e-4), logScale: [-9, -9, -9] } };
}
export async function timing(W, network, reps = TIMING_REPS, now = () => performance.now()) {
    const t = timingInput();
    forward(W, t.input, t.pinned, t.graph); await network(t.input, t.pinned, t.graph);
    let t0 = now(); for (let r = 0; r < reps; r++) forward(W, t.input, t.pinned, t.graph); const jsMs = (now() - t0) / reps;
    t0 = now(); for (let r = 0; r < reps; r++) await network(t.input, t.pinned, t.graph); const gpuMs = (now() - t0) / reps;
    return { jsMs, gpuMs, n: t.n, reps };
}

// (4) the preset in physics-lab.html: imported, in SCENES, and its loader asks for WebGPU and the weights.
// Since H119 (2026-12-16) the page builds the whole-card network (makeNedoGpuWide), bit-identical to makeNedoGpu on every
// fixture and sheet on SwiftShader and on the GTX 1080; H98's own network checks still drive makeNedoGpu. Since H134 (2026-12-17) it
// builds the five-dispatch network (makeNedoGpuFused), bit-identical to makeNedoGpuWide on all 7 of H134's cases on the GTX 1080.
// 2026-12-22 (H176): the page now builds NeDO Web Sim's tiled network (makeNedoGpuTiled) instead, 2X FASTER on the GTX 1080 and within H176's bars.
// 2026-12-24: the page's scenes and their loaders moved to physics/labBench.mjs, which it shares with the lab's yard in avatar-town.html; the page must import them from there, and both files are read.
export function pageWiring(page, html) {
    const shared = /import \{ SCENES, FORMULAS \} from "\.\/physics\/labBench\.mjs";/.test(page);
    return {
        imported: shared && /import \{ labSceneDef \} from "\.\/learned\/nedoLabScene\.mjs";/.test(html) && /import \{ makeNedoGpuTiled \} from "\.\/learned\/nedoWgslTiled\.mjs";/.test(html),
        inScenes: shared && /\n  cloth: labSceneDef\(loadNedo\),\n/.test(html),
        loader: /async function nedoFiles\(stem\) \{\s*const base = new URL\("\.\/learned\/nedo\/" \+ stem, import\.meta\.url\)\.href;/.test(html) && /async function loadNedo\(stem = "nedo-2026-12-08"\) \{\s*const \{ manifest, bytes, weights \} = await nedoFiles\(stem\);/.test(html) && /navigator\.gpu/.test(html) && /makeNedoGpuTiled\(dev, \{ manifest, bytes \}\)/.test(html) && /nedo-2026-12-08/.test(html),
    };
}

// (5) a browser result: { errors: [...], status, path } -- 60 page frames with NeDO the solver and its clock past 0
// (a step of NeDO completed; on a software adapter one takes a second or more), no NOT FINITE; errors exclude the lab's own server endpoints, which a
// static server does not serve (they are not this round's).
export const SERVER_ONLY = Object.freeze([/\/roundhouse\/lab-scenes$/]);
export function browserOk(b) {
    if (!b || !Array.isArray(b.errors) || typeof b.status !== "string") return false;
    const real = b.errors.filter((e) => !SERVER_ONLY.some((re) => re.test(e.url || "")));
    const frame = +((b.status.match(/frame (\d+)/) || [])[1] || 0);
    const t = +((b.status.match(/ t ([0-9.]+) s/) || [])[1] || 0);
    return real.length === 0 && frame >= BROWSER_FRAMES && t > 0 && /NeDO on (WebGPU|the CPU)/.test(b.status) && !/NOT FINITE/.test(b.status);
}

const finiteNum = (v) => typeof v === "number" && Number.isFinite(v);

export function verdictOf(r) {
    const fw = r.forward || [], within = fw.filter((c) => finiteNum(c.update) && finiteNum(c.logScale) && c.update <= TOL.update && c.logScale <= TOL.logScale).length;
    const A = `WGSL FORWARD WITHIN FLOAT32 TOLERANCE OF THE PORT ON ${within} OF ${fw.length || 3} FIXTURES`;
    const hang = r.solver && r.solver.hang, hangOk = Array.isArray(hang) && hang.length === 3 && hang.every((d) => finiteNum(d) && d <= TOL.step);
    const B = `GPU-DRIVEN SOLVER ON HANG WITHIN 1E-6 M OF THE PORT: ${hangOk ? "YES" : "NO"}`;
    const t = r.timing, haveT = t && finiteNum(t.gpuMs) && finiteNum(t.jsMs);
    const C = `GPU NETWORK PER ITERATION ON A 21X21 SHEET: ${haveT ? t.gpuMs.toFixed(1) : "?"} MS AGAINST JAVASCRIPT ${haveT ? t.jsMs.toFixed(1) : "?"} MS -- ${haveT && t.gpuMs < t.jsMs ? "FASTER" : "SLOWER"}`;
    return [A, B, C].join("; ");
}

export function checksOf(r, opts = {}) {
    const steps = opts.steps ?? LAB_STEPS;
    const fw = r.forward || [], sv = r.solver || {}, lab = r.lab || {}, page = r.page || {};
    const tw = sv.twist;
    return [
        { name: "1 THE WGSL FORWARD PASS ON EVERY NETWORK FIXTURE: UPDATE WITHIN 1E-5 OF THE LARGEST, LOG SCALE WITHIN 1E-5", ok: fw.length === 3 && fw.every((c) => finiteNum(c.update) && finiteNum(c.logScale) && c.update <= TOL.update && c.logScale <= TOL.logScale) },
        { name: "2 THE GPU-DRIVEN SOLVER: HANG THREE STEPS AND TWIST'S FIRST WITHIN 1E-6 M OF THE PORT", ok: Array.isArray(sv.hang) && sv.hang.length === 3 && sv.hang.every((d) => finiteNum(d) && d <= TOL.step) && Array.isArray(tw) && tw.length === 3 && finiteNum(tw[0]) && tw[0] <= TOL.step },
        { name: "3 THE LAB SCENE: EVERY SCENE WITH EACH SOLVER RAN EVERY STEP, FINITE, EVERY PIN AT ITS TARGET", ok: LAB_SCENES.every((s) => SOLVERS.every((v) => { const x = lab[`${s}/${v}`]; return x && x.frames === steps && x.finite === true && x.pinsOk === true; })) },
        { name: "4 THE PRESET IS IN physics-lab.html AND WIRED (IMPORTED, IN SCENES, LOADING THE WEIGHTS AND ASKING FOR WEBGPU)", ok: page.imported === true && page.inScenes === true && page.loader === true },
        { name: "5 A BROWSER LOADS THE PAGE, SELECTS THE SCENE AND RUNS 60 FRAMES OF NEDO WITH NO ERROR", ok: browserOk(r.browser) },
    ];
}

export function report(r, opts = {}) {
    const lines = [];
    for (const c of r.forward || []) lines.push(`FORWARD ${c.case} (${c.n} vertices): update ${c.update.toExponential(2)} of the largest, log scale ${c.logScale.toExponential(2)}`);
    for (const [k, v] of Object.entries(r.solver || {})) lines.push(`SOLVER ${k}: ${v.map((d) => d.toExponential(2)).join(" / ")} m after steps 1-3${k === "twist" ? " (three-step distance REPORTED)" : ""}`);
    if (r.timing) lines.push(`TIMING ${r.timing.n} vertices, ${r.timing.reps} calls: GPU ${r.timing.gpuMs.toFixed(1)} ms, JavaScript ${r.timing.jsMs.toFixed(1)} ms`);
    if (r.adapter) lines.push(`ADAPTER ${r.adapter}`);
    if (r.browser) lines.push(`BROWSER ${r.browser.path || "?"}: ${r.browser.status}`);
    const checks = checksOf(r, opts), bad = checks.filter((c) => !c.ok);
    for (const c of checks) lines.push(`${c.ok ? "PASS" : "FAIL"}  CHECK ${c.name}`);
    lines.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT ${verdictOf(r)}`);
    return lines;
}
