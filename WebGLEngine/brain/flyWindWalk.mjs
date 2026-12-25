// WebGLEngine/brain/flyWindWalk.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWindWalk-selfcheck.mjs (pure).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 30 -- the sense and the two rows at dcfc7fdcb (30.2, 30.3), what they left open at 01c9bb5c9 (30.10), both before this file existed.
//
// A DAY IN THE LIFE, STAGE 17b: TWO BENT ANTENNAE IN PLACE OF THE HANDED WIND.
//   * THE CONSTANTS (SENSE): 30.2's antennae, noise and bounds; 30.10's trials, streams and speed; 30.4's two forecasts; 11b's committed run of the same told walks.
//   * THE SENSE (deflectionsOf, estimateOf, senseTermOf, angleGap): the two deflections, the wind they imply, and the ONE NUMBER the walker is handed. That number comes from the two deflections. The fly's
//     heading enters it for one thing only -- how many whole turns the fly has made -- and the true wind does not enter it at all (30.11 says why the turns are needed, and that 30.10 had not seen it).
//   * TWO WALKS (toldWalk, sensedWalk, walkPair, recordOf): one seed walked twice, by 11a's own runTrial, and the estimate's error at every sample of the sensed walk.
//   * THE ROWS (countsOf, rowsOf, readingsOf, brierOf, runShapeOk): 30.3's ESTIMATE and FINDS on a run file, and the run file's shape.
// Pure: no node import, no DOM. The cosines are 19.2's fixed kernels; Math.atan2 is 30.10's one piece of arithmetic that is not 19.2's, and it reaches the walker only through 11a's own wind table, which
// rounds to a whole degree.

import * as P from "./flyPlume.mjs";
import * as F from "./fixedMath.mjs";

// ---- the constants ---------------------------------------------------------------------------------------------------------------------------------------
export const SENSE = Object.freeze({
    registeredAt: "01c9bb5c9",          // 30.10's commit, which fixed what 30.2 left open; 30.2 itself is dcfc7fdcb
    section: 30, stage: "17b", name: "fly-day-stage17b",
    antennaDeg: 45,                     // 30.2: the two antennae, ±45° of the heading; the left is +45 (counter-clockwise, the fly's own left in the model's frame)
    speed: 1,                           // 30.10: the model's own wind speed (its line 236's ws is 1 in the plume)
    noise: 0.2,                         // 30.2: σ = 0.2 × speed, the scored one
    reportedNoise: 0.4,                 // 30.2: run and reported, NEVER scored
    noiseSeedStep: 17000000,            // 30.10: the noise draws' own stream, streamOf(seed + this), two draws a sample, the left antenna's first
    upwindDeg: 180,                     // the published table's own frame: upwind is heading 180° (its D is -sin, so kdown settles the fly at 0° and kup drives it to 180°)
    cond: "FULL",                       // 30.10: 11a's FULL condition
    trials: P.PLUME.trials,             // 30.10: 11a's own 2,000 trials
    seed0: P.PLUME.seed0,               // 770000001
    trySeed0: P.PLUME.tryoutSeed0,      // 870000001, the build's try-out, never scored
    samples: P.PLUME.scoreAt,           // 2700, three minutes at 15 Hz
    bounds: Object.freeze({ estimateDeg: 30, findsNum: 2, findsDen: 3 }),   // 30.3
    forecasts: Object.freeze({ ESTIMATE: 0.70, FINDS: 0.65 }),              // 30.4
    rows: Object.freeze(["ESTIMATE", "FINDS"]),
    // 11b walked these same seeds, told, in this same copy of the plume, and was read in 20.8: the told half of this stage's run must be those walks (30.11)
    told11b: Object.freeze({ file: "brain/flyDay-stage11b.node.json", commit: "bef80ff38", sha256: "85922dbafe38958f1278a46f33ca2fc855deaf87fb545392c64fb0fb5abba511" }),
});

/** Trial k's seed (k = 0 .. trials − 1): 11a's trial k's, or its try-out trial k's (30.10). */
export function trialSeed(k, { tryout = false } = {}) {
    if (!Number.isInteger(k) || k < 0) throw new Error(`flyWindWalk.trialSeed: k is a whole number from 0 (got ${k})`);
    return (tryout ? SENSE.trySeed0 : SENSE.seed0) + k;
}

