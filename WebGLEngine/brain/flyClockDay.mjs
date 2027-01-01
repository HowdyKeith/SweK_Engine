// WebGLEngine/brain/flyClockDay.mjs -- STAGE 20d (brain/FLY_DAY_DEMO_WIP.md section 49): THE CLOCK'S DAY, MEASURED PROPERLY.
// Section 48.5 established that the clock reaches his descending neurons but could not show the output's shape is the clock's: its rule compared the busiest single hour to the quietest, and with a near-empty hour in every day the flat
// control swung 71 to 77 times too. Two measures computed AFTER that read separated the arms at once -- the hour-by-hour agreement between days, and six-hour window means -- and this module registers both as rows.
// IT IS A REPLICATION AND THE MEASURES WERE CHOSEN AFTER SEEING THEM WORK, so it runs days 3 to 7, seeds 72 to 191, which no stage has run; CELLS checks that none of them is one of stage 20c's 0 to 71.
// The tone, the band, the jitter, the phases, the groups, the read-outs, the trial and the weight are section 48's and section 47's, imported, not copied. No row counts peaks and no row divides by a single hour.
// Pure: no file reading, no clock, no randomness of its own. tools/flyClockDayRun.mjs runs and reads it; tools/ship/flyClockDay-selfcheck.mjs holds it.
"use strict";
import { CLOCK, OSC, seedOf } from "./flyClock.mjs";
import { SHAPE } from "./flyClockShape.mjs";
import { OUT } from "./flyClockOut.mjs";

export const DAY = Object.freeze({
    section: 49,
    run: "brain/flyDay-stage20d.run.json",
    days: Object.freeze([3, 4, 5, 6, 7]),                                   // seeds 72 to 191; stage 20c ran days 0 to 2, seeds 0 to 71
    armDays: Object.freeze({ WHOLE: 5, FLAT: 5, CUT: 3, TONE: 1 }),         // a budget choice, made in the open in 49.3
    windows: Object.freeze({ morning: [0, 5], middle: [6, 11], evening: [12, 17], night: [18, 23] }),
    spent: Object.freeze({ lo: 0, hi: 71 }),                               // the seeds stage 20c spent, which this stage may not touch
    bars: Object.freeze({ reaches: 1.0, calm: 2000000, agrees: 0.40, disagrees: 0.20, shaped: 3.0, unshaped: 2.0, shapedDays: 4, nightDays: 4, middleDays: 4, cutDays: 3 }),
    forecast: Object.freeze({ CELLS: 0.96, "SILENT TONE": 0.90, REACHES: 0.85, CALM: 0.85, AGREES: 0.75, "FLAT DISAGREES": 0.80, SHAPED: 0.80, "FLAT UNSHAPED": 0.75, "QUIET NIGHT": 0.70, "PEAK MIDDLE": 0.60, "CUT LIFTS": 0.80, CLAIM: 0.60 }),
});

export const armsOf = () => Object.keys(DAY.armDays);
/** The hours to run, in the run's order: each arm's days are the first armDays of the registered days. */
export function planOf() {
    const out = [];
    for (const arm of armsOf()) for (const day of DAY.days.slice(0, DAY.armDays[arm])) for (let h = 0; h < CLOCK.hours; h++) out.push({ arm, day, h, seed: seedOf(day, h) });
    return out;
}

