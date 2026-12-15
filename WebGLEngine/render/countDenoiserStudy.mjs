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
import { SPLITS_R11, SPLITS_COUNT_86, SPLITS_COUNT_91, SPLITS_COUNT_96, SPLITS_COUNT_96X, familyOf, makeScene, IMAGE, SPP_REF, guideBuffers, inputChannels } from "./denoiseScenes.mjs";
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
import { maskedDisplay, temporalKey, familyQualifies, familiesQualify } from "./learnedUpscaleTemporalStudy.mjs";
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
/**
 * Section 213, ROUND 96: two arms, each round 91's D_10 recipe (round 11's network and schedule on count images, the count channel dropped), trained
 * on its own split: D_10 on round 11's 192 + 8 again, no C2; D_10X on 384 (round 11's 192, then 96 new R and 96 new C) and round 11's 8, with C2.
 * Each arm names its own file; the test (S, D_10 and D_10X on 48 new still scenes) writes `results`.
 */
export const RETRAIN_ARMS = Object.freeze([
    Object.freeze({ name: "D_10", splits: SPLITS_COUNT_96, c2: false, net: "render/denoise-net-count10-r96a.json" }),
    Object.freeze({ name: "D_10X", splits: SPLITS_COUNT_96X, c2: true, net: "render/denoise-net-count10-r96x.json" }),
]);
export const ROUND_COUNT_96 = Object.freeze({ ...ROUND_COUNT_91, round: 96, splits: SPLITS_COUNT_96, trainSplits: null, arms: RETRAIN_ARMS, net: null, dsNet: null,
    r91: Object.freeze({ results: ROUND_COUNT_91.results, candidate: 2 }), results: "render/denoise-results-count10x-r96.json" });
/** The round a count harvest runs: 86, 91 or 96. */
export const countRound = (n) => (n === 96 ? ROUND_COUNT_96 : n === 91 ? ROUND_COUNT_91 : n === 86 ? ROUND_COUNT_86 : (() => { throw new Error(`countDenoiserStudy: no count round ${n} -- 86, 91 or 96`); })());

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

