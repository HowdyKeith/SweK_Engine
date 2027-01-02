// WebGLEngine/brain/flyClock.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyClock-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 46.
//
// THE DAY'S CLOCK (stage 20). A connectome has no time in it, so two published things are put together: a molecular oscillator with a day's period, and the male's own clock cells with their synapses.
//   * THE OSCILLATOR (OSC, pnOf, periodOf, waveOf): Goldbeter 1995's five equations for PER, with the parameters section 46.1 names and the source it read them from. Fourth-order Runge-Kutta, 0.001 h, the first 48 h dropped.
//   * THE DAY (dayOf, clockTrial): one oscillator a group, phased by the measured calcium peaks; its state becomes a steady depolarisation between 6 and 9 mV; 24 trials of one second an hour on his whole nervous system.
//   * WHY A CURRENT AND NOT A RATE (46.2): a cell driven by a Poisson rate in Shiu's model is pinned and has no refractory period, so what arrives at it cannot be read off its own firing.
//   * THE ROWS (score) are section 46.4's, worked out from the raw run.
// Pure: no node import, no DOM, no Math.random.
"use strict";
import { LIF_PARAMS, inputsOf, makeState, stepCpuActive } from "./lifShiuWgsl.mjs";
import { TASTE, paramsOf, signOf } from "./flyTaste.mjs";

const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), mean = (l) => l.reduce((s, x) => s + x, 0) / l.length, sum = (l) => l.reduce((s, x) => s + x, 0);

/** Section 46.3's fixed choices. */
export const CLOCK = Object.freeze({ section: 46, file: "vendor/male-cns/clock-circuit.json", run: "brain/flyDay-stage20.run.json",
    graph: "c3429a41188fc932a3e2efebb8081958ab9e23761654947dc267646bc69ec604", bodies: 166700, steps: 10000, hours: 24, days: 10, ladderDays: 2,
    types: Object.freeze({ M: ["s-LNv"], E: ["LNd_b", "LNd_c", "5thsLNv_LNd6"], DN1P: ["DN1pA", "DN1pB"], DN1A: ["DN1a"], LLNV: ["l-LNv"], LPN: ["LPN_a", "LPN_b"] }),
    counts: Object.freeze({ "s-LNv": 8, "l-LNv": 8, "5thsLNv_LNd6": 4, LNd_b: 4, LNd_c: 6, DN1a: 4, DN1pA: 8, DN1pB: 4, LPN_a: 4, LPN_b: 2 }),
    mv: Object.freeze({ lo: 6.0, hi: 9.0 }), peak: Object.freeze({ M: 0, E: 10, DN1P: 7, DN1A: 0, LLNV: 0, LPN: 0 }), ladder: Object.freeze([2, 4, 8, 16]),
    bars: Object.freeze({ fires: 5, runaway: 77453, hours: 12, days: 8, siesta: 0.75, ladder: 1.25, period: Object.freeze([23, 25]), nudged: Object.freeze([20, 28]), nudges: 30, morning: Object.freeze([0, 4]), middle: Object.freeze([5, 9]), evening: Object.freeze([10, 14]) }),
    forecast: Object.freeze({ CELLS: 0.96, PERIOD: 0.93, DIES: 0.55, ROBUST: 0.60, CALM: 0.75, FIRES: 0.70, "TWO PEAKS": 0.45, SIESTA: 0.30, HOLDS: 0.15, LADDER: 0.50, "E-QUIET": 0.55, CLAIM: 0.20 }) });

/** Goldbeter 1995's parameters, as section 46.1 read them (PMC3027063 for the equations, two arXiv papers for Table 1's values; NOT from the paper itself). */
export const OSC = Object.freeze({ vs: 0.76, vm: 0.65, Km: 0.5, ks: 0.38, vd: 0.95, Kd: 0.2, k1: 1.9, k2: 1.3, V1: 3.2, V2: 1.58, V3: 5, V4: 2.5, K1: 2, K2: 2, K3: 2, K4: 2, KI: 1, n: 4 });
export const OSC_START = Object.freeze([0.1, 0.25, 0.25, 0.25, 0.25]), OSC_STEP = 0.001, OSC_SETTLE = 48, OSC_RUN = 240;