const mean = (l) => l.reduce((a, x) => a + x, 0) / l.length;
/** Pearson's correlation of two equally long lists; null if either does not vary. */
export function corrOf(x, y) {
    if (x.length !== y.length || x.length < 2) throw new Error("flyClockDay: two days of the same length are needed");
    const mx = mean(x), my = mean(y);
    const sx = Math.sqrt(x.reduce((a, v) => a + (v - mx) ** 2, 0)), sy = Math.sqrt(y.reduce((a, v) => a + (v - my) ** 2, 0));
    if (!(sx > 0) || !(sy > 0)) return null;
    return x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / (sx * sy);
}
/** An arm's agreement: the mean correlation over every pair of its days, by the read-out's hourly rates. */
export function agreementOf(days, g = "DN") {
    const l = [];
    for (let i = 0; i < days.length; i++) for (let j = i + 1; j < days.length; j++) {
        const c = corrOf(days[i].map((x) => x.hz[g]), days[j].map((x) => x.hz[g]));
        if (c !== null) l.push(c);
    }
    return { pairs: l.length, mean: l.length ? mean(l) : null, each: l };
}
/** The four window means of a set of days, pooled over every hour in the window, and the busiest over the quietest. */
export function windowsOf(days, g = "DN") {
    const out = {};
    for (const [name, [a, b]] of Object.entries(DAY.windows)) out[name] = mean(days.flatMap((d) => d.slice(a, b + 1).map((x) => x.hz[g])));
    const vals = Object.values(out), lo = Math.min(...vals);
    return { ...out, ratio: lo > 0 ? Math.max(...vals) / lo : Infinity, busiest: Object.keys(out).find((k) => out[k] === Math.max(...vals)), quietest: Object.keys(out).find((k) => out[k] === lo) };
}
const overDay = (d, g = "DN") => d.reduce((a, x) => a + x.hz[g], 0);

