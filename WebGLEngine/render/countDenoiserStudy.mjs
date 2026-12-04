// WebGLEngine/render/countDenoiserStudy.mjs -- round 86 (pre-registration section 192): D_S trained, and tested in round 82's design.
//
// runCountTraining: round 11's training scenes and validation scenes as section 192's count images (render/countDenoiser.mjs's
// countImage), D_S trained on them as round 11 trained its network (the large kernel head, 4,500 steps of 4 crops of 32, seeds 1-3), the
// candidate by validation (display relMSE), and C2 (the candidate's seed on shuffled targets).
//
// runCountTest: round 82's test (render/learnedUpscaleTemporalStudy.mjs's runSamplingTest) on new moving scenes, the same one-sample passes
// in four arms -- S_U and S_A through the shipped denoiser (uniform, adaptive), D_U and D_A through D_S -- and C2's D_S on the adaptive
// passes; each through the chain as it is and graded on Bt's image. H1: D_A against D_U. H2: D_A against S_U.
"use strict";
import { SPLITS_R11, SPLITS_COUNT_86, SPLITS_COUNT_91, familyOf, makeScene, IMAGE, SPP_REF, guideBuffers, inputChannels } from "./denoiseScenes.mjs";
import { countImage, withCounts, dropCount, COUNT_STRIDE, COUNT_DISKS } from "./countDenoiser.mjs";
import { withMask, MASK_STRIDE } from "./denoiseMask.mjs";
import { fillEmitters, upscale } from "./denoiseUpscale.mjs";
import { cameraPath } from "./denoiseTemporal.mjs";
import { JITTER } from "./denoiseTemporalUpscale.mjs";
import { exampleFrames } from "./learnedUpscaleTemporal.mjs";
import { trainDenoiser, denoise, TRAIN_LONG, INIT } from "./denoiseNet.mjs";
import { SHUFFLE_SEED, derangement, gradeDisplay } from "./learnedUpscaleStudy.mjs";
import { cached } from "./denoiseCache.mjs";
import { relMSE, verdict, effects, signFlipUpper } from "./denoiseStats.mjs";
import { samplingFrames, rejectedMask, SAMPLING } from "./adaptiveSampling.mjs";
import { temporalExample } from "./learnedUpscaleTemporal.mjs";
import { sceneMotion } from "./movingScenes.mjs";
import { maskedDisplay, temporalKey } from "./learnedUpscaleTemporalStudy.mjs";
import { toPerceptual } from "./denoiseUpscale.mjs";
import { FRAMES } from "./denoiseTemporal.mjs";

/** Section 192's round: round 11's training (its scenes, schedule and seeds) on count images, and round 82's test on new moving scenes. */
export const ROUND_COUNT_86 = Object.freeze({ round: 86, trainSplits: SPLITS_R11, splits: SPLITS_COUNT_86, image: IMAGE, sppRef: SPP_REF, seeds: Object.freeze([1, 2, 3]), train: TRAIN_LONG,
    head: "kernel", size: "large", testImage: 256, sppIn: 4, sppRefTest: 2048, test: "signflip", c1Min: 22, sampling: SAMPLING,
    net: "render/denoise-net-count-r86.json", results: "render/denoise-results-count-r86.json" });
/**
 * Section 201's round: D_10, round 86's training without the count channel, and a test of the shipped denoiser, D_S (round 86's, read) and
 * D_10 through the same chain on 48 new still scenes; C1 at 44 of 48.
 */
export const ROUND_COUNT_91 = Object.freeze({ ...ROUND_COUNT_86, round: 91, withCount: false, splits: SPLITS_COUNT_91, c1Min: 44, dsNet: ROUND_COUNT_86.net,
    net: "render/denoise-net-count10-r91.json", results: "render/denoise-results-count10-r91.json" });
/** The round a count harvest runs: 86 or 91. */
export const countRound = (n) => (n === 91 ? ROUND_COUNT_91 : n === 86 ? ROUND_COUNT_86 : (() => { throw new Error(`countDenoiserStudy: no count round ${n} -- 86 or 91`); })());

