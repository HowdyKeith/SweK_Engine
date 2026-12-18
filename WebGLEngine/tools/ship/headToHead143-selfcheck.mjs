// WebGLEngine/tools/ship/headToHead143-selfcheck.mjs -- gate for Round H143 (tools/ship/headToHead143.mjs and its command).
// The registered constants, the spike difference, the checks and the verdict on hand-made readings (each boundary both sides),
// the report, the command's guards, and a small real run on a hand-wired graph carrying the real sugar ids (no connectome data).
// Sabotages (2026-12-17, scratch worktree, one at a time): V1 GPU bar 0.85 -> 1, 4. V2 strict CPU bar -> 4. V3 GPU moved spikes ignored
//   -> 4. V4 B against A on spikes only and V5 C without the snap went 0 red at first (a real run gives the same answer either way):
//   row 2b added (the comparison and the arms' options, checked directly), and both then went red on 2b. V6 S without the active set
//   -> 7. V7 the hardware check ignored -> 3. V8 a one-sided spike difference -> 2. V9 a software adapter measured -> 6.
//   In brain/lifShiuWgsl-selfcheck.mjs: V10 no wake on a spike, V11 a snap with input in flight, V12 driven neurons let sleep -> 6d;
//   V13 the read-first kernel never exchanging, V14 the snap always in the text -> 11.
"use strict";
import fs from "node:fs";
import * as H from "./headToHead143.mjs";
import * as L from "../../brain/lifShiuPort.mjs";
import { SUGAR_GRN_630 } from "../../brain/flywireData.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
console.log("headToHead143-selfcheck -- skipping neurons at rest\n");
const J = JSON.stringify;

ok("1 the registered run: 10,000 steps on seed 0, the snap at 1e-6 mV, worth it at C <= 0.8 A or S <= 0.5 F",
   H.STEPS === 10000 && H.SEED === 0 && H.EPS === 1e-6 && H.WORTH_GPU === 0.8 && H.WORTH_CPU === 0.5);
{
    const v = new Float32Array([1, 2, 3]), v2 = new Float32Array([1, 2, 3]), w = new Float32Array([1, 2, 3]); w[1] = Math.fround(2 + 2 ** -22);   // one bit off
    const z = new Float32Array([0, 2, 3]), nz = new Float32Array([-0, 2, 3]), run = (vv, spikes = [[1, 2]], seen = 1) => ({ v: vv, spikes, seen });
    ok("2b the same run: spikes and final voltages bit for bit (one bit off in one voltage, 0 against -0, a moved spike and a different spike count each differ); the GPU arms are A plain, B reading first, C reading first with the snap at 1e-6",
       H.sameRun(run(v), run(v2)) && !H.sameRun(run(v), run(w)) && !H.sameRun(run(z), run(nz)) && !H.sameRun(run(v), run(v2, [[1, 3]])) && !H.sameRun(run(v), run(v2, [[1, 2]], 2)) &&
       J(H.GPU_ARMS) === J([["A", {}], ["B", { skipLoad: true }], ["C", { skipLoad: true, eps: 1e-6 }]]));
}
ok("2 the spike difference counts what is in one list and not the other, by step and neuron (order does not matter)",
   H.spikeDiff([[1, 2], [3, 4]], [[3, 4], [1, 2]]) === 0 && H.spikeDiff([[1, 2]], [[1, 3]]) === 2 && H.spikeDiff([[1, 2], [5, 6]], [[1, 2]]) === 1 && H.spikeDiff([[2, 1]], [[1, 2]]) === 2 && H.spikeDiff([], []) === 0);

const arm = (ms, extra = {}) => ({ msPerStep: ms, spikes: 100, finite: true, ...extra });
const good = (o = {}) => ({ n: 138639, steps: 10000, sugar: { found: 20 }, overCap: false, bEqualsA: true, diffCA: 0, diffSF: 0,
                            arms: { A: arm(1), B: arm(0.9), C: arm(0.9), F: arm(4, { activeFraction: 1 }), S: arm(3, { activeFraction: 0.05 }) }, ...o });
