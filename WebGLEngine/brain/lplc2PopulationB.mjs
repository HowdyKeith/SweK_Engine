// WebGLEngine/brain/lplc2PopulationB.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: brain/lplc2PopulationB-selfcheck.mjs; command: tools/ship/takeLplc2PopulationB.mjs.
//
// LINE B. This line of the LPLC2 / PVLP011 series ran on branch claude/epic-cori-2hm1my (tip 3b2f8fa20, 2026-12-10 to 12-13) in parallel with main's,
// from the same Part 121. Its write-up is brain/FLY_PVLP011_LINE_B_WIP.md. ITS PART NUMBERS ARE ITS OWN: a `registered` string "brain/FLY_RETINOTOPY_RF_WIP.md Part N"
// in line B's code and data names line B's Part N as it stood on that branch, NOT main's Part N (main's Parts 131 to 139 are other experiments). The strings are kept
// as written because the data files were committed unread with them. Two files collided with main's and were renamed with the code that reads them:
// ache2019FigS3B.json -> ache2019FigS3BLineB.json, lplc2PopulationGfPopOn.json -> lplc2PopulationGfPopOnLineB.json.
// THE MODULE: everything of brain/lplc2Population.mjs (re-exported), plus line B's own definitions below, verbatim from the branch. Five of its names are main's too
// (POPON122, popOnTimeline, popOnStimulus, readPart122, readNearer122): both lines built Part 122 independently, and here LINE B'S OWN shadow main's -- a module's own
// exports win over `export *`. The two builds differ in the pop-on's dtheta/dt (main: theta/step for one frame; line B: 0); both reads found the forms do not part.
"use strict";
export * from "./lplc2Population.mjs";
import { DELAY59, POP, PVLP110, READING, discFrame, frameTime, gfWithPvlp011, popTerm110, pvlpGain110, smoothOn } from "./lplc2Population.mjs";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as L from "./lplc2Subunits.mjs";
import * as GF from "./flyGfLoomModel.mjs";

// ==== PART 122 (registered first): discs that pop on (Ache 2019 Figure S3B), DIV against SUB on LPLC2's share ====
// The stimulus: a blank field for POP.preS, then a dark disc of the size appearing at once (t = 0) and held POPON122.holdS. Its angular velocity is the stimulus'
// own: 0 at every instant (a step has no finite derivative), so von Reyn's saturating LC4 -- a function of dtheta/dt -- is silent on a pop-on disc in this model.
// That is the model as registered (nothing refitted), and it is NOT the fly: Ache's LC4 x Kir abolishes the pop-on response almost completely. It touches the
// readings only through the peak's shape, since the share subtracts each form's own LPLC2-silenced peak.
export const POPON122 = Object.freeze({ sizes: Object.freeze([5, 10, 20, 30, 60, 90]), holdS: 0.2, part: 0.3, nearer: 0.2, half: 0.5, forms: Object.freeze(["div", "sub", "base", "none"]) });
/** The pop-on timeline: POP.preS blank frames (theta 0), then the disc held POPON122.holdS. Frame k's time is (k - pre) steps: the first disc frame is t = 0. */
export function popOnTimeline(size, { step = POP.step, preS = POP.preS, holdS = POPON122.holdS } = {}) {
    if (!(size > 0 && size < 180)) throw new Error(`lplc2Population.popOnTimeline: a disc size in (0, 180) degrees, got ${JSON.stringify(size)}`);
    const pre = Math.round(preS / step), hold = Math.round(holdS / step), n = pre + hold;
    return { n, pre, hold, move: 0, post: hold, tStart: 0, theta: (k) => (k < pre ? 0 : size), t: (k) => (k - pre) * step, time: (k) => (k - pre) * step };
}
/** The pop-on disc as a GF stimulus: theta 0 before t = 0 and `size` from it; thetaDot 0 throughout (see above). */
export function popOnStimulus(size) {
    if (!(size > 0 && size < 180)) throw new Error(`lplc2Population.popOnStimulus: a disc size in (0, 180) degrees, got ${JSON.stringify(size)}`);
    return { start: 0, stop: 0, theta: (t) => (t < 0 ? 0 : size), thetaDot: () => 0 };
}
/**
 * gfWithPvlp011's coupling on ANY timeline: `times[k]` each frame's time, `stim` the GF stimulus, `trace` the population's P per frame. `wLplc2` scales W_LPLC2 (0: LPLC2
 * silenced, as Ache's LPLC2 x Kir). The gate checks it equals gfWithPvlp011 on a loom, form by form, to the last digit. Returns { t, v, peak }.
 */