/** The five right-hand sides at (R, P0, P1, P2, PN): per mRNA, the three cytosolic forms, the nuclear one. */
export function slopes([R, P0, P1, P2, PN], p = OSC) {
    const mm = (V, K, x) => V * x / (K + x);
    return [p.vs * p.KI ** p.n / (p.KI ** p.n + PN ** p.n) - mm(p.vm, p.Km, R),
        p.ks * R - mm(p.V1, p.K1, P0) + mm(p.V2, p.K2, P1),
        mm(p.V1, p.K1, P0) - mm(p.V2, p.K2, P1) - mm(p.V3, p.K3, P1) + mm(p.V4, p.K4, P2),
        mm(p.V3, p.K3, P1) - mm(p.V4, p.K4, P2) - mm(p.vd, p.Kd, P2) - p.k1 * P2 + p.k2 * PN,
        p.k1 * P2 - p.k2 * PN];
}
/** PN, the nuclear protein, every `every` hours of `hours`, after OSC_SETTLE hours thrown away: { pn, at (the hour of each), h }. Classical fourth-order Runge-Kutta at OSC_STEP. */
export function pnOf(p = OSC, { hours = OSC_RUN, every = 0.01, h = OSC_STEP, settle = OSC_SETTLE } = {}) {
    let y = OSC_START.slice(); const pn = [], at = [], steps = Math.round((settle + hours) / h), keep = Math.max(1, Math.round(every / h)), first = Math.round(settle / h);
    for (let s = 1; s <= steps; s++) {
        const k1 = slopes(y, p), y2 = y.map((v, i) => v + h / 2 * k1[i]), k2 = slopes(y2, p), y3 = y.map((v, i) => v + h / 2 * k2[i]), k3 = slopes(y3, p), y4 = y.map((v, i) => v + h * k3[i]), k4 = slopes(y4, p);
        y = y.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
        if (s >= first && (s - first) % keep === 0) { pn.push(y[4]); at.push((s - first) * h); }
    }
    return { pn, at, h };
}
/** The period of a run of PN in hours, over its peaks (a sample above both its neighbours), or null of fewer than two: { period, peaks, swing }. */
export function periodOf(wave) {
    const { pn, at } = wave, peaks = []; for (let i = 1; i < pn.length - 1; i++) if (pn[i] > pn[i - 1] && pn[i] >= pn[i + 1]) peaks.push(at[i]);
    const gaps = peaks.slice(1).map((t, i) => t - peaks[i]), lo = Math.min(...pn), hi = Math.max(...pn);
    return { period: gaps.length ? mean(gaps) : null, peaks: peaks.length, swing: hi - lo };
}
/** One period of PN scaled to run 0 to 1, the first sample at its peak: [u]. null if it does not oscillate. */
export function waveOf(p = OSC) {
    const w = pnOf(p), { period } = periodOf(w); if (!(period > 0)) return null;
    const n = Math.round(period / 0.01), start = w.pn.length - n - 1; if (start < 0 || n < 4) return null;
    let pk = start; for (let i = start; i < start + n; i++) if (w.pn[i] > w.pn[pk]) pk = i;
    const one = range(0, n).map((i) => w.pn[pk + i >= w.pn.length ? pk + i - n : pk + i]), lo = Math.min(...one), hi = Math.max(...one);
    return hi > lo ? { u: one.map((x) => (x - lo) / (hi - lo)), period } : null;
}
/** A group's depolarisation at hour h, mV: its wave read at (h - its peak hour), scaled into [lo, hi]. */
export function mvOf(wave, group, h, { lo = CLOCK.mv.lo, hi = CLOCK.mv.hi } = {}) {
    const n = wave.u.length, k = Math.round((h - CLOCK.peak[group]) / wave.period * n), u = wave.u[((k % n) + n) % n];
    return lo + (hi - lo) * u;
}
/** The day's 24 depolarisations a group: { group: [mV an hour] }. */
export function dayOf(wave, o = {}) { return Object.fromEntries(Object.keys(CLOCK.peak).map((g) => [g, range(0, CLOCK.hours).map((h) => mvOf(wave, g, h, o))])); }