/** A count image's cache key: everything it depends on. */
export const countKey = (family, seed, { w, sppRef, harvest = false }) => `count-image-${family}-${seed}-${w}-${sppRef}-${harvest ? "harvest" : "gate"}`;
/** A test scene's cache key: round 82's sampling pair's, marked as round 86's four arms. */
export const countTestKey = (family, seed, o) => temporalKey(family, seed, o) + "-count86";
const toD = (y) => Float64Array.from(y, toPerceptual), mean = (a) => a.reduce((q, v) => q + v, 0) / a.length;
/** A denoised image's display relMSE against its reference. */
export const gradeImage = (net, im) => relMSE(toD(denoise(net, im.x, im.h, im.w).y), toD(im.ref));

/** A split's count images. */
export function countImages(split, { harvest = false, w = IMAGE, sppRef = SPP_REF, cache = null, log = () => {}, t0 = Date.now() } = {}) {
    return split.seeds.map((sd, i) => { const fam = familyOf(split, i), e = cached(cache, countKey(fam, sd, { w, sppRef, harvest }), () => countImage(fam, sd, { harvest, w, sppRef }));
        if ((i + 1) % 32 === 0) log(`rendered ${i + 1} of ${split.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(0)} s`); return e; });
}

export function runCountTraining({ splits = SPLITS_R11, harvest = false, w = IMAGE, sppRef = SPP_REF, seeds = ROUND_COUNT_86.seeds, train = TRAIN_LONG, withCount = true, cache = null, log = () => {} } = {}) {
    // section 201 (round 91): withCount false trains D_10 on the same count images with the count channel dropped -- the shipped denoiser's shape
    const t0 = Date.now(), tr0 = countImages(splits.train, { harvest, w, sppRef, cache, log, t0 }), va0 = countImages(splits.val, { harvest, w, sppRef, cache, log, t0 });
    const strip = (e) => (withCount ? e : { ...e, x: dropCount(e.x) }), tr = tr0.map(strip), va = va0.map(strip);
    const trainIm = tr.map((e) => ({ x: e.x, ref: e.ref, w: e.w, h: e.h }));
    const fit = (ims, seed) => trainDenoiser(ims, { seed, ...train, init: INIT, head: ROUND_COUNT_86.head, size: ROUND_COUNT_86.size });
    const runs = seeds.map((seed) => { const r = fit(trainIm, seed), val = va.map((e) => gradeImage(r.net, e));
        log(`seed ${seed} trained at ${((Date.now() - t0) / 1000).toFixed(0)} s, validation ${mean(val).toExponential(4)}`);
        return { seed, net: r.net, losses: r.losses, val, valMean: mean(val) }; });
    const best = runs.reduce((b, r) => (r.valMean < b.valMean ? r : b));
    const perm = derangement(trainIm.length, SHUFFLE_SEED), c2 = fit(trainIm.map((e, i) => ({ ...e, ref: trainIm[perm[i]].ref })), best.seed);
    log(`C2's D_S trained at ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    const uniformShare = tr.filter((e) => e.disks.length === 0).length;
    return { candidate: best.seed, runs: runs.map((r) => ({ seed: r.seed, valMean: r.valMean, val: r.val, losses: r.losses, net: r.net })), c2: { seed: best.seed, shuffle: SHUFFLE_SEED, net: c2.net, losses: c2.losses },
             config: { w, sppRef, train, head: ROUND_COUNT_86.head, size: ROUND_COUNT_86.size, stride: withCount ? COUNT_STRIDE : MASK_STRIDE, withCount, disks: COUNT_DISKS, sampling: SAMPLING, splits: { train: tr.length, val: va.length }, uniformImages: uniformShare },
             ms: Date.now() - t0 };
}

export function runCountTest({ splits = SPLITS_COUNT_86, net, ds, dsC2, round = 86, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 22, cache = null, log = () => {} } = {}) {
    if (!net || !ds || !dsC2) throw new Error("countDenoiserStudy: the test needs the shipped denoiser, the candidate D_S and C2's");
    if (ds.layers[0].Cin !== COUNT_STRIDE || dsC2.layers[0].Cin !== COUNT_STRIDE) throw new Error(`countDenoiserStudy: D_S takes ${COUNT_STRIDE} channels`);
    const t0 = Date.now(), T = { dA: [], dU: [], sA: [], sU: [], b1dA: [], b1dU: [], b1sA: [], b1sU: [], noisy: [], c2: [], floor: [] };
    const rej = { dA: [], dU: [], sA: [], sU: [], share: [], sppA: [] }, prep = (x10, counts) => withCounts(x10, counts, SAMPLING.budget);
    splits.T1.seeds.forEach((sd, i) => {
        const fam = familyOf(splits.T1, i), S = makeScene(fam, sd), motion = sceneMotion(S), o = { harvest, W, sppIn, sppRef, ref2: true };
        const arms = cached(cache, countTestKey(fam, sd, o), () => {
            const sf = samplingFrames(S, net, { W, motion, alts: [{ net: ds, prep }, { net: dsC2, prep }] }), sU = temporalExample(fam, sd, net, { ...o, motion, frames: sf.uniform }), refs = { ref: sU.ref, ref2: sU.ref2 };
            const ex = (frames) => temporalExample(fam, sd, net, { ...o, motion, frames, refs });
            return { sU, sA: ex(sf.adaptive), dU: ex(sf.alts[0].uniform), dA: ex(sf.alts[0].adaptive), c2: ex(sf.alts[1].adaptive), rmask: rejectedMask(sf.hits), spp: sf.spp[FRAMES - 1] }; });
        for (const k of ["dA", "dU", "sA", "sU"]) { T[k].push(gradeDisplay(arms[k].bt, arms[k])); T["b1" + k].push(gradeDisplay(arms[k].b1, arms[k])); rej[k].push(maskedDisplay(arms[k].bt, arms[k].ref, arms.rmask)); }
        T.noisy.push(gradeDisplay(arms.sU.noisy, arms.sU)); T.c2.push(gradeDisplay(arms.c2.bt, arms.c2)); T.floor.push(relMSE(toD(arms.sU.ref2), toD(arms.sU.ref)));
        rej.share.push(arms.rmask.reduce((q, m) => q + m, 0) / arms.rmask.length);
        { const w = W / 2; let s = 0, k = 0; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (arms.rmask[(2 * y) * W + 2 * x]) { s += arms.spp[y * w + x]; k++; } rej.sppA.push(k ? s / k : null); }
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    // determinism: D_S on one count input twice, bit for bit
    const probe = new Float64Array(16 * 16 * COUNT_STRIDE).map((_, j) => ((j * 2654435761) >>> 0) / 4294967296), d0 = denoise(ds, probe, 16, 16).y, d1 = denoise(ds, probe, 16, 16).y;
    const determinism = d0.every((v, j) => Object.is(v, d1[j]));
    const c2meanD = mean(effects(T.dA, T.c2)), gain = (u, b) => { const k = u.map((v, i) => (v === null || b[i] === null ? null : i)).filter((i) => i !== null); return k.length ? 1 - mean(k.map((i) => u[i])) / mean(k.map((i) => b[i])) : null; };
    const sets = { H1: { noisy: T.noisy, filter: T.dU, net: [T.dA], floor: T.floor }, H2: { noisy: T.noisy, filter: T.sU, net: [T.dA], floor: T.floor } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    return { verdict: V, tables: T, determinism, sampling: SAMPLING, ms: Date.now() - t0,
             secondary: { c2: effects(T.dA, T.c2), gains: { dAoverdU: gain(T.dA, T.dU), dAoversU: gain(T.dA, T.sU), sAoversU: gain(T.sA, T.sU), dUoversU: gain(T.dU, T.sU),
                                                            b1: { dAoverdU: gain(T.b1dA, T.b1dU), sAoversU: gain(T.b1sA, T.b1sU) } },
                          rejected: { ...rej, gains: { dAoverdU: gain(rej.dA, rej.dU), sAoversU: gain(rej.sA, rej.sU) } } } };
}

/**
 * Section 201: frames already traced (exampleFrames' { input, cov, y, shift }, of still scene S) denoised again by `dn` -- its input prep(x10)
 * from the same trace, guides and light-source mask -- then the emitter fill and EASU, as exampleFrames does. With the shipped denoiser and no
 * prep this is exampleFrames' own frames bit for bit (the gate holds that).
 */
export function redenoiseFrames(S, frames, dn, { W, prep = null }) {
    const w = W / 2, path = cameraPath(S);
    return frames.map((fr, f) => {
        const Sf = { ...S, eye: path.eyes[f] }, g = guideBuffers(Sf, w, w, JITTER[f]), x10 = withMask(inputChannels(fr.input, g.albedo, g.normal, w, w), fr.cov);
        const den = denoise(dn, prep ? prep(x10) : x10, w, w).y;
        return { input: fr.input, cov: fr.cov, y: upscale(fillEmitters(den, fr.cov, w, w), w, w, W, W, "easu"), shift: fr.shift };
    });
}
/** A round 91 scene's cache key: the temporal sequence's, marked as round 91's arms. */
export const denoiserTestKey = (family, seed, o) => temporalKey(family, seed, o) + "-count91";

/**
 * Section 201's test: each still scene traced once (exampleFrames through the shipped denoiser `net`), its traces denoised again by D_S (the
 * count channel 1, a uniform frame) and by D_10, and by D_10's C2; each arm through the chain and graded on Bt's image. H1 D_S against the
 * shipped, H2 D_10 against the shipped; D_S against D_10 paired, descriptive.
 */
export function runDenoiserTest({ splits = SPLITS_COUNT_91, net, ds, d10, d10C2, round = 91, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 44, cache = null, log = () => {} } = {}) {
    if (!net || !ds || !d10 || !d10C2) throw new Error("countDenoiserStudy: the denoiser test needs the shipped denoiser, D_S, D_10 and D_10's C2");
    if (ds.layers[0].Cin !== COUNT_STRIDE || d10.layers[0].Cin !== MASK_STRIDE || d10C2.layers[0].Cin !== MASK_STRIDE) throw new Error(`countDenoiserStudy: D_S takes ${COUNT_STRIDE} channels, D_10 and its C2 ${MASK_STRIDE}`);
    const t0 = Date.now(), T = { s: [], ds: [], d10: [], c2: [], b1s: [], b1ds: [], b1d10: [], noisy: [], floor: [] }, prep11 = (x10) => withCounts(x10, new Int32Array(x10.length / MASK_STRIDE).fill(4), 4);
    splits.T1.seeds.forEach((sd, i) => {
        const fam = familyOf(splits.T1, i), o = { harvest, W, sppIn, sppRef, ref2: true };
        const arms = cached(cache, denoiserTestKey(fam, sd, o), () => {
            const S = makeScene(fam, sd), fS = exampleFrames(S, net, { W, sppIn }), s = temporalExample(fam, sd, net, { ...o, frames: fS }), refs = { ref: s.ref, ref2: s.ref2 };
            const ex = (fr) => temporalExample(fam, sd, net, { ...o, frames: fr, refs });
            return { s, ds: ex(redenoiseFrames(S, fS, ds, { W, prep: prep11 })), d10: ex(redenoiseFrames(S, fS, d10, { W })), c2: ex(redenoiseFrames(S, fS, d10C2, { W })) }; });
        for (const k of ["s", "ds", "d10"]) { T[k].push(gradeDisplay(arms[k].bt, arms[k])); T["b1" + k].push(gradeDisplay(arms[k].b1, arms[k])); }
        T.c2.push(gradeDisplay(arms.c2.bt, arms.c2)); T.noisy.push(gradeDisplay(arms.s.noisy, arms.s)); T.floor.push(relMSE(toD(arms.s.ref2), toD(arms.s.ref)));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const probe = new Float64Array(16 * 16 * MASK_STRIDE).map((_, j) => ((j * 2654435761) >>> 0) / 4294967296), q0 = denoise(d10, probe, 16, 16).y, q1 = denoise(d10, probe, 16, 16).y;
    const determinism = q0.every((v, j) => Object.is(v, q1[j])), c2meanD = mean(effects(T.d10, T.c2)), g = (u, b) => 1 - mean(u) / mean(b);
    const sets = { H1: { noisy: T.noisy, filter: T.s, net: [T.ds], floor: T.floor }, H2: { noisy: T.noisy, filter: T.s, net: [T.d10], floor: T.floor } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    const dP = effects(T.d10, T.ds);
    return { verdict: V, tables: T, determinism, ms: Date.now() - t0,
             secondary: { c2: effects(T.d10, T.c2), gains: { dsOverS: g(T.ds, T.s), d10OverS: g(T.d10, T.s), dsOverD10: g(T.ds, T.d10), b1: { dsOverS: g(T.b1ds, T.b1s), d10OverS: g(T.b1d10, T.b1s) } },
                          paired: { meanD: mean(dP), dsLower: T.ds.filter((v, i) => v < T.d10[i]).length, pDsLower: signFlipUpper(dP), pD10Lower: signFlipUpper(effects(T.ds, T.d10)) } } };
}
