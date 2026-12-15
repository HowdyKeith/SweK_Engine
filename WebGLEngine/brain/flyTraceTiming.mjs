// WebGLEngine/brain/flyTraceTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTrace-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 44 (committed at 5fd0582cd, before this file existed).
//
// READING THE BROWSER. Three launches, each a fresh page holding two brain/flyEyeFrame.mjs modules with 1024 bodies -- MF (heard, the default) and MFoff (hear: false) -- run in rounds of pipelined blocks, every
// step marking itself (`swek:b<block>:<way>:<i>:submit` before its submit, `...:collected` after its collect), the whole run traced by tools/ship/webgpuHarness.mjs's `trace` (Chromium's own trace). Read from the
// trace per timed step: the GPU process's POLLING INTERVAL (the gaps between WebGPUDecoderImpl::PerformPollingWork events in the block), the RESUME (the collected mark minus the last
// WebGPUImplementation::OnGpuControlReturnData before it), the polls in the step. Pure: the page side (traceBlock, runTraceLaunch) takes injected modules; the trace side (analyzeTrace) takes plain events.
// NOTHING IS ASSERTED ON TIME.
"use strict";

export const TRACE_REGISTERED = Object.freeze({ size: 256, bodies: 1024, launches: 3, rounds: 2, reps: 10, warmup: 2, frames: 6, advance: 1.5 });
export const TRACE_WAYS = Object.freeze(["MF", "MFoff"]);
export const TRACE_OF = Object.freeze({ MF: Object.freeze({ hear: true }), MFoff: Object.freeze({ hear: false }) });
export const POLL = "WebGPUDecoderImpl::PerformPollingWork", RETURN = "WebGPUImplementation::OnGpuControlReturnData";
/** What the harness is asked to trace. */
export const TRACE_SPEC = Object.freeze({ categories: Object.freeze(["disabled-by-default-gpu.dawn", "blink.user_timing"]), names: Object.freeze([POLL, RETURN]), prefix: "swek:" });
export const TRACE_THRESHOLDS = Object.freeze({ pollRatio: 2, pollLo: 0.5, pollHi: 5, resume: 0.3, effect: 0.4 });

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };
const mid = (a) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), n = s.length, m = n >> 1; return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

/** The order of round r: MF, MFoff on even rounds, MFoff, MF on odd. */
export const traceOrder = (r) => (r % 2 === 0 ? ["MF", "MFoff"] : ["MFoff", "MF"]);
/** A step's mark name. */
export const markName = (b, w, i, what) => `swek:b${b}:${w}:${i}:${what}`;

/**
 * One marked pipelined block on module `m` over `flight`: warmup + reps steps, frame i mod length; each step marks `submit`, submits, collects the frame before, marks `collected`; the last flushed. `mark(name)` and
 * `now()` are the page's (performance.mark, performance.now). Returns the timed steps' ms.
 */
export async function traceBlock(m, flight, { b, w, reps, warmup, mark, now }) {
    const steps = []; let prev = null;
    try {
        for (let i = 0; i < warmup + reps; i++) {
            mark(markName(b, w, i, "submit")); const a = now(); const t = await m.submit(flight[i % flight.length]); if (prev) await m.collect(prev); prev = t; const c = now(); mark(markName(b, w, i, "collected"));
            if (i >= warmup) steps.push(c - a);
        }
    } finally { if (prev) await m.collect(prev); }
    return steps;
}

