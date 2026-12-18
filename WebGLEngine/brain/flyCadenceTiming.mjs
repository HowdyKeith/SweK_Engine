// WebGLEngine/brain/flyCadenceTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyCadence-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 27 (committed at 056b2acca, before this file existed).
//
// THE CADENCE. 26.3: every lone trip that gives the card work costs about 3 ms, and the card starts at once. Graded card work -- n gather passes in ONE command buffer, n = 0 (one EMPTY compute pass), 1, 2, 4, 8,
// 16, every pass stamped (flyPassClock) -- each trip alone: the page's clock read just before the submit and when the done signal resolves (latency); card = the last pass's end minus the first pass's begin;
// after = latency - card, rep by rep. Correctness, untimed: n gathers' words equal one gather's; every timed rep's stamps in order and as many as its passes. Pure: no node import. NOTHING IS ASSERTED ON TIME.
"use strict";
import { tailSummary } from "./flyRingTiming.mjs";

/** Register 27's configuration. */
export const CADENCE_REGISTERED = Object.freeze({ size: 256, reps: 60, warmup: 3, frames: 6, yawDeg: 90, ring: 2, ns: Object.freeze([0, 1, 2, 4, 8, 16]) });
/** The thresholds of register 27. */
export const CADENCE_THRESHOLDS = Object.freeze({ cardGrowth: 8, flatMs: 0.5, emptyMs: 2.0, afterLoMs: 0, afterHiMs: 3.5, fastMs: 1.5, fastLo: 0.05, fastHi: 0.4 });

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const checkN = (n) => { if (!Number.isInteger(n) || n < 0 || n > 64) throw new Error("flyCadence: n " + n + " -- a whole number of gather passes from 0 to 64"); };
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));

/**
 * The handle, from INJECTED pieces: gpu (the raw GPUDevice), gather (flyPageGather with encodeParts), clock (flyPassClock with readStamps), turn (flyTurnTiming's handle: its capture), now(), U, M.
 * Returns { prepare(), trip(n) -> { latency, card, ordered }, words(n), destroy() }.
 */
export function makeCadenceHandle(env) {
    const { gpu, gather, clock, turn, now = () => performance.now(), U = globalThis.GPUBufferUsage, M = globalThis.GPUMapMode } = env;
    if (!gpu || !gpu.queue || typeof gpu.queue.onSubmittedWorkDone !== "function") throw new Error("makeCadenceHandle: gpu needs a queue with onSubmittedWorkDone");
    if (!gather || typeof gather.encodeParts !== "function") throw new Error("makeCadenceHandle: gather needs encodeParts (flyPageGather, register 26)");
    if (!clock || !clock.supported || typeof clock.readStamps !== "function") throw new Error("makeCadenceHandle: the clock needs timestamp-query and readStamps");
    if (!turn || typeof turn.capture !== "function") throw new Error("makeCadenceHandle: turn is flyTurnTiming's handle (its capture)");
    let stage = null;
    const staging = () => stage || (stage = gpu.createBuffer({ size: 4 * gather.outWords, usage: U.COPY_DST | U.MAP_READ }));
    const encodeWork = (e, n) => { if (n === 0) e.beginComputePass().end(); else for (let i = 0; i < n; i++) gather.encodeParts(e, { pano: false }); };
    return {
        /** The cube captured and the panorama made once (untimed): what every gather pass then reads. */
        async prepare() { await turn.capture(0); const e = clock.device.createCommandEncoder(); gather.encodeParts(e, { gather: false }); gpu.queue.submit([e.finish()]); await gpu.queue.onSubmittedWorkDone(); },
        /** One lone trip of n gather passes (n = 0: one empty pass): { latency, card, ordered } (ms). */
        async trip(n) {
            checkN(n);
            const passes = Math.max(n, 1);
            clock.labels(n === 0 ? ["empty"] : ["gather"]); clock.on();
            let e;
            try { e = clock.device.createCommandEncoder(); encodeWork(e, n); } finally { clock.off(); }
            const cb = e.finish(), a = now();
            gpu.queue.submit([cb]); await gpu.queue.onSubmittedWorkDone();
            const latency = now() - a, s = await clock.readStamps();
            const ordered = s.length === passes && s.every((x, i) => Number.isFinite(x.begin) && Number.isFinite(x.end) && x.end >= x.begin && (i === 0 || x.begin >= s[i - 1].end));
            const card = s.length ? s[s.length - 1].end - s[0].begin : NaN;
            return { latency, card, ordered };
        },
        /** The output's words after n gather passes (n >= 1), the output reset to the sentinel first. */
        async words(n) {
            checkN(n); if (n < 1) throw new Error("flyCadence: words of n " + n + " -- at least one gather pass writes the output");
            gather.resetOut(); const e = clock.device.createCommandEncoder(); encodeWork(e, n); gather.encodeParts(e, { pano: false, gather: false, copyTo: staging() }); gpu.queue.submit([e.finish()]);
            const st = staging(); await st.mapAsync(M.READ); const w = new Float32Array(st.getMappedRange().slice(0)); st.unmap(); return w;
        },
        destroy() { try { if (stage) stage.destroy(); } catch (e) { /* gone */ } stage = null; },
    };
}

