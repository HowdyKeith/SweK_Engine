// WebGLEngine/brain/flyHearTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyHear-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 28 (committed at 1f881b8d4, before this file existed).
//
// HEARING SOONER. 27.3: a lone trip's latency is about max(3 ms, card + up to 3 ms). The lone turn frame (pose; panorama, gather and copy in one command buffer; its map started), waited for six ways:
//   (A) the map awaited.  (Y) yield until it resolves, sending nothing.  (E) each turn of the loop an empty submit.  (D) each turn onSubmittedWorkDone() (not awaited).
//   (W) each turn a 4-byte writeBuffer into a scratch buffer.  (P) each turn an empty compute pass submitted.  Every loop yields with the INJECTED yieldTask (a page passes a MessageChannel yield: no 4 ms clamp).
// The page's clock is read just before the frame's submit and when its map resolves; the pokes sent per trip are counted. Correctness, untimed: each way's words against (A)'s. Pure: no node import.
// NOTHING IS ASSERTED ON TIME.
"use strict";
import { tailSummary } from "./flyRingTiming.mjs";

/** Register 28's configuration. */
export const HEAR_REGISTERED = Object.freeze({ size: 256, reps: 40, warmup: 3, frames: 6, yawDeg: 90, ring: 2 });
/** The thresholds of register 28. */
export const HEAR_THRESHOLDS = Object.freeze({ yieldSameMs: 0.5, fasterOverA: 0.6, fastestMs: 1.5 });
/** The ways, in the order they are timed; the pokers are every way but A and Y. */
export const HEAR_WAYS = Object.freeze(["A", "Y", "E", "D", "W", "P"]);
export const POKERS = Object.freeze(["E", "D", "W", "P"]);
/** The most pokes one trip may send before it is refused by name (a map that never resolves would loop forever). */
export const POKE_CAP = 100000;

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));

/**
 * The handle, from INJECTED pieces: gpu (the raw GPUDevice), gather (flyPageGather with encodeParts), turn (flyTurnTiming's handle: its capture), flight (the turning flight: the poses), yieldTask (a function
 * returning a promise that resolves on a later turn of the event loop), now(), U, M. Returns { F, capture(), trip(w, k) -> { ms, pokes }, words(w, k), destroy() }.
 */
export function makeHearHandle(env) {
    const { gpu, gather, turn, flight, yieldTask, now = () => performance.now(), U = globalThis.GPUBufferUsage, M = globalThis.GPUMapMode } = env;
    if (!gpu || !gpu.queue || typeof gpu.queue.onSubmittedWorkDone !== "function" || typeof gpu.queue.writeBuffer !== "function") throw new Error("makeHearHandle: gpu needs a queue with onSubmittedWorkDone and writeBuffer");
    if (!gather || typeof gather.encodeParts !== "function") throw new Error("makeHearHandle: gather needs encodeParts (flyPageGather, register 26)");
    if (!turn || typeof turn.capture !== "function") throw new Error("makeHearHandle: turn is flyTurnTiming's handle (its capture)");
    if (!flight || !flight.length) throw new Error("makeHearHandle: a flight of at least one frame");
    if (typeof yieldTask !== "function") throw new Error("makeHearHandle: yieldTask -- a function that yields to the event loop (a page passes a MessageChannel yield)");
    const F = flight.length, four = new Uint32Array([0]);
    let stage = null, scratch = null;
    const staging = () => stage || (stage = gpu.createBuffer({ size: 4 * gather.outWords, usage: U.COPY_DST | U.MAP_READ }));
    const scratchBuf = () => scratch || (scratch = gpu.createBuffer({ size: 16, usage: U.COPY_DST }));
    const pose = (k) => { if (!Number.isInteger(k) || k < 0 || k >= F) throw new Error("makeHearHandle: frame " + k + " -- 0 to " + (F - 1)); return flight[k].P; };
    const poke = {
        E: () => gpu.queue.submit([]),
        D: () => { gpu.queue.onSubmittedWorkDone().catch(() => {}); },
        W: () => { four[0]++; gpu.queue.writeBuffer(scratchBuf(), 0, four); },
        P: () => { const e = gpu.createCommandEncoder(); e.beginComputePass().end(); gpu.queue.submit([e.finish()]); },
    };
    /** The frame submitted; returns { a (the clock just before the submit), mapped (the map's promise) }. */
    const submitFrame = (k) => {
        const P = pose(k), e = gpu.createCommandEncoder(); gather.setPose(P); gather.encodeParts(e, { copyTo: staging() });
        const cb = e.finish(), a = now(); gpu.queue.submit([cb]);
        return { a, mapped: staging().mapAsync(M.READ) };
    };
    const wait = async (w, mapped) => {
        if (w === "A") { await mapped; return 0; }
        let done = false, pokes = 0, turns = 0;
        mapped.then(() => { done = true; }, () => { done = true; });
        const p = w === "Y" ? null : poke[w];
        while (!done) {
            if (p) { p(); pokes++; }
            await yieldTask();
            if (++turns > POKE_CAP) throw new Error("makeHearHandle: way " + w + " waited " + POKE_CAP + " turns and the map never resolved");
        }
        await mapped;
        return pokes;
    };
    const check = (w) => { if (!HEAR_WAYS.includes(w)) throw new Error("makeHearHandle: way " + w + " -- one of " + HEAR_WAYS.join(", ")); };
    return {
        F,
        capture: () => turn.capture(0),
        /** One lone trip of frame k waited for way w: { ms, pokes }. */
        async trip(w, k) { check(w); const { a, mapped } = submitFrame(k); const pokes = await wait(w, mapped); const ms = now() - a; staging().unmap(); return { ms, pokes }; },
        /** Frame k's words waited for way w (the output reset to the sentinel first). */
        async words(w, k) { check(w); gather.resetOut(); const { mapped } = submitFrame(k); await wait(w, mapped); const st = staging(), out = new Float32Array(st.getMappedRange().slice(0)); st.unmap(); return out; },
        destroy() { for (const b of [stage, scratch]) { try { if (b) b.destroy(); } catch (e) { /* gone */ } } stage = scratch = null; },
    };
}

