// WebGLEngine/brain/lplc2Growth.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Growth-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 153 (registered first)
//
// WHY THE CELLS ANSWER THE MIDDLE OF A DISC'S GROWTH AND LITTLE OF ITS BEGINNING OR END. Klapoetke et al. 2017's Extended Data Figure 4 gives four PARTIAL growths -- 5 to 20, 20 to 40, 40 to 60 and
// 60 to 80 degrees -- which the fly's cells end at 40.44, 82.66, 42.46 and 1.98 % of the whole 5-to-60 growth's peak (brain/klapoetke2017FigED4.json, expansionEndPct). The model's cells end them at
// 6.52, 75.20, 16.85 and 0.06. Part 153 asks whether ONE change to the cell mends it: the output's exponent, the sub-fields' reach, their overlap, the opposing inhibition's weight, the tangential weight.
//
// THE CELLS ARE PART 151'S, SUMMED ONCE AND READ MANY TIMES. brain/lplc2Onset.mjs walks a stimulus once per (exponent, calcium) pair; here a run keeps every cell's SUM for every frame (sum151, the
// population's own order of addition) and the exponent and the calcium are applied to those sums afterwards, so a setting's whole grid of exponents and all five calciums cost one walk. At the
// registered exponent 2 the numbers are centred151's and population151's bit for bit (gated on made-up maps and on the real cells, and checked again by the command before it writes).
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";

const ARMS = ["+x", "-x", "+y", "-y"];

/** The registered round: the knobs and their grids, the exponents, the bar, how many settings are tested held out. */
export const GROWTH153 = Object.freeze({
    steps: O.STEPS151, expoNow: 2, fits: 5, held: 3, circleBar: 1.13, worseMs: 1.0,
    expos: Object.freeze([0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3]),
    knobs: Object.freeze({
        reach: Object.freeze([0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1]),
        overlap: Object.freeze([0.5, 0.75, 1, 1.25, 1.5]),
        lpiWeight: Object.freeze([0, 0.25, 0.5, 0.75, 1, 1.5, 2]),
        tangentialWeight: Object.freeze([0, 0.25, 0.5, 0.75, 1, 1.5, 2]),
    }),
    band: O.ONSET151.band, silent: O.SILENT151,
});
/** The knob setting that is the model as it stands. */
export const AS_IT_STANDS = Object.freeze({ reach: 1, overlap: 1, lpiWeight: 1, tangentialWeight: 1 });
/** Every setting the round runs: the four geometry grids with everything else as it stands, the one that is the model as it stands kept once and first. */
export function settings153(g = GROWTH153) {
    const out = [{ knob: "as it stands", f: 1, at: { ...AS_IT_STANDS } }];
    for (const [knob, grid] of Object.entries(g.knobs)) for (const f of grid) if (f !== 1) out.push({ knob, f, at: { ...AS_IT_STANDS, [knob]: f } });
    return out;
}

/** The fly's four ends, in the registered order, from the figure's own file. */
export function flyEnds153(fly, g = GROWTH153) {
    const keys = Object.keys(fly.expansionEndPct);
    if (keys.join() !== g.steps.join()) throw new Error(`lplc2Growth.flyEnds153: the figure's growths are ${keys.join(", ")}, not the registered ${g.steps.join(", ")}`);
    return g.steps.map((s) => fly.expansionEndPct[s]);
}
/** Every sub-field's offset from the cell's centre and its radius times f (Part 70's per-cell arms, the `rule` variant). */
export function armsScaled153(arms, f) {
    if (!(Number.isFinite(f) && f > 0)) throw new Error(`lplc2Growth.armsScaled153: the factor is a finite number above 0, got ${f}`);
    return Object.fromEntries(ARMS.map((a) => {
        const q = arms[a]; if (!q || q.x !== undefined) throw new Error(`lplc2Growth.armsScaled153: ${a} is not a rule arm (offset and radius)`);
        return [a, { ...q, offset: q.offset * f, radius: q.radius * f }];
    }));
}
/** A cell's options at a setting: the reach on its arms, the overlap on the territories' field, the two weights on their own values (each a factor on what the cell already is). */
export function cellOptionsFor153(arms, field, at = AS_IT_STANDS) {
    for (const k of Object.keys(at)) if (!(k in AS_IT_STANDS)) throw new Error(`lplc2Growth.cellOptionsFor153: there is no knob named ${JSON.stringify(k)}`);
    const v = (k) => (at[k] === undefined ? 1 : at[k]);
    return P.cellOptionsWith({ arms: v("reach") === 1 ? arms : armsScaled153(arms, v("reach")), field: field * v("overlap"),
        lpiWeight: P.KNOBS63.knobs.lpiWeight * v("lpiWeight"), tangentialWeight: P.KNOBS63.knobs.tangentialWeight * v("tangentialWeight") });
}
/** The cell's output: its sum rectified, then raised to p. p = 2 and p = 1 are the multiplication and the sum themselves, so the registered exponent is out151 to the bit on every engine. */
export const out153 = (s, p) => (s > 0 ? (p === 2 ? s * s : p === 1 ? s : Math.pow(s, p)) : 0);

