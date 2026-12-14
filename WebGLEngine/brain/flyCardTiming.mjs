// WebGLEngine/brain/flyCardTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyCard-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 39 (committed at 8993c3313, before this file existed).
//
// THE CARD'S STATE. 2z's launches (B, F1, F2; rounds with F1 and F2 swapped; pipelined blocks: brain/flyPairTiming.mjs) plus STAMPED LONE FRAMES after every block: the pass clock on (brain/flyPassClock.mjs), a PROBE
// -- an empty compute pass in a command buffer of its own -- put first in the gather's submit, then the atlas frame (unstamped: the engine's device makes it), then the gather's own compute passes, stamped WORK.
// Per stamped frame: the RENDER span (first work begin - probe end: the card's time for the atlas frame) and the COMPUTE span (last work end - first work begin: fixed work, a probe of the card's speed).
// Across launches: the page's cost against the card's render span (Pearson r), the compute span's spread, cheap launches against dear. Pure but for ./flyManyTiming.mjs and ./flyPairTiming.mjs. NOTHING IS
// ASSERTED ON TIME.
"use strict";
import { manyStats, pipeBlock } from "./flyManyTiming.mjs";
import { PAIR_REGISTERED, PAIR_WAYS, PAIR_FIELDS, roundOrder } from "./flyPairTiming.mjs";

/** Register 39's configuration: 2z's, and 3 stamped lone frames after every block. */
export const CARD_REGISTERED = Object.freeze({ ...PAIR_REGISTERED, stamped: 3 });
export const CARD_WAYS = PAIR_WAYS;
export const CARD_FIELDS = PAIR_FIELDS;
/** The thresholds of register 39. */
export const CARD_THRESHOLDS = Object.freeze({ r: 0.6, speedRatio: 1.2, gain: 0.5, cost: 0.5 });
export const CARD_CLAIM = Object.freeze({ calls: 1, cbs: 2 });

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };
const mid = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length, m = n >> 1; return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

/** One stamped frame's stamps ([{ label, begin, end }], readStamps) as { render, compute, works }, or null when there is no probe, fewer than two work passes, or a stamp that is not a number. Pure. */
export function spansOf(stamps) {
    if (!Array.isArray(stamps)) return null;
    const probe = stamps.filter((s) => s.label === "probe"), work = stamps.filter((s) => s.label === "work");
    if (probe.length !== 1 || work.length < 2 || ![...probe, ...work].every((s) => Number.isFinite(s.begin) && Number.isFinite(s.end))) return null;
    const first = Math.min(...work.map((s) => s.begin)), last = Math.max(...work.map((s) => s.end));
    return { render: first - probe[0].end, compute: last - first, works: work.length };
}

/** Pearson's r of two equal-length lists (NaN when either does not vary). Pure. */
export function pearson(xs, ys) {
    if (!Array.isArray(xs) || !Array.isArray(ys) || xs.length !== ys.length || xs.length < 2) throw new Error("pearson: two lists of the same length, at least two");
    const mx = mean(xs), my = mean(ys);
    let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < xs.length; i++) { const a = xs[i] - mx, b = ys[i] - my; sxy += a * b; sxx += a * a; syy += b * b; }
    return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : NaN;
}

/**
 * The gather, wrapped so that while `probing` is on its submit puts `makeProbe()` (a command buffer holding one empty compute pass, made on the clock's device) FIRST in `before`. Returns { gather, probe(on) }.
 * Off, submit passes through untouched.
 */
export function probeGather(gather, makeProbe) {
    if (!gather || typeof gather.submit !== "function") throw new Error("probeGather: a gather with submit()");
    if (typeof makeProbe !== "function") throw new Error("probeGather: makeProbe() returns the probe's command buffer");
    let on = false;
    const g = Object.create(gather);
    g.submit = (o = {}) => (on ? gather.submit({ ...o, before: [makeProbe(), ...(o.before || [])] }) : gather.submit(o));
    return { gather: g, probe: (x) => { on = !!x; } };
}

/** One stamped lone frame of way w, frame k: labels probe then work, the clock on, the probe on, submit and collect, both off, the stamps read. Returns spansOf(stamps). */
export async function stampedLone(h, clock, probe, w, k) {
    clock.labels(["probe", "work"]); clock.on(); probe(true);
    try { await h.collect(await h.submit(w, k)); } finally { clock.off(); probe(false); }
    return spansOf(await clock.readStamps());
}

