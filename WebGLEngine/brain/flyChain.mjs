// WebGLEngine/brain/flyChain.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyChain-selfcheck.mjs. Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 47 (committed at dd375089c, before this file existed).
//
// THE CHAIN: THE GPU FLY-EYE FRAME INTO THE CONNECTOME FLY, END TO END. brain/flyEyeFrame.mjs (the card's frame: six faces, a luminance pass, a panorama and a cone gather, 1.00 ms pipelined on the rig) gives one
// number per ommatidium; brain/flyEyeToFrame.mjs turns 757 numbers into the model's 200 x 150 pixel frame (MOSAIC or SMOOTH); brain/flyEmdLplc2Gf.mjs steps the model (the EMD array, the 57 LPLC2 units, the
// Giant Fiber run over the whole series afterwards, as runLattice does). Until now nothing but the series' own timing pages imported the frame, and the model was fed from the CPU gather (section 11).
// This file is the pure part: the two LOOPS, the clocks, the readers, the forecast rows (C1 to C14; C15 is the gate's own clock) and the report. No node import, no device, no DOM and no clock of its own: a page loads
// it from the engine's origin and passes the frame module, the maps and `performance.now`; a gate drives it with scripted pieces.
//   LONE        a frame at a time: submit and collect (frame.frame), then the unpack, the bridge, the model's step. Each link has its own clock and the frame has its own, so the median of the sums is never
//               taken for the sum of the medians.
//   PIPELINED   frame i + 1 is SUBMITTED before frame i is COLLECTED; frame i's unpack, bridge and step then run while the card draws i + 1. A step is the interval of one iteration; the last frame of a flight has
//               nothing to submit ahead and is not timed. The flight's wall time over its frames is kept as a check.
// One variant (mosaic or smooth) a pass, so each pass's whole-frame clock is one chain and not two. NOTHING HERE ASSERTS ON TIME; the rows say HELD or MISSED against the register's bounds and print the number.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as V from "./flyEngineView.mjs";
import { manyStats } from "./flyManyTiming.mjs";

/** Register 47's configuration: the cube face, the warm-up frames of each pass, the read-back ring, the flights, the variants. */
export const CHAIN_REGISTERED = Object.freeze({ size: 256, warmup: 8, ring: 2, stimuli: Object.freeze(["loom", "recede", "pass"]), variants: Object.freeze(["mosaic", "smooth"]) });
/** The bounds of register 47's forecasts. Not moved after a read. */
export const CHAIN_THRESHOLDS = Object.freeze({
    firstFrame: 1, nActPeak: 2,
    err: Object.freeze({ median: 0.02, p95: 1.5, max: 4.0 }),
    gpu: Object.freeze([1.5, 3.6]), mosaic: 0.3, smooth: Object.freeze([0.2, 2.0]), step: Object.freeze([0.5, 3.0]),
    chainMedian: 10, chainP90: 10, chainMax: 20, pipeGain: 1.0, pipeHide: 1.3, gateSeconds: 120,
});
export const CHAIN_LINKS = Object.freeze(["gpu", "bridge", "step", "whole"]);

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };

/** The cone averages of a gather's words: 3 f32 a cell (the cone average, the pixel count, the weight sum), n cells. A Float32Array of n. Pinned by the gate against flyGatherWgsl.unpackGather. */
export function cellValues(raw, n) {
    whole("cellValues", "n", n, 1);
    if (!raw || typeof raw.length !== "number" || raw.length < 3 * n) throw new Error(`cellValues: ${raw && typeof raw.length === "number" ? raw.length : "no"} words for ${n} cells -- at least ${3 * n} (3 a cell)`);
    const v = new Float32Array(n);
    for (let k = 0; k < n; k++) v[k] = raw[3 * k];
    return v;
}

/** The views of a flight, one a row: { eye, P, scene } for brain/flyEyeFrame's submit (the pose fixed, the ball where the row puts it). */
export function flightViews(rows, P0, sceneOf = B.sceneOf) {
    if (!Array.isArray(rows) || !rows.length) throw new Error("flightViews: rows -- a list of at least one { az, el, dist }");
    if (!P0 || !Array.isArray(P0.eye)) throw new Error("flightViews: P0 -- a pose with an eye (flyEngineView.makePose)");
    return rows.map((row) => ({ eye: P0.eye, P: P0, scene: sceneOf(P0, row) }));
}

