// WebGLEngine/brain/flyRingTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRing-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 21 (committed at e57edfa71, before this file existed).
//
// HOW MANY FRAMES IN FLIGHT. 20.3: one frame in flight took the frame from 5.80 to 2.50 ms, its steps from 0.80 to 5.50. This times (Pd), d = 1, 2, 3 frames in flight: each step submits flight frame i mod F, then,
// once d tickets are waiting, collects the OLDEST; the clock per step; what is left is collected after the loop, untimed. And, for each d, the correctness: frame k collected at step k + d, against its own and the
// next frame's unpipelined words. The handle is flyPipelineTiming.makePipeHandle's (submitOnly, collectOne, rawFrame, flush), on a gather with a ring of at least d + 1.
// Pure: no node import. NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
"use strict";

/** Register 21's configuration. */
export const RING_REGISTERED = Object.freeze({ size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 4, depths: Object.freeze([1, 2, 3]) });
/** The thresholds of register 21. */
export const RING_THRESHOLDS = Object.freeze({ twoOverOne: 0.8, tailTwoOverOne: 0.6, threeOverTwo: 0.85, twoMs: 2.0 });

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const checkDepth = (name, h, d) => {
    if (!Number.isInteger(d) || d < 1) throw new Error(name + ": depth " + d + " -- a whole number, at least 1");
    if (!(h.ring >= d + 1)) throw new Error(name + ": depth " + d + " needs a ring of at least " + (d + 1) + " (the gather's is " + h.ring + ")");
};

/** { n, median, p90, min, max }: the 90th percentile is the ceil(0.9 n)-th smallest (the 27th of 30). Refuses no times. */
export function tailSummary(ms) {
    if (!Array.isArray(ms) || ms.length === 0) throw new Error("tailSummary: no times");
    const s = Float64Array.from(ms).sort(), n = s.length, mid = n >> 1;
    return { n, median: n % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2, p90: s[Math.ceil(0.9 * n) - 1], min: s[0], max: s[n - 1] };
}

/** (Pd): d frames in flight. */
export async function timeDepth(h, d, { reps = RING_REGISTERED.reps, warmup = RING_REGISTERED.warmup } = {}) {
    checkRun("timeDepth", reps, warmup); checkDepth("timeDepth", h, d);
    const each = [], queue = [];
    try {
        for (let i = 0; i < warmup + reps; i++) {
            const a = h.now(); queue.push(await h.submitOnly(i % h.F));
            if (queue.length > d) await h.collectOne(queue.shift());
            const b = h.now(); if (i >= warmup) each.push(b - a);
        }
    } finally { while (queue.length) await h.flush(queue.shift()); }
    return tailSummary(each);
}

/** Correctness at depth d: { d, frames: [{ k, collectedAt, sameAsOwn, sameAsNext }] }, against the unpipelined words `un` (one Float32Array a frame). */
export async function depthCorrectness(h, d, un) {
    checkDepth("depthCorrectness", h, d);
    const got = new Array(h.F).fill(null), at = new Array(h.F).fill(-1), queue = [];
    const same = (a, b) => !!a && !!b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
    for (let k = 0; k < h.F; k++) {
        queue.push({ k, t: await h.submitOnly(k) });
        if (queue.length > d) { const o = queue.shift(); got[o.k] = Float32Array.from(await h.collectOne(o.t)); at[o.k] = k; }
    }
    let step = h.F;
    while (queue.length) { const o = queue.shift(); got[o.k] = Float32Array.from(await h.flush(o.t)); at[o.k] = step++; }
    return { d, frames: got.map((g, k) => ({ k, collectedAt: at[k], sameAsOwn: same(g, un[k]), sameAsNext: k + 1 < h.F ? same(g, un[k + 1]) : null })) };
}

