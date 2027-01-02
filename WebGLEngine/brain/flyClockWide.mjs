// WebGLEngine/brain/flyClockWide.mjs -- STAGE 20l (brain/FLY_DAY_DEMO_WIP.md section 57): IS THE CUT'S DEPTH DRAWN FROM A WIDER SPREAD THAN THE CLOCK'S?
// Section 56.5's one missed row, THE CUT IS THE WIDER ARM, asked for a bare strict inequality between two sample spreads and got 0.905 against 0.942 -- a gap of 0.037 where the standard error of a spread
// estimated from 24 days is about 0.13. The row could not have been answered by that run whichever way it fell, so the quantity is UNTESTED, not refuted, and it is half of section 56's claim.
// AND THE MARGIN 56.5 ASKED FOR WOULD HAVE REPEATED 56's OWN FAULT, which recomputing the practice showed BEFORE this file was written (57.1). Folding 20k's own 24 days into the record moves the pooled
// spread ratio from 1.51 over 49 days to 1.266 over 73, so a bar at "at least a quarter wider" would sit ON TOP OF the best pooled estimate of the very quantity it measures, and the row would be a coin
// flip decided by the third decimal. That is 56's fault with a margin bolted on, not 56's fault fixed. The plan was corrected in the registration itself, before any of this code existed.
// TWO INSTRUMENTS INSTEAD, NEITHER NEEDING A MARGIN.
//   (1) A SIGN COUNT over eight disjoint six-day sub-sets fixed in advance: the cut's per-day depth spread the wider on at least 6 of 8. Under "the two spreads are the same" each sub-set is a coin flip,
//       so the null is EXACT and estimates nothing -- 6 of 8 is p = 0.1445 and 7 of 8 is p = 0.0352. This is section 51's sign-count instrument, the one that replaced pooled ratios, on a new quantity.
//   (2) THE RATIO ON ALL 48 DAYS AS A BAND, 1.10 to 1.90 -- 56.5's own lesson applied to the row that taught it. Equality (1.00) falls below, nearly double falls above, the practice's within-set median
//       (1.500) sits inside. At 48 days the standard error of the log ratio is 1/sqrt(48) = 0.144, so the band runs 0.66 to 4.45 standard errors above equality: wide on purpose.
// THE SIX-DAY RATIO IS NEARLY USELESS ALONE AND 20k's OWN DATA PROVES IT (57.1, 57.2): splitting its 24 days into four disjoint six-day sets -- one run, one box, one build of the code, one set of days --
// gives ratios of 0.33, 1.73, 0.64 and 2.25, a factor of seven apart, with the cut wider on 2 of 4 against that run's own 24-day reading of 0.961. So the sub-set row counts SIGNS and nothing else:
// no row here reads a sub-set's ratio, median or agreement, and none is computed into a bar.
// NO NEW MEASURE IS DEFINED IN THIS FILE. depthOf, nightRise, depthLoss and pairDropOf are sections 51's and 53's and corrOf is section 49's, all imported unchanged; sdOf and depthsOf are section 56's,
// imported unchanged as well. ratioOf and signOf are READINGS of the recorded days.
// FOUR REGISTERED CLAUSES FOLLOW FROM THE FROZEN REGISTER RATHER THAN FROM THE RUN, noted in 57.4 in place BEFORE the sabotage sweep this time rather than after it, which is the one procedural thing
// this round does differently from 56. The first of them, CELLS' FRESHNESS CLAUSE, is the TWELFTH time this file has found a guard restating something already pinned (49's freshness row, 50's
// matched-size clause, 51's seed inequality, 52's three dose relations, 53's subset clause, 54's two, 55's three, 56's four): the clause asks that every seed be above 1871, that the smallest be exactly
// 1872 and that the largest be exactly 3023, and the first two mask each other, because a spent seed is by definition below the registered minimum and the minimum pin rejects every seed the `every`
// would. The other three are the 2,400-hour clause (kept because 53.3's hour count was wrong and had to be corrected in place), the cut-size clause, and the eight-sub-set clause. All four stay as
// registered, are scored as registered, and are held by text checks in the gate.
// AND THE SWEEP FOUND THREE MORE CLAUSES THAT RESTATE SOMETHING ALREADY PINNED, added to 57.4 in place after the sweep and still before any hour ran, which says that writing the list down first narrows it and does not close it.
// (1) CORRECTING THE PARAGRAPH ABOVE: the freshness clause is not merely two masking halves -- the WHOLE clause refuses nothing that shapedRun's seed-by-seed plan check does not already refuse, since that check pins every hour's seed to
//     planOf()'s own and therefore pins the range too. Removing any one of its three parts changed no verdict on any fixture. What it adds is THE REASON PRINTED, which is why it stays. (2) CELLS inside the claim's base is redundant,
//     because CELLS is the whole-run check and when it fails every row reads null. (3) The sub-set row's own count clause restates the eight-sub-set clause in `shape`. Seven in this section; the eighteenth in the file.
// AND THE TWO INSTRUMENTS WERE CHECKED FOR RESTATING EACH OTHER AND DO NOT (57.1): a ratio of 1.5 driven by two extreme cut days can sit beside a sub-set count of 3 of 8, and a count of 8 of 8 can sit
// beside a ratio of 1.05. The gate owes a fixture in which they disagree, and the claim rule below reads UNDECIDED when they do.
// 54.5'S DESIGN FAULT IS THE RULE THIS FILE KEEPS FOR THE THIRD ROUND RUNNING: no row presupposes the outcome of another row. ONE ROW IS DELIBERATELY A SECOND READING AND IS NOT PART OF THE CLAIM --
// THE DEPTH STILL FALLS asks section 56's band again at twice the days, which 56.5 itself advised against; it is here because the depths must be computed for the two spread rows regardless.
"use strict";
import { CLOCK, OSC, waveOf } from "./flyClock.mjs";
import { SHAPE, groupMv, jitterOf } from "./flyClockShape.mjs";
import { OUT, readOutOf } from "./flyClockOut.mjs";
import { DAY, agreementOf, windowsOf, corrOf } from "./flyClockDay.mjs";
import { nightRise, depthLoss, depthOf, medianOf, pairedOf } from "./flyClockNight.mjs";
import { pairDropOf } from "./flyClockRepeat.mjs";
import { sdOf, depthsOf } from "./flyClockDepth.mjs";
import * as T from "./flyTaste.mjs";
import * as L from "./lifShiuWgsl.mjs";