const piecesOf = (pieces) => ({ eyeFrame: B.eyeFrame, createModel: M.createModel, gfSimulate: M.gfSimulate, readRun: B.readRun, ...(pieces || {}) });

/** What runLattice does after the frames: the active count scaled to the pixel-array equivalent, the Giant Fiber over the series, and stage 3's reading of the run. { nAct, spikes, read }. */
export function readNAct(nAct, { w = B.FRAME.w, h = B.FRAME.h, nUnits, theta, pieces = {} } = {}) {
    whole("readNAct", "nUnits", nUnits, 1);
    if (!Array.isArray(nAct) || !nAct.length) throw new Error("readNAct: nAct -- the active counts, one a frame");
    if (!Array.isArray(theta) || theta.length < nAct.length) throw new Error(`readNAct: theta has ${Array.isArray(theta) ? theta.length : "no"} angles for ${nAct.length} frames`);
    const K = piecesOf(pieces), scale = (w * h) / nUnits, g = K.gfSimulate(nAct.map((v) => v * scale));
    return { nAct, spikes: g.spikes, read: K.readRun({ spikes: g.spikes, nAct }, theta) };
}

/** A flight's cell values, frame by frame, through the bridge and the model, in node or in a page: the answer key's path (stage 3) and the re-run of the page's own values (C5). Equal to M.runLattice's. */
export function readingsOfValues({ values, map, units, theta, w = B.FRAME.w, h = B.FRAME.h, pieces = {} }) {
    if (!Array.isArray(values) || !values.length) throw new Error("readingsOfValues: values -- one array of cell values a frame");
    const K = piecesOf(pieces), model = K.createModel({ w, h, units }), nAct = [];
    for (const v of values) nAct.push(model.step(K.eyeFrame(map, v)).nAct);
    return readNAct(nAct, { w, h, nUnits: units.length, theta, pieces });
}

function readEnv(name, env, needMap = true) {
    if (!env || typeof env !== "object") throw new Error(`${name}: an environment { frame, flights, ${needMap ? "map" : "maps"}, units }`);
    const { frame, flights, units, now = () => performance.now(), warmup = CHAIN_REGISTERED.warmup, w = B.FRAME.w, h = B.FRAME.h, order = CHAIN_REGISTERED.stimuli, pieces = {} } = env;
    if (!frame || typeof frame.frame !== "function" || typeof frame.submit !== "function" || typeof frame.collect !== "function") throw new Error(`${name}: frame -- a fly-eye frame module (frame, submit, collect)`);
    const n = env.n === undefined ? frame.n : env.n;
    whole(name, "n (the cells)", n, 1); whole(name, "warmup", warmup, 1);
    if (!Array.isArray(units) || !units.length) throw new Error(`${name}: units -- the model's units, at least one`);
    if (typeof now !== "function") throw new Error(`${name}: now -- a clock`);
    if (!Array.isArray(order) || !order.length) throw new Error(`${name}: order -- the flights' names`);
    for (const k of order) {
        const f = flights && flights[k];
        if (!f || !Array.isArray(f.views) || !f.views.length || !Array.isArray(f.theta) || f.theta.length < f.views.length) throw new Error(`${name}: flight ${k} -- { views, theta }, a view and an angle for every frame`);
    }
    if (needMap && (!env.map || typeof env.map !== "object")) throw new Error(`${name}: map -- the bridge's map for this pass (makeFrameMap)`);
    return { frame, flights, units, now, warmup, w, h, order, n, map: env.map, maps: env.maps, K: piecesOf(pieces), pieces };
}

const warmViews = (E) => { const v = E.flights[E.order[0]].views; return Array.from({ length: E.warmup }, (_, i) => v[i % v.length]); };

