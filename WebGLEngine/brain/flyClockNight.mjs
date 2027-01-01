// WebGLEngine/brain/flyClockNight.mjs -- STAGE 20f (brain/FLY_DAY_DEMO_WIP.md section 51): DO THE DN1p CELLS HOLD THE NIGHT QUIET?
// Section 50 asked whether they CARVE the day and the answer was no. Laying stage 20d's and 20e's runs out day by day showed why 50.5's surviving half was still too big: the window ratio pools a busiest six-hour mean over a quietest one across ALL of an arm's days, so one day
// whose night is nearly empty sets the denominator for the lot. Paired within a day the cut takes depth off on 5 of 7 days and adds it on 2; the NIGHT RISE is paired on 7 of 7. So this stage measures differences taken within a day -- night rise and depth loss, each arm against the
// clock arm on the SAME day and the same seeds -- and counts their SIGN. A difference cancels what varies between days, and a sign needs no magnitude, which is what 47.5's peak counts, 48.5's single-hour ratios and 50.5's pooled-ratio bar were each caught by.
// The days are 12 to 17, seeds 288 to 431. Stages 20c, 20d and 20e spent 0 to 287 between them and `score` refuses a run carrying any of them.
"use strict";
import { CLOCK, OSC, waveOf } from "./flyClock.mjs";
import { SHAPE, groupMv, jitterOf } from "./flyClockShape.mjs";
import { OUT, readOutOf } from "./flyClockOut.mjs";
import { DAY, agreementOf, windowsOf, corrOf } from "./flyClockDay.mjs";
import * as T from "./flyTaste.mjs";
import * as L from "./lifShiuWgsl.mjs";

export const NIGHT = Object.freeze({
    section: 51,
    run: "brain/flyDay-stage20f.run.json",
    days: Object.freeze([12, 13, 14, 15, 16, 17]),            // seeds 288 to 431
    spent: Object.freeze({ lo: 0, hi: 287 }),                 // what stages 20c, 20d and 20e spent between them
    armDays: Object.freeze({ WHOLE: 6, CUT: 6, OTHER: 6, FLAT: 3, TONE: 1 }),
    silence: Object.freeze({ WHOLE: [], CUT: ["DN1pA", "DN1pB"], OTHER: ["s-LNv", "LNd_b"], FLAT: [], TONE: [] }),
    bars: Object.freeze({
        reaches: 1.0, calm: 2000000, agrees: 0.40, disagrees: 0.20,
        nightDays: 5,        // NIGHT RISES: the cut's night is above the clock's on at least this many of six days
        nightSize: 0.50,     // NIGHT SIZE: the median of those six rises, Hz a cell
        matchedDays: 4,      // MATCHED DOESN'T: the matched twelve raise it on at most this many of six
        depthDays: 4,        // DEPTH DOESN'T: the cut lowers the same-day depth on at most this many of six
        liftDays: 5,         // CUT LIFTS
    }),
    forecast: Object.freeze({
        CELLS: 0.96, "SILENT TONE": 0.90, REACHES: 0.85, CALM: 0.85, "DAY AGAIN": 0.70,
        "NIGHT RISES": 0.80, "NIGHT SIZE": 0.70, "MATCHED DOESN'T": 0.60, "MATCHED IS SMALLER": 0.75,
        "DEPTH DOESN'T": 0.55, "CUT LIFTS": 0.80, "FLAT UNSHAPED": 0.85, CLAIM: 0.55,
    }),
});

export const armsOf = () => Object.keys(NIGHT.armDays);
export const cutSize = (arm) => NIGHT.silence[arm].reduce((a, g) => a + CLOCK.counts[g], 0);
export const seedOf = (day, h) => day * 24 + h;

export function planOf() {
    const out = [];
    for (const arm of armsOf()) for (const day of NIGHT.days.slice(0, NIGHT.armDays[arm])) for (let h = 0; h < CLOCK.hours; h++) out.push({ arm, day, h, seed: seedOf(day, h) });
    return out;
}

// The currents of one hour, arm by arm. Identical to section 50's: the tone on every non-clock cell, the clock's day on the clock (or the band's midpoint for FLAT, or nothing for TONE), then the arm's own cells switched off.
export function currentsOf(wave, arm, h, groups, n, seed) {
    if (!NIGHT.silence[arm]) throw new Error(`flyClockNight: ${arm} is not one of the registered arms`);
    const iExt = new Float32Array(n).fill(OUT.tone), silenced = new Uint8Array(n);
    if (arm !== "TONE") for (const name of Object.keys(CLOCK.types)) {
        const v = arm === "FLAT" ? SHAPE.mid : groupMv(wave, name, h);
        for (const i of groups[name]) iExt[i] = v + jitterOf(seed, i);
    }
    for (const g of NIGHT.silence[arm]) for (const i of groups[g]) silenced[i] = 1;
    return { iExt, silenced };
}

