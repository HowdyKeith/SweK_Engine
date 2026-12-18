// WebGLEngine/brain/flyOneSubmitTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyOneSubmit-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 23 (committed at c795aed01, before this file existed).
//
// THE WHOLE FRAME IN ONE SUBMIT. 22.3: about 0.14 ms a submit; seven leave the frame at 1.75 ms, six of them the six draws. The same frame three ways, pipelined with one frame in flight, six targets and SIX
// SCENES (one a face, flyMovingField.buildMovingFields: a deferred frame of ONE scene would read another face's uniforms, register 23) in all three:
//   (V7) six draws, each its own submit; then one submit holding the six luminance passes and the gather. 7 calls, 7 command buffers.
//   (V2) six draws DEFERRED (gfx/device.js frame({ defer })), submitted together in ONE call; then the luminance passes and the gather in one more. 2 calls, 7 command buffers.
//   (V1) the six deferred draws handed to the gather's submit as `before`: ONE call holding all seven.
// Counted, untimed: the device's submit CALLS and the COMMAND BUFFERS they carry, one frame each way. Correctness: V2's and V1's words against V7's. Pure: no node import. NOTHING IS ASSERTED ON TIME.
"use strict";
import { tailSummary } from "./flyRingTiming.mjs";

/** Register 23's configuration. */
export const ONE_REGISTERED = Object.freeze({ size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2 });
/** The thresholds of register 23. */
export const ONE_THRESHOLDS = Object.freeze({ oneOverSeven: 0.75, twoOverSeven: 0.8, oneMs: 1.3 });
/** The three ways, and the submit calls and command buffers each claims. */
export const WAYS = Object.freeze(["V7", "V2", "V1"]);
export const CLAIMED = Object.freeze({ V7: Object.freeze({ calls: 7, cbs: 7 }), V2: Object.freeze({ calls: 2, cbs: 7 }), V1: Object.freeze({ calls: 1, cbs: 7 }) });

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};

/**
 * The handle, from INJECTED pieces: gpu (the raw GPUDevice: V2 submits the deferred draws on its queue), fields (flyMovingField.buildMovingFields with 6 scenes), batch (flyLumaBatch on `targets`), gather
 * (flyPageGather reading batch.buffer, ring >= 2), flight, targets (six), near, far, background, faceViewProj, counts() ({ calls, cbs } so far, by the device's queue), now().
 */
export function makeOneHandle(env) {
    const { gpu, fields, batch, gather, flight, targets, near, far, background, faceViewProj, counts, now = () => performance.now() } = env;
    if (!flight || !flight.length) throw new Error("makeOneHandle: a flight of at least one frame");
    if (!Array.isArray(targets) || targets.length !== 6) throw new Error("makeOneHandle: six targets, one per face");
    if (!fields || !Array.isArray(fields.scenes) || fields.scenes.length !== 6) throw new Error("makeOneHandle: six scenes, one per face (a deferred frame of one scene would read another face's uniforms)");
    if (!(gather.ring >= 2)) throw new Error("makeOneHandle: the gather's ring is " + gather.ring + " -- one frame in flight needs at least 2");
    if (typeof counts !== "function") throw new Error("makeOneHandle: counts() reads the device's submit calls and command buffers");
    const F = flight.length;
    const draws = (v, defer, one = false) => { for (let f = 0; f < 6; f++) fields.scenes[one ? 0 : f].frame({ viewProj: faceViewProj(v.eye, f, { near, far }), eye: v.eye, clear: background, read: false, target: targets[f], ...(defer ? { defer } : {}) }); };
    const prelude = (enc) => batch.encode(enc);
    const way = {
        async V7(k) { const v = flight[k]; fields.setScene(v.scene); draws(v, null); gather.setPose(v.P); return gather.submit({ prelude }); },
        async V2(k) { const v = flight[k], list = []; fields.setScene(v.scene); draws(v, list); gpu.queue.submit(list); gather.setPose(v.P); return gather.submit({ prelude }); },
        async V1(k) { const v = flight[k], list = []; fields.setScene(v.scene); draws(v, list); gather.setPose(v.P); return gather.submit({ prelude, before: list }); },
        /** THE HAZARD, untimed and never a way of making the frame: V1 with ONE scene for all six faces (its cull uniforms and its pipelines' uniform pool written six times before the one submit). */
        async V1one(k) { const v = flight[k], list = []; fields.setScene(v.scene); draws(v, list, true); gather.setPose(v.P); return gather.submit({ prelude, before: list }); },
    };
    const pick = (w) => { if (!way[w]) throw new Error("makeOneHandle: way " + w + " -- one of " + WAYS.join(", ")); return way[w]; };
    return {
        F, n: gather.n, ring: gather.ring, now,
        submitWay: (w, k) => pick(w)(k),
        async collectOne(ticket) { const raw = await gather.collect(ticket); gather.unpack(raw); return raw; },
        async rawWay(w, k) { return gather.collect(await pick(w)(k)); },
        /** { calls, cbs } one unpipelined frame (k) made way w costs, by the device's counter. */
        async countWay(w, k = 0) { const a = counts(); const t = await pick(w)(k); const b = counts(); await gather.collect(t); return { calls: b.calls - a.calls, cbs: b.cbs - a.cbs }; },
        async flush(ticket) { return ticket ? gather.collect(ticket) : null; },
        /** ADDED AFTER THE SWEEP (F1: six scenes NOT sharing the records buffer left the ball still, and nothing saw it). Frame 0 made way V7 but with the LAST frame's bodies written: its raw words. */
        async rawWithLastBall() { const v = flight[0]; fields.setScene(flight[F - 1].scene); draws(v, null); gather.setPose(v.P); return gather.collect(await gather.submit({ prelude })); },
    };
}