/**
 * One launch on `h` (flyManyTiming.makeManyHandle, ladder CARD_WAYS, its gather from probeGather), `clock` (flyPassClock) and `probe` (probeGather's switch), `levels(w)`: every way counted and its levels read; then
 * `rounds` rounds in roundOrder, each way a pipelined block then `stamped` stamped lone frames. Returns { rounds, reps, warmup, stamped, counted, levels, order, pipe, perRound, gain, cost, spans: { w: [spans] },
 * render: { w: median }, compute: { w: median } }.
 */
export async function runCardLaunch(h, { clock, probe, levels, rounds = CARD_REGISTERED.rounds, reps = CARD_REGISTERED.reps, warmup = CARD_REGISTERED.warmup, stamped = CARD_REGISTERED.stamped } = {}) {
    whole("runCardLaunch", "rounds", rounds, 1); whole("runCardLaunch", "reps", reps, 1); whole("runCardLaunch", "warmup", warmup, 0); whole("runCardLaunch", "stamped", stamped, 1);
    if (!clock || typeof clock.readStamps !== "function") throw new Error("runCardLaunch: a pass clock (brain/flyPassClock.mjs)");
    if (typeof probe !== "function") throw new Error("runCardLaunch: probe(on) switches the probe (probeGather)");
    if (typeof levels !== "function") throw new Error("runCardLaunch: levels(way) reads a way's instances per level");
    if (h.ladder.length !== CARD_WAYS.length || !CARD_WAYS.every((w, i) => h.ladder[i] === w)) throw new Error("runCardLaunch: the handle's ladder must be " + CARD_WAYS.join(", "));
    const counted = {}, lev = {};
    for (const w of CARD_WAYS) { counted[w] = await h.count(w, 0); lev[w] = await levels(w); }
    const pooled = Object.fromEntries(CARD_WAYS.map((w) => [w, []])), perRound = Object.fromEntries(CARD_WAYS.map((w) => [w, []])), spans = Object.fromEntries(CARD_WAYS.map((w) => [w, []])), order = [];
    for (let r = 0; r < rounds; r++) {
        const o = roundOrder(r); order.push(o);
        for (const w of o) {
            const ms = await pipeBlock(h, w, { reps, warmup }); pooled[w].push(...ms); perRound[w].push(manyStats(ms).median);
            for (let i = 0; i < stamped; i++) spans[w].push(await stampedLone(h, clock, probe, w, i % h.F));
        }
    }
    const pipe = Object.fromEntries(CARD_WAYS.map((w) => [w, manyStats(pooled[w])]));
    const good = (w) => spans[w].filter(Boolean);
    const render = Object.fromEntries(CARD_WAYS.map((w) => [w, good(w).length ? mid(good(w).map((s) => s.render)) : NaN]));
    const compute = Object.fromEntries(CARD_WAYS.map((w) => [w, good(w).length ? mid(good(w).map((s) => s.compute)) : NaN]));
    return { rounds, reps, warmup, stamped, counted, levels: lev, order, pipe, perRound, gain: pipe.F1.median - pipe.F2.median, cost: pipe.F1.median - pipe.B.median, spans, render, compute };
}

/** Across launches: per launch the page's cost and gain, the card's F1 - B and F1 - F2 render spans and way B's compute span; then r, the compute ratio, the means, and cheap against dear. Pure. */
export function cardStats(launches) {
    if (!Array.isArray(launches) || launches.length < 2) throw new Error("cardStats: at least two launches");
    const cost = launches.map((x) => x.cost), gain = launches.map((x) => x.gain);
    const cardCost = launches.map((x) => x.render.F1 - x.render.B), cardGain = launches.map((x) => x.render.F1 - x.render.F2), speed = launches.map((x) => x.compute.B);
    const byCost = launches.map((_, i) => i).sort((a, b) => cost[a] - cost[b] || a - b), half = launches.length >> 1;
    const cheap = byCost.slice(0, half), dear = byCost.slice(launches.length - half);
    return { cost, gain, cardCost, cardGain, speed, r: pearson(cardCost, cost), speedRatio: Math.max(...speed) / Math.min(...speed), meanCardCost: mean(cardCost), meanCardGain: mean(cardGain),
        cheap, dear, cheapSpeed: mean(cheap.map((i) => speed[i])), dearSpeed: mean(dear.map((i) => speed[i])) };
}

