// WebGLEngine/brain/lifShiuWgsl-selfcheck.mjs -- gate for brain/lifShiuWgsl.mjs, the Shiu et al. 2024 whole-brain LIF model on WebGPU.
// No connectome data: every network here is synthetic, and rows 3-5 have closed-form answers.
//
// Why one dispatch may run K <= L steps with no barrier between neurons, given a ring of M >= K + L slots. A spike at step t is
// written to slot (t + L) mod M and read at step t + L. Within a dispatch covering steps [T, T + K):
//   (a) nothing written in it is read in it: t + L >= T + L >= T + K, so every read lands in a later dispatch (needs K <= L);
//   (b) no write lands in a slot another thread may still read in it: the slot (t + L) mod M is read in this dispatch only at a
//       step t' in [T, T + K) with t' = t + L - jM; j = 0 is t' >= T + K (no), j >= 1 needs t + L - M >= T, i.e. M <= t + L - T
//       <= K - 1 + L, which M >= K + L rules out.
// Integer counts in the ring make the sums independent of the order threads add them in, so GPU and CPU agree on spikes exactly.
//
// Sabotages (2026-12-17, scratch worktree, one at a time; all red by name):
//   S1 a from tau instead of t_mbr -> 1, 3, 4.  S2 WGSL refractory does not freeze g -> 8.  S3 WGSL hash constant changed -> 8.
//   S4 CPU activated neurons keep the refractory period -> 5.  S5 WGSL spike lands one step early -> 7, 8, 9.  S6 chunk 19 allowed -> 9.
//   S7 a ring of L slots allowed -> 6b.  S8 binding-limit check removed -> 6c.  S9 WGSL inhibition loses its sign -> 7, 8.
//   S10 WGSL silencing ignored -> 7.  S11 CPU resets to threshold, not v_rst -> 3, 4, 7, 8.  S12 WGSL refractory one step short -> 7, 8.
//   Row 10 (reset), added with H142: R1 reset leaves the ring -> 10. R2 reset keeps the old seed -> 10.
//   Rows 6d and 11 (H143): sabotages V10-V14, logged in tools/ship/headToHead143-selfcheck.mjs, all red by name here.
//   Rows 13-14 (H166, Brian2's rule, 2026-12-18): P1 CPU spike sets r = rfc (no max 1) -> 14 at first; after row 13's net gained
//   neurons resting above v_rst -> 13, 14.  P2 kernel spike sets r = q.z -> 14.  P3 CPU keeps arrivals while refractory -> 13, 14.
//   P4 active stepper kicks unconditionally -> GREEN at first: driven neurons have rfc 0, so r is at most 1 and the reset wipes the
//   kick. Row 13c (a driven neuron with a 5-step refractory period) added -> 13c.  P5 kernel keeps arrivals while refractory -> 14.
"use strict";
import * as L from "./lifShiuWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "../tools/ship/headlessGpu.mjs";

let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
console.log("lifShiuWgsl-selfcheck -- the Shiu whole-brain LIF model on WebGPU\n");

const P = L.LIF_PARAMS, K = L.constantsOf();
ok("1 the model's constants: flysim's LIFParams, and a, b, c, the 18-step delay, the 22-step refractory period and the 68.75 mV Poisson kick",
   P.v_0 === -52 && P.v_rst === -52 && P.v_th === -45 && P.t_mbr === 20 && P.tau === 5 && P.t_rfc === 2.2 && P.t_dly === 1.8 && P.w_syn === 0.275 && P.f_poi === 250 && P.dt_ms === 0.1 && Object.isFrozen(P) &&
   K.a === Math.exp(-0.1 / 20) && K.c === Math.exp(-0.1 / 5) && K.b === (5 / (5 - 20)) * (K.c - K.a) && K.L === 18 && K.rfc === 22 && K.poiW === 68.75,
   `a ${K.a}, b ${K.b}, c ${K.c}, L ${K.L}, rfc ${K.rfc}, kick ${K.poiW}`);

