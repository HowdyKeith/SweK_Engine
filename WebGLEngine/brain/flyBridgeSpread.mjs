// WebGLEngine/brain/flyBridgeSpread.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyBridgeSpread-selfcheck.mjs (pure) and tools/ship/flyBridgeSpreadRun-selfcheck.mjs (the real processes, the rig).
// Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 52, part B (committed at 1cd90f557, before this file existed). The rows are S1 to S5.
//
// THE BRIDGE'S RUN-TO-RUN SPREAD. 50.4 and 51.2 left it open: the first rig run read the smooth reference bridge at 1.622 ms, the tuned copy at 6.741 and the delta at 0.876 in node; the second, hours later on the same machine and
// node, 1.098, 1.078 and 0.306. The cause was never looked for. This module is the measurement of ONE fresh node process: a fixed calibration loop (pure float accumulation), then the smooth bridge's reference, tuned and delta copies,
// each over the same stimulus series for a number of passes, in an order rotated by the process's index, then the calibration loop again. A command starts K of these processes one after another; `spreadRows` reads the K records.
// The three readings are the candidates' fingerprints (register 52): the calibration moving WITH the reference says the machine was slow; the tuned over reference moving with the calibration flat says the copies vary (compile tiering,
// a deoptimisation); neither moving in K fresh processes says a fresh node process there is steady and the cause stays unknown.
// Pure: no node import, no process, no clock of its own (the clock and the copies are injected, as measureBridge's are), so a gate drives it with scripted ones and with the real ones. NOTHING HERE ASSERTS ON TIME; the rows say HELD,
// MISSED or NOT READ.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import * as C from "./flyChain.mjs";
import * as BX from "./flyBridgeFast.mjs";
import { manyStats } from "./flyManyTiming.mjs";

/** Register 52 part B's configuration: K fresh processes; the smooth variant over the loom's flight; three passes a copy; the calibration loop's iteration count (fixed across processes: about 30 ms on a current core). */
export const SPREAD_REGISTERED = Object.freeze({ processes: 8, passes: 3, iterations: 20000000, kinds: Object.freeze(["reference", "tuned", "delta"]), variant: "smooth", stimulus: "loom", frames: 157 });
/** The bounds of register 52's forecasts S1 to S5 (a ratio; a rank correlation; seconds). Not moved after a read. */
export const SPREAD_THRESHOLDS = Object.freeze({ refMaxOverMin: 1.3, tunedOverRef: 2.0, deltaOverRef: 0.5, rankCorr: 0.6, gateSeconds: 150 });
const KINDS = SPREAD_REGISTERED.kinds;
const EPS = 1e-9;
const le = (a, b) => Number.isFinite(a) && a <= b + EPS;
const ge = (a, b) => Number.isFinite(a) && a >= b - EPS;
const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(3) : x.toFixed(1)) : String(x));
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : String(x));
const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };

/** The gather's words for a vector of cell values: 3 a cell (the value, a count of 1, a weight of 1), as the card hands them over. Pure. */
export function packRaw(vals) { const r = new Float32Array(3 * vals.length); for (let k = 0; k < vals.length; k++) { r[3 * k] = vals[k]; r[3 * k + 1] = 1; r[3 * k + 2] = 1; } return r; }

/** The calibration loop: a pure float accumulation of `iterations` steps, timed with the given clock. Returns { ms, acc } (acc so that the loop's result is used). Nothing allocates in the loop. */
export function calibrate(iterations, now = () => performance.now()) {
    whole("calibrate", "iterations", iterations, 1);
    const t0 = now(); let acc = 0;
    for (let i = 0; i < iterations; i++) acc = acc * 0.999999 + i * 1e-6;
    return { ms: now() - t0, acc };
}

/** The order of the three copies in process `index`: KINDS rotated by index (so that over three consecutive processes each copy goes first once). */
export function orderFor(index) { whole("orderFor", "index", index, 0); return KINDS.map((_, j) => KINDS[(j + index) % KINDS.length]); }

