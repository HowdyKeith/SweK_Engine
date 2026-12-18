// WebGLEngine/tools/ship/headToHead160.mjs -- Round H160 (brain/HEAD_TO_HEAD.md): the LB3b veto. (A) which inhibitory neurons carry
// it (rise set R silenced vs a matched control C, as H152); (B) whether the left LB3b do the same; (C) whether the two sides add at MN9
// at 75 Hz. Annotations are H153's pin (cite Schlegel et al. 2024, Dorkenwald et al. 2024, Matsliah et al. 2024, Berg et al. 2026,
// Tastekin et al. 2026). The command is headToHead160Cmd.mjs.
import fs from "node:fs";
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";
import { RIG_H142 } from "./headToHead144.mjs";
import { inhibitory } from "./headToHead152.mjs";
import { ofTypes, parseAnnotations } from "./headToHead158.mjs";
import { rankBy, candidates } from "./headToHead159.mjs";

export const STEPS = 10000, HZ = 150, LOW_HZ = 75, SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), SUGAR_FOUND = 20, RIGHT_LB3B = 12;
export const RISE_HZ = 5, RISE_X = 1.5, CAP = 200, RESTORE = 0.8, CONTROL = 0.5, SUPPRESS = 0.5, ADD = 0.8, SHIU_MN9 = "720575940660219265";
export { RIG_H142, parseAnnotations };

export function h159Reference(file = new URL("../../brain/rig-results/head-to-head159.json", import.meta.url)) {
    const d = JSON.parse(fs.readFileSync(file, "utf8"));
    return { veto: d.byType.LB3b.trials, M: d.M.ids };
}

/** R: inhibitory, not driven, rate up by >= riseHz and >= riseX times from base to veto, largest rise first, capped.
 *  C: as many inhibitory neurons not in R and not driven, active in base, smallest |change| (ties: more active in base, lower index). */
export function chooseSets(inh, base, veto, driven, { riseHz = RISE_HZ, riseX = RISE_X, cap = CAP } = {}) {
    const dr = new Set(driven), rise = [], active = [];
    for (let i = 0; i < inh.length; i++) {
        if (!inh[i] || dr.has(i)) continue;
        if (veto[i] - base[i] >= riseHz && veto[i] >= riseX * base[i]) rise.push(i);
        if (base[i] > 0) active.push(i);
    }
    rise.sort((a, b) => (veto[b] - base[b]) - (veto[a] - base[a]) || a - b);
    const R = rise.slice(0, cap), inR = new Set(R), ad = (i) => Math.abs(veto[i] - base[i]);
    const C = active.filter((i) => !inR.has(i)).sort((a, b) => ad(a) - ad(b) || base[b] - base[a] || a - b).slice(0, R.length);
    return { R, C, qualified: rise.length };
}

export function readOn(graph, ann, { steps = STEPS, seeds = SEEDS, hz = HZ, lowHz = LOW_HZ, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9, choose = {}, log = null } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sug = F.lookup(graph.index, sugar).found, shiu = sug.map((i) => graph.ids[i]);
    const idx = (ids) => ids.map((id) => graph.index.get(id));
    const rB = idx(ofTypes(ann, graph.index, "right", ["LB3b"]).ids), lB = idx(ofTypes(ann, graph.index, "left", ["LB3b"]).ids.filter((id) => !shiu.includes(id)));
    const M = rankBy(graph, ann, candidates(graph, ann, "right"), shiu, true).map((x) => x.id), mI = idx(M);
    const at = (list, r = hz) => { const x = new Float64Array(n); for (const i of list) x[i] = r; return x; };
    const o = { steps, step, ml, mr }, leftHz = (a) => a.trials.reduce((q, t) => q + t[0], 0) * 1e4 / steps / (a.trials.length || 1);
    const arm = (rate, sil = [], extra = {}) => { const a = armOf(graph, rate, sil, seeds, { ...o, ...extra }); if (log) log(`  arm done: shiu ${a.shiu}`); return { ...a, other: leftHz(a) }; };
    const sB = new Float64Array(n), sV = new Float64Array(n), acc = (s) => ({ onCounts: (c) => { for (let i = 0; i < n; i++) s[i] += c[i]; } });
    const base = arm(at(sug), [], acc(sB)), veto = arm(at([...sug, ...rB]), [], acc(sV));
    const hzOf = (s) => s.map((c) => c * 1e4 / steps / seeds.length), sets = chooseSets(inhibitory(graph.net), hzOf(sB), hzOf(sV), [...sug, ...rB], choose);
    return { n, sugarFound: sug.length, rightLB3b: rB.length, leftLB3b: lB.length, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 },
             M, R: sets.R.map((i) => graph.ids[i]), C: sets.C.map((i) => graph.ids[i]), qualified: sets.qualified,
             base, veto, vetoR: arm(at([...sug, ...rB]), sets.R), vetoC: arm(at([...sug, ...rB]), sets.C), leftAdd: arm(at([...sug, ...lB])),
             low: { shiu20: arm(at(sug, lowHz)), m: arm(at(mI, lowHz)), both: arm(at([...sug, ...mI], lowHz)) } };
}

