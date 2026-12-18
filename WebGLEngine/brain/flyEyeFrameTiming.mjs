// WebGLEngine/brain/flyEyeFrameTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEyeFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 43 (committed at 18bca97ba, before this file existed).
//
// THE FLY-EYE FRAME MODULE, MEASURED. Four launches, each a fresh page holding four brain/flyEyeFrame.mjs instances -- M1 (1 body), M1off (1 body, hear: false), MF (1024 bodies), MF2 (1024, the second level) --
// run in rounds (M1, M1off, MF, MF2, then reversed) of pipelined blocks through the module's own submit and collect (brain/flyManyTiming.mjs's pipeBlock). Counted per way: one lone frame's calls and buffers;
// the asks of each block. Correctness (the page's): the module's words against the hand-built A1 frame's. Pure but for ./flyManyTiming.mjs and ./flyLodTiming.mjs (both pure). NOTHING IS ASSERTED ON TIME.
"use strict";
import { manyStats, pipeBlock } from "./flyManyTiming.mjs";
import { LOD_REGISTERED } from "./flyLodTiming.mjs";

/** Register 43's configuration. */
export const EYE_REGISTERED = Object.freeze({ size: 256, bodies: 1024, launches: 4, rounds: 2, reps: 10, warmup: 2, frames: 6, advance: 1.5, coarse: LOD_REGISTERED.coarse });
export const EYE_WAYS = Object.freeze(["M1", "M1off", "MF", "MF2"]);
/** Each way's module: its bodies, hearing and second level. */
export const EYE_OF = Object.freeze({ M1: Object.freeze({ bodies: 1, hear: true, coarse: null }), M1off: Object.freeze({ bodies: 1, hear: false, coarse: null }), MF: Object.freeze({ bodies: 1024, hear: true, coarse: null }), MF2: Object.freeze({ bodies: 1024, hear: true, coarse: LOD_REGISTERED.coarse }) });
export const EYE_THRESHOLDS = Object.freeze({ mf: 2.0, light: 0.25, mf2: 1.4 });
export const EYE_CLAIM = Object.freeze({ calls: 1, cbs: 2 });

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

/** The order of round r: M1, M1off, MF, MF2 on even rounds, reversed on odd. */
export const eyeOrder = (r) => (r % 2 === 0 ? [...EYE_WAYS] : [...EYE_WAYS].reverse());

/**
 * A handle over the four modules for pipeBlock: { ladder, F, now, submit(w, k), collect(t), flush(t), count(w) }. frames: { w: module }; flights: { w: [view] } (the same frame count for every way); counts(): the
 * device's submit calls and command buffers. A ticket carries its module, so collect and flush go to the module that made it.
 */
export function eyeHandle({ frames, flights, counts, now = () => performance.now() }) {
    for (const w of EYE_WAYS) {
        if (!frames || !frames[w] || typeof frames[w].submit !== "function" || typeof frames[w].collect !== "function") throw new Error(`eyeHandle: way ${w} needs a fly-eye frame module`);
        if (!flights || !Array.isArray(flights[w]) || !flights[w].length) throw new Error(`eyeHandle: way ${w} needs a flight`);
        if (flights[w].length !== flights[EYE_WAYS[0]].length) throw new Error(`eyeHandle: way ${w}'s flight has ${flights[w].length} frames, ${EYE_WAYS[0]}'s ${flights[EYE_WAYS[0]].length}`);
    }
    if (typeof counts !== "function") throw new Error("eyeHandle: counts() reads the device's submit calls and command buffers");
    const F = flights[EYE_WAYS[0]].length;
    const submit = async (w, k) => { if (!frames[w]) throw new Error("eyeHandle: way " + w + " -- one of " + EYE_WAYS.join(", ")); if (!Number.isInteger(k) || k < 0 || k >= F) throw new Error("eyeHandle: frame " + k + " -- 0 to " + (F - 1)); return { w, t: await frames[w].submit(flights[w][k]) }; };
    const collect = (tk) => frames[tk.w].collect(tk.t);
    return { ladder: [...EYE_WAYS], F, now, submit, collect, async flush(tk) { return tk ? collect(tk) : null; },
        async count(w) { const a = counts(); const t = await submit(w, 0); const b = counts(); await collect(t); return { calls: b.calls - a.calls, cbs: b.cbs - a.cbs }; } };
}

