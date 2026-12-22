// WebGLEngine/tools/ship/headToHead141.mjs -- Round H141 (brain/HEAD_TO_HEAD.md): the whole-brain fly model (brain/lifShiuWgsl.mjs)
// on a real card. The run (readOn), the checks, the verdict and the report; the command is headToHead141Cmd.mjs, the gate
// headToHead141-selfcheck.mjs. A random graph the size of FlyWire v783; no connectome data.
"use strict";
import * as L from "../../brain/lifShiuPort.mjs";
export { adapterIsHardware } from "./headToHead103.mjs";

export const SIZE = Object.freeze({ n: 138639, E: 15000000, seed: 1 });
export const RATE = 150, DRIVES = Object.freeze([1000, 100, 10]);   // every 1,000th, 100th, 10th neuron driven
export const AGREE = Object.freeze({ every: 100, steps: 180, seed: 7 });
export const WARM = 180, TIMED = 1800, REAL_TIME_MS = 0.1, AGREE_DV = 1e-3, MIN_SPIKES = 500;

export const driveOf = (n, every) => L.inputsOf(n, { rate: Array.from({ length: n }, (_, i) => (i % every === 0 ? RATE : 0)) });
const finite = (v) => { for (let i = 0; i < v.length; i++) if (!Number.isFinite(v[i])) return false; return true; };

/** Runs the round on `dev` (a GPUDevice). opts: { size, warm, timed, agreeSteps, BufferUsage, MapMode, now }. */
export async function readOn(dev, { size = SIZE, warm = WARM, timed = TIMED, agreeSteps = AGREE.steps, BufferUsage, MapMode, now = () => performance.now() } = {}) {
    const net = L.randomNet(size.n, size.E, { seed: size.seed }), go = { BufferUsage, MapMode, cap: 1 << 20 };
    // agreement: the GPU at 18 steps per dispatch against the CPU reference
    const inA = driveOf(size.n, AGREE.every), g = L.makeLifGpu(dev, net, { ...go, seed: AGREE.seed }); g.setInputs(inA);
    const out = await g.run(agreeSteps), gs = await g.read(); g.destroy();
    const st = L.makeState(size.n, 36); L.stepCpu(net, inA, st, agreeSteps, { seed: AGREE.seed });
    let firstDiff = null; const nS = Math.max(out.spikes.length, st.spikes.length);
    for (let j = 0; j < nS; j++) { const a = out.spikes[j], b = st.spikes[j]; if (!a || !b || a[0] !== b[0] || a[1] !== b[1]) { firstDiff = { at: j, gpu: a || null, cpu: b || null }; break; } }
    let dv = 0; for (let i = 0; i < size.n; i++) dv = Math.max(dv, Math.abs(gs.v[i] - st.v[i]));
    const agreement = { steps: agreeSteps, gpuSpikes: out.seen, cpuSpikes: st.spikes.length, firstDiff, maxDv: dv, finite: finite(gs.v) && finite(st.v) };
    // timing: each drive level from rest, warm then timed in one run() call
    async function timeArm(every, chunk) {
        const t = L.makeLifGpu(dev, net, { ...go, seed: 3, chunk }); t.setInputs(driveOf(size.n, every));
        await t.run(warm); const t0 = now(); const r = await t.run(timed), ms = (now() - t0) / timed, s = await t.read(); t.destroy();
        return { every, chunk: t.K, msPerStep: ms, spikesPerStep: r.seen / timed, finite: finite(s.v) };
    }
    const timing = [];
    for (const every of DRIVES) timing.push(await timeArm(every, null));
    timing.push(await timeArm(AGREE.every, 1));
    return { size: { ...size }, agreement, timing, warm, timed };
}

export function checks(r, adapterName, hardware) {
    const a = r.agreement || {}, t = r.timing || [];
    return [
        { name: "1 the adapter is hardware", ok: !!hardware, detail: adapterName || "none" },
        { name: "2 every voltage finite after every arm", ok: !!a.finite && t.length === 4 && t.every((x) => x.finite) },
        { name: `3 the agreement arm has at least ${MIN_SPIKES} spikes`, ok: a.cpuSpikes >= MIN_SPIKES, detail: `${a.cpuSpikes} CPU spikes` },
    ];
}
export const agrees = (r) => !!r.agreement && r.agreement.firstDiff === null && r.agreement.gpuSpikes === r.agreement.cpuSpikes && r.agreement.maxDv <= AGREE_DV;
export const armOf = (r, every, chunk) => (r.timing || []).find((x) => x.every === every && x.chunk === chunk);
export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const main = armOf(r, AGREE.every, 18), rt = main.msPerStep <= REAL_TIME_MS;
    return { weighed: true, verdict: `${agrees(r) ? "AGREES" : "DIFFERS"}; ${rt ? "REAL TIME" : `SLOWER THAN REAL TIME (${(main.msPerStep / REAL_TIME_MS).toFixed(1)}x)`}`, agrees: agrees(r), realTime: rt };
}
export function report(r) {
    if (r.notRun) return [`[h141] NOT RUN: ${r.notRun}`];
    if (!r.agreement) return [`[h141] NOT RUN: the adapter (${r.adapter}) is not hardware (H103's rule); nothing measured`];
    const a = r.agreement, out = [`[h141] adapter ${r.adapter}${r.smoke ? " (SMOKE, not the round)" : ""}; ${r.size.n} neurons, ${r.size.E} connections`];
    out.push(`[h141] agreement over ${a.steps} steps: ${a.gpuSpikes} GPU / ${a.cpuSpikes} CPU spikes, max dv ${a.maxDv.toExponential(2)} mV${a.firstDiff ? `, first difference at spike ${a.firstDiff.at}: GPU ${JSON.stringify(a.firstDiff.gpu)} CPU ${JSON.stringify(a.firstDiff.cpu)}` : ""}`);
    for (const t of r.timing) out.push(`[h141] drive 1/${t.every}, ${t.chunk} step(s) per dispatch: ${t.msPerStep.toFixed(4)} ms/step (${(t.msPerStep / REAL_TIME_MS).toFixed(2)}x real time), ${t.spikesPerStep.toFixed(1)} spikes/step`);
    for (const c of r.checks || []) out.push(`[h141]   ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? " -- " + c.detail : ""}`);
    if (r.verdict) out.push(`[h141] VERDICT: ${r.verdict.verdict}`);
    return out;
}
