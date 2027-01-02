// WebGLEngine/render/learnedUpscaleTemporalStudy.mjs -- FSR4 round 70 (pre-registration section 161): its two harvests
//
// runTemporalTraining: the training and validation SEQUENCES rendered (render/learnedUpscaleTemporal.mjs's temporalExample), U_T
// trained on three seeds, the candidate the lowest validation loss, and C2's U_T on targets shuffled across the training
// sequences. runTemporalTest: the 24 test sequences, U_T's chain against Bt (H1) and against the single-frame chain B1 (H2), graded
// in display space, with each scene's mean correction (P4).
"use strict";
import { SPLITS_UPSCALE_TEMPORAL, SPLITS_UPSCALE_TEMPORAL_72, SPLITS_UPSCALE_TEMPORAL_84, SPLITS_UPSCALE_TEMPORAL_87, SPLITS_UPSCALE_TEMPORAL_89, SPLITS_UPSCALE_TEMPORAL_92, SPLITS_UPSCALE_LUMREJECT_93, SPLITS_UPSCALE_WIDE_94, SPLITS_UPSCALE_BALANCED_95, SPLITS_UPSCALE_QUARTER_98, SPLITS_UPSCALE_MOTION_101, SPLITS_UPSCALE_RELIGHT_102, SPLITS_UPSCALE_METAL_104, SPLITS_UPSCALE_MOVING, SPLITS_UPSCALE_MOVING_78, SPLITS_UPSCALE_VECTORS, SPLITS_UPSCALE_CHECK, SPLITS_UPSCALE_SPEED, SPLITS_UPSCALE_SAMPLING, SPLITS_UPSCALE_LIGHTS, familyOf, makeScene } from "./denoiseScenes.mjs";
import { sceneMotion, scaleMotion, SPEED_LEVELS, lightMotion } from "./movingScenes.mjs";
import { samplingFrames, rejectedMask, SAMPLING } from "./adaptiveSampling.mjs";
import { temporalExample, temporalChain, trainTemporal, temporalCorrection, shapeOfT, familyWeights, UT_CHANNELS } from "./learnedUpscaleTemporal.mjs";
import { FRAMES, firstHits } from "./denoiseTemporal.mjs";
import { UP_TRAIN } from "./learnedUpscale.mjs";
import { UPSCALE_SEEDS, SHUFFLE_SEED, derangement, gradeDisplay } from "./learnedUpscaleStudy.mjs";
import { cached } from "./denoiseCache.mjs";
import { relMSE, verdict, effects, signFlipUpper, holm } from "./denoiseStats.mjs";
import { toPerceptual } from "./denoiseUpscale.mjs";

export const ROUND_UPSCALE_TEMPORAL = Object.freeze({ splits: SPLITS_UPSCALE_TEMPORAL, image: 256, sppIn: 4, sppRef: 512, sppRefTest: 2048, test: "signflip", c1Of: "candidate", c1Min: 22,
    seeds: UPSCALE_SEEDS, train: UP_TRAIN, results: "render/denoise-results-upscale-temporal-r70.json", net: "render/upscale-net-r70.json", round: 70, minGain: 0.01, variant: "full" });
/** Section 167, ROUND 72: U_TH (half size, 16 wide) trained and tested as round 70's U_T, on new test scenes. */
export const ROUND_UPSCALE_TEMPORAL_72 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL, splits: SPLITS_UPSCALE_TEMPORAL_72, variant: "half", round: 72,
    results: "render/denoise-results-upscale-temporal-r72.json", net: "render/upscale-net-r72.json" });
/** Section 176, ROUND 77: a test only, of round 72's U_TH (its net file is the one read) on 24 new scenes whose objects move, each beside its still twin. */
export const ROUND_UPSCALE_MOVING = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_MOVING, round: 77, moving: true,
    results: "render/denoise-results-upscale-moving-r77.json" });
/** Section 178, ROUND 78: U_THM, U_TH's shape trained on round 65's scenes still AND moving, tested on new moving scenes against round 72's U_TH (`baseline`). */
export const ROUND_UPSCALE_MOVING_78 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_MOVING_78, round: 78, moving: true, trainMoving: true,
    net: "render/upscale-net-r78.json", baseline: "render/upscale-net-r72.json", results: "render/denoise-results-upscale-moving-r78.json" });
/** Section 180, ROUND 79: object motion vectors for Bt's history -- a test only, of Bt_MV against Bt and round 72's U_TH on each, on new moving scenes. */
export const ROUND_UPSCALE_VECTORS = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_VECTORS, round: 79, moving: true, vectors: true,
    results: "render/denoise-results-upscale-vectors-r79.json" });
/** Section 182, ROUND 80: the mover history check -- Bt_MVC (the vectors plus a mean +- MOVER_GAMMA sigma clip on the movers) against Bt and Bt_MV, a test only. */
export const MOVER_GAMMA = 1.0;
export const ROUND_UPSCALE_CHECK = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_CHECK, round: 80, moving: true, vectors: true, check: true, moverGamma: MOVER_GAMMA,
    results: "render/denoise-results-upscale-check-r80.json" });
/** Section 184, ROUND 81: the speed sweep -- Bt, U_TH on Bt and B1 at each of SPEED_LEVELS, a test only. */
export const ROUND_UPSCALE_SPEED = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_SPEED, round: 81, moving: true, speeds: SPEED_LEVELS,
    results: "render/denoise-results-upscale-speed-r81.json" });
/** Section 186, ROUND 82: the same samples shared by where the history will be rejected -- adaptive against uniform, a test only. */
export const ROUND_UPSCALE_SAMPLING = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_SAMPLING, round: 82, moving: true, sampling: SAMPLING,
    results: "render/denoise-results-upscale-sampling-r82.json" });
/** Section 188, ROUND 83: moving lights -- round 77's test with the lights moving instead of the objects, H83b Bt against B1. */
export const ROUND_UPSCALE_LIGHTS = Object.freeze({ ...ROUND_UPSCALE_MOVING, splits: SPLITS_UPSCALE_LIGHTS, round: 83, lights: true, results: "render/denoise-results-upscale-lights-r83.json" });
/** Section 190, ROUND 84: U_TH8 (half size, 8 wide) trained and tested as round 72's U_TH, on new test scenes, round 72's U_TH (`baseline`) graded beside it. */
export const ROUND_UPSCALE_TEMPORAL_84 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_TEMPORAL_84, variant: "half8", round: 84,
    results: "render/denoise-results-upscale-temporal-r84.json", net: "render/upscale-net-r84.json", baseline: "render/upscale-net-r72.json" });
/** Section 195, ROUND 87: U_TQ (U_TH's network at a quarter of the size) trained and tested as round 84's U_TH8, round 72's U_TH beside it. */
export const ROUND_UPSCALE_TEMPORAL_87 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_84, splits: SPLITS_UPSCALE_TEMPORAL_87, variant: "quarter", round: 87,
    results: "render/denoise-results-upscale-temporal-r87.json", net: "render/upscale-net-r87.json" });
/** Section 197, ROUND 89: a test only -- round 87's U_TQ (`net`, read) and round 72's U_TH (`baseline`), each against Bt, on 48 new scenes; C1 at 44 of 48. */
export const ROUND_UPSCALE_TEMPORAL_89 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_87, splits: SPLITS_UPSCALE_TEMPORAL_89, round: 89, testOnly: true, h2: "u0", c1Min: 44,
    results: "render/denoise-results-upscale-temporal-r89.json" });
/**
 * Section 203, ROUND 92: U_THR -- U_TH's shape trained as round 72's on round 65's R scenes alone; tested against Bt (H1) and against round 72's
 * U_TH (`baseline`, H2 "u0ref") on the R scenes only (`hypFamily`), C1 at 22 of 24; the C scenes descriptive.
 */
export const ROUND_UPSCALE_TEMPORAL_92 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_TEMPORAL_92, round: 92, h2: "u0ref", hypFamily: "R", c1Min: 22,
    baseline: "render/upscale-net-r72.json", results: "render/denoise-results-upscale-temporal-r92.json", net: "render/upscale-net-r92.json" });
/** Section 205, ROUND 93: Bt_L, the luminance-change rejection, at LUM_TAUS -- a test only, on moving-light scenes and their still twins; C2 is round 72's shuffled U_TH on Bt_L (the first tau). */
export const LUM_TAUS = Object.freeze([0.10, 0.25]);
export const ROUND_UPSCALE_LUMREJECT_93 = Object.freeze({ ...ROUND_UPSCALE_LIGHTS, splits: SPLITS_UPSCALE_LUMREJECT_93, round: 93, lumTaus: LUM_TAUS, testOnly: true, c1Min: 44,
    results: "render/denoise-results-upscale-lumreject-r93.json" });
/** Section 205: a tau goes into Bt only if its hypothesis holds AND it is at most STILL_COST_MAX worse than Bt on the still twins (the mean). */
export const STILL_COST_MAX = 0.01;
/** Section 205's condition on the still twins: a cost (Bt_L's mean over Bt's, less 1) of at most STILL_COST_MAX qualifies. */
export const stillQualifies = (cost) => cost <= STILL_COST_MAX;
/**
 * Section 207, ROUND 94: one net with room for both families. Two arms, each trained as round 72's U_TH on its training and validation, and tested
 * against round 72's U_TH (`baseline`) on 48 new scenes: U_TW (H94a), U_TH's shape 24 wide ("half24") at round 72's 1,500 steps, with C2 (its
 * shuffled-target net); U_TL (H94b), U_TH's shape exactly at 3,000 steps, no C2. `net` is null: each arm names its own file. C1 at 44 of 48.
 */
export const WIDE_ARMS = Object.freeze([
    Object.freeze({ name: "U_TW", variant: "half24", train: UP_TRAIN, c2: true, net: "render/upscale-net-r94w.json" }),
    Object.freeze({ name: "U_TL", variant: "half", train: Object.freeze({ ...UP_TRAIN, steps: 2 * UP_TRAIN.steps }), c2: false, net: "render/upscale-net-r94l.json" }),
]);
export const ROUND_UPSCALE_WIDE_94 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_WIDE_94, round: 94, arms: WIDE_ARMS, net: null, c1Min: 44,
    baseline: "render/upscale-net-r72.json", results: "render/denoise-results-upscale-wide-r94.json" });
/**
 * Section 211, ROUND 95: U_TH's shape on a balanced loss. Two arms, each round 72's U_TH training but for its loss, tested against round 72's U_TH on 48
 * new scenes: U_TB (H95a), each crop's loss times its family's weight (familyWeights over the training frames), with C2; U_TN (H95b), each crop's loss
 * over its own loss at a zero correction, no C2. `loss` names the scaling ("family" or "crop"; absent is round 72's).
 */
export const BALANCED_ARMS = Object.freeze([
    Object.freeze({ name: "U_TB", variant: "half", train: UP_TRAIN, c2: true, loss: "family", net: "render/upscale-net-r95b.json" }),
    Object.freeze({ name: "U_TN", variant: "half", train: UP_TRAIN, c2: false, loss: "crop", net: "render/upscale-net-r95n.json" }),
]);
export const ROUND_UPSCALE_BALANCED_95 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_BALANCED_95, round: 95, arms: BALANCED_ARMS, net: null, c1Min: 44,
    baseline: "render/upscale-net-r72.json", results: "render/denoise-results-upscale-balanced-r95.json", labels: Object.freeze({ UW: "U_TB", UL: "U_TN" }) });
/**
 * Section 217, ROUND 98: U_TQN -- round 87's U_TQ ("quarter") trained as round 87 trained it but on round 95's crop-normalised loss, with C2 (its
 * shuffled-target net); tested against round 87's U_TQ (`baseline`) on 48 new scenes by runLossTest, one hypothesis (H98). `net` is null: the arm
 * names its file. C1 at 44 of 48.
 */
