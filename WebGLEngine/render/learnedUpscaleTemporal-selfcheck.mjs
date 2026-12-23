#!/usr/bin/env node
// WebGLEngine/render/learnedUpscaleTemporal-selfcheck.mjs -- FSR4 round 70 (pre-registration section 161): U_T, a held residual on
// round 32's temporal upscale, and its two harvests' code, on non-dataset sequences at 32 x 32 and synthetic inputs:
//   1. the example: its input's channels are Bt's light, the unclamped history, the measured frame's EASU, the history length,
//      the guides; Bt and B1 are those composited
//   2. U_T: untrained it is Bt bit for bit; any U_T stays within 0.5-1.5 x A; its gradient against central differences; a crop
//   3. its training: deterministic by seed, and it learns
//   4. the study: the splits, the round, the training's choice and C2, the test's arms and verdict, the cache's key, the commands
//
// SABOTAGED, each restored byte-identical: T1 the head's bias 0.1, T3 the gradient without tanh', T4 A unclamped, T6 the history
// length not normalised, T7 the crop's column offset dropped, S1 H1 against B1, S2 C2 unshuffled, S3 the candidate the highest
// validation, S5 the test's truth 512, S6 the test's commit read after -> 1 red each; T2 the hold 0.6, S4 the test seeds onto round
// 69's -> 2 red; T5 the measured frame's EASU left jittered and T8 the reference at the orbit's first eye -> *** 0 RED at first ***,
// then 1 each with the two rows added for them.
// SECTION 162: V162a the candidate typed 2, V162b H1's count typed 19, V162c the test's commit typed 2daaa618, V162d the rule read at
// 10 %, V162f the losses typed 3,4,7,10 -> 1 red each; V162e H1 re-derived against B1 -> 2 red. Each restored byte-identical.
// ROUND 72 (section 167): H1 halfInput one corner -> 3 red, H2 the upsample's centres shifted -> 2, H3 the backward without the
// transpose -> 1, H4 width 8 -> 3, S1 round 72's variant full -> 1, S2 its test seeds onto round 70's -> 1; H5 U_TH's crops at odd
// corners and S3 the study's training without the variant -> *** 0 RED at first ***, then 1 each with the two rows added for them.
// SECTION 170: V170a round 72's candidate typed 2, V170b H72a's count typed 15, V170c the gain typed 0.0644, V170d the test's commit
// typed 670c28bd -> 1 red each. Each restored byte-identical.
// ROUND 84 (section 190), against this gate, denoiseLearnedUpscaleGPU-selfcheck and denoiseScenes-selfcheck, each restored byte-identical:
//   E3 U_TH8's crops at odd corners, E5 U0 graded as U, E6 the kept fraction inverted, E7 round 84 without its baseline, E10 temporalRound(84)
//   round 72's, E15 the odd-crop refusal U_TH's alone -> 1 red each; E8 its R seeds onto round 72's and E9 its seeds not reserved -> 2 red
//   each (here and denoiseScenes-selfcheck); E1 isHalfT 16 wide only -> 4 red; E2 U_TH8 12 wide and E4 shapeOfT's half8 U_TH's shape ->
//   5 red each. This gate's v4909 row pinned UT_VARIANTS to "full,half" and was widened to "full,half,half8" with the variant.
// SECTION 191 (round 84's verdict rows, sabotaged in the committed files and the registration, each restored byte-identical): Y1 the
//   test's cache hits typed 0, Y2 H84a's count typed 22, Y4 a U_TH grade nudged, Y5 seed 2's validation altered in the 1080's net, Y6 one
//   loss altered in the Intel's, Y7 section 191 reading round 85, Y8 it calling P2 held -> 1 red each; Y3 a U_TH8 grade nudged -> 2 red.
// ROUND 87 (section 195), against this gate, denoiseLearnedUpscaleGPU-selfcheck and denoiseScenes-selfcheck, each restored byte-identical:
//   Q5 U_TQ's corner grid by 2, Q6 no refusal of a crop off the 4 grid, Q7 the loss's gradient scaled, Q8 encodeNet and Q9 decodeNet dropping
//   the scale, Q10 round 87's variant half, Q13 temporalRound(87) round 84's -> 1 red each; Q2 upQuarter's taps by 2, Q3 upQuarterT
//   scattering to the wrong tap, Q11 its R seeds onto round 84's, Q12 its seeds not reserved -> 2 red each; Q1 quarterInput over 15 -> 3
//   red; Q19 scaleOfT ignoring the scale -> 6 red; Q4 makeUpscalerT not marking the scale -> 7 red. Writing U_TQ's corners, I first named
//   the grid `step`, which the training loop's own `step` shadowed, so the corners fell on multiples of 2: the corner row was red on the
//   first run and the constant is now `grid`. This gate's v4909 row was widened again, to "full,half,half8,quarter".
// SECTION 196 (round 87's verdict rows, sabotaged in the committed files and the registration, each restored byte-identical): W1 H87a's
//   count typed 15, W2 the test's cache hits typed 0, W4 a U_TH grade nudged, W5 the candidate typed 2, W10 section 196 entering U_TQ for
//   the Intel, W11 it calling P2 held, W13 it dropping the cache -> 1 red each; W3 a U_TQ grade nudged -> 2 red.
// ROUND 89 (section 197), against this gate and denoiseScenes-selfcheck, each restored byte-identical: R1 H2 of U0 against B1, R2 H2 of
//   U under "u0", R3 the paired d reversed, R4 the paired count of U higher, R5 round 89's C1 at 22, R6 its H2 its B1, R9 temporalRound(89)
//   round 87's, R10 the training not refusing a test-only round, R11 the test not passing h2, R12 the bad-h2 refusal dropped -> 1 red each;
//   R7 its R seeds onto round 87's and R8 its seeds not reserved -> 2 red each. The command row was red on its first run from my own regex
//   ([^}]* stopped at the message's ${RD.round}); the regex was fixed, not the command.
// SECTION 198 (round 89's verdict rows, sabotaged in the committed file and the registration, each restored byte-identical): V1 H89a's
//   count typed 40, V2 the cache hits typed 0, V3 the paired count typed 11, V7 the commit typed acac6b49, V8 section 198 calling P4 held,
//   V9 it sending U_TH to the Intel too, V10 it deciding the Intel entry itself -> 1 red each; V6 a Bt grade nudged -> 2 red; V4 a U_TQ
//   grade and V5 a U_TH grade nudged -> 3 red each.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imp = (p) => import(pathToFileURL(path.join(ENG, p)).href);
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const t0 = Date.now();
const T = await imp("render/learnedUpscaleTemporal.mjs"), LT = await imp("render/learnedUpscaleTemporalStudy.mjs"), D = await imp("render/denoiseScenes.mjs");
const { decodeNet } = await imp("render/denoiseDevice.mjs"), { seededRandom } = await imp("brain/convNet.mjs"), { compositeEmitters, toPerceptual } = await imp("render/denoiseUpscale.mjs");
const { emitterRadiance } = await imp("render/denoiseMask.mjs"), { FRAMES } = await imp("render/denoiseTemporal.mjs"), { relMSE } = await imp("render/denoiseStats.mjs");
const net = decodeNet(JSON.parse(fs.readFileSync(path.join(ENG, "render", "denoise-net-r11.json"), "utf8")).net);
const W = 32, o = { W, sppIn: 2, sppRef: 8 };

console.log("1. THE EXAMPLE");
const ex = T.temporalExample("R", 990950, net, { ...o, ref2: true });
{
    const S = D.makeScene("R", 990950), full = emitterRadiance(S, W, W), C = T.UT_CHANNELS, ch = (k) => { const a = new Float64Array(W * W * 3); for (let p = 0; p < W * W; p++) for (let c = 0; c < 3; c++) a[p * 3 + c] = ex.x[p * C + k + c]; return a; };
    const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
    ok("!! UT_CHANNELS 17: Bt's light (0-2) composited IS Bt, the measured frame's EASU (6-8) composited IS B1, bit for bit -- and the unclamped history (3-5) differs from the clamped",
        C === 17 && same(compositeEmitters(ch(0), full), ex.bt) && same(compositeEmitters(ch(6), full), ex.b1) && ch(3).some((v, i) => v !== ch(0)[i]) && same(ex.cov, full.cov));
    let nOk = true, gOk = true; for (let p = 0; p < W * W; p++) { const n = ex.x[p * C + 9] * FRAMES; if (!(n >= 1 && n <= FRAMES)) nOk = false; const d = ex.x[p * C + 16]; if (!(d >= 0 && d < 1)) gOk = false; }
    ok("  ...the history length n / 8 with n in 1..8, the depth d / (1 + d) in [0, 1), the references two different renders", nOk && gOk && ex.ref2.some((v, i) => v !== ex.ref[i]) && ex.W === W && ex.H === W);
    // sabotages T5 (the measured frame's EASU left jittered) and T8 (the reference at the orbit's first eye) went 0 red before these
    // two rows: every row read the example's own channels, which agreed with themselves either way
    const { render } = await imp("physics/render/pathTracer.mjs"), { cameraPath } = await imp("render/denoiseTemporal.mjs"), TU = await imp("render/denoiseTemporalUpscale.mjs");
    const { denoise } = await imp("render/denoiseNet.mjs"), { upscale, fillEmitters } = await imp("render/denoiseUpscale.mjs"), { emitterCoverage, withMask } = await imp("render/denoiseMask.mjs");
    const rs = TU.temporalUpscaleSeeds(990950), path8 = cameraPath(S), j = TU.JITTER[FRAMES - 1], w = W / 2, eye = path8.eyes[FRAMES - 1];
    const opt = (ww, spp, sd, e, off) => ({ w: ww, h: ww, spp, seed: sd, rgb: true, eye: e, look: S.look, up: S.up, fovDeg: S.fovDeg, sky: S.sky, pixelOffset: off });
    const inp = render(S.scene, opt(w, 2, rs.half[FRAMES - 1], eye, j)), gb = D.guideBuffers({ ...S, eye }, w, w, j), cv = emitterCoverage({ ...S, eye }, w, w, j);
    const easuLast = upscale(fillEmitters(denoise(net, withMask(D.inputChannels(inp, gb.albedo, gb.normal, w, w), cv), w, w).y, cv, w, w), w, w, W, W, "easu");
    ok("!! channels 6-8 are the measured frame's EASU moved to the unjittered grid -- shiftResample by twice its jitter -- re-derived here from its own render",
        same(ch(6), TU.shiftResample(easuLast, W, W, ...TU.halfShift(j))) && !same(ch(6), easuLast));
    ok("!! the references are traced at the measured frame's eye -- the orbit's last, the scene's own -- unjittered, with the round's own seeds",
        eye.every((v, i) => v === S.eye[i]) && same(ex.ref, render(S.scene, opt(W, 8, rs.ref, S.eye, null))) && same(ex.ref2, render(S.scene, opt(W, 8, rs.ref2, S.eye, null))));
    let threw = null; try { T.temporalExample("R", 73000, net, o); } catch (e) { threw = e.message; }
    ok("!! a dataset seed without harvest is refused before anything is rendered", /seed 73000 is a dataset seed/.test(threw || ""), threw);
}

console.log("\n2. U_T");
{
    const u0 = T.makeUpscalerT(4), r0 = T.temporalUpscale(u0, ex.x, W, W);
    ok("!! an untrained U_T -- the head zero -- is Bt exactly: its chain bit for bit Bt's; three layers of 32, a 3-channel head, the hold 0.5",
        T.temporalChain(u0, ex).every((v, i) => Object.is(v, ex.bt[i])) && T.UT_SHAPE[0][0] === 17 && T.UT_SHAPE[0][1] === 32 && T.UT_SHAPE[3][1] === 3 && T.UT_SCALE === 0.5 && r0.r.every((v) => v === 0));
    const nt = T.makeUpscalerT(5);
    nt.layers.forEach((L, li) => { const r = seededRandom(60 + li); for (let i = 0; i < L.W.length; i++) L.W[i] += 0.3 * (r.u() - 0.5); for (let i = 0; i < L.b.length; i++) L.b[i] += 0.3 * (r.u() - 0.5); });
    const q = T.temporalUpscale(nt, ex.x, W, W);
    let held = true; for (let p = 0; p < W * W; p++) for (let c = 0; c < 3; c++) { const a = ex.x[p * 17 + c], k = q.y[p * 3 + c] / a; if (a > 0 && !(k >= 0.5 - 1e-12 && k <= 1.5 + 1e-12 && Math.abs(k - (1 + 0.5 * Math.tanh(q.r[p * 3 + c]))) < 1e-12)) held = false; }
    ok("!! any U_T's pixel is A's times 1 + 0.5 tanh(r): within half and one and a half of the accumulation on every channel", held && q.r.some((v) => Math.abs(v) > 0.05));
    // the gradient on a synthetic 8 x 8 frame: random inputs, a reference, light sources on some pixels
    const r = seededRandom(7), n = 64, x = Float64Array.from({ length: n * 17 }, () => r.u()), ref = Float64Array.from({ length: n * 3 }, () => 2 * r.u()), cov = new Float64Array(n), E = new Float64Array(n * 3);
    for (let p = 0; p < n; p += 7) { cov[p] = 0.4; for (let c = 0; c < 3; c++) E[p * 3 + c] = 0.6; }
    const G = T.temporalLoss(nt, x, 8, 8, ref, cov, E), L = () => T.temporalLoss(nt, x, 8, 8, ref, cov, E).loss;
    let worst = 0;
    for (const [li, wi] of [[0, 9], [0, 16 * 9 + 2], [1, 500], [2, 3000], [3, 5], [3, 70]]) { const Wt = nt.layers[li].W, keep = Wt[wi], e = 1e-5; Wt[wi] = keep + e; const a1 = L(); Wt[wi] = keep - e; const b1 = L(); Wt[wi] = keep;
        const fd = (a1 - b1) / (2 * e), an = G.grads[li].dW[wi]; worst = Math.max(worst, Math.abs(fd - an) / Math.max(1e-9, Math.abs(fd) + Math.abs(an))); }
    ok("!! U_T's gradient, through the composite, the transfer and the hold, matches central differences in every layer within 1e-5 relative", worst < 1e-5, `worst ${worst.toExponential(2)}`);
    const Cw = T.temporalCrop(ex, 0, 0, W), Gw = T.temporalLoss(nt, ex.x, W, W, ex.ref, ex.cov, ex.E), Gc = T.temporalLoss(nt, Cw.x, W, W, Cw.ref, Cw.cov, Cw.E);
    const C4 = T.temporalCrop(ex, 5, 9, 8);
    ok("  a crop of the whole frame gives the whole frame's loss and gradients; a crop's pixel is the frame's at its offset",
        Gc.loss === Gw.loss && Gc.grads.every((g, i) => g.dW.every((v, j) => v === Gw.grads[i].dW[j])) && C4.x[(2 * 8 + 3) * 17 + 4] === ex.x[((9 + 2) * W + 5 + 3) * 17 + 4] && C4.ref[(2 * 8 + 3) * 3] === ex.ref[((9 + 2) * W + 8) * 3]);
}

console.log("\n3. TRAINING");
const seqs = [0, 1, 2, 3].map((i) => T.temporalExample(i % 2 ? "C" : "R", 990951 + i, net, o));
{
    const a = T.trainTemporal(seqs, { seed: 3, steps: 6, batch: 2, crop: 16 }), b = T.trainTemporal(seqs, { seed: 3, steps: 6, batch: 2, crop: 16 });
    ok("  U_T trains deterministically by seed", a.net.layers.every((L, i) => L.W.every((v, j) => Object.is(v, b.net.layers[i].W[j]))));
    const long = T.trainTemporal(seqs, { seed: 2, steps: 150, batch: 2, crop: 16 }), m = (xs) => xs.reduce((q, v) => q + v, 0) / xs.length;
    const fit = seqs.map((e) => relMSE(Float64Array.from(T.temporalChain(long.net, e), toPerceptual), Float64Array.from(e.ref, toPerceptual))), bt = seqs.map((e) => relMSE(Float64Array.from(e.bt, toPerceptual), Float64Array.from(e.ref, toPerceptual)));
    ok("!! it learns: 150 steps on four sequences bring their loss below Bt's on the mean -- the training moves it off its start",
        m(fit) < m(bt) && T.temporalCorrection(long.net, seqs[0]) > 1e-3, `${m(fit).toExponential(3)} against Bt's ${m(bt).toExponential(3)}`);
    let bad = null; try { T.trainTemporal(seqs, { seed: 1, steps: 1, crop: 64 }); } catch (e) { bad = e.message; }
    ok("  ...and a crop larger than the frames is refused", /crop no larger/.test(bad || ""));
}

