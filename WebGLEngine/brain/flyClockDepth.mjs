// WebGLEngine/brain/flyClockDepth.mjs -- STAGE 20k (brain/FLY_DAY_DEMO_WIP.md section 56): DOES THE CUT SCALE THE DAY'S DEPTH DOWN, OR REPLACE IT?
// Section 55.5's DEPTH AGAIN row missed at 11 of 18 fresh days where three earlier six-day sets had each read 6 of 6. The median loss was the same size as before, so what failed was the effect's CONSISTENCY from day to day, not its magnitude.
// Recomputing the per-day depth over all nine recorded day sets (49 paired days, 56.2's practice, scoring nothing) says the proportion is about 39 of 49 = 0.796, not the 16 of 18 I registered -- so 55.4's row tested a four-fifths proportion
// against an eight-ninths FLOOR, which can only fail and which says nothing about where the value sits when it does. THE PROPORTION IS THE MEASUREMENT HERE AND IT IS REGISTERED AS A BAND: between 16 and 22 of 24 days, wrong in either direction.
// AND THE PRACTICE RAISED THE ROUND'S REAL QUESTION. Over the 49 recorded days the clock arm's own per-day depth is the steady one (mean 4.224, sd 0.650) and the cut arm's is the wide one (mean 2.825, sd 0.981), and the correlation between a day's
// clock depth and that SAME day's cut depth is -0.052 -- nothing. If that holds on fresh days, the cut does not scale the day's depth down: it throws the day's depth away and substitutes one of its own, drawn from a wider spread.
// THE OBVIOUS FORM OF THAT ROW IS CIRCULAR AND IS DELIBERATELY NOT REGISTERED (56.1). The loss IS the clock's depth minus the cut's, so the practice's threshold reading (clock depth under 4.0, 10 of 17 fell; at or over, 29 of 32) and both
// correlations of the loss with an arm's depth (+0.582 with the clock's, -0.842 with the cut's) are PARTLY FORCED BY ARITHMETIC. The one number arithmetic does not force is the correlation BETWEEN THE TWO ARMS' DEPTHS, and only it carries the claim.
// NO NEW MEASURE IS DEFINED IN THIS FILE. depthOf, nightRise, depthLoss and pairDropOf are sections 51's and 53's, imported unchanged; fellOf, depthsOf and linkOf are READINGS of the recorded days, and sdOf is arithmetic on a list.
// ONE REGISTERED ROW RESTATES ANOTHER'S HALF, noted in 56.4 in place before this file was written: THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL is two rows in one, its lower half being 55.4's DEPTH AGAIN asked at the right proportion and its
// upper half the only thing in the section that can catch "the effect is universal after all". They are kept as ONE row and scored as one row, and the gate holds both halves by text.
// AND IT IS NOT THE ONLY RESTATEMENT HERE. The 1,248-hour clause and the cut-size clause both follow from the frozen register, and -- found in the sabotage sweep, and corrected in 56.4 in place before any hour was run --
// THE FRESHNESS CLAUSE'S TWO MASKING HALVES make four in this one section, and the eleventh in the file (49's freshness row, 50's matched-size clause, 51's seed inequality, 52's three dose relations, 53's subset clause, 54's
// two, 55's three). Weakening the `every` to a `some` changed no reading of any fixture, because a spent seed is by definition below the registered minimum and the minimum pin rejects every seed the `every` would. The 1,248-hour
// clause earns its place all the same: 53.3's hour count was wrong and had to be corrected in place.
// 54.5'S DESIGN FAULT IS THE RULE THIS FILE KEEPS FOR THE SECOND ROUND RUNNING: no row presupposes the outcome of another row.
"use strict";
import { CLOCK, OSC, waveOf } from "./flyClock.mjs";
import { SHAPE, groupMv, jitterOf } from "./flyClockShape.mjs";
import { OUT, readOutOf } from "./flyClockOut.mjs";
import { DAY, agreementOf, windowsOf, corrOf } from "./flyClockDay.mjs";
import { nightRise, depthLoss, depthOf, medianOf, pairedOf } from "./flyClockNight.mjs";
import { pairDropOf } from "./flyClockRepeat.mjs";
import * as T from "./flyTaste.mjs";
import * as L from "./lifShiuWgsl.mjs";

