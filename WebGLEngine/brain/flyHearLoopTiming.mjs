// WebGLEngine/brain/flyHearLoopTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyHearLoop-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 41 (committed at fe07061a4, before this file existed).
//
// ASKING FOR COMPLETION INSIDE THE PIPELINED LOOP. 3b's launches (brain/flySchedTiming.mjs: pipelined blocks, the card's clock on through each, the page's submit and wait) with FOUR ways: B and F1 (1 and 1024
// bodies) and each HEARD -- BH and F1H: the gather's setHear({ yieldTask }) for the block (gfx/hearSooner's awaitHeard asks onSubmittedWorkDone while the page waits), setHear(null) after. Rounds in the order
// B, BH, F1, F1H then reversed. Per launch the hearing effect (heard - unheard) in step, gap and submit; across launches the spread of each way's step. Pure but for ./flySchedTiming.mjs (itself pure).
// NOTHING IS ASSERTED ON TIME.
"use strict";
import { SCHED_REGISTERED, schedBlock } from "./flySchedTiming.mjs";

/** Register 41's configuration: 3b's. */
export const HEARLOOP_REGISTERED = Object.freeze({ ...SCHED_REGISTERED });
export const HEARLOOP_WAYS = Object.freeze(["B", "BH", "F1", "F1H"]);
/** Each way's field (B or F1) and whether it is heard. */
export const HEARLOOP_OF = Object.freeze({ B: Object.freeze({ field: "B", heard: false }), BH: Object.freeze({ field: "B", heard: true }), F1: Object.freeze({ field: "F1", heard: false }), F1H: Object.freeze({ field: "F1", heard: true }) });
export const HEARLOOP_THRESHOLDS = Object.freeze({ submit: 0.1 });
export const HEARLOOP_CLAIM = Object.freeze({ calls: 1, cbs: 2 });

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };
const mid = (a) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), n = s.length, m = n >> 1; return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const FIELDS = ["step", "submit", "wait", "period", "busy", "gap"];

/** The order of round r: B, BH, F1, F1H on even rounds, reversed on odd. */
export const hearOrder = (r) => (r % 2 === 0 ? [...HEARLOOP_WAYS] : [...HEARLOOP_WAYS].reverse());

/**
 * One launch on `h` (flyManyTiming.makeManyHandle, ladder HEARLOOP_WAYS -- B and BH on the B field, F1 and F1H on the F1 field -- its gather from flyCardTiming.probeGather), `clock`, `probe`, `hear(on)`
 * (setHear on the real gather) and `asks()` (its count of asks): every way counted (hearing off), then `rounds` rounds in hearOrder, each way a schedBlock with hearing on for heard ways. Returns
 * { rounds, reps, warmup, counted, order, per: { w: { field: [values] } }, med: { w: { field: median } }, asked: { w: [asks per block] }, cardNulls, effect: { F1: { step, gap, submit }, B: { ... } } }.
 */
export async function runHearLaunch(h, { clock, probe, hear, asks, rounds = HEARLOOP_REGISTERED.rounds, reps = HEARLOOP_REGISTERED.reps, warmup = HEARLOOP_REGISTERED.warmup } = {}) {
    whole("runHearLaunch", "rounds", rounds, 1); whole("runHearLaunch", "reps", reps, 1); whole("runHearLaunch", "warmup", warmup, 1);
    if (!clock || typeof clock.readStamps !== "function") throw new Error("runHearLaunch: a pass clock (brain/flyPassClock.mjs)");
    if (typeof probe !== "function") throw new Error("runHearLaunch: probe(on) switches the probe (probeGather)");
    if (typeof hear !== "function" || typeof asks !== "function") throw new Error("runHearLaunch: hear(on) switches hearing and asks() counts the asks (flyPageGather's setHear and asks)");
    if (h.ladder.length !== HEARLOOP_WAYS.length || !HEARLOOP_WAYS.every((w, i) => h.ladder[i] === w)) throw new Error("runHearLaunch: the handle's ladder must be " + HEARLOOP_WAYS.join(", "));
    hear(false);
    const counted = {}; for (const w of HEARLOOP_WAYS) counted[w] = await h.count(w, 0);
    const per = Object.fromEntries(HEARLOOP_WAYS.map((w) => [w, Object.fromEntries(FIELDS.map((k) => [k, []]))])), asked = Object.fromEntries(HEARLOOP_WAYS.map((w) => [w, []])), cardNulls = Object.fromEntries(HEARLOOP_WAYS.map((w) => [w, 0])), order = [];
    for (let r = 0; r < rounds; r++) {
        const o = hearOrder(r); order.push(o);
        for (const w of o) {
            const a0 = asks(); hear(HEARLOOP_OF[w].heard);
            let b; try { b = await schedBlock(h, clock, probe, w, { reps, warmup }); } finally { hear(false); }
            asked[w].push(asks() - a0);
            per[w].step.push(...b.step); per[w].submit.push(...b.submit); per[w].wait.push(...b.wait);
            for (let i = 0; i < reps; i++) { const c = b.card[i]; if (c) { per[w].period.push(c.period); per[w].busy.push(c.busy); per[w].gap.push(c.gap); } else cardNulls[w]++; }
        }
    }
    const med = Object.fromEntries(HEARLOOP_WAYS.map((w) => [w, Object.fromEntries(FIELDS.map((k) => [k, mid(per[w][k])]))]));
    const eff = (u, hd) => ({ step: med[hd].step - med[u].step, gap: med[hd].gap - med[u].gap, submit: med[hd].submit - med[u].submit });
    return { rounds, reps, warmup, counted, order, per, med, asked, cardNulls, effect: { F1: eff("F1", "F1H"), B: eff("B", "BH") } };
}

