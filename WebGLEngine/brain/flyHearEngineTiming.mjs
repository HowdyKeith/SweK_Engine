// WebGLEngine/brain/flyHearEngineTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyHearEngine-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 29 (committed at c390bf587, before this file existed).
//
// HEARING SOONER, IN THE ENGINE. flyPageGather's `hear` (gfx/hearSooner.awaitHeard in its frame() and collect() waits) on 2m's full frame, way V2 (brain/flyOneSubmitTiming.mjs: the six draws deferred into one
// call, then the luminance passes and the gather in a second), four ways, 3 warm-ups and 30 timed each:
//   (Loff) V2 alone (submit, then collect), hearing off.   (Lon) the same, hearing on.
//   (Poff) V2 pipelined one frame in flight (flyOneSubmitTiming.timeWay), hearing off.   (Pon) the same, hearing on.
// The asks per frame (median for the lone ways; total over frames for the pipelined). Correctness, untimed: V2's words with hearing on, alone and pipelined, against them off alone. Pure. NOTHING IS ASSERTED ON TIME.
"use strict";
import { tailSummary } from "./flyRingTiming.mjs";
import { timeWay } from "./flyOneSubmitTiming.mjs";

/** Register 29's configuration. */
export const HEAR_ENGINE_REGISTERED = Object.freeze({ size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2 });
/** The thresholds of register 29. */
export const HEAR_ENGINE_THRESHOLDS = Object.freeze({ loneOnMs: 1.2, loneOffMs: 2.5, pipeOnOverOff: 0.8, pipeOnMs: 1.2, loneOnP90Ms: 1.5 });
/** The ways, in the order they are timed. */
export const HEAR_ENGINE_WAYS = Object.freeze(["Loff", "Lon", "Poff", "Pon"]);

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));

/**
 * The handle, from INJECTED pieces: one (flyOneSubmitTiming.makeOneHandle on six scenes), gather (the flyPageGather `one` reads, with setHear and asks), yieldTask (gfx/hearSooner.channelYield()), now().
 * Returns { F, hearing(on), lone(k) -> { ms, asks }, pipelined({ reps, warmup }) -> { summary, asks }, loneWords(k), pipelinedWords() }.
 */
export function makeHearEngineHandle(env) {
    const { one, gather, yieldTask, now = () => performance.now() } = env;
    if (!one || typeof one.rawWay !== "function" || typeof one.submitWay !== "function") throw new Error("makeHearEngineHandle: one is flyOneSubmitTiming's handle (rawWay, submitWay)");
    if (!gather || typeof gather.setHear !== "function" || typeof gather.asks !== "function") throw new Error("makeHearEngineHandle: gather needs setHear and asks (flyPageGather, register 29)");
    if (typeof yieldTask !== "function") throw new Error("makeHearEngineHandle: yieldTask (gfx/hearSooner.channelYield())");
    const hear = { yieldTask };
    return {
        F: one.F,
        hearing(on) { gather.setHear(on ? hear : null); },
        /** One lone V2 frame of flight frame k: { ms (before the submit to the words in hand), asks }. */
        async lone(k) { const a0 = gather.asks(), a = now(); await one.rawWay("V2", k); return { ms: now() - a, asks: gather.asks() - a0 }; },
        /** V2 pipelined one frame in flight (flyOneSubmitTiming.timeWay): { summary, asks (all the loop's asks over its warmup + reps frames) }. */
        async pipelined({ reps, warmup }) { const a0 = gather.asks(), summary = await timeWay(one, "V2", { reps, warmup }); return { summary, asks: gather.asks() - a0 }; },
        async loneWords(k) { return Float32Array.from(await one.rawWay("V2", k)); },
        /** The flight made V2 pipelined, one in flight: each frame's words, in flight order. */
        async pipelinedWords() {
            const out = []; let prev = null;
            for (let k = 0; k < one.F; k++) { const t = await one.submitWay("V2", k); if (prev) out.push(Float32Array.from(await one.collectOne(prev))); prev = t; }
            out.push(Float32Array.from(await one.flush(prev)));
            return out;
        },
    };
}

/**
 * The whole measurement: the words (hearing off alone; on alone; on pipelined) per flight frame; then Loff, Lon, Poff, Pon in that order. Hearing is left OFF at the end.
 * Returns { reps, warmup, frames, sameLone: [bool], samePipelined: [bool], per: { Loff, Lon, Poff, Pon: tailSummary }, asks: { Loff, Lon (median a frame), Poff, Pon (a frame, over the loop) } }.
 */
