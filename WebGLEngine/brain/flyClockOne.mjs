// WebGLEngine/brain/flyClockOne.mjs -- STAGE 20i (brain/FLY_DAY_DEMO_WIP.md section 54): ARE THE CUT'S THREE EFFECTS ONE EFFECT?
// Sections 51.5, 52.5 and 53.5 each registered and confirmed a different consequence of silencing DN1pA and DN1pB together: the night rises, the same day's depth flattens, and the day is less repeatable day to day. 53.4 wrote the problem into its
// own "what it cannot say": a night that rises while the rest of the day does not would BY ITSELF shrink the busiest-minus-quietest span and lower a day-to-day correlation, because the shape being measured has got smaller.
// THE MEASURE PUTS THE NIGHT ASIDE RATHER THAN PUTTING IT BACK, AND THE REASON IS A CONFOUND THE FIRST DESIGN HAD. Subtracting each day's own night rise from its night hours looked right; 54.2's practice shows the same subtraction on the CLOCK
// arm's own days raises its self-agreement from 0.478 to 0.720, 0.508 to 0.730 and 0.523 to 0.687, because pushing six hours towards a common value makes any arm look more repeatable. So no arithmetic is done on the day: both measures here are
// RESTRICTIONS of existing ones, applied to every arm alike -- the depth over the three day windows only, and the correlation over the eighteen hours ZT 0 to 17 alone.
// The days are 30 to 35, seeds 720 to 863. Stages 20c to 20h spent 0 to 719 between them and `score` refuses a run carrying any of them.
"use strict";
import { CLOCK, OSC, waveOf } from "./flyClock.mjs";
import { SHAPE, groupMv, jitterOf } from "./flyClockShape.mjs";
import { OUT, readOutOf } from "./flyClockOut.mjs";
import { DAY, agreementOf, windowsOf, corrOf } from "./flyClockDay.mjs";
import { nightRise, depthLoss, depthOf, medianOf, pairedOf } from "./flyClockNight.mjs";
import { pairDropOf } from "./flyClockRepeat.mjs";
import * as T from "./flyTaste.mjs";
import * as L from "./lifShiuWgsl.mjs";

export const ONE = Object.freeze({
    section: 54,
    run: "brain/flyDay-stage20i.run.json",
    days: Object.freeze([30, 31, 32, 33, 34, 35]),             // seeds 720 to 863
    spent: Object.freeze({ lo: 0, hi: 719 }),                  // what stages 20c to 20h spent between them
    armDays: Object.freeze({ WHOLE: 6, FULL: 6, FLAT: 3, TONE: 1 }),
    silence: Object.freeze({ WHOLE: [], FULL: ["DN1pA", "DN1pB"], FLAT: [], TONE: [] }),
    sizes: Object.freeze({ WHOLE: 0, FULL: 12, FLAT: 0, TONE: 0 }),
    dayWindows: Object.freeze(["morning", "middle", "evening"]),        // the night window is the one left out, and it is the round
    bars: Object.freeze({
        reaches: 1.0, calm: 2000000, agrees: 0.40, disagrees: 0.20,
        nightDays: 5,       // NIGHT AGAIN
        depthDays: 5,       // DEPTH AGAIN, over the whole day
        pairs: 11,          // LESS REPEATABLE AGAIN, over the whole day -- and section 53's bar, kept unchanged
        dayDepthDays: 4,    // DEPTH SURVIVES THE NIGHT. The WEAKEST of 54.2's three practice readings (5, 4 and 6 of 6).
        dayDepthSize: 1.0,  // AND IS NOT SMALL. Under the weakest practice median of 1.15.
        dayPairs: 11,       // REPEATABILITY SURVIVES THE NIGHT -- SECTION 53'S OWN BAR, UNCHANGED, so the row asks whether the effect still clears the test it already cleared. Two of three practice readings would miss it.
    }),
    forecast: Object.freeze({
        CELLS: 0.96, "SILENT TONE": 0.90, REACHES: 0.85, CALM: 0.85, "DAY AGAIN": 0.70,
        "NIGHT AGAIN": 0.85, "DEPTH AGAIN": 0.80, "LESS REPEATABLE AGAIN": 0.80,
        "DEPTH SURVIVES THE NIGHT": 0.75, "AND IS NOT SMALL": 0.70, "REPEATABILITY SURVIVES THE NIGHT": 0.35, "THE NIGHT CARRIES PART OF IT": 0.80,
        "FLAT UNSHAPED": 0.85, CLAIM: 0.55,
    }),
});

export const armsOf = () => Object.keys(ONE.armDays);
export const cutArms = () => armsOf().filter((a) => ONE.silence[a].length > 0);
export const cutSize = (arm) => ONE.silence[arm].reduce((a, g) => a + CLOCK.counts[g], 0);
export const seedOf = (day, h) => day * 24 + h;
export const nightHours = () => DAY.windows.night;
export const isNightHour = (h) => h >= DAY.windows.night[0] && h <= DAY.windows.night[1];

