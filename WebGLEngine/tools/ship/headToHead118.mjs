// WebGLEngine/tools/ship/headToHead118.mjs -- Round H118 (brain/HEAD_TO_HEAD.md, registered 2026-12-10): is H113's GPU-CPU fold
// difference just float32 rounding, amplified? FOLD from rest for 300 steps on the CPU alone, at 5 and 20 iterations:
//   BASE-k      the lab's CPU path, as H113's CPU arm;
//   F32-k       the same step through stepAsync, its network the float64 port with every output rounded to float32;
//   NUDGE-k-s   BASE-k from a start moved once by a seeded uniform [-1e-7, 1e-7] m on every free coordinate (s = 1, 2, 3).
// Each arm's largest vertex distance from BASE-k, against H113's GPU-k distance series. The command is headToHead118Cmd.mjs;
// the gate is headToHead118-selfcheck.mjs.
import * as LS from "../../physics/learned/nedoLabScene.mjs";
import { forward } from "../../physics/learned/nedoNet.mjs";
import * as H113 from "./headToHead113.mjs";

export const STEPS = H113.STEPS, ITERS = H113.ITERS, MARKS = H113.MARKS;
export const ARMS = Object.freeze(["BASE", "F32", "NUDGE-1", "NUDGE-2", "NUDGE-3"]);
export const NUDGE = 1e-7, SEED0 = 20261211, BAND = 5, CM = 0.01;
export const GPU_LARGEST = Object.freeze({ 5: 4.342e-2, 20: 1.12e-3 });   // H113, as registered (read again from its JSON by check 4)

/** mulberry32: the nudge's seeded uniform [0, 1). */
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** The start x of NUDGE-s: every free coordinate of `x` moved by uniform [-NUDGE, NUDGE]; pinned vertices untouched. */
export function nudged(x, pinned, s) {
    const r = rng(SEED0 + s), out = Float64Array.from(x);
    for (let v = 0; v < pinned.length; v++) if (!pinned[v]) for (let q = 0; q < 3; q++) out[3 * v + q] += (2 * r() - 1) * NUDGE;
    return out;
}
/** F32's network: the float64 port, its update and log scale rounded to float32. `round` is handed in so the gate can prove the identity is BASE. */
export function f32Network(W, round = Math.fround, onCall = null) {
    return async (input, pinned, graph) => {
        const r = forward(W, input, pinned, graph);
        const out = { ...r, update: Float64Array.from(r.update, round), logScale: Array.from(r.logScale, round) };
        if (onCall) onCall(r, out);
        return out;
    };
}
export const largest = H113.largest;

/** One arm for `steps` steps: { id, k, rows, traj (Float64Array, steps x 3n), ms, start, changed }. */
export async function runArm(id, k, W, { steps = STEPS, onStep = null, round } = {}) {
    if (!ARMS.includes(id)) throw new Error("H118: no arm " + id);
    const c = LS.makeCloth({ scene: "FOLD", iterations: k, weights: W, selfContact: true });
    const x0 = Float64Array.from(c.x);
    let changed = null;
    if (id === "F32") c.setNetwork(f32Network(W, round, (r, o) => { if (changed === null) changed = r.update.some((u, i) => u !== o.update[i]) || Array.from(r.logScale).some((u, i) => u !== o.logScale[i]); }));
    if (id.startsWith("NUDGE-")) c.x = nudged(c.x, c.pinned, Number(id.slice(6)));
    const start = largest(c.x, x0), n3 = c.x.length, traj = new Float64Array(steps * n3), rows = [];
    const t0 = performance.now();
    for (let n = 0; n < steps; n++) {
        const p = c.step(); if (p) await p;
        traj.set(c.x, n * n3); rows.push({ ...H113.rowOf(c.x, n), clothPins: c.pinsOk });
        if (onStep) onStep(n);
        if (!c.finite) break;
    }
    return { id, k, rows, traj, n3, ms: performance.now() - t0, start, changed };
}
/** The per-step largest distance of `a`'s trajectory from `base`'s. */
export function distances(base, a) {
    const out = [], steps = Math.min(base.rows.length, a.rows.length);
    for (let n = 0; n < steps; n++) out.push(largest(base.traj.subarray(n * base.n3, (n + 1) * base.n3), a.traj.subarray(n * a.n3, (n + 1) * a.n3)));
    return out;
}
const max = (d) => d.reduce((m, x) => (Number.isNaN(x) || Number.isNaN(m) ? NaN : Math.max(m, x)), 0);