/** The three copies, as measureBridge's defaults make them: (map) -> (raw) -> { w, h, data }. The reference is the chain's own bridge; tuned and delta are brain/flyBridgeFast.mjs's. */
export function defaultMake() {
    return {
        reference: (map) => (raw) => B.eyeFrame(map, C.cellValues(raw, map.n)),
        tuned: (map) => { const b = BX.createTunedBridge(map); return (raw) => b.frame(BX.unpack(raw, map.n)); },
        delta: (map) => { const b = BX.createDeltaBridge(map); return (raw) => b.frame(BX.unpack(raw, map.n)); },
    };
}

const median = (xs) => manyStats(xs).median;

/**
 * One process's measurement. env = { index, map, raws, passes?, iterations?, now?, make? }. `raws` is the series as the card's words (at least two frames). No warm-up: the copies are timed from their first call, which is the point.
 * Returns { index, order, calibration: { before, after, mean, sink }, kinds: { reference|tuned|delta: { median, p90, n, passMedians } }, ratios: { tunedOverRef, deltaOverRef }, frames, passes }.
 */
export function measureProcess(env) {
    if (!env || typeof env !== "object") throw new Error("measureProcess: an environment { index, map, raws }");
    const { index, map, raws, passes = SPREAD_REGISTERED.passes, iterations = SPREAD_REGISTERED.iterations, now = () => performance.now(), make = defaultMake() } = env;
    whole("measureProcess", "index", index, 0); whole("measureProcess", "passes", passes, 1);
    if (!map || typeof map !== "object") throw new Error("measureProcess: map -- the smooth frame map");
    if (!Array.isArray(raws) || raws.length < 2) throw new Error("measureProcess: raws -- at least two frames of the card's words");
    if (typeof now !== "function") throw new Error("measureProcess: now -- a clock");
    for (const k of KINDS) if (typeof make[k] !== "function") throw new Error(`measureProcess: make.${k} -- a factory (map) -> (raw) -> frame`);
    const before = calibrate(iterations, now), order = orderFor(index), kinds = {};
    for (const kind of order) {
        const copy = make[kind](map), all = [], passMedians = [];
        for (let p = 0; p < passes; p++) {
            const ms = [];
            for (const raw of raws) { const t0 = now(); copy(raw); ms.push(now() - t0); }
            all.push(...ms); passMedians.push(median(ms));
        }
        const s = manyStats(all);
        kinds[kind] = { median: s.median, p90: s.p90, n: s.n, passMedians };
    }
    const after = calibrate(iterations, now);
    const ref = kinds.reference.median;
    return { index, order, calibration: { before: before.ms, after: after.ms, mean: (before.ms + after.ms) / 2, sink: before.acc + after.acc }, kinds, ratios: { tunedOverRef: ref > 0 ? kinds.tuned.median / ref : null, deltaOverRef: ref > 0 ? kinds.delta.median / ref : null }, frames: raws.length, passes };
}

/** Spearman's rank correlation of two equal-length series, ties given their mean rank; null for fewer than 3 values or a series that does not vary. Pure. */
export function spearman(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || a.length < 3) return null;
    const rank = (xs) => { const idx = xs.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]), r = new Array(xs.length); for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const m = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = m; i = j + 1; } return r; };
    const x = rank(a), y = rank(b), mx = x.reduce((s, v) => s + v, 0) / x.length, my = y.reduce((s, v) => s + v, 0) / y.length;
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
    return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null;
}

/**
 * The rows of register 52 part B, S1 to S4, from the K processes' records (r = { processes: [measureProcess's result] }). S5 is the gate's clock: see gateRow. Each row { id, text, held (true, false or null for NOT READ), detail }.
 * S4 is read only where S1 is MISSED (otherwise the reference does not vary and there is nothing to correlate).
 */
