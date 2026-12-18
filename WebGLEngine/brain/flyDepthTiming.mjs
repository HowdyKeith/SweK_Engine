// WebGLEngine/brain/flyDepthTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDepth-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 42 (committed at d3510a179, before this file existed).
//
// TWO FRAMES IN FLIGHT AT 1024 BODIES. 3b's launches (the card's clock on through each pipelined block, 3a's probe first in every frame) with the gather's ring 3 and FOUR ways: B and F1 (1 and 1024 bodies) at
// depth 1 -- submit frame i, collect frame i - 1 -- and BD and F1D at depth 2 -- submit frame i, collect frame i - 2. Rounds in the order B, BD, F1, F1D then reversed. Per frame the card's period, busy and gap
// (brain/flySchedTiming.mjs's framesOf and timeline); per step the page's step, submit and wait, and which frame it collected. Per launch the depth effect (deep - shallow) in step and gap. Pure but for
// ./flySchedTiming.mjs (itself pure). NOTHING IS ASSERTED ON TIME.
"use strict";
import { SCHED_REGISTERED, framesOf, timeline } from "./flySchedTiming.mjs";

/** Register 42's configuration: 3b's, with the gather's ring 3 (two frames in flight need ring >= 3). */
export const DEPTH_REGISTERED = Object.freeze({ ...SCHED_REGISTERED, ring: 3 });
export const DEPTH_WAYS = Object.freeze(["B", "BD", "F1", "F1D"]);
/** Each way's field and depth (frames in flight). */
export const DEPTH_OF = Object.freeze({ B: Object.freeze({ field: "B", depth: 1 }), BD: Object.freeze({ field: "B", depth: 2 }), F1: Object.freeze({ field: "F1", depth: 1 }), F1D: Object.freeze({ field: "F1", depth: 2 }) });
export const DEPTH_THRESHOLDS = Object.freeze({ gain: 0.2, flat: 0.15 });
export const DEPTH_CLAIM = Object.freeze({ calls: 1, cbs: 2 });

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };
const mid = (a) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), n = s.length, m = n >> 1; return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const FIELDS = ["step", "submit", "wait", "period", "busy", "gap"];

/** The order of round r: B, BD, F1, F1D on even rounds, reversed on odd. */
export const depthOrder = (r) => (r % 2 === 0 ? [...DEPTH_WAYS] : [...DEPTH_WAYS].reverse());

/**
 * One stamped pipelined block of way w at `depth` frames in flight: the probe and the clock on for the block, labels reset per frame; warmup + reps steps, frame i mod F: submit frame i, then, once more than
 * `depth` are in flight, collect the oldest; every frame still in flight flushed at the end, oldest first; the clock and the probe off; the stamps read. Returns { step, submit, wait, lag: [i - collected frame],
 * card: [timeline per timed frame], frames }.
 */
export async function depthBlock(h, clock, probe, w, { reps, warmup, depth }) {
    whole("depthBlock", "depth", depth, 1);
    if (warmup < depth) throw new Error(`depthBlock: warmup ${warmup} -- at least the depth (${depth}), so every timed step collects a frame`);
    const step = [], submit = [], wait = [], lag = [], q = [];
    probe(true); clock.on();
    try {
        for (let i = 0; i < warmup + reps; i++) {
            const a = h.now(); clock.labels(["probe", "work"]); q.push({ t: await h.submit(w, i % h.F), i }); const b = h.now();
            let got = null; if (q.length > depth) { got = q.shift(); await h.collect(got.t); }
            const c = h.now();
            if (i >= warmup) { step.push(c - a); submit.push(b - a); wait.push(c - b); lag.push(got ? i - got.i : NaN); }
        }
    } finally { try { while (q.length) await h.flush(q.shift().t); } finally { clock.off(); probe(false); } }
    const frames = framesOf(await clock.readStamps());
    return { step, submit, wait, lag, card: timeline(frames, warmup).slice(0, reps), frames: frames.length };
}

