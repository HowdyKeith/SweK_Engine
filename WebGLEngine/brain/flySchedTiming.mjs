// WebGLEngine/brain/flySchedTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySched-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 40 (committed at 08dc671d5, before this file existed).
//
// THE SCHEDULING BETWEEN THE PAGE AND THE CARD. 39.3: the card's own time for 1024 bodies is the same in every launch; the page's pipelined cost of them is not. Eight launches of B (1 body) and F1 (1024 bodies),
// rounds B, F1 then F1, B, pipelined blocks (one frame in flight) with the pass clock ON THROUGH THE BLOCK: every frame carries 3a's probe pass first (brain/flyCardTiming.mjs's probeGather) and its gather's passes
// stamped. Per frame, on the CARD's clock: PERIOD (probe begin - the last frame's probe begin), BUSY (last work end - probe begin), GAP (probe begin - the last frame's last work end: the card idle). Per step, on
// the PAGE's clock: SUBMIT (inside the submit call) and WAIT (inside the collect of the frame before). Per launch: the page's cost, wait cost and submit cost of the bodies (F1 - B medians). Pure but for
// ./flyPairTiming.mjs and ./flyCardTiming.mjs (both pure). NOTHING IS ASSERTED ON TIME.
"use strict";
import { PAIR_REGISTERED } from "./flyPairTiming.mjs";
import { pearson } from "./flyCardTiming.mjs";

/** Register 40's configuration: 2z's launches, rounds and blocks, two ways, the clock's capacity. */
export const SCHED_REGISTERED = Object.freeze({ size: PAIR_REGISTERED.size, bodies: PAIR_REGISTERED.bodies, launches: 8, rounds: 2, reps: 10, warmup: 2, frames: PAIR_REGISTERED.frames, advance: PAIR_REGISTERED.advance, ring: PAIR_REGISTERED.ring, capacity: 1024 });
export const SCHED_WAYS = Object.freeze(["B", "F1"]);
export const SCHED_FIELDS = Object.freeze({ B: Object.freeze({ bodies: 1, coarse: null }), F1: Object.freeze({ bodies: 1024, coarse: null }) });
/** The thresholds of register 40. */
export const SCHED_THRESHOLDS = Object.freeze({ gapShare: 1 / 3, track: 0.15, r: 0.6, submit: 0.2 });
export const SCHED_CLAIM = Object.freeze({ calls: 1, cbs: 2 });

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };
const mid = (a) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), n = s.length, m = n >> 1; return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const FIELDS6 = ["step", "submit", "wait", "period", "busy", "gap"];

/** The order of round r: B, F1 on even rounds and F1, B on odd. */
export const schedOrder = (r) => (r % 2 === 0 ? ["B", "F1"] : ["F1", "B"]);

/** A block's stamps ([{ label, begin, end }] in begin order) as frames: a new frame at each probe; each { probeBegin, probeEnd, workBegin, workEnd, works }, or null when it has fewer than two work passes or a NaN. Pure. */
export function framesOf(stamps) {
    if (!Array.isArray(stamps)) throw new Error("framesOf: a list of stamps");
    const out = []; let cur = null;
    const close = () => { if (!cur) return; const ok = cur.work.length >= 2 && [cur.p, ...cur.work].every((s) => Number.isFinite(s.begin) && Number.isFinite(s.end));
        out.push(ok ? { probeBegin: cur.p.begin, probeEnd: cur.p.end, workBegin: Math.min(...cur.work.map((s) => s.begin)), workEnd: Math.max(...cur.work.map((s) => s.end)), works: cur.work.length } : null); };
    for (const s of stamps) { if (s.label === "probe") { close(); cur = { p: s, work: [] }; } else if (s.label === "work" && cur) cur.work.push(s); }
    close();
    return out;
}

/** Per frame from index `from`: { period, busy, gap } against the frame before, or null when either is null. Pure. */
export function timeline(frames, from = 1) {
    const out = [];
    for (let i = Math.max(1, from); i < frames.length; i++) { const a = frames[i - 1], b = frames[i]; out.push(a && b ? { period: b.probeBegin - a.probeBegin, busy: b.workEnd - b.probeBegin, gap: b.probeBegin - a.workEnd } : null); }
    return out;
}

