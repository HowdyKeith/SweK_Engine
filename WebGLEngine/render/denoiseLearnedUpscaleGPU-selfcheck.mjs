#!/usr/bin/env node
// WebGLEngine/render/denoiseLearnedUpscaleGPU-selfcheck.mjs -- round 71 (pre-registration section 163): U_T on the device
//
//   1. ON THE CPU: the device layers and the hold, section 163's rule (readH71) on fixtures
//   2. ON THE DEVICE (Chromium's WebGPU through tools/ship/webgpuHarness.mjs -- SwiftShader here, the GPU on the rig), on a
//      64 x 64 sequence of family R's seed 990914 (outside every split) and the committed candidate U_T (render/upscale-net-r70.json):
//      each layer against conv2dCpu on the device's own input to it, the hold against holdCpu on the device's own residual, the
//      whole pass against temporalUpscale in f64; then U_T timed at 1920 x 1080 -- the line readH71 reads
// *** ON SWIFTSHADER THE MILLISECONDS ARE A CPU's, and the timing runs at 240 x 136 there, whose line readH71 does not read. ***
//
// SABOTAGED, each restored byte-identical: D1 the hold's scale 0.6 -> 3 red; D2 the hold reading channel 3, D3 the hold reading layer
// 2, D4 layer 1 reading the input -> 2 red each; D5 readH71's T halved, D6 the threshold 0.5, D7 readH71 reading any size's line -> 1
// red each; D8 the hardware timing at 960 x 540 -> *** 0 RED at first *** (this container's adapter is software), then 1 with
// UT_TIMING and its row.
// SECTION 165: V165a the Intel's commit typed 4c111f6b, V165b its U typed 1614.0, V165c H71 typed holds, V165d the 1080's old runs read as
// counting -> 1 red each. Each restored byte-identical.
// SECTION 166: V166a run b's U typed 45.0, V166b run a read as counting, V166c the 1080's run b read as holding -> 1 red each. Each
// restored byte-identical.
// ROUND 73 (section 167): U_TH's passes -- the 2 x 2 average, four half-size layers, the upsample and hold -- held to the CPU the same way,
// on a seeded U_TH (the cost does not depend on its weights), and timed at 1920 x 1080: the line readH73 reads.
// ROUND 73 (section 167): G1 the down pass averaging three corners -> 2 red, G2 the upsample nearest -> 2, G3 readH73 reading U_T's
// line -> 1, G4 U_TH's layers at full size -> 4. Each restored byte-identical.
// SECTION 168: V168a the s167 reports read as carrying a U_TH line, V168b the 1080's U_T typed 47.0 -> 1 red each.
// ROUND 74 (section 169): F1 the coalesced pass's row stride the half width's -> 1 red, F2 it averaging three corners -> 2, F3 its
// dispatch one group short -> 2, F4 readH74 reading round 73's line -> 1, F5 the "fast" option building the loop pass -> 1.
// SECTIONS 170-171: V171a H73 on the Intel typed holds, V171b the 1080's round 74 U typed 5.0, V171c the Intel's round 74 read as
// holding -> 1 red each. Each restored byte-identical.
// SECTION 173: V173a H75 read as holding, V173b the pack typed 0.8 -> 1 red each. Each restored byte-identical.
// SECTION 175: V175a H76 read as failing, V175b the coalesced pack typed 0.8 -> 1 red each. Each restored byte-identical.
// ROUND 85 (section 190): E11 readH85 reading round 74's line -> 2 red; E12 the printed line round 74's, E14 the seeded U_TH8 left with
//   its head zero -> 1 red each; E13 U_TH8's parity run on the loop down pass -> *** 0 RED at first *** (the two passes agree bit for bit,
//   and the row read only the timed run's pass), then 1 with the parity run's own pass checked. Each restored byte-identical.
// SECTION 191: Y9 an Intel run's U_TH gate printing a section 190 line -> 1 red. Restored byte-identical.
// ROUND 90 (section 199): M11 readH90 reading round 75's line, M12 UTQ_NET round 84's net, M13 readH90's ratio inverted -> 1 red each, restored
//   byte-identical. The readH90 row was red on its first run from my own fixture (the line in a second entry of the same gate's name).
// ROUND 97 (section 215), 2026-12-18: P1 UTN_NET round 95's U_TB, P2 the packed input's bound 1e-4, P3 the two sums swapped, P4 h97 without the
//   parity, P15 U_TH's sum read as U_TN's where U_TH did not run -> 1 red each, restored byte-identical.
// SECTION 200 (round 90's verdict rows and the wiring, sabotaged in the committed reports, the registration, the table and the page, each
//   restored byte-identical, against this gate and denoiseUpscaleGPU-selfcheck): N3 the Intel's run a's pack typed 49.159 ms, N4 section 200
//   calling P2 missed, N5 it keeping U_TQ out of the chain, N6 its added time 95-101 (what I first wrote), N9 the page ignoring the class's
//   net -> 1 red each; N1 run a with U_TQ typed 543.881 ms, N2 run c's chain typed 420.983 ms, N7 the Intel key out of UTH_BY_ADAPTER, N8 the
//   Intel class's net U_TH -> 2 red each.
// SECTION 216 (round 97's verdict rows, 2026-12-19, sabotaged in the committed reports, the registration and h97, each restored byte-identical):
//   X3 run a's packed input typed 2.781e-5, X4 section 216 saying H97 fails, X5 it calling P2 held, X6 it naming the 1.106 U_TH's, X7 run b's
//   ratio typed 1.206 in its table, X8 h97 without the parity -> 1 red each; X1 run a with U_TN typed 40.102 ms, X2 run b's chain typed
//   30.983 ms -> 2 red each.
// ROUND 99 (section 219), 2026-12-22, each in its own git worktree: A5 readH99's packed-input bound 1e-4, A6 what the two nets add inverted, A12
//   readH99 reading any learned net's line -> 1 red each; A1 UTQN_NET round 87's file -> 1 red here (4 in denoiseUpscaleGPU-selfcheck).
// SECTION 220 (round 99's verdict rows, 2026-12-22, each in its own git worktree beside a green control): C2 run b's U_TQ chain typed 400.821 ms, C3
//   run a's packed input typed 6.917e-5, C4 section 220 saying H99 holds, C5 it calling P4 held, C6 its table reading U_TQ's default 1.245, C9 the
//   red report's commit typed the fix's -> 1 red each; C7 the Intel key on U_TQN -> 2; C1 run a with U_TQN typed 664.241 ms (which would hold), C8
//   the threshold 1.26 -> 3 each.
// SECTION 222 (round 100's reader and rule, 2026-12-22): D6 the warm-up's slowest shape chosen, D8 h100 without the parity -> 1 red each; D7 one
//   limit, 1.25, at every speed -> 2.
// SECTION 223 (round 100's verdict rows, 2026-12-23): E2 the warm-up's tile 2 ms slower in one drive (pixel would be chosen), E3 the section calling P3
//   held, E4 it calling a counting run slow, E5 run b's pixel under its tile -> 1 red each; E1 run a with tile typed 30 ms higher -> 2.
// SECTION 194 (round 85's verdict rows, sabotaged in the committed reports and the registration, each restored byte-identical): X1 run e's
//   U_TH8 typed 97.731 ms, X2 the 1080's crashed child typed exit 0, X4 the 1080's counting U_TH8 typed 3.959 ms, X5 run c's layer 0
//   typed 29.408, X6 section 194 taking c and d alone, X7 it calling P5 held, X8 its layers typed 47-52 (what I first wrote), X9 it sending
//   U_TH8 to the Intel class -> 1 red each; X3 run f's U_TH typed 104.390 ms -> 2 red.
// ROUND 88 (section 195): Q15 the device's upsample by 2, Q17 the printed line round 85's, Q18 the loop down pass allowed for U_TQ -> 1 red
//   each; Q16 readH88 reading round 85's line -> 2 red; Q14 the device's 4 x 4 average over 15 -> 3 red (and the rows in
//   learnedUpscaleTemporal-selfcheck for Q1-Q4 and Q19 count here too). Each restored byte-identical.
// SECTION 196 (round 88's verdict rows, sabotaged in the committed reports and the registration, each restored byte-identical): W8 the
//   1080's run f named build 1254, W9 the Intel's run b's U_TH typed 106.512 ms, W12 section 196 calling build 1255 the cause -> 1 red each;
//   W6 the Intel's run c U_TQ typed 148.303 ms and W7 the 1080's run e U_TQ typed 2.948 ms -> 2 red each.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runInEngineOrigin, webgpuSkipReason } from "../tools/ship/webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imp = (p) => import(pathToFileURL(path.join(ENG, p)).href);
let fails = 0;
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); return !!cond; };
const say = (s) => console.log(`  ----  ${s}`);
const t0 = Date.now();
const G = await imp("render/learnedUpscaleTemporalGPU.mjs"), T = await imp("render/learnedUpscaleTemporal.mjs"), { decodeNet } = await imp("render/denoiseDevice.mjs");
const { conv2dCpu } = await imp("brain/conv2d.mjs");
const tr = JSON.parse(fs.readFileSync(path.join(ENG, "render/upscale-net-r70.json"), "utf8")), Ut = decodeNet(tr.runs.find((r) => r.seed === tr.candidate).net);

