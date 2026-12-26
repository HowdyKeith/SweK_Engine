// WebGLEngine/tools/ship/headToHead155.mjs -- Round H155 (brain/HEAD_TO_HEAD.md): what carries the last 16% of sugar's drive to MN9.
// Sugar 100 Hz with the CB0553 pair silenced; silence MN9's active excitatory inputs one at a time and all together. The command is
// headToHead155Cmd.mjs.
import fs from "node:fs";
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";
import { PAIR } from "./headToHead154.mjs";

export const STEPS = 10000, HZ = 100, SEEDS = Object.freeze(Array.from({ length: 30 }, (_, k) => k));
export const CAP = 20, ZERO_HZ = 2, HALF = 0.5;
const SUGAR_FOUND = 20;
export const SHIU_MN9 = "720575940660219265";
export { PAIR };

/** H154's pair arm (30 trials), from its committed result. */
export function h154Pair(file = new URL("../../brain/rig-results/head-to-head154.json", import.meta.url)) {
    return JSON.parse(fs.readFileSync(file, "utf8")).pair.trials;
}

/** Excitatory presynaptic partners of `target`: [{ i, syn }] with syn the summed count onto target; every outgoing count > 0. */
export function excitatoryInputs(net, target) {
    const out = [];
    for (let i = 0; i < net.n; i++) {
        const a = net.rowPtr[i], b = net.rowPtr[i + 1]; let syn = 0, exc = b > a;
        for (let k = a; k < b; k++) { if (!(net.cnt[k] > 0)) exc = false; if (net.col[k] === target) syn += net.cnt[k]; }
        if (exc && syn > 0) out.push({ i, syn });
    }
    return out;
}

/** Candidates: active (rate > 0) excitatory inputs, ranked by rate x synapses (ties: lower index), at most `cap`. */
export function chooseCandidates(inputs, rate, { cap = CAP } = {}) {
    const act = inputs.filter((x) => rate[x.i] > 0).map((x) => ({ ...x, rate: rate[x.i], score: rate[x.i] * x.syn }));
    act.sort((a, b) => b.score - a.score || a.i - b.i);
    return { qualified: act.length, list: act.slice(0, cap) };
}

export function readOn(graph, { steps = STEPS, seeds = SEEDS, hz = HZ, pair = PAIR, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9, cap = CAP, log = null } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sugarIdx = F.lookup(graph.index, sugar).found;
    const pidx = pair.map((id) => graph.index.get(id)).filter((i) => i !== undefined), ids = graph.ids || null;
    const rate = new Float64Array(n); for (const i of sugarIdx) rate[i] = hz;
    const o = { steps, step, ml, mr }, sum = new Float64Array(n);
    const base = armOf(graph, rate, pidx, seeds, { ...o, onCounts: (c) => { for (let i = 0; i < n; i++) sum[i] += c[i]; } });
    const baseHz = Array.from(sum, (c) => c * 1e4 / steps / seeds.length);
    // Amended before any result (HEAD_TO_HEAD.md): the silenced pair still spikes, so it is not a candidate.
    const C = chooseCandidates(excitatoryInputs(graph.net, mr).filter((x) => !pidx.includes(x.i)), baseHz, { cap });
    if (log) log(`[h155] base ${base.shiu.toFixed(1)} Hz; ${C.list.length} candidates (of ${C.qualified})`);
    const arms = [];
    for (const [k, c] of C.list.entries()) {
        const a = armOf(graph, rate, [...pidx, c.i], seeds, o);
        arms.push({ i: c.i, id: ids ? ids[c.i] : String(c.i), syn: c.syn, rate: c.rate, ...a });
        if (log) log(`[h155] ${k + 1}/${C.list.length} ${arms.at(-1).id}: ${a.shiu.toFixed(1)} Hz`);
    }
    const all = armOf(graph, rate, [...pidx, ...C.list.map((c) => c.i)], seeds, o);
    return { n, sugarFound: sugarIdx.length, pairFound: pidx.length, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 },
             base, qualified: C.qualified, arms, all };
}

const same = (a, b) => a.length === b.length && a.every((t, j) => !!b[j] && t[0] === b[j][0] && t[1] === b[j][1]);

export function checks(r, { hashesOk = true, ref = h154Pair() } = {}) {
    return [
        { name: "1 the files match their pins; 20 sugar GRNs, both MN9 and both CB0553 found", ok: hashesOk && r.sugarFound === SUGAR_FOUND && r.mn9.found === 2 && r.mn9.shiuIsRight === true && r.pairFound === 2 },
        { name: "2 the base arm's 30 trials equal H154's pair arm exactly", ok: same(r.base.trials, ref) },
        { name: "3 at least one candidate", ok: r.arms.length >= 1, detail: `${r.arms.length} of ${r.qualified}` },
        { name: "4 every voltage finite", ok: r.base.finite && r.all.finite && r.arms.every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const R = r.base.shiu, share = (a) => (R > 0 ? 1 - a.shiu / R : 0);
    const rows = r.arms.map((a) => ({ id: a.id, syn: a.syn, rate: a.rate, hz: a.shiu, share: share(a) }));
    return { weighed: true, residual: R, all: r.all.shiu, direct: r.all.shiu <= ZERO_HZ, oneHalf: rows.some((x) => x.share >= HALF), capped: r.qualified > r.arms.length, rows,
             verdict: r.all.shiu <= ZERO_HZ ? "DIRECT INPUTS" : `NOT DIRECT: with all candidates silenced Shiu's MN9 still fires at ${r.all.shiu.toFixed(1)} Hz` };
}

export function report(r, types = null) {
    if (r.notRun) return ["[h155] NOT RUN: " + r.notRun];
    const out = [`[h155] Shiu's MN9 with the CB0553 pair silenced: ${r.base.shiu.toFixed(1)} Hz; all ${r.arms.length} candidates also silenced: ${r.all.shiu.toFixed(1)} Hz`];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    const v = r.verdict;
    if (v && v.weighed) for (const x of v.rows) out.push(`    ${x.id}${types && types[x.id] ? " (" + types[x.id] + ")" : ""}: ${x.syn} syn, ${x.rate.toFixed(1)} Hz -> MN9 ${x.hz.toFixed(1)} Hz, share ${(100 * x.share).toFixed(0)}%`);
    if (v) out.push("[h155] " + v.verdict);
    return out;
}