export function runCountTraining({ splits = SPLITS_R11, harvest = false, w = IMAGE, sppRef = SPP_REF, seeds = ROUND_COUNT_86.seeds, train = TRAIN_LONG, withCount = true, cache = null, log = () => {}, images = null, c2: withC2 = true } = {}) {
    // section 201 (round 91): withCount false trains D_10 on the same count images with the count channel dropped -- the shipped denoiser's shape
    // section 213 (round 96): `images` ({ train, val }) are the split's count images already rendered, shared by the round's arms; `c2` false trains no shuffled net
    if (images && (images.train.length !== splits.train.seeds.length || images.val.length !== splits.val.seeds.length)) throw new Error("countDenoiserStudy: the images given are not the split's");
    const t0 = Date.now(), tr0 = images ? images.train : countImages(splits.train, { harvest, w, sppRef, cache, log, t0 }), va0 = images ? images.val : countImages(splits.val, { harvest, w, sppRef, cache, log, t0 });
    const strip = (e) => (withCount ? e : { ...e, x: dropCount(e.x) }), tr = tr0.map(strip), va = va0.map(strip);
    const trainIm = tr.map((e) => ({ x: e.x, ref: e.ref, w: e.w, h: e.h }));
    const fit = (ims, seed) => trainDenoiser(ims, { seed, ...train, init: INIT, head: ROUND_COUNT_86.head, size: ROUND_COUNT_86.size });
    const runs = seeds.map((seed) => { const r = fit(trainIm, seed), val = va.map((e) => gradeImage(r.net, e));
        log(`seed ${seed} trained at ${((Date.now() - t0) / 1000).toFixed(0)} s, validation ${mean(val).toExponential(4)}`);
        return { seed, net: r.net, losses: r.losses, val, valMean: mean(val) }; });
    const best = runs.reduce((b, r) => (r.valMean < b.valMean ? r : b));
    const perm = derangement(trainIm.length, SHUFFLE_SEED), c2 = withC2 ? fit(trainIm.map((e, i) => ({ ...e, ref: trainIm[perm[i]].ref })), best.seed) : null;
    if (c2) log(`C2's net trained at ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    const uniformShare = tr.filter((e) => e.disks.length === 0).length;
    return { candidate: best.seed, runs: runs.map((r) => ({ seed: r.seed, valMean: r.valMean, val: r.val, losses: r.losses, net: r.net })), c2: c2 ? { seed: best.seed, shuffle: SHUFFLE_SEED, net: c2.net, losses: c2.losses } : null,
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

/**
 * Round 96 (section 213): each arm of `arms` trained by runCountTraining (withCount false) on its own split, every count image rendered once: a scene
 * in two arms' splits (round 11's 192 + 8 are in both) is the same image object in each. Returns [{ name, ...that arm's training }], in the arms' order.
 */
export function runRetrainTraining({ arms = RETRAIN_ARMS, harvest = false, w = IMAGE, sppRef = SPP_REF, seeds = ROUND_COUNT_86.seeds, train = TRAIN_LONG, cache = null, log = () => {} } = {}) {
    if (!arms.length || new Set(arms.map((a) => a.name)).size !== arms.length) throw new Error("countDenoiserStudy: round 96 trains named arms, each once");
    const t0 = Date.now(), seen = new Map(), key = (split, i) => `${familyOf(split, i)}-${split.seeds[i]}`;
    const get = (split) => split.seeds.map((sd, i) => { const k = key(split, i);
        if (!seen.has(k)) { seen.set(k, cached(cache, countKey(familyOf(split, i), sd, { w, sppRef, harvest }), () => countImage(familyOf(split, i), sd, { harvest, w, sppRef })));
            if (seen.size % 32 === 0) log(`rendered ${seen.size} at ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
        return seen.get(k); });
    const images = arms.map((a) => ({ train: get(a.splits.train), val: get(a.splits.val) }));
    return arms.map((a, j) => { const r = runCountTraining({ splits: a.splits, harvest, w, sppRef, seeds, train, withCount: false, images: images[j], c2: a.c2, cache, log: (m) => log(`${a.name}: ${m}`) });
        log(`${a.name} trained at ${((Date.now() - t0) / 1000).toFixed(0)} s, candidate seed ${r.candidate}`); return { name: a.name, ...r }; });
}
/** Section 213 (section 207's rule): an arm ships only when its hypothesis is rejected AND every family qualifies. */
export const armShips = (reject, qualifiesFamilies) => reject === true && qualifiesFamilies === true;
/** A round 96 scene's cache key: the temporal sequence's, marked as round 96's arms. */
export const retrainTestKey = (family, seed, o) => temporalKey(family, seed, o) + "-count96";

/**
 * Section 213's test: each still scene traced once (exampleFrames through the shipped denoiser `net`), its traces denoised again by D_10 (`da`),
 * by D_10X (`dx`) and by D_10X's C2; each arm through the chain and graded on Bt's image. H96a: D_10 against the shipped (its Bt the reference);
 * H96b: D_10X against the shipped. C2: D_10X's shuffled net against D_10X. Descriptive: D_10X against D_10 paired, each arm's B1, each by family,
 * and section 213's family condition (`qualifies`, deciding nothing about the hypotheses).
 */
