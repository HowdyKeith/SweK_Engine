// WebGLEngine/tools/ship/headToHead143.mjs -- Round H143 (brain/HEAD_TO_HEAD.md): skipping neurons at rest, as flysim does.
// GPU A (the kernel as it is), B (read the ring slot before exchanging it: exact), C (B + flysim's snap at 1e-6 mV); CPU F
// (stepCpu) and S (flysim's active set, stepCpuActive). On the real connectome with H142's sugar stimulus. The command is
// headToHead143Cmd.mjs, the gate headToHead143-selfcheck.mjs.
"use strict";
import * as L from "../../brain/lifShiuPort.mjs";
import { SUGAR_GRN_630, lookup } from "../../brain/flywireData.mjs";
import { RATE, SUGAR_FOUND } from "./headToHead142.mjs";
export { adapterIsHardware } from "./headToHead103.mjs";

export const STEPS = 10000, SEED = 0, EPS = 1e-6, WORTH_GPU = 0.8, WORTH_CPU = 0.5, CAP = 1 << 20;
const finite = (v) => { for (let i = 0; i < v.length; i++) if (!Number.isFinite(v[i])) return false; return true; };
/** How many spikes are in one list and not the other (lists of [t, i]). */
export function spikeDiff(x, y) {
    const key = (s) => s[0] * 4294967296 + s[1], a = new Set(x.map(key)), b = new Set(y.map(key));
    let d = 0; for (const k of a) if (!b.has(k)) d++; for (const k of b) if (!a.has(k)) d++; return d;
}
export const sameBits = (x, y) => { if (x.length !== y.length) return false; const a = new Uint32Array(x.buffer, x.byteOffset, x.length), b = new Uint32Array(y.buffer, y.byteOffset, y.length); for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };

/** The GPU arms' kernel options, as registered. */
export const GPU_ARMS = Object.freeze([["A", Object.freeze({})], ["B", Object.freeze({ skipLoad: true })], ["C", Object.freeze({ skipLoad: true, eps: EPS })]]);
/** Two runs are the same when their spikes are (step and neuron) and their final voltages are, bit for bit. */
export const sameRun = (x, y) => x.seen === y.seen && spikeDiff(x.spikes, y.spikes) === 0 && sameBits(x.v, y.v);

export async function readOn(dev, graph, { steps = STEPS, BufferUsage, MapMode, now = () => performance.now() } = {}) {
    const n = graph.net.n, sugar = lookup(graph.index, SUGAR_GRN_630), rate = new Float64Array(n); for (const i of sugar.found) rate[i] = RATE;
    const drive = L.inputsOf(n, { rate });
    const gpu = {};
    for (const [arm, o] of GPU_ARMS) {
        const g = L.makeLifGpu(dev, graph.net, { BufferUsage, MapMode, seed: SEED, cap: CAP, ...o }); g.setInputs(drive);
        const t0 = now(), r = await g.run(steps), ms = (now() - t0) / steps, s = await g.read(); g.destroy();
        gpu[arm] = { msPerStep: ms, spikes: r.spikes, seen: r.seen, v: s.v, finite: finite(s.v) };
    }
    const cpu = {};
    for (const [arm, fn] of [["F", (st) => L.stepCpu(graph.net, drive, st, steps, { seed: SEED })], ["S", (st) => L.stepCpuActive(graph.net, drive, st, steps, { seed: SEED, eps: EPS })]]) {
        const st = L.makeState(n, 36), t0 = now(); fn(st); const ms = (now() - t0) / steps;
        cpu[arm] = { msPerStep: ms, spikes: st.spikes, v: st.v, finite: finite(st.v), activeFraction: st.activeSum === undefined ? 1 : st.activeSum / (steps * n) };
    }
    const sum = (x) => ({ msPerStep: x.msPerStep, spikes: x.seen ?? x.spikes.length, finite: x.finite, ...(x.activeFraction !== undefined ? { activeFraction: x.activeFraction } : {}) });
    return { n, steps, sugar: { found: sugar.found.length }, overCap: ["A", "B", "C"].some((k) => gpu[k].seen > CAP),
             bEqualsA: sameRun(gpu.B, gpu.A),
             diffCA: spikeDiff(gpu.C.spikes, gpu.A.spikes), diffSF: spikeDiff(cpu.S.spikes, cpu.F.spikes),
             arms: { A: sum(gpu.A), B: sum(gpu.B), C: sum(gpu.C), F: sum(cpu.F), S: sum(cpu.S) } };
}

export function checks(r, { adapterName, hardware, data }) {
    return [
        { name: "1 H142's data checks 1 and 2 pass, and the adapter is hardware", ok: !!data && data.hashesOk === true && data.wholeCounts === true && r.n === 138639 && r.sugar.found === SUGAR_FOUND && !!hardware, detail: `${adapterName}; ${r.sugar.found} sugar` },
        { name: "2 B equals A bit for bit (spikes and final voltages)", ok: r.bEqualsA === true && !r.overCap },
        { name: "3 every voltage finite", ok: Object.values(r.arms).every((a) => a.finite) },
    ];
}
export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const a = r.arms, gpu = a.C.msPerStep / a.A.msPerStep, cpu = a.S.msPerStep / a.F.msPerStep, worth = gpu <= WORTH_GPU || cpu <= WORTH_CPU, same = r.diffCA === 0 && r.diffSF === 0;
    return { weighed: true, verdict: `${worth ? "WORTH IT" : "NOT WORTH IT"}; ${same ? "SAME SPIKES" : `SNAP MOVES SPIKES (${r.diffCA} on the GPU, ${r.diffSF} on the CPU)`}`, gpuRatio: gpu, cpuRatio: cpu, worth, same };
}
export function report(r) {
    if (r.notRun) return [`[h143] NOT RUN: ${r.notRun}`];
    const a = r.arms, out = [`[h143] adapter ${r.adapter}${r.smoke ? " (SMOKE, not the round)" : ""}; ${r.n} neurons, ${r.steps} steps, ${r.sugar.found} sugar GRNs at ${RATE} Hz`];
    for (const k of ["A", "B", "C", "F", "S"]) out.push(`[h143] ${k}: ${a[k].msPerStep.toFixed(4)} ms/step, ${a[k].spikes} spikes${a[k].activeFraction !== undefined ? `, ${(100 * a[k].activeFraction).toFixed(3)}% of neuron-steps integrated` : ""}`);
    out.push(`[h143] B/A ${(a.B.msPerStep / a.A.msPerStep).toFixed(3)}, C/A ${(a.C.msPerStep / a.A.msPerStep).toFixed(3)}, S/F ${(a.S.msPerStep / a.F.msPerStep).toFixed(3)}; spikes moved by the snap: ${r.diffCA} (GPU), ${r.diffSF} (CPU)`);
    for (const c of r.checks || []) out.push(`[h143]   ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? " -- " + c.detail : ""}`);
    if (r.verdict) out.push(`[h143] VERDICT: ${r.verdict.verdict}`);
    return out;
}
