// WebGLEngine/brain/flyClockCarve.mjs -- STAGE 20e (brain/FLY_DAY_DEMO_WIP.md section 50): IS THE DAY CARVED BY THE DN1p CELLS?
// Section 49.5 found, in a row it had not registered, that cutting the DN1p cells does not merely raise his output but destroys the day: the window ratio fell from 7.91 to 1.33, the night stopped being quiet, and the days stopped agreeing
// with one another (-0.039, the flat control's number). This module registers that, and guards it two ways that are rows of their own: the days are 8 to 11, seeds 192 to 287, which no stage has run (20c spent 0 to 71, 20d spent 72 to 191),
// and a matched arm silences the s-LNv and LNd_b cells -- eight plus four, exactly the twelve of DN1pA plus DN1pB -- which the claim requires to KEEP its shape. Without that arm the finding would be about silencing, not about these cells.
// The day, the tone, the band, the jitter, the phases, the read-outs and the trial are sections 47, 48 and 49's, imported. The two measures are section 49's agreementOf and windowsOf, imported, not re-implemented.
// Pure: no file reading, no clock, no randomness of its own. tools/flyClockCarveRun.mjs runs and reads it; tools/ship/flyClockCarve-selfcheck.mjs holds it.
"use strict";
import { CLOCK, OSC, seedOf, waveOf } from "./flyClock.mjs";
import { SHAPE, jitterOf, groupMv } from "./flyClockShape.mjs";
import { OUT, readOutOf } from "./flyClockOut.mjs";
import { DAY, agreementOf, windowsOf, corrOf } from "./flyClockDay.mjs";
import { TASTE, paramsOf } from "./flyTaste.mjs";
import { LIF_PARAMS, inputsOf, makeState, stepCpuActive } from "./lifShiuWgsl.mjs";

export const CARVE = Object.freeze({
    section: 50,
    run: "brain/flyDay-stage20e.run.json",
    days: Object.freeze([8, 9, 10, 11]),                                    // seeds 192 to 287
    spent: Object.freeze({ lo: 0, hi: 191 }),                              // what stages 20c and 20d spent between them
    armDays: Object.freeze({ WHOLE: 4, CUT: 4, OTHER: 4, FLAT: 3, TONE: 1 }),
    // Which clock groups each arm silences. CUT and OTHER silence twelve cells each: DN1pA 8 + DN1pB 4, against s-LNv 8 + LNd_b 4.
    silence: Object.freeze({ WHOLE: Object.freeze([]), CUT: Object.freeze(["DN1pA", "DN1pB"]), OTHER: Object.freeze(["s-LNv", "LNd_b"]), FLAT: Object.freeze([]), TONE: Object.freeze([]) }),
    bars: Object.freeze({ reaches: 1.0, calm: 2000000, agrees: 0.40, shaped: 3.0, unshapes: 2.0, disagrees: 0.20, night: 2.0, cutDays: 4 }),
    forecast: Object.freeze({ CELLS: 0.96, "SILENT TONE": 0.90, REACHES: 0.85, CALM: 0.85, "DAY AGAIN": 0.75, "CUT UNSHAPES": 0.70, "CUT DISAGREES": 0.65, "CUT'S LOUD NIGHT": 0.75, "OTHER KEEPS": 0.50, "CUT LIFTS": 0.80, "FLAT UNSHAPED": 0.85, CLAIM: 0.45 }),
});

export const armsOf = () => Object.keys(CARVE.armDays);
/** The twelve cells each cut takes out, by the registered counts: the gate checks the two are equal. */
export const cutSize = (arm) => CARVE.silence[arm].reduce((a, g) => a + CLOCK.counts[g], 0);

export function planOf() {
    const out = [];
    for (const arm of armsOf()) for (const day of CARVE.days.slice(0, CARVE.armDays[arm])) for (let h = 0; h < CLOCK.hours; h++) out.push({ arm, day, h, seed: seedOf(day, h) });
    return out;
}

/** An hour's currents: the tone on every cell that is not a clock cell, the clock's day (or the band's midpoint, in FLAT, or nothing at all, in TONE) on the clock's, and the arm's groups silenced. */
export function currentsOf(wave, arm, h, groups, n, seed) {
    if (!(arm in CARVE.silence)) throw new Error(`flyClockCarve: ${arm} is not one of the registered arms`);
    const iExt = new Float64Array(n), q = new Uint8Array(n);
    iExt.fill(OUT.tone);
    if (arm !== "TONE") for (const name of Object.keys(CLOCK.types)) {
        const v = arm === "FLAT" ? SHAPE.mid : groupMv(wave, name, h);
        for (const i of groups[name]) iExt[i] = v + jitterOf(seed, i);
    }
    for (const g of CARVE.silence[arm]) {
        if (!(g in CLOCK.counts)) throw new Error(`flyClockCarve: ${g} is not a clock cell type`);
        for (const i of groups[g]) q[i] = 1;            // groupsOf keys by raw cell type as well as by group name, so DN1pA and s-LNv are reachable directly
    }
    return { iExt, silenced: q };
}

