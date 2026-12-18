// WebGLEngine/tools/ship/headToHead159.mjs -- Round H159 (brain/HEAD_TO_HEAD.md): sugar on both sides with the right-side GRNs matched
// to Shiu's 20 by mirrored output wiring, and a by-type screen for which of H158's right-side groups shuts MN9 down. Annotations are
// H153's pin (cite Schlegel et al. 2024, Dorkenwald et al. 2024, Matsliah et al. 2024, Berg et al. 2026, Tastekin et al. 2026).
// The command is headToHead159Cmd.mjs.
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";
import { RIG_H142 } from "./headToHead144.mjs";
import { parseAnnotations, ofTypes, TYPES } from "./headToHead158.mjs";

export const STEPS = 10000, HZ = 150, SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), SUGAR_FOUND = 20, M_SIZE = 20, LEFT_RECOVER = 12;
export const DRIVES = 0.5, HOLDS = 0.8, BALANCE = 0.8, SUPPRESS = 0.5, NERVE = "MxLbN", CLASS = "gustatory", SHIU_MN9 = "720575940660219265";
export { RIG_H142, parseAnnotations, TYPES };

const flip = (s) => (s === "left" ? "right" : s === "right" ? "left" : s);
/** A neuron's output profile: |synapses| summed by (postsynaptic cell type, side), typed partners only; mirrored if asked. */
export function profileOf(graph, ann, id, mirror = false) {
    const { rowPtr, col, cnt } = graph.net, i = graph.index.get(id), m = new Map();
    for (let e = rowPtr[i]; e < rowPtr[i + 1]; e++) {
        const q = ann.get(graph.ids[col[e]]); if (!q || !q.cell_type) continue;
        const k = q.cell_type + "|" + (mirror ? flip(q.side) : q.side); m.set(k, (m.get(k) || 0) + Math.abs(cnt[e]));
    }
    return m;
}
export function cosine(x, y) {
    let d = 0, nx = 0, ny = 0;
    for (const [k, v] of x) { nx += v * v; d += v * (y.get(k) || 0); }
    for (const v of y.values()) ny += v * v;
    return nx && ny ? d / Math.sqrt(nx * ny) : 0;
}
export const candidates = (graph, ann, side) => [...ann.entries()].filter(([id, a]) => a.side === side && a.cell_class === CLASS && a.nerve === NERVE && graph.index.has(id)).map(([id]) => id).sort();

/** Rank `cands` by mean cosine of their profile to the reference profiles (excluding a candidate's own); top `k`, ties by id. */
export function rankBy(graph, ann, cands, refIds, mirrorRefs, k = M_SIZE) {
    const refs = refIds.map((id) => [id, profileOf(graph, ann, id, mirrorRefs)]);
    const scored = cands.map((id) => { const p = profileOf(graph, ann, id), o = refs.filter(([r]) => r !== id); return { id, score: o.length ? o.reduce((s, [, q]) => s + cosine(p, q), 0) / o.length : 0 }; });
    scored.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    return scored.slice(0, k);
}

export function readOn(graph, ann, { steps = STEPS, seeds = SEEDS, hz = HZ, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9, types = TYPES } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sugarIdx = F.lookup(graph.index, sugar).found, shiu = sugarIdx.map((i) => graph.ids[i]);
    const M = rankBy(graph, ann, candidates(graph, ann, "right"), shiu, true), mIdx = M.map((x) => graph.index.get(x.id));
    const leftTop = rankBy(graph, ann, candidates(graph, ann, "left"), shiu, false).map((x) => x.id), recovered = leftTop.filter((id) => shiu.includes(id)).length;
    const at = (list) => { const x = new Float64Array(n); for (const i of list) x[i] = hz; return x; };
    const o = { steps, step, ml, mr }, left = (a) => a.trials.reduce((q, t) => q + t[0], 0) * 1e4 / steps / (a.trials.length || 1);
    const arm = (list) => { const a = armOf(graph, at(list), [], seeds, o); return { ...a, other: left(a) }; };
    const byType = {};
    for (const t of types) { const g = ofTypes(ann, graph.index, "right", [t]).ids; byType[t] = { count: g.length, ...arm([...sugarIdx, ...g.map((id) => graph.index.get(id))]) }; }
    return { n, sugarFound: sugarIdx.length, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 },
             M: { ids: M.map((x) => x.id), scores: M.map((x) => +x.score.toFixed(4)), byType: M.reduce((q, x) => ((q[ann.get(x.id).cell_type] = (q[ann.get(x.id).cell_type] || 0) + 1), q), {}),
                  ok: M.length === M_SIZE && M.every((x) => { const a = ann.get(x.id); return a.side === "right" && a.cell_class === CLASS && a.nerve === NERVE; }) },
             leftRecovered: recovered,
             leftOnly: arm(sugarIdx), mOnly: arm(mIdx), both: arm([...sugarIdx, ...mIdx]), byType };
}