/**
 * One launch on `h` (flyManyTiming.makeManyHandle, ladder DEPTH_WAYS -- B and BD on the B field, F1 and F1D on the F1 field -- its gather of ring 3 from flyCardTiming.probeGather), `clock` and `probe`: every way
 * counted, then `rounds` rounds in depthOrder, each way a depthBlock at its depth. Returns { rounds, reps, warmup, counted, order, per, med, lags: { w: [lag] }, cardNulls, effect: { F1: { step, gap }, B: { ... } } }.
 */
export async function runDepthLaunch(h, { clock, probe, rounds = DEPTH_REGISTERED.rounds, reps = DEPTH_REGISTERED.reps, warmup = DEPTH_REGISTERED.warmup } = {}) {
    whole("runDepthLaunch", "rounds", rounds, 1); whole("runDepthLaunch", "reps", reps, 1); whole("runDepthLaunch", "warmup", warmup, 2);
    if (!clock || typeof clock.readStamps !== "function") throw new Error("runDepthLaunch: a pass clock (brain/flyPassClock.mjs)");
    if (typeof probe !== "function") throw new Error("runDepthLaunch: probe(on) switches the probe (probeGather)");
    if (h.ladder.length !== DEPTH_WAYS.length || !DEPTH_WAYS.every((w, i) => h.ladder[i] === w)) throw new Error("runDepthLaunch: the handle's ladder must be " + DEPTH_WAYS.join(", "));
    const counted = {}; for (const w of DEPTH_WAYS) counted[w] = await h.count(w, 0);
    const per = Object.fromEntries(DEPTH_WAYS.map((w) => [w, Object.fromEntries(FIELDS.map((k) => [k, []]))])), lags = Object.fromEntries(DEPTH_WAYS.map((w) => [w, []])), cardNulls = Object.fromEntries(DEPTH_WAYS.map((w) => [w, 0])), order = [];
    for (let r = 0; r < rounds; r++) {
        const o = depthOrder(r); order.push(o);
        for (const w of o) {
            const b = await depthBlock(h, clock, probe, w, { reps, warmup, depth: DEPTH_OF[w].depth });
            per[w].step.push(...b.step); per[w].submit.push(...b.submit); per[w].wait.push(...b.wait); lags[w].push(...b.lag);
            for (let i = 0; i < reps; i++) { const c = b.card[i]; if (c) { per[w].period.push(c.period); per[w].busy.push(c.busy); per[w].gap.push(c.gap); } else cardNulls[w]++; }
        }
    }
    const med = Object.fromEntries(DEPTH_WAYS.map((w) => [w, Object.fromEntries(FIELDS.map((k) => [k, mid(per[w][k])]))]));
    const eff = (s, d) => ({ step: med[d].step - med[s].step, gap: med[d].gap - med[s].gap });
    return { rounds, reps, warmup, counted, order, per, med, lags, cardNulls, effect: { F1: eff("F1", "F1D"), B: eff("B", "BD") } };
}

/** Across launches: the depth effects in launch order and their means, the mean gaps at each depth with 1024 bodies, and each way's step spread. Pure. */
export function depthStats(launches) {
    if (!Array.isArray(launches) || launches.length < 2) throw new Error("depthStats: at least two launches");
    const col = (k, part) => launches.map((x) => x.effect[k][part]);
    return { stepF1: col("F1", "step"), gapF1: col("F1", "gap"), stepB: col("B", "step"), meanStepF1: mean(col("F1", "step")), meanStepB: mean(col("B", "step")),
        meanGapF1D: mean(launches.map((x) => x.med.F1D.gap)), meanGapF1: mean(launches.map((x) => x.med.F1.gap)), spread: Object.fromEntries(DEPTH_WAYS.map((w) => [w, sd(launches.map((x) => x.med[w].step))])) };
}

// ---- the forecasts of register 42 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));

