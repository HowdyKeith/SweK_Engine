// WebGLEngine/render/learnedUpscaleTemporal.mjs -- FSR4 round 70 (pre-registration section 161): a learned correction of the
// temporal upscale
//
// Round 32's Bt is the arc's hand-written temporal upscale: eight jittered half-size frames through the shipped denoiser, the
// emitter fill and EASU, reprojected and clamped into a running average at full size. U_T is section 159's held residual put on
// Bt's light-free accumulation A instead of on EASU's frame:
//
//     y = A * (1 + 0.5 tanh(r)),   r = U_T(the 17 channels below), a 3-channel head started at zero -- so an untrained U_T is Bt
//
// Its input per full-size pixel, UT_CHANNELS = 17:
//   0-2   A, the clamped accumulation          3-5   the same accumulation unclamped (where the clamp acted, it differs)
//   6-8   the measured frame's EASU, on the unjittered grid                            9     the history length n / FRAMES
//   10-12 albedo, 13-15 normal, 16 depth d / (1 + d) (0 on sky) -- the measured frame's guides at full size, unjittered
// The loss is rounds 65-69's: display-space relMSE of the composite E + (1 - cov) y against the reference.
"use strict";
import { seededRandom, initNet, netForward, netBackward, adamState, adamStep, ADAM } from "../brain/convNet.mjs";
import { REL_EPS } from "./denoiseStats.mjs";
import { toPerceptual, GAMMA, upscale, fillEmitters, compositeEmitters } from "./denoiseUpscale.mjs";
import { render, cameraBasis } from "../physics/render/pathTracer.mjs";
import { makeScene, guideBuffers, inputChannels, isDatasetSeed } from "./denoiseScenes.mjs";
import { emitterCoverage, emitterRadiance, withMask } from "./denoiseMask.mjs";
import { FRAMES, cameraPath, firstHits } from "./denoiseTemporal.mjs";
import { JITTER, temporalUpscaleSeeds, accumulateUpscaled, shiftResample, halfShift } from "./denoiseTemporalUpscale.mjs";
import { sceneAt, moverMask, velocities } from "./movingScenes.mjs";
import { relighter, withoutMetal, MOVER_CAP } from "./relightHistory.mjs";
import { denoise } from "./denoiseNet.mjs";
import { UP_TRAIN } from "./learnedUpscale.mjs";

export const UT_CHANNELS = 17;
/** The correction's hold, as section 159's: each channel of A scaled by 1 + UT_SCALE tanh(r), 0.5 to 1.5 at most. */
export const UT_SCALE = 0.5;
/** Three 3 x 3 layers of 32, then the 3-channel residual head as 1 x 1. */
export const UT_SHAPE = Object.freeze([Object.freeze([UT_CHANNELS, 32, "relu"]), Object.freeze([32, 32, "relu"]), Object.freeze([32, 32, "relu"]), Object.freeze([32, 3, "none", 1])]);