export function gfOnTimeline(times, stim, trace, scale, { form = "div", b = 0, a = 0, delay = DELAY59, lc4Of = null, wLplc2 = 1, K = GF.CONSTANTS } = {}) {
    if (!PVLP110.forms.includes(form)) throw new Error(`lplc2Population.gfOnTimeline: the form is one of ${PVLP110.forms.join(", ")}, got ${JSON.stringify(form)}`);
    if (trace.length !== times.length) throw new Error(`lplc2Population.gfOnTimeline: ${trace.length} trace frames against ${times.length} times`);
    if (!(delay >= 0)) throw new Error(`lplc2Population.gfOnTimeline: the delay is seconds >= 0, got ${delay}`);
    const dk = Math.round(delay / POP.step), t = [], raw = [];
    for (let k = 0; k < times.length; k++) {
        const tk = times[k], c = GF.components(stim, tk, K), l4 = lc4Of ? lc4Of(tk) : c.lc4, L = scale * trace[Math.max(0, k - dk)];
        const lp = form === "div" ? L / (1 + b * L) : form === "sub" ? L * (1 - a) : L, i1 = form === "base" ? K.W_i1 * c.i1 : 0;
        t.push(tk); raw.push(wLplc2 * K.W_LPLC2 * lp + K.W_LC4 * l4 + i1 + K.W_i2 * c.i2);
    }
    const v = smoothOn(raw, K);
    return { t, v, peak: GF.peak({ t, v }) };
}
/** A form's peak and its LPLC2 share on one run: the peak less the same form's peak with W_LPLC2 = 0. */
export function shareOf122(times, stim, trace, scale, o) {
    const on = gfOnTimeline(times, stim, trace, scale, o).peak, off = gfOnTimeline(times, stim, trace, scale, { ...o, wLplc2: 0 }).peak;
    return { peak: on.v, tPeak: on.t, silenced: off.v, share: on.v - off.v };
}
/** The size at which a share series first reaches half its largest value (an index into `sizes`), or null if the largest is not positive. */
export function halfIndex122(shares, g = POPON122) { const m = Math.max(...shares); if (!(m > 0)) return null; return shares.findIndex((x) => x >= g.half * m); }
/** READING 1: DO THE FORMS PART? PART if the shares differ by at least 0.3 mV at one size or more, or their half sizes differ by a size step or more. */
export function readPart122(div, sub, g = POPON122) {
    if (div.length !== g.sizes.length || sub.length !== g.sizes.length) throw new Error("lplc2Population.readPart122: one share a size");
    const big = div.some((x, i) => Math.abs(x - sub[i]) >= g.part), hd = halfIndex122(div, g), hs = halfIndex122(sub, g);
    return big || hd !== hs ? "PART" : "THEY DO NOT PART ON POP-ON DISCS";
}
export const meanAbs122 = (xs, fly) => xs.reduce((s, x, i) => s + Math.abs(x - fly[i]), 0) / xs.length;
/** READING 2 (only if PART): DIV NEARER / SUB NEARER if its mean |error| against the fly's share is lower by at least 0.2 mV; else NEITHER IS NEARER. */
export function readNearer122(div, sub, fly, g = POPON122) {
    const d = meanAbs122(div, fly), s = meanAbs122(sub, fly);
    return d + g.nearer <= s ? "DIV NEARER" : s + g.nearer <= d ? "SUB NEARER" : "NEITHER IS NEARER";
}

