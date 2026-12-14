// WebGLEngine/brain/flyGapTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyGap-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 30 (committed at 6e9850f74, before this file existed).
//
// THE GAP. 28.3: the lone turn frame heard with asks, 0.90 ms. 29.3: the lone full frame (2m's V2) heard with asks, 2.55 ms, unsteady. A ladder of five lone frames between them, each submitted then collected
// alone, each with flyPageGather's `hear` off and on (ten ways, 3 warm-ups and 30 timed each):
//   (T)  the pose; the gather's submit, no prelude.                               one call, one buffer, compute only
//   (TL) (T) with the luminance batch as its prelude.                             one call, one buffer, more compute
//   (D1) frame k's scene; face 0's draw deferred, `before` (TL) in the same call.  one call, two buffers, one render pass
//   (D6) all six faces' draws deferred, `before` (TL) in the same call (2m's V1). one call, seven buffers
//   (V2) the six draws in their own call, then (TL) (2m's V2).                    two calls, seven buffers
// Correctness, untimed: each way's words with hearing on against off, frame by frame. Pure: no node import. NOTHING IS ASSERTED ON TIME.
"use strict";
import { tailSummary } from "./flyRingTiming.mjs";

/** Register 30's configuration. */
export const GAP_REGISTERED = Object.freeze({ size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2 });
/** The thresholds of register 30. */
export const GAP_THRESHOLDS = Object.freeze({ turnOnMs: 1.2, lumaSlackMs: 0.3, drawStepMs: 0.8, callStepMs: 0.5, offFloorMs: 2.5 });
/** The ladder, in order, and what each rung claims: submit calls and command buffers. */
export const RUNGS = Object.freeze(["T", "TL", "D1", "D6", "V2"]);
export const RUNG_CLAIMS = Object.freeze({ T: Object.freeze({ calls: 1, cbs: 1 }), TL: Object.freeze({ calls: 1, cbs: 1 }), D1: Object.freeze({ calls: 1, cbs: 2 }), D6: Object.freeze({ calls: 1, cbs: 7 }), V2: Object.freeze({ calls: 2, cbs: 7 }) });

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));

/**
 * The handle, from INJECTED pieces: gpu (the raw GPUDevice), fields (flyMovingField.buildMovingFields, 6 scenes), batch (flyLumaBatch), gather (flyPageGather on batch.buffer, ring >= 2, with setHear and asks),
 * flight (the moving flight), targets (six), near, far, background, faceViewProj, yieldTask (gfx/hearSooner.channelYield()), counts() ({ calls, cbs } so far), now().
 * Returns { F, hearing(on), submitRung(rung, k) -> ticket, trip(rung, k) -> { ms, asks, raw }, countRung(rung) -> { calls, cbs } }.
 */
export function makeGapHandle(env) {
    const { gpu, fields, batch, gather, flight, targets, near, far, background, faceViewProj, yieldTask, counts, now = () => performance.now() } = env;
    if (!flight || !flight.length) throw new Error("makeGapHandle: a flight of at least one frame");
    if (!Array.isArray(targets) || targets.length !== 6) throw new Error("makeGapHandle: six targets, one per face");
    if (!fields || !Array.isArray(fields.scenes) || fields.scenes.length !== 6) throw new Error("makeGapHandle: six scenes, one per face (2m: a deferred frame of one scene reads another face's uniforms)");
    if (!gather || !(gather.ring >= 2) || typeof gather.setHear !== "function" || typeof gather.asks !== "function") throw new Error("makeGapHandle: a gather with ring >= 2, setHear and asks (flyPageGather, register 29)");
    if (typeof yieldTask !== "function") throw new Error("makeGapHandle: yieldTask (gfx/hearSooner.channelYield())");
    if (typeof counts !== "function") throw new Error("makeGapHandle: counts() reads the device's submit calls and command buffers");
    const F = flight.length, prelude = (enc) => batch.encode(enc), hear = { yieldTask };
    const view = (k) => { if (!Number.isInteger(k) || k < 0 || k >= F) throw new Error("makeGapHandle: frame " + k + " -- 0 to " + (F - 1)); return flight[k]; };
    const draws = (v, list, faces) => { for (let f = 0; f < faces; f++) fields.scenes[f].frame({ viewProj: faceViewProj(v.eye, f, { near, far }), eye: v.eye, clear: background, read: false, target: targets[f], defer: list }); };
    const rung = {
        T: (k) => { const v = view(k); gather.setPose(v.P); return gather.submit(); },
        TL: (k) => { const v = view(k); gather.setPose(v.P); return gather.submit({ prelude }); },
        D1: (k) => { const v = view(k), list = []; fields.setScene(v.scene); draws(v, list, 1); gather.setPose(v.P); return gather.submit({ prelude, before: list }); },
        D6: (k) => { const v = view(k), list = []; fields.setScene(v.scene); draws(v, list, 6); gather.setPose(v.P); return gather.submit({ prelude, before: list }); },
        V2: (k) => { const v = view(k), list = []; fields.setScene(v.scene); draws(v, list, 6); gpu.queue.submit(list); gather.setPose(v.P); return gather.submit({ prelude }); },
    };
    const pick = (r) => { if (!rung[r]) throw new Error("makeGapHandle: rung " + r + " -- one of " + RUNGS.join(", ")); return rung[r]; };
    return {
        F,
        hearing(on) { gather.setHear(on ? hear : null); },
        submitRung: (r, k) => pick(r)(k),
        /** One lone frame of rung r: { ms (before the first call to the words in hand), asks, raw }. */
        async trip(r, k) { const go = pick(r); view(k); const a0 = gather.asks(), a = now(); const t = await go(k); const raw = await gather.collect(t); return { ms: now() - a, asks: gather.asks() - a0, raw }; },
        /** { calls, cbs } one lone frame of rung r costs, by the device's counter. */
        async countRung(r, k = 0) { const go = pick(r); const a = counts(); const t = await go(k); const b = counts(); await gather.collect(t); return { calls: b.calls - a.calls, cbs: b.cbs - a.cbs }; },
    };
}

