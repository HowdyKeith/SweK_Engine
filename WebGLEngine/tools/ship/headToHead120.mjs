// WebGLEngine/tools/ship/headToHead120.mjs -- Rounds H120 and H122 (brain/HEAD_TO_HEAD.md, registered 2026-12-10)
// ---------------------------------------------------------------------------------------------------------------
// H113's GPU fold drifted up to 4.34 cm from the CPU fold at 5 iterations. H118 rounded only the network's outputs to
// float32 (a quarter of that). These two rounds put the whole forward pass in float32 on the CPU, through the lab's
// cloth (nedoLabScene makeCloth -> stepAsync), FOLD from rest, 300 steps, self-contact on, k in {5, 20}:
//   BASE-k    the CPU path (float64 port), as H113's CPU arm and H118's BASE;
//   F32ALL-k  H120: physics/learned/nedoF32.mjs forwardF32, mode "correct" -- every operation rounded, exp correct;
//   F32SS-k   H122: the same, mode "swiftshader" -- SwiftShader's exp and reciprocal constant divisions, bit-identical
//             to H98's kernel on H97's fixtures. DAT stays in JavaScript in every arm.
// Each arm's largest vertex distance from BASE-k at every step, against H113's GPU-k series. The two rounds share the
// arms and keep their checks and verdicts apart. Reads nothing from disk: the command (headToHead120Cmd.mjs) hands in
// the arms' rows and distances, the fixture comparison and H113's JSON. The gate is headToHead120-selfcheck.mjs.
// ---------------------------------------------------------------------------------------------------------------

