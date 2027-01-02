// WebGLEngine/brain/flyClockSpread.mjs -- STAGE 20j (brain/FLY_DAY_DEMO_WIP.md section 55): HOW WIDE IS THE DAY-PAIR COUNT?
// Section 53.5 read the day-pair repeatability count at 15 of 15 and called it the strongest sign count in the file; section 54.5, on the very next six days, read 8 of 15 at a median of 0.010. A number that reads 15 of 15 once and 8 of 15 next is
// not established by either reading, and every round so far has tested ONE reading of it against a bar, which is the wrong instrument for a quantity that moves this much.
// SO THE COUNT IS THE MEASUREMENT. Three fresh DISJOINT six-day sets -- A days 36 to 41, B 42 to 47, C 48 to 53, seeds 864 to 1295 -- each read with section 53's pairDropOf UNCHANGED. NO NEW MEASURE IS DEFINED IN THIS FILE, deliberately: a round
// about the spread of a number must not change the number. The rows ask about the three counts TOGETHER -- whether they straddle section 53's bar of 11 of 15, how far apart they are, and whether the effect holds over all 45 fresh pairs at once --
// and no row bars a single reading, because that is the question the round exists to show cannot be answered from a single reading.
// TWO REGISTERED CLAUSES RESTATE WHAT THE REGISTER ALREADY PINS, noted in 55.4 in place before this file was written: THE CONTROL IS STEADY's lower half is DAY AGAIN, and CELLS' disjointness and 960-hour clauses follow from the frozen day lists and
// armDays. Both are kept and scored as registered, and the gate holds them by text. The 960-hour clause is kept because 53.3's hour count was wrong and had to be corrected in place.
// 54.5'S OWN DESIGN FAULT IS THE RULE THIS FILE KEEPS: no row presupposes the outcome of another row, so no row can go red for a cause that has nothing to do with what it asks.
"use strict";
import { CLOCK, OSC, waveOf } from "./flyClock.mjs";
import { SHAPE, groupMv, jitterOf } from "./flyClockShape.mjs";
import { OUT, readOutOf } from "./flyClockOut.mjs";
import { DAY, agreementOf, windowsOf, corrOf } from "./flyClockDay.mjs";
import { nightRise, depthLoss, depthOf, medianOf, pairedOf } from "./flyClockNight.mjs";
import { pairDropOf } from "./flyClockRepeat.mjs";
import { dayDepthOf, dayPairDropOf } from "./flyClockOne.mjs";
import * as T from "./flyTaste.mjs";
import * as L from "./lifShiuWgsl.mjs";

export const SPREAD = Object.freeze({
    section: 55,
    run: "brain/flyDay-stage20j.run.json",
    sets: Object.freeze(["A", "B", "C"]),
    setDays: Object.freeze({
        A: Object.freeze([36, 37, 38, 39, 40, 41]),             // seeds  864 to 1007
        B: Object.freeze([42, 43, 44, 45, 46, 47]),             // seeds 1008 to 1151
        C: Object.freeze([48, 49, 50, 51, 52, 53]),             // seeds 1152 to 1295
    }),
    spent: Object.freeze({ lo: 0, hi: 863 }),                   // what stages 20c to 20i spent between them
    hours: 960,                                                 // six arms of six days is 36 arm-days, plus FLAT 3 and TONE 1 is 40, times 24. REGISTERED AS A NUMBER because 53.3's hour count was wrong and had to be corrected in place.
    armDays: Object.freeze({ WHOLE_A: 6, FULL_A: 6, WHOLE_B: 6, FULL_B: 6, WHOLE_C: 6, FULL_C: 6, FLAT: 3, TONE: 1 }),
    silence: Object.freeze({
        WHOLE_A: Object.freeze([]), FULL_A: Object.freeze(["DN1pA", "DN1pB"]),
        WHOLE_B: Object.freeze([]), FULL_B: Object.freeze(["DN1pA", "DN1pB"]),
        WHOLE_C: Object.freeze([]), FULL_C: Object.freeze(["DN1pA", "DN1pB"]),
        FLAT: Object.freeze([]), TONE: Object.freeze([]),
    }),
    sizes: Object.freeze({ WHOLE_A: 0, FULL_A: 12, WHOLE_B: 0, FULL_B: 12, WHOLE_C: 0, FULL_C: 12, FLAT: 0, TONE: 0 }),
    bars: Object.freeze({
        reaches: 1.0, calm: 2000000, agrees: 0.40, disagrees: 0.20,
        steadyLo: 0.40, steadyHi: 0.60,    // THE CONTROL IS STEADY. Every one of the six spent readings (0.458 to 0.523) sits in this band. Its lower half IS the agrees bar -- see the file header.
        full: 15,                          // NOT ALL FIFTEEN: at least one fresh count strictly below this
        pairs: 11,                         // THE COUNT STRADDLES, and the REFUTED leg -- SECTION 53'S OWN BAR, UNCHANGED
        range: 4,                          // THE RANGE IS AT LEAST FOUR, in pairs
        pooled: 27,                        // STILL UP OVERALL, of the 45 fresh pairs
        nightDays: 16,                     // NIGHT AGAIN, of the 18 days
        depthDays: 16,                     // DEPTH AGAIN, of the 18 days
    }),
    forecast: Object.freeze({
        CELLS: 0.96, "SILENT TONE": 0.90, REACHES: 0.85, CALM: 0.85, "DAY AGAIN": 0.70,
        "THE CONTROL IS STEADY": 0.80, "NOT ALL FIFTEEN": 0.90, "THE COUNT STRADDLES": 0.55,
        "THE RANGE IS AT LEAST FOUR": 0.50, "STILL UP OVERALL": 0.65,
        "NIGHT AGAIN": 0.85, "DEPTH AGAIN": 0.80, "FLAT UNSHAPED": 0.85, CLAIM: 0.55,
    }),
});