// 2. the counter hash and the Poisson threshold
{
    let sum = 0, same = true; const N = 100000;
    for (let i = 0; i < N; i++) { const h = L.hash3(7, i >>> 4, i & 15); sum += h / 4294967296; same = same && h === L.hash3(7, i >>> 4, i & 15) && Number.isInteger(h) && h >= 0 && h < 4294967296; }
    const differ = L.hash3(1, 2, 3) !== L.hash3(1, 3, 2) && L.hash3(1, 2, 3) !== L.hash3(2, 2, 3) && L.hash3(0, 0, 0) !== L.hash3(0, 0, 1);
    const thr = L.thresholdOf(150), good = same && differ && Math.abs(sum / N - 0.5) < 0.005 && thr === Math.floor(0.015 * 4294967296) && L.thresholdOf(0) === 0;
    ok("2 the hash is a deterministic u32 of (seed, step, neuron), mean 0.5 over 1e5 draws, and 150 Hz is a threshold of 0.015 of 2^32", good, `mean ${(sum / N).toFixed(4)}, 150 Hz -> ${thr}`);
}

const run = (net, opts, steps, M = 36, seed = 0) => { const st = L.makeState(net.n, M); L.stepCpu(net, L.inputsOf(net.n, opts), st, steps, { seed }); return st; };
// The exact solution after each step: step t ends at time (t + 1) dt.
const firstStepOver = (fn, from = 0) => { for (let m = from; m < 100000; m++) if (fn((m + 1) * P.dt_ms) > P.v_th) return m; return -1; };
// 3. one neuron under a steady drive: the closed-form charging curve, the first spike, and the period with the refractory pause
{
    const I = 10, rest = P.v_0 + I, vt = (t) => rest + (P.v_0 - rest) * Math.exp(-t / P.t_mbr);
    const net = L.buildNet(1, [], [], []), st = L.makeState(1, 36), inp = L.inputsOf(1, { iExt: [I] });
    L.stepCpu(net, inp, st, 100); const v100 = st.v[0];
    L.stepCpu(net, inp, st, 500);
    const first = firstStepOver(vt), second = first + K.rfc + 1 + first;   // frozen 22 steps, then the same curve from the reset (-52 = v_0)
    const good = Math.abs(v100 - vt(10)) < 1e-4 && st.spikes.length >= 2 && st.spikes[0][0] === first && st.spikes[1][0] === second && first === 240;
    ok("3 one neuron at I_ext = 10 mV: v after 10 ms within 1e-4 mV of the closed form, the first spike at the first step past 24.08 ms (step 240), the second 263 steps later", good,
       `v(10 ms) ${v100} vs ${vt(10).toFixed(6)}, spikes at ${st.spikes.slice(0, 2).map((s) => s[0]).join(", ")} vs ${first}, ${second}`);
}
// 4. a chain A -> B: the delay, the double-exponential response, an inhibitory synapse and silencing
{
    const resp = (g0) => (t) => P.v_0 + g0 * (P.tau / (P.tau - P.t_mbr)) * (Math.exp(-t / P.tau) - Math.exp(-t / P.t_mbr));
    const chain = (count) => L.buildNet(2, [0], [1], [count]);
    const ex = run(chain(200), { iExt: [10, 0] }, 500), sA = ex.spikes.find((s) => s[1] === 0)[0], sB = (ex.spikes.find((s) => s[1] === 1) || [-1])[0];
    // B's g jumps at step sA + 18 (after that step's integration), so its curve runs from the end of that step
    const g0 = 200 * P.w_syn, mB = firstStepOver((t) => resp(g0)(t - P.dt_ms)) ;
    const inh = L.makeState(2, 36), inpI = L.inputsOf(2, { iExt: [10, 0] }); let vMin = 0;
    L.stepCpu(chain(-200), inpI, inh, sA + K.L + 1); for (let s = sA + K.L + 1; s < 503 + K.L; s++) { L.stepCpu(chain(-200), inpI, inh, 1); vMin = Math.min(vMin, inh.v[1]); }
    // the dip is read until A's second spike (step 503) reaches B; after that a second dip stacks on the first
    const tPk = Math.log(P.t_mbr / P.tau) * P.tau * P.t_mbr / (P.t_mbr - P.tau), exactMin = resp(-g0)(tPk);
    const sil = run(chain(200), { iExt: [10, 0], silenced: [1, 0] }, 300), silFlat = sil.v[1] === -52 && !sil.spikes.some((s) => s[1] === 1) && sil.spikes.some((s) => s[1] === 0);
    const good = sA === 240 && sB === sA + K.L + mB && inh.spikes.every((s) => s[1] === 0) && Math.abs(vMin - exactMin) < 2e-3 && silFlat;
    ok("4 a chain A -> B (200 synapses): B fires 18 steps plus the closed-form rise after A; with the synapse inhibitory B never fires and dips to the closed-form minimum (within 2e-3 mV, sampled on the grid); with A silenced B stays at rest",
       good, `A ${sA}, B ${sB} vs ${sA + K.L + mB}; inhibitory min ${vMin.toFixed(4)} vs ${exactMin.toFixed(4)}; silenced flat ${silFlat}`);
}
// 5. Poisson activation: each draw under the threshold forces a spike (68.75 mV >> 7), and an activated neuron is never refractory
{
    const net = L.buildNet(3, [], [], []), steps = 5000, rate = [150, 0, 2000], st = run(net, { rate }, steps, 36, 11);
    const thr = rate.map((r) => L.thresholdOf(r)), want = [0, 1, 2].map((i) => { let c = 0; for (let t = 0; t < steps; t++) if (thr[i] && L.hash3(11, t, i) < thr[i]) c++; return c; });
    const good = [0, 1, 2].every((i) => st.counts[i] === want[i]) && want[0] > 50 && want[2] > want[0] && st.counts[1] === 0;
    ok("5 Poisson activation: every draw under the threshold is a spike (150 Hz and 2 kHz over 0.5 s), none at 0 Hz", good, `counts ${[...st.counts].join("/")} vs draws ${want.join("/")}`);
}
// 6. the ring's size does not change the answer on the CPU (L + 1 slots, as flysim, against 36)
{
    const net = L.randomNet(300, 6000, { seed: 3 }), opts = { rate: Array.from({ length: 300 }, (_, i) => (i % 10 === 0 ? 150 : 0)) };
    const a = run(net, opts, 800, K.L + 1, 5), b = run(net, opts, 800, 36, 5);
    const same = a.spikes.length === b.spikes.length && a.spikes.every((s, j) => s[0] === b.spikes[j][0] && s[1] === b.spikes[j][1]) && a.v.every((x, i) => x === b.v[i]);
    ok("6 on a random 300-neuron net, a ring of L + 1 slots (flysim's) and of 36 give the same spikes and the same voltages, bit for bit", same && a.spikes.length > 100, `${a.spikes.length} spikes`);
    let refused = ""; try { run(net, opts, 10, K.L); } catch (e) { refused = e.message; }
    ok("6b a ring shorter than L + 1 slots is refused", /at least L \+ 1/.test(refused), refused);
}