export function spreadRows(r) {
    const th = SPREAD_THRESHOLDS, P = (r && Array.isArray(r.processes) ? r.processes : []).filter((p) => p && p.kinds && p.kinds.reference && p.kinds.tuned && p.kinds.delta), has = P.length >= 2;
    const ref = P.map((p) => p.kinds.reference.median), tun = P.map((p) => p.kinds.tuned.median), del = P.map((p) => p.kinds.delta.median), cal = P.map((p) => p.calibration.mean);
    const spread = has ? Math.max(...ref) / Math.min(...ref) : NaN, tr = P.map((_, i) => tun[i] / ref[i]), dr = P.map((_, i) => del[i] / ref[i]);
    const rows = [];
    rows.push({ id: "S1", text: `across the ${P.length} fresh processes the reference median's max over min is at most ${th.refMaxOverMin}`, held: has && le(spread, th.refMaxOverMin),
        detail: has ? `max over min ${f2(spread)}; reference medians ${ref.map(f).join(", ")} ms; calibration means ${cal.map(f).join(", ")} ms` : "no processes" });
    rows.push({ id: "S2", text: `no process has tuned at ${th.tunedOverRef} x the reference or more`, held: has && tr.every((x) => Number.isFinite(x) && x < th.tunedOverRef - EPS),
        detail: has ? `tuned over reference: ${tr.map(f2).join(", ")} (largest ${f2(Math.max(...tr))})` : "no processes" });
    rows.push({ id: "S3", text: `the delta is at most ${th.deltaOverRef} x the reference in every process`, held: has && dr.every((x) => le(x, th.deltaOverRef)),
        detail: has ? `delta over reference: ${dr.map(f2).join(", ")} (largest ${f2(Math.max(...dr))})` : "no processes" });
    const s1 = rows[0].held;
    if (s1 === true) rows.push({ id: "S4", text: `where S1 is missed, the calibration means and the reference medians have a rank correlation of at least ${th.rankCorr}`, held: null, detail: "NOT READ: S1 held, so the reference does not vary and there is nothing to correlate" });
    else { const rho = has ? spearman(cal, ref) : null; rows.push({ id: "S4", text: `where S1 is missed, the calibration means and the reference medians have a rank correlation of at least ${th.rankCorr}`, held: ge(rho, th.rankCorr), detail: `rank correlation ${rho === null ? "undefined (a series that does not vary)" : f2(rho)} over ${P.length} processes` }); }
    return rows;
}

/** Row S5, the gate's own clock: the spread gate runs in at most 150 s on the rig (platform win32); elsewhere it is printed and NOT READ. */
export function gateRow(seconds, platform) {
    const th = SPREAD_THRESHOLDS, text = `the spread gate runs in ${th.gateSeconds} s or less on the rig`;
    if (platform !== "win32") return { id: "S5", text, held: null, detail: `NOT READ: this is ${platform}, not the rig (win32); the gate took ${f(seconds)} s` };
    return { id: "S5", text, held: le(seconds, th.gateSeconds), detail: `${f(seconds)} s` };
}

/** The report as lines. Pure. r = { processes, platform, nodeVersion, frames, passes, shortened }. */
export function formatSpread(r) {
    const L = [], P = r.processes || [];
    L.push(`  ----  ${P.length} fresh node processes one after another on ${r.platform || "?"}, node ${r.nodeVersion || "?"}; the smooth bridge over the loom's ${r.frames} frames, ${r.passes} passes a copy, no warm-up; calibration loop ${SPREAD_REGISTERED.iterations} steps before and after`);
    for (const p of P) L.push(`  ----  process ${p.index}: order ${p.order.join(" > ")}; calibration ${f(p.calibration.before)} then ${f(p.calibration.after)} ms; reference ${f(p.kinds.reference.median)}, tuned ${f(p.kinds.tuned.median)}, delta ${f(p.kinds.delta.median)} ms (tuned over reference ${f2(p.ratios.tunedOverRef)}, delta ${f2(p.ratios.deltaOverRef)}); reference by pass ${p.kinds.reference.passMedians.map(f).join(", ")}`);
    for (const x of spreadRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}

/** The registered experiment this module holds: brain/FLY_ENGINE_VIEW_WIP.md section 52 part B, committed at 1cd90f557 before this file existed, and its forecasts. */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 52, registeredAt: "1cd90f557", forecasts: Object.freeze(["S1", "S2", "S3", "S4", "S5"]) });