// ---- ROUNDS 72-73 (section 167): U_TH, the network at half size and 16 wide ------------------------------------------------
/** U_TH's width, and its shape: three 3 x 3 layers of 16, then the 3-channel head as 1 x 1 -- run on the 17 channels averaged to half size. */
export const UTH_WIDTH = 16;
export const UTH_SHAPE = Object.freeze([Object.freeze([UT_CHANNELS, UTH_WIDTH, "relu"]), Object.freeze([UTH_WIDTH, UTH_WIDTH, "relu"]), Object.freeze([UTH_WIDTH, UTH_WIDTH, "relu"]), Object.freeze([UTH_WIDTH, 3, "none", 1])]);
/** Section 190, ROUND 84: U_TH8 -- U_TH with its three 3 x 3 layers 8 wide, the head 8 -> 3, at half size. */
export const UTH8_WIDTH = 8;
export const UTH8_SHAPE = Object.freeze([Object.freeze([UT_CHANNELS, UTH8_WIDTH, "relu"]), Object.freeze([UTH8_WIDTH, UTH8_WIDTH, "relu"]), Object.freeze([UTH8_WIDTH, UTH8_WIDTH, "relu"]), Object.freeze([UTH8_WIDTH, 3, "none", 1])]);
/** Section 207, ROUND 94: U_TW -- U_TH with its three 3 x 3 layers 24 wide, the head 24 -> 3, at half size ("half24"). */
export const UTH24_WIDTH = 24;
export const UTH24_SHAPE = Object.freeze([Object.freeze([UT_CHANNELS, UTH24_WIDTH, "relu"]), Object.freeze([UTH24_WIDTH, UTH24_WIDTH, "relu"]), Object.freeze([UTH24_WIDTH, UTH24_WIDTH, "relu"]), Object.freeze([UTH24_WIDTH, 3, "none", 1])]);
/** The four variants: "full" (round 70's U_T), "half" (U_TH), "half8" (U_TH8) and, section 195, "quarter" (U_TQ: U_TH's network at a quarter
 * of the size). A net runs at a reduced size when its first layer is narrower than U_T's 32; U_TQ names its scale, 4, since its shapes are U_TH's. */
export const UT_VARIANTS = Object.freeze(["full", "half", "half8", "quarter", "half24"]);
export const isHalfT = (net) => net.layers[0].Cout < UT_SHAPE[0][1];
/** The factor a net runs below full size by: 4 for U_TQ, 2 for the other reduced nets, 1 for U_T. */
export const scaleOfT = (net) => (net.scale === 4 ? 4 : isHalfT(net) ? 2 : 1);
/** A variant's shape. */
export const shapeOfT = (variant) => (variant === "half24" ? UTH24_SHAPE : variant === "half8" ? UTH8_SHAPE : variant === "half" || variant === "quarter" ? UTH_SHAPE : UT_SHAPE);
/** The 17 channels of a W x H input averaged over 2 x 2: (W / 2) x (H / 2) x 17. */
export function halfInput(x, W, H) {
    if (W % 2 || H % 2) throw new Error(`learnedUpscaleTemporal: a ${W} x ${H} input has no half size`);
    const w = W / 2, h = H / 2, C = UT_CHANNELS, o = new Float64Array(w * h * C);
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) for (let c = 0; c < C; c++)
        o[(y * w + xx) * C + c] = (x[((2 * y) * W + 2 * xx) * C + c] + x[((2 * y) * W + 2 * xx + 1) * C + c] + x[((2 * y + 1) * W + 2 * xx) * C + c] + x[((2 * y + 1) * W + 2 * xx + 1) * C + c]) / 4;
    return o;
}
// a full-size pixel's bilinear taps into the half-size grid: its centre at half-size (X + 0.5) / 2 - 0.5, clamped -- U's bilinear channel's rule
function upTapsH(X, Y, w, h) {
    const u = Math.min(w - 1, Math.max(0, (X + 0.5) / 2 - 0.5)), v = Math.min(h - 1, Math.max(0, (Y + 0.5) / 2 - 0.5));
    const x0 = Math.floor(u), y0 = Math.floor(v), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1), tx = u - x0, ty = v - y0;
    return [[y0 * w + x0, (1 - tx) * (1 - ty)], [y0 * w + x1, tx * (1 - ty)], [y1 * w + x0, (1 - tx) * ty], [y1 * w + x1, tx * ty]];
}
/** A half-size 3-channel field upsampled bilinearly to 2w x 2h. */
export function upHalf(rh, w, h) {
    const W = 2 * w, H = 2 * h, r = new Float64Array(W * H * 3);
    for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const p = Y * W + X; for (const [q, a] of upTapsH(X, Y, w, h)) for (let c = 0; c < 3; c++) r[p * 3 + c] += a * rh[q * 3 + c]; }
    return r;
}
// ---- section 195 (round 87): U_TQ's two resamplings, by 4 -------------------------------------------------------------------------
/** The 17 channels of a W x H input averaged over 4 x 4: (W / 4) x (H / 4) x 17, the sixteen summed row by row, then / 16. */
export function quarterInput(x, W, H) {
    if (W % 4 || H % 4) throw new Error(`learnedUpscaleTemporal: a ${W} x ${H} input has no quarter size`);
    const w = W / 4, h = H / 4, C = UT_CHANNELS, o = new Float64Array(w * h * C);
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) for (let c = 0; c < C; c++) {
        let s = 0; for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) s += x[((4 * y + dy) * W + 4 * xx + dx) * C + c];
        o[(y * w + xx) * C + c] = s / 16;
    }
    return o;
}
function upTapsQ(X, Y, w, h) {
    const u = Math.min(w - 1, Math.max(0, (X + 0.5) / 4 - 0.5)), v = Math.min(h - 1, Math.max(0, (Y + 0.5) / 4 - 0.5));
    const x0 = Math.floor(u), y0 = Math.floor(v), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1), tx = u - x0, ty = v - y0;
    return [[y0 * w + x0, (1 - tx) * (1 - ty)], [y0 * w + x1, tx * (1 - ty)], [y1 * w + x0, (1 - tx) * ty], [y1 * w + x1, tx * ty]];
}
/** A quarter-size 3-channel field upsampled bilinearly to 4w x 4h: pixel centres, edges clamped. */
export function upQuarter(rq, w, h) {
    const W = 4 * w, H = 4 * h, r = new Float64Array(W * H * 3);
    for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const p = Y * W + X; for (const [q, a] of upTapsQ(X, Y, w, h)) for (let c = 0; c < 3; c++) r[p * 3 + c] += a * rq[q * 3 + c]; }
    return r;
}
/** upQuarter's transpose: a full-size gradient gathered back onto the quarter-size field. */
export function upQuarterT(g, w, h) {
    const W = 4 * w, H = 4 * h, o = new Float64Array(w * h * 3);
    for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const p = Y * W + X; for (const [q, a] of upTapsQ(X, Y, w, h)) for (let c = 0; c < 3; c++) o[q * 3 + c] += a * g[p * 3 + c]; }
    return o;
}
/** upHalf's transpose: a full-size gradient gathered back onto the half-size field. */
export function upHalfT(g, w, h) {
    const W = 2 * w, H = 2 * h, o = new Float64Array(w * h * 3);
    for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const p = Y * W + X; for (const [q, a] of upTapsH(X, Y, w, h)) for (let c = 0; c < 3; c++) o[q * 3 + c] += a * g[p * 3 + c]; }
    return o;
}

