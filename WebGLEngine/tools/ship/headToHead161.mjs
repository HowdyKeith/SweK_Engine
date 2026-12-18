// WebGLEngine/tools/ship/headToHead161.mjs -- Round H161 (brain/HEAD_TO_HEAD.md): (A) do the LB3b veto by fixed side or by side relative
// to the sugar GRNs (sugar on the right via H159's M); (B) H160's tonic inhibitors C split by a direct synapse onto either MN9. Annotations
// are H153's pin (cite Schlegel et al. 2024, Dorkenwald et al. 2024, Matsliah et al. 2024, Berg et al. 2026, Tastekin et al. 2026).
// The command is headToHead161Cmd.mjs.
import fs from "node:fs";
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";
import { ofTypes, parseAnnotations } from "./headToHead158.mjs";
import { rankBy, candidates } from "./headToHead159.mjs";

export const STEPS = 10000, HZ = 150, SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), RIGHT_LB3B = 12, LEFT_LB3B = 13;
export const VETO = 0.5, BRAKE = 0.8, SHIU_MN9 = "720575940660219265";
export { parseAnnotations };

export function references(f159 = new URL("../../brain/rig-results/head-to-head159.json", import.meta.url), f160 = new URL("../../brain/rig-results/head-to-head160.json", import.meta.url)) {
    const a = JSON.parse(fs.readFileSync(f159, "utf8")), b = JSON.parse(fs.readFileSync(f160, "utf8"));
    return { M: a.M.ids, mOnly: a.mOnly.trials, C: b.C, veto: b.veto.shiu, vetoC: b.vetoC.shiu };
}

/** Split `ids` by a direct synapse onto either MN9 index. */
export function splitDirect(graph, ids, ml, mr) {
    const { rowPtr, col } = graph.net, d = [], o = [];
    for (const id of ids) { const i = graph.index.get(id); let hit = false; for (let e = rowPtr[i]; e < rowPtr[i + 1]; e++) if (col[e] === ml || col[e] === mr) { hit = true; break; } (hit ? d : o).push(id); }
    return { direct: d, indirect: o };
}

export function readOn(graph, ann, { steps = STEPS, seeds = SEEDS, hz = HZ, sugar = F.SUGAR_GRN_630, step = L.stepCpuActive, mn9 = F.MN9, C = references().C, log = null } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right), sug = F.lookup(graph.index, sugar).found, shiu = sug.map((i) => graph.ids[i]);
    const idx = (ids) => ids.map((id) => graph.index.get(id));
    const rB = idx(ofTypes(ann, graph.index, "right", ["LB3b"]).ids), lB = idx(ofTypes(ann, graph.index, "left", ["LB3b"]).ids);
    const M = rankBy(graph, ann, candidates(graph, ann, "right"), shiu, true).map((x) => x.id), mI = idx(M);
    const split = splitDirect(graph, C, ml, mr);
    const at = (list) => { const x = new Float64Array(n); for (const i of list) x[i] = hz; return x; };
    const o = { steps, step, ml, mr }, leftHz = (a) => a.trials.reduce((q, t) => q + t[0], 0) * 1e4 / steps / (a.trials.length || 1);
    const arm = (rate, sil = []) => { const a = armOf(graph, rate, sil, seeds, o); if (log) log(`  arm done: shiu ${a.shiu}`); return { ...a, other: leftHz(a) }; };
    return { n, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 }, rightLB3b: rB.length, leftLB3b: lB.length, M,
             Cd: split.direct, Ci: split.indirect, C,
             mOnly: arm(at(mI)), mRight: arm(at([...mI, ...rB])), mLeft: arm(at([...mI, ...lB])),
             vetoCd: arm(at([...sug, ...rB]), idx(split.direct)), vetoCi: arm(at([...sug, ...rB]), idx(split.indirect)) };
}

const same = (a, b) => a.length === b.length && a.every((t, j) => !!b[j] && t[0] === b[j][0] && t[1] === b[j][1]);

export function checks(r, { hashesOk = true, ref = references(), directOf = null } = {}) {
    const cd = new Set(r.Cd), all = [...r.Cd, ...r.Ci].sort().join(), want = [...ref.C].sort().join();
    return [
        { name: "1 the files match their pins; both MN9, 12 right and 13 left LB3b found; Shiu's MN9 is the right one", ok: hashesOk && r.mn9.found === 2 && r.rightLB3b === RIGHT_LB3B && r.leftLB3b === LEFT_LB3B && r.mn9.shiuIsRight === true },
        { name: "2 M equals H159's; the M-alone arm equals H159's M-only trials", ok: r.M.join() === ref.M.join() && same(r.mOnly.trials, ref.mOnly) },
        { name: "3 Cd and Ci are disjoint and together are H160's C; Cd is the members with a direct MN9 synapse", ok: r.Ci.every((id) => !cd.has(id)) && all === want && (!directOf || r.C.every((id) => directOf(id) === cd.has(id))), detail: `Cd ${r.Cd.length}, Ci ${r.Ci.length}` },
        { name: "4 every voltage finite", ok: [r.mOnly, r.mRight, r.mLeft, r.vetoCd, r.vetoCi].every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks, { ref = references() } = {}) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const b = r.mOnly.other, cutR = b > 0 ? 1 - r.mRight.other / b : 0, cutL = b > 0 ? 1 - r.mLeft.other / b : 0, vR = cutR >= VETO, vL = cutL >= VETO;
    const side = vL && !vR ? "SIDE RELATIVE TO SUGAR" : vR && !vL ? "FIXED SIDE" : vR && vL ? "BOTH VETO" : "NEITHER";
    const span = ref.vetoC - ref.veto, fd = span > 0 ? (r.vetoCd.shiu - ref.veto) / span : 0, fi = span > 0 ? (r.vetoCi.shiu - ref.veto) / span : 0;
    const brakes = [fd >= BRAKE && "DIRECT BRAKE", fi >= BRAKE && "INDIRECT BRAKE"].filter(Boolean);
    return { weighed: true, cutRight: cutR, cutLeft: cutL, side, restoreDirect: fd, restoreIndirect: fi, brakes, verdict: `${side}; ${brakes.length ? brakes.join(", ") : "SHARED"}` };
}

export function report(r) {
    if (r.notRun) return ["[h161] NOT RUN: " + r.notRun];
    const f = (a) => `Shiu's (right) ${a.shiu.toFixed(1)}, left ${a.other.toFixed(1)} Hz`;
    const out = [`[h161] right LB3b ${r.rightLB3b}, left LB3b ${r.leftLB3b}; C split: direct ${r.Cd.length}, indirect ${r.Ci.length}`,
                 `[h161] M alone: ${f(r.mOnly)}`, `[h161] M + right LB3b: ${f(r.mRight)}`, `[h161] M + left LB3b: ${f(r.mLeft)}`,
                 `[h161] veto, Cd silenced: ${f(r.vetoCd)}`, `[h161] veto, Ci silenced: ${f(r.vetoCi)}`];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    if (r.verdict && r.verdict.weighed) out.push(`  cut on M's MN9: right LB3b ${r.verdict.cutRight.toFixed(3)}, left LB3b ${r.verdict.cutLeft.toFixed(3)}; restoration: direct ${r.verdict.restoreDirect.toFixed(3)}, indirect ${r.verdict.restoreIndirect.toFixed(3)}`);
    if (r.verdict) out.push("[h161] " + r.verdict.verdict);
    return out;
}
