// WebGLEngine/tools/ship/headToHead119.mjs -- Round H119 of brain/HEAD_TO_HEAD.md (registered 2026-12-10)
// ---------------------------------------------------------------------------------------------------------------
// A WHOLE-CARD KERNEL FOR NEDO'S NETWORK: physics/learned/nedoWgslWide.mjs (17 dispatches) against H98's one-workgroup
// kernel (ONE) and the JavaScript port, on H103's square sheets at sides 21, 41, 81 and 161, on the rig's hardware GPU.
//   A  WIDE bit-identical to ONE on n of 7 (H97's 3 fixtures and the 4 sheets)
//   B  ms per call, WIDE against ONE, and the speed-up at each side
//   C  WIDE against JavaScript at each side
// Reads nothing from disk and opens no device: the command (headToHead119Cmd.mjs) hands in the networks and results.
// ---------------------------------------------------------------------------------------------------------------

import { forward, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { sheetInput, adapterIsHardware, SOFTWARE } from "./headToHead103.mjs";

export { sheetInput, adapterIsHardware, SOFTWARE };
export const SIDES = Object.freeze([21, 41, 81, 161]), REPS = 20, WARMUP = 3;
// H103's ONE timings on Greener's GTX 1080 (brain/rig-results/head-to-head103.json), for check 5.
export const H103_ONE = Object.freeze({ 21: 21.3, 41: 60.8, 81: 231.9 });
const finiteNum = (x) => typeof x === "number" && Number.isFinite(x);

/** Object.is on every value of the update and the log scale. */
export const identical = (a, b) => a.update.length === b.update.length && Array.from(a.update).every((v, i) => Object.is(v, b.update[i])) && a.logScale.every((v, q) => Object.is(v, b.logScale[q]));
const allFinite = (r) => Array.from(r.update).every(Number.isFinite) && r.logScale.every(Number.isFinite);

/** (A) the 3 fixtures and the 4 sheets through both kernels: [{ case, n, identical, finite }]. */
export async function identity(fixtures, one, wide, sides = SIDES) {
    const out = [];
    for (const c of fixtures.network) {
        const g = meshGraph(c.n, c.edges), input = { gradient: c.gradient, lastGradient: c.lastGradient, lastUpdate: c.lastUpdate, logScale: c.logScale };
        const a = await one(input, c.pinned, g), b = await wide(input, c.pinned, g);
        out.push({ case: c.case, n: c.n, identical: identical(a, b), finite: allFinite(a) && allFinite(b) });
    }
    for (const s of sides) {
        const t = sheetInput(s), a = await one(t.input, t.pinned, t.graph), b = await wide(t.input, t.pinned, t.graph);
        out.push({ case: `sheet ${s}x${s}`, n: t.n, identical: identical(a, b), finite: allFinite(a) && allFinite(b) });
    }
    return out;
}

/** (B, C) per side: WARMUP untimed calls of each, then REPS timed calls of JavaScript, ONE and WIDE, each awaited. */
export async function timingAt(W, one, wide, side, reps = REPS, now = () => performance.now()) {
    const t = sheetInput(side);
    for (let w = 0; w < WARMUP; w++) { forward(W, t.input, t.pinned, t.graph); await one(t.input, t.pinned, t.graph); await wide(t.input, t.pinned, t.graph); }
    const time = async (f) => { const t0 = now(); for (let r = 0; r < reps; r++) await f(t.input, t.pinned, t.graph); return (now() - t0) / reps; };
    const jsMs = await time(async (i, p, g) => forward(W, i, p, g));
    const oneMs = await time(one), wideMs = await time(wide);
    return { side, n: t.n, reps, jsMs, oneMs, wideMs };
}

const T = (r, s) => (r.timing || []).find((x) => x.side === s);
export function checksOf(r) {
    const id = r.identity || [], w = r.weights || {};
    return [
        { name: "1 THE ADAPTER IS HARDWARE (NOT SWIFTSHADER, LLVMPIPE, LAVAPIPE, MICROSOFT BASIC RENDER OR SOFTWARE)", ok: adapterIsHardware(r.adapter) },
        { name: "2 BOTH KERNELS RAN ON ALL 3 FIXTURES AND 4 SHEETS, EVERY VALUE FINITE", ok: id.length === 3 + SIDES.length && id.every((c) => c.finite === true) },
        { name: `3 EVERY TIMING IS A FINITE POSITIVE MS OVER ${REPS} CALLS AT EACH OF ${SIDES.join(", ")}`, ok: SIDES.every((s) => { const t = T(r, s); return t && t.reps === REPS && t.n === s * s && ["jsMs", "oneMs", "wideMs"].every((k) => finiteNum(t[k]) && t[k] > 0); }) },
        { name: "4 THE WEIGHTS ARE H97'S FILE (SHA, CHECKPOINT AND COUNT AS ITS MANIFEST)", ok: w.binOk === true && w.checkpointOk === true && w.countOk === true },
        { name: "5 CONTROL: ONE'S 21/41/81 TIMINGS ARE WITHIN A FACTOR OF 2 OF H103'S ON THE SAME CARD", ok: Object.entries(H103_ONE).every(([s, ms]) => { const t = T(r, +s); return t && finiteNum(t.oneMs) && t.oneMs >= ms / 2 && t.oneMs <= ms * 2; }) },
    ];
}

export function verdictOf(r) {
    const id = r.identity || [], ms = (t, k) => (t && finiteNum(t[k]) ? t[k].toFixed(1) : "?"), x = (a, b) => (finiteNum(a) && finiteNum(b) && b > 0 ? (a / b).toFixed(1) + "x" : "?");
    const A = `WIDE IS BIT-IDENTICAL TO ONE ON ${id.filter((c) => c.identical).length} OF ${3 + SIDES.length}`;
    const ts = SIDES.map((s) => T(r, s));
    const B = `WIDE PER CALL: ${SIDES.map((s, i) => `${s}X${s} ${ms(ts[i], "wideMs")} MS`).join(" / ")} AGAINST ONE ${ts.map((t) => ms(t, "oneMs")).join(" / ")} MS (${ts.map((t) => x(t && t.oneMs, t && t.wideMs)).join(" / ")})`;
    const C = `WIDE AGAINST JAVASCRIPT: ${ts.map((t) => x(t && t.jsMs, t && t.wideMs)).join(" / ")}`;
    return [A, B, C].join("; ");
}

export function report(r) {
    const L = [`ADAPTER ${r.adapter || "?"}`];
    if (r.notRun) { L.push(`NOT RUN: no GPU could be opened here -- ${r.notRun}`); return L; }
    if (!adapterIsHardware(r.adapter) && !r.smoke) { L.push(`NOT RUN: the adapter "${r.adapter || "?"}" is not hardware (H119 §3); nothing was measured`); return L; }
    for (const c of r.identity || []) L.push(`IDENTITY ${c.case} (${c.n} vertices): ${c.identical ? "bit-identical" : "DIFFERS"}${c.finite ? "" : ", NOT FINITE"}`);
    for (const t of r.timing || []) L.push(`TIMING ${t.side}x${t.side} (${t.n} vertices), ${t.reps} calls after ${WARMUP} warm-up: WIDE ${t.wideMs.toFixed(2)} ms, ONE ${t.oneMs.toFixed(2)} ms, JavaScript ${t.jsMs.toFixed(2)} ms`);
    const checks = checksOf(r), bad = checks.filter((c) => !c.ok);
    for (const c of checks) L.push(`${c.ok ? "PASS" : "FAIL"}  CHECK ${c.name}`);
    if (r.smoke) L.push("SMOKE: run with --allow-software; this is not the round's result");
    L.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT ${verdictOf(r)}`);
    return L;
}