/** A fresh U_T (or, `variant` "half", U_TH; "half8", U_TH8) from a seed's stream: the head's weights and biases zero, so its untrained frame is A exactly. */
export function makeUpscalerT(rand, variant = "full") {
    if (!UT_VARIANTS.includes(variant)) throw new Error(`learnedUpscaleTemporal: the variant is "full", "half", "half8", "quarter" or "half24" -- got ${JSON.stringify(variant)}`);
    const net = initNet(shapeOfT(variant), typeof rand === "number" ? seededRandom(rand) : rand), last = net.layers[net.layers.length - 1];
    last.W.fill(0); last.b.fill(0);
    if (variant === "quarter") net.scale = 4;
    return net;
}

/** The 17 channels from their parts (all W x H; rgb parts x 3). */
export function temporalInput(A, Au, C, n, albedo, normal, depth, W, H) {
    const x = new Float64Array(W * H * UT_CHANNELS);
    for (let p = 0; p < W * H; p++) {
        const o = p * UT_CHANNELS;
        for (let c = 0; c < 3; c++) { x[o + c] = A[p * 3 + c]; x[o + 3 + c] = Au[p * 3 + c]; x[o + 6 + c] = C[p * 3 + c]; x[o + 10 + c] = albedo[p * 3 + c]; x[o + 13 + c] = normal[p * 3 + c]; }
        x[o + 9] = n[p] / FRAMES;
        const d = depth[p]; x[o + 16] = d >= 1e8 || !(d > 0) ? 0 : d / (1 + d);
    }
    return x;
}