/**
 * One stamped pipelined block of way w: the probe and the clock on for the whole block, labels reset per frame; warmup + reps steps, frame i mod F, each timing its submit and its collect of the frame before;
 * the last flushed; the clock and the probe off; the stamps read. Returns { step, submit, wait: [ms per timed step], card: [timeline per timed frame], frames: n read }.
 */
export async function schedBlock(h, clock, probe, w, { reps, warmup }) {
    const step = [], submit = [], wait = []; let prev = null;
    probe(true); clock.on();
    try {
        for (let i = 0; i < warmup + reps; i++) {
            const a = h.now(); clock.labels(["probe", "work"]); const t = await h.submit(w, i % h.F); const b = h.now(); if (prev) await h.collect(prev); const c = h.now(); prev = t;
            if (i >= warmup) { step.push(c - a); submit.push(b - a); wait.push(c - b); }
        }
    } finally { try { await h.flush(prev); } finally { clock.off(); probe(false); } }
    const frames = framesOf(await clock.readStamps());
    return { step, submit, wait, card: timeline(frames, warmup).slice(0, reps), frames: frames.length };
}

/**
 * One launch on `h` (flyManyTiming.makeManyHandle, ladder SCHED_WAYS, its gather from probeGather), `clock` (a pass clock of SCHED_REGISTERED.capacity) and `probe`: every way counted (the probe off), then `rounds`
 * rounds in schedOrder, each way a schedBlock. Returns { rounds, reps, warmup, counted, order, per: { w: { step, submit, wait, period, busy, gap: [values] } }, med: { w: { field: median } }, cardFrames: { w: [n read] }, cost, waitCost, submitCost }.
 */
export async function runSchedLaunch(h, { clock, probe, rounds = SCHED_REGISTERED.rounds, reps = SCHED_REGISTERED.reps, warmup = SCHED_REGISTERED.warmup } = {}) {
    whole("runSchedLaunch", "rounds", rounds, 1); whole("runSchedLaunch", "reps", reps, 1); whole("runSchedLaunch", "warmup", warmup, 1);
    if (!clock || typeof clock.readStamps !== "function") throw new Error("runSchedLaunch: a pass clock (brain/flyPassClock.mjs)");
    if (typeof probe !== "function") throw new Error("runSchedLaunch: probe(on) switches the probe (probeGather)");
    if (h.ladder.length !== SCHED_WAYS.length || !SCHED_WAYS.every((w, i) => h.ladder[i] === w)) throw new Error("runSchedLaunch: the handle's ladder must be " + SCHED_WAYS.join(", "));
    const counted = {}; for (const w of SCHED_WAYS) counted[w] = await h.count(w, 0);
    const per = Object.fromEntries(SCHED_WAYS.map((w) => [w, Object.fromEntries(FIELDS6.map((k) => [k, []]))])), cardFrames = Object.fromEntries(SCHED_WAYS.map((w) => [w, []])), cardNulls = Object.fromEntries(SCHED_WAYS.map((w) => [w, 0])), order = [];
    for (let r = 0; r < rounds; r++) {
        const o = schedOrder(r); order.push(o);
        for (const w of o) {
            const b = await schedBlock(h, clock, probe, w, { reps, warmup });
            per[w].step.push(...b.step); per[w].submit.push(...b.submit); per[w].wait.push(...b.wait); cardFrames[w].push(b.frames);
            for (let i = 0; i < reps; i++) { const c = b.card[i]; if (c) { per[w].period.push(c.period); per[w].busy.push(c.busy); per[w].gap.push(c.gap); } else cardNulls[w]++; }
        }
    }
    const med = Object.fromEntries(SCHED_WAYS.map((w) => [w, Object.fromEntries(FIELDS6.map((k) => [k, mid(per[w][k])]))]));
    return { rounds, reps, warmup, counted, order, per, med, cardFrames, cardNulls, cost: med.F1.step - med.B.step, waitCost: med.F1.wait - med.B.wait, submitCost: med.F1.submit - med.B.submit };
}