export async function runHearEngine(h, { reps = HEAR_ENGINE_REGISTERED.reps, warmup = HEAR_ENGINE_REGISTERED.warmup } = {}) {
    checkRun("runHearEngine", reps, warmup);
    try {
        h.hearing(false); const off = []; for (let k = 0; k < h.F; k++) off.push(await h.loneWords(k));
        h.hearing(true); const onL = []; for (let k = 0; k < h.F; k++) onL.push(await h.loneWords(k));
        const onP = await h.pipelinedWords();
        const sameLone = off.map((w, k) => same(onL[k], w)), samePipelined = off.map((w, k) => !!onP[k] && same(onP[k], w));
        const per = {}, asks = {};
        for (const w of ["Loff", "Lon"]) { h.hearing(w === "Lon"); const t = []; for (let i = 0; i < warmup + reps; i++) { const x = await h.lone(i % h.F); if (i >= warmup) t.push(x); } per[w] = tailSummary(t.map((x) => x.ms)); asks[w] = tailSummary(t.map((x) => x.asks)).median; }
        for (const w of ["Poff", "Pon"]) { h.hearing(w === "Pon"); const x = await h.pipelined({ reps, warmup }); per[w] = x.summary; asks[w] = x.asks / (warmup + reps); }
        return { reps, warmup, frames: h.F, sameLone, samePipelined, per, asks };
    } finally { h.hearing(false); }
}

// ---- the forecasts of register 29 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 29: T1 and T2 on any device, T3 to T7 on hardware (r.software false). T8 is the gate's. */
export function forecastRows(r) {
    const th = HEAR_ENGINE_THRESHOLDS, soft = r.software !== false, rows = [], m = (w) => (r.per[w] ? r.per[w].median : NaN), L = r.sameLone || [], P = r.samePipelined || [];
    rows.push({ id: "T1", text: "with hearing on, V2's words equal those with it off, lone and pipelined, in every flight frame", held: L.length > 0 && P.length === L.length && [...L, ...P].every((x) => x === true), detail: `lone ${L.map((x) => (x ? "same" : "DIFFERS")).join(",")}; pipelined ${P.map((x) => (x ? "same" : "DIFFERS")).join(",")}` });
    const a = r.asks || {};
    rows.push({ id: "T2", text: "hearing on asks at least once a frame (median), hearing off never", held: a.Lon >= 1 && a.Pon >= 1 && a.Loff === 0 && a.Poff === 0, detail: `asks a frame: Loff ${f(a.Loff)}, Lon ${f(a.Lon)}, Poff ${f(a.Poff)}, Pon ${f(a.Pon)}` });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    hw("T3", `(Lon)'s median <= ${th.loneOnMs} ms`, () => ({ held: m("Lon") <= th.loneOnMs, detail: `${f(m("Lon"))} ms` }));
    hw("T4", `(Loff)'s median >= ${th.loneOffMs} ms`, () => ({ held: m("Loff") >= th.loneOffMs, detail: `${f(m("Loff"))} ms` }));
    hw("T5", `(Pon)'s median <= ${th.pipeOnOverOff} x (Poff)'s`, () => ({ held: m("Pon") <= th.pipeOnOverOff * m("Poff"), detail: `${f(m("Pon"))} against ${f(m("Poff"))} ms, ratio ${(m("Pon") / m("Poff")).toFixed(3)}` }));
    hw("T6", `(Pon)'s median <= ${th.pipeOnMs} ms`, () => ({ held: m("Pon") <= th.pipeOnMs, detail: `${f(m("Pon"))} ms` }));
    hw("T7", `(Lon)'s 90th percentile <= ${th.loneOnP90Ms} ms`, () => ({ held: r.per.Lon && r.per.Lon.p90 <= th.loneOnP90Ms, detail: `${r.per.Lon ? f(r.per.Lon.p90) : "?"} ms` }));
    return rows;
}

const NAMES = Object.freeze({ Loff: "(Loff) V2 ALONE, hearing off", Lon: "(Lon) V2 ALONE, hearing ON", Poff: "(Poff) V2 PIPELINED, hearing off", Pon: "(Pon) V2 PIPELINED, hearing ON" });

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; 2m's full frame, way V2, six scenes; ${r.warmup} warm-up and ${r.reps} timed each way`);
    for (const w of HEAR_ENGINE_WAYS) { const s = r.per[w]; L.push(`  ----  ${NAMES[w]}: median ${f(s.median)}, 90th percentile ${f(s.p90)} (min ${f(s.min)}, max ${f(s.max)}) ms; asks a frame ${f(r.asks[w])}`); }
    L.push(`  ----  hearing on against off, word for word: alone ${r.sameLone.map((x, k) => `frame ${k} ${x ? "the same" : "DIFFERS"}`).join("; ")}; pipelined ${r.samePipelined.map((x, k) => `frame ${k} ${x ? "the same" : "DIFFERS"}`).join("; ")}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
