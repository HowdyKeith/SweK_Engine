// WebGLEngine/brain/flySubmitTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySubmit-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 22 (committed at 3eb927f3d, before this file existed).
//
// FEWER SUBMITS A FRAME. 21.3: the pipelined frame is a 2.5 ms RATE however many frames are in flight. This makes the same frame three ways, each pipelined with one frame in flight:
//   (V13) six times draw a face into the one target and run its luminance pass (its own submit), then the gather: 13 submits.
//   (V8)  six draws, face f into target f; the six luminance passes in ONE submit (flyLumaBatch.run); the gather: 8.
//   (V7)  six draws into the six targets; ONE submit holding the six luminance passes and the gather (flyPageGather.submit({ prelude })): 7.
// The same passes in all three; only the submits differ. Plus, untimed: one unpipelined frame of each way with the device's submits COUNTED, and the flight made each way, V8's and V7's words against V13's.
// Pure: no node import. NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
"use strict";
import { tailSummary } from "./flyRingTiming.mjs";

/** Register 22's configuration. */
export const SUBMIT_REGISTERED = Object.freeze({ size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2 });
/** The thresholds of register 22. */
export const SUBMIT_THRESHOLDS = Object.freeze({ sevenOverThirteen: 0.75, eightOverThirteen: 0.85, sevenMs: 2.0 });
/** The three ways, and the submits each claims. */
export const WAYS = Object.freeze(["V13", "V8", "V7"]);
export const CLAIMED_SUBMITS = Object.freeze({ V13: 13, V8: 8, V7: 7 });

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};

/**
 * The handle, from INJECTED pieces: field (flyMovingField), pass (flyLumaPass on `target`), batch (flyLumaBatch on `targets`, writing pass.buffer), gather (flyPageGather reading pass.buffer, ring >= 2), flight,
 * target, targets (six), near, far, background, faceViewProj, submits() (the device's submit count so far), now(). Refuses a batch that does not write the pass's buffer (one gather must read both ways).
 */
export function makeSubmitHandle(env) {
    const { field, pass, batch, gather, flight, target, targets, near, far, background, faceViewProj, submits, now = () => performance.now() } = env;
    if (!flight || !flight.length) throw new Error("makeSubmitHandle: a flight of at least one frame");
    if (!Array.isArray(targets) || targets.length !== 6) throw new Error("makeSubmitHandle: six targets, one per face");
    if (!batch || batch.buffer !== pass.buffer) throw new Error("makeSubmitHandle: the batch must write the single-target pass's buffer (one gather reads both ways)");
    if (!(gather.ring >= 2)) throw new Error("makeSubmitHandle: the gather's ring is " + gather.ring + " -- one frame in flight needs at least 2");
    if (typeof submits !== "function") throw new Error("makeSubmitHandle: submits() counts the device's submits");
    const F = flight.length;
    const draw = (eye, f, tgt) => field.scene.frame({ viewProj: faceViewProj(eye, f, { near, far }), eye, clear: background, read: false, target: tgt });
    const way = {
        async V13(k) { const v = flight[k]; field.setScene(v.scene); for (let f = 0; f < 6; f++) { draw(v.eye, f, target); pass.run(f); } gather.setPose(v.P); return gather.submit(); },
        async V8(k) { const v = flight[k]; field.setScene(v.scene); for (let f = 0; f < 6; f++) draw(v.eye, f, targets[f]); batch.run(); gather.setPose(v.P); return gather.submit(); },
        async V7(k) { const v = flight[k]; field.setScene(v.scene); for (let f = 0; f < 6; f++) draw(v.eye, f, targets[f]); gather.setPose(v.P); return gather.submit({ prelude: (enc) => batch.encode(enc) }); },
    };
    const pick = (w) => { if (!way[w]) throw new Error("makeSubmitHandle: way " + w + " -- one of " + WAYS.join(", ")); return way[w]; };
    return {
        F, n: gather.n, ring: gather.ring, now,
        /** Submit frame k made way w; the ticket. */
        submitWay: (w, k) => pick(w)(k),
        /** Collect a ticket and unpack it; its raw words. */
        async collectOne(ticket) { const raw = await gather.collect(ticket); gather.unpack(raw); return raw; },
        /** Frame k made way w, unpipelined: its raw words. */
        async rawWay(w, k) { return gather.collect(await pick(w)(k)); },
        /** How many submits one unpipelined frame (k) made way w costs, by the device's counter. */
        async countWay(w, k = 0) { const a = submits(); const t = await pick(w)(k); const b = submits(); await gather.collect(t); return b - a; },
        async flush(ticket) { return ticket ? gather.collect(ticket) : null; },
    };
}