/** Way w pipelined with one frame in flight: submit frame i mod F, then collect the one before; the clock per step; the last collected after the loop, untimed. */
export async function timeWay(h, w, { reps = ONE_REGISTERED.reps, warmup = ONE_REGISTERED.warmup } = {}) {
    checkRun("timeWay", reps, warmup);
    if (!WAYS.includes(w)) throw new Error("timeWay: way " + w + " -- one of " + WAYS.join(", "));
    const each = []; let prev = null;
    try {
        for (let i = 0; i < warmup + reps; i++) {
            const a = h.now(); const t = await h.submitWay(w, i % h.F);
            if (prev) await h.collectOne(prev);
            prev = t; const b = h.now(); if (i >= warmup) each.push(b - a);
        }
    } finally { await h.flush(prev); prev = null; }
    return tailSummary(each);
}

/** The whole measurement: the calls and buffers counted per way, the correctness (V2 and V1 against V7, frame by frame, word for word), then each way timed, in WAYS order. */
export async function runOneSubmit(h, { size = ONE_REGISTERED.size, reps = ONE_REGISTERED.reps, warmup = ONE_REGISTERED.warmup } = {}) {
    checkRun("runOneSubmit", reps, warmup);
    const counted = {}; for (const w of WAYS) counted[w] = await h.countWay(w, 0);
    const words = {}; for (const w of WAYS) { words[w] = []; for (let k = 0; k < h.F; k++) words[w].push(Float32Array.from(await h.rawWay(w, k))); }
    const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
    const correctness = ["V2", "V1"].map((w) => ({ way: w, frames: words[w].map((x, k) => same(x, words.V7[k])) }));
    // the hazard of register 23, made on purpose: one scene for all six deferred faces. Printed and not graded; the gate's small page asserts it differs, which is what makes M1 a test of the six scenes.
    const hazard = []; for (let k = 0; k < h.F; k++) hazard.push(!same(Float32Array.from(await h.rawWay("V1one", k)), words.V7[k]));
    // the ball moves: frame 0 with the last frame's bodies differs from frame 0 (needs a flight of more than one frame whose ball moves; printed, and the gate's small page asserts it)
    const ballMoves = h.F > 1 ? !same(Float32Array.from(await h.rawWithLastBall()), words.V7[0]) : null;
    const timing = []; for (const w of WAYS) timing.push({ way: w, ...(await timeWay(h, w, { reps, warmup })) });
    return { size, ring: h.ring, n: h.n, frames: h.F, reps, warmup, counted, correctness, hazard, ballMoves, timing };
}

