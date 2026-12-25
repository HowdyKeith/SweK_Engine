// WebGLEngine/tools/ship/headToHead163.mjs -- Round H163 (brain/HEAD_TO_HEAD.md): where the right-LB3b runaway starts (cumulative k),
// whether it needs the sugar, whether it happens at 75 Hz and in H158's right-side arms, and whether our fast stepper agrees with the plain
// reference port on it. Annotations are H153's pin (cite Schlegel et al. 2024, Dorkenwald et al. 2024, Matsliah et al. 2024, Berg et al.
// 2026, Tastekin et al. 2026). The command is headToHead163Cmd.mjs.
import fs from "node:fs";
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";
import { RIG_H142 } from "./headToHead144.mjs";
import { ofTypes, parseAnnotations, TYPES } from "./headToHead158.mjs";

export const STEPS = 10000, HZ = 150, LOW_HZ = 75, SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
const SUGAR_FOUND = 20;
export const RIGHT_LB3B = 12, H158_R = 44;
export const RUNAWAY_X = 5, SLICE = 1000;
const SHIU_MN9 = "720575940660219265";
export { RIG_H142, parseAnnotations };

export function h162Reference(file = new URL("../../brain/rig-results/head-to-head162.json", import.meta.url)) {
    const d = JSON.parse(fs.readFileSync(file, "utf8"));
    const order = [...d.singles].sort((a, b) => b.spikes - a.spikes || (a.id < b.id ? -1 : 1)).map((s) => s.id);
    return { order, baseSpikes: d.base.spikes, k1: d.singles.find((s) => s.id === order[0]).spikes, k12: d.veto.spikes };
}

/** Spike counts per neuron from both steppers over `steps` for one input and seed; and how many neurons differ. */
export function compareSteppers(net, inp, { steps = SLICE, seed = 0, ref = L.stepCpu, fast = L.stepCpuActive } = {}) {
    const a = L.makeState(net.n, 36), b = L.makeState(net.n, 36);
    ref(net, inp, a, steps, { seed }); fast(net, inp, b, steps, { seed });
    let differ = 0, totA = 0, totB = 0;
    for (let i = 0; i < net.n; i++) { totA += a.counts[i]; totB += b.counts[i]; if (a.counts[i] !== b.counts[i]) differ++; }
    return { differ, spikesRef: totA, spikesActive: totB };
}

export function readOn(graph, ann, { steps = STEPS, seeds = SEEDS, hz = HZ, lowHz = LOW_HZ, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9, ref = h162Reference(), slice = SLICE, log = null } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sug = F.lookup(graph.index, sugar).found;
    const rB = ofTypes(ann, graph.index, "right", ["LB3b"]).ids, R44 = ofTypes(ann, graph.index, "right", TYPES).ids.map((id) => graph.index.get(id));
    const ordered = ref.order.map((id) => graph.index.get(id)).filter((i) => i !== undefined);
    const at = (list, r = hz) => { const x = new Float64Array(n); for (const i of list) x[i] = r; return x; };
    const o = { steps, step, ml, mr }, leftHz = (a) => a.trials.reduce((q, t) => q + t[0], 0) * 1e4 / steps / (a.trials.length || 1);
    const arm = (rate, label) => {
        let total = 0;
        const a = armOf(graph, rate, [], seeds, { ...o, onCounts: (c) => { for (let i = 0; i < n; i++) total += c[i]; } });
        if (log) log(`  ${label}: shiu ${a.shiu}, spikes/trial ${total / seeds.length}`);
        return { ...a, other: leftHz(a), spikes: total / seeds.length };
    };
    const base = arm(at(sug), "base"), cumulative = {};
    for (let k = 2; k <= 11; k++) cumulative[k] = arm(at([...sug, ...ordered.slice(0, k)]), "k=" + k);
    const rIdx = rB.map((id) => graph.index.get(id));
    const out = { n, sugarFound: sug.length, rightLB3b: rB.length, orderFound: ordered.length, h158R: R44.length, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 },
                  order: ref.order, base, cumulative, alone: arm(at(rIdx), "alone"), low: arm(at([...sug, ...rIdx], lowHz), "75 Hz"),
                  h158Right: arm(at(R44), "H158 right only"), h158Both: arm(at([...sug, ...R44]), "H158 both") };
    out.steppers = compareSteppers(graph.net, L.inputsOf(n, { rate: at([...sug, ...rIdx]), silenced: new Uint8Array(n) }), { steps: slice, seed: 0 });
    if (log) log(`  steppers: ${JSON.stringify(out.steppers)}`);
    return out;
}