/** The rows of register 42: P1 on any device, P2 to P5 on hardware (r.software false). P6 is the gate's. */
export function forecastRows(r) {
    const th = DEPTH_THRESHOLDS, soft = r.software !== false, rows = [], L = r.launches || [], want = DEPTH_REGISTERED.launches;
    const okCard = (x) => DEPTH_WAYS.every((w) => x.cardNulls[w] === 0 && x.per[w].period.length === x.rounds * x.reps && x.per[w].gap.every(Number.isFinite));
    const okLag = (x) => DEPTH_WAYS.every((w) => x.lags[w].length === x.rounds * x.reps && x.lags[w].every((l) => l === DEPTH_OF[w].depth));
    rows.push({ id: "P1", text: `all ${want} launches ran; every timed frame's timeline read; every timed step collected the frame its depth before it (1 or 2)`,
        held: L.length === want && L.every((x) => DEPTH_WAYS.every((w) => x.counted[w] && x.counted[w].calls === DEPTH_CLAIM.calls && x.counted[w].cbs === DEPTH_CLAIM.cbs) && okCard(x) && okLag(x)),
        detail: `${L.length} launches; lags ` + [...new Set(L.flatMap((x) => DEPTH_WAYS.map((w) => `${w} ${[...new Set(x.lags[w])].join("/")}`)))].join(", ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const st = L.length >= 2 ? depthStats(L) : null;
    hw("P2", "two in flight shrinks the card's idle gap with 1024 bodies: mean gap(F1D) < mean gap(F1)", () => ({ held: !!st && st.meanGapF1D < st.meanGapF1, detail: st ? `${f3(st.meanGapF1D)} against ${f3(st.meanGapF1)} ms` : "fewer than two launches" }));
    hw("P3", `two in flight shortens the 1024-body step: mean step(F1D) - step(F1) <= -${th.gain} ms`, () => ({ held: !!st && st.meanStepF1 <= -th.gain, detail: st ? `${st.stepF1.map(f).join(", ")}: mean ${f3(st.meanStepF1)} ms` : "fewer than two launches" }));
    hw("P4", `with one body the depth does not matter: abs(mean step(BD) - step(B)) <= ${th.flat} ms`, () => ({ held: !!st && Math.abs(st.meanStepB) <= th.flat, detail: st ? `${st.stepB.map(f).join(", ")}: mean ${f3(st.meanStepB)} ms` : "fewer than two launches" }));
    hw("P5", "two in flight steadies the 1024-body step: the launches' spread of F1D's step < F1's", () => ({ held: !!st && st.spread.F1D < st.spread.F1, detail: st ? `sd ${f3(st.spread.F1D)} against ${f3(st.spread.F1)} ms` : "fewer than two launches" }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], R = r.launches[0];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; ${r.launches.length} launches, each a fresh page: ${R.rounds} rounds (B, BD, F1, F1D then reversed), ${R.warmup} warm-up and ${R.reps} pipelined steps a block, the card's clock on through every block`);
    r.launches.forEach((x, i) => L.push(`  ----  launch ${i + 1}: ` + DEPTH_WAYS.map((w) => { const m = x.med[w]; return `${w} step ${f(m.step)} (submit ${f3(m.submit)}, wait ${f(m.wait)}) period ${f(m.period)} busy ${f3(m.busy)} gap ${f3(m.gap)}`; }).join("; ")));
    if (r.launches.length >= 2) {
        const s = depthStats(r.launches);
        L.push(`  ----  the depth's effect, F1D - F1: step ${s.stepF1.map(f).join(", ")} (mean ${f3(s.meanStepF1)}); gap ${s.gapF1.map(f3).join(", ")} (F1D ${f3(s.meanGapF1D)} against F1 ${f3(s.meanGapF1)}); BD - B step ${s.stepB.map(f).join(", ")} (mean ${f3(s.meanStepB)}); step spread across launches ` + DEPTH_WAYS.map((w) => `${w} ${f3(s.spread[w])}`).join(", "));
    }
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