export const DEPTH = Object.freeze({
    section: 56,
    run: "brain/flyDay-stage20k.run.json",
    days: Object.freeze([54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77]),
    spent: Object.freeze({ lo: 0, hi: 1295 }),                  // what stages 20c to 20j spent between them
    hours: 1248,                                                // WHOLE 24 and FULL 24 is 48 arm-days, plus FLAT 3 and TONE 1 is 52, times 24. REGISTERED AS A NUMBER because 53.3's hour count was wrong and had to be corrected in place.
    armDays: Object.freeze({ WHOLE: 24, FULL: 24, FLAT: 3, TONE: 1 }),
    silence: Object.freeze({
        WHOLE: Object.freeze([]),
        FULL: Object.freeze(["DN1pA", "DN1pB"]),
        FLAT: Object.freeze([]),
        TONE: Object.freeze([]),
    }),
    sizes: Object.freeze({ WHOLE: 0, FULL: 12, FLAT: 0, TONE: 0 }),
    bars: Object.freeze({
        reaches: 1.0, calm: 2000000, agrees: 0.40, disagrees: 0.20,
        nightDays: 21,      // NIGHT AGAIN, of the 24 days -- 0.875, under the practice's 47 of 49 = 0.959
        fellLo: 16,         // THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL, the lower half: 55.4's row asked at the right proportion
        fellHi: 22,         // the same row's upper half, inclusive: the only thing here that can catch "the effect is universal after all". See the file header -- ONE row, scored as one.
        loss: 1.0,          // AND IS NOT SMALL, the median of the 24 paired depth losses, in Hz a cell
        link: 0.30,         // THE CLOCK DAY DOES NOT PREDICT THE CUT DAY: |corr| under this. Practice -0.052 over 49 days.
        refuteLink: 0.50,   // the REFUTED leg: scaling would show up as a correlation at or above this with the cut's spread no wider
        pooled: 166,        // STILL LESS REPEATABLE, of the 276 fresh day-pairs -- three fifths
    }),
    forecast: Object.freeze({
        CELLS: 0.96, "SILENT TONE": 0.90, REACHES: 0.85, CALM: 0.85, "DAY AGAIN": 0.75, "NIGHT AGAIN": 0.90,
        "THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL": 0.70, "AND IS NOT SMALL": 0.80,
        "THE CUT IS THE WIDER ARM": 0.75, "THE CLOCK DAY DOES NOT PREDICT THE CUT DAY": 0.65,
        "STILL LESS REPEATABLE": 0.70, "FLAT UNSHAPED": 0.85, CLAIM: 0.60,
    }),
});

export const armsOf = () => Object.keys(DEPTH.armDays);
export const cutArms = () => armsOf().filter((a) => DEPTH.silence[a].length > 0);
export const cutSize = (arm) => DEPTH.silence[arm].reduce((a, g) => a + CLOCK.counts[g], 0);
export const seedOf = (day, h) => day * 24 + h;
// The short arms take the first days of the run, as every round's short arms do.
export const daysOf = (arm) => DEPTH.days.slice(0, DEPTH.armDays[arm]);
export const pairCount = () => (DEPTH.armDays.WHOLE * (DEPTH.armDays.WHOLE - 1)) / 2;

export function planOf() {
    const out = [];
    for (const arm of armsOf()) for (const day of daysOf(arm)) for (let h = 0; h < CLOCK.hours; h++) out.push({ arm, day, h, seed: seedOf(day, h) });
    return out;
}

// THE THREE READINGS. depthOf, nightRise, depthLoss and pairDropOf are imported unchanged; nothing here alters a recorded number.
export const sdOf = (l) => { if (l.length < 2) return null; const m = l.reduce((a, x) => a + x, 0) / l.length; return Math.sqrt(l.reduce((a, x) => a + (x - m) ** 2, 0) / l.length); };
// The proportion of days the depth falls, and the night rise beside it -- section 51's pairedOf, unchanged.
export function fellOf(arms) {
    const p = pairedOf({ WHOLE: arms.WHOLE, FULL: arms.FULL }, "FULL");
    return { days: p.days, rises: p.rises, losses: p.losses, rose: p.rose, fell: p.lost, medianRise: p.medianRise, medianLoss: p.medianLoss };
}
// Each arm's own per-day depth, and how wide it is. THE CUT IS THE WIDER ARM turns on the two standard deviations.
export function depthsOf(arms) {
    const clock = arms.WHOLE.map((d) => depthOf(d)), cut = arms.FULL.map((d) => depthOf(d));
    const span = (l) => Math.max(...l) - Math.min(...l);
    return { clock, cut, sdClock: sdOf(clock), sdCut: sdOf(cut), spanClock: span(clock), spanCut: span(cut), wider: sdOf(cut) > sdOf(clock) };
}
// THE ONE NUMBER ARITHMETIC DOES NOT FORCE: does a day's clock depth predict that same day's cut depth? Practice -0.052 over 49 recorded days.
export function linkOf(arms) {
    const d = depthsOf(arms), r = corrOf(d.clock, d.cut);
    return { r, inside: r !== null && Math.abs(r) < DEPTH.bars.link, scaling: r !== null && r >= DEPTH.bars.refuteLink };
}