export const armsOf = () => Object.keys(SPREAD.armDays);
export const setArms = (set) => ({ base: `WHOLE_${set}`, cut: `FULL_${set}` });
export const cutArms = () => armsOf().filter((a) => SPREAD.silence[a].length > 0);
export const cutSize = (arm) => SPREAD.silence[arm].reduce((a, g) => a + CLOCK.counts[g], 0);
export const seedOf = (day, h) => day * 24 + h;
// The short arms take the first days of set A, as every round's short arms take the first days of the run.
export const daysOf = (arm) => {
    for (const s of SPREAD.sets) { const { base, cut } = setArms(s); if (arm === base || arm === cut) return [...SPREAD.setDays[s]]; }
    return SPREAD.setDays[SPREAD.sets[0]].slice(0, SPREAD.armDays[arm]);
};
export const allDays = () => [...new Set(SPREAD.sets.flatMap((s) => SPREAD.setDays[s]))].sort((a, b) => a - b);
// A RESTATEMENT OF THE FROZEN DAY LISTS, kept and scored as registered: see the file header and 55.4.
export const disjoint = () => SPREAD.sets.every((s, i) => SPREAD.sets.slice(i + 1).every((t) => SPREAD.setDays[s].every((d) => !SPREAD.setDays[t].includes(d))))
    && SPREAD.sets.every((s) => SPREAD.setDays[s].length === SPREAD.armDays[setArms(s).base]);

export function planOf() {
    const out = [];
    for (const arm of armsOf()) for (const day of daysOf(arm)) for (let h = 0; h < CLOCK.hours; h++) out.push({ arm, day, h, seed: seedOf(day, h) });
    return out;
}

// THE THREE READINGS OF THE ONE MEASURE. pairDropOf is section 53's, imported unchanged; nothing here alters a recorded number.
export const countsOf = (arms) => Object.fromEntries(SPREAD.sets.map((s) => { const { base, cut } = setArms(s); return [s, pairDropOf(arms[base], arms[cut])]; }));
export function spreadOf(counts) {
    const list = SPREAD.sets.map((s) => counts[s].worse), B = SPREAD.bars;
    const lo = Math.min(...list), hi = Math.max(...list);
    return {
        list, lo, hi, range: hi - lo,
        notAll: list.some((c) => c < B.full),
        straddles: list.some((c) => c >= B.pairs) && list.some((c) => c < B.pairs),
        allAbove: list.every((c) => c >= B.pairs),
        allBelow: list.every((c) => c < B.pairs),
    };
}
// All 45 fresh pairs counted at once. Sign count over paired differences, never a ratio and never a pooled correlation -- 50.5's lesson.
export function pooledOf(counts) {
    const drops = SPREAD.sets.flatMap((s) => counts[s].drops);
    return { pairs: drops.length, worse: drops.filter((x) => x > 0).length, median: medianOf(drops) };
}
// The night rise and the whole-day depth loss over all eighteen days, each day paired against its OWN set's clock day at the same seeds.
export function nightsOf(arms) {
    const each = SPREAD.sets.map((s) => { const { base, cut } = setArms(s); return pairedOf({ WHOLE: arms[base], [cut]: arms[cut] }, cut); });
    const rises = each.flatMap((p) => p.rises), losses = each.flatMap((p) => p.losses);
    return {
        days: rises.length, rises, losses,
        rose: rises.filter((x) => x > 0).length, lost: losses.filter((x) => x > 0).length,
        medianRise: medianOf(rises), medianLoss: medianOf(losses), each,
    };
}

