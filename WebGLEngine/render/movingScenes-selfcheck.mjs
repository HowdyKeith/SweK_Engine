#!/usr/bin/env node
// WebGLEngine/render/movingScenes-selfcheck.mjs -- FSR4 round 77 (pre-registration section 176): moving scenes, on non-dataset
// scenes at 16-32 px:
//   1. the motion: who moves, how fast, in which plane, from which stream; each frame's spheres; the mover pixels
//   2. the moving example against its still twin: the same measured frame, references, light sources and B1; a different history
//  17. round 101 (section 224): the two default nets against the ones they replaced, the objects or the lights moving -- the test, its harm rule and its command
//   3. round 77's study code: the round, the cache key, the masked grade, the history length, the moving test's arms and verdict,
//      and the commands
//
// SABOTAGED, each restored byte-identical (/root/swek-sab/safe2.py, against this gate and denoiseScenes-selfcheck):
//   the motion: M1 the lights moved too, M2 the speed range to 0.09, M3 the motion run forwards, M4 the last frame a copy of
//   S.scene, M5 the movers rising 0.01 a frame, M7 moverMask off by one -> 1 red each; M6 the stream's salt dropped -> *** 0 RED at
//   first ***, then 1 with the stream row added;
//   the example: E1 the history's geometry left still, E3 the references re-rendered, E4 the mover mask of frame 0 -> 1 red each;
//   E2 the history frames rendered from the still scene and E5 their guides from it -> *** 0 RED at first *** (the moved geometry
//   alone kept Bt different), then 1 each once exampleFrames was split out and frame 3 rebuilt by hand; E6 the light-source mask
//   from the still scene -> *** 0 RED at first, and on 40 scenes *** (no mover crossed a light), then 1 on R 991030, found by search;
//   the study: S1 the still twin's Bt graded on the moving example -> 2 red; S2 H1 against B1, S3 movingKey unmarked, S4 the
//   masked grade in linear light, S5 the history times 7, S6 the drop's sign, S7 the moving test without its motion -> 1 red each;
//   the commands: C1 the test never dispatching runMovingTest, C2 the training refusal gone, C3 round 77 reading its own net -> 1 red
//   each; D1 the moving seeds left out of the reserved set -> 1 red (denoiseScenes-selfcheck).
// SECTION 177 (the verdict rows, sabotaged in the committed results file and the registration, each restored byte-identical): V1 the
//   run's commit typed 4eb0c2e6, V2 H77a's count typed 16, V5 the first moving history typed 5.95, V6 the mover gain typed 0.036, V7
//   H77b's p typed 0.0405, V8 the slowest mover typed 0.0904, V9 section 177 calling P6 held, V10 it dropping the sentence that the file
//   was seen before it was committed -> 1 red each; V4 Bt's first still grade typed 9.27e-4 -> 2 red; V3 U_TH's first moving grade
//   typed 7.79e-4 -> 4 red.
// ROUND 78 (section 178), against this gate and denoiseScenes-selfcheck, each restored byte-identical: R1 the moving twins without their
//   motion, R2 the moving twins first, R3 training ignoring `moving`, R4 the config's `moving` dropped, R5 H1 against Bt with a baseline,
//   R6 U_TH's still arm graded with U_THM, R7 vsU0.still inverted, R8 the baseline round 70's, R9 temporalRound(78) round 77's, R10 the
//   training refusing round 78, R11 the training not told to move, R12 the baseline not recorded, R13 round 78's R seeds round 77's,
//   R14 round 78's seeds not reserved -> 1 red each.
// SECTION 179 (the verdict rows, sabotaged in the committed files and the registration, each restored byte-identical): W1 the test's commit
//   typed a2cf6596, W2 H78a's count typed 9, W3 H78a typed supported, W5 U_TH's first still grade typed 1.54e-3, W6 the first mover U_THM
//   grade typed 2.11e-3, W7 the baseline's candidate typed 2, W8 the training's commit typed 4da3371b, W9 section 179 keeping U_THM, W10 its
//   table's U_THM mean typed 2.1678e-3 (the figure I first wrote there, before checking it) -> 1 red each; W4 U_THM's first moving grade
//   typed 1.46e-3 -> 4 red.
// ROUND 79 (section 180), against this gate and denoiseScenes-selfcheck, each restored byte-identical: Q1 the vector's sign flipped, Q2 the
//   position test against P not P - v, Q7 Bt_MV's input with the old unclamped history, Q8 H1 reversed, Q9 H2 against Bt, Q12 vectorsKey
//   unmarked, Q13 the test command running the moving test for round 79, Q14 round 79 without vectors -> 1 red each; Q4 accumulateUpscaled
//   dropping vel, Q6 Bt_MV accumulated without its vectors, Q10 U_TH on Bt_MV given the old input, Q15 round 79's R seeds round 78's, Q16 its
//   seeds not reserved -> 2 red each; Q3 the projection of P not P - v -> 3 red; Q5 the ground given a velocity -> 4 red; Q11 C2 graded on
//   the old Bt -> *** 0 RED at first ***, then 1 with the C2 row added.
// SECTION 181 (the verdict rows, sabotaged in the committed file and the registration, each restored byte-identical): Y1 the run's commit
//   typed 2f0c10c6, Y2 H79a typed supported, Y3 its count typed 14, Y5 U_TH-on-Bt's first grade typed 3.98e-4, Y6 the first mover Bt_MV grade
//   typed 2.04e-3, Y7 the first Bt_MV history typed 4.01, Y8 H79b's p typed 0.0277, Y9 section 181 opening round 80, Y10 its Bt_MV mean typed
//   1.9926e-3 -> 1 red each; Y4 Bt_MV's first grade typed 2.43e-4 -> 4 red.
// ROUND 80 (section 182), against this gate and denoiseScenes-selfcheck, each restored byte-identical: K2 sigma taken as the variance, K4 the
//   clip without the clamp, K6 mvc's unclamped twin the clipped one, K8 H1 against Bt_MV, K9 H2 Bt_MV against Bt, K10 C2 on Bt_MV, K13 the
//   test command running the vectors test, K14 checkKey without its gamma -> 1 red each; K1 the clip on every pixel, K3 centred on the pixel
//   not the mean, K5 a 5-tap cross, K15 round 80's C seeds round 79's, K16 its seeds not reserved -> 2 red each; K11 gamma 1.5 and K12 the
//   test's gamma not passed -> 3 red each; K7 Bt_MVC's image from the vectors' own history -> *** 0 RED at first ***, then 1 with the
//   rebuilt-image row added.
// SECTION 183 (the verdict rows, sabotaged in the committed file and the registration, each restored byte-identical): X1 the run's commit typed
//   1e40a6be, X2 H80a typed supported, X5 U_TH-on-Bt_MVC's first grade typed 6.82e-4, X6 the first mover Bt_MVC grade typed 2.01e-3, X7 Bt's
//   first history typed 5.95, X8 H80b's p typed 0.0307, X9 the gamma typed 1.5, X10 section 183 keeping the vectors, X11 its P4 range typed
//   8-25 (round 79's, which I first wrote there) -> 1 red each; X4 Bt_MV's first grade typed 8.25e-4 -> 2 red; X3 Bt_MVC's first grade
//   typed 8.24e-4 -> 4 red.
// ROUND 81 (section 184), against this gate and denoiseScenes-selfcheck, each restored byte-identical: Q1 the speed scaled by k squared, Q2
//   the levels without 0.5, Q3 H81a at k = 1, Q4 H81b at the top speed, Q5 the crossover interpolated the wrong way, Q7 C2 on the top level,
//   Q8 the history lengths the still sequence's, Q9 the test command running the check test, Q10 a moving level keyed as the still one -> 1
//   red each; Q6 U_TH graded on the still history at every level and Q11 the seeds not reserved -> 2 red each.
// ROUND 82 (section 186), against this gate and denoiseScenes-selfcheck, each restored byte-identical: A2 the remainder to the smallest
//   fractions, A3 no cap, A4 any rejected child taken as the whole pixel, A5 frame 0 allocated adaptively too, A6 the uniform arm from the
//   last four passes, A8 rejectedMask counting sky, A9 H82a reversed, A10 C2 on the uniform history, A11 temporalExample ignoring the given
//   frames, A12 the test command running the speed test -> 1 red each; A1 the weight 1 + 3s, A7 the passes sharing one seed and A13 the seeds
//   not reserved -> 2 red each.
// ROUND 83 (section 188), against this gate and denoiseScenes-selfcheck, each restored byte-identical: L1 the lights' salt sceneMotion's, L3
//   the lights rising, L4 the test moving the objects anyway, L5 H83b U_TH against B1, L6 the still Bt-over-B1 from the moving Bt, L7 the
//   light sequence sharing the object one's cache entry, L9 round 83 without lights -> 1 red each; L2 the objects moving with the lights and
//   L10 the seeds not reserved -> 2 red each; L8 the test command dropping `lights` -> 4 red.
// SECTION 185 (round 81's verdict rows, sabotaged in the committed file and the registration, each restored byte-identical): V1 the commit
//   typed 203c1404, V2 H81a's count typed 16, V6 the crossover typed 1.2, V8 section 185 changing the chain, V9 it calling P5 held -> 1 red
//   each; V3 Bt's, V4 U_TH's and V5 B1's first grade nudged, V7 the levels typed 0,0.5,1,3 -> 2 red each.
// SECTION 187 (round 82's verdict rows, each restored byte-identical): W1 the commit typed 203c1404, W2 the run typed reported, W3 C1's count
//   typed 22, W7 the first rejected spp typed 9, W8 section 187 opening the device round, W9 it calling P4 missed -> 1 red each; W5 U_TH-on-
//   adaptive's first grade nudged -> 2; W4 the adaptive Bt's -> 3; W6 the first rejected-pixel grade nudged -> *** 0 RED at first *** (the row
//   read the file's own stored gain), then 1 with the gain re-derived from the per-scene grades.
// SECTION 189 (round 83's verdict rows, sabotaged in the committed file, the registration and this gate, each restored byte-identical and
//   checked by sha-256): Y1 the commit typed 203c1404, Y2 the cache hits typed 0, Y3 H83a's count typed 18, Y4 H83b typed not supported, Y8
//   the first moving history +0.5, Y9 C2's mean d typed -3.70, Y10 the stored gain over Bt typed 0.0811, Y11 a C-family correction doubled,
//   Y12 section 189 calling P3 held, Y13 it opening the luminance round, Y14 it changing the chain -> 1 red each; Y6 the first still Bt
//   grade nudged 1 % -> 2; Y5 the first moving U_TH grade and Y7 the last B1 grade nudged 1 % -> 3 each; Y15 this section reading round
//   82's file -> 2 red, then a throw (exit 1). None reddened a row outside section 16.
// SECTION 189 CORRECTED (2026-12-01): its text-row asked for "committed unread", which was not so (the file came unzipped and was shown on
//   upload). The row now asks for the true statement and refuses the false one: C1 the false sentence restored and C2 the true one removed
//   -> 1 red each, restored byte-identical.
// ROUND 101 (section 224), against this gate, denoiseScenes-selfcheck and studyJobs-selfcheck, each in its own worktree: N1 the objects' arm
//   moving the lights -> 3 red; N2 the two motions sharing a cache entry -> 5; N4 H101b on the objects, N15 every cell over both families and N18
//   the C seeds round 98's -> 2 each; N3 Bt the reference, N5 C2 the best of the four, N6 HARM without Holm, N7 Holm over the other side's p, N8 a
//   HARM cell overridden by the hypotheses, N9 the 1 % rule at 0, N10 the twins compared on the references alone, N11 an outcome for a run not
//   reported, N12 the movers graded with the lights moving, N13 the rest graded on the movers, N14 the change's sign, N16 C2 against the still Bt,
//   N17 the seeds not reserved, N19 C1 at 22, N20 U_TQN against U_TH, N21 the command's C2 a candidate, N22 it dropping the 1 % rule, N23 the job
//   running round 98, N24 round 98 out of TEMPORAL_ROUNDS, N25 the default round 72, N26 one arm's history for all, N27 Bt over B1 from the still
//   arm, N28 any loss SUSPECT -> 1 each.
// SECTION 225 (round 101's verdict), section 18's rows: Q1 the run's commit in the results file, Q2 U_TQN said to leave, Q3 P2 said to hold, Q5 the note beside the
//   default nets gone, Q6 H101b said to fail -> 1 red each; Q4 the harm line at half a per cent -> 2 red. Each restored byte-identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imp = (p) => import(pathToFileURL(path.join(ENG, p)).href);
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const t0 = Date.now();
const M = await imp("render/movingScenes.mjs"), T = await imp("render/learnedUpscaleTemporal.mjs"), LT = await imp("render/learnedUpscaleTemporalStudy.mjs");
const D = await imp("render/denoiseScenes.mjs"), { FRAMES, cameraPath, firstHits } = await imp("render/denoiseTemporal.mjs"), { decodeNet } = await imp("render/denoiseDevice.mjs");
const { gradeDisplay } = await imp("render/learnedUpscaleStudy.mjs"), { relMSE, effects } = await imp("render/denoiseStats.mjs"), { toPerceptual } = await imp("render/denoiseUpscale.mjs");
const net = decodeNet(JSON.parse(fs.readFileSync(path.join(ENG, "render", "denoise-net-r11.json"), "utf8")).net);
const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
const FIX = [["R", 990950], ["C", 990951]];

console.log("1. THE MOTION");
{
    ok("  MOVE_SPEED is section 176's 0.01-0.08 world units a frame, frozen; the stream's salt is 77", M.MOVE_SPEED.join() === "0.01,0.08" && Object.isFrozen(M.MOVE_SPEED) && M.MOTION_SALT === 77);
    const rows = FIX.map(([f, s]) => { const S = D.makeScene(f, s); return { S, mo: M.sceneMotion(S) }; });
    ok("!! sceneMotion: every sphere but the ground and the lights moves, once, in the ground plane, at a speed inside MOVE_SPEED",
        rows.every(({ S, mo }) => mo.map((m) => m.index).join() === S.scene.map((s, i) => (i === 0 || s.emit ? -1 : i)).filter((i) => i >= 0).join() &&
            mo.every((m) => m.v[1] === 0 && Math.hypot(m.v[0], m.v[2]) >= M.MOVE_SPEED[0] && Math.hypot(m.v[0], m.v[2]) <= M.MOVE_SPEED[1]) && Object.isFrozen(mo)),
        rows.map(({ mo }) => mo.length + " movers").join(", "));
    const S = rows[0].S, mo = rows[0].mo, again = M.sceneMotion(D.makeScene("R", 990950)), other = M.sceneMotion(D.makeScene("R", 990952));
    const rr = (await imp("physics/render/furnace.mjs")).rng((((990950 >>> 0) * 3266489917) + 77) >>> 0), a0 = 2 * Math.PI * rr(), sp0 = 0.01 + 0.07 * rr();
    ok("!! ...from its own stream, rng(seed x 3266489917 + MOTION_SALT): the first mover's direction and speed are that stream's first two draws",
        mo[0].v[0] === sp0 * Math.cos(a0) && mo[0].v[2] === sp0 * Math.sin(a0), `${sp0.toFixed(4)} a frame at ${(a0 * 180 / Math.PI).toFixed(1)} degrees`);
    ok("  ...deterministic by seed, and another seed draws another motion; the scene itself is not touched (makeScene draws the same spheres after)",
        JSON.stringify(again) === JSON.stringify(mo) && JSON.stringify(other) !== JSON.stringify(mo) && JSON.stringify(D.makeScene("R", 990950).scene) === JSON.stringify(S.scene));
    const f3 = M.sceneAt(S, mo, 3), k = 3 - (FRAMES - 1);
    ok("!! sceneAt: the LAST frame is S.scene itself; frame f puts each mover at centre + v (f - 7) and keeps every other sphere the scene's own object",
        M.sceneAt(S, mo, FRAMES - 1) === S.scene && M.sceneAt(S, null, 2) === S.scene && f3 !== S.scene && f3.length === S.scene.length &&
        mo.every((m) => f3[m.index].centre[0] === S.scene[m.index].centre[0] + m.v[0] * k && f3[m.index].centre[2] === S.scene[m.index].centre[2] + m.v[2] * k && f3[m.index].centre[1] === S.scene[m.index].centre[1] && f3[m.index].radius === S.scene[m.index].radius) &&
        S.scene.every((s, i) => mo.some((m) => m.index === i) || f3[i] === s));
    let bad = 0; for (const f of [-1, FRAMES, 2.5]) { try { M.sceneAt(S, mo, f); } catch (e) { if (/is not one of the 8/.test(e.message)) bad++; } }
    ok("  ...and a frame outside 0-7 is refused", bad === 3);
    const hits = firstHits(S, S.eye, 24, 24), mask = M.moverMask(mo, hits), movers = new Set(mo.map((m) => m.index));
    ok("  moverMask: 1 exactly where the measured frame's first hit is a moving sphere", mask.length === 576 && mask.some((v) => v) && mask.every((v, p) => v === (movers.has(hits.obj[p]) ? 1 : 0)));
}

