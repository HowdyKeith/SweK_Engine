// WebGLEngine/tools/ship/headToHead147.mjs -- Round H147 (brain/HEAD_TO_HEAD.md): water on Shiu's own setup -- his rate sweep
// (20-260 Hz, figures.ipynb fig 4a) graded on his single MN9 id 720575940660219265 (flysim's and F.MN9's "right"). The run, the
// checks, the verdict and the report. The command is headToHead147Cmd.mjs.
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { RIG_H142 } from "./headToHead144.mjs";

export const TRIALS = 10, STEPS = 10000, BAR_HZ = 20, RISES_MIN = 10;
export const SHIU_MN9 = "720575940660219265";
export const RATES = Object.freeze([20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260]);
export const FOUND = Object.freeze({ sugar: 20, water: 18 });
export const SETS = Object.freeze({ sugar: F.SUGAR_GRN_630, water: F.WATER_GRN });
// H146's water trials at 150 Hz, [flysim left, flysim right] per seed 0-9 (brain/rig-results/head-to-head146.json).
export const H146_WATER = Object.freeze([[3, 14], [3, 13], [1, 10], [3, 16], [1, 11], [3, 14], [1, 11], [0, 8], [2, 14], [1, 9]].map((t) => Object.freeze(t)));
export const ARMS = Object.freeze([
    ...RATES.map((r) => ({ id: "water" + r, drive: ["water"], rate: r })),
    { id: "water150", drive: ["water"], rate: 150 },
    { id: "sugar150", drive: ["sugar"], rate: 150 },
]);
export { RIG_H142 };

const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);

/** graph: { index, net }. Each arm drives the union of its sets at its rate; per trial [flysim left MN9, flysim right MN9]. */
export function readOn(graph, { trials = TRIALS, steps = STEPS, arms = ARMS, sets = SETS, step = L.stepCpuActive, mn9 = F.MN9 } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right);
    const found = Object.fromEntries(Object.entries(sets).map(([k, ids]) => [k, F.lookup(graph.index, ids)]));
    const out = { n, found: Object.fromEntries(Object.entries(found).map(([k, l]) => [k, l.found.length])), mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 }, arms: {} };
    for (const arm of arms) {
        const rate = new Float64Array(n); for (const s of arm.drive) for (const i of found[s].found) rate[i] = arm.rate;
        const inp = L.inputsOf(n, { rate }), rows = [];
        let finite = true;
        for (let s = 0; s < trials; s++) {
            const st = L.makeState(n, 36); step(graph.net, inp, st, steps, { seed: s });
            for (let i = 0; i < n; i++) if (!Number.isFinite(st.v[i])) { finite = false; break; }
            rows.push([st.counts[ml] ?? 0, st.counts[mr] ?? 0]);
        }
        const hz = [0, 1].map((k) => mean(rows.map((r) => r[k] * 1e4 / steps)));
        out.arms[arm.id] = { rate: arm.rate, trials: rows, finite, hz, shiu: hz[1] };
    }
    return out;
}

export function checks(r, { hashesOk = true, rig = RIG_H142, h146 = H146_WATER } = {}) {
    const same = (a, ref) => !!a && a.trials.length === ref.length && a.trials.every((t, k) => t[0] === ref[k][0] && t[1] === ref[k][1]);
    return [
        { name: "1 the files match their pins; 20 sugar and 18 water GRNs and both MN9 found; Shiu's MN9 is the one read", ok: hashesOk && r.found.sugar === FOUND.sugar && r.found.water === FOUND.water && r.mn9.found === 2 && r.mn9.shiuIsRight === true, detail: JSON.stringify(r.found) },
        { name: "2 the sugar arm's per-trial MN9 counts equal the rig's H142 trials 0-9 exactly", ok: same(r.arms.sugar150, rig) },
        { name: "3 water at 150 Hz equals H146's water trials exactly, per trial and both MN9", ok: same(r.arms.water150, h146) },
        { name: "4 every voltage finite in every arm", ok: Object.values(r.arms).every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const sweep = RATES.map((x) => r.arms["water" + x].shiu);
    let rises = 0; for (let k = 1; k < sweep.length; k++) if (sweep[k] > sweep[k - 1]) rises++;
    const at260 = sweep[sweep.length - 1], f = { drives: at260 >= BAR_HZ, rises: at260 > sweep[0] && rises >= RISES_MIN };
    const firstAt = RATES.find((x) => r.arms["water" + x].shiu >= BAR_HZ) ?? null;
    const miss = [!f.drives && "not WATER DRIVES AT 260", !f.rises && "not RISES WITH RATE"].filter(Boolean);
    return { weighed: true, ...f, rises, at260, firstAt, ratioToSugar: at260 / r.arms.sugar150.shiu, verdict: miss.length ? "NOT REPRODUCED: " + miss.join(", ") : "REPRODUCED" };
}

export function report(r) {
    if (r.notRun) return ["[h147] NOT RUN: " + r.notRun];
    const out = ["[h147] MN9 Hz, Shiu's id 720575940660219265 (the other MN9 in brackets):"];
    for (const [id, a] of Object.entries(r.arms)) out.push(`  ${id.padEnd(10)} ${a.shiu.toFixed(1).padStart(6)}  (${a.hz[0].toFixed(1)})`);
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    const v = r.verdict;
    if (v) out.push("[h147] " + v.verdict + (v.weighed ? `  (260 Hz: ${v.at260.toFixed(1)} Hz; rises in ${v.rises}/12; first >= 20 Hz at ${v.firstAt ?? "none"}; ${v.ratioToSugar.toFixed(2)}x sugar)` : ""));
    return out;
}
