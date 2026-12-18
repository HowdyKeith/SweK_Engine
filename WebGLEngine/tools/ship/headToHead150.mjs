// WebGLEngine/tools/ship/headToHead150.mjs -- Round H150 (brain/HEAD_TO_HEAD.md): sugar and water together drive MN9 more than either
// alone (Shiu et al. 2024, fig 4e). A 5 x 4 grid of sugar and water GRN rates, graded on Shiu's MN9. The command is headToHead150Cmd.mjs.
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { RIG_H142 } from "./headToHead144.mjs";

export const TRIALS = 10, STEPS = 10000, TOL_HZ = 2, SUM_MIN = 3;
export const SHIU_MN9 = "720575940660219265";
export const SUGAR = Object.freeze([0, 50, 100, 150, 200]), WATER = Object.freeze([0, 100, 180, 260]);
export const FOUND = Object.freeze({ sugar: 20, water: 18 });
export const SETS = Object.freeze({ sugar: F.SUGAR_GRN_630, water: F.WATER_GRN });
// H147's water trials, [flysim left, flysim right] per seed 0-9 (brain/rig-results/head-to-head147.json).
export const H147_WATER = Object.freeze({
    180: [[7, 28], [12, 31], [6, 27], [12, 36], [12, 37], [8, 27], [6, 26], [16, 37], [11, 29], [11, 35]],
    260: [[21, 65], [22, 63], [22, 61], [28, 63], [27, 69], [25, 64], [27, 71], [27, 66], [23, 68], [25, 64]],
});
export { RIG_H142 };
export const key = (s, w) => `s${s}w${w}`;

const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);

/** graph: { index, net }. Every grid cell: sugar GRNs at s Hz and water GRNs at w Hz; per trial [flysim left MN9, flysim right MN9]. */
export function readOn(graph, { trials = TRIALS, steps = STEPS, sugar = SUGAR, water = WATER, sets = SETS, step = L.stepCpuActive, mn9 = F.MN9 } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right);
    const found = { sugar: F.lookup(graph.index, sets.sugar).found, water: F.lookup(graph.index, sets.water).found };
    const out = { n, found: { sugar: found.sugar.length, water: found.water.length }, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 }, cells: {} };
    for (const s of sugar) for (const w of water) {
        const rate = new Float64Array(n); for (const i of found.sugar) rate[i] = s; for (const i of found.water) rate[i] = w;
        const inp = L.inputsOf(n, { rate }), rows = [];
        let finite = true;
        for (let t = 0; t < trials; t++) {
            const st = L.makeState(n, 36); step(graph.net, inp, st, steps, { seed: t });
            for (let i = 0; i < n; i++) if (!Number.isFinite(st.v[i])) { finite = false; break; }
            rows.push([st.counts[ml] ?? 0, st.counts[mr] ?? 0]);
        }
        const hz = [0, 1].map((k) => mean(rows.map((r) => r[k] * 1e4 / steps)));
        out.cells[key(s, w)] = { sugar: s, water: w, trials: rows, finite, hz, shiu: hz[1] };
    }
    return out;
}

export function checks(r, { hashesOk = true, rig = RIG_H142, h147 = H147_WATER } = {}) {
    const same = (c, ref) => !!c && c.trials.length === ref.length && c.trials.every((t, k) => t[0] === ref[k][0] && t[1] === ref[k][1]);
    return [
        { name: "1 the files match their pins; 20 sugar and 18 water GRNs and both MN9 found; Shiu's MN9 is the one read", ok: hashesOk && r.found.sugar === FOUND.sugar && r.found.water === FOUND.water && r.mn9.found === 2 && r.mn9.shiuIsRight === true, detail: JSON.stringify(r.found) },
        { name: "2 sugar 150 / water 0 equals Greener's H142 trials 0-9 exactly", ok: same(r.cells[key(150, 0)], rig) },
        { name: "3 sugar 0 / water 180 and 260 equal H147's water trials exactly", ok: same(r.cells[key(0, 180)], h147[180]) && same(r.cells[key(0, 260)], h147[260]) },
        { name: "4 every voltage finite in every cell", ok: SUGAR.every((s) => WATER.every((w) => r.cells[key(s, w)] && r.cells[key(s, w)].finite)) },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const at = (s, w) => r.cells[key(s, w)].shiu, breaks = [];
    for (let a = 0; a < SUGAR.length; a++) for (let b = 0; b < WATER.length; b++) {
        if (a > 0 && at(SUGAR[a], WATER[b]) < at(SUGAR[a - 1], WATER[b]) - TOL_HZ) breaks.push(key(SUGAR[a], WATER[b]) + "<" + key(SUGAR[a - 1], WATER[b]));
        if (b > 0 && at(SUGAR[a], WATER[b]) < at(SUGAR[a], WATER[b - 1]) - TOL_HZ) breaks.push(key(SUGAR[a], WATER[b]) + "<" + key(SUGAR[a], WATER[b - 1]));
    }
    const inner = [];
    for (const s of [50, 100]) for (const w of [100, 180]) inner.push({ cell: key(s, w), sums: at(s, w) > Math.max(at(s, 0), at(0, w)) + TOL_HZ });
    const f = { monotone: breaks.length === 0, summates: inner.filter((x) => x.sums).length >= SUM_MIN };
    const miss = [!f.monotone && "not MONOTONE", !f.summates && "not SUMMATES"].filter(Boolean);
    let top = null; for (const s of SUGAR) for (const w of WATER) if (!top || at(s, w) > at(top[0], top[1])) top = [s, w];
    return { weighed: true, ...f, breaks, inner, top: key(top[0], top[1]), verdict: miss.length ? "NOT REPRODUCED: " + miss.join(", ") : "ADDS UP" };
}

export function report(r) {
    if (r.notRun) return ["[h150] NOT RUN: " + r.notRun];
    const out = ["[h150] Shiu's MN9 (Hz): rows sugar, columns water " + WATER.join(" / ")];
    for (const s of SUGAR) out.push(`  sugar ${String(s).padStart(3)}: ` + WATER.map((w) => { const c = r.cells[key(s, w)]; return c ? c.shiu.toFixed(1).padStart(6) : "     -"; }).join(" "));
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    const v = r.verdict;
    if (v) out.push("[h150] " + v.verdict + (v.weighed ? `  (summates in ${v.inner.filter((x) => x.sums).length}/4; breaks ${v.breaks.length}; top ${v.top})` : ""));
    return out;
}
