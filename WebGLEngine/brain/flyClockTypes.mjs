// WebGLEngine/brain/flyClockTypes.mjs -- STAGE 20g (brain/FLY_DAY_DEMO_WIP.md section 52): WHICH DN1p CELLS HOLD THE NIGHT, AND DOES ANY OTHER INHIBITION DO IT?
// Section 51.4 wrote this question into its own "what it cannot say": nothing in stage 20f distinguishes DN1pA from DN1pB, because twelve cells went silent together. And 51's control was matched in number but not in kind -- s-LNv and LNd_b are
// cholinergic, so 51.5 showed only that silencing twelve cells that PUSH does not raise the night. The circuit's own transmitters gave the control that answers it: DN1a is glutamatergic with exactly four cells, DN1pB's count, wired onto the evening
// cells as the DN1p cells are. So five clock arms run over ONE set of days -- the clock's day, the full twelve, DN1pA alone (8), DN1pB alone (4), DN1a alone (4) -- and every dose is paired day for day against the SAME six clock-arm days.
// EVERY COMPARISON IS INSIDE ONE RUN. Sections 50.5 and 51.5 were each caught by a number read across day sets, so the full cut is re-run here as an arm rather than carried over from 51.5.
// The days are 18 to 23, seeds 432 to 575. Stages 20c to 20f spent 0 to 431 between them and `score` refuses a run carrying any of them.
"use strict";
import { CLOCK, OSC, waveOf } from "./flyClock.mjs";
import { SHAPE, groupMv, jitterOf } from "./flyClockShape.mjs";
import { OUT, readOutOf } from "./flyClockOut.mjs";
import { DAY, agreementOf, windowsOf, corrOf } from "./flyClockDay.mjs";
import { nightRise, depthLoss, depthOf, medianOf, pairedOf } from "./flyClockNight.mjs";
import * as T from "./flyTaste.mjs";
import * as L from "./lifShiuWgsl.mjs";

export const TYPES = Object.freeze({
    section: 52,
    run: "brain/flyDay-stage20g.run.json",
    days: Object.freeze([18, 19, 20, 21, 22, 23]),            // seeds 432 to 575
    spent: Object.freeze({ lo: 0, hi: 431 }),                 // what stages 20c, 20d, 20e and 20f spent between them
    armDays: Object.freeze({ WHOLE: 6, FULL: 6, A: 6, B: 6, DN1A: 6, FLAT: 3, TONE: 1 }),
    silence: Object.freeze({ WHOLE: [], FULL: ["DN1pA", "DN1pB"], A: ["DN1pA"], B: ["DN1pB"], DN1A: ["DN1a"], FLAT: [], TONE: [] }),
    sizes: Object.freeze({ WHOLE: 0, FULL: 12, A: 8, B: 4, DN1A: 4, FLAT: 0, TONE: 0 }),   // the note's "the five cuts take 12, 8, 4, 4 and 0 cells"
    bars: Object.freeze({
        reaches: 1.0, calm: 2000000, agrees: 0.40, disagrees: 0.20,
        fullDays: 5,        // FULL AGAIN
        aDays: 5,           // A RISES
        bDays: 4,           // B RISES
        dn1aDays: 3,        // DN1a RAISES LESS OFTEN: at MOST this many
    }),
    forecast: Object.freeze({
        CELLS: 0.96, "SILENT TONE": 0.90, REACHES: 0.85, CALM: 0.85, "DAY AGAIN": 0.70,
        "FULL AGAIN": 0.80, "A RISES": 0.70, "B RISES": 0.55, "NEITHER IS THE WHOLE": 0.70, "A OVER B": 0.65,
        "DN1a RAISES LESS OFTEN": 0.55, "DN1a IS SMALLER": 0.60, "DEPTH FOLLOWS": 0.55, "FLAT UNSHAPED": 0.85, CLAIM: 0.35,
    }),
});

export const armsOf = () => Object.keys(TYPES.armDays);
export const cutArms = () => armsOf().filter((a) => TYPES.silence[a].length > 0);
export const cutSize = (arm) => TYPES.silence[arm].reduce((a, g) => a + CLOCK.counts[g], 0);
export const seedOf = (day, h) => day * 24 + h;

export function planOf() {
    const out = [];
    for (const arm of armsOf()) for (const day of TYPES.days.slice(0, TYPES.armDays[arm])) for (let h = 0; h < CLOCK.hours; h++) out.push({ arm, day, h, seed: seedOf(day, h) });
    return out;
}

