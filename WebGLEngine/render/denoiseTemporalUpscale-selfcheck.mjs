#!/usr/bin/env node
// WebGLEngine/render/denoiseTemporalUpscale-selfcheck.mjs -- round 32 (pre-registration section 95): the temporal upscale's
// pieces held before any of its test scenes is rendered. Every scene here is outside every split.
//
//   1. the jitter and the seeds: render/jitter.mjs's centred Halton offsets, one a frame; every render seed distinct
//   2. the shifts: shiftResample's direction, and halfShift's factor of two, read off a smooth sky rendered at an offset
//   3. the accumulation: a still camera averages, an invalid pixel restarts, the clamp holds the history in the current range
//   4. the study's arms on a tiny sequence: finite, deterministic, the dataset refused
//   5. the split: twelve new seeds, six R and six C, reserved
"use strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imp = (p) => import(pathToFileURL(path.join(ENG, p)).href);
const T = await imp("render/denoiseTemporalUpscale.mjs");
const { JITTER, TEMPORAL_UP_SEED_BASE, temporalUpscaleSeeds, renderTemporalUpscaleImages, shiftResample, halfShift, accumulateUpscaled, sequenceGeometry } = T;
const { FRAMES, firstHits } = await imp("render/denoiseTemporal.mjs");
const { jitterSequence } = await imp("render/jitter.mjs");
const { render } = await imp("physics/render/pathTracer.mjs");
const { upscale } = await imp("render/denoiseUpscale.mjs");
const D = await imp("render/denoiseScenes.mjs");
const St = await imp("render/denoiseStudy.mjs");
const { decodeNet } = await imp("render/denoiseDevice.mjs");
const fs = await import("node:fs");

let fails = 0;
const t0 = Date.now();
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

console.log("denoiseTemporalUpscale-selfcheck -- round 32's temporal upscale, held before any test scene is rendered\n");

console.log("1. THE JITTER AND THE SEEDS");
{
    const J = jitterSequence(FRAMES);
    ok("one jitter a frame: render/jitter.mjs's first FRAMES centred Halton(2, 3) offsets, each in [-0.5, 0.5), all distinct",
        JITTER.length === FRAMES && FRAMES === 8 && JITTER.every((j, f) => j[0] === J[f][0] && j[1] === J[f][1] && j.every((v) => v >= -0.5 && v < 0.5)) &&
        new Set(JITTER.map((j) => j.join())).size === FRAMES && Object.isFrozen(JITTER), JITTER.map((j) => j.map((v) => v.toFixed(3)).join(",")).join(" | "));
    const all = D.SPLITS_TEMPORALUP.T1.seeds.flatMap((s) => { const r = temporalUpscaleSeeds(s); return [...r.half, ...r.full1, r.ref, r.ref2]; });
    ok("  every render seed of the round's twelve images distinct -- 16 frames each above every other round's, and renderSeeds' two references",
        new Set(all).size === all.length && all.length === 12 * 18 && D.SPLITS_TEMPORALUP.T1.seeds.every((s) => temporalUpscaleSeeds(s).half.every((v) => v >= TEMPORAL_UP_SEED_BASE)),
        `${all.length} seeds`);
}