console.log("\n2. THE MOVING EXAMPLE AGAINST ITS STILL TWIN");
const W = 32, opt = { W, sppIn: 2, sppRef: 4, ref2: true };
const pairs = FIX.map(([f, s]) => {
    const st = T.temporalExample(f, s, net, opt), mo = M.sceneMotion(D.makeScene(f, s));
    return { f, s, st, mo, mv: T.temporalExample(f, s, net, { ...opt, motion: mo, refs: { ref: st.ref, ref2: st.ref2 } }) };
});
{
    const chan = (ex, cs) => { const out = []; for (let p = 0; p < ex.W * ex.H; p++) for (const c of cs) out.push(ex.x[p * T.UT_CHANNELS + c]); return out; };
    ok("!! the measured frame is the still twin's: B1, the light sources, the guides (channels 10-16) and the current EASU (C, channels 6-8) bit for bit, and the references are the twin's own arrays",
        pairs.every(({ st, mv }) => same(mv.b1, st.b1) && same(mv.cov, st.cov) && same(mv.E, st.E) && same(mv.noisy, st.noisy) && same(chan(mv, [6, 7, 8, 10, 11, 12, 13, 14, 15, 16]), chan(st, [6, 7, 8, 10, 11, 12, 13, 14, 15, 16])) &&
            mv.ref === st.ref && mv.ref2 === st.ref2));
    ok("!! ...and the history is not: Bt, A (channels 0-2) and the history length differ, and Bt keeps a shorter history on both scenes",
        pairs.every(({ st, mv }) => !same(mv.bt, st.bt) && !same(chan(mv, [0, 1, 2]), chan(st, [0, 1, 2])) && LT.meanHistory(mv) < LT.meanHistory(st)),
        pairs.map(({ f, st, mv }) => `${f}: n ${LT.meanHistory(st).toFixed(2)} still, ${LT.meanHistory(mv).toFixed(2)} moving`).join("; "));
    const { f, s, mo, st } = pairs[0], hits = firstHits(D.makeScene(f, s), D.makeScene(f, s).eye, W, W);
    ok("  the moving example carries the measured frame's mover pixels (moverMask over its last frame's hits); the still one carries none",
        same(pairs[0].mv.mover, M.moverMask(mo, hits)) && !("mover" in st));
    const zero = T.temporalExample(f, s, net, { ...opt, motion: mo.map((m) => ({ ...m, v: [0, 0, 0] })), refs: { ref: st.ref, ref2: st.ref2 } });
    ok("!! a motion of zero speed is the still example bit for bit (Bt, the input, B1) -- so the difference above is the motion's and nothing else's",
        same(zero.bt, st.bt) && same(zero.x, st.x) && same(zero.b1, st.b1));
    // the history frames themselves, rebuilt by hand: frame 3 of the moving sequence renders, guides and masks sceneAt(S, mo, 3)
    const S = D.makeScene(f, s), fr = T.exampleFrames(S, net, { W, sppIn: 2, motion: mo }), still = T.exampleFrames(S, net, { W, sppIn: 2 });
    const { render } = await imp("physics/render/pathTracer.mjs"), TU = await imp("render/denoiseTemporalUpscale.mjs"), { denoise } = await imp("render/denoiseNet.mjs");
    const { emitterCoverage, withMask } = await imp("render/denoiseMask.mjs"), { fillEmitters, upscale } = await imp("render/denoiseUpscale.mjs");
    const k = 3, eye = cameraPath(S).eyes[k], S3 = { ...S, scene: M.sceneAt(S, mo, k), eye }, w = W / 2, rs = TU.temporalUpscaleSeeds(s);
    const inp = render(S3.scene, { w, h: w, spp: 2, seed: rs.half[k], rgb: true, eye, look: S.look, up: S.up, fovDeg: S.fovDeg, sky: S.sky, pixelOffset: TU.JITTER[k] });
    const g3 = D.guideBuffers(S3, w, w, TU.JITTER[k]), c3 = emitterCoverage(S3, w, w, TU.JITTER[k]);
    const y3 = upscale(fillEmitters(denoise(net, withMask(D.inputChannels(inp, g3.albedo, g3.normal, w, w), c3), w, w).y, c3, w, w), w, w, W, W, "easu");
    ok("!! exampleFrames: a moving history frame is rendered, guided and masked from the MOVED spheres (frame 3 rebuilt by hand from sceneAt, bit for bit), and the last frame is the still sequence's",
        same(fr[k].input, inp) && same(fr[k].cov, c3) && same(fr[k].y, y3) && !same(fr[k].input, still[k].input) &&
        same(fr[FRAMES - 1].input, still[FRAMES - 1].input) && same(fr[FRAMES - 1].y, still[FRAMES - 1].y));
    // ...and the light-source mask follows the movers too: on R 991030 a mover passes in front of a light in frame 0 (found by search;
    // on the two fixtures above no mover ever covers a light, so this row is the only one that can see the mask taken from the still scene)
    const Sx = D.makeScene("R", 991030), mx = M.sceneMotion(Sx), e0 = cameraPath(Sx).eyes[0], fx = T.exampleFrames(Sx, net, { W, sppIn: 1, motion: mx });
    const covMoved = emitterCoverage({ ...Sx, scene: M.sceneAt(Sx, mx, 0), eye: e0 }, w, w, TU.JITTER[0]), covStill = emitterCoverage({ ...Sx, eye: e0 }, w, w, TU.JITTER[0]);
    ok("  ...the light-source mask too: where a mover crosses a light (R 991030, frame 0) the frame's mask is the moved scene's, not the still one's",
        !D.isDatasetSeed(991030) && same(fx[0].cov, covMoved) && !same(covMoved, covStill));
    const own = T.temporalExample(f, s, net, { ...opt, motion: mo });
    ok("  without `refs` the moving example renders its references itself, and they are the twin's (the same measured frame and seeds)", same(own.ref, st.ref) && same(own.ref2, st.ref2) && same(own.bt, pairs[0].mv.bt));
}

console.log("\n3. ROUND 77's STUDY CODE");
{
    const R = LT.ROUND_UPSCALE_MOVING, R72 = LT.ROUND_UPSCALE_TEMPORAL_72;
    ok("!! ROUND_UPSCALE_MOVING: round 77, a test only, of round 72's U_TH (its net file), on SPLITS_UPSCALE_MOVING at round 72's settings, its own results file",
        R.round === 77 && R.moving === true && R.net === "render/upscale-net-r72.json" && R.net === R72.net && R.variant === "half" && R.splits === D.SPLITS_UPSCALE_MOVING &&
        R.image === 256 && R.sppIn === 4 && R.sppRefTest === 2048 && R.c1Min === 22 && R.minGain === 0.01 && R.test === "signflip" &&
        R.results === "render/denoise-results-upscale-moving-r77.json" && LT.temporalRound(77) === R && LT.temporalRound(72) === R72);
    let bad = null; try { LT.temporalRound(73); } catch (e) { bad = e.message; }
    // 2026-12-05: the list grew with rounds 92 and 93. Round 92's commit (7f929e13) added 92 to the message and left this row red: this gate was not in that round's census.
    //   2026-12-09: round 94 (section 207) added 94; this row read "... 92 or 93" until then.
    //   2026-12-23: round 95's commit (a50a0c96) wrote "94 or 95" into the message and left this row red again, through rounds 95, 98 and 100, unseen for the
    //   same reason (round 98 was never named in it at all). The message is now built from TEMPORAL_ROUNDS, and this row reads the same list, so a new round cannot make it stale.
    //   And the sampling row's dispatch pattern now allows round 93's branch (RD.lumTaus ? LT.runLumRejectTest :) before RD.sampling, where it read "(RD.sampling" at the start.
    const nums = LT.TEMPORAL_ROUNDS.map((x) => x.round), exported = Object.values(LT).filter((v) => v && typeof v === "object" && !Array.isArray(v) && typeof v.round === "number");
    ok("!! TEMPORAL_ROUNDS holds every round this module exports, once, in order; temporalRound returns each by its number, and refuses any other, naming them all",
        Object.isFrozen(LT.TEMPORAL_ROUNDS) && exported.length === nums.length && exported.every((r) => LT.TEMPORAL_ROUNDS.includes(r)) && nums.every((n, i) => (i === 0 || n > nums[i - 1]) && LT.temporalRound(n) === LT.TEMPORAL_ROUNDS[i]) &&
        [70, 72, 77, 78, 79, 80, 81, 82, 83, 84, 87, 89, 92, 93, 94, 95, 98, 101].every((n) => nums.includes(n)) && LT.temporalRound(null) === LT.ROUND_UPSCALE_TEMPORAL && LT.temporalRound() === LT.ROUND_UPSCALE_TEMPORAL &&
        (bad || "").endsWith(`no temporal round 73 -- ${nums.slice(0, -1).join(", ")} or ${nums.at(-1)}`), bad);
    const o = { W: 256, sppIn: 4, sppRef: 2048, ref2: true, harvest: true };
    ok("  movingKey is the still sequence's key marked moving, so the two never share a cache entry", LT.movingKey("R", 77000, o) === LT.temporalKey("R", 77000, o) + "-moving");
    const y = Float64Array.from({ length: 12 }, (_, i) => 0.1 + i / 20), r = Float64Array.from({ length: 12 }, (_, i) => 0.12 + i / 21), m = Uint8Array.of(1, 0, 1, 0);
    const pick = (a) => Float64Array.from([0, 1, 2, 6, 7, 8].map((i) => toPerceptual(a[i])));
    ok("!! maskedDisplay is the display relMSE over the masked pixels only; all of them is gradeDisplay; none is null",
        LT.maskedDisplay(y, r, m) === relMSE(pick(y), pick(r)) && LT.maskedDisplay(y, r, Uint8Array.of(1, 1, 1, 1)) === gradeDisplay(y, { ref: r }) && LT.maskedDisplay(y, r, new Uint8Array(4)) === null);
    const ex = { W: 2, H: 2, x: new Float64Array(4 * T.UT_CHANNELS) }; [0.125, 0.5, 1, 0.25].forEach((v, p) => { ex.x[p * T.UT_CHANNELS + 9] = v; });
    ok("  meanHistory is Bt's mean history length, channel 9 times 8", LT.meanHistory(ex) === (1 + 4 + 8 + 2) / 4);

    const tr = JSON.parse(fs.readFileSync(path.join(ENG, R.net), "utf8")), U = decodeNet(tr.runs.find((x) => x.seed === tr.candidate).net), Uc2 = decodeNet(tr.c2.net);
    const split = { T1: { family: "R+C", families: ["R", "C"], seeds: FIX.map((x) => x[1]) } };
    const out = LT.runMovingTest({ splits: split, net, U, Uc2, W, sppIn: 2, sppRef: 4 });
    const gu = pairs.map(({ mv }) => gradeDisplay(T.temporalChain(U, mv), mv)), gb = pairs.map(({ mv }) => gradeDisplay(mv.bt, mv));
    const su = pairs.map(({ st }) => gradeDisplay(T.temporalChain(U, st), st)), sb = pairs.map(({ st }) => gradeDisplay(st.bt, st)), mean = (a) => a.reduce((q, v) => q + v, 0) / a.length;
    ok("!! runMovingTest grades U_TH and Bt on the MOVING examples, and the still twins beside them, each as gradeDisplay of that arm",
        same(out.tables.U, gu) && same(out.tables.bt, gb) && same(out.still.U, su) && same(out.still.bt, sb) &&
        same(out.tables.b1, pairs.map(({ st }) => gradeDisplay(st.b1, st))), `moving U ${gu.map((v) => v.toExponential(3)).join(", ")}; Bt ${gb.map((v) => v.toExponential(3)).join(", ")}`);
    ok("!! ...its verdict is H1 against Bt and H2 against B1 on the moving tables, and the gains, the drop and the history lengths are what they say",
        same(out.verdict.hypotheses.H1.d, effects(gb, gu)) && same(out.verdict.hypotheses.H2.d, effects(out.tables.b1, gu)) && out.determinism === true && out.secondary.gainOverBt === 1 - mean(gu) / mean(gb) && out.secondary.stillGainOverBt === 1 - mean(su) / mean(sb) &&
        out.secondary.drop === out.secondary.stillGainOverBt - out.secondary.gainOverBt && same(out.secondary.history.moving, pairs.map(({ mv }) => LT.meanHistory(mv))) &&
        same(out.secondary.history.still, pairs.map(({ st }) => LT.meanHistory(st))));
    ok("  ...the mover pixels' and the rest's grades are maskedDisplay over the moving example's mask and its complement; the speeds are each mover's",
        same(out.secondary.mover.U, pairs.map(({ mv }) => LT.maskedDisplay(T.temporalChain(U, mv), mv.ref, mv.mover))) &&
        same(out.secondary.rest.bt, pairs.map(({ mv }) => LT.maskedDisplay(mv.bt, mv.ref, Uint8Array.from(mv.mover, (v) => 1 - v)))) &&
        JSON.stringify(out.secondary.speeds) === JSON.stringify(pairs.map(({ mo }) => mo.map((m) => Math.hypot(m.v[0], m.v[2])))));
    let refused = null; try { LT.runMovingTest({ splits: split, net, U }); } catch (e) { refused = e.message; }
    ok("  ...and it refuses a call without C2's U_TH", /the candidate U_TH and C2's/.test(refused || ""));

    const cli = fs.readFileSync(path.join(ENG, "tools", "denoiseStudy.mjs"), "utf8");
    ok("  the test command runs runMovingTest for a moving round and runTemporalTest otherwise", /RD\.moving \? LT\.runMovingTest : LT\.runTemporalTest\)\(\{ U0, gamma: RD\.moverGamma, lights: !!RD\.lights, splits: RD\.splits,/.test(cli));
    const resFile = path.join(ENG, R.results), before = fs.existsSync(resFile) ? fs.readFileSync(resFile, "utf8") : null;   // since section 177 the results are committed
    let code = 0, said = ""; try { said = execFileSync(process.execPath, [path.join(ENG, "tools", "denoiseStudy.mjs"), "--harvest-upscale-temporal-train", "--round", "77"], { cwd: ENG, encoding: "utf8" }); } catch (e) { code = e.status; said = String(e.stdout); }
    ok("!! the training command refuses round 77 by name, exit 2, and writes nothing", code === 2 && /round 77 is a test only \(section 176\) -- it trains nothing/.test(said) && (fs.existsSync(resFile) ? fs.readFileSync(resFile, "utf8") : null) === before);
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s176 = reg.slice(reg.indexOf("## 176."));
    ok("  the registration (section 176) states what the code does: 0.01-0.08 a frame, centre + v (f - 7), 77000-77011 and 78000-78011, round 72's net, the results file",
        reg.includes("## 176.") && /0\.01-0\.08 world units a frame/.test(s176) && /centre \+ v \(f - 7\)/.test(s176) && /77000-77011/.test(s176) && /78000-78011/.test(s176) &&
        s176.includes("render/upscale-net-r72.json") && s176.includes(R.results));
}

console.log("\n4. SECTION 177: ROUND 77's VERDICT, RE-DERIVED FROM ITS COMMITTED FILE");
{
    const R = LT.ROUND_UPSCALE_MOVING, r = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), H = r.verdict.hypotheses, T = r.tables, St = r.still, sec = r.secondary;
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, { effects } = await imp("render/denoiseStats.mjs");
    const sameD = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-15);
    ok("!! the run is round 77's: its commit 4eb0c2e5 (round 77's setup), round 72's candidate (seed 1, trained at 670c28bd), the shipped denoiser, 24 scenes, 48 sequences rendered and none cached",
        r.round === 77 && r.commit === "4eb0c2e5" && r.trained.file === R.net && r.trained.candidate === 1 && r.trained.commit === "670c28bd" && r.shipped.file === "render/denoise-net-r11.json" &&
        T.U.length === 24 && St.U.length === 24 && r.cache.misses === 48 && r.cache.hits === 0 && r.determinism === true);
    ok("!! *** H77a SUPPORTED: on the moving scenes U_TH beats Bt -- 17 of 24, sign-flip p 0.00037 under Holm's 0.025, C1-C5 held -- its d re-derived from the file's own tables ***",
        H.H1.status === "supported" && H.H1.k === 17 && H.H1.n === 24 && H.H1.p < H.H1.threshold && H.H1.threshold === 0.025 && Math.abs(H.H1.p - 0.000371) < 1e-6 &&
        sameD(H.H1.d, effects(T.bt, T.U)) && r.verdict.run === "reported" && r.verdict.controls.C1 && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok && H.H1.c3.resolvable,
        `p ${H.H1.p.toFixed(5)}, ${H.H1.k} of ${H.H1.n}`);
    ok("  H77b SUPPORTED: against B1, 16 of 24, p 0.031 under 0.05", H.H2.status === "supported" && H.H2.k === 16 && Math.abs(H.H2.p - 0.0305) < 1e-4 && H.H2.p < H.H2.threshold && sameD(H.H2.d, effects(T.b1, T.U)));
    const gm = 1 - mean(T.U) / mean(T.bt), gs = 1 - mean(St.U) / mean(St.bt);
    ok("!! *** the gain: 4.49 % below Bt moving, 5.71 % still -- motion takes 1.2 points -- past the 1 % rule, and the file's own figures agree ***",
        Math.abs(gm - 0.04487) < 5e-5 && Math.abs(gs - 0.05712) < 5e-5 && gm >= R.minGain && Math.abs(sec.gainOverBt - gm) < 1e-15 && Math.abs(sec.stillGainOverBt - gs) < 1e-15 && Math.abs(sec.drop - (gs - gm)) < 1e-15,
        `${(100 * gm).toFixed(2)} % moving, ${(100 * gs).toFixed(2)} % still`);
    const fam = (a, k) => (k === "R" ? a.slice(0, 12) : a.slice(12)), g = (u, b) => 1 - mean(u) / mean(b);
    ok("  ...by family: R 5.51 % moving against 5.99 % still, C 4.28 % against 5.65 % -- C lost more; the drop is positive on 16 of 24 scenes",
        Math.abs(g(fam(T.U, "R"), fam(T.bt, "R")) - 0.0551) < 5e-5 && Math.abs(g(fam(St.U, "R"), fam(St.bt, "R")) - 0.0599) < 5e-5 && Math.abs(g(fam(T.U, "C"), fam(T.bt, "C")) - 0.0428) < 5e-5 &&
        Math.abs(g(fam(St.U, "C"), fam(St.bt, "C")) - 0.0565) < 5e-5 && sec.dropByScene.filter((v) => v > 0).length === 16);
    ok("!! P5 HELD: Bt's history is shorter moving than still on all 24 scenes, 5.04 still to 4.57 moving; 56 of the 113 movers under 0.04 a frame",
        sec.history.moving.every((v, i) => v < sec.history.still[i]) && Math.abs(mean(sec.history.still) - 5.037) < 1e-3 && Math.abs(mean(sec.history.moving) - 4.566) < 1e-3 &&
        sec.speeds.flat().length === 113 && sec.speeds.flat().filter((v) => v < 0.04).length === 56 && sec.speeds.flat().every((v) => v >= 0.01 && v <= 0.08));
    const mv = sec.mover, rs = sec.rest;
    ok("!! *** P6 MISSED: on the mover pixels U_TH is only 3.60 % below Bt (13 of 24 scenes), on the rest 9.39 % (22 of 24) -- the smaller gain is where Bt's error is 5.8 x larger ***",
        Math.abs(g(mv.U, mv.bt) - 0.0360) < 5e-5 && Math.abs(mv.gain - g(mv.U, mv.bt)) < 1e-15 && Math.abs(g(rs.U, rs.bt) - 0.0939) < 5e-5 && mv.U.filter((v, i) => v < mv.bt[i]).length === 13 &&
        rs.U.filter((v, i) => v < rs.bt[i]).length === 22 && g(mv.U, mv.bt) < g(rs.U, rs.bt) && Math.abs(mean(mv.bt) / mean(rs.bt) - 5.84) < 0.005 && Math.abs(mean(mv.share) - 0.2408) < 1e-4,
        `mover ${(100 * g(mv.U, mv.bt)).toFixed(2)} %, rest ${(100 * g(rs.U, rs.bt)).toFixed(2)} %`);
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s177 = reg.slice(reg.indexOf("## 177."));
    ok("  section 177 says each of these, and says the file was seen before it was committed",
        reg.includes("## 177.") && /H77a SUPPORTED/.test(s177) && /4\.49 % below Bt/.test(s177) && /P6 MISSED/.test(s177) && /shown to me when it was uploaded, before it was committed/.test(s177));
}