/** One LONE pass over every flight, one variant. Returns { flights: { kind: { nAct, spikes, read, values: [Float32Array], gfMs, frames } }, clk: { gpu, bridge, step, whole: [ms, ...] pooled over the flights } }. */
export async function runLone(env) {
    const E = readEnv("runLone", env), { frame, now, K } = E;
    const warm = K.createModel({ w: E.w, h: E.h, units: E.units });
    for (const view of warmViews(E)) warm.step(K.eyeFrame(E.map, cellValues(await frame.frame(view), E.n)));
    const out = {}, clk = Object.fromEntries(CHAIN_LINKS.map((l) => [l, []]));
    for (const kind of E.order) {
        const { views, theta } = E.flights[kind], model = K.createModel({ w: E.w, h: E.h, units: E.units }), nAct = [], values = [];
        for (const view of views) {
            const t0 = now(), raw = await frame.frame(view), t1 = now();
            const v = cellValues(raw, E.n), img = K.eyeFrame(E.map, v), t2 = now();
            const r = model.step(img), t3 = now();
            clk.gpu.push(t1 - t0); clk.bridge.push(t2 - t1); clk.step.push(t3 - t2); clk.whole.push(t3 - t0);
            nAct.push(r.nAct); values.push(v);
        }
        const g0 = now(), res = readNAct(nAct, { w: E.w, h: E.h, nUnits: E.units.length, theta, pieces: E.pieces }), gfMs = now() - g0;
        out[kind] = { ...res, values, gfMs, frames: views.length };
    }
    return { flights: out, clk };
}

/** One PIPELINED pass over every flight, one variant. Returns { flights: { kind: { nAct, spikes, read, values, wallMs, frames } }, steps: [ms], wall: [ms a frame, a flight] }. */
export async function runPipelined(env) {
    const E = readEnv("runPipelined", env), { frame, now, K } = E;
    const flightPass = async (views, model, nAct, values, steps) => {
        const held = new Set();   // every ticket submitted and not yet collected, so a failed step leaves none behind
        let prev = await frame.submit(views[0]); held.add(prev);
        try {
            for (let i = 0; i < views.length; i++) {
                const a = now();
                let next = null; if (i + 1 < views.length) { next = await frame.submit(views[i + 1]); held.add(next); }
                const raw = await frame.collect(prev); held.delete(prev);
                const v = cellValues(raw, E.n), r = model.step(K.eyeFrame(E.map, v)), b = now();
                if (steps && next !== null) steps.push(b - a);
                nAct.push(r.nAct); values.push(v); prev = next;
            }
        } finally { for (const t of [...held]) { try { await frame.collect(t); } catch (e) { /* the original failure is the one to report */ } } }
    };
    await flightPass(warmViews(E), K.createModel({ w: E.w, h: E.h, units: E.units }), [], [], null);
    const out = {}, steps = [], wall = [];
    for (const kind of E.order) {
        const { views, theta } = E.flights[kind], model = K.createModel({ w: E.w, h: E.h, units: E.units }), nAct = [], values = [];
        const t0 = now(); await flightPass(views, model, nAct, values, steps); const wallMs = now() - t0;
        wall.push(wallMs / views.length);
        out[kind] = { ...readNAct(nAct, { w: E.w, h: E.h, nUnits: E.units.length, theta, pieces: E.pieces }), values, wallMs, frames: views.length };
    }
    return { flights: out, steps, wall };
}

/** Do two passes' values agree bit for bit, flight by flight and frame by frame? { equal, frames, bad } (bad: how many frames differ; a length that differs counts the frame). */
export function compareValues(a, b, order = CHAIN_REGISTERED.stimuli) {
    let frames = 0, bad = 0;
    for (const k of order) {
        const x = a[k] && a[k].values, y = b[k] && b[k].values;
        if (!x || !y) throw new Error(`compareValues: flight ${k} is missing from one of the passes`);
        const m = Math.max(x.length, y.length);
        for (let i = 0; i < m; i++) { frames++; const p = x[i], q = y[i]; if (!p || !q || p.length !== q.length || !p.every((u, j) => Object.is(u, q[j]))) bad++; }
    }
    return { equal: bad === 0, frames, bad };
}
/** How many cells differ between a flight's first frame and its last: the liveness of a pass (a chain that hands back the same words every frame changes none). */
export function changedCells(first, last) {
    if (!first || !last || first.length !== last.length) throw new Error(`changedCells: ${first ? first.length : "no"} values against ${last ? last.length : "no"}`);
    let c = 0; for (let i = 0; i < first.length; i++) if (!Object.is(first[i], last[i])) c++;
    return c;
}
/** Do two passes' N_act series agree flight by flight? */
export function compareNAct(a, b, order = CHAIN_REGISTERED.stimuli) {
    return order.every((k) => a[k] && b[k] && a[k].nAct.length === b[k].nAct.length && a[k].nAct.every((v, i) => v === b[k].nAct[i]));
}