export const WIDE = Object.freeze({
    section: 57,
    run: "brain/flyDay-stage20l.run.json",
    days: Object.freeze(Array.from({ length: 48 }, (_, i) => 78 + i)),
    spent: Object.freeze({ lo: 0, hi: 1871 }),                  // what stages 20c to 20k spent between them
    hours: 2400,                                                // WHOLE 48 and FULL 48 is 96 arm-days, plus FLAT 3 and TONE 1 is 100, times 24. REGISTERED AS A NUMBER because 53.3's hour count was wrong and had to be corrected in place.
    armDays: Object.freeze({ WHOLE: 48, FULL: 48, FLAT: 3, TONE: 1 }),
    subsetSize: 6,                                              // the eight disjoint sub-sets are six days each, FIXED IN 57.3 and not chosen after the read
    silence: Object.freeze({
        WHOLE: Object.freeze([]),
        FULL: Object.freeze(["DN1pA", "DN1pB"]),
        FLAT: Object.freeze([]),
        TONE: Object.freeze([]),
    }),
    sizes: Object.freeze({ WHOLE: 0, FULL: 12, FLAT: 0, TONE: 0 }),
    bars: Object.freeze({
        reaches: 1.0, calm: 2000000, agrees: 0.40, disagrees: 0.20,
        subsets: 8,         // CELLS: the eight disjoint six-day sub-sets. A RESTATEMENT of 48 days over 6, kept and scored as registered.
        widerSets: 6,       // THE CUT IS THE WIDER ARM ON MOST SUB-SETS, of 8. Null p = 0.1445; 7 of 8 would be 0.0352. Power about 0.62 at the practice's 8 of 11.
        refuteSets: 4,      // the REFUTED leg's first half: the cut the wider arm on this many or fewer
        ratioLo: 1.10,      // AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR -- the lower edge, 0.66 standard errors above equality at 48 days
        ratioHi: 1.90,      // the same band's upper edge, inclusive. The practice's within-set median is 1.500; the pooled 73-day reading is 1.266.
        refuteRatio: 1.00,  // the REFUTED leg's other half: the spreads equal or the clock's the larger
        nightDays: 42,      // NIGHT AGAIN, of the 48 days -- 0.875, under the series' 71 of 73 = 0.973
        fellLo: 32,         // THE DEPTH STILL FALLS..., section 56's band at twice the days: 16/24 and 22/24 are 32/48 and 44/48. NOT PART OF THE CLAIM -- see the file header.
        fellHi: 44,
        link: 0.30,         // THE CLOCK DAY STILL DOES NOT PREDICT THE CUT DAY: |corr| under this. Read -0.091 on 24 fresh days and -0.052 on 49 recorded ones.
        pooled: 677,        // STILL LESS REPEATABLE, of the 1,128 fresh day-pairs -- three fifths, rounded up
    }),
    forecast: Object.freeze({
        CELLS: 0.96, "SILENT TONE": 0.90, REACHES: 0.85, CALM: 0.85, "DAY AGAIN": 0.75,
        "THE CUT IS THE WIDER ARM ON MOST SUB-SETS": 0.60, "AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR": 0.50,
        "NIGHT AGAIN": 0.90, "THE DEPTH STILL FALLS ON MOST DAYS BUT NOT NEARLY ALL": 0.70,
        "THE CLOCK DAY STILL DOES NOT PREDICT THE CUT DAY": 0.75, "STILL LESS REPEATABLE": 0.70, "FLAT UNSHAPED": 0.85, CLAIM: 0.45,
    }),
});