/** Across launches: the hearing effects in launch order and their means, and each way's step spread (standard deviation of the launches' medians). Pure. */
export function hearStats(launches) {
    if (!Array.isArray(launches) || launches.length < 2) throw new Error("hearStats: at least two launches");
    const col = (k, part) => launches.map((x) => x.effect[k][part]);
    const spread = Object.fromEntries(HEARLOOP_WAYS.map((w) => [w, sd(launches.map((x) => x.med[w].step))]));
    return { stepF1: col("F1", "step"), gapF1: col("F1", "gap"), submitF1: col("F1", "submit"), stepB: col("B", "step"),
        meanStepF1: mean(col("F1", "step")), meanGapF1: mean(launches.map((x) => x.med.F1H.gap)), meanGapF1Off: mean(launches.map((x) => x.med.F1.gap)), meanSubmitF1: mean(col("F1", "submit")), spread };
}

// ---- the forecasts of register 41 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));

/** The rows of register 41: H1 on any device, H2 to H5 on hardware (r.software false). H6 is the gate's. */
export function forecastRows(r) {
    const th = HEARLOOP_THRESHOLDS, soft = r.software !== false, rows = [], L = r.launches || [], want = HEARLOOP_REGISTERED.launches;
    const okCard = (x) => HEARLOOP_WAYS.every((w) => x.cardNulls[w] === 0 && x.per[w].period.length === x.rounds * x.reps && x.per[w].gap.every(Number.isFinite));
    const okAsks = (x) => HEARLOOP_WAYS.every((w) => x.asked[w].length === x.rounds && x.asked[w].every((n) => (HEARLOOP_OF[w].heard ? n >= 1 : n === 0)));
    rows.push({ id: "H1", text: `all ${want} launches ran; every timed frame's timeline read; every heard block asked at least once and no unheard block asked`,
        held: L.length === want && L.every((x) => HEARLOOP_WAYS.every((w) => x.counted[w] && x.counted[w].calls === HEARLOOP_CLAIM.calls && x.counted[w].cbs === HEARLOOP_CLAIM.cbs) && okCard(x) && okAsks(x)),
        detail: `${L.length} launches; asks per block ` + L.map((x) => HEARLOOP_WAYS.map((w) => x.asked[w].join("/")).join(" ")).join("; ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const st = L.length >= 2 ? hearStats(L) : null;
    hw("H2", "hearing does not shorten the pipelined 1024-body frame: mean step(F1H) - step(F1) >= 0", () => ({ held: !!st && st.meanStepF1 >= 0, detail: st ? `${st.stepF1.map(f).join(", ")}: mean ${f3(st.meanStepF1)} ms` : "fewer than two launches" }));
    hw("H3", "hearing shrinks the card's idle gap with 1024 bodies: mean gap(F1H) < mean gap(F1)", () => ({ held: !!st && st.meanGapF1 < st.meanGapF1Off, detail: st ? `${f3(st.meanGapF1)} against ${f3(st.meanGapF1Off)} ms` : "fewer than two launches" }));
    hw("H4", "hearing steadies the floor: the launches' spread of BH's step < B's", () => ({ held: !!st && st.spread.BH < st.spread.B, detail: st ? `sd ${f3(st.spread.BH)} against ${f3(st.spread.B)} ms` : "fewer than two launches" }));
    hw("H5", `hearing lengthens the submit call: mean submit(F1H) - submit(F1) >= ${th.submit} ms`, () => ({ held: !!st && st.meanSubmitF1 >= th.submit, detail: st ? f3(st.meanSubmitF1) + " ms" : "fewer than two launches" }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], R = r.launches[0];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; ${r.launches.length} launches, each a fresh page: ${R.rounds} rounds (B, BH, F1, F1H then reversed), ${R.warmup} warm-up and ${R.reps} pipelined steps a block, the card's clock on through every block`);
    r.launches.forEach((x, i) => L.push(`  ----  launch ${i + 1}: ` + HEARLOOP_WAYS.map((w) => { const m = x.med[w]; return `${w} step ${f(m.step)} (submit ${f3(m.submit)}, wait ${f(m.wait)}) gap ${f3(m.gap)} busy ${f3(m.busy)} asks ${x.asked[w].join("/")}`; }).join("; ")));
    if (r.launches.length >= 2) {
        const s = hearStats(r.launches);
        L.push(`  ----  hearing's effect, F1H - F1: step ${s.stepF1.map(f).join(", ")} (mean ${f3(s.meanStepF1)}); gap ${s.gapF1.map(f3).join(", ")}; submit mean ${f3(s.meanSubmitF1)}; BH - B step ${s.stepB.map(f).join(", ")}; step spread across launches ` + HEARLOOP_WAYS.map((w) => `${w} ${f3(s.spread[w])}`).join(", "));
    }
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
