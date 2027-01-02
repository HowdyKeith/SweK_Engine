// WebGLEngine/brain/flyClockRepeat.mjs -- STAGE 20h (brain/FLY_DAY_DEMO_WIP.md section 53): DOES SILENCING THE DN1p CELLS MAKE THE DAY LESS REPEATABLE?
// The thing that has sat unweighed in that file longest. The full twelve-cell cut's days agree with one another at 0.243 (52.5) and 0.235 (51.5) against the clock arm's own 0.508 and 0.478, and NO single-type arm shows it -- DN1pA alone 0.545,
// DN1pB alone 0.589, DN1a alone 0.637, every one at or above the clock's. Section 51.5 saw it once and refused to call it a finding from one day set, which was right. It has now held twice, so this round registers it.
// THE MEASURE IS PAIRED BY DAY-PAIR, AND THAT IS THE POINT. An arm's agreement is one pooled number, and a pooled number is what broke 47.5, 48.5 and 50.5. So this does to agreement what section 51 did to the window ratio: for each of the fifteen
// day-pairs (i, j) of six days, the clock arm's correlation of its own days i and j, minus the cut arm's correlation of THE SAME two days at the same seeds. Fifteen paired differences, and the bar counts their sign.
// The days are 24 to 29, seeds 576 to 719. Stages 20c to 20g spent 0 to 575 between them and `score` refuses a run carrying any of them.
"use strict";
import { CLOCK, OSC, waveOf } from "./flyClock.mjs";
import { SHAPE, groupMv, jitterOf } from "./flyClockShape.mjs";
import { OUT, readOutOf } from "./flyClockOut.mjs";
import { DAY, agreementOf, windowsOf, corrOf } from "./flyClockDay.mjs";
import { nightRise, depthLoss, depthOf, medianOf, pairedOf } from "./flyClockNight.mjs";
import * as T from "./flyTaste.mjs";
import * as L from "./lifShiuWgsl.mjs";

export const REPEAT = Object.freeze({
    section: 53,
    run: "brain/flyDay-stage20h.run.json",
    days: Object.freeze([24, 25, 26, 27, 28, 29]),             // seeds 576 to 719
    spent: Object.freeze({ lo: 0, hi: 575 }),                  // what stages 20c, 20d, 20e, 20f and 20g spent between them
    armDays: Object.freeze({ WHOLE: 6, FULL: 6, A: 6, FLAT: 3, TONE: 1 }),
    silence: Object.freeze({ WHOLE: [], FULL: ["DN1pA", "DN1pB"], A: ["DN1pA"], FLAT: [], TONE: [] }),
    sizes: Object.freeze({ WHOLE: 0, FULL: 12, A: 8, FLAT: 0, TONE: 0 }),      // the note's "the cuts take 12, 8 and 0 cells"
    bars: Object.freeze({
        reaches: 1.0, calm: 2000000, agrees: 0.40, disagrees: 0.20,
        cutPairs: 11,       // CUT AGREES LESS: at LEAST this many of fifteen. The WEAKER of 53.2's two practice readings (11 and 13), not the stronger.
        cutDrop: 0.15,      // BY HOW MUCH: the median of the fifteen drops, at least this. 53.2 read 0.221 and 0.278.
        keepPairs: 9,       // A KEEPS: at MOST this many of fifteen
        nightDays: 5,       // NIGHT AGAIN
    }),
    forecast: Object.freeze({
        CELLS: 0.96, "SILENT TONE": 0.90, REACHES: 0.85, CALM: 0.85, "DAY AGAIN": 0.70,
        "CUT AGREES LESS": 0.75, "BY HOW MUCH": 0.70, "CUT'S LEVEL IS LOWER": 0.85,
        "A KEEPS": 0.70, "A IS NOT THE WHOLE": 0.80, "NIGHT AGAIN": 0.85, "FLAT UNSHAPED": 0.85, CLAIM: 0.45,
    }),
});

export const armsOf = () => Object.keys(REPEAT.armDays);
export const cutArms = () => armsOf().filter((a) => REPEAT.silence[a].length > 0);
export const cutSize = (arm) => REPEAT.silence[arm].reduce((a, g) => a + CLOCK.counts[g], 0);
export const seedOf = (day, h) => day * 24 + h;

export function planOf() {
    const out = [];
    for (const arm of armsOf()) for (const day of REPEAT.days.slice(0, REPEAT.armDays[arm])) for (let h = 0; h < CLOCK.hours; h++) out.push({ arm, day, h, seed: seedOf(day, h) });
    return out;
}