/** Way w pipelined with one frame in flight: submit frame i mod F, then collect the one before; the clock per step; the last collected after the loop, untimed. */
export async function timeWay(h, w, { reps = SUBMIT_REGISTERED.reps, warmup = SUBMIT_REGISTERED.warmup } = {}) {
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

/** The whole measurement: the submits counted per way, the correctness (V8 and V7 against V13, frame by frame, word for word), then each way timed, in WAYS order. */
export async function runSubmit(h, { size = SUBMIT_REGISTERED.size, reps = SUBMIT_REGISTERED.reps, warmup = SUBMIT_REGISTERED.warmup } = {}) {
    checkRun("runSubmit", reps, warmup);
    const counted = {}; for (const w of WAYS) counted[w] = await h.countWay(w, 0);
    const words = {}; for (const w of WAYS) { words[w] = []; for (let k = 0; k < h.F; k++) words[w].push(Float32Array.from(await h.rawWay(w, k))); }
    const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
    const correctness = ["V8", "V7"].map((w) => ({ way: w, frames: words[w].map((x, k) => same(x, words.V13[k])) }));
    const timing = []; for (const w of WAYS) timing.push({ way: w, ...(await timeWay(h, w, { reps, warmup })) });
    return { size, ring: h.ring, n: h.n, frames: h.F, reps, warmup, counted, correctness, timing };
}

// ---- the forecasts of register 22 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 22: L1 and L2 on any device, L3 to L6 on hardware (r.software false). L7 is the gate's. */
export function forecastRows(r) {
    const th = SUBMIT_THRESHOLDS, soft = r.software !== false, rows = [], T = (w) => r.timing.find((x) => x.way === w) || null;
    const C = r.correctness, both = ["V8", "V7"].every((w) => C.some((c) => c.way === w && c.frames.length > 0));
    rows.push({ id: "L1", text: "V8's and V7's words equal V13's for every flight frame, word for word", held: both && C.every((c) => c.frames.every((x) => x === true)), detail: C.map((c) => `${c.way}: ` + c.frames.map((x) => (x ? "same" : "DIFFERS")).join(",")).join("; ") });
    rows.push({ id: "L2", text: "the counted submits of one frame are 13, 8 and 7", held: WAYS.every((w) => r.counted[w] === CLAIMED_SUBMITS[w]), detail: WAYS.map((w) => `${w} ${r.counted[w]}`).join(", ") });
    const hw = (id, text, need, fn) => { if (soft) return rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }); const miss = need.find((w) => !T(w)); if (miss) return rows.push({ id, text, held: null, detail: "NOT READ: " + miss + " not timed" }); rows.push({ id, text, ...fn() }); };
    hw("L3", `(V7)'s median <= ${th.sevenOverThirteen} x (V13)'s`, ["V7", "V13"], () => ({ held: T("V7").median <= th.sevenOverThirteen * T("V13").median, detail: `${f(T("V7").median)} against ${f(T("V13").median)} ms, ratio ${(T("V7").median / T("V13").median).toFixed(3)}` }));
    hw("L4", `(V8)'s median <= ${th.eightOverThirteen} x (V13)'s`, ["V8", "V13"], () => ({ held: T("V8").median <= th.eightOverThirteen * T("V13").median, detail: `${f(T("V8").median)} against ${f(T("V13").median)} ms, ratio ${(T("V8").median / T("V13").median).toFixed(3)}` }));
    hw("L5", `(V7)'s median <= ${th.sevenMs} ms`, ["V7"], () => ({ held: T("V7").median <= th.sevenMs, detail: `${f(T("V7").median)} ms` }));
    hw("L6", "(V7)'s 90th percentile <= (V13)'s", ["V7", "V13"], () => ({ held: T("V7").p90 <= T("V13").p90, detail: `${f(T("V7").p90)} against ${f(T("V13").p90)} ms` }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}, ${r.n} axes, the gather's ring ${r.ring} (one frame in flight); a flight of ${r.frames} frames; ${r.warmup} warm-up and ${r.reps} timed frames each way`);
    L.push(`  ----  submits counted in one unpipelined frame: ` + WAYS.map((w) => `${w} ${r.counted[w]}`).join(", "));
    for (const t of r.timing) L.push(`  ----  (${t.way}) ${CLAIMED_SUBMITS[t.way]} SUBMITS A FRAME: median ${f(t.median)}, 90th percentile ${f(t.p90)} (min ${f(t.min)}, max ${f(t.max)}) ms`);
    for (const c of r.correctness) L.push(`  ----  correctness, ${c.way} against V13: ` + c.frames.map((x, k) => `frame ${k} ${x ? "the same" : "DIFFERS"}`).join("; "));
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