/** One launch's page side: `rounds` rounds in traceOrder of marked blocks. Returns { rounds, reps, warmup, blocks: [{ b, w }], steps: { w: [ms] }, order }. */
export async function runTraceLaunch({ modules, flights, mark, now, rounds = TRACE_REGISTERED.rounds, reps = TRACE_REGISTERED.reps, warmup = TRACE_REGISTERED.warmup }) {
    whole("runTraceLaunch", "rounds", rounds, 1); whole("runTraceLaunch", "reps", reps, 1); whole("runTraceLaunch", "warmup", warmup, 1);
    for (const w of TRACE_WAYS) { if (!modules || !modules[w]) throw new Error("runTraceLaunch: way " + w + " needs a fly-eye frame module"); if (!flights || !Array.isArray(flights[w]) || !flights[w].length) throw new Error("runTraceLaunch: way " + w + " needs a flight"); }
    if (typeof mark !== "function" || typeof now !== "function") throw new Error("runTraceLaunch: mark(name) and now() are the page's performance.mark and performance.now");
    const blocks = [], steps = { MF: [], MFoff: [] }, order = []; let b = 0;
    for (let r = 0; r < rounds; r++) { const o = traceOrder(r); order.push(o); for (const w of o) { steps[w].push(...(await traceBlock(modules[w], flights[w], { b, w, reps, warmup, mark, now }))); blocks.push({ b, w }); b++; } }
    return { rounds, reps, warmup, blocks, steps, order };
}

/**
 * The trace side: `events` ([{ name, ph, ts (microseconds), ... }] as the harness keeps them), `page` (runTraceLaunch's result). Per block, the timed steps' window (the first timed submit mark to the last timed
 * collected mark); the polls in it and their intervals; per timed step the resume (its collected mark minus the last return at or after its submit mark and before the collected one; null when there is none) and
 * its polls. Returns { perWay: { w: { intervals, resumes, polls, nIntervals, nResumes, missingMarks, noReturn, blocksWithPolls, blocksWithReturns, blocks } }, med: { w: { interval, resume, polls, step } } }. Times in ms. Pure.
 */
export function analyzeTrace(events, page) {
    if (!Array.isArray(events)) throw new Error("analyzeTrace: events -- the harness's trace.events");
    const marks = new Map(); for (const e of events) if (typeof e.name === "string" && e.name.startsWith("swek:")) marks.set(e.name, e.ts);
    const polls = events.filter((e) => e.name === POLL).map((e) => e.ts).sort((x, y) => x - y), rets = events.filter((e) => e.name === RETURN).map((e) => e.ts).sort((x, y) => x - y);
    const perWay = Object.fromEntries(TRACE_WAYS.map((w) => [w, { intervals: [], resumes: [], polls: [], missingMarks: 0, noReturn: 0, blocksWithPolls: 0, blocksWithReturns: 0, blocks: 0 }]));
    for (const { b, w } of page.blocks) {
        const P = perWay[w]; P.blocks++;
        const t0 = marks.get(markName(b, w, page.warmup, "submit")), t1 = marks.get(markName(b, w, page.warmup + page.reps - 1, "collected"));
        for (let i = page.warmup; i < page.warmup + page.reps; i++) {
            const s = marks.get(markName(b, w, i, "submit")), c = marks.get(markName(b, w, i, "collected"));
            if (s === undefined || c === undefined) { P.missingMarks++; continue; }
            const back = rets.filter((x) => x >= s && x < c);
            if (back.length) P.resumes.push((c - back[back.length - 1]) / 1000); else P.noReturn++;
            P.polls.push(polls.filter((x) => x >= s && x < c).length);
        }
        if (t0 === undefined || t1 === undefined) continue;
        const inBlock = polls.filter((x) => x >= t0 && x <= t1);
        if (inBlock.length) P.blocksWithPolls++;
        if (rets.some((x) => x >= t0 && x <= t1)) P.blocksWithReturns++;
        for (let k = 1; k < inBlock.length; k++) P.intervals.push((inBlock[k] - inBlock[k - 1]) / 1000);
    }
    for (const w of TRACE_WAYS) { perWay[w].nIntervals = perWay[w].intervals.length; perWay[w].nResumes = perWay[w].resumes.length; }
    const med = Object.fromEntries(TRACE_WAYS.map((w) => [w, { interval: mid(perWay[w].intervals), resume: mid(perWay[w].resumes), polls: mid(perWay[w].polls), step: mid(page.steps[w] || []) }]));
    return { perWay, med };
}

/** An analysis without its lists (the intervals, resumes and polls per step), keeping their counts and the medians: what a launch carries in the JSON line (a launch holds thousands of intervals). Pure. */
export function compactAnalysis(an) {
    return { perWay: Object.fromEntries(TRACE_WAYS.map((w) => { const { intervals, resumes, polls, ...rest } = an.perWay[w]; return [w, rest]; })), med: an.med };
}