const T_FLOOR = 1e-6;
const dToPerceptual = (v) => { const a = Math.max(v, T_FLOOR); return v <= 0 ? 0 : toPerceptual(a) / (GAMMA * a * (1 + a)); };

/** U_T applied to a W x H input: { y (W x H x 3), r (the residual at full size), acts }. The base A is the input's channels 0-2. U_TH runs on the
 * half-size input and its residual is upsampled (rh beside it). */
export function temporalUpscale(net, x, W, H) {
    // section 195: U_TQ runs at a quarter of the size and its residual is upsampled by 4; U_TH and U_TH8 by 2, as before
    const sc = scaleOfT(net), half = sc > 1, xs = sc === 4 ? quarterInput(x, W, H) : sc === 2 ? halfInput(x, W, H) : x, acts = netForward(net, xs, H / sc, W / sc), rh = acts[acts.length - 1];
    const r = sc === 4 ? upQuarter(rh, W / 4, H / 4) : sc === 2 ? upHalf(rh, W / 2, H / 2) : rh, y = new Float64Array(W * H * 3);
    for (let p = 0; p < W * H; p++) for (let c = 0; c < 3; c++) y[p * 3 + c] = x[p * UT_CHANNELS + c] * (1 + UT_SCALE * Math.tanh(r[p * 3 + c]));
    return { y, r, acts, ...(half ? { rh } : {}) };
}

/** The loss and its gradients on a W x H frame or crop: display-space relMSE of E + (1 - cov) y, back through the hold to r and the network. */
export function temporalLoss(net, x, W, H, ref, cov, E, { weight = 1, normalize = false } = {}) {
    const N = W * H * 3, { y, r, acts } = temporalUpscale(net, x, W, H), dz = new Float64Array(N);
    // section 211 (round 95): the loss scaled by `weight` (U_TB: its family's), or by 1 / (L0 + REL_EPS) where L0 is this crop's own loss with the correction at
    // zero (U_TN: `normalize`). Neither depends on the net, so the gradient is scaled by the same factor; with neither, the loss is rounds 65-94's exactly.
    const k = normalize ? 1 / (temporalZeroLoss(x, W, H, ref, cov, E) + REL_EPS) : weight;
    let loss = 0;
    for (let p = 0; p < W * H; p++) for (let c = 0; c < 3; c++) {
        const i = p * 3 + c, o = E[i] + (1 - cov[p]) * y[i], to = toPerceptual(o), tr = toPerceptual(ref[i]), den = tr * tr + REL_EPS, e = to - tr, t = Math.tanh(r[i]);
        loss += e * e / den;
        dz[i] = k * 2 * e / den / N * dToPerceptual(o) * (1 - cov[p]) * x[p * UT_CHANNELS + c] * UT_SCALE * (1 - t * t);
    }
    loss *= k;
    // U_TH: the full-size gradient on r carried back through the upsample onto the half-size head
    const sc = scaleOfT(net);
    return { loss: loss / N, ...(sc === 4 ? netBackward(net, acts, H / 4, W / 4, upQuarterT(dz, W / 4, H / 4)) : sc === 2 ? netBackward(net, acts, H / 2, W / 2, upHalfT(dz, W / 2, H / 2)) : netBackward(net, acts, H, W, dz)) };
}

/** Section 211: a frame's or crop's loss with the correction at zero (r = 0, the hold at 1: y is the accumulation A as it is) -- temporalLoss's measure, no net. */
export function temporalZeroLoss(x, W, H, ref, cov, E) {
    let loss = 0;
    for (let p = 0; p < W * H; p++) for (let c = 0; c < 3; c++) {
        const i = p * 3 + c, o = E[i] + (1 - cov[p]) * x[p * UT_CHANNELS + c], to = toPerceptual(o), tr = toPerceptual(ref[i]), e = to - tr;
        loss += e * e / (tr * tr + REL_EPS);
    }
    return loss / (W * H * 3);
}
/**
 * Section 211 (round 95), U_TB's weights: m_f is the mean over family f's examples of the full-frame temporalZeroLoss; w_f = (1 / m_f) / (the mean over
 * the families of 1 / m_f), so the weights average 1. `families` is the examples' families, in their order. { m, w }, each by family.
 */