// ---- the forecasts of register 39 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));

/** The rows of register 39: C1 on any device, C2 to C6 on hardware (r.software false). C7 is the gate's. r = { software, launches: [runCardLaunch] }. */
export function forecastRows(r) {
    const th = CARD_THRESHOLDS, soft = r.software !== false, rows = [], L = r.launches || [], want = CARD_REGISTERED.launches;
    const okSpans = (x) => CARD_WAYS.every((w) => Array.isArray(x.spans[w]) && x.spans[w].length === x.rounds * x.stamped && x.spans[w].every((s) => s && s.works >= 2 && Number.isFinite(s.render) && Number.isFinite(s.compute)));
    rows.push({ id: "C1", text: `all ${want} launches ran, every way ${CARD_CLAIM.calls} call and ${CARD_CLAIM.cbs} buffers, every stamped frame a probe and at least two work passes with finite spans`,
        held: L.length === want && L.every((x) => CARD_WAYS.every((w) => x.counted[w] && x.counted[w].calls === CARD_CLAIM.calls && x.counted[w].cbs === CARD_CLAIM.cbs) && okSpans(x)),
        detail: `${L.length} launches; stamped frames read ` + L.map((x) => CARD_WAYS.map((w) => (x.spans[w] || []).filter(Boolean).length).reduce((a, b) => a + b, 0)).join(", ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const st = L.length >= 2 ? cardStats(L) : null;
    hw("C2", `the card's F1 - B render span correlates with the page's F1 - B cost: r >= ${th.r}`, () => ({ held: !!st && st.r >= th.r, detail: st ? `r ${f3(st.r)}` : "fewer than two launches" }));
    hw("C3", `the fixed compute span (way B) varies across launches: max / min >= ${th.speedRatio}`, () => ({ held: !!st && st.speedRatio >= th.speedRatio, detail: st ? `${st.speed.map(f3).join(", ")} ms: ratio ${f3(st.speedRatio)}` : "fewer than two launches" }));
    hw("C4", `the mean F1 - F2 render span is at least ${th.gain} ms`, () => ({ held: !!st && st.meanCardGain >= th.gain, detail: st ? f(st.meanCardGain) + " ms" : "fewer than two launches" }));
    hw("C5", `the mean F1 - B render span is at least ${th.cost} ms`, () => ({ held: !!st && st.meanCardCost >= th.cost, detail: st ? f(st.meanCardCost) + " ms" : "fewer than two launches" }));
    hw("C6", "the cheaper half of the launches (by the page's cost) has a lower mean compute span than the dearer half", () => ({ held: !!st && st.cheapSpeed < st.dearSpeed, detail: st ? `cheap ${f3(st.cheapSpeed)}, dear ${f3(st.dearSpeed)} ms` : "fewer than two launches" }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], R = r.launches[0];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; ${r.launches.length} launches, each a fresh page: ${R.rounds} rounds (B, then F1 and F2 swapped), ${R.warmup} warm-up and ${R.reps} pipelined steps a block, then ${R.stamped} stamped lone frames`);
    r.launches.forEach((x, i) => L.push(`  ----  launch ${i + 1}: page medians B ${f(x.pipe.B.median)}, F1 ${f(x.pipe.F1.median)}, F2 ${f(x.pipe.F2.median)} (cost ${f(x.cost)}, gain ${f(x.gain)}); card render spans B ${f3(x.render.B)}, F1 ${f3(x.render.F1)}, F2 ${f3(x.render.F2)}; compute spans B ${f3(x.compute.B)}, F1 ${f3(x.compute.F1)}, F2 ${f3(x.compute.F2)}`));
    if (r.launches.length >= 2) {
        const s = cardStats(r.launches);
        L.push(`  ----  the card against the page: F1 - B render ${s.cardCost.map(f3).join(", ")} against cost ${s.cost.map(f).join(", ")} (r ${f3(s.r)}); F1 - F2 render mean ${f3(s.meanCardGain)}; compute (B) ${s.speed.map(f3).join(", ")} (max / min ${f3(s.speedRatio)}); cheap launches ${s.cheap.map((i) => i + 1).join(", ")} compute ${f3(s.cheapSpeed)}, dear ${s.dear.map((i) => i + 1).join(", ")} ${f3(s.dearSpeed)}`);
    }
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