const keepFlights = (fl, extra) => Object.fromEntries(Object.entries(fl).map(([k, x]) => [k, { nAct: x.nAct, spikes: x.spikes, read: x.read, frames: x.frames, ...extra(x) }]));
const statsOf = (clk) => Object.fromEntries(CHAIN_LINKS.map((l) => [l, manyStats(clk[l])]));

/**
 * The whole chain on the device: for each variant a LONE pass and a PIPELINED pass, then the comparisons. env = { frame, flights: { loom, recede, pass: { views, theta } }, maps: { mosaic, smooth }, units, now, warmup, builds }.
 * Returns the page's result, JSON-clean but for `values` (the lone mosaic pass's, per flight): { n, frames, variants: { v: { lone: { flights, links }, pipe: { flights, steps, wall } } }, pooled: { gpu, step }, same: { pipeMosaic,
 * pipeSmooth, loneSmooth, nActPipe }, builds, live (the cells that differ between a flight's first and last frame), values }.
 */
export async function runChain(env) {
    const E = readEnv("runChain", env, false), vs = CHAIN_REGISTERED.variants;
    if (!E.maps || !vs.every((v) => E.maps[v] && typeof E.maps[v] === "object")) throw new Error("runChain: maps -- { mosaic, smooth }, each from makeFrameMap");
    const variants = {}, raw = {}, pool = { gpu: [], step: [] };
    for (const v of vs) {
        const lone = await runLone({ ...env, map: E.maps[v] }), pipe = await runPipelined({ ...env, map: E.maps[v] });
        raw[v] = { lone, pipe }; pool.gpu.push(...lone.clk.gpu); pool.step.push(...lone.clk.step);
        variants[v] = {
            lone: { flights: keepFlights(lone.flights, (x) => ({ gfMs: x.gfMs })), links: statsOf(lone.clk) },
            pipe: { flights: keepFlights(pipe.flights, (x) => ({ wallMs: x.wallMs })), steps: manyStats(pipe.steps), wall: pipe.wall },
        };
    }
    const base = raw.mosaic.lone.flights;
    const same = {
        pipeMosaic: compareValues(base, raw.mosaic.pipe.flights), pipeSmooth: compareValues(raw.smooth.lone.flights, raw.smooth.pipe.flights), loneSmooth: compareValues(base, raw.smooth.lone.flights),
        nActPipe: vs.every((v) => compareNAct(raw[v].lone.flights, raw[v].pipe.flights)),
    };
    return {
        n: E.n, frames: Object.fromEntries(E.order.map((k) => [k, E.flights[k].views.length])), variants, pooled: { gpu: manyStats(pool.gpu), step: manyStats(pool.step) }, same, builds: env.builds || null,
        live: Object.fromEntries(E.order.map((k) => [k, changedCells(base[k].values[0], base[k].values[base[k].values.length - 1])])),
        values: Object.fromEntries(E.order.map((k) => [k, base[k].values.map((v) => Array.from(v))])),
    };
}

// ---- the forecasts of register 47 -----------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));
const inRange = (x, [lo, hi]) => Number.isFinite(x) && x >= lo && x <= hi;

/**
 * The rows of register 47. r = { software, page: runChain's result, key: { v: { kind: read } }, err: { median, p95, max }, rerun: { equal } }. C1 to C6 on any device, C7 to C14 on hardware (r.software false) only.
 * C15 is the gate's own clock (gateRow).
 */