// ==== PART 132 (registered first): discs expanding at a constant angular velocity (Ache 2019 Figure S4A's stimulus), DIV against SUB on LPLC2's share ====
// The figures were read first (brain/ache2019FigS3dS4a.json): S4A labels 100, 500, 1000 and 2000 deg/s, S3D none, so no fly number is kept and reading 2 is not made.
// The label is the full angle's rate (column 1 measured 104.9 deg/s against 100): theta = v t from 0 to 90 degrees, flyGfLoomModel.constantVelocityStimulus.
export const EDGEVEL132 = Object.freeze({ velocities: Object.freeze([100, 500, 1000, 2000]), theta1: 90, floor: 0.1, ranges: 2, part: 0.3, half: 0.5, forms: Object.freeze(["div", "sub", "base", "none"]) });
/** The constant-velocity timeline: POP.preS blank frames, the growth from 0 to theta1 at `va` deg/s (theta exactly the GF stimulus' at each frame's time), then POP.postS held. Frame k's time is (k - pre) steps. */
export function edgeVelocityTimeline(va, { step = POP.step, preS = POP.preS, postS = POP.postS, theta1 = EDGEVEL132.theta1 } = {}) {
    if (!(Number.isFinite(va) && va > 0)) throw new Error(`lplc2Population.edgeVelocityTimeline: a positive angular velocity in deg/s, got ${JSON.stringify(va)}`);
    const stim = GF.constantVelocityStimulus(va, { theta1 }), pre = Math.round(preS / step), move = Math.ceil(stim.stop / step - 1e-9), post = Math.round(postS / step), n = pre + move + post, t = (k) => (k - pre) * step;
    return { n, pre, move, post, tStart: 0, stim, theta: (k) => stim.theta(t(k)), t, time: t };
}
/** READING 0: DOES L RANGE? Every velocity's peak L at least `floor` of L_pk, and the largest at least `ranges` times the smallest. */
export function readRange132(Lpeaks, Lpk, g = EDGEVEL132) {
    if (Lpeaks.length !== g.velocities.length) throw new Error("lplc2Population.readRange132: one peak L a velocity");
    if (!(Lpk > 0)) throw new Error(`lplc2Population.readRange132: L_pk is positive, got ${Lpk}`);
    const lo = Math.min(...Lpeaks), hi = Math.max(...Lpeaks);
    return lo >= g.floor * Lpk && hi >= g.ranges * lo ? "L RANGES" : "L DOES NOT RANGE: THIS TEST CANNOT PART THE FORMS";
}
/** READING 1: DO THE FORMS PART? Part 122's rule on velocities: shares 0.3 mV apart at one velocity or more, or a different half velocity. */
export function readPart132(div, sub, g = EDGEVEL132) {
    if (div.length !== g.velocities.length || sub.length !== g.velocities.length) throw new Error("lplc2Population.readPart132: one share a velocity");
    const big = div.some((x, i) => Math.abs(x - sub[i]) >= g.part), hd = halfIndex122(div, g), hs = halfIndex122(sub, g);
    return big || hd !== hs ? "PART" : "THEY DO NOT PART ON CONSTANT-VELOCITY DISCS";
}