export const QUARTER_LOSS_ARMS = Object.freeze([
    Object.freeze({ name: "U_TQN", variant: "quarter", train: UP_TRAIN, c2: true, loss: "crop", net: "render/upscale-net-r98.json" }),
]);
export const ROUND_UPSCALE_QUARTER_98 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_QUARTER_98, round: 98, arms: QUARTER_LOSS_ARMS, net: null, c1Min: 44,
    baseline: "render/upscale-net-r87.json", results: "render/denoise-results-upscale-quarter-r98.json", labels: Object.freeze({ UR: "U_TQ", UN: "U_TQN" }) });
/** Section 207: a net qualifies only if its hypothesis holds AND on each family alone it is at most FAMILY_COST_MAX worse than U_TH (the mean of that
 *  family's per-scene effects, log U_TH's relMSE over the net's: below -FAMILY_COST_MAX is worse). */
export const FAMILY_COST_MAX = 0.01;
export const familyQualifies = (meanD) => meanD >= -FAMILY_COST_MAX;
/** Section 207: every family qualifies -- given each family's mean d against U_TH. */
export const familiesQualify = (meanDs) => meanDs.length > 0 && meanDs.every(familyQualifies);
/**
 * Section 224, ROUND 101: the two nets the GPU classes run by default, each against the net it replaced, when the scene moves -- a test only, on 48 new
 * scenes rendered still, with their objects moving (sceneMotion) and with their lights moving (lightMotion). Each pair names both files and the file whose
 * shuffled-target network is its C2 (U_TN was trained with none, so round 72's). C1 at 44 of 48. `net` is null: the pairs name the files.
 */
export const MOTION_PAIRS = Object.freeze([
    Object.freeze({ name: "U_TN", net: "render/upscale-net-r95n.json", ref: "U_TH", refNet: "render/upscale-net-r72.json", c2: "render/upscale-net-r72.json" }),
    Object.freeze({ name: "U_TQN", net: "render/upscale-net-r98.json", ref: "U_TQ", refNet: "render/upscale-net-r87.json", c2: "render/upscale-net-r98.json" }),
]);
export const MOTION_HYPOTHESES = Object.freeze([
    Object.freeze({ id: "H101a", motion: "objects", net: "U_TN" }), Object.freeze({ id: "H101b", motion: "lights", net: "U_TN" }),
    Object.freeze({ id: "H101c", motion: "objects", net: "U_TQN" }), Object.freeze({ id: "H101d", motion: "lights", net: "U_TQN" }),
]);
export const ROUND_UPSCALE_MOTION_101 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_MOTION_101, round: 101, moving: true, testOnly: true, pairs: MOTION_PAIRS, net: null, c1Min: 44,
    results: "render/denoise-results-upscale-motion-r101.json" });
/**
 * Section 224's harm rule over ONE net's four cells (motion x family), each { motion, family, meanD, pRefLower }: HARM where the mean effect is below
 * -FAMILY_COST_MAX and the replaced net is lower under Holm over the four, SUSPECT where only the first is so, CLEAR otherwise.
 */
export function harmCells(cells, alpha = 0.05) {
    const h = holm(cells.map((c) => c.pRefLower), alpha);
    return cells.map((c, i) => ({ ...c, threshold: h[i].threshold, status: familyQualifies(c.meanD) ? "CLEAR" : h[i].reject ? "HARM" : "SUSPECT" }));
}
/** Section 224's reading for one net, from its harmCells and whether each of its hypotheses holds: "HARM" and "SUSPECT" come before either, then "SHOWN" or "NOT SHOWN". */
export const motionOutcome = (cells, holds) => (cells.some((c) => c.status === "HARM") ? "HARM" : cells.some((c) => c.status === "SUSPECT") ? "SUSPECT" : holds.length > 0 && holds.every(Boolean) ? "SHOWN" : "NOT SHOWN");
/**
 * Section 226, ROUND 102: the history relit for the light's change (render/relightHistory.mjs) -- a test only, on 48 new scenes with their objects moving and
 * with their lights moving. Each hypothesis is an arm against another, objects moving: the histories Bt, Bt_S and Bt_SV, and each default net on Bt and on
 * Bt_SV. `nets` names each net's file and its C2's, as MOTION_PAIRS does. C1 at 44 of 48.
 */
export const RELIGHT_NETS = Object.freeze(MOTION_PAIRS.map((p) => Object.freeze({ name: p.name, net: p.net, c2: p.c2 })));
export const RELIGHT_HYPOTHESES = Object.freeze([
    Object.freeze({ id: "H102a", arm: "s", ref: "bt" }), Object.freeze({ id: "H102b", arm: "sv", ref: "s" }),
    Object.freeze({ id: "H102c", arm: "U_TN@sv", ref: "U_TN@bt" }), Object.freeze({ id: "H102d", arm: "U_TQN@sv", ref: "U_TQN@bt" }),
]);
export const ROUND_UPSCALE_RELIGHT_102 = Object.freeze({ ...ROUND_UPSCALE_TEMPORAL_72, splits: SPLITS_UPSCALE_RELIGHT_102, round: 102, moving: true, testOnly: true, nets: RELIGHT_NETS, net: null, c1Min: 44,
    results: "render/denoise-results-upscale-relight-r102.json" });
/**
 * Section 231, ROUND 104: metal movers with their vectors (Bt_SV) and without (Bt_SM) -- a test only, on 48 new scenes of family R with metal in view, objects moving. Each hypothesis is
 * an arm against another as round 102's are. `lost`: section 227's five losing scenes, whose loss the round looks into and grades nothing by. C1 at 44 of 48.
 */
export const METAL_HYPOTHESES = Object.freeze([
    Object.freeze({ id: "H104a", arm: "sv", ref: "sm" }), Object.freeze({ id: "H104b", arm: "U_TN@sv", ref: "U_TN@sm" }), Object.freeze({ id: "H104c", arm: "U_TQN@sv", ref: "U_TQN@sm" }),
]);
export const METAL_LOST = Object.freeze([117004, 117006, 117009, 117014, 117016]);
export const ROUND_UPSCALE_METAL_104 = Object.freeze({ ...ROUND_UPSCALE_RELIGHT_102, splits: SPLITS_UPSCALE_METAL_104, round: 104, lost: METAL_LOST, results: "render/denoise-results-upscale-metal-r104.json" });
/** Every temporal round, in order. The refusal below names them from here: a list typed into the message went stale in rounds 92, 95 and 98. */
export const TEMPORAL_ROUNDS = Object.freeze([ROUND_UPSCALE_TEMPORAL, ROUND_UPSCALE_TEMPORAL_72, ROUND_UPSCALE_MOVING, ROUND_UPSCALE_MOVING_78, ROUND_UPSCALE_VECTORS, ROUND_UPSCALE_CHECK, ROUND_UPSCALE_SPEED, ROUND_UPSCALE_SAMPLING,
    ROUND_UPSCALE_LIGHTS, ROUND_UPSCALE_TEMPORAL_84, ROUND_UPSCALE_TEMPORAL_87, ROUND_UPSCALE_TEMPORAL_89, ROUND_UPSCALE_TEMPORAL_92, ROUND_UPSCALE_LUMREJECT_93, ROUND_UPSCALE_WIDE_94, ROUND_UPSCALE_BALANCED_95,
    ROUND_UPSCALE_QUARTER_98, ROUND_UPSCALE_MOTION_101, ROUND_UPSCALE_RELIGHT_102, ROUND_UPSCALE_METAL_104]);
/** The temporal round a harvest runs: 70 (section 161) unless --round names another of TEMPORAL_ROUNDS. */
export function temporalRound(n) {
    const r = TEMPORAL_ROUNDS.find((x) => x.round === (n ?? 70)), names = TEMPORAL_ROUNDS.map((x) => x.round);
    if (!r) throw new Error(`learnedUpscaleTemporalStudy: no temporal round ${n} -- ${names.slice(0, -1).join(", ")} or ${names.at(-1)}`);
    return r;
}
/** A sequence's cache key: everything it depends on. */
export const temporalKey = (family, seed, { W, sppIn, sppRef, ref2 = false, harvest = false }) => `upscale-temporal-${family}-${seed}-${W}-${sppIn}-${sppRef}-${ref2 ? "ref2" : "ref1"}-${harvest ? "harvest" : "gate"}`;
const cachedSeq = (cache, family, seed, net, o) => cached(cache, temporalKey(family, seed, o), () => temporalExample(family, seed, net, o));
/** Round 77: a moving sequence's cache key -- the still one's, marked moving (its references are the still twin's). */
export const movingKey = (family, seed, o) => temporalKey(family, seed, o) + "-moving";
const toD = (y) => Float64Array.from(y, toPerceptual), mean = (a) => a.reduce((q, v) => q + v, 0) / a.length;

/**
 * A split's sequences for training or validation. Round 78 (section 178): `moving` takes each scene twice, still and then moving (sceneMotion,
 * its twin's reference shared) -- the still ones first, so the first half is round 72's examples exactly.
 */
export function sequenceSet(split, net, { harvest = false, W = 256, sppIn = 4, sppRef = 512, moving = false, cache = null, log = () => {}, t0 = Date.now() } = {}) {
    const o = { harvest, W, sppIn, sppRef }, still = split.seeds.map((sd, i) => { const e = cachedSeq(cache, familyOf(split, i), sd, net, o);
        if ((i + 1) % 20 === 0) log(`rendered ${i + 1} of ${split.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(0)} s`); return e; });
    if (!moving) return still;
    const mv = split.seeds.map((sd, i) => { const fam = familyOf(split, i), motion = sceneMotion(makeScene(fam, sd));
        const e = cached(cache, movingKey(fam, sd, o), () => temporalExample(fam, sd, net, { ...o, motion, refs: { ref: still[i].ref } }));
        if ((i + 1) % 20 === 0) log(`moved ${i + 1} of ${split.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(0)} s`); return e; });
    return still.concat(mv);
}

