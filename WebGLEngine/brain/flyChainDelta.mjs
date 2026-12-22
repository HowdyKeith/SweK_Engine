// WebGLEngine/brain/flyChainDelta.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyChainDelta-selfcheck.mjs. Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 52 (committed at 1cd90f557, before this file existed).
//
// THE CHAIN WITH THE FAST MODEL AND THE DELTA BRIDGE. brain/flyChain.mjs calls `K.eyeFrame(map, values)` for its bridge and takes `eyeFrame` from `env.pieces`; brain/flyChainFast.mjs's runTriple lays `fastPieces` over those pieces for its
// middle run. This file is the seam: `createDeltaEyeFrame()` is an `eyeFrame(map, values)` backed by ONE delta bridge a map (brain/flyBridgeFast.mjs's createDeltaBridge, bit-equal to the reference bridge at any call sequence, since it
// compares each call's values with the previous call's as bits), `deltaPieces()` is { createModel: createFastModel, eyeFrame: <that> }, and `runDelta(env)` is runTriple with those pieces on its middle run: R1 (reference), D (fast model AND
// delta bridge), R3 (reference again), in one page. Nothing in brain/flyChain.mjs, brain/flyModelFast.mjs, brain/flyBridgeFast.mjs or tools/ship/flyChain.mjs is changed (the chain gate pins their md5).
// The rows D1 to D7 of register 52 are `deltaRows`; `formatDelta` prints the run. No node import, no device, no DOM and no clock of its own: a page loads it from the engine's origin; a gate drives it with scripted pieces.
// NOTHING HERE ASSERTS ON TIME; the rows say HELD, MISSED or NOT READ.
"use strict";
import * as C from "./flyChain.mjs";
import * as CF from "./flyChainFast.mjs";
import * as FM from "./flyModelFast.mjs";
import * as BF from "./flyBridgeFast.mjs";

/** Register 52's configuration: the runs, in this order, on one frame module; D is the one with the delta bridge. */
export const DELTA_REGISTERED = Object.freeze({ runs: Object.freeze(["R1", "D", "R3"]), passes: CF.FASTCHAIN_REGISTERED.passes });
/** The bounds of register 52's forecasts D3 to D7 (ms; drift a fraction). Not moved after a read. */
export const DELTA_THRESHOLDS = Object.freeze({
    bridgeSmooth: 0.5, bridgeMosaic: 0.2, gainSmooth: 2.0, gainMosaic: 0.5, pipeSmooth: 2.6, drift: 0.15, gateSeconds: 150,
});
const EPS = 1e-9;
const ge = (a, b) => Number.isFinite(a) && a >= b - EPS;
const le = (a, b) => Number.isFinite(a) && a <= b + EPS;
const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));
const VS = C.CHAIN_REGISTERED.variants, KS = C.CHAIN_REGISTERED.stimuli;

/**
 * An `eyeFrame(map, values)` -> { w, h, data } backed by one delta bridge a map (a WeakMap on the map OBJECT: the chain passes the same map object for every call of a variant, in every pass). `make` is injectable so a gate can
 * count the bridges built. The function carries `stats` = { built, calls }, how many bridges it made and how many frames it served.
 */
export function createDeltaEyeFrame({ make = BF.createDeltaBridge } = {}) {
    if (typeof make !== "function") throw new Error("createDeltaEyeFrame: make -- a function (map) -> { frame(values) }, createDeltaBridge's shape");
    const by = new WeakMap(), stats = { built: 0, calls: 0 };
    function deltaEyeFrame(map, values) {
        let b = by.get(map);
        if (!b) { b = make(map); by.set(map, b); stats.built++; }
        stats.calls++;
        return b.frame(values);
    }
    deltaEyeFrame.stats = stats;
    return deltaEyeFrame;
}

/** The pieces of the D run: the fast model and the delta bridge. A new wrapper every call, so its bridges start from no previous frame. */
export function deltaPieces({ make } = {}) {
    return { createModel: FM.createFastModel, eyeFrame: createDeltaEyeFrame({ make }) };
}

/**
 * The three runs, as flyChainFast.runTriple runs them, with the delta bridge wired into the middle one. env is runTriple's (a caller's `fastPieces` is refused: this is the one that is wired). Returns runTriple's result for D, with
 * `vs` against R1 and R3 and `models`, and `bridge` = { kind: "delta", built, calls } from the wrapper (what the D run really used: one bridge a map is `built` 2 and `calls` every frame it served).
 */
export async function runDelta(env) {
    if (!env || typeof env !== "object") throw new Error("runDelta: an environment, runChain's { frame, flights, maps, units }");
    if (env.fastPieces) throw new Error("runDelta: fastPieces -- not taken: the D run's pieces are the fast model and the delta bridge");
    const { deltaMake, ...rest } = env, fastPieces = deltaPieces({ make: deltaMake }), r = await CF.runTriple({ ...rest, fastPieces });
    r.models = { R1: r.models.R1, D: r.models.F, R3: r.models.R3 };                                                   // registered order, F renamed D
    r.bridge = { kind: "delta", built: fastPieces.eyeFrame.stats.built, calls: fastPieces.eyeFrame.stats.calls };
    return r;
}