console.log("1. ON THE CPU");
{
    const L = G.deviceLayersT(Ut);
    ok("  the committed candidate's four layers on the fast kernel: 17 -> 32, 32 -> 32, 32 -> 32 at 3 x 3 with ReLU, 32 -> 3 at 1 x 1; five passes with the hold",
        L.map((l) => `${l.Cin}-${l.Cout}-${l.k}-${l.act}`).join() === "17-32-3-relu,32-32-3-relu,32-32-3-relu,32-3-1-none" && L.every((l) => l.W instanceof Float32Array));
    const r = Float64Array.of(0, 20, -3, 1e-3), x = new Float64Array(2 * 17); x[0] = 2; x[1] = 4; x[2] = 1; x[17] = 3;
    const y = G.holdCpu(x, Float64Array.of(0, 20, -3, 1e-3, 0, 0), 1, 2);
    ok("  holdCpu: A (1 + 0.5 tanh r), its argument clamped to +-15 as HOLD_WGSL's -- 20 reads as 15, within 2e-13 of the unclamped",
        y[0] === 2 && y[1] === 4 * (1 + 0.5 * Math.tanh(15)) && Math.abs(y[1] - 4 * (1 + 0.5 * Math.tanh(20))) < 1e-12 && y[2] === 1 * (1 + 0.5 * Math.tanh(-3)) && y[3] === 3 * (1 + 0.5 * Math.tanh(1e-3)) &&
        G.HOLD_CLAMP === 15 && /clamp\(R\[p \* 3u \+ c\], -15\.0, 15\.0\)/.test(G.HOLD_WGSL) && /\(1\.0 \+ 0\.5 \* tanh\(r\)\)/.test(G.HOLD_WGSL));
    const up = ["section 103: the default fill listedTile, coverage bound, rest fused, accumulation tiled; the half-size chain 35.669 ms, ratio 2.099 x; with its history 37.483 ms, ratio 1.998 x"];
    const rep = (U, okAll = true) => ({ commit: "abcdef12 x", gates: [{ gate: "render/denoiseUpscaleGPU-selfcheck.mjs", ok: true, exit: { status: 0 }, measured: up },
        { gate: "render/denoiseLearnedUpscaleGPU-selfcheck.mjs", ok: okAll, exit: { status: okAll ? 0 : 1 }, measured: U === null ? [] : [`section 163: U_T at 1920 x 1080 ${U} ms (device); layer 0 9.0, layer 1 18.0`] }] });
    const a = G.readH71(rep("45.000")), b = G.readH71(rep("9.000")), c = G.readH71(rep("9.000", false)), d = G.readH71(rep(null));
    ok("!! readH71, section 163's rule, on fixtures: U off this gate's 1920 x 1080 line, T section 103's chain with its history, the ratio U / T; a red gate does not count; a missing line gives no ratio",
        a.U === 45 && a.T === 37.483 && Math.abs(a.ratio - 45 / 37.483) < 1e-12 && a.clock === "device" && a.counts && G.h71([a, a]) === "fails" && G.h71([b, b]) === "holds" &&
        G.h71([b, a]) === "fails" && !c.counts && G.h71([b, c]) === "no verdict" && d.ratio === null && G.h71([b, d]) === "no verdict" && G.H71_RATIO === 0.25,
        `U 45 / T 37.483 = ${a.ratio.toFixed(3)}`);
    const soft = G.readH71(rep("45.000")); soft.gates = null;
    const swl = { commit: "x", gates: [{ gate: "render/denoiseUpscaleGPU-selfcheck.mjs", ok: true, exit: { status: 0 }, measured: up },
        { gate: "render/denoiseLearnedUpscaleGPU-selfcheck.mjs", ok: true, exit: { status: 0 }, measured: ["section 163: U_T at 240 x 136 812.000 ms (wall)"] }] };
    ok("  ...and a software run's line, at 240 x 136, is not read: no U, no ratio", G.readH71(swl).U === null && G.readH71(swl).ratio === null);
    // round 73: readH73, section 167's rule -- U_TH's own line, the same T and counting; and it does not read U_T's line, nor U_T's its
    const both = { commit: "x", gates: [rep("45.000").gates[0], { ...rep("45.000").gates[1], measured: ["section 163: U_T at 1920 x 1080 45.000 ms (device); x", "section 167: U_TH at 1920 x 1080 3.500 ms (device); y"] }] };
    const q = G.readH73(both), q0 = G.readH73(rep("45.000"));
    ok("!! readH73, section 167's rule: U_TH's 1920 x 1080 line against T, h71's verdict rule; U_T's line is not U_TH's, nor the other way",
        q.U === 3.5 && Math.abs(q.ratio - 3.5 / 37.483) < 1e-12 && G.h71([q, q]) === "holds" && G.readH71(both).U === 45 && q0.U === null && q0.ratio === null &&
        G.readH73({ ...both, gates: [both.gates[0], { ...both.gates[1], measured: ["section 167: U_TH at 1920 x 1080 0.000 ms (device)"] }] }).U === null);
    // round 74: readH74 reads its own line, not round 73's; the dispatch fits WebGPU's 65535 groups a dimension at 1920 x 1080
    const r74 = { commit: "x", gates: [rep("45.000").gates[0], { ...rep("45.000").gates[1], measured: ["section 167: U_TH at 1920 x 1080 13.600 ms (device); x", "section 169: U_TH at 1920 x 1080 5.900 ms (device); y"] }] };
    const [gx, gy] = G.downFastGroups(540, 960);
    ok("!! readH74, section 169's rule: round 74's line (5.900), not round 73's (13.600), and neither reads the other; the coalesced pass's dispatch at 960 x 540 x 17 is within 65535 groups and covers every value",
        G.readH74(r74).U === 5.9 && G.readH73(r74).U === 13.6 && G.readH74(rep("45.000")).U === null && gx <= 65535 && gx * gy * G.DOWN_FAST_GROUP >= 960 * 540 * 17 && (gx * gy - 1) * G.DOWN_FAST_GROUP < 960 * 540 * 17 + G.DOWN_FAST_GROUP * gx &&
        /fn k_down_fast/.test(G.DOWN_FAST_WGSL) && /Y\[i\] = \(X\[a\] \+ X\[b\] \+ X\[c\] \+ X\[d\]\) \/ 4\.0;/.test(G.DOWN_FAST_WGSL), `${gx} x ${gy} groups`);
    // round 85 (section 190): readH85 reads U_TH8's own line, not round 74's U_TH line, nor the other way; U_TH8 is the half-size kind, its layers fit the fast kernel
    const r85 = { commit: "x", gates: [rep("45.000").gates[0], { ...rep("45.000").gates[1], measured: ["section 169: U_TH at 1920 x 1080 5.900 ms (device); x", "section 190: U_TH8 at 1920 x 1080 2.700 ms (device); y"] }] };
    const U8 = T.makeUpscalerT(85, "half8"), L8 = G.deviceLayersT(U8);
    ok("!! readH85, section 190's rule: round 85's U_TH8 line (2.700), not round 74's U_TH line (5.900), and neither reads the other; h71's verdict rule; U_TH8 17 -> 8 -> 8 -> 8 at 3 x 3, 8 -> 3 at 1 x 1, the half-size kind",
        G.readH85(r85).U === 2.7 && Math.abs(G.readH85(r85).ratio - 2.7 / 37.483) < 1e-12 && G.readH74(r85).U === 5.9 && G.readH85(rep("45.000")).U === null && G.h71([G.readH85(r85), G.readH85(r85)]) === "holds" &&
        G.readH85({ ...r85, gates: [r85.gates[0], { ...r85.gates[1], measured: ["section 190: U_TH8 at 1920 x 1080 0.000 ms (device)"] }] }).U === null &&
        L8.map((l) => `${l.Cin}-${l.Cout}-${l.k}-${l.act}`).join() === "17-8-3-relu,8-8-3-relu,8-8-3-relu,8-3-1-none" && T.isHalfT(U8) && T.isHalfT(T.makeUpscalerT(1, "half")) && !T.isHalfT(Ut));
    // round 88 (section 195): readH88 reads U_TQ's own line and no other; U_TQ's two passes are by 4
    const r88 = { commit: "x", gates: [rep("45.000").gates[0], { ...rep("45.000").gates[1], measured: ["section 190: U_TH8 at 1920 x 1080 2.700 ms (device); x", "section 195: U_TQ at 1920 x 1080 1.900 ms (device); y"] }] };
    const Uq = T.makeUpscalerT(88, "quarter");
    ok("!! readH88, section 195's rule: round 88's U_TQ line (1.900), not round 85's U_TH8 line, nor the other way; a 0.000 line reads no U; U_TQ is scale 4 on U_TH's layers; its passes average 4 x 4 and upsample by 4",
        G.readH88(r88).U === 1.9 && Math.abs(G.readH88(r88).ratio - 1.9 / 37.483) < 1e-12 && G.readH85(r88).U === 2.7 && G.readH88(r85).U === null && G.h71([G.readH88(r88), G.readH88(r88)]) === "holds" &&
        G.readH88({ ...r88, gates: [r88.gates[0], { ...r88.gates[1], measured: ["section 195: U_TQ at 1920 x 1080 0.000 ms (device)"] }] }).U === null && T.scaleOfT(Uq) === 4 &&
        G.deviceLayersT(Uq).map((l) => `${l.Cin}-${l.Cout}-${l.k}`).join() === "17-16-3,16-16-3,16-16-3,16-3-1" && /fn k_down4_fast/.test(G.DOWN4_FAST_WGSL) && /Y\[i\] = s \/ 16\.0;/.test(G.DOWN4_FAST_WGSL) &&
        /fn k_uphold4/.test(G.UPHOLD4_WGSL) && /\/ 4\.0 - 0\.5/.test(G.UPHOLD4_WGSL));
    // round 90 (section 199): readH90 reads the chain gate's U_TQ line, its ratio the chain with U_TQ over the chain; h75 is its rule; UTQ_NET is round 87's file
    const l199 = "section 199: U_TQ in the chain -- accumU 40.000 ms (device); x; the half-size chain with its history and U_TQ 600.000 ms, with its history 500.000 ms, ratio 1.200 x on win32/intel/gen-9";
    const r90 = (l) => { const b0 = rep("45.000"); return { commit: "x", gates: [{ ...b0.gates[0], measured: [...b0.gates[0].measured, l] }, b0.gates[1]] }; };
    ok("!! readH90, section 199's rule: the chain with its history and U_TQ (600) over the chain with its history (500) off the section 199 line, h75 holding at 1.20 and failing past 1.25; the not-asked line reads nothing; UTQ_NET round 87's net",
        G.readH90(r90(l199)).withUT === 600 && G.readH90(r90(l199)).without === 500 && Math.abs(G.readH90(r90(l199)).ratio - 1.2) < 1e-12 && G.h75([G.readH90(r90(l199))]) === "holds" &&
        G.h75([G.readH90(r90(l199.replace("600.000", "640.000")))]) === "fails" && G.readH90(r90("section 199: U_TQ in the chain -- not asked (?ut=q)")).ratio === null && G.UTQ_NET === "render/upscale-net-r87.json");
    // round 97 (section 215): readH97 reads the chain gate's two U_TN lines -- the chain with U_TN over the chain (h75's threshold), U_TN over U_TH where
    // the default drive ran U_TH (descriptive), and U_TN's parity (the packed input within 1e-5, the image within 1e-4); h97 needs both halves in every run
    const l215 = "section 215: U_TN in the chain -- accumU 0.500 ms (device); x; the half-size chain with its history and U_TN 34.900 ms, with its history 31.500 ms, ratio 1.108 x; with U_TH 34.700 ms, U_TN over U_TH 1.006 x on win32/nvidia/pascal";
    const p215 = "section 215: U_TN's parity -- the packed input 2.100e-7, the image 3.400e-6";
    const r97 = (...ls) => { const b0 = rep("45.000"); return { commit: "x", gates: [{ ...b0.gates[0], measured: [...b0.gates[0].measured, ...ls] }, b0.gates[1]] }; };
    const R97 = G.readH97(r97(l215, p215));
    ok("!! readH97, section 215's rule: the chain with U_TN (34.9) over the chain (31.5), U_TH's 34.7 beside it, the parity's two errors; h97 holds at 1.108 with parity, fails past 1.25 or on a parity error, no verdict without either line; UTN_NET round 95's net",
        R97.withUT === 34.9 && R97.without === 31.5 && Math.abs(R97.ratio - 34.9 / 31.5) < 1e-12 && R97.uth === 34.7 && Math.abs(R97.overUTH - 34.9 / 34.7) < 1e-12 && R97.input === 2.1e-7 && R97.image === 3.4e-6 && R97.parity === true &&
        G.h97([R97, R97]) === "holds" && G.h97([R97, G.readH97(r97(l215.replace("34.900", "39.500"), p215))]) === "fails" &&
        G.h97([G.readH97(r97(l215, p215.replace("3.400e-6", "2.000e-4")))]) === "fails" && G.readH97(r97(l215, p215.replace("2.100e-7", "2.000e-5"))).parity === false &&
        G.h97([G.readH97(r97(l215))]) === "no verdict" && G.h97([G.readH97(r97(p215))]) === "no verdict" && G.h97([]) === "no verdict" &&
        G.readH97(r97("section 215: U_TN in the chain -- not asked (?ut=n)", p215)).ratio === null &&
        G.readH97(r97(l215.replace("; with U_TH 34.700 ms, U_TN over U_TH 1.006 x", "; U_TH not run on this adapter"), p215)).uth === null && G.UTN_NET === "render/upscale-net-r95n.json" && G.H75_RATIO === 1.25);
    // round 99 (section 219): readH99 reads the chain gate's two U_TQN lines; h97 is its rule; what each net adds is read off its own drive
    const l219 = "section 219: U_TQN in the chain -- accumU 23.500 ms (device); x; the half-size chain with its history and U_TQN 525.000 ms, with its history 430.000 ms, ratio 1.221 x; with U_TQ 524.000 ms over 426.000 ms on win32/intel/gen-9";
    const p219 = "section 219: U_TQN's parity -- the packed input 2.100e-7, the image 3.400e-6", R99 = G.readH99(r97(l219, p219));
    ok("!! readH99, section 219's rule: the chain with U_TQN (525) over its drive's chain (430), U_TQ's two sums beside it (98 added against 95), the parity's two errors; h97 holds at 1.221 with parity, fails past 1.25 or on either parity error, no verdict without either line; U_TN's lines are not read as U_TQN's; UTQN_NET round 98's net",
        R99.withUT === 525 && R99.without === 430 && Math.abs(R99.ratio - 525 / 430) < 1e-12 && R99.adds === 95 && R99.addsUTQ === 98 && Math.abs(R99.overUTQ - 95 / 98) < 1e-12 && Math.abs(R99.ratioUTQ - 524 / 426) < 1e-12 &&
        R99.input === 2.1e-7 && R99.image === 3.4e-6 && R99.parity === true && R99.counts === true &&
        G.h97([R99, R99]) === "holds" && G.h97([R99, G.readH99(r97(l219.replace("525.000", "538.000"), p219))]) === "fails" &&
        G.readH99(r97(l219, p219.replace("3.400e-6", "2.000e-4"))).parity === false && G.readH99(r97(l219, p219.replace("2.100e-7", "2.000e-5"))).parity === false && G.h97([G.readH99(r97(l219, p219.replace("2.100e-7", "2.000e-5")))]) === "fails" &&
        G.h97([G.readH99(r97(l219))]) === "no verdict" && G.h97([G.readH99(r97(p219))]) === "no verdict" && G.readH99(r97("section 219: U_TQN in the chain -- not asked (?ut=qn)", p219)).ratio === null &&
        G.readH99(r97(l215, p215)).ratio === null && G.readH99(r97(l215, p215)).parity === null && G.readH97(r97(l219, p219)).ratio === null &&
        G.readH99(r97(l219.replace("; with U_TQ 524.000 ms over 426.000 ms", "; U_TQ not run"), p219)).overUTQ === null && G.UTQN_NET === "render/upscale-net-r98.json");
    // round 103 (section 228): readH103 reads the chain gate's two relit lines; h103 the rule, one GPU at a time
    const t228 = (net, w, o, al) => `section 228: the relit history, ${net} -- relitO 0.700 ms (device); relitA 0.900 ms (device); accumRUA 1.000 ms (device); the half-size chain with its history and ${net} ${w.toFixed(3)} ms, relit with the objects moving ${o.toFixed(3)} ms, with everything moving ${al.toFixed(3)} ms; with its history 32.000 ms on Windows/nvidia/pascal`;
    const c228 = "bounded 1.000e-7 edge 0.01100 ratio 3.000e-6 light 0.99900 2.000e-6 U_TN 0.99800 3.000e-6 U_TQN 0.99700 4.000e-6", p228 = `section 228: the relit history's parity -- objects: ${c228}; all: ${c228}; still 0.000e+0`;
    const R103 = (l, q = p228) => G.readH103(r97(l, q)), A103 = R103(t228("U_TN", 40, 41, 42)), bad = (x, y, all = false) => R103(t228("U_TN", 40, 41, 42), all ? p228.replace("all: " + c228, "all: " + c228.replace(x, y)) : p228.replace(x, y)).parity;
    ok("!! readH103, section 228's rule: the class's chain, the relit one under each motion, the worse ratio; h103 holds at 1.05, holds at 1.10 and fails past it under either motion, on a parity miss, and has no verdict on another net, a missing line or a run that does not count",
        A103.net === "U_TN" && A103.without === 40 && A103.objects === 41 && A103.all === 42 && A103.chain === 32 && A103.ratio === 42 / 40 && A103.ratios.objects === 41 / 40 && A103.steps.relitA === 0.9 && A103.key === "Windows/nvidia/pascal" && A103.parity === true && G.H103_RATIO === 1.1 &&
        G.h103([A103, A103], "U_TN") === "holds" && G.h103([R103(t228("U_TN", 50, 55, 54))], "U_TN") === "holds" && G.h103([A103, R103(t228("U_TN", 40, 44.1, 42))], "U_TN") === "fails" && G.h103([A103, R103(t228("U_TN", 40, 41, 44.1))], "U_TN") === "fails" &&
        G.h103([A103], "U_TQN") === "no verdict" && G.h103([], "U_TN") === "no verdict" && G.h103([R103(t228("U_TN", 40, 41, 42), "x")], "U_TN") === "no verdict" && G.h103([R103("x")], "U_TN") === "no verdict" && G.h103([{ ...A103, counts: false }], "U_TN") === "no verdict" && G.h103([{ ...A103, parity: false }], "U_TN") === "fails");
    ok("  ...the parity fails on each figure past its limit, under either motion: the bounded pass, the edge pixels, the ratios, a share, a mean, the still sequence",
        [["bounded 1.000e-7", "bounded 2.000e-6"], ["edge 0.01100", "edge 0.02100"], ["ratio 3.000e-6", "ratio 2.000e-4"], ["light 0.99900", "light 0.98900"], ["U_TN 0.99800 3.000e-6", "U_TN 0.99800 2.000e-4"], ["U_TQN 0.99700", "U_TQN 0.98000"]].every(([x, y]) => bad(x, y) === false && bad(x, y, true) === false) && bad("still 0.000e+0", "still 2.000e-6") === false);
    // section 229: the line as realGpuRun kept it, 400 characters, and the Intel's three reports on file
    const long = "section 228: the relit history, U_TQN -- relitO 30.000 ms (device); relitA 34.000 ms (device); relitPO 41.000 ms (device); relitPA 41.500 ms (device); accumRO 27.000 ms (device); accumRUO 26.000 ms (device); accumRA 28.000 ms (device); accumRUA 26.500 ms (device); accumT 23.000 ms (device); accumU 22.000 ms (device); the half-size chain with its history and U_TQN 480.000 ms, relit with the objects moving 518.000 ms, with everything moving 523.500 ms; with its history 420.000 ms on Windows/intel/gen-9";
    const whole = R103(long), cut = R103(long.slice(0, 400)), file = (k, on = "intel") => G.readH103(JSON.parse(fs.readFileSync(new URL(`./denoise-rig-s228-${k}-${on}.json`, import.meta.url), "utf8"))), [fw, fa, fb] = ["w", "a", "b"].map((k) => file(k)), [na, nb] = ["a", "b"].map((k) => file(k, "gtx1080"));
    ok("!! section 229: a section 228 line cut at 400 characters reads the same two relit chains as the whole one, summed from its steps, and says so; one cut anywhere else, or without a step, reads nothing",
        !whole.summed && cut.summed === true && Math.abs(cut.objects - whole.objects) < 1e-9 && Math.abs(cut.all - whole.all) < 1e-9 && cut.without === 480 && cut.chain === null && R103(long.slice(0, 390)).net === null && R103(long.replace("accumRUA", "accumXXX").slice(0, 400)).net === null);
    ok("!! section 229, off the files: H103 holds on the Intel over a and b, 1.085 and 1.089 with everything moving, the warm-up 1.096",
        [fw, fa, fb].every((r) => r.counts && r.parity === true && r.summed && r.net === "U_TQN") && G.h103([fa, fb], "U_TQN") === "holds" && [fa, fb, fw].map((r) => r.ratio.toFixed(3)).join() === "1.085,1.089,1.096" && [fa, fb].map((r) => r.ratios.objects.toFixed(3)).join() === "1.076,1.079",
        [fw, fa, fb].map((r) => `${r.without} -> ${r.objects.toFixed(3)} / ${r.all.toFixed(3)} ms`).join("; "));
    ok("!! section 230, off the files: H103 holds on the GTX 1080 over a and b, 1.067 and 1.068 with everything moving; the warm-up, with a red gate, does not count",
        [na, nb].every((r) => r.counts && r.parity === true && r.summed) && G.h103([na, nb], "U_TN") === "holds" && [na, nb].map((r) => r.ratio.toFixed(3)).join() === "1.067,1.068" && file("w", "gtx1080").counts === false,
        [na, nb].map((r) => `${r.without} -> ${r.objects.toFixed(3)} / ${r.all.toFixed(3)} ms`).join("; "));
    // round 100 (section 222): readH100 reads the three quarter-size drives' pack lines and the packs' parity; chooseH100 the warm-up's shape; h100 the rule
    const line222 = (net, by, p, base, chain) => `section 222: the quarter pack, ${net} by ${by} -- packQF ${p[0].toFixed(3)} ms (device); packQP ${p[1].toFixed(3)} ms (device); packQS ${p[2].toFixed(3)} ms (device); packQT ${p[3].toFixed(3)} ms (device); the half-size chain with its history and ${net} with ` +
        ["packQF", "packQP", "packQS", "packQT"].map((k, q) => `${k} ${(chain + base + p[q]).toFixed(3)} ms`).join(", ") + `; with its history ${chain.toFixed(3)} ms on Windows/intel/gen-9`;
    const p222 = "section 222: the packs' parity, U_TQN -- packQP input 2.100e-7 image 3.400e-6; packQS input 2.200e-7 image 3.500e-6; packQT input 2.300e-7 image 3.600e-6; bit for bit packQF's: packQP yes, packQS yes, packQT no";
    const run100 = (p, chain, par = p222, by3 = true) => G.readH100(r97(...(by3 ? [line222("U_TQ", "the default", p, 50, chain), line222("U_TQ", "?ut=q", p, 50, chain)] : []), line222("U_TQN", "?ut=qn", p, 50, chain), par));
    const F1 = run100([42, 20, 25, 18], 410), S1 = run100([58, 30, 33, 28], 530);
    ok("!! readH100, section 222's rule: each drive's four packs and four chains, the ?ut=qn drive H100's, each shape's time summed over the three drives, each shape's parity; chooseH100 takes the least sum, tile on a tie or without all three drives; h100Limit 1.22 under 450 ms and 1.25 from it",
        F1.counts === true && F1.drives.length === 3 && F1.qn.net === "U_TQN" && F1.qn.without === 410 && F1.qn.packs.ref === 42 && F1.qn.packs.pixel === 20 && F1.qn.packs.source === 25 && F1.qn.packs.tile === 18 && F1.qn.withs.ref === 502 && F1.qn.withs.pixel === 480 && F1.qn.withs.source === 485 && F1.qn.withs.tile === 478 &&
        F1.packSum.pixel === 60 && F1.packSum.source === 75 && F1.packSum.tile === 54 && F1.parity.pixel.input === 2.1e-7 && F1.parity.source.image === 3.5e-6 && F1.parity.tile.holds === true &&
        G.chooseH100(F1) === "tile" && G.chooseH100(run100([42, 17, 25, 18], 410)) === "pixel" && G.chooseH100(run100([42, 19, 16, 18], 410)) === "source" && G.chooseH100(run100([42, 18, 18, 18], 410)) === "tile" &&
        G.chooseH100(run100([42, 1, 25, 18], 410, p222, false)) === "tile" && G.chooseH100(null) === "tile" && G.h100Limit(449.9) === 1.22 && G.h100Limit(450) === 1.25);
    ok("!! ...h100: holds with parity and both runs' ratios within their limits (1.166 at 410 ms, 1.147 at 530); a fast run at 1.23 fails where a slow one at 1.23 holds; past 1.25 fails; the chosen shape's parity error fails and another's does not; no verdict without the ?ut=qn line, the parity line, a run or a shape; and a red run's lines give none",
        G.h100([F1, S1], "tile") === "holds" && G.h100([run100([42, 20, 25, 44.3], 410)], "tile") === "fails" && G.h100([run100([42, 20, 25, 44.3], 410)], "pixel") === "holds" && G.h100([run100([58, 30, 33, 72], 530)], "tile") === "holds" && G.h100([F1, run100([58, 30, 33, 83], 530)], "tile") === "fails" &&
        G.h100([run100([42, 20, 25, 18], 410, p222.replace("2.300e-7", "2.000e-5"))], "tile") === "fails" && G.h100([run100([42, 20, 25, 18], 410, p222.replace("3.600e-6", "2.000e-4"))], "tile") === "fails" && G.h100([run100([42, 20, 25, 18], 410, p222.replace("2.300e-7", "2.000e-5"))], "pixel") === "holds" &&
        G.h100([G.readH100(r97(line222("U_TQ", "?ut=q", [42, 20, 25, 18], 50, 410), p222))], "tile") === "no verdict" && G.h100([run100([42, 20, 25, 18], 410, "x")], "tile") === "no verdict" && G.h100([], "tile") === "no verdict" && G.h100([F1], "block") === "no verdict" && G.h100([{ ...F1, counts: false }], "tile") === "no verdict");
    ok("  U_TH's device buffers: its input at full size is the largest, 141,004,800 bytes at 1920 x 1080 -- over the default binding too, so temporalDevice raises it",
        G.temporalBytes(1080, 1920, true) === 1920 * 1080 * 17 * 4 && G.temporalBytes(1080, 1920, true) > 134217728 && /fn k_down/.test(G.DOWN_WGSL) && /fn k_uphold/.test(G.UPHOLD_WGSL));
    // section 164: the rig's first 1080 runs printed 0.000 ms from passes that failed on the default binding limit, and readH71 read it
    const zero = G.readH71(rep("0.000"));
    ok("!! a time of 0.000 is a pass that did not run: readH71 reads no U and no ratio from it (section 164)", zero.U === null && zero.ratio === null && G.h71([zero]) === "no verdict");
    let refused = null; try { await G.createDeviceTemporal({ limits: { maxStorageBufferBindingSize: 134217728, maxBufferSize: 268435456 } }, Ut, { H: 1080, W: 1920 }); } catch (e) { refused = e.message; }
    ok("!! U_T at 1920 x 1080 binds 265,420,800 bytes, and a device with the default 128 MiB binding is refused by name before anything is built",
        G.temporalBytes(1080, 1920) === 265420800 && /binds 265420800 bytes, over this device's 134217728 -- make it with temporalDevice/.test(refused || ""), refused);
    // sabotage D8 (timed at 960 x 540 on hardware) went 0 red before this row: the container's adapter is software, so the hardware size never ran
    const [hw, hh] = G.UT_TIMING.hw, hwLine = { ...swl, gates: [swl.gates[0], { ...swl.gates[1], measured: [`section 163: U_T at ${hw} x ${hh} 40.000 ms (device)`] }] };
    ok("!! the gate times U_T on hardware at UT_TIMING.hw = 1920 x 1080, section 163's size -- the one line readH71 reads", hw === 1920 && hh === 1080 && G.readH71(hwLine).U === 40 && G.UT_TIMING.soft.join() === "240,136");
}

{
    // round 75 (section 172): readH75 reads the chain gate's section 172 line -- the chain with its history and U_TH against without
    const l172 = "section 172: U_TH after the history -- accumU 0.500 ms (device); ...; the half-size chain with its history and U_TH 44.000 ms, with its history 38.000 ms, ratio 1.158 x";
    const rep = (lines, okAll = true) => ({ commit: "abcdef12 x", gates: [{ gate: "render/denoiseUpscaleGPU-selfcheck.mjs", ok: okAll, exit: { status: okAll ? 0 : 1 }, measured: lines }] });
    const a = G.readH75(rep([l172])), b = G.readH75(rep([l172.replace("44.000", "50.000")])), c = G.readH75(rep(["section 172: U_TH after the history -- off on this adapter (win32/intel/gen-9)"])), d = G.readH75(rep([l172], false));
    ok("!! readH75, section 172's rule: the chain with its history and U_TH against the chain with its history, off one line; at most 1.25 x holds; an adapter with U_TH off gives no ratio; a red gate does not count",
        a.withUT === 44 && a.without === 38 && Math.abs(a.ratio - 44 / 38) < 1e-12 && G.h75([a, a]) === "holds" && G.h75([a, b]) === "fails" && c.ratio === null && G.h75([a, c]) === "no verdict" &&
        !d.counts && G.h75([a, d]) === "no verdict" && G.H75_RATIO === 1.25);
    const l174 = "section 174: the coalesced pack -- packH 5.200 ms (device); packHF 0.700 ms (device); the half-size chain with its history and U_TH 44.000 ms, with its history 38.000 ms, ratio 1.158 x";
    const e = G.readH76(rep([l172, l174])), f = G.readH76(rep([l172]));
    ok("!! readH76, section 174's rule: the section 174 line's sum (44.000, the coalesced pack) against the chain, not section 172's; a report without it gives no ratio",
        e.withUT === 44 && e.without === 38 && G.h75([e, e]) === "holds" && f.ratio === null && G.readH75(rep([l172.replace("44.000", "48.800"), l174])).withUT === 48.8);
}

{
    // SECTION 173: round 75's 1080 pair, from a fresh clone at 170aa856, read back
    const R = ["a", "b"].map((k) => G.readH75(JSON.parse(fs.readFileSync(path.join(ENG, `render/denoise-rig-s172-${k}-gtx1080.json`), "utf8"))));
    const lines = ["a", "b"].map((k) => JSON.parse(fs.readFileSync(path.join(ENG, `render/denoise-rig-s172-${k}-gtx1080.json`), "utf8")).gates.find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs").measured.find((l) => /^section 172: /.test(l)));
    const pack = lines.map((l) => +l.match(/packH ([\d.]+) ms/)[1]);
    ok("!! *** section 173: H75 FAILS on the 1080 -- the chain with U_TH 48.811 / 48.636 ms against 38.156 / 37.863 without, 1.279 / 1.285 x over 1.25; both runs count, at 170aa856 ***",
        R.every((r) => r.counts && r.commit === "170aa856") && Math.abs(R[0].withUT - 48.811) < 1e-9 && Math.abs(R[1].without - 37.863) < 1e-9 && R.every((r) => r.ratio > 1.27 && r.ratio < 1.29) && G.h75(R) === "fails",
        R.map((r) => r.ratio.toFixed(3)).join(", "));
    ok("  ...the miss is the pack: PACKH_WGSL 5.159 / 5.283 ms against P1's ~0.8 -- a thread per half-size pixel over 17 channels and 4 pixels, round 73's shape again",
        Math.abs(pack[0] - 5.159) < 1e-9 && Math.abs(pack[1] - 5.283) < 1e-9);
}

{
    // SECTION 175: round 76's 1080 pair, from a fresh clone at 7d423e17, read back
    const reps = ["a", "b"].map((k) => JSON.parse(fs.readFileSync(path.join(ENG, `render/denoise-rig-s174-${k}-gtx1080.json`), "utf8")));
    const R = reps.map((r) => G.readH76(r)), L = reps.map((r) => G.readH75(r)), line = reps.map((r) => r.gates.find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs").measured.find((l) => /^section 174: /.test(l)));
    const pk = line.map((l) => [+l.match(/packH ([\d.]+) ms/)[1], +l.match(/packHF ([\d.]+) ms/)[1]]);
    ok("!! *** section 175: H76 HOLDS on the 1080 -- the chain with U_TH on the coalesced pack 44.579 / 44.172 ms against 38 / 37 without, 1.181 / 1.183 x within 1.25; both runs count, at 7d423e17 ***",
        R.every((r) => r.counts && r.commit === "7d423e17") && Math.abs(R[0].withUT - 44.579) < 1e-9 && Math.abs(R[1].withUT - 44.172) < 1e-9 && R.every((r) => r.ratio > 1.18 && r.ratio < 1.19) && G.h75(R) === "holds",
        R.map((r) => r.ratio.toFixed(3)).join(", "));
    ok("  ...the coalesced pack 1.338 / 1.341 ms against round 75's 4.931 / 4.916 in the same runs (P1's 0.4-1.5 held), and round 75's sum in the same runs still over, 1.276 / 1.278",
        Math.abs(pk[0][1] - 1.338) < 1e-9 && Math.abs(pk[1][1] - 1.341) < 1e-9 && Math.abs(pk[0][0] - 4.931) < 1e-9 && G.h75(L) === "fails" && L.every((r) => r.ratio > 1.27 && r.ratio < 1.28));
}

console.log("\n1b. SECTION 165: THE COMMITTED RIG RUNS, READ BACK");
{
    const read = (k) => { const rep = JSON.parse(fs.readFileSync(path.join(ENG, `render/denoise-rig-${k}.json`), "utf8")); return { ...G.readH71(rep), intel: /intel gen-9/.test(rep.verdict), pascal: /nvidia pascal/.test(rep.verdict) }; };
    const I = ["s164-a-intel-gen9", "s164-b-intel-gen9"].map(read);
    ok("!! *** section 165: the Intel's pair at cebdc006 counts, and H71 FAILS there -- U_T 1614.7 and 1484.3 ms against T 549.3 and 498.5, U / T 2.94 and 2.98 ***",
        I.every((r) => r.intel && r.counts && r.commit === "cebdc006" && r.clock === "device") && Math.abs(I[0].U - 1614.681) < 1e-9 && Math.abs(I[1].U - 1484.288) < 1e-9 &&
        Math.abs(I[0].T - 549.298) < 1e-9 && Math.abs(I[1].T - 498.453) < 1e-9 && I.every((r) => r.ratio > 2.9 && r.ratio < 3) && G.h71(I) === "fails",
        I.map((r) => `${r.U} / ${r.T} = ${r.ratio.toFixed(3)}`).join("; "));
    const N = ["s164-a-GTX", "s164-b-GTX", "s163-a-gtx1080", "s163-b-gtx1080"].map(read);
    ok("!! ...and the 1080 has NO verdict: its four reports all ran at 4c111f6b, before section 164's fix, every one red -- and readH71 reads no U from their 0.000 lines",
        N.every((r) => r.pascal && r.commit === "4c111f6b" && !r.counts && r.U === null && r.ratio === null) && G.h71(N) === "no verdict");
}

console.log("\n1c. SECTION 166: THE 1080's PAIR AT cebdc006, READ BACK");
{
    const rd = (k) => { const rep = JSON.parse(fs.readFileSync(path.join(ENG, `render/denoise-rig-s165-${k}-gtx1080.json`), "utf8"));
        return { ...G.readH71(rep), pascal: /nvidia pascal/.test(rep.verdict), red: rep.gates.filter((g) => !g.ok).map((g) => g.gate), enoent: rep.gates.some((g) => (g.stderrTail || []).join(" ").includes("ENOENT")) }; };
    const a = rd("a"), b = rd("b");
    ok("!! *** section 166: the 1080's run b at cebdc006 counts -- U_T 46.475 ms against T 40.026, U / T 1.16, over 0.25: P1's U 40-50 and ratio 1.0-1.4 held ***",
        b.pascal && b.commit === "cebdc006" && b.counts && b.clock === "device" && Math.abs(b.U - 46.475) < 1e-9 && Math.abs(b.T - 40.026) < 1e-9 && b.ratio > 1.1 && b.ratio < 1.2 && b.U >= 40 && b.U <= 50,
        `${b.U} / ${b.T} = ${b.ratio.toFixed(3)}`);
    ok("!! ...and run a does not count: two other denoise gates died opening committed rig reports the checkout had lost (ENOENT) -- its own line, 48.834 / 38.286 = 1.28, is reported, not counted; the 1080's pair alone gives no verdict",
        a.pascal && a.commit === "cebdc006" && !a.counts && a.enoent && a.red.join() === "render/denoiseDevice-selfcheck.mjs,render/denoiseFrameGenCost-selfcheck.mjs" &&
        Math.abs(a.U - 48.834) < 1e-9 && G.h71([a, b]) === "no verdict" && G.h71([b]) === "fails");
}

console.log("\n1d. SECTION 168: THE s167 REPORTS RAN AT cebdc006 -- NO ROUND 73 LINE, AND A COUNTING 1080 PAIR FOR ROUND 71");
{
    const rd = (k) => { const rep = JSON.parse(fs.readFileSync(path.join(ENG, `render/denoise-rig-s167-${k}.json`), "utf8")); return { h73: G.readH73(rep), h71: G.readH71(rep), pascal: /nvidia pascal/.test(rep.verdict) }; };
    const R = ["a-gtx1080", "b-gtx1080", "a-intel", "b-intel"].map(rd);
    ok("!! all four ran at cebdc006, before round 73's code (670c28bd): no U_TH line, so H73 has no verdict from them",
        R.every((r) => r.h73.commit === "cebdc006" && r.h73.counts && r.h73.U === null && r.h73.ratio === null) && G.h71(R.map((r) => r.h73)) === "no verdict");
    const N = R.filter((r) => r.pascal).map((r) => r.h71);
    ok("!! *** ...but they are a clean, counting pair on the 1080 for round 71: U_T 47.840 and 47.063 ms, U / T 1.24 and 1.23 -- H71 fails on the 1080 by its own rule too ***",
        N.length === 2 && N.every((r) => r.counts && r.commit === "cebdc006") && Math.abs(N[0].U - 47.84) < 1e-9 && Math.abs(N[1].U - 47.063) < 1e-9 && G.h71(N) === "fails",
        N.map((r) => `${r.U} / ${r.T} = ${r.ratio.toFixed(3)}`).join("; "));
}

console.log("\n1e. SECTIONS 170-171: ROUNDS 73 AND 74 ON BOTH GPUs, READ BACK");
{
    const rd = (k) => JSON.parse(fs.readFileSync(path.join(ENG, `render/denoise-rig-${k}.json`), "utf8"));
    const n73 = ["s168-a-gtx1080", "s168-b-gtx1080"].map((k) => G.readH73(rd(k))), i73 = ["s170-a-intel", "s170-b-intel"].map((k) => G.readH73(rd(k)));
    ok("!! *** section 170: H73 FAILS on both GPUs -- U_TH with round 73's down pass: the 1080 0.359 / 0.357 (13.69 / 13.55 ms), the Intel 0.398 / 0.366 (203.4 / 205.7 ms) ***",
        n73.every((r) => r.counts && r.commit === "670c28bd") && i73.every((r) => r.counts && r.commit === "c9f2a1bc") && G.h71(n73) === "fails" && G.h71(i73) === "fails" &&
        Math.abs(n73[0].U - 13.689) < 1e-9 && Math.abs(i73[0].U - 203.398) < 1e-9 && Math.abs(i73[1].U - 205.738) < 1e-9 && i73.every((r) => r.ratio > 0.36 && r.ratio < 0.4),
        [...n73, ...i73].map((r) => r.ratio.toFixed(3)).join(", "));
    const n74 = ["s169-a-gtx1080", "s169-b-gtx1080"].map((k) => G.readH74(rd(k))), i74 = ["s170-a-intel", "s170-b-intel"].map((k) => G.readH74(rd(k)));
    ok("!! *** section 171: H74 HOLDS on the 1080 (5.892 / 5.869 ms, 0.154 / 0.154) and FAILS on the Intel (153.3 / 154.4 ms, 0.300 / 0.275) -- so H74 fails overall ***",
        n74.every((r) => r.counts && r.commit === "8cbc2808" && r.ratio < 0.16) && G.h71(n74) === "holds" && i74.every((r) => r.counts && r.commit === "c9f2a1bc") && G.h71(i74) === "fails" &&
        Math.abs(n74[0].U - 5.892) < 1e-9 && Math.abs(n74[1].U - 5.869) < 1e-9 && Math.abs(i74[0].U - 153.268) < 1e-9 && Math.abs(i74[1].U - 154.389) < 1e-9 && G.h71([...n74, ...i74]) === "fails",
        [...n74, ...i74].map((r) => r.ratio.toFixed(3)).join(", "));
    ok("  ...the Intel's runs at c9f2a1bc, which differs from round 74's 8cbc2808 by five data files and no code (the s169 reports and round 72's net), so they count as round 74's",
        i74.every((r) => r.commit === "c9f2a1bc"));
}

console.log("\n2. ON THE DEVICE: U_T held to the CPU, then timed at 1920 x 1080");
const skip = webgpuSkipReason();
if (skip) { console.log(`  SKIP  ${skip}`); console.log("  ----  *** NOT A PASS. *** Nothing here is static."); fails++; }
else {
    const net = decodeNet(JSON.parse(fs.readFileSync(path.join(ENG, "render", "denoise-net-r11.json"), "utf8")).net);
    const ex = T.temporalExample("R", 990914, net, { W: 64, sppIn: 2, sppRef: 4 }), Hs = 64, Ws = 64;
    const enc = (n) => n.layers.map((L) => ({ Cin: L.Cin, Cout: L.Cout, k: L.k, act: L.act, W: Array.from(L.W), b: Array.from(L.b) }));
    // section 167 (round 73): U_TH -- a seeded one, its head made non-zero so the device's correction is not the identity; the cost does not
    // depend on the weights, so this does not wait for round 72's training
    const Uh = T.makeUpscalerT(73, "half"), { seededRandom } = await imp("brain/convNet.mjs"), rq = seededRandom(730);
    for (const Lr of Uh.layers) { for (let i = 0; i < Lr.W.length; i++) Lr.W[i] += 0.2 * (rq.u() - 0.5); for (let i = 0; i < Lr.b.length; i++) Lr.b[i] += 0.1 * (rq.u() - 0.5); }
    // section 190 (round 85): a seeded U_TH8 the same way -- the cost does not depend on the weights, so this does not wait for round 84's training
    const Ue = T.makeUpscalerT(85, "half8"), re = seededRandom(850);
    for (const Lr of Ue.layers) { for (let i = 0; i < Lr.W.length; i++) Lr.W[i] += 0.2 * (re.u() - 0.5); for (let i = 0; i < Lr.b.length; i++) Lr.b[i] += 0.1 * (re.u() - 0.5); }
    // section 195 (round 88): a seeded U_TQ the same way
    const Uqs = T.makeUpscalerT(88, "quarter"), rqq = seededRandom(880);
    for (const Lr of Uqs.layers) { for (let i = 0; i < Lr.W.length; i++) Lr.W[i] += 0.2 * (rqq.u() - 0.5); for (let i = 0; i < Lr.b.length; i++) Lr.b[i] += 0.1 * (rqq.u() - 0.5); }
    const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 900000, args: { net: enc(Ut), netH: enc(Uh), netE: enc(Ue), netQ: enc(Uqs), x: Array.from(ex.x), Hs, Ws }, script: `async (a) => {
        const TG = await import("/render/learnedUpscaleTemporalGPU.mjs");
        // section 164: the device from temporalDevice, its storage limits raised for 1920 x 1080 -- the default 128 MiB binding failed every pass
        const ad = await navigator.gpu.requestAdapter(), info = (ad && ad.info) || {}, soft = !!(ad && ad.isFallbackAdapter) || /swiftshader|llvmpipe|software/i.test([info.vendor, info.architecture, info.description].join(" "));
        const [W, H] = soft ? TG.UT_TIMING.soft : TG.UT_TIMING.hw, g = await TG.temporalDevice(ad, H, W), errs = [];
        if (!g) return { compileError: "the adapter cannot hold U_T at " + W + " x " + H };
        if (g.addEventListener) g.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 200)));
        const net = { layers: a.net.map((L) => ({ ...L, W: Float64Array.from(L.W), b: Float64Array.from(L.b) })) };
        let small;
        try { small = await TG.createDeviceTemporal(g, net, { H: a.Hs, W: a.Ws }); } catch (e) { return { compileError: String(e.message).slice(0, 400) }; }
        const o = await small.run(Float32Array.from(a.x), { keep: true });
        // the size: 1920 x 1080 on hardware, 240 x 136 on a software adapter (the header says why); the input synthetic -- the cost
        // does not depend on what it shows
        const big = await TG.createDeviceTemporal(g, net, { H, W });
        const xb = new Float32Array(W * H * 17); let s = 7; for (let i = 0; i < xb.length; i++) { s = (s * 1103515245 + 12345) >>> 0; xb[i] = (s >>> 8) / 16777216; }
        const tm = await big.time(xb, { warmup: 2, reps: soft ? 3 : 9 });
        small.destroy(); big.destroy();
        // round 73: U_TH on the same device -- its parity at 64 x 64, then its time at the round's size
        const netH = { layers: a.netH.map((L) => ({ ...L, W: Float64Array.from(L.W), b: Float64Array.from(L.b) })) };
        const smallH = await TG.createDeviceTemporal(g, netH, { H: a.Hs, W: a.Ws }), oh = await smallH.run(Float32Array.from(a.x), { keep: true });
        const bigH = await TG.createDeviceTemporal(g, netH, { H, W }), tmH = await bigH.time(xb, { warmup: 2, reps: soft ? 3 : 9 });
        const H_ = { y: Array.from(oh.y), r: Array.from(oh.r), xh: Array.from(oh.xh), acts: oh.acts.map((v) => Array.from(v)), tm: tmH, passes: bigH.passes, half: bigH.half };
        smallH.destroy(); bigH.destroy();
        // round 74 (section 169): the same U_TH with the coalesced down pass -- its output beside round 73's, then its time
        const smallF = await TG.createDeviceTemporal(g, netH, { H: a.Hs, W: a.Ws, down: "fast" }), of = await smallF.run(Float32Array.from(a.x), { keep: true });
        const bigF = await TG.createDeviceTemporal(g, netH, { H, W, down: "fast" }), tmF = await bigF.time(xb, { warmup: 2, reps: soft ? 3 : 9 });
        const F_ = { y: Array.from(of.y), xh: Array.from(of.xh), tm: tmF, passes: bigF.passes, down: bigF.down };
        smallF.destroy(); bigF.destroy();
        // round 85 (section 190): U_TH8 with the coalesced down pass -- its parity at 64 x 64, then its time at the round's size
        const netE = { layers: a.netE.map((L) => ({ ...L, W: Float64Array.from(L.W), b: Float64Array.from(L.b) })) };
        const smallE = await TG.createDeviceTemporal(g, netE, { H: a.Hs, W: a.Ws, down: "fast" }), oe = await smallE.run(Float32Array.from(a.x), { keep: true });
        const bigE = await TG.createDeviceTemporal(g, netE, { H, W, down: "fast" }), tmE = await bigE.time(xb, { warmup: 2, reps: soft ? 3 : 9 });
        const E_ = { y: Array.from(oe.y), r: Array.from(oe.r), xh: Array.from(oe.xh), acts: oe.acts.map((v) => Array.from(v)), tm: tmE, passes: bigE.passes, half: bigE.half, down: bigE.down, downSmall: smallE.down };
        smallE.destroy(); bigE.destroy();
        // round 88 (section 195): U_TQ (scale 4) -- its parity at 64 x 64, then its time; and the loop down pass refused for it
        const netQ = { scale: 4, layers: a.netQ.map((L) => ({ ...L, W: Float64Array.from(L.W), b: Float64Array.from(L.b) })) };
        let loopRefused = null; try { await TG.createDeviceTemporal(g, netQ, { H: a.Hs, W: a.Ws }); } catch (e) { loopRefused = e.message; }
        const smallQ = await TG.createDeviceTemporal(g, netQ, { H: a.Hs, W: a.Ws, down: "fast" }), oq = await smallQ.run(Float32Array.from(a.x), { keep: true });
        const bigQ = await TG.createDeviceTemporal(g, netQ, { H, W, down: "fast" }), tmQ = await bigQ.time(xb, { warmup: 2, reps: soft ? 3 : 9 });
        const Q8 = { y: Array.from(oq.y), r: Array.from(oq.r), xh: Array.from(oq.xh), acts: oq.acts.map((v) => Array.from(v)), tm: tmQ, passes: bigQ.passes, scale: bigQ.scale, scaleSmall: smallQ.scale, loopRefused };
        smallQ.destroy(); bigQ.destroy();
        return { Q8, y: Array.from(o.y), r: Array.from(o.r), acts: o.acts.map((v) => Array.from(v)), tm, W, H, soft, errs, passes: big.passes, H_, F_, E_,
                 adapter: [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") };
    }` });
    if (r.skipped) console.log("  SKIP  " + r.reason);
    else if (!r.ok || !r.result || r.result.compileError) ok("!! the device ran U_T", false, `${r.reason || (r.result && r.result.compileError) || "no result"} ${JSON.stringify(r.pageErrors || []).slice(0, 400)}`);
    else {
        const R = r.result, n = Hs * Ws, rel = (a, b) => { let w = 0; for (let i = 0; i < a.length; i++) w = Math.max(w, Math.abs(a[i] - b[i]) / (1 + Math.abs(b[i]))); return w; };
        say(`adapter: ${R.adapter || "unnamed"}`);
        ok("  no uncaptured WebGPU error", !R.errs.length, R.errs.join("; "));
        const L = G.deviceLayersT(Ut);
        const per = L.map((l, i) => rel(R.acts[i], conv2dCpu(i ? Float32Array.from(R.acts[i - 1]) : Float32Array.from(ex.x), Hs, Ws, l)));
        ok("!! each layer on the fast kernel is conv2dCpu (f32, its order) on the device's own input to it, within 1e-5 relative", per.every((v) => v <= 1e-5), per.map((v, i) => `layer ${i} ${v.toExponential(2)}`).join(", "));
        const yh = G.holdCpu(ex.x, R.r, Hs, Ws), wh = rel(R.y, yh);
        ok("!! the hold is A (1 + 0.5 tanh r) on the device's own residual, within 1e-5 relative", wh <= 1e-5 && R.r.length === n * 3, `worst ${wh.toExponential(2)}`);
        const yc = T.temporalUpscale(Ut, ex.x, Ws, Hs).y, wc = rel(R.y, yc);
        let moved = 0; for (let i = 0; i < yc.length; i++) if (Math.abs(yc[i] - ex.x[Math.floor(i / 3) * 17 + (i % 3)]) > 1e-6) moved++;
        ok("!! the whole pass is temporalUpscale in f64 within 1e-4 relative -- the committed U_T, which moves the frame here (it is not the identity)",
            wc <= 1e-4 && moved > n, `worst ${wc.toExponential(2)}; ${moved} of ${n * 3} values corrected`);
        const tm = R.tm, pm = tm.passMs ? tm.passMs.map((v, i) => `${["layer 0", "layer 1", "layer 2", "layer 3", "hold"][i]} ${v.toFixed(3)}`).join(", ") : "no per-pass clock";
        // section 164: the line only from a clean run -- the rig's first runs printed 0.000 from passes that had failed
        if (!R.errs.length && tm.ms > 0) say(`section 163: U_T at ${R.W} x ${R.H} ${tm.ms.toFixed(3)} ms (${tm.clock}); ${pm}`);
        ok(`  ...and its line is printed, at ${R.soft ? "240 x 136 on this software adapter, which readH71 does not read" : "1920 x 1080 on hardware, which readH71 reads"}`,
            !R.errs.length && Number.isFinite(tm.ms) && tm.ms > 0 && [R.W, R.H].join() === (R.soft ? G.UT_TIMING.soft : G.UT_TIMING.hw).join() && R.passes.length === 5);
        // ---- ROUND 73 (section 167): U_TH on the device -----------------------------------------------------------------------
        const Q = R.H_, hs = Hs / 2, ws = Ws / 2, LH = G.deviceLayersT(Uh);
        const dn = rel(Q.xh, T.halfInput(ex.x, Ws, Hs));
        ok("!! round 73: U_TH's first pass is halfInput, the 17 channels averaged over 2 x 2, within 1e-6 relative", Q.half && dn <= 1e-6 && Q.xh.length === hs * ws * 17, `worst ${dn.toExponential(2)}`);
        const perH = LH.map((l, i) => rel(Q.acts[i], conv2dCpu(i ? Float32Array.from(Q.acts[i - 1]) : Float32Array.from(Q.xh), hs, ws, l)));
        ok("!! ...its four layers at half size, 16 wide, are conv2dCpu on the device's own input to each, within 1e-5 relative",
            perH.every((v) => v <= 1e-5) && LH.map((l) => `${l.Cin}-${l.Cout}-${l.k}`).join() === "17-16-3,16-16-3,16-16-3,16-3-1", perH.map((v, i) => `layer ${i} ${v.toExponential(2)}`).join(", "));
        const yq = G.holdCpu(ex.x, Q.r, Hs, Ws, true), wq = rel(Q.y, yq);
        ok("!! ...its last pass upsamples the half-size residual bilinearly (upHalf) and holds A at full size, within 1e-5 relative of holdCpu on the device's own residual",
            wq <= 1e-5 && Q.r.length === hs * ws * 3, `worst ${wq.toExponential(2)}`);
        const yt = T.temporalUpscale(Uh, ex.x, Ws, Hs).y, wt = rel(Q.y, yt);
        let movedH = 0; for (let i = 0; i < yt.length; i++) if (Math.abs(yt[i] - ex.x[Math.floor(i / 3) * 17 + (i % 3)]) > 1e-6) movedH++;
        ok("!! ...and the whole of U_TH is temporalUpscale in f64 within 1e-4 relative, on a seeded U_TH that moves the frame", wt <= 1e-4 && movedH > n, `worst ${wt.toExponential(2)}; ${movedH} corrected`);
        const th = Q.tm, pmH = th.passMs ? th.passMs.map((v, i) => `${Q.passes[i].split(" (")[0]} ${v.toFixed(3)}`).join(", ") : "no per-pass clock";
        if (!R.errs.length && th.ms > 0) say(`section 167: U_TH at ${R.W} x ${R.H} ${th.ms.toFixed(3)} ms (${th.clock}); ${pmH}`);
        ok(`  ...and U_TH's line is printed, at ${R.soft ? "240 x 136 on this software adapter, which readH73 does not read" : "1920 x 1080 on hardware, which readH73 reads"}`,
            !R.errs.length && Number.isFinite(th.ms) && th.ms > 0 && Q.passes.length === 6 && Q.passes[0] === "down" && Q.passes[5] === "upsample and hold");
        // ---- ROUND 74 (section 169): the coalesced down pass ------------------------------------------------------------------
        const F = R.F_, sameBits = (u, v) => u.length === v.length && u.every((x, i) => Object.is(x, v[i]));
        ok("!! round 74: DOWN_FAST_WGSL's half-size input is DOWN_WGSL's bit for bit, and so U_TH's whole output is round 73's bit for bit",
            F.down === "fast" && sameBits(F.xh, Q.xh) && sameBits(F.y, Q.y), `${F.xh.length} values`);
        const tf = F.tm, pmF = tf.passMs ? tf.passMs.map((v, i) => `${F.passes[i].split(" (")[0]} ${v.toFixed(3)}`).join(", ") : "no per-pass clock";
        if (!R.errs.length && tf.ms > 0) say(`section 169: U_TH at ${R.W} x ${R.H} ${tf.ms.toFixed(3)} ms (${tf.clock}); ${pmF}`);
        ok(`  ...and its line is printed, at ${R.soft ? "240 x 136 on this software adapter, which readH74 does not read" : "1920 x 1080 on hardware, which readH74 reads"}`,
            !R.errs.length && Number.isFinite(tf.ms) && tf.ms > 0 && F.passes.length === 6);
        // ---- ROUND 85 (section 190): U_TH8 on the device --------------------------------------------------------------------
        const E = R.E_, LE = G.deviceLayersT(Ue);
        const perE = LE.map((l, i) => rel(E.acts[i], conv2dCpu(i ? Float32Array.from(E.acts[i - 1]) : Float32Array.from(E.xh), hs, ws, l)));
        ok("!! round 85: U_TH8's half-size input is the coalesced pass's (U_TH's bit for bit), and its four layers, 8 wide, are conv2dCpu on the device's own input to each, within 1e-5 relative",
            // sabotage E13 (the parity run on the loop pass) went 0 red before downSmall: the two passes agree bit for bit, so only the name tells them apart
            E.half && E.down === "fast" && E.downSmall === "fast" && sameBits(E.xh, F.xh) && perE.every((v) => v <= 1e-5) && LE.map((l) => `${l.Cin}-${l.Cout}-${l.k}`).join() === "17-8-3,8-8-3,8-8-3,8-3-1", perE.map((v, i) => `layer ${i} ${v.toExponential(2)}`).join(", "));
        const ye = T.temporalUpscale(Ue, ex.x, Ws, Hs).y, we = rel(E.y, ye), wr = rel(E.y, G.holdCpu(ex.x, E.r, Hs, Ws, true));
        let movedE = 0; for (let i = 0; i < ye.length; i++) if (Math.abs(ye[i] - ex.x[Math.floor(i / 3) * 17 + (i % 3)]) > 1e-6) movedE++;
        ok("!! ...its upsample and hold are holdCpu on its own residual within 1e-5, and the whole of U_TH8 is temporalUpscale in f64 within 1e-4, on a seeded U_TH8 that moves the frame",
            wr <= 1e-5 && we <= 1e-4 && movedE > n && E.r.length === hs * ws * 3, `hold ${wr.toExponential(2)}, whole ${we.toExponential(2)}; ${movedE} corrected`);
        const te = E.tm, pmE = te.passMs ? te.passMs.map((v, i) => `${E.passes[i].split(" (")[0]} ${v.toFixed(3)}`).join(", ") : "no per-pass clock";
        const lineE = `section 190: U_TH8 at ${R.W} x ${R.H} ${te.ms.toFixed(3)} ms (${te.clock}); ${pmE}`;
        if (!R.errs.length && te.ms > 0) say(lineE);
        // the printed line is the one readH85 reads: at 1920 x 1080 it gives this U; the same line at any other size gives none
        const asRun = (l) => ({ commit: "x", gates: [{ gate: "render/denoiseUpscaleGPU-selfcheck.mjs", ok: true, exit: { status: 0 }, measured: ["section 103: x; with its history 37.483 ms, ratio 1.998 x"] },
            { gate: "render/denoiseLearnedUpscaleGPU-selfcheck.mjs", ok: true, exit: { status: 0 }, measured: [l] }] });
        const hwLineE = lineE.replace(`at ${R.W} x ${R.H} `, "at 1920 x 1080 "), readBack = G.readH85(asRun(hwLineE)).U;
        ok(`  ...and U_TH8's line is printed -- the line readH85 reads at 1920 x 1080 -- at ${R.soft ? "240 x 136 on this software adapter, which readH85 does not read" : "1920 x 1080 on hardware"}`,
            !R.errs.length && Number.isFinite(te.ms) && te.ms > 0 && E.passes.length === 6 && E.passes[0] === "down" && E.passes[5] === "upsample and hold" &&
            readBack === +te.ms.toFixed(3) && (R.soft ? G.readH85(asRun(lineE)).U === null : G.readH85(asRun(lineE)).U === readBack), `readH85 reads ${readBack}`);
        // ---- ROUND 88 (section 195): U_TQ on the device ----------------------------------------------------------------------
        const Q4 = R.Q8, qs = Hs / 4, LQ = G.deviceLayersT(Uqs);
        const dq = rel(Q4.xh, T.quarterInput(ex.x, Ws, Hs)), perQ = LQ.map((l, i) => rel(Q4.acts[i], conv2dCpu(i ? Float32Array.from(Q4.acts[i - 1]) : Float32Array.from(Q4.xh), qs, qs, l)));
        ok("!! round 88: U_TQ's first pass is quarterInput, the 17 channels averaged over 4 x 4, within 1e-6 relative, and its four layers at quarter size are conv2dCpu on the device's own input to each within 1e-5",
            Q4.scale === 4 && Q4.scaleSmall === 4 && dq <= 1e-6 && Q4.xh.length === qs * qs * 17 && perQ.every((v) => v <= 1e-5), `down ${dq.toExponential(2)}; ` + perQ.map((v, i) => `layer ${i} ${v.toExponential(2)}`).join(", "));
        const yq4 = T.temporalUpscale(Uqs, ex.x, Ws, Hs).y, wq4 = rel(Q4.y, yq4), wr4 = rel(Q4.y, G.holdCpu(ex.x, Q4.r, Hs, Ws, 4));
        let movedQ = 0; for (let i = 0; i < yq4.length; i++) if (Math.abs(yq4[i] - ex.x[Math.floor(i / 3) * 17 + (i % 3)]) > 1e-6) movedQ++;
        ok("!! ...its last pass upsamples by 4 (upQuarter's taps) and holds, within 1e-5 of holdCpu on its own residual; the whole of U_TQ is temporalUpscale in f64 within 1e-4, on a seeded U_TQ that moves the frame; the loop down pass refused",
            wr4 <= 1e-5 && wq4 <= 1e-4 && movedQ > n && Q4.r.length === qs * qs * 3 && /coalesced one/.test(Q4.loopRefused || ""), `hold ${wr4.toExponential(2)}, whole ${wq4.toExponential(2)}; ${movedQ} corrected`);
        const tq = Q4.tm, pmQ = tq.passMs ? tq.passMs.map((v, i) => `${Q4.passes[i].split(" (")[0]} ${v.toFixed(3)}`).join(", ") : "no per-pass clock";
        const lineQ = `section 195: U_TQ at ${R.W} x ${R.H} ${tq.ms.toFixed(3)} ms (${tq.clock}); ${pmQ}`;
        if (!R.errs.length && tq.ms > 0) say(lineQ);
        const asRunQ = (l) => ({ commit: "x", gates: [{ gate: "render/denoiseUpscaleGPU-selfcheck.mjs", ok: true, exit: { status: 0 }, measured: ["section 103: x; with its history 37.483 ms, ratio 1.998 x"] },
            { gate: "render/denoiseLearnedUpscaleGPU-selfcheck.mjs", ok: true, exit: { status: 0 }, measured: [l] }] });
        const readQ = G.readH88(asRunQ(lineQ.replace(`at ${R.W} x ${R.H} `, "at 1920 x 1080 "))).U;
        ok(`  ...and U_TQ's line is printed -- the line readH88 reads at 1920 x 1080 -- at ${R.soft ? "240 x 136 on this software adapter, which readH88 does not read" : "1920 x 1080 on hardware"}`,
            !R.errs.length && tq.ms > 0 && Q4.passes.length === 6 && Q4.passes[0] === "down" && Q4.passes[5] === "upsample and hold" && readQ === +tq.ms.toFixed(3) &&
            (R.soft ? G.readH88(asRunQ(lineQ)).U === null : G.readH88(asRunQ(lineQ)).U === readQ), `readH88 reads ${readQ}`);
    }
}

console.log("\n6. SECTION 191: ROUND 85's INTEL RUNS, READ BY ITS OWN RULE");
{
    const runs = ["a", "b"].map((k) => JSON.parse(fs.readFileSync(path.join(ENG, "render", `denoise-rig-s190-${k}-intel.json`), "utf8")));
    const q = runs.map((rp) => G.readH85(rp)), lg = runs.map((rp) => rp.gates.find((x) => x.gate === "render/denoiseLearnedUpscaleGPU-selfcheck.mjs"));
    ok("!! *** the Intel's two round 85 runs (57edf87e) DO NOT COUNT: this gate failed in under a second in each, no Playwright in the clone, and printed no section 190 line -- readH85 reads no U, and h71 gives no verdict ***",
        runs.every((rp) => rp.commit.startsWith("57edf87e")) && q.every((x) => x.counts === false && x.U === null && x.ratio === null) && G.h71(q) === "no verdict" &&
        lg.every((x) => x.ok === false && x.ms < 1000 && x.skips.some((s) => /playwright is not installed/.test(s)) && !x.measured.some((l) => /^section 190:/.test(l))));
}

console.log("\n7. SECTION 194: ROUND 85's VERDICT, RE-DERIVED FROM ITS COMMITTED REPORTS");
{
    const rd = (k) => JSON.parse(fs.readFileSync(path.join(ENG, "render", `denoise-rig-s190-${k}.json`), "utf8")), adapters = (rp) => [...new Set(rp.gates.flatMap((x) => x.adapters || []))].join(" ");
    const intel = ["e-intel", "f-intel", "c-intel", "d-intel"].map(rd), nv = ["a-gtx1080", "b-gtx1080"].map(rd), qi = intel.map((rp) => G.readH85(rp)), qn = nv.map((rp) => G.readH85(rp));
    const near = (a, b, e = 5e-4) => Math.abs(a - b) < e;
    ok("!! the six reports at e40fb591: the four in the Intel's upload all on intel gen-9 (two of them written to the 1080's names, renamed -e and -f), every gate green; the 1080's two on nvidia pascal",
        [...intel, ...nv].every((rp) => rp.commit.startsWith("e40fb591")) && intel.every((rp) => /intel gen-9/.test(adapters(rp)) && !/nvidia/.test(adapters(rp)) && rp.gates.every((x) => x.ok)) &&
        nv.every((rp) => /nvidia pascal/.test(adapters(rp)) && !/intel/.test(adapters(rp))) && intel.map((rp) => rp.at.slice(11, 16)).join() === "15:47,16:05,16:18,16:31");
    const ca = nv[0].gates.find((x) => x.gate === "render/denoiseCompile-selfcheck.mjs");
    ok("!! the 1080's run a does not count: denoiseCompile-selfcheck's native children crashed (exit 3221225477) and four gave no result; run b counts -- so h71 gives the 1080 no verdict",
        qn[0].counts === false && ca.ok === false && ca.exit.status === 3221225477 && ca.fails.some((f) => /a child that exits without one/.test(f)) && nv[0].gates.filter((x) => !x.ok).length === 1 &&
        qn[1].counts === true && nv[1].gates.every((x) => x.ok) && G.h71(qn) === "no verdict");
    ok("!! *** H85 FAILS: on the Intel U_TH8 / T is 0.274, 0.184, 0.198, 0.188 (117.7, 79.3, 88.1, 83.1 ms) -- every run counts and run e is over 0.25, so h71 fails there; on the 1080 0.090 (3.395 ms) in its counting run ***",
        qi.every((q) => q.counts) && G.h71(qi) === "fails" && [0.2744, 0.1836, 0.1984, 0.1878].every((v, i) => near(qi[i].ratio, v)) && [117.731, 79.339, 88.124, 83.077].every((v, i) => qi[i].U === v) &&
        qi[0].ratio > G.H71_RATIO && qi.slice(1).every((q) => q.ratio <= G.H71_RATIO) && qn[1].U === 3.395 && near(qn[1].ratio, 0.0897) && qn[0].U === 3.423);
    const ui = intel.map((rp) => G.readH74(rp)), un = nv.map((rp) => G.readH74(rp));
    ok("  the description: U_TH (round 74's line) in the same runs 0.385, 0.265, 0.317, 0.260 on the Intel and 0.146 / 0.154 on the 1080 (5.780 / 5.813 ms); taking c and d alone would have held",
        [0.3852, 0.2648, 0.3166, 0.2601].every((v, i) => near(ui[i].ratio, v)) && near(un[0].ratio, 0.1456) && near(un[1].ratio, 0.1537) && un[0].U === 5.78 && un[1].U === 5.813 && G.h71(qi.slice(2)) === "holds");
    // the per-pass figures section 194 states, off the section 190 lines of runs f, c and d (I first wrote "about 64 %" and "47-52"; they are 63-72 % and 47-53)
    const passes = intel.slice(1).map((rp) => { const l = rp.gates.find((x) => x.gate === "render/denoiseLearnedUpscaleGPU-selfcheck.mjs").measured.find((x) => /^section 190:/.test(x));
        const v = (k) => +l.match(new RegExp(k + " ([\\d.]+)"))[1]; return { full: v("down") + v("upsample and hold"), layers: v("layer 0") + v("layer 1") + v("layer 2") + v("layer 3") }; });
    const share = [1, 2, 3].map((i) => qi[i].U / ui[i].U);
    ok("  ...and the per-pass split in runs f, c, d: the full-size passes 32-36 ms, the layers 47-53 ms; U_TH8 63-72 % of U_TH's time run by run",
        passes.every((x) => x.full >= 32 && x.full <= 36.5 && x.layers >= 47 && x.layers <= 53.5) && Math.round(Math.min(...share) * 100) === 63 && Math.round(Math.max(...share) * 100) === 72,
        passes.map((x) => `${x.full.toFixed(1)} + ${x.layers.toFixed(1)}`).join(", ") + "; " + share.map((x) => (100 * x).toFixed(1) + " %").join(", "));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i194 = reg.indexOf("## 194."), s194 = reg.slice(i194, reg.indexOf("\n## ", i194 + 1) > 0 ? reg.indexOf("\n## ", i194 + 1) : undefined);
    ok("  section 194 says H85 fails, how the Intel's four runs are counted and that c and d are not taken alone, the 1080's run a not counting, P5 missed and P6 held, and U_TH staying the 1080 class's (and the per-pass figures as derived above)",
        i194 > 0 && /\*\*The verdict: H85 FAILS as fixed\.\*\*/.test(s194) && /are not taken alone/.test(s194) && /\*\*run a does not count\.\*\*/.test(s194) && /\*\*P5 MISSED:\*\*/.test(s194) && /\*\*P6 HELD:\*\*/.test(s194) &&
        /U_TH stays the 1080 class's alone/.test(s194) && /fixed before the 1080's were read/.test(s194) && /63-72 % of U_TH's time/.test(s194) && /the four layers 47-53\./.test(s194) && /32-36 ms of 79-88/.test(s194));
}

console.log("\n8. SECTION 196: ROUND 88's VERDICT, RE-DERIVED FROM ITS COMMITTED REPORTS");
{
    const rd = (k) => JSON.parse(fs.readFileSync(path.join(ENG, "render", `denoise-rig-s195-${k}.json`), "utf8")), near = (x, y, e = 5e-4) => Math.abs(x - y) < e;
    const all = ["a-gtx1080", "b-gtx1080", "c-gtx1080", "e-gtx1080", "f-gtx1080", "a-intel", "b-intel", "c-intel"].map((k) => [k, rd(k)]), Q = Object.fromEntries(all.map(([k, rp]) => [k, G.readH88(rp)]));
    const nvCount = ["e-gtx1080", "f-gtx1080"], inCount = ["b-intel", "c-intel"], off = ["a-gtx1080", "b-gtx1080", "c-gtx1080", "a-intel"];
    const brokeAt = (rp) => rp.gates.filter((x) => !x.ok).every((x) => x.fails.some((f) => /dxcompiler\.dll Windows Error: 87/.test(f)));
    ok("!! the reports that do not count: the 1080's a, b, c (every browser gate's requestDevice failed on dxcompiler.dll, error 87; c names Chromium 159, build 1255) and the Intel's a (a native child crashed, exit 3221225477)",
        off.every((k) => Q[k].counts === false) && ["a-gtx1080", "b-gtx1080", "c-gtx1080"].every((k) => brokeAt(all.find((x) => x[0] === k)[1])) &&
        /Chromium 159\.0\.8154\.6.*_headless_shell-1255/.test(rd("c-gtx1080").browsers[0]) && rd("a-intel").gates.filter((x) => !x.ok).map((x) => x.exit.status).join() === "1" &&
        rd("a-intel").gates.find((x) => x.gate === "render/denoiseDevice-selfcheck.mjs").fails.some((f) => /exit 3221225477/.test(f)));
    ok("!! the four that count, every gate green at eaa409b2: the 1080's e on build 1254 (Chromium 158) and f on build 1255 (Chromium 159), both through the pinned folder; the Intel's b and c on build 1255",
        [...nvCount, ...inCount].every((k) => Q[k].counts && rd(k).commit.startsWith("eaa409b2") && rd(k).gates.every((x) => x.ok)) &&
        /Chromium 158\.0\.8127\.18.*pw-pinned.*1254/.test(rd("e-gtx1080").browsers[0]) && /Chromium 159\.0\.8154\.6.*pw-pinned.*1255/.test(rd("f-gtx1080").browsers[0]) && inCount.every((k) => /Chromium 159\.0\.8154\.6.*1255/.test(rd(k).browsers[0])));
    ok("!! *** H88 HOLDS: U_TQ / T 0.062, 0.071 on the 1080 (2.348, 2.298 ms) and 0.127, 0.122 on the Intel (64.971, 68.303 ms) -- h71 holds over each GPU's counting runs; the uncounted Intel run reads 0.175 ***",
        G.h71(nvCount.map((k) => Q[k])) === "holds" && G.h71(inCount.map((k) => Q[k])) === "holds" && [0.0623, 0.0708, 0.1266, 0.1219].every((v, i) => near(Q[[...nvCount, ...inCount][i]].ratio, v)) &&
        [2.348, 2.298, 64.971, 68.303].every((v, i) => Q[[...nvCount, ...inCount][i]].U === v) && near(Q["a-intel"].ratio, 0.1750) && Q["a-intel"].ratio <= G.H71_RATIO);
    const share = [...nvCount, ...inCount].map((k) => Q[k].U / G.readH74(rd(k)).U), share8 = [...nvCount, ...inCount].map((k) => G.readH85(rd(k)).U / G.readH74(rd(k)).U);
    const passes = inCount.map((k) => { const l = rd(k).gates.find((x) => x.gate === "render/denoiseLearnedUpscaleGPU-selfcheck.mjs").measured.find((x) => /^section 195:/.test(x)); const v = (n) => +l.match(new RegExp(n + " ([\\d.]+)"))[1];
        return { full: v("down") + v("upsample and hold"), layers: v("layer 0") + v("layer 1") + v("layer 2") + v("layer 3") }; });
    ok("  the description: U_TQ 39-43 % of U_TH's time in the same runs, U_TH8 57-64 %; on the Intel the full-size passes 39.0-39.5 ms, the layers 25.7-27.7",
        share.every((x) => x >= 0.39 && x < 0.43) && share8.every((x) => x >= 0.57 && x < 0.645) && passes.every((x) => x.full >= 39.0 && x.full <= 39.5 && x.layers >= 25.6 && x.layers <= 27.75),
        share.map((x) => (100 * x).toFixed(1)).join(", ") + " %; " + passes.map((x) => `${x.full.toFixed(2)} + ${x.layers.toFixed(2)}`).join(", "));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i196 = reg.indexOf("## 196."), s196 = reg.slice(i196, reg.indexOf("\n## ", i196 + 1) > 0 ? reg.indexOf("\n## ", i196 + 1) : undefined);
    ok("  section 196 says H88 holds, which runs count and why, P5 and P6 held, and that build 1255 failed once and worked once with the cause not established",
        i196 > 0 && /\*\*ROUND 88: H88 HOLDS\.\*\*/.test(s196) && /\*\*P5 HELD:\*\*/.test(s196) && /\*\*P6 HELD:\*\*/.test(s196) && /build 1255 failed once and worked once/.test(s196) && /is not established/.test(s196));
}

console.log("\n9. SECTION 200: ROUND 90's VERDICT, RE-DERIVED FROM ITS COMMITTED REPORTS");
{
    const rd = (k) => JSON.parse(fs.readFileSync(path.join(ENG, "render", `denoise-rig-s199-${k}.json`), "utf8")), near = (x, y, e = 5e-4) => Math.abs(x - y) < e;
    const ks = ["a-gtx1080", "b-gtx1080", "a-intel", "b-intel", "c-intel"], R = Object.fromEntries(ks.map((k) => [k, rd(k)])), Q = Object.fromEntries(ks.map((k) => [k, G.readH90(R[k])]));
    ok("!! the five reports at 5e6569ea on Chromium 159: the 1080's a and b and the Intel's a and c count; the Intel's b does not -- denoiseTiming-selfcheck measured r27w at 4 of 6 sizes, not U_TQ's gate",
        ks.every((k) => R[k].commit.startsWith("5e6569ea") && /Chromium 159\.0\.8154\.6/.test(R[k].browsers[0])) && ["a-gtx1080", "b-gtx1080", "a-intel", "c-intel"].every((k) => Q[k].counts && R[k].gates.every((x) => x.ok)) &&
        Q["b-intel"].counts === false && R["b-intel"].gates.filter((x) => !x.ok).map((x) => x.gate).join() === "render/denoiseTiming-selfcheck.mjs" &&
        R["b-intel"].gates.find((x) => x.gate === "render/denoiseTiming-selfcheck.mjs").fails.some((f) => /page r27w: the first size, 64 x 64, measured.*4 of 6 sizes/.test(f)));
    ok("!! *** H90 HOLDS: the chain with U_TQ over the chain, 1.230 (523.881 / 426.104 ms) and 1.221 (526.250 / 430.983) on the Intel's counting runs -- h75 holds; the 1080 1.106 and 1.106; the uncounted Intel run 1.233 ***",
        G.h75([Q["a-intel"], Q["c-intel"]]) === "holds" && Q["a-intel"].withUT === 523.881 && Q["a-intel"].without === 426.104 && Q["c-intel"].withUT === 526.25 && Q["c-intel"].without === 430.983 &&
        near(Q["a-intel"].ratio, 1.2295) && near(Q["c-intel"].ratio, 1.2210) && near(Q["a-gtx1080"].ratio, 1.1056) && near(Q["b-gtx1080"].ratio, 1.1064) && near(Q["b-intel"].ratio, 1.2333) &&
        G.h75([Q["a-gtx1080"], Q["b-gtx1080"]]) === "holds" && Math.max(Q["a-intel"].ratio, Q["c-intel"].ratio) < G.H75_RATIO);
    const parts = ["a-intel", "c-intel"].map((k) => { const l = R[k].gates.find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs").measured.find((x) => /^section 199: U_TQ in the chain -- accumU/.test(x));
        const v = (n) => +l.match(new RegExp(n + " ([\\d.]+) ms"))[1]; return { pack: v("packQF"), layers: v("ut0") + v("ut1") + v("ut2") + v("ut3"), twin: v("accumU"), hold: v("upholdQC"), fin: v("final"), add: v("accumU") + v("packQF") + v("ut0") + v("ut1") + v("ut2") + v("ut3") + v("upholdQC") - v("final") }; });
    ok("  the description: on the Intel's counting runs U_TQ adds 95-98 ms -- the pack 42.5-44.2, the layers 24.7-24.8, the twin 23.4-23.6, the upsample-hold-composite 20.7-20.9 for a final of 15.7-16.1 -- and the added passes are the whole difference",
        parts.every((x) => x.pack >= 42.4 && x.pack <= 44.2 && x.layers >= 24.7 && x.layers <= 24.8 && x.twin >= 23.4 && x.twin <= 23.61 && x.hold >= 20.7 && x.hold <= 20.91 && x.fin >= 15.6 && x.fin <= 16.1) &&
        ["a-intel", "c-intel"].every((k, i) => near(parts[i].add, Q[k].withUT - Q[k].without, 0.01)), parts.map((x) => x.add.toFixed(2)).join(", "));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i200 = reg.indexOf("## 200."), s200 = reg.slice(i200, reg.indexOf("\n## ", i200 + 1) > 0 ? reg.indexOf("\n## ", i200 + 1) : undefined);
    ok("  section 200 says H90 holds, which runs count and why, P1-P3 held, and that U_TQ goes into the Intel's chain through a net per GPU class -- which UTH_BY_ADAPTER and UT_NET_BY_ADAPTER now carry",
        i200 > 0 && /\*\*The verdict: H90 HOLDS\*\*/.test(s200) && /\*\*P1 HELD:\*\*/.test(s200) && /\*\*P2 HELD:\*\*/.test(s200) && /\*\*P3 HELD:\*\*/.test(s200) && /U_TQ goes into the Intel's chain/.test(s200) && /committed\s+unread/.test(s200) && /added 95-98 ms goes, in the counting runs/.test(s200) &&
        G.uthFor("win32/intel/gen-9") && G.utNetFor("win32/intel/gen-9") === G.UTQN_NET && G.utNetFor("win32/nvidia/pascal") === G.UTN_NET); // U_TQ until section 223, U_TH until section 216
}

console.log("\n10. SECTION 216: ROUND 97's VERDICT, RE-DERIVED FROM ITS COMMITTED REPORTS");
{
    const TR = await imp("render/timingRule.mjs");
    const rd = (k) => JSON.parse(fs.readFileSync(path.join(ENG, "render", `denoise-rig-s215-${k}-gtx1080.json`), "utf8")), near = (x, y, e = 5e-4) => Math.abs(x - y) < e;
    const R = { w: rd("w"), a: rd("a"), b: rd("b") }, Q = Object.fromEntries(Object.keys(R).map((k) => [k, G.readH97(R[k])])), U = Object.fromEntries(Object.keys(R).map((k) => [k, G.readH76(R[k])]));
    const C = TR.countRuns(["w", "a", "b"].map((k) => ({ letter: k, report: R[k] })));
    ok("!! the three 1080 reports at 3670a72d on Chromium 160, every gate green; by section 209's rule w is the warm-up, a and b count, and the runs stop at b",
        Object.keys(R).every((k) => R[k].commit.startsWith("3670a72d") && /Chromium 160\.0\.8195\.19/.test(R[k].browsers[0]) && R[k].gates.every((x) => x.ok) && TR.runOutcome(R[k]) === "counts" && Q[k].counts) &&
        C.warmup === "w" && C.counting.join() === "a,b" && C.complete && C.stopAt === "b" && C.notCounting.length === 0);
    ok("!! *** H97 HOLDS: the chain with U_TN over the chain 1.212 (39.102 / 32.254 ms) and 1.216 (38.905 / 31.983) in the counting runs, parity 1.781e-6 and 1.748e-7 in both; the warm-up's 1.213 does not count ***",
        G.h97([Q.a, Q.b]) === "holds" && Q.a.withUT === 39.102 && Q.a.without === 32.254 && Q.b.withUT === 38.905 && Q.b.without === 31.983 && near(Q.a.ratio, 1.2123) && near(Q.b.ratio, 1.2164) && near(Q.w.ratio, 1.2129) &&
        [Q.a, Q.b, Q.w].every((q) => q.input === 1.781e-6 && q.image === 1.748e-7 && q.parity === true) && Math.max(Q.a.ratio, Q.b.ratio) < G.H75_RATIO);
    const addN = ["a", "b"].map((k) => Q[k].withUT - Q[k].without), addH = ["a", "b"].map((k) => U[k].withUT - U[k].without);
    ok("  the description: U_TN adds 6.848 and 6.922 ms, U_TH 6.843 and 6.768 in the same runs (within 0.15 ms); U_TH's own ratio 1.219 and 1.213; the chain with U_TN over the chain with U_TH 1.028 and 1.009 (0.989 in w)",
        near(addN[0], 6.848, 0.002) && near(addN[1], 6.922, 0.002) && near(addH[0], 6.843, 0.002) && near(addH[1], 6.768, 0.002) && addN.every((x, i) => Math.abs(x - addH[i]) < 0.16) &&
        near(U.a.ratio, 1.2194) && near(U.b.ratio, 1.2128) && near(Q.a.overUTH, 1.0283) && near(Q.b.overUTH, 1.0087) && near(Q.w.overUTH, 0.9891),
        addN.map((x) => x.toFixed(3)).join(", ") + " vs " + addH.map((x) => x.toFixed(3)).join(", "));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i216 = reg.indexOf("## 216."), s216 = reg.slice(i216, reg.indexOf("\n## ", i216 + 1) > 0 ? reg.indexOf("\n## ", i216 + 1) : undefined);
    ok("  section 216 says H97 holds, which runs count, P1 held, P2 missed on U_TQ's figure (section 215's error, said), P3 missed in run a, and that the switch is Keith's call -- which he made on 2026-12-20: UT_NET_BY_ADAPTER names U_TN for the 1080 class",
        i216 > 0 && /\*\*The verdict: H97 HOLDS\*\*/.test(s216) && /\*\*P1 HELD:\*\*/.test(s216) && /\*\*P2 MISSED:\*\*/.test(s216) && /\*\*P3 MISSED in one counting run:\*\*/.test(s216) && /That 1\.106 was U_TQ's ratio on the 1080/.test(s216) &&
        /committed byte for\s+byte and unread \(129cc40a\)/.test(s216) && /The switch is Keith's\s+call/.test(s216) && /\| a \| 1\.781e-6 \| 1\.748e-7 \| 39\.102 ms \| 32\.254 ms \| \*\*1\.212\*\*/.test(s216) &&
        /\| b \| 1\.781e-6 \| 1\.748e-7 \| 38\.905 ms \| 31\.983 ms \| \*\*1\.216\*\*/.test(s216) && G.utNetFor("win32/nvidia/pascal") === G.UTN_NET && G.utNetFor("Windows/nvidia/pascal") === G.UTN_NET && reg.indexOf("## 217.") > i216);
}

console.log("\n11. SECTION 220: ROUND 99's VERDICT, RE-DERIVED FROM ITS COMMITTED REPORTS");
{
    const TR = await imp("render/timingRule.mjs");
    const rd = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "render", `denoise-rig-${f}-intel.json`), "utf8")), near = (x, y, e = 5e-4) => Math.abs(x - y) < e;
    const ks = ["w", "a", "b"], R = Object.fromEntries(ks.map((k) => [k, rd("s221-" + k)])), Q = Object.fromEntries(ks.map((k) => [k, G.readH99(R[k])])), D = Object.fromEntries(ks.map((k) => [k, G.readH90(R[k])]));
    const C = TR.countRuns(ks.map((k) => ({ letter: k, report: R[k] }))), old = rd("s219-w");
    ok("!! the three Intel reports at 006b7231 on Chromium 161, every gate green; by section 209's rule w is the warm-up, a and b count, and the runs stop at b; the report at 962b91d5 is red in the chain gate's three pilot rows alone (section 221)",
        ks.every((k) => R[k].commit.startsWith("006b7231") && /Chromium 161\.0\.8219\.4/.test(R[k].browsers[0]) && R[k].adapters.every((x) => x.software === false && /intel gen-9/.test(x.name)) && TR.runOutcome(R[k]) === "counts" && Q[k].counts) &&
        R.w.at < R.a.at && R.a.at < R.b.at && C.warmup === "w" && C.counting.join() === "a,b" && C.complete && C.stopAt === "b" && C.notCounting.length === 0 &&
        old.commit.startsWith("962b91d5") && TR.runOutcome(old) === "red" && old.gates.filter((x) => !x.ok).map((x) => x.gate).join() === "render/denoiseUpscaleGPU-selfcheck.mjs" &&
        old.gates.find((x) => !x.ok).fails.map((f) => (f.match(/round (\d+):/) || [])[1]).join() === "75,76,90");
    ok("!! *** H99 FAILS, on cost alone: the chain with U_TQN over the chain 1.2519 in run a (666.241 / 532.175 ms), over 1.25, and 1.2234 in b (498.229 / 407.234); parity 6.917e-7 and 2.127e-7 holds in both; b alone would have held ***",
        G.h97([Q.a, Q.b]) === "fails" && G.h97([Q.b]) === "holds" && Q.a.withUT === 666.241 && Q.a.without === 532.175 && Q.b.withUT === 498.229 && Q.b.without === 407.234 && near(Q.a.ratio, 1.25192, 1e-5) && near(Q.b.ratio, 1.22345, 1e-5) &&
        Q.a.ratio > G.H75_RATIO && near(Q.w.ratio, 1.22957, 1e-5) && ks.every((k) => Q[k].input === 6.917e-7 && Q[k].image === 2.127e-7 && Q[k].parity === true));
    ok("!! U_TQ in the same runs: 1.245 and 1.220 by ?ut=q, 1.254 and 1.217 by the page's default -- over 1.25 in one of run a's two drives; what U_TQN adds over what U_TQ adds 1.049 and 1.021 (P3, within 5 %); the warm-up between a and b (P4 missed)",
        near(Q.a.ratioUTQ, 1.24527, 1e-5) && near(Q.b.ratioUTQ, 1.22010, 1e-5) && near(Q.w.ratioUTQ, 1.23507, 1e-5) && near(D.a.ratio, 1.25426, 1e-5) && near(D.b.ratio, 1.21705, 1e-5) && near(D.w.ratio, 1.24652, 1e-5) &&
        near(Q.a.adds, 134.066, 2e-3) && near(Q.b.adds, 90.995, 2e-3) && near(Q.a.addsUTQ, 127.752, 2e-3) && near(Q.b.addsUTQ, 89.1, 2e-3) && near(Q.a.overUTQ, 1.0494, 1e-4) && near(Q.b.overUTQ, 1.0213, 1e-4) &&
        [Q.a, Q.b].every((q) => Math.abs(q.overUTQ - 1) <= 0.05) && Q.b.withUT < Q.w.withUT && Q.w.withUT < Q.a.withUT);
    // every drive of the two nets, off the section 199 and 219 lines: the ratio and the chain without a net, and each added pass
    const drives = ks.flatMap((k) => R[k].gates.find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs").measured.map((l) => {
        const m = l.match(/^section (?:199|219): (U_TQN?) in the chain -- (.*); the half-size chain with its history and U_TQN? ([\d.]+) ms, with its history ([\d.]+) ms/); if (!m) return null;
        const v = Object.fromEntries([...m[2].matchAll(/(\w+) ([\d.]+) ms/g)].map((x) => [x[1], +x[2]])); return { k, net: m[1], chain: +m[4], ratio: +m[3] / +m[4], adds: +m[3] - +m[4], pack: v.packQF, layers: v.ut0 + v.ut1 + v.ut2 + v.ut3, twin: v.accumU, hold: v.upholdQC - v.final }; }).filter(Boolean));
    const fast = drives.filter((x) => x.chain < 450), slow = drives.filter((x) => x.chain >= 450), P = (k) => drives.find((x) => x.k === k && x.net === "U_TQN");
    ok("  the description: nine drives, 1.217-1.223 where the chain took 405-410 ms and 1.230-1.254 where it took 486-575; what U_TQN adds is the pack (57.9, 41.6 ms -- the largest), the layers (35.0, 23.2), the twin (30.1, 21.7) and the hold over the final pass (11.1, 4.5)",
        drives.length === 9 && fast.length === 3 && slow.length === 6 && fast.every((x) => x.k === "b" && x.chain > 404 && x.chain < 411 && x.ratio > 1.2165 && x.ratio < 1.2235) && slow.every((x) => x.chain > 485 && x.chain < 576 && x.ratio > 1.2295 && x.ratio < 1.2545) &&
        near(P("a").pack, 57.881) && near(P("b").pack, 41.624) && near(P("a").layers, 34.972) && near(P("b").layers, 23.215) && near(P("a").twin, 30.143) && near(P("b").twin, 21.685) && near(P("a").hold, 11.07) && near(P("b").hold, 4.471) &&
        ["a", "b"].every((k) => { const x = P(k); return x.pack > x.layers && x.pack > x.twin && x.pack > x.hold && Math.abs(x.pack + x.layers + x.twin + x.hold - x.adds) < 0.01; }),
        drives.map((x) => `${x.k} ${x.net} ${x.chain.toFixed(0)} ${x.ratio.toFixed(3)}`).join("; "));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i220 = reg.indexOf("\n## 220. ") + 1, s220 = reg.slice(i220, reg.indexOf("\n## ", i220 + 1));
    ok("  section 220 says H99 fails on cost alone, that no run is added, U_TQ's two readings, P1 and P3 held, P2 and P4 missed, that U_TQN does not go in and the quarter pack is next (UT_NET_BY_ADAPTER kept U_TQ on the Intel until section 223)",
        i220 > reg.indexOf("\n## 219. ") && i220 < reg.indexOf("\n## 221. ") && /\*\*The verdict: H99 FAILS\*\*/.test(s220) && /so no run is added to change it/.test(s220) && /\| a \| 1\.245 \| \*\*1\.254\*\* \| 134\.066 ms \| 127\.752 ms \| 1\.049 \|/.test(s220) &&
        /\| a \| 6\.917e-7 \| 2\.127e-7 \| 666\.241 ms \| 532\.175 ms \| \*\*1\.252\*\* \(1\.2519\) \|/.test(s220) && /\| b \| 6\.917e-7 \| 2\.127e-7 \| 498\.229 ms \| 407\.234 ms \| \*\*1\.223\*\* \|/.test(s220) &&
        /\*\*P1 HELD:\*\*/.test(s220) && /\*\*P2 MISSED:\*\*/.test(s220) && /\*\*P3 HELD, by a hair in a:\*\*/.test(s220) && /\*\*P4 MISSED:\*\*/.test(s220) && /\*\*U_TQN does not go in by this round\.\*\*/.test(s220) && /\*\*The cost to cut next is the quarter pack,\*\*/.test(s220));
}