// ==== PART 134 (registered first): can any stimulus put x = L / L_pk at 1.42 or more? A model-only instrument check, no fly number ====
export const REACH134 = Object.freeze({ threshold: 1.42, part: 0.3, rvs: Object.freeze([0.01, 0.02, 0.04, 0.08]), finals: Object.freeze([120, 150, 170]), brightBg: 1, offsets: Object.freeze([-30, 30]), twoRv: 0.04 });
/** discFrame generalised: background `bg` (discFrame's 0.5), the union of discs of size `theta` centred `offsets` px (= degrees) along the frame's horizontal axis. With bg 0.5 and offsets [0] it IS discFrame, pixel for pixel (the gate checks). */
export function reachFrame(theta, { bg = 0.5, offsets = [0] } = {}, W = POP.frame) {
    if (!(bg > 0 && bg <= 1)) throw new Error(`lplc2Population.reachFrame: a background in (0, 1], got ${JSON.stringify(bg)}`);
    if (!Array.isArray(offsets) || offsets.length < 1 || !offsets.every(Number.isFinite)) throw new Error("lplc2Population.reachFrame: one offset or more, in px");
    const f = FE.blank(W, W, bg), r = theta / 2, c = (W - 1) / 2, SS = 4;
    for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
        const y = py - c, xs = offsets.map((o) => px - c - o), ds = xs.map((x) => Math.hypot(x, y));
        if (ds.every((d) => d - Math.SQRT1_2 > r)) continue;
        if (ds.some((d) => d + Math.SQRT1_2 <= r)) { f.data[py * W + px] = 0; continue; }
        let n = 0; for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) { const yy = y - 0.5 + (sy + 0.5) / SS; if (xs.some((x) => { const xx = x - 0.5 + (sx + 0.5) / SS; return xx * xx + yy * yy <= r * r; })) n++; }
        if (n) f.data[py * W + px] = bg * (1 - n / (SS * SS));
    }
    return f;
}
/** READING I: does any run reach x >= 1.42? `runs` [{ id, x }]. Returns { word, reaching: [ids] }. */
export function readReach134(runs, g = REACH134) {
    if (!Array.isArray(runs) || runs.length === 0 || !runs.every((r) => typeof r.id === "string" && Number.isFinite(r.x))) throw new Error("lplc2Population.readReach134: runs of { id, x }");
    const reaching = runs.filter((r) => r.x >= g.threshold).map((r) => r.id);
    return { word: reaching.length ? "IT REACHES" : "NONE REACHES: NO STIMULUS TRIED CAN PART THE FORMS", reaching };
}
/** READING II: on the reaching runs that carry shares, [{ id, gap }] (gap = |DIV share - SUB share|), PART AT those with gap >= 0.3 mV, else THE SMOOTHING CLOSES THE GAP. */
export function readPartAt134(runs, g = REACH134) {
    if (!Array.isArray(runs) || runs.length === 0 || !runs.every((r) => typeof r.id === "string" && Number.isFinite(r.gap))) throw new Error("lplc2Population.readPartAt134: runs of { id, gap }");
    const at = runs.filter((r) => r.gap >= g.part).map((r) => r.id);
    return { word: at.length ? "PART AT" : "THE SMOOTHING CLOSES THE GAP", at };
}

