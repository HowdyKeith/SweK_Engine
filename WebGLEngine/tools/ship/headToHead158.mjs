// WebGLEngine/tools/ship/headToHead158.mjs -- Round H158 (brain/HEAD_TO_HEAD.md): sugar on both sides. Shiu's 20 (left) sugar GRNs,
// the right side's neurons of the same four types (H153's pinned annotations; cite Schlegel et al. 2024, Dorkenwald et al. 2024,
// Matsliah et al. 2024, Berg et al. 2026, Tastekin et al. 2026), and both together. The command is headToHead158Cmd.mjs.
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";
import { RIG_H142 } from "./headToHead144.mjs";

export const STEPS = 10000, HZ = 150, SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), BALANCE = 0.8, SUGAR_FOUND = 20;
export const TYPES = Object.freeze(["LB3b", "LB3c", "LB3d", "LB4b"]), NERVE = "MxLbN", CLASS = "gustatory", SHIU_MN9 = "720575940660219265";
export { RIG_H142 };

/** The annotations as Map(root_id -> { side, cell_type, cell_class, nerve }), by column name. */
export function parseAnnotations(text) {
    const lines = text.split("\n").filter((l) => l.length), head = lines[0].split("\t"), want = ["root_id", "side", "cell_type", "cell_class", "nerve"], at = want.map((c) => head.indexOf(c));
    if (at.some((k) => k < 0)) throw new Error("h158: missing columns " + want.filter((_, j) => at[j] < 0).join(","));
    const m = new Map();
    for (let k = 1; k < lines.length; k++) { const f = lines[k].split("\t"); m.set(f[at[0]], Object.fromEntries(want.slice(1).map((c, j) => [c, (f[at[j + 1]] ?? "").trim()]))); }
    return m;
}

/** Neurons of the registered types on `side` that are in the connectome, sorted by id; and the count by type. */
export function ofTypes(ann, index, side, types = TYPES) {
    const ids = [...ann.entries()].filter(([id, a]) => a.side === side && types.includes(a.cell_type) && index.has(id)).map(([id]) => id).sort();
    return { ids, byType: Object.fromEntries(types.map((t) => [t, ids.filter((id) => ann.get(id).cell_type === t).length])) };
}

export function readOn(graph, ann, { steps = STEPS, seeds = SEEDS, hz = HZ, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9 } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sugarIdx = F.lookup(graph.index, sugar).found;
    const R = ofTypes(ann, graph.index, "right"), Lall = ofTypes(ann, graph.index, "left"), rIdx = R.ids.map((id) => graph.index.get(id));
    const at = (list) => { const x = new Float64Array(n); for (const i of list) x[i] = hz; return x; };
    const o = { steps, step, ml, mr }, left = (a) => a.trials.reduce((q, t) => q + t[0], 0) * 1e4 / steps / (a.trials.length || 1);
    const arm = (list) => { const a = armOf(graph, at(list), [], seeds, o); return { ...a, other: left(a) }; };
    return { n, sugarFound: sugarIdx.length, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 },
             R: { ids: R.ids, byType: R.byType, ok: R.ids.length >= 1 && R.ids.every((id) => { const a = ann.get(id); return a.side === "right" && a.cell_class === CLASS && a.nerve === NERVE; }) },
             leftOfTypes: { count: Lall.ids.length, byType: Lall.byType, shiuAll: Lall.ids.every((id) => sugar.includes(id)) },
             leftOnly: arm(sugarIdx), rightOnly: arm(rIdx), both: arm([...sugarIdx, ...rIdx]) };
}

const same = (a, b) => a.length === b.length && a.every((t, j) => !!b[j] && t[0] === b[j][0] && t[1] === b[j][1]);

export function checks(r, { hashesOk = true, rig = RIG_H142 } = {}) {
    return [
        { name: "1 the files match their pins; 20 sugar GRNs and both MN9 found", ok: hashesOk && r.sugarFound === SUGAR_FOUND && r.mn9.found === 2 && r.mn9.shiuIsRight === true },
        { name: "2 the left-only arm equals Greener's H142 trials 0-9 exactly", ok: same(r.leftOnly.trials, rig) },
        { name: "3 R has at least one neuron, every one gustatory, MxLbN, right side", ok: r.R.ok, detail: `${r.R.ids.length} neurons` },
        { name: "4 every voltage finite", ok: r.leftOnly.finite && r.rightOnly.finite && r.both.finite },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const mirror = r.rightOnly.other > r.rightOnly.shiu, lo = Math.min(r.both.shiu, r.both.other), hi = Math.max(r.both.shiu, r.both.other);
    const balance = hi > 0 ? lo / hi : 0, balanced = hi > 0 && balance >= BALANCE;
    const fail = [!mirror && "MIRROR", !balanced && "BALANCED"].filter(Boolean);
    return { weighed: true, mirror, balanced, balance, verdict: fail.length ? "NOT SYMMETRIC: not " + fail.join(", not ") : "SYMMETRIC" };
}

export function report(r) {
    if (r.notRun) return ["[h158] NOT RUN: " + r.notRun];
    const f = (a) => `Shiu's (right) ${a.shiu.toFixed(1)}, left ${a.other.toFixed(1)} Hz`;
    const out = [`[h158] R: ${r.R.ids.length} right-side neurons ${JSON.stringify(r.R.byType)}; the table's left side holds ${r.leftOfTypes.count} ${JSON.stringify(r.leftOfTypes.byType)} (all in Shiu's list: ${r.leftOfTypes.shiuAll})`,
                 `[h158] left only: ${f(r.leftOnly)}`, `[h158] right only: ${f(r.rightOnly)}`, `[h158] both: ${f(r.both)}`];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    if (r.verdict && r.verdict.weighed) out.push(`  mirror ${r.verdict.mirror}; balance (both) ${r.verdict.balance.toFixed(2)}`);
    if (r.verdict) out.push("[h158] " + r.verdict.verdict);
    return out;
}