// ---- the forecasts of register 44 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));

/** The rows of register 44: R1 on any device, R2 to R5 on hardware (r.software false). R6 is the gate's. r = { software, launches: [{ page, trace: { kept, total, error? }, an: analyzeTrace }] }. */
export function forecastRows(r) {
    const th = TRACE_THRESHOLDS, soft = r.software !== false, rows = [], L = r.launches || [], want = TRACE_REGISTERED.launches;
    const okL = (x) => x.trace && !x.trace.error && x.an && TRACE_WAYS.every((w) => { const p = x.an.perWay[w]; return p.missingMarks === 0 && p.blocks === x.page.rounds && p.blocksWithPolls === p.blocks && p.blocksWithReturns === p.blocks; });
    rows.push({ id: "R1", text: `the trace was captured in all ${want} launches; every timed step's two marks are in it; every block holds at least one PerformPollingWork and one OnGpuControlReturnData`, held: L.length === want && L.every(okL),
        detail: `${L.length} launches; ` + L.map((x) => (x.trace ? `${x.trace.kept} kept of ${x.trace.total}${x.trace.error ? " ERROR " + x.trace.error : ""}` : "no trace") + (x.an ? "; " + TRACE_WAYS.map((w) => `${w} marks missing ${x.an.perWay[w].missingMarks}, blocks with polls ${x.an.perWay[w].blocksWithPolls}/${x.an.perWay[w].blocks}, with returns ${x.an.perWay[w].blocksWithReturns}/${x.an.perWay[w].blocks}`).join(", ") : "")).join(" | ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const M = (w, k) => L.map((x) => x.an.med[w][k]);
    hw("R2", `unheard, the GPU process polls at least ${th.pollRatio} x as far apart: median interval(MFoff) >= ${th.pollRatio} x (MF), every launch`, () => ({ held: L.length > 0 && L.every((x) => x.an.med.MFoff.interval >= th.pollRatio * x.an.med.MF.interval), detail: L.map((x) => `${f3(x.an.med.MFoff.interval)} against ${f3(x.an.med.MF.interval)}`).join("; ") + " ms" }));
    hw("R3", `unheard, the polling interval's median lies between ${th.pollLo} and ${th.pollHi} ms in every launch`, () => ({ held: L.length > 0 && M("MFoff", "interval").every((v) => v >= th.pollLo && v <= th.pollHi), detail: M("MFoff", "interval").map(f3).join(", ") + " ms" }));
    hw("R4", `the page resumes promptly: the median resume is at most ${th.resume} ms, both ways, every launch`, () => ({ held: L.length > 0 && L.every((x) => TRACE_WAYS.every((w) => x.an.med[w].resume <= th.resume)), detail: L.map((x) => TRACE_WAYS.map((w) => `${w} ${f3(x.an.med[w].resume)}`).join(" ")).join("; ") + " ms" }));
    hw("R5", `under tracing, 41.3's effect repeats: mean step(MFoff) - step(MF) >= ${th.effect} ms`, () => { const d = L.map((x) => x.an.med.MFoff.step - x.an.med.MF.step); return { held: L.length > 0 && mean(d) >= th.effect, detail: `${d.map(f).join(", ")}: mean ${f3(L.length ? mean(d) : NaN)} ms` }; });
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], R = r.launches[0].page;
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; ${r.launches.length} launches, each a fresh page of two modules (MF heard, MFoff not), traced: ${R.rounds} rounds, ${R.warmup} warm-up and ${R.reps} pipelined steps a block`);
    r.launches.forEach((x, i) => L.push(`  ----  launch ${i + 1}: trace ${x.trace ? x.trace.kept : 0} events kept of ${x.trace ? x.trace.total : 0}; ` + TRACE_WAYS.map((w) => { const m = x.an.med[w], p = x.an.perWay[w]; return `${w} step ${f(m.step)}, polling interval ${f3(m.interval)} (${p.nIntervals}), polls a step ${f(m.polls)}, resume ${f3(m.resume)} (${p.nResumes}; no return ${p.noReturn})`; }).join("; ")));
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