const same = (a, b) => a.length === b.length && a.every((t, j) => !!b[j] && t[0] === b[j][0] && t[1] === b[j][1]);

export function checks(r, { hashesOk = true, rig = RIG_H142 } = {}) {
    return [
        { name: "1 the files match their pins; 20 sugar GRNs and both MN9 found; Shiu's MN9 is the right one", ok: hashesOk && r.sugarFound === SUGAR_FOUND && r.mn9.found === 2 && r.mn9.shiuIsRight === true },
        { name: "2 the left-only arm equals Greener's H142 trials 0-9 exactly", ok: same(r.leftOnly.trials, rig) },
        { name: "3 M is 20 right-side gustatory MxLbN neurons; the left rule recovers at least 12 of Shiu's 20", ok: r.M.ok && r.leftRecovered >= LEFT_RECOVER, detail: `M ${JSON.stringify(r.M.byType)}, left recovers ${r.leftRecovered}` },
        { name: "4 every voltage finite", ok: [r.leftOnly, r.mOnly, r.both, ...Object.values(r.byType)].every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const base = r.leftOnly.shiu, drives = r.mOnly.other >= DRIVES * base;
    const lo = Math.min(r.both.shiu, r.both.other), hi = Math.max(r.both.shiu, r.both.other), balance = hi > 0 ? lo / hi : 0;
    const holds = r.both.shiu >= HOLDS * base && hi > 0 && balance >= BALANCE;
    const cut = Object.fromEntries(Object.entries(r.byType).map(([t, a]) => [t, base > 0 ? 1 - a.shiu / base : 0]));
    const suppress = Object.keys(cut).filter((t) => cut[t] >= SUPPRESS);
    const fail = [!drives && "M DRIVES", !holds && "BILATERAL HOLDS"].filter(Boolean);
    return { weighed: true, drives, holds, balance, cut, suppress, verdict: (fail.length ? "NOT HOLDS: not " + fail.join(", not ") : "MATCHED HOLDS") + "; suppresses: " + (suppress.length ? suppress.join(", ") : "NONE") };
}

export function report(r) {
    if (r.notRun) return ["[h159] NOT RUN: " + r.notRun];
    const f = (a) => `Shiu's (right) ${a.shiu.toFixed(1)}, left ${a.other.toFixed(1)} Hz`;
    const out = [`[h159] M: ${r.M.ids.length} ${JSON.stringify(r.M.byType)}, scores ${r.M.scores[0]}..${r.M.scores[r.M.scores.length - 1]}; left rule recovers ${r.leftRecovered} of Shiu's 20`,
                 `[h159] left only: ${f(r.leftOnly)}`, `[h159] M only: ${f(r.mOnly)}`, `[h159] Shiu's 20 + M: ${f(r.both)}`];
    for (const [t, a] of Object.entries(r.byType)) out.push(`[h159] Shiu's 20 + right ${t} (${a.count}): ${f(a)}`);
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    if (r.verdict && r.verdict.weighed) out.push(`  drives ${r.verdict.drives}; holds ${r.verdict.holds}; balance ${r.verdict.balance.toFixed(2)}; cut ${JSON.stringify(Object.fromEntries(Object.entries(r.verdict.cut).map(([t, c]) => [t, +c.toFixed(3)])))}`);
    if (r.verdict) out.push("[h159] " + r.verdict.verdict);
    return out;
}