console.log("\n12. SECTION 223: ROUND 100's VERDICT, RE-DERIVED FROM ITS COMMITTED REPORTS");
{
    const TR = await imp("render/timingRule.mjs"), near = (x, y, e = 5e-4) => Math.abs(x - y) < e, ks = ["w", "a", "b"];
    const R = Object.fromEntries(ks.map((k) => [k, JSON.parse(fs.readFileSync(path.join(ENG, "render", `denoise-rig-s222-${k}-intel.json`), "utf8"))])), Q = Object.fromEntries(ks.map((k) => [k, G.readH100(R[k])]));
    const C = TR.countRuns(ks.map((k) => ({ letter: k, report: R[k] }))), rt = (q, sh) => q.qn.withs[sh] / q.qn.without;
    ok("!! the three Intel reports at 48f984d0 on Chromium 161, every gate green; w is the warm-up, a and b count, and the runs stop at b; each run's three quarter-size drives read back",
        ks.every((k) => R[k].commit.startsWith("48f984d0") && /Chromium 161\.0\.8219\.4/.test(R[k].browsers[0]) && R[k].adapters.every((x) => x.software === false && /intel gen-9/.test(x.name)) && TR.runOutcome(R[k]) === "counts" && Q[k].drives.map((d) => d.net + " " + d.by).join() === "U_TQ the default,U_TQ ?ut=q,U_TQN ?ut=qn") &&
        R.w.at < R.a.at && R.a.at < R.b.at && C.warmup === "w" && C.counting.join() === "a,b" && C.complete && C.stopAt === "b" && C.notCounting.length === 0);
    ok("!! the choice, from the warm-up alone: tile, 42.625 ms over its three drives against pixel's 43.490 and source's 56.004 -- and pixel the faster in w's ?ut=qn drive",
        G.chooseH100(Q.w) === "tile" && near(Q.w.packSum.tile, 42.625) && near(Q.w.packSum.pixel, 43.49) && near(Q.w.packSum.source, 56.004) && Q.w.qn.packs.pixel === 12.946 && Q.w.qn.packs.tile === 13.493);
    ok("!! *** H100 HOLDS for tile: the chain with U_TQN over the chain 1.1494 in run a (467.977 / 407.145 ms) and 1.1413 in b (486.625 / 426.373), both under 450 ms and so held to 1.22; parity 6.917e-7 and 2.127e-7 in both; the old pack read 1.212 and 1.202 there, inside 1.22 too ***",
        G.h100([Q.a, Q.b], "tile") === "holds" && Q.a.qn.withs.tile === 467.977 && Q.a.qn.without === 407.145 && Q.b.qn.withs.tile === 486.625 && Q.b.qn.without === 426.373 && near(rt(Q.a, "tile"), 1.14941, 1e-5) && near(rt(Q.b, "tile"), 1.14131, 1e-5) &&
        [Q.a, Q.b].every((q) => G.h100Limit(q.qn.without) === 1.22 && q.parity.tile.input === 6.917e-7 && q.parity.tile.image === 2.127e-7) && near(rt(Q.a, "ref"), 1.21167, 1e-5) && near(rt(Q.b, "ref"), 1.20186, 1e-5) && near(rt(Q.w, "ref"), 1.2115, 1e-4) && near(rt(Q.w, "tile"), 1.14329, 1e-5));
    const cd = [...Q.a.drives, ...Q.b.drives], uq = cd.filter((d) => d.net === "U_TQ").map((d) => d.withs.tile / d.without), rq = ["a", "b"].map((k) => Q[k].qn.packs.tile / Q[k].qn.packs.ref);
    ok("!! tile the fastest in every drive of both counting runs, by 0.89 to 1.87 ms over pixel, the three shapes 0.277 to 0.441 of the old pack; 0.314 and 0.304 in the ?ut=qn drives (P3 missed, low); U_TQ with tile 1.144, 1.138, 1.145, 1.137 (P5); what U_TQN adds 60.8 and 60.3 ms against 86.2 and 86.1",
        cd.length === 6 && cd.every((d) => d.packs.tile < d.packs.pixel && d.packs.pixel < d.packs.source && d.packs.source < d.packs.ref) && near(Math.min(...cd.map((d) => d.packs.pixel - d.packs.tile)), 0.893) && near(Math.max(...cd.map((d) => d.packs.pixel - d.packs.tile)), 1.872) &&
        near(Math.min(...cd.map((d) => d.packs.tile / d.packs.ref)), 0.277) && near(Math.max(...cd.map((d) => d.packs.source / d.packs.ref)), 0.4412) && near(rq[0], 0.3144) && near(rq[1], 0.3039) && rq.every((x) => x < 0.35) &&
        [1.14373, 1.13764, 1.1449, 1.13713].every((v, i) => near(uq[i], v, 1e-5)) && uq.every((x) => x < 1.22) && near(Q.a.qn.withs.tile - Q.a.qn.without, 60.832, 2e-3) && near(Q.b.qn.withs.tile - Q.b.qn.without, 60.252, 2e-3) && near(Q.a.qn.withs.ref - Q.a.qn.without, 86.182, 2e-3) && near(Q.b.qn.withs.ref - Q.b.qn.without, 86.066, 2e-3) &&
        ks.every((k) => R[k].gates.some((x) => (x.measured || []).some((l) => /^section 222: the packs' parity, .*bit for bit packQF's: packQP yes, packQS yes, packQT yes$/.test(l)))));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i223 = reg.indexOf("\n## 223. ") + 1, e223 = reg.indexOf("\n## ", i223 + 1), s223 = reg.slice(i223, e223 < 0 ? undefined : e223), UG = await imp("render/denoiseUpscaleGPU.mjs");
    ok("  section 223 says H100 holds for tile and gives both runs, that the old pack was inside the limit there too, P1, P2 and P5 held, P3 missed and P4 its range, and that the switch to U_TQN is Keith's call -- which Keith made on 2026-12-23: UT_NET_BY_ADAPTER names U_TQN for the Intel class -- and tile is the quarter pack in the code",
        i223 > reg.indexOf("\n## 222. ") && /\*\*The verdict: H100 HOLDS\*\* for tile/.test(s223) && /\| a \| 6\.917e-7 \| 2\.127e-7 \| 467\.977 ms \| 407\.145 ms \| \*\*1\.149\*\* \| 1\.212 \|/.test(s223) && /\| b \| 6\.917e-7 \| 2\.127e-7 \| 486\.625 ms \| 426\.373 ms \| \*\*1\.141\*\* \| 1\.202 \|/.test(s223) &&
        /Neither counting run was a slow one, and in both the old pack would have been within 1\.22 as well/.test(s223) && ["P1 HELD:", "P2 HELD:", "P3 MISSED, low:", "P4 HELD as to the verdict and MISSED the range, low:", "P5 HELD:"].every((t) => s223.includes(`**${t}**`)) && /\*\*The\n  switch is Keith's call\.\*\*/.test(s223) && UG.QUARTER_PACK === "tile" && G.utNetFor("win32/intel/gen-9") === G.UTQN_NET && G.utNetFor("Windows/intel/gen-9") === G.UTQN_NET);
}

console.log(`\n${fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"} (${Date.now() - t0} ms)` +
    "\nnot closed here: whether U_T fits a frame on a real GPU. That is section 163's rig runs.");
process.exit(fails ? 1 : 0);