/**
 * The whole measurement: each rung's calls and buffers counted (hearing off); per rung and flight frame, the words off then on; then for each rung, off then on, warmup untimed and reps timed. Hearing OFF at the end.
 * Returns { reps, warmup, frames, counted: { rung: { calls, cbs } }, same: { rung: [bool] }, per: { "T:off", "T:on", ...: { ms: tailSummary, asks: median } } }.
 */
export async function runGap(h, { reps = GAP_REGISTERED.reps, warmup = GAP_REGISTERED.warmup } = {}) {
    checkRun("runGap", reps, warmup);
    try {
        h.hearing(false); const counted = {}; for (const r of RUNGS) counted[r] = await h.countRung(r, 0);
        const sameW = {};
        for (const r of RUNGS) { sameW[r] = []; for (let k = 0; k < h.F; k++) { h.hearing(false); const off = Float32Array.from((await h.trip(r, k)).raw); h.hearing(true); const on = Float32Array.from((await h.trip(r, k)).raw); sameW[r].push(same(on, off)); } }
        const per = {};
        for (const r of RUNGS) for (const on of [false, true]) {
            h.hearing(on); const t = [];
            for (let i = 0; i < warmup + reps; i++) { const x = await h.trip(r, i % h.F); if (i >= warmup) t.push(x); }
            per[r + (on ? ":on" : ":off")] = { ms: tailSummary(t.map((x) => x.ms)), asks: tailSummary(t.map((x) => x.asks)).median };
        }
        return { reps, warmup, frames: h.F, counted, same: sameW, per };
    } finally { h.hearing(false); }
}

// ---- the forecasts of register 30 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 30: U1 and U2 on any device, U3 to U7 on hardware (r.software false). U8 is the gate's. */
export function forecastRows(r) {
    const th = GAP_THRESHOLDS, soft = r.software !== false, rows = [], m = (k) => (r.per[k] ? r.per[k].ms.median : NaN), A = (k) => (r.per[k] ? r.per[k].asks : NaN);
    const S = r.same || {};
    rows.push({ id: "U1", text: "each way's words with hearing on equal them off, in every flight frame", held: RUNGS.every((g) => Array.isArray(S[g]) && S[g].length > 0 && S[g].every((x) => x === true)), detail: RUNGS.map((g) => `${g} ${S[g] && S[g].every(Boolean) ? "same" : "DIFFERS"}`).join(", ") });
    rows.push({ id: "U2", text: "each way asks at least once a frame (median) with hearing on, never with it off", held: RUNGS.every((g) => A(g + ":on") >= 1 && A(g + ":off") === 0), detail: RUNGS.map((g) => `${g} ${f(A(g + ":off"))}/${f(A(g + ":on"))}`).join(", ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    hw("U3", `(T) on <= ${th.turnOnMs} ms`, () => ({ held: m("T:on") <= th.turnOnMs, detail: `${f(m("T:on"))} ms` }));
    hw("U4", `(TL) on <= (T) on + ${th.lumaSlackMs} ms`, () => ({ held: m("TL:on") <= m("T:on") + th.lumaSlackMs, detail: `${f(m("TL:on"))} against ${f(m("T:on"))} ms` }));
    hw("U5", `(D1) on >= (TL) on + ${th.drawStepMs} ms`, () => ({ held: m("D1:on") >= m("TL:on") + th.drawStepMs, detail: `${f(m("D1:on"))} against ${f(m("TL:on"))} ms` }));
    hw("U6", `(V2) on >= (D6) on + ${th.callStepMs} ms`, () => ({ held: m("V2:on") >= m("D6:on") + th.callStepMs, detail: `${f(m("V2:on"))} against ${f(m("D6:on"))} ms` }));
    hw("U7", `every way's median with hearing OFF >= ${th.offFloorMs} ms`, () => ({ held: RUNGS.every((g) => m(g + ":off") >= th.offFloorMs), detail: RUNGS.map((g) => `${g} ${f(m(g + ":off"))}`).join(", ") }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], s = (x) => `${f(x.median)} (p90 ${f(x.p90)}, ${f(x.min)} to ${f(x.max)})`;
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; a ladder of lone frames, each with hearing off and on; ${r.warmup} warm-up and ${r.reps} timed each`);
    for (const g of RUNGS) L.push(`  ----  (${g}) ${r.counted[g].calls} call(s), ${r.counted[g].cbs} command buffer(s): off ${s(r.per[g + ":off"].ms)} ms; ON ${s(r.per[g + ":on"].ms)} ms; asks a frame on ${f(r.per[g + ":on"].asks)}`);
    L.push(`  ----  hearing on against off, word for word: ${RUNGS.map((g) => `${g} ${r.same[g].every(Boolean) ? "the same in all " + r.same[g].length : "DIFFERS in " + r.same[g].filter((x) => !x).length}`).join("; ")}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