/** A stimulus or timeline walked once ({ n, frame(k) }, or Part 151's timeline with `frameOf`): every cell's sum151 for every frame, and which frames layer 1 gave maps for. */
export function course153(stim, cells, { W = P.POP.window, model = O.layer151(W), form = null, g = 0, frameOf = null, upTo = null } = {}) {
    const n = upTo === "hold" ? stim.hold[1] : stim.n, s = cells.map(() => new Float64Array(n)), has = new Uint8Array(n);
    let room = null, at = null, f = null;
    for (let k = 0; k < n; k++) {
        if (frameOf) { const th = stim.theta(k); if (th !== at) { at = th; f = frameOf(k); } } else f = stim.frame(k);
        const r = model.step(f); if (!r.maps) continue;
        has[k] = 1; room = O.prepare151(r.maps, W, { form, g }, room);
        for (let i = 0; i < cells.length; i++) s[i][k] = O.sum151(cells[i], room, W);
    }
    return { n, has, s, hold: stim.hold, last: stim.last };
}
/** A kept course at one exponent and one calcium: every cell's largest calcium while the shape is held, its largest from the motion's start on, and its calcium at the motion's last frame (centred151's three). */
export function peaks153(course, expo, b) {
    const N = course.s.length, out = { hold: new Float64Array(N), move: new Float64Array(N), end: new Float64Array(N) }, st = Array.from({ length: N }, () => ({ y: 0, c: 0 }));
    for (let k = 0; k < course.n; k++) {
        if (!course.has[k]) continue;
        for (let i = 0; i < N; i++) {
            const ca = O.calcium151(st[i], out153(course.s[i][k], expo), b), w = k < course.hold[1] ? out.hold : out.move;
            if (ca > w[i]) w[i] = ca; if (k === course.last) out.end[i] = ca;
        }
    }
    return out;
}
/** A kept course at one exponent as a population trace: the cells' outputs added up per frame, in their own order, 0 where layer 1 gave no maps (population151's trace). */
export function trace153(course, expo) {
    const out = new Array(course.n).fill(0);
    for (let k = 0; k < course.n; k++) { if (!course.has[k]) continue; let sum = 0; for (let i = 0; i < course.s.length; i++) sum += out153(course.s[i][k], expo); out[k] = sum; }
    return out;
}
/** The four growths' ends and panel h's four circles at one exponent and calcium, each a per cent of the growing disc run the same way: { ends, circles, grow, noAnswer }. */
export function endsAt153(growCourse, stepCourses, expo, b) {
    const grow = peaks153(growCourse, expo, b), steps = stepCourses.map((c) => peaks153(c, expo, b));
    return { ends: steps.map((o) => O.percent151(o.end, grow.move)), circles: steps.map((o) => O.percent151(o.hold, grow.move)),
        grow: Array.from(grow.move), noAnswer: Array.from(grow.move).filter((x) => !(x > 0)).length };
}
/** The five silent stimuli at one exponent and calcium, each a per cent of the growing disc (Part 151's reading 2 reads these). */
export const silentAt153 = (courses, growMove, expo, b, g = GROWTH153) =>
    Object.fromEntries(g.silent.map((s, i) => [s, O.percent151(peaks153(courses[i], expo, b).move, growMove)]));