console.log("\n5. ROUND 78 (section 178): U_THM, TRAINED STILL AND MOVING, AGAINST ROUND 72's U_TH");
{
    const R = LT.ROUND_UPSCALE_MOVING_78, R72 = LT.ROUND_UPSCALE_TEMPORAL_72, Sp = D.SPLITS_UPSCALE_MOVING_78;
    ok("!! ROUND_UPSCALE_MOVING_78: round 78, trained on moving sequences and tested on moving ones, its own net and results, round 72's U_TH the baseline, round 72's network shape and settings",
        R.round === 78 && R.moving === true && R.trainMoving === true && R.net === "render/upscale-net-r78.json" && R.baseline === R72.net && R.results === "render/denoise-results-upscale-moving-r78.json" &&
        R.variant === "half" && R.image === 256 && R.sppRef === 512 && R.sppRefTest === 2048 && R.train === R72.train && R.seeds === R72.seeds && R.minGain === 0.01 && R.splits === Sp && LT.temporalRound(78) === R);
    const seen = new Set([D.SPLITS_UPSCALE_LEARNED_67, D.SPLITS_UPSCALE_LEARNED_68, D.SPLITS_UPSCALE_LEARNED_69, D.SPLITS_UPSCALE_TEMPORAL, D.SPLITS_UPSCALE_TEMPORAL_72, D.SPLITS_UPSCALE_MOVING].flatMap((s) => s.T1.seeds));
    ok("  SPLITS_UPSCALE_MOVING_78: round 65's training and validation, a new test set of 12 R at 79000-79011 and 12 C at 80000-80011, reserved, no earlier test seed",
        Sp.train === D.SPLITS_UPSCALE_LEARNED.train && Sp.val === D.SPLITS_UPSCALE_LEARNED.val && Sp.T1.seeds.length === 24 && Sp.T1.seeds[0] === 79000 && Sp.T1.seeds[12] === 80000 &&
        Sp.T1.families.slice(0, 12).every((f) => f === "R") && Sp.T1.families.slice(12).every((f) => f === "C") && Sp.T1.seeds.every((x) => D.isDatasetSeed(x) && !seen.has(x)));

    const split = { family: "R", seeds: [990950, 990952] }, so = { W: 32, sppIn: 1, sppRef: 2 };
    const still = LT.sequenceSet(split, net, so), both = LT.sequenceSet(split, net, { ...so, moving: true });
    const mvx = split.seeds.map((sd) => T.temporalExample("R", sd, net, { ...so, motion: M.sceneMotion(D.makeScene("R", sd)) }));
    ok("!! sequenceSet with `moving`: each scene twice -- the still sequences first, exactly as without it, then each moving twin (sceneMotion's motion, sharing its twin's reference)",
        still.length === 2 && both.length === 4 && [0, 1].every((i) => same(both[i].x, still[i].x) && same(both[i].bt, still[i].bt)) &&
        [0, 1].every((i) => same(both[2 + i].x, mvx[i].x) && same(both[2 + i].bt, mvx[i].bt) && both[2 + i].ref === both[i].ref && !same(both[2 + i].bt, both[i].bt)));
    const tr = LT.runTemporalTraining({ splits: { train: split, val: { family: "R", seeds: [990954] } }, net, ...so, seeds: [1], train: { steps: 2, batch: 1, crop: 16 }, variant: "half", moving: true });
    const vset = LT.sequenceSet({ family: "R", seeds: [990954] }, net, { ...so, moving: true });
    ok("!! runTemporalTraining with `moving` trains and validates on the twins: 4 training and 2 validation sequences, its validation the candidate's grade of the still and the moving twin, and the config says so",
        tr.config.moving === true && tr.config.splits.train === 4 && tr.config.splits.val === 2 && tr.runs[0].val.length === 2 &&
        same(tr.runs[0].val, vset.map((e) => gradeDisplay(T.temporalChain(tr.runs[0].net, e), e))));

    const t72 = JSON.parse(fs.readFileSync(path.join(ENG, R72.net), "utf8")), U72 = decodeNet(t72.runs.find((x) => x.seed === t72.candidate).net), Uc = decodeNet(t72.c2.net);
    const Um = tr.runs[0].net, sp1 = { T1: { family: "R+C", families: ["R", "C"], seeds: FIX.map((x) => x[1]) } };
    const out = LT.runMovingTest({ splits: sp1, net, U: Um, Uc2: Uc, U0: U72, round: 78, W, sppIn: 2, sppRef: 4 }), mean = (a) => a.reduce((q, v) => q + v, 0) / a.length;
    const g0 = pairs.map(({ mv }) => gradeDisplay(T.temporalChain(U72, mv), mv)), gm = pairs.map(({ mv }) => gradeDisplay(T.temporalChain(Um, mv), mv));
    ok("!! *** with a baseline, H1 is U_THM AGAINST U_TH on the moving scenes and H2 against Bt; U_TH is graded on every arm beside it ***",
        same(out.tables.U0, g0) && same(out.tables.U, gm) && same(out.verdict.hypotheses.H1.d, effects(g0, gm)) && same(out.verdict.hypotheses.H2.d, effects(out.tables.bt, gm)) &&
        same(out.still.U0, pairs.map(({ st }) => gradeDisplay(T.temporalChain(U72, st), st))) &&
        same(out.secondary.mover.U0, pairs.map(({ mv }) => LT.maskedDisplay(T.temporalChain(U72, mv), mv.ref, mv.mover))));
    ok("  ...and its vsU0 figures are U_THM's gain over U_TH, moving and still, and U_TH's own over Bt",
        out.secondary.vsU0.moving === 1 - mean(gm) / mean(g0) && out.secondary.vsU0.still === 1 - mean(out.still.U) / mean(out.still.U0) && out.secondary.vsU0.u0OverBt.moving === 1 - mean(g0) / mean(out.tables.bt));
    const plain = LT.runMovingTest({ splits: sp1, net, U: U72, Uc2: Uc, W, sppIn: 2, sppRef: 4 });
    ok("  without a baseline the moving test is round 77's: no U_TH arm, H1 against Bt", !("U0" in plain.tables) && !("vsU0" in plain.secondary) && same(plain.verdict.hypotheses.H1.d, effects(plain.tables.bt, plain.tables.U)));

    const cli = fs.readFileSync(path.join(ENG, "tools", "denoiseStudy.mjs"), "utf8");
    ok("!! the commands: training refuses only a TEST-ONLY moving round and passes `moving` for round 78; the test reads round 72's candidate from RD.baseline as U0 and records it",
        /if \(RD\.moving && !RD\.trainMoving\) \{/.test(cli) && /variant: RD\.variant, moving: !!RD\.trainMoving,/.test(cli) &&
        /U0 = b0 \? decodeNet\(b0\.runs\.find\(\(x\) => x\.seed === b0\.candidate\)\.net\) : null;/.test(cli) && /if \(b0\) out\.baseline = \{ file: RD\.baseline, candidate: b0\.candidate, commit: b0\.commit \};/.test(cli));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s178 = reg.slice(reg.indexOf("## 178."), reg.indexOf("## 179.") > 0 ? reg.indexOf("## 179.") : undefined);
    ok("  section 178 states what the code does: each scene twice, still and moving; 79000-79011 and 80000-80011; U_THM against U_TH on the moving scenes; both files",
        /each TWICE, still and moving/.test(s178) && /79000-79011/.test(s178) && /80000-80011/.test(s178) && /\*\*H78a:\*\* on the MOVING scenes U_THM's chain beats U_TH's/.test(s178) && s178.includes(R.net) && s178.includes(R.results));
}

console.log("\n6. SECTION 179: ROUND 78's VERDICT, RE-DERIVED FROM ITS COMMITTED FILES");
{
    const R = LT.ROUND_UPSCALE_MOVING_78, r = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), tr = JSON.parse(fs.readFileSync(path.join(ENG, R.net), "utf8"));
    const t72 = JSON.parse(fs.readFileSync(path.join(ENG, R.baseline), "utf8")), H = r.verdict.hypotheses, T = r.tables, St = r.still, sec = r.secondary;
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, g = (u, b) => 1 - mean(u) / mean(b), near = (a, b, e = 5e-5) => Math.abs(a - b) < e;
    ok("!! the runs are round 78's: the training at 4da3371a (seed 3 the candidate, 400 + 40 sequences with motion), the test at a2cf6595 (the commit holding that file), round 72's candidate as the baseline, 48 sequences rendered",
        tr.round === 78 && tr.commit === "4da3371a" && tr.candidate === 3 && tr.config.moving === true && tr.config.splits.train === 400 && tr.config.splits.val === 40 &&
        r.round === 78 && r.commit === "a2cf6595" && r.trained.file === R.net && r.trained.candidate === 3 && r.trained.commit === "4da3371a" &&
        r.baseline.file === R.baseline && r.baseline.candidate === t72.candidate && r.baseline.commit === t72.commit && r.cache.misses === 48 && r.determinism === true && T.U.length === 24);
    ok("!! *** H78a NOT SUPPORTED: on the moving scenes U_THM is better than U_TH on only 8 of 24, p 0.93 -- its d re-derived from the file's own U_THM and U_TH tables ***",
        H.H1.status === "not supported" && H.H1.k === 8 && near(H.H1.p, 0.9288, 1e-4) && same(H.H1.d, effects(T.U0, T.U)) && r.verdict.run === "reported" &&
        r.verdict.controls.C1 && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok && near(r.verdict.controls.C2.meanD, -3.2804, 1e-4), `p ${H.H1.p.toFixed(3)}, ${H.H1.k} of 24`);
    ok("  H78b SUPPORTED: against Bt, 17 of 24, p 0.0015 under Holm's 0.025", H.H2.status === "supported" && H.H2.k === 17 && near(H.H2.p, 0.00147, 1e-5) && H.H2.p < H.H2.threshold && same(H.H2.d, effects(T.bt, T.U)));
    ok("!! *** the means: U_THM 2.1012e-3, U_TH 2.0751e-3, Bt 2.2076e-3 -- U_THM 1.26 % ABOVE U_TH moving, 4.82 % below Bt, U_TH 6.00 % below Bt ***",
        near(mean(T.U), 2.1012e-3, 5e-8) && near(mean(T.U0), 2.0751e-3, 5e-8) && near(mean(T.bt), 2.2076e-3, 5e-8) && near(g(T.U, T.U0), -0.0126) && near(g(T.U, T.bt), 0.0482) && near(g(T.U0, T.bt), 0.0600) &&
        sec.vsU0.moving === g(T.U, T.U0) && sec.gainOverBt === g(T.U, T.bt));
    ok("!! P5 MISSED: still, U_THM is 3.66 % WORSE than U_TH (better on 4 of 24) -- 4.52 % below Bt against U_TH's 7.89 %",
        near(g(St.U, St.U0), -0.0366) && St.U.filter((v, i) => v < St.U0[i]).length === 4 && near(g(St.U, St.bt), 0.0452) && near(g(St.U0, St.bt), 0.0789) && sec.vsU0.still === g(St.U, St.U0));
    const mv = sec.mover, rs = sec.rest;
    ok("!! *** P4 MISSED: on the mover pixels U_THM is only 0.90 % below Bt (11 of 24), against a predicted 5-12 % -- and U_TH 1.58 % (13 of 24) ***",
        near(g(mv.U, mv.bt), 0.0090) && near(g(mv.U0, mv.bt), 0.0158) && mv.U.filter((v, i) => v < mv.bt[i]).length === 11 && mv.U0.filter((v, i) => v < mv.bt[i]).length === 13 &&
        near(g(mv.U, mv.U0), -0.0069) && near(g(rs.U, rs.bt), 0.1384) && near(g(rs.U0, rs.bt), 0.1611) && near(mean(mv.bt) / mean(rs.bt), 6.32, 0.005));
    ok("  ...by family U_THM is 5.07 % worse than U_TH on R moving and 0.17 % on C; Bt's history is shorter moving on all 24",
        near(g(T.U.slice(0, 12), T.U0.slice(0, 12)), -0.0507) && near(g(T.U.slice(12), T.U0.slice(12)), -0.0017) && sec.history.moving.every((v, i) => v < sec.history.still[i]));
    const c = tr.runs.find((x) => x.seed === tr.candidate), c72 = t72.runs.find((x) => x.seed === t72.candidate);
    ok("  validation said so first: on the 20 still validation scenes round 78's candidate is 2.0 % worse than round 72's on the same scenes",
        c.val.length === 40 && c72.val.length === 20 && near(mean(c.val.slice(0, 20)), 1.6944e-3, 5e-8) && near(mean(c72.val), 1.6612e-3, 5e-8) && near(g(c.val.slice(0, 20), c72.val), -0.0200, 5e-4));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s179 = reg.slice(reg.indexOf("## 179."));
    ok("  section 179 says each of these, that U_TH stays, and that the test file was seen before it was committed",
        reg.includes("## 179.") && /H78a NOT SUPPORTED/.test(s179) && /\*\*P4 MISSED, and badly:\*\*/.test(s179) && /\*\*P5 MISSED:\*\*/.test(s179) && /So U_TH \(round 72\) stays\*\*/.test(s179) &&
        /the test file was shown to me when it was uploaded, before it was committed/.test(s179) && s179.includes("| U_THM (round 78) | 2.1012e-3 |"));
}