export function nightTrial(net, groups, readOut, { wave, arm, h, m }, seed) {
    const { iExt, silenced } = currentsOf(wave, arm, h, groups, net.n, seed);
    const p = T.paramsOf(m), st = L.makeState(net.n, T.TASTE.model.slots, p);
    st.spikes = { push() {} };
    L.stepCpuActive(net, L.inputsOf(net.n, { iExt, silenced }, p), st, CLOCK.steps, { seed, p });
    const secs = (CLOCK.steps * L.LIF_PARAMS.dt_ms) / 1000;
    let spikes = 0, fired = 0, finite = true;
    for (let i = 0; i < net.n; i++) { const c = st.counts[i]; if (!Number.isFinite(c)) finite = false; spikes += c; if (c > 0) fired++; }
    const hz = {};
    for (const g of OUT.groups) hz[g] = readOut[g].reduce((a, i) => a + st.counts[i], 0) / readOut[g].length / secs;
    hz.CLOCK = groups.CLOCK.reduce((a, i) => a + st.counts[i], 0) / groups.CLOCK.length / secs;
    return { spikes, fired, finite, hz };
}

// THE TWO PAIRED MEASURES. Each takes one day of an arm and one day of the clock arm -- the SAME day, the same 24 seeds -- and returns a difference in Hz a cell, never a ratio.
export const depthOf = (day, g = "DN") => { const w = windowsOf([day], g); return Math.max(w.morning, w.middle, w.evening, w.night) - Math.min(w.morning, w.middle, w.evening, w.night); };
export const nightRise = (base, other, g = "DN") => windowsOf([other], g).night - windowsOf([base], g).night;
export const depthLoss = (base, other, g = "DN") => depthOf(base, g) - depthOf(other, g);
export const medianOf = (l) => { if (!l.length) return null; const s = [...l].sort((a, b) => a - b), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };

// Pairs an arm's days against the clock arm's, day for day, and says how many rose, how many fell and by how much.
export function pairedOf(arms, arm, g = "DN") {
    const base = arms.WHOLE, mine = arms[arm], k = Math.min(base.length, mine.length);
    const rises = [], losses = [];
    for (let i = 0; i < k; i++) { rises.push(nightRise(base[i], mine[i], g)); losses.push(depthLoss(base[i], mine[i], g)); }
    return { days: k, rises, losses, rose: rises.filter((x) => x > 0).length, lost: losses.filter((x) => x > 0).length, medianRise: medianOf(rises), medianLoss: medianOf(losses) };
}