// The currents of one hour. Sections 50's to 54's, unchanged.
export function currentsOf(wave, arm, h, groups, n, seed) {
    if (!SPREAD.silence[arm]) throw new Error(`flyClockSpread: ${arm} is not one of the registered arms`);
    const iExt = new Float32Array(n).fill(OUT.tone), silenced = new Uint8Array(n);
    if (arm !== "TONE") for (const name of Object.keys(CLOCK.types)) {
        const v = arm === "FLAT" ? SHAPE.mid : groupMv(wave, name, h);
        for (const i of groups[name]) iExt[i] = v + jitterOf(seed, i);
    }
    for (const g of SPREAD.silence[arm]) for (const i of groups[g]) silenced[i] = 1;
    return { iExt, silenced };
}

export function oneTrial(net, groups, readOut, { wave, arm, h, m }, seed) {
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
    const A = run.arms, F = SPREAD.forecast, B = SPREAD.bars;
    const seeds = Object.values(A).flat(2).map((x) => x.seed);
    const fresh = seeds.every((s) => s > SPREAD.spent.hi) && Math.min(...seeds) === 864 && Math.max(...seeds) === 1295;
    const shapedRun = run.section === SPREAD.section && String(run.sets) === String(SPREAD.sets)
        && SPREAD.sets.every((s) => String(run.setDays?.[s]) === String(SPREAD.setDays[s]))
        && JSON.stringify(run.armDays) === JSON.stringify({ ...SPREAD.armDays })
        && armsOf().every((a) => A[a] && A[a].length === SPREAD.armDays[a] && A[a].every((d) => d.length === CLOCK.hours && d.every((x, h) => x.h === h)))
        && planOf().every((j) => A[j.arm][daysOf(j.arm).indexOf(j.day)][j.h].seed === j.seed);
    // THE TWO RESTATING CLAUSES, kept and scored as registered (55.4, the file header): the sets share no day, and the plan is exactly the registered 960 hours.
    const shape = disjoint() && planOf().length === SPREAD.hours && run.hours === SPREAD.hours;
    const counts = Object.keys(CLOCK.counts).every((k) => run.cells[k] === CLOCK.counts[k]) && run.graph === CLOCK.graph
        && OUT.groups.every((g) => run.readout[g] > 0) && run.tone === OUT.tone;
    const doses = JSON.stringify(run.silence) === JSON.stringify(JSON.parse(JSON.stringify(SPREAD.silence)))
        && armsOf().every((a) => cutSize(a) === SPREAD.sizes[a]) && !!run.cutSizes && armsOf().every((a) => run.cutSizes[a] === SPREAD.sizes[a]);
    const choices = run.band.lo === SHAPE.mv.lo && run.band.hi === SHAPE.mv.hi && run.band.mid === SHAPE.mid && run.band.jitter === SHAPE.jitter && run.band.salt === SHAPE.salt
        && Object.keys(SHAPE.peak).every((g) => run.phases[g] === SHAPE.peak[g]) && String(run.flat) === String(SHAPE.flat)
        && !!run.osc?.params && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    const whole = shapedRun && fresh && shape && counts && doses && choices;
    const why = !fresh ? "a seed is one of stage 20c's to 20i's, so this is not a run of days never run"
        : !shapedRun ? "the arms, sets, days, hours or seeds are not the registered ones"
        : !shape ? "the three sets share a day, or the plan is not the registered 960 hours"
        : !doses ? "a cut is not the registered twelve cells"
        : !counts ? "the cell counts, graph, read-outs or tone are not the registered ones"
        : !choices ? "the band, jitter, phases or oscillator are not the registered ones" : "";

    const cnt = countsOf(A), sp = spreadOf(cnt), pool = pooledOf(cnt), ng = nightsOf(A);
    const ag = Object.fromEntries(armsOf().map((a) => [a, agreementOf(A[a])]));
    const clocks = SPREAD.sets.map((s) => ag[setArms(s).base].mean);
    const wholeHz = SPREAD.sets.flatMap((s) => A[setArms(s).base].flat().map((x) => x.hz.DN));
    const hours = Object.values(A).flat(2), most = Math.max(...hours.map((x) => x.spikes));
    const shown = (c) => `${c.worse} of ${c.pairs}`;

    const rows = {
        CELLS: [`${armsOf().map((a) => `${a} ${SPREAD.armDays[a]}`).join(", ")} days of ${CLOCK.hours} hours, ${planOf().length} hours in all; sets ${SPREAD.sets.map((s) => `${s} ${SPREAD.setDays[s][0]} to ${SPREAD.setDays[s][5]}`).join(", ")}, sharing no day; seeds ${Math.min(...seeds)} to ${Math.max(...seeds)}, none of ${SPREAD.spent.lo} to ${SPREAD.spent.hi}; each cut takes ${cutSize("FULL_A")} cells`, whole],
        "SILENT TONE": [`all ${A.TONE[0].length} hours of the tone alone fire ${A.TONE[0].reduce((a, x) => a + x.spikes, 0)} spikes`, A.TONE[0].every((x) => x.spikes === 0)],
        REACHES: [`the descending cells fire in ${wholeHz.filter((x) => x > 0).length} of ${wholeHz.length} hours, median ${(medianOf(wholeHz) ?? 0).toFixed(2)} Hz a cell`, wholeHz.every((x) => x > 0) && medianOf(wholeHz) > B.reaches],
        CALM: [`the most ${most} spikes an hour, of ${B.calm}`, most <= B.calm && hours.every((x) => x.finite)],
        "DAY AGAIN": [`the three clock sets agree at ${clocks.map((x) => (x === null ? "none" : x.toFixed(3))).join(", ")}, of ${B.agrees} each`, clocks.every((x) => x !== null && x >= B.agrees)],
        "THE CONTROL IS STEADY": [`each of those is within ${B.steadyLo} to ${B.steadyHi}`, clocks.every((x) => x !== null && x >= B.steadyLo && x <= B.steadyHi)],
        "NOT ALL FIFTEEN": [`the three fresh counts are ${SPREAD.sets.map((s) => shown(cnt[s])).join(", ")}`, sp.notAll],
        "THE COUNT STRADDLES": [`${sp.list.filter((c) => c >= B.pairs).length} of the three are at or above ${B.pairs} of 15 and ${sp.list.filter((c) => c < B.pairs).length} are below it`, sp.straddles],
        "THE RANGE IS AT LEAST FOUR": [`the counts run ${sp.lo} to ${sp.hi}, a range of ${sp.range} pairs, of ${B.range}`, sp.range >= B.range],
        "STILL UP OVERALL": [`over all ${pool.pairs} fresh pairs the clock arm correlates better on ${pool.worse}, median ${(pool.median ?? 0).toFixed(3)}, of ${B.pooled}`, pool.worse >= B.pooled],
        "NIGHT AGAIN": [`the cut raises the night on ${ng.rose} of ${ng.days} days, median ${(ng.medianRise ?? 0).toFixed(2)}, of ${B.nightDays}`, ng.rose >= B.nightDays],
        "DEPTH AGAIN": [`the cut flattens the whole day on ${ng.lost} of ${ng.days} days, median ${(ng.medianLoss ?? 0).toFixed(2)}, of ${B.depthDays}`, ng.lost >= B.depthDays],
        "FLAT UNSHAPED": [`the flat control agrees at ${ag.FLAT.mean === null ? "none" : ag.FLAT.mean.toFixed(3)} over ${ag.FLAT.pairs} pairs`, ag.FLAT.mean !== null && ag.FLAT.mean < B.disagrees],
    };
    const out = {};
    for (const [k, [said, held]] of Object.entries(rows)) out[k] = { said, held: whole ? held : null, forecast: F[k] };
    const H = (k) => out[k].held === true;
    const base = H("CELLS") && H("SILENT TONE") && H("CALM");
    const ready = base && H("DAY AGAIN") && H("THE CONTROL IS STEADY");
    const claim = !ready ? "UNDECIDED"
        : H("THE COUNT STRADDLES") ? "SUPPORTED"
        : sp.allAbove ? "REFUTED" : "UNDECIDED";
    // THE THIRD OUTCOME IS THE INTERESTING ONE AND THE RULE DELIBERATELY DOES NOT CLAIM IT (55.4): all three below the bar reads UNDECIDED, and is reported so it cannot pass unnoticed.
    const thirdCase = ready && sp.allBelow;
    return { whole, why, rows: out, claim, thirdCase, seen: { counts: cnt, spread: sp, pooled: pool, nights: ng, ag, clocks } };
}

export const brierOf = (s) => {
    const l = Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
    l.push((SPREAD.forecast.CLAIM - (s.claim === "SUPPORTED" ? 1 : 0)) ** 2);
    return l.reduce((a, x) => a + x, 0) / l.length;
};

export { agreementOf, windowsOf, corrOf, readOutOf, waveOf, nightRise, depthLoss, depthOf, medianOf, pairedOf, pairDropOf, dayDepthOf, dayPairDropOf, DAY };