/** The file's cells as places in a net: { "s-LNv": [i], ..., sign: [i] }. A named cell that is not in the graph: a throw. */
export function groupsOf(file, ids) {
    const at = new Map(Array.from(ids, (x, i) => [String(x), i])), g = {};
    for (const [body, type, , nt] of file.cells) {
        const i = at.get(String(body)); if (i === undefined) throw new Error(`flyClock: body ${body} is not in the graph`);
        (g[type] = g[type] || []).push(i); if (signOf(nt) < 0) (g.inhibiting = g.inhibiting || []).push(i);
    }
    for (const [name, types] of Object.entries(CLOCK.types)) g[name] = types.flatMap((t) => g[t] || []).sort((a, b) => a - b);
    g.CLOCK = Object.values(CLOCK.types).flat().flatMap((t) => g[t] || []).sort((a, b) => a - b);
    return g;
}
/** Every cell's input synapses in the net. */
export function inputsTo(net) { const s = new Float64Array(net.n); for (let e = 0; e < net.E; e++) s[net.col[e]] += Math.abs(net.cnt[e]); return s; }
/** Synapses, with signs, straight from one group onto another, and the edges they lie on. */
export function direct(net, from, to) { const end = new Uint8Array(net.n); for (const i of to) end[i] = 1; let s = 0, e2 = 0; for (const i of from) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) if (end[net.col[e]]) { s += net.cnt[e]; e2++; } return [s, e2]; }
/** Section 31.2's two-step sum, with signs: over every cell x, w(from -> x) w(x -> to) / in(x). */
export function twoStep(net, from, to, into = inputsTo(net)) {
    const w = new Float64Array(net.n), end = new Uint8Array(net.n); for (const i of to) end[i] = 1; for (const i of from) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) w[net.col[e]] += net.cnt[e];
    let s = 0; for (let x = 0; x < net.n; x++) if (w[x] !== 0) { let o = 0; for (let e = net.rowPtr[x]; e < net.rowPtr[x + 1]; e++) if (end[net.col[e]]) o += net.cnt[e]; s += w[x] * o / into[x]; } return s;
}

/** One hour: one second of his nervous system from rest, each clock group held at its own depolarisation. { h, seed, spikes, fired, finite, counts { group: [each cell's spikes] } }. */
export function clockTrial(net, groups, { mv, silence = [], m }, seed, { steps = CLOCK.steps } = {}) {
    const iExt = new Float64Array(net.n), silenced = new Uint8Array(net.n), p = paramsOf(m);
    for (const [g, v] of Object.entries(mv)) for (const i of groups[g]) iExt[i] = v;
    for (const g of silence) for (const i of groups[g]) silenced[i] = 1;
    const st = makeState(net.n, TASTE.model.slots, p); st.spikes = { push() {} };                      // the counts are kept, not the times: a runaway hour has millions
    stepCpuActive(net, inputsOf(net.n, { iExt, silenced }, p), st, steps, { seed, p });
    let spikes = 0, fired = 0, finite = true;
    for (let i = 0; i < net.n; i++) { spikes += st.counts[i]; if (st.counts[i]) fired++; if (!Number.isFinite(st.v[i])) finite = false; }
    return { seed, spikes, fired, finite, counts: Object.fromEntries([...Object.keys(CLOCK.types), "CLOCK"].map((g) => [g, groups[g].map((i) => st.counts[i])])) };
}
/** A day's seed at hour h, as registered: s * 24 + h. */
export const seedOf = (s, h) => s * CLOCK.hours + h;

