// WebGLEngine/tools/ship/headToHead151.mjs -- Round H151 (brain/HEAD_TO_HEAD.md): H149's silencing cuts on 30 trials. Sugar GRNs at
// 100 Hz; a control and each of 14 neurons from H149's screen silenced alone; Shiu's MN9. The command is headToHead151Cmd.mjs.
// armOf() is shared with H152.
import fs from "node:fs";
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";

export const STEPS = 10000, HZ = 100, SEEDS = Object.freeze(Array.from({ length: 30 }, (_, k) => k)), REF_TRIALS = 5;
export const CUT = 0.5, MILD = 0.2, MIN_CONTROL_HZ = 10, NEAR = 0.10, SUGAR_FOUND = 20;
export const SHIU_MN9 = "720575940660219265", STRONG = "720575940607272649";
export const CUTTERS = Object.freeze(["720575940607272649", "720575940623211725", "720575940632047890", "720575940620874757", "720575940627099338",
    "720575940639198653", "720575940626835146", "720575940632425919", "720575940630579574", "720575940632252743", "720575940627847752", "720575940624023188"]);
export const RAISERS = Object.freeze(["720575940640589171", "720575940612906518"]);
export const NEURONS = Object.freeze([...CUTTERS, ...RAISERS]);

/** H149's control and per-neuron screen trials (seeds 0-4), from its committed result. */
export function h149Reference(file = new URL("../../brain/rig-results/head-to-head149.json", import.meta.url)) {
    const r = JSON.parse(fs.readFileSync(file, "utf8")), screen = {};
    for (const s of r.screen) screen[s.id] = s.trials;
    return { control: r.control.trials, screen };
}

/** One arm: rates[] (Hz per neuron index), `silenced` indices, one trial per seed. onCounts(counts) sees each trial's spike counts. */
export function armOf(graph, rate, silenced, seeds, { steps = STEPS, step = L.stepCpuActive, ml, mr, onCounts = null } = {}) {
    const n = graph.net.n, sil = new Uint8Array(n); for (const i of silenced) sil[i] = 1;
    const inp = L.inputsOf(n, { rate, silenced: sil }), rows = [];
    let finite = true;
    for (const s of seeds) {
        const st = L.makeState(n, 36); step(graph.net, inp, st, steps, { seed: s });
        for (let i = 0; i < n; i++) if (!Number.isFinite(st.v[i])) { finite = false; break; }
        if (onCounts) onCounts(st.counts);
        rows.push([st.counts[ml] ?? 0, st.counts[mr] ?? 0]);
    }
    return { trials: rows, finite, shiu: rows.reduce((a, r) => a + r[1], 0) * 1e4 / steps / (rows.length || 1) };
}

export function readOn(graph, { steps = STEPS, seeds = SEEDS, hz = HZ, neurons = NEURONS, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9, log = null } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sugarIdx = F.lookup(graph.index, sugar).found;
    const idx = neurons.map((id) => graph.index.get(id));
    const out = { n, sugarFound: sugarIdx.length, neuronsFound: idx.filter((i) => i !== undefined).length,
                  mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 } };
    const rate = new Float64Array(n); for (const i of sugarIdx) rate[i] = hz;
    const o = { steps, step, ml, mr };
    out.control = armOf(graph, rate, [], seeds, o);
    out.arms = [];
    for (const [k, id] of neurons.entries()) {
        const a = armOf(graph, rate, idx[k] === undefined ? [] : [idx[k]], seeds, o);
        out.arms.push({ id, i: idx[k] ?? null, ...a });
        if (log) log(`[h151] ${k + 1}/${neurons.length} ${id}: ${a.shiu.toFixed(1)} Hz`);
    }
    return out;
}

const same = (a, b, k) => a.length >= k && b.length >= k && a.slice(0, k).every((t, j) => t[0] === b[j][0] && t[1] === b[j][1]);

export function checks(r, { hashesOk = true, ref = h149Reference(), refTrials = REF_TRIALS, neurons = NEURONS } = {}) {
    const bad = r.arms.filter((a) => !ref.screen[a.id] || !same(a.trials, ref.screen[a.id], refTrials)).map((a) => a.id);
    return [
        { name: `1 the files match their pins; 20 sugar GRNs, both MN9 and all ${neurons.length} neurons found`, ok: hashesOk && r.sugarFound === SUGAR_FOUND && r.mn9.found === 2 && r.mn9.shiuIsRight === true && r.neuronsFound === neurons.length && r.arms.length === neurons.length },
        { name: `2 trials 0-${refTrials - 1} of the control and every arm equal H149's exactly`, ok: same(r.control.trials, ref.control, refTrials) && bad.length === 0, detail: bad.length ? "differ: " + bad.join(" ") : "" },
        { name: "3 the control drives Shiu's MN9 at 10 Hz or more", ok: r.control.shiu >= MIN_CONTROL_HZ, detail: r.control.shiu.toFixed(1) + " Hz" },
        { name: "4 every voltage finite", ok: r.control.finite && r.arms.every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks, { refTrials = REF_TRIALS, strongId = STRONG, raisers = RAISERS } = {}) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const C = r.control.shiu, Cref = r.control.trials.slice(0, refTrials).reduce((a, t) => a + t[1], 0) / refTrials;
    const rows = r.arms.map((a) => {
        const ref = a.trials.slice(0, refTrials).reduce((s, t) => s + t[1], 0) / refTrials;
        const cut = 1 - a.shiu / C, cut5 = 1 - ref / Cref;
        return { id: a.id, hz: a.shiu, cut, cut5, near: Math.abs(cut - cut5) <= NEAR + 1e-12 };
    });
    const strong = rows.find((x) => x.id === strongId), holds = !!strong && strong.cut >= CUT;
    const raised = raisers.every((id) => { const x = rows.find((y) => y.id === id); return !!x && x.cut <= -MILD; });
    return { weighed: true, holds, strongCut: strong ? strong.cut : null, strong: rows.filter((x) => x.cut >= CUT).length, mild: rows.filter((x) => x.cut >= MILD).length,
             raised, allNear: rows.every((x) => x.near), rows,
             verdict: holds ? "HOLDS" : `DOES NOT HOLD: ${strongId} cuts MN9 by ${strong ? (100 * strong.cut).toFixed(0) : "?"}%` };
}

export function report(r) {
    if (r.notRun) return ["[h151] NOT RUN: " + r.notRun];
    const out = [`[h151] control (sugar ${HZ} Hz, ${r.control.trials.length} trials): Shiu's MN9 ${r.control.shiu.toFixed(1)} Hz`];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    const v = r.verdict;
    if (v && v.weighed) {
        for (const x of v.rows) out.push(`    ${x.id}: ${x.hz.toFixed(1)} Hz, cut ${(100 * x.cut).toFixed(1)}% (5 trials: ${(100 * x.cut5).toFixed(1)}%)${x.near ? "" : "  MOVED"}`);
        out.push(`  ${v.strong} cut by 50%+, ${v.mild} by 20%+; raisers still raise 20%+: ${v.raised}; all within 10 points of 5 trials: ${v.allNear}`);
    }
    if (v) out.push("[h151] " + v.verdict);
    return out;
}