// ---- the sense -------------------------------------------------------------------------------------------------------------------------------------------
/** The smallest angle from b to a, in degrees, in (−180, 180]. */
export function angleGap(a, b) {
    const d = ((((a - b) % 360) + 540) % 360) - 180;
    return d === -180 ? 180 : d;
}

/** The two antennal deflections (30.2): [left, right], each cos(wind − antenna) × speed, plus its own Gaussian draw of σ = noise × speed. The draws are made whether or not noise is 0,
 *  so σ = 0, 0.2 and 0.4 see the same stream (30.10). `rng` null makes the noiseless pair. */
export function deflectionsOf(windFromDeg, headingDeg, { speed = SENSE.speed, noise = SENSE.noise, rng = null } = {}) {
    if (!Number.isFinite(windFromDeg) || !Number.isFinite(headingDeg)) throw new Error("flyWindWalk.deflectionsOf: the wind and the heading are numbers of degrees");
    const dL = F.cosDeg(windFromDeg - (headingDeg + SENSE.antennaDeg)) * speed, dR = F.cosDeg(windFromDeg - (headingDeg - SENSE.antennaDeg)) * speed;
    if (!rng) return [dL, dR];
    const z1 = rng.z(), z2 = rng.z();
    return [dL + noise * speed * z1, dR + noise * speed * z2];
}

/** The wind the two deflections imply (30.10): { thetaDeg, speed }. dL + dR is √2 cos θ and dL − dR is √2 sin θ, so θ̂ = atan2(dL − dR, dL + dR) and the speed is √(dL² + dR²). */
export function estimateOf(dL, dR) {
    if (!Number.isFinite(dL) || !Number.isFinite(dR)) throw new Error("flyWindWalk.estimateOf: the two deflections are numbers");
    return { thetaDeg: (Math.atan2(dL - dR, dL + dR) * 180) / Math.PI, speed: Math.sqrt(dL * dL + dR * dR) };
}

/** THE ONE NUMBER THE WALKER IS HANDED: 11a's own wind table at the heading the two deflections imply, 180° − θ̂. The heading is taken for ONE thing, the number of whole turns: the published table is looked
 *  up mod 359, not 360 (the published code's own quirk, kept at 19.2), so each whole turn moves the look-up by one degree, and two deflections cannot say how often a fly has gone round. The implied heading
 *  is therefore the one nearest the fly's own. Within a turn the heading changes nothing (the gate's section 5), and the true wind is nowhere in it (its section 6). */
export const senseTermOf = (dL, dR, headingDeg) => P.windAt(headingDeg + angleGap(SENSE.upwindDeg - estimateOf(dL, dR).thetaDeg, headingDeg));

// ---- two walks -------------------------------------------------------------------------------------------------------------------------------------------
/** The told walk: 11a's trial, unchanged, with the published wind table (the default path every run before 17b took). */
export const toldWalk = (seed, { plume, samples = SENSE.samples, trace = false } = {}) => P.runTrial(seed, { plume, cond: SENSE.cond, samples, trace });

/** The sensed walk: the same seed, the same plume, with the wind sense in the table's place. Returns 11a's trial record and the estimate's error at every sample, { n, sum, sq, worst }: the smallest angle
 *  between the estimate and the wind's true bearing in the fly's frame, windFromDeg − heading, WHICH ONLY THIS SCORER SEES. `keep` keeps every error. `bendOf(heading, i)` gives the two deflections in
 *  deflectionsOf's place: with it the gate holds them while it turns the true wind (30.2's test). */
export function sensedWalk(seed, { plume, samples = SENSE.samples, noise = SENSE.noise, windFromDeg = SENSE.upwindDeg, bendOf = null, trace = false, keep = false } = {}) {
    const rng = F.streamOf(seed + SENSE.noiseSeedStep), err = { n: 0, sum: 0, sq: 0, worst: 0 }, each = [];
    let sensedSpeed = 0;
    const windOf = (heading, i) => {
        const [dL, dR] = bendOf ? bendOf(heading, i) : deflectionsOf(windFromDeg, heading, { noise, rng });
        const e = estimateOf(dL, dR), gap = Math.abs(angleGap(e.thetaDeg, windFromDeg - heading));
        err.n += 1; err.sum += gap; err.sq += gap * gap; if (gap > err.worst) err.worst = gap;
        sensedSpeed += e.speed;
        if (keep) each.push(gap);
        return senseTermOf(dL, dR, heading);
    };
    const r = P.runTrial(seed, { plume, cond: SENSE.cond, samples, trace, windOf });
    return { ...r, noise, error: err, sensedSpeedMean: sensedSpeed / err.n, ...(keep ? { errors: each } : {}) };
}