// THE ONE NEW MEASURE. For each day-pair (i, j) of the base arm's days: how much better the base arm correlates its own two days than the other arm correlates THE SAME two days at the same seeds.
// A positive value means the base arm is the more repeatable of the two ON THOSE TWO DAYS. corrOf is section 49's and returns null for a list that does not vary; a pair either arm cannot correlate is DROPPED, and `pairs` says how many were counted.
export function pairDropOf(base, other, g = "DN") {
    const hz = (day) => day.map((x) => x.hz[g]);
    const k = Math.min(base.length, other.length), drops = [];
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
        const b = corrOf(hz(base[i]), hz(base[j])), o = corrOf(hz(other[i]), hz(other[j]));
        if (b !== null && o !== null) drops.push(b - o);
    }
    return { pairs: drops.length, drops, worse: drops.filter((x) => x > 0).length, median: medianOf(drops) };
}

// The currents of one hour. Sections 50's, 51's and 52's, unchanged: the tone on every non-clock cell, the clock's day on the clock (the band's midpoint for FLAT, nothing for TONE), then this arm's own types switched off.
export function currentsOf(wave, arm, h, groups, n, seed) {
    if (!REPEAT.silence[arm]) throw new Error(`flyClockRepeat: ${arm} is not one of the registered arms`);
    const iExt = new Float32Array(n).fill(OUT.tone), silenced = new Uint8Array(n);
    if (arm !== "TONE") for (const name of Object.keys(CLOCK.types)) {
        const v = arm === "FLAT" ? SHAPE.mid : groupMv(wave, name, h);
        for (const i of groups[name]) iExt[i] = v + jitterOf(seed, i);
    }
    for (const g of REPEAT.silence[arm]) for (const i of groups[g]) silenced[i] = 1;
    return { iExt, silenced };
}

