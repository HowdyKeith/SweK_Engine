// WebGLEngine/tools/ship/headToHead154.mjs -- Round H154 (brain/HEAD_TO_HEAD.md): silencing the CB0553 pair (FlyWire annotations,
// H153) together under sugar at 100 Hz; Shiu's MN9. The command is headToHead154Cmd.mjs.
import fs from "node:fs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";

export const STEPS = 10000, HZ = 100, SEEDS = Object.freeze(Array.from({ length: 30 }, (_, k) => k));
export const MOST = 0.75, MIN_CONTROL_HZ = 10, SUGAR_FOUND = 20, SHIU_MN9 = "720575940660219265";
export const PAIR = Object.freeze(["720575940607272649", "720575940623211725"]);   // CB0553 right, left

/** H151's control trials and each CB0553's arm (30 trials), from its committed result. */
export function h151Reference(file = new URL("../../brain/rig-results/head-to-head151.json", import.meta.url)) {
    const r = JSON.parse(fs.readFileSync(file, "utf8")), alone = {};
    for (const a of r.arms) if (PAIR.includes(a.id)) alone[a.id] = { trials: a.trials, shiu: a.shiu };
    return { control: r.control.trials, controlShiu: r.control.shiu, alone };
}

export function readOn(graph, { steps = STEPS, seeds = SEEDS, hz = HZ, pair = PAIR, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9 } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sugarIdx = F.lookup(graph.index, sugar).found;
    const idx = pair.map((id) => graph.index.get(id)).filter((i) => i !== undefined);
    const rate = new Float64Array(n); for (const i of sugarIdx) rate[i] = hz;
    const o = { steps, step, ml, mr };
    const left = (a) => a.trials.reduce((s, t) => s + t[0], 0) * 1e4 / steps / (a.trials.length || 1);
    const control = armOf(graph, rate, [], seeds, o), both = armOf(graph, rate, idx, seeds, o);
    return { n, sugarFound: sugarIdx.length, pairFound: idx.length, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 },
             control: { ...control, other: left(control) }, pair: { ...both, other: left(both) } };
}

const same = (a, b) => a.length === b.length && a.every((t, j) => !!b[j] && t[0] === b[j][0] && t[1] === b[j][1]);

export function checks(r, { hashesOk = true, ref = h151Reference() } = {}) {
    return [
        { name: "1 the files match their pins; 20 sugar GRNs, both MN9 and both CB0553 found", ok: hashesOk && r.sugarFound === SUGAR_FOUND && r.mn9.found === 2 && r.mn9.shiuIsRight === true && r.pairFound === 2 },
        { name: "2 the control's 30 trials equal H151's control exactly", ok: same(r.control.trials, ref.control) },
        { name: "3 the control drives Shiu's MN9 at 10 Hz or more", ok: r.control.shiu >= MIN_CONTROL_HZ, detail: r.control.shiu.toFixed(1) + " Hz" },
        { name: "4 every voltage finite", ok: r.control.finite && r.pair.finite },
    ];
}

export function verdictOf(r, cks, { ref = h151Reference() } = {}) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const C = r.control.shiu, cut = 1 - r.pair.shiu / C, single = PAIR.map((id) => 1 - ref.alone[id].shiu / C);
    const indep = 1 - (1 - single[0]) * (1 - single[1]), other = r.control.other > 0 ? 1 - r.pair.other / r.control.other : null;
    return { weighed: true, cut, single, sum: single[0] + single[1], indep, other, beyondBest: cut - Math.max(...single),
             verdict: cut >= MOST ? "CARRIES MOST" : `NOT MOST: the pair cuts MN9 by ${(100 * cut).toFixed(1)}%` };
}

export function report(r) {
    if (r.notRun) return ["[h154] NOT RUN: " + r.notRun];
    const out = [`[h154] Shiu's MN9 (sugar ${HZ} Hz, ${r.control.trials.length} trials): control ${r.control.shiu.toFixed(1)} Hz, CB0553 pair silenced ${r.pair.shiu.toFixed(1)} Hz; other MN9 ${r.control.other.toFixed(1)} -> ${r.pair.other.toFixed(1)} Hz`];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    const v = r.verdict, p = (x) => (100 * x).toFixed(1) + "%";
    if (v && v.weighed) out.push(`  pair ${p(v.cut)}; alone ${p(v.single[0])} and ${p(v.single[1])}; sum ${p(v.sum)}; independent ${p(v.indep)}; other MN9 ${v.other === null ? "-" : p(v.other)}`);
    if (v) out.push("[h154] " + v.verdict);
    return out;
}