export function familyWeights(examples, families) {
    if (examples.length !== families.length || !examples.length) throw new Error("learnedUpscaleTemporal: one family per example");
    const fams = [...new Set(families)], m = {}, w = {};
    for (const f of fams) { const ks = families.map((g, i) => (g === f ? i : -1)).filter((i) => i >= 0); m[f] = ks.reduce((q, i) => { const e = examples[i]; return q + temporalZeroLoss(e.x, e.W, e.H, e.ref, e.cov, e.E); }, 0) / ks.length; }
    const inv = fams.map((f) => 1 / m[f]), mi = inv.reduce((q, v) => q + v, 0) / inv.length;
    fams.forEach((f, j) => { w[f] = inv[j] / mi; });
    return { m, w };
}

/** A size x size crop of an example at (cx, cy): its input, reference, coverage and emission. */
export function temporalCrop(ex, cx, cy, size) {
    const W = ex.W, C = UT_CHANNELS, x = new Float64Array(size * size * C), ref = new Float64Array(size * size * 3), cov = new Float64Array(size * size), E = new Float64Array(size * size * 3);
    for (let y = 0; y < size; y++) for (let xx = 0; xx < size; xx++) {
        const s = (cy + y) * W + (cx + xx), d = y * size + xx;
        for (let c = 0; c < C; c++) x[d * C + c] = ex.x[s * C + c];
        for (let c = 0; c < 3; c++) { ref[d * 3 + c] = ex.ref[s * 3 + c]; E[d * 3 + c] = ex.E[s * 3 + c]; }
        cov[d] = ex.cov[s];
    }
    return { x, ref, cov, E };
}

/** Train U_T on `examples` ([{ x, W, H, ref, cov, E }]): `steps` Adam steps on `batch` crops of `crop`, the image and corner from the seed's stream after the weights. */
export function trainTemporal(examples, { seed, steps = UP_TRAIN.steps, batch = UP_TRAIN.batch, crop = UP_TRAIN.crop, adam = ADAM, variant = "full", onCrop = null, weights = null, normalize = false } = {}) {
    // section 211 (round 95): `weights` (one per example, U_TB's family weights) or `normalize` (U_TN) -- temporalLoss's two scalings; neither draws from the seed's stream
    if (weights && weights.length !== examples.length) throw new Error("learnedUpscaleTemporal: one weight per example");
    if (weights && normalize) throw new Error("learnedUpscaleTemporal: a weight or the crop's own normalisation, not both");
    if (!Number.isInteger(seed)) throw new Error("learnedUpscaleTemporal: training needs an integer seed");
    if (examples.some((e) => e.W < crop || e.H < crop)) throw new Error(`learnedUpscaleTemporal: a crop no larger than every frame -- got ${crop}`);
    const grid = variant === "quarter" ? 4 : variant === "full" ? 1 : 2;
    if (variant === "quarter" && crop % 4) throw new Error(`learnedUpscaleTemporal: U_TQ trains on crops that are multiples of 4 -- got ${crop}`);
    if (variant !== "full" && crop % 2) throw new Error(`learnedUpscaleTemporal: U_TH trains on even crops -- got ${crop}`);
    const rand = seededRandom(seed), net = makeUpscalerT(rand, variant), state = adamState(net), losses = [];
    for (let step = 0; step < steps; step++) {
        let loss = 0, acc = null;
        for (let b = 0; b < batch; b++) {
            const xi = Math.floor(rand.u() * examples.length), ex = examples[xi];
            // round 70's corners as they were; U_TH's on even pixels, so a crop's 2 x 2 blocks are the frame's
            // section 195: U_TQ's corners on multiples of 4, so a crop's 4 x 4 blocks are the frame's own
            const cx = grid === 4 ? 4 * Math.floor(rand.u() * ((ex.W - crop) / 4 + 1)) : variant !== "full" ? 2 * Math.floor(rand.u() * ((ex.W - crop) / 2 + 1)) : Math.floor(rand.u() * (ex.W - crop + 1));
            const cy = grid === 4 ? 4 * Math.floor(rand.u() * ((ex.H - crop) / 4 + 1)) : variant !== "full" ? 2 * Math.floor(rand.u() * ((ex.H - crop) / 2 + 1)) : Math.floor(rand.u() * (ex.H - crop + 1)), C = temporalCrop(ex, cx, cy, crop);
            if (onCrop) onCrop(cx, cy);
            const g = temporalLoss(net, C.x, crop, crop, C.ref, C.cov, C.E, { weight: weights ? weights[xi] : 1, normalize });
            loss += g.loss / batch;
            if (!acc) acc = g.grads.map((q) => ({ dW: q.dW.map((v) => v / batch), db: q.db.map((v) => v / batch) }));
            else g.grads.forEach((q, i) => { for (let j = 0; j < q.dW.length; j++) acc[i].dW[j] += q.dW[j] / batch; for (let j = 0; j < q.db.length; j++) acc[i].db[j] += q.db[j] / batch; });
        }
        adamStep(net, acc, state, adam);
        losses.push(loss);
    }
    return { net, losses };
}