/** One launch: every way counted (a lone frame), then `rounds` rounds in eyeOrder of pipelined blocks, the asks of each block read from asks(w). Returns { rounds, reps, warmup, counted, order, pipe, perRound, asked }. */
export async function runEyeLaunch(h, { asks, rounds = EYE_REGISTERED.rounds, reps = EYE_REGISTERED.reps, warmup = EYE_REGISTERED.warmup } = {}) {
    whole("runEyeLaunch", "rounds", rounds, 1); whole("runEyeLaunch", "reps", reps, 1); whole("runEyeLaunch", "warmup", warmup, 0);
    if (typeof asks !== "function") throw new Error("runEyeLaunch: asks(way) reads a module's ask count");
    if (h.ladder.length !== EYE_WAYS.length || !EYE_WAYS.every((w, i) => h.ladder[i] === w)) throw new Error("runEyeLaunch: the handle's ladder must be " + EYE_WAYS.join(", "));
    const counted = {}; for (const w of EYE_WAYS) counted[w] = await h.count(w);
    const pooled = Object.fromEntries(EYE_WAYS.map((w) => [w, []])), perRound = Object.fromEntries(EYE_WAYS.map((w) => [w, []])), asked = Object.fromEntries(EYE_WAYS.map((w) => [w, []])), order = [];
    for (let r = 0; r < rounds; r++) { const o = eyeOrder(r); order.push(o); for (const w of o) { const a0 = asks(w); const ms = await pipeBlock(h, w, { reps, warmup }); asked[w].push(asks(w) - a0); pooled[w].push(...ms); perRound[w].push(manyStats(ms).median); } }
    return { rounds, reps, warmup, counted, order, pipe: Object.fromEntries(EYE_WAYS.map((w) => [w, manyStats(pooled[w])])), perRound, asked };
}

// ---- the forecasts of register 43 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));

/** The rows of register 43: E1 and E2 on any device, E3 to E5 on hardware (r.software false). E6 is the gate's. r = { software, launches: [runEyeLaunch + { same: { M1: [bool], MF: [bool] } }] }. */
export function forecastRows(r) {
    const th = EYE_THRESHOLDS, soft = r.software !== false, rows = [], L = r.launches || [], want = EYE_REGISTERED.launches;
    const sameOk = (x) => x.same && ["M1", "MF"].every((w) => Array.isArray(x.same[w]) && x.same[w].length > 0 && x.same[w].every((s) => s === true));
    rows.push({ id: "E1", text: "the module's words equal the hand-built A1 frame's in every flight frame, with 1 body and with 1024", held: L.length > 0 && L.every(sameOk), detail: L.map((x) => (x.same ? ["M1", "MF"].map((w) => `${w} ${(x.same[w] || []).filter((s) => s === true).length}/${(x.same[w] || []).length}`).join(" ") : "not compared")).join("; ") });
    const okAsks = (x) => EYE_WAYS.every((w) => x.asked[w].length === x.rounds && x.asked[w].every((n) => (EYE_OF[w].hear ? n >= 1 : n === 0)));
    rows.push({ id: "E2", text: `all ${want} launches ran; the default hears (every heard block asked) and hear: false never asks; one lone frame is ${EYE_CLAIM.calls} call and ${EYE_CLAIM.cbs} buffers`,
        held: L.length === want && L.every((x) => okAsks(x) && EYE_WAYS.every((w) => x.counted[w] && x.counted[w].calls === EYE_CLAIM.calls && x.counted[w].cbs === EYE_CLAIM.cbs)),
        detail: `${L.length} launches; asks ` + L.map((x) => EYE_WAYS.map((w) => x.asked[w].join("/")).join(" ")).join("; ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const med = (w) => L.map((x) => x.pipe[w].median);
    hw("E3", `the 1024-body module frame's median step is at most ${th.mf} ms in every launch`, () => ({ held: L.length > 0 && med("MF").every((m) => m <= th.mf), detail: med("MF").map(f).join(", ") + " ms" }));
    hw("E4", `hearing on costs the 1-body frame at most ${th.light} ms: mean step(M1) - step(M1off) <= ${th.light}`, () => { const d = L.map((x) => x.pipe.M1.median - x.pipe.M1off.median); return { held: L.length > 0 && mean(d) <= th.light, detail: `${d.map(f).join(", ")}: mean ${f3(L.length ? mean(d) : NaN)} ms` }; });
    hw("E5", `the second level under hearing: MF2's median step at most ${th.mf2} ms in every launch`, () => ({ held: L.length > 0 && med("MF2").every((m) => m <= th.mf2), detail: med("MF2").map(f).join(", ") + " ms" }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], R = r.launches[0];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; ${r.launches.length} launches, each a fresh page of four modules: ${R.rounds} rounds (M1, M1off, MF, MF2 then reversed), ${R.warmup} warm-up and ${R.reps} pipelined steps a block`);
    r.launches.forEach((x, i) => L.push(`  ----  launch ${i + 1}: ` + EYE_WAYS.map((w) => `${w} median ${f(x.pipe[w].median)}, p90 ${f(x.pipe[w].p90)} (round medians ${x.perRound[w].map(f).join(", ")}; asks ${x.asked[w].join("/")})`).join("; ") + `; words against A1: ` + (x.same ? ["M1", "MF"].map((w) => `${w} ${(x.same[w] || []).filter((s) => s === true).length} of ${(x.same[w] || []).length}`).join(", ") : "not compared")));
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