console.log("\n7. ROUND 79 (section 180): OBJECT MOTION VECTORS FOR Bt's HISTORY");
{
    const Tm = await imp("render/denoiseTemporal.mjs"), TU = await imp("render/denoiseTemporalUpscale.mjs");
    const S = D.makeScene("R", 990950), mo = M.sceneMotion(S), vel = M.velocities(S, mo);
    ok("  velocities: one entry per scene object, each mover's own v, every other entry empty, frozen",
        vel.length === S.scene.length && Object.isFrozen(vel) && mo.every((m) => vel[m.index] === m.v) && vel.every((v, i) => v === null || mo.some((m) => m.index === i)));
    const eyes = cameraPath(S).eyes, W1 = 128, g6 = firstHits({ ...S, scene: M.sceneAt(S, mo, 6) }, eyes[6], W1, W1), g7 = firstHits(S, eyes[7], W1, W1), mm = M.moverMask(mo, g7);
    const r0 = Tm.reproject(g6, g7, W1, W1), rN = Tm.reproject(g6, g7, W1, W1, null), rE = Tm.reproject(g6, g7, W1, W1, new Array(S.scene.length).fill(null)), rV = Tm.reproject(g6, g7, W1, W1, vel);
    const rW = Tm.reproject(g6, g7, W1, W1, vel.map((v) => v && v.map((x) => -x)));
    ok("!! reproject: no vectors, or an empty table, is the old reprojection bit for bit; with the vectors only the mover pixels can change",
        same(rN.taps, r0.taps) && same(rN.wts, r0.wts) && same(rE.wts, r0.wts) && same(rE.valid, r0.valid) &&
        Array.from(mm).every((m, p) => m || ([0, 1, 2, 3].every((k) => rV.taps[4 * p + k] === r0.taps[4 * p + k] && Object.is(rV.wts[4 * p + k], r0.wts[4 * p + k])) && rV.valid[p] === r0.valid[p])));
    const off = (r) => { let s0 = 0, n = 0, kept = 0, m = 0; for (let p = 0; p < W1 * W1; p++) { if (!mm[p]) continue; m++; if (!r.valid[p]) continue; kept++; const v = vel[g7.obj[p]];
        for (let k = 0; k < 4; k++) { const q = r.taps[4 * p + k]; if (q >= 0) s0 += r.wts[4 * p + k] * Math.hypot(g6.pos[q * 3] - g7.pos[p * 3] + v[0], g6.pos[q * 3 + 1] - g7.pos[p * 3 + 1] + v[1], g6.pos[q * 3 + 2] - g7.pos[p * 3 + 2] + v[2]); } n++; }
        return { d: s0 / n, kept: kept / m }; };
    const o0 = off(r0), oV = off(rV), oW = off(rW);
    ok("!! *** the vectors point the right way: with P - v the movers keep more history, and what they keep is where the surface point really was -- under half the distance without vectors, and with the sign flipped they keep less ***",
        oV.kept > o0.kept && oV.kept > oW.kept && oV.d < 0.5 * o0.d && oV.d < oW.d, `kept ${(100 * o0.kept).toFixed(1)} / ${(100 * oV.kept).toFixed(1)} / ${(100 * oW.kept).toFixed(1)} %, off by ${o0.d.toFixed(4)} / ${oV.d.toFixed(4)} / ${oW.d.toFixed(4)} units (none / P - v / P + v)`);

    const W = 32, so = { W, sppIn: 2, sppRef: 4 }, e = T.temporalExample("R", 990950, net, { ...so, motion: mo, vectors: true });
    const fr = T.exampleFrames(S, net, { W, sppIn: 2, motion: mo }), geo = eyes.map((eye, f) => firstHits({ ...S, scene: M.sceneAt(S, mo, f) }, eye, W, W));
    const am = TU.accumulateUpscaled(fr, geo, W, W, { vel }), aum = TU.accumulateUpscaled(fr, geo, W, W, { clamp: false, vel }).A, plain = TU.accumulateUpscaled(fr, geo, W, W);
    const ch = (x, c) => Array.from({ length: W * W }, (_, p) => x[p * T.UT_CHANNELS + c]);
    ok("!! temporalExample `vectors`: mv's input is the same frames and hits accumulated with the velocities -- A, the unclamped history and n rebuilt by hand -- and every other channel is the example's own",
        [0, 1, 2].every((c) => same(ch(e.mv.x, c), Array.from({ length: W * W }, (_, p) => am.A[p * 3 + c])) && same(ch(e.mv.x, 3 + c), Array.from({ length: W * W }, (_, p) => aum[p * 3 + c]))) &&
        same(ch(e.mv.x, 9), Array.from(am.n, (v) => v / FRAMES)) && [6, 7, 8, 10, 11, 12, 13, 14, 15, 16].every((c) => same(ch(e.mv.x, c), ch(e.x, c))) && !same(Array.from(am.A), Array.from(plain.A)));
    ok("!! *** Bt_MV is Bt bit for bit off the mover pixels, and differs on them -- section 180's 'any difference is on the movers' ***",
        Array.from(e.mover).every((m, p) => m || [0, 1, 2].every((c) => Object.is(e.mv.bt[p * 3 + c], e.bt[p * 3 + c]))) && Array.from(e.mover).some((m, p) => m && !Object.is(e.mv.bt[p * 3], e.bt[p * 3])));
    const zero = mo.map((m) => ({ ...m, v: [0, 0, 0] })), ez = T.temporalExample("R", 990950, net, { ...so, motion: zero, vectors: true });
    ok("  ...and on a still scene (every mover at zero speed) Bt_MV is Bt exactly", same(ez.mv.bt, ez.bt) && same(ez.mv.x, ez.x));
    let bad = null; try { T.temporalExample("R", 990950, net, { ...so, vectors: true }); } catch (err) { bad = err.message; }
    ok("  vectors without a motion are refused", /object motion vectors need a motion/.test(bad || ""));

    const R = LT.ROUND_UPSCALE_VECTORS, R72 = LT.ROUND_UPSCALE_TEMPORAL_72, Sp = D.SPLITS_UPSCALE_VECTORS;
    ok("!! ROUND_UPSCALE_VECTORS: round 79, a test only, of round 72's U_TH on Bt and Bt_MV, on SPLITS_UPSCALE_VECTORS (12 R at 81000, 12 C at 82000, reserved) at round 72's settings",
        R.round === 79 && R.vectors === true && R.moving === true && !R.trainMoving && R.net === R72.net && R.results === "render/denoise-results-upscale-vectors-r79.json" && R.splits === Sp &&
        R.sppRefTest === 2048 && R.image === 256 && R.minGain === 0.01 && LT.temporalRound(79) === R && Sp.T1.seeds.length === 24 && Sp.T1.seeds[0] === 81000 && Sp.T1.seeds[12] === 82000 &&
        Sp.T1.seeds.every((x) => D.isDatasetSeed(x)) && LT.vectorsKey("R", 81000, { W: 256 }) === LT.temporalKey("R", 81000, { W: 256 }) + "-moving-vectors");
    const t72 = JSON.parse(fs.readFileSync(path.join(ENG, R72.net), "utf8")), U = decodeNet(t72.runs.find((x) => x.seed === t72.candidate).net), Uc = decodeNet(t72.c2.net);
    const sp1 = { T1: { family: "R+C", families: ["R", "C"], seeds: FIX.map((x) => x[1]) } }, out = LT.runVectorTest({ splits: sp1, net, U, Uc2: Uc, W, sppIn: 2, sppRef: 4 });
    const ex = FIX.map(([f, sd]) => T.temporalExample(f, sd, net, { W, sppIn: 2, sppRef: 4, ref2: true, motion: M.sceneMotion(D.makeScene(f, sd)), vectors: true }));
    const gB = ex.map((x) => gradeDisplay(x.bt, x)), gM = ex.map((x) => gradeDisplay(x.mv.bt, x)), gUM = ex.map((x) => gradeDisplay(T.temporalChain(U, { ...x, x: x.mv.x }), x)), gU = ex.map((x) => gradeDisplay(T.temporalChain(U, x), x));
    ok("!! *** runVectorTest: H1 is Bt_MV against Bt, H2 U_TH-on-Bt_MV against Bt_MV, each arm gradeDisplay of that image against the example's own reference ***",
        same(out.tables.bt, gB) && same(out.tables.btMV, gM) && same(out.tables.uMV, gUM) && same(out.tables.u, gU) && same(out.verdict.hypotheses.H1.d, effects(gB, gM)) &&
        same(out.verdict.hypotheses.H2.d, effects(gM, gUM)) && out.determinism === true, `Bt ${gB.map((v) => v.toExponential(3)).join(", ")}; Bt_MV ${gM.map((v) => v.toExponential(3)).join(", ")}`);
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length;
    ok("  ...its gains, history lengths and mover grades are what they say",
        out.secondary.gains.btMVoverBt === 1 - mean(gM) / mean(gB) && out.secondary.gains.uMVoverBtMV === 1 - mean(gUM) / mean(gM) && out.secondary.gains.uMVoverU === 1 - mean(gUM) / mean(gU) &&
        same(out.secondary.history.mv, ex.map((x) => LT.meanHistory({ ...x, x: x.mv.x }))) && same(out.secondary.history.bt, ex.map((x) => LT.meanHistory(x))) &&
        same(out.secondary.mover.btMV, ex.map((x) => LT.maskedDisplay(x.mv.bt, x.ref, x.mover))));
    const gC = ex.map((x) => gradeDisplay(T.temporalChain(Uc, { ...x, x: x.mv.x }), x));
    ok("  ...and its control C2 is round 72's shuffled-target U_TH on Bt_MV's input, its effects against Bt_MV", same(out.tables.c2, gC) && same(out.secondary.c2, effects(gM, gC)));
    let refused = null; try { LT.runVectorTest({ splits: sp1, net, U }); } catch (err) { refused = err.message; }
    const cli = fs.readFileSync(path.join(ENG, "tools", "denoiseStudy.mjs"), "utf8");
    ok("  ...it refuses a call without C2; the test command dispatches it for a vectors round", /round 72's U_TH and its C2/.test(refused || "") &&
        /RD\.vectors \? LT\.runVectorTest : RD\.moving \? LT\.runMovingTest : LT\.runTemporalTest\)\(\{ U0, gamma: RD\.moverGamma, lights: !!RD\.lights, splits: RD\.splits,/.test(cli));
    let code = 0, said = ""; try { said = execFileSync(process.execPath, [path.join(ENG, "tools", "denoiseStudy.mjs"), "--harvest-upscale-temporal-train", "--round", "79"], { cwd: ENG, encoding: "utf8" }); } catch (err) { code = err.status; said = String(err.stdout); }
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s180 = reg.slice(reg.indexOf("## 180."), reg.indexOf("## 181.") > 0 ? reg.indexOf("## 181.") : undefined);
    ok("  the training command refuses round 79; section 180 states P - v, the bit-for-bit claim, 81000-81011 and 82000-82011, and the results file",
        code === 2 && /round 79 is a test only/.test(said) && /\*\*P - v\*\*/.test(s180) && /Bt_MV is Bt exactly off the mover pixels, and on every still scene/.test(s180) && /81000-81011/.test(s180) && /82000-82011/.test(s180) && s180.includes(R.results));
}

console.log("\n8. SECTION 181: ROUND 79's VERDICT, RE-DERIVED FROM ITS COMMITTED FILE");
{
    const R = LT.ROUND_UPSCALE_VECTORS, r = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), H = r.verdict.hypotheses, T = r.tables, sec = r.secondary;
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, g = (u, b) => 1 - mean(u) / mean(b), near = (a, b, e = 5e-5) => Math.abs(a - b) < e;
    ok("!! the run is round 79's: its commit 2f0c10c5, round 72's candidate (seed 1, trained at 670c28bd), the shipped denoiser, 24 moving sequences rendered and none cached",
        r.round === 79 && r.commit === "2f0c10c5" && r.trained.file === R.net && r.trained.candidate === 1 && r.trained.commit === "670c28bd" && r.shipped.file === "render/denoise-net-r11.json" &&
        T.bt.length === 24 && r.cache.misses === 24 && r.cache.hits === 0 && r.determinism === true);
    ok("!! *** H79a NOT SUPPORTED: Bt_MV is 4.12 % below Bt on the mean -- past the 1 % rule -- but better on only 13 of 24 scenes, sign-flip p 0.145; its d re-derived from the file's own tables ***",
        H.H1.status === "not supported" && H.H1.k === 13 && near(H.H1.p, 0.1453, 1e-4) && !(H.H1.p < H.H1.threshold) && same(H.H1.d, effects(T.bt, T.btMV)) && near(g(T.btMV, T.bt), 0.0412) && g(T.btMV, T.bt) >= R.minGain &&
        near(Math.max(...H.H1.d), 0.1687, 1e-4) && near(Math.min(...H.H1.d), -0.1279, 1e-4) && r.verdict.run === "reported" && r.verdict.controls.C1 && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok,
        `p ${H.H1.p.toFixed(3)}, ${H.H1.k} of 24, mean ${(100 * g(T.btMV, T.bt)).toFixed(2)} %`);
    ok("!! H79b SUPPORTED: U_TH on Bt_MV is 5.50 % below Bt_MV, 18 of 24, p 0.00018 under Holm's 0.025",
        H.H2.status === "supported" && H.H2.k === 18 && near(H.H2.p, 0.000177, 1e-6) && H.H2.p < H.H2.threshold && same(H.H2.d, effects(T.btMV, T.uMV)) && near(g(T.uMV, T.btMV), 0.0550));
    ok("!! *** the chain, descriptively: means Bt 2.0573e-3, Bt_MV 1.9726e-3, U_TH on Bt_MV 1.8641e-3, U_TH on Bt 1.9529e-3, B1 1.8652e-3 -- U_TH on Bt_MV 4.55 % below U_TH on Bt (15 of 24), 9.39 % below Bt ***",
        near(mean(T.bt), 2.0573e-3, 5e-8) && near(mean(T.btMV), 1.9726e-3, 5e-8) && near(mean(T.uMV), 1.8641e-3, 5e-8) && near(mean(T.u), 1.9529e-3, 5e-8) && near(mean(T.b1), 1.8652e-3, 5e-8) &&
        near(g(T.uMV, T.u), 0.0455) && T.uMV.filter((v, i) => v < T.u[i]).length === 15 && near(g(T.uMV, T.bt), 0.0939) && near(g(T.u, T.bt), 0.0507) && sec.gains.uMVoverU === g(T.uMV, T.u));
    const M = sec.mover;
    ok("!! P3 MISSED: on the mover pixels (28 % of the frame) Bt_MV is only 5.38 % below Bt, better on 13 of 24, against a predicted 8-25 %; U_TH on Bt_MV is 6.37 % below U_TH on Bt there",
        near(g(M.btMV, M.bt), 0.0538) && M.btMV.filter((v, i) => v < M.bt[i]).length === 13 && near(mean(M.share), 0.2780, 1e-4) && near(g(M.uMV, M.u), 0.0637) && M.gains.btMVoverBt === g(M.btMV, M.bt));
    ok("  P5's first half HELD: Bt_MV's history is longer than Bt's on all 24 scenes, 5.11 against 4.37; by family the vectors took 0.98 % off on R and 4.76 % on C",
        sec.history.mv.every((v, i) => v > sec.history.bt[i]) && near(mean(sec.history.mv), 5.105, 1e-3) && near(mean(sec.history.bt), 4.370, 1e-3) &&
        near(g(T.btMV.slice(0, 12), T.bt.slice(0, 12)), 0.0098) && near(g(T.btMV.slice(12), T.bt.slice(12)), 0.0476));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s181 = reg.slice(reg.indexOf("## 181."));
    ok("  section 181 says each of these, that round 80 is not opened, and that the file was seen before it was committed",
        reg.includes("## 181.") && /H79a NOT SUPPORTED/.test(s181) && /Round 80 \(the\s+device chain's vectors\) is not opened on this result/.test(s181) && /\*\*P3 MISSED:\*\*/.test(s181) &&
        /shown to me when it was uploaded, before it was committed/.test(s181) && s181.includes("| Bt_MV | 1.9726e-3 |"));
}

console.log("\n9. ROUND 80 (section 182): THE MOVER HISTORY CLIPPED TO MEAN +- GAMMA SIGMA");
{
    const TU = await imp("render/denoiseTemporalUpscale.mjs"), W = 32, S = D.makeScene("C", 990951), mo = M.sceneMotion(S), vel = M.velocities(S, mo), eyes = cameraPath(S).eyes;
    const fr = T.exampleFrames(S, net, { W, sppIn: 2, motion: mo }), geo = eyes.map((eye, f) => firstHits({ ...S, scene: M.sceneAt(S, mo, f) }, eye, W, W)), mm = M.moverMask(mo, geo[FRAMES - 1]);
    const mv = TU.accumulateUpscaled(fr, geo, W, W, { vel }), c1 = TU.accumulateUpscaled(fr, geo, W, W, { vel, moverGamma: 1 }), big = TU.accumulateUpscaled(fr, geo, W, W, { vel, moverGamma: 1e9 });
    const c0 = TU.accumulateUpscaled(fr, geo, W, W, { vel, moverGamma: 0 }), off = TU.accumulateUpscaled(fr, geo, W, W, { vel, moverGamma: 1, clamp: false }), unc = TU.accumulateUpscaled(fr, geo, W, W, { vel, clamp: false });
    const last = fr[FRAMES - 1], cur = TU.shiftResample(last.y, W, W, ...last.shift);
    const nb = (p, c) => { const px = p % W, py = (p / W) | 0, v = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const qx = px + dx, qy = py + dy; if (qx >= 0 && qy >= 0 && qx < W && qy < W) v.push(cur[(qy * W + qx) * 3 + c]); }
        const mu = v.reduce((q, x) => q + x, 0) / v.length; return { mu, sd: Math.sqrt(Math.max(0, v.reduce((q, x) => q + x * x, 0) / v.length - mu * mu)) }; };
    ok("!! moverGamma: absent, or so wide it never binds, is Bt_MV bit for bit; it touches only the mover pixels; and it does nothing without the clamp",
        same(big.A, mv.A) && same(big.n, mv.n) && Array.from(mm).every((m, p) => m || [0, 1, 2].every((c) => Object.is(c1.A[p * 3 + c], mv.A[p * 3 + c]))) && same(off.A, unc.A) && !same(c1.A, mv.A));
    const valid = Array.from(mm).map((m, p) => (m && c1.n[p] > 1 ? p : -1)).filter((p) => p >= 0);
    ok("!! *** gamma 0 puts a mover's history at its 3 x 3 mean -- the last frame's A is mu + (cur - mu) / n there, rebuilt by hand ***",
        valid.length > 20 && valid.every((p) => [0, 1, 2].every((c) => { const { mu } = nb(p, c); return Math.abs(c0.A[p * 3 + c] - (mu + (cur[p * 3 + c] - mu) / c0.n[p])) < 1e-12; })), `${valid.length} mover pixels with a history`);
    let inside = 0, onEdge = 0, total = 0;
    for (const p of valid) for (let c = 0; c < 3; c++) { const { mu, sd } = nb(p, c), h = (c1.A[p * 3 + c] * c1.n[p] - cur[p * 3 + c]) / (c1.n[p] - 1); total++; if (h >= mu - sd - 1e-9 && h <= mu + sd + 1e-9) inside++; if (Math.abs(Math.abs(h - mu) - sd) < 1e-9) onEdge++; }
    ok("!! *** gamma 1: every mover history the last frame kept, unpicked from A = h + (cur - h) / n, lies inside its neighbourhood's mean +- sigma -- and some sit on the edge, so the clip bound ***",
        inside === total && onEdge > 0, `${total} channel histories, ${onEdge} on the edge`);

    const so = { W, sppIn: 2, sppRef: 4 }, e = T.temporalExample("C", 990951, net, { ...so, motion: mo, vectors: true, moverGamma: 1 }), ch = (x, c) => Array.from({ length: W * W }, (_, p) => x[p * T.UT_CHANNELS + c]);
    ok("!! temporalExample `moverGamma`: mvc's A and n are the clipped accumulation, its unclamped twin is Bt_MV's, every other channel the example's own; Bt_MVC is Bt bit for bit off the movers",
        [0, 1, 2].every((c) => same(ch(e.mvc.x, c), Array.from({ length: W * W }, (_, p) => c1.A[p * 3 + c])) && same(ch(e.mvc.x, 3 + c), ch(e.mv.x, 3 + c))) && same(ch(e.mvc.x, 9), Array.from(c1.n, (v) => v / FRAMES)) &&
        [6, 7, 8, 10, 11, 12, 13, 14, 15, 16].every((c) => same(ch(e.mvc.x, c), ch(e.x, c))) && Array.from(e.mover).every((m, p) => m || [0, 1, 2].every((c) => Object.is(e.mvc.bt[p * 3 + c], e.bt[p * 3 + c]))));
    const { compositeEmitters } = await imp("render/denoiseUpscale.mjs");
    ok("  ...and Bt_MVC's image is the clipped accumulation composited with the light sources, rebuilt from it by hand, not the vectors' own",
        same(e.mvc.bt, compositeEmitters(c1.A, { cov: e.cov, E: e.E })) && !same(e.mvc.bt, e.mv.bt));
    let bad = null; try { T.temporalExample("C", 990951, net, { ...so, motion: mo, moverGamma: 1 }); } catch (err) { bad = err.message; }
    ok("  the mover clip without the vectors is refused; with no gamma there is no mvc", /the mover clip runs on the vectors' history/.test(bad || "") && !("mvc" in T.temporalExample("C", 990951, net, { ...so, motion: mo, vectors: true })));

    const R = LT.ROUND_UPSCALE_CHECK, R72 = LT.ROUND_UPSCALE_TEMPORAL_72, Sp = D.SPLITS_UPSCALE_CHECK;
    ok("!! ROUND_UPSCALE_CHECK: round 80, a test only, gamma 1.0 fixed (MOVER_GAMMA), round 72's U_TH, SPLITS_UPSCALE_CHECK (12 R at 83000, 12 C at 84000, reserved), its own results file",
        R.round === 80 && R.check === true && R.vectors === true && R.moving === true && !R.trainMoving && LT.MOVER_GAMMA === 1 && R.moverGamma === LT.MOVER_GAMMA && R.net === R72.net &&
        R.results === "render/denoise-results-upscale-check-r80.json" && R.splits === Sp && LT.temporalRound(80) === R && Sp.T1.seeds[0] === 83000 && Sp.T1.seeds[12] === 84000 && Sp.T1.seeds.length === 24 &&
        Sp.T1.seeds.every((x) => D.isDatasetSeed(x)) && LT.checkKey("R", 83000, { W: 256 }, 1) === LT.temporalKey("R", 83000, { W: 256 }) + "-moving-vectors-clip1");
    const t72 = JSON.parse(fs.readFileSync(path.join(ENG, R72.net), "utf8")), U = decodeNet(t72.runs.find((x) => x.seed === t72.candidate).net), Uc = decodeNet(t72.c2.net);
    const sp1 = { T1: { family: "R+C", families: ["R", "C"], seeds: FIX.map((x) => x[1]) } }, out = LT.runCheckTest({ splits: sp1, net, U, Uc2: Uc, W, sppIn: 2, sppRef: 4 });
    const ex = FIX.map(([f, sd]) => T.temporalExample(f, sd, net, { W, sppIn: 2, sppRef: 4, ref2: true, motion: M.sceneMotion(D.makeScene(f, sd)), vectors: true, moverGamma: 1 }));
    const gB = ex.map((x) => gradeDisplay(x.bt, x)), gM = ex.map((x) => gradeDisplay(x.mv.bt, x)), gC = ex.map((x) => gradeDisplay(x.mvc.bt, x)), gUC = ex.map((x) => gradeDisplay(T.temporalChain(U, { ...x, x: x.mvc.x }), x));
    const gC2 = ex.map((x) => gradeDisplay(T.temporalChain(Uc, { ...x, x: x.mvc.x }), x)), mean = (a) => a.reduce((q, v) => q + v, 0) / a.length;
    ok("!! *** runCheckTest: H1 is Bt_MVC against Bt, H2 Bt_MVC against Bt_MV, each arm gradeDisplay of its own image; C2 is round 72's on Bt_MVC ***",
        same(out.tables.bt, gB) && same(out.tables.btMV, gM) && same(out.tables.btMVC, gC) && same(out.tables.uMVC, gUC) && same(out.tables.c2, gC2) && same(out.secondary.c2, effects(gC, gC2)) &&
        same(out.verdict.hypotheses.H1.d, effects(gB, gC)) && same(out.verdict.hypotheses.H2.d, effects(gM, gC)) && out.determinism === true && out.gamma === 1,
        `Bt ${gB.map((v) => v.toExponential(3)).join(", ")}; Bt_MV ${gM.map((v) => v.toExponential(3)).join(", ")}; Bt_MVC ${gC.map((v) => v.toExponential(3)).join(", ")}`);
    ok("  ...its gains, history lengths and mover grades are what they say",
        out.secondary.gains.btMVCoverBt === 1 - mean(gC) / mean(gB) && out.secondary.gains.btMVCoverBtMV === 1 - mean(gC) / mean(gM) && out.secondary.gains.uMVCoverBtMVC === 1 - mean(gUC) / mean(gC) &&
        same(out.secondary.history.mvc, ex.map((x) => LT.meanHistory({ ...x, x: x.mvc.x }))) && same(out.secondary.mover.btMVC, ex.map((x) => LT.maskedDisplay(x.mvc.bt, x.ref, x.mover))));
    let refused = null; try { LT.runCheckTest({ splits: sp1, net, U }); } catch (err) { refused = err.message; }
    const cli = fs.readFileSync(path.join(ENG, "tools", "denoiseStudy.mjs"), "utf8");
    let code = 0, said = ""; try { said = execFileSync(process.execPath, [path.join(ENG, "tools", "denoiseStudy.mjs"), "--harvest-upscale-temporal-train", "--round", "80"], { cwd: ENG, encoding: "utf8" }); } catch (err) { code = err.status; said = String(err.stdout); }
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s182 = reg.slice(reg.indexOf("## 182."), reg.indexOf("## 183.") > 0 ? reg.indexOf("## 183.") : undefined);
    ok("  the commands and the registration: it refuses a call without C2; the test dispatches it with the round's gamma; training refuses round 80; section 182 states mean +- gamma sigma, gamma 1.0, the bit-for-bit claim and the seeds",
        /round 72's U_TH and its C2/.test(refused || "") && /RD\.check \? LT\.runCheckTest : RD\.vectors \? LT\.runVectorTest :/.test(cli) && /\(\{ U0, gamma: RD\.moverGamma, lights: !!RD\.lights, splits: RD\.splits,/.test(cli) &&
        code === 2 && /round 80 is a test only/.test(said) && /\*\*mean ± γσ\*\*/.test(s182) && /\*\*γ = 1\.0, fixed now and not tuned:\*\*/.test(s182) && /Off the movers Bt_MVC is Bt \(and Bt_MV\) bit for bit/.test(s182) &&
        /83000-83011/.test(s182) && /84000-84011/.test(s182) && s182.includes(R.results));
}

console.log("\n10. SECTION 183: ROUND 80's VERDICT, RE-DERIVED FROM ITS COMMITTED FILE");
{
    const R = LT.ROUND_UPSCALE_CHECK, r = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), H = r.verdict.hypotheses, T = r.tables, sec = r.secondary, M = sec.mover;
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, g = (u, b) => 1 - mean(u) / mean(b), near = (a, b, e = 5e-5) => Math.abs(a - b) < e, fewer = (u, b) => u.filter((v, i) => v < b[i]).length;
    ok("!! the run is round 80's: its commit 1e40a6bd, gamma 1.0, round 72's candidate (seed 1, 670c28bd), the shipped denoiser, 24 moving sequences rendered and none cached",
        r.round === 80 && r.commit === "1e40a6bd" && r.gamma === 1 && r.trained.file === R.net && r.trained.candidate === 1 && r.trained.commit === "670c28bd" &&
        r.shipped.file === "render/denoise-net-r11.json" && T.bt.length === 24 && r.cache.misses === 24 && r.cache.hits === 0 && r.determinism === true);
    ok("!! *** H80a NOT SUPPORTED: Bt_MVC is 0.79 % below Bt -- short of the 1 % rule -- 16 of 24, p 0.46; its d re-derived from the file's own tables ***",
        H.H1.status === "not supported" && H.H1.k === 16 && near(H.H1.p, 0.4599, 1e-4) && same(H.H1.d, effects(T.bt, T.btMVC)) && near(g(T.btMVC, T.bt), 0.0079) && g(T.btMVC, T.bt) < R.minGain &&
        r.verdict.run === "reported" && r.verdict.controls.C1 && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok && near(r.verdict.controls.C2.meanD, -3.3230, 1e-4) && H.H1.c3.resolvable,
        `p ${H.H1.p.toFixed(3)}, ${H.H1.k} of 24, ${(100 * g(T.btMVC, T.bt)).toFixed(2)} %`);
    ok("!! *** H80b SUPPORTED: Bt_MVC is 3.98 % below Bt_MV, 16 of 24, p 0.011 under Holm's 0.025 ***",
        H.H2.status === "supported" && H.H2.k === 16 && near(H.H2.p, 0.01071, 1e-5) && H.H2.p < H.H2.threshold && same(H.H2.d, effects(T.btMV, T.btMVC)) && near(g(T.btMVC, T.btMV), 0.0398));
    ok("!! the means: Bt 2.1209e-3, Bt_MV 2.1914e-3, Bt_MVC 2.1041e-3 -- the vectors alone 3.32 % ABOVE Bt here (12 of 24), where round 79's set had them 4.12 % below",
        near(mean(T.bt), 2.1209e-3, 5e-8) && near(mean(T.btMV), 2.1914e-3, 5e-8) && near(mean(T.btMVC), 2.1041e-3, 5e-8) && near(g(T.btMV, T.bt), -0.0332) && fewer(T.btMV, T.bt) === 12 &&
        sec.gains.btMVoverBt === g(T.btMV, T.bt) && sec.gains.btMVCoverBt === g(T.btMVC, T.bt));
    ok("!! P4 MISSED: on the mover pixels (28 % of the frame) the vectors add 6.89 %, the clip takes 7.27 % back off them, and Bt_MVC lands 0.88 % below Bt (16 of 24), against section 182's predicted 8-15 %",
        near(g(M.btMV, M.bt), -0.0689) && near(g(M.btMVC, M.btMV), 0.0727) && near(g(M.btMVC, M.bt), 0.0088) && fewer(M.btMVC, M.bt) === 16 && fewer(M.btMV, M.bt) === 12 && near(mean(M.share), 0.2824, 1e-4));
    ok("  P5's first half MISSED: Bt_MVC's history is EQUAL to Bt_MV's on all 24 scenes (5.12; the clip never resets n), and above Bt's (4.39) on all 24",
        sec.history.mvc.every((v, i) => v === sec.history.mv[i] && v > sec.history.bt[i]) && near(mean(sec.history.mvc), 5.117, 1e-3) && near(mean(sec.history.bt), 4.392, 1e-3));
    ok("  the chain, descriptively: U_TH on Bt_MVC 5.09 % below Bt_MVC, 5.84 % below Bt, 2.64 % below U_TH on Bt (16 of 24); U_TH on Bt_MV 0.50 % ABOVE U_TH on Bt here (14 of 24)",
        near(g(T.uMVC, T.btMVC), 0.0509) && near(g(T.uMVC, T.bt), 0.0584) && near(g(T.uMVC, T.u), 0.0264) && fewer(T.uMVC, T.u) === 16 && near(g(T.uMV, T.u), -0.0050) && fewer(T.uMV, T.u) === 14 && near(g(T.u, T.bt), 0.0329));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s183 = reg.slice(reg.indexOf("## 183."));
    ok("  section 183 says each of these, that the chain stays, that estimated vectors are not opened, and that this file was committed unread",
        /\*\*P4:\*\* on the mover pixels Bt_MVC is 8-15 % below Bt/.test(reg.slice(reg.indexOf("## 182."), reg.indexOf("## 183."))) && /P4 MISSED:\*\* on the mover pixels Bt_MVC is 0\.88 % below Bt, against a predicted 8-15 %/.test(s183) &&
        reg.includes("## 183.") && /H80a NOT SUPPORTED/.test(s183) && /\*\*The chain stays as section 175 left it\.\*\*/.test(s183) && /Estimated motion vectors .* are not opened/.test(s183) &&
        /committed unread/.test(s183) && s183.includes("| Bt_MVC (vectors + clip) | 2.1041e-3 |"));
}

