// WebGLEngine/brain/flyClockShape.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyClockShape-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 47.
//
// THE DAY'S SHAPE (stage 20b). Stage 20 (section 46) came out UNDECIDED and its read named three faults in its own registration. This mends those three and nothing else:
//   * A RANDOM PART (jitterOf): each cell's depolarisation takes a seeded draw of +-0.4 mV from the library's own counter hash, so ten seeded days are ten days and not one.
//   * A BAND THE CELLS FIRE GRADED ACROSS (SHAPE.mv): 7.25 to 9.75 mV. 47.2 put the firing floor between 7.00 and 7.25, where 46.2 had read it as 8.0 from whole millivolts.
//   * A PHASE ONLY WHERE A PAPER GIVES ONE (SHAPE.peak, SHAPE.flat): the M and DN1a cells at ZT 0, DN1p at ZT 7, the E cells at ZT 10; the l-LNv and LPN cells held flat all day.
// The oscillator, the cells, the graph, the weight and the model are section 46's, imported from brain/flyClock.mjs. The weight ladder is dropped: 46.5 found its first rung a runaway.
// Pure: no node import, no DOM, no Math.random.
"use strict";
import { LIF_PARAMS, inputsOf, makeState, stepCpuActive, hash3 } from "./lifShiuWgsl.mjs";
import { TASTE, paramsOf } from "./flyTaste.mjs";
import { CLOCK, OSC, mvOf, shapeOf, seedOf } from "./flyClock.mjs";

const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), mean = (l) => l.reduce((s, x) => s + x, 0) / l.length;

/** Section 47.3's fixed choices. The groups, hours, days, steps, weight and bars are section 46's. */
export const SHAPE = Object.freeze({ section: 47, run: "brain/flyDay-stage20b.run.json", stageRun: CLOCK.run, days: 10,
    mv: Object.freeze({ lo: 7.25, hi: 9.75 }), mid: 8.5, jitter: 0.4, salt: 777,
    peak: Object.freeze({ M: 0, DN1A: 0, DN1P: 7, E: 10 }), flat: Object.freeze(["LLNV", "LPN"]), arms: Object.freeze(["WHOLE", "CUT", "FLAT"]),
    bars: Object.freeze({ differ: 8, days: 8, flatDays: 2, held: 1.25 }),
    forecast: Object.freeze({ CELLS: 0.96, DIFFER: 0.95, GRADED: 0.80, CALM: 0.92, "TWO PEAKS": 0.70, EVENING: 0.55, SIESTA: 0.40, CLOCKED: 0.80, HOLDS: 0.55, "E-HELD": 0.80, CLAIM: 0.35 }) });

/** A cell's own jitter at an hour, mV: the counter hash over (the hour's seed, 777, the cell's place), -0.4 to +0.4. */
export const jitterOf = (seed, i) => SHAPE.jitter * (2 * (hash3(seed, SHAPE.salt, i) / 4294967296) - 1);
/** A group's depolarisation at hour h, mV: its phase read off the oscillator's wave into the new band, or the band's midpoint for a group section 47.3 holds flat. */
export function groupMv(wave, group, h) {
    if (SHAPE.flat.includes(group)) return SHAPE.mid;
    if (!(group in SHAPE.peak)) throw new Error(`flyClockShape: ${group} has no phase and is not held flat`);
    return mvOf(wave, group, h, { lo: SHAPE.mv.lo, hi: SHAPE.mv.hi });
}
/** One day's 24 depolarisations a group: { group: [mV an hour] }. `flat` is the FLAT arm: every group at the midpoint, all day. */
export function dayOf(wave, { flat = false } = {}) {
    return Object.fromEntries(Object.keys(CLOCK.types).map((g) => [g, range(0, CLOCK.hours).map((h) => (flat ? SHAPE.mid : groupMv(wave, g, h)))]));
}
/** The hours of every arm, in the run's order: [{ arm, day, h, seed, mv, silence, flat }]. */
export function planOf(wave) {
    const days = { WHOLE: dayOf(wave), CUT: dayOf(wave), FLAT: dayOf(wave, { flat: true }) }, out = [];
    for (const arm of SHAPE.arms) for (let s = 0; s < SHAPE.days; s++) for (let h = 0; h < CLOCK.hours; h++)
        out.push({ arm, day: s, h, seed: seedOf(s, h), mv: Object.fromEntries(Object.keys(CLOCK.types).map((g) => [g, days[arm][g][h]])), silence: arm === "CUT" ? ["DN1P"] : [] });
    return out;
}

