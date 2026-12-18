// WebGLEngine/tools/ship/headToHead166.mjs -- Round H166 (brain/HEAD_TO_HEAD.md): the port's new Brian2 rule (brain/lifShiuWgsl.mjs,
// rules: "brian2") checked against H165's stepper, the active-set step and the WGSL kernel (Part A), and five fly rounds re-graded on it
// with their own readOn and verdict rules (Part B: H151, H154, H155, H157, H163). Annotations are H153's pin (cite Schlegel et al. 2024,
// Dorkenwald et al. 2024, Matsliah et al. 2024, Berg et al. 2026, Tastekin et al. 2026). The command is headToHead166Cmd.mjs.
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as H165 from "./headToHead165.mjs";
import * as H151 from "./headToHead151.mjs";
import * as H154 from "./headToHead154.mjs";
import * as H155 from "./headToHead155.mjs";
import * as H157 from "./headToHead157.mjs";
import * as H163 from "./headToHead163.mjs";

export const PARTS = Object.freeze(["A", "151", "154", "155", "157", "163"]), DEFAULT_TEST_SPIKES = 19378, CONNECTOME_STEPS = 1000;
export const ORIGINAL = Object.freeze({ 151: "DOES NOT HOLD", 154: "CARRIES MOST", 155: "DIRECT INPUTS", 157: "IN THE DRIVE",
                                        163: Object.freeze(["ONSET k = 1", "RUNAWAY ALONE", "RUNAWAY AT 75", "H158 RUNAWAY"]) });
/** The Brian2-rule active-set step every Part B arm runs on. */
export const step = (net, inp, st, steps, o = {}) => L.stepCpuActive(net, inp, st, steps, { ...o, rules: "brian2" });

const eqSpikes = (a, b) => a.length === b.length && a.every((q, j) => q[0] === b[j][0] && q[1] === b[j][1]);
const runOn = (net, inp, fn, steps, o, M = 64) => { const st = L.makeState(net.n, M); fn(net, inp, st, steps, o); return st; };

/** Part A. graph: the connectome (for A2's 1,000 steps); gpu: { dev, BufferUsage, MapMode } or null (A3 then reads "no device"). */
export async function partA(graph, gpu, { connectomeSteps = CONNECTOME_STEPS, rightLB3b = [], T = H165.TESTNET } = {}) {
    const { net, inp } = H165.testNet(T), o = { seed: T.poissonSeed };
    const b2 = runOn(net, inp, L.stepCpu, T.steps, { ...o, rules: "brian2" }), ref = runOn(net, inp, H165.stepBrian2, T.steps, o);
    const act = runOn(net, inp, L.stepCpuActive, T.steps, { ...o, rules: "brian2" });
    const port = runOn(net, inp, L.stepCpu, T.steps, o), portAct = runOn(net, inp, L.stepCpuActive, T.steps, o);
    const out = { A1: { same: eqSpikes(b2.spikes, ref.spikes), spikes: b2.spikes.length, ref: ref.spikes.length },
                  A2: { testSame: eqSpikes(act.spikes, b2.spikes) }, A4: { spikes: port.spikes.length, activeSame: eqSpikes(portAct.spikes, port.spikes) } };
    if (graph) {
        const n = graph.net.n, sug = F.lookup(graph.index, F.SUGAR_GRN_630).found, rB = rightLB3b.map((id) => graph.index.get(id)).filter((i) => i !== undefined);
        const rate = new Float64Array(n); for (const i of [...sug, ...rB]) rate[i] = 150;
        const cin = L.inputsOf(n, { rate }), a = runOn(graph.net, cin, L.stepCpu, connectomeSteps, { seed: 0, rules: "brian2" }, 36), b = runOn(graph.net, cin, L.stepCpuActive, connectomeSteps, { seed: 0, rules: "brian2" }, 36);
        out.A2.connectome = { same: eqSpikes(a.spikes, b.spikes), spikes: a.spikes.length, driven: sug.length + rB.length, steps: connectomeSteps };
    }
    if (gpu && gpu.dev) {
        const g = L.makeLifGpu(gpu.dev, net, { BufferUsage: gpu.BufferUsage, MapMode: gpu.MapMode, seed: T.poissonSeed, rules: "brian2", cap: 1 << 17 });
        g.setInputs(inp); const r = await g.run(T.steps); g.destroy();
        out.A3 = { same: eqSpikes(r.spikes, b2.spikes) && r.seen === b2.spikes.length, spikes: r.seen };
    } else out.A3 = { same: false, spikes: 0, noDevice: true };
    return out;
}