export function runRetrainTest({ splits = SPLITS_COUNT_96, net, da, dx, dxC2, round = 96, harvest = false, W = 256, sppIn = 4, sppRef = 2048, test = "signflip", c1Min = 44, cache = null, log = () => {} } = {}) {
    if (!net || !da || !dx || !dxC2) throw new Error("countDenoiserStudy: round 96's test needs the shipped denoiser, D_10, D_10X and D_10X's C2");
    if ([da, dx, dxC2].some((n) => n.layers[0].Cin !== MASK_STRIDE)) throw new Error(`countDenoiserStudy: D_10, D_10X and its C2 take ${MASK_STRIDE} channels`);
    const t0 = Date.now(), T = { s: [], da: [], dx: [], c2: [], b1s: [], b1da: [], b1dx: [], noisy: [], floor: [] }, fams = [];
    splits.T1.seeds.forEach((sd, i) => {
        const fam = familyOf(splits.T1, i), o = { harvest, W, sppIn, sppRef, ref2: true };
        const arms = cached(cache, retrainTestKey(fam, sd, o), () => {
            const S = makeScene(fam, sd), fS = exampleFrames(S, net, { W, sppIn }), s = temporalExample(fam, sd, net, { ...o, frames: fS }), refs = { ref: s.ref, ref2: s.ref2 };
            const ex = (fr) => temporalExample(fam, sd, net, { ...o, frames: fr, refs });
            return { s, da: ex(redenoiseFrames(S, fS, da, { W })), dx: ex(redenoiseFrames(S, fS, dx, { W })), c2: ex(redenoiseFrames(S, fS, dxC2, { W })) }; });
        fams.push(fam);
        for (const k of ["s", "da", "dx"]) { T[k].push(gradeDisplay(arms[k].bt, arms[k])); T["b1" + k].push(gradeDisplay(arms[k].b1, arms[k])); }
        T.c2.push(gradeDisplay(arms.c2.bt, arms.c2)); T.noisy.push(gradeDisplay(arms.s.noisy, arms.s)); T.floor.push(relMSE(toD(arms.s.ref2), toD(arms.s.ref)));
        log(`sequence ${i + 1} of ${splits.T1.seeds.length} at ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    });
    const probe = new Float64Array(16 * 16 * MASK_STRIDE).map((_, j) => ((j * 2654435761) >>> 0) / 4294967296), q0 = denoise(dx, probe, 16, 16).y, q1 = denoise(dx, probe, 16, 16).y;
    const determinism = q0.every((v, j) => Object.is(v, q1[j])), c2meanD = mean(effects(T.dx, T.c2));
    const sets = { H1: { noisy: T.noisy, filter: T.s, net: [T.da], floor: T.floor }, H2: { noisy: T.noisy, filter: T.s, net: [T.dx], floor: T.floor } };
    const V = verdict({ sets, shuffled: null, c2Prior: { round, meanD: c2meanD, ok: c2meanD <= 0 }, determinism, seedsDistinct: new Set(splits.T1.seeds).size === splits.T1.seeds.length, test, c1Of: "candidate", c1Min });
    // one comparison, `a` against the reference `ref`, over the scenes `k`: d positive where a is lower
    const cmp = (ref, a, k) => { const d = effects(k.map((i) => ref[i]), k.map((i) => a[i])); return { meanD: mean(d), lower: k.filter((i) => a[i] < ref[i]).length, n: k.length, pLower: signFlipUpper(d), pRefLower: signFlipUpper(d.map((v) => -v)) }; };
    const famList = [...new Set(fams)], idx = (f) => fams.map((g, i) => (g === f ? i : -1)).filter((i) => i >= 0), every = fams.map((_, i) => i), m = (a, k) => mean(k.map((i) => a[i]));
    const arm = (k) => ({ overS: cmp(T.s, T[k], every), ratioOverS: 1 - mean(T[k]) / mean(T.s), b1OverS: 1 - mean(T["b1" + k]) / mean(T.b1s),
        byFamily: Object.fromEntries(famList.map((f) => { const kk = idx(f), o = cmp(T.s, T[k], kk);
            return [f, { mean: m(T[k], kk), overS: o, ratioOverS: 1 - m(T[k], kk) / m(T.s, kk), b1: m(T["b1" + k], kk), qualifies: familyQualifies(o.meanD) }]; })) });
    const arms = { da: arm("da"), dx: arm("dx") };
    // section 213's shipping condition: the arm's hypothesis holds (H1 D_10's, H2 D_10X's) AND every family qualifies
    for (const [k, h] of [["da", "H1"], ["dx", "H2"]]) { arms[k].qualifiesFamilies = familiesQualify(famList.map((f) => arms[k].byFamily[f].overS.meanD)); arms[k].ships = armShips(V.hypotheses[h].reject, arms[k].qualifiesFamilies); }
    const byFamily = Object.fromEntries(famList.map((f) => { const kk = idx(f); return [f, { n: kk.length, s: m(T.s, kk), da: m(T.da, kk), dx: m(T.dx, kk), b1s: m(T.b1s, kk) }]; }));
    return { verdict: V, tables: T, determinism, ms: Date.now() - t0,
             secondary: { labels: { s: "S", da: "D_10", dx: "D_10X" }, c2: effects(T.dx, T.c2), families: fams, arms, xOverA: cmp(T.da, T.dx, every), byFamily } };
}