export function repeatTrial(net, groups, readOut, { wave, arm, h, m }, seed) {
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

export function score(run) {
    const A = run.arms, F = REPEAT.forecast, B = REPEAT.bars;
    const seeds = Object.values(A).flat(2).map((x) => x.seed);
    const fresh = seeds.every((s) => s > REPEAT.spent.hi) && Math.min(...seeds) === 576 && Math.max(...seeds) === 719;
    const shapedRun = run.section === REPEAT.section && String(run.days) === String(REPEAT.days) && JSON.stringify(run.armDays) === JSON.stringify({ ...REPEAT.armDays })
        && armsOf().every((a) => A[a] && A[a].length === REPEAT.armDays[a] && A[a].every((d) => d.length === CLOCK.hours && d.every((x, h) => x.h === h)))
        && planOf().every((j) => A[j.arm][REPEAT.days.indexOf(j.day)][j.h].seed === j.seed);
    const counts = Object.keys(CLOCK.counts).every((k) => run.cells[k] === CLOCK.counts[k]) && run.graph === CLOCK.graph
        && OUT.groups.every((g) => run.readout[g] > 0) && run.tone === OUT.tone;
    // The cut and its single-type control must be the registered TYPES and the registered COUNT, and the run's own record of them must agree.
    const doses = JSON.stringify(run.silence) === JSON.stringify({ ...REPEAT.silence })
        && armsOf().every((a) => cutSize(a) === REPEAT.sizes[a]) && !!run.cutSizes && armsOf().every((a) => run.cutSizes[a] === REPEAT.sizes[a])
        && cutSize("A") < cutSize("FULL") && REPEAT.silence.FULL.includes(REPEAT.silence.A[0]);
    const choices = run.band.lo === SHAPE.mv.lo && run.band.hi === SHAPE.mv.hi && run.band.mid === SHAPE.mid && run.band.jitter === SHAPE.jitter && run.band.salt === SHAPE.salt
        && Object.keys(SHAPE.peak).every((g) => run.phases[g] === SHAPE.peak[g]) && String(run.flat) === String(SHAPE.flat)
        && !!run.osc?.params && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    const whole = shapedRun && fresh && counts && doses && choices;
    const why = !fresh ? "a seed is one of stage 20c's, 20d's, 20e's, 20f's or 20g's, so this is not a run of days never run"
        : !shapedRun ? "the arms, days, hours or seeds are not the registered ones"
        : !doses ? "the cuts are not the registered types and counts (12, 8 and 0), or the single-type arm is not a part of the full cut"
        : !counts ? "the cell counts, graph, read-outs or tone are not the registered ones"
        : !choices ? "the band, jitter, phases or oscillator are not the registered ones" : "";

    const d = Object.fromEntries(cutArms().map((a) => [a, pairDropOf(A.WHOLE, A[a])]));
    const p = Object.fromEntries(cutArms().map((a) => [a, pairedOf(A, a)]));
    const ag = Object.fromEntries(armsOf().map((a) => [a, agreementOf(A[a])]));
    const wholeHz = A.WHOLE.flat().map((x) => x.hz.DN), hours = Object.values(A).flat(2);
    const most = Math.max(...hours.map((x) => x.spikes));
    const drop = (a) => d[a].median;

    const rows = {
        CELLS: [`${armsOf().map((a) => `${a} ${REPEAT.armDays[a]}`).join(", ")} days of ${CLOCK.hours} hours, days ${REPEAT.days.join(", ")}, seeds ${Math.min(...seeds)} to ${Math.max(...seeds)}, none of ${REPEAT.spent.lo} to ${REPEAT.spent.hi}; the cuts take ${armsOf().map((a) => cutSize(a)).join(", ")} cells`, whole],
        "SILENT TONE": [`all ${A.TONE[0].length} hours of the tone alone fire ${A.TONE[0].reduce((a, x) => a + x.spikes, 0)} spikes`, A.TONE[0].every((x) => x.spikes === 0)],
        REACHES: [`the descending cells fire in ${wholeHz.filter((x) => x > 0).length} of ${wholeHz.length} hours, median ${(medianOf(wholeHz) ?? 0).toFixed(2)} Hz a cell`, wholeHz.every((x) => x > 0) && medianOf(wholeHz) > B.reaches],
        CALM: [`the most ${most} spikes an hour, of ${B.calm}`, most <= B.calm && hours.every((x) => x.finite)],
        "DAY AGAIN": [`the clock's day agrees at ${ag.WHOLE.mean === null ? "none" : ag.WHOLE.mean.toFixed(3)} over ${ag.WHOLE.pairs} pairs`, ag.WHOLE.mean !== null && ag.WHOLE.mean >= B.agrees],
        "CUT AGREES LESS": [`the clock arm correlates better than the cut on ${d.FULL.worse} of ${d.FULL.pairs} day-pairs, the same two days each time`, d.FULL.worse >= B.cutPairs],
        "BY HOW MUCH": [`the median of those ${d.FULL.pairs} drops is ${(drop("FULL") ?? 0).toFixed(3)}, of ${B.cutDrop}`, drop("FULL") !== null && drop("FULL") >= B.cutDrop],
        "CUT'S LEVEL IS LOWER": [`the cut agrees at ${ag.FULL.mean === null ? "none" : ag.FULL.mean.toFixed(3)} against the clock arm's ${ag.WHOLE.mean === null ? "none" : ag.WHOLE.mean.toFixed(3)}`, ag.FULL.mean !== null && ag.WHOLE.mean !== null && ag.FULL.mean < ag.WHOLE.mean],
        "A KEEPS": [`DN1pA's eight lose on ${d.A.worse} of ${d.A.pairs} day-pairs, median ${(drop("A") ?? 0).toFixed(3)}`, d.A.worse <= B.keepPairs],
        "A IS NOT THE WHOLE": [`A's median drop ${(drop("A") ?? 0).toFixed(3)} against the full twelve's ${(drop("FULL") ?? 0).toFixed(3)}`, drop("A") !== null && drop("FULL") !== null && drop("A") < drop("FULL")],
        "NIGHT AGAIN": [`the full twelve raise the night on ${p.FULL.rose} of ${p.FULL.days} days (${p.FULL.rises.map((x) => x.toFixed(2)).join(", ")}), median ${(p.FULL.medianRise ?? 0).toFixed(2)}`, p.FULL.rose >= B.nightDays],
        "FLAT UNSHAPED": [`the flat control agrees at ${ag.FLAT.mean === null ? "none" : ag.FLAT.mean.toFixed(3)} over ${ag.FLAT.pairs} pairs`, ag.FLAT.mean !== null && ag.FLAT.mean < B.disagrees],
    };
    const out = {};
    for (const [k, [said, held]] of Object.entries(rows)) out[k] = { said, held: whole ? held : null, forecast: F[k] };
    const H = (k) => out[k].held === true;
    const base = H("CELLS") && H("SILENT TONE") && H("CALM");
    const claim = !base ? "UNDECIDED"
        : H("DAY AGAIN") && H("CUT AGREES LESS") && H("BY HOW MUCH") && H("A IS NOT THE WHOLE") ? "SUPPORTED"
        : H("DAY AGAIN") && !H("CUT AGREES LESS") ? "REFUTED" : "UNDECIDED";
    return { whole, why, rows: out, claim, seen: { ag, drops: d, paired: p } };
}

export const brierOf = (s) => {
    const l = Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
    l.push((REPEAT.forecast.CLAIM - (s.claim === "SUPPORTED" ? 1 : 0)) ** 2);
    return l.reduce((a, x) => a + x, 0) / l.length;
};

export { agreementOf, windowsOf, corrOf, readOutOf, waveOf, nightRise, depthLoss, depthOf, medianOf, pairedOf, DAY };