/** How far a trial's last position is from the source, in cm. (The model does not stop at the source, so a walk that found it may end far from it.) */
export const leftOf = (t) => Math.sqrt(t.last[0] * t.last[0] + t.last[1] * t.last[1]);

/** What a run's file keeps of one walk: { found, success, left }, and for a sensed walk its σ, its error's { n, sum, sq, worst } and its mean sensed speed. */
export function recordOf(t, { samples = SENSE.samples } = {}) {
    const rec = { found: t.found, success: P.successBy(t, samples), left: leftOf(t) };
    if (t.error) { rec.noise = t.noise; rec.error = { ...t.error }; rec.speed = t.sensedSpeedMean; }
    return rec;
}

/** One seed walked twice (30.10): the told walk, then one sensed walk a σ. `noises` is [the scored σ, the reported σ]. */
export function walkPair(seed, { plume, samples = SENSE.samples, noises = [SENSE.noise, SENSE.reportedNoise] } = {}) {
    if (!Array.isArray(noises) || noises.length < 1) throw new Error("flyWindWalk.walkPair: noises is a list of at least one σ");
    return { seed, told: recordOf(toldWalk(seed, { plume, samples }), { samples }), sensed: noises.map((noise) => recordOf(sensedWalk(seed, { plume, samples, noise }), { samples })) };
}

// ---- the rows --------------------------------------------------------------------------------------------------------------------------------------------
/** A run's counts at σ: { trials, told, sensed, both, toldOnly, sensedOnly, neither, errorN, errorSum, errorSq, worst, mean, rms, speed } -- the successes of each walk, paired by seed, and the error pooled
 *  over every sample of every trial. */
export function countsOf(run, noise = SENSE.noise) {
    const i = run.noises.indexOf(noise);
    if (i < 0) throw new Error(`flyWindWalk.countsOf: this run has no σ = ${noise} (it has ${run.noises.join(", ")})`);
    const c = { trials: run.trials.length, told: 0, sensed: 0, both: 0, toldOnly: 0, sensedOnly: 0, neither: 0, errorN: 0, errorSum: 0, errorSq: 0, worst: 0, mean: 0, rms: 0, speed: 0 };
    for (const t of run.trials) {
        const s = t.sensed[i];
        if (t.told.success) c.told += 1;
        if (s.success) c.sensed += 1;
        c[t.told.success ? (s.success ? "both" : "toldOnly") : s.success ? "sensedOnly" : "neither"] += 1;
        c.errorN += s.error.n; c.errorSum += s.error.sum; c.errorSq += s.error.sq; c.speed += s.speed;
        if (s.error.worst > c.worst) c.worst = s.error.worst;
    }
    if (c.errorN) { c.mean = c.errorSum / c.errorN; c.rms = Math.sqrt(c.errorSq / c.errorN); }
    if (c.trials) c.speed /= c.trials;
    return c;
}

/** The sensed walker's successes less the told walker's, paired by seed: { diff, points, lo, hi } -- the count, its share of the trials in percentage points, and that share's 95% interval (1.96 standard
 *  errors of a paired difference). Reported, never scored. */
export function pairedOf(c) {
    const n = c.trials, diff = c.sensedOnly - c.toldOnly, d = diff / n, se = Math.sqrt(((c.sensedOnly + c.toldOnly) / n - d * d) / n);
    return { diff, points: 100 * d, lo: 100 * (d - 1.96 * se), hi: 100 * (d + 1.96 * se) };
}

/** 30.3's two rows at σ: ESTIMATE (the pooled mean error is at most 30°) and FINDS (3 × the sensed successes is at least 2 × the told ones, whole-number arithmetic). */
export function rowsOf(run, noise = SENSE.noise) {
    const c = countsOf(run, noise), B = SENSE.bounds;
    return { ESTIMATE: c.errorN > 0 && c.mean <= B.estimateDeg, FINDS: B.findsDen * c.sensed >= B.findsNum * c.told, counts: c };
}

