// WebGLEngine/tools/ship/headToHead141-selfcheck.mjs -- gate for Round H141 (tools/ship/headToHead141.mjs and its command).
// The registered constants, the checks and the verdict on hand-made readings (each boundary both sides), the report, and a
// small real run on this box's GPU (the structure of a reading, and GPU = CPU on a 6,000-neuron graph).
// Sabotages (2026-12-17, scratch worktree, one at a time; all red by name): T1 real time at 0.2 ms -> 1, 3, 4. T2 strict bound -> 3.
//   T3 real time read off the 1-step arm -> 3, 4. T4 agreement ignores voltages -> 3. T5 spike floor strict -> 2. T6 the 1-step arm
//   runs at 18 -> 6. T7 the CPU on another seed -> 6. T8 the smoke size always -> 5. T9 report drops the checks -> 4. T10 the warm-up
//   timed -> 5b (added for it: a fake clock cannot see where it is read). T11 the hardware check ignored -> 2, 3. T12 drives reordered -> 1, 6.
"use strict";
import fs from "node:fs";
import * as H from "./headToHead141.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
console.log("headToHead141-selfcheck -- the fly model on a real card\n");
const J = JSON.stringify;

ok("1 the registered run: 138,639 neurons, 15,000,000 connections (seed 1), drives 1/1000, 1/100, 1/10 at 150 Hz, agreement 180 steps at 1/100 seed 7, 180 warm + 1,800 timed, real time 0.1 ms/step, dv 1e-3, 500 spikes",
   J(H.SIZE) === J({ n: 138639, E: 15000000, seed: 1 }) && J(H.DRIVES) === "[1000,100,10]" && H.RATE === 150 && J(H.AGREE) === J({ every: 100, steps: 180, seed: 7 }) &&
   H.WARM === 180 && H.TIMED === 1800 && H.REAL_TIME_MS === 0.1 && H.AGREE_DV === 1e-3 && H.MIN_SPIKES === 500);

const arm = (every, chunk, ms) => ({ every, chunk, msPerStep: ms, spikesPerStep: 5, finite: true });
const good = (o = {}) => ({ size: H.SIZE, agreement: { steps: 180, gpuSpikes: 900, cpuSpikes: 900, firstDiff: null, maxDv: 0, finite: true, ...(o.agreement || {}) },
                            timing: o.timing || [arm(1000, 18, 0.05), arm(100, 18, 0.08), arm(10, 18, 0.2), arm(100, 1, 0.5)] });