console.log("\n2. THE SHIFTS, READ OFF A SMOOTH SKY");
{
    // a smooth sky and nothing in view, every ray at its pixel's centre: a frame rendered at an offset and shifted back is the
    // unjittered frame up to bilinear's error, and shifted the wrong way, or by the wrong amount, it is not
    const scene = [{ centre: [0, -1000, 0], radius: 1, albedo: [0.5, 0.5, 0.5] }];
    const sky = (d) => 1 + Math.sin(9 * d[0]) * 0.5 + Math.cos(7 * d[1]) * 0.4;
    const o = (W, x) => ({ w: W, h: W, spp: 1, strat: true, plantNoJitter: true, maxDepth: 1, nee: false, rgb: true, eye: [0, 0, 4], look: [0, 0, 0], fovDeg: 60, sky, seed: 5, ...x });
    const ref = render(scene, o(64, {})), s = [0.37, -0.29];
    const err = (a) => { let e = 0; for (let y = 4; y < 60; y++) for (let x = 4; x < 60; x++) for (let c = 0; c < 3; c++) { const i = (y * 64 + x) * 3 + c; e += (a[i] - ref[i]) ** 2; } return e; };
    const f1 = render(scene, o(64, { pixelOffset: s })), back = err(shiftResample(f1, 64, 64, s[0], s[1]));
    ok("!! shiftResample moves an image by +offset: a frame rendered at an offset and shifted by it is the unjittered frame, and shifted by -offset it is not",
        back < 0.02 && err(shiftResample(f1, 64, 64, -s[0], -s[1])) > 100 * back && shiftResample(ref, 64, 64, 0, 0).every((v, i) => Object.is(v, ref[i])),
        `shifted back ${back.toFixed(4)}, the wrong way ${err(shiftResample(f1, 64, 64, -s[0], -s[1])).toFixed(3)}`);
    const hj = upscale(render(scene, o(32, { pixelOffset: s })), 32, 32, 64, 64, "bilinear"), at = (k) => err(shiftResample(hj, 64, 64, k * s[0], k * s[1]));
    const hs = halfShift(s), got = err(shiftResample(hj, 64, 64, hs[0], hs[1]));
    ok("!! *** halfShift: a half-size frame's offset is twice that at full size -- the upscaled frame shifted by halfShift is nearer the unjittered frame than at 1 x or 3 x the offset ***",
        hs[0] === 2 * s[0] && hs[1] === 2 * s[1] && got < 0.5 * at(1.5) && got < 0.5 * at(2.5) && got < 0.1 * at(1),
        `at 1 x ${at(1).toFixed(3)}, 1.5 x ${at(1.5).toFixed(3)}, halfShift ${got.toFixed(3)}, 2.5 x ${at(2.5).toFixed(3)}`);
}

console.log("\n3. THE ACCUMULATION");
{
    const S = D.makeScene("R", 990000), W = 24, H = 24, eye = S.eye, geo = Array.from({ length: FRAMES }, () => firstHits(S, eye, W, H));
    const lit = geo[0].obj.reduce((k, o) => k + (o >= 0 ? 1 : 0), 0);
    let sd = 7; const rnd = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const fr = Array.from({ length: FRAMES }, () => ({ y: Float64Array.from({ length: W * H * 3 }, () => 0.5 + rnd()), shift: [0, 0] }));
    const { A, n } = accumulateUpscaled(fr, geo, W, H, { clamp: false }), mean = new Float64Array(W * H * 3);
    for (const f of fr) for (let i = 0; i < mean.length; i++) mean[i] += f.y[i] / FRAMES;
    let worst = 0, inval = 0;
    for (let p = 0; p < W * H; p++) {
        if (geo[0].obj[p] < 0) { inval += n[p] === 1 && [0, 1, 2].every((c) => Object.is(A[p * 3 + c], fr[FRAMES - 1].y[p * 3 + c])) ? 1 : 0; continue; }
        if (n[p] === FRAMES) for (let c = 0; c < 3; c++) worst = Math.max(worst, Math.abs(A[p * 3 + c] - mean[p * 3 + c]));
    }
    const full = [...n].filter((v, p) => geo[0].obj[p] >= 0 && v === FRAMES).length;
    ok("!! a still camera, no clamp: every pixel that saw geometry reaches n = FRAMES and is the mean of its frames; a pixel that saw sky restarts at its own sample",
        full > 0.5 * lit && worst < 1e-12 && inval === W * H - lit, `${full} of ${lit} lit pixels at n = ${FRAMES}, worst ${worst.toExponential(1)}; ${inval} sky pixels restarted`);
    // the clamp: a history far above every current value comes back no higher than the current 3 x 3 maximum
    const hot = [{ y: new Float64Array(W * H * 3).fill(50), shift: [0, 0] }, { y: new Float64Array(W * H * 3).fill(1), shift: [0, 0] }];
    const c1 = accumulateUpscaled(hot, geo.slice(0, 2), W, H), c0 = accumulateUpscaled(hot, geo.slice(0, 2), W, H, { clamp: false });
    // the pixels that carried history (n = 2); a lit pixel with no valid tap restarts at its own value, which is 1 either way
    const litP = [...Array(W * H).keys()].filter((p) => c0.n[p] === 2);
    ok("  ...and the clamp holds the reprojected history inside the current frame's 3 x 3 range: a history of 50 over a frame of 1 is 1 clamped, 25.5 unclamped",
        litP.length > 400 && litP.every((p) => c1.A[p * 3] === 1) && litP.every((p) => Math.abs(c0.A[p * 3] - 25.5) < 1e-9), `${litP.length} pixels with history`);
}