/** The whole measurement: correctness for every depth (untimed, against one unpipelined run), then (Pd) for every depth, in order. */
export async function runRing(h, { size = RING_REGISTERED.size, reps = RING_REGISTERED.reps, warmup = RING_REGISTERED.warmup, depths = RING_REGISTERED.depths } = {}) {
    checkRun("runRing", reps, warmup);
    for (const d of depths) checkDepth("runRing", h, d);
    const un = []; for (let k = 0; k < h.F; k++) un.push(Float32Array.from(await h.rawFrame(k)));
    const correctness = []; for (const d of depths) correctness.push(await depthCorrectness(h, d, un));
    const timing = []; for (const d of depths) timing.push({ d, ...(await timeDepth(h, d, { reps, warmup })) });
    return { size, ring: h.ring, n: h.n, frames: h.F, reps, warmup, depths: [...depths], correctness, timing };
}

// ---- the forecasts of register 21 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 21: K1 and K2 on any device, K3 to K6 on hardware (r.software false). K7 is the gate's. A depth not run makes its rows NOT READ. */
export function forecastRows(r) {
    const th = RING_THRESHOLDS, soft = r.software !== false, rows = [], C = r.correctness, T = (d) => r.timing.find((x) => x.d === d) || null;
    const all3 = [1, 2, 3].every((d) => C.some((c) => c.d === d));
    rows.push({ id: "K1", text: "for d = 1, 2, 3, every frame's collected words equal its own unpipelined words", held: all3 && C.every((c) => c.frames.every((x) => x.sameAsOwn === true)), detail: C.map((c) => `d ${c.d}: ` + c.frames.map((x) => (x.sameAsOwn ? "same" : "DIFFERS")).join(",")).join("; ") });
    rows.push({ id: "K2", text: "for d = 1, 2, 3, frame k is collected at step k + d exactly, and its words are not frame k+1's", held: all3 && C.every((c) => c.frames.length > 1 && c.frames.every((x) => x.collectedAt === x.k + c.d && x.sameAsOwn === true && x.sameAsNext !== true)),
        detail: C.map((c) => `d ${c.d}: ` + c.frames.map((x) => `${x.k}->${x.collectedAt}`).join(" ")).join("; ") });
    const hw = (id, text, need, fn) => { if (soft) return rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }); const miss = need.find((x) => !T(x)); if (miss) return rows.push({ id, text, held: null, detail: "NOT READ: depth " + miss + " not run" }); rows.push({ id, text, ...fn() }); };
    hw("K3", `(P2)'s median <= ${th.twoOverOne} x (P1)'s`, [1, 2], () => ({ held: T(2).median <= th.twoOverOne * T(1).median, detail: `${f(T(2).median)} against ${f(T(1).median)} ms, ratio ${(T(2).median / T(1).median).toFixed(3)}` }));
    hw("K4", `(P2)'s 90th percentile <= ${th.tailTwoOverOne} x (P1)'s`, [1, 2], () => ({ held: T(2).p90 <= th.tailTwoOverOne * T(1).p90, detail: `${f(T(2).p90)} against ${f(T(1).p90)} ms, ratio ${(T(2).p90 / T(1).p90).toFixed(3)}` }));
    hw("K5", `(P3)'s median <= ${th.threeOverTwo} x (P2)'s`, [2, 3], () => ({ held: T(3).median <= th.threeOverTwo * T(2).median, detail: `${f(T(3).median)} against ${f(T(2).median)} ms, ratio ${(T(3).median / T(2).median).toFixed(3)}` }));
    hw("K6", `(P2)'s median <= ${th.twoMs} ms`, [2], () => ({ held: T(2).median <= th.twoMs, detail: `${f(T(2).median)} ms` }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}, ${r.n} axes, the gather's ring ${r.ring}; a flight of ${r.frames} frames; ${r.warmup} warm-up and ${r.reps} timed frames each depth`);
    for (const t of r.timing) L.push(`  ----  (P${t.d}) ${t.d} FRAME${t.d > 1 ? "S" : ""} IN FLIGHT: median ${f(t.median)}, 90th percentile ${f(t.p90)} (min ${f(t.min)}, max ${f(t.max)}) ms`);
    for (const c of r.correctness) L.push(`  ----  correctness, ${c.d} in flight: ` + c.frames.map((x) => `frame ${x.k} at step ${x.collectedAt}${x.sameAsOwn ? "" : " NOT ITS OWN"}${x.sameAsNext ? " THE NEXT FRAME'S" : ""}`).join("; "));
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