export function runTemporalTraining({ splits = SPLITS_UPSCALE_TEMPORAL, net, harvest = false, W = 256, sppIn = 4, sppRef = 512, seeds = UPSCALE_SEEDS, train = UP_TRAIN, variant = "full", moving = false, cache = null, log = () => {}, examples = null, c2: withC2 = true, loss = null } = {}) {
    if (!net) throw new Error("learnedUpscaleTemporalStudy: training needs the shipped denoiser, decoded by its caller");
    // round 94 (section 207): `examples` ({ train, val }) are sequences already rendered, shared by the round's arms; `c2` false trains no shuffled net
    const t0 = Date.now(), ex = (split) => sequenceSet(split, net, { harvest, W, sppIn, sppRef, moving, cache, log, t0 });
    const trainEx = examples ? examples.train : ex(splits.train), valEx = examples ? examples.val : ex(splits.val);
    // round 95 (section 211): `loss` "family" weighs each training example by its family's weight, fixed from the training frames before any step and
    // recorded; "crop" normalises each crop by its own zero-correction loss; null is round 72's loss
    if (loss !== null && loss !== "family" && loss !== "crop") throw new Error(`learnedUpscaleTemporalStudy: the loss is null, "family" or "crop" -- got ${JSON.stringify(loss)}`);
    const trainFams = trainEx.map((_, i) => familyOf(splits.train, i % splits.train.seeds.length)), fw = loss === "family" ? familyWeights(trainEx, trainFams) : null;
    const scale = fw ? { weights: trainFams.map((f) => fw.w[f]) } : loss === "crop" ? { normalize: true } : {};
    if (fw) log(`family weights ${JSON.stringify(fw.w)} from m ${JSON.stringify(fw.m)}`);
    const runs = seeds.map((seed) => { const r = trainTemporal(trainEx, { seed, ...train, variant, ...scale }), val = valEx.map((e) => gradeDisplay(temporalChain(r.net, e), e));
        log(`seed ${seed} trained at ${((Date.now() - t0) / 1000).toFixed(0)} s, validation ${mean(val).toExponential(4)}`);
        return { seed, net: r.net, losses: r.losses, val, valMean: mean(val) }; });
    const best = runs.reduce((b, r) => (r.valMean < b.valMean ? r : b));
    const perm = derangement(trainEx.length, SHUFFLE_SEED), shuffled = trainEx.map((e, i) => ({ ...e, ref: trainEx[perm[i]].ref }));
    const c2 = withC2 ? trainTemporal(shuffled, { seed: best.seed, ...train, variant, ...scale }) : null;
    if (c2) log(`C2's U_T trained at ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    return { candidate: best.seed, runs: runs.map((r) => ({ seed: r.seed, valMean: r.valMean, val: r.val, losses: r.losses, net: r.net })), c2: c2 ? { seed: best.seed, shuffle: SHUFFLE_SEED, net: c2.net, losses: c2.losses } : null,
             config: { W, sppIn, sppRef, train, variant, moving, shape: shapeOfT(variant), splits: { train: trainEx.length, val: valEx.length }, ...(loss ? { loss } : {}), ...(fw ? { familyWeights: fw } : {}) }, ms: Date.now() - t0 };
}

export function runTemporalTest({ splits = SPLITS_UPSCALE_TEMPORAL, net, U, Uc2, U0 = null, h2 = "b1", hypFamily = null, round = 70, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 22, cache = null, log = () => {} } = {}) {
    if (!net || !U || !Uc2) throw new Error("learnedUpscaleTemporalStudy: the test needs the shipped denoiser, the candidate U_T and C2's U_T");
    // round 84 (section 190): U0, round 72's U_TH, graded beside U on every scene -- descriptive; H1 stays U against Bt
    const t0 = Date.now(), T = { U: [], bt: [], b1: [], noisy: [], c2: [], floor: [], ...(U0 ? { U0: [] } : {}) }, correction = [];
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        const e = cachedSeq(cache, familyOf(splits.T1, i), sd, net, { harvest, W, sppIn, sppRef, ref2: true }), y = temporalChain(U, e);
        T.U.push(gradeDisplay(y, e)); T.bt.push(gradeDisplay(e.bt, e)); T.b1.push(gradeDisplay(e.b1, e)); T.noisy.push(gradeDisplay(e.noisy, e));
        T.c2.push(gradeDisplay(temporalChain(Uc2, e), e)); T.floor.push(relMSE(toD(e.ref2), toD(e.ref))); correction.push(temporalCorrection(U, e));
        if (U0) T.U0.push(gradeDisplay(temporalChain(U0, e), e));
        if (i === 0) determinism = temporalChain(U, e).every((v, j) => Object.is(v, y[j]));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    // round 92 (section 203): with hypFamily, the hypotheses and C2 are read on that family's scenes alone (`at` picks them); every scene is still in T
    const fams = splits.T1.seeds.map((_, i) => familyOf(splits.T1, i)), hi = fams.map((f, i) => (hypFamily === null || f === hypFamily ? i : -1)).filter((i) => i >= 0);
    if (hypFamily !== null && !hi.length) throw new Error(`learnedUpscaleTemporalStudy: no test scene of family ${JSON.stringify(hypFamily)}`);
    const at = (a) => hi.map((i) => a[i]), c2meanD = mean(effects(at(T.bt), at(T.c2)));
    // round 89 (section 197): with h2 "u0", H2 is U0 (round 72's U_TH) against Bt, beside H1's U against Bt; otherwise U against B1, as before
    // round 92 (section 203): with h2 "u0ref", H2 is U against U0 -- U0's chain the reference U must beat
    if (!["b1", "u0", "u0ref"].includes(h2) || (h2 !== "b1" && !U0)) throw new Error(`learnedUpscaleTemporalStudy: H2 is "b1", or "u0" or "u0ref" with a baseline -- got ${JSON.stringify(h2)}${U0 ? "" : " and no U0"}`);
    const sets = { H1: { noisy: at(T.noisy), filter: at(T.bt), net: [at(T.U)], floor: at(T.floor) },
                   H2: h2 === "u0" ? { noisy: at(T.noisy), filter: at(T.bt), net: [at(T.U0)], floor: at(T.floor) } : h2 === "u0ref" ? { noisy: at(T.noisy), filter: at(T.U0), net: [at(T.U)], floor: at(T.floor) } : { noisy: at(T.noisy), filter: at(T.b1), net: [at(T.U)], floor: at(T.floor) } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    // round 89 (section 197): U against U0, paired by scene -- the mean d (positive: U lower), how often U is lower, and the one-sided sign-flip p each way
    const gain = 1 - mean(T.U) / mean(T.bt), dU = U0 ? effects(T.U0, T.U) : null;
    const base = U0 ? { u0GainOverBt: 1 - mean(T.U0) / mean(T.bt), keep: gain / (1 - mean(T.U0) / mean(T.bt)), overU0: 1 - mean(T.U) / mean(T.U0),
                        paired: { meanD: mean(dU), uLower: T.U.filter((v, i) => v < T.U0[i]).length, pULower: signFlipUpper(dU), pU0Lower: signFlipUpper(effects(T.U, T.U0)) } } : {};
    // round 92 (section 203): with hypFamily, each family's means, gains and U against U0 paired -- descriptive
    const byFamily = hypFamily === null ? null : Object.fromEntries([...new Set(fams)].map((f) => { const k = fams.map((g, i) => (g === f ? i : -1)).filter((i) => i >= 0), m = (a) => mean(k.map((i) => a[i]));
        const d = U0 ? k.map((i) => T.U0[i] - T.U[i]) : null;
        return [f, { n: k.length, bt: m(T.bt), b1: m(T.b1), U: m(T.U), gainOverBt: 1 - m(T.U) / m(T.bt), correction: m(correction),
                     ...(U0 ? { U0: m(T.U0), u0GainOverBt: 1 - m(T.U0) / m(T.bt), overU0: 1 - m(T.U) / m(T.U0),
                                paired: { meanD: mean(d), uLower: k.filter((i) => T.U[i] < T.U0[i]).length, pULower: signFlipUpper(d), pU0Lower: signFlipUpper(d.map((v) => -v)) } } : {}) }]; }));
    return { verdict: V, tables: T, secondary: { c2: effects(T.bt, T.c2), correction, gainOverBt: gain, ...base, ...(byFamily ? { hypFamily, families: fams, byFamily } : {}) }, determinism, ms: Date.now() - t0 };
}

/**
 * Round 94 (section 207): each arm of `arms` trained by runTemporalTraining on the same training and validation sequences, rendered once. Returns
 * [{ name, ...that arm's training }], in the arms' order.
 */
export function runWideTraining({ splits = SPLITS_UPSCALE_WIDE_94, arms = WIDE_ARMS, net, harvest = false, W = 256, sppIn = 4, sppRef = 512, seeds = UPSCALE_SEEDS, cache = null, log = () => {} } = {}) {
    if (!net) throw new Error("learnedUpscaleTemporalStudy: training needs the shipped denoiser, decoded by its caller");
    if (!arms.length || new Set(arms.map((a) => a.name)).size !== arms.length) throw new Error("learnedUpscaleTemporalStudy: round 94 trains named arms, each once");
    const t0 = Date.now(), ex = (split) => sequenceSet(split, net, { harvest, W, sppIn, sppRef, cache, log, t0 }), examples = { train: ex(splits.train), val: ex(splits.val) };
    return arms.map((a) => { const r = runTemporalTraining({ splits, net, harvest, W, sppIn, sppRef, seeds, train: a.train, variant: a.variant, examples, c2: a.c2, loss: a.loss ?? null, log: (m) => log(`${a.name}: ${m}`) });
        log(`${a.name} trained at ${((Date.now() - t0) / 1000).toFixed(0)} s, candidate seed ${r.candidate}`); return { name: a.name, ...r }; });
}

/**
 * Round 94 (section 207): U_TW (`UW`) and U_TL (`UL`) against round 72's U_TH (`UH`) on every test scene. H94a: U_TW's chain against U_TH's (U_TH's
 * the reference, `filter`); H94b: U_TL's. C2: Uc2 (U_TW's shuffled-target net) on Bt, against Bt. Descriptive, each arm: against U_TH and against Bt,
 * overall and by family (the mean d, how often the arm is lower, the one-sided sign-flip p each way), its correction by family, and section 207's
 * family condition (`qualifies`, deciding nothing about the hypotheses); U_TW against U_TL, paired by scene.
 */
export function runWideTest({ splits = SPLITS_UPSCALE_WIDE_94, net, UH, UW, UL, Uc2, round = 94, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 44, labels = { UW: "U_TW", UL: "U_TL" }, cache = null, log = () => {} } = {}) {
    // round 95 (section 211): the same test with U_TB in UW's place and U_TN in UL's; `labels` names them in the results
    if (!net || !UH || !UW || !UL || !Uc2) throw new Error(`learnedUpscaleTemporalStudy: round ${round}'s test needs the shipped denoiser, U_TH, ${labels.UW}, ${labels.UL} and C2's ${labels.UW}`);
    const t0 = Date.now(), T = { bt: [], b1: [], noisy: [], floor: [], UH: [], UW: [], UL: [], c2: [] }, correction = { UH: [], UW: [], UL: [] }, nets = { UH, UW, UL };
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        const e = cachedSeq(cache, familyOf(splits.T1, i), sd, net, { harvest, W, sppIn, sppRef, ref2: true });
        T.bt.push(gradeDisplay(e.bt, e)); T.b1.push(gradeDisplay(e.b1, e)); T.noisy.push(gradeDisplay(e.noisy, e)); T.floor.push(relMSE(toD(e.ref2), toD(e.ref)));
        for (const k of ["UH", "UW", "UL"]) { const y = temporalChain(nets[k], e); T[k].push(gradeDisplay(y, e)); correction[k].push(temporalCorrection(nets[k], e));
            if (i === 0 && k === "UW") determinism = temporalChain(UW, e).every((v, j) => Object.is(v, y[j])); }
        T.c2.push(gradeDisplay(temporalChain(Uc2, e), e));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const c2meanD = mean(effects(T.bt, T.c2));
    const sets = { H1: { noisy: T.noisy, filter: T.UH, net: [T.UW], floor: T.floor }, H2: { noisy: T.noisy, filter: T.UH, net: [T.UL], floor: T.floor } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    const fams = splits.T1.seeds.map((_, i) => familyOf(splits.T1, i)), famList = [...new Set(fams)], idx = (f) => fams.map((g, i) => (g === f ? i : -1)).filter((i) => i >= 0);
    // one comparison, `a` against the reference `ref`, over the scenes `k`: d positive where a is lower
    const cmp = (ref, a, k) => { const d = effects(k.map((i) => ref[i]), k.map((i) => a[i])); return { meanD: mean(d), lower: k.filter((i) => a[i] < ref[i]).length, n: k.length, pLower: signFlipUpper(d), pRefLower: signFlipUpper(d.map((v) => -v)) }; };
    const every = fams.map((_, i) => i), m = (a, k) => mean(k.map((i) => a[i]));
    const arm = (k) => ({ overUH: cmp(T.UH, T[k], every), overBt: cmp(T.bt, T[k], every), ratioOverUH: 1 - mean(T[k]) / mean(T.UH), ratioOverBt: 1 - mean(T[k]) / mean(T.bt),
        byFamily: Object.fromEntries(famList.map((f) => { const kk = idx(f), o = cmp(T.UH, T[k], kk);
            return [f, { mean: m(T[k], kk), overUH: o, overBt: cmp(T.bt, T[k], kk), ratioOverUH: 1 - m(T[k], kk) / m(T.UH, kk), correction: m(correction[k], kk), qualifies: familyQualifies(o.meanD) }]; })) });
    const arms = { UW: arm("UW"), UL: arm("UL") };
    // section 207's shipping condition: the arm's hypothesis holds (H1 U_TW's, H2 U_TL's) AND every family qualifies
    for (const [k, h] of [["UW", "H1"], ["UL", "H2"]]) { arms[k].qualifiesFamilies = familiesQualify(famList.map((f) => arms[k].byFamily[f].overUH.meanD)); arms[k].ships = V.hypotheses[h].reject === true && arms[k].qualifiesFamilies; }
    const byFamily = Object.fromEntries(famList.map((f) => { const kk = idx(f); return [f, { n: kk.length, bt: m(T.bt, kk), b1: m(T.b1, kk), UH: m(T.UH, kk), UW: m(T.UW, kk), UL: m(T.UL, kk), uhCorrection: m(correction.UH, kk) }]; }));
    return { verdict: V, tables: T, secondary: { labels: { UH: "U_TH", ...labels }, c2: effects(T.bt, T.c2), correction, families: fams, arms, wOverL: cmp(T.UL, T.UW, every), byFamily }, determinism, ms: Date.now() - t0 };
}

/**
 * Round 98 (section 217): one net (`UN`) against its reference (`UR`) on every test scene. H1 (H98): UN's chain against UR's (UR's the reference,
 * `filter`), alone, so Holm's threshold is alpha. C2: Uc2 (UN's shuffled-target net) on Bt, against Bt. Descriptive: UN and UR each against Bt,
 * overall and by family; UN against UR by family with section 207's family condition (`qualifies`) and the shipping rule (`ships`: H1 holds AND every
 * family qualifies); each family's means and each net's correction.
 */
export function runLossTest({ splits = SPLITS_UPSCALE_QUARTER_98, net, UR, UN, Uc2, round = 98, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 44, labels = { UR: "U_TQ", UN: "U_TQN" }, cache = null, log = () => {} } = {}) {
    if (!net || !UR || !UN || !Uc2) throw new Error(`learnedUpscaleTemporalStudy: round ${round}'s test needs the shipped denoiser, ${labels.UR}, ${labels.UN} and C2's ${labels.UN}`);
    const t0 = Date.now(), T = { bt: [], b1: [], noisy: [], floor: [], UR: [], UN: [], c2: [] }, correction = { UR: [], UN: [] }, nets = { UR, UN };
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        const e = cachedSeq(cache, familyOf(splits.T1, i), sd, net, { harvest, W, sppIn, sppRef, ref2: true });
        T.bt.push(gradeDisplay(e.bt, e)); T.b1.push(gradeDisplay(e.b1, e)); T.noisy.push(gradeDisplay(e.noisy, e)); T.floor.push(relMSE(toD(e.ref2), toD(e.ref)));
        for (const k of ["UR", "UN"]) { const y = temporalChain(nets[k], e); T[k].push(gradeDisplay(y, e)); correction[k].push(temporalCorrection(nets[k], e));
            if (i === 0 && k === "UN") determinism = temporalChain(UN, e).every((v, j) => Object.is(v, y[j])); }
        T.c2.push(gradeDisplay(temporalChain(Uc2, e), e));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const c2meanD = mean(effects(T.bt, T.c2));
    const V = verdict({ sets: { H1: { noisy: T.noisy, filter: T.UR, net: [T.UN], floor: T.floor } }, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism,
                        seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    const fams = splits.T1.seeds.map((_, i) => familyOf(splits.T1, i)), famList = [...new Set(fams)], idx = (f) => fams.map((g, i) => (g === f ? i : -1)).filter((i) => i >= 0);
    const cmp = (ref, a, k) => { const d = effects(k.map((i) => ref[i]), k.map((i) => a[i])); return { meanD: mean(d), lower: k.filter((i) => a[i] < ref[i]).length, n: k.length, pLower: signFlipUpper(d), pRefLower: signFlipUpper(d.map((v) => -v)) }; };
    const every = fams.map((_, i) => i), m = (a, k) => mean(k.map((i) => a[i]));
    const overUR = cmp(T.UR, T.UN, every), byFam = Object.fromEntries(famList.map((f) => { const kk = idx(f), o = cmp(T.UR, T.UN, kk);
        return [f, { n: kk.length, bt: m(T.bt, kk), b1: m(T.b1, kk), UR: m(T.UR, kk), UN: m(T.UN, kk), overUR: o, qualifies: familyQualifies(o.meanD),
                     unOverBt: cmp(T.bt, T.UN, kk), urOverBt: cmp(T.bt, T.UR, kk), correction: { UR: m(correction.UR, kk), UN: m(correction.UN, kk) } }]; }));
    const qualifiesFamilies = familiesQualify(famList.map((f) => byFam[f].overUR.meanD)), ships = V.hypotheses.H1.reject === true && qualifiesFamilies;
    return { verdict: V, tables: T, secondary: { labels: { ...labels }, c2: effects(T.bt, T.c2), correction, families: fams, overUR, ratioOverUR: 1 - mean(T.UN) / mean(T.UR),
             unOverBt: cmp(T.bt, T.UN, every), urOverBt: cmp(T.bt, T.UR, every), byFamily: byFam, qualifiesFamilies, ships }, determinism, ms: Date.now() - t0 };
}

/** Pixels' display relMSE over a mask (1 = in): y and ref are W x H x 3. null where the mask is empty. */
export function maskedDisplay(y, ref, mask) {
    const idx = []; for (let p = 0; p < mask.length; p++) if (mask[p]) idx.push(p);
    if (!idx.length) return null;
    const a = new Float64Array(idx.length * 3), b = new Float64Array(idx.length * 3);
    idx.forEach((p, k) => { for (let c = 0; c < 3; c++) { a[k * 3 + c] = toPerceptual(y[p * 3 + c]); b[k * 3 + c] = toPerceptual(ref[p * 3 + c]); } });
    return relMSE(a, b);
}
/** Bt's mean history length over an example's pixels, read off U_T's input (channel 9 is n / FRAMES). */
export function meanHistory(ex) { let s = 0; const n = ex.W * ex.H; for (let p = 0; p < n; p++) s += ex.x[p * UT_CHANNELS + 9] * FRAMES; return s / n; }

/** Round 93: a lumTaus example's cache key suffix (its arms are part of what it holds). */
export const lumKey = (taus) => "-lum" + taus.map((t) => Math.round(t * 100)).join("-");
/**
 * Round 93 (section 205): Bt_L against Bt with the lights moving. Each scene twice -- its lights moving (lightMotion) and its still twin, the twin's
 * references shared -- each with Bt_L at every tau of `lumTaus`. H93a: Bt_L (the first tau) against Bt, moving; H93b: the second tau. C2: Uc2 (round 72's
 * shuffled-target U_TH) on the first tau's history, against that Bt_L. The still twins, B1, the history and the families are descriptive; `stillCost`
 * applies section 205's shipping condition to each tau (deciding nothing about the hypotheses).
 */
export function runLumRejectTest({ splits = SPLITS_UPSCALE_LUMREJECT_93, net, Uc2, lumTaus = LUM_TAUS, round = 93, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 44, cache = null, log = () => {} } = {}) {
    if (!net || !Uc2) throw new Error("learnedUpscaleTemporalStudy: the rejection test needs the shipped denoiser and round 72's C2 U_TH");
    if (!Array.isArray(lumTaus) || lumTaus.length !== 2) throw new Error("learnedUpscaleTemporalStudy: the rejection test is two taus (H93a, H93b)");
    const t0 = Date.now(), K = lumTaus.length, sfx = lumKey(lumTaus);
    const T = { bt: [], b1: [], noisy: [], floor: [], c2: [], L: lumTaus.map(() => []) }, still = { bt: [], b1: [], L: lumTaus.map(() => []) };
    const hist = { moving: { bt: [], L: lumTaus.map(() => []), restarted: lumTaus.map(() => []) }, still: { bt: [], L: lumTaus.map(() => []), restarted: lumTaus.map(() => []) } }, fams = [];
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        const fam = familyOf(splits.T1, i), o = { harvest, W, sppIn, sppRef, ref2: true, lumTaus };
        const s = cached(cache, temporalKey(fam, sd, o) + sfx, () => temporalExample(fam, sd, net, o)), motion = lightMotion(makeScene(fam, sd));
        const e = cached(cache, movingKey(fam, sd, o) + "-lights" + sfx, () => temporalExample(fam, sd, net, { ...o, motion, refs: { ref: s.ref, ref2: s.ref2 } }));
        fams.push(fam);
        T.bt.push(gradeDisplay(e.bt, e)); T.b1.push(gradeDisplay(e.b1, e)); T.noisy.push(gradeDisplay(e.noisy, e)); T.floor.push(relMSE(toD(e.ref2), toD(e.ref)));
        for (let k = 0; k < K; k++) { T.L[k].push(gradeDisplay(e.lum[k].bt, e)); still.L[k].push(gradeDisplay(s.lum[k].bt, s)); }
        const ec = { ...e, x: e.lum[0].x }, y = temporalChain(Uc2, ec);
        T.c2.push(gradeDisplay(y, e));
        still.bt.push(gradeDisplay(s.bt, s)); still.b1.push(gradeDisplay(s.b1, s));
        hist.moving.bt.push(meanHistory(e)); hist.still.bt.push(meanHistory(s));
        for (let k = 0; k < K; k++) { hist.moving.L[k].push(e.lum[k].n); hist.moving.restarted[k].push(e.lum[k].restarted); hist.still.L[k].push(s.lum[k].n); hist.still.restarted[k].push(s.lum[k].restarted); }
        if (i === 0) determinism = temporalChain(Uc2, ec).every((v, j) => Object.is(v, y[j]));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const c2meanD = mean(effects(T.L[0], T.c2));
    const sets = { H1: { noisy: T.noisy, filter: T.bt, net: [T.L[0]], floor: T.floor }, H2: { noisy: T.noisy, filter: T.bt, net: [T.L[1]], floor: T.floor } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    // positive d: Bt_L lower than Bt
    const paired = (b, l) => { const d = b.map((v, i) => v - l[i]); return { overBt: 1 - mean(l) / mean(b), meanD: mean(d), lLower: l.filter((v, i) => v < b[i]).length, pLLower: signFlipUpper(d), pBtLower: signFlipUpper(d.map((v) => -v)) }; };
    const fam = (f) => { const k = fams.map((g, i) => (g === f ? i : -1)).filter((i) => i >= 0), at = (a) => k.map((i) => a[i]);
        return { n: k.length, moving: { bt: mean(at(T.bt)), b1: mean(at(T.b1)), L: T.L.map((l) => 1 - mean(at(l)) / mean(at(T.bt))) }, still: { bt: mean(at(still.bt)), b1: mean(at(still.b1)), L: still.L.map((l) => 1 - mean(at(l)) / mean(at(still.bt))) } }; };
    const stillCost = lumTaus.map((tau, k) => { const c = mean(still.L[k]) / mean(still.bt) - 1; return { tau, cost: c, qualifies: stillQualifies(c) }; });
    return { verdict: V, tables: T, still, determinism, lumTaus: [...lumTaus], ms: Date.now() - t0,
             secondary: { c2: effects(T.L[0], T.c2), families: fams,
                          moving: lumTaus.map((tau, k) => ({ tau, ...paired(T.bt, T.L[k]) })), still: lumTaus.map((tau, k) => ({ tau, ...paired(still.bt, still.L[k]) })), stillCost,
                          btOverB1: { moving: 1 - mean(T.bt) / mean(T.b1), still: 1 - mean(still.bt) / mean(still.b1) },
                          history: { moving: { bt: mean(hist.moving.bt), L: hist.moving.L.map(mean), restarted: hist.moving.restarted.map(mean) }, still: { bt: mean(hist.still.bt), L: hist.still.L.map(mean), restarted: hist.still.restarted.map(mean) } },
                          byFamily: Object.fromEntries([...new Set(fams)].map((f) => [f, fam(f)])) } };
}

/**
 * Round 77 (section 176): the 24 test scenes, each MOVING and STILL. The still example is runTemporalTest's; the moving one
 * moves the objects over the history (sceneMotion), shares the still one's references, and is graded the same way. The verdict
 * (H77a: U_TH against Bt; H77b: against B1) is on the moving scenes; the still ones, history lengths and mover pixels are
 * descriptive.
 */
export function runMovingTest({ splits = SPLITS_UPSCALE_MOVING, net, U, Uc2, U0 = null, lights = false, round = 77, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 22, cache = null, log = () => {} } = {}) {
    if (!net || !U || !Uc2) throw new Error("learnedUpscaleTemporalStudy: the moving test needs the shipped denoiser, the candidate U_TH and C2's");
    // round 78 (section 178): U0 is round 72's U_TH, graded beside U (U_THM) on every arm, and H1 is U against U0 rather than against Bt
    const t0 = Date.now(), T = { U: [], bt: [], b1: [], noisy: [], c2: [], floor: [], ...(U0 ? { U0: [] } : {}) }, still = { U: [], bt: [], ...(U0 ? { U0: [] } : {}) }, correction = [];
    const hist = { moving: [], still: [] }, mover = { U: [], bt: [], share: [], ...(U0 ? { U0: [] } : {}) }, rest = { U: [], bt: [], ...(U0 ? { U0: [] } : {}) }, speeds = [];
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        // round 83 (section 188): `lights` moves the lights instead of the objects, its own cache entry
        const fam = familyOf(splits.T1, i), o = { harvest, W, sppIn, sppRef, ref2: true }, s = cachedSeq(cache, fam, sd, net, o), motion = (lights ? lightMotion : sceneMotion)(makeScene(fam, sd));
        const e = cached(cache, movingKey(fam, sd, o) + (lights ? "-lights" : ""), () => temporalExample(fam, sd, net, { ...o, motion, refs: { ref: s.ref, ref2: s.ref2 } })), y = temporalChain(U, e);
        T.U.push(gradeDisplay(y, e)); T.bt.push(gradeDisplay(e.bt, e)); T.b1.push(gradeDisplay(e.b1, e)); T.noisy.push(gradeDisplay(e.noisy, e));
        T.c2.push(gradeDisplay(temporalChain(Uc2, e), e)); T.floor.push(relMSE(toD(e.ref2), toD(e.ref))); correction.push(temporalCorrection(U, e));
        still.U.push(gradeDisplay(temporalChain(U, s), s)); still.bt.push(gradeDisplay(s.bt, s));
        hist.moving.push(meanHistory(e)); hist.still.push(meanHistory(s));
        const inv = Uint8Array.from(e.mover, (m) => 1 - m);
        mover.U.push(maskedDisplay(y, e.ref, e.mover)); mover.bt.push(maskedDisplay(e.bt, e.ref, e.mover)); mover.share.push(e.mover.reduce((q, m) => q + m, 0) / e.mover.length);
        rest.U.push(maskedDisplay(y, e.ref, inv)); rest.bt.push(maskedDisplay(e.bt, e.ref, inv));
        if (U0) { const y0 = temporalChain(U0, e); T.U0.push(gradeDisplay(y0, e)); still.U0.push(gradeDisplay(temporalChain(U0, s), s));
                  mover.U0.push(maskedDisplay(y0, e.ref, e.mover)); rest.U0.push(maskedDisplay(y0, e.ref, inv)); }
        speeds.push(motion.map((m) => Math.hypot(m.v[0], m.v[2])));
        if (i === 0) determinism = temporalChain(U, e).every((v, j) => Object.is(v, y[j]));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const c2meanD = mean(effects(T.bt, T.c2)), gain = (u, b) => { const k = u.map((v, i) => (v === null || b[i] === null ? null : i)).filter((i) => i !== null); return k.length ? 1 - mean(k.map((i) => u[i])) / mean(k.map((i) => b[i])) : null; };
    // round 83: with `lights`, H2 is Bt against B1 (does the history still pay when the light moves?) rather than U_TH against B1
    const sets = U0 ? { H1: { noisy: T.noisy, filter: T.U0, net: [T.U], floor: T.floor }, H2: { noisy: T.noisy, filter: T.bt, net: [T.U], floor: T.floor } }
               : lights ? { H1: { noisy: T.noisy, filter: T.bt, net: [T.U], floor: T.floor }, H2: { noisy: T.noisy, filter: T.b1, net: [T.bt], floor: T.floor } }
                    : { H1: { noisy: T.noisy, filter: T.bt, net: [T.U], floor: T.floor }, H2: { noisy: T.noisy, filter: T.b1, net: [T.U], floor: T.floor } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    const gm = gain(T.U, T.bt), gs = gain(still.U, still.bt);
    const vsU0 = U0 ? { moving: gain(T.U, T.U0), still: gain(still.U, still.U0), mover: gain(mover.U, mover.U0), rest: gain(rest.U, rest.U0),
                        u0OverBt: { moving: gain(T.U0, T.bt), still: gain(still.U0, still.bt), mover: gain(mover.U0, mover.bt) } } : null;
    return { verdict: V, tables: T, still, determinism, ms: Date.now() - t0,
             secondary: { c2: effects(T.bt, T.c2), correction, gainOverBt: gm, stillGainOverBt: gs, drop: gs - gm,
                          dropByScene: T.U.map((u, i) => (1 - still.U[i] / still.bt[i]) - (1 - u / T.bt[i])),
                          history: hist, mover: { ...mover, gain: gain(mover.U, mover.bt) }, rest: { ...rest, gain: gain(rest.U, rest.bt) }, speeds, ...(vsU0 ? { vsU0 } : {}),
                          ...(lights ? { lights: true, btOverB1: { moving: gain(T.bt, T.b1), still: gain(still.bt, T.b1) } } : {}) } };
}

/**
 * Round 101 (section 224): each pair's new net against the net it replaced on every test scene, still, with its objects moving and with its lights
 * moving. `nets` holds the four networks by name, `c2` each new net's shuffled-target network by the new net's name. The four hypotheses
 * (MOTION_HYPOTHESES) go through verdict() together, the replaced net's chain the reference; `holds` adds section 159's 1 %. C2 is asked of both
 * shuffled networks under both motions and the worst is reported. The three sequences of a scene must share the measured frame and the references bit
 * for bit, or this throws. Then section 224's harm rule and outcome for each new net; everything else is descriptive.
 */
export function runMotionTest({ splits = SPLITS_UPSCALE_MOTION_101, net, nets = {}, c2 = {}, pairs = MOTION_PAIRS, round = 101, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 44, minGain = 0.01, cache = null, log = () => {} } = {}) {
    const names = pairs.flatMap((p) => [p.ref, p.name]), missing = [...names.filter((k) => !nets[k]), ...pairs.filter((p) => !c2[p.name]).map((p) => `C2's ${p.name}`)];
    if (!net || missing.length) throw new Error(`learnedUpscaleTemporalStudy: round ${round}'s test needs the shipped denoiser, ${names.join(", ")} and each new net's C2 -- missing ${[...(net ? [] : ["the shipped denoiser"]), ...missing].join(", ")}`);
    const t0 = Date.now(), MOTIONS = { objects: { of: sceneMotion, key: "" }, lights: { of: lightMotion, key: "-lights" } }, arms = ["still", "objects", "lights"], every = splits.T1.seeds.map((_, i) => i);
    const lists = (ks) => Object.fromEntries(ks.map((k) => [k, []])), T = { noisy: [], b1: [], floor: [], ...Object.fromEntries(arms.map((a) => [a, lists(["bt", ...names])])) };
    const c2T = { objects: lists(pairs.map((p) => p.name)), lights: lists(pairs.map((p) => p.name)) }, correction = Object.fromEntries(arms.map((a) => [a, lists(names)])), history = lists(arms), speeds = { objects: [], lights: [] };
    const mover = { share: [], ...lists(["bt", ...names]) }, rest = lists(["bt", ...names]), same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        const fam = familyOf(splits.T1, i), o = { harvest, W, sppIn, sppRef, ref2: true }, s = cachedSeq(cache, fam, sd, net, o), S = makeScene(fam, sd), ex = { still: s };
        for (const [a, m] of Object.entries(MOTIONS)) {
            const motion = m.of(S);
            ex[a] = cached(cache, movingKey(fam, sd, o) + m.key, () => temporalExample(fam, sd, net, { ...o, motion, refs: { ref: s.ref, ref2: s.ref2 } })); speeds[a].push(motion.map((q) => Math.hypot(q.v[0], q.v[2])));
            for (const k of ["noisy", "b1", "ref", "ref2", "cov", "E"]) if (!same(ex[a][k], s[k])) throw new Error(`learnedUpscaleTemporalStudy: scene ${fam} ${sd} with its ${a} moving does not share the still twin's ${k} (section 224)`);
        }
        T.noisy.push(gradeDisplay(s.noisy, s)); T.b1.push(gradeDisplay(s.b1, s)); T.floor.push(relMSE(toD(s.ref2), toD(s.ref)));
        const inv = Uint8Array.from(ex.objects.mover, (m) => 1 - m), part = (k, y) => { mover[k].push(maskedDisplay(y, s.ref, ex.objects.mover)); rest[k].push(maskedDisplay(y, s.ref, inv)); };
        mover.share.push(mean(ex.objects.mover));
        for (const a of arms) {
            const e = ex[a]; T[a].bt.push(gradeDisplay(e.bt, e)); history[a].push(meanHistory(e)); if (a === "objects") part("bt", e.bt);
            for (const k of names) { const y = temporalChain(nets[k], e); T[a][k].push(gradeDisplay(y, e)); correction[a][k].push(temporalCorrection(nets[k], e)); if (a === "objects") part(k, y);
                if (i === 0 && a !== "still" && pairs.some((p) => p.name === k)) determinism = determinism && same(temporalChain(nets[k], e), y); }
            if (a !== "still") for (const p of pairs) c2T[a][p.name].push(gradeDisplay(temporalChain(c2[p.name], e), e));
        }
        log(`scene ${i + 1} of ${splits.T1.seeds.length}, still and both motions, at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const refOf = (k) => pairs.find((p) => p.name === k).ref, hyps = MOTION_HYPOTHESES.filter((h) => pairs.some((p) => p.name === h.net));
    const c2D = Object.fromEntries(Object.keys(c2T).map((a) => [a, Object.fromEntries(pairs.map((p) => [p.name, mean(effects(T[a].bt, c2T[a][p.name]))]))])), worst = Math.max(...Object.values(c2D).flatMap((x) => Object.values(x)));
    const V = verdict({ sets: Object.fromEntries(hyps.map((h) => [h.id, { noisy: T.noisy, filter: T[h.motion][refOf(h.net)], net: [T[h.motion][h.net]], floor: T.floor }])), shuffled: null, c2Prior: { round, meanD: worst, ok: worst <= 0 },
                        determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    // one comparison, `a` against the reference `ref`, over the scenes `k` where both were graded (a scene may show no mover pixel): d positive where a is lower
    const cmp = (ref, a, k = every) => { const q = k.filter((i) => ref[i] !== null && a[i] !== null); if (!q.length) return null; const r = q.map((i) => ref[i]), x = q.map((i) => a[i]), d = effects(r, x);
        return { meanD: mean(d), lower: x.filter((v, i) => v < r[i]).length, n: q.length, pLower: signFlipUpper(d), pRefLower: signFlipUpper(d.map((v) => -v)), ratio: 1 - mean(x) / mean(r) }; };
    const fams = every.map((i) => familyOf(splits.T1, i)), famList = [...new Set(fams)], idx = (f) => every.filter((i) => fams[i] === f), per = (f) => Object.fromEntries(arms.map((a) => [a, f(a)]));
    const byNet = Object.fromEntries(pairs.map((p) => {
        const holds = Object.fromEntries(hyps.filter((h) => h.net === p.name).map((h) => [h.id, V.hypotheses[h.id].status === "supported" && V.hypotheses[h.id].meanD >= minGain]));
        const cells = harmCells(Object.keys(MOTIONS).flatMap((a) => famList.map((f) => { const o = cmp(T[a][p.ref], T[a][p.name], idx(f)); return { motion: a, family: f, ...o }; })));
        const d = per((a) => effects(T[a][p.ref], T[a][p.name])), change = Object.fromEntries(Object.keys(MOTIONS).map((a) => { const x = d[a].map((v, i) => v - d.still[i]); return [a, { mean: mean(x), pUp: signFlipUpper(x), pDown: signFlipUpper(x.map((v) => -v)) }]; }));
        return [p.name, { ref: p.ref, holds, cells, outcome: V.run === "reported" ? motionOutcome(cells, Object.values(holds)) : null, overRef: per((a) => cmp(T[a][p.ref], T[a][p.name])),
                          stillByFamily: Object.fromEntries(famList.map((f) => [f, cmp(T.still[p.ref], T.still[p.name], idx(f))])), change, mover: cmp(mover[p.ref], mover[p.name]), rest: cmp(rest[p.ref], rest[p.name]) }]; }));
    const overBt = per((a) => Object.fromEntries(names.map((k) => [k, { all: cmp(T[a].bt, T[a][k]), ...Object.fromEntries(famList.map((f) => [f, cmp(T[a].bt, T[a][k], idx(f))])) }])));
    return { verdict: V, tables: T, determinism, secondary: { families: fams, pairs: pairs.map((p) => ({ ...p })), byNet, overBt, btOverB1: per((a) => cmp(T.b1, T[a].bt)), c2: c2T, c2MeanD: c2D, history, correction, speeds, mover, rest }, ms: Date.now() - t0 };
}

/**
 * Round 102 (section 226): each test scene with its objects moving and with its lights moving, its frames accumulated as Bt, Bt_S and Bt_SV, and every net on
 * each. An arm is a history ("bt", "s", "sv") or a net on one ("U_TN@sv"). RELIGHT_HYPOTHESES go through verdict() together on the objects' arms; `holds` adds
 * the 1 %. C2 is each net's shuffled-target network on Bt_SV, objects moving, against Bt_SV, the better one reported. Each net's four cells (motion x family)
 * are its chain on Bt_SV against its chain on Bt, under section 224's harm rule. The two motions must share the measured frame bit for bit, or this throws.
 */
export function runRelightTest({ splits = SPLITS_UPSCALE_RELIGHT_102, net, nets = {}, c2 = {}, round = 102, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 44, minGain = 0.01, cache = null, log = () => {} } = {}) {
    const names = RELIGHT_NETS.map((n) => n.name), missing = [...(net ? [] : ["the shipped denoiser"]), ...names.filter((k) => !nets[k]), ...names.filter((k) => !c2[k]).map((k) => `C2's ${k}`)];
    if (missing.length) throw new Error(`learnedUpscaleTemporalStudy: round ${round}'s test is missing ${missing.join(", ")}`);
    const t0 = Date.now(), MOTIONS = { objects: sceneMotion, lights: lightMotion }, motions = Object.keys(MOTIONS), HIST = ["bt", "s", "sv"], armNames = [...HIST, ...names.flatMap((k) => HIST.map((h) => `${k}@${h}`))];
    const lists = (ks) => Object.fromEntries(ks.map((k) => [k, []])), T = { noisy: [], b1: [], floor: [], objects: lists(armNames), lights: lists(armNames) }, c2T = lists(names);
    const mover = { share: [], ...lists(["b1", ...armNames]) }, rest = lists(["b1", ...armNames]), history = { objects: lists(HIST), lights: lists(HIST) }, relitShare = { objects: lists(["s", "sv"]), lights: lists(["s", "sv"]) }, speeds = lists(motions);
    const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i])), every = splits.T1.seeds.map((_, i) => i);
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        const fam = familyOf(splits.T1, i), o = { harvest, W, sppIn, sppRef, ref2: true, relight: true }, S = makeScene(fam, sd); let first = null;
        for (const m of motions) {
            const motion = MOTIONS[m](S), e = cached(cache, movingKey(fam, sd, o) + (m === "lights" ? "-lights" : "") + "-relight", () => temporalExample(fam, sd, net, { ...o, motion, ...(first ? { refs: { ref: first.ref, ref2: first.ref2 } } : {}) }));
            speeds[m].push(motion.map((q) => Math.hypot(q.v[0], q.v[2])));
            if (first) { for (const k of ["noisy", "b1", "ref", "ref2", "cov", "E"]) if (!same(e[k], first[k])) throw new Error(`learnedUpscaleTemporalStudy: scene ${fam} ${sd}'s two motions do not share the measured frame's ${k} (section 226)`); }
            else { first = e; T.noisy.push(gradeDisplay(e.noisy, e)); T.b1.push(gradeDisplay(e.b1, e)); T.floor.push(relMSE(toD(e.ref2), toD(e.ref))); }
            const inv = Uint8Array.from(e.mover, (v) => 1 - v), put = (k, y) => { T[m][k].push(gradeDisplay(y, e)); part(k, y); }, part = (k, y) => { if (m === "objects") { mover[k].push(maskedDisplay(y, e.ref, e.mover)); rest[k].push(maskedDisplay(y, e.ref, inv)); } };
            if (m === "objects") { mover.share.push(mean(e.mover)); part("b1", e.b1); }
            for (const h of HIST) {
                const eh = h === "bt" ? e : { ...e, x: e.rl[h].x, bt: e.rl[h].bt }; put(h, eh.bt); history[m][h].push(meanHistory(eh)); if (h !== "bt") relitShare[m][h].push(e.rl[h].share);
                for (const k of names) { const y = temporalChain(nets[k], eh); put(`${k}@${h}`, y); if (i === 0 && h === "sv") determinism = determinism && same(temporalChain(nets[k], eh), y); if (m === "objects" && h === "sv") c2T[k].push(gradeDisplay(temporalChain(c2[k], eh), e)); }
            }
        }
        log(`scene ${i + 1} of ${splits.T1.seeds.length}, both motions, at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const O = T.objects, c2MeanD = Object.fromEntries(names.map((k) => [k, mean(effects(O.sv, c2T[k]))])), worst = Math.max(...Object.values(c2MeanD));
    const V = verdict({ sets: Object.fromEntries(RELIGHT_HYPOTHESES.map((h) => [h.id, { noisy: T.noisy, filter: O[h.ref], net: [O[h.arm]], floor: T.floor }])), shuffled: null, c2Prior: { round, meanD: worst, ok: worst <= 0 },
                        determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    const cmp = (ref, a, k = every) => { const q = k.filter((i) => ref[i] !== null && a[i] !== null); if (!q.length) return null; const r = q.map((i) => ref[i]), x = q.map((i) => a[i]), d = effects(r, x);
        return { meanD: mean(d), lower: x.filter((v, i) => v < r[i]).length, n: q.length, pLower: signFlipUpper(d), pRefLower: signFlipUpper(d.map((v) => -v)), ratio: 1 - mean(x) / mean(r) }; };
    const fams = every.map((i) => familyOf(splits.T1, i)), famList = [...new Set(fams)], idx = (f) => every.filter((i) => fams[i] === f), split = (ref, a) => ({ all: cmp(ref, a), ...Object.fromEntries(famList.map((f) => [f, cmp(ref, a, idx(f))])) });
    const holds = Object.fromEntries(RELIGHT_HYPOTHESES.map((h) => [h.id, V.hypotheses[h.id].status === "supported" && V.hypotheses[h.id].meanD >= minGain]));
    const over = Object.fromEntries(motions.map((m) => [m, { s: split(T[m].bt, T[m].s), sv: split(T[m].bt, T[m].sv), svOverS: split(T[m].s, T[m].sv), b1: Object.fromEntries(HIST.map((h) => [h, cmp(T.b1, T[m][h])])),
        ...Object.fromEntries(names.map((k) => [k, { s: split(T[m][`${k}@bt`], T[m][`${k}@s`]), sv: split(T[m][`${k}@bt`], T[m][`${k}@sv`]) }])) }]));
    const byNet = Object.fromEntries(names.map((k) => { const cells = harmCells(motions.flatMap((m) => famList.map((f) => ({ motion: m, family: f, ...over[m][k].sv[f] })))), h = RELIGHT_HYPOTHESES.find((x) => x.arm === `${k}@sv`);
        return [k, { holds: { [h.id]: holds[h.id] }, cells, outcome: V.run === "reported" ? motionOutcome(cells, [holds[h.id]]) : null }]; }));
    const parts = Object.fromEntries(["s", "sv"].flatMap((h) => [[h, "bt"], ...names.map((k) => [`${k}@${h}`, `${k}@bt`])]).map(([a, r]) => [a, { mover: cmp(mover[r], mover[a]), rest: cmp(rest[r], rest[a]) }]));
    return { verdict: V, tables: T, determinism, secondary: { families: fams, holds, byNet, over, parts, c2: c2T, c2MeanD, history, relitShare, speeds, mover, rest }, ms: Date.now() - t0 };
}

/** One scene of round 104, graded: the whole frame, the metal's pixels and the rest, by every arm. The metal's roughness is the mean over its pixels of their sphere's. */
export function gradeMetal(fam, seed, { net, nets, c2, harvest = false, W = 256, sppIn = 4, sppRef = 2048 }) {
    const S = makeScene(fam, seed), e = temporalExample(fam, seed, net, { harvest, W, sppIn, sppRef, ref2: true, relight: true, metal: true, motion: sceneMotion(S) }), names = RELIGHT_NETS.map((n) => n.name), obj = firstHits(S, S.eye, W, W).obj;
    const metal = Uint8Array.from(obj, (o) => (o >= 0 && S.scene[o].F0 ? 1 : 0)), inv = metal.map((v) => 1 - v), r = { all: {}, metal: {}, rest: {}, c2: {}, share: mean([...metal]), rough: null, same: true, floor: relMSE(toD(e.ref2), toD(e.ref)) };
    if (r.share) { let s = 0; obj.forEach((o, p) => { if (metal[p]) s += S.scene[o].roughness; }); r.rough = s / (r.share * obj.length); }
    const put = (k, y) => { r.all[k] = gradeDisplay(y, e); r.metal[k] = maskedDisplay(y, e.ref, metal); r.rest[k] = maskedDisplay(y, e.ref, inv); };
    put("noisy", e.noisy); put("b1", e.b1);
    for (const h of METAL_HIST) { const eh = h === "bt" ? e : { ...e, x: e.rl[h].x, bt: e.rl[h].bt }; put(h, eh.bt);
        for (const k of names) { const y = temporalChain(nets[k], eh); put(`${k}@${h}`, y); if (h === "sv") { r.c2[k] = gradeDisplay(temporalChain(c2[k], eh), e); const z = temporalChain(nets[k], eh); if (!z.every((v, i) => Object.is(v, y[i]))) r.same = false; } } }
    return r;
}
export const METAL_HIST = Object.freeze(["bt", "s", "sm", "sv"]);
/**
 * Round 104 (section 231): each scene graded by gradeMetal() and kept as one record of the cache, so that several processes can share the scenes -- with `part` [i, n] every n-th from the
 * i-th is graded and nothing is concluded (null). METAL_HYPOTHESES go through verdict() together; `reverse` is the same test the other way, which section 231 acts on. `lost` is graded beside
 * and enters nothing else.
 */
export function runMetalTest({ splits = SPLITS_UPSCALE_METAL_104, lost = METAL_LOST, net, nets = {}, c2 = {}, round = 104, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 44, minGain = 0.01, part = null, cache = null, log = () => {} } = {}) {
    const names = RELIGHT_NETS.map((n) => n.name), missing = [...(net ? [] : ["the shipped denoiser"]), ...names.filter((k) => !nets[k]), ...names.filter((k) => !c2[k]).map((k) => `C2's ${k}`), ...(part && !cache ? ["a cache for its part"] : [])];
    if (missing.length) throw new Error(`learnedUpscaleTemporalStudy: round ${round}'s test is missing ${missing.join(", ")}`);
    const t0 = Date.now(), seeds = splits.T1.seeds, jobs = [...seeds.map((sd, i) => [familyOf(splits.T1, i), sd]), ...lost.map((sd) => ["R", sd])];
    const graded = jobs.map(([fam, sd], i) => { if (part && i % part[1] !== part[0]) return null; const g = cached(cache, movingKey(fam, sd, { W, sppIn, sppRef, ref2: true, harvest }) + "-metal", () => gradeMetal(fam, sd, { net, nets, c2, harvest, W, sppIn, sppRef })); log(`scene ${i + 1} of ${jobs.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`); return g; });
    if (part) return null;
    const G = graded.slice(0, seeds.length), arms = Object.keys(G[0].all), table = (L, where) => Object.fromEntries(arms.map((k) => [k, L.map((g) => g[where][k])])), T = table(G, "all"), M = table(G, "metal"), R = table(G, "rest"), floor = G.map((g) => g.floor), every = seeds.map((_, i) => i);
    const c2T = Object.fromEntries(names.map((k) => [k, G.map((g) => g.c2[k])])), c2MeanD = Object.fromEntries(names.map((k) => [k, mean(effects(T.sv, c2T[k]))])), worst = Math.max(...Object.values(c2MeanD)), determinism = graded.every((g) => g.same);
    const V = verdict({ sets: Object.fromEntries(METAL_HYPOTHESES.map((h) => [h.id, { noisy: T.noisy, filter: T[h.ref], net: [T[h.arm]], floor }])), shuffled: null, c2Prior: { round, meanD: worst, ok: worst <= 0 }, determinism, seedsDistinct: new Set(seeds).size === seeds.length, test, c1Of: "candidate", c1Min });
    const cmp = (ref, a, k = every) => { const q = k.filter((i) => ref[i] !== null && a[i] !== null); if (!q.length) return null; const r = q.map((i) => ref[i]), x = q.map((i) => a[i]), d = effects(r, x);
        return { meanD: mean(d), lower: x.filter((v, i) => v < r[i]).length, n: q.length, pLower: signFlipUpper(d), pRefLower: signFlipUpper(d.map((v) => -v)), ratio: 1 - mean(x) / mean(r) }; };
    const holds = Object.fromEntries(METAL_HYPOTHESES.map((h) => [h.id, metalHolds(V.hypotheses[h.id], minGain)])), reverse = Object.fromEntries(METAL_HYPOTHESES.map((h) => { const c = cmp(T[h.arm], T[h.ref]); return [h.id, { meanD: c.meanD, p: c.pLower, ahead: metalAhead(c.meanD, c.pLower, minGain) }]; }));
    const share = G.map((g) => g.share), rough = G.map((g) => g.rough), order = every.slice().sort((a, b) => rough[a] - rough[b] || a - b), third = Math.ceil(order.length / 3), groups = [0, 1, 2].map((k) => order.slice(k * third, (k + 1) * third)).filter((g) => g.length);
    const pairs = [["sv", "sm"], ...names.map((k) => [`${k}@sv`, `${k}@sm`])], key = ([a, b]) => `${a} over ${b}`, by = (f) => Object.fromEntries(pairs.map((p) => [key(p), f(p)]));
    return { verdict: V, tables: { ...T, floor }, determinism, secondary: { holds, reverse, outcome: V.run === "reported" ? metalOutcome(holds, reverse) : null, c2: c2T, c2MeanD, share, rough, metal: M, rest: R, parts: by(([a, b]) => ({ metal: cmp(M[b], M[a]), rest: cmp(R[b], R[a]) })),
        overBt: Object.fromEntries(arms.filter((k) => k !== "noisy" && k !== "b1" && !/(^|@)bt$/.test(k)).map((k) => [k, cmp(T[k.includes("@") ? k.split("@")[0] + "@bt" : "bt"], T[k])])), byRoughness: groups.map((g) => ({ scenes: g.map((i) => seeds[i]), rough: mean(g.map((i) => rough[i])), ...by(([a, b]) => cmp(T[b], T[a], g)) })),
        lost: { seeds: [...lost], all: table(graded.slice(seeds.length), "all"), share: graded.slice(seeds.length).map((g) => g.share), rough: graded.slice(seeds.length).map((g) => g.rough) } }, ms: Date.now() - t0 };
}
/** ...and a hypothesis holds where verdict() supports it AND it gains the 1 %. */
export const metalHolds = (h, minGain = 0.01) => h.status === "supported" && h.meanD >= minGain;
/** Section 231: the metal's exception is ahead where it gains the round's 1 % AND its p is under 0.05. */
export const metalAhead = (meanD, p, minGain = 0.01) => meanD >= minGain && p < 0.05;
/** Section 231's reading: "VECTORS" where a net's hypothesis holds, "EXCEPTION" where the metal's exception is ahead on either net, "NO DIFFERENCE" otherwise. */
export const metalOutcome = (holds, reverse) => (reverse.H104b.ahead || reverse.H104c.ahead ? "EXCEPTION" : holds.H104b || holds.H104c ? "VECTORS" : "NO DIFFERENCE");