export function forecastRows(r) {
    const th = CHAIN_THRESHOLDS, rows = [], soft = r.software !== false, P = r.page || { variants: {} }, vs = CHAIN_REGISTERED.variants, K = r.key || {};
    const rd = (v, kind) => (P.variants[v] && P.variants[v].lone && P.variants[v].lone.flights[kind] && P.variants[v].lone.flights[kind].read) || null;
    const kd = (v, kind) => (K[v] && K[v][kind]) || null;
    const has = vs.every((v) => P.variants[v] && P.variants[v].lone && P.variants[v].pipe);
    rows.push({ id: "C1", text: "the six chain flights give the registered verdicts: LOOM fires, RECEDE and PASS are silent, in both variants", held: has && vs.every((v) => rd(v, "loom") && rd(v, "loom").spikes >= 1 && rd(v, "recede") && rd(v, "recede").spikes === 0 && rd(v, "pass") && rd(v, "pass").spikes === 0),
        detail: vs.map((v) => `${v}: loom ${rd(v, "loom") ? rd(v, "loom").spikes : "-"}, recede ${rd(v, "recede") ? rd(v, "recede").spikes : "-"}, pass ${rd(v, "pass") ? rd(v, "pass").spikes : "-"} spikes`).join("; ") });
    const ff = (v) => { const a = rd(v, "loom"), b = kd(v, "loom"); return a && b && a.firstFrame !== null && b.firstFrame !== null ? a.firstFrame - b.firstFrame : null; };
    rows.push({ id: "C2", text: `LOOM's first-spike frame is within ${th.firstFrame} of the key path's, in both variants`, held: has && vs.every((v) => ff(v) !== null && Math.abs(ff(v)) <= th.firstFrame),
        detail: vs.map((v) => `${v}: ${rd(v, "loom") ? rd(v, "loom").firstFrame : "-"} against ${kd(v, "loom") ? kd(v, "loom").firstFrame : "-"}`).join("; ") });
    const dn = (v) => { const a = rd(v, "loom"), b = kd(v, "loom"); return a && b ? a.nActMax - b.nActMax : null; };
    rows.push({ id: "C3", text: `LOOM's N_act peak is within ${th.nActPeak} of the key path's, in both variants`, held: has && vs.every((v) => dn(v) !== null && Math.abs(dn(v)) <= th.nActPeak),
        detail: vs.map((v) => `${v}: ${rd(v, "loom") ? rd(v, "loom").nActMax : "-"} against ${kd(v, "loom") ? kd(v, "loom").nActMax : "-"}`).join("; ") });
    const e = r.err;
    rows.push({ id: "C4", text: `the card's cell values against the key's: median <= ${th.err.median}, p95 <= ${th.err.p95}, max <= ${th.err.max} percent of full scale`, held: !!e && e.median <= th.err.median && e.p95 <= th.err.p95 && e.max <= th.err.max,
        detail: e ? `median ${f3(e.median)}, p95 ${f3(e.p95)}, max ${f3(e.max)} over ${e.n} values` : "no values to compare" });
    rows.push({ id: "C5", text: "the page's N_act series and spikes equal the node's re-run of the page's own values, in every flight and both variants", held: !!(r.rerun && r.rerun.equal === true), detail: r.rerun ? (r.rerun.equal ? "equal" : "differ: " + (r.rerun.bad || []).join(", ")) : "no re-run" });
    const sm = P.same || {};
    rows.push({ id: "C6", text: "the pipelined pass's cell values equal the lone pass's, bit for bit, in both variants", held: !!(sm.pipeMosaic && sm.pipeSmooth && sm.pipeMosaic.equal && sm.pipeSmooth.equal),
        detail: sm.pipeMosaic && sm.pipeSmooth ? `mosaic ${sm.pipeMosaic.bad} of ${sm.pipeMosaic.frames} frames differ, smooth ${sm.pipeSmooth.bad} of ${sm.pipeSmooth.frames}` : "no comparison" });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const L = (v) => P.variants[v].lone.links, S = (v) => P.variants[v].pipe.steps;
    hw("C7", `the card's lone trip median is ${th.gpu[0]} to ${th.gpu[1]} ms`, () => ({ held: has && inRange(P.pooled.gpu.median, th.gpu), detail: has ? `${f(P.pooled.gpu.median)} ms (min ${f(P.pooled.gpu.min)}, max ${f(P.pooled.gpu.max)})` : "no pass" }));
    hw("C8", `the bridge: MOSAIC median <= ${th.mosaic} ms and SMOOTH median ${th.smooth[0]} to ${th.smooth[1]} ms`, () => ({ held: has && L("mosaic").bridge.median <= th.mosaic && inRange(L("smooth").bridge.median, th.smooth), detail: has ? `mosaic ${f3(L("mosaic").bridge.median)}, smooth ${f3(L("smooth").bridge.median)} ms` : "no pass" }));
    hw("C9", `the model's step median is ${th.step[0]} to ${th.step[1]} ms`, () => ({ held: has && inRange(P.pooled.step.median, th.step), detail: has ? `${f3(P.pooled.step.median)} ms (min ${f3(P.pooled.step.min)}, max ${f(P.pooled.step.max)})` : "no pass" }));
    hw("C10", `the lone chain's median is <= ${th.chainMedian} ms a frame, in both variants`, () => ({ held: has && vs.every((v) => L(v).whole.median <= th.chainMedian), detail: has ? vs.map((v) => `${v} ${f(L(v).whole.median)}`).join(", ") + " ms" : "no pass" }));
    hw("C11", `the lone chain's p90 is <= ${th.chainP90} ms and its maximum <= ${th.chainMax} ms, in both variants`, () => ({ held: has && vs.every((v) => L(v).whole.p90 <= th.chainP90 && L(v).whole.max <= th.chainMax), detail: has ? vs.map((v) => `${v} p90 ${f(L(v).whole.p90)}, max ${f(L(v).whole.max)}`).join("; ") + " ms" : "no pass" }));
    hw("C12", "the card's lone trip is the largest single link of the lone chain (by median), in both variants", () => ({ held: has && vs.every((v) => L(v).gpu.median > L(v).bridge.median && L(v).gpu.median > L(v).step.median),
        detail: has ? vs.map((v) => `${v}: gpu ${f(L(v).gpu.median)}, bridge ${f(L(v).bridge.median)}, step ${f(L(v).step.median)}`).join("; ") + " ms" : "no pass" }));
    hw("C13", `the pipelined chain's median is at least ${th.pipeGain} ms below the lone chain's, in both variants`, () => ({ held: has && vs.every((v) => L(v).whole.median - S(v).median >= th.pipeGain), detail: has ? vs.map((v) => `${v}: ${f(L(v).whole.median)} lone, ${f(S(v).median)} pipelined`).join("; ") + " ms" : "no pass" }));
    hw("C14", `the pipelined chain's median is <= ${th.pipeHide} x (the bridge's median + the model's), in both variants`, () => ({ held: has && vs.every((v) => S(v).median <= th.pipeHide * (L(v).bridge.median + L(v).step.median)),
        detail: has ? vs.map((v) => `${v}: ${f(S(v).median)} against ${f(th.pipeHide * (L(v).bridge.median + L(v).step.median))}`).join("; ") + " ms" : "no pass" }));
    return rows;
}
/** Row C15, the gate's own clock: read by the gate, printed by it, never by the command. */
export const gateRow = (seconds) => ({ id: "C15", text: `the gate runs in ${CHAIN_THRESHOLDS.gateSeconds} s or less here`, held: Number.isFinite(seconds) && seconds <= CHAIN_THRESHOLDS.gateSeconds, detail: `${f(seconds)} s` });