/** Part B runners: each round's own readOn on the Brian2-rule step. */
export function run151(graph, { log = null } = {}) { return H151.readOn(graph, { step, log }); }
export function run154(graph) { return H154.readOn(graph, { step }); }
export function run155(graph, { log = null } = {}) { return H155.readOn(graph, { step, log }); }
export function run157(graph, ann) { return H157.readOn(graph, ann, { step }); }
/** H163 with H162's single-addition order kept, plus its k = 1 and k = 12 arms (which H163 took from H162) run here. */
export function run163(graph, ann, { order, log = null } = {}) {
    const r = H163.readOn(graph, ann, { step, ref: { order }, log });
    const n = graph.net.n, sug = F.lookup(graph.index, F.SUGAR_GRN_630).found, ord = order.map((id) => graph.index.get(id)).filter((i) => i !== undefined);
    const ml = graph.index.get(F.MN9.left), mr = graph.index.get(F.MN9.right);
    const arm = (list) => { const rate = new Float64Array(n); for (const i of list) rate[i] = H163.HZ; let total = 0;
        const a = H151.armOf(graph, rate, [], H163.SEEDS, { steps: H163.STEPS, step, ml, mr, onCounts: (c) => { for (let i = 0; i < n; i++) total += c[i]; } });
        return { ...a, spikes: total / H163.SEEDS.length }; };
    r.k1 = arm([...sug, ord[0]]); r.k12 = arm([...sug, ...ord]);
    if (log) log(`  k=1: ${r.k1.spikes}, k=12: ${r.k12.spikes}`);
    return r;
}

const allOk = [{ ok: true }];
const label = (v) => String(v).split(":")[0].trim();
/** Grading: each round's own verdict rule (its validity checks replaced by H166's), and SAME / CHANGED against its recorded label. */
export function gradeParts(p) {
    const out = {};
    if (p["151"]) { const v = H151.verdictOf(p["151"], allOk); out[151] = { verdict: v.verdict, same: label(v.verdict) === ORIGINAL[151], strongCut: v.strongCut, rows: v.rows.map((x) => ({ id: x.id, hz: x.hz, cut: x.cut })) }; }
    if (p["154"] && p["151"]) {
        const r151 = p["151"], alone = {}; for (const a of r151.arms) if (H154.PAIR.includes(a.id)) alone[a.id] = { trials: a.trials, shiu: a.shiu };
        const v = H154.verdictOf(p["154"], allOk, { ref: { control: r151.control.trials, controlShiu: r151.control.shiu, alone } });
        out[154] = { verdict: v.verdict, same: v.verdict === ORIGINAL[154], cut: v.cut, single: v.single, indep: v.indep, sum: v.sum };
    }
    if (p["155"]) { const v = H155.verdictOf(p["155"], allOk); out[155] = { verdict: v.verdict, same: label(v.verdict) === ORIGINAL[155], residual: v.residual, all: v.all, top: v.rows.slice().sort((x, y) => y.share - x.share).slice(0, 3) }; }
    if (p["157"]) { const v = H157.verdictOf(p["157"], allOk); out[157] = { verdict: v.verdict, same: label(v.verdict) === ORIGINAL[157], ratio: v.ratio, top: v.top, right: p["157"].base.shiu, left: p["157"].base.other }; }
    if (p["163"]) {
        const r = p["163"], v = H163.verdictOf(r, allOk, { ref: { k1: r.k1.spikes, k12: r.k12.spikes } });
        const clauses = v.verdict.split(";").map((x) => x.trim()).slice(0, 4);
        out[163] = { verdict: clauses.join("; "), clauses: clauses.map((c, j) => ({ now: c, was: ORIGINAL[163][j], same: c === ORIGINAL[163][j] })), same: clauses.every((c, j) => c === ORIGINAL[163][j]), byK: v.byK, base: r.base.spikes };
    }
    return out;
}