export const armsOf = () => Object.keys(WIDE.armDays);
export const cutArms = () => armsOf().filter((a) => WIDE.silence[a].length > 0);
export const cutSize = (arm) => WIDE.silence[arm].reduce((a, g) => a + CLOCK.counts[g], 0);
export const seedOf = (day, h) => day * 24 + h;
// The short arms take the first days of the run, as every round's short arms do.
export const daysOf = (arm) => WIDE.days.slice(0, WIDE.armDays[arm]);
export const pairCount = () => (WIDE.armDays.WHOLE * (WIDE.armDays.WHOLE - 1)) / 2;
// THE EIGHT DISJOINT SIX-DAY SUB-SETS, fixed by the register and not by the data: days 78-83, 84-89, ... 120-125.
export function subsetsOf() {
    const out = [];
    for (let i = 0; i + WIDE.subsetSize <= WIDE.days.length; i += WIDE.subsetSize) out.push(WIDE.days.slice(i, i + WIDE.subsetSize));
    return out;
}

export function planOf() {
    const out = [];
    for (const arm of armsOf()) for (const day of daysOf(arm)) for (let h = 0; h < CLOCK.hours; h++) out.push({ arm, day, h, seed: seedOf(day, h) });
    return out;
}

// THE TWO READINGS. depthOf, sdOf and depthsOf are imported unchanged; nothing here alters a recorded number.
// INSTRUMENT TWO: the ratio on all 48 days at once, against a BAND. `inside` is the row; `equalOrLess` is one half of the REFUTED leg.
export function ratioOf(arms) {
    const d = depthsOf(arms);
    const ratio = d.sdClock === null || d.sdCut === null || d.sdClock === 0 ? null : d.sdCut / d.sdClock;
    return {
        clock: d.clock, cut: d.cut, sdClock: d.sdClock, sdCut: d.sdCut, spanClock: d.spanClock, spanCut: d.spanCut, ratio,
        inside: ratio !== null && ratio >= WIDE.bars.ratioLo && ratio <= WIDE.bars.ratioHi,
        equalOrLess: ratio !== null && ratio <= WIDE.bars.refuteRatio,
    };
}
// INSTRUMENT ONE: the sign count over the eight disjoint sub-sets. THE SIGN IS ALL THAT IS READ -- each set's ratio is reported for the write-up and no bar touches it.
export function signOf(arms) {
    const sets = subsetsOf(), each = [];
    for (const days of sets) {
        const i = WIDE.days.indexOf(days[0]);
        const clock = arms.WHOLE.slice(i, i + days.length).map((d) => depthOf(d));
        const cut = arms.FULL.slice(i, i + days.length).map((d) => depthOf(d));
        const a = sdOf(clock), b = sdOf(cut);
        each.push({ days: [days[0], days[days.length - 1]], sdClock: a, sdCut: b, ratio: a === null || b === null || a === 0 ? null : b / a, wider: a !== null && b !== null && b > a });
    }
    const wider = each.filter((x) => x.wider).length;
    return { sets: sets.length, wider, each, most: wider >= WIDE.bars.widerSets, few: wider <= WIDE.bars.refuteSets };
}
// The proportion of days the depth falls, and the night rise beside it -- section 51's pairedOf, unchanged. Section 56's fellOf, repeated here so this file imports no reading it does not own.
export function fellOf(arms) {
    const p = pairedOf({ WHOLE: arms.WHOLE, FULL: arms.FULL }, "FULL");
    return { days: p.days, rises: p.rises, losses: p.losses, rose: p.rose, fell: p.lost, medianRise: p.medianRise, medianLoss: p.medianLoss };
}
// The third reading of the one number arithmetic does not force: -0.091 on 24 fresh days, -0.052 on 49 recorded ones. NOT part of this round's claim, which is about the spread.
export function linkOf(arms) {
    // The two lists are truncated to the shorter, the way section 51's pairedOf does, because corrOf THROWS on two lists of different lengths and score computes every reading even on a run it has already refused.
    // Found by this round's own gate, on a fixture that drops one day from an arm while the recorded armDays still says 48: without this the module threw instead of refusing, which is a crash and not a verdict.
    const k = Math.min(arms.WHOLE.length, arms.FULL.length);
    const r = k < 2 ? null : corrOf(arms.WHOLE.slice(0, k).map((d) => depthOf(d)), arms.FULL.slice(0, k).map((d) => depthOf(d)));
    return { r, inside: r !== null && Math.abs(r) < WIDE.bars.link };
}