export function planOf() {
    const out = [];
    for (const arm of armsOf()) for (const day of ONE.days.slice(0, ONE.armDays[arm])) for (let h = 0; h < CLOCK.hours; h++) out.push({ arm, day, h, seed: seedOf(day, h) });
    return out;
}

// THE TWO NEW MEASURES. Both are RESTRICTIONS of an existing one and neither changes a recorded number: the night window is left out, and every arm is treated alike.
// dayDepthOf: section 51's depth, over the morning, middle and evening window means only.
export const dayDepthOf = (day, g = "DN") => { const w = windowsOf([day], g), v = ONE.dayWindows.map((k) => w[k]); return Math.max(...v) - Math.min(...v); };
export const dayDepthLoss = (base, other, g = "DN") => dayDepthOf(base, g) - dayDepthOf(other, g);
// dayPairDropOf: section 53's pairDropOf, over the eighteen hours that are not the night.
export function dayPairDropOf(base, other, g = "DN") {
    const keep = (day) => day.filter((x) => !isNightHour(x.h));
    return pairDropOf(base.map(keep), other.map(keep), g);
}
export function dayPairedOf(arms, arm, g = "DN") {
    const base = arms.WHOLE, mine = arms[arm], k = Math.min(base.length, mine.length), losses = [];
    for (let i = 0; i < k; i++) losses.push(dayDepthLoss(base[i], mine[i], g));
    return { days: k, losses, lost: losses.filter((x) => x > 0).length, medianLoss: medianOf(losses) };
}