console.log("\n11. ROUND 81 (section 184): THE SPEED SWEEP");
{
    const S = D.makeScene("C", 990951), mo = M.sceneMotion(S), s2 = M.scaleMotion(mo, 2), s0 = M.scaleMotion(mo, 0);
    let bad = 0; for (const k of [-1, NaN, Infinity]) { try { M.scaleMotion(mo, k); } catch (e) { if (/a finite k >= 0/.test(e.message)) bad++; } }
    ok("  SPEED_LEVELS 0, 0.5, 1, 2, frozen; scaleMotion keeps each mover and its direction and multiplies its speed by k, refusing a k that is negative or not finite",
        M.SPEED_LEVELS.join() === "0,0.5,1,2" && Object.isFrozen(M.SPEED_LEVELS) && s2.length === mo.length && s2.every((m, i) => m.index === mo[i].index && m.v.every((x, c) => x === 2 * mo[i].v[c])) &&
        s0.every((m) => m.v.every((x) => x === 0)) && Object.isFrozen(s2) && bad === 3);
    const so = { W: 32, sppIn: 2, sppRef: 4 }, still = T.temporalExample("C", 990951, net, so), z = T.temporalExample("C", 990951, net, { ...so, motion: s0, refs: { ref: still.ref } });
    ok("!! the sweep's k = 0 level is the still sequence bit for bit (Bt and U_TH's input), so the levels differ by the motion alone", same(z.bt, still.bt) && same(z.x, still.x) && same(z.b1, still.b1));
    const R = LT.ROUND_UPSCALE_SPEED, Sp = D.SPLITS_UPSCALE_SPEED, o = { W: 256, ref2: true };
    ok("!! ROUND_UPSCALE_SPEED: round 81, a test only, of round 72's U_TH over SPEED_LEVELS, on SPLITS_UPSCALE_SPEED (12 R at 85000, 12 C at 86000, reserved), its own results file",
        R.round === 81 && R.moving && !R.trainMoving && R.speeds === M.SPEED_LEVELS && R.net === LT.ROUND_UPSCALE_TEMPORAL_72.net && R.results === "render/denoise-results-upscale-speed-r81.json" && R.splits === Sp &&
        LT.temporalRound(81) === R && Sp.T1.seeds[0] === 85000 && Sp.T1.seeds[12] === 86000 && Sp.T1.seeds.length === 24 && Sp.T1.seeds.every((x) => D.isDatasetSeed(x)) &&
        LT.speedKey("R", 85000, o, 0) === LT.temporalKey("R", 85000, o) && LT.speedKey("R", 85000, o, 2) === LT.temporalKey("R", 85000, o) + "-moving-speed2");
    ok("  crossover: linear between the two levels that bracket zero (0.02 at 0.5 and -0.01 at 1 cross at 0.833...), a level that is zero itself, and null when the curve never crosses",
        Math.abs(LT.crossover([0, 0.5, 1, 2], [0.05, 0.02, -0.01, -0.04]) - (0.5 + 0.5 * 0.02 / 0.03)) < 1e-12 && LT.crossover([0, 1, 2], [0.1, 0, -0.1]) === 1 && LT.crossover([0, 1, 2], [0.1, 0.05, 0.01]) === null);
    const t72 = JSON.parse(fs.readFileSync(path.join(ENG, LT.ROUND_UPSCALE_TEMPORAL_72.net), "utf8")), U = decodeNet(t72.runs.find((x) => x.seed === t72.candidate).net), Uc = decodeNet(t72.c2.net);
    const sp1 = { T1: { family: "R+C", families: ["R", "C"], seeds: FIX.map((x) => x[1]) } }, out = LT.runSpeedTest({ splits: sp1, net, U, Uc2: Uc, W: 32, sppIn: 2, sppRef: 4 });
    const ex = FIX.map(([f, sd]) => { const st0 = T.temporalExample(f, sd, net, { W: 32, sppIn: 2, sppRef: 4, ref2: true }), m0 = M.sceneMotion(D.makeScene(f, sd));
        return { st0, lv: M.SPEED_LEVELS.map((k) => (k === 0 ? st0 : T.temporalExample(f, sd, net, { W: 32, sppIn: 2, sppRef: 4, ref2: true, motion: M.scaleMotion(m0, k), refs: { ref: st0.ref, ref2: st0.ref2 } }))) }; });
    const gBt = M.SPEED_LEVELS.map((_, j) => ex.map((x) => gradeDisplay(x.lv[j].bt, x.lv[j]))), gB1 = ex.map((x) => gradeDisplay(x.st0.b1, x.st0)), gU = M.SPEED_LEVELS.map((_, j) => ex.map((x) => gradeDisplay(T.temporalChain(U, x.lv[j]), x.lv[j])));
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, gain = (u, b) => 1 - mean(u) / mean(b);
    ok("!! *** runSpeedTest: at every level Bt and U_TH are graded on that level's own history, B1 once; H81a is B1 against Bt at k = 2, H81b Bt at k = 0 against B1 ***",
        M.SPEED_LEVELS.every((_, j) => same(out.tables.bt[j], gBt[j]) && same(out.tables.u[j], gU[j])) && same(out.tables.b1, gB1) &&
        same(out.verdict.hypotheses.H1.d, effects(gBt[3], gB1)) && same(out.verdict.hypotheses.H2.d, effects(gB1, gBt[0])) && out.determinism === true && out.levels.join() === "0,0.5,1,2",
        `Bt over B1 by level: ${gBt.map((b) => (100 * gain(b, gB1)).toFixed(1)).join(", ")} %`);
    ok("  ...its gains over B1 at each level, their crossovers, the history lengths and C2 (round 72's on the k = 1 history) are what they say",
        same(out.secondary.btOverB1, gBt.map((b) => gain(b, gB1))) && same(out.secondary.uOverB1, gU.map((u) => gain(u, gB1))) && out.secondary.crossBt === LT.crossover(M.SPEED_LEVELS, out.secondary.btOverB1) &&
        out.secondary.crossU === LT.crossover(M.SPEED_LEVELS, out.secondary.uOverB1) && same(out.secondary.history, M.SPEED_LEVELS.map((_, j) => mean(ex.map((x) => LT.meanHistory(x.lv[j]))))) &&
        same(out.tables.c2, ex.map((x) => gradeDisplay(T.temporalChain(Uc, x.lv[2]), x.lv[2]))));
    let r1 = null, r2 = null; try { LT.runSpeedTest({ splits: sp1, net, U }); } catch (e) { r1 = e.message; } try { LT.runSpeedTest({ splits: sp1, net, U, Uc2: Uc, levels: [0.5, 1] }); } catch (e) { r2 = e.message; }
    const cli = fs.readFileSync(path.join(ENG, "tools", "denoiseStudy.mjs"), "utf8"), reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8");
    const s184 = reg.slice(reg.indexOf("## 184."), reg.indexOf("## 185.") > 0 ? reg.indexOf("## 185.") : undefined);
    let code = 0, said = ""; try { said = execFileSync(process.execPath, [path.join(ENG, "tools", "denoiseStudy.mjs"), "--harvest-upscale-temporal-train", "--round", "81"], { cwd: ENG, encoding: "utf8" }); } catch (err) { code = err.status; said = String(err.stdout); }
    ok("  it refuses a call without C2 and a sweep without k = 0; the test dispatches it, training refuses round 81; section 184 states the levels, H81a/H81b and the seeds",
        /round 72's U_TH and its C2/.test(r1 || "") && /starts still \(k = 0\)/.test(r2 || "") && /RD\.speeds \? LT\.runSpeedTest : RD\.check \? LT\.runCheckTest :/.test(cli) && code === 2 && /round 81 is a test only/.test(said) &&
        /SPEED_LEVELS = 0, 0\.5, 1, 2/.test(s184) && /\*\*H81a:\*\* at k = 2, B1 beats Bt/.test(s184) && /\*\*H81b:\*\* at k = 0, Bt beats B1/.test(s184) && /85000-85011/.test(s184) && /86000-86011/.test(s184) && s184.includes(R.results));
}

console.log("\n12. ROUND 82 (section 186): SAMPLES WHERE THE HISTORY IS SHORT");
{
    const A = await imp("render/adaptiveSampling.mjs"), Tm = await imp("render/denoiseTemporal.mjs"), TU = await imp("render/denoiseTemporalUpscale.mjs"), { render } = await imp("physics/render/pathTracer.mjs");
    const seeds = new Set(); for (let f = 0; f < FRAMES; f++) for (let j = 0; j < 12; j++) seeds.add(A.samplingSeed(990950, f, j));
    const tus = TU.temporalUpscaleSeeds(990950), others = new Set([...tus.half, ...tus.full1]);
    ok("  SAMPLING is section 186's 4 a pixel, 1-12, weight 2, frozen; each frame's twelve pass seeds are its own, distinct, and none a seed the temporal examples use",
        A.SAMPLING.budget === 4 && A.SAMPLING.maxSpp === 12 && A.SAMPLING.weight === 2 && Object.isFrozen(A.SAMPLING) && seeds.size === 96 && [...seeds].every((x) => !others.has(x)) &&
        A.samplingSeed(990951, 0, 0) - A.samplingSeed(990950, 7, 11) > 0);
    const sum = (m) => m.reduce((q, v) => q + v, 0), a1 = A.allocate([1, 1, 3, 3, 1, 1.5]), a2 = A.allocate(Array(10).fill(1)), a3 = A.allocate([100, 1, 1, 1, 1, 1, 1, 1]);
    let bad = null; try { A.allocate([1, 1], { budget: 13 }); } catch (e) { bad = e.message; }
    ok("!! allocate: the budget shared in proportion to the weights in integers, summing exactly; equal weights give the budget everywhere; a pixel is capped at 12 and the others take the rest; an impossible budget refused",
        sum(a1) === 24 && Array.from(a1).join() === "2,2,7,7,2,4" && Array.from(a2).every((v) => v === 4) && a3[0] === 12 && sum(a3) === 32 && Array.from(a3).every((v) => v >= 1 && v <= 12) && /13 a pixel is outside 1-12/.test(bad || ""));
    const S = D.makeScene("C", 990951), mo = M.sceneMotion(S), eyes = cameraPath(S).eyes, W = 32, w = 16;
    const h = eyes.map((eye, f) => firstHits({ ...S, scene: M.sceneAt(S, mo, f) }, eye, W, W)), sh = A.rejectedShare(h[2], h[3], W), { valid } = Tm.reproject(h[2], h[3], W, W);
    ok("  rejectedShare: each half-size pixel's fraction of its 2 x 2 full-size pixels with no valid history, from reproject's own mask",
        sh.length === w * w && Array.from(sh).every((v, p) => { const x = p % w, y = (p / w) | 0; return v === [[0, 0], [1, 0], [0, 1], [1, 1]].filter(([dx, dy]) => !valid[(2 * y + dy) * W + 2 * x + dx]).length / 4; }) && sh.some((v) => v > 0));
    const sf = A.samplingFrames(S, net, { W, motion: mo }), k = 3, S3 = { ...S, scene: M.sceneAt(S, mo, k), eye: eyes[k] };
    const passes = Array.from({ length: 12 }, (_, j) => render(S3.scene, { w, h: w, spp: 1, seed: A.samplingSeed(990951, k, j), rgb: true, eye: eyes[k], look: S.look, up: S.up, fovDeg: S.fovDeg, sky: S.sky, pixelOffset: TU.JITTER[k] }));
    const m3 = A.allocate(Array.from(sh, (v) => 1 + 2 * v)), mean = (cnt) => { const o = new Float64Array(w * w * 3); for (let p = 0; p < w * w; p++) { const c0 = cnt(p); for (let j = 0; j < c0; j++) for (let c = 0; c < 3; c++) o[p * 3 + c] += passes[j][p * 3 + c]; for (let c = 0; c < 3; c++) o[p * 3 + c] /= c0; } return o; };
    ok("!! *** samplingFrames: frame 3's twelve one-sample passes rebuilt by hand -- the uniform arm the mean of the first 4 at every pixel, the adaptive arm each pixel's first m, m allocate(1 + 2 x share), both arms exact on the budget ***",
        same(sf.uniform[k].input, mean(() => 4)) && same(sf.adaptive[k].input, mean((p) => m3[p])) && same(sf.spp[k], m3) && same(sf.share[k], sh) &&
        sf.spp.every((m) => sum(m) === 4 * w * w) && Array.from(sf.spp[0]).every((v) => v === 4) && same(sf.adaptive[0].input, sf.uniform[0].input) && same(sf.adaptive[0].y, sf.uniform[0].y));
    const eu = T.temporalExample("C", 990951, net, { W, sppIn: 4, sppRef: 4, motion: mo, frames: sf.uniform }), ea = T.temporalExample("C", 990951, net, { W, sppIn: 4, sppRef: 4, motion: mo, frames: sf.adaptive, refs: { ref: eu.ref } });
    let short = null; try { T.temporalExample("C", 990951, net, { W, sppIn: 4, sppRef: 4, motion: mo, frames: sf.uniform.slice(1) }); } catch (e) { short = e.message; }
    const rm = A.rejectedMask(sf.hits), v7 = Tm.reproject(sf.hits[6], sf.hits[7], W, W).valid;
    ok("  temporalExample takes the arms as its frames (the measured frame's EASU is the given last frame's), refusing fewer than eight; rejectedMask is the measured frame's surfaces with no valid history",
        same(eu.b1, T.temporalExample("C", 990951, net, { W, sppIn: 4, sppRef: 4, motion: mo, frames: sf.uniform, refs: { ref: eu.ref } }).b1) && !same(ea.b1, eu.b1) && /an example is 8 frames -- got 7/.test(short || "") &&
        Array.from(rm).every((v, p) => v === (sf.hits[7].obj[p] >= 0 && !v7[p] ? 1 : 0)) && rm.some((v) => v));
    const R = LT.ROUND_UPSCALE_SAMPLING, Sp = D.SPLITS_UPSCALE_SAMPLING;
    ok("!! ROUND_UPSCALE_SAMPLING: round 82, a test only on moving scenes, SAMPLING's rule, round 72's U_TH, SPLITS_UPSCALE_SAMPLING (12 R at 87000, 12 C at 88000, reserved), its own results file",
        R.round === 82 && R.moving && !R.trainMoving && R.sampling === A.SAMPLING && R.net === LT.ROUND_UPSCALE_TEMPORAL_72.net && R.results === "render/denoise-results-upscale-sampling-r82.json" && R.splits === Sp &&
        LT.temporalRound(82) === R && Sp.T1.seeds[0] === 87000 && Sp.T1.seeds[12] === 88000 && Sp.T1.seeds.every((x) => D.isDatasetSeed(x)) && LT.samplingKey("R", 87000, { W: 256 }, "pair") === LT.temporalKey("R", 87000, { W: 256 }) + "-moving-sampling-pair");
    const t72 = JSON.parse(fs.readFileSync(path.join(ENG, LT.ROUND_UPSCALE_TEMPORAL_72.net), "utf8")), U = decodeNet(t72.runs.find((x) => x.seed === t72.candidate).net), Uc = decodeNet(t72.c2.net);
    const sp1 = { T1: { family: "C", seeds: [990951] } }, out = LT.runSamplingTest({ splits: sp1, net, U, Uc2: Uc, W, sppIn: 4, sppRef: 4 });
    const e2u = T.temporalExample("C", 990951, net, { W, sppIn: 4, sppRef: 4, ref2: true, motion: mo, frames: sf.uniform }), e2a = T.temporalExample("C", 990951, net, { W, sppIn: 4, sppRef: 4, ref2: true, motion: mo, frames: sf.adaptive, refs: { ref: e2u.ref, ref2: e2u.ref2 } });
    const gBU = gradeDisplay(e2u.bt, e2u), gBA = gradeDisplay(e2a.bt, e2a), gUU = gradeDisplay(T.temporalChain(U, e2u), e2u), gUA = gradeDisplay(T.temporalChain(U, e2a), e2a);
    ok("!! *** runSamplingTest: H82a is the adaptive Bt against the uniform Bt, H82b U_TH on each, each graded against the shared reference; C2 on the adaptive history ***",
        out.tables.btU[0] === gBU && out.tables.btA[0] === gBA && out.tables.uU[0] === gUU && out.tables.uA[0] === gUA && same(out.verdict.hypotheses.H1.d, effects([gBU], [gBA])) &&
        same(out.verdict.hypotheses.H2.d, effects([gUU], [gUA])) && out.tables.c2[0] === gradeDisplay(T.temporalChain(Uc, e2a), e2a) && out.determinism === true && out.sampling === A.SAMPLING,
        `Bt ${gBU.toExponential(3)} uniform, ${gBA.toExponential(3)} adaptive`);
    let k7 = 0, s7 = 0; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (rm[(2 * y) * W + 2 * x]) { s7 += sf.spp[7][y * w + x]; k7++; }
    ok("  ...its rejected-pixel grades and the samples the adaptive arm spent there are what they say, and those pixels got more than the uniform 4",
        out.secondary.rejected.btA[0] === LT.maskedDisplay(e2a.bt, e2a.ref, rm) && out.secondary.rejected.sppA[0] === s7 / k7 && s7 / k7 > 4 && out.secondary.gains.bt === 1 - gBA / gBU);
    let r1 = null; try { LT.runSamplingTest({ splits: sp1, net, U }); } catch (e) { r1 = e.message; }
    const cli = fs.readFileSync(path.join(ENG, "tools", "denoiseStudy.mjs"), "utf8"), reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8");
    const s186 = reg.slice(reg.indexOf("## 186."), reg.indexOf("## 187.") > 0 ? reg.indexOf("## 187.") : undefined);
    let code = 0, said = ""; try { said = execFileSync(process.execPath, [path.join(ENG, "tools", "denoiseStudy.mjs"), "--harvest-upscale-temporal-train", "--round", "82"], { cwd: ENG, encoding: "utf8" }); } catch (err) { code = err.status; said = String(err.stdout); }
    ok("  it refuses a call without C2; the test dispatches it, training refuses round 82; section 186 states the rule (1 + 2s, 4 a pixel, 1-12), the paired passes and the seeds",
        /round 72's U_TH and its C2/.test(r1 || "") && /[(:] RD\.sampling \? LT\.runSamplingTest : RD\.speeds \? LT\.runSpeedTest :/.test(cli) && code === 2 && /round 82 is a test only/.test(said) &&
        /\*\*The weight:\*\* 1 \+ 2s/.test(s186) && /\*\*4 samples a half-size pixel\*\*/.test(s186) && /each pixel 1 to 12/.test(s186) && /12 one-sample passes/.test(s186) && /87000-87011/.test(s186) && /88000-88011/.test(s186) && s186.includes(R.results));
}