const rms = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0) / a.length);
/** Reading: the root-mean-square miss over the four ends, and its word. */
export function readEnds153(ends, fly, g = GROWTH153) { const miss = rms(ends, fly); return { miss, word: miss <= g.fits + 1e-12 ? "FITS" : "DOES NOT FIT" }; }
/** Reading: are panel h's circles still empty? A setting that answers a held disc by itself above the fly's smallest circle has ANSWERED them. */
export function readCircles153(circles, g = GROWTH153) { const most = Math.max(...circles); return { most, word: most > g.circleBar ? "ANSWERED" : "STILL EMPTY" }; }
/** The best row of a list by miss (the first of a tie), and the best of each knob. */
export function pickBest153(rows) {
    if (!rows.length) throw new Error("lplc2Growth.pickBest153: no rows");
    const best = (xs) => xs.reduce((a, x) => (x.miss < a.miss ? x : a), xs[0]);
    const knobs = {}; for (const r of rows) (knobs[r.knob] = knobs[r.knob] || []).push(r);
    return { best: best(rows), byKnob: Object.fromEntries(Object.entries(knobs).map(([k, xs]) => [k, best(xs)])) };
}
/** One arm's rows: a knob's own grid at the registered exponent, with the model as it stands at f = 1. */
export function armRows153(rows, knob, g = GROWTH153) {
    const mine = rows.filter((r) => r.expo === g.expoNow && (r.knob === knob || (r.knob === "as it stands" && g.knobs[knob].includes(1))));
    return mine.map((r) => ({ ...r, knob, f: r.knob === "as it stands" ? 1 : r.f })).sort((a, b) => a.f - b.f);
}
/** The round's verdict, in the registration's words. */
export function verdict153({ single, pair, silence, timing, circles }) {
    // 2026-12-24, after Part 153's data and changing no word of the verdict: the exponent's own arm is the geometry AS IT STANDS, so a best that is an
    // exponent used to be named "AS IT STANDS at 1" -- which reads as "no change is best" when no change misses by 21.60 and p 0.25 misses by 12.33.
    const named = (r) => (r.knob === "as it stands" ? `THE OUTPUT'S EXPONENT AT ${r.expo}` : `${r.knob.toUpperCase()} AT ${r.f}`);
    const one = single && single.word === "FITS" ? `ENDS: ${named(single)} FITS (miss ${single.miss.toFixed(2)})` : `ENDS: NO SINGLE KNOB FITS (best ${named(single)}, miss ${single.miss.toFixed(2)})`;
    return `${one}; TWO AT ONCE: ${pair.word} (miss ${pair.miss.toFixed(2)}); SILENCE ${silence}; TIMING ${timing}; CIRCLES ${circles}`;
}
/** A run (brain/lplc2GrowthRun.json) in lines. */
export function report153(run, figs) {
    const fly = flyEnds153(figs.cells), out = [], say = (x) => out.push(x), n = (x, d = 2) => x.toFixed(d), list = (xs, d = 2) => xs.map((x) => n(x, d)).join(", ");
    const rows = run.rows.map((r) => ({ ...r, ...readEnds153(r.ends, fly) }));
    say(`PART 153: ${run.counted} cells, ${run.settings} knob settings x ${GROWTH153.expos.length} exponents x ${GROWTH153.band.length} calciums = ${rows.length} readings; the checks at the knobs as they stand hold (${run.checked})`);
    say(`THE FLY'S CELLS end the four growths at ${list(fly)} % of the whole growth's peak; the model as it stands ends them at ${list(run.asItStands.ends)} (miss ${n(readEnds153(run.asItStands.ends, fly).miss)})`);
    const first = rows.filter((r) => r.member === 0);
    for (const knob of ["expo", ...Object.keys(GROWTH153.knobs)]) {
        const mine = knob === "expo" ? first.filter((r) => r.knob === "as it stands") : armRows153(first, knob);
        const b = pickBest153(mine).best;
        say(`  ${knob === "expo" ? "THE OUTPUT'S EXPONENT" : knob.toUpperCase()}: best ${knob === "expo" ? "p " + b.expo : "f " + b.f}, ends ${list(b.ends)} %, miss ${n(b.miss)} (${b.word})`);
    }
    const single = pickBest153(first.filter((r) => r.expo === GROWTH153.expoNow || r.knob === "as it stands")).best;
    const pair = pickBest153(first).best;
    say(`  TWO AT ONCE (two free constants against four numbers): p ${pair.expo}, ${pair.knob} ${pair.f}, ends ${list(pair.ends)} %, miss ${n(pair.miss)} (${pair.word})`);
    for (const h of run.heldOut) {
        say(`HELD OUT, p ${h.expo} ${h.knob} ${h.f}: the silent stimuli ${GROWTH153.silent.map((s) => `${s} ${n(h.silent[s])}`).join(", ")} (${h.silence}); the loom's peak times miss by ${n(1000 * h.timingMiss, 2)} ms against ${n(1000 * h.timingWithout, 2)} (${h.timing}); the circles ${list(h.circles)} % (${readCircles153(h.circles).word})`);
    }
    const top = run.heldOut[0] || null;
    say(`VERDICT: ${verdict153({ single: { ...single, word: readEnds153(single.ends, fly).word }, pair: { ...pair, word: readEnds153(pair.ends, fly).word }, silence: top ? top.silence : "NOT RUN", timing: top ? top.timing : "NOT RUN", circles: top ? readCircles153(top.circles).word : "NOT RUN" })}`);
    const band = (r) => GROWTH153.band.map((_, q) => rows.find((x) => x.knob === r.knob && x.f === r.f && x.expo === r.expo && x.member === q).word);
    say(`THE BAND: the best single ${O.settle151(band(single)).word}, two at once ${O.settle151(band(pair)).word}`);
    return out;
}
