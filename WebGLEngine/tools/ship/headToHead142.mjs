// WebGLEngine/tools/ship/headToHead142.mjs -- Round H142 (brain/HEAD_TO_HEAD.md): do the sugar GRNs drive MN9 in the real
// connectome, as in Shiu et al. 2024? The run (readOn), the checks, the verdict and the report; the command is
// headToHead142Cmd.mjs (it fetches the data onto the rig, outside the tree), the gate headToHead142-selfcheck.mjs.
"use strict";
import * as L from "../../brain/lifShiuPort.mjs";
import { SUGAR_GRN_630, MN9, V783_NEURONS, lookup } from "../../brain/flywireData.mjs";

export const RATE = 150, TRIALS = 30, STEPS = 10000, AGREE_STEPS = 1000, REPRODUCED_HZ = 20, SUGAR_FOUND = 20, CAP = 1 << 20;
const finite = (v) => { for (let i = 0; i < v.length; i++) if (!Number.isFinite(v[i])) return false; return true; };

/** graph: { ids, index, net } (brain/flywireData.connectomeFrom). opts: { trials, steps, agreeSteps, BufferUsage, MapMode, now }. */
export async function readOn(dev, graph, { trials = TRIALS, steps = STEPS, agreeSteps = AGREE_STEPS, BufferUsage, MapMode, now = () => performance.now() } = {}) {
    const n = graph.net.n, sugar = lookup(graph.index, SUGAR_GRN_630), mn9 = lookup(graph.index, [MN9.left, MN9.right]);
    const sugarSet = new Set(sugar.found), rate = new Float64Array(n); for (const i of sugar.found) rate[i] = RATE;
    const drive = L.inputsOf(n, { rate }), none = L.inputsOf(n, {});
    const g = L.makeLifGpu(dev, graph.net, { BufferUsage, MapMode, seed: 0, cap: CAP }); g.setInputs(drive);
    // agreement: trial 0's first agreeSteps on the GPU and on the CPU reference
    const ga = await g.run(agreeSteps), st = L.makeState(n, 36); L.stepCpu(graph.net, drive, st, agreeSteps, { seed: 0 });
    const overCap = ga.seen > CAP;
    const agree = !overCap && ga.spikes.length === st.spikes.length && ga.spikes.every((s, j) => s[0] === st.spikes[j][0] && s[1] === st.spikes[j][1]);
    const agreement = { steps: agreeSteps, gpuSpikes: ga.seen, cpuSpikes: st.spikes.length, same: agree, overCap };
    // the trials
    const seconds = steps * L.LIF_PARAMS.dt_ms / 1000, perTrial = [], sum = new Float64Array(n);
    for (let s = 0; s < trials; s++) {
        g.reset(s); const t0 = now(), r = await g.run(steps), ms = now() - t0;
        let fired = 0; for (let i = 0; i < n; i++) { sum[i] += r.counts[i]; if (r.counts[i] > 0) fired++; }
        perTrial.push({ seed: s, mn9: mn9.found.map((i) => r.counts[i] / seconds), spikes: r.seen, fired, ms });
    }
    const vTrials = finite((await g.read()).v);
    // the control: nothing driven
    g.setInputs(none); g.reset(0); const c = await g.run(steps), vControl = finite((await g.read()).v); g.destroy();
    const top = [...sum.keys()].filter((i) => !sugarSet.has(i) && sum[i] > 0).sort((a, b) => sum[b] - sum[a] || a - b).slice(0, 20)
        .map((i) => ({ index: i, id: graph.ids[i], hz: sum[i] / trials / seconds }));
    return { n, rows: graph.rows ?? graph.net.E, sugar: { found: sugar.found.length, missing: sugar.missing }, mn9: { found: mn9.found.length, missing: mn9.missing },
             agreement, trials: perTrial, control: { spikes: c.seen }, top, finite: vTrials && vControl && finite(st.v), steps, trialSeconds: seconds };
}

const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
export const mn9Rate = (r) => mean(r.trials.flatMap((t) => t.mn9));
export const sideRates = (r) => [0, 1].map((k) => mean(r.trials.map((t) => t.mn9[k] ?? 0)));

export function checks(r, data) {
    return [
        { name: "1 both files match their pins, 138,639 neurons, every weight a whole signed count", ok: !!data && data.hashesOk === true && r.n === V783_NEURONS && data.wholeCounts === true, detail: data ? `${r.n} neurons, ${r.rows} connections` : "no data" },
        { name: `2 exactly ${SUGAR_FOUND} of the ${SUGAR_GRN_630.length} sugar ids and both MN9 ids found`, ok: r.sugar.found === SUGAR_FOUND && r.mn9.found === 2, detail: `${r.sugar.found} sugar (missing ${r.sugar.missing.join(", ") || "none"}), ${r.mn9.found} MN9` },
        { name: "3 the control (nothing driven) has no spike at all", ok: r.control.spikes === 0, detail: `${r.control.spikes} spikes` },
        { name: `4 the first ${r.agreement.steps} steps: the GPU's spikes equal the CPU's`, ok: r.agreement.same === true, detail: `${r.agreement.gpuSpikes} GPU / ${r.agreement.cpuSpikes} CPU${r.agreement.overCap ? " (over the record's cap)" : ""}` },
        { name: "5 every voltage finite", ok: r.finite === true },
    ];
}
export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const hz = mn9Rate(r);
    return { weighed: true, verdict: hz >= REPRODUCED_HZ ? "REPRODUCED" : "NOT REPRODUCED", mn9Hz: hz };
}
export function report(r) {
    if (r.notRun) return [`[h142] NOT RUN: ${r.notRun}`];
    const out = [`[h142] adapter ${r.adapter}${r.smoke ? " (SMOKE, not the round)" : ""}; ${r.n} neurons, ${r.rows} connections; sugar ${r.sugar.found} found, MN9 ${r.mn9.found} found`];
    const [lh, rh] = sideRates(r), sd = Math.sqrt(mean(r.trials.map((t) => (mean(t.mn9) - mn9Rate(r)) ** 2)));
    out.push(`[h142] MN9 over ${r.trials.length} trials of ${r.trialSeconds} s: ${mn9Rate(r).toFixed(1)} Hz mean (left ${lh.toFixed(1)}, right ${rh.toFixed(1)}; trial sd ${sd.toFixed(1)})`);
    out.push(`[h142] neurons that fired at all, per trial: ${mean(r.trials.map((t) => t.fired)).toFixed(0)} (${(100 * mean(r.trials.map((t) => t.fired)) / r.n).toFixed(3)}% of the brain); ${mean(r.trials.map((t) => t.ms)).toFixed(0)} ms per trial`);
    out.push(`[h142] most active non-sugar neurons (Hz): ${r.top.slice(0, 20).map((x) => `${x.id} ${x.hz.toFixed(0)}`).join(", ")}`);
    for (const c of r.checks || []) out.push(`[h142]   ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? " -- " + c.detail : ""}`);
    if (r.verdict) out.push(`[h142] VERDICT: ${r.verdict.verdict}`);
    return out;
}
