// WebGLEngine/tools/ship/headToHead146.mjs -- Round H146 (brain/HEAD_TO_HEAD.md): water drives MN9, bitter does not and suppresses
// sugar's drive (Shiu et al. 2024). The run (readOn: four drive arms on the CPU active-set step), the checks, the verdict and the
// report. The command is headToHead146Cmd.mjs.
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { RIG_H142 } from "./headToHead144.mjs";

export const RATE = 150, TRIALS = 10, STEPS = 10000, WATER_HZ = 20, BITTER_SILENT_HZ = 2, SUPPRESS = 0.8;
export const FOUND = Object.freeze({ sugar: 20, water: 18, bitter: 20 });
export const ARMS = Object.freeze([{ id: "sugar", drive: ["sugar"] }, { id: "water", drive: ["water"] }, { id: "bitter", drive: ["bitter"] }, { id: "sugarBitter", drive: ["sugar", "bitter"] }]);
export const SETS = Object.freeze({ sugar: F.SUGAR_GRN_630, water: F.WATER_GRN, bitter: F.BITTER_GRN });
export { RIG_H142 };

const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);

/** graph: { index, net }. sets: name -> id list. Each arm drives the union of its sets at RATE; MN9 [left, right] per trial. */
export function readOn(graph, { trials = TRIALS, steps = STEPS, arms = ARMS, sets = SETS, step = L.stepCpuActive, mn9 = F.MN9 } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right);
    const found = Object.fromEntries(Object.entries(sets).map(([k, ids]) => [k, F.lookup(graph.index, ids)]));
    const out = { n, found: Object.fromEntries(Object.entries(found).map(([k, l]) => [k, l.found.length])), mn9: { found: [ml, mr].filter((x) => x !== undefined).length }, arms: {} };
    for (const arm of arms) {
        const rate = new Float64Array(n); for (const s of arm.drive) for (const i of found[s].found) rate[i] = RATE;
        const inp = L.inputsOf(n, { rate }), rows = [];
        let finite = true;
        for (let s = 0; s < trials; s++) {
            const st = L.makeState(n, 36); step(graph.net, inp, st, steps, { seed: s });
            for (let i = 0; i < n; i++) if (!Number.isFinite(st.v[i])) { finite = false; break; }
            rows.push([st.counts[ml] ?? 0, st.counts[mr] ?? 0]);
        }
        const hz = [0, 1].map((k) => mean(rows.map((r) => r[k] * 1e4 / steps)));
        out.arms[arm.id] = { trials: rows, finite, hz, mean: (hz[0] + hz[1]) / 2 };
    }
    return out;
}

export function checks(r, { hashesOk = true, rig = RIG_H142 } = {}) {
    const c = r.arms.sugar;
    return [
        { name: "1 the files match their pins; 20 sugar, 18 water and 20 bitter GRNs and both MN9 found", ok: hashesOk && Object.entries(FOUND).every(([k, v]) => r.found[k] === v) && r.mn9.found === 2, detail: JSON.stringify(r.found) },
        { name: "2 the sugar arm's per-trial MN9 counts equal the rig's H142 trials 0-9 exactly", ok: !!c && c.trials.length === TRIALS && c.trials.every((t, k) => t[0] === rig[k][0] && t[1] === rig[k][1]), detail: c ? JSON.stringify(c.trials) : "no sugar arm" },
        { name: "3 every voltage finite in every arm", ok: Object.values(r.arms).every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const A = r.arms, f = { waterDrives: A.water.mean >= WATER_HZ, bitterSilent: A.bitter.mean < BITTER_SILENT_HZ, bitterSuppresses: A.sugarBitter.mean <= SUPPRESS * A.sugar.mean };
    const names = { waterDrives: "WATER DRIVES", bitterSilent: "BITTER SILENT", bitterSuppresses: "BITTER SUPPRESSES" };
    const all = Object.values(f).every(Boolean);
    return { weighed: true, ...f, verdict: all ? "REPRODUCED" : "NOT REPRODUCED: " + Object.keys(f).filter((k) => !f[k]).map((k) => "not " + names[k]).join(", "), ratio: A.sugarBitter.mean / A.sugar.mean };
}

export function report(r) {
    if (r.notRun) return ["[h146] NOT RUN: " + r.notRun];
    const out = ["[h146] MN9 Hz [left, right] (mean) per arm:"];
    for (const [id, a] of Object.entries(r.arms)) out.push(`  ${id.padEnd(12)} ${a.hz.map((x) => x.toFixed(1)).join(" / ")}  (${a.mean.toFixed(1)})`);
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    if (r.verdict) out.push("[h146] " + r.verdict.verdict + (r.verdict.weighed ? `  (sugar+bitter / sugar = ${r.verdict.ratio.toFixed(3)})` : ""));
    return out;
}