/** Round 79: a vectors sequence's cache key -- the still one's, marked moving with vectors (it holds both accumulations). */
export const vectorsKey = (family, seed, o) => temporalKey(family, seed, o) + "-moving-vectors";

/**
 * Round 79 (section 180): the 24 moving test scenes, each rendered once and accumulated twice -- Bt as rounds 77-78 had it, and Bt_MV with the
 * movers' exact velocities. H79a is Bt_MV against Bt, H79b round 72's U_TH on Bt_MV against Bt_MV; U_TH on Bt, the mover pixels and the
 * history lengths are descriptive. C2 is round 72's on Bt_MV.
 */
export function runVectorTest({ splits = SPLITS_UPSCALE_VECTORS, net, U, Uc2, round = 79, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 22, cache = null, log = () => {} } = {}) {
    if (!net || !U || !Uc2) throw new Error("learnedUpscaleTemporalStudy: the vectors test needs the shipped denoiser, round 72's U_TH and its C2");
    const t0 = Date.now(), T = { btMV: [], bt: [], uMV: [], u: [], b1: [], noisy: [], c2: [], floor: [] }, correction = [];
    const hist = { mv: [], bt: [] }, mover = { btMV: [], bt: [], uMV: [], u: [], share: [] }, speeds = [];
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        const fam = familyOf(splits.T1, i), motion = sceneMotion(makeScene(fam, sd)), o = { harvest, W, sppIn, sppRef, ref2: true };
        const e = cached(cache, vectorsKey(fam, sd, o), () => temporalExample(fam, sd, net, { ...o, motion, vectors: true })), em = { ...e, x: e.mv.x, bt: e.mv.bt };
        const yMV = temporalChain(U, em), y = temporalChain(U, e);
        T.btMV.push(gradeDisplay(em.bt, e)); T.bt.push(gradeDisplay(e.bt, e)); T.uMV.push(gradeDisplay(yMV, e)); T.u.push(gradeDisplay(y, e));
        T.b1.push(gradeDisplay(e.b1, e)); T.noisy.push(gradeDisplay(e.noisy, e)); T.c2.push(gradeDisplay(temporalChain(Uc2, em), e)); T.floor.push(relMSE(toD(e.ref2), toD(e.ref)));
        correction.push(temporalCorrection(U, em)); hist.mv.push(meanHistory(em)); hist.bt.push(meanHistory(e));
        mover.btMV.push(maskedDisplay(em.bt, e.ref, e.mover)); mover.bt.push(maskedDisplay(e.bt, e.ref, e.mover));
        mover.uMV.push(maskedDisplay(yMV, e.ref, e.mover)); mover.u.push(maskedDisplay(y, e.ref, e.mover)); mover.share.push(e.mover.reduce((q, m) => q + m, 0) / e.mover.length);
        speeds.push(motion.map((m) => Math.hypot(m.v[0], m.v[2])));
        if (i === 0) determinism = temporalChain(U, em).every((v, j) => Object.is(v, yMV[j]));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const c2meanD = mean(effects(T.btMV, T.c2)), gain = (u, b) => { const k = u.map((v, i) => (v === null || b[i] === null ? null : i)).filter((i) => i !== null); return k.length ? 1 - mean(k.map((i) => u[i])) / mean(k.map((i) => b[i])) : null; };
    const sets = { H1: { noisy: T.noisy, filter: T.bt, net: [T.btMV], floor: T.floor }, H2: { noisy: T.noisy, filter: T.btMV, net: [T.uMV], floor: T.floor } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    return { verdict: V, tables: T, determinism, ms: Date.now() - t0,
             secondary: { c2: effects(T.btMV, T.c2), correction, gains: { btMVoverBt: gain(T.btMV, T.bt), uMVoverBtMV: gain(T.uMV, T.btMV), uMVoverU: gain(T.uMV, T.u), uOverBt: gain(T.u, T.bt) },
                          history: hist, mover: { ...mover, gains: { btMVoverBt: gain(mover.btMV, mover.bt), uMVoverBtMV: gain(mover.uMV, mover.btMV), uMVoverU: gain(mover.uMV, mover.u) } }, speeds } };
}

/** Round 80: a check sequence's cache key -- the still one's, marked moving with vectors and the mover clip's gamma. */
export const checkKey = (family, seed, o, gamma) => temporalKey(family, seed, o) + `-moving-vectors-clip${gamma}`;

/**
 * Round 80 (section 182): the 24 moving test scenes, each rendered once and accumulated three ways -- Bt, Bt_MV (the vectors) and Bt_MVC (the
 * vectors with the movers' history clipped to mean +- gamma sigma). H80a is Bt_MVC against Bt, H80b Bt_MVC against Bt_MV; round 72's U_TH on
 * each, the mover pixels and the history lengths are descriptive. C2 is round 72's on Bt_MVC.
 */
export function runCheckTest({ splits = SPLITS_UPSCALE_CHECK, net, U, Uc2, gamma = MOVER_GAMMA, round = 80, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 22, cache = null, log = () => {} } = {}) {
    if (!net || !U || !Uc2) throw new Error("learnedUpscaleTemporalStudy: the check test needs the shipped denoiser, round 72's U_TH and its C2");
    const t0 = Date.now(), T = { btMVC: [], btMV: [], bt: [], uMVC: [], uMV: [], u: [], b1: [], noisy: [], c2: [], floor: [] }, correction = [];
    const hist = { mvc: [], mv: [], bt: [] }, mover = { btMVC: [], btMV: [], bt: [], uMVC: [], u: [], share: [] };
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        const fam = familyOf(splits.T1, i), motion = sceneMotion(makeScene(fam, sd)), o = { harvest, W, sppIn, sppRef, ref2: true };
        const e = cached(cache, checkKey(fam, sd, o, gamma), () => temporalExample(fam, sd, net, { ...o, motion, vectors: true, moverGamma: gamma }));
        const em = { ...e, x: e.mv.x, bt: e.mv.bt }, ec = { ...e, x: e.mvc.x, bt: e.mvc.bt }, yC = temporalChain(U, ec), yM = temporalChain(U, em), y = temporalChain(U, e);
        T.btMVC.push(gradeDisplay(ec.bt, e)); T.btMV.push(gradeDisplay(em.bt, e)); T.bt.push(gradeDisplay(e.bt, e));
        T.uMVC.push(gradeDisplay(yC, e)); T.uMV.push(gradeDisplay(yM, e)); T.u.push(gradeDisplay(y, e));
        T.b1.push(gradeDisplay(e.b1, e)); T.noisy.push(gradeDisplay(e.noisy, e)); T.c2.push(gradeDisplay(temporalChain(Uc2, ec), e)); T.floor.push(relMSE(toD(e.ref2), toD(e.ref)));
        correction.push(temporalCorrection(U, ec)); hist.mvc.push(meanHistory(ec)); hist.mv.push(meanHistory(em)); hist.bt.push(meanHistory(e));
        mover.btMVC.push(maskedDisplay(ec.bt, e.ref, e.mover)); mover.btMV.push(maskedDisplay(em.bt, e.ref, e.mover)); mover.bt.push(maskedDisplay(e.bt, e.ref, e.mover));
        mover.uMVC.push(maskedDisplay(yC, e.ref, e.mover)); mover.u.push(maskedDisplay(y, e.ref, e.mover)); mover.share.push(e.mover.reduce((q, m) => q + m, 0) / e.mover.length);
        if (i === 0) determinism = temporalChain(U, ec).every((v, j) => Object.is(v, yC[j]));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const c2meanD = mean(effects(T.btMVC, T.c2)), gain = (u, b) => { const k = u.map((v, i) => (v === null || b[i] === null ? null : i)).filter((i) => i !== null); return k.length ? 1 - mean(k.map((i) => u[i])) / mean(k.map((i) => b[i])) : null; };
    const sets = { H1: { noisy: T.noisy, filter: T.bt, net: [T.btMVC], floor: T.floor }, H2: { noisy: T.noisy, filter: T.btMV, net: [T.btMVC], floor: T.floor } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    return { verdict: V, tables: T, determinism, gamma, ms: Date.now() - t0,
             secondary: { c2: effects(T.btMVC, T.c2), correction, history: hist,
                          gains: { btMVCoverBt: gain(T.btMVC, T.bt), btMVCoverBtMV: gain(T.btMVC, T.btMV), btMVoverBt: gain(T.btMV, T.bt), uMVCoverBtMVC: gain(T.uMVC, T.btMVC), uMVCoverU: gain(T.uMVC, T.u) },
                          mover: { ...mover, gains: { btMVCoverBt: gain(mover.btMVC, mover.bt), btMVoverBt: gain(mover.btMV, mover.bt), uMVCoverU: gain(mover.uMVC, mover.u) } } } };
}

/** Round 81: a speed-sweep sequence's cache key -- the still one's, marked with its speed scale (k = 0 is the still sequence's own key). */
export const speedKey = (family, seed, o, k) => (k === 0 ? temporalKey(family, seed, o) : temporalKey(family, seed, o) + `-moving-speed${k}`);
/** Where a gain curve (one value a level) crosses zero, linear between the two levels that bracket it; null if it never does. */
export function crossover(levels, gains) {
    for (let i = 1; i < levels.length; i++) { const a = gains[i - 1], b = gains[i];
        if (a === 0) return levels[i - 1];
        if ((a > 0) !== (b > 0) || b === 0) return levels[i - 1] + (levels[i] - levels[i - 1]) * a / (a - b); }
    return null;
}

/**
 * Round 81 (section 184): the 24 test scenes, each at every level of `levels` -- section 176's motion times k, the still sequence at k = 0, all
 * sharing its references. H81a: at the top level B1 beats Bt; H81b: at k = 0 Bt beats B1. Bt's and U_TH's gains over B1 at each level, their
 * crossovers and Bt's history lengths are descriptive. C2 is round 72's on the k = 1 history.
 */
export function runSpeedTest({ splits = SPLITS_UPSCALE_SPEED, net, U, Uc2, levels = SPEED_LEVELS, round = 81, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 22, cache = null, log = () => {} } = {}) {
    if (!net || !U || !Uc2) throw new Error("learnedUpscaleTemporalStudy: the speed test needs the shipped denoiser, round 72's U_TH and its C2");
    if (levels[0] !== 0 || !levels.includes(1)) throw new Error("learnedUpscaleTemporalStudy: the sweep starts still (k = 0) and holds section 176's own speed (k = 1)");
    const t0 = Date.now(), L = levels.length, T = { bt: levels.map(() => []), u: levels.map(() => []), hist: levels.map(() => []), b1: [], noisy: [], c2: [], floor: [] }, correction = [];
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        const fam = familyOf(splits.T1, i), motion = sceneMotion(makeScene(fam, sd)), o = { harvest, W, sppIn, sppRef, ref2: true };
        const still = cachedSeq(cache, fam, sd, net, o);
        levels.forEach((k, j) => {
            const e = k === 0 ? still : cached(cache, speedKey(fam, sd, o, k), () => temporalExample(fam, sd, net, { ...o, motion: scaleMotion(motion, k), refs: { ref: still.ref, ref2: still.ref2 } }));
            const y = temporalChain(U, e); T.bt[j].push(gradeDisplay(e.bt, e)); T.u[j].push(gradeDisplay(y, e)); T.hist[j].push(meanHistory(e));
            if (k === 1) { T.c2.push(gradeDisplay(temporalChain(Uc2, e), e)); correction.push(temporalCorrection(U, e)); if (i === 0) determinism = temporalChain(U, e).every((v, q) => Object.is(v, y[q])); }
        });
        T.b1.push(gradeDisplay(still.b1, still)); T.noisy.push(gradeDisplay(still.noisy, still)); T.floor.push(relMSE(toD(still.ref2), toD(still.ref)));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const one = levels.indexOf(1), top = L - 1, c2meanD = mean(effects(T.bt[one], T.c2)), gain = (u, b) => 1 - mean(u) / mean(b);
    const sets = { H1: { noisy: T.noisy, filter: T.bt[top], net: [T.b1], floor: T.floor }, H2: { noisy: T.noisy, filter: T.b1, net: [T.bt[0]], floor: T.floor } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    const btOverB1 = T.bt.map((b) => gain(b, T.b1)), uOverB1 = T.u.map((u) => gain(u, T.b1));
    const fam = (a, f) => (f === "R" ? a.slice(0, 12) : a.slice(12));
    return { verdict: V, tables: T, levels: levels.slice(), determinism, ms: Date.now() - t0,
             secondary: { c2: effects(T.bt[one], T.c2), correction, btOverB1, uOverB1, crossBt: crossover(levels, btOverB1), crossU: crossover(levels, uOverB1),
                          byFamily: Object.fromEntries(["R", "C"].map((f) => [f, { btOverB1: T.bt.map((b) => gain(fam(b, f), fam(T.b1, f))), uOverB1: T.u.map((u) => gain(fam(u, f), fam(T.b1, f))) }])),
                          history: T.hist.map((h) => mean(h)) } };
}

/** Round 82: a sampling sequence's cache key -- the still one's, marked moving with the arm. */
export const samplingKey = (family, seed, o, arm) => temporalKey(family, seed, o) + `-moving-sampling-${arm}`;

/**
 * Round 82 (section 186): the 24 moving test scenes (section 176's motion), each traced once as one-sample passes and built two ways -- the
 * uniform arm and the adaptive one (render/adaptiveSampling.mjs) -- sharing the references. H82a is the adaptive Bt against the uniform Bt,
 * H82b round 72's U_TH on each; B1, the mover pixels, the measured frame's rejected pixels and the samples spent there are descriptive.
 * C2 is round 72's on the adaptive history.
 */
export function runSamplingTest({ splits = SPLITS_UPSCALE_SAMPLING, net, U, Uc2, round = 82, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 22, cache = null, log = () => {} } = {}) {
    if (!net || !U || !Uc2) throw new Error("learnedUpscaleTemporalStudy: the sampling test needs the shipped denoiser, round 72's U_TH and its C2");
    const t0 = Date.now(), T = { btA: [], btU: [], uA: [], uU: [], b1A: [], b1U: [], noisy: [], c2: [], floor: [] }, correction = [];
    const mover = { btA: [], btU: [], uA: [], uU: [] }, rej = { btA: [], btU: [], share: [], sppA: [] };
    let determinism = true;
    splits.T1.seeds.forEach((sd, i) => {
        const fam = familyOf(splits.T1, i), S = makeScene(fam, sd), motion = sceneMotion(S), o = { harvest, W, sppIn, sppRef, ref2: true };
        const pair = cached(cache, samplingKey(fam, sd, o, "pair"), () => { const sf = samplingFrames(S, net, { W, motion }), eu = temporalExample(fam, sd, net, { ...o, motion, frames: sf.uniform });
            return { eu, ea: temporalExample(fam, sd, net, { ...o, motion, frames: sf.adaptive, refs: { ref: eu.ref, ref2: eu.ref2 } }), rmask: rejectedMask(sf.hits), spp: sf.spp[FRAMES - 1] }; });
        const { eu, ea, rmask } = pair, yA = temporalChain(U, ea), yU = temporalChain(U, eu);
        T.btA.push(gradeDisplay(ea.bt, ea)); T.btU.push(gradeDisplay(eu.bt, eu)); T.uA.push(gradeDisplay(yA, ea)); T.uU.push(gradeDisplay(yU, eu));
        T.b1A.push(gradeDisplay(ea.b1, ea)); T.b1U.push(gradeDisplay(eu.b1, eu)); T.noisy.push(gradeDisplay(eu.noisy, eu)); T.c2.push(gradeDisplay(temporalChain(Uc2, ea), ea));
        T.floor.push(relMSE(toD(eu.ref2), toD(eu.ref))); correction.push(temporalCorrection(U, ea));
        mover.btA.push(maskedDisplay(ea.bt, ea.ref, ea.mover)); mover.btU.push(maskedDisplay(eu.bt, eu.ref, eu.mover)); mover.uA.push(maskedDisplay(yA, ea.ref, ea.mover)); mover.uU.push(maskedDisplay(yU, eu.ref, eu.mover));
        rej.btA.push(maskedDisplay(ea.bt, ea.ref, rmask)); rej.btU.push(maskedDisplay(eu.bt, eu.ref, rmask)); rej.share.push(rmask.reduce((q, m) => q + m, 0) / rmask.length);
        { const w = W / 2; let s = 0, k = 0; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (rmask[(2 * y) * W + 2 * x]) { s += pair.spp[y * w + x]; k++; } rej.sppA.push(k ? s / k : null); }
        if (i === 0) determinism = temporalChain(U, ea).every((v, j) => Object.is(v, yA[j]));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const c2meanD = mean(effects(T.btA, T.c2)), gain = (u, b) => { const k = u.map((v, i) => (v === null || b[i] === null ? null : i)).filter((i) => i !== null); return k.length ? 1 - mean(k.map((i) => u[i])) / mean(k.map((i) => b[i])) : null; };
    const sets = { H1: { noisy: T.noisy, filter: T.btU, net: [T.btA], floor: T.floor }, H2: { noisy: T.noisy, filter: T.uU, net: [T.uA], floor: T.floor } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    return { verdict: V, tables: T, determinism, sampling: SAMPLING, ms: Date.now() - t0,
             secondary: { c2: effects(T.btA, T.c2), correction, gains: { bt: gain(T.btA, T.btU), u: gain(T.uA, T.uU), b1: gain(T.b1A, T.b1U) },
                          mover: { ...mover, gains: { bt: gain(mover.btA, mover.btU), u: gain(mover.uA, mover.uU) } }, rejected: { ...rej, gain: gain(rej.btA, rej.btU) } } };
}