// The currents of one hour. Sections 50's to 53's, unchanged.
export function currentsOf(wave, arm, h, groups, n, seed) {
    if (!ONE.silence[arm]) throw new Error(`flyClockOne: ${arm} is not one of the registered arms`);
    const iExt = new Float32Array(n).fill(OUT.tone), silenced = new Uint8Array(n);
    if (arm !== "TONE") for (const name of Object.keys(CLOCK.types)) {
        const v = arm === "FLAT" ? SHAPE.mid : groupMv(wave, name, h);
        for (const i of groups[name]) iExt[i] = v + jitterOf(seed, i);
    }
    for (const g of ONE.silence[arm]) for (const i of groups[g]) silenced[i] = 1;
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
    const A = run.arms, F = ONE.forecast, B = ONE.bars;
    const seeds = Object.values(A).flat(2).map((x) => x.seed);
    const fresh = seeds.every((s) => s > ONE.spent.hi) && Math.min(...seeds) === 720 && Math.max(...seeds) === 863;
    const shapedRun = run.section === ONE.section && String(run.days) === String(ONE.days) && JSON.stringify(run.armDays) === JSON.stringify({ ...ONE.armDays })
        && armsOf().every((a) => A[a] && A[a].length === ONE.armDays[a] && A[a].every((d) => d.length === CLOCK.hours && d.every((x, h) => x.h === h)))
        && planOf().every((j) => A[j.arm][ONE.days.indexOf(j.day)][j.h].seed === j.seed);
    const counts = Object.keys(CLOCK.counts).every((k) => run.cells[k] === CLOCK.counts[k]) && run.graph === CLOCK.graph
        && OUT.groups.every((g) => run.readout[g] > 0) && run.tone === OUT.tone;
    const doses = JSON.stringify(run.silence) === JSON.stringify({ ...ONE.silence })
        && armsOf().every((a) => cutSize(a) === ONE.sizes[a]) && !!run.cutSizes && armsOf().every((a) => run.cutSizes[a] === ONE.sizes[a]);
    // THE WINDOW SPLIT IS THE ROUND, so the run must record which window was left out and it must be the night.
    const split = String(run.dayWindows) === String(ONE.dayWindows) && !ONE.dayWindows.includes("night") && Object.keys(DAY.windows).length === ONE.dayWindows.length + 1
        && String(run.nightHours) === String(DAY.windows.night);
    const choices = run.band.lo === SHAPE.mv.lo && run.band.hi === SHAPE.mv.hi && run.band.mid === SHAPE.mid && run.band.jitter === SHAPE.jitter && run.band.salt === SHAPE.salt
        && Object.keys(SHAPE.peak).every((g) => run.phases[g] === SHAPE.peak[g]) && String(run.flat) === String(SHAPE.flat)
        && !!run.osc?.params && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    const whole = shapedRun && fresh && counts && doses && split && choices;
    const why = !fresh ? "a seed is one of stage 20c's to 20h's, so this is not a run of days never run"
        : !shapedRun ? "the arms, days, hours or seeds are not the registered ones"
        : !split ? "the windows the depth is taken over are not the registered three, or the night hours are not the registered ones"
        : !doses ? "the cut is not the registered twelve cells"
        : !counts ? "the cell counts, graph, read-outs or tone are not the registered ones"
        : !choices ? "the band, jitter, phases or oscillator are not the registered ones" : "";

    const p = pairedOf(A, "FULL"), dp = dayPairedOf(A, "FULL");
    const all = pairDropOf(A.WHOLE, A.FULL), day = dayPairDropOf(A.WHOLE, A.FULL);
    const ag = Object.fromEntries(armsOf().map((a) => [a, agreementOf(A[a])]));
    const wholeHz = A.WHOLE.flat().map((x) => x.hz.DN), hours = Object.values(A).flat(2);
    const most = Math.max(...hours.map((x) => x.spikes));

    const rows = {
        CELLS: [`${armsOf().map((a) => `${a} ${ONE.armDays[a]}`).join(", ")} days of ${CLOCK.hours} hours, days ${ONE.days.join(", ")}, seeds ${Math.min(...seeds)} to ${Math.max(...seeds)}, none of ${ONE.spent.lo} to ${ONE.spent.hi}; the cut takes ${cutSize("FULL")} cells`, whole],
        "SILENT TONE": [`all ${A.TONE[0].length} hours of the tone alone fire ${A.TONE[0].reduce((a, x) => a + x.spikes, 0)} spikes`, A.TONE[0].every((x) => x.spikes === 0)],
        REACHES: [`the descending cells fire in ${wholeHz.filter((x) => x > 0).length} of ${wholeHz.length} hours, median ${(medianOf(wholeHz) ?? 0).toFixed(2)} Hz a cell`, wholeHz.every((x) => x > 0) && medianOf(wholeHz) > B.reaches],
        CALM: [`the most ${most} spikes an hour, of ${B.calm}`, most <= B.calm && hours.every((x) => x.finite)],
        "DAY AGAIN": [`the clock's day agrees at ${ag.WHOLE.mean === null ? "none" : ag.WHOLE.mean.toFixed(3)} over ${ag.WHOLE.pairs} pairs`, ag.WHOLE.mean !== null && ag.WHOLE.mean >= B.agrees],
        "NIGHT AGAIN": [`the cut raises the night on ${p.rose} of ${p.days} days (${p.rises.map((x) => x.toFixed(2)).join(", ")}), median ${(p.medianRise ?? 0).toFixed(2)}`, p.rose >= B.nightDays],
        "DEPTH AGAIN": [`over the whole day the cut flattens it on ${p.lost} of ${p.days} days, median ${(p.medianLoss ?? 0).toFixed(2)}`, p.lost >= B.depthDays],
        "LESS REPEATABLE AGAIN": [`over all ${CLOCK.hours} hours the clock arm correlates better on ${all.worse} of ${all.pairs} day-pairs, median ${(all.median ?? 0).toFixed(3)}`, all.worse >= B.pairs],
        "DEPTH SURVIVES THE NIGHT": [`with ZT ${DAY.windows.night.join(" to ")} left out the cut still flattens the day on ${dp.lost} of ${dp.days} days (${dp.losses.map((x) => x.toFixed(2)).join(", ")})`, dp.lost >= B.dayDepthDays],
        "AND IS NOT SMALL": [`the median of those day-only depth losses is ${(dp.medianLoss ?? 0).toFixed(2)}, of ${B.dayDepthSize}`, dp.medianLoss !== null && dp.medianLoss >= B.dayDepthSize],
        "REPEATABILITY SURVIVES THE NIGHT": [`over the ${CLOCK.hours - (DAY.windows.night[1] - DAY.windows.night[0] + 1)} hours that are not the night the clock arm correlates better on ${day.worse} of ${day.pairs} pairs, median ${(day.median ?? 0).toFixed(3)}, of ${B.dayPairs}`, day.worse >= B.dayPairs],
        "THE NIGHT CARRIES PART OF IT": [`${day.worse} of ${day.pairs} day-only against ${all.worse} of ${all.pairs} whole-day`, day.worse < all.worse],
        "FLAT UNSHAPED": [`the flat control agrees at ${ag.FLAT.mean === null ? "none" : ag.FLAT.mean.toFixed(3)} over ${ag.FLAT.pairs} pairs`, ag.FLAT.mean !== null && ag.FLAT.mean < B.disagrees],
    };
    const out = {};
    for (const [k, [said, held]] of Object.entries(rows)) out[k] = { said, held: whole ? held : null, forecast: F[k] };
    const H = (k) => out[k].held === true;
    const base = H("CELLS") && H("SILENT TONE") && H("CALM");
    const claim = !base ? "UNDECIDED"
        : H("DAY AGAIN") && H("NIGHT AGAIN") && H("DEPTH AGAIN") && H("DEPTH SURVIVES THE NIGHT") && H("AND IS NOT SMALL") ? "SUPPORTED"
        : H("DAY AGAIN") && H("NIGHT AGAIN") && H("DEPTH AGAIN") && !H("DEPTH SURVIVES THE NIGHT") ? "REFUTED" : "UNDECIDED";
    return { whole, why, rows: out, claim, seen: { ag, night: p, dayDepth: dp, allPairs: all, dayPairs: day } };
}

export const brierOf = (s) => {
    const l = Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
    l.push((ONE.forecast.CLAIM - (s.claim === "SUPPORTED" ? 1 : 0)) ** 2);
    return l.reduce((a, x) => a + x, 0) / l.length;
};

export { agreementOf, windowsOf, corrOf, readOutOf, waveOf, nightRise, depthLoss, depthOf, medianOf, pairedOf, pairDropOf, DAY };
