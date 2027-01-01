// WebGLEngine/brain/flyClockOut.mjs -- STAGE 20c (brain/FLY_DAY_DEMO_WIP.md section 48): THE CLOCK'S READ-OUT.
// Section 47.5 refuted the mended day and named the read-out as the cause: a mean over 52 anti-phased clock cells cancels what it adds, and in sections 46 and 47 nothing outside the clock fired at all, so there was nothing downstream to read.
// This module gives every cell that is not a clock cell a steady 4.0 mV tone -- which fires NOTHING on its own, being below the 7.00 to 9.75 mV threshold section 47.2 measured -- and reads the descending neurons, the ExR cells and the pC1 cells
// of vendor/male-cns/readout-cells.json. Every spike outside the clock is therefore the clock's doing, and the TONE arm is there to prove it.
// The clock's day, its jitter, its band, its phases and its weight are section 47's and section 46's, imported, not copied.
// NO ROW HERE COUNTS PEAKS: 47.5 found that a flat day with jitter passes an "hour above both its neighbours" rule on 9 days of 10. MOVES and NOT FLAT are amplitude ratios and EVENING names the hour of the single maximum, each against the FLAT arm.
// Pure: no file reading, no clock, no randomness of its own. tools/flyClockOutRun.mjs runs and reads it; tools/ship/flyClockOut-selfcheck.mjs holds it.
"use strict";
import { CLOCK, OSC, waveOf, seedOf } from "./flyClock.mjs";
import { SHAPE, jitterOf, groupMv } from "./flyClockShape.mjs";
import { TASTE, paramsOf } from "./flyTaste.mjs";
import { LIF_PARAMS, inputsOf, makeState, stepCpuActive } from "./lifShiuWgsl.mjs";

export const OUT = Object.freeze({
    section: 48,
    run: "brain/flyDay-stage20c.run.json",
    groups: Object.freeze(["DN", "EXR", "PC1"]),        // the read-outs, in the extract's order
    tone: 4.0,                                          // mV on every cell that is not a clock cell. 48.2: alone it fires nothing; it is the lowest value that let the brain relay at all
    days: 3,
    arms: Object.freeze(["WHOLE", "CUT", "FLAT", "TONE"]),
    windows: Object.freeze({ morning: [0, 5], middle: [6, 11], evening: [12, 17] }),
    bars: Object.freeze({ reaches: 1.0, calm: 2000000, moves: 1.5, flatSwing: 1.25, days: 3 }),
    forecast: Object.freeze({ CELLS: 0.96, "SILENT TONE": 0.85, REACHES: 0.80, CALM: 0.80, MOVES: 0.75, EVENING: 0.60, "NOT FLAT": 0.70, "CUT LIFTS": 0.70, SHAPED: 0.45, CLAIM: 0.45 }),
});

// --- the cells -------------------------------------------------------------------------------------------------
// The read-out's rows of vendor/male-cns/readout-cells.json turned into indices into the graph, by body id. A cell the graph does not hold is dropped and counted, as section 46's groupsOf does.
export function readOutOf(file, ids) {
    const at = new Map(); for (let i = 0; i < ids.length; i++) at.set(Number(ids[i]), i);
    const out = {}, missing = {};
    for (const g of OUT.groups) {
        const rows = file.cells?.[g] ?? [];
        const l = []; let gone = 0;
        for (const r of rows) { const i = at.get(Number(r.bodyId)); if (i === undefined) gone++; else l.push(i); }
        out[g] = l; missing[g] = gone;
    }
    out.missing = missing;
    return out;
}

// --- one hour --------------------------------------------------------------------------------------------------
// arm WHOLE: the clock's day over the tone. CUT: the same, DN1p silenced. FLAT: every clock group at the band's midpoint over the tone. TONE: the tone alone, no clock drive at all.
export function currentsOf(wave, arm, h, groups, n, seed) {
    if (!OUT.arms.includes(arm)) throw new Error(`flyClockOut: ${arm} is not one of the registered arms`);
    const iExt = new Float64Array(n), q = new Uint8Array(n);
    iExt.fill(OUT.tone);
    if (arm !== "TONE") for (const name of Object.keys(CLOCK.types)) {
        const v = arm === "FLAT" ? SHAPE.mid : groupMv(wave, name, h);
        for (const i of groups[name]) iExt[i] = v + jitterOf(seed, i);
    } else for (const i of groups.CLOCK) iExt[i] = OUT.tone;      // the clock's cells keep the tone and nothing more
    if (arm === "CUT") for (const i of groups.DN1P) q[i] = 1;
    return { iExt, silenced: q };
}

