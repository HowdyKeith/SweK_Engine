// WebGLEngine/tools/ship/headToHead162.mjs -- Round H162 (brain/HEAD_TO_HEAD.md): which right LB3b veto MN9 (each added singly to
// Shiu's 20), and whether MN9's own rising direct inhibitors (K) carry the veto, with every arm's whole-brain spikes recorded so a runaway
// is refused. Annotations are H153's pin (cite Schlegel et al. 2024, Dorkenwald et al. 2024, Matsliah et al. 2024, Berg et al. 2026,
// Tastekin et al. 2026). The command is headToHead162Cmd.mjs.
import fs from "node:fs";
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";
import { RIG_H142 } from "./headToHead144.mjs";
import { inhibitory } from "./headToHead152.mjs";
import { ofTypes, parseAnnotations } from "./headToHead158.mjs";

export const STEPS = 10000, HZ = 150, SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), SUGAR_FOUND = 20, RIGHT_LB3B = 12;
export const RISE_HZ = 5, RISE_X = 1.5, RUNAWAY_X = 5, CONCENTRATED = 0.5, RESTORE = 0.8, SHIU_MN9 = "720575940660219265";
export { RIG_H142, parseAnnotations };

export function h159Veto(file = new URL("../../brain/rig-results/head-to-head159.json", import.meta.url)) { return JSON.parse(fs.readFileSync(file, "utf8")).byType.LB3b.trials; }

/** K: inhibitory neurons with a direct synapse onto `target`, rate up by >= riseHz and >= riseX times from base to veto; sorted by index. */
export function chooseK(net, inh, target, base, veto, { riseHz = RISE_HZ, riseX = RISE_X } = {}) {
    const K = [];
    for (let i = 0; i < net.n; i++) {
        if (!inh[i]) continue;
        let onto = false; for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) if (net.col[e] === target) { onto = true; break; }
        if (onto && veto[i] - base[i] >= riseHz && veto[i] >= riseX * base[i]) K.push(i);
    }
    return K;
}

export function readOn(graph, ann, { steps = STEPS, seeds = SEEDS, hz = HZ, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9, log = null } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sug = F.lookup(graph.index, sugar).found;
    const rIds = ofTypes(ann, graph.index, "right", ["LB3b"]).ids, rB = rIds.map((id) => graph.index.get(id));
    const at = (list) => { const x = new Float64Array(n); for (const i of list) x[i] = hz; return x; };
    const o = { steps, step, ml, mr }, leftHz = (a) => a.trials.reduce((q, t) => q + t[0], 0) * 1e4 / steps / (a.trials.length || 1);
    const arm = (rate, sil = [], keep = null) => {
        let total = 0;
        const a = armOf(graph, rate, sil, seeds, { ...o, onCounts: (c) => { let t = 0; for (let i = 0; i < n; i++) { t += c[i]; if (keep) keep[i] += c[i]; } total += t; } });
        if (log) log(`  arm done: shiu ${a.shiu}, spikes/trial ${total / seeds.length}`);
        return { ...a, other: leftHz(a), spikes: total / seeds.length };
    };
    const sB = new Float64Array(n), sV = new Float64Array(n), hzOf = (s) => s.map((c) => c * 1e4 / steps / seeds.length);
    const base = arm(at(sug), [], sB), veto = arm(at([...sug, ...rB]), [], sV);
    const K = chooseK(graph.net, inhibitory(graph.net), mr, hzOf(sB), hzOf(sV));
    const singles = rIds.map((id, k) => ({ id, ...arm(at([...sug, rB[k]])) }));
    return { n, sugarFound: sug.length, rightLB3b: rB.length, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 },
             base, veto, singles, K: K.map((i) => graph.ids[i]), vetoK: K.length ? arm(at([...sug, ...rB]), K) : null };
}

const same = (a, b) => a.length === b.length && a.every((t, j) => !!b[j] && t[0] === b[j][0] && t[1] === b[j][1]);

export function checks(r, { hashesOk = true, rig = RIG_H142, veto = h159Veto() } = {}) {
    return [
        { name: "1 the files match their pins; 20 sugar GRNs, both MN9 and 12 right LB3b found; Shiu's MN9 is the right one", ok: hashesOk && r.sugarFound === SUGAR_FOUND && r.mn9.found === 2 && r.rightLB3b === RIGHT_LB3B && r.mn9.shiuIsRight === true },
        { name: "2 Base equals H142 trials 0-9; Veto equals H159's", ok: same(r.base.trials, rig) && same(r.veto.trials, veto) },
        { name: "3 every voltage finite", ok: [r.base, r.veto, ...r.singles, ...(r.vetoK ? [r.vetoK] : [])].every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const b = r.base.shiu, lim = RUNAWAY_X * r.base.spikes, run = (a) => a.spikes > lim;
    const ranked = r.singles.filter((s) => !run(s)).map((s) => ({ id: s.id, cut: b > 0 ? 1 - s.shiu / b : 0 })).sort((x, y) => y.cut - x.cut || (x.id < y.id ? -1 : 1));
    const runaways = [r.veto, ...r.singles, ...(r.vetoK ? [r.vetoK] : [])].filter(run).map((a) => a.id || (a === r.veto ? "veto" : "vetoK"));
    const top = ranked[0] || null, singles = top && top.cut >= CONCENTRATED ? "CONCENTRATED" : "SPREAD";
    const k = !r.K.length ? "NONE RISE" : run(r.vetoK) ? "K RUNAWAY" : r.vetoK.shiu >= RESTORE * b ? "K CARRIES" : "NOT CARRIES";
    return { weighed: true, ranked, top, runaways, singles, k, verdict: `${singles}; ${k}` };
}

export function report(r) {
    if (r.notRun) return ["[h162] NOT RUN: " + r.notRun];
    const f = (a) => `Shiu's (right) ${a.shiu.toFixed(1)}, left ${a.other.toFixed(1)} Hz, ${Math.round(a.spikes)} spikes/trial`;
    const out = [`[h162] base: ${f(r.base)}`, `[h162] veto: ${f(r.veto)}`];
    for (const s of r.singles) out.push(`[h162] + ${s.id}: ${f(s)}`);
    out.push(`[h162] K (${r.K.length}): ${r.K.join(" ")}`);
    if (r.vetoK) out.push(`[h162] veto, K silenced: ${f(r.vetoK)}`);
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}`);
    if (r.verdict && r.verdict.weighed) out.push(`  top single ${r.verdict.top ? r.verdict.top.id + " cut " + r.verdict.top.cut.toFixed(3) : "none"}; runaways: ${r.verdict.runaways.join(", ") || "none"}`);
    if (r.verdict) out.push("[h162] " + r.verdict.verdict);
    return out;
}