/** The report as lines. Pure. r = { adapter, software, hardwareAsked, hear, size, page, key, err, rerun }. */
export function formatReport(r) {
    const L = [], P = r.page, vs = CHAIN_REGISTERED.variants, ks = CHAIN_REGISTERED.stimuli;
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); cube ${r.size}; ${P.n} cells; hearing ${r.hear ? "on" : "off"}; flights ${ks.map((k) => `${k} ${P.frames[k]}`).join(", ")} frames`);
    if (P.builds) L.push(`  ----  built once: ${Object.entries(P.builds).map(([k, x]) => `${k} ${f(x)} ms`).join(", ")}`);
    for (const v of vs) {
        const lo = P.variants[v].lone, pi = P.variants[v].pipe, k = lo.links;
        L.push(`  ----  ${v.toUpperCase()} LONE, ms median (min, max): gpu ${f(k.gpu.median)} (${f(k.gpu.min)}, ${f(k.gpu.max)}), bridge ${f3(k.bridge.median)} (${f3(k.bridge.min)}, ${f3(k.bridge.max)}), step ${f3(k.step.median)} (${f3(k.step.min)}, ${f(k.step.max)}); the frame ${f(k.whole.median)}, p90 ${f(k.whole.p90)}, max ${f(k.whole.max)} over ${k.whole.n} frames`);
        L.push(`  ----  ${v.toUpperCase()} PIPELINED, ms: step median ${f(pi.steps.median)}, p90 ${f(pi.steps.p90)}, max ${f(pi.steps.max)} over ${pi.steps.n} steps; wall a frame by flight ${pi.wall.map(f).join(", ")}`);
        L.push(`  ----  ${v.toUpperCase()} the Giant Fiber over the series, ms a flight: ${ks.map((q) => `${q} ${f(lo.flights[q].gfMs)}`).join(", ")}`);
        for (const q of ks) {
            const a = lo.flights[q].read, b = r.key && r.key[v] && r.key[v][q];
            L.push(`  ----  ${v} ${q}: chain ${a.spikes} spikes, first frame ${a.firstFrame === null ? "none" : a.firstFrame} (${a.firstTheta === null ? "-" : f(a.firstTheta)} degrees), N_act peak ${a.nActMax} at ${a.nActMaxFrame}; key path ${b ? `${b.spikes} spikes, first frame ${b.firstFrame === null ? "none" : b.firstFrame}, N_act peak ${b.nActMax}` : "not read"}`);
        }
    }
    L.push(`  ----  pooled over both lone passes: gpu median ${f(P.pooled.gpu.median)}, step median ${f3(P.pooled.step.median)} ms`);
    if (r.err) L.push(`  ----  the card's values against the key's (percent of full scale): median ${f3(r.err.median)}, p95 ${f3(r.err.p95)}, max ${f3(r.err.max)}, over ${r.err.n} values`);
    const sm = P.same;
    L.push(`  ----  the pipelined values against the lone: mosaic ${sm.pipeMosaic.bad} of ${sm.pipeMosaic.frames} frames differ, smooth ${sm.pipeSmooth.bad} of ${sm.pipeSmooth.frames}; the two lone passes ${sm.loneSmooth.bad} of ${sm.loneSmooth.frames}; N_act series pipelined against lone ${sm.nActPipe ? "equal" : "DIFFER"}`);
    if (P.live) L.push(`  ----  liveness: cells that differ between a flight's first and last frame: ${ks.map((q) => `${q} ${P.live[q]}`).join(", ")} of ${P.n}`);
    L.push(`  ----  the node's re-run of the page's values: ${r.rerun ? (r.rerun.equal ? "equal" : "DIFFER " + (r.rerun.bad || []).join(", ")) : "not made"}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}

/** The error of the card's values against the key's over every flight's frames, percent of full scale: V.errorStats over the pooled values. values/keyVals: { kind: [array a frame] }. */
export function valuesError(values, keyVals, order = CHAIN_REGISTERED.stimuli) {
    const a = [], b = [];
    for (const k of order) {
        const x = values[k], y = keyVals[k];
        if (!Array.isArray(x) || !Array.isArray(y) || x.length !== y.length) throw new Error(`valuesError: flight ${k} has ${Array.isArray(x) ? x.length : "no"} frames of values against the key's ${Array.isArray(y) ? y.length : "none"}`);
        for (let i = 0; i < x.length; i++) {
            if (x[i].length !== y[i].length) throw new Error(`valuesError: flight ${k} frame ${i} has ${x[i].length} values against the key's ${y[i].length}`);
            for (let j = 0; j < x[i].length; j++) { a.push(x[i][j]); b.push(y[i][j]); }
        }
    }
    return V.errorStats(a, b);
}

/** The registered experiment this module holds: brain/FLY_ENGINE_VIEW_WIP.md section 47, committed at dd375089c before this file existed, and its forecasts. */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 47, registeredAt: "dd375089c", forecasts: Object.freeze(["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8", "C9", "C10", "C11", "C12", "C13", "C14", "C15"]) });
