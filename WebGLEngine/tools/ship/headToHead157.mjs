// WebGLEngine/tools/ship/headToHead157.mjs -- Round H157 (brain/HEAD_TO_HEAD.md): why the two MN9 fire at different rates under sugar.
// Net synaptic drive onto each MN9 (partner rate x signed synapses), split by cell type with H153's pinned annotations (cite Schlegel et
// al. 2024, Dorkenwald et al. 2024, Matsliah et al. 2024, Berg et al. 2026, Tastekin et al. 2026); sugar GRNs by side. The command is
// headToHead157Cmd.mjs.
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";
import { RIG_H142 } from "./headToHead144.mjs";

export const STEPS = 10000, HZ = 150, SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), RATIO = 1.2, TOP = 5;
const SUGAR_FOUND = 20;
export const SHIU_MN9 = "720575940660219265", SUGAR_21ST = "720575940620900446";
export { RIG_H142 };

/** Net drive onto target index t from per-neuron rates: { total, byKey: Map(key -> drive) }, key from keyOf(i). */
export function driveOnto(net, t, rate, keyOf) {
    const byKey = new Map(); let total = 0;
    for (let i = 0; i < net.n; i++) {
        let s = 0; for (let k = net.rowPtr[i]; k < net.rowPtr[i + 1]; k++) if (net.col[k] === t) s += net.cnt[k];
        if (s === 0 || rate[i] === 0) continue;
        const d = rate[i] * s; total += d; const key = keyOf(i); byKey.set(key, (byKey.get(key) || 0) + d);
    }
    return { total, byKey };
}

/** The per-type difference right - left, largest absolute first (ties: key order), each with its share of the total difference. */
export function splitDifference(right, left, top = TOP) {
    const keys = [...new Set([...right.byKey.keys(), ...left.byKey.keys()])].sort(), diff = right.total - left.total;
    const rows = keys.map((k) => { const d = (right.byKey.get(k) || 0) - (left.byKey.get(k) || 0); return { key: k, right: right.byKey.get(k) || 0, left: left.byKey.get(k) || 0, diff: d, share: diff !== 0 ? d / diff : 0 }; });
    rows.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff) || (a.key < b.key ? -1 : 1));
    return { diff, rows: rows.slice(0, top) };
}

export function readOn(graph, ann, { steps = STEPS, seeds = SEEDS, hz = HZ, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9 } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sugarIdx = F.lookup(graph.index, sugar).found, ids = graph.ids;
    const at = (r) => { const x = new Float64Array(n); for (const i of r) x[i] = hz; return x; };
    const o = { steps, step, ml, mr }, sum = new Float64Array(n);
    const base = armOf(graph, at(sugarIdx), [], seeds, { ...o, onCounts: (c) => { for (let i = 0; i < n; i++) sum[i] += c[i]; } });
    const rate = Array.from(sum, (c) => c * 1e4 / steps / seeds.length);
    const keyOf = (i) => { const a = ann.get(ids[i]); return a && a.cell_type ? a.cell_type : "id " + ids[i]; };
    const dR = driveOnto(graph.net, mr, rate, keyOf), dL = driveOnto(graph.net, ml, rate, keyOf);
    const sideOf = (id) => (ann.get(id) ? ann.get(id).side : null), sides = { left: [], right: [], other: [] };
    for (const i of sugarIdx) { const s = sideOf(ids[i]); (s === "left" || s === "right" ? sides[s] : sides.other).push(ids[i]); }
    const left = (a) => a.trials.reduce((q, t) => q + t[0], 0) * 1e4 / steps / (a.trials.length || 1);
    const sideArm = (list) => { const a = armOf(graph, at(list.map((id) => graph.index.get(id))), [], seeds, o); return { ...a, other: left(a) }; };
    return { n, sugarFound: sugarIdx.length, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 },
             annotated: { sugar: sugarIdx.filter((i) => ann.has(ids[i])).length, mn9: [mn9.left, mn9.right].filter((id) => ann.has(id)).length },
             base: { ...base, other: left(base) }, drive: { right: dR.total, left: dL.total }, split: splitDifference(dR, dL),
             sides: { left: sides.left.length, right: sides.right.length, other: sides.other.length, twentyFirst: sideOf(SUGAR_21ST) },
             leftOnly: sideArm(sides.left), rightOnly: sideArm(sides.right) };
}

const same = (a, b) => a.length === b.length && a.every((t, j) => !!b[j] && t[0] === b[j][0] && t[1] === b[j][1]);

export function checks(r, { hashesOk = true, rig = RIG_H142 } = {}) {
    return [
        { name: "1 the files match their pins; 20 sugar GRNs and both MN9 found", ok: hashesOk && r.sugarFound === SUGAR_FOUND && r.mn9.found === 2 && r.mn9.shiuIsRight === true },
        { name: "2 the base arm's trials equal Greener's H142 trials 0-9 exactly", ok: same(r.base.trials, rig) },
        { name: "3 every sugar GRN and both MN9 are in the annotations table", ok: r.annotated.sugar === SUGAR_FOUND && r.annotated.mn9 === 2 },
        { name: "4 every voltage finite", ok: r.base.finite && r.leftOnly.finite && r.rightOnly.finite },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const ratio = r.drive.left > 0 ? r.drive.right / r.drive.left : Infinity, inDrive = ratio >= RATIO && r.base.shiu > r.base.other;
    return { weighed: true, ratio, inDrive, top: r.split.rows[0] ? r.split.rows[0].key : null, verdict: inDrive ? "IN THE DRIVE" : `NOT IN THE DRIVE: D(right) / D(left) = ${ratio.toFixed(2)}` };
}

export function report(r) {
    if (r.notRun) return ["[h157] NOT RUN: " + r.notRun];
    const f = (a) => `Shiu's (right) ${a.shiu.toFixed(1)}, left ${a.other.toFixed(1)} Hz`;
    const out = [`[h157] sugar ${HZ} Hz: ${f(r.base)}; net drive right ${r.drive.right.toFixed(0)}, left ${r.drive.left.toFixed(0)}`,
                 `[h157] sugar GRNs by side: left ${r.sides.left}, right ${r.sides.right}, other ${r.sides.other}; the 21st: ${r.sides.twentyFirst ?? "not in the table"}`,
                 `[h157] left GRNs only: ${f(r.leftOnly)}; right GRNs only: ${f(r.rightOnly)}`,
                 "[h157] largest contributions to D(right) - D(left):", ...r.split.rows.map((x) => `    ${x.key}: right ${x.right.toFixed(0)}, left ${x.left.toFixed(0)}, diff ${x.diff.toFixed(0)} (${(100 * x.share).toFixed(0)}%)`)];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    if (r.verdict) out.push("[h157] " + r.verdict.verdict);
    return out;
}