import * as LS from "../../physics/learned/nedoLabScene.mjs";
import { forward, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { forwardF32 } from "../../physics/learned/nedoF32.mjs";
import * as H113 from "./headToHead113.mjs";

export const STEPS = H113.STEPS, ITERS = H113.ITERS, MARKS = H113.MARKS;
export const ARMS = Object.freeze(["BASE", "F32ALL", "F32SS"]);
export const MODE = Object.freeze({ F32ALL: "correct", F32SS: "swiftshader" });
export const LOW = 0.5, HIGH = 2, CM = 0.01;
export const GPU_LARGEST = Object.freeze({ 5: 4.342e-2, 20: 1.12e-3 });   // H113, as registered (read again from its JSON by check 4)
// H118's F32 largest per k, for the report only (brain/rig-results/head-to-head118.json).
export const H118_F32 = Object.freeze({ 5: 1.031e-2, 20: 1.072e-3 });
export const largest = H113.largest;
const max = (d) => d.reduce((m, x) => (Number.isNaN(x) || Number.isNaN(m) ? NaN : Math.max(m, x)), 0);
const fmt = (x) => (typeof x === "number" && Number.isFinite(x) ? x.toExponential(2) : "?");

/** An emulated network in the cloth's async contract; `mode` is nedoF32's. */
export const emulatedNetwork = (W, mode) => async (input, pinned, graph) => forwardF32(W, input, pinned, graph, { mode });

/** One arm for `steps` steps: { id, k, rows, traj, n3, ms }. */
export async function runArm(id, k, W, { steps = STEPS, onStep = null } = {}) {
    if (!ARMS.includes(id)) throw new Error("H120: no arm " + id);
    const c = LS.makeCloth({ scene: "FOLD", iterations: k, weights: W, selfContact: true });
    if (id !== "BASE") c.setNetwork(emulatedNetwork(W, MODE[id]));
    const n3 = c.x.length, traj = new Float64Array(steps * n3), rows = [], t0 = performance.now();
    for (let n = 0; n < steps; n++) {
        const p = c.step(); if (p) await p;
        traj.set(c.x, n * n3); rows.push({ ...H113.rowOf(c.x, n), clothPins: c.pinsOk });
        if (onStep) onStep(n);
        if (!c.finite) break;
    }
    return { id, k, rows, traj, n3, ms: performance.now() - t0, path: c.path };
}
/** The per-step largest distance of `a`'s trajectory from `base`'s. */
export function distances(base, a) {
    const out = [], steps = Math.min(base.rows.length, a.rows.length);
    for (let n = 0; n < steps; n++) out.push(largest(base.traj.subarray(n * base.n3, (n + 1) * base.n3), a.traj.subarray(n * a.n3, (n + 1) * a.n3)));
    return out;
}

/** The fixture comparison: on each of H97's network fixtures, the port's, F32ALL's and F32SS's largest update difference
 *  from `gpuNet` (H98's kernel on this box's adapter) as a fraction of the GPU's largest update, and whether F32SS is
 *  bit-identical (update and log scale, Object.is on every value). */
export async function fixtureCompare(fixtures, W, gpuNet) {
    const out = [];
    for (const c of fixtures.network) {
        const g = meshGraph(c.n, c.edges), input = { gradient: c.gradient, lastGradient: c.lastGradient, lastUpdate: c.lastUpdate, logScale: c.logScale };
        const gp = await gpuNet(input, c.pinned, g), big = Math.max(...Array.from(gp.update, Math.abs));
        const d = (r) => Math.max(...Array.from(r.update, (v, i) => Math.abs(v - gp.update[i]))) / big;
        const port = forward(W, input, c.pinned, g), all = forwardF32(W, input, c.pinned, g, { mode: "correct" }), ss = forwardF32(W, input, c.pinned, g, { mode: "swiftshader" });
        const ident = Array.from(ss.update).every((v, i) => Object.is(v, gp.update[i])) && ss.logScale.every((v, q) => Object.is(v, gp.logScale[q]));
        out.push({ case: c.case, n: c.n, port: d(port), f32all: d(all), f32ss: d(ss), ssIdentical: ident });
    }
    return out;
}

// ---- checks shared by both rounds ----
const h = (h113, k) => ((h113 && h113.pairs) || []).find((p) => p.k === k);
function common(res, h113, arms) {
    const steps = res.steps, all = (f) => ITERS.every((k) => arms.every((id) => f(res.ks[k].arms[id], k, id)));
    return [
        { name: "1 EVERY ARM FINITE WITH ITS PINS ON TARGET AT EVERY STEP", ok: all((a) => !!a && a.rows.length === steps && a.rows.every((r) => r.finite && r.pins && r.clothPins)) },
        { name: "2 CONTROL: BASE'S CROSSING COUNTS EQUAL H113'S CPU ROWS AT EVERY STEP", ok: ITERS.every((k) => { const p = h(h113, k), b = res.ks[k].arms.BASE.rows; return !!p && p.cpu.length >= steps && b.every((r, n) => r.inScope === p.cpu[n].inScope && r.all === p.cpu[n].all); }) },
    ];
}
const seriesOk = (h113) => ITERS.every((k) => { const p = h(h113, k); return !!p && Array.isArray(p.distance) && p.distance.length === 300 && Math.abs(max(p.distance) - GPU_LARGEST[k]) / GPU_LARGEST[k] < 0.01; });

export function checks120(res, h113) {
    const fx = res.fixtures || [];
    const [c1, c2] = common(res, h113, ["BASE", "F32ALL"]);
    return [c1, c2,
        { name: "3 THE EMULATION IS CLOSER TO THE GPU THAN THE PORT IS: F32ALL'S DIFFERENCE AT MOST HALF THE PORT'S ON EVERY FIXTURE", ok: fx.length === 3 && fx.every((f) => f.f32all <= 0.5 * f.port) },
        { name: "4 H113'S TWO GPU SERIES ARE THERE, 300 STEPS EACH", ok: seriesOk(h113) }];
}
export function checks122(res, h113) {
    const fx = res.fixtures || [];
    const [c1, c2] = common(res, h113, ["BASE", "F32SS"]);
    return [c1, c2,
        { name: "3 ON THIS BOX'S ADAPTER, RECORDED, THE SWIFTSHADER MODE IS BIT-IDENTICAL TO H98'S KERNEL ON ALL THREE FIXTURES", ok: typeof res.adapter === "string" && res.adapter.length > 0 && fx.length === 3 && fx.every((f) => f.ssIdentical === true) },
        { name: "4 H113'S TWO GPU SERIES ARE THERE, 300 STEPS EACH", ok: seriesOk(h113) }];
}

const band = (r) => (r < LOW ? "STILL SHORT" : r > HIGH ? "OVERSHOOTS" : "MATCHES THE GPU");
const ratioLine = (res, id) => ITERS.map((k) => { const m = max(res.ks[k].arms[id].distance), r = m / GPU_LARGEST[k]; return `AT ${k} ITERATIONS ${id} IS ${r.toFixed(2)} OF THE GPU'S (${band(r)})`; }).join("; ");
/** The number of leading steps at which `d` equals H113's GPU series exactly. */
export function leadingEqual(d, gpu) { let s = 0; while (s < d.length && s < gpu.length && d[s] === gpu[s]) s++; return s; }

export function verdict120(res, h113) {
    const ch = checks120(res, h113), bad = ch.filter((c) => !c.ok);
    if (bad.length) return { weighed: false, line: `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}`, checks: ch };
    return { weighed: true, line: ratioLine(res, "F32ALL"), checks: ch };
}
export function verdict122(res, h113) {
    const ch = checks122(res, h113), bad = ch.filter((c) => !c.ok);
    if (bad.length) return { weighed: false, line: `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}`, checks: ch };
    const lead = Object.fromEntries(ITERS.map((k) => [k, leadingEqual(res.ks[k].arms.F32SS.distance, h(h113, k).distance)]));
    return { weighed: true, line: `${ratioLine(res, "F32SS")}; F32SS FOLLOWS H113'S GPU SERIES EXACTLY FOR THE FIRST ${lead[5]} STEPS AT 5 ITERATIONS AND ${lead[20]} AT 20`, lead, checks: ch };
}

export function report(res, h113, round) {
    const v = round === 122 ? verdict122(res, h113) : verdict120(res, h113), arms = round === 122 ? ["BASE", "F32SS"] : ["BASE", "F32ALL"];
    const L = [`[h${round}] FOLD, ${res.steps} steps, self-contact on, DAT in JavaScript; distances from BASE-k; H113's GPU largest: 5 -> ${GPU_LARGEST[5]} m, 20 -> ${GPU_LARGEST[20]} m; adapter ${res.adapter || "?"}`];
    for (const f of res.fixtures || []) L.push(`FIXTURE ${f.case} (${f.n}): difference from the GPU, of its largest update -- port ${fmt(f.port)}, F32ALL ${fmt(f.f32all)}, F32SS ${fmt(f.f32ss)}${f.ssIdentical ? " (bit-identical)" : ""}`);
    for (const k of ITERS) for (const id of ARMS) {
        const a = res.ks[k].arms[id]; if (!a || id === "BASE") continue;
        const d = a.distance || [], g = (h(h113, k) || {}).distance || [];
        const part = leadingEqual(d, g);
        L.push(`ARM ${id}-${k}: largest ${fmt(max(d))} m (H118's F32: ${fmt(H118_F32[k])}); at ${MARKS.map((m) => m + " " + fmt(d[m - 1])).join(", ")}; over 1 cm ${d.filter((x) => x > CM).length}; equals the GPU series for ${part} leading steps${part < d.length && part < g.length ? ` (step ${part + 1}: ${fmt(d[part])} against ${fmt(g[part])})` : ""}; ${(a.ms / 1000).toFixed(0)} s`);
    }
    for (const c of v.checks) L.push(`${c.ok ? "PASS" : "FAIL"}  CHECK ${c.name}`);
    if (res.steps !== STEPS) L.push(`SHORT: ${res.steps} steps, a smoke; this is not the round's result`);
    L.push(v.weighed ? "VERDICT " + v.line : v.line);
    return L;
}