/** The D page's `pairedOf`: per variant the lone links' medians as { r1, r3, ref, fast } (fast is the D run's), the pipelined step median and the pooled step. runTriple's own, unchanged. */
export const pairedOf = CF.pairedOf;

/**
 * The rows of register 52, D1 to D7. r = { software, page: runDelta's result, rerun: { equal, bad } }. D1 to D3 on any adapter (D3 is a CPU link), D4 to D7 on hardware (r.software false) only.
 */
export function deltaRows(r) {
    const th = DELTA_THRESHOLDS, rows = [], soft = r.software !== false, P = r.page || {};
    const has = !!(P.variants && P.ref && P.ref.R1 && P.ref.R3 && P.vs && VS.every((v) => P.variants[v] && P.variants[v].lone && P.variants[v].pipe && P.ref.R1.variants[v] && P.ref.R3.variants[v]));
    const nA = (id) => (has && P.vs.nAct && P.vs.nAct[id]) || { equal: false, compared: 0, bad: ["no comparison"] };
    rows.push({ id: "D1", text: "in the page, the D run's N_act series, spikes and reading equal R1's AND R3's, in all six flights x both variants, lone and pipelined", held: has && nA("R1").equal === true && nA("R3").equal === true,
        detail: has ? `against R1 ${nA("R1").compared - nA("R1").bad.length} of ${nA("R1").compared} equal${nA("R1").bad.length ? " (differ: " + nA("R1").bad.slice(0, 4).join(", ") + ")" : ""}; against R3 ${nA("R3").compared - nA("R3").bad.length} of ${nA("R3").compared}${nA("R3").bad.length ? " (differ: " + nA("R3").bad.slice(0, 4).join(", ") + ")" : ""}` : "no comparison" });
    const vl = has && P.vs.values && P.vs.values.R1;
    rows.push({ id: "D2", text: "the node's re-run of the D page's cell values through the reference model equals the D page's N_act, spikes and reading, AND the D card values equal R1's bit for bit over all frames", held: !!(r.rerun && r.rerun.equal === true && vl && vl.equal === true),
        detail: `${r.rerun ? (r.rerun.equal ? "re-run equal" : "re-run differs: " + (r.rerun.bad || []).join(", ")) : "no re-run"}; ${vl ? `${vl.bad} of ${vl.frames} frames differ from R1's` : "no values comparison"}` });
    const LF = (v) => P.variants[v].lone.links, SF = (v) => P.variants[v].pipe.steps;
    rows.push({ id: "D3", text: `the D run's lone bridge link, pooled median, is at most ${th.bridgeSmooth} ms (smooth) and at most ${th.bridgeMosaic} ms (mosaic)`, held: has && le(LF("smooth").bridge.median, th.bridgeSmooth) && le(LF("mosaic").bridge.median, th.bridgeMosaic),
        detail: has ? `smooth ${f3(LF("smooth").bridge.median)}, mosaic ${f3(LF("mosaic").bridge.median)} ms (R1 ${f3(P.ref.R1.variants.smooth.lone.links.bridge.median)} and ${f3(P.ref.R1.variants.mosaic.lone.links.bridge.median)}; R3 ${f3(P.ref.R3.variants.smooth.lone.links.bridge.median)} and ${f3(P.ref.R3.variants.mosaic.lone.links.bridge.median)})` : "no pass" });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const PR = has ? CF.pairedOf(P) : null;
    hw("D4", `the D lone chain's median is at least ${th.gainSmooth} ms (smooth) and at least ${th.gainMosaic} ms (mosaic) below the paired reference's (R1 and R3 mean)`,
        () => ({ held: has && ge(PR.smooth.lone.whole.ref - PR.smooth.lone.whole.fast, th.gainSmooth) && ge(PR.mosaic.lone.whole.ref - PR.mosaic.lone.whole.fast, th.gainMosaic),
            detail: has ? VS.map((v) => `${v}: ${f(PR[v].lone.whole.fast)} against ${f(PR[v].lone.whole.ref)} (R1 ${f(PR[v].lone.whole.r1)}, R3 ${f(PR[v].lone.whole.r3)}), ${f(PR[v].lone.whole.ref - PR[v].lone.whole.fast)} ms below`).join("; ") + " ms" : "no pass" }));
    hw("D5", "the card's trip is the largest lone link of the D chain in both variants, AND in smooth the bridge is smaller than the step", () => ({ held: has && VS.every((v) => LF(v).gpu.median > LF(v).bridge.median && LF(v).gpu.median > LF(v).step.median) && LF("smooth").bridge.median < LF("smooth").step.median,
        detail: has ? VS.map((v) => `${v}: gpu ${f(LF(v).gpu.median)}, bridge ${f3(LF(v).bridge.median)}, step ${f(LF(v).step.median)}`).join("; ") + " ms" : "no pass" }));
    hw("D6", `the D pipelined smooth chain's median is at most ${th.pipeSmooth} ms`, () => ({ held: has && le(SF("smooth").median, th.pipeSmooth), detail: has ? `${f(SF("smooth").median)} ms (mosaic ${f(SF("mosaic").median)}; the reference runs' smooth ${f(PR.smooth.pipe.r1)} and ${f(PR.smooth.pipe.r3)})` : "no pass" }));
    const apart = (a, b) => Math.abs(a - b) / ((a + b) / 2);
    hw("D7", `the two reference runs agree: R1's and R3's lone chain medians are within ${th.drift * 100} percent of each other (of their mean), in both variants`,
        () => ({ held: has && VS.every((v) => le(apart(PR[v].lone.whole.r1, PR[v].lone.whole.r3), th.drift)), detail: has ? VS.map((v) => `${v}: ${f(PR[v].lone.whole.r1)} and ${f(PR[v].lone.whole.r3)} (${f(apart(PR[v].lone.whole.r1, PR[v].lone.whole.r3) * 100)} percent)`).join("; ") : "no pass" }));
    return rows;
}
/** Row D8, the gate's own clock: read by the gate, printed by it, never by the command. (Not a forecast of register 52: it is the Run gate's wall time, said, not graded.) */
export const clockLine = (seconds) => `the Run gate took ${f(seconds)} s (register 52 asks no bound on it)`;

/** The report as lines. Pure. r = { adapter, software, hardwareAsked, hear, size, page, key, err, rerun }. */
export function formatDelta(r) {
    const L = [], P = r.page, has = !!(P && P.ref && P.ref.R1 && P.ref.R3 && P.vs);
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); cube ${r.size}; ${P.n} cells; hearing ${r.hear ? "on" : "off"}; flights ${KS.map((k) => `${k} ${P.frames[k]}`).join(", ")} frames; the chain run three times in one page: R1 (reference), D (fast model + delta bridge), R3 (reference)`);
    if (P.models) L.push(`  ----  what each run used: ${DELTA_REGISTERED.runs.map((k) => `${k} ${P.models[k]}`).join(", ")}${P.bridge ? `; the D run's bridge: ${P.bridge.kind}, ${P.bridge.built} built, ${P.bridge.calls} frames served` : ""}`);
    if (P.builds) L.push(`  ----  built once: ${Object.entries(P.builds).map(([k, x]) => `${k} ${f(x)} ms`).join(", ")}`);
    if (has) {
        const PR = CF.pairedOf(P), T = (x) => `${f3(x.fast)} | ${f3(x.r1)} | ${f3(x.r3)}`;
        for (const v of VS) {
            const lk = PR[v].lone, fl = P.variants[v].lone.links;
            L.push(`  ----  ${v.toUpperCase()} LONE medians, ms (D | R1 | R3): gpu ${T(lk.gpu)}, bridge ${T(lk.bridge)}, step ${T(lk.step)}; the frame ${T(lk.whole)}; D frame p90 ${f(fl.whole.p90)}, max ${f(fl.whole.max)} over ${fl.whole.n} frames`);
            L.push(`  ----  ${v.toUpperCase()} PIPELINED step median, ms (D | R1 | R3): ${T(PR[v].pipe)}; wall a frame by flight: D ${P.variants[v].pipe.wall.map(f).join(", ")}; R1 ${P.ref.R1.variants[v].pipe.wall.map(f).join(", ")}; R3 ${P.ref.R3.variants[v].pipe.wall.map(f).join(", ")}`);
        }
        const n1 = P.vs.nAct.R1, n3 = P.vs.nAct.R3, v1 = P.vs.values.R1, v3 = P.vs.values.R3;
        L.push(`  ----  the D run's readings against R1: ${n1.compared - n1.bad.length} of ${n1.compared} equal${n1.bad.length ? " (DIFFER " + n1.bad.join(", ") + ")" : ""}; against R3: ${n3.compared - n3.bad.length} of ${n3.compared} equal${n3.bad.length ? " (DIFFER " + n3.bad.join(", ") + ")" : ""}; R1 against R3: ${P.vs.refs.compared - P.vs.refs.bad.length} of ${P.vs.refs.compared} equal`);
        L.push(`  ----  the D run's card values against R1's: ${v1.bad} of ${v1.frames} frames differ; against R3's: ${v3.bad} of ${v3.frames}`);
    }
    L.push(`  ----  the node's re-run of the D page's values through the reference model: ${r.rerun ? (r.rerun.equal ? "equal" : "DIFFER " + (r.rerun.bad || []).join(", ")) : "not made"}`);
    for (const x of deltaRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}

/** The registered experiment this module holds: brain/FLY_ENGINE_VIEW_WIP.md section 52, committed at 1cd90f557 before this file existed, and its forecasts (D1 to D7 here; S1 to S5 are tools/ship/flyBridgeSpread.mjs's). */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 52, registeredAt: "1cd90f557", forecasts: Object.freeze(Array.from({ length: 7 }, (_, i) => "D" + (i + 1))) });