const SEC = () => CLOCK.steps * LIF_PARAMS.dt_ms / 1000;
/** A group's firing at each hour of a day, Hz a cell. */
export const hzOf = (day, group) => day.map((t) => mean(t.counts[group]) / SEC());
/** A day's shape from the CLOCK cells' hourly rates: { morning, middle, evening, ratio (middle over the lower peak), peaks (a peak hour in each window?) }. */
export function shapeOf(hz) {
    const B = CLOCK.bars, win = ([a, b]) => hz.slice(a, b + 1), m = mean(win(B.morning)), q = mean(win(B.middle)), e = mean(win(B.evening)), n = hz.length;
    const isPeak = (i) => hz[i] > hz[(i - 1 + n) % n] && hz[i] >= hz[(i + 1) % n], peakIn = ([a, b]) => range(a, b + 1).some(isPeak);
    const lower = Math.min(m, e); return { morning: m, middle: q, evening: e, ratio: lower > 0 ? q / lower : null, peaks: peakIn(B.morning) && peakIn(B.evening) };
}

/** Section 46.4's rows from the raw run: { whole, rows { name: { held, said, forecast } }, claim, shapes }. */
export function score(run) {
    const B = CLOCK.bars, rows = {}, put = (id, held, said) => { rows[id] = { held, said, forecast: CLOCK.forecast[id] }; };
    const dayOk = (d) => d.length === CLOCK.hours && d.every((t, h) => t.seed === seedOf(d[0].seed / CLOCK.hours, h) && t.finite);
    const counts = Object.entries(CLOCK.counts).every(([t, k]) => run.cells[t] === k), full = run.whole.length === CLOCK.days && run.cut.length === CLOCK.days && run.whole.every(dayOk) && run.cut.every(dayOk)
        && run.ladder.length === CLOCK.ladder.length && run.ladder.every((r, i) => r.times === CLOCK.ladder[i] && r.whole.length === CLOCK.ladderDays && r.cut.length === CLOCK.ladderDays && r.whole.every(dayOk) && r.cut.every(dayOk));
    const params = Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === 18;
    const whole = full && counts && params && run.graph === CLOCK.graph && run.section === CLOCK.section;
    put("CELLS", whole, `${run.whole.length + run.cut.length + 2 * CLOCK.ladder.length * CLOCK.ladderDays} days of ${CLOCK.hours} hours, the counts ${counts ? "as" : "NOT as"} registered, the 18 parameters ${params ? "as" : "NOT as"} registered`);
    const per = run.osc.period; put("PERIOD", per !== null && per >= B.period[0] && per <= B.period[1], per === null ? "it does not oscillate" : `${per.toFixed(2)} h over ${run.osc.peaks} peaks`);
    const dead = (l) => l.filter((x) => x.period === null || x.peaks < 2); const low = dead(run.osc.vd.filter((x) => x.vd <= 0.2)), high = dead(run.osc.vd.filter((x) => x.vd >= 4));
    put("DIES", low.length > 0 && high.length > 0, `of the low vd ${low.length} of ${run.osc.vd.filter((x) => x.vd <= 0.2).length} stop, of the high ${high.length} of ${run.osc.vd.filter((x) => x.vd >= 4).length}`);
    const kept = run.osc.nudged.filter((x) => x.period !== null && x.period >= B.nudged[0] && x.period <= B.nudged[1]);
    put("ROBUST", kept.length >= B.nudges && run.osc.nudged.length === 36, `${kept.length} of ${run.osc.nudged.length} nudges keep a period of ${B.nudged[0]} to ${B.nudged[1]} h`);
    const everyTrial = [...run.whole.flat(), ...run.cut.flat(), ...run.ladder.flatMap((r) => [...r.whole.flat(), ...r.cut.flat()])], most = Math.max(...everyTrial.map((t) => t.spikes));
    put("CALM", most <= B.runaway, `the most ${most.toLocaleString("en-US")} spikes an hour`);
    const hzW = run.whole.map((d) => hzOf(d, "CLOCK")), hzC = run.cut.map((d) => hzOf(d, "CLOCK")), byHour = range(0, CLOCK.hours).map((h) => mean(hzW.map((d) => d[h])));
    const lit = byHour.filter((x) => x >= B.fires).length; put("FIRES", lit >= B.hours, `${lit} of ${CLOCK.hours} hours at ${B.fires} Hz or more, a cell (the most ${Math.max(...byHour).toFixed(1)} Hz)`);
    const shapes = { whole: hzW.map(shapeOf), cut: hzC.map(shapeOf) }, twoPeaks = shapes.whole.filter((s) => s.peaks).length;
    put("TWO PEAKS", twoPeaks >= B.days, `${twoPeaks} of ${CLOCK.days} days have a peak hour in both windows`);
    const rest = shapes.whole.filter((s) => s.ratio !== null && s.ratio <= B.siesta).length; put("SIESTA", rest >= B.days, `${rest} of ${CLOCK.days} days rest at midday (the middle over the lower peak, median ${median(shapes.whole.map((s) => s.ratio))})`);
    const higher = shapes.whole.filter((s, i) => s.ratio !== null && shapes.cut[i].ratio !== null && shapes.cut[i].ratio > s.ratio).length;
    put("HOLDS", rows.SIESTA.held ? higher >= B.days : null, `with DN1P silenced the ratio is higher on ${higher} of ${CLOCK.days} days`);
    const eOf = (d) => mean(d.map((t) => mean(t.counts.E))), rungs = run.ladder.map((r) => ({ times: r.times, lift: r.whole.map((d, i) => (eOf(r.whole[i]) > 0 ? eOf(r.cut[i]) / eOf(r.whole[i]) : null)), calm: [...r.whole.flat(), ...r.cut.flat()].every((t) => t.spikes <= B.runaway) }));
    const shown = rungs.filter((r) => r.lift.every((x) => x !== null && x >= B.ladder)); put("LADDER", shown.length > 0, rungs.map((r) => `x${r.times} ${r.lift.map((x) => (x === null ? "-" : x.toFixed(2))).join("/")}`).join(", "));
    const calmRungs = rungs.filter((r) => r.calm), top = calmRungs.length ? run.ladder[rungs.indexOf(calmRungs[calmRungs.length - 1])] : null;
    const perCell = top ? [mean(top.whole.map((d) => mean(d.map((t) => mean(t.counts.E))))), mean(top.whole.map((d) => mean(d.map((t) => mean(t.counts.M)))))] : null;
    put("E-QUIET", top ? perCell[0] < perCell[1] : null, top ? `at x${top.times}: E ${perCell[0].toFixed(1)} spikes a cell an hour, M ${perCell[1].toFixed(1)}` : "no rung stayed calm");
    const H = (k) => rows[k].held, base = whole && H("PERIOD") && H("CALM") && H("FIRES");
    return { whole, rows, shapes, byHour, claim: !base ? "UNDECIDED" : H("TWO PEAKS") && H("SIESTA") ? "SUPPORTED" : "REFUTED" };
}
const median = (l) => { const x = l.filter((v) => v !== null).sort((a, b) => a - b); return x.length ? ((x[(x.length - 1) >> 1] + x[x.length >> 1]) / 2).toFixed(2) : "none"; };
/** The Brier score over the weighed rows and the claim (anything but SUPPORTED counts as not supported). */
export function brierOf({ rows, claim }) { const l = Object.values(rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2); l.push((CLOCK.forecast.CLAIM - (claim === "SUPPORTED" ? 1 : 0)) ** 2); return mean(l); }
export const totalOf = (l) => sum(l);