console.log("\n13. ROUND 83 (section 188): MOVING LIGHTS");
{
    const S = D.makeScene("R", 990950), lm = M.lightMotion(S), sm = M.sceneMotion(S), lights = S.scene.map((x, i) => (i > 0 && x.emit ? i : -1)).filter((i) => i >= 0);
    const rr = (await imp("physics/render/furnace.mjs")).rng((((990950 >>> 0) * 3266489917) + 78) >>> 0), a0 = 2 * Math.PI * rr(), sp0 = 0.01 + 0.07 * rr();
    ok("!! lightMotion: exactly the scene's lights move, each once, in its own horizontal plane at a MOVE_SPEED speed, from its own stream (LIGHT_SALT 78, the first light's direction and speed its first two draws), none of sceneMotion's movers",
        M.LIGHT_SALT === 78 && lm.map((m) => m.index).join() === lights.join() && lights.length > 0 && lm.every((m) => m.v[1] === 0 && Math.hypot(m.v[0], m.v[2]) >= 0.01 && Math.hypot(m.v[0], m.v[2]) <= 0.08) &&
        lm[0].v[0] === sp0 * Math.cos(a0) && lm[0].v[2] === sp0 * Math.sin(a0) && lm.every((m) => !sm.some((q) => q.index === m.index)) && Object.isFrozen(lm) && JSON.stringify(M.lightMotion(D.makeScene("R", 990950))) === JSON.stringify(lm));
    const so = { W: 32, sppIn: 2, sppRef: 4, ref2: true }, st = T.temporalExample("R", 990950, net, so), ml = T.temporalExample("R", 990950, net, { ...so, motion: lm, refs: { ref: st.ref, ref2: st.ref2 } });
    const f3 = M.sceneAt(S, lm, 3);
    ok("!! the moving-light sequence: the lights at centre + v (f - 7), every other sphere the scene's own; the measured frame, B1 and the light sources are the still twin's, and Bt is not",
        lm.every((m) => f3[m.index].centre[0] === S.scene[m.index].centre[0] - 4 * m.v[0] && f3[m.index].centre[1] === S.scene[m.index].centre[1]) && S.scene.every((x, i) => lights.includes(i) || f3[i] === x) &&
        same(ml.b1, st.b1) && same(ml.cov, st.cov) && same(ml.E, st.E) && ml.ref === st.ref && !same(ml.bt, st.bt));
    const R = LT.ROUND_UPSCALE_LIGHTS, Sp = D.SPLITS_UPSCALE_LIGHTS;
    ok("!! ROUND_UPSCALE_LIGHTS: round 83, round 77's moving test with `lights`, round 72's U_TH, SPLITS_UPSCALE_LIGHTS (12 R at 89000, 12 C at 90000, reserved), its own results file",
        R.round === 83 && R.lights === true && R.moving === true && !R.vectors && !R.check && !R.speeds && !R.sampling && R.net === LT.ROUND_UPSCALE_TEMPORAL_72.net && R.results === "render/denoise-results-upscale-lights-r83.json" &&
        R.splits === Sp && LT.temporalRound(83) === R && Sp.T1.seeds[0] === 89000 && Sp.T1.seeds[12] === 90000 && Sp.T1.seeds.length === 24 && Sp.T1.seeds.every((x) => D.isDatasetSeed(x)));
    const t72 = JSON.parse(fs.readFileSync(path.join(ENG, LT.ROUND_UPSCALE_TEMPORAL_72.net), "utf8")), U = decodeNet(t72.runs.find((x) => x.seed === t72.candidate).net), Uc = decodeNet(t72.c2.net);
    const sp1 = { T1: { family: "R+C", families: ["R", "C"], seeds: FIX.map((x) => x[1]) } }, out = LT.runMovingTest({ splits: sp1, net, U, Uc2: Uc, lights: true, round: 83, W: 32, sppIn: 2, sppRef: 4 });
    const ex = FIX.map(([f, sd]) => { const s0 = T.temporalExample(f, sd, net, so); return { s0, m: T.temporalExample(f, sd, net, { ...so, motion: M.lightMotion(D.makeScene(f, sd)), refs: { ref: s0.ref, ref2: s0.ref2 } }) }; });
    const gB = ex.map(({ m }) => gradeDisplay(m.bt, m)), gU = ex.map(({ m }) => gradeDisplay(T.temporalChain(U, m), m)), gB1 = ex.map(({ s0 }) => gradeDisplay(s0.b1, s0)), gBs = ex.map(({ s0 }) => gradeDisplay(s0.bt, s0));
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length;
    ok("!! *** with `lights` the moving test moves the lights: H83a U_TH against Bt, H83b Bt against B1, each graded on the moving-light sequence; the still twins beside them ***",
        same(out.tables.bt, gB) && same(out.tables.U, gU) && same(out.tables.b1, gB1) && same(out.still.bt, gBs) && same(out.verdict.hypotheses.H1.d, effects(gB, gU)) && same(out.verdict.hypotheses.H2.d, effects(gB1, gB)) &&
        out.secondary.lights === true && out.secondary.btOverB1.moving === 1 - mean(gB) / mean(gB1) && out.secondary.btOverB1.still === 1 - mean(gBs) / mean(gB1),
        `Bt ${gB.map((v) => v.toExponential(3)).join(", ")} with the lights moving, ${gBs.map((v) => v.toExponential(3)).join(", ")} still`);
    const study = fs.readFileSync(path.join(ENG, "render", "learnedUpscaleTemporalStudy.mjs"), "utf8"), cli = fs.readFileSync(path.join(ENG, "tools", "denoiseStudy.mjs"), "utf8");
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i188 = reg.indexOf("## 188."), s188 = reg.slice(i188, reg.indexOf("\n## ", i188 + 1) > 0 ? reg.indexOf("\n## ", i188 + 1) : undefined);
    ok("  a moving-light sequence has its own cache entry, the test command passes the round's `lights`, and section 188 states the motion, H83a/H83b and the seeds",
        /movingKey\(fam, sd, o\) \+ \(lights \? "-lights" : ""\)/.test(study) && /\(\{ U0, gamma: RD\.moverGamma, lights: !!RD\.lights, splits: RD\.splits,/.test(cli) &&
        /Every light, and nothing else, moves/.test(s188) && /\*\*H83a:\*\* with moving lights, U_TH's chain beats Bt's/.test(s188) && /\*\*H83b:\*\* with moving lights, Bt beats B1/.test(s188) && /89000-89011/.test(s188) && /90000-90011/.test(s188) && s188.includes(R.results));
}

{
    const TR = D.makeScene("R", 990000), tm = M.relightTiming(TR), lamps = TR.scene.map((s, i) => (s.emit ? i : -1)).filter((i) => i >= 0);
    ok("  relightTiming (round 103, section 228): the spheres one frame before the measured one -- the objects moved and the lights still, then both -- and their velocities", tm.objects.then.every((s, i) => (i === 0 || lamps.includes(i) ? s === TR.scene[i] && !tm.objects.vel[i] : s !== TR.scene[i] && Math.abs(TR.scene[i].centre[0] - s.centre[0] - tm.objects.vel[i][0]) < 1e-12)) && lamps.length === 2 && lamps.every((i) => tm.all.then[i] !== TR.scene[i] && !!tm.all.vel[i]) && tm.all.then.every((s, i) => lamps.includes(i) || JSON.stringify(s) === JSON.stringify(tm.objects.then[i])));
}

console.log("\n14. SECTION 185: ROUND 81's VERDICT, RE-DERIVED FROM ITS COMMITTED FILE");
{
    const R = LT.ROUND_UPSCALE_SPEED, r = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), H = r.verdict.hypotheses, T = r.tables, sec = r.secondary;
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, g = (u, b) => 1 - mean(u) / mean(b), near = (a, b, e = 5e-5) => Math.abs(a - b) < e, fewer = (u, b) => u.filter((v, i) => v < b[i]).length;
    ok("!! the run is round 81's: commit 203c1403 (which holds its code), the four levels, round 72's candidate (seed 1, 670c28bd), 96 sequences rendered and none cached",
        r.round === 81 && r.commit === "203c1403" && r.levels.join() === "0,0.5,1,2" && r.trained.file === R.net && r.trained.candidate === 1 && r.trained.commit === "670c28bd" &&
        r.cache.misses === 96 && r.cache.hits === 0 && r.determinism === true && T.b1.length === 24 && T.bt.every((x) => x.length === 24));
    ok("!! *** H81a SUPPORTED: at k = 2 B1 is 2.93 % below Bt, better on 17 of 24, sign-flip p 0.023 under Holm's 0.05; H81b SUPPORTED: still, Bt 14.85 % below B1, 21 of 24, p 0.000095 ***",
        H.H1.status === "supported" && H.H1.k === 17 && near(H.H1.p, 0.02252, 1e-5) && same(H.H1.d, effects(T.bt[3], T.b1)) && near(g(T.b1, T.bt[3]), 0.0293) &&
        H.H2.status === "supported" && H.H2.k === 21 && near(H.H2.p, 0.0000952, 1e-7) && same(H.H2.d, effects(T.b1, T.bt[0])) && near(g(T.bt[0], T.b1), 0.1485) &&
        r.verdict.run === "reported" && r.verdict.controls.C1 && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok && near(r.verdict.controls.C2.meanD, -3.2723, 1e-4));
    const btG = [0.1485, 0.0504, 0.0169, -0.0302], uG = [0.2350, 0.1400, 0.1014, 0.0530], hist = [5.192, 5.053, 4.578, 3.989];
    ok("!! the curve: Bt over B1 14.85, 5.04, 1.69, -3.02 %; U_TH over B1 23.50, 14.00, 10.14, 5.30 %; Bt's history 5.19, 5.05, 4.58, 3.99 -- each falling at every step (P6)",
        T.bt.every((b, j) => near(g(b, T.b1), btG[j]) && near(sec.btOverB1[j], g(b, T.b1), 1e-15)) && T.u.every((u, j) => near(g(u, T.b1), uG[j])) && sec.history.every((h, j) => near(h, hist[j], 1e-3)) &&
        [1, 2, 3].every((j) => sec.btOverB1[j] < sec.btOverB1[j - 1] && sec.uOverB1[j] < sec.uOverB1[j - 1] && sec.history[j] < sec.history[j - 1]) && near(mean(T.b1), 2.3452e-3, 5e-8));
    ok("!! *** Bt's gain crosses zero at k = 1.36 (P4 held); U_TH's never does -- P5 MISSED: still 5.30 % below B1 at k = 2 (13 of 24), and below Bt at every level ***",
        near(sec.crossBt, 1.3594, 1e-4) && sec.crossBt === LT.crossover(r.levels, sec.btOverB1) && sec.crossU === null && fewer(T.u[3], T.b1) === 13 && T.u.every((u, j) => fewer(u, T.bt[j]) >= 20));
    ok("  by family: C crosses between k = 1 and 2 (0.79 % then -3.78 %), R barely (0.16 % still at k = 2)",
        near(sec.byFamily.C.btOverB1[2], 0.0079) && near(sec.byFamily.C.btOverB1[3], -0.0378) && near(sec.byFamily.R.btOverB1[3], 0.0016));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i185 = reg.indexOf("## 185."), s185 = reg.slice(i185, reg.indexOf("\n## ", i185 + 1) > 0 ? reg.indexOf("\n## ", i185 + 1) : undefined);   // sections land in the order they are written: 185 follows 188
    ok("  section 185 says each of these, that the chain does not change, and that the file was committed unread",
        reg.indexOf("## 185.") > 0 && /H81a SUPPORTED/.test(s185) && /H81b SUPPORTED/.test(s185) && /\*\*k = 1\.36\*\*/.test(s185) && /\*\*P5 MISSED:\*\*/.test(s185) && /Nothing changes in the chain\./.test(s185) && /committed unread/.test(s185));
}

console.log("\n15. SECTION 187: ROUND 82's VERDICT, RE-DERIVED FROM ITS COMMITTED FILE");
{
    const R = LT.ROUND_UPSCALE_SAMPLING, r = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), H = r.verdict.hypotheses, T = r.tables, sec = r.secondary;
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, g = (u, b) => 1 - mean(u) / mean(b), near = (a, b, e = 5e-5) => Math.abs(a - b) < e, fewer = (u, b) => u.filter((v, i) => v < b[i]).length;
    ok("!! the run is round 82's: commit 203c1403, section 186's rule (4, 12, weight 2), round 72's candidate (seed 1, 670c28bd), 24 sequences rendered and none cached",
        r.round === 82 && r.commit === "203c1403" && r.sampling.budget === 4 && r.sampling.maxSpp === 12 && r.sampling.weight === 2 && r.trained.file === R.net && r.trained.candidate === 1 &&
        r.trained.commit === "670c28bd" && r.cache.misses === 24 && r.cache.hits === 0 && r.determinism === true && T.btA.length === 24);
    ok("!! *** NOT REPORTED: C1 failed on H1 -- the adaptive Bt beat the noisy input on 20 and the filter on 21 of 24, the control needs 22 -- so neither H82a nor H82b is graded ***",
        r.verdict.run === "not reported" && r.verdict.controls.C1 === false && H.H1.status === "not reported" && H.H2.status === "not reported" && H.H1.c1.netWins === 20 && H.H1.c1.filterWins === 21 && H.H1.c1.ok === false &&
        /needs 22/.test(r.verdict.reasons.join(" ")) && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok && H.H1.c3.resolvable && same(H.H1.d, effects(T.btU, T.btA)) && same(H.H2.d, effects(T.uU, T.uA)));
    ok("!! *** the description: the adaptive Bt 9.28 % WORSE than the uniform (better on 4 of 24), U_TH on it 11.26 % worse (4), B1 18.00 % worse (2) ***",
        near(mean(T.btU), 2.1576e-3, 5e-8) && near(mean(T.btA), 2.3577e-3, 5e-8) && near(g(T.btA, T.btU), -0.0928) && fewer(T.btA, T.btU) === 4 && near(g(T.uA, T.uU), -0.1126) && fewer(T.uA, T.uU) === 4 &&
        near(g(T.b1A, T.b1U), -0.1800) && fewer(T.b1A, T.b1U) === 2 && near(sec.gains.bt, g(T.btA, T.btU), 1e-15));
    const rj = sec.rejected, sh = mean(rj.share), sp = mean(rj.sppA);
    ok("!! P4 HELD: on the rejected pixels (13.7 % of the frame) the adaptive arm spent 6.21 samples against 4 and its Bt is 6.77 % better (20 of 24); the rest dropped to ~3.65 and the mover pixels are 10.66 % worse",
        near(rj.gain, 0.0677) && Math.abs(rj.gain - g(rj.btA, rj.btU)) < 1e-15 && fewer(rj.btA, rj.btU) === 20 && near(sh, 0.1375, 1e-4) && near(sp, 6.214, 1e-3) && Math.abs((4 - sh * sp) / (1 - sh) - 3.65) < 0.01 && near(sec.mover.gains.bt, -0.1066));
    ok("  by family R 14.30 % worse and C 7.90 %; on this set the uniform B1 beats the uniform Bt (Bt 7.85 % above B1, a fast set by round 81's measure)",
        near(g(T.btA.slice(0, 12), T.btU.slice(0, 12)), -0.1430) && near(g(T.btA.slice(12), T.btU.slice(12)), -0.0790) && near(g(T.btU, T.b1U), -0.0785));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i187 = reg.indexOf("## 187."), s187 = reg.slice(i187, reg.indexOf("\n## ", i187 + 1) > 0 ? reg.indexOf("\n## ", i187 + 1) : undefined);
    ok("  section 187 says it is not reported and why, each figure, that no device round is opened, and that the file was committed unread",
        i187 > 0 && /NOT REPORTED \(C1 FAILED\)/.test(s187) && /the candidate needs 22/.test(s187) && /\*\*P4 HELD:\*\*/.test(s187) && /\*\*P2 MISSED:\*\*/.test(s187) && /Sampling by history is not opened as a device round\./.test(s187) && /committed unread/.test(s187));
}