/** One hour: one second of his nervous system from rest, each clock cell at its group's depolarisation plus its own jitter. */
export function shapeTrial(net, groups, { mv, silence = [], m }, seed, { steps = CLOCK.steps, jitter = true } = {}) {
    const iExt = new Float64Array(net.n), silenced = new Uint8Array(net.n), p = paramsOf(m);
    for (const [g, v] of Object.entries(mv)) for (const i of groups[g]) iExt[i] = v + (jitter ? jitterOf(seed, i) : 0);
    for (const g of silence) for (const i of groups[g]) silenced[i] = 1;
    const st = makeState(net.n, TASTE.model.slots, p); st.spikes = { push() {} };
    stepCpuActive(net, inputsOf(net.n, { iExt, silenced }, p), st, steps, { seed, p });
    let spikes = 0, fired = 0, finite = true;
    for (let i = 0; i < net.n; i++) { spikes += st.counts[i]; if (st.counts[i]) fired++; if (!Number.isFinite(st.v[i])) finite = false; }
    return { seed, spikes, fired, finite, counts: Object.fromEntries([...Object.keys(CLOCK.types), "CLOCK"].map((g) => [g, groups[g].map((i) => st.counts[i])])) };
}

const SEC = () => CLOCK.steps * LIF_PARAMS.dt_ms / 1000;
/** A group's firing at each hour of a day, Hz a cell. */
export const hzOf = (day, group) => day.map((t) => mean(t.counts[group]) / SEC());
/** A day's total spikes. */
export const spikesOf = (day) => day.reduce((s, t) => s + t.spikes, 0);
/** A group's firing over a whole day, Hz a cell summed over its hours. */
export const overDay = (day, group) => hzOf(day, group).reduce((s, x) => s + x, 0);