const V = (r, hw = true) => H.verdictOf(r, H.checks(r, "x", hw));
{
    const c = H.checks(good(), "NVIDIA", true), bad = [H.checks(good(), "swiftshader", false)[0].ok, H.checks(good({ agreement: { finite: false } }), "x", true)[1].ok,
        H.checks(good({ timing: [arm(1000, 18, 1), { ...arm(100, 18, 1), finite: false }, arm(10, 18, 1), arm(100, 1, 1)] }), "x", true)[1].ok, H.checks(good({ timing: [arm(1000, 18, 1)] }), "x", true)[1].ok,
        H.checks(good({ agreement: { cpuSpikes: 499 } }), "x", true)[2].ok];
    ok("2 the checks: all pass on a good reading; a software adapter, a non-finite agreement or timing arm, a missing arm, and 499 spikes each fail their own check; 500 spikes passes",
       c.every((x) => x.ok) && bad.every((x) => x === false) && H.checks(good({ agreement: { cpuSpikes: 500 } }), "x", true)[2].ok, J(bad));
}
{
    const v = V(good()), rt1 = V(good({ timing: [arm(1000, 18, 1), arm(100, 18, 0.1), arm(10, 18, 1), arm(100, 1, 0.01)] })), rt2 = V(good({ timing: [arm(1000, 18, 0.01), arm(100, 18, 0.1001), arm(10, 18, 0.01), arm(100, 1, 0.01)] }));
    const d1 = V(good({ agreement: { firstDiff: { at: 3, gpu: [1, 2], cpu: [1, 3] } } })), d2 = V(good({ agreement: { maxDv: 1.1e-3 } })), d3 = V(good({ agreement: { gpuSpikes: 901 } })), d4 = V(good({ agreement: { maxDv: 1e-3 } }));
    ok("3 the verdict: AGREES and REAL TIME at 0.080; real time read off the 1/100 arm at 18 steps per dispatch (0.100 yes, 0.1001 no at 1.0x, other arms ignored); a first difference, dv 1.1e-3 or a spike-count mismatch is DIFFERS, dv 1e-3 is AGREES; a failed check is NOT WEIGHED",
       v.verdict === "AGREES; REAL TIME" && rt1.realTime === true && rt2.verdict === "AGREES; SLOWER THAN REAL TIME (1.0x)" && !d1.agrees && !d2.agrees && !d3.agrees && d4.agrees && V(good(), false).verdict === "NOT WEIGHED" && V(good(), false).weighed === false,
       [v.verdict, rt2.verdict, d1.verdict].join(" | "));
}
{
    const r = { ...good(), adapter: "NVIDIA GeForce GTX 1080", checks: H.checks(good(), "x", true), verdict: V(good()) }, lines = H.report(r);
    const nr = H.report({ round: "H141", adapter: "swiftshader" }), ns = H.report({ notRun: "no webgpu" });
    ok("4 the report names the adapter, the agreement, each of the four arms in ms per step and as a multiple of real time, each check and the verdict; a software adapter and a missing GPU each say NOT RUN",
       lines.length === 1 + 1 + 4 + 3 + 1 && /GTX 1080/.test(lines[0]) && /0\.0800 ms\/step \(0\.80x real time\)/.test(lines.join("\n")) && /VERDICT: AGREES; REAL TIME/.test(lines.at(-1)) &&
       /NOT RUN: the adapter \(swiftshader\) is not hardware/.test(nr[0]) && /NOT RUN: no webgpu/.test(ns[0]), lines.length + " lines");
}
{
    const src = fs.readFileSync(new URL("./headToHead141Cmd.mjs", import.meta.url), "utf8");
    const lib = fs.readFileSync(new URL("./headToHead141.mjs", import.meta.url), "utf8");
    ok("5b the clock starts after the warm-up and stops before the read-back of voltages (a fake clock cannot see where it is read, so the source is checked)",
       /await t\.run\(warm\); const t0 = now\(\); const r = await t\.run\(timed\), ms = \(now\(\) - t0\) \/ timed, s = await t\.read\(\)/.test(lib));
    ok("5 the command measures nothing on a software adapter unless asked, runs the registered size otherwise (the small size only under --allow-software), and writes the smoke to its own file",
       /if \(!hw && !SMOKE\) \{ write\(\{ round: "H141", adapter: name, smoke: false \}\)/.test(src) && /\.\.\.\(SMOKE \? \{ size: \{ n: 20000/.test(src) && /SMOKE \? "head-to-head141-smoke\.json" : "head-to-head141\.json"/.test(src));
}
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): row 6 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h141GateInstance = inst;
    const dev = await (await inst.requestAdapter()).requestDevice();
    let t = 0; const clock = () => (t += 1);   // a fake clock: every arm's timed run reads exactly 1 / timed ms per step
    const r = await H.readOn(dev, { size: { n: 6000, E: 300000, seed: 1 }, warm: 18, timed: 90, agreeSteps: 90, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, now: clock });
    ok("6 a real run on this box (6,000 neurons): the four arms in the registered order (1/1000, 1/100, 1/10 at 18 steps per dispatch, then 1/100 at 1), each timed over its own run call, and the GPU's spikes equal the CPU's",
       J(r.timing.map((x) => [x.every, x.chunk])) === "[[1000,18],[100,18],[10,18],[100,1]]" && r.timing.every((x) => x.msPerStep === 1 / 90 && x.finite) && H.agrees(r) && r.agreement.cpuSpikes > 50 && r.timing[2].spikesPerStep > r.timing[0].spikesPerStep,
       `${r.agreement.gpuSpikes}/${r.agreement.cpuSpikes} spikes; spikes/step ${r.timing.map((x) => x.spikesPerStep.toFixed(2)).join(", ")}`);
}
console.log(fails ? `\nheadToHead141-selfcheck: ${fails} FAILED` : "\nheadToHead141-selfcheck: all checks pass");
exitCleanly(fails ? 1 : 0);