console.log("\n4. THE STUDY");
{
    const S = D.SPLITS_UPSCALE_TEMPORAL, R = LT.ROUND_UPSCALE_TEMPORAL, earlier = new Set([D.SPLITS_UPSCALE_LEARNED, D.SPLITS_UPSCALE_LEARNED_67, D.SPLITS_UPSCALE_LEARNED_68, D.SPLITS_UPSCALE_LEARNED_69].flatMap((x) => x.T1.seeds));
    ok("!! SPLITS_UPSCALE_TEMPORAL and the round are section 161's: round 65's training and validation scenes, 24 new test scenes (73000-73011 R, 74000-74011 C), 256 x 256, 4 samples in, 512 for training and 2048 for the test, C1 at 22, H1's 1 % rule, its own two files",
        S.train === D.SPLITS_UPSCALE_LEARNED.train && S.val === D.SPLITS_UPSCALE_LEARNED.val && S.T1.seeds.slice(0, 12).every((x, i) => x === 73000 + i && S.T1.families[i] === "R") &&
        S.T1.seeds.slice(12).every((x, i) => x === 74000 + i && S.T1.families[12 + i] === "C") && S.T1.seeds.every((x) => D.isDatasetSeed(x) && !earlier.has(x)) &&
        R.splits === S && R.image === 256 && R.sppIn === 4 && R.sppRef === 512 && R.sppRefTest === 2048 && R.c1Min === 22 && R.minGain === 0.01 && R.round === 70 &&
        R.net === "render/upscale-net-r70.json" && R.results === "render/denoise-results-upscale-temporal-r70.json");
    const mini = Object.freeze({ train: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C", "R", "C"]), seeds: Object.freeze([990951, 990952, 990953, 990954]) }),
                                 val: Object.freeze({ family: "R", families: Object.freeze(["R"]), seeds: Object.freeze([990955]) }),
                                 T1: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C"]), seeds: Object.freeze([990950, 990956]) }) });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ut70-")), { openCache } = await imp("render/denoiseCache.mjs");
    const c1 = openCache(dir, { t: 70 }), tr = LT.runTemporalTraining({ splits: mini, net, ...o, seeds: [1, 2], train: { steps: 6, batch: 2, crop: 16 }, cache: c1 });
    const best = tr.runs.find((r) => r.seed === tr.candidate), again = T.trainTemporal(seqs, { seed: best.seed, steps: 6, batch: 2, crop: 16 });
    ok("!! the training: each seed's U_T is trainTemporal's on the training sequences bit for bit, the candidate the lowest validation loss, C2 on the candidate's seed and differing from it",
        best.valMean === Math.min(...tr.runs.map((r) => r.valMean)) && again.net.layers.every((L, i) => L.W.every((v, j) => Object.is(v, best.net.layers[i].W[j]))) &&
        tr.c2.seed === tr.candidate && tr.c2.net.layers[0].W.some((v, j) => v !== best.net.layers[0].W[j]) && tr.config.shape === T.UT_SHAPE && c1.misses === 5);
    const c2 = openCache(dir, { t: 70 }), out = LT.runTemporalTest({ splits: mini, net, U: best.net, Uc2: tr.c2.net, ...o, c1Min: 2, cache: c2 }), g = (y) => relMSE(Float64Array.from(y, toPerceptual), Float64Array.from(ex.ref, toPerceptual));
    ok("!! the test: every table is its arm's display-space relMSE bit for bit -- U_T's chain, Bt, B1, the noisy floor, C2's U_T, the second reference -- and P4's correction",
        Object.is(out.tables.U[0], g(T.temporalChain(best.net, ex))) && Object.is(out.tables.bt[0], g(ex.bt)) && Object.is(out.tables.b1[0], g(ex.b1)) && Object.is(out.tables.noisy[0], g(ex.noisy)) &&
        Object.is(out.tables.c2[0], g(T.temporalChain(tr.c2.net, ex))) && Object.is(out.tables.floor[0], g(ex.ref2)) && Object.is(out.secondary.correction[0], T.temporalCorrection(best.net, ex)) && c2.misses === 2 && c2.hits === 0,
        `cache: ${c2.misses} rendered (the test's sequences carry a second reference, so none is a training record)`);
    const { effects } = await imp("render/denoiseStats.mjs"), mean = (xs) => xs.reduce((q, v) => q + v, 0) / xs.length;
    ok("!! H1 is U_T against Bt and H2 U_T against B1, table by table; C2 cited as round 70's; the 1 % rule's figure is 1 - mean(U_T) / mean(Bt)",
        Math.abs(out.verdict.hypotheses.H1.meanD - mean(effects(out.tables.bt, out.tables.U))) < 1e-15 && Math.abs(out.verdict.hypotheses.H2.meanD - mean(effects(out.tables.b1, out.tables.U))) < 1e-15 &&
        out.verdict.controls.C2.citedFrom === 70 && out.secondary.gainOverBt === 1 - mean(out.tables.U) / mean(out.tables.bt) && out.determinism === true);
    fs.rmSync(dir, { recursive: true, force: true });
    const base = { W: 32, sppIn: 2, sppRef: 4, ref2: false, harvest: false }, k0 = LT.temporalKey("R", 1, base);
    ok("  the cache's key names everything a sequence depends on, and is not the single-frame rounds' key",
        [LT.temporalKey("C", 1, base), LT.temporalKey("R", 2, base), LT.temporalKey("R", 1, { ...base, W: 64 }), LT.temporalKey("R", 1, { ...base, sppIn: 4 }), LT.temporalKey("R", 1, { ...base, sppRef: 8 }),
         LT.temporalKey("R", 1, { ...base, ref2: true }), LT.temporalKey("R", 1, { ...base, harvest: true })].every((k, i, all) => k !== k0 && all.indexOf(k) === i) && k0.startsWith("upscale-temporal-"));
    const cli = fs.readFileSync(path.join(ENG, "tools/denoiseStudy.mjs"), "utf8"), br = (flag) => { const b0 = cli.indexOf(`} else if (args.includes("${flag}")) {`); return b0 >= 0 ? cli.slice(b0, cli.indexOf("} else if (", b0 + 10)).replace(/\/\/.*$/gm, "") : ""; };
    const a = br("--harvest-upscale-temporal-train"), b = br("--harvest-upscale-temporal-test");
    // round 77 (section 176): the test's call is (RD.moving ? LT.runMovingTest : LT.runTemporalTest)(...) since that round, so the order
    // row reads that call site; the start commit still has to come first. movingScenes-selfcheck holds the dispatch itself.
    ok("!! --harvest-upscale-temporal-train: the round's splits and samples under harvest, the start commit read before it runs, its own file never overwritten, every seed's net and C2's, the shipped sha-256",
        /LT\.runTemporalTraining\(\{ splits: RD\.splits, W: RD\.image, sppIn: RD\.sppIn, sppRef: RD\.sppRef, net: decodeNet\(shipped\.net\), harvest: true, cache,/.test(a) && /path\.join\(ENG, RD\.net\)/.test(a) &&
        /existsSync\(file\)/.test(a) && a.indexOf("startCommit = git(") >= 0 && a.indexOf("startCommit = git(") < a.indexOf("LT.runTemporalTraining(") && /commit: startCommit/.test(a) && /c2: \{/.test(a) && /sha256/.test(a) && !/verdict/.test(a));
    ok("!! --harvest-upscale-temporal-test: the committed training file's candidate and C2, the test's 2048-sample truth under harvest, its own file never overwritten, both commits",
        /tr\.runs\.find\(\(x\) => x\.seed === tr\.candidate\)/.test(b) && /Uc2: decodeNet\(tr\.c2\.net\)/.test(b) && /sppRef: RD\.sppRefTest/.test(b) && /harvest: true/.test(b) && /path\.join\(ENG, RD\.results\)/.test(b) &&
        /existsSync\(file\)/.test(b) && b.indexOf("startCommit = git(") >= 0 && b.indexOf("startCommit = git(") < b.indexOf("LT.runTemporalTest)(") && /out\.commit = startCommit;/.test(b) && /commit: tr\.commit/.test(b));
}

console.log("\n5. SECTION 162: ROUND 70's COMMITTED HARVESTS, READ BACK -- U_T BEAT Bt");
{
    const R = LT.ROUND_UPSCALE_TEMPORAL, tr = JSON.parse(fs.readFileSync(path.join(ENG, R.net), "utf8")), res = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), Tb = res.tables;
    const vals = tr.runs.map((r) => r.valMean), mean = (a) => a.reduce((q, v) => q + v, 0) / a.length;
    ok("!! round 70's training file: 512-sample targets at 256 x 256, the candidate seed 1 with the lowest validation loss (1.637e-3), at 2daaa618",
        tr.round === 70 && tr.config.sppRef === 512 && tr.config.W === 256 && tr.candidate === 1 && tr.commit === "2daaa618" && tr.runs.length === 3 &&
        tr.runs.find((r) => r.seed === 1).valMean === Math.min(...vals) && Math.abs(vals[0] - 1.6371e-3) < 5e-8 && tr.c2.seed === 1);
    const { verdict } = await imp("render/denoiseStats.mjs");
    const again = verdict({ sets: { H1: { noisy: Tb.noisy, filter: Tb.bt, net: [Tb.U], floor: Tb.floor }, H2: { noisy: Tb.noisy, filter: Tb.b1, net: [Tb.U], floor: Tb.floor } }, shuffled: null,
        c2Prior: { round: 70, meanD: res.verdict.controls.C2.meanD, ok: res.verdict.controls.C2.ok }, determinism: res.determinism, seedsDistinct: true, test: "signflip", c1Of: "candidate", c1Min: 22 });
    const H1 = again.hypotheses.H1, H2 = again.hypotheses.H2;
    ok("!! *** section 162: verdict() over the committed tables gives the file's verdict -- REPORTED, every control held, H1 SUPPORTED (20 of 24, p 7.0e-6), H2 supported (22 of 24, p 4.8e-7) ***",
        again.run === "reported" && res.verdict.run === "reported" && H1.status === "supported" && H2.status === "supported" && H1.k === 20 && H2.k === 22 &&
        Math.abs(H1.p - 0.000006973743438720703) < 1e-15 && Math.abs(H2.p - 4.76837158203125e-7) < 1e-15 && H1.c1.netWins === 24 && H1.c3.nearFloor === 0 && res.verdict.controls.C2.ok === true &&
        res.round === 70 && res.commit === "a621735c" && res.trained.candidate === 1 && res.trained.commit === "2daaa618", `H1 ${H1.k}/24 p ${H1.p.toExponential(2)}; H2 ${H2.k}/24`);
    const gain = 1 - mean(Tb.U) / mean(Tb.bt);
    ok("!! *** ...and section 161's 1 % rule is MET: U_T's mean display relMSE 1.7503e-3 against Bt's 1.9373e-3, 9.65 % below -- inside P2's 1-10 % ***",
        gain >= R.minGain && Math.abs(gain - 0.09653) < 5e-5 && Math.abs(res.secondary.gainOverBt - gain) < 1e-15 && Math.abs(mean(Tb.U) - 1.7503e-3) < 5e-8 && Math.abs(mean(Tb.bt) - 1.9373e-3) < 5e-8,
        `${(100 * gain).toFixed(2)} % below Bt`);
    const z = res.secondary.correction;
    ok("!! P4 held: the mean correction 0.66 % of Bt (0.11-1.95 % by scene) -- small, and not collapsed",
        z.length === 24 && Math.abs(mean(z) - 0.006603) < 1e-5 && Math.min(...z) > 0.0011 && Math.max(...z) < 0.0196);
    const d = H1.d, gR = 1 - mean(Tb.U.slice(0, 12)) / mean(Tb.bt.slice(0, 12)), gC = 1 - mean(Tb.U.slice(12)) / mean(Tb.bt.slice(12));
    ok("  descriptively: U_T won all 12 C scenes (11.5 % below Bt) and 8 of 12 R (3.2 %); its four losses are R 73003, 73004, 73007, 73011, each by under 2 %",
        d.slice(12).every((x) => x > 0) && d.slice(0, 12).filter((x) => x > 0).length === 8 && Math.abs(gC - 0.1153) < 5e-4 && Math.abs(gR - 0.0319) < 5e-4 &&
        d.map((x, i) => (x < 0 ? i : -1)).filter((i) => i >= 0).join() === "3,4,7,11" && d.every((x) => x > -0.02));
}

console.log("\n6. ROUND 72 (section 167): U_TH -- THE NETWORK AT HALF SIZE AND 16 WIDE");
{
    const C = T.UT_CHANNELS, hw = W / 2, xh = T.halfInput(ex.x, W, W), p = 5 * hw + 7, k = 9;
    const avg = (ex.x[((10) * W + 14) * C + k] + ex.x[((10) * W + 15) * C + k] + ex.x[((11) * W + 14) * C + k] + ex.x[((11) * W + 15) * C + k]) / 4;
    ok("!! halfInput averages each of the 17 channels over its 2 x 2 block: half pixel (7, 5) is full (14-15, 10-11)", xh.length === hw * hw * C && xh[p * C + k] === avg);
    const r = { u: (() => { let s7 = 11; return () => ((s7 = (s7 * 1103515245 + 12345) >>> 0) >>> 8) / 16777216 - 0.5; })() };
    const a = Float64Array.from({ length: 6 * 5 * 3 }, r.u), gF = Float64Array.from({ length: 12 * 10 * 3 }, r.u), ua = T.upHalf(a, 6, 5), tg = T.upHalfT(gF, 6, 5);
    let lhs = 0, rhs = 0; for (let i = 0; i < ua.length; i++) lhs += ua[i] * gF[i]; for (let i = 0; i < a.length; i++) rhs += a[i] * tg[i];
    const flat = T.upHalf(Float64Array.from({ length: 6 * 5 * 3 }, () => 0.7), 6, 5);
    ok("!! upHalf is bilinear at pixel centres, edges clamped (a flat field stays flat), and upHalfT is its transpose: <up a, g> = <a, up^T g>",
        Math.abs(lhs - rhs) < 1e-12 && flat.every((v) => Math.abs(v - 0.7) < 1e-15) && ua.length === 12 * 10 * 3, `${lhs.toExponential(6)} against ${rhs.toExponential(6)}`);
    const u0 = T.makeUpscalerT(4, "half");
    ok("!! an untrained U_TH is Bt exactly; it is three 3 x 3 layers of 16 and a 3-channel head, run at half size, and isHalfT tells it from U_T",
        T.temporalChain(u0, ex).every((v, i) => Object.is(v, ex.bt[i])) && T.UTH_SHAPE.map((l) => `${l[0]}-${l[1]}`).join() === "17-16,16-16,16-16,16-3" && T.isHalfT(u0) && !T.isHalfT(T.makeUpscalerT(4)) &&
        T.temporalUpscale(u0, ex.x, W, W).rh.length === hw * hw * 3);
    const nh = T.makeUpscalerT(5, "half");
    nh.layers.forEach((L, li) => { const q = seededRandom(80 + li); for (let i = 0; i < L.W.length; i++) L.W[i] += 0.3 * (q.u() - 0.5); for (let i = 0; i < L.b.length; i++) L.b[i] += 0.3 * (q.u() - 0.5); });
    const G = T.temporalLoss(nh, ex.x, W, W, ex.ref, ex.cov, ex.E), Lf = () => T.temporalLoss(nh, ex.x, W, W, ex.ref, ex.cov, ex.E).loss;
    let worst = 0;
    for (const [li, wi] of [[0, 9], [0, 17 * 9 + 2], [1, 200], [2, 1000], [3, 5], [3, 40]]) { const Wt = nh.layers[li].W, keep = Wt[wi], e = 1e-5; Wt[wi] = keep + e; const a1 = Lf(); Wt[wi] = keep - e; const b1 = Lf(); Wt[wi] = keep;
        const fd = (a1 - b1) / (2 * e), an = G.grads[li].dW[wi]; worst = Math.max(worst, Math.abs(fd - an) / Math.max(1e-9, Math.abs(fd) + Math.abs(an))); }
    ok("!! U_TH's gradient, through the hold, the upsample (its transpose) and the half-size network, matches central differences within 1e-5 relative", worst < 1e-5, `worst ${worst.toExponential(2)}`);
    const a2 = T.trainTemporal(seqs, { seed: 3, steps: 6, batch: 2, crop: 16, variant: "half" }), b2 = T.trainTemporal(seqs, { seed: 3, steps: 6, batch: 2, crop: 16, variant: "half" });
    let odd = null; try { T.trainTemporal(seqs, { seed: 1, steps: 1, crop: 15, variant: "half" }); } catch (e) { odd = e.message; }
    ok("  U_TH trains deterministically by seed, on even crops at even corners (an odd crop refused)", a2.net.layers.every((L, i) => L.W.every((v, j) => Object.is(v, b2.net.layers[i].W[j]))) && T.isHalfT(a2.net) && /even crops/.test(odd || ""));
    // sabotage H5 (U_TH's crops at odd corners) went 0 red before this row: the training stayed deterministic and still learned
    const corners = []; T.trainTemporal(seqs, { seed: 4, steps: 20, batch: 2, crop: 16, variant: "half", onCrop: (cx, cy) => corners.push(cx, cy) });
    ok("  ...every U_TH crop corner is even, so a crop's 2 x 2 blocks are the frame's own, and the corners reach the frame's far edge",
        corners.length === 80 && corners.every((v) => v % 2 === 0 && v >= 0 && v <= W - 16) && corners.some((v) => v > 0));
    const long = T.trainTemporal(seqs, { seed: 2, steps: 150, batch: 2, crop: 16, variant: "half" }), m = (xs) => xs.reduce((q2, v) => q2 + v, 0) / xs.length;
    const g2 = (y, e) => relMSE(Float64Array.from(y, toPerceptual), Float64Array.from(e.ref, toPerceptual));
    const fit = seqs.map((e) => g2(T.temporalChain(long.net, e), e)), bt = seqs.map((e) => g2(e.bt, e));
    ok("!! ...and it learns: 150 steps on four sequences bring their loss below Bt's on the mean", m(fit) < m(bt), `${m(fit).toExponential(3)} against Bt's ${m(bt).toExponential(3)}`);
    // sabotage S3 (the study's training ignoring the variant) went 0 red before this row: only round 70's variant had been run through it
    const miniH = Object.freeze({ train: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C"]), seeds: Object.freeze([990951, 990952]) }),
                                  val: Object.freeze({ family: "R", families: Object.freeze(["R"]), seeds: Object.freeze([990955]) }) });
    const th = LT.runTemporalTraining({ splits: miniH, net, ...o, seeds: [1], train: { steps: 4, batch: 2, crop: 16 }, variant: "half" });
    ok("!! the study's training under round 72's variant trains U_TH for every seed and C2, and records the variant and its shape",
        th.runs.every((q) => T.isHalfT(q.net)) && T.isHalfT(th.c2.net) && th.config.variant === "half" && th.config.shape === T.UTH_SHAPE);
    const R72 = LT.ROUND_UPSCALE_TEMPORAL_72, S72 = D.SPLITS_UPSCALE_TEMPORAL_72, prev = new Set([...D.SPLITS_UPSCALE_TEMPORAL.T1.seeds, ...D.SPLITS_UPSCALE_LEARNED_69.T1.seeds]);
    let bad = null; try { LT.temporalRound(71); } catch (e) { bad = e.message; }
    ok("!! ROUND_UPSCALE_TEMPORAL_72: U_TH's variant, round 70's training and samples, 24 new test scenes (75000-75011 R, 76000-76011 C), the 1 % rule, its own two files; temporalRound 70 / 72, 71 refused",
        R72.variant === "half" && R72.round === 72 && R72.splits === S72 && S72.train === D.SPLITS_UPSCALE_LEARNED.train && S72.T1.seeds.slice(0, 12).every((x, i) => x === 75000 + i && S72.T1.families[i] === "R") &&
        S72.T1.seeds.slice(12).every((x, i) => x === 76000 + i && S72.T1.families[12 + i] === "C") && S72.T1.seeds.every((x) => D.isDatasetSeed(x) && !prev.has(x)) &&
        ["image", "sppIn", "sppRef", "sppRefTest", "c1Min", "minGain", "seeds", "train"].every((key) => R72[key] === LT.ROUND_UPSCALE_TEMPORAL[key]) && LT.ROUND_UPSCALE_TEMPORAL.variant === "full" &&
        R72.net === "render/upscale-net-r72.json" && R72.results === "render/denoise-results-upscale-temporal-r72.json" && LT.temporalRound(72) === R72 && LT.temporalRound(null) === LT.ROUND_UPSCALE_TEMPORAL && /no temporal round 71/.test(bad || ""));
    const cli = fs.readFileSync(path.join(ENG, "tools/denoiseStudy.mjs"), "utf8"), br = (flag) => { const b0 = cli.indexOf(`} else if (args.includes("${flag}")) {`); return b0 >= 0 ? cli.slice(b0, cli.indexOf("} else if (", b0 + 10)).replace(/\/\/.*$/gm, "") : ""; };
    const ta = br("--harvest-upscale-temporal-train"), tb = br("--harvest-upscale-temporal-test");
    ok("!! both temporal commands take --round (LT.temporalRound), the training hands on the round's variant, the test its round for C2's citation",
        /RD = LT\.temporalRound\(/.test(ta) && /variant: RD\.variant/.test(ta) && /RD = LT\.temporalRound\(/.test(tb) && /round: RD\.round, harvest: true/.test(tb));
}

console.log("\n6b. ROUND 84 (section 190): U_TH8 -- U_TH AT 8 WIDE");
{
    const hw = W / 2, u0 = T.makeUpscalerT(4, "half8");
    ok("!! an untrained U_TH8 is Bt exactly; it is three 3 x 3 layers of 8 and a 1 x 1 3-channel head at half size, the half-size kind; shapeOfT names each variant's shape",
        T.temporalChain(u0, ex).every((v, i) => Object.is(v, ex.bt[i])) && T.UTH8_WIDTH === 8 && T.UTH8_SHAPE.map((l) => `${l[0]}-${l[1]}-${l[3] ?? 3}`).join() === "17-8-3,8-8-3,8-8-3,8-3-1" &&
        u0.layers.map((L) => `${L.Cin}-${L.Cout}-${L.k}`).join() === "17-8-3,8-8-3,8-8-3,8-3-1" && T.isHalfT(u0) && T.temporalUpscale(u0, ex.x, W, W).rh.length === hw * hw * 3 &&
        T.shapeOfT("half8") === T.UTH8_SHAPE && T.shapeOfT("half") === T.UTH_SHAPE && T.shapeOfT("full") === T.UT_SHAPE && Object.isFrozen(T.UTH8_SHAPE));
    const nh = T.makeUpscalerT(5, "half8");
    nh.layers.forEach((L, li) => { const qq = seededRandom(180 + li); for (let i = 0; i < L.W.length; i++) L.W[i] += 0.3 * (qq.u() - 0.5); for (let i = 0; i < L.b.length; i++) L.b[i] += 0.3 * (qq.u() - 0.5); });
    const G = T.temporalLoss(nh, ex.x, W, W, ex.ref, ex.cov, ex.E), Lf = () => T.temporalLoss(nh, ex.x, W, W, ex.ref, ex.cov, ex.E).loss;
    let worst = 0;
    for (const [li, wi] of [[0, 9], [0, 17 * 9 + 2], [1, 100], [2, 300], [3, 5], [3, 20]]) { const Wt = nh.layers[li].W, keep = Wt[wi], e = 1e-5; Wt[wi] = keep + e; const a1 = Lf(); Wt[wi] = keep - e; const b1 = Lf(); Wt[wi] = keep;
        const fd = (a1 - b1) / (2 * e), an = G.grads[li].dW[wi]; worst = Math.max(worst, Math.abs(fd - an) / Math.max(1e-9, Math.abs(fd) + Math.abs(an))); }
    ok("!! U_TH8's gradient matches central differences within 1e-5 relative", worst < 1e-5, `worst ${worst.toExponential(2)}`);
    const a2 = T.trainTemporal(seqs, { seed: 3, steps: 6, batch: 2, crop: 16, variant: "half8" }), b2 = T.trainTemporal(seqs, { seed: 3, steps: 6, batch: 2, crop: 16, variant: "half8" }), corners = [];
    T.trainTemporal(seqs, { seed: 4, steps: 20, batch: 2, crop: 16, variant: "half8", onCrop: (cx, cy) => corners.push(cx, cy) });
    let odd = null; try { T.trainTemporal(seqs, { seed: 1, steps: 1, crop: 15, variant: "half8" }); } catch (e) { odd = e.message; }
    ok("!! U_TH8 trains deterministically by seed, 8 wide, at even corners reaching the far edge, an odd crop refused",
        a2.net.layers.every((L, i) => L.W.every((v, j) => Object.is(v, b2.net.layers[i].W[j]))) && a2.net.layers[0].Cout === 8 && corners.length === 80 && corners.every((v) => v % 2 === 0 && v >= 0 && v <= W - 16) && corners.some((v) => v > 0) && /even crops/.test(odd || ""));
    const long = T.trainTemporal(seqs, { seed: 2, steps: 150, batch: 2, crop: 16, variant: "half8" }), m = (xs) => xs.reduce((q2, v) => q2 + v, 0) / xs.length;
    const g2 = (y, e) => relMSE(Float64Array.from(y, toPerceptual), Float64Array.from(e.ref, toPerceptual));
    ok("!! ...and it learns: 150 steps on four sequences bring their loss below Bt's on the mean", m(seqs.map((e) => g2(T.temporalChain(long.net, e), e))) < m(seqs.map((e) => g2(e.bt, e))));
    const miniH = Object.freeze({ train: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C"]), seeds: Object.freeze([990951, 990952]) }),
                                  val: Object.freeze({ family: "R", families: Object.freeze(["R"]), seeds: Object.freeze([990955]) }) });
    const th = LT.runTemporalTraining({ splits: miniH, net, ...o, seeds: [1], train: { steps: 4, batch: 2, crop: 16 }, variant: "half8" });
    ok("!! the study's training under round 84's variant trains U_TH8 for every seed and C2, and records the variant and its shape",
        th.runs.every((qq) => qq.net.layers[0].Cout === 8) && th.c2.net.layers[0].Cout === 8 && th.config.variant === "half8" && th.config.shape === T.UTH8_SHAPE);
    // the test with round 72's U_TH beside: U0 graded on every scene, H1 still U against Bt; without U0 the output is round 72's shape
    const miniT = Object.freeze({ T1: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C"]), seeds: Object.freeze([990956, 990957]) }) });
    const Ua = th.runs[0].net, U0 = T.makeUpscalerT(9, "half"); U0.layers[3].b[0] = 0.2;
    const te = LT.runTemporalTest({ splits: miniT, net, U: Ua, Uc2: th.c2.net, U0, ...o, sppRef: 8, round: 84, c1Min: 0 }), t0n = LT.runTemporalTest({ splits: miniT, net, U: Ua, Uc2: th.c2.net, ...o, sppRef: 8, round: 84, c1Min: 0 });
    const mm = (xs) => xs.reduce((q2, v) => q2 + v, 0) / xs.length, es = miniT.T1.seeds.map((sd, i) => T.temporalExample(miniT.T1.families[i], sd, net, { ...o, sppRef: 8, ref2: true }));
    const { gradeDisplay } = await imp("render/learnedUpscaleStudy.mjs"), u0g = es.map((e) => gradeDisplay(T.temporalChain(U0, e), e)), sec = te.secondary;
    ok("!! round 84's test grades round 72's U_TH (U0) beside U_TH8 on every scene, H1 still U against Bt; the gains re-derive (U0's over Bt, U_TH8's as a fraction of it, U_TH8 against U0); without U0 none of it",
        te.tables.U0.every((v, i) => Object.is(v, u0g[i])) && te.tables.U.every((v, i) => Object.is(v, t0n.tables.U[i])) && te.verdict.hypotheses.H1.d.every((v, i) => Object.is(v, t0n.verdict.hypotheses.H1.d[i])) &&
        sec.u0GainOverBt === 1 - mm(te.tables.U0) / mm(te.tables.bt) && sec.keep === sec.gainOverBt / sec.u0GainOverBt && sec.overU0 === 1 - mm(te.tables.U) / mm(te.tables.U0) &&
        !("U0" in t0n.tables) && !("keep" in t0n.secondary) && !("u0GainOverBt" in t0n.secondary));
    const R84 = LT.ROUND_UPSCALE_TEMPORAL_84, S84 = D.SPLITS_UPSCALE_TEMPORAL_84, R72 = LT.ROUND_UPSCALE_TEMPORAL_72;
    const prev = new Set([...D.SPLITS_UPSCALE_TEMPORAL.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.T1.seeds, ...D.SPLITS_UPSCALE_LIGHTS.T1.seeds, ...D.SPLITS_UPSCALE_SAMPLING.T1.seeds]);
    ok("!! ROUND_UPSCALE_TEMPORAL_84: U_TH8's variant, round 72's training, validation and samples, 24 new test scenes (91000-91011 R, 92000-92011 C), round 72's U_TH as its baseline, its own two files; temporalRound 84",
        R84.variant === "half8" && R84.round === 84 && R84.splits === S84 && S84.train === D.SPLITS_UPSCALE_TEMPORAL_72.train && S84.val === D.SPLITS_UPSCALE_TEMPORAL_72.val &&
        S84.T1.seeds.slice(0, 12).every((x, i) => x === 91000 + i && S84.T1.families[i] === "R") && S84.T1.seeds.slice(12).every((x, i) => x === 92000 + i && S84.T1.families[12 + i] === "C") &&
        S84.T1.seeds.every((x) => D.isDatasetSeed(x) && !prev.has(x)) && ["image", "sppIn", "sppRef", "sppRefTest", "c1Min", "minGain", "seeds", "train", "test"].every((key) => R84[key] === R72[key]) &&
        R84.baseline === "render/upscale-net-r72.json" && !R84.moving && R84.net === "render/upscale-net-r84.json" && R84.results === "render/denoise-results-upscale-temporal-r84.json" && LT.temporalRound(84) === R84);
    const cli = fs.readFileSync(path.join(ENG, "tools/denoiseStudy.mjs"), "utf8"), br = (flag) => { const b0 = cli.indexOf(`} else if (args.includes("${flag}")) {`); return b0 >= 0 ? cli.slice(b0, cli.indexOf("} else if (", b0 + 10)).replace(/\/\/.*$/gm, "") : ""; };
    const tb = br("--harvest-upscale-temporal-test");
    ok("  the test command loads the round's baseline (round 72's candidate) as U0 and hands it to the runner, recording which file and commit it came from",
        /const b0 = RD\.baseline \? JSON\.parse/.test(tb) && /U0 = b0 \? decodeNet\(b0\.runs\.find\(\(x\) => x\.seed === b0\.candidate\)\.net\)/.test(tb) && /\(\{ U0, gamma/.test(tb) && /if \(b0\) out\.baseline = \{ file: RD\.baseline, candidate: b0\.candidate, commit: b0\.commit \}/.test(tb));
}

console.log("\n6c. ROUND 87 (section 195): U_TQ -- U_TH's NETWORK AT A QUARTER OF THE SIZE");
{
    const C = T.UT_CHANNELS, qw = W / 4, xq = T.quarterInput(ex.x, W, W), pq = 3 * qw + 5, k = 11;
    let s16 = 0; for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) s16 += ex.x[((12 + dy) * W + 20 + dx) * C + k];
    let refused = null; try { T.quarterInput(new Float64Array(6 * 6 * C), 6, 6); } catch (e) { refused = e.message; }
    ok("!! quarterInput averages each of the 17 channels over its 4 x 4 block, summed row by row then / 16: quarter pixel (5, 3) is full (20-23, 12-15); a size not a multiple of 4 refused",
        xq.length === qw * qw * C && xq[pq * C + k] === s16 / 16 && /no quarter size/.test(refused || ""));
    const r = { u: (() => { let s7 = 13; return () => ((s7 = (s7 * 1103515245 + 12345) >>> 0) >>> 8) / 16777216 - 0.5; })() };
    const a = Float64Array.from({ length: 5 * 4 * 3 }, r.u), gF = Float64Array.from({ length: 20 * 16 * 3 }, r.u), ua = T.upQuarter(a, 5, 4), tg = T.upQuarterT(gF, 5, 4);
    let lhs = 0, rhs = 0; for (let i = 0; i < ua.length; i++) lhs += ua[i] * gF[i]; for (let i = 0; i < a.length; i++) rhs += a[i] * tg[i];
    const flat = T.upQuarter(Float64Array.from({ length: 5 * 4 * 3 }, () => 0.3), 5, 4);
    // by hand: full pixel (6, 9) sits at quarter coordinates u = 6.5 / 4 - 0.5 = 1.125, v = 9.5 / 4 - 0.5 = 1.875
    const tap = (x0, y0) => a[(y0 * 5 + x0) * 3], hand = 0.875 * 0.125 * tap(1, 1) + 0.125 * 0.125 * tap(2, 1) + 0.875 * 0.875 * tap(1, 2) + 0.125 * 0.875 * tap(2, 2);
    ok("!! upQuarter is bilinear by 4 at pixel centres (full (6, 9) re-derived by hand), edges clamped (a flat field stays flat), and upQuarterT is its transpose: <up a, g> = <a, up^T g>",
        Math.abs(lhs - rhs) < 1e-12 && flat.every((v) => Math.abs(v - 0.3) < 1e-15) && ua.length === 20 * 16 * 3 && Math.abs(ua[(9 * 20 + 6) * 3] - hand) < 1e-15, `${lhs.toExponential(6)} against ${rhs.toExponential(6)}`);
    const u0 = T.makeUpscalerT(4, "quarter");
    ok("!! an untrained U_TQ is Bt exactly; it is U_TH's shapes (17 -> 16 -> 16 -> 16 at 3 x 3, 16 -> 3 at 1 x 1) at a quarter of the size, scale 4, its head's output quarter-size",
        T.temporalChain(u0, ex).every((v, i) => Object.is(v, ex.bt[i])) && u0.scale === 4 && T.scaleOfT(u0) === 4 && u0.layers.map((L) => `${L.Cin}-${L.Cout}-${L.k}`).join() === "17-16-3,16-16-3,16-16-3,16-3-1" &&
        T.shapeOfT("quarter") === T.UTH_SHAPE && T.temporalUpscale(u0, ex.x, W, W).rh.length === qw * qw * 3 && T.scaleOfT(T.makeUpscalerT(4, "half")) === 2);
    const nq = T.makeUpscalerT(5, "quarter");
    nq.layers.forEach((L, li) => { const qq = seededRandom(280 + li); for (let i = 0; i < L.W.length; i++) L.W[i] += 0.3 * (qq.u() - 0.5); for (let i = 0; i < L.b.length; i++) L.b[i] += 0.3 * (qq.u() - 0.5); });
    const G = T.temporalLoss(nq, ex.x, W, W, ex.ref, ex.cov, ex.E), Lf = () => T.temporalLoss(nq, ex.x, W, W, ex.ref, ex.cov, ex.E).loss;
    let worst = 0;
    for (const [li, wi] of [[0, 9], [0, 17 * 9 + 2], [1, 200], [2, 1000], [3, 5], [3, 40]]) { const Wt = nq.layers[li].W, keep = Wt[wi], e = 1e-5; Wt[wi] = keep + e; const a1 = Lf(); Wt[wi] = keep - e; const b1 = Lf(); Wt[wi] = keep;
        const fd = (a1 - b1) / (2 * e), an = G.grads[li].dW[wi]; worst = Math.max(worst, Math.abs(fd - an) / Math.max(1e-9, Math.abs(fd) + Math.abs(an))); }
    ok("!! U_TQ's gradient, through the hold, the upsample by 4 (its transpose) and the quarter-size network, matches central differences within 1e-5 relative", worst < 1e-5, `worst ${worst.toExponential(2)}`);
    const a2 = T.trainTemporal(seqs, { seed: 3, steps: 6, batch: 2, crop: 16, variant: "quarter" }), b2 = T.trainTemporal(seqs, { seed: 3, steps: 6, batch: 2, crop: 16, variant: "quarter" }), corners = [];
    T.trainTemporal(seqs, { seed: 4, steps: 20, batch: 2, crop: 16, variant: "quarter", onCrop: (cx, cy) => corners.push(cx, cy) });
    let odd = null; try { T.trainTemporal(seqs, { seed: 1, steps: 1, crop: 18, variant: "quarter" }); } catch (e) { odd = e.message; }
    ok("!! U_TQ trains deterministically by seed, scale 4 kept, at corners on multiples of 4 reaching the far edge; a crop not a multiple of 4 refused",
        a2.net.layers.every((L, i) => L.W.every((v, j) => Object.is(v, b2.net.layers[i].W[j]))) && a2.net.scale === 4 && corners.length === 80 && corners.every((v) => v % 4 === 0 && v >= 0 && v <= W - 16) &&
        corners.some((v) => v === W - 16) && /multiples of 4/.test(odd || ""));
    const long = T.trainTemporal(seqs, { seed: 2, steps: 150, batch: 2, crop: 16, variant: "quarter" }), m = (xs) => xs.reduce((q2, v) => q2 + v, 0) / xs.length;
    const g2 = (y, e) => relMSE(Float64Array.from(y, toPerceptual), Float64Array.from(e.ref, toPerceptual));
    ok("!! ...and it learns: 150 steps on four sequences bring their loss below Bt's on the mean", m(seqs.map((e) => g2(T.temporalChain(long.net, e), e))) < m(seqs.map((e) => g2(e.bt, e))));
    const { encodeNet } = await imp("render/denoiseDevice.mjs"), back = decodeNet(JSON.parse(JSON.stringify(encodeNet(long.net)))), r72 = JSON.parse(fs.readFileSync(path.join(ENG, "render", "upscale-net-r72.json"), "utf8"));
    const c72 = r72.runs.find((x) => x.seed === r72.candidate).net;
    ok("!! the net file carries U_TQ's scale: encodeNet then decodeNet give scale 4 and the same chain bit for bit; a net with no scale (round 72's committed U_TH) encodes exactly as its file holds it",
        back.scale === 4 && T.scaleOfT(back) === 4 && T.temporalChain(back, ex).every((v, i) => Object.is(v, T.temporalChain(long.net, ex)[i])) &&
        JSON.stringify(encodeNet(decodeNet(c72))) === JSON.stringify(c72) && !("scale" in c72) && !("scale" in decodeNet(c72)));
    const miniH = Object.freeze({ train: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C"]), seeds: Object.freeze([990951, 990952]) }),
                                  val: Object.freeze({ family: "R", families: Object.freeze(["R"]), seeds: Object.freeze([990955]) }) });
    const th = LT.runTemporalTraining({ splits: miniH, net, ...o, seeds: [1], train: { steps: 4, batch: 2, crop: 16 }, variant: "quarter" });
    ok("!! the study's training under round 87's variant trains U_TQ (scale 4) for every seed and C2, and records the variant and its shape",
        th.runs.every((qq) => qq.net.scale === 4) && th.c2.net.scale === 4 && th.config.variant === "quarter" && th.config.shape === T.UTH_SHAPE);
    const R87 = LT.ROUND_UPSCALE_TEMPORAL_87, S87 = D.SPLITS_UPSCALE_TEMPORAL_87, R84 = LT.ROUND_UPSCALE_TEMPORAL_84;
    const prev = new Set([...D.SPLITS_UPSCALE_TEMPORAL_84.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.T1.seeds, ...D.SPLITS_COUNT_86.T1.seeds, ...D.SPLITS_UPSCALE_LIGHTS.T1.seeds]);
    ok("!! ROUND_UPSCALE_TEMPORAL_87: U_TQ's variant, round 84's everything else (round 72's training, samples, U_TH as baseline), 24 new test scenes (95000-95011 R, 96000-96011 C), its own two files; temporalRound 87",
        R87.variant === "quarter" && R87.round === 87 && R87.splits === S87 && S87.train === D.SPLITS_UPSCALE_TEMPORAL_72.train && S87.val === D.SPLITS_UPSCALE_TEMPORAL_72.val &&
        S87.T1.seeds.slice(0, 12).every((x, i) => x === 95000 + i && S87.T1.families[i] === "R") && S87.T1.seeds.slice(12).every((x, i) => x === 96000 + i && S87.T1.families[12 + i] === "C") &&
        S87.T1.seeds.every((x) => D.isDatasetSeed(x) && !prev.has(x)) && ["image", "sppIn", "sppRef", "sppRefTest", "c1Min", "minGain", "seeds", "train", "test", "baseline"].every((key) => R87[key] === R84[key]) &&
        R87.net === "render/upscale-net-r87.json" && R87.results === "render/denoise-results-upscale-temporal-r87.json" && LT.temporalRound(87) === R87);
}

console.log("\n6d. ROUND 89 (section 197): U_TQ AND U_TH, EACH AGAINST Bt, ON THE SAME SCENES -- A TEST ONLY");
{
    const { effects, signFlipUpper } = await imp("render/denoiseStats.mjs"), same = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    const miniT = Object.freeze({ T1: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C", "R"]), seeds: Object.freeze([990956, 990957, 990958]) }) });
    const Uq = T.makeUpscalerT(41, "quarter"), U0 = T.makeUpscalerT(42, "half"), Uc = T.makeUpscalerT(43, "quarter"); Uq.layers[3].b[0] = 0.15; U0.layers[3].b[1] = -0.1; Uc.layers[3].b[2] = 0.3;
    const o2 = { ...o, sppRef: 8, round: 89, c1Min: 0 };
    const a = LT.runTemporalTest({ splits: miniT, net, U: Uq, Uc2: Uc, U0, h2: "u0", ...o2 }), b = LT.runTemporalTest({ splits: miniT, net, U: Uq, Uc2: Uc, U0, ...o2 }), Tb = a.tables, H = a.verdict.hypotheses, P = a.secondary.paired;
    const mean = (x) => x.reduce((s2, v) => s2 + v, 0) / x.length, dU = effects(Tb.U0, Tb.U);
    ok("!! with h2 \"u0\" H2 is U0 (U_TH) against Bt and H1 stays U against Bt; without it H2 is U against B1 as before; the arms' grades are the same either way",
        same(H.H2.d, effects(Tb.bt, Tb.U0)) && same(H.H1.d, effects(Tb.bt, Tb.U)) && same(b.verdict.hypotheses.H2.d, effects(b.tables.b1, b.tables.U)) && same(Tb.U, b.tables.U) && same(Tb.U0, b.tables.U0) && same(Tb.bt, b.tables.bt));
    ok("!! the paired description re-derives: U's mean d against U0, how often U is lower, and the one-sided sign-flip p each way",
        P.meanD === mean(dU) && P.uLower === Tb.U.filter((v, i) => v < Tb.U0[i]).length && P.pULower === signFlipUpper(dU) && P.pU0Lower === signFlipUpper(effects(Tb.U, Tb.U0)) && !("paired" in LT.runTemporalTest({ splits: miniT, net, U: Uq, Uc2: Uc, ...o2 }).secondary));
    let e1 = null, e2 = null; try { LT.runTemporalTest({ splits: miniT, net, U: Uq, Uc2: Uc, h2: "u0", ...o2 }); } catch (e) { e1 = e.message; } try { LT.runTemporalTest({ splits: miniT, net, U: Uq, Uc2: Uc, U0, h2: "bt", ...o2 }); } catch (e) { e2 = e.message; }
    ok("  an H2 of U0 with no U0, or an H2 that is neither, is refused", /and no U0/.test(e1 || "") && /H2 is "b1", or "u0"/.test(e2 || ""));
    const R89 = LT.ROUND_UPSCALE_TEMPORAL_89, S89 = D.SPLITS_UPSCALE_TEMPORAL_89, R87 = LT.ROUND_UPSCALE_TEMPORAL_87;
    const prev = new Set([...D.SPLITS_UPSCALE_TEMPORAL_87.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_84.T1.seeds, ...D.SPLITS_COUNT_86.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.T1.seeds]);
    ok("!! ROUND_UPSCALE_TEMPORAL_89: a test only of round 87's U_TQ (its net file) with round 72's U_TH as H2, C1 at 44 of 48, on 48 new scenes (97000-97023 R, 98000-98023 C), its own results file; temporalRound 89",
        R89.round === 89 && R89.testOnly === true && R89.h2 === "u0" && R89.c1Min === 44 && R89.net === "render/upscale-net-r87.json" && R89.baseline === "render/upscale-net-r72.json" && R89.variant === "quarter" &&
        R89.splits === S89 && S89.T1.seeds.length === 48 && S89.T1.seeds.slice(0, 24).every((x, i) => x === 97000 + i && S89.T1.families[i] === "R") && S89.T1.seeds.slice(24).every((x, i) => x === 98000 + i && S89.T1.families[24 + i] === "C") &&
        S89.T1.seeds.every((x) => D.isDatasetSeed(x) && !prev.has(x)) && ["image", "sppIn", "sppRefTest", "test", "minGain"].every((k) => R89[k] === R87[k]) &&
        R89.results === "render/denoise-results-upscale-temporal-r89.json" && LT.temporalRound(89) === R89 && !("testOnly" in R87));
    const cli = fs.readFileSync(path.join(ENG, "tools/denoiseStudy.mjs"), "utf8"), br = (flag) => { const b0 = cli.indexOf(`} else if (args.includes("${flag}")) {`); return b0 >= 0 ? cli.slice(b0, cli.indexOf("} else if (", b0 + 10)).replace(/\/\/.*$/gm, "") : ""; };
    ok("  the commands: the training refuses a test-only round before any work; the test hands the round's h2 and C1 count to the runner",
        /if \(RD\.testOnly\) \{ console\.log\(.*?\); process\.exit\(2\); \}/.test(br("--harvest-upscale-temporal-train")) && br("--harvest-upscale-temporal-train").indexOf("RD.testOnly") < br("--harvest-upscale-temporal-train").indexOf("runTemporalTraining") &&
        /c1Min: RD\.c1Min, h2: RD\.h2 \|\| "b1",/.test(br("--harvest-upscale-temporal-test")));
}

console.log("\n6e. ROUND 92 (section 203): U_THR AGAINST Bt AND AGAINST U_TH, THE HYPOTHESES ON ONE FAMILY'S SCENES");
{
    // SABOTAGED, each restored byte-identical (against this gate and denoiseScenes-selfcheck): P1 hypFamily ignored -> 3 red; P2 H2 against Bt,
    //   P3 C2 over every scene, P4 the paired d reversed, P5 pU0Lower one way, P6 99 training scenes, P7 validation from C, P8 the R test seeds
    //   shifted, P9 the split not reserved, P10 h2 "u0", P11 the hypotheses on C, P12 the command dropping hypFamily, P13 temporalRound 92 giving
    //   89's round, P14 C1 at 44, P16 an empty family not refused, P17 "u0ref" without U0 allowed, P18 the variant quarter -> 1 red each.
    //   P15 (the family's correction from every scene's) -> *** 0 RED at first ***; see the fixture's note below; then 2 red.
    const { effects, signFlipUpper } = await imp("render/denoiseStats.mjs"), same = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    const miniT = Object.freeze({ T1: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C", "R"]), seeds: Object.freeze([990956, 990957, 990958]) }) });
    // P15 (the family's correction from every scene's) first went 0 red: with only a head bias, U's correction is one constant on every scene.
    //   One head weight non-zero makes it the scene's; the row below holds that, and P15 then went red.
    const Ur = T.makeUpscalerT(51, "half"), U0 = T.makeUpscalerT(42, "half"), Uc = T.makeUpscalerT(53, "half"); Ur.layers[3].b[0] = 0.12; Ur.layers[3].W.fill(0.02); U0.layers[3].b[1] = -0.1; Uc.layers[3].b[2] = 0.3;
    const o2 = { ...o, sppRef: 8, round: 92, c1Min: 0 }, mean = (x) => x.reduce((s2, v) => s2 + v, 0) / x.length, R_ = [0, 2], at = (a) => R_.map((i) => a[i]);
    const a = LT.runTemporalTest({ splits: miniT, net, U: Ur, Uc2: Uc, U0, h2: "u0ref", hypFamily: "R", ...o2 }), Tb = a.tables, H = a.verdict.hypotheses, F = a.secondary.byFamily;
    const all = LT.runTemporalTest({ splits: miniT, net, U: Ur, Uc2: Uc, U0, h2: "u0ref", ...o2 });
    ok("!! with h2 \"u0ref\" and hypFamily \"R\": H1 is U against Bt and H2 U against U0 (U0's chain the reference), each on the R scenes alone; every scene is still graded",
        same(H.H1.d, effects(at(Tb.bt), at(Tb.U))) && same(H.H2.d, effects(at(Tb.U0), at(Tb.U))) && H.H1.d.length === 2 && Tb.U.length === 3 && Tb.U0.length === 3 &&
        same(all.verdict.hypotheses.H2.d, effects(all.tables.U0, all.tables.U)) && all.verdict.hypotheses.H2.d.length === 3 && same(all.tables.U, Tb.U));
    ok("!! C2 is read on the hypotheses' family too: its mean d over the R scenes' Bt and C2 arms, not all three",
        a.verdict.controls.C2.meanD === mean(effects(at(Tb.bt), at(Tb.c2))) && all.verdict.controls.C2.meanD === mean(effects(all.tables.bt, all.tables.c2)) && a.verdict.controls.C2.citedFrom === 92);
    const dR = R_.map((i) => Tb.U0[i] - Tb.U[i]), mr = (k) => mean(R_.map((i) => Tb[k][i]));
    ok("!! the description by family re-derives: each family's count and means, U's and U0's gains over Bt, U over U0, the paired d and both one-sided p's",
        a.secondary.hypFamily === "R" && a.secondary.families.join() === "R,C,R" && Object.keys(F).sort().join() === "C,R" && F.R.n === 2 && F.C.n === 1 &&
        F.R.bt === mr("bt") && F.R.b1 === mr("b1") && F.R.U === mr("U") && F.R.U0 === mr("U0") && F.C.bt === Tb.bt[1] && F.C.U0 === Tb.U0[1] &&
        F.R.gainOverBt === 1 - mr("U") / mr("bt") && F.R.u0GainOverBt === 1 - mr("U0") / mr("bt") && F.R.overU0 === 1 - mr("U") / mr("U0") &&
        F.R.correction === mean(R_.map((i) => a.secondary.correction[i])) && F.R.paired.meanD === mean(dR) && F.R.paired.uLower === R_.filter((i) => Tb.U[i] < Tb.U0[i]).length &&
        F.R.paired.pULower === signFlipUpper(dR) && F.R.paired.pU0Lower === signFlipUpper(dR.map((v) => -v)) && !("byFamily" in all.secondary));
    ok("  the fixture's corrections differ by scene, so a family's mean correction is its own", new Set(a.secondary.correction).size === 3 && F.R.correction !== mean(a.secondary.correction));
    let e1 = null, e2 = null; try { LT.runTemporalTest({ splits: miniT, net, U: Ur, Uc2: Uc, h2: "u0ref", ...o2 }); } catch (e) { e1 = e.message; } try { LT.runTemporalTest({ splits: miniT, net, U: Ur, Uc2: Uc, U0, hypFamily: "Q", ...o2 }); } catch (e) { e2 = e.message; }
    ok("  an H2 against U0 with no U0, or a family with no test scene, is refused", /and no U0/.test(e1 || "") && /no test scene of family "Q"/.test(e2 || ""));
    const R92 = LT.ROUND_UPSCALE_TEMPORAL_92, S92 = D.SPLITS_UPSCALE_TEMPORAL_92, R72 = LT.ROUND_UPSCALE_TEMPORAL_72, L = D.SPLITS_UPSCALE_LEARNED;
    const prev = new Set([...D.SPLITS_UPSCALE_TEMPORAL_89.T1.seeds, ...D.SPLITS_COUNT_91.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_87.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.T1.seeds]);
    ok("!! SPLITS_UPSCALE_TEMPORAL_92: training round 65's first 100 R (61000-61099) and validation its first 10 R (62000-62009), the same seeds, family R; a new test set of 24 R (101000-101023) then 24 C (102000-102023), reserved",
        Object.isFrozen(S92) && S92.train.family === "R" && !S92.train.families && S92.train.seeds.length === 100 && S92.train.seeds.every((x, i) => x === L.train.seeds[i] && L.train.families[i] === "R") && S92.train.seeds[99] === 61099 &&
        S92.val.family === "R" && S92.val.seeds.length === 10 && S92.val.seeds.every((x, i) => x === L.val.seeds[i] && L.val.families[i] === "R") &&
        S92.T1.seeds.length === 48 && S92.T1.seeds.slice(0, 24).every((x, i) => x === 101000 + i && S92.T1.families[i] === "R") && S92.T1.seeds.slice(24).every((x, i) => x === 102000 + i && S92.T1.families[24 + i] === "C") &&
        S92.T1.seeds.every((x) => D.isDatasetSeed(x) && !prev.has(x)));
    ok("!! ROUND_UPSCALE_TEMPORAL_92: round 72's U_TH training (half size, its schedule, settings and seeds) on those splits, H2 against round 72's U_TH, hypotheses on R, C1 at 22 of 24; its own files; temporalRound 92",
        R92.round === 92 && R92.variant === "half" && R92.splits === S92 && R92.h2 === "u0ref" && R92.hypFamily === "R" && R92.c1Min === 22 && !("testOnly" in R92) && !R92.moving &&
        ["image", "sppIn", "sppRef", "sppRefTest", "test", "minGain", "seeds", "train"].every((k) => R92[k] === R72[k]) && R92.baseline === "render/upscale-net-r72.json" &&
        R92.net === "render/upscale-net-r92.json" && R92.results === "render/denoise-results-upscale-temporal-r92.json" && LT.temporalRound(92) === R92);
    const cli = fs.readFileSync(path.join(ENG, "tools/denoiseStudy.mjs"), "utf8"), b0 = cli.indexOf('} else if (args.includes("--harvest-upscale-temporal-test")) {'), br = cli.slice(b0, cli.indexOf("} else if (", b0 + 10)).replace(/\/\/.*$/gm, "");
    ok("  the test command hands the round's hypFamily to the runner, and reads its baseline as U0", /h2: RD\.h2 \|\| "b1", hypFamily: RD\.hypFamily \?\? null,/.test(br) && /RD\.baseline \? JSON\.parse/.test(br));
}

console.log("\n6g. ROUND 94 (section 207): U_TW (24 WIDE) AND U_TL (TRAINED TWICE AS LONG) AGAINST U_TH");
{
    // SABOTAGED, each restored byte-identical (against this gate, denoiseScenes-selfcheck and studyJobs-selfcheck): W3 half24 dropped from the
    //   variants (a crash), W5 every arm training a C2, W6 duplicate arm names allowed, W7 H94a against Bt, W8 H94b testing U_TW, W9 C2 against
    //   U_TH, W10 the paired d reversed, W11 a family's correction from every scene, W12 the condition at 2 %, W13 it strict, W14 shipping without
    //   the hypothesis, W16 U_TW against U_TL reversed, W17 U_TL at 2,000 steps, W18 U_TW without C2, W19 C1 at 22, W24 the command's U_TH from
    //   U_TL's file, W25 the command writing no C2, W26 its commit taken after training, W27 the training job producing U_TW's file alone, W28 the
    //   test job running round 93, W30 the first loss recorded as the last -> 1 red each; W1 U_TW 20 wide, W2 shapeOfT's half24 U_TH's shape, W20
    //   temporalRound 94 giving 92's round, W21 the R test seeds shifted, W22 the split not reserved, W23 training on round 92's R-only split, W29
    //   U_TL graded with U_TW's net -> 2 red each.
    //   W4 (the arms rendering apart, each from its own sequences) and W15 (shipping when SOME family qualifies) -> *** 0 RED at first ***.
    //   W4 changes no net, only the work: the row reading the cache was added for it (one rendering: 3 misses, no hits). W15: the fixture's
    //   families never disagreed; familiesQualify now carries the rule and is tested on a split case. Re-run: W4 (as the arms rendering apart through
    //   the cache), W15 (familiesQualify's every -> some) and W15b (no family qualifying) -> 1 red each.
    const { effects, signFlipUpper } = await imp("render/denoiseStats.mjs"), same = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    const sameNet = (a, b) => a.layers.length === b.layers.length && a.layers.every((L, i) => same(L.W, b.layers[i].W) && same(L.b, b.layers[i].b));
    const mean = (x) => x.reduce((s2, v) => s2 + v, 0) / x.length;
    // the net: U_TH's shape 24 wide, at half size; untrained it is Bt exactly
    const w0 = T.makeUpscalerT(4, "half24");
    ok("!! U_TW (\"half24\"): three 3 x 3 layers of 24 and a 1 x 1 3-channel head at half size; untrained it is Bt exactly; shapeOfT names its shape",
        T.UTH24_WIDTH === 24 && T.UTH24_SHAPE.length === 4 && T.UTH24_SHAPE[0][0] === T.UT_CHANNELS && T.UTH24_SHAPE.slice(0, 3).every((l) => l[1] === 24 && l[2] === "relu") &&
        T.UTH24_SHAPE[3][0] === 24 && T.UTH24_SHAPE[3][1] === 3 && T.UTH24_SHAPE[3][3] === 1 && Object.isFrozen(T.UTH24_SHAPE) && T.shapeOfT("half24") === T.UTH24_SHAPE &&
        w0.layers[0].Cout === 24 && T.isHalfT(w0) && T.scaleOfT(w0) === 2 && T.temporalChain(w0, ex).every((v, i) => Object.is(v, ex.bt[i])));
    // the training: two arms on one rendering
    const miniW = Object.freeze({ train: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C"]), seeds: Object.freeze([990951, 990952]) }),
                                  val: Object.freeze({ family: "R", families: Object.freeze(["R"]), seeds: Object.freeze([990955]) }) });
    const armsF = [{ name: "W", variant: "half24", train: { steps: 4, batch: 2, crop: 16 }, c2: true }, { name: "L", variant: "half", train: { steps: 8, batch: 2, crop: 16 }, c2: false }];
    const tw = LT.runWideTraining({ splits: miniW, arms: armsF, net, ...o, seeds: [1, 2] });
    const soloL = LT.runTemporalTraining({ splits: miniW, net, ...o, seeds: [1, 2], train: armsF[1].train, variant: "half", c2: false });
    const soloW = LT.runTemporalTraining({ splits: miniW, net, ...o, seeds: [1, 2], train: armsF[0].train, variant: "half24" });
    ok("!! the round's training trains each arm in order on the same sequences: its nets, candidate and C2 are those of a training of that arm alone, bit for bit",
        tw.length === 2 && tw[0].name === "W" && tw[1].name === "L" && tw[0].candidate === soloW.candidate && tw[1].candidate === soloL.candidate &&
        tw[0].runs.every((q, i) => sameNet(q.net, soloW.runs[i].net) && same(q.losses, soloW.runs[i].losses) && same(q.val, soloW.runs[i].val)) &&
        tw[1].runs.every((q, i) => sameNet(q.net, soloL.runs[i].net) && same(q.losses, soloL.runs[i].losses)) && sameNet(tw[0].c2.net, soloW.c2.net));
    ok("!! each arm keeps its own width, steps and C2: the wide arm's nets and C2 24 wide over 4 steps, the long arm's 16 wide over 8 steps with no C2",
        tw[0].runs.every((q) => q.net.layers[0].Cout === 24 && q.losses.length === 4) && tw[0].c2.net.layers[0].Cout === 24 && tw[0].config.variant === "half24" && tw[0].config.shape === T.UTH24_SHAPE &&
        tw[1].runs.every((q) => q.net.layers[0].Cout === 16 && q.losses.length === 8) && tw[1].c2 === null && tw[1].config.variant === "half" && tw[1].config.train.steps === 8);
    const cdir = fs.mkdtempSync(path.join(os.tmpdir(), "ut94-")), { openCache } = await imp("render/denoiseCache.mjs"), cw = openCache(cdir, { t: 94 });
    const twc = LT.runWideTraining({ splits: miniW, arms: armsF, net, ...o, seeds: [1], cache: cw });
    ok("!! the arms share ONE rendering: through a fresh cache, two arms over 2 + 1 sequences make 3 misses and no hits; the nets are the uncached ones",
        cw.misses === 3 && cw.hits === 0 && twc.length === 2 && sameNet(twc[1].runs[0].net, tw[1].runs[0].net));
    fs.rmSync(cdir, { recursive: true, force: true });
    let e0 = null; try { LT.runWideTraining({ splits: miniW, arms: [armsF[0], { ...armsF[1], name: "W" }], net, ...o, seeds: [1] }); } catch (e) { e0 = e.message; }
    ok("  two arms of one name are refused", /named arms, each once/.test(e0 || ""));
    // the test: three nets on every scene
    const miniT = Object.freeze({ T1: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C", "R"]), seeds: Object.freeze([990956, 990957, 990958]) }) });
    const UH = T.makeUpscalerT(42, "half"), UW = T.makeUpscalerT(51, "half24"), UL = T.makeUpscalerT(61, "half"), Uc = T.makeUpscalerT(53, "half24");
    UH.layers[3].b[1] = -0.1; UH.layers[3].W.fill(0.01); UW.layers[3].b[0] = 0.12; UW.layers[3].W.fill(0.02); UL.layers[3].b[2] = 0.05; UL.layers[3].W.fill(-0.015); Uc.layers[3].b[2] = 0.3;
    const o2 = { ...o, sppRef: 8, round: 94, c1Min: 0 };
    const a = LT.runWideTest({ splits: miniT, net, UH, UW, UL, Uc2: Uc, ...o2 }), Tb = a.tables, H = a.verdict.hypotheses, S = a.secondary;
    const viaW = LT.runTemporalTest({ splits: miniT, net, U: UW, Uc2: Uc, U0: UH, h2: "u0ref", ...o2 }), viaL = LT.runTemporalTest({ splits: miniT, net, U: UL, Uc2: Uc, U0: UH, h2: "u0ref", ...o2 });
    ok("!! every arm's grades re-derive through round 92's test: U_TW's and U_TH's from one run, U_TL's from another, Bt, B1, the floor and C2 alike",
        same(Tb.UW, viaW.tables.U) && same(Tb.UH, viaW.tables.U0) && same(Tb.UL, viaL.tables.U) && same(Tb.UH, viaL.tables.U0) && same(Tb.bt, viaW.tables.bt) && same(Tb.b1, viaW.tables.b1) &&
        same(Tb.floor, viaW.tables.floor) && same(Tb.c2, viaW.tables.c2) && same(Tb.noisy, viaW.tables.noisy) && Tb.UW.length === 3);
    ok("!! H94a is U_TW against U_TH (U_TH the reference) and H94b U_TL against U_TH, over every scene; C2 is the shuffled net against Bt, cited from 94",
        same(H.H1.d, effects(Tb.UH, Tb.UW)) && same(H.H2.d, effects(Tb.UH, Tb.UL)) && same(H.H1.d, viaW.verdict.hypotheses.H2.d) && same(H.H2.d, viaL.verdict.hypotheses.H2.d) &&
        a.verdict.controls.C2.meanD === mean(effects(Tb.bt, Tb.c2)) && a.verdict.controls.C2.citedFrom === 94 && a.determinism === true);
    const R_ = [0, 2], all = [0, 1, 2], d = (ref, x, k) => effects(k.map((i) => ref[i]), k.map((i) => x[i])), m = (x, k) => mean(k.map((i) => x[i]));
    const cmpOk = (c, ref, x, k) => c.meanD === mean(d(ref, x, k)) && c.lower === k.filter((i) => x[i] < ref[i]).length && c.n === k.length && c.pLower === signFlipUpper(d(ref, x, k)) && c.pRefLower === signFlipUpper(d(ref, x, k).map((v) => -v));
    const AW = S.arms.UW, AL = S.arms.UL;
    ok("!! the description re-derives: each arm against U_TH and Bt over every scene and by family (the mean d, how often lower, both one-sided p's), the ratios, each family's correction; U_TW against U_TL",
        cmpOk(AW.overUH, Tb.UH, Tb.UW, all) && cmpOk(AW.overBt, Tb.bt, Tb.UW, all) && cmpOk(AL.overUH, Tb.UH, Tb.UL, all) && cmpOk(AL.overBt, Tb.bt, Tb.UL, all) &&
        cmpOk(AW.byFamily.R.overUH, Tb.UH, Tb.UW, R_) && cmpOk(AL.byFamily.C.overUH, Tb.UH, Tb.UL, [1]) && cmpOk(AW.byFamily.R.overBt, Tb.bt, Tb.UW, R_) &&
        AW.ratioOverUH === 1 - mean(Tb.UW) / mean(Tb.UH) && AL.ratioOverBt === 1 - mean(Tb.UL) / mean(Tb.bt) && AW.byFamily.R.ratioOverUH === 1 - m(Tb.UW, R_) / m(Tb.UH, R_) &&
        AW.byFamily.R.mean === m(Tb.UW, R_) && AW.byFamily.R.correction === m(S.correction.UW, R_) && AL.byFamily.C.correction === S.correction.UL[1] &&
        cmpOk(S.wOverL, Tb.UL, Tb.UW, all) && S.families.join() === "R,C,R" && S.byFamily.R.n === 2 && S.byFamily.C.UH === Tb.UH[1] && S.byFamily.R.bt === m(Tb.bt, R_) &&
        same(S.correction.UH, all.map((i) => S.correction.UH[i])) && new Set(S.correction.UW).size === 3);
    ok("!! section 207's condition: a family qualifies when its mean d against U_TH is no worse than -1 %; an arm ships only when its own hypothesis holds and every family qualifies",
        ["UW", "UL"].every((k) => ["R", "C"].every((f) => S.arms[k].byFamily[f].qualifies === (S.arms[k].byFamily[f].overUH.meanD >= -0.01)) &&
            S.arms[k].qualifiesFamilies === (S.arms[k].byFamily.R.qualifies && S.arms[k].byFamily.C.qualifies)) &&
        AW.ships === (H.H1.reject === true && AW.qualifiesFamilies) && AL.ships === (H.H2.reject === true && AL.qualifiesFamilies));
    ok("  the condition's edge: FAMILY_COST_MAX is 1 %; -1 % qualifies and anything worse does not; EVERY family must qualify (one that does not fails the arm)",
        LT.FAMILY_COST_MAX === 0.01 && LT.familyQualifies(-0.01) && !LT.familyQualifies(-0.0100001) && LT.familyQualifies(0.2) &&
        LT.familiesQualify([0.03, -0.01]) && !LT.familiesQualify([0.05, -0.02]) && !LT.familiesQualify([-0.02, 0.05]) && !LT.familiesQualify([]));
    let e1 = null; try { LT.runWideTest({ splits: miniT, net, UH, UW, Uc2: Uc, ...o2 }); } catch (e) { e1 = e.message; }
    ok("  a test without U_TL (or any of its nets) is refused", /needs the shipped denoiser, U_TH, U_TW, U_TL and C2's U_TW/.test(e1 || ""));
    // the round
    const R94 = LT.ROUND_UPSCALE_WIDE_94, S94 = D.SPLITS_UPSCALE_WIDE_94, R72 = LT.ROUND_UPSCALE_TEMPORAL_72, S72 = D.SPLITS_UPSCALE_TEMPORAL_72;
    const prev = new Set([...D.SPLITS_UPSCALE_LUMREJECT_93.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_92.T1.seeds, ...D.SPLITS_COUNT_91.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_89.T1.seeds, ...S72.T1.seeds]);
    ok("!! SPLITS_UPSCALE_WIDE_94: round 72's training and validation (round 65's 100 R + 100 C, 10 + 10), the same objects; a new test set of 24 R (105000-105023) then 24 C (106000-106023), reserved",
        Object.isFrozen(S94) && S94.train === S72.train && S94.val === S72.val && S94.train.seeds.length === 200 && S94.T1.seeds.length === 48 &&
        S94.T1.seeds.slice(0, 24).every((x, i) => x === 105000 + i && S94.T1.families[i] === "R") && S94.T1.seeds.slice(24).every((x, i) => x === 106000 + i && S94.T1.families[24 + i] === "C") &&
        S94.T1.seeds.every((x) => D.isDatasetSeed(x) && !prev.has(x)));
    const [AWc, ALc] = R94.arms;
    ok("!! ROUND_UPSCALE_WIDE_94: round 72's settings and seeds on those splits; U_TW half24 at round 72's schedule with C2, U_TL half at twice its steps (batch, crop the same) without; its own files; U_TH (r72) the baseline; C1 at 44; temporalRound 94",
        R94.round === 94 && R94.splits === S94 && R94.c1Min === 44 && R94.net === null && R94.baseline === "render/upscale-net-r72.json" && R94.results === "render/denoise-results-upscale-wide-r94.json" &&
        ["image", "sppIn", "sppRef", "sppRefTest", "test", "minGain", "seeds", "train"].every((k) => R94[k] === R72[k]) && !("testOnly" in R94) && !R94.moving && !R94.h2 && !R94.hypFamily &&
        Object.isFrozen(R94.arms) && R94.arms.length === 2 && R94.arms.every(Object.isFrozen) &&
        AWc.name === "U_TW" && AWc.variant === "half24" && AWc.train === R72.train && AWc.c2 === true && AWc.net === "render/upscale-net-r94w.json" &&
        ALc.name === "U_TL" && ALc.variant === "half" && ALc.train.steps === 3000 && ALc.train.steps === 2 * R72.train.steps && ALc.train.batch === R72.train.batch && ALc.train.crop === R72.train.crop && ALc.c2 === false &&
        ALc.net === "render/upscale-net-r94l.json" && LT.temporalRound(94) === R94);
    const cli = fs.readFileSync(path.join(ENG, "tools/denoiseStudy.mjs"), "utf8"), br = (head) => { const b0 = cli.indexOf(head); return b0 >= 0 ? cli.slice(b0, cli.indexOf("} else if (", b0 + 10)).replace(/\/\/.*$/gm, "") : ""; };
    // round 98 (section 217) added 98 to the training branch's list
    const trH = '} else if (args.includes("--harvest-upscale-temporal-train") && [94, 95, 98].includes(roundArg(args))) {', teH = '} else if (args.includes("--harvest-upscale-temporal-test") && [94, 95].includes(roundArg(args))) {';
    const ta = br(trH), tb = br(teH);
    ok("!! the training command for round 94 runs runWideTraining on the round's arms, refuses an arm's file that exists, takes the commit before it trains, and writes each arm's file (its C2, or null)",
        /const roundArg = \(args\) => \{ const i = args\.indexOf\("--round"\); return i >= 0 \? \+args\[i \+ 1\] : null; \};/.test(cli) &&
        /RD = LT\.temporalRound\(roundArg\(args\)\)/.test(ta) && /RD\.arms\.filter\(\(a\) => fs\.existsSync\(path\.join\(ENG, a\.net\)\)\)/.test(ta) &&
        /LT\.runWideTraining\(\{ splits: RD\.splits, arms: RD\.arms, W: RD\.image, sppIn: RD\.sppIn, sppRef: RD\.sppRef, seeds: RD\.seeds, net: decodeNet\(shipped\.net\), harvest: true, cache,/.test(ta) &&
        ta.indexOf("startCommit = git(") >= 0 && ta.indexOf("startCommit = git(") < ta.indexOf("LT.runWideTraining(") && /c2: r\.c2 \? \{/.test(ta) && /fs\.writeFileSync\(path\.join\(ENG, a\.net\)/.test(ta) && /commit: startCommit/.test(ta));
    ok("!! the test command for round 94: U_TH from the baseline's candidate, U_TW and U_TL from their files' candidates, C2 from U_TW's file; the round's C1 and round; each arm's validation and last loss recorded",
        /LT\.runWideTest\(\{ splits: RD\.splits, W: RD\.image, sppIn: RD\.sppIn, sppRef: RD\.sppRefTest, net: decodeNet\(shipped\.net\), UH: cand\(b0\), UW: cand\(tw\), UL: cand\(tl\), Uc2: decodeNet\(tw\.c2\.net\),/.test(tb) &&
        /\[tw, tl\] = RD\.arms\.map\(\(a\) => read\(a\.net\)\), b0 = read\(RD\.baseline\)/.test(tb) && /round: RD\.round, harvest: true, test: RD\.test, c1Min: RD\.c1Min,/.test(tb) &&
        /valMean: c\.valMean, finalLoss: c\.losses\[c\.losses\.length - 1\]/.test(tb) && /existsSync\(file\)/.test(tb) && /commit: startCommit|out\.commit = startCommit/.test(tb) &&
        cli.indexOf(trH) >= 0 && cli.indexOf(trH) < cli.indexOf('} else if (args.includes("--harvest-upscale-temporal-train")) {') && cli.indexOf(teH) < cli.indexOf('} else if (args.includes("--harvest-upscale-temporal-test")) {'));
}

console.log("\n6i. ROUND 95 (section 211): U_TB (A FAMILY-WEIGHTED LOSS) AND U_TN (A CROP-NORMALISED LOSS) AGAINST U_TH");
{
    // SABOTAGED, each restored byte-identical (against this gate, denoiseScenes-selfcheck and studyJobs-selfcheck), 2026-12-15: B3 the normalisation
    //   without REL_EPS, B4 the zero loss off the accumulation, B5 a family's m over the other family, B6 the weights not averaging 1, B7 w_f = m_f, B9
    //   the weight-and-normalise refusal gone, B10 the one-weight-per-example refusal gone, B11 C2 trained unweighted, B13 the weights not recorded, B15
    //   the arms' loss dropped, B16 U_TN on the family loss, B17 U_TB without C2, B20 the baseline round 94's U_TL, B21 the test not passing the labels,
    //   B22 the loss not recorded in the test's training figures, B25 D_10X's new C seeds shifted, B26 those scenes typed R, B27 the r95 training job
    //   running round 94, B28 its files in the wrong order -> 1 red each; B12 crop loss unnormalised, B14 every example's family the first's, B18
    //   temporalRound 95 giving 94's round, B23 the R test seeds shifted, B24 the split not reserved, B29 every weight w_R -> 2 red each; B19 the label
    //   U_TW -> 3; B2 the loss not scaled -> 4; B1 the gradient not scaled -> 6.
    //   B8 (every crop weighted by the FIRST example's weight) -> *** 0 RED at first ***: the row read that exactly one example's weight mattered, not
    //   which. It now reads the drawn example off the seed's stream; re-run, B8 -> 1 red. (The first pass was cut at 30 minutes after B22; the kill left
    //   B23's edit in denoiseScenes.mjs, which was restored by hand and checked; B8 and B23-B29 re-ran in a second pass.)
    const { derangement, SHUFFLE_SEED } = await imp("render/learnedUpscaleStudy.mjs");
    const same = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    const sameNet = (a, b) => a.layers.length === b.layers.length && a.layers.every((L, i) => same(L.W, b.layers[i].W) && same(L.b, b.layers[i].b));
    const sameG = (g, h, k = 1) => g.length === h.length && g.every((q, i) => q.dW.every((v, j) => Object.is(v, k * h[i].dW[j])) && q.db.every((v, j) => Object.is(v, k * h[i].db[j])));
    const mean = (x) => x.reduce((s2, v) => s2 + v, 0) / x.length, rel = (a, b) => Math.abs(a - b) / Math.max(1e-300, Math.abs(a) + Math.abs(b));
    const nb = T.makeUpscalerT(7, "half"); nb.layers[3].W.fill(0.03); nb.layers[3].b[0] = 0.07;
    // the loss's two scalings
    const G0 = T.temporalLoss(nb, ex.x, W, W, ex.ref, ex.cov, ex.E), G1 = T.temporalLoss(nb, ex.x, W, W, ex.ref, ex.cov, ex.E, { weight: 1 }), G2 = T.temporalLoss(nb, ex.x, W, W, ex.ref, ex.cov, ex.E, { weight: 2 });
    ok("!! weight 1 (and no option at all) is rounds 65-94's loss bit for bit; weight 2 doubles the loss and every gradient exactly",
        Object.is(G1.loss, G0.loss) && sameG(G1.grads, G0.grads) && Object.is(G2.loss, 2 * G0.loss) && sameG(G2.grads, G0.grads, 2));
    const z = T.temporalZeroLoss(ex.x, W, W, ex.ref, ex.cov, ex.E), u0 = T.makeUpscalerT(7, "half");
    ok("!! the zero-correction loss is an untrained U_TH's loss (r = 0, y the accumulation) and an untrained U_TH's chain is Bt; it differs from a trained net's",
        rel(z, T.temporalLoss(u0, ex.x, W, W, ex.ref, ex.cov, ex.E).loss) < 1e-14 && z > 0 && rel(z, G0.loss) > 1e-6, `zero ${z.toExponential(4)}, net ${G0.loss.toExponential(4)}`);
    const { REL_EPS } = await imp("render/denoiseStats.mjs"), GN = T.temporalLoss(nb, ex.x, W, W, ex.ref, ex.cov, ex.E, { normalize: true }), kk = 1 / (z + REL_EPS);
    const REL_EPS_OK = REL_EPS === 0.01 && rel(GN.loss, G0.loss * kk) < 1e-14;
    ok("!! normalize divides the loss by the crop's own zero-correction loss plus REL_EPS, and every gradient by the same factor",
        REL_EPS_OK && kk > 1 && GN.grads.every((q, i) => q.dW.every((v, j) => Math.abs(v - kk * G0.grads[i].dW[j]) <= 1e-11 * Math.abs(v) + 1e-300) && q.db.every((v, j) => Math.abs(v - kk * G0.grads[i].db[j]) <= 1e-11 * Math.abs(v) + 1e-300)), `factor ${kk.toExponential(4)}`);
    // the normalised gradient against central differences, on the synthetic crop of section 2
    const r = seededRandom(11), n = 64, x = Float64Array.from({ length: n * 17 }, () => r.u()), ref = Float64Array.from({ length: n * 3 }, () => 2 * r.u()), cov = new Float64Array(n), E = new Float64Array(n * 3);
    for (let p = 0; p < n; p += 5) { cov[p] = 0.3; for (let c = 0; c < 3; c++) E[p * 3 + c] = 0.4; }
    const nt = T.makeUpscalerT(9); nt.layers[nt.layers.length - 1].W.fill(0.02);
    for (const opt of [{ normalize: true }, { weight: 0.37 }]) {
        const G = T.temporalLoss(nt, x, 8, 8, ref, cov, E, opt), L = () => T.temporalLoss(nt, x, 8, 8, ref, cov, E, opt).loss;
        let worst = 0;
        for (const [li, wi] of [[0, 9], [1, 500], [2, 3000], [3, 5]]) { const Wt = nt.layers[li].W, keep = Wt[wi], e = 1e-5; Wt[wi] = keep + e; const a1 = L(); Wt[wi] = keep - e; const b1 = L(); Wt[wi] = keep;
            const fd = (a1 - b1) / (2 * e), an = G.grads[li].dW[wi]; worst = Math.max(worst, Math.abs(fd - an) / Math.max(1e-9, Math.abs(fd) + Math.abs(an))); }
        ok(`!! the ${opt.normalize ? "normalised" : "weighted"} loss's gradient matches central differences in every layer within 1e-5 relative`, worst < 1e-5, `worst ${worst.toExponential(2)}`);
    }
    // the family weights
    const fams = seqs.map((_, i) => (i % 2 ? "C" : "R")), fw = T.familyWeights(seqs, fams), mOf = (f) => mean(seqs.filter((_, i) => fams[i] === f).map((e) => T.temporalZeroLoss(e.x, e.W, e.H, e.ref, e.cov, e.E)));
    ok("!! familyWeights: m_f the mean full-frame zero-correction loss over the family's frames; w_f = (1 / m_f) / mean(1 / m_R, 1 / m_C); the weights average 1 and w_f m_f is the same for each family",
        Object.keys(fw.m).join() === "R,C" && rel(fw.m.R, mOf("R")) < 1e-15 && rel(fw.m.C, mOf("C")) < 1e-15 && rel((fw.w.R + fw.w.C) / 2, 1) < 1e-15 &&
        rel(fw.w.R, (1 / fw.m.R) / ((1 / fw.m.R + 1 / fw.m.C) / 2)) < 1e-15 && rel(fw.w.R * fw.m.R, fw.w.C * fw.m.C) < 1e-14 && fw.w.R !== fw.w.C, JSON.stringify(fw.w));
    let e1 = null; try { T.familyWeights(seqs, fams.slice(1)); } catch (e) { e1 = e.message; }
    ok("  familyWeights refuses a family list that is not one per example", /one family per example/.test(e1 || ""));
    // the training's two scalings
    const tc = { steps: 5, batch: 2, crop: 16, variant: "half" }, plain = T.trainTemporal(seqs, { seed: 3, ...tc });
    const ones = T.trainTemporal(seqs, { seed: 3, ...tc, weights: [1, 1, 1, 1] }), wtd = T.trainTemporal(seqs, { seed: 3, ...tc, weights: fams.map((f) => fw.w[f]) }), nrm = T.trainTemporal(seqs, { seed: 3, ...tc, normalize: true });
    ok("!! training with every weight 1 is round 72's training bit for bit; family weights and normalisation each train a different net",
        sameNet(ones.net, plain.net) && same(ones.losses, plain.losses) && !sameNet(wtd.net, plain.net) && !sameNet(nrm.net, plain.net) && !sameNet(wtd.net, nrm.net));
    const crops = (opt) => { const c = []; T.trainTemporal(seqs, { seed: 4, ...tc, ...opt, onCrop: (cx, cy) => c.push(cx, cy) }); return c; };
    ok("!! neither scaling draws from the seed's stream: the crops are round 72's, corner for corner", same(crops({}), crops({ normalize: true })) && same(crops({}), crops({ weights: [3, 1, 3, 1] })));
    // the weight is the crop's own example's: weight on one example only changes the run exactly where that example was drawn
    let e2 = null, e3 = null; try { T.trainTemporal(seqs, { seed: 1, ...tc, weights: [1, 1] }); } catch (e) { e2 = e.message; } try { T.trainTemporal(seqs, { seed: 1, ...tc, weights: [1, 1, 1, 1], normalize: true }); } catch (e) { e3 = e.message; }
    ok("  a weight list not one per example, or a weight and normalisation together, is refused", /one weight per example/.test(e2 || "") && /not both/.test(e3 || ""));
    const one = (w) => T.trainTemporal(seqs, { seed: 5, ...tc, steps: 1, batch: 1, weights: w }), base1 = T.trainTemporal(seqs, { seed: 5, ...tc, steps: 1, batch: 1 }), allTwo = one([2, 2, 2, 2]);
    const single = [0, 1, 2, 3].map((i) => { const w = [1, 1, 1, 1]; w[i] = 2; return one(w); }), hit = single.map((q) => sameNet(q.net, allTwo.net)), miss = single.map((q) => sameNet(q.net, base1.net));
    ok("!! a crop is weighted by ITS example's weight: one step of one crop, a weight of 2 on one example alone trains what 2 on every example does for exactly one example (the drawn one) and changes nothing for the other three",
        hit.filter(Boolean).length === 1 && miss.filter(Boolean).length === 3 && hit.every((h, i) => h !== miss[i]) && !sameNet(allTwo.net, base1.net) &&
        // sabotage B8 (every crop weighted by the FIRST example's weight) went 0 red: the drawn example is now read off the seed's own stream (the
        // weights, then the example), and seed 5 draws example 1, not 0
        (() => { const rr = seededRandom(5); T.makeUpscalerT(rr, "half"); const xi = Math.floor(rr.u() * 4); return xi === 1 && hit[xi]; })());
    // the study: each loss through runTemporalTraining
    const miniB = Object.freeze({ train: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C"]), seeds: Object.freeze([990951, 990952]) }),
                                  val: Object.freeze({ family: "R", families: Object.freeze(["R"]), seeds: Object.freeze([990955]) }) });
    const trEx = [990951, 990952].map((sd, i) => T.temporalExample(["R", "C"][i], sd, net, o)), fw2 = T.familyWeights(trEx, ["R", "C"]);
    const tb = LT.runTemporalTraining({ splits: miniB, net, ...o, seeds: [1, 2], train: { steps: 4, batch: 2, crop: 16 }, variant: "half", loss: "family" });
    const tn = LT.runTemporalTraining({ splits: miniB, net, ...o, seeds: [1, 2], train: { steps: 4, batch: 2, crop: 16 }, variant: "half", loss: "crop", c2: false });
    const t0r = LT.runTemporalTraining({ splits: miniB, net, ...o, seeds: [1], train: { steps: 4, batch: 2, crop: 16 }, variant: "half", c2: false });
    const dB = T.trainTemporal(trEx, { seed: 2, steps: 4, batch: 2, crop: 16, variant: "half", weights: [fw2.w.R, fw2.w.C] }), dN = T.trainTemporal(trEx, { seed: 2, steps: 4, batch: 2, crop: 16, variant: "half", normalize: true });
    ok("!! loss \"family\": the weights come from the training frames by their families and are recorded with their m's; each seed's net and its C2 trained on them",
        JSON.stringify(tb.config.familyWeights) === JSON.stringify(fw2) && tb.config.loss === "family" && sameNet(tb.runs[1].net, dB.net) && same(tb.runs[1].losses, dB.losses) &&
        tb.c2 !== null && sameNet(tb.c2.net, T.trainTemporal(trEx.map((e, i) => ({ ...e, ref: trEx[derangement(2, SHUFFLE_SEED)[i]].ref })), { seed: tb.candidate, steps: 4, batch: 2, crop: 16, variant: "half", weights: [fw2.w.R, fw2.w.C] }).net));
    ok("!! loss \"crop\": each seed's net trained normalised, no weights recorded; no loss is round 72's training and records none",
        tn.config.loss === "crop" && !("familyWeights" in tn.config) && sameNet(tn.runs[1].net, dN.net) && tn.c2 === null && !("loss" in t0r.config) && !("familyWeights" in t0r.config) &&
        sameNet(t0r.runs[0].net, T.trainTemporal(trEx, { seed: 1, steps: 4, batch: 2, crop: 16, variant: "half" }).net));
    let e4 = null; try { LT.runTemporalTraining({ splits: miniB, net, ...o, seeds: [1], train: { steps: 1, batch: 1, crop: 16 }, variant: "half", loss: "Family" }); } catch (e) { e4 = e.message; }
    ok("  a loss other than null, \"family\" or \"crop\" is refused", /the loss is null, "family" or "crop"/.test(e4 || ""));
    const armsB = [{ name: "B", variant: "half", train: { steps: 4, batch: 2, crop: 16 }, c2: false, loss: "family" }, { name: "N", variant: "half", train: { steps: 4, batch: 2, crop: 16 }, c2: false, loss: "crop" }];
    const tw = LT.runWideTraining({ splits: miniB, arms: armsB, net, ...o, seeds: [1, 2] });
    ok("!! the round's training gives each arm its own loss: the family arm's nets are the family training's, the crop arm's the crop training's",
        tw[0].config.loss === "family" && tw[1].config.loss === "crop" && sameNet(tw[0].runs[1].net, dB.net) && sameNet(tw[1].runs[1].net, dN.net));
    // the test's labels
    const miniT = Object.freeze({ T1: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C"]), seeds: Object.freeze([990956, 990957]) }) });
    const UH = T.makeUpscalerT(42, "half"), UB = T.makeUpscalerT(51, "half"), UN = T.makeUpscalerT(61, "half"), Uc = T.makeUpscalerT(53, "half");
    UB.layers[3].b[0] = 0.12; UN.layers[3].b[2] = 0.05; Uc.layers[3].b[2] = 0.3;
    const R95 = LT.ROUND_UPSCALE_BALANCED_95, o2 = { ...o, sppRef: 8, round: 95, c1Min: 0, labels: R95.labels };
    const a = LT.runWideTest({ splits: miniT, net, UH, UW: UB, UL: UN, Uc2: Uc, ...o2 }), a94 = LT.runWideTest({ splits: miniT, net, UH, UW: UB, UL: UN, Uc2: Uc, ...o2, labels: undefined, round: 95 });
    ok("!! round 95's test is round 94's with U_TB in U_TW's place and U_TN in U_TL's: the same tables and verdict, the labels recorded",
        JSON.stringify(a.secondary.labels) === JSON.stringify({ UH: "U_TH", UW: "U_TB", UL: "U_TN" }) && JSON.stringify(a.tables) === JSON.stringify(a94.tables) &&
        JSON.stringify(a.verdict) === JSON.stringify(a94.verdict) && a94.secondary.labels.UW === "U_TW" && a.verdict.controls.C2.citedFrom === 95);
    let e5 = null; try { LT.runWideTest({ splits: miniT, net, UH, UW: UB, Uc2: Uc, ...o2 }); } catch (e) { e5 = e.message; }
    ok("  a round 95 test without U_TN is refused by name", /round 95's test needs the shipped denoiser, U_TH, U_TB, U_TN and C2's U_TB/.test(e5 || ""), e5);
    // the round
    const S95 = D.SPLITS_UPSCALE_BALANCED_95, R72 = LT.ROUND_UPSCALE_TEMPORAL_72, S72 = D.SPLITS_UPSCALE_TEMPORAL_72;
    const prev = new Set([...D.SPLITS_UPSCALE_WIDE_94.T1.seeds, ...D.SPLITS_UPSCALE_LUMREJECT_93.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_92.T1.seeds, ...D.SPLITS_COUNT_91.T1.seeds, ...S72.T1.seeds, ...S72.train.seeds]);
    ok("!! SPLITS_UPSCALE_BALANCED_95: round 72's training and validation, the same objects; a new test set of 24 R (107000-107023) then 24 C (108000-108023), reserved",
        Object.isFrozen(S95) && S95.train === S72.train && S95.val === S72.val && S95.T1.seeds.length === 48 &&
        S95.T1.seeds.slice(0, 24).every((x, i) => x === 107000 + i && S95.T1.families[i] === "R") && S95.T1.seeds.slice(24).every((x, i) => x === 108000 + i && S95.T1.families[24 + i] === "C") &&
        S95.T1.seeds.every((x) => D.isDatasetSeed(x) && !prev.has(x)));
    const [Bc, Nc] = R95.arms;
    ok("!! ROUND_UPSCALE_BALANCED_95: round 72's settings and seeds on those splits; U_TB half at round 72's schedule, the family loss, with C2; U_TN half, the crop loss, without; its own files; U_TH (r72) the baseline; C1 at 44; temporalRound 95",
        R95.round === 95 && R95.splits === S95 && R95.c1Min === 44 && R95.net === null && R95.baseline === "render/upscale-net-r72.json" && R95.results === "render/denoise-results-upscale-balanced-r95.json" &&
        ["image", "sppIn", "sppRef", "sppRefTest", "test", "minGain", "seeds", "train"].every((k) => R95[k] === R72[k]) && !("testOnly" in R95) && !R95.moving && !R95.h2 && !R95.hypFamily &&
        Object.isFrozen(R95.arms) && R95.arms.length === 2 && R95.arms.every(Object.isFrozen) && Object.isFrozen(R95.labels) &&
        Bc.name === "U_TB" && Bc.variant === "half" && Bc.train === R72.train && Bc.c2 === true && Bc.loss === "family" && Bc.net === "render/upscale-net-r95b.json" &&
        Nc.name === "U_TN" && Nc.variant === "half" && Nc.train === R72.train && Nc.c2 === false && Nc.loss === "crop" && Nc.net === "render/upscale-net-r95n.json" &&
        R95.labels.UW === "U_TB" && R95.labels.UL === "U_TN" && LT.temporalRound(95) === R95 && LT.temporalRound(94) === LT.ROUND_UPSCALE_WIDE_94);
    const cli = fs.readFileSync(path.join(ENG, "tools/denoiseStudy.mjs"), "utf8");
    // round 98 (section 217) added 98 to the training branch's list, so the slice now reads [94, 95, 98]
    const tr = cli.slice(cli.indexOf('"--harvest-upscale-temporal-train") && [94, 95, 98].includes(roundArg(args))'), cli.indexOf('"--harvest-upscale-temporal-test") && [94, 95].includes(roundArg(args))'));
    const te = cli.slice(cli.indexOf('"--harvest-upscale-temporal-test") && [94, 95].includes(roundArg(args))')).split("} else if (")[0];
    ok("!! the commands run round 95 through round 94's branches: its round read from --round, the test passing its labels, each arm's loss and weights recorded",
        tr.length > 0 && /RD = LT\.temporalRound\(roundArg\(args\)\)/.test(tr) && /config: r\.config/.test(tr) && /RD = LT\.temporalRound\(roundArg\(args\)\)/.test(te) &&
        /\.\.\.\(RD\.labels \? \{ labels: RD\.labels \} : \{\}\)/.test(te) && /loss: tr\.config\.loss/.test(te) && /familyWeights: tr\.config\.familyWeights/.test(te));
}

console.log("\n6k. ROUND 98 (section 217): U_TQN (U_TQ ON THE CROP-NORMALISED LOSS) AGAINST U_TQ");
{
    // SABOTAGED, each restored byte-identical (against this gate, denoiseScenes-selfcheck and studyJobs-selfcheck), 2026-12-18: Q1 the R test seeds
    //   shifted, Q2 the split not reserved, Q3 the arm half size, Q4 the arm on the family loss, Q5 the arm without C2, Q6 the baseline round 72's U_TH,
    //   Q10 a family qualifying at -2 %, Q14 C2 from the baseline's file, Q15 U_TQN from the baseline's candidate, Q16 the loss not recorded, Q17 the
    //   training job running round 95, Q18 the test job producing round 95's file -> 1 red each; Q7 temporalRound 98 giving round 95's -> 2; Q19 the
    //   reference labelled U_TH -> 3; Q13 the training branch without 98 -> 4.
    //   Q8 (H1's reference Bt), Q9 (ships without H1), Q11 (C2 against U_TQ), Q12 (determinism off U_TQ's chain), Q20 (only the first family counted)
    //   -> *** 0 RED at first ***: UR's head was zero, so its chain was Bt exactly, and the fixture's families always agreed. UR's head is set, and a
    //   row runs U_TQ against itself and a net that qualifies on R but not on C; re-run, Q8, Q11, Q12, Q20 -> 1 red each, Q9 -> 2.
    const { derangement, SHUFFLE_SEED } = await imp("render/learnedUpscaleStudy.mjs");
    const same = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    const sameNet = (a, b) => a.layers.length === b.layers.length && a.layers.every((L, i) => same(L.W, b.layers[i].W) && same(L.b, b.layers[i].b));
    // the training: the quarter variant on the crop loss, through the round's arm path, with its C2 on the same loss
    const miniQ = Object.freeze({ train: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C"]), seeds: Object.freeze([990961, 990962]) }),
                                  val: Object.freeze({ family: "R", families: Object.freeze(["R"]), seeds: Object.freeze([990965]) }) });
    const trEx = [990961, 990962].map((sd, i) => T.temporalExample(["R", "C"][i], sd, net, o)), tq = { steps: 4, batch: 2, crop: 16, variant: "quarter" };
    const armQ = [{ name: "Q", variant: "quarter", train: { steps: 4, batch: 2, crop: 16 }, c2: true, loss: "crop" }];
    const [rq] = LT.runWideTraining({ splits: miniQ, arms: armQ, net, ...o, seeds: [1, 2] });
    const dQ = T.trainTemporal(trEx, { seed: 2, ...tq, normalize: true }), perm = derangement(2, SHUFFLE_SEED);
    const cQ = T.trainTemporal(trEx.map((e, i) => ({ ...e, ref: trEx[perm[i]].ref })), { seed: rq.candidate, ...tq, normalize: true });
    ok("!! one quarter arm on the crop loss: each seed's net is the quarter training normalised, its C2 the same on shuffled targets, the loss and the variant recorded",
        rq.name === "Q" && rq.config.loss === "crop" && rq.config.variant === "quarter" && sameNet(rq.runs[1].net, dQ.net) && same(rq.runs[1].losses, dQ.losses) &&
        rq.c2 !== null && sameNet(rq.c2.net, cQ.net) && T.scaleOfT(rq.runs[0].net) === 4 && !sameNet(dQ.net, T.trainTemporal(trEx, { seed: 2, ...tq }).net));
    // the test
    const miniT = Object.freeze({ T1: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C", "R"]), seeds: Object.freeze([990966, 990967, 990968]) }) });
    const UR = T.makeUpscalerT(42, "quarter"), UN = T.makeUpscalerT(61, "quarter"), Uc = T.makeUpscalerT(53, "quarter"), UX = T.makeUpscalerT(71, "quarter");
    // sabotage Q8 (H1's reference Bt) and Q11 (C2 against U_TQ) went 0 red while UR's head was zero -- an untrained net's chain IS Bt -- so UR's head is set
    UR.layers[3].b[0] = 0.04; UN.layers[3].b[2] = 0.05; Uc.layers[3].b[2] = 0.3; UX.layers[3].b[0] = 0.02;
    const R98 = LT.ROUND_UPSCALE_QUARTER_98, o2 = { ...o, sppRef: 8, c1Min: 0 };
    const a = LT.runLossTest({ splits: miniT, net, UR, UN, Uc2: Uc, ...o2, round: 98, labels: R98.labels });
    const w = LT.runWideTest({ splits: miniT, net, UH: UR, UW: UX, UL: UN, Uc2: Uc, ...o2, round: 98 });
    ok("!! runLossTest grades as round 94's test does: U_TQ's and U_TQN's tables are runWideTest's U_TH and U_TL for the same nets, scene for scene",
        same(a.tables.UR, w.tables.UH) && same(a.tables.UN, w.tables.UL) && same(a.tables.bt, w.tables.bt) && same(a.tables.c2, w.tables.c2) && same(a.tables.floor, w.tables.floor));
    const V = a.verdict, H = V.hypotheses;
    ok("!! one hypothesis: H1 is U_TQN against U_TQ (U_TQ's chain the reference), alone, so its threshold is 0.05; it is runWideTest's H2 on the same tables; C2 is U_TQN's shuffled net against Bt",
        Object.keys(H).join() === "H1" && H.H1.threshold === 0.05 && H.H1.meanD === w.verdict.hypotheses.H2.meanD && H.H1.p === w.verdict.hypotheses.H2.p && H.H1.k === w.verdict.hypotheses.H2.k &&
        V.controls.C2.citedFrom === 98 && V.controls.C2.meanD === w.verdict.controls.C2.meanD);
    const S = a.secondary, fam = (f) => S.byFamily[f];
    ok("!! the family condition and the rule: each family's U_TQN against U_TQ is runWideTest's U_TL by family; it qualifies by familyQualifies; it ships only when H1 holds and every family qualifies",
        ["R", "C"].every((f) => fam(f).overUR.meanD === w.secondary.arms.UL.byFamily[f].overUH.meanD && fam(f).qualifies === LT.familyQualifies(fam(f).overUR.meanD)) &&
        S.qualifiesFamilies === LT.familiesQualify(["R", "C"].map((f) => fam(f).overUR.meanD)) && S.ships === (H.H1.reject === true && S.qualifiesFamilies) &&
        S.overUR.meanD === w.secondary.arms.UL.overUH.meanD && JSON.stringify(S.labels) === JSON.stringify({ UR: "U_TQ", UN: "U_TQN" }) && fam("R").n === 2 && fam("C").n === 1);
    // sabotage Q9 (ships without H1), Q12 (determinism off U_TQ's chain) and Q20 (only the first family counted) went 0 red on the one fixture: three
    // scenes cannot reject H1, so the identical net (every family level, so qualifying) must not ship; a net R qualifies and C does not, must not qualify
    const UN2 = T.makeUpscalerT(61, "quarter"); UN2.layers[3].b[0] = 0.08;
    const sameN = LT.runLossTest({ splits: miniT, net, UR, UN: UR, Uc2: Uc, ...o2, round: 98 }), split = LT.runLossTest({ splits: miniT, net, UR, UN: UN2, Uc2: Uc, ...o2, round: 98 });
    ok("!! the rule's edges: U_TQ against itself is level on every family (each qualifies) but H1 cannot hold on three scenes, so it does not ship; a net qualifying on R but not on C does not qualify; each run deterministic",
        a.determinism === true && sameN.determinism === true && sameN.secondary.qualifiesFamilies === true && sameN.verdict.hypotheses.H1.reject === false && sameN.secondary.ships === false &&
        split.secondary.byFamily.R.qualifies === true && split.secondary.byFamily.C.qualifies === false && split.secondary.qualifiesFamilies === false && split.secondary.ships === false,
        `R ${split.secondary.byFamily.R.overUR.meanD.toFixed(4)}, C ${split.secondary.byFamily.C.overUR.meanD.toFixed(4)}`);
    let e1 = null; try { LT.runLossTest({ splits: miniT, net, UR, Uc2: Uc, ...o2, labels: R98.labels }); } catch (e) { e1 = e.message; }
    ok("  a round 98 test without U_TQN is refused by name", /round 98's test needs the shipped denoiser, U_TQ, U_TQN and C2's U_TQN/.test(e1 || ""), e1);
    // the round
    const R72 = LT.ROUND_UPSCALE_TEMPORAL_72, R87 = LT.ROUND_UPSCALE_TEMPORAL_87, [Qa] = R98.arms;
    ok("!! ROUND_UPSCALE_QUARTER_98: round 72's settings and seeds (round 87's training) on SPLITS_UPSCALE_QUARTER_98; one arm U_TQN, quarter, round 87's schedule, the crop loss, with C2; round 87's U_TQ the baseline; C1 at 44; temporalRound 98",
        R98.round === 98 && R98.splits === D.SPLITS_UPSCALE_QUARTER_98 && R98.c1Min === 44 && R98.net === null && R98.baseline === "render/upscale-net-r87.json" && R87.net === R98.baseline &&
        R98.results === "render/denoise-results-upscale-quarter-r98.json" && ["image", "sppIn", "sppRef", "sppRefTest", "test", "minGain", "seeds", "train"].every((k) => R98[k] === R72[k] && R87[k] === R72[k]) &&
        !("testOnly" in R98) && !R98.moving && !R98.h2 && !R98.hypFamily && Object.isFrozen(R98.arms) && R98.arms.length === 1 && Object.isFrozen(Qa) && Object.isFrozen(R98.labels) &&
        Qa.name === "U_TQN" && Qa.variant === "quarter" && Qa.variant === R87.variant && Qa.train === R72.train && Qa.c2 === true && Qa.loss === "crop" && Qa.net === "render/upscale-net-r98.json" &&
        R98.labels.UR === "U_TQ" && R98.labels.UN === "U_TQN" && LT.temporalRound(98) === R98 && LT.temporalRound(95) === LT.ROUND_UPSCALE_BALANCED_95);
    const cli = fs.readFileSync(path.join(ENG, "tools/denoiseStudy.mjs"), "utf8");
    const tr = cli.slice(cli.indexOf('"--harvest-upscale-temporal-train") && [94, 95, 98].includes(roundArg(args))')).split("} else if (")[0];
    const te = cli.slice(cli.indexOf('"--harvest-upscale-temporal-test") && roundArg(args) === 98)')).split("} else if (")[0];
    ok("!! the commands: round 98 trains through the arms' branch; its test runs runLossTest with U_TQ from the baseline's candidate, U_TQN from its file's, C2 from its file, and records each",
        cli.indexOf('"--harvest-upscale-temporal-train") && [94, 95, 98].includes(roundArg(args))') > 0 && /RD\.arms\.filter\(\(a\) => fs\.existsSync/.test(tr) &&
        cli.indexOf('"--harvest-upscale-temporal-test") && roundArg(args) === 98)') > 0 && /RD = LT\.temporalRound\(98\)/.test(te) &&
        /LT\.runLossTest\(\{ splits: RD\.splits, W: RD\.image, sppIn: RD\.sppIn, sppRef: RD\.sppRefTest, net: decodeNet\(shipped\.net\), UR: cand\(b0\), UN: cand\(tn\), Uc2: decodeNet\(tn\.c2\.net\),/.test(te) &&
        /round: RD\.round, harvest: true, test: RD\.test, c1Min: RD\.c1Min, labels: RD\.labels,/.test(te) && /tn = read\(RD\.arms\[0\]\.net\), b0 = read\(RD\.baseline\)/.test(te) &&
        /existsSync\(file\)/.test(te) && /out\.commit = startCommit/.test(te) && /out\.baseline = \{ file: RD\.baseline, candidate: b0\.candidate, commit: b0\.commit \}/.test(te) &&
        /loss: tn\.config\.loss/.test(te) && cli.indexOf('roundArg(args) === 98)') < cli.indexOf('"--harvest-upscale-temporal-test") && [94, 95].includes(roundArg(args))'));
}

console.log("\n6h. ROUND 94's VERDICT (section 208), RE-DERIVED FROM THE COMMITTED FILES");
{
    const { effects, signFlipUpper } = await imp("render/denoiseStats.mjs"), mean = (x) => x.reduce((q2, v) => q2 + v, 0) / x.length, near = (a, b, t = 5e-5) => Math.abs(a - b) <= t;
    const rd = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), out = rd("render/denoise-results-upscale-wide-r94.json"), Tb = out.tables, V = out.verdict, S = out.secondary;
    const dW = effects(Tb.UH, Tb.UW), dL = effects(Tb.UH, Tb.UL), lower = (a, ref) => a.filter((v, i) => v < ref[i]).length;
    ok("!! H94a and H94b re-derive from the tables: U_TW -0.01 % (21 of 48, p 0.509) and U_TL +1.33 % (27 of 48, p 0.094) against U_TH; neither supported",
        Tb.UH.length === 48 && near(mean(dW), -0.00013124823551822576, 1e-12) && mean(dW) === V.hypotheses.H1.meanD && lower(Tb.UW, Tb.UH) === 21 && V.hypotheses.H1.k === 21 &&
        signFlipUpper(dW) === V.hypotheses.H1.p && near(V.hypotheses.H1.p, 0.5086, 1e-4) && mean(dL) === V.hypotheses.H2.meanD && near(mean(dL), 0.01327, 1e-5) &&
        lower(Tb.UL, Tb.UH) === 27 && signFlipUpper(dL) === V.hypotheses.H2.p && near(V.hypotheses.H2.p, 0.0945, 1e-4) && !V.hypotheses.H1.reject && !V.hypotheses.H2.reject && V.run === "reported");
    ok("!! the controls: C1 48 and 48 of 48 for both, C2 the shuffled net 325 % worse than Bt (its mean d re-derived), determinism, no scene near its floor",
        ["H1", "H2"].every((h) => V.hypotheses[h].c1.netWins === 48 && V.hypotheses[h].c1.filterWins === 48 && V.hypotheses[h].c3.nearFloor === 0) &&
        V.controls.C2.meanD === mean(effects(Tb.bt, Tb.c2)) && near(V.controls.C2.meanD, -3.2532, 1e-4) && V.controls.C2.citedFrom === 94 && out.determinism === true);
    const fam = S.families, at = (a, f) => a.filter((_, i) => fam[i] === f), dF = (a, f) => mean(effects(at(Tb.UH, f), at(a, f)));
    ok("!! section 207's family condition re-derives: U_TW -1.29 % on R and +1.26 % on C, U_TL -1.77 % on R and +4.43 % on C -- both fail on R, so neither ships",
        near(dF(Tb.UW, "R"), -0.01289, 1e-5) && near(dF(Tb.UW, "C"), 0.01263, 1e-5) && near(dF(Tb.UL, "R"), -0.01773, 1e-5) && near(dF(Tb.UL, "C"), 0.04426, 1e-5) &&
        dF(Tb.UW, "R") === S.arms.UW.byFamily.R.overUH.meanD && dF(Tb.UL, "C") === S.arms.UL.byFamily.C.overUH.meanD &&
        !LT.familiesQualify([dF(Tb.UW, "R"), dF(Tb.UW, "C")]) && !LT.familiesQualify([dF(Tb.UL, "R"), dF(Tb.UL, "C")]) && S.arms.UW.ships === false && S.arms.UL.ships === false &&
        at(Tb.UW, "R").filter((v, i) => v < at(Tb.UH, "R")[i]).length === 6 && at(Tb.UL, "C").filter((v, i) => v < at(Tb.UH, "C")[i]).length === 19);
    ok("  the table: R Bt 0.0010380, U_TH 0.0010012, U_TW 0.0010029, U_TL 0.0010078; C Bt 0.0025878, U_TH 0.0023357, U_TW 0.0023032, U_TL 0.0022613",
        near(mean(at(Tb.bt, "R")), 0.0010380, 5e-8) && near(mean(at(Tb.UH, "R")), 0.0010012, 5e-8) && near(mean(at(Tb.UW, "R")), 0.0010029, 5e-8) && near(mean(at(Tb.UL, "R")), 0.0010078, 5e-8) &&
        near(mean(at(Tb.bt, "C")), 0.0025878, 5e-8) && near(mean(at(Tb.UH, "C")), 0.0023357, 5e-8) && near(mean(at(Tb.UW, "C")), 0.0023032, 5e-8) && near(mean(at(Tb.UL, "C")), 0.0022613, 5e-8));
    const tw = rd("render/upscale-net-r94w.json"), tl = rd("render/upscale-net-r94l.json");
    ok("!! the nets the test read: U_TW candidate 3 (half24, 24 wide, with C2) and U_TL candidate 3 (half, 3,000 steps, no C2), both at c4d52857; the test at b04e2851, U_TH r72's candidate 1",
        tw.candidate === 3 && tw.config.variant === "half24" && tw.runs.every((r) => r.losses.length === 1500) && tw.c2 !== null && tw.commit === "c4d52857" && tw.round === 94 &&
        tl.candidate === 3 && tl.config.variant === "half" && tl.runs.every((r) => r.losses.length === 3000) && tl.c2 === null && tl.commit === "c4d52857" &&
        out.trained.map((t) => `${t.arm}:${t.candidate}:${t.commit}`).join() === "U_TW:3:c4d52857,U_TL:3:c4d52857" && out.trained[0].valMean === tw.runs.find((r) => r.seed === 3).valMean &&
        out.commit === "b04e2851" && out.baseline.candidate === 1 && out.baseline.commit === "670c28bd" && out.cache.hits === 0 && out.cache.misses === 48);
    const pre = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s208 = pre.slice(pre.indexOf("## 208. "), pre.indexOf("## 209. "));
    ok("  section 208 reads it so: both fail, P2-P5 missed and P1 held, the R gap closed as a target for this net's family",
        pre.indexOf("## 208. ") > 0 && /BOTH FAIL/.test(s208) && /\*\*P4\*\* \(the gain is mostly R's\): \*\*missed, the other way\.\*\*/.test(s208) &&
        /\*\*P1\*\* \(C1 and C3 hold\): held\./.test(s208) && /\*\*The R\s+gap closes as a target for this net's family\.\*\*/.test(s208));
    // SABOTAGED (in the committed files and section 208, each restored byte-identical): V2 H2's p typed 0.0944, V3 the test's commit typed
    //   b04e2852, V4 U_TL's file given a C2, V5 section 208 calling P4 held, V6 section 208 leaving the R gap open -> 1 red each; V1 one U_TW
    //   grade nudged 1 % -> 3 red.
}

console.log("\n6j. ROUND 95's VERDICT (section 212), RE-DERIVED FROM THE COMMITTED FILES");
{
    const { effects, signFlipUpper } = await imp("render/denoiseStats.mjs"), mean = (x) => x.reduce((q2, v) => q2 + v, 0) / x.length, near = (a, b, t = 5e-5) => Math.abs(a - b) <= t;
    const rd = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), out = rd("render/denoise-results-upscale-balanced-r95.json"), Tb = out.tables, V = out.verdict, S = out.secondary;
    const dB = effects(Tb.UH, Tb.UW), dN = effects(Tb.UH, Tb.UL), lower = (a, ref) => a.filter((v, i) => v < ref[i]).length;
    ok("!! H95a and H95b re-derive from the tables: U_TB -1.16 % (19 of 48, p 0.960) not supported; U_TN +1.63 % (33 of 48, p 0.0034 under Holm's 0.025) supported",
        Tb.UH.length === 48 && S.labels.UW === "U_TB" && S.labels.UL === "U_TN" && mean(dB) === V.hypotheses.H1.meanD && near(mean(dB), -0.011605, 1e-6) &&
        lower(Tb.UW, Tb.UH) === 19 && V.hypotheses.H1.k === 19 && signFlipUpper(dB) === V.hypotheses.H1.p && near(V.hypotheses.H1.p, 0.9604, 1e-4) && !V.hypotheses.H1.reject &&
        mean(dN) === V.hypotheses.H2.meanD && near(mean(dN), 0.016274, 1e-6) && lower(Tb.UL, Tb.UH) === 33 && signFlipUpper(dN) === V.hypotheses.H2.p &&
        near(V.hypotheses.H2.p, 0.003408, 1e-6) && V.hypotheses.H2.threshold === 0.025 && V.hypotheses.H2.reject === true && V.run === "reported");
    ok("!! the controls: C1 48 and 48 of 48 for both, C2 the shuffled net 382 % worse than Bt (its mean d re-derived), determinism, no scene near its floor",
        ["H1", "H2"].every((h) => V.hypotheses[h].c1.netWins === 48 && V.hypotheses[h].c1.filterWins === 48 && V.hypotheses[h].c3.nearFloor === 0) &&
        V.controls.C2.meanD === mean(effects(Tb.bt, Tb.c2)) && near(V.controls.C2.meanD, -3.8246, 1e-4) && V.controls.C2.citedFrom === 95 && out.determinism === true);
    const fam = S.families, at = (a, f) => a.filter((_, i) => fam[i] === f), dF = (a, f) => mean(effects(at(Tb.UH, f), at(a, f)));
    ok("!! the family condition re-derives: U_TB +0.27 % on R and -2.59 % on C (fails on C); U_TN +3.66 % on R (23 of 24) and -0.41 % on C -- U_TN alone qualifies and ships",
        near(dF(Tb.UW, "R"), 0.002699, 1e-6) && near(dF(Tb.UW, "C"), -0.025909, 2e-6) && near(dF(Tb.UL, "R"), 0.036619, 2e-6) && near(dF(Tb.UL, "C"), -0.004071, 2e-6) &&
        dF(Tb.UW, "R") === S.arms.UW.byFamily.R.overUH.meanD && dF(Tb.UL, "C") === S.arms.UL.byFamily.C.overUH.meanD &&
        !LT.familiesQualify([dF(Tb.UW, "R"), dF(Tb.UW, "C")]) && LT.familiesQualify([dF(Tb.UL, "R"), dF(Tb.UL, "C")]) && S.arms.UW.ships === false && S.arms.UL.ships === true &&
        at(Tb.UL, "R").filter((v, i) => v < at(Tb.UH, "R")[i]).length === 23 && at(Tb.UW, "C").filter((v, i) => v < at(Tb.UH, "C")[i]).length === 6);
    ok("  the table: R Bt 0.0007647, U_TH 0.0007459, U_TB 0.0007472, U_TN 0.0007249; C Bt 0.0025729, U_TH 0.0023603, U_TB 0.0024083, U_TN 0.0023624",
        near(mean(at(Tb.bt, "R")), 0.0007647, 5e-8) && near(mean(at(Tb.UH, "R")), 0.0007459, 5e-8) && near(mean(at(Tb.UW, "R")), 0.0007472, 5e-8) && near(mean(at(Tb.UL, "R")), 0.0007249, 5e-8) &&
        near(mean(at(Tb.bt, "C")), 0.0025729, 5e-8) && near(mean(at(Tb.UH, "C")), 0.0023603, 5e-8) && near(mean(at(Tb.UW, "C")), 0.0024083, 5e-8) && near(mean(at(Tb.UL, "C")), 0.0023624, 5e-8));
    const tb = rd("render/upscale-net-r95b.json"), tn = rd("render/upscale-net-r95n.json");
    ok("!! the nets the test read: U_TB candidate 1 (half, family loss, w_R 1.632 and w_C 0.368, with C2) and U_TN candidate 1 (half, crop loss, no C2), both at a50a0c96; the test at d770dbd2, U_TH r72's candidate 1",
        tb.candidate === 1 && tb.config.variant === "half" && tb.config.loss === "family" && near(tb.config.familyWeights.w.R, 1.63205, 1e-5) && near(tb.config.familyWeights.w.C, 0.36795, 1e-5) &&
        tb.runs.every((r) => r.losses.length === 1500) && tb.c2 !== null && tb.commit === "a50a0c96" && tb.round === 95 &&
        tn.candidate === 1 && tn.config.variant === "half" && tn.config.loss === "crop" && tn.c2 === null && tn.commit === "a50a0c96" && tn.runs.every((r) => r.losses.length === 1500) &&
        out.trained.map((t) => `${t.arm}:${t.candidate}:${t.commit}`).join() === "U_TB:1:a50a0c96,U_TN:1:a50a0c96" && out.trained[1].valMean === tn.runs.find((r) => r.seed === 1).valMean &&
        out.commit === "d770dbd2" && out.baseline.candidate === 1 && out.baseline.commit === "670c28bd" && out.cache.hits === 25 && out.cache.misses === 23);
    const pre = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s212 = pre.slice(pre.indexOf("## 212. "), pre.indexOf("## 213. "));
    ok("  section 212 reads it so: H95b holds, U_TN qualifies (One qualifies), P1 held, P3-P5 missed with P4 the other way, U_TQ on the same loss next for the Intel",
        pre.indexOf("## 212. ") > 0 && pre.indexOf("## 212. ") < pre.indexOf("## 213. ") && /H95b HOLDS/.test(s212) && /"One qualifies\."/.test(s212) &&
        /\*\*P1\*\* \(C1 and C3 hold\): held\./.test(s212) && /\*\*P4\*\* [^\n]*: \*\*missed, the other way\.\*\*/.test(s212) && /\*\*P5\*\* [^\n]*: missed\./.test(s212) &&
        /\*\*The same loss for U_TQ becomes the\s+Intel class's next round\*\*/.test(s212));
    // SABOTAGED (in the committed files and section 212, each restored byte-identical): V1 H2's p typed 0.0034, V3 U_TN's file's commit typed
    //   a50a0c97, V4 the cache's hits typed 24, V5 section 212 calling P4 held, V6 section 212 reading "Both fail" -> 1 red each; V2 one U_TN
    //   grade nudged 1 % -> 3 red.
}

console.log("\n6l. ROUND 98's VERDICT (section 218), RE-DERIVED FROM THE COMMITTED FILES");
{
    const { effects, signFlipUpper } = await imp("render/denoiseStats.mjs"), mean = (x) => x.reduce((q2, v) => q2 + v, 0) / x.length, near = (a, b, t = 5e-5) => Math.abs(a - b) <= t;
    const rd = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), out = rd("render/denoise-results-upscale-quarter-r98.json"), Tb = out.tables, V = out.verdict, S = out.secondary, H = V.hypotheses.H1;
    const d = effects(Tb.UR, Tb.UN), lower = (a, ref) => a.filter((v, i) => v < ref[i]).length;
    ok("!! H98 re-derives from the tables: U_TQN +1.30 % against U_TQ (35 of 48, p 0.00029 under 0.05), supported",
        Tb.UR.length === 48 && S.labels.UR === "U_TQ" && S.labels.UN === "U_TQN" && mean(d) === H.meanD && near(mean(d), 0.012980, 1e-6) &&
        lower(Tb.UN, Tb.UR) === 35 && H.k === 35 && signFlipUpper(d) === H.p && near(H.p, 0.00029147, 1e-8) && H.threshold === 0.05 && H.reject === true && H.status === "supported" &&
        Object.keys(V.hypotheses).join() === "H1" && V.run === "reported" && V.reasons.length === 0);
    ok("!! the controls: C1 48 and 48 of 48, C2 the shuffled net 149 % worse than Bt (its mean d re-derived), C4, C5, determinism, no scene near its floor",
        H.c1.netWins === 48 && H.c1.filterWins === 48 && H.c1.ok && H.c3.nearFloor === 0 && V.controls.C1 === true && V.controls.C4 === true && V.controls.C5 === true &&
        V.controls.C2.meanD === mean(effects(Tb.bt, Tb.c2)) && near(V.controls.C2.meanD, -1.48913, 1e-5) && V.controls.C2.ok && V.controls.C2.citedFrom === 98 && out.determinism === true);
    const fam = S.families, at = (a, f) => a.filter((_, i) => fam[i] === f), dF = (a, f, ref = Tb.UR) => mean(effects(at(ref, f), at(a, f))), lF = (a, f, ref = Tb.UR) => at(a, f).filter((v, i) => v < at(ref, f)[i]).length;
    ok("!! the family condition re-derives: U_TQN +2.91 % on R (23 of 24) and -0.32 % on C (12 of 24) -- it qualifies and ships by section 217's rule",
        fam.filter((f) => f === "R").length === 24 && fam.filter((f) => f === "C").length === 24 &&
        near(dF(Tb.UN, "R"), 0.029144, 1e-6) && near(dF(Tb.UN, "C"), -0.003184, 1e-6) && lF(Tb.UN, "R") === 23 && lF(Tb.UN, "C") === 12 &&
        dF(Tb.UN, "R") === S.byFamily.R.overUR.meanD && dF(Tb.UN, "C") === S.byFamily.C.overUR.meanD && LT.familiesQualify([dF(Tb.UN, "R"), dF(Tb.UN, "C")]) &&
        S.qualifiesFamilies === true && S.ships === true);
    ok("  the descriptive tables: relMSE R Bt 0.0007557, U_TQ 0.0007343, U_TQN 0.0007173; C Bt 0.0029555, U_TQ 0.0027338, U_TQN 0.0027471; against Bt U_TQ 3.94 / 7.46 / 5.70 %, U_TQN 6.85 / 7.14 / 7.00 %",
        near(mean(at(Tb.bt, "R")), 0.0007557, 5e-8) && near(mean(at(Tb.UR, "R")), 0.0007343, 5e-8) && near(mean(at(Tb.UN, "R")), 0.0007173, 5e-8) &&
        near(mean(at(Tb.bt, "C")), 0.0029555, 5e-8) && near(mean(at(Tb.UR, "C")), 0.0027338, 5e-8) && near(mean(at(Tb.UN, "C")), 0.0027471, 5e-8) &&
        near(dF(Tb.UR, "R", Tb.bt), 0.03939, 5e-6) && near(dF(Tb.UR, "C", Tb.bt), 0.07462, 5e-6) && near(mean(effects(Tb.bt, Tb.UR)), 0.05700, 5e-6) &&
        near(dF(Tb.UN, "R", Tb.bt), 0.06853, 5e-6) && near(dF(Tb.UN, "C", Tb.bt), 0.07143, 5e-6) && near(mean(effects(Tb.bt, Tb.UN)), 0.06998, 5e-6) &&
        lF(Tb.UR, "R", Tb.bt) === 14 && lF(Tb.UR, "C", Tb.bt) === 22 && lF(Tb.UN, "R", Tb.bt) === 18 && lF(Tb.UN, "C", Tb.bt) === 23);
    const tn = rd("render/upscale-net-r98.json");
    ok("!! the nets the test read: U_TQN candidate 1 (quarter, crop loss, 1,500 steps, with C2) at 3670a72d; the test at f30f2eed from a full cache (48 hits), U_TQ r87's candidate 1 at 3b0075c2",
        tn.candidate === 1 && tn.config.variant === "quarter" && tn.config.loss === "crop" && tn.round === 98 && tn.commit === "3670a72d" && tn.c2 !== null &&
        tn.runs.length === 3 && tn.runs.every((r) => r.losses.length === 1500) && out.trained.length === 1 && out.trained[0].arm === "U_TQN" && out.trained[0].candidate === 1 &&
        out.trained[0].commit === "3670a72d" && out.trained[0].valMean === tn.runs.find((r) => r.seed === 1).valMean && near(out.trained[0].valMean, 1.7175e-3, 5e-8) &&
        out.commit === "f30f2eed" && out.baseline.file === "render/upscale-net-r87.json" && out.baseline.candidate === 1 && out.baseline.commit === "3b0075c2" &&
        out.cache.hits === 48 && out.cache.misses === 0);
    const pre = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i218 = pre.indexOf("## 218. "), s218 = pre.slice(i218);
    ok("  section 218 reads it so: H98 holds, U_TQN qualifies, P1-P4 held, the failed first attempt said, the Intel chain and page check next with Keith's call after",
        i218 > pre.indexOf("## 217. ") && pre.indexOf("(Section 218 is held for round 98's verdict.)") < i218 && /H98 HOLDS/.test(s218) && /\*\*U_TQN qualifies by section 217's rule:\*\*/.test(s218) &&
        ["P1", "P2", "P3", "P4"].every((k) => new RegExp("\\*\\*" + k + "\\*\\* \\([^\\n]*\\): held").test(s218)) && /\*\*Its first attempt exited 1 after about ten hours\*\*/.test(s218) &&
        /committed unread at 5569223a/.test(s218) && /\| H98, U_TQN against U_TQ \| \*\*\+1\.30 %\*\* \| 35 of 48 \| \*\*0\.00029\*\* \|/.test(s218) && /Then the switch is Keith's call/.test(s218));
    // the correction: C1 is each chain against the NOISY input; the references against Bt are 35, 32 and 36 of 48 (rounds 94, 95, 98)
    const t94 = rd("render/denoise-results-upscale-wide-r94.json").tables, t95 = rd("render/denoise-results-upscale-balanced-r95.json").tables;
    ok("  section 218's correction: C1 counts the new nets and the references against the noisy input, 48 of 48 each in rounds 94, 95 and 98; against Bt the references are lower on 35, 32 and 36",
        [[t94.UH, t94], [t94.UW, t94], [t94.UL, t94], [t95.UH, t95], [t95.UW, t95], [t95.UL, t95], [Tb.UR, Tb], [Tb.UN, Tb]].every(([a, t]) => lower(a, t.noisy) === 48) &&
        lower(t94.UH, t94.bt) === 35 && lower(t95.UH, t95.bt) === 32 && lower(Tb.UR, Tb.bt) === 36 && /\*\*A correction to this section's C1 line/.test(s218) &&
        /U_TH on 35 of 48 \(round 94\) and 32 of 48 \(round 95\), U_TQ on 36 of 48 \(round 98\)/.test(s218));
    // SABOTAGED (in the committed files and section 218, each restored byte-identical): Z1 H98's p typed 0.00029, Z2 the cache's hits typed 47,
    //   Z3 the baseline's commit typed 3b0075c3, Z4 section 218 calling P3 missed, Z5 it leaving the failed attempt out, Z6 its table reading
    //   36 of 48 -> 1 red each; Z7 one U_TQN grade nudged 1 % -> 3 red.
    //   The correction's row, each in its own worktree: Z8 the correction saying U_TQ beats Bt on 48 of 48 -> 1 red; Z9 one round 94 Bt grade set
    //   below U_TH's -> 3 red.
}

console.log("\n6f. ROUND 93 (section 205): Bt_L AGAINST Bt WITH THE LIGHTS MOVING -- A TEST ONLY");
{
    // SABOTAGED, each restored byte-identical (against this gate, denoiseTemporalUpscale-selfcheck, denoiseScenes-selfcheck and studyJobs-selfcheck): L9 Bt_L's light Bt's, L10 H2 the
    //   first tau, L12 C2 against Bt, L13 the still cost from the moving, L14 the still cost at 2 %, L16 the paired d reversed, L18 C1 at 22, L20 the command dropping the taus, L22 the fly
    //   running round 92, L23 the fly producing another file, L24 the cache key without the taus, L28 the family's still gains from the moving, L29 the moving gains from the still -> 1 red
    //   each; L17 the split not reserved, L19 taus 0.10 and 0.20, L21 temporalRound 93 giving round 83 -> 2 red each. L8 (U_T's input on Bt's length), L11 (C2 on Bt's history), L15 (the
    //   condition taken strictly) and L27 (the still restarts from the moving) -> *** 0 RED at first ***; the rows marked below were added, and each then went 1 red.
    const { effects, signFlipUpper } = await imp("render/denoiseStats.mjs"), TU = await imp("render/denoiseTemporalUpscale.mjs"), same = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    const mean = (x) => x.reduce((q, v) => q + v, 0) / x.length, J = JSON.stringify;
    const e2 = T.temporalExample("R", 990950, net, { ...o, lumTaus: [1e12, 0.1] }), e0 = T.temporalExample("R", 990950, net, o);
    const dBt = Math.max(...e2.lum[0].bt.map((v, i) => Math.abs(v - e0.bt[i]))), dX = Math.max(...e2.lum[0].x.map((v, i) => Math.abs(v - e0.x[i])));
    ok("!! lumTaus adds one Bt_L per tau, in order: with a tau no change reaches it is Bt (its light and U_T's input on it) to rounding; at 0.1 it differs, stores a shorter mean history and restarts a share in (0, 1); the rest of the example is Bt's own, and without lumTaus there is no `lum`",
        e2.lum.length === 2 && e2.lum[0].tau === 1e12 && e2.lum[1].tau === 0.1 && dBt < 1e-12 && dX < 1e-12 && e2.lum[0].restarted === 0 &&
        e2.lum[1].bt.some((v, i) => Math.abs(v - e0.bt[i]) > 1e-6) && e2.lum[1].n < e2.lum[0].n && e2.lum[1].restarted > 0 && e2.lum[1].restarted < 1 &&
        same(e2.bt, e0.bt) && same(e2.x, e0.x) && !("lum" in e0) && Math.abs(e2.lum[0].n - LT.meanHistory(e0)) < 1e-9,
        `Bt_L(0.1): mean history ${e2.lum[1].n.toFixed(3)} against ${e2.lum[0].n.toFixed(3)}, ${(100 * e2.lum[1].restarted).toFixed(2)} % restarted; worst ${dBt.toExponential(1)}`);
    const miniT = Object.freeze({ T1: Object.freeze({ family: "R+C", families: Object.freeze(["R", "C", "R"]), seeds: Object.freeze([990956, 990957, 990958]) }) });
    const Uc = T.makeUpscalerT(43, "half"); Uc.layers[3].b[2] = 0.3; Uc.layers[3].W.fill(0.02);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lum93-")), { openCache } = await imp("render/denoiseCache.mjs");
    const r = LT.runLumRejectTest({ splits: miniT, net, Uc2: Uc, ...o, sppRef: 8, c1Min: 0, cache: openCache(dir, { t: 93 }) }), Tb = r.tables, St = r.still, H = r.verdict.hypotheses, sec = r.secondary;
    ok("!! H93a is Bt_L at the first tau against Bt and H93b the second, both on the MOVING scenes; C2 is the shuffled U_TH on the first tau's history against that Bt_L; every arm is graded on every scene, moving and still",
        same(H.H1.d, effects(Tb.bt, Tb.L[0])) && same(H.H2.d, effects(Tb.bt, Tb.L[1])) && r.verdict.controls.C2.meanD === mean(effects(Tb.L[0], Tb.c2)) && r.verdict.controls.C2.citedFrom === 93 &&
        [Tb.bt, Tb.b1, Tb.noisy, Tb.floor, Tb.c2, ...Tb.L, St.bt, St.b1, ...St.L].every((a) => a.length === 3) && J(r.lumTaus) === J([0.1, 0.25]) && same(sec.c2, effects(Tb.L[0], Tb.c2)));
    const pd = (b, l) => { const d = b.map((v, i) => v - l[i]); return { overBt: 1 - mean(l) / mean(b), meanD: mean(d), lLower: l.filter((v, i) => v < b[i]).length, pLLower: signFlipUpper(d), pBtLower: signFlipUpper(d.map((v) => -v)) }; };
    ok("!! the description re-derives: each tau against Bt paired by scene, moving and still (the gain, mean d, count, the one-sided p each way); the still-twin cost and section 205's 1 % condition on it; Bt over B1 moving and still",
        [0, 1].every((k) => J(sec.moving[k]) === J({ tau: r.lumTaus[k], ...pd(Tb.bt, Tb.L[k]) }) && J(sec.still[k]) === J({ tau: r.lumTaus[k], ...pd(St.bt, St.L[k]) }) &&
            sec.stillCost[k].tau === r.lumTaus[k] && sec.stillCost[k].cost === mean(St.L[k]) / mean(St.bt) - 1 && sec.stillCost[k].qualifies === (sec.stillCost[k].cost <= 0.01)) &&
        sec.btOverB1.moving === 1 - mean(Tb.bt) / mean(Tb.b1) && sec.btOverB1.still === 1 - mean(St.bt) / mean(St.b1) && LT.STILL_COST_MAX === 0.01);
    const F = sec.byFamily, k = [0, 2], at = (a) => k.map((i) => a[i]);
    ok("  ...by family (R is scenes 0 and 2), and the history: each arm's mean stored length and share restarted, moving and still, Bt_L's at most Bt's",
        sec.families.join() === "R,C,R" && F.R.n === 2 && F.C.n === 1 && F.R.moving.bt === mean(at(Tb.bt)) && F.R.moving.L[1] === 1 - mean(at(Tb.L[1])) / mean(at(Tb.bt)) && F.C.still.L[0] === 1 - St.L[0][1] / St.bt[1] &&
        sec.history.moving.L.length === 2 && sec.history.still.restarted.length === 2 && sec.history.moving.L.every((v) => v <= sec.history.moving.bt + 1e-9) && sec.history.moving.restarted.every((v) => v >= 0 && v <= 1));
    // L8 (U_T's input on Bt's length), L11 (C2 on Bt's history) and L27 (the still twins' restarts from the moving) first went 0 red: the rows read the run's own tables. The
    //   three scenes are built again here, moving and still, and the run's C2, history and restarts are re-derived from them
    const { lightMotion } = await imp("render/movingScenes.mjs"), { gradeDisplay } = await imp("render/learnedUpscaleStudy.mjs"), oo = { ...o, sppRef: 8, ref2: true, lumTaus: LT.LUM_TAUS };
    const pairs = miniT.T1.seeds.map((sd, i) => { const f = miniT.T1.families[i], st = T.temporalExample(f, sd, net, oo); return { st, mv: T.temporalExample(f, sd, net, { ...oo, motion: lightMotion(D.makeScene(f, sd)), refs: { ref: st.ref, ref2: st.ref2 } }) }; });
    const nOf = (ex, k) => { let q = 0; for (let p = 0; p < ex.W * ex.H; p++) q += ex.lum[k].x[p * T.UT_CHANNELS + 9] * FRAMES; return q / (ex.W * ex.H); };
    ok("!! re-derived from the scenes built again: C2 is the shuffled U_TH on Bt_L's input (not Bt's); each Bt_L's input carries its own stored length (channel 9); the history and restart shares, moving and still, are each arm's own",
        pairs.every((q, i) => Tb.c2[i] === gradeDisplay(T.temporalChain(Uc, { ...q.mv, x: q.mv.lum[0].x }), q.mv) && Tb.c2[i] !== gradeDisplay(T.temporalChain(Uc, q.mv), q.mv)) &&
        pairs.every((q) => [0, 1].every((k) => Math.abs(nOf(q.mv, k) - q.mv.lum[k].n) < 1e-9)) && pairs.some((q) => Math.abs(q.mv.lum[0].n - LT.meanHistory(q.mv)) > 1e-3) &&
        [0, 1].every((k) => sec.history.moving.restarted[k] === mean(pairs.map((q) => q.mv.lum[k].restarted)) && sec.history.still.restarted[k] === mean(pairs.map((q) => q.st.lum[k].restarted)) &&
            sec.history.moving.L[k] === mean(pairs.map((q) => q.mv.lum[k].n)) && sec.history.still.L[k] === mean(pairs.map((q) => q.st.lum[k].n))) &&
        pairs.some((q) => q.mv.lum[0].restarted !== q.st.lum[0].restarted));
    // L15 (the condition taken strictly) first went 0 red: only its edge tells them apart
    ok("  section 205's still-twin condition at its edge: a cost of exactly 1 % qualifies, a hair over does not, a gain qualifies", LT.stillQualifies(0.01) && !LT.stillQualifies(0.0100001) && LT.stillQualifies(-0.05));
    let e1 = null, e3 = null; try { LT.runLumRejectTest({ splits: miniT, net, Uc2: Uc, lumTaus: [0.1], ...o }); } catch (e) { e1 = e.message; } try { LT.runLumRejectTest({ splits: miniT, net, ...o }); } catch (e) { e3 = e.message; }
    ok("  the test is two taus and needs round 72's C2 U_TH: one tau or no C2 is refused", /two taus/.test(e1 || "") && /C2 U_TH/.test(e3 || ""));
    fs.rmSync(dir, { recursive: true, force: true });
    const R93 = LT.ROUND_UPSCALE_LUMREJECT_93, S93 = D.SPLITS_UPSCALE_LUMREJECT_93, R83 = LT.ROUND_UPSCALE_LIGHTS;
    const prev = new Set([...D.SPLITS_UPSCALE_TEMPORAL_92.T1.seeds, ...D.SPLITS_COUNT_91.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_89.T1.seeds, ...D.SPLITS_UPSCALE_LIGHTS.T1.seeds]);
    ok("!! ROUND_UPSCALE_LUMREJECT_93: a test only, round 83's moving lights and settings, taus 0.10 and 0.25 (frozen), C2 from round 72's U_TH file, C1 at 44 of 48, on 48 new scenes (103000-103023 R, 104000-104023 C), reserved; its own results file; temporalRound 93; the cache key names the taus",
        R93.round === 93 && R93.testOnly === true && R93.lights === true && R93.moving === true && R93.lumTaus === LT.LUM_TAUS && J(LT.LUM_TAUS) === "[0.1,0.25]" && Object.isFrozen(LT.LUM_TAUS) && R93.c1Min === 44 &&
        R93.net === "render/upscale-net-r72.json" && ["image", "sppIn", "sppRefTest", "test", "minGain", "variant"].every((q) => R93[q] === R83[q]) && R93.splits === S93 &&
        S93.T1.seeds.length === 48 && S93.T1.seeds.slice(0, 24).every((x, i) => x === 103000 + i && S93.T1.families[i] === "R") && S93.T1.seeds.slice(24).every((x, i) => x === 104000 + i && S93.T1.families[24 + i] === "C") &&
        S93.T1.seeds.every((x) => D.isDatasetSeed(x) && !prev.has(x)) && R93.results === "render/denoise-results-upscale-lumreject-r93.json" && LT.temporalRound(93) === R93 && LT.lumKey([0.1, 0.25]) === "-lum10-25");
    const cli = fs.readFileSync(path.join(ENG, "tools/denoiseStudy.mjs"), "utf8"), b0 = cli.indexOf('} else if (args.includes("--harvest-upscale-temporal-test")) {'), br = cli.slice(b0, cli.indexOf("} else if (", b0 + 10)).replace(/\/\/.*$/gm, "");
    ok("  the test command runs the rejection test first for a round with taus, and hands it the round's taus",
        /\(RD\.lumTaus \? LT\.runLumRejectTest : RD\.sampling \?/.test(br) && /lumTaus: RD\.lumTaus,/.test(br));
}

console.log("\n7. SECTION 170: ROUND 72's COMMITTED HARVESTS, READ BACK -- U_TH BEAT Bt BY 5.4 %");
{
    const R = LT.ROUND_UPSCALE_TEMPORAL_72, tr = JSON.parse(fs.readFileSync(path.join(ENG, R.net), "utf8")), res = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), Tb = res.tables;
    const vals = tr.runs.map((r) => r.valMean), mean = (a) => a.reduce((q, v) => q + v, 0) / a.length;
    ok("!! round 72's training file: U_TH (variant half), 512-sample targets, the candidate seed 1 with the lowest validation loss (1.661e-3), at 670c28bd",
        tr.round === 72 && tr.config.variant === "half" && tr.config.sppRef === 512 && tr.candidate === 1 && tr.commit === "670c28bd" && tr.runs.length === 3 &&
        tr.runs.find((r) => r.seed === 1).valMean === Math.min(...vals) && Math.abs(vals[0] - 1.6612e-3) < 5e-8 && tr.c2.seed === 1 && T.isHalfT(decodeNet(tr.runs[0].net)));
    const { verdict } = await imp("render/denoiseStats.mjs");
    const again = verdict({ sets: { H1: { noisy: Tb.noisy, filter: Tb.bt, net: [Tb.U], floor: Tb.floor }, H2: { noisy: Tb.noisy, filter: Tb.b1, net: [Tb.U], floor: Tb.floor } }, shuffled: null,
        c2Prior: { round: 72, meanD: res.verdict.controls.C2.meanD, ok: res.verdict.controls.C2.ok }, determinism: res.determinism, seedsDistinct: true, test: "signflip", c1Of: "candidate", c1Min: 22 });
    const H1 = again.hypotheses.H1, H2 = again.hypotheses.H2;
    ok("!! *** section 170: verdict() over the committed tables gives the file's verdict -- REPORTED, every control held, H72a SUPPORTED (16 of 24, p 0.0066), H72b supported (24 of 24) ***",
        again.run === "reported" && res.verdict.run === "reported" && H1.status === "supported" && H2.status === "supported" && H1.k === 16 && H2.k === 24 &&
        Math.abs(H1.p - 0.0066182613372802734) < 1e-12 && H1.c1.netWins === 24 && H1.c3.nearFloor === 0 && res.verdict.controls.C2.ok === true && res.verdict.controls.C2.citedFrom === 72 &&
        res.round === 72 && res.commit === "c9f2a1bc" && res.trained.candidate === 1 && res.trained.commit === "670c28bd", `H1 ${H1.k}/24 p ${H1.p.toFixed(4)}; H2 ${H2.k}/24`);
    const gain = 1 - mean(Tb.U) / mean(Tb.bt), z = res.secondary.correction;
    ok("!! *** ...and the 1 % rule is MET: U_TH's mean display relMSE 1.6702e-3 against Bt's 1.7663e-3, 5.44 % below -- inside P2's 2-8 %, 56 % of round 70's 9.65 % on another set ***",
        gain >= R.minGain && Math.abs(gain - 0.05441) < 5e-5 && Math.abs(res.secondary.gainOverBt - gain) < 1e-15 && Math.abs(mean(z) - 0.009510) < 1e-5, `${(100 * gain).toFixed(2)} % below Bt; correction ${(100 * mean(z)).toFixed(2)} %`);
    const d = H1.d, gR = 1 - mean(Tb.U.slice(0, 12)) / mean(Tb.bt.slice(0, 12)), gC = 1 - mean(Tb.U.slice(12)) / mean(Tb.bt.slice(12));
    ok("  descriptively: on C 9 of 12, 6.4 % below Bt; on R 7 of 12, 0.18 % -- the gain is C's, as round 70's mostly was",
        d.slice(12).filter((x) => x > 0).length === 9 && d.slice(0, 12).filter((x) => x > 0).length === 7 && Math.abs(gC - 0.0636) < 5e-4 && Math.abs(gR - 0.0018) < 5e-4);
}

{   // v4909 -- temporalInput, UTH_WIDTH and UT_VARIANTS, exercised (found unnamed by definitionGates at the ship). SABOTAGED, each restored
    // byte-identical: T1 temporalInput's depth d / (2 + d) -> 1 red; T2 UT_VARIANTS gaining "quarter" -> 1 red.
    const W = 3, H = 2, n = W * H, v = (k) => Float64Array.from({ length: n * 3 }, (_, i) => k + i / 100), nn = Float64Array.from({ length: n }, (_, p) => p + 1), dep = Float64Array.from({ length: n }, (_, p) => (p === 0 ? 1e9 : p));
    const x = T.temporalInput(v(1), v(2), v(3), nn, v(4), v(5), dep, W, H), at = (p, c) => x[p * T.UT_CHANNELS + c];
    ok("  v4909: temporalInput lays out U_T's 17 channels -- A, Au, C, n / 8, albedo, normal, depth d / (1 + d) with a miss as 0",
        x.length === n * 17 && at(4, 0) === 1.12 && at(4, 4) === 2.13 && at(4, 8) === 3.14 && at(4, 9) === 5 / FRAMES && at(4, 11) === 4.13 && at(4, 15) === 5.14 && at(4, 16) === 4 / 5 && at(0, 16) === 0);
    // round 84 (section 190) added "half8": this row read "full,half" until then
    // round 87 (section 195) added "quarter": this row read "full,half,half8" until then
    // round 94 (section 207) added "half24": this row read "full,half,half8,quarter" (isHalfT "false,true,true,true", scales "1,2,2,4") until then
    ok("  v4909: U_TH is UTH_WIDTH (16) wide in every hidden layer and isHalfT reads it; UT_VARIANTS is full, half, half8 (round 84) and quarter (round 87), and makeUpscalerT builds each",
        T.UTH_WIDTH === 16 && T.UTH_SHAPE.slice(0, 3).every((l) => l[1] === T.UTH_WIDTH) && T.UT_VARIANTS.join() === "full,half,half8,quarter,half24" && Object.isFrozen(T.UT_VARIANTS) &&
        T.UT_VARIANTS.map((vv) => T.isHalfT(T.makeUpscalerT(seededRandom(3), vv))).join() === "false,true,true,true,true" &&
        T.UT_VARIANTS.map((vv) => T.scaleOfT(T.makeUpscalerT(seededRandom(3), vv))).join() === "1,2,2,4,2");
}

{   // round 77 (section 176): exampleFrames, the eight frames temporalExample takes (moved out of it so a moving frame can be held to sceneAt)
    // SABOTAGED, restored byte-identical: X1 each frame's shift the unscaled jitter -> 2 red (this row, and section 1's channels 6-8);
    // O1 the test's start commit dropped from the command -> 1 red (the order row in section 4, re-pointed at round 77's call site).
    const TU = await imp("render/denoiseTemporalUpscale.mjs"), net0 = decodeNet(JSON.parse(fs.readFileSync(path.join(ENG, "render", "denoise-net-r11.json"), "utf8")).net);
    const S = D.makeScene("R", 990950), fr = T.exampleFrames(S, net0, { W: 16, sppIn: 1 }), ex = T.temporalExample("R", 990950, net0, { W: 16, sppIn: 1, sppRef: 2 });
    const C = TU.shiftResample(fr[FRAMES - 1].y, 16, 16, ...fr[FRAMES - 1].shift), c6 = []; for (let p = 0; p < 256; p++) for (let c = 0; c < 3; c++) c6.push(ex.x[p * T.UT_CHANNELS + 6 + c]);
    ok("  exampleFrames: eight frames, each W x W after EASU with its jitter's full-size shift, and the last one, re-sampled, is the example's C (channels 6-8) bit for bit",
        fr.length === FRAMES && fr.every((f, k) => f.y.length === 768 && f.input.length === 192 && f.shift.join() === TU.halfShift(TU.JITTER[k]).join()) && c6.every((v, i) => Object.is(v, C[i])));
}

{   // round 77 (section 176): exampleFrames, the eight frames temporalExample takes (moved out of it so a moving frame can be held to sceneAt)
    // SABOTAGED, restored byte-identical: X1 each frame's shift the unscaled jitter -> 2 red (this row, and section 1's channels 6-8);
    // O1 the test's start commit dropped from the command -> 1 red (the order row in section 4, re-pointed at round 77's call site).
    const TU = await imp("render/denoiseTemporalUpscale.mjs"), net0 = decodeNet(JSON.parse(fs.readFileSync(path.join(ENG, "render", "denoise-net-r11.json"), "utf8")).net);
    const S = D.makeScene("R", 990950), fr = T.exampleFrames(S, net0, { W: 16, sppIn: 1 }), ex = T.temporalExample("R", 990950, net0, { W: 16, sppIn: 1, sppRef: 2 });
    const C = TU.shiftResample(fr[FRAMES - 1].y, 16, 16, ...fr[FRAMES - 1].shift), c6 = []; for (let p = 0; p < 256; p++) for (let c = 0; c < 3; c++) c6.push(ex.x[p * T.UT_CHANNELS + 6 + c]);
    ok("  exampleFrames: eight frames, each W x W after EASU with its jitter's full-size shift, and the last one, re-sampled, is the example's C (channels 6-8) bit for bit",
        fr.length === FRAMES && fr.every((f, k) => f.y.length === 768 && f.input.length === 192 && f.shift.join() === TU.halfShift(TU.JITTER[k]).join()) && c6.every((v, i) => Object.is(v, C[i])));
}

console.log("\n8. SECTION 191: ROUND 84's VERDICT, RE-DERIVED FROM ITS COMMITTED FILES");
{
    const R = LT.ROUND_UPSCALE_TEMPORAL_84, tr = JSON.parse(fs.readFileSync(path.join(ENG, R.net), "utf8")), tri = JSON.parse(fs.readFileSync(path.join(ENG, "render", "upscale-net-r84-intel.json"), "utf8"));
    const r = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), H = r.verdict.hypotheses, Tb = r.tables, sec = r.secondary, { effects } = await imp("render/denoiseStats.mjs");
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, g = (u, b) => 1 - mean(u) / mean(b), near = (a, b, e = 5e-5) => Math.abs(a - b) < e, fewer = (u, b) => u.filter((v, i) => v < b[i]).length;
    const core = (q) => JSON.stringify({ candidate: q.candidate, runs: q.runs, c2: q.c2, config: q.config, shipped: q.shipped });
    const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
    ok("!! the training: U_TH8 (half8, 17-8-8-8-3) at 57edf87e, candidate seed 1 (validation 1.6881e-3, 1.7056e-3, 1.6989e-3); the Intel machine's training is the same nets, losses, validation and C2 bit for bit, its file differing only in time and cache",
        tr.round === 84 && tr.commit === "57edf87e" && tr.config.variant === "half8" && JSON.stringify(tr.config.shape) === JSON.stringify(T.UTH8_SHAPE) && tr.candidate === 1 &&
        tr.runs.map((q) => q.valMean.toExponential(4)).join() === "1.6881e-3,1.7056e-3,1.6989e-3" && core(tr) === core(tri) && tri.commit === "57edf87e" && tr.cache.hits === 0 && tri.cache.hits === 140 && tr.ms !== tri.ms);
    ok("!! the test read that net: round 84 at 57edf87e, the candidate from render/upscale-net-r84.json at 57edf87e, round 72's U_TH beside it, 1 of 24 sequences cached",
        r.round === 84 && r.commit === "57edf87e" && r.trained.file === R.net && r.trained.candidate === 1 && r.trained.commit === "57edf87e" && r.baseline.file === "render/upscale-net-r72.json" &&
        r.cache.hits === 1 && r.cache.misses === 23 && r.determinism === true && Tb.U.length === 24 && Tb.U0.length === 24);
    ok("!! *** H84a SUPPORTED: U_TH8 9.72 % below Bt, 23 of 24, p 1.8e-7 under Holm's 0.025; H84b SUPPORTED: 9.62 % below B1, 19 of 24, p 0.0029 ***",
        H.H1.status === "supported" && H.H1.k === 23 && near(H.H1.p, 1.788e-7, 1e-9) && H.H1.threshold === 0.025 && same(H.H1.d, effects(Tb.bt, Tb.U)) && near(g(Tb.U, Tb.bt), 0.0972) &&
        H.H2.status === "supported" && H.H2.k === 19 && near(H.H2.p, 0.00286, 1e-5) && same(H.H2.d, effects(Tb.b1, Tb.U)) && near(g(Tb.U, Tb.b1), 0.0962) &&
        r.verdict.run === "reported" && r.verdict.controls.C1 && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok && near(r.verdict.controls.C2.meanD, -3.0698, 1e-4) && H.H1.c3.resolvable);
    ok("!! the table: Bt 2.2505e-3, B1 2.2480e-3, U_TH8 2.0317e-3, U_TH 1.9988e-3 (11.18 % below Bt, 21 of 24); U_TH8 keeps 87 % of U_TH's gain and is 1.65 % above it (10 of 24); C 11.67 %, R 3.35 % -- P2 MISSED, P4 HELD",
        near(mean(Tb.bt), 2.2505e-3, 5e-8) && near(mean(Tb.b1), 2.2480e-3, 5e-8) && near(mean(Tb.U), 2.0317e-3, 5e-8) && near(mean(Tb.U0), 1.9988e-3, 5e-8) && near(g(Tb.U0, Tb.bt), 0.1118) && fewer(Tb.U0, Tb.bt) === 21 &&
        near(sec.keep, 0.8693) && sec.keep === sec.gainOverBt / sec.u0GainOverBt && near(sec.overU0, -0.0165) && fewer(Tb.U, Tb.U0) === 10 && sec.gainOverBt > 0.05 && sec.keep >= 0.55 && sec.keep <= 0.95 &&
        near(g(Tb.U.slice(12), Tb.bt.slice(12)), 0.1167) && near(g(Tb.U.slice(0, 12), Tb.bt.slice(0, 12)), 0.0335));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), iX = reg.indexOf("## 191."), sX = reg.slice(iX, reg.indexOf("\n## ", iX + 1) > 0 ? reg.indexOf("\n## ", iX + 1) : undefined);
    ok("  section 191 says both hold, P2 missed, that the two machines' trainings are the same net, and that round 85 is not read (the Intel's runs without Playwright) and is owed again",
        iX > 0 && /\*\*H84a SUPPORTED:\*\*/.test(sX) && /\*\*H84b SUPPORTED:\*\*/.test(sX) && /\*\*P2 MISSED:\*\*/.test(sX) && /\*\*P4 HELD:\*\*/.test(sX) && /trained the same U_TH8 bit for bit/.test(sX) &&
        /\*\*ROUND 85: NOT READ\.\*\*/.test(sX) && /without Playwright/.test(sX) && /committed unread/.test(sX));
}

console.log("\n9. SECTION 196: ROUND 87's VERDICT, RE-DERIVED FROM ITS COMMITTED FILES");
{
    const R = LT.ROUND_UPSCALE_TEMPORAL_87, tr = JSON.parse(fs.readFileSync(path.join(ENG, R.net), "utf8")), r = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), H = r.verdict.hypotheses, Tb = r.tables, sec = r.secondary;
    const { effects } = await imp("render/denoiseStats.mjs"), same = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    const mean = (q) => q.reduce((s, v) => s + v, 0) / q.length, g = (u, v) => 1 - mean(u) / mean(v), near = (x, y, e = 5e-5) => Math.abs(x - y) < e, fewer = (u, v) => u.filter((x, i) => x < v[i]).length;
    ok("!! the training and test: U_TQ (quarter, scale 4 in the file) at 3b0075c2, candidate seed 1 (1.7132e-3, 1.7213e-3, 1.7444e-3), every sequence from the cache (220 and 24); the test read that net, round 72's U_TH beside it",
        tr.round === 87 && tr.commit === "3b0075c2" && tr.config.variant === "quarter" && tr.runs.every((q) => q.net.scale === 4) && tr.c2.net.scale === 4 && tr.candidate === 1 &&
        tr.runs.map((q) => q.valMean.toExponential(4)).join() === "1.7132e-3,1.7213e-3,1.7444e-3" && tr.cache.hits === 220 && tr.cache.misses === 0 &&
        r.round === 87 && r.commit === "3b0075c2" && r.trained.file === R.net && r.trained.candidate === 1 && r.baseline.file === "render/upscale-net-r72.json" && r.cache.hits === 24 && r.cache.misses === 0 && r.determinism === true);
    ok("!! *** H87a NOT SUPPORTED: U_TQ 2.25 % below Bt (the size rule met) but better on 14 of 24, p 0.153 under Holm's 0.05; H87b SUPPORTED: 15.95 % below B1, 22 of 24, p 7.7e-7 ***",
        H.H1.status === "not supported" && H.H1.k === 14 && near(H.H1.p, 0.15277, 1e-5) && H.H1.threshold === 0.05 && same(H.H1.d, effects(Tb.bt, Tb.U)) && near(g(Tb.U, Tb.bt), 0.0225) &&
        H.H2.status === "supported" && H.H2.k === 22 && near(H.H2.p, 7.749e-7, 1e-9) && same(H.H2.d, effects(Tb.b1, Tb.U)) && near(g(Tb.U, Tb.b1), 0.1595) &&
        r.verdict.run === "reported" && r.verdict.controls.C1 && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok && near(r.verdict.controls.C2.meanD, -3.4973, 1e-4) && H.H1.c3.resolvable);
    ok("!! the table: Bt 2.0082e-3, B1 2.3355e-3, U_TQ 1.9631e-3, U_TH 1.9560e-3 (2.60 % below Bt, also 14 of 24); U_TQ keeps 86 % of U_TH's gain, 0.36 % above it (13 of 24); R 3.91 % above Bt, C 3.69 % below -- P4 HELD",
        near(mean(Tb.bt), 2.0082e-3, 5e-8) && near(mean(Tb.b1), 2.3355e-3, 5e-8) && near(mean(Tb.U), 1.9631e-3, 5e-8) && near(mean(Tb.U0), 1.9560e-3, 5e-8) && near(g(Tb.U0, Tb.bt), 0.0260) && fewer(Tb.U0, Tb.bt) === 14 &&
        near(sec.keep, 0.8640) && sec.keep >= 0.5 && sec.keep <= 0.9 && near(sec.overU0, -0.0036) && fewer(Tb.U, Tb.U0) === 13 && near(g(Tb.U.slice(0, 12), Tb.bt.slice(0, 12)), -0.0391) && near(g(Tb.U.slice(12), Tb.bt.slice(12)), 0.0369));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i196 = reg.indexOf("## 196."), s196 = reg.slice(i196, reg.indexOf("\n## ", i196 + 1) > 0 ? reg.indexOf("\n## ", i196 + 1) : undefined);
    ok("  section 196 says H87a fails and H87b holds, P2 missed and P4 held, that U_TH does no better on these scenes, the cache, and the reading as fixed (not entered for the Intel)",
        i196 > 0 && /\*\*H87a NOT SUPPORTED:\*\*/.test(s196) && /\*\*H87b SUPPORTED:\*\*/.test(s196) && /\*\*P2 MISSED:\*\*/.test(s196) && /\*\*P4 HELD:\*\*/.test(s196) && /U_TH does no better on these scenes/.test(s196) &&
        /220 of 220 in the training and 24 of 24 in the test/.test(s196) && /U_TQ is not entered for the Intel/.test(s196) && /committed unread/.test(s196));
}

console.log("\n10. SECTION 198: ROUND 89's VERDICT, RE-DERIVED FROM ITS COMMITTED FILE");
{
    const R = LT.ROUND_UPSCALE_TEMPORAL_89, r = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), H = r.verdict.hypotheses, Tb = r.tables, sec = r.secondary;
    const { effects, signFlipUpper } = await imp("render/denoiseStats.mjs"), same = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    const mean = (q) => q.reduce((s2, v) => s2 + v, 0) / q.length, g = (u, v) => 1 - mean(u) / mean(v), near = (x, y, e = 5e-5) => Math.abs(x - y) < e, fewer = (u, v) => u.filter((x, i) => x < v[i]).length;
    ok("!! the run: round 89 at acac6b48 (the commit with the sign-flip test past 24), 48 scenes, 17 from the cache and 31 rendered, U_TQ from round 87's file (seed 1, 3b0075c2) and U_TH from round 72's (seed 1, 670c28bd)",
        r.round === 89 && r.commit === "acac6b48" && Tb.U.length === 48 && Tb.U0.length === 48 && r.cache.hits === 17 && r.cache.misses === 31 && r.determinism === true &&
        r.trained.file === "render/upscale-net-r87.json" && r.trained.candidate === 1 && r.trained.commit === "3b0075c2" && r.baseline.file === "render/upscale-net-r72.json" && r.baseline.candidate === 1 && r.baseline.commit === "670c28bd");
    ok("!! *** H89a SUPPORTED: U_TQ 6.51 % below Bt, 39 of 48, p 2.9e-6; H89b SUPPORTED: U_TH 9.54 % below Bt, 37 of 48, p 2.7e-7 -- each p the exact sign-flip over its own 48 effects ***",
        H.H1.status === "supported" && H.H1.k === 39 && H.H1.n === 48 && same(H.H1.d, effects(Tb.bt, Tb.U)) && H.H1.p === signFlipUpper(effects(Tb.bt, Tb.U)) && near(H.H1.p, 2.897e-6, 1e-8) && near(g(Tb.U, Tb.bt), 0.0651) &&
        H.H2.status === "supported" && H.H2.k === 37 && H.H2.n === 48 && same(H.H2.d, effects(Tb.bt, Tb.U0)) && H.H2.p === signFlipUpper(effects(Tb.bt, Tb.U0)) && near(H.H2.p, 2.722e-7, 1e-9) && near(g(Tb.U0, Tb.bt), 0.0954) &&
        r.verdict.run === "reported" && r.verdict.controls.C1 && H.H1.c1.netWins === 48 && H.H2.c1.netWins === 48 && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok && near(r.verdict.controls.C2.meanD, -3.5126, 1e-4));
    ok("!! head to head: U_TQ 3.35 % above U_TH, lower on 10 of 48, sign-flip p 5.3e-7 that U_TH is lower; U_TQ keeps 68 % of U_TH's gain -- P4 and P5 MISSED, P2 MISSED (U_TH 9.54 %)",
        near(sec.overU0, -0.0335) && sec.paired.uLower === 10 && fewer(Tb.U, Tb.U0) === 10 && sec.paired.pU0Lower === signFlipUpper(effects(Tb.U, Tb.U0)) && near(sec.paired.pU0Lower, 5.326e-7, 1e-9) &&
        near(sec.keep, 0.6825) && sec.keep < 0.70 && g(Tb.U, Tb.U0) < -0.015 && g(Tb.U0, Tb.bt) > 0.08);
    ok("  the table and the families: Bt 1.8844e-3, B1 2.1049e-3, U_TQ 1.7617e-3, U_TH 1.7046e-3; R U_TQ 1.68 % (16 of 24) and U_TH 5.24 % (15), C 7.63 % (23) and 10.54 % (22)",
        near(mean(Tb.bt), 1.8844e-3, 5e-8) && near(mean(Tb.b1), 2.1049e-3, 5e-8) && near(mean(Tb.U), 1.7617e-3, 5e-8) && near(mean(Tb.U0), 1.7046e-3, 5e-8) &&
        near(g(Tb.U.slice(0, 24), Tb.bt.slice(0, 24)), 0.0168) && fewer(Tb.U.slice(0, 24), Tb.bt.slice(0, 24)) === 16 && near(g(Tb.U0.slice(0, 24), Tb.bt.slice(0, 24)), 0.0524) && fewer(Tb.U0.slice(0, 24), Tb.bt.slice(0, 24)) === 15 &&
        near(g(Tb.U.slice(24), Tb.bt.slice(24)), 0.0763) && fewer(Tb.U.slice(24), Tb.bt.slice(24)) === 23 && near(g(Tb.U0.slice(24), Tb.bt.slice(24)), 0.1054) && fewer(Tb.U0.slice(24), Tb.bt.slice(24)) === 22);
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i198 = reg.indexOf("## 198."), s198 = reg.slice(i198, reg.indexOf("\n## ", i198 + 1) > 0 ? reg.indexOf("\n## ", i198 + 1) : undefined);
    ok("  section 198 says both hold, P2, P4 and P5 missed, U_TQ for the Intel class as Keith's call, U_TH staying the 1080 class's, the cache, and that the file was committed unread",
        i198 > 0 && /\*\*H89a SUPPORTED:\*\*/.test(s198) && /\*\*H89b SUPPORTED:\*\*/.test(s198) && /\*\*P2 MISSED:\*\*/.test(s198) && /\*\*P4 MISSED:\*\*/.test(s198) && /\*\*P5 MISSED:\*\*/.test(s198) &&
        /\*\*U_TQ is the Intel class's learned temporal upscaler\.\*\*/.test(s198) && /is Keith's call/.test(s198) && /U_TH stays the 1080 class's/.test(s198) && /17 of its 48 sequences came from its cache/.test(s198) && /committed unread/.test(s198));
}

console.log(`\n${fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"} (${Date.now() - t0} ms)` +
    "\nnot closed here: what U_T costs on a device, or how it looks on a page. Section 162 leaves those to the next rounds.");
process.exit(fails ? 1 : 0);