// ---- the forecasts of register 23 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 23: M1 and M2 on any device, M3 to M6 on hardware (r.software false). M7 is the gate's. */
export function forecastRows(r) {
    const th = ONE_THRESHOLDS, soft = r.software !== false, rows = [], T = (w) => r.timing.find((x) => x.way === w) || null;
    const C = r.correctness, both = ["V2", "V1"].every((w) => C.some((c) => c.way === w && c.frames.length > 0));
    rows.push({ id: "M1", text: "V2's and V1's words equal V7's for every flight frame, word for word", held: both && C.every((c) => c.frames.every((x) => x === true)), detail: C.map((c) => `${c.way}: ` + c.frames.map((x) => (x ? "same" : "DIFFERS")).join(",")).join("; ") });
    rows.push({ id: "M2", text: "submit calls counted 7, 2, 1, and the command buffers they carry 7, 7, 7", held: WAYS.every((w) => r.counted[w] && r.counted[w].calls === CLAIMED[w].calls && r.counted[w].cbs === CLAIMED[w].cbs), detail: WAYS.map((w) => `${w} ${r.counted[w] ? r.counted[w].calls + " calls, " + r.counted[w].cbs + " buffers" : "not counted"}`).join("; ") });
    const hw = (id, text, need, fn) => { if (soft) return rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }); const miss = need.find((w) => !T(w)); if (miss) return rows.push({ id, text, held: null, detail: "NOT READ: " + miss + " not timed" }); rows.push({ id, text, ...fn() }); };
    hw("M3", `(V1)'s median <= ${th.oneOverSeven} x (V7)'s`, ["V1", "V7"], () => ({ held: T("V1").median <= th.oneOverSeven * T("V7").median, detail: `${f(T("V1").median)} against ${f(T("V7").median)} ms, ratio ${(T("V1").median / T("V7").median).toFixed(3)}` }));
    hw("M4", `(V2)'s median <= ${th.twoOverSeven} x (V7)'s`, ["V2", "V7"], () => ({ held: T("V2").median <= th.twoOverSeven * T("V7").median, detail: `${f(T("V2").median)} against ${f(T("V7").median)} ms, ratio ${(T("V2").median / T("V7").median).toFixed(3)}` }));
    hw("M5", `(V1)'s median <= ${th.oneMs} ms`, ["V1"], () => ({ held: T("V1").median <= th.oneMs, detail: `${f(T("V1").median)} ms` }));
    hw("M6", "(V1)'s 90th percentile <= (V7)'s", ["V1", "V7"], () => ({ held: T("V1").p90 <= T("V7").p90, detail: `${f(T("V1").p90)} against ${f(T("V7").p90)} ms` }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}, ${r.n} axes, the gather's ring ${r.ring} (one frame in flight); six targets, six scenes; a flight of ${r.frames} frames; ${r.warmup} warm-up and ${r.reps} timed frames each way`);
    L.push(`  ----  counted in one unpipelined frame: ` + WAYS.map((w) => `${w} ${r.counted[w].calls} submit calls carrying ${r.counted[w].cbs} command buffers`).join("; "));
    for (const t of r.timing) L.push(`  ----  (${t.way}) ${CLAIMED[t.way].calls} SUBMIT CALL${CLAIMED[t.way].calls > 1 ? "S" : ""} A FRAME: median ${f(t.median)}, 90th percentile ${f(t.p90)} (min ${f(t.min)}, max ${f(t.max)}) ms`);
    for (const c of r.correctness) L.push(`  ----  correctness, ${c.way} against V7: ` + c.frames.map((x, k) => `frame ${k} ${x ? "the same" : "DIFFERS"}`).join("; "));
    if (r.ballMoves !== undefined) L.push(`  ----  the ball moves (frame 0 drawn with the last frame's bodies, against frame 0): ${r.ballMoves === null ? "not checked (one frame)" : r.ballMoves ? "it differs" : "THE SAME: THE SCENES DO NOT READ THE RECORDS"}`);
    if (r.hazard) L.push(`  ----  the hazard, made on purpose (V1 with ONE scene for all six faces, not graded): ` + r.hazard.map((d, k) => `frame ${k} ${d ? "DIFFERS from V7" : "the same as V7"}`).join("; "));
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