const same = (a, b) => a.length === b.length && a.every((t, j) => !!b[j] && t[0] === b[j][0] && t[1] === b[j][1]);
const arms = (r) => [r.base, r.veto, r.vetoR, r.vetoC, r.leftAdd, r.low.shiu20, r.low.m, r.low.both];

export function checks(r, { hashesOk = true, rig = RIG_H142, ref = h159Reference() } = {}) {
    const inR = new Set(r.R);
    return [
        { name: "1 the files match their pins; 20 sugar GRNs, both MN9 and 12 right LB3b found; Shiu's MN9 is the right one", ok: hashesOk && r.sugarFound === SUGAR_FOUND && r.mn9.found === 2 && r.rightLB3b === RIGHT_LB3B && r.mn9.shiuIsRight === true },
        { name: "2 base equals H142 trials 0-9; the veto arm equals H159's; M equals H159's", ok: same(r.base.trials, rig) && same(r.veto.trials, ref.veto) && r.M.join() === ref.M.join() },
        { name: "3 R has at least one neuron; C the same number, disjoint from R", ok: r.R.length >= 1 && r.C.length === r.R.length && r.C.every((id) => !inR.has(id)), detail: `R ${r.R.length} (qualified ${r.qualified}), C ${r.C.length}` },
        { name: "4 every voltage finite", ok: arms(r).every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const b = r.base.shiu, restores = r.vetoR.shiu >= RESTORE * b, inert = r.vetoC.shiu < CONTROL * b;
    const carries = restores && inert, cut = b > 0 ? 1 - r.leftAdd.shiu / b : 0, leftSuppresses = cut >= SUPPRESS;
    const addR = r.low.both.shiu / ((r.low.shiu20.shiu + r.low.m.shiu) || 1), addL = r.low.both.other / ((r.low.shiu20.other + r.low.m.other) || 1);
    const adds = addR >= ADD && addL >= ADD;
    const a = carries ? "R CARRIES" : "NOT CARRIES (" + [!restores && "R does not restore", !inert && "C not inert"].filter(Boolean).join(", ") + ")";
    return { weighed: true, restores, inert, carries, leftCut: cut, leftSuppresses, addRight: addR, addLeft: addL, adds,
             verdict: `${a}; ${leftSuppresses ? "LEFT SUPPRESSES" : "LEFT DOES NOT SUPPRESS"}; ${adds ? "ADDS AT 75" : "DOES NOT ADD AT 75"}` };
}

export function report(r) {
    if (r.notRun) return ["[h160] NOT RUN: " + r.notRun];
    const f = (a) => `Shiu's (right) ${a.shiu.toFixed(1)}, left ${a.other.toFixed(1)} Hz`;
    const out = [`[h160] right LB3b ${r.rightLB3b}; left LB3b added ${r.leftLB3b}; R ${r.R.length} (qualified ${r.qualified}); C ${r.C.length}`,
                 `[h160] base: ${f(r.base)}`, `[h160] veto: ${f(r.veto)}`, `[h160] veto, R silenced: ${f(r.vetoR)}`, `[h160] veto, C silenced: ${f(r.vetoC)}`,
                 `[h160] Shiu's 20 + left LB3b: ${f(r.leftAdd)}`, `[h160] 75 Hz Shiu's 20: ${f(r.low.shiu20)}`, `[h160] 75 Hz M: ${f(r.low.m)}`, `[h160] 75 Hz both: ${f(r.low.both)}`];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    if (r.verdict && r.verdict.weighed) out.push(`  restores ${r.verdict.restores}; control inert ${r.verdict.inert}; left cut ${r.verdict.leftCut.toFixed(3)}; add ratio right ${r.verdict.addRight.toFixed(2)}, left ${r.verdict.addLeft.toFixed(2)}`);
    if (r.verdict) out.push("[h160] " + r.verdict.verdict);
    return out;
}