/**
 * A sequence's eight frames as round 70's example takes them: each at half size at sppIn, at its eye and jitter, through the
 * shipped network (`net`) with its guides and light-source mask, the emitter fill, and EASU to W x W; `shift` is its jitter at full
 * size. Round 77 (section 176): with `motion`, frame f renders, guides and masks sceneAt(S, motion, f) -- the last frame is S.scene.
 */
export function exampleFrames(S, net, { W, sppIn, motion = null }) {
    const H = W, w = W / 2, h = H / 2, rs = temporalUpscaleSeeds(S.seed), path = cameraPath(S);
    const opts = (ww, hh, spp, sd, eye, off) => ({ w: ww, h: hh, spp, seed: sd, rgb: true, eye, look: S.look, up: S.up, fovDeg: S.fovDeg, sky: S.sky, pixelOffset: off });
    return path.eyes.map((eye, f) => {
        const Sf = { ...S, scene: sceneAt(S, motion, f), eye }, input = render(Sf.scene, opts(w, h, sppIn, rs.half[f], eye, JITTER[f])), g = guideBuffers(Sf, w, h, JITTER[f]), cov = emitterCoverage(Sf, w, h, JITTER[f]);
        const den = denoise(net, withMask(inputChannels(input, g.albedo, g.normal, w, h), cov), h, w).y, filled = fillEmitters(den, cov, w, h);
        return { input, cov, y: upscale(filled, w, h, W, H, "easu"), shift: halfShift(JITTER[f]) };
    });
}

/**
 * One example of round 70: scene `family`/`seed`'s sequence at W x W -- round 32's path and jitter, each frame at half size at
 * sppIn through the shipped network (`net`), the emitter fill and EASU -- accumulated clamped (A, Bt's light) and unclamped, the
 * measured frame's EASU unjittered (C), the guides, the light sources, and the references at the measured eye. The arms:
 * `bt` (Bt, A composited), `b1` (the measured frame alone, C composited) and `noisy` (its half-size input, bilinear, composited).
 * Round 77 (section 176): `motion` (movingScenes.sceneMotion) moves the scene's objects over the history, the measured frame
 * unchanged, and adds `mover`, the measured frame's mover pixels; `refs` hands in the still twin's references instead of
 * rendering them again. Round 79 (section 180): `vectors` (with a motion) adds `mv`, the same frames accumulated with the movers' exact
 * velocities -- Bt_MV's input `x` and its composited light `bt`. Round 80 (section 182): `moverGamma` with them adds `mvc`, Bt_MVC's.
 * Round 93 (section 205): `lumTaus` adds `lum`, one Bt_L per tau, in order: { tau, x (U_T's input on it, Bt's unclamped twin), bt (its composited light),
 * n (its mean stored history length), restarted (the share of pixel-frames it restarted) }.
 * Round 102 (section 226): `relight` (with a motion) adds `rl`, the same frames accumulated with the history relit: { s, sv }, Bt_S (no vectors, no cap) and
 * Bt_SV (the movers' exact vectors, their history at most MOVER_CAP frames), each { x (U_T's input on it), bt (its composited light), n (its mean length), share }.
 * Round 104 (section 231): `metal` with it adds Bt_SM to `rl` as `sm`, Bt_SV with no velocity for a mover that is metal.
 * *** THROWS FOR A DATASET SEED WITHOUT { harvest: true }. ***
 */