// The currents of one hour. Sections 50's to 55's, unchanged.
export function currentsOf(wave, arm, h, groups, n, seed) {
    if (!DEPTH.silence[arm]) throw new Error(`flyClockDepth: ${arm} is not one of the registered arms`);
    const iExt = new Float32Array(n).fill(OUT.tone), silenced = new Uint8Array(n);
    if (arm !== "TONE") for (const name of Object.keys(CLOCK.types)) {
        const v = arm === "FLAT" ? SHAPE.mid : groupMv(wave, name, h);
        for (const i of groups[name]) iExt[i] = v + jitterOf(seed, i);
    }
    for (const g of DEPTH.silence[arm]) for (const i of groups[g]) silenced[i] = 1;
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
    const A = run.arms, F = DEPTH.forecast, B = DEPTH.bars;
    const seeds = Object.values(A).flat(2).map((x) => x.seed);
    const fresh = seeds.every((s) => s > DEPTH.spent.hi) && Math.min(...seeds) === seedOf(DEPTH.days[0], 0) && Math.max(...seeds) === seedOf(DEPTH.days[DEPTH.days.length - 1], CLOCK.hours - 1);
    const shapedRun = run.section === DEPTH.section && String(run.days) === String(DEPTH.days)
        && JSON.stringify(run.armDays) === JSON.stringify({ ...DEPTH.armDays })
        && armsOf().every((a) => A[a] && A[a].length === DEPTH.armDays[a] && A[a].every((d) => d.length === CLOCK.hours && d.every((x, h) => x.h === h)))
        && planOf().every((j) => A[j.arm][daysOf(j.arm).indexOf(j.day)][j.h].seed === j.seed);
    // A RESTATEMENT OF THE FROZEN DAY LIST, kept and scored as registered: the plan is exactly the registered 1,248 hours. Kept because 53.3's hour count was wrong and had to be corrected in place.
    const shape = planOf().length === DEPTH.hours && run.hours === DEPTH.hours && DEPTH.days.length === DEPTH.armDays.WHOLE;
    const counts = Object.keys(CLOCK.counts).every((k) => run.cells[k] === CLOCK.counts[k]) && run.graph === CLOCK.graph
        && OUT.groups.every((g) => run.readout[g] > 0) && run.tone === OUT.tone;
    const doses = JSON.stringify(run.silence) === JSON.stringify(JSON.parse(JSON.stringify(DEPTH.silence)))
        && armsOf().every((a) => cutSize(a) === DEPTH.sizes[a]) && !!run.cutSizes && armsOf().every((a) => run.cutSizes[a] === DEPTH.sizes[a]);
    const choices = run.band.lo === SHAPE.mv.lo && run.band.hi === SHAPE.mv.hi && run.band.mid === SHAPE.mid && run.band.jitter === SHAPE.jitter && run.band.salt === SHAPE.salt
        && Object.keys(SHAPE.peak).every((g) => run.phases[g] === SHAPE.peak[g]) && String(run.flat) === String(SHAPE.flat)
        && !!run.osc?.params && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    const whole = shapedRun && fresh && shape && counts && doses && choices;
    const why = !fresh ? "a seed is one of stage 20c's to 20j's, so this is not a run of days never run"
        : !shapedRun ? "the arms, days, hours or seeds are not the registered ones"
        : !shape ? "the plan is not the registered 1,248 hours"
        : !doses ? "the cut is not the registered twelve cells"
        : !counts ? "the cell counts, graph, read-outs or tone are not the registered ones"
        : !choices ? "the band, jitter, phases or oscillator are not the registered ones" : "";

    const fl = fellOf(A), dp = depthsOf(A), lk = linkOf(A), pool = pairDropOf(A.WHOLE, A.FULL);
    const ag = Object.fromEntries(armsOf().map((a) => [a, agreementOf(A[a])]));
    const wholeHz = A.WHOLE.flat().map((x) => x.hz.DN);
    const hours = Object.values(A).flat(2), most = Math.max(...hours.map((x) => x.spikes));
    const n = (x, k = 3) => (x === null ? "none" : x.toFixed(k));

    const rows = {
        CELLS: [`${armsOf().map((a) => `${a} ${DEPTH.armDays[a]}`).join(", ")} days of ${CLOCK.hours} hours, ${planOf().length} hours in all; days ${DEPTH.days[0]} to ${DEPTH.days[DEPTH.days.length - 1]}; seeds ${Math.min(...seeds)} to ${Math.max(...seeds)}, none of ${DEPTH.spent.lo} to ${DEPTH.spent.hi}; the cut takes ${cutSize("FULL")} cells`, whole],
        "SILENT TONE": [`all ${A.TONE[0].length} hours of the tone alone fire ${A.TONE[0].reduce((a, x) => a + x.spikes, 0)} spikes`, A.TONE[0].every((x) => x.spikes === 0)],
        REACHES: [`the descending cells fire in ${wholeHz.filter((x) => x > 0).length} of ${wholeHz.length} hours, median ${n(medianOf(wholeHz), 2)} Hz a cell`, wholeHz.every((x) => x > 0) && medianOf(wholeHz) > B.reaches],
        CALM: [`the most ${most} spikes an hour, of ${B.calm}`, most <= B.calm && hours.every((x) => x.finite)],
        "DAY AGAIN": [`the clock arm agrees with itself at ${n(ag.WHOLE.mean)} over ${ag.WHOLE.pairs} pairs, of ${B.agrees}`, ag.WHOLE.mean !== null && ag.WHOLE.mean >= B.agrees],
        "NIGHT AGAIN": [`the cut raises the night on ${fl.rose} of ${fl.days} days, median ${n(fl.medianRise, 2)}, of ${B.nightDays}`, fl.rose >= B.nightDays],
        "THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL": [`the cut lowers the same day's depth on ${fl.fell} of ${fl.days} days, of the band ${B.fellLo} to ${B.fellHi}`, fl.fell >= B.fellLo && fl.fell <= B.fellHi],
        "AND IS NOT SMALL": [`the median of the ${fl.days} paired depth losses is ${n(fl.medianLoss, 2)}, of ${B.loss}`, fl.medianLoss !== null && fl.medianLoss >= B.loss],
        "THE CUT IS THE WIDER ARM": [`the cut's per-day depth has sd ${n(dp.sdCut)} against the clock's ${n(dp.sdClock)} (spans ${n(dp.spanCut, 2)} and ${n(dp.spanClock, 2)})`, dp.wider],
        "THE CLOCK DAY DOES NOT PREDICT THE CUT DAY": [`a day's clock depth and that same day's cut depth correlate at ${n(lk.r)} over ${fl.days} days, of ${B.link}`, lk.inside],
        "STILL LESS REPEATABLE": [`over all ${pool.pairs} fresh day-pairs the clock arm correlates better on ${pool.worse}, median ${n(pool.median)}, of ${B.pooled}`, pool.pairs === pairCount() && pool.worse >= B.pooled],
        "FLAT UNSHAPED": [`the flat control agrees at ${n(ag.FLAT.mean)} over ${ag.FLAT.pairs} pairs`, ag.FLAT.mean !== null && ag.FLAT.mean < B.disagrees],
    };
    const out = {};
    for (const [k, [said, held]] of Object.entries(rows)) out[k] = { said, held: whole ? held : null, forecast: F[k] };
    const H = (k) => out[k].held === true;
    const base = H("CELLS") && H("SILENT TONE") && H("CALM") && H("DAY AGAIN");
    const claim = !base ? "UNDECIDED"
        : H("THE CUT IS THE WIDER ARM") && H("THE CLOCK DAY DOES NOT PREDICT THE CUT DAY") ? "SUPPORTED"
        : lk.scaling && !dp.wider ? "REFUTED" : "UNDECIDED";
    // THE MIDDLE OUTCOME IS COMMON AND IS NOT A CLAIM (56.4): the two rows disagreeing, or a correlation between the band and the refute leg, reads UNDECIDED and is reported so it cannot pass unnoticed.
    const middle = base && claim === "UNDECIDED";
    return { whole, why, rows: out, claim, middle, seen: { fell: fl, depths: dp, link: lk, pooled: pool, ag } };
}

export const brierOf = (s) => {
    const l = Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
    l.push((DEPTH.forecast.CLAIM - (s.claim === "SUPPORTED" ? 1 : 0)) ** 2);
    return l.reduce((a, x) => a + x, 0) / l.length;
};

export { agreementOf, windowsOf, corrOf, readOutOf, waveOf, nightRise, depthLoss, depthOf, medianOf, pairedOf, pairDropOf, DAY };