// 6c. a network over the device's binding limit is refused before any buffer is made (a fake device: no GPU needed)
{
    let made = 0, refused = ""; const fake = { limits: { maxStorageBufferBindingSize: 1000 }, createBuffer() { made++; return {}; } };
    try { L.makeLifGpu(fake, L.randomNet(10, 200, { seed: 2 }), { BufferUsage: { STORAGE: 1, COPY_DST: 2, COPY_SRC: 4, UNIFORM: 8 } }); } catch (e) { refused = e.message; }
    ok("6c a synapse list larger than the device's storage binding limit (1,600 bytes against 1,000) is refused before any buffer is made", /needs a 1600-byte storage binding, over this device's 1000/.test(refused) && made === 0, refused || `made ${made} buffers`);
}

// 6d. flysim's active-set step (H143): with no snap it is stepCpu exactly; with the snap it integrates less and keeps the chain's timing.
//     Driven 1,000 steps, then 5,000 undriven: a neuron hit once takes about 2,760 steps (ln 1e6 x 20 ms) to come within 1e-6 mV of rest, so a shorter run snaps nothing.
{
    const net = L.randomNet(400, 4000, { seed: 8 }), opts = { rate: Array.from({ length: 400 }, (_, i) => (i % 40 === 0 ? 150 : 0)) }, inp = L.inputsOf(400, opts);
    const f0 = L.makeState(400, 36), s0 = L.makeState(400, 36), s6 = L.makeState(400, 36);
    const quiet = L.inputsOf(400, {});   // 1,000 steps driven, then 5,000 with the drive off: the network falls silent and decays
    for (const [x, fn] of [[f0, (st, i, k) => L.stepCpu(net, i, st, k, { seed: 3 })], [s0, (st, i, k) => L.stepCpuActive(net, i, st, k, { seed: 3, eps: 0 })], [s6, (st, i, k) => L.stepCpuActive(net, i, st, k, { seed: 3, eps: 1e-6 })]]) { fn(x, inp, 1000); fn(x, quiet, 5000); }
    const same = (x, y) => x.spikes.length === y.spikes.length && x.spikes.every((q, j) => q[0] === y.spikes[j][0] && q[1] === y.spikes[j][1]) && x.v.every((v, i) => v === y.v[i]);
    const chain = L.buildNet(2, [0], [1], [200]), ci = L.inputsOf(2, { iExt: [10, 0] }), cs = L.makeState(2, 36); L.stepCpuActive(chain, ci, cs, 500, { eps: 1e-6 });
    const bSpike = (cs.spikes.find((q) => q[1] === 1) || [-1])[0];
    ok("6d the active-set step: at eps 0 it is stepCpu bit for bit; at eps 1e-6 it integrates fewer neuron-steps once the drive stops, gives the same spikes here and voltages within 1e-5 mV; a neuron with input in flight is woken on time (the chain's B still fires at step 301)",
       same(f0, s0) && f0.spikes.length === s6.spikes.length && f0.spikes.every((q, j) => q[0] === s6.spikes[j][0] && q[1] === s6.spikes[j][1]) && s6.v.every((v, i) => Math.abs(v - f0.v[i]) < 1e-5) && s6.activeSum < 0.9 * 6000 * 400 && s0.activeSum > s6.activeSum && bSpike === 301,
       `${(100 * s6.activeSum / (6000 * 400)).toFixed(1)}% of neuron-steps at 1e-6, ${(100 * s0.activeSum / (6000 * 400)).toFixed(1)}% at 0; chain B at ${bSpike}`);
}

// 13. Shiu's own rule (rules: "brian2", H166): the port's counter form equals H165's stepBrian2 (Brian2's order and last-spike refractory
//     test, held to Brian2 spike for spike there) on a random net; the active-set step equals it; an unknown rule is refused.
{
    const n = 400, net = L.randomNet(n, 9000, { seed: 13, maxCount: 60, inhibitory: 0.2 }), rate = Array.from({ length: n }, (_, i) => (i < 20 ? 150 : 0));
    const iExt = Array.from({ length: n }, (_, i) => (i % 9 === 0 ? 3 : 0));   // some driven neurons rest above v_rst: the step after a spike matters
    const inp = L.inputsOf(n, { rate, iExt }), go = (fn, o) => { const st = L.makeState(n, 64); fn(net, inp, st, 2500, { seed: 6, ...o }); return st; };
    const H = await import("../tools/ship/headToHead165.mjs");
    const ref = go(H.stepBrian2, {}), b2 = go(L.stepCpu, { rules: "brian2" }), act0 = go(L.stepCpuActive, { rules: "brian2", eps: 0 }), act6 = go(L.stepCpuActive, { rules: "brian2" }), port = go(L.stepCpu, {});
    const eq = (x, y) => x.spikes.length === y.spikes.length && x.spikes.every((q, j) => q[0] === y.spikes[j][0] && q[1] === y.spikes[j][1]);
    let refused = ""; try { go(L.stepCpu, { rules: "brain2" }); } catch (e) { refused = e.message; }
    let refusedA = ""; try { go(L.stepCpuActive, { rules: "x" }); } catch (e) { refusedA = e.message; }
    ok("13 the Brian2 rule: stepCpu equals H165's stepBrian2 spike for spike (400 neurons, 2,500 steps) and fires less than the port's rule; stepCpuActive equals it bit for bit at eps 0 and spike for spike at 1e-6; a misspelt rule is refused",
       eq(b2, ref) && b2.spikes.length > 1000 && b2.spikes.length < port.spikes.length && eq(act0, b2) && act0.v.every((x, i) => x === b2.v[i]) && eq(act6, b2) && /rules must be/.test(refused) && /rules must be/.test(refusedA),
       `${b2.spikes.length} spikes (port rule ${port.spikes.length}); refused: ${refused}`);
    const one = L.buildNet(1, [], [], []), drv = L.inputsOf(1, { rate: [1e7] }), st1 = L.makeState(1, 64); L.stepCpu(one, drv, st1, 8, { seed: 1, rules: "brian2" });
    const pst = L.makeState(1, 64); L.stepCpu(one, drv, pst, 8, { seed: 1 });
    ok("13b a neuron kicked every step: Brian2's rule fires it on steps 1, 3, 5, 7 (kicked after the threshold; frozen the step after it fires), the port's on every step",
       st1.spikes.map((q) => q[0]).join() === "1,3,5,7" && pst.spikes.map((q) => q[0]).join() === "0,1,2,3,4,5,6,7", `${st1.spikes.map((q) => q[0])} / ${pst.spikes.map((q) => q[0])}`);
    // 13c: the same neuron with a 5-step refractory period. Kicks during refractoriness must be dropped by BOTH steppers
    // (H166 sabotage P4, an unconditional kick in the active stepper, was invisible with rfc <= 1: the reset wipes it).
    const drv5 = L.inputsOf(1, { rate: [1e7] }); drv5.rfc[0] = 5;
    const p5 = L.makeState(1, 64), a5 = L.makeState(1, 64);
    L.stepCpu(one, drv5, p5, 20, { seed: 1, rules: "brian2" }); L.stepCpuActive(one, drv5, a5, 20, { seed: 1, rules: "brian2", eps: 0 });
    const t5 = p5.spikes.map((q) => q[0]).join(), u5 = a5.spikes.map((q) => q[0]).join();
    ok("13c the same neuron with a 5-step refractory period: both Brian2 steppers drop the kicks it gets while frozen (fires 1, 7, 13, 19)",
       t5 === "1,7,13,19" && u5 === t5, `${t5} / ${u5}`);
}

const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): rows 7-9 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__lifGateInstance = inst;
    const adapter = await inst.requestAdapter(), dev = await adapter.requestDevice();
    const gpuOpts = { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode };
    const sameSpikes = (x, y) => x.length === y.length && x.every((s, j) => s[0] === y[j][0] && s[1] === y[j][1]);
    const maxDiff = (x, y) => { let d = 0; for (let i = 0; i < x.length; i++) d = Math.max(d, Math.abs(x[i] - y[i])); return d; };
    async function both(net, opts, steps, { seed = 0, chunk = null } = {}) {
        const g = L.makeLifGpu(dev, net, { ...gpuOpts, seed, chunk }); g.setInputs(L.inputsOf(net.n, opts));
        const out = await g.run(steps), s = await g.read(); g.destroy();
        const c = run(net, opts, steps, 36, seed);
        return { gpu: out, gs: s, cpu: c };
    }
    // 7. the closed-form cases on the GPU
    {
        const cases = [["one neuron", L.buildNet(1, [], [], []), { iExt: [10] }, 600], ["chain", L.buildNet(2, [0], [1], [200]), { iExt: [10, 0] }, 600],
                       ["inhibitory", L.buildNet(2, [0], [1], [-200]), { iExt: [10, 0] }, 600], ["silenced", L.buildNet(2, [0], [1], [200]), { iExt: [10, 0], silenced: [1, 0] }, 600]];
        const bad = [];
        for (const [name, net, opts, steps] of cases) { const r = await both(net, opts, steps); if (!sameSpikes(r.gpu.spikes, r.cpu.spikes) || maxDiff(r.gs.v, r.cpu.v) > 1e-4 || r.gs.t !== steps) bad.push(`${name}: ${r.gpu.spikes.length}/${r.cpu.spikes.length} spikes, dv ${maxDiff(r.gs.v, r.cpu.v)}`); }
        ok("7 on the GPU the closed-form cases (one neuron, a chain, inhibition, silencing) fire on exactly the CPU's steps, voltages within 1e-4 mV", !bad.length, bad.join("; ") || "4 cases");
    }
    // 8. a random net with Poisson drive: the hash, the ring and the atomics against the CPU
    {
        const n = 2000, net = L.randomNet(n, 60000, { seed: 9 }), opts = { rate: Array.from({ length: n }, (_, i) => (i % 20 === 0 ? 150 : 0)), iExt: Array.from({ length: n }, (_, i) => (i % 7 === 0 ? 4 : 0)) };
        const r = await both(net, opts, 600, { seed: 4 });
        const countsSame = r.cpu.counts.every((c, i) => c === r.gpu.counts[i]);
        ok("8 a random net (2,000 neurons, 60,000 synapses, a 20th Poisson-driven at 150 Hz, a 7th depolarised): the GPU's spikes are the CPU's, step and neuron, and the voltages within 1e-3 mV",
           sameSpikes(r.gpu.spikes, r.cpu.spikes) && countsSame && r.gpu.seen === r.cpu.spikes.length && r.cpu.spikes.length > 500 && maxDiff(r.gs.v, r.cpu.v) < 1e-3,
           `${r.gpu.seen} GPU / ${r.cpu.spikes.length} CPU spikes, counts same ${countsSame}, max dv ${maxDiff(r.gs.v, r.cpu.v).toExponential(2)}`);
    }
    // 9. steps per dispatch: 1 and 18 give the same run; 19 is refused
    {
        const n = 1000, net = L.randomNet(n, 30000, { seed: 21 }), opts = { rate: Array.from({ length: n }, (_, i) => (i % 25 === 0 ? 200 : 0)) };
        const a = await both(net, opts, 360, { seed: 2, chunk: 1 }), b = await both(net, opts, 360, { seed: 2, chunk: 18 }), c7 = await both(net, opts, 360, { seed: 2, chunk: 7 });
        let refused = ""; try { L.makeLifGpu(dev, net, { ...gpuOpts, chunk: 19 }); } catch (e) { refused = e.message; }
        const good = sameSpikes(a.gpu.spikes, b.gpu.spikes) && sameSpikes(c7.gpu.spikes, b.gpu.spikes) && a.gs.v.every((x, i) => x === b.gs.v[i]) && a.gpu.spikes.length > 200 && /chunk must be 1\.\.18/.test(refused);
        ok("9 one step per dispatch, 7 and 18 give the same spikes and the same voltages bit for bit; 19 (more than the delay) is refused", good, `${a.gpu.spikes.length} spikes; refused: ${refused}`);
    }
    // 11. the kernel's two options (H143): reading the slot first is exact; the snap is only in the text when asked for
    {
        const n = 2000, net = L.randomNet(n, 60000, { seed: 9 }), opts = { rate: Array.from({ length: n }, (_, i) => (i % 20 === 0 ? 150 : 0)) };
        const go = async (o) => { const g = L.makeLifGpu(dev, net, { ...gpuOpts, seed: 4, ...o }); g.setInputs(L.inputsOf(n, opts)); const r = await g.run(600), s = await g.read(); g.destroy(); return { r, s }; };
        const A = await go({}), B = await go({ skipLoad: true }), C = await go({ skipLoad: true, eps: 1e-6 });
        const text = L.lifWgsl({ skipLoad: true, eps: 1e-6 });
        ok("11 reading the ring slot before exchanging it gives the plain kernel's spikes and voltages bit for bit; the snap gives the same spikes here; the default text has neither, the options' text has both",
           sameSpikes(A.r.spikes, B.r.spikes) && A.s.v.every((x, i) => x === B.s.v[i]) && sameSpikes(A.r.spikes, C.r.spikes) && A.r.spikes.length > 500 &&
           L.LIF_WGSL === L.lifWgsl() && !/atomicLoad|abs\(g\)/.test(L.LIF_WGSL) && /atomicLoad\(&ring\[slot\]\) != 0/.test(text) && /abs\(g\) < 9\.99999997/.test(text),
           `${A.r.spikes.length} spikes`);
    }
    // 10. reset(): a run after reset is a fresh model's run, on the seed given
    {
        const n = 1500, net = L.randomNet(n, 40000, { seed: 31 }), opts = { rate: Array.from({ length: n }, (_, i) => (i % 15 === 0 ? 150 : 0)) };
        const g = L.makeLifGpu(dev, net, { ...gpuOpts, seed: 5 }); g.setInputs(L.inputsOf(n, opts));
        await g.run(250); g.reset(9); const again = await g.run(250), s = await g.read(); g.destroy();
        const fresh = await both(net, opts, 250, { seed: 9 });
        ok("10 reset(9) after 250 steps on seed 5, then 250 steps: the spikes, counts and voltages of a fresh model on seed 9, bit for bit, and t restarts at 0",
           sameSpikes(again.spikes, fresh.gpu.spikes) && again.counts.every((c, i) => c === fresh.gpu.counts[i]) && s.v.every((x, i) => x === fresh.gs.v[i]) && s.t === 250 && again.spikes.length > 100,
           `${again.spikes.length} spikes`);
    }
    // 14. the kernel under the Brian2 rule (H166), plain and with both options, against stepCpu under it
    {
        const n = 2000, net = L.randomNet(n, 60000, { seed: 9 }), opts = { rate: Array.from({ length: n }, (_, i) => (i % 20 === 0 ? 150 : 0)), iExt: Array.from({ length: n }, (_, i) => (i % 7 === 0 ? 4 : 0)) };
        const go = async (o) => { const g = L.makeLifGpu(dev, net, { ...gpuOpts, seed: 4, rules: "brian2", ...o }); g.setInputs(L.inputsOf(n, opts)); const r = await g.run(600), s = await g.read(); g.destroy(); return { r, s }; };
        const cst = L.makeState(n, 36); L.stepCpu(net, L.inputsOf(n, opts), cst, 600, { seed: 4, rules: "brian2" });
        const A = await go({}), B = await go({ skipLoad: true }), C = await go({ skipLoad: true, eps: 1e-6 }), portRun = await both(net, opts, 600, { seed: 4 });
        let refused = ""; try { L.lifWgsl({ rules: "brain2" }); } catch (e) { refused = e.message; }
        ok("14 the kernel under the Brian2 rule: spikes are stepCpu's under it, step and neuron, voltages within 1e-3 mV; reading the slot first and the snap change no spike; it differs from the port's rule; a misspelt rule is refused",
           sameSpikes(A.r.spikes, cst.spikes) && A.r.spikes.length > 500 && maxDiff(A.s.v, cst.v) < 1e-3 && sameSpikes(B.r.spikes, cst.spikes) && sameSpikes(C.r.spikes, cst.spikes)
           && !sameSpikes(A.r.spikes, portRun.gpu.spikes) && /rules must be/.test(refused) && L.lifWgsl() === L.LIF_WGSL,
           `${A.r.spikes.length} GPU / ${cst.spikes.length} CPU (port rule ${portRun.gpu.spikes.length})`);
    }
}
// 12. (sabotage W1, setInputs no longer wakes sleeping neurons -> 12 red by name) makeLifCpu (fly-brain.html's CPU engine): chunked runs give the one-call active-set spikes, and a drive switched on mid-run
//     reaches neurons the active set had put to sleep -- against stepCpu switched at the same step
{
    const n = 3000, net = L.randomNet(n, 120000, { seed: 5 }), none = L.inputsOf(n, {}), on = L.inputsOf(n, { rate: Array.from({ length: n }, (_, i) => (i % 50 === 0 ? 150 : 0)) });
    const m = L.makeLifCpu(net, { seed: 2 }); m.setInputs(on); const got = []; for (let k = 0; k < 4; k++) got.push(...(await m.run(45)).spikes);
    const one = L.makeState(n, 36); L.stepCpuActive(net, on, one, 180, { seed: 2 });
    const w = L.makeLifCpu(net, { seed: 3 }); w.setInputs(none); const late = [...(await w.run(300)).spikes]; w.setInputs(on); late.push(...(await w.run(300)).spikes);
    const ref = L.makeState(n, 36); L.stepCpu(net, none, ref, 300, { seed: 3 }); L.stepCpu(net, on, ref, 300, { seed: 3 });
    const eq = (x, y) => x.length === y.length && x.every((q, j) => q[0] === y[j][0] && q[1] === y[j][1]);
    ok("12 makeLifCpu: four chunked runs give the one-call active-set spikes exactly, and a drive switched on after 300 quiet steps gives stepCpu's spikes exactly",
       eq(got, one.spikes) && got.length > 0 && eq(late, ref.spikes) && late.length > 0 && late[0][0] >= 300, `${got.length} / ${late.length} spikes`);
}
console.log(fails ? `\nlifShiuWgsl-selfcheck: ${fails} FAILED` : "\nlifShiuWgsl-selfcheck: all checks pass");
exitCleanly(fails ? 1 : 0);