/** Section 47.4's rows from the raw run: { whole, rows, claim, shapes, byHour }. */
export function score(run) {
    const B = { ...CLOCK.bars, ...SHAPE.bars }, rows = {}, put = (id, held, said) => { rows[id] = { held, said, forecast: SHAPE.forecast[id] }; };
    const dayOk = (d, s) => d.length === CLOCK.hours && d.every((t, h) => t.h === h && t.seed === seedOf(s, h) && t.finite);
    const armOk = (arm) => Array.isArray(run.arms[arm]) && run.arms[arm].length === SHAPE.days && run.arms[arm].every(dayOk);
    const full = SHAPE.arms.every(armOk), counts = Object.entries(CLOCK.counts).every(([t, k]) => run.cells[t] === k);
    const choices = run.band.lo === SHAPE.mv.lo && run.band.hi === SHAPE.mv.hi && run.band.mid === SHAPE.mid && run.band.jitter === SHAPE.jitter
        && Object.entries(SHAPE.peak).every(([g, z]) => run.phases[g] === z) && String(run.flat) === String(SHAPE.flat) && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    const whole = full && counts && choices && run.graph === CLOCK.graph && run.section === SHAPE.section;
    put("CELLS", whole, `${SHAPE.arms.length * SHAPE.days} days of ${CLOCK.hours} hours, the counts ${counts ? "as" : "NOT as"} registered, the band and phases ${choices ? "as" : "NOT as"} registered`);
    const W = run.arms.WHOLE, Cu = run.arms.CUT, F = run.arms.FLAT, first = spikesOf(W[0]), differ = W.slice(1).filter((d) => spikesOf(d) !== first).length;
    put("DIFFER", differ + 1 >= B.differ, `${differ} of the other ${SHAPE.days - 1} days differ from day 0 in total spikes (${first.toLocaleString("en-US")})`);
    const silentHours = W.flatMap((d, s) => d.flatMap((t, h) => Object.keys(CLOCK.types).filter((g) => t.counts[g].every((x) => x === 0)).map((g) => `${g} at ZT${h} of day ${s}`)));
    put("GRADED", silentHours.length === 0, silentHours.length ? `${silentHours.length} group-hours silent, the first ${silentHours[0]}` : "no group is silent in any hour of any day");
    const every = [...W.flat(), ...Cu.flat(), ...F.flat()], most = Math.max(...every.map((t) => t.spikes));
    put("CALM", most <= B.runaway, `the most ${most.toLocaleString("en-US")} spikes an hour`);
    const shapes = { WHOLE: W.map((d) => shapeOf(hzOf(d, "CLOCK"))), CUT: Cu.map((d) => shapeOf(hzOf(d, "CLOCK"))), FLAT: F.map((d) => shapeOf(hzOf(d, "CLOCK"))) };
    const twoPeaks = shapes.WHOLE.filter((x) => x.peaks).length; put("TWO PEAKS", twoPeaks >= B.days, `${twoPeaks} of ${SHAPE.days} days have a peak hour in both windows`);
    const evening = shapes.WHOLE.filter((x) => x.evening > x.middle).length; put("EVENING", evening >= B.days, `the evening window beats the middle on ${evening} of ${SHAPE.days} days (median evening ${med(shapes.WHOLE.map((x) => x.evening))} Hz, middle ${med(shapes.WHOLE.map((x) => x.middle))})`);
    const rest = shapes.WHOLE.filter((x) => x.ratio !== null && x.ratio <= B.siesta).length; put("SIESTA", rest >= B.days, `${rest} of ${SHAPE.days} days rest at midday (the middle over the lower peak, median ${med(shapes.WHOLE.map((x) => x.ratio))})`);
    const flatPeaks = shapes.FLAT.filter((x) => x.peaks).length; put("CLOCKED", flatPeaks <= B.flatDays, `the flat day has a peak hour in both windows on ${flatPeaks} of ${SHAPE.days} days`);
    const higher = shapes.WHOLE.filter((x, i) => x.ratio !== null && shapes.CUT[i].ratio !== null && shapes.CUT[i].ratio > x.ratio).length;
    put("HOLDS", rows.SIESTA.held ? higher >= B.days : null, `with the DN1p cells silenced the ratio is higher on ${higher} of ${SHAPE.days} days`);
    const lifts = W.map((d, i) => (overDay(d, "E") > 0 ? overDay(Cu[i], "E") / overDay(d, "E") : null)), lifted = lifts.filter((x) => x !== null && x >= B.held).length;
    put("E-HELD", lifted >= B.days, `the cut's E firing is at least ${B.held} times the whole's on ${lifted} of ${SHAPE.days} days (median ${med(lifts)})`);
    const H = (k) => rows[k].held, base = whole && H("DIFFER") && H("CALM");
    return { whole, rows, shapes, byHour: range(0, CLOCK.hours).map((h) => mean(W.map((d) => hzOf(d, "CLOCK")[h]))), lifts,
        claim: !base ? "UNDECIDED" : H("TWO PEAKS") && H("SIESTA") ? (H("CLOCKED") ? "SUPPORTED" : "UNDECIDED") : "REFUTED" };
}
const med = (l) => { const x = l.filter((v) => v !== null && v !== undefined).sort((a, b) => a - b); return x.length ? ((x[(x.length - 1) >> 1] + x[x.length >> 1]) / 2).toFixed(2) : "none"; };
/** The Brier score over the weighed rows and the claim (anything but SUPPORTED counts as not supported). */
export function brierOf({ rows, claim }) { const l = Object.values(rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2); l.push((SHAPE.forecast.CLAIM - (claim === "SUPPORTED" ? 1 : 0)) ** 2); return mean(l); }