/** res = { steps, ks: { [k]: { arms: { [id]: { rows, distance, start, changed, ms } } } } }; h113 = its JSON. */
export function checksOf(res, h113) {
    const steps = res.steps, out = [];
    const all = (f) => ITERS.every((k) => ARMS.every((id) => f(res.ks[k].arms[id], k, id)));
    out.push({ name: "1 EVERY ARM FINITE WITH ITS PINS ON TARGET AT EVERY STEP", ok: all((a) => a.rows.length === steps && a.rows.every((r) => r.finite && r.pins && r.clothPins)) });
    const h = (k) => ((h113 && h113.pairs) || []).find((p) => p.k === k);
    out.push({ name: "2 CONTROL: BASE'S CROSSING COUNTS EQUAL H113'S CPU ROWS AT EVERY STEP", ok: ITERS.every((k) => { const p = h(k), b = res.ks[k].arms.BASE.rows; return !!p && p.cpu.length >= steps && b.every((r, n) => r.inScope === p.cpu[n].inScope && r.all === p.cpu[n].all); }) });
    out.push({ name: "3 THE NUDGES ARE IN (0, 1E-7] M AND F32'S FIRST CALL WAS CHANGED BY ROUNDING", ok: ITERS.every((k) => ["NUDGE-1", "NUDGE-2", "NUDGE-3"].every((id) => { const s = res.ks[k].arms[id].start; return s > 0 && s <= NUDGE; }) && res.ks[k].arms.F32.changed === true && res.ks[k].arms.BASE.start === 0) });
    out.push({ name: "4 H113'S TWO GPU SERIES ARE THERE, 300 STEPS EACH", ok: ITERS.every((k) => { const p = h(k); return !!p && Array.isArray(p.distance) && p.distance.length === 300 && Math.abs(max(p.distance) - GPU_LARGEST[k]) / GPU_LARGEST[k] < 0.01; }) });
    return out;
}
export function verdictOf(res, h113) {
    const ch = checksOf(res, h113), bad = ch.filter((c) => !c.ok);
    if (bad.length) return { weighed: false, line: `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}`, checks: ch };
    const per = ITERS.map((k) => { const f = max(res.ks[k].arms.F32.distance), ratio = f / GPU_LARGEST[k]; return { k, f, ratio, match: ratio >= 1 / BAND && ratio <= BAND, under: ratio < 1 / BAND }; });
    const first = per.every((p) => p.match) ? "ROUNDING ACCOUNTS FOR IT"
        : per.some((p) => p.under) ? per.filter((p) => p.under).map((p) => `NOT ACCOUNTED FOR AT ${p.k}`).join("; ")
        : per.map((p) => `AT ${p.k}: F32 ${p.f.toExponential(2)} M IS ${p.ratio.toFixed(2)} OF THE GPU'S`).join("; ");
    const over = (k) => ["NUDGE-1", "NUDGE-2", "NUDGE-3"].filter((id) => max(res.ks[k].arms[id].distance) > CM).length;
    const second = `A 1E-7 M NUDGE GROWS PAST 1 CM IN ${over(5)} OF 3 SEEDS AT 5 ITERATIONS AND ${over(20)} OF 3 AT 20`;
    return { weighed: true, line: first + "; " + second, per, checks: ch };
}
export function report(res, h113) {
    const L = [`[h118] FOLD, ${res.steps} steps, self-contact on; distances from BASE-k; H113's GPU largest: 5 -> ${GPU_LARGEST[5]} m, 20 -> ${GPU_LARGEST[20]} m`];
    for (const k of ITERS) for (const id of ARMS) {
        const a = res.ks[k].arms[id], d = a.distance || [];
        L.push(`ARM ${id}-${k}: largest ${max(d).toExponential(3)} m; at ${MARKS.map((m) => m + " " + (d[m - 1] ?? NaN).toExponential(2)).join(", ")}; over 1 cm ${d.filter((x) => x > CM).length}; crossings in scope ${a.rows.filter((r) => r.inScope > 0).length}; ${(a.ms / 1000).toFixed(0)} s`);
    }
    const v = verdictOf(res, h113);
    for (const c of v.checks) L.push(`${c.ok ? "PASS" : "FAIL"}  CHECK ${c.name}`);
    L.push(v.weighed ? "VERDICT " + v.line : v.line);
    return L;
}