/** What each row's result stands on, in words, for the reader. */
export function readingsOf(rows) {
    const c = rows.counts, B = SENSE.bounds;
    return [
        ["ESTIMATE", rows.ESTIMATE, c.errorN === 0 ? "no sample was taken, so there is no error" : `the mean error is ${c.mean.toFixed(2)}° over ${c.errorN} samples (the bound is ${B.estimateDeg}°)`],
        ["FINDS", rows.FINDS, `the sensed walker found the source in ${c.sensed} of ${c.trials} trials, the told walker in ${c.told} (the bound is ${Math.ceil(B.findsNum * c.told / B.findsDen)}, two thirds of ${c.told})`],
    ];
}

/** 30.4's Brier over the rows this read can weigh: { n, brier, terms, skipped }. */
export function brierOf(rows) {
    const unread = (r) => rows[r] === null || rows[r] === undefined;
    const terms = SENSE.rows.filter((r) => !unread(r)).map((r) => ({ row: r, forecast: SENSE.forecasts[r], held: !!rows[r], term: (SENSE.forecasts[r] - (rows[r] ? 1 : 0)) ** 2 }));
    return { n: terms.length, brier: terms.length ? terms.reduce((a, t) => a + t.term, 0) / terms.length : null, terms, skipped: SENSE.rows.filter(unread) };
}

/** A run file's shape: what is wrong with it (empty if nothing). WHAT IS EXPECTED COMES FROM THE REGISTRATION, NEVER FROM THE FILE: 30.10's 2,000 trials of 2,700 samples at σ 0.2 and 0.4 unless the caller says
 *  otherwise. Every trial is there, in order, from its own seed, with one told walk and one sensed walk a σ, and every number is one a walk of that length could have given. */
export function runShapeOk(run, { trials = SENSE.trials, samples = SENSE.samples, noises = [SENSE.noise, SENSE.reportedNoise], tryout = false } = {}) {
    const bad = [], num = (v) => Number.isFinite(v) && v >= 0;
    if (!run || typeof run !== "object") return ["no run"];
    if (run.stage !== SENSE.stage || run.section !== SENSE.section) bad.push("stage");
    if (run.registeredAt !== SENSE.registeredAt) bad.push("registeredAt");
    if (run.cond !== SENSE.cond) bad.push("cond");
    if (run.samples !== samples) bad.push(`${run.samples} samples, not ${samples}`);
    if (JSON.stringify(run.noises) !== JSON.stringify(noises)) bad.push(`σ ${JSON.stringify(run.noises)}, not ${JSON.stringify(noises)}`);
    if (!Array.isArray(run.trials) || run.trials.length !== trials) { bad.push(`${Array.isArray(run.trials) ? run.trials.length : "no"} trials, not ${trials}`); return bad; }
    run.trials.forEach((t, k) => {
        const say = (what) => bad.push(`trial ${k}: ${what}`);
        if (!t || t.seed !== trialSeed(k, { tryout })) return say("seed");
        if (!t.told || !Array.isArray(t.sensed) || t.sensed.length !== noises.length) return say("walks");
        for (const w of [t.told, ...t.sensed]) {
            if (!Number.isInteger(w.found) || w.found < 0 || w.found > samples) say(`found ${w.found}`);
            if (w.success !== (w.found >= 1)) say("success");
            if (!num(w.left)) say("left");
        }
        t.sensed.forEach((w, i) => {
            const e = w.error;
            if (w.noise !== noises[i]) say(`σ ${w.noise}`);
            if (!e || e.n !== samples) return say(`${e ? e.n : "no"} errors, not ${samples}`);
            // no mean is past the worst; no mean square is past the mean times the worst, nor under the mean squared (one part in a billion is left for the sums' rounding)
            const upTo = (a, b) => a <= b * (1 + 1e-9);
            if (![e.sum, e.sq, e.worst].every(num) || e.worst > 180 || !upTo(e.sum, e.n * e.worst) || !upTo(e.sq, e.sum * e.worst) || !upTo(e.sum * e.sum, e.n * e.sq)) say("error");
            if (!num(w.speed) || w.speed === 0) say("speed");
        });
    });
    return bad;
}
