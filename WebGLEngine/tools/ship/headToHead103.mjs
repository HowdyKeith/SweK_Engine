// WebGLEngine/tools/ship/headToHead103.mjs -- Round H103 of brain/HEAD_TO_HEAD.md
// ---------------------------------------------------------------------------------------------------------------
// H98 ON A REAL GPU: H98's forward and solver comparisons unchanged, and the network's speed per call against the
// JavaScript port on square sheets of side 21, 41 and 81 -- on the rig's hardware adapter, never an emulated one.
//
// Reads nothing from disk and opens no device: the command (headToHead103Cmd.mjs) hands in the fixtures, the float64
// weights, a GPU network (makeNedoGpu's forward), the adapter's name and the weights check.
//   A  the WGSL forward pass within float32 tolerance of the port on H97's three fixtures (H98's check 1)
//   B  the GPU-driven solver on HANG within 1e-6 m of the port (H98's check 2)
//   C  milliseconds per network call, GPU against JavaScript, at each of SIDES
//   D  the smallest side at which the GPU is faster
// ---------------------------------------------------------------------------------------------------------------

import { forward, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { buildClothModel } from "../../physics/xpbd/incrementalPotential.mjs";
import * as X96 from "./headToHead96.mjs";
import * as H98 from "./headToHead98.mjs";

export const SIDES = Object.freeze([21, 41, 81]), REPS = 20, WARMUP = 3;
const TOL = H98.TOL;
const finiteNum = (x) => typeof x === "number" && Number.isFinite(x);

// The adapter rule (§2): a name that says the GPU is emulated or a software rasteriser is not this round's hardware.
export const SOFTWARE = /swiftshader|llvmpipe|lavapipe|microsoft basic render|software/i;
export const adapterIsHardware = (name) => typeof name === "string" && name.trim().length > 0 && !SOFTWARE.test(name);

// A square sheet of side s at H96's spacing, two corners pinned, with H98's input waves (H98's timingInput at s = 21).
export function sheetInput(side) {
    const n = side * side, rest = new Float64Array(3 * n), faces = [], pinned = new Uint8Array(n);
    for (let r = 0; r < side; r++) for (let c = 0; c < side; c++) { const i = r * side + c; rest[3 * i] = c * X96.SPACING; rest[3 * i + 2] = r * X96.SPACING; }
    for (let r = 0; r < side - 1; r++) for (let c = 0; c < side - 1; c++) { const a = r * side + c; faces.push(a, a + 1, a + side, a + 1, a + side + 1, a + side); }
    pinned[0] = 1; pinned[side - 1] = 1;
    const m = buildClothModel(rest, faces, pinned);
    const wave = (k, s) => Float64Array.from({ length: 3 * n }, (_, i) => s * Math.sin(0.37 * i + k));
    return { side, n, pinned: m.pinned, graph: meshGraph(n, m.edges), input: { gradient: wave(1, 1), lastGradient: wave(2, 0.5), lastUpdate: wave(3, 1e-4), logScale: [-9, -9, -9] } };
}

// (C) per side: WARMUP untimed calls of each, then REPS timed calls, JavaScript first, the GPU awaited to its read-back.
export async function timingAt(W, network, side, reps = REPS, now = () => performance.now()) {
    const t = sheetInput(side);
    for (let w = 0; w < WARMUP; w++) { forward(W, t.input, t.pinned, t.graph); await network(t.input, t.pinned, t.graph); }
    let t0 = now(); for (let r = 0; r < reps; r++) forward(W, t.input, t.pinned, t.graph); const jsMs = (now() - t0) / reps;
    t0 = now(); for (let r = 0; r < reps; r++) await network(t.input, t.pinned, t.graph); const gpuMs = (now() - t0) / reps;
    return { side, n: t.n, reps, jsMs, gpuMs };
}

export function smallestFaster(timing) {
    for (const s of SIDES) { const t = (timing || []).find((x) => x.side === s); if (t && finiteNum(t.gpuMs) && finiteNum(t.jsMs) && t.gpuMs < t.jsMs) return String(s); }
    return "NONE";
}

function verdictOf(r) {
    const [a, b] = H98.verdictOf(r).split("; ");
    const T = SIDES.map((s) => (r.timing || []).find((x) => x.side === s));
    const ms = (t, k) => (t && finiteNum(t[k]) ? t[k].toFixed(1) : "?");
    const C = `GPU NETWORK PER CALL: ${SIDES.map((s, i) => `${s}X${s} ${ms(T[i], "gpuMs")} MS`).join(" / ")} AGAINST JAVASCRIPT ${T.map((t) => ms(t, "jsMs")).join(" / ")} MS`;
    const D = `SMALLEST SIDE AT WHICH THE GPU IS FASTER: ${smallestFaster(r.timing)}`;
    return [a, b, C, D].join("; ");
}

export function checksOf(r) {
    const fw = r.forward || [], sv = r.solver || {}, w = r.weights || {};
    return [
        { name: "1 THE ADAPTER IS HARDWARE (NOT SWIFTSHADER, LLVMPIPE, LAVAPIPE, MICROSOFT BASIC RENDER OR SOFTWARE)", ok: adapterIsHardware(r.adapter) },
        { name: "2 THE FORWARD COMPARISON RAN ON ALL THREE FIXTURES", ok: fw.length === 3 && fw.every((c) => finiteNum(c.update) && finiteNum(c.logScale)) },
        { name: "3 THE SOLVER COMPARISON RAN: HANG THREE STEPS AND TWIST'S FIRST", ok: Array.isArray(sv.hang) && sv.hang.length === 3 && sv.hang.every(finiteNum) && Array.isArray(sv.twist) && sv.twist.length >= 1 && finiteNum(sv.twist[0]) },
        { name: `4 EVERY TIMING IS A FINITE POSITIVE MS OVER ${REPS} CALLS AT EACH OF ${SIDES.join(", ")}`, ok: SIDES.every((s) => { const t = (r.timing || []).find((x) => x.side === s); return t && t.reps === REPS && t.n === s * s && finiteNum(t.gpuMs) && t.gpuMs > 0 && finiteNum(t.jsMs) && t.jsMs > 0; }) },
        { name: "5 THE WEIGHTS ARE H97'S FILE (SHA, CHECKPOINT AND COUNT AS ITS MANIFEST)", ok: w.binOk === true && w.checkpointOk === true && w.countOk === true },
    ];
}

export function report(r) {
    const lines = [];
    lines.push(`ADAPTER ${r.adapter || "?"}`);
    if (r.notRun) { lines.push(`NOT RUN: no GPU could be opened here -- ${r.notRun}`); return lines; }
    if (!adapterIsHardware(r.adapter) && !r.smoke) { lines.push(`NOT RUN: the adapter "${r.adapter || "?"}" is not hardware (H103 §2); nothing was measured`); return lines; }
    for (const c of r.forward || []) lines.push(`FORWARD ${c.case} (${c.n} vertices): update ${c.update.toExponential(2)} of the largest, log scale ${c.logScale.toExponential(2)}`);
    for (const [k, v] of Object.entries(r.solver || {})) lines.push(`SOLVER ${k}: ${v.map((d) => d.toExponential(2)).join(" / ")} m after steps 1-3${k === "twist" ? " (three-step distance REPORTED)" : ""}`);
    for (const t of r.timing || []) lines.push(`TIMING ${t.side}x${t.side} (${t.n} vertices), ${t.reps} calls after ${WARMUP} warm-up: GPU ${t.gpuMs.toFixed(2)} ms, JavaScript ${t.jsMs.toFixed(2)} ms`);
    const checks = checksOf(r), bad = checks.filter((c) => !c.ok);
    for (const c of checks) lines.push(`${c.ok ? "PASS" : "FAIL"}  CHECK ${c.name}`);
    if (r.smoke) lines.push("SMOKE: run with --allow-software; this is not the round's result");
    lines.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT ${verdictOf(r)}`);
    return lines;
}