const CTX = { adapterName: "NVIDIA", hardware: true, data: { hashesOk: true, wholeCounts: true } };
{
    const fl = [H.checks(good(), { ...CTX, hardware: false })[0], H.checks(good(), { ...CTX, data: null })[0], H.checks(good({ n: 5 }), CTX)[0], H.checks(good({ sugar: { found: 19 } }), CTX)[0],
                H.checks(good({ bEqualsA: false }), CTX)[1], H.checks(good({ overCap: true }), CTX)[1], H.checks(good({ arms: { ...good().arms, S: arm(1, { finite: false }) } }), CTX)[2]];
    ok("3 the checks pass on a good reading; software, no data, the wrong neuron count, 19 sugar ids, B not equal to A, a spike record over its cap and a non-finite arm each fail their own",
       H.checks(good(), CTX).every((c) => c.ok) && fl.every((c) => !c.ok), J(fl.map((c) => c.ok)));
}
{
    const V = (arms, o = {}) => H.verdictOf(good({ arms: { ...good().arms, ...arms }, ...o }), H.checks(good(), CTX));
    const g8 = V({ C: arm(0.8), S: arm(3) }), g81 = V({ C: arm(0.8001), S: arm(3) }), c5 = V({ C: arm(1), S: arm(2) }), c51 = V({ C: arm(1), S: arm(2.0004) });
    const mv = V({ C: arm(0.5) }, { diffCA: 3, diffSF: 0 }), mv2 = V({}, { diffCA: 0, diffSF: 1 });
    ok("4 the verdict: C at 0.8 A is WORTH IT, 0.8001 is not; S at 0.5 F is WORTH IT, 0.5001 is not; any moved spike on either side is SNAP MOVES SPIKES with both counts; a failed check is NOT WEIGHED",
       g8.worth && !g81.worth && c5.worth && !c51.worth && g8.verdict === "WORTH IT; SAME SPIKES" && g81.verdict === "NOT WORTH IT; SAME SPIKES" &&
       mv.verdict === "WORTH IT; SNAP MOVES SPIKES (3 on the GPU, 0 on the CPU)" && !mv2.same && H.verdictOf(good(), H.checks(good({ bEqualsA: false }), CTX)).verdict === "NOT WEIGHED",
       [g81.verdict, mv.verdict].join(" | "));
}
{
    const r = { ...good(), adapter: "GTX 1080", checks: H.checks(good(), CTX), verdict: H.verdictOf(good(), H.checks(good(), CTX)) }, lines = H.report(r);
    ok("5 the report gives every arm's ms per step and spikes, the active fraction for F and S, the three ratios and the moved spikes, each check and the verdict; NOT RUN says why",
       lines.length === 1 + 5 + 1 + 3 + 1 && /S: 3\.0000 ms\/step, 100 spikes, 5\.000% of neuron-steps integrated/.test(lines.join("\n")) && /B\/A 0\.900, C\/A 0\.900, S\/F 0\.750/.test(lines[6]) &&
       /VERDICT: NOT WORTH IT; SAME SPIKES/.test(lines.at(-1)) && H.report({ notRun: "x" })[0] === "[h143] NOT RUN: x");
}
{
    const src = fs.readFileSync(new URL("./headToHead143Cmd.mjs", import.meta.url), "utf8");
    ok("6 the command measures nothing on a software adapter unless it is a smoke, fetches the data with the repository named, writes NOT RUN with the reason when the data fails, and a smoke to its own file",
       /if \(!hw && !SMOKE\) \{ write\(\{ round: "H143", notRun:/.test(src) && /ensureData\(\{ repoRoot: path\.resolve\(ENG, "\.\."\)/.test(src) && /notRun: "the FlyWire data: " \+ e\.message/.test(src) && /SMOKE \? "head-to-head143-smoke\.json"/.test(src));
}
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): row 7 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h143GateInstance = inst;
    const dev = await (await inst.requestAdapter()).requestDevice();
    const n = 600, ids = Array.from({ length: n }, (_, i) => String(900000000000000000n + BigInt(i)));
    SUGAR_GRN_630.forEach((id, k) => (ids[k] = id));
    const net = L.randomNet(n, 9000, { seed: 6, maxCount: 6 }), graph = { ids, index: new Map(ids.map((id, i) => [id, i])), net };
    let t = 0; const clock = () => (t += 1);
    const r = await H.readOn(dev, graph, { steps: 1500, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, now: clock });
    ok("7 a real run on a 600-neuron graph carrying the 21 sugar ids: all five arms timed over their own steps, B equal to A bit for bit, F integrating every neuron-step and S fewer, spikes counted on every arm",
       J(Object.keys(r.arms)) === '["A","B","C","F","S"]' && Object.values(r.arms).every((a) => a.msPerStep === 1 / 1500 && a.finite && a.spikes > 50) && r.bEqualsA && r.sugar.found === 21 &&
       r.arms.F.activeFraction === 1 && r.arms.S.activeFraction < 1 && r.arms.A.spikes === r.arms.F.spikes && Number.isInteger(r.diffCA) && Number.isInteger(r.diffSF),
       `${r.arms.A.spikes} spikes; S integrated ${(100 * r.arms.S.activeFraction).toFixed(1)}%; moved ${r.diffCA}/${r.diffSF}`);
}
console.log(fails ? `\nheadToHead143-selfcheck: ${fails} FAILED` : "\nheadToHead143-selfcheck: all checks pass");
exitCleanly(fails ? 1 : 0);