// One hour of one arm: the library's own run, at section 46's step count and this stage's currents. Returns the spikes, the cells that fired, and each read-out's rate in Hz a cell.
export function outTrial(net, groups, readOut, { wave, arm, h, m }, seed, { steps = CLOCK.steps } = {}) {
    const p = paramsOf(m), { iExt, silenced } = currentsOf(wave, arm, h, groups, net.n, seed);
    const st = makeState(net.n, TASTE.model.slots, p); st.spikes = { push() {} };
    stepCpuActive(net, inputsOf(net.n, { iExt, silenced }, p), st, steps, { seed, p });
    let spikes = 0, fired = 0, finite = true;
    for (let i = 0; i < net.n; i++) { const c = st.counts[i]; if (!Number.isFinite(st.v[i])) finite = false; spikes += c; if (c > 0) fired++; }
    const secs = (steps * LIF_PARAMS.dt_ms) / 1000;     // the same second section 46's hzOf counts in
    const hz = {};
    for (const g of OUT.groups) hz[g] = readOut[g].length ? readOut[g].reduce((a, i) => a + st.counts[i], 0) / readOut[g].length / secs : 0;
    hz.CLOCK = groups.CLOCK.reduce((a, i) => a + st.counts[i], 0) / groups.CLOCK.length / secs;
    return { h, seed, arm, spikes, fired, finite, hz };
}

// --- the day's plan --------------------------------------------------------------------------------------------
export function planOf() {
    const out = [];
    for (const arm of OUT.arms) for (let s = 0; s < OUT.days; s++) for (let h = 0; h < CLOCK.hours; h++) out.push({ arm, day: s, h, seed: seedOf(s, h) });
    return out;
}

// --- the rows --------------------------------------------------------------------------------------------------
const med = (l) => { const x = [...l].sort((a, b) => a - b); return x.length % 2 ? x[(x.length - 1) / 2] : (x[x.length / 2 - 1] + x[x.length / 2]) / 2; };
const swingOf = (day, g) => { const l = day.map((x) => x.hz[g]); const lo = Math.min(...l); return lo > 0 ? Math.max(...l) / lo : Infinity; };
const peakHour = (day, g) => { let b = 0; for (let i = 1; i < day.length; i++) if (day[i].hz[g] > day[b].hz[g]) b = i; return day[b].h; };
export const windowOf = (h) => Object.entries(OUT.windows).find(([, [a, b]]) => h >= a && h <= b)?.[0] ?? "night";
const overDay = (day, g) => day.reduce((a, x) => a + x.hz[g], 0);