/**
 * The whole measurement: the cube captured; every way's words against (A)'s per flight frame; then each way in HEAR_WAYS order, warmup untimed and reps timed, frame i mod F.
 * Returns { reps, warmup, frames, sameWords: { way: [bool per frame] }, per: { way: { ms: tailSummary, pokes: tailSummary } } }.
 */
export async function runHear(h, { reps = HEAR_REGISTERED.reps, warmup = HEAR_REGISTERED.warmup } = {}) {
    checkRun("runHear", reps, warmup);
    await h.capture();
    const base = []; for (let k = 0; k < h.F; k++) base.push(Float32Array.from(await h.words("A", k)));
    const sameWords = {}; for (const w of HEAR_WAYS.slice(1)) { sameWords[w] = []; for (let k = 0; k < h.F; k++) sameWords[w].push(same(Float32Array.from(await h.words(w, k)), base[k])); }
    const per = {};
    for (const w of HEAR_WAYS) { const t = []; for (let i = 0; i < warmup + reps; i++) { const x = await h.trip(w, i % h.F); if (i >= warmup) t.push(x); } per[w] = { ms: tailSummary(t.map((x) => x.ms)), pokes: tailSummary(t.map((x) => x.pokes)) }; }
    return { reps, warmup, frames: h.F, sameWords, per };
}

// ---- the forecasts of register 28 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The fastest poking way by median (the first in POKERS order on a tie), or null. Pure. */
export function fastestPoker(r) { let best = null; for (const w of POKERS) if (r.per[w] && (best === null || r.per[w].ms.median < r.per[best].ms.median)) best = w; return best; }

/** The rows of register 28: S1 on any device, S2 to S6 on hardware (r.software false). S7 is the gate's. */
export function forecastRows(r) {
    const th = HEAR_THRESHOLDS, soft = r.software !== false, rows = [], m = (w) => (r.per[w] ? r.per[w].ms.median : NaN), W = Object.entries(r.sameWords || {});
    const poked = POKERS.every((w) => r.per[w] && r.per[w].pokes.median >= 1);
    rows.push({ id: "S1", text: "every way's words equal (A)'s in every flight frame; every poking way sends at least one poke a trip (median)", held: W.length === HEAR_WAYS.length - 1 && W.every(([, v]) => v.length > 0 && v.every((x) => x === true)) && poked, detail: W.map(([k, v]) => `${k} ${v.every(Boolean) ? "same" : "DIFFERS"}`).join(", ") + `; pokes a trip (medians) ${POKERS.map((w) => `${w} ${r.per[w] ? f(r.per[w].pokes.median) : "?"}`).join(", ")}` });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const best = fastestPoker(r);
    hw("S2", `(Y)'s median within ${th.yieldSameMs} ms of (A)'s`, () => ({ held: Math.abs(m("Y") - m("A")) <= th.yieldSameMs, detail: `${f(m("Y"))} against ${f(m("A"))} ms` }));
    hw("S3", `the fastest of (E), (D), (W), (P) has a median <= ${th.fasterOverA} x (A)'s`, () => ({ held: best !== null && m(best) <= th.fasterOverA * m("A"), detail: `${best} ${f(m(best))} against A ${f(m("A"))} ms` }));
    hw("S4", `(D)'s median <= ${th.fasterOverA} x (A)'s`, () => ({ held: m("D") <= th.fasterOverA * m("A"), detail: `${f(m("D"))} against ${f(m("A"))} ms` }));
    hw("S5", `(P)'s median <= ${th.fasterOverA} x (A)'s`, () => ({ held: m("P") <= th.fasterOverA * m("A"), detail: `${f(m("P"))} against ${f(m("A"))} ms` }));
    hw("S6", `the fastest way's median <= ${th.fastestMs} ms`, () => { const all = HEAR_WAYS.filter((w) => r.per[w]), fw = all.reduce((b, w) => (b === null || m(w) < m(b) ? w : b), null); return { held: fw !== null && m(fw) <= th.fastestMs, detail: `${fw} ${f(m(fw))} ms` }; });
    return rows;
}

const NAMES = Object.freeze({ A: "(A) AWAIT THE MAP", Y: "(Y) YIELD, SEND NOTHING", E: "(E) POKE: AN EMPTY SUBMIT", D: "(D) POKE: onSubmittedWorkDone()", W: "(W) POKE: A 4-BYTE WRITE", P: "(P) POKE: AN EMPTY PASS" });

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], s = (x) => `median ${f(x.median)}, 90th percentile ${f(x.p90)} (min ${f(x.min)}, max ${f(x.max)})`;
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; the lone turn frame, each trip alone, waited for six ways; ${r.warmup} warm-up and ${r.reps} timed each`);
    for (const w of HEAR_WAYS) L.push(`  ----  ${NAMES[w]}: ${s(r.per[w].ms)} ms${POKERS.includes(w) ? `; pokes a trip: median ${f(r.per[w].pokes.median)} (max ${f(r.per[w].pokes.max)})` : ""}`);
    L.push(`  ----  each way against (A), word for word: ${Object.entries(r.sameWords).map(([k, v]) => `${k} ${v.every(Boolean) ? "the same in all " + v.length : "DIFFERS in " + v.filter((x) => !x).length}`).join("; ")}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