/**
 * The whole measurement: prepare; the words of every n >= 1 against n = 1's; then per n (in `ns` order) warmup untimed and reps timed trips, alone.
 * Returns { reps, warmup, ns, sameWords: { n: bool }, ordered (every timed rep), per: [{ n, latency, card, after (tailSummary), fast (share of reps under fastMs) }] }.
 */
export async function runCadence(h, { reps = CADENCE_REGISTERED.reps, warmup = CADENCE_REGISTERED.warmup, ns = CADENCE_REGISTERED.ns } = {}) {
    checkRun("runCadence", reps, warmup);
    if (!Array.isArray(ns) || !ns.length) throw new Error("runCadence: ns -- at least one count of gather passes");
    ns.forEach(checkN);
    await h.prepare();
    const sameWords = {}, wn = ns.filter((n) => n >= 1);
    if (wn.length) { const one = Float32Array.from(await h.words(1)); for (const n of wn) sameWords[n] = same(Float32Array.from(await h.words(n)), one); }
    let ordered = true; const per = [];
    for (const n of ns) {
        const t = []; for (let i = 0; i < warmup + reps; i++) { const x = await h.trip(n); if (i >= warmup) t.push(x); }
        if (!t.every((x) => x.ordered === true)) ordered = false;
        per.push({ n, latency: tailSummary(t.map((x) => x.latency)), card: tailSummary(t.map((x) => x.card)), after: tailSummary(t.map((x) => x.latency - x.card)), fast: t.filter((x) => x.latency < CADENCE_THRESHOLDS.fastMs).length / t.length });
    }
    return { reps, warmup, ns: [...ns], sameWords, ordered, per };
}

// ---- the forecasts of register 27 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 27: R1 and R2 on any device, R3 to R6 on hardware (r.software false). R7 is the gate's. A count the run did not time reads NOT READ by name. */
export function forecastRows(r) {
    const th = CADENCE_THRESHOLDS, soft = r.software !== false, rows = [], at = (n) => r.per.find((x) => x.n === n) || null;
    const need = (ns) => ns.find((n) => !at(n));
    const anyRow = (id, text, ns, fn) => { const miss = need(ns); rows.push(miss !== undefined ? { id, text, held: null, detail: "NOT READ: n = " + miss + " not timed" } : { id, text, ...fn() }); };
    anyRow("R1", `the card's time at n = 16 >= ${th.cardGrowth} x at n = 1 (medians); every timed rep's stamps in order and as many as its passes`, [1, 16], () => ({ held: at(16).card.median >= th.cardGrowth * at(1).card.median && r.ordered === true, detail: `${f(at(16).card.median)} against ${f(at(1).card.median)} ms, ratio ${(at(16).card.median / at(1).card.median).toFixed(2)}; in order: ${r.ordered}` }));
    const W = Object.entries(r.sameWords || {});
    rows.push({ id: "R2", text: "n gathers' words equal one gather's for every n", held: W.length > 0 && W.every(([, v]) => v === true), detail: W.map(([k, v]) => `n ${k} ${v ? "same" : "DIFFERS"}`).join(", ") || "no n >= 1" });
    const hw = (id, text, ns, fn) => { if (soft) return rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }); anyRow(id, text, ns, fn); };
    hw("R3", `the latency medians at n = 1, 2 and 4 within ${th.flatMs} ms of each other`, [1, 2, 4], () => { const m = [1, 2, 4].map((n) => at(n).latency.median), span = Math.max(...m) - Math.min(...m); return { held: span <= th.flatMs, detail: `${m.map(f).join(", ")} ms, span ${f(span)}` }; });
    hw("R4", `the empty pass's latency median >= ${th.emptyMs} ms`, [0], () => ({ held: at(0).latency.median >= th.emptyMs, detail: `${f(at(0).latency.median)} ms` }));
    hw("R5", `at n = 16, after's median between ${th.afterLoMs} and ${th.afterHiMs} ms`, [16], () => ({ held: at(16).after.median >= th.afterLoMs && at(16).after.median <= th.afterHiMs, detail: `${f(at(16).after.median)} ms (latency ${f(at(16).latency.median)}, card ${f(at(16).card.median)})` }));
    hw("R6", `at n = 1, between ${100 * th.fastLo} and ${100 * th.fastHi} percent of reps under ${th.fastMs} ms`, [1], () => ({ held: at(1).fast >= th.fastLo && at(1).fast <= th.fastHi, detail: `${(100 * at(1).fast).toFixed(1)} percent` }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], s = (x) => `${f(x.median)} (p90 ${f(x.p90)}, ${f(x.min)} to ${f(x.max)})`;
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; n gather passes in one command buffer, each trip alone; ${r.warmup} warm-up and ${r.reps} timed each`);
    for (const x of r.per) L.push(`  ----  n = ${x.n}${x.n === 0 ? " (one EMPTY pass)" : ""}: latency ${s(x.latency)}; card ${s(x.card)}; after ${s(x.after)} ms; under ${CADENCE_THRESHOLDS.fastMs} ms in ${(100 * x.fast).toFixed(1)} percent`);
    L.push(`  ----  n gathers against one, word for word: ${Object.entries(r.sameWords).map(([k, v]) => `n ${k} ${v ? "the same" : "DIFFERS"}`).join("; ")}; every timed rep's stamps in order: ${r.ordered}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