export function score(run) {
    const A = run.arms ?? {};
    const shaped = OUT.arms.every((a) => Array.isArray(A[a]) && A[a].length === OUT.days
        && A[a].every((d, s) => Array.isArray(d) && d.length === CLOCK.hours && d.every((x, h) => x.h === h && x.seed === seedOf(s, h) && x.finite)));
    const counts = !!run.readout && OUT.groups.every((g) => run.readout[g] > 0) && !!run.cells && Object.entries(CLOCK.counts).every(([k, v]) => run.cells[k] === v);
    const choices = run.section === OUT.section && run.graph === CLOCK.graph && run.tone === OUT.tone
        && run.band?.lo === SHAPE.mv.lo && run.band?.hi === SHAPE.mv.hi && run.band?.mid === SHAPE.mid && run.band?.jitter === SHAPE.jitter && run.band?.salt === SHAPE.salt
        && !!run.phases && Object.entries(SHAPE.peak).every(([k, v]) => run.phases[k] === v) && Object.keys(run.phases).length === Object.keys(SHAPE.peak).length
        && String(run.flat) === String(SHAPE.flat)
        && !!run.osc?.params && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    const whole = shaped && counts && choices;
    const rows = {};
    const say = (k, held, said) => { rows[k] = { held: whole ? held : null, said, forecast: OUT.forecast[k] }; };
    if (!whole) {
        const why = !shaped ? "the arms, days, hours or seeds are not the registered ones" : !counts ? "the cell counts are not the registered ones" : "the band, phases, tone, graph or oscillator are not the registered ones";
        for (const k of Object.keys(OUT.forecast)) if (k !== "CLAIM") rows[k] = { held: null, said: why, forecast: OUT.forecast[k] };
        return { whole: false, rows, claim: "UNDECIDED", why };
    }
    rows.CELLS = { held: true, said: `${OUT.arms.length} arms of ${OUT.days} days of ${CLOCK.hours} hours; read-outs ${OUT.groups.map((g) => `${g} ${run.readout[g]}`).join(", ")}; the band, phases, tone and oscillator as registered`, forecast: OUT.forecast.CELLS };
    const tone = A.TONE.flat(), loud = tone.filter((x) => x.spikes !== 0);
    say("SILENT TONE", loud.length === 0, loud.length === 0 ? `all ${tone.length} hours of the tone alone fire 0 spikes` : `${loud.length} of ${tone.length} hours of the tone alone fire (the most ${Math.max(...loud.map((x) => x.spikes))} spikes)`);
    const W = A.WHOLE.flat(), quiet = W.filter((x) => x.hz.DN <= 0), m = med(W.map((x) => x.hz.DN));
    say("REACHES", quiet.length === 0 && m >= OUT.bars.reaches, `the descending cells fire in ${W.length - quiet.length} of ${W.length} hours, median ${m.toFixed(2)} Hz a cell`);
    let worst = 0; for (const a of OUT.arms) for (const d of A[a]) for (const x of d) worst = Math.max(worst, x.spikes);
    say("CALM", worst <= OUT.bars.calm, `the most ${worst} spikes an hour, of ${OUT.bars.calm}`);
    const swings = A.WHOLE.map((d) => swingOf(d, "DN")), flats = A.FLAT.map((d) => swingOf(d, "DN")), peaks = A.WHOLE.map((d) => peakHour(d, "DN"));
    const moved = swings.filter((x) => x >= OUT.bars.moves).length;
    say("MOVES", moved >= OUT.bars.days, `the descending cells' busiest hour is ${swings.map((x) => x.toFixed(2)).join(", ")} times their quietest, ${moved} of ${OUT.days} days over ${OUT.bars.moves}`);
    const [eA, eB] = OUT.windows.evening, inEve = peaks.filter((h) => h >= eA && h <= eB).length;
    say("EVENING", inEve >= OUT.bars.days, `their busiest hour is ZT ${peaks.join(", ZT ")}; ${inEve} of ${OUT.days} days in ZT ${eA} to ${eB}`);
    const flatStill = flats.filter((x) => x < OUT.bars.flatSwing).length;
    say("NOT FLAT", flatStill >= OUT.bars.days && moved >= OUT.bars.days, `the flat control's swing is ${flats.map((x) => x.toFixed(2)).join(", ")} (${flatStill} of ${OUT.days} under ${OUT.bars.flatSwing}), the clock's day ${swings.map((x) => x.toFixed(2)).join(", ")}`);
    const lifted = A.CUT.filter((d, i) => overDay(d, "DN") > overDay(A.WHOLE[i], "DN")).length;
    say("CUT LIFTS", lifted >= OUT.bars.days, `the cut raises the descending cells' day on ${lifted} of ${OUT.days} days (${A.CUT.map((d, i) => (overDay(d, "DN") / overDay(A.WHOLE[i], "DN")).toFixed(2)).join(", ")} times)`);
    const same = A.WHOLE.map((d) => OUT.groups.filter((g) => g !== "DN").every((g) => windowOf(peakHour(d, g)) === windowOf(peakHour(d, "DN")))).filter(Boolean).length;
    say("SHAPED", same >= OUT.bars.days, `the other read-outs peak in the descending cells' window on ${same} of ${OUT.days} days`);
    const H = (k) => rows[k].held === true, base = H("SILENT TONE") && H("CALM");
    const claim = !base ? "UNDECIDED"
        : H("REACHES") && H("MOVES") && H("EVENING") && H("NOT FLAT") ? "SUPPORTED"
        : !H("REACHES") || !H("MOVES") ? "REFUTED" : "UNDECIDED";
    return { whole: true, rows, claim };
}

export function brierOf(s) {
    const l = Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
    l.push((OUT.forecast.CLAIM - (s.claim === "SUPPORTED" ? 1 : 0)) ** 2);
    return l.reduce((a, x) => a + x, 0) / l.length;
}