export function temporalExample(family, seed, net, { harvest = false, W = 256, sppIn = 4, sppRef = 32, ref2 = false, motion = null, refs = null, vectors = false, moverGamma = null, lumTaus = null, relight = false, metal = false, frames: given = null } = {}) {
    if (metal && !relight) throw new Error("learnedUpscaleTemporal: the metal movers' arm is a relit history (section 231)");
    if (relight && !motion) throw new Error("learnedUpscaleTemporal: a relit history needs a motion (section 226)");
    if (moverGamma !== null && !vectors) throw new Error("learnedUpscaleTemporal: the mover clip runs on the vectors' history (section 182)");
    if (vectors && !motion) throw new Error("learnedUpscaleTemporal: object motion vectors need a motion (section 180)");
    if (isDatasetSeed(seed) && !harvest) throw new Error(`learnedUpscaleTemporal: seed ${seed} is a dataset seed -- rendering it needs { harvest: true }`);
    if (W % 2) throw new Error(`learnedUpscaleTemporal: a ${W} x ${W} frame has no half size`);
    const H = W, w = W / 2, h = H / 2, S = makeScene(family, seed), rs = temporalUpscaleSeeds(seed), path = cameraPath(S);
    const opts = (ww, hh, spp, sd, eye, off) => ({ w: ww, h: hh, spp, seed: sd, rgb: true, eye, look: S.look, up: S.up, fovDeg: S.fovDeg, sky: S.sky, pixelOffset: off });
    // round 82 (section 186): `frames` hands in frames traced elsewhere (adaptiveSampling's two arms), exampleFrames' shape
    if (given && given.length !== FRAMES) throw new Error(`learnedUpscaleTemporal: an example is ${FRAMES} frames -- got ${given.length}`);
    const frames = given || exampleFrames(S, net, { W, sppIn, motion });
    const geo = path.eyes.map((eye, f) => firstHits({ ...S, scene: sceneAt(S, motion, f) }, eye, W, H)), acc = accumulateUpscaled(frames, geo, W, H), Au = accumulateUpscaled(frames, geo, W, H, { clamp: false }).A;
    const last = frames[FRAMES - 1], C = shiftResample(last.y, W, H, ...last.shift);
    const g = guideBuffers(S, W, H), B = cameraBasis(S), hits = geo[FRAMES - 1], depth = new Float64Array(W * H).fill(1e9);
    for (let p = 0; p < W * H; p++) if (hits.obj[p] >= 0) depth[p] = (hits.pos[p * 3] - S.eye[0]) * B.fwd[0] + (hits.pos[p * 3 + 1] - S.eye[1]) * B.fwd[1] + (hits.pos[p * 3 + 2] - S.eye[2]) * B.fwd[2];
    const full = emitterRadiance(S, W, H), noisyHalf = fillEmitters(Float64Array.from(last.input), last.cov, w, h);
    return { family, seed, W, H, x: temporalInput(acc.A, Au, C, acc.n, g.albedo, g.normal, depth, W, H), cov: full.cov, E: full.E,
             // round 77: a moving example's measured frame is its still twin's, so it may take the twin's references rather than render them again
             ref: refs ? refs.ref : render(S.scene, opts(W, H, sppRef, rs.ref, S.eye, null)), ...(ref2 ? { ref2: refs ? refs.ref2 : render(S.scene, opts(W, H, sppRef, rs.ref2, S.eye, null)) } : {}),
             ...(motion ? { mover: moverMask(motion, geo[FRAMES - 1]) } : {}),
             // round 79 (section 180): the same frames and hits accumulated again with the movers' exact velocities -- Bt_MV and U_TH's input on it
             ...(vectors ? (() => { const vel = velocities(S, motion), am = accumulateUpscaled(frames, geo, W, H, { vel }), aum = accumulateUpscaled(frames, geo, W, H, { clamp: false, vel }).A;
                 // round 80 (section 182): Bt_MVC, the vectors' history clipped on the movers; its unclamped twin is Bt_MV's
                 const mc = moverGamma === null ? null : accumulateUpscaled(frames, geo, W, H, { vel, moverGamma });
                 return { mv: { x: temporalInput(am.A, aum, C, am.n, g.albedo, g.normal, depth, W, H), bt: compositeEmitters(am.A, full) },
                          ...(mc ? { mvc: { x: temporalInput(mc.A, aum, C, mc.n, g.albedo, g.normal, depth, W, H), bt: compositeEmitters(mc.A, full) } } : {}) }; })() : {}),
             // round 102 (section 226): the history relit, without and with the vectors and the movers' cap
             ...(relight ? { rl: (() => { const scenes = frames.map((_, f) => sceneAt(S, motion, f)), arm = (o) => { const a = accumulateUpscaled(frames, geo, W, H, o), au = accumulateUpscaled(frames, geo, W, H, { ...o, clamp: false }).A;
                 return { x: temporalInput(a.A, au, C, a.n, g.albedo, g.normal, depth, W, H), bt: compositeEmitters(a.A, full), n: a.n.reduce((q, v) => q + v, 0) / a.n.length, share: a.relitShare }; }, vel = velocities(S, motion);
                 return { s: arm({ relight: relighter({ scenes, sky: S.sky }) }), sv: arm({ relight: relighter({ scenes, sky: S.sky, vel }), vel, moverCap: MOVER_CAP }),
                          ...(metal ? (() => { const v = withoutMetal(vel, S.scene); return { sm: arm({ relight: relighter({ scenes, sky: S.sky, vel: v }), vel: v, moverCap: MOVER_CAP }) }; })() : {}) }; })() } : {}),
             // round 93 (section 205): Bt_L at each tau, from the same frames and hits as Bt
             ...(lumTaus ? { lum: lumTaus.map((tau) => { const L = accumulateUpscaled(frames, geo, W, H, { lumTau: tau });
                 return { tau, x: temporalInput(L.A, Au, C, L.n, g.albedo, g.normal, depth, W, H), bt: compositeEmitters(L.A, full), n: L.n.reduce((q, v) => q + v, 0) / L.n.length, restarted: L.restarted }; }) } : {}),
             bt: compositeEmitters(acc.A, full), b1: compositeEmitters(C, full),
             noisy: compositeEmitters(shiftResample(upscale(noisyHalf, w, h, W, H, "bilinear"), W, H, ...last.shift), full) };
}

/** U_T's chain on an example: its frame composited with the light sources, as Bt's is. */
export const temporalChain = (net, ex) => compositeEmitters(temporalUpscale(net, ex.x, ex.W, ex.H).y, { cov: ex.cov, E: ex.E });
/** An example's mean correction, |0.5 tanh r| over its pixels and channels (section 161's P4). */
export function temporalCorrection(net, ex) {
    const r = temporalUpscale(net, ex.x, ex.W, ex.H).r; let s = 0;
    for (let i = 0; i < r.length; i++) s += Math.abs(UT_SCALE * Math.tanh(r[i]));
    return s / r.length;
}