// ==== PART 136 (registered first): (a) light adaptation at the front end, an option and a check; (b) Part 121's gain matched on each other loom, a test ====
export const ADAPT136 = Object.freeze({ level: 0.5, matches: Object.freeze([0.01, 0.02, 0.04, 0.08]), nearer: 0.001 });
/** (a) Perfect, instantaneous Weber adaptation to the background: every frame times 0.5 / A, A = frame 0's corner pixel (the background), held for the run. On a background of 0.5 the factor is exactly 1. */
export function adaptedFrameOf(frameOf, { level = ADAPT136.level } = {}) {
    if (typeof frameOf !== "function") throw new Error("lplc2Population.adaptedFrameOf: a frame function");
    const A = frameOf(0).data[0];
    if (!(A > 0)) throw new Error(`lplc2Population.adaptedFrameOf: the background (frame 0's corner) is positive, got ${A}`);
    const g = level / A;
    return (k) => { const f = frameOf(k); if (g !== 1) for (let i = 0; i < f.data.length; i++) f.data[i] *= g; return f; };
}
/** (b) Part 120's budget principle on any loom `rv`: { b, a, D, Lpk, budget }; at rv 0.04 it IS pvlpGain110 (the gate checks). Throws "no divisive gain spends the budget" when L_pk is not above D. */
export function pvlpGainAt136(rv, trace, scale, { delay = DELAY59, K = GF.CONSTANTS } = {}) {
    const { tl, L } = popTerm110(rv, trace, scale, delay), stim = GF.loomStimulus(rv, { theta0: POP.theta0, theta1: POP.theta1 });
    let budget = -Infinity; for (let k = 0; k < tl.n; k++) budget = Math.max(budget, -K.W_i1 * GF.components(stim, frameTime(tl, k), K).i1);
    const Lpk = Math.max(...L), D = budget / K.W_LPLC2;
    if (!(budget > 0) || !(Lpk > D)) throw new Error(`lplc2Population.pvlpGainAt136: no divisive gain spends the budget on r/v ${rv} (L_pk ${Lpk}, D ${D})`);
    return { b: D / (Lpk * (Lpk - D)), a: D / Lpk, D, Lpk, budget };
}
/** READING 1 for one match: SUB NEARER / DIV NEARER if its mean |error| (seconds) is lower by at least 1 ms, else NEITHER IS NEARER. */
export function readMatch136(mDiv, mSub, g = ADAPT136) {
    if (!Number.isFinite(mDiv) || !Number.isFinite(mSub)) throw new Error("lplc2Population.readMatch136: two mean errors in seconds");
    return mSub + g.nearer <= mDiv + 1e-12 ? "SUB NEARER" : mDiv + g.nearer <= mSub + 1e-12 ? "DIV NEARER" : "NEITHER IS NEARER";
}
/** READING 2 over the matches that spend the budget ([{ rv, word }], word null where none spends it). */
export function readMatches136(matches) {
    const live = matches.filter((m) => m.word !== null);
    if (live.length < 2) return "TOO FEW MATCHES";
    return live.every((m) => m.word === "SUB NEARER") ? "SUB NEARER AT EVERY MATCH" : live.every((m) => m.word === "DIV NEARER") ? "DIV NEARER AT EVERY MATCH" : "IT DEPENDS ON WHERE THE GAIN IS MATCHED";
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PART 138 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this code): the fly's inhibition measured directly, Ache 2019 Figure S3C (the Giant Fibre's mean potential
// during a held disc, LPLC2 silenced; brain/ache2019FigS3C.json). (1) an inhibition LPLC2 does not drive? (2) the printed W_i1 V_i1 against it; (3) Part 136's matches with
// the budget scaled so the model's inhibition at 90 degrees is the fly's.
export const S3C138 = Object.freeze({ sizes: Object.freeze([5, 10, 20, 30, 60, 90]), sigmas: 2, matches: ADAPT136.matches });
/** The printed model's tonic inhibition on a held disc of `size` degrees, in mV: { v (V_i1, before its weight), w (W_i1 V_i1) }, through GF.components 0.5 s after onset. */
export function heldInhibition138(size, K = GF.CONSTANTS) {
    const s = popOnStimulus(size), v = GF.components(s, 0.5, K).i1;
    return { v, w: K.W_i1 * v };
}
/** READING 1: an inhibition LPLC2 does not drive, if the fly's mean at 90 degrees plus two SEM is below 0. `p90` is { meanMv, semMv }. */
export function readInhibition138(p90, g = S3C138) {
    if (!p90 || !Number.isFinite(p90.meanMv) || !(p90.semMv >= 0)) throw new Error("lplc2Population.readInhibition138: the fly's point at 90 degrees as { meanMv, semMv >= 0 }");
    return p90.meanMv + g.sigmas * p90.semMv < 0 ? "THE FLY HAS AN INHIBITION LPLC2 DOES NOT DRIVE" : "NO INHIBITION MEASURED WITHOUT LPLC2";
}
/** READING 2: the printed W_i1 V_i1(90) within the fly's mean +- 2 SEM at 90 degrees. */
export function readPrinted138(model90, p90, g = S3C138) {
    if (!Number.isFinite(model90) || !p90 || !Number.isFinite(p90.meanMv) || !(p90.semMv >= 0)) throw new Error("lplc2Population.readPrinted138: the model's mV at 90 and the fly's { meanMv, semMv >= 0 }");
    return Math.abs(model90 - p90.meanMv) <= g.sigmas * p90.semMv ? "THE PRINTED WEIGHT FITS" : "THE PRINTED WEIGHT DOES NOT FIT";
}
/** Reported: the one weight W* fitting V_i1's shape to the fly in least squares, sum V m / sum V^2 over the points ({ sizeDeg, meanMv }). */
export function weightFit138(points, K = GF.CONSTANTS) {
    if (!Array.isArray(points) || points.length < 1) throw new Error("lplc2Population.weightFit138: the fly's points");
    let num = 0, den = 0; for (const p of points) { const v = heldInhibition138(p.sizeDeg, K).v; num += v * p.meanMv; den += v * v; }
    return num / den;
}
/** (3) Part 136's gain with the budget scaled by `s` (the model's inhibition made the fly's at 90 degrees). At s = 1 it IS pvlpGainAt136 (the run checks against Part 136's committed gains). */
export function pvlpGainScaled138(rv, trace, scale, s, { delay = DELAY59, K = GF.CONSTANTS } = {}) {
    if (!(s > 0)) throw new Error(`lplc2Population.pvlpGainScaled138: a positive scale for the inhibition, got ${s}`);
    const { tl, L } = popTerm110(rv, trace, scale, delay), stim = GF.loomStimulus(rv, { theta0: POP.theta0, theta1: POP.theta1 });
    let budget = -Infinity; for (let k = 0; k < tl.n; k++) budget = Math.max(budget, -K.W_i1 * GF.components(stim, frameTime(tl, k), K).i1);
    budget = s * budget;
    const Lpk = Math.max(...L), D = budget / K.W_LPLC2;
    if (!(budget > 0) || !(Lpk > D)) throw new Error(`lplc2Population.pvlpGainScaled138: no divisive gain spends the budget on r/v ${rv} (L_pk ${Lpk}, D ${D})`);
    return { b: D / (Lpk * (Lpk - D)), a: D / Lpk, D, Lpk, budget };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PART 140 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this code): Part 121's BASE with W_i1 at the fly's scale (W* from Part 138's run), no PVLP011, on Figure 4B.
export const FLYI1_140 = Object.freeze({ nearer: 0.001 });
/** READING 2: is anything left for PVLP011? `mBase` BASE-W*'s mean |error|, `mBest` the nearer PVLP011 form's on the fly's budget (seconds); 1 ms margin. */
export function readLeft140(mBase, mBest, g = FLYI1_140) {
    if (!Number.isFinite(mBase) || !Number.isFinite(mBest)) throw new Error("lplc2Population.readLeft140: two mean errors in seconds");
    return mBest + g.nearer <= mBase + 1e-12 ? "PVLP011 IN V_i1's PLACE IS NEARER" : mBase + g.nearer <= mBest + 1e-12 ? "THE FLY-SCALED V_i1 IS NEARER" : "NEITHER IS NEARER";
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PART 144 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this code; NOT BLIND, said there): Part 142's readings on Figure S4A's level in [ramp end + 50, + 100 ms),
// printed against fly-scaled V_i1. The fly's level from the committed trace arrays (brain/ache2019FigS4aTraces.json); the model's from Part 132's committed traces.
export const HELD144 = Object.freeze({ windowS: Object.freeze([0.05, 0.1]), minColumns: 2 });
const EDGE144 = 1e-9;   // frame times are k x 1 ms in floating point: a window edge is taken 1e-9 s early so a frame ON the edge is counted by its intended side
/** The fly's level: the mean of the trace's samples ([t ms, mV re baseline]) with t in [ramp + w0, ramp + w1); usable if the trace reaches ramp + w1. */
export function flyLevel144(trace, rampMs, g = HELD144) {
    if (!Array.isArray(trace) || trace.length < 2 || !(rampMs > 0)) throw new Error("lplc2Population.flyLevel144: a trace of [t ms, mV] samples and the ramp's length in ms");
    const lo = rampMs + 1000 * g.windowS[0], hi = rampMs + 1000 * g.windowS[1], w = trace.filter((s) => s[0] >= lo && s[0] < hi);
    return { usable: trace[trace.length - 1][0] >= hi && w.length > 0, n: w.length, F: w.length ? w.reduce((a, s) => a + s[1], 0) / w.length : null };
}
/** The model's level: the mean of v over frames with t in [rampEnd + w0, rampEnd + w1), less its mean over t < 0 (seconds). */
export function modelLevel144(t, v, rampEndS, g = HELD144) {
    if (!Array.isArray(t) || t.length !== v.length || !(rampEndS > 0)) throw new Error("lplc2Population.modelLevel144: times and values of one length and the ramp's end in seconds");
    const lo = rampEndS + g.windowS[0] - EDGE144, hi = rampEndS + g.windowS[1] - EDGE144, win = [], pre = [];
    for (let k = 0; k < t.length; k++) { if (t[k] >= lo && t[k] < hi) win.push(v[k]); if (t[k] < -EDGE144) pre.push(v[k]); }
    if (!win.length || !pre.length) throw new Error("lplc2Population.modelLevel144: the timeline does not cover the window and a stretch before t = 0");
    return win.reduce((a, x) => a + x, 0) / win.length - pre.reduce((a, x) => a + x, 0) / pre.length;
}
/** READINGS 0-2 (Part 142's, unchanged), from the usable columns' { F, sigma, P, W }. */
export function readHeld144(cols, g = HELD144) {
    if (!Array.isArray(cols) || cols.some((c) => ![c.F, c.sigma, c.P, c.W].every(Number.isFinite))) throw new Error("lplc2Population.readHeld144: usable columns as { F, sigma, P, W }");
    if (cols.length < g.minColumns) return { r0: "TOO FEW COLUMNS", r1: null, r2: null };
    const mean = (f) => cols.reduce((a, c) => a + f(c), 0) / cols.length, sig = mean((c) => c.sigma), half = mean((c) => Math.abs(c.P - c.W)) / 2;
    if (sig >= half) return { r0: null, r1: "THE TRACES ARE TOO NOISY TO TELL", r2: null, sig, half };
    const D = mean((c) => Math.abs(c.P - c.F) - Math.abs(c.W - c.F));
    return { r0: null, r1: "PRECISE ENOUGH", r2: D >= sig ? "THE FLY-SCALED V_i1 IS NEARER" : D <= -sig ? "THE PRINTED V_i1 IS NEARER" : "THE HELD LEVEL CANNOT TELL THEM APART", sig, half, D };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PART 146 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this code; NOT BLIND, said there): an excitatory tail near the ramp on Figure S4A -- the late half of
// [ramp end + 50, + 100 ms) less the early half, the fly's against the model's. A change within one window, so the model's constant V_i1 term cancels.
export const TAIL146 = Object.freeze({ earlyS: Object.freeze([0.05, 0.075]), lateS: Object.freeze([0.075, 0.1]), minColumns: 2 });
/** The fly's half-difference from a trace of [t ms, mV re baseline]: mean over [ramp + 75, + 100) less mean over [ramp + 50, + 75); usable if the trace reaches ramp + 100 and both halves hold samples. */
export function flyHalfFall146(trace, rampMs, g = TAIL146) {
    if (!Array.isArray(trace) || trace.length < 2 || !(rampMs > 0)) throw new Error("lplc2Population.flyHalfFall146: a trace of [t ms, mV] samples and the ramp's length in ms");
    const half = (w) => trace.filter((s) => s[0] >= rampMs + 1000 * w[0] && s[0] < rampMs + 1000 * w[1]), E = half(g.earlyS), L = half(g.lateS), m = (a) => a.reduce((x, s) => x + s[1], 0) / a.length;
    const usable = trace[trace.length - 1][0] >= rampMs + 1000 * g.lateS[1] && E.length > 0 && L.length > 0;
    return { usable, nE: E.length, nL: L.length, d: usable ? m(L) - m(E) : null };
}
/** The model's half-difference (seconds): mean of v over the late half less over the early half, each edge 1e-9 s early as modelLevel144's. */
export function modelHalfFall146(t, v, rampEndS, g = TAIL146) {
    if (!Array.isArray(t) || t.length !== v.length || !(rampEndS > 0)) throw new Error("lplc2Population.modelHalfFall146: times and values of one length and the ramp's end in seconds");
    const half = (w) => { const lo = rampEndS + w[0] - EDGE144, hi = rampEndS + w[1] - EDGE144, a = []; for (let k = 0; k < t.length; k++) if (t[k] >= lo && t[k] < hi) a.push(v[k]); return a; };
    const E = half(g.earlyS), L = half(g.lateS);
    if (!E.length || !L.length) throw new Error("lplc2Population.modelHalfFall146: the timeline does not cover both halves");
    return L.reduce((a, x) => a + x, 0) / L.length - E.reduce((a, x) => a + x, 0) / E.length;
}
/** READINGS 0-2 as registered, from the usable columns' { dF, dW, sigma }. */
export function readTail146(cols, g = TAIL146) {
    if (!Array.isArray(cols) || cols.some((c) => ![c.dF, c.dW, c.sigma].every(Number.isFinite))) throw new Error("lplc2Population.readTail146: usable columns as { dF, dW, sigma }");
    if (cols.length < g.minColumns) return { r0: "TOO FEW COLUMNS", r1: null, r2: null };
    const mean = (f) => cols.reduce((a, c) => a + f(c), 0) / cols.length, sig = mean((c) => c.sigma), F = mean((c) => c.dF), T = mean((c) => c.dF - c.dW);
    const r1 = F <= -sig ? "THE FLY'S LEVEL FALLS" : F >= sig ? "THE FLY'S LEVEL RISES" : "THE FLY'S LEVEL IS FLAT WITHIN THE NOISE LINE";
    const r2 = T <= -sig ? "THE FLY FALLS AGAINST THE MODEL: A FADING COMPONENT THE MODEL LACKS" : T >= sig ? "THE FLY RISES AGAINST THE MODEL" : "NO TAIL THE MODEL LACKS IS SEEN IN THIS WINDOW";
    return { r0: null, r1, r2, sig, F, T };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PART 148 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this code; NOT BLIND, said there): is Part 147's fading component excitatory? The early half
// [ramp end + 50, + 75 ms) of Figure S4A: the fly's level against its baseline (reading 1, a RECORD of printed numbers) and against the model's uninhibited level NONE (reading 2).
export const EARLY148 = Object.freeze({ windowS: Object.freeze([0.05, 0.075]), minColumns: 2 });
/** The fly's early level: the mean of the samples ([t ms, mV re baseline]) with t in [ramp + 50, ramp + 75) ms; usable if the half holds samples. */
export function flyEarly148(trace, rampMs, g = EARLY148) {
    if (!Array.isArray(trace) || trace.length < 2 || !(rampMs > 0)) throw new Error("lplc2Population.flyEarly148: a trace of [t ms, mV] samples and the ramp's length in ms");
    const w = trace.filter((s) => s[0] >= rampMs + 1000 * g.windowS[0] && s[0] < rampMs + 1000 * g.windowS[1]);
    return { usable: w.length > 0, n: w.length, F: w.length ? w.reduce((a, s) => a + s[1], 0) / w.length : null };
}
/** The model's early level (seconds): mean v over the half, each edge 1e-9 s early, less its own mean over t < 0. */
export function modelEarly148(t, v, rampEndS, g = EARLY148) {
    if (!Array.isArray(t) || t.length !== v.length || !(rampEndS > 0)) throw new Error("lplc2Population.modelEarly148: times and values of one length and the ramp's end in seconds");
    const lo = rampEndS + g.windowS[0] - EDGE144, hi = rampEndS + g.windowS[1] - EDGE144, win = [], pre = [];
    for (let k = 0; k < t.length; k++) { if (t[k] >= lo && t[k] < hi) win.push(v[k]); if (t[k] < -EDGE144) pre.push(v[k]); }
    if (!win.length || !pre.length) throw new Error("lplc2Population.modelEarly148: the timeline does not cover the half and a stretch before t = 0");
    return win.reduce((a, x) => a + x, 0) / win.length - pre.reduce((a, x) => a + x, 0) / pre.length;
}
/** READINGS 0-2 as registered, from the usable columns' { F, N, sigma }. */
export function readEarly148(cols, g = EARLY148) {
    if (!Array.isArray(cols) || cols.some((c) => ![c.F, c.N, c.sigma].every(Number.isFinite))) throw new Error("lplc2Population.readEarly148: usable columns as { F, N, sigma }");
    if (cols.length < g.minColumns) return { r0: "TOO FEW COLUMNS", r1: null, r2: null };
    const mean = (f) => cols.reduce((a, c) => a + f(c), 0) / cols.length, sig = mean((c) => c.sigma), F = mean((c) => c.F), X = mean((c) => c.F - c.N);
    const r1 = F >= sig ? "THE FLY'S EARLY HALF IS ABOVE BASELINE" : F <= -sig ? "BELOW BASELINE" : "AT BASELINE WITHIN THE NOISE LINE";
    const r2 = X >= sig ? "A DEPOLARISING DRIVE THE MODEL LACKS: THE FADING COMPONENT HAS AN EXCITATORY PART" : X <= -sig ? "THE FLY IS BELOW THE MODEL'S UNINHIBITED LEVEL" : "THE EARLY HALF CANNOT TELL AN EXCITATION FROM A SLOW INHIBITION";
    return { r0: null, r1, r2, sig, F, X };
}