console.log("\n3b. ROUND 93 (section 205): Bt_L, THE LUMINANCE-CHANGE REJECTION");
{
    // SABOTAGED, each restored byte-identical: L3 r times tau -> 4 red; L4 the stored length Bt's -> 2 red; L6 the luminance weights swapped, L7 no clamp allowed, L30 the guard removed
    //   -> 1 red each. L2 (no floor under mu) -> *** 0 RED at first ***, then 1 with the black-frame row. L1 (a restart counted where n' is 1) -> 0 red, an equivalent mutant (see below).
    const S = D.makeScene("R", 990000), W = 24, H = 24, geo = Array.from({ length: FRAMES }, () => firstHits(S, S.eye, W, H)), N = W * H;
    let sd = 11; const rnd = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const fr = Array.from({ length: FRAMES }, () => ({ y: Float64Array.from({ length: N * 3 }, () => 0.5 + rnd()), shift: [0, 0] }));
    const bt = accumulateUpscaled(fr, geo, W, H), wide = accumulateUpscaled(fr, geo, W, H, { lumTau: 1e12 });
    const dA = Math.max(...bt.A.map((v, i) => Math.abs(v - wide.A[i]))), dn = Math.max(...bt.n.map((v, i) => Math.abs(v - wide.n[i])));
    ok("!! with a tau no change reaches, Bt_L is Bt to rounding (the light and the stored length), restarts nothing, and Bt's own result carries no `restarted`",
        dA < 1e-12 && dn < 1e-12 && wide.restarted === 0 && !("restarted" in bt) && T.LUM_W.join() === "0.2126,0.7152,0.0722" && Math.abs(T.LUM_W.reduce((q, v) => q + v, 0) - 1) < 1e-15 && T.LUM_EPS === 1e-4,
        `worst light ${dA.toExponential(1)}, length ${dn.toExponential(1)}`);
    // a grey history of 1 for seven frames, then a checkerboard of 0.9 / 1.3: the clamp keeps the history (1 is inside every window), and only the luminance test can see the change
    const grey = (v) => ({ y: new Float64Array(N * 3).fill(v), shift: [0, 0] }), board = { y: new Float64Array(N * 3), shift: [0, 0] };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) board.y[(y * W + x) * 3 + c] = (x + y) % 2 ? 1.3 : 0.9;
    const seq = [...Array.from({ length: FRAMES - 1 }, () => grey(1)), board], at = (tau) => accumulateUpscaled(seq, geo, W, H, { lumTau: tau }), L10 = at(0.10), L25 = at(0.25), B = accumulateUpscaled(seq, geo, W, H);
    // an interior pixel's window: 5 of its own colour and 4 of the other. Even (0.9): mu 1.0778, r 0.0722; odd (1.3): mu 1.1222, r 0.1089 -- worked by hand
    const inner = [...Array(N).keys()].filter((p) => { const x = p % W, y = (p / W) | 0; return x > 0 && y > 0 && x < W - 1 && y < H - 1 && B.n[p] === FRAMES; });
    const even = inner.filter((p) => ((p % W) + ((p / W) | 0)) % 2 === 0), odd = inner.filter((p) => ((p % W) + ((p / W) | 0)) % 2 === 1);
    const muE = (5 * 0.9 + 4 * 1.3) / 9, muO = (5 * 1.3 + 4 * 0.9) / 9, rE = (muE - 1) / muE, rO = (muO - 1) / muO, near = (a, b) => Math.abs(a - b) < 1e-12;
    ok("!! worked by hand: Bt keeps 7/8 of the history everywhere; at tau 0.10 an even pixel blends by r / tau = 0.72 and stores 1 / 0.72, an odd one (r 0.109 > tau) RESTARTS at 1.3 with length 1; at tau 0.25 both blend by r / tau",
        even.length > 100 && odd.length > 100 &&
        even.every((p) => near(B.A[p * 3], 1 + (0.9 - 1) / 8) && B.n[p] === FRAMES) &&
        even.every((p) => near(L10.A[p * 3], 1 + (0.9 - 1) * (rE / 0.10)) && near(L10.n[p], 0.10 / rE)) && odd.every((p) => L10.A[p * 3] === 1.3 && L10.n[p] === 1) &&
        even.every((p) => near(L25.A[p * 3], 1 + (0.9 - 1) * (rE / 0.25))) && odd.every((p) => near(L25.A[p * 3], 1 + (1.3 - 1) * (rO / 0.25)) && near(L25.n[p], 0.25 / rO)),
        `${even.length} even and ${odd.length} odd interior pixels; r ${rE.toFixed(4)} and ${rO.toFixed(4)}`);
    const validFrames = (FRAMES - 1) * inner.length;
    ok("  `restarted` is the share of valid pixel-frames restarted: at tau 0.10 the odd pixels on the last frame and nothing before it (the grey frames change nothing); at tau 0.25 none",
        L10.restarted > 0.9 * odd.length / ((FRAMES - 1) * N) && L10.restarted < 1 / (FRAMES - 1) && L25.restarted === 0, `${L10.restarted.toFixed(4)} of valid pixel-frames at 0.10 (inner odd alone: ${(odd.length / validFrames).toFixed(4)})`);
    // L2 (no floor under mu) first went 0 red: no fixture had a black window. A lit history over a black frame: the clamp takes the history to 0, mu is 0, and r is 0 / LUM_EPS = 0, not 0 / 0
    const dark = accumulateUpscaled([...Array.from({ length: FRAMES - 1 }, () => grey(1)), grey(0)], geo, W, H, { lumTau: 0.1 });
    ok("  a black frame under a lit history: every value is a number (0 where there was history) and nothing restarts -- the floor under mu keeps r from being 0 / 0",
        dark.A.every((v) => Number.isFinite(v)) && dark.n.every((v) => Number.isFinite(v)) && inner.every((p) => dark.A[p * 3] === 0) && dark.restarted === 0);
    // L1 (counting a restart where n' is 1) went 0 red and stays so: an EQUIVALENT mutant -- a valid pixel has at least one tap with n >= 1, so n' = min(np + 1, 8) > 1 always
    const thr = (o) => { try { accumulateUpscaled(seq, geo, W, H, o); return ""; } catch (e) { return e.message; } };
    ok("  the rejection is a positive tau after the clamp: with the clamp off, or a tau of 0, -1 or NaN, it is refused",
        /with no clamp/.test(thr({ lumTau: 0.1, clamp: false })) && [0, -1, NaN].every((t) => /positive tau after the clamp/.test(thr({ lumTau: t }))));
}