console.log("\n16. SECTION 189: ROUND 83's VERDICT, RE-DERIVED FROM ITS COMMITTED FILE");
{
    const R = LT.ROUND_UPSCALE_LIGHTS, r = JSON.parse(fs.readFileSync(path.join(ENG, R.results), "utf8")), H = r.verdict.hypotheses, T = r.tables, st = r.still, sec = r.secondary;
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, g = (u, b) => 1 - mean(u) / mean(b), near = (a, b, e = 5e-5) => Math.abs(a - b) < e, fewer = (u, b) => u.filter((v, i) => v < b[i]).length;
    const worse = (m, s) => m.filter((v, i) => v > s[i]).length, Rf = (a) => a.slice(0, 12), Cf = (a) => a.slice(12);
    ok("!! the run is round 83's: commit 203c1403 (which holds its code), lights moving, round 72's candidate (seed 1, 670c28bd), 48 sequences of which 40 rendered and 8 from the cache",
        r.round === 83 && r.commit === "203c1403" && sec.lights === true && r.trained.file === R.net && r.trained.candidate === 1 && r.trained.commit === "670c28bd" &&
        r.cache.misses === 40 && r.cache.hits === 8 && r.determinism === true && T.U.length === 24 && st.U.length === 24 && st.bt.length === 24);
    ok("!! *** H83a SUPPORTED: lights moving, U_TH 8.10 % below Bt, better on 19 of 24, sign-flip p 0.00010 under Holm's 0.025; H83b SUPPORTED: Bt 3.94 % below B1, 15 of 24, p 0.0116 under 0.05 (sign test 0.154) ***",
        r.verdict.run === "reported" && r.verdict.reasons.length === 0 &&
        H.H1.status === "supported" && H.H1.k === 19 && near(H.H1.p, 0.00010079, 1e-8) && near(H.H1.threshold, 0.025, 1e-12) && same(H.H1.d, effects(T.bt, T.U)) && near(g(T.U, T.bt), 0.0810) && fewer(T.U, T.bt) === 19 &&
        H.H2.status === "supported" && H.H2.k === 15 && near(H.H2.p, 0.0116065, 1e-7) && near(H.H2.threshold, 0.05, 1e-12) && same(H.H2.d, effects(T.b1, T.bt)) && near(g(T.bt, T.b1), 0.0394) && fewer(T.bt, T.b1) === 15 && near(H.H2.pSign, 0.15373, 1e-5) &&
        r.verdict.controls.C1 && r.verdict.controls.C4 && r.verdict.controls.C5 && H.H1.c1.netWins === 24 && H.H2.c1.netWins === 23 && H.H1.c3.nearFloor === 0 && H.H2.c3.nearFloor === 0 &&
        r.verdict.controls.C2.ok && r.verdict.controls.C2.citedFrom === 83 && near(r.verdict.controls.C2.meanD, -3.7220, 1e-4) && near(mean(effects(T.bt, T.c2)), r.verdict.controls.C2.meanD, 1e-12));
    ok("!! the table: U_TH 1.4520e-3 still -> 1.5320e-3 moving, Bt 1.5762e-3 -> 1.6671e-3 (each worse on 20 of 24), B1 1.7355e-3; U_TH over Bt 7.88 % (21) -> 8.10 %, Bt over B1 9.18 % (16) -> 3.94 %",
        near(mean(st.U), 1.4520e-3, 5e-8) && near(mean(T.U), 1.5320e-3, 5e-8) && near(mean(st.bt), 1.5762e-3, 5e-8) && near(mean(T.bt), 1.6671e-3, 5e-8) && near(mean(T.b1), 1.7355e-3, 5e-8) &&
        worse(T.U, st.U) === 20 && worse(T.bt, st.bt) === 20 && near(g(st.U, st.bt), 0.0788) && fewer(st.U, st.bt) === 21 && near(g(st.bt, T.b1), 0.0918) && fewer(st.bt, T.b1) === 16 &&
        near(sec.gainOverBt, g(T.U, T.bt), 1e-15) && near(sec.stillGainOverBt, g(st.U, st.bt), 1e-15) && near(sec.drop, -0.0022) && near(sec.btOverB1.moving, g(T.bt, T.b1), 1e-15) && near(sec.btOverB1.still, g(st.bt, T.b1), 1e-15));
    const hm = mean(sec.history.moving), hs = mean(sec.history.still), hx = Math.max(...sec.history.moving.map((v, i) => Math.abs(v - sec.history.still[i])));
    ok("!! P4 HELD: Bt's mean history 5.12 moving against 5.13 still, inside 0.3, no scene's moving by more than 0.08",
        near(hm, 5.118, 1e-3) && near(hs, 5.132, 1e-3) && Math.abs(hm - hs) <= 0.3 && hx < 0.08 && sec.history.moving.length === 24);
    ok("  by family: Bt over B1 R 17.46 % -> 17.27 % (10 of 12), C 7.15 % -> 0.68 % (5 of 12); U_TH over Bt R 8.72 % (10), C 7.98 % (9); correction 0.0096 (R 0.0038, C 0.0154); lights 0.014-0.074 a frame",
        near(g(Rf(st.bt), Rf(T.b1)), 0.1746) && near(g(Rf(T.bt), Rf(T.b1)), 0.1727) && fewer(Rf(T.bt), Rf(T.b1)) === 10 && near(g(Cf(st.bt), Cf(T.b1)), 0.0715) && near(g(Cf(T.bt), Cf(T.b1)), 0.0068) &&
        fewer(Cf(T.bt), Cf(T.b1)) === 5 && near(g(Rf(T.U), Rf(T.bt)), 0.0872) && fewer(Rf(T.U), Rf(T.bt)) === 10 && near(g(Cf(T.U), Cf(T.bt)), 0.0798) && fewer(Cf(T.U), Cf(T.bt)) === 9 &&
        near(mean(sec.correction), 0.00956, 1e-5) && near(mean(Rf(sec.correction)), 0.00376, 1e-5) && near(mean(Cf(sec.correction)), 0.01537, 1e-5) &&
        near(Math.min(...sec.speeds.flat()), 0.0140, 1e-4) && near(Math.max(...sec.speeds.flat()), 0.0738, 1e-4));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i189 = reg.indexOf("## 189."), s189 = reg.slice(i189, reg.indexOf("\n## ", i189 + 1) > 0 ? reg.indexOf("\n## ", i189 + 1) : undefined);
    // corrected 2026-12-01: this row asked for "committed unread", which section 189 first said and was not so -- the file came unzipped and was
    // shown on upload. It now asks for what happened, and that the false claim is gone.
    ok("  section 189 says both hold, each figure, P2 and P3 missed, that the chain does not change and the luminance round is not opened, and that the file was read before it was committed (shown on upload)",
        i189 > 0 && /H83a SUPPORTED/.test(s189) && /H83b SUPPORTED/.test(s189) && /\*\*P2 MISSED:\*\*/.test(s189) && /\*\*P3 MISSED:\*\*/.test(s189) && /\*\*P4 HELD:\*\*/.test(s189) &&
        /Nothing changes in the chain\./.test(s189) && /is not opened\./.test(s189) && /read before it was committed/.test(s189) && /shown on upload/.test(s189) && !/\*\*It was\s+committed unread\*\*/.test(s189) && /0\.68 %/.test(s189));
}