/** Across launches: the costs, r (page cost, wait cost), the mean submit cost, the F1 gap share per launch and the card-to-page pace ratio per launch and way. Pure. */
export function schedStats(launches) {
    if (!Array.isArray(launches) || launches.length < 2) throw new Error("schedStats: at least two launches");
    const cost = launches.map((x) => x.cost), waitCost = launches.map((x) => x.waitCost), submitCost = launches.map((x) => x.submitCost);
    const gapShare = launches.map((x) => x.med.F1.gap / x.med.F1.period);
    const pace = launches.map((x) => Object.fromEntries(SCHED_WAYS.map((w) => [w, x.med[w].period / x.med[w].step])));
    return { cost, waitCost, submitCost, r: pearson(cost, waitCost), meanSubmitCost: mean(submitCost), gapShare, pace };
}

// ---- the forecasts of register 40 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));

/** The rows of register 40: D1 on any device, D2 to D5 on hardware (r.software false). D6 is the gate's. */
export function forecastRows(r) {
    const th = SCHED_THRESHOLDS, soft = r.software !== false, rows = [], L = r.launches || [], want = SCHED_REGISTERED.launches;
    const okCard = (x) => SCHED_WAYS.every((w) => x.cardNulls[w] === 0 && x.per[w].period.length === x.rounds * x.reps && x.per[w].period.every(Number.isFinite) && x.per[w].gap.every(Number.isFinite));
    rows.push({ id: "D1", text: `all ${want} launches ran; every timed pipelined frame's stamps read a probe and at least two work passes, its period and gap finite`,
        held: L.length === want && L.every((x) => SCHED_WAYS.every((w) => x.counted[w] && x.counted[w].calls === SCHED_CLAIM.calls && x.counted[w].cbs === SCHED_CLAIM.cbs) && okCard(x)),
        detail: `${L.length} launches; timed frames read ` + L.map((x) => SCHED_WAYS.map((w) => x.per[w].period.length).join("+")).join(", ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const st = L.length >= 2 ? schedStats(L) : null;
    hw("D2", "in F1 the card is idle much of the time: in every launch the median gap is at least a third of the median period", () => ({ held: !!st && st.gapShare.every((x) => x >= th.gapShare), detail: st ? st.gapShare.map(f3).join(", ") : "fewer than two launches" }));
    hw("D3", `the card runs at the page's pace: in every launch and way the median card period is within ${100 * th.track} percent of the median page step`, () => ({ held: !!st && st.pace.every((p) => SCHED_WAYS.every((w) => Math.abs(p[w] - 1) <= th.track)), detail: st ? st.pace.map((p) => SCHED_WAYS.map((w) => f3(p[w])).join("/")).join(", ") : "fewer than two launches" }));
    hw("D4", `across the launches the wait cost carries the page's cost: r >= ${th.r}`, () => ({ held: !!st && st.r >= th.r, detail: st ? `r ${f3(st.r)}` : "fewer than two launches" }));
    hw("D5", `the mean submit cost is at most ${th.submit} ms`, () => ({ held: !!st && st.meanSubmitCost <= th.submit, detail: st ? f3(st.meanSubmitCost) + " ms" : "fewer than two launches" }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], R = r.launches[0];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; ${r.launches.length} launches, each a fresh page: ${R.rounds} rounds (B, F1 then F1, B), ${R.warmup} warm-up and ${R.reps} pipelined steps a block, the card's clock on through every block`);
    r.launches.forEach((x, i) => L.push(`  ----  launch ${i + 1}: ` + SCHED_WAYS.map((w) => { const m = x.med[w]; return `${w} step ${f(m.step)} (submit ${f3(m.submit)}, wait ${f(m.wait)}), card period ${f(m.period)}, busy ${f3(m.busy)}, gap ${f(m.gap)}`; }).join("; ") + `; COST ${f(x.cost)} (wait ${f(x.waitCost)}, submit ${f3(x.submitCost)})`));
    if (r.launches.length >= 2) {
        const s = schedStats(r.launches);
        L.push(`  ----  across launches: page cost ${s.cost.map(f).join(", ")}; wait cost ${s.waitCost.map(f).join(", ")} (r ${f3(s.r)}); submit cost mean ${f3(s.meanSubmitCost)}; F1 gap share ${s.gapShare.map(f3).join(", ")}`);
    }
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