const same = (a, b) => a.length === b.length && a.every((t, j) => !!b[j] && t[0] === b[j][0] && t[1] === b[j][1]);
const arms = (r) => [r.base, ...Object.values(r.cumulative), r.alone, r.low, r.h158Right, r.h158Both];

export function checks(r, { hashesOk = true, rig = RIG_H142, ref = h162Reference() } = {}) {
    return [
        { name: "1 the files match their pins; 20 sugar GRNs, both MN9, 12 right LB3b (all in H162's order) and H158's 44 found", ok: hashesOk && r.sugarFound === SUGAR_FOUND && r.mn9.found === 2 && r.rightLB3b === RIGHT_LB3B && r.orderFound === RIGHT_LB3B && r.h158R === H158_R && r.mn9.shiuIsRight === true },
        { name: "2 Base equals H142 trials 0-9 and its spikes equal H162's Base", ok: same(r.base.trials, rig) && r.base.spikes === ref.baseSpikes },
        { name: "3 every voltage finite", ok: arms(r).every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks, { ref = h162Reference() } = {}) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const lim = RUNAWAY_X * r.base.spikes, run = (s) => s > lim;
    const byK = { 1: ref.k1, ...Object.fromEntries(Object.entries(r.cumulative).map(([k, a]) => [k, a.spikes])), 12: ref.k12 };
    let onset = null; for (let k = 1; k <= 12; k++) if (run(byK[k])) { onset = k; break; }
    const alone = run(r.alone.spikes), low = run(r.low.spikes), h158 = run(r.h158Right.spikes) || run(r.h158Both.spikes), agree = r.steppers.differ === 0;
    const parts = [onset ? `ONSET k = ${onset}` : "NO ONSET", alone ? "RUNAWAY ALONE" : "NOT ALONE", low ? "RUNAWAY AT 75" : "NOT AT 75", h158 ? "H158 RUNAWAY" : "H158 NOT RUNAWAY",
                   agree ? "STEPPERS AGREE" : `STEPPERS DIFFER (${r.steppers.differ} neurons)`];
    return { weighed: true, byK, onset, alone, low, h158, agree, verdict: parts.join("; ") };
}

export function report(r) {
    if (r.notRun) return ["[h163] NOT RUN: " + r.notRun];
    const f = (a) => `Shiu's ${a.shiu.toFixed(1)}, left ${a.other.toFixed(1)} Hz, ${Math.round(a.spikes)} spikes/trial`;
    const out = [`[h163] base: ${f(r.base)}`];
    for (const [k, a] of Object.entries(r.cumulative)) out.push(`[h163] k=${k}: ${f(a)}`);
    out.push(`[h163] 12 right LB3b alone: ${f(r.alone)}`, `[h163] 75 Hz: ${f(r.low)}`, `[h163] H158 right only: ${f(r.h158Right)}`, `[h163] H158 both: ${f(r.h158Both)}`,
             `[h163] steppers on ${SLICE} steps: ${r.steppers.differ} neurons differ; spikes ${r.steppers.spikesRef} (reference) vs ${r.steppers.spikesActive} (active)`);
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}`);
    if (r.verdict) out.push("[h163] " + r.verdict.verdict);
    return out;
}
