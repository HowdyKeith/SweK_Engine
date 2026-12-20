// WebGLEngine/tools/ship/headToHead149.mjs -- Round H149 (brain/HEAD_TO_HEAD.md): silencing one neuron at a time, few of sugar's top
// 200 carry its drive to MN9 (Shiu et al. 2024, fig 1F). Rank under sugar at 200 Hz, then silence each of the top 200 under sugar at
// 100 Hz and read Shiu's MN9. The command is headToHead149Cmd.mjs.
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { RIG_H142 } from "./headToHead144.mjs";

export const STEPS = 10000, TOP = 200, RANK_HZ = 200, SCREEN_HZ = 100, CHECK_HZ = 150;
export const RANK_SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), SCREEN_SEEDS = Object.freeze([0, 1, 2, 3, 4]);
export const CUT = 0.5, SPARSE_MAX = 20, MILD = 0.2, MIN_CONTROL_HZ = 10;
export const SHIU_MN9 = "720575940660219265", SUGAR_FOUND = 20;
export { RIG_H142 };

/** One arm: the sugar GRNs at `hz`, `silenced` (indices) silenced, one trial per seed; per trial [flysim left MN9, flysim right MN9]. */
function arm(graph, sugarIdx, hz, silenced, seeds, steps, step, ml, mr, onCounts = null) {
    const n = graph.net.n, rate = new Float64Array(n); for (const i of sugarIdx) rate[i] = hz;
    const sil = new Uint8Array(n); for (const i of silenced) sil[i] = 1;
    const inp = L.inputsOf(n, { rate, silenced: sil }), rows = [];
    let finite = true;
    for (const s of seeds) {
        const st = L.makeState(n, 36); step(graph.net, inp, st, steps, { seed: s });
        for (let i = 0; i < n; i++) if (!Number.isFinite(st.v[i])) { finite = false; break; }
        if (onCounts) onCounts(st.counts);
        rows.push([st.counts[ml] ?? 0, st.counts[mr] ?? 0]);
    }
    return { trials: rows, finite, shiu: rows.reduce((a, r) => a + r[1], 0) * 1e4 / steps / rows.length };
}

/** The top `top` neurons by summed spike count (ties: lower index first). */
export function rankTop(sum, top) {
    return [...sum.keys()].sort((a, b) => sum[b] - sum[a] || a - b).slice(0, top);
}

export function readOn(graph, { steps = STEPS, top = TOP, rankSeeds = RANK_SEEDS, screenSeeds = SCREEN_SEEDS, rankHz = RANK_HZ, screenHz = SCREEN_HZ, checkHz = CHECK_HZ,
                                 checkSeeds = RANK_SEEDS, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9, log = null } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sugarIdx = F.lookup(graph.index, sugar).found;
    const out = { n, sugarFound: sugarIdx.length, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 } };
    const sum = new Float64Array(n);
    const rank = arm(graph, sugarIdx, rankHz, [], rankSeeds, steps, step, ml, mr, (c) => { for (let i = 0; i < n; i++) sum[i] += c[i]; });
    const ids = graph.ids || null, topIdx = rankTop(sum, top);
    out.rank = { finite: rank.finite, top: topIdx.map((i) => ({ i, id: ids ? ids[i] : String(i), hz: sum[i] * 1e4 / steps / rankSeeds.length, sugar: sugarIdx.includes(i) })) };
    out.check = arm(graph, sugarIdx, checkHz, [], checkSeeds, steps, step, ml, mr);
    out.control = arm(graph, sugarIdx, screenHz, [], screenSeeds, steps, step, ml, mr);
    out.screen = [];
    for (const [k, t] of out.rank.top.entries()) {
        const a = arm(graph, sugarIdx, screenHz, [t.i], screenSeeds, steps, step, ml, mr);
        out.screen.push({ i: t.i, id: t.id, sugar: t.sugar, trials: a.trials, finite: a.finite, shiu: a.shiu });
        if (log && (k + 1) % 20 === 0) log(`[h149] screened ${k + 1}/${out.rank.top.length}`);
    }
    return out;
}

export function checks(r, { hashesOk = true, rig = RIG_H142, top = TOP } = {}) {
    const ids = r.rank.top.map((t) => t.i);
    return [
        { name: "1 the files match their pins; 20 sugar GRNs and both MN9 found; Shiu's MN9 read; 200 neurons ranked, all distinct", ok: hashesOk && r.sugarFound === SUGAR_FOUND && r.mn9.found === 2 && r.mn9.shiuIsRight === true && ids.length === top && new Set(ids).size === top && r.screen.length === top },
        { name: "2 the 150 Hz arm's per-trial MN9 counts equal Greener's H142 trials 0-9 exactly", ok: r.check.trials.length === rig.length && r.check.trials.every((t, k) => t[0] === rig[k][0] && t[1] === rig[k][1]) },
        { name: "3 the control drives Shiu's MN9 at 10 Hz or more", ok: r.control.shiu >= MIN_CONTROL_HZ, detail: r.control.shiu.toFixed(1) + " Hz" },
        { name: "4 every voltage finite", ok: r.rank.finite && r.check.finite && r.control.finite && r.screen.every((x) => x.finite) },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const C = r.control.shiu, cut = (x) => 1 - x.shiu / C;
    const strong = r.screen.filter((x) => cut(x) >= CUT), mild = r.screen.filter((x) => cut(x) >= MILD), up = r.screen.filter((x) => cut(x) <= -MILD);
    const sparse = strong.length >= 1 && strong.length <= SPARSE_MAX;
    return { weighed: true, sparse, strong: strong.map((x) => ({ id: x.id, hz: x.shiu, cut: cut(x), sugar: x.sugar })), mild: mild.length, up: up.length,
             verdict: sparse ? "SPARSE" : "NOT SPARSE: " + (strong.length === 0 ? "no neuron cuts MN9 by half" : `${strong.length} neurons cut MN9 by half`) };
}

export function report(r) {
    if (r.notRun) return ["[h149] NOT RUN: " + r.notRun];
    const out = [`[h149] control (sugar ${SCREEN_HZ} Hz): Shiu's MN9 ${r.control.shiu.toFixed(1)} Hz; check (${CHECK_HZ} Hz): ${r.check.shiu.toFixed(1)} Hz; top-200 rates ${r.rank.top[0].hz.toFixed(0)}..${r.rank.top.at(-1).hz.toFixed(1)} Hz`];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    const v = r.verdict;
    if (v && v.weighed) {
        out.push(`  ${v.strong.length} cut MN9 by half or more, ${v.mild} by 20% or more, ${v.up} raise it by 20% or more`);
        for (const x of v.strong) out.push(`    ${x.id}${x.sugar ? " (sugar GRN)" : ""}: ${x.hz.toFixed(1)} Hz, cut ${(100 * x.cut).toFixed(0)}%`);
    }
    if (v) out.push("[h149] " + v.verdict);
    return out;
}