export function carveTrial(net, groups, readOut, { wave, arm, h, m }, seed, { steps = CLOCK.steps } = {}) {
    const p = paramsOf(m), { iExt, silenced } = currentsOf(wave, arm, h, groups, net.n, seed);
    const st = makeState(net.n, TASTE.model.slots, p); st.spikes = { push() {} };
    stepCpuActive(net, inputsOf(net.n, { iExt, silenced }, p), st, steps, { seed, p });
    let spikes = 0, fired = 0, finite = true;
    for (let i = 0; i < net.n; i++) { const c = st.counts[i]; if (!Number.isFinite(st.v[i])) finite = false; spikes += c; if (c > 0) fired++; }
    const secs = (steps * LIF_PARAMS.dt_ms) / 1000, hz = {};
    for (const g of OUT.groups) hz[g] = readOut[g].length ? readOut[g].reduce((a, i) => a + st.counts[i], 0) / readOut[g].length / secs : 0;
    hz.CLOCK = groups.CLOCK.reduce((a, i) => a + st.counts[i], 0) / groups.CLOCK.length / secs;
    return { h, seed, arm, spikes, fired, finite, hz };
}

const overDay = (d, g = "DN") => d.reduce((a, x) => a + x.hz[g], 0);

export function score(run) {
    const A = run.arms ?? {};
    const shapedRun = armsOf().every((a) => Array.isArray(A[a]) && A[a].length === CARVE.armDays[a]
        && A[a].every((d, i) => Array.isArray(d) && d.length === CLOCK.hours && d.every((x, h) => x.h === h && x.seed === seedOf(CARVE.days[i], h) && x.finite)));
    const fresh = armsOf().every((a) => (A[a] ?? []).every((d) => d.every((x) => x.seed > CARVE.spent.hi)));
    const counts = !!run.readout && OUT.groups.every((g) => run.readout[g] > 0) && !!run.cells && Object.entries(CLOCK.counts).every(([k, v]) => run.cells[k] === v);
    const matched = cutSize("CUT") === cutSize("OTHER") && cutSize("CUT") === 12 && JSON.stringify(run.silence) === JSON.stringify({ ...CARVE.silence })
        && !!run.cutSizes && armsOf().every((a) => run.cutSizes[a] === cutSize(a));      // the run records what each arm actually took out, and it must agree with the module
    const choices = run.section === CARVE.section && run.graph === CLOCK.graph && run.tone === OUT.tone
        && run.band?.lo === SHAPE.mv.lo && run.band?.hi === SHAPE.mv.hi && run.band?.mid === SHAPE.mid && run.band?.jitter === SHAPE.jitter && run.band?.salt === SHAPE.salt
        && !!run.phases && Object.entries(SHAPE.peak).every(([k, v]) => run.phases[k] === v) && Object.keys(run.phases).length === Object.keys(SHAPE.peak).length
        && String(run.flat) === String(SHAPE.flat) && String(run.days) === String(CARVE.days) && String(Object.keys(DAY.windows)) === "morning,middle,evening,night"
        && !!run.osc?.params && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    const whole = shapedRun && fresh && counts && matched && choices;
    const rows = {};
    if (!whole) {
        const why = !fresh ? "a seed is one of stage 20c's or 20d's, so this is not a run of days never run"
            : !shapedRun ? "the arms, days, hours or seeds are not the registered ones"
            : !counts ? "the cell counts are not the registered ones"
            : !matched ? "the two cuts are not the registered twelve cells each" : "the band, phases, tone, graph, days, windows or oscillator are not the registered ones";
        for (const k of Object.keys(CARVE.forecast)) if (k !== "CLAIM") rows[k] = { held: null, said: why, forecast: CARVE.forecast[k] };
        return { whole: false, rows, claim: "UNDECIDED", why };
    }
    const say = (k, held, said) => { rows[k] = { held, said, forecast: CARVE.forecast[k] }; };
    say("CELLS", true, `${armsOf().map((a) => `${a} ${CARVE.armDays[a]}`).join(", ")} days of ${CLOCK.hours} hours, days ${CARVE.days.join(", ")}, seeds ${Math.min(...A.WHOLE.flat().map((x) => x.seed))} to ${Math.max(...A.WHOLE.flat().map((x) => x.seed))}, none of 0 to ${CARVE.spent.hi}; each cut takes ${cutSize("CUT")} cells`);
    const tone = A.TONE.flat(), loud = tone.filter((x) => x.spikes !== 0);
    say("SILENT TONE", loud.length === 0, loud.length === 0 ? `all ${tone.length} hours of the tone alone fire 0 spikes` : `${loud.length} of ${tone.length} hours fire (the most ${Math.max(...loud.map((x) => x.spikes))})`);
    const W = A.WHOLE.flat(), quiet = W.filter((x) => x.hz.DN <= 0), med = [...W.map((x) => x.hz.DN)].sort((a, b) => a - b)[Math.floor(W.length / 2)];
    say("REACHES", quiet.length === 0 && med >= CARVE.bars.reaches, `the descending cells fire in ${W.length - quiet.length} of ${W.length} hours, median ${med.toFixed(2)} Hz a cell`);
    let worst = 0; for (const a of armsOf()) for (const d of A[a]) for (const x of d) worst = Math.max(worst, x.spikes);
    say("CALM", worst <= CARVE.bars.calm, `the most ${worst} spikes an hour, of ${CARVE.bars.calm}`);
    const ag = Object.fromEntries(armsOf().map((a) => [a, agreementOf(A[a])])), wi = Object.fromEntries(armsOf().map((a) => [a, windowsOf(A[a])]));
    const shown = (a) => `agreement ${ag[a].mean === null ? "none" : ag[a].mean.toFixed(3)} over ${ag[a].pairs} pairs, windows ${Object.keys(DAY.windows).map((k) => `${k} ${wi[a][k].toFixed(2)}`).join(", ")}, ratio ${wi[a].ratio.toFixed(2)}`;
    say("DAY AGAIN", ag.WHOLE.mean !== null && ag.WHOLE.mean >= CARVE.bars.agrees && wi.WHOLE.ratio >= CARVE.bars.shaped, `the clock's day: ${shown("WHOLE")}`);
    say("CUT UNSHAPES", wi.CUT.ratio < CARVE.bars.unshapes, `with the DN1p cells cut: ${shown("CUT")}`);
    say("CUT DISAGREES", ag.CUT.mean !== null && ag.CUT.mean < CARVE.bars.disagrees, `the cut's days agree at ${ag.CUT.mean === null ? "nothing" : ag.CUT.mean.toFixed(3)} over ${ag.CUT.pairs} pairs`);
    const nightLift = wi.WHOLE.night > 0 ? wi.CUT.night / wi.WHOLE.night : Infinity;
    say("CUT'S LOUD NIGHT", nightLift >= CARVE.bars.night, `the cut's night is ${nightLift === Infinity ? "unboundedly" : nightLift.toFixed(2) + " times"} the clock's (${wi.CUT.night.toFixed(2)} against ${wi.WHOLE.night.toFixed(2)} Hz a cell)`);
    say("OTHER KEEPS", ag.OTHER.mean !== null && ag.OTHER.mean >= CARVE.bars.agrees && wi.OTHER.ratio >= CARVE.bars.shaped, `with the matched twelve cut: ${shown("OTHER")}`);
    const lifted = A.CUT.filter((d, i) => overDay(d) > overDay(A.WHOLE[i])).length;
    say("CUT LIFTS", lifted >= CARVE.bars.cutDays, `the cut raises the descending cells' day on ${lifted} of ${CARVE.armDays.CUT} days (${A.CUT.map((d, i) => (overDay(d) / overDay(A.WHOLE[i])).toFixed(2)).join(", ")} times)`);
    say("FLAT UNSHAPED", wi.FLAT.ratio < CARVE.bars.unshapes && ag.FLAT.mean !== null && ag.FLAT.mean < CARVE.bars.disagrees, `the flat control: ${shown("FLAT")}`);
    const H = (k) => rows[k].held === true, base = H("SILENT TONE") && H("CALM");
    const claim = !base ? "UNDECIDED"
        : H("DAY AGAIN") && H("CUT UNSHAPES") && H("CUT DISAGREES") && H("OTHER KEEPS") ? "SUPPORTED"
        : H("DAY AGAIN") && !H("CUT UNSHAPES") ? "REFUTED" : "UNDECIDED";
    return { whole: true, rows, claim, seen: { ag, wi } };
}

export function brierOf(s) {
    const l = Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
    l.push((CARVE.forecast.CLAIM - (s.claim === "SUPPORTED" ? 1 : 0)) ** 2);
    return l.reduce((a, x) => a + x, 0) / l.length;
}
export { agreementOf, windowsOf, corrOf, readOutOf, waveOf };