// The currents of one hour. Sections 50's and 51's, unchanged: the tone on every non-clock cell, the clock's day on the clock (the band's midpoint for FLAT, nothing for TONE), then this arm's own types switched off.
export function currentsOf(wave, arm, h, groups, n, seed) {
    if (!TYPES.silence[arm]) throw new Error(`flyClockTypes: ${arm} is not one of the registered arms`);
    const iExt = new Float32Array(n).fill(OUT.tone), silenced = new Uint8Array(n);
    if (arm !== "TONE") for (const name of Object.keys(CLOCK.types)) {
        const v = arm === "FLAT" ? SHAPE.mid : groupMv(wave, name, h);
        for (const i of groups[name]) iExt[i] = v + jitterOf(seed, i);
    }
    for (const g of TYPES.silence[arm]) for (const i of groups[g]) silenced[i] = 1;
    return { iExt, silenced };
}

export function typesTrial(net, groups, readOut, { wave, arm, h, m }, seed) {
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
    const A = run.arms, F = TYPES.forecast, B = TYPES.bars;
    const seeds = Object.values(A).flat(2).map((x) => x.seed);
    const fresh = seeds.every((s) => s > TYPES.spent.hi) && Math.min(...seeds) === 432 && Math.max(...seeds) === 575;
    const shapedRun = run.section === TYPES.section && String(run.days) === String(TYPES.days) && JSON.stringify(run.armDays) === JSON.stringify({ ...TYPES.armDays })
        && armsOf().every((a) => A[a] && A[a].length === TYPES.armDays[a] && A[a].every((d) => d.length === CLOCK.hours && d.every((x, h) => x.h === h)))
        && planOf().every((j) => A[j.arm][TYPES.days.indexOf(j.day)][j.h].seed === j.seed);
    const counts = Object.keys(CLOCK.counts).every((k) => run.cells[k] === CLOCK.counts[k]) && run.graph === CLOCK.graph
        && OUT.groups.every((g) => run.readout[g] > 0) && run.tone === OUT.tone;
    // The doses are the round: each arm's cut must be the registered TYPES and the registered COUNT, and the run's own record of them must agree.
    const doses = JSON.stringify(run.silence) === JSON.stringify({ ...TYPES.silence })
        && armsOf().every((a) => cutSize(a) === TYPES.sizes[a]) && !!run.cutSizes && armsOf().every((a) => run.cutSizes[a] === TYPES.sizes[a])
        && cutSize("A") + cutSize("B") === cutSize("FULL") && cutSize("DN1A") === cutSize("B");
    const choices = run.band.lo === SHAPE.mv.lo && run.band.hi === SHAPE.mv.hi && run.band.mid === SHAPE.mid && run.band.jitter === SHAPE.jitter && run.band.salt === SHAPE.salt
        && Object.keys(SHAPE.peak).every((g) => run.phases[g] === SHAPE.peak[g]) && String(run.flat) === String(SHAPE.flat)
        && !!run.osc?.params && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    const whole = shapedRun && fresh && counts && doses && choices;
    const why = !fresh ? "a seed is one of stage 20c's, 20d's, 20e's or 20f's, so this is not a run of days never run"
        : !shapedRun ? "the arms, days, hours or seeds are not the registered ones"
        : !doses ? "the five cuts are not the registered types and counts (12, 8, 4, 4 and 0)"
        : !counts ? "the cell counts, graph, read-outs or tone are not the registered ones"
        : !choices ? "the band, jitter, phases or oscillator are not the registered ones" : "";

    const p = Object.fromEntries(cutArms().map((a) => [a, pairedOf(A, a)]));
    const ag = Object.fromEntries(armsOf().map((a) => [a, agreementOf(A[a])]));
    const wholeHz = A.WHOLE.flat().map((x) => x.hz.DN), hours = Object.values(A).flat(2);
    const most = Math.max(...hours.map((x) => x.spikes));
    const med = (a) => p[a].medianRise, loss = (a) => p[a].medianLoss;

    const rows = {
        CELLS: [`${armsOf().map((a) => `${a} ${TYPES.armDays[a]}`).join(", ")} days of ${CLOCK.hours} hours, days ${TYPES.days.join(", ")}, seeds ${Math.min(...seeds)} to ${Math.max(...seeds)}, none of ${TYPES.spent.lo} to ${TYPES.spent.hi}; the cuts take ${armsOf().map((a) => cutSize(a)).join(", ")} cells`, whole],
        "SILENT TONE": [`all ${A.TONE[0].length} hours of the tone alone fire ${A.TONE[0].reduce((a, x) => a + x.spikes, 0)} spikes`, A.TONE[0].every((x) => x.spikes === 0)],
        REACHES: [`the descending cells fire in ${wholeHz.filter((x) => x > 0).length} of ${wholeHz.length} hours, median ${(medianOf(wholeHz) ?? 0).toFixed(2)} Hz a cell`, wholeHz.every((x) => x > 0) && medianOf(wholeHz) > B.reaches],
        CALM: [`the most ${most} spikes an hour, of ${B.calm}`, most <= B.calm && hours.every((x) => x.finite)],
        "DAY AGAIN": [`the clock's day agrees at ${ag.WHOLE.mean === null ? "none" : ag.WHOLE.mean.toFixed(3)} over ${ag.WHOLE.pairs} pairs`, ag.WHOLE.mean !== null && ag.WHOLE.mean >= B.agrees],
        "FULL AGAIN": [`the full twelve raise the night on ${p.FULL.rose} of ${p.FULL.days} days (${p.FULL.rises.map((x) => x.toFixed(2)).join(", ")}), median ${(med("FULL") ?? 0).toFixed(2)}`, p.FULL.rose >= B.fullDays],
        "A RISES": [`DN1pA's eight raise the night on ${p.A.rose} of ${p.A.days} days (${p.A.rises.map((x) => x.toFixed(2)).join(", ")}), median ${(med("A") ?? 0).toFixed(2)}`, p.A.rose >= B.aDays],
        "B RISES": [`DN1pB's four raise the night on ${p.B.rose} of ${p.B.days} days (${p.B.rises.map((x) => x.toFixed(2)).join(", ")}), median ${(med("B") ?? 0).toFixed(2)}`, p.B.rose >= B.bDays],
        "NEITHER IS THE WHOLE": [`A's median ${(med("A") ?? 0).toFixed(2)} and B's ${(med("B") ?? 0).toFixed(2)} against the full twelve's ${(med("FULL") ?? 0).toFixed(2)} Hz a cell`, med("A") !== null && med("B") !== null && med("FULL") !== null && med("A") < med("FULL") && med("B") < med("FULL")],
        "A OVER B": [`A's median rise ${(med("A") ?? 0).toFixed(2)} against B's ${(med("B") ?? 0).toFixed(2)} Hz a cell`, med("A") !== null && med("B") !== null && med("A") > med("B")],
        "DN1a RAISES LESS OFTEN": [`DN1a's four raise the night on ${p.DN1A.rose} of ${p.DN1A.days} days (${p.DN1A.rises.map((x) => x.toFixed(2)).join(", ")})`, p.DN1A.rose <= B.dn1aDays],
        "DN1a IS SMALLER": [`DN1a's median rise ${(med("DN1A") ?? 0).toFixed(2)} against DN1pB's ${(med("B") ?? 0).toFixed(2)} Hz a cell, at four cells each`, med("DN1A") !== null && med("B") !== null && med("DN1A") < med("B")],
        "DEPTH FOLLOWS": [`the full twelve's median depth loss ${(loss("FULL") ?? 0).toFixed(2)} against A's ${(loss("A") ?? 0).toFixed(2)} and B's ${(loss("B") ?? 0).toFixed(2)} Hz a cell`, loss("FULL") !== null && loss("A") !== null && loss("B") !== null && loss("FULL") >= loss("A") && loss("FULL") >= loss("B")],
        "FLAT UNSHAPED": [`the flat control agrees at ${ag.FLAT.mean === null ? "none" : ag.FLAT.mean.toFixed(3)} over ${ag.FLAT.pairs} pairs`, ag.FLAT.mean !== null && ag.FLAT.mean < B.disagrees],
    };
    const out = {};
    for (const [k, [said, held]] of Object.entries(rows)) out[k] = { said, held: whole ? held : null, forecast: F[k] };
    const H = (k) => out[k].held === true;
    const base = H("CELLS") && H("SILENT TONE") && H("CALM");
    const claim = !base ? "UNDECIDED"
        : H("DAY AGAIN") && H("FULL AGAIN") && H("A RISES") && H("B RISES") && H("NEITHER IS THE WHOLE") ? "SUPPORTED"
        : H("DAY AGAIN") && H("FULL AGAIN") && !H("A RISES") && !H("B RISES") ? "REFUTED" : "UNDECIDED";
    return { whole, why, rows: out, claim, seen: { ag, paired: p } };
}

export const brierOf = (s) => {
    const l = Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
    l.push((TYPES.forecast.CLAIM - (s.claim === "SUPPORTED" ? 1 : 0)) ** 2);
    return l.reduce((a, x) => a + x, 0) / l.length;
};

export { agreementOf, windowsOf, corrOf, readOutOf, waveOf, nightRise, depthLoss, depthOf, medianOf, pairedOf, DAY };