export function score(run) {
    const A = run.arms, F = NIGHT.forecast, B = NIGHT.bars;
    const seeds = Object.values(A).flat(2).map((x) => x.seed);
    const fresh = seeds.every((s) => s > NIGHT.spent.hi) && Math.min(...seeds) === 288 && Math.max(...seeds) === 431;
    const shapedRun = run.section === NIGHT.section && String(run.days) === String(NIGHT.days) && JSON.stringify(run.armDays) === JSON.stringify({ ...NIGHT.armDays })
        && armsOf().every((a) => A[a] && A[a].length === NIGHT.armDays[a] && A[a].every((d) => d.length === CLOCK.hours && d.every((x, h) => x.h === h)))
        && planOf().every((j) => A[j.arm][NIGHT.days.indexOf(j.day)][j.h].seed === j.seed);
    const counts = Object.keys(CLOCK.counts).every((k) => run.cells[k] === CLOCK.counts[k]) && run.graph === CLOCK.graph
        && OUT.groups.every((g) => run.readout[g] > 0) && run.tone === OUT.tone;
    const matched = cutSize("CUT") === cutSize("OTHER") && cutSize("CUT") === 12 && JSON.stringify(run.silence) === JSON.stringify({ ...NIGHT.silence })
        && !!run.cutSizes && armsOf().every((a) => run.cutSizes[a] === cutSize(a));
    const choices = run.band.lo === SHAPE.mv.lo && run.band.hi === SHAPE.mv.hi && run.band.mid === SHAPE.mid && run.band.jitter === SHAPE.jitter && run.band.salt === SHAPE.salt
        && Object.keys(SHAPE.peak).every((g) => run.phases[g] === SHAPE.peak[g]) && String(run.flat) === String(SHAPE.flat)
        && !!run.osc?.params && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    const whole = shapedRun && fresh && counts && matched && choices;
    const why = !fresh ? "a seed is one of stage 20c's, 20d's or 20e's, so this is not a run of days never run"
        : !shapedRun ? "the arms, days, hours or seeds are not the registered ones"
        : !matched ? "the two cuts are not the registered twelve cells each"
        : !counts ? "the cell counts, graph, read-outs or tone are not the registered ones"
        : !choices ? "the band, jitter, phases or oscillator are not the registered ones" : "";

    const cut = pairedOf(A, "CUT"), other = pairedOf(A, "OTHER");
    const ag = Object.fromEntries(armsOf().map((a) => [a, agreementOf(A[a])]));
    const dn = (arm) => A[arm].flat().map((x) => x.hz.DN), overDay = (d) => d.reduce((x, y) => x + y.hz.DN, 0) / d.length;
    const lifts = A.CUT.filter((d, i) => overDay(d) > overDay(A.WHOLE[i])).length;
    const wholeHz = dn("WHOLE"), hours = Object.values(A).flat(2);
    const most = Math.max(...hours.map((x) => x.spikes));

    const rows = {
        CELLS: [`${armsOf().map((a) => `${a} ${NIGHT.armDays[a]}`).join(", ")} days of ${CLOCK.hours} hours, days ${NIGHT.days.join(", ")}, seeds ${Math.min(...seeds)} to ${Math.max(...seeds)}, none of ${NIGHT.spent.lo} to ${NIGHT.spent.hi}; each cut takes ${cutSize("CUT")} cells`, whole],
        "SILENT TONE": [`all ${A.TONE[0].length} hours of the tone alone fire ${A.TONE[0].reduce((a, x) => a + x.spikes, 0)} spikes`, A.TONE[0].every((x) => x.spikes === 0)],
        REACHES: [`the descending cells fire in ${wholeHz.filter((x) => x > 0).length} of ${wholeHz.length} hours, median ${(medianOf(wholeHz) ?? 0).toFixed(2)} Hz a cell`, wholeHz.every((x) => x > 0) && medianOf(wholeHz) > B.reaches],
        CALM: [`the most ${most} spikes an hour, of ${B.calm}`, most <= B.calm && hours.every((x) => x.finite)],
        "DAY AGAIN": [`the clock's day agrees at ${ag.WHOLE.mean === null ? "none" : ag.WHOLE.mean.toFixed(3)} over ${ag.WHOLE.pairs} pairs`, ag.WHOLE.mean !== null && ag.WHOLE.mean >= B.agrees],
        "NIGHT RISES": [`the cut's night is above the same day's clock night on ${cut.rose} of ${cut.days} days (${cut.rises.map((x) => x.toFixed(2)).join(", ")})`, cut.rose >= B.nightDays],
        "NIGHT SIZE": [`the median night rise is ${(cut.medianRise ?? 0).toFixed(2)} Hz a cell, of ${B.nightSize.toFixed(2)}`, cut.medianRise !== null && cut.medianRise >= B.nightSize],
        "MATCHED DOESN'T": [`the matched twelve raise the night on ${other.rose} of ${other.days} days (${other.rises.map((x) => x.toFixed(2)).join(", ")})`, other.rose <= B.matchedDays],
        "MATCHED IS SMALLER": [`the matched median rise ${(other.medianRise ?? 0).toFixed(2)} against the cut's ${(cut.medianRise ?? 0).toFixed(2)} Hz a cell`, other.medianRise !== null && cut.medianRise !== null && other.medianRise < cut.medianRise],
        "DEPTH DOESN'T": [`the cut lowers the same-day depth on ${cut.lost} of ${cut.days} days (${cut.losses.map((x) => x.toFixed(2)).join(", ")})`, cut.lost <= B.depthDays],
        "CUT LIFTS": [`the cut raises the descending cells' day on ${lifts} of ${A.CUT.length} days`, lifts >= B.liftDays],
        "FLAT UNSHAPED": [`the flat control agrees at ${ag.FLAT.mean === null ? "none" : ag.FLAT.mean.toFixed(3)} over ${ag.FLAT.pairs} pairs`, ag.FLAT.mean !== null && ag.FLAT.mean < B.disagrees],
    };
    const out = {};
    for (const [k, [said, held]] of Object.entries(rows)) out[k] = { said, held: whole ? held : null, forecast: F[k] };
    const H = (k) => out[k].held === true;
    const base = H("CELLS") && H("SILENT TONE") && H("CALM");
    const claim = !base ? "UNDECIDED"
        : H("DAY AGAIN") && H("NIGHT RISES") && H("NIGHT SIZE") && H("MATCHED IS SMALLER") && H("MATCHED DOESN'T") ? "SUPPORTED"
        : H("DAY AGAIN") && !H("NIGHT RISES") ? "REFUTED" : "UNDECIDED";
    return { whole, why, rows: out, claim, seen: { ag, cut, other } };
}

export const brierOf = (s) => {
    const l = Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
    l.push((NIGHT.forecast.CLAIM - (s.claim === "SUPPORTED" ? 1 : 0)) ** 2);
    return l.reduce((a, x) => a + x, 0) / l.length;
};

export { agreementOf, windowsOf, corrOf, readOutOf, waveOf, DAY };