console.log("\n4. THE STUDY'S ARMS ON A TINY SEQUENCE");
{
    const net = decodeNet(JSON.parse(fs.readFileSync(path.join(ENG, "render", "denoise-net-r11.json"), "utf8")).net);
    const seq = renderTemporalUpscaleImages("R", 990000, { w: 24, h: 24, sppIn: 2, sppRef: 8 });
    const F = St.temporalUpFrames(seq, net), again = St.temporalUpFrames(seq, net), arms = ["Bt", "B1", "Dt", "D1", "BtNoClamp", "DtAware", "noisyHalf", "noisyFull1"];
    ok("every arm a finite 24 x 24 rgb image, the whole chain bit for bit the same twice, and the history counted",
        arms.every((k) => F[k].length === 24 * 24 * 3 && F[k].every(Number.isFinite)) && arms.every((k) => F[k].every((v, i) => Object.is(v, again[k][i]))) &&
        F.history.meanN > 1 && F.history.meanN <= FRAMES && seq.frames.length === FRAMES && seq.frames.every((f, i) => f.jitter === JITTER[i]),
        `mean history ${F.history.meanN.toFixed(2)} frames`);
    // the candidate is the CLAMPED accumulation, and its light sources are composited once: where the emitters cover a pixel whole, Bt
    // is their emission exactly, as round 30's B was
    const whole = [...seq.full.cov.keys()].filter((p) => seq.full.cov[p] === 1);
    ok("  Bt takes the clamp (it differs from the unclamped accumulation), and where a light covers a pixel whole Bt is its emission, bit for bit",
        F.Bt.some((v, i) => !Object.is(v, F.BtNoClamp[i])) && whole.length > 0 && whole.every((p) => [0, 1, 2].every((c) => Object.is(F.Bt[p * 3 + c], seq.full.E[p * 3 + c]))),
        `${whole.length} pixels a light covers whole`);
    // ...and the light accumulated before that composite carries no light source's own radiance: where a light covers a pixel whole the
    // fill put the light beside it there, which is far below the emission (S7 -- compositing every frame before the accumulation -- went
    // 0 RED before this row: the final composite writes E over a whole pixel either way). Measured here: the light beside a light source
    // reaches 0.206 of its emission; under S7 it is 1.000 -- the bound is half
    ok("  the accumulated light holds no light source's radiance: at every pixel a light covers whole it is below half the emission there",
        whole.every((p) => [0, 1, 2].every((c) => F.light[p * 3 + c] < 0.5 * seq.full.E[p * 3 + c])),
        `worst ${Math.max(...whole.map((p) => F.light[p * 3] / seq.full.E[p * 3])).toFixed(3)} of the emission`);
    const sets = St.temporalUpSets({ noisyHalf: 1, B1: 2, Bt: 3, noisyFull1: 4, Dt: 5, floor: 6 });
    ok("  the two hypotheses' columns: H1 Bt against B1 over the half-size noisy frame, H2 Bt against Dt over the 1-sample one",
        sets.H1.filter === 2 && sets.H1.net[0] === 3 && sets.H1.noisy === 1 && sets.H2.filter === 5 && sets.H2.net[0] === 3 && sets.H2.noisy === 4 && sets.H1.floor === 6);
    let refused = null; try { renderTemporalUpscaleImages("R", 46000, { w: 8, h: 8, sppIn: 1, sppRef: 1 }); } catch (e) { refused = e.message; }
    ok("  ...and a dataset seed is refused without { harvest: true }", /dataset seed/.test(refused || ""), refused || "rendered");
}

console.log("\n5. THE SPLIT");
{
    const T1 = D.SPLITS_TEMPORALUP.T1, old = new Set(D.SPLITS_EMITTER.T1.seeds);
    ok("twelve new images, six R and six C, every seed reserved and none of round 30's",
        T1.seeds.length === 12 && T1.families.filter((f) => f === "R").length === 6 && T1.families.filter((f) => f === "C").length === 6 &&
        T1.seeds.every((s) => D.isDatasetSeed(s) && !old.has(s)), T1.seeds.join(","));
}

console.log(`\n${fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"} (${Date.now() - t0} ms)` +
    "\nnot closed here: whether the temporal upscale helps. That is section 95's harvest's to say, on images this gate never renders.");
process.exit(fails ? 1 : 0);