export function score(run) {
    const A = run.arms ?? {};
    const shapedRun = armsOf().every((a) => Array.isArray(A[a]) && A[a].length === DAY.armDays[a]
        && A[a].every((d, i) => Array.isArray(d) && d.length === CLOCK.hours && d.every((x, h) => x.h === h && x.seed === seedOf(DAY.days[i], h) && x.finite)));
    const fresh = armsOf().every((a) => (A[a] ?? []).every((d) => d.every((x) => x.seed > DAY.spent.hi)));        // 49.1: not one of stage 20c's seeds
    const counts = !!run.readout && OUT.groups.every((g) => run.readout[g] > 0) && !!run.cells && Object.entries(CLOCK.counts).every(([k, v]) => run.cells[k] === v);
    const choices = run.section === DAY.section && run.graph === CLOCK.graph && run.tone === OUT.tone
        && run.band?.lo === SHAPE.mv.lo && run.band?.hi === SHAPE.mv.hi && run.band?.mid === SHAPE.mid && run.band?.jitter === SHAPE.jitter && run.band?.salt === SHAPE.salt
        && !!run.phases && Object.entries(SHAPE.peak).every(([k, v]) => run.phases[k] === v) && Object.keys(run.phases).length === Object.keys(SHAPE.peak).length
        && String(run.flat) === String(SHAPE.flat) && String(run.days) === String(DAY.days)
        && !!run.osc?.params && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    const whole = shapedRun && fresh && counts && choices;
    const rows = {};
    if (!whole) {
        const why = !fresh ? "a seed is one of stage 20c's, so this is not a run of days never run" : !shapedRun ? "the arms, days, hours or seeds are not the registered ones" : !counts ? "the cell counts are not the registered ones" : "the band, phases, tone, graph, days or oscillator are not the registered ones";
        for (const k of Object.keys(DAY.forecast)) if (k !== "CLAIM") rows[k] = { held: null, said: why, forecast: DAY.forecast[k] };
        return { whole: false, rows, claim: "UNDECIDED", why };
    }
    const say = (k, held, said) => { rows[k] = { held, said, forecast: DAY.forecast[k] }; };
    say("CELLS", true, `${armsOf().map((a) => `${a} ${DAY.armDays[a]}`).join(", ")} days of ${CLOCK.hours} hours, days ${DAY.days.join(", ")}, seeds ${Math.min(...A.WHOLE.flat().map((x) => x.seed))} to ${Math.max(...A.WHOLE.flat().map((x) => x.seed))}, none of stage 20c's`);
    const tone = A.TONE.flat(), loud = tone.filter((x) => x.spikes !== 0);
    say("SILENT TONE", loud.length === 0, loud.length === 0 ? `all ${tone.length} hours of the tone alone fire 0 spikes` : `${loud.length} of ${tone.length} hours fire (the most ${Math.max(...loud.map((x) => x.spikes))})`);
    const W = A.WHOLE.flat(), quiet = W.filter((x) => x.hz.DN <= 0), m = [...W.map((x) => x.hz.DN)].sort((a, b) => a - b)[Math.floor(W.length / 2)];
    say("REACHES", quiet.length === 0 && m >= DAY.bars.reaches, `the descending cells fire in ${W.length - quiet.length} of ${W.length} hours, median ${m.toFixed(2)} Hz a cell`);
    let worst = 0; for (const a of armsOf()) for (const d of A[a]) for (const x of d) worst = Math.max(worst, x.spikes);
    say("CALM", worst <= DAY.bars.calm, `the most ${worst} spikes an hour, of ${DAY.bars.calm}`);
    const agW = agreementOf(A.WHOLE), agF = agreementOf(A.FLAT);
    say("AGREES", agW.mean !== null && agW.mean >= DAY.bars.agrees, `the clock's days agree at ${agW.mean === null ? "nothing" : agW.mean.toFixed(3)} over ${agW.pairs} pairs (${agW.each.map((x) => x.toFixed(2)).join(", ")})`);
    say("FLAT DISAGREES", agF.mean !== null && agF.mean < DAY.bars.disagrees, `the flat control's days agree at ${agF.mean === null ? "nothing" : agF.mean.toFixed(3)} over ${agF.pairs} pairs`);
    const wW = windowsOf(A.WHOLE), wF = windowsOf(A.FLAT), each = A.WHOLE.map((d) => windowsOf([d]));
    const shapedDays = each.filter((x) => x.ratio >= DAY.bars.shaped).length;
    say("SHAPED", wW.ratio >= DAY.bars.shaped && shapedDays >= DAY.bars.shapedDays, `the clock's windows read ${Object.keys(DAY.windows).map((k) => `${k} ${wW[k].toFixed(2)}`).join(", ")}, a ratio of ${wW.ratio.toFixed(2)}; ${shapedDays} of ${DAY.armDays.WHOLE} days over ${DAY.bars.shaped}`);
    say("FLAT UNSHAPED", wF.ratio < DAY.bars.unshaped, `the flat control's windows read ${Object.keys(DAY.windows).map((k) => `${k} ${wF[k].toFixed(2)}`).join(", ")}, a ratio of ${wF.ratio.toFixed(2)}`);
    const nights = each.filter((x) => x.quietest === "night").length, middles = each.filter((x) => x.busiest === "middle").length;
    say("QUIET NIGHT", nights >= DAY.bars.nightDays, `ZT 18 to 23 is the quietest window on ${nights} of ${DAY.armDays.WHOLE} days`);
    say("PEAK MIDDLE", middles >= DAY.bars.middleDays, `ZT 6 to 11 is the busiest window on ${middles} of ${DAY.armDays.WHOLE} days (the others: ${each.map((x) => x.busiest).join(", ")})`);
    const lifted = A.CUT.filter((d, i) => overDay(d) > overDay(A.WHOLE[i])).length;
    say("CUT LIFTS", lifted >= DAY.bars.cutDays, `the cut raises the descending cells' day on ${lifted} of ${DAY.armDays.CUT} days (${A.CUT.map((d, i) => (overDay(d) / overDay(A.WHOLE[i])).toFixed(2)).join(", ")} times)`);
    const H = (k) => rows[k].held === true, base = H("SILENT TONE") && H("CALM");
    const claim = !base ? "UNDECIDED"
        : H("AGREES") && H("FLAT DISAGREES") && H("SHAPED") && H("FLAT UNSHAPED") ? "SUPPORTED"
        : !H("AGREES") || !H("SHAPED") ? "REFUTED" : "UNDECIDED";
    return { whole: true, rows, claim };
}

export function brierOf(s) {
    const l = Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
    l.push((DAY.forecast.CLAIM - (s.claim === "SUPPORTED" ? 1 : 0)) ** 2);
    return l.reduce((a, x) => a + x, 0) / l.length;
}