// The currents of one hour. Sections 50's to 56's, unchanged.
export function currentsOf(wave, arm, h, groups, n, seed) {
    if (!WIDE.silence[arm]) throw new Error(`flyClockWide: ${arm} is not one of the registered arms`);
    const iExt = new Float32Array(n).fill(OUT.tone), silenced = new Uint8Array(n);
    if (arm !== "TONE") for (const name of Object.keys(CLOCK.types)) {
        const v = arm === "FLAT" ? SHAPE.mid : groupMv(wave, name, h);
        for (const i of groups[name]) iExt[i] = v + jitterOf(seed, i);
    }
    for (const g of WIDE.silence[arm]) for (const i of groups[g]) silenced[i] = 1;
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
    const A = run.arms, F = WIDE.forecast, B = WIDE.bars;
    const seeds = Object.values(A).flat(2).map((x) => x.seed);
    const fresh = seeds.every((s) => s > WIDE.spent.hi) && Math.min(...seeds) === seedOf(WIDE.days[0], 0) && Math.max(...seeds) === seedOf(WIDE.days[WIDE.days.length - 1], CLOCK.hours - 1);
    const shapedRun = run.section === WIDE.section && String(run.days) === String(WIDE.days)
        && JSON.stringify(run.armDays) === JSON.stringify({ ...WIDE.armDays })
        && armsOf().every((a) => A[a] && A[a].length === WIDE.armDays[a] && A[a].every((d) => d.length === CLOCK.hours && d.every((x, h) => x.h === h)))
        && planOf().every((j) => A[j.arm][daysOf(j.arm).indexOf(j.day)][j.h].seed === j.seed);
    // TWO RESTATEMENTS OF THE FROZEN DAY LIST, kept and scored as registered (57.4): the plan is exactly the registered 2,400 hours, and the sub-sets are exactly the registered eight.
    const shape = planOf().length === WIDE.hours && run.hours === WIDE.hours && WIDE.days.length === WIDE.armDays.WHOLE
        && subsetsOf().length === B.subsets && subsetsOf().every((s) => s.length === WIDE.subsetSize)
        && String(run.subsets) === String(subsetsOf().map((s) => s[0]));
    const counts = Object.keys(CLOCK.counts).every((k) => run.cells[k] === CLOCK.counts[k]) && run.graph === CLOCK.graph
        && OUT.groups.every((g) => run.readout[g] > 0) && run.tone === OUT.tone;
    const doses = JSON.stringify(run.silence) === JSON.stringify(JSON.parse(JSON.stringify(WIDE.silence)))
        && armsOf().every((a) => cutSize(a) === WIDE.sizes[a]) && !!run.cutSizes && armsOf().every((a) => run.cutSizes[a] === WIDE.sizes[a]);
    const choices = run.band.lo === SHAPE.mv.lo && run.band.hi === SHAPE.mv.hi && run.band.mid === SHAPE.mid && run.band.jitter === SHAPE.jitter && run.band.salt === SHAPE.salt
        && Object.keys(SHAPE.peak).every((g) => run.phases[g] === SHAPE.peak[g]) && String(run.flat) === String(SHAPE.flat)
        && !!run.osc?.params && Object.entries(OSC).every(([k, v]) => run.osc.params[k] === v) && Object.keys(run.osc.params).length === Object.keys(OSC).length;
    // A SMOKE WRITE CARRIES THE WHOLE REGISTER AND FOUR FILLED HOURS, so nothing in its shape tells it from the run; the writer marks it and this refuses it FIRST, with a reason that says which file it is, rather than through the shape term.
    const whole = !run.smoke && shapedRun && fresh && shape && counts && doses && choices;
    const why = run.smoke ? "this is a smoke write, not the registered run: it carries the register and four of its 2,400 hours"
        : !fresh ? "a seed is one of stage 20c's to 20k's, so this is not a run of days never run"
        : !shapedRun ? "the arms, days, hours or seeds are not the registered ones"
        : !shape ? "the plan is not the registered 2,400 hours, or the sub-sets are not the registered eight"
        : !doses ? "the cut is not the registered twelve cells"
        : !counts ? "the cell counts, graph, read-outs or tone are not the registered ones"
        : !choices ? "the band, jitter, phases or oscillator are not the registered ones" : "";

    const fl = fellOf(A), rt = ratioOf(A), sg = signOf(A), lk = linkOf(A), pool = pairDropOf(A.WHOLE, A.FULL);
    const ag = Object.fromEntries(armsOf().map((a) => [a, agreementOf(A[a])]));
    const wholeHz = A.WHOLE.flat().map((x) => x.hz.DN);
    const hours = Object.values(A).flat(2), most = Math.max(...hours.map((x) => x.spikes));
    const n = (x, k = 3) => (x === null ? "none" : x.toFixed(k));

    const rows = {
        CELLS: [`${armsOf().map((a) => `${a} ${WIDE.armDays[a]}`).join(", ")} days of ${CLOCK.hours} hours, ${planOf().length} hours in all; days ${WIDE.days[0]} to ${WIDE.days[WIDE.days.length - 1]} in ${subsetsOf().length} sub-sets of ${WIDE.subsetSize}; seeds ${Math.min(...seeds)} to ${Math.max(...seeds)}, none of ${WIDE.spent.lo} to ${WIDE.spent.hi}; the cut takes ${cutSize("FULL")} cells`, whole],
        "SILENT TONE": [`all ${A.TONE[0].length} hours of the tone alone fire ${A.TONE[0].reduce((a, x) => a + x.spikes, 0)} spikes`, A.TONE[0].every((x) => x.spikes === 0)],
        REACHES: [`the descending cells fire in ${wholeHz.filter((x) => x > 0).length} of ${wholeHz.length} hours, median ${n(medianOf(wholeHz), 2)} Hz a cell`, wholeHz.every((x) => x > 0) && medianOf(wholeHz) > B.reaches],
        CALM: [`the most ${most} spikes an hour, of ${B.calm}`, most <= B.calm && hours.every((x) => x.finite)],
        "DAY AGAIN": [`the clock arm agrees with itself at ${n(ag.WHOLE.mean)} over ${ag.WHOLE.pairs} pairs, of ${B.agrees}`, ag.WHOLE.mean !== null && ag.WHOLE.mean >= B.agrees],
        "THE CUT IS THE WIDER ARM ON MOST SUB-SETS": [`the cut's per-day depth spread is the wider on ${sg.wider} of ${sg.sets} disjoint six-day sub-sets, of ${B.widerSets} (a coin flip gives 6 of 8 with probability 0.1445)`, sg.sets === B.subsets && sg.most],
        "AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR": [`over all ${fl.days} days the cut's depth spread is ${n(rt.sdCut)} against the clock's ${n(rt.sdClock)}, a ratio of ${n(rt.ratio)}, of the band ${B.ratioLo} to ${B.ratioHi}`, rt.inside],
        "NIGHT AGAIN": [`the cut raises the night on ${fl.rose} of ${fl.days} days, median ${n(fl.medianRise, 2)}, of ${B.nightDays}`, fl.rose >= B.nightDays],
        "THE DEPTH STILL FALLS ON MOST DAYS BUT NOT NEARLY ALL": [`the cut lowers the same day's depth on ${fl.fell} of ${fl.days} days, of the band ${B.fellLo} to ${B.fellHi}`, fl.fell >= B.fellLo && fl.fell <= B.fellHi],
        "THE CLOCK DAY STILL DOES NOT PREDICT THE CUT DAY": [`a day's clock depth and that same day's cut depth correlate at ${n(lk.r)} over ${fl.days} days, of ${B.link}`, lk.inside],
        "STILL LESS REPEATABLE": [`over all ${pool.pairs} fresh day-pairs the clock arm correlates better on ${pool.worse}, median ${n(pool.median)}, of ${B.pooled}`, pool.pairs === pairCount() && pool.worse >= B.pooled],
        "FLAT UNSHAPED": [`the flat control agrees at ${n(ag.FLAT.mean)} over ${ag.FLAT.pairs} pairs`, ag.FLAT.mean !== null && ag.FLAT.mean < B.disagrees],
    };
    const out = {};
    for (const [k, [said, held]] of Object.entries(rows)) out[k] = { said, held: whole ? held : null, forecast: F[k] };
    const H = (k) => out[k].held === true;
    const base = H("CELLS") && H("SILENT TONE") && H("CALM") && H("DAY AGAIN");
    const claim = !base ? "UNDECIDED"
        : H("THE CUT IS THE WIDER ARM ON MOST SUB-SETS") && H("AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR") ? "SUPPORTED"
        : rt.equalOrLess && sg.few ? "REFUTED" : "UNDECIDED";
    // THE MIDDLE OUTCOME IS COMMON AND IS NOT A CLAIM (57.4): the two instruments disagreeing reads UNDECIDED and is reported so it cannot pass unnoticed.
    const middle = base && claim === "UNDECIDED";
    return { whole, why, rows: out, claim, middle, seen: { fell: fl, ratio: rt, sign: sg, link: lk, pooled: pool, ag } };
}

export const brierOf = (s) => {
    const l = Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
    l.push((WIDE.forecast.CLAIM - (s.claim === "SUPPORTED" ? 1 : 0)) ** 2);
    return l.reduce((a, x) => a + x, 0) / l.length;
};

export { agreementOf, windowsOf, corrOf, readOutOf, waveOf, nightRise, depthLoss, depthOf, medianOf, pairedOf, pairDropOf, sdOf, depthsOf, DAY };