const finiteAll = (x) => { const arms = []; const walk = (o) => { if (o && typeof o === "object") { if ("finite" in o && "trials" in o) arms.push(o); for (const k of Object.keys(o)) if (k !== "trials") walk(o[k]); } }; walk(x); return arms.length > 0 && arms.every((a) => a.finite === true); };
export function checks(p) {
    const A = p.A, P = (k) => p[k];
    return [
        { name: "A1 stepCpu under the Brian2 rule equals H165's stepBrian2 spike for spike on its test net", ok: !!A && A.A1.same && A.A1.spikes > 0, detail: A ? `${A.A1.spikes} / ${A.A1.ref}` : "" },
        { name: "A2 stepCpuActive under it equals stepCpu under it: the test net, and 1,000 connectome steps of sugar + 12 right LB3b", ok: !!A && A.A2.testSame && !!A.A2.connectome && A.A2.connectome.same && A.A2.connectome.driven === 32 && A.A2.connectome.spikes > 0, detail: A && A.A2.connectome ? `${A.A2.connectome.spikes} spikes, ${A.A2.connectome.driven} driven` : "" },
        { name: "A3 the WGSL kernel under it equals stepCpu under it on the test net", ok: !!A && A.A3.same, detail: A ? (A.A3.noDevice ? "no device" : `${A.A3.spikes} spikes`) : "" },
        { name: "A4 the default rule unchanged: 19,378 spikes on the test net, the active-set step equal", ok: !!A && A.A4.spikes === DEFAULT_TEST_SPIKES && A.A4.activeSame, detail: A ? String(A.A4.spikes) : "" },
        { name: "B1 every part's inputs found (20 sugar, both MN9; H151's 14 screened; the pairs; 12 right LB3b in order, H158's 44)", ok: ["151", "154", "155", "157", "163"].every((k) => P(k) && P(k).sugarFound === 20 && P(k).mn9.found === 2)
            && P("151").neuronsFound === H151.NEURONS.length && P("154").pairFound === 2 && P("155").pairFound === 2 && P("163").rightLB3b === 12 && P("163").orderFound === 12 && P("163").h158R === 44 },
        { name: "B2 every voltage finite in every arm", ok: ["151", "154", "155", "157", "163"].every((k) => P(k) && finiteAll(P(k))) },
    ];
}
export function verdictOf(p, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const g = gradeParts(p), keys = ["151", "154", "155", "157", "163"];
    return { weighed: true, rounds: g, verdict: keys.map((k) => `H${k} ${g[k].same ? "SAME" : "CHANGED"} (${g[k].verdict})`).join("; ") };
}
export function report(r) {
    const out = [];
    if (r.parts && r.parts.A) { const A = r.parts.A; out.push(`[h166] A: test net Brian2 rule ${A.A1.spikes} spikes (H165 ${A.A1.ref}); GPU ${A.A3.spikes}; default ${A.A4.spikes}; connectome 1,000 steps ${A.A2.connectome ? A.A2.connectome.spikes : "-"}`); }
    for (const c of r.checks || []) out.push(`[h166] ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? " -- " + c.detail : ""}`);
    if (r.verdict && r.verdict.weighed) for (const [k, g] of Object.entries(r.verdict.rounds)) out.push(`[h166] H${k}: ${g.same ? "SAME" : "CHANGED"} -- ${g.verdict}`);
    else if (r.verdict) out.push(`[h166] VERDICT: ${r.verdict.verdict}`);
    return out;
}