console.log("\n17. ROUND 101 (section 224): THE TWO DEFAULT NETS, THE OBJECTS OR THE LIGHTS MOVING");
{
    const R = LT.ROUND_UPSCALE_MOTION_101, R72 = LT.ROUND_UPSCALE_TEMPORAL_72, Sp = D.SPLITS_UPSCALE_MOTION_101, G = await imp("render/learnedUpscaleTemporalGPU.mjs"), [ph, pq] = LT.MOTION_PAIRS;
    ok("!! ROUND_UPSCALE_MOTION_101: a test only at round 72's settings, 48 new scenes (115000-115023 R, 116000-116023 C), C1 at 44, the 1 % rule, its own file; the pairs are the GPU classes' default nets against the ones they replaced",
        R.round === 101 && R.testOnly === true && R.moving === true && !R.trainMoving && R.net === null && R.c1Min === 44 && R.minGain === 0.01 && ["image", "sppIn", "sppRefTest", "test"].every((k) => R[k] === R72[k]) &&
        R.results === "render/denoise-results-upscale-motion-r101.json" && R.splits === Sp && Sp.T1.seeds.length === 48 && Sp.T1.seeds[0] === 115000 && Sp.T1.seeds[23] === 115023 && Sp.T1.seeds[24] === 116000 && Sp.T1.seeds[47] === 116023 &&
        R.pairs === LT.MOTION_PAIRS && Object.isFrozen(LT.MOTION_PAIRS) && LT.MOTION_PAIRS.length === 2 && LT.MOTION_PAIRS.every(Object.isFrozen) &&
        ph.name === "U_TN" && ph.net === G.UTN_NET && ph.net === G.utNetFor("win32/nvidia/pascal") && ph.ref === "U_TH" && ph.refNet === G.UTH_NET && ph.c2 === G.UTH_NET &&
        pq.name === "U_TQN" && pq.net === G.UTQN_NET && pq.net === G.utNetFor("win32/intel/gen-9") && pq.ref === "U_TQ" && pq.refNet === G.UTQ_NET && pq.c2 === G.UTQN_NET);
    ok("  the four hypotheses are section 224's table: H101a and b U_TN with the objects and the lights moving, H101c and d U_TQN",
        Object.isFrozen(LT.MOTION_HYPOTHESES) && LT.MOTION_HYPOTHESES.map((h) => `${h.id} ${h.motion} ${h.net}`).join("; ") === "H101a objects U_TN; H101b lights U_TN; H101c objects U_TQN; H101d lights U_TQN");
    // the harm rule's edges, on numbers
    const cell = (meanD, pRefLower) => ({ motion: "objects", family: "R", meanD, pRefLower }), st4 = (cs) => LT.harmCells(cs).map((c) => c.status).join();
    ok("!! harmCells: HARM needs the mean below -1 % AND Holm over the net's four (0.0125 first, then 0.05 / 3); below -1 % alone is SUSPECT; -1 % itself is CLEAR, and so is a cell above it however small its p",
        st4([cell(-0.0101, 0.0124), cell(0, 0.5), cell(0.01, 0.9), cell(0.02, 0.99)]) === "HARM,CLEAR,CLEAR,CLEAR" && st4([cell(-0.0101, 0.0126), cell(0, 0.5), cell(0.01, 0.9), cell(0.02, 0.99)]) === "SUSPECT,CLEAR,CLEAR,CLEAR" &&
        st4([cell(-0.01, 0.0001), cell(-0.03, 0.016), cell(-0.03, 0.03), cell(0, 0.5)]) === "CLEAR,HARM,SUSPECT,CLEAR" && LT.harmCells([cell(-0.02, 0.01), cell(0, 0.5), cell(0, 0.6), cell(0, 0.7)])[0].threshold === 0.0125);
    const cs = (...x) => x.map((status) => ({ status }));
    ok("!! motionOutcome: one HARM cell decides whatever the hypotheses say, then SUSPECT, then SHOWN only if every hypothesis of the net holds",
        LT.motionOutcome(cs("CLEAR", "HARM", "SUSPECT", "CLEAR"), [true, true]) === "HARM" && LT.motionOutcome(cs("CLEAR", "SUSPECT"), [true, true]) === "SUSPECT" && LT.motionOutcome(cs("CLEAR", "CLEAR"), [true, true]) === "SHOWN" &&
        LT.motionOutcome(cs("CLEAR", "CLEAR"), [true, false]) === "NOT SHOWN" && LT.motionOutcome(cs("CLEAR"), []) === "NOT SHOWN");
    // the test itself, on eight non-dataset scenes at 32 px, against each arm graded by hand
    const rd = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), cand = (t) => decodeNet(t.runs.find((x) => x.seed === t.candidate).net);
    const nets = Object.fromEntries(LT.MOTION_PAIRS.flatMap((p) => [[p.ref, cand(rd(p.refNet))], [p.name, cand(rd(p.net))]])), c2 = Object.fromEntries(LT.MOTION_PAIRS.map((p) => [p.name, decodeNet(rd(p.c2).c2.net)]));
    const seeds = [990950, 990952, 990954, 990956, 990951, 990953, 990955, 990957], sp = { T1: { family: "R+C", families: ["R", "R", "R", "R", "C", "C", "C", "C"], seeds } }, o = { W: 32, sppIn: 2, sppRef: 4 };
    const { openCache, saveRecord, loadRecord } = await imp("render/denoiseCache.mjs"), os = await import("node:os"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "r101-")), stamp = { results: "x", commit: "y", diff: "z" }, cache = openCache(dir, stamp);
    const run = (more = {}) => LT.runMotionTest({ splits: sp, net, nets, c2, c1Min: 0, cache, ...o, ...more }), out = run(), T1 = out.tables, S2 = out.secondary, names = ["U_TH", "U_TN", "U_TQ", "U_TQN"];
    const mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, byHand = seeds.map((sd, i) => { const f = sp.T1.families[i], S = D.makeScene(f, sd), so = { ...o, ref2: true }, s0 = T.temporalExample(f, sd, net, so), r2 = { ref: s0.ref, ref2: s0.ref2 };
        return { still: s0, objects: T.temporalExample(f, sd, net, { ...so, motion: M.sceneMotion(S), refs: r2 }), lights: T.temporalExample(f, sd, net, { ...so, motion: M.lightMotion(S), refs: r2 }) }; });
    ok("!! *** each scene graded three ways: still, sceneMotion's objects and lightMotion's lights, each of the four nets and Bt on that arm's own history; B1 and the noisy input from the shared frame ***",
        ["still", "objects", "lights"].every((a) => same(T1[a].bt, byHand.map((e) => gradeDisplay(e[a].bt, e[a]))) && names.every((k) => same(T1[a][k], byHand.map((e) => gradeDisplay(T.temporalChain(nets[k], e[a]), e[a]))))) &&
        same(T1.b1, byHand.map((e) => gradeDisplay(e.still.b1, e.still))) && same(T1.noisy, byHand.map((e) => gradeDisplay(e.still.noisy, e.still))) && !same(T1.objects.U_TN, T1.still.U_TN) && !same(T1.lights.U_TN, T1.still.U_TN) && !same(T1.lights.U_TN, T1.objects.U_TN),
        `U_TN over Bt ${["still", "objects", "lights"].map((a) => a + " " + (100 * S2.overBt[a].U_TN.all.meanD).toFixed(1) + " %").join(", ")}`);
    const H = out.verdict.hypotheses;
    ok("!! *** the four hypotheses read the right arm, the replaced net the reference, together under Holm ***",
        Object.keys(H).join() === "H101a,H101b,H101c,H101d" && same(H.H101a.d, effects(T1.objects.U_TH, T1.objects.U_TN)) && same(H.H101b.d, effects(T1.lights.U_TH, T1.lights.U_TN)) && same(H.H101c.d, effects(T1.objects.U_TQ, T1.objects.U_TQN)) &&
        same(H.H101d.d, effects(T1.lights.U_TQ, T1.lights.U_TQN)) && Object.values(H).map((h) => h.threshold).sort((a, b) => a - b).join() === [0.05 / 4, 0.05 / 3, 0.05 / 2, 0.05].join() && out.determinism === true);
    const c2h = (a, k) => mean(effects(T1[a].bt, byHand.map((e) => gradeDisplay(T.temporalChain(c2[k], e[a]), e[a])))), all4 = ["objects", "lights"].flatMap((a) => ["U_TN", "U_TQN"].map((k) => c2h(a, k)));
    ok("!! C2 is both shuffled-target nets under both motions, and the worst of the four is the one the verdict carries",
        S2.c2MeanD.objects.U_TN === all4[0] && S2.c2MeanD.objects.U_TQN === all4[1] && S2.c2MeanD.lights.U_TN === all4[2] && S2.c2MeanD.lights.U_TQN === all4[3] && out.verdict.controls.C2.meanD === Math.max(...all4) && out.verdict.controls.C2.citedFrom === 101 && new Set(all4).size === 4,
        all4.map((v) => v.toFixed(2)).join(", "));
    const { signFlipUpper } = await imp("render/denoiseStats.mjs"), cellOf = (k, a, f) => S2.byNet[k].cells.find((c) => c.motion === a && c.family === f), four = (x, f) => (f === "R" ? x.slice(0, 4) : x.slice(4));
    ok("!! each net's four cells are its two motions on its two families, each the family's own mean effect, with the p that the REPLACED net is lower",
        LT.MOTION_PAIRS.every((p) => S2.byNet[p.name].cells.length === 4 && ["objects", "lights"].every((a) => ["R", "C"].every((f) => { const c = cellOf(p.name, a, f), d = effects(four(T1[a][p.ref], f), four(T1[a][p.name], f));
            return c.n === 4 && c.meanD === mean(d) && c.pRefLower === signFlipUpper(d.map((v) => -v)) && c.lower === d.filter((v) => v > 0).length; }))));
    const maskG = (y, e, inv) => { const m = Uint8Array.from(e.objects.mover, (v) => (inv ? 1 - v : v)); return LT.maskedDisplay(y, e.still.ref, m); };
    ok("  the change with motion is each scene's effect moving less its effect still; the mover pixels and the rest are graded on the object-moving arm alone, their share beside them",
        LT.MOTION_PAIRS.every((p) => ["objects", "lights"].every((a) => { const dm = effects(T1[a][p.ref], T1[a][p.name]), ds = effects(T1.still[p.ref], T1.still[p.name]); return Math.abs(S2.byNet[p.name].change[a].mean - mean(dm.map((v, i) => v - ds[i]))) < 1e-15; })) &&
        names.every((k) => same(S2.mover[k], byHand.map((e) => maskG(T.temporalChain(nets[k], e.objects), e, false))) && same(S2.rest[k], byHand.map((e) => maskG(T.temporalChain(nets[k], e.objects), e, true)))) &&
        same(S2.mover.share, byHand.map((e) => mean([...e.objects.mover]))) && same(S2.history.objects, byHand.map((e) => LT.meanHistory(e.objects))) && same(S2.history.lights, byHand.map((e) => LT.meanHistory(e.lights))));
    const cmp = (r, x) => { const d = effects(r, x); return [mean(d), d.filter((v) => v > 0).length, r.length, signFlipUpper(d), signFlipUpper(d.map((v) => -v)), 1 - mean(x) / mean(r)]; }, eq = (o2, r, x) => same([o2.meanD, o2.lower, o2.n, o2.pLower, o2.pRefLower, o2.ratio], cmp(r, x)), Cf = (x) => x.slice(4);
    ok("  the descriptive tables: each new net over its old one on every arm and family, on the movers and on the rest; every net over Bt; Bt over B1; the corrections and the speeds",
        LT.MOTION_PAIRS.every((p) => { const b = S2.byNet[p.name]; return b.ref === p.ref && ["still", "objects", "lights"].every((a) => eq(b.overRef[a], T1[a][p.ref], T1[a][p.name])) && eq(b.stillByFamily.C, Cf(T1.still[p.ref]), Cf(T1.still[p.name])) &&
            eq(b.mover, S2.mover[p.ref], S2.mover[p.name]) && eq(b.rest, S2.rest[p.ref], S2.rest[p.name]); }) &&
        ["still", "objects", "lights"].every((a) => names.every((k) => eq(S2.overBt[a][k].all, T1[a].bt, T1[a][k]) && eq(S2.overBt[a][k].C, Cf(T1[a].bt), Cf(T1[a][k])) && same(S2.correction[a][k], byHand.map((e) => T.temporalCorrection(nets[k], e[a])))) && eq(S2.btOverB1[a], T1.b1, T1[a].bt)) &&
        same(S2.speeds.objects[0], M.sceneMotion(D.makeScene("R", 990950)).map((q) => Math.hypot(q.v[0], q.v[2]))) && same(S2.speeds.lights[4], M.lightMotion(D.makeScene("C", 990951)).map((q) => Math.hypot(q.v[0], q.v[2]))));
    // a new net that plainly wins (a shuffled-target net in the replaced one's place), then the 1 % rule raised past it, then the two swapped
    // 64-sample references: at 4 most of these scenes sit near the reference floor (C3), which is the last of the four runs
    const cache2 = openCache(fs.mkdtempSync(path.join(dir, "c-")), stamp), clean = { sppRef: 64, cache: cache2 }, weak = { ...nets, U_TH: c2.U_TN, U_TQ: c2.U_TQN };
    const win = run({ nets: weak, ...clean }), strict = run({ nets: weak, minGain: 100, ...clean }), lose = run({ nets: { ...nets, U_TN: c2.U_TN, U_TQN: c2.U_TQN }, ...clean }), floor = run({ nets: weak });
    const holds = (r) => Object.values(r.secondary.byNet).flatMap((x) => Object.values(x.holds)).join();
    ok("!! *** a hypothesis holds only if it is supported AND its mean effect is at least the round's 1 %; a net whose cells are all clear reads SHOWN with both and NOT SHOWN without; a net worse in every cell reads SUSPECT here (four scenes a cell cannot reach Holm) ***",
        Object.values(win.verdict.hypotheses).every((h) => h.status === "supported" && h.p < h.threshold) && holds(win) === "true,true,true,true" && win.secondary.byNet.U_TN.outcome === "SHOWN" && win.secondary.byNet.U_TQN.outcome === "SHOWN" &&
        Object.values(strict.verdict.hypotheses).every((h) => h.status === "supported") && holds(strict) === "false,false,false,false" && strict.secondary.byNet.U_TN.outcome === "NOT SHOWN" &&
        holds(lose) === "false,false,false,false" && lose.secondary.byNet.U_TQN.outcome === "SUSPECT" && lose.secondary.byNet.U_TQN.cells.every((c) => c.status === "SUSPECT"),
        Object.values(win.verdict.hypotheses).map((h) => `${(100 * h.meanD).toFixed(1)} % p ${h.p.toFixed(4)}`).join(", "));
    ok("!! ...and the same win with its scenes near the reference floor (C3) is not resolvable, so nothing holds and the nets read NOT SHOWN, though every p is under Holm's",
        Object.values(floor.verdict.hypotheses).every((h) => h.status === "not resolvable" && h.reject && h.meanD > 0) && holds(floor) === "false,false,false,false" && floor.secondary.byNet.U_TN.outcome === "NOT SHOWN" && floor.secondary.byNet.U_TQN.outcome === "NOT SHOWN");
    const gone = run({ c1Min: 9 });
    ok("!! a run the controls stop has no outcome: with C1 out of reach the verdict is not reported, no hypothesis holds and neither net is read",
        gone.verdict.run === "not reported" && holds(gone) === "false,false,false,false" && gone.secondary.byNet.U_TN.outcome === null && gone.secondary.byNet.U_TQN.outcome === null);
    ok("  the cache holds three sequences a scene and a second run renders none: the same tables bit for bit", cache.misses === 24 && cache.hits === 24 * 2 && ["still", "objects", "lights"].every((a) => names.every((k) => same(gone.tables[a][k], T1[a][k]))));
    const key = LT.movingKey("C", 990951, { ...o, harvest: false, ref2: true }) + "-lights", rec = loadRecord(dir, key), bent = Float64Array.from(rec.noisy); bent[5] += 1e-9; saveRecord(dir, key, { ...rec, noisy: bent });
    let e1 = null, e2 = null, e3 = null; try { run(); } catch (e) { e1 = e.message; } try { run({ nets: { ...nets, U_TQ: null } }); } catch (e) { e2 = e.message; } try { run({ c2: { U_TN: c2.U_TN } }); } catch (e) { e3 = e.message; }
    ok("!! a moving sequence whose measured frame is not its still twin's stops the run by name; a missing network or C2 is refused by name",
        /scene C 990951 with its lights moving does not share the still twin's noisy/.test(e1 || "") && /missing U_TQ$/.test(e2 || "") && /missing C2's U_TQN$/.test(e3 || ""), e1);
    fs.rmSync(dir, { recursive: true, force: true });
    const cli = fs.readFileSync(path.join(ENG, "tools", "denoiseStudy.mjs"), "utf8"), i101 = cli.indexOf('"--harvest-upscale-temporal-test") && roundArg(args) === 101)'), br = cli.slice(i101).split("} else if (")[0];
    ok("!! the command: round 101's test runs runMotionTest, before the general test's branch; the four nets are their files' candidates, C2 each pair's own file, the round's rule and C1 handed on; it refuses to overwrite and records each net",
        i101 > 0 && i101 < cli.lastIndexOf('args.includes("--harvest-upscale-temporal-test")') && /RD = LT\.temporalRound\(101\)/.test(br) && /existsSync\(file\)/.test(br) && /\[\[p\.ref, p\.refNet\], \[p\.name, p\.net\]\]/.test(br) &&
        /LT\.runMotionTest\(\{ splits: RD\.splits, W: RD\.image, sppIn: RD\.sppIn, sppRef: RD\.sppRefTest, net: decodeNet\(shipped\.net\), pairs: RD\.pairs,/.test(br) && /\[p\.name, decodeNet\(read\(p\.c2\)\.c2\.net\)\]/.test(br) &&
        /harvest: true, test: RD\.test, c1Min: RD\.c1Min, minGain: RD\.minGain, cache,/.test(br) && /x\.seed === tr\.candidate/.test(br) && /out\.commit = startCommit/.test(br) && /commit: x\.tr\.commit/.test(br));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i224 = reg.indexOf("\n## 224. "), n225 = reg.indexOf("\n## 225. "), s224 = reg.slice(i224, n225 > 0 ? n225 : undefined);
    ok("  section 224 states the seeds, the four hypotheses, the harm rule and its -1 % and four cells, what each outcome means, and the file",
        i224 > 0 && /R \(115000-115023\) and 24 C \(116000-116023\)/.test(s224) && ["H101a", "H101b", "H101c", "H101d"].every((h) => s224.includes(`| **${h}** |`)) && /\*\*HARM:\*\* the cell's mean effect is below -1 % AND/.test(s224) &&
        /four cells \(0\.05\)/.test(s224) && /\*\*Any HARM cell:\*\* I recommend/.test(s224) && /\*\*All CLEAR, both its hypotheses hold:\*\*/.test(s224) && s224.includes(R.results));
}

console.log("\n18. SECTION 225: ROUND 101's VERDICT, RE-DERIVED FROM ITS COMMITTED FILE");
{
    const R = LT.ROUND_UPSCALE_MOTION_101, bytes = fs.readFileSync(path.join(ENG, R.results)), r = JSON.parse(bytes.toString("utf8")), H = r.verdict.hypotheses, T = r.tables, S = r.secondary, { signFlipUpper: exact, holm } = await imp("render/denoiseStats.mjs"), seen = new Map(), signFlipUpper = (d) => { const k = d.join(); if (!seen.has(k)) seen.set(k, exact(d)); return seen.get(k); };   // 3.5 s a call at 48: each once
    const { createHash } = await import("node:crypto"), mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, near = (a, b, e = 5e-5) => Math.abs(a - b) <= e, up = (d) => d.filter((v) => v > 0).length, neg = (d) => d.map((v) => -v);
    const d = (net, arm) => { const p = LT.MOTION_PAIRS.find((x) => x.name === net); return effects(T[arm][p.ref], T[arm][net]); }, fam = R.splits.T1.families, of = (x, f) => x.filter((_, i) => fam[i] === f);
    ok("!! the run is round 101's: the file as it came back (sha-256 0b4c122d...caaf3dd5), at edf8a456, the four committed candidates, 48 scenes and 144 sequences, 120 from the cache and 24 rendered",
        createHash("sha256").update(bytes).digest("hex") === "0b4c122db42231739d5b75871cd3341e5b6b541bc71c6ce69ac07304caaf3dd5" && r.round === 101 && r.commit === "edf8a456" && r.cache.hits === 120 && r.cache.misses === 24 && r.determinism === true && T.b1.length === 48 &&
        r.trained.map((t) => `${t.net}:${t.candidate}:${t.commit}`).join() === "U_TH:1:670c28bd,U_TN:1:a50a0c96,U_TQ:1:3b0075c2,U_TQN:1:3670a72d" && same(S.families, fam));
    const want = { H101a: ["U_TN", "objects", 0.00831, 29, 0.005571], H101b: ["U_TN", "lights", 0.01104, 32, 0.003729], H101c: ["U_TQN", "objects", -0.00081, 22, 0.638725], H101d: ["U_TQN", "lights", 0.00399, 31, 0.047835] };
    const ds = Object.fromEntries(Object.entries(want).map(([k, w]) => [k, d(w[0], w[1])])), hl = holm(Object.keys(want).map((k) => signFlipUpper(ds[k]))), holds = Object.keys(want).map((k, i) => hl[i].reject && mean(ds[k]) >= R.minGain);
    ok("!! *** the four hypotheses re-derive: U_TN +0.83 % with the objects moving (p 0.0056) and +1.10 % with the lights (p 0.0037), U_TQN -0.08 % and +0.40 %; at the 1 % rule H101b alone holds ***",
        r.verdict.run === "reported" && Object.entries(want).every(([k, w], i) => same(H[k].d, ds[k]) && near(mean(ds[k]), w[2], 6e-6) && up(ds[k]) === w[3] && near(signFlipUpper(ds[k]), w[4], 6e-7) && H[k].threshold === hl[i].threshold && H[k].reject === hl[i].reject) &&
        holds.join() === "false,true,false,false" && H.H101a.status === "supported" && [...Object.values(S.byNet.U_TN.holds), ...Object.values(S.byNet.U_TQN.holds)].join() === holds.join());
    ok("  the controls: C1 48, 47, 47 and 46 of 48, C2's best shuffled reading 134 % worse than Bt, no scene near its floor, C4 and C5",
        Object.values(H).map((h) => h.c1.netWins).join() === "48,47,47,46" && Object.values(H).every((h) => h.c3.nearFloor === 0) && r.verdict.controls.C1 && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok &&
        near(r.verdict.controls.C2.meanD, -1.33754, 1e-5) && r.verdict.controls.C2.meanD === Math.max(...["objects", "lights"].flatMap((a) => ["U_TN", "U_TQN"].map((k) => mean(effects(T[a].bt, S.c2[a][k]))))));
    const cells = (net) => LT.harmCells(["objects", "lights"].flatMap((motion) => ["R", "C"].map((family) => { const x = of(d(net, motion), family); return { motion, family, meanD: mean(x), pRefLower: signFlipUpper(neg(x)), lower: up(x) }; })));
    const cw = { U_TN: [[0.01919, 21], [-0.00257, 8], [0.02523, 23], [-0.00315, 9]], U_TQN: [[0.00368, 14], [-0.00530, 8], [0.00961, 19], [-0.00164, 12]] };
    ok("!! *** the harm rule re-derives: all eight cells CLEAR, so neither net is sent back; both read NOT SHOWN ***",
        Object.entries(cw).every(([k, w]) => { const c = cells(k); return c.every((x, i) => near(x.meanD, w[i][0], 6e-6) && x.lower === w[i][1] && x.status === "CLEAR" && S.byNet[k].cells[i].status === "CLEAR" && S.byNet[k].cells[i].meanD === x.meanD) &&
            S.byNet[k].outcome === "NOT SHOWN" && LT.motionOutcome(c, k === "U_TN" ? holds.slice(0, 2) : holds.slice(2)) === "NOT SHOWN"; }));
    const ch = (net, a) => { const s0 = d(net, "still"); return d(net, a).map((v, i) => v - s0[i]); };
    ok("!! the still twins: U_TN +1.04 % (31, p 0.0036) and U_TQN +0.43 % (32, p 0.038); the lights change neither, the objects take 0.21 points from U_TN (p 0.14) and 0.51 from U_TQN (p 0.0009)",
        near(mean(d("U_TN", "still")), 0.01040, 6e-6) && up(d("U_TN", "still")) === 31 && near(signFlipUpper(d("U_TN", "still")), 0.00361, 6e-6) && near(mean(d("U_TQN", "still")), 0.00431, 6e-6) && up(d("U_TQN", "still")) === 32 && near(signFlipUpper(d("U_TQN", "still")), 0.0375, 6e-5) &&
        near(mean(ch("U_TN", "lights")), 0.00064, 6e-6) && near(mean(ch("U_TQN", "lights")), -0.00032, 6e-6) && near(mean(ch("U_TN", "objects")), -0.00210, 6e-6) && near(signFlipUpper(neg(ch("U_TN", "objects"))), 0.14494, 1e-5) &&
        near(mean(ch("U_TQN", "objects")), -0.00511, 6e-6) && near(signFlipUpper(neg(ch("U_TQN", "objects"))), 0.000873, 1e-6) &&
        near(mean(of(d("U_TN", "still"), "R")), 0.02415, 6e-6) && near(mean(of(d("U_TQN", "still"), "R")), 0.00973, 6e-6) && ["U_TN", "U_TQN"].every((k) => ["still", "objects", "lights"].every((a) => mean(of(d(k, a), "C")) < 0)));
    const md = (o, a, b) => { const k = o[a].map((v, i) => i).filter((i) => o[a][i] !== null); return mean(effects(k.map((i) => o[a][i]), k.map((i) => o[b][i]))); }, nn = (x) => x.filter((v) => v !== null), bt = (a, k) => mean(effects(T[a].bt, T[a][k]));
    ok("  the movers: 29 % of the frame at 6.7 x the rest's error under Bt; there U_TN +0.76 % and U_TQN +0.06 %, on the rest +1.45 % and +0.10 %",
        near(mean(S.mover.share), 0.2899) && near(mean(nn(S.mover.bt)) / mean(S.rest.bt), 6.73, 6e-3) && near(md(S.mover, "U_TH", "U_TN"), 0.00761, 6e-6) && near(md(S.mover, "U_TQ", "U_TQN"), 0.00058, 6e-6) && near(md(S.rest, "U_TH", "U_TN"), 0.01450, 6e-6) && near(md(S.rest, "U_TQ", "U_TQN"), 0.00100, 6e-6));
    const tb = { U_TH: [0.0639, 0.0497, 0.0613], U_TN: [0.0744, 0.0580, 0.0723], U_TQ: [0.0454, 0.0417, 0.0441], U_TQN: [0.0497, 0.0409, 0.0481] }, arms = ["still", "objects", "lights"];
    ok("  every net over Bt under each motion, and Bt over one frame: 12.18 % still, 9.84 % lights, -1.90 % objects (24 of 48); its history 5.17, 4.49 and 5.15 frames; the ratios of the means level",
        Object.entries(tb).every(([k, w]) => arms.every((a, i) => near(bt(a, k), w[i], 6e-5))) && [0.12179, -0.01898, 0.09840].every((w, i) => near(mean(effects(T.b1, T[arms[i]].bt)), w, 6e-6)) && up(effects(T.b1, T.objects.bt)) === 24 &&
        [5.168, 4.488, 5.154].every((w, i) => near(mean(S.history[arms[i]]), w, 6e-4)) && [0.0007, -0.0004, 0.0011].every((w, i) => near(1 - mean(T[arms[i]].U_TN) / mean(T[arms[i]].U_TH), w, 6e-5)) && [-0.0011, -0.0049, -0.0012].every((w, i) => near(1 - mean(T[arms[i]].U_TQN) / mean(T[arms[i]].U_TQ), w, 6e-5)));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i225 = reg.indexOf("\n## 225. "), n = reg.indexOf("\n## ", i225 + 1), s225 = reg.slice(i225, n > 0 ? n : undefined), gpu = fs.readFileSync(path.join(ENG, "render", "learnedUpscaleTemporalGPU.mjs"), "utf8"), G = await imp("render/learnedUpscaleTemporalGPU.mjs");
    ok("  section 225 says each of these, both nets stay, H101a fails on the 1 % though its p passes, P2 missed in part and P3 on a sign, that the file was committed unread; and the default-net table says what motion showed",
        i225 > reg.indexOf("\n## 224. ") && /\*\*The harm rule: all eight cells are CLEAR\.\*\*/.test(s225) && /\*\*U_TN stays on the 1080 class\.\*\*/.test(s225) && /\*\*U_TQN stays on the Intel class\.\*\*/.test(s225) && /It fails section 159's 1 %/.test(s225) &&
        /\| H101b \| U_TN, lights moving \| \*\*\+1\.10 %\*\* \| 32 of 48 \| 0\.0037 \| 0\.0125 \| yes \| \*\*yes\*\* \|/.test(s225) && /\*\*P1 HELD:\*\*/.test(s225) && /\*\*P2 MISSED in part:\*\*/.test(s225) && /\*\*P3 HELD on the verdicts, MISSED on a sign:\*\*/.test(s225) && /\*\*P4 HELD:\*\*/.test(s225) && /\*\*P5 HELD:\*\*/.test(s225) &&
        /committed byte for\nbyte and unread at 66c902dd/.test(s225) && /When the scene moves \(section 225, 48 scenes\)/.test(gpu) && G.utNetFor("win32/nvidia/pascal") === G.UTN_NET && G.utNetFor("win32/intel/gen-9") === G.UTQN_NET);
}

console.log(`\n${fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"} (${Date.now() - t0} ms)` +
    "\nnot closed here: whether a luminance-change rejection wins family C back (section 189's lead, not registered).");
process.exit(fails ? 1 : 0);
