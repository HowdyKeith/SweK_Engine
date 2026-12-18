// WebGLEngine/tools/ship/headToHead152.mjs -- Round H152 (brain/HEAD_TO_HEAD.md): H150's high-water dip comes from inhibition that strong
// water recruits. Sugar 150 Hz; water 180 vs 260; silence the inhibitory neurons strong water switches on (R) or an equal control set (C).
// The command is headToHead152Cmd.mjs.
import fs from "node:fs";
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";

export const STEPS = 10000, SUGAR_HZ = 150, LOW = 180, HIGH = 260, SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
export const RISE_HZ = 5, RISE_X = 1.5, CAP = 200, TOL_HZ = 2;
export const SHIU_MN9 = "720575940660219265", FOUND = Object.freeze({ sugar: 20, water: 18 });

/** H150's sugar 150 / water 180 and 260 trials, from its committed result. */
export function h150Reference(file = new URL("../../brain/rig-results/head-to-head150.json", import.meta.url)) {
    const c = JSON.parse(fs.readFileSync(file, "utf8")).cells;
    return { [LOW]: c[`s${SUGAR_HZ}w${LOW}`].trials, [HIGH]: c[`s${SUGAR_HZ}w${HIGH}`].trials };
}

/** Inhibitory: at least one outgoing synapse and every outgoing count negative. */
export function inhibitory(net) {
    const out = new Uint8Array(net.n);
    for (let i = 0; i < net.n; i++) {
        const a = net.rowPtr[i], b = net.rowPtr[i + 1];
        if (b <= a) continue;
        let all = true; for (let k = a; k < b; k++) if (!(net.cnt[k] < 0)) { all = false; break; }
        out[i] = all ? 1 : 0;
    }
    return out;
}

/** R and C from per-neuron rates (Hz) at the low and high water rate. */
export function chooseSets(inh, low, high, { riseHz = RISE_HZ, riseX = RISE_X, cap = CAP } = {}) {
    const n = inh.length, rise = [], active = [];
    for (let i = 0; i < n; i++) {
        if (!inh[i]) continue;
        const d = high[i] - low[i];
        if (d >= riseHz && high[i] >= riseX * low[i]) rise.push(i);
        if (low[i] > 0) active.push(i);
    }
    rise.sort((a, b) => (high[b] - low[b]) - (high[a] - low[a]) || a - b);
    const R = rise.slice(0, cap), inR = new Set(R), ad = (i) => Math.abs(high[i] - low[i]);
    // Amended before the full run (HEAD_TO_HEAD.md): the smallest absolute change, ties most active at the low rate, then lower index.
    const C = active.filter((i) => !inR.has(i)).sort((a, b) => ad(a) - ad(b) || low[b] - low[a] || a - b).slice(0, R.length);
    return { R, C, qualified: rise.length };
}

export function readOn(graph, { steps = STEPS, seeds = SEEDS, sugarHz = SUGAR_HZ, low = LOW, high = HIGH, sets = { sugar: F.SUGAR_GRN_630, water: F.WATER_GRN },
                                 step = L.stepCpuActive, mn9 = F.MN9, choose = {}, log = null } = {}) {
    const n = graph.net.n, ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right);
    const sug = F.lookup(graph.index, sets.sugar).found, wat = F.lookup(graph.index, sets.water).found;
    const out = { n, found: { sugar: sug.length, water: wat.length }, mn9: { found: [ml, mr].filter((x) => x !== undefined).length, shiuIsRight: mn9.right === SHIU_MN9 } };
    const rateAt = (w) => { const r = new Float64Array(n); for (const i of sug) r[i] = sugarHz; for (const i of wat) r[i] = w; return r; };
    const o = { steps, step, ml, mr }, hz = (sum) => sum.map((c) => c * 1e4 / steps / seeds.length);
    const sumL = new Float64Array(n), sumH = new Float64Array(n);
    out.base = {
        [low]: armOf(graph, rateAt(low), [], seeds, { ...o, onCounts: (c) => { for (let i = 0; i < n; i++) sumL[i] += c[i]; } }),
        [high]: armOf(graph, rateAt(high), [], seeds, { ...o, onCounts: (c) => { for (let i = 0; i < n; i++) sumH[i] += c[i]; } }),
    };
    if (log) log(`[h152] base: water ${low} ${out.base[low].shiu.toFixed(1)} Hz, water ${high} ${out.base[high].shiu.toFixed(1)} Hz`);
    const lowHz = hz(sumL), highHz = hz(sumH), S = chooseSets(inhibitory(graph.net), lowHz, highHz, choose), ids = graph.ids || null;
    const tag = (i) => ({ i, id: ids ? ids[i] : String(i), low: lowHz[i], high: highHz[i] });
    out.sets = { qualified: S.qualified, R: S.R.map(tag), C: S.C.map(tag) };
    if (log) log(`[h152] R ${S.R.length} (of ${S.qualified} qualifying), C ${S.C.length}`);
    out.R = { [low]: armOf(graph, rateAt(low), S.R, seeds, o), [high]: armOf(graph, rateAt(high), S.R, seeds, o) };
    out.C = { [low]: armOf(graph, rateAt(low), S.C, seeds, o), [high]: armOf(graph, rateAt(high), S.C, seeds, o) };
    return out;
}

const same = (a, b) => a.length === b.length && a.every((t, j) => t[0] === b[j][0] && t[1] === b[j][1]);

export function checks(r, { hashesOk = true, ref = h150Reference(), low = LOW, high = HIGH } = {}) {
    const arms = [r.base[low], r.base[high], r.R[low], r.R[high], r.C[low], r.C[high]];
    return [
        { name: "1 the files match their pins; 20 sugar and 18 water GRNs and both MN9 found", ok: hashesOk && r.found.sugar === FOUND.sugar && r.found.water === FOUND.water && r.mn9.found === 2 && r.mn9.shiuIsRight === true },
        { name: `2 the base arms equal H150's sugar ${SUGAR_HZ} / water ${low} and ${high} trials exactly`, ok: same(r.base[low].trials, ref[low]) && same(r.base[high].trials, ref[high]) },
        { name: "3 R has at least one neuron, and C as many as R", ok: r.sets.R.length >= 1 && r.sets.C.length === r.sets.R.length, detail: `R ${r.sets.R.length}, C ${r.sets.C.length}` },
        { name: "4 every voltage finite", ok: arms.every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks, { low = LOW, high = HIGH } = {}) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const dip = (p) => p[low].shiu - p[high].shiu, d0 = dip(r.base), dR = dip(r.R), dC = dip(r.C);
    const rOk = dR <= TOL_HZ, cOk = dC <= TOL_HZ;
    return { weighed: true, dip: { base: d0, R: dR, C: dC }, size: r.sets.R.length,
             verdict: !rOk ? `NOT EXPLAINED: with R silenced the dip is ${dR.toFixed(1)} Hz` : cOk ? "INHIBITION, NOT SPECIFIC" : "RECRUITED INHIBITION" };
}

export function report(r, { low = LOW, high = HIGH } = {}) {
    if (r.notRun) return ["[h152] NOT RUN: " + r.notRun];
    const f = (p) => `water ${low} ${p[low].shiu.toFixed(1)} / water ${high} ${p[high].shiu.toFixed(1)} Hz`;
    const out = [`[h152] Shiu's MN9 at sugar ${SUGAR_HZ} Hz -- base: ${f(r.base)}; R silenced: ${f(r.R)}; C silenced: ${f(r.C)}`,
                 `[h152] R ${r.sets.R.length} (of ${r.sets.qualified} qualifying); largest risers: ` + r.sets.R.slice(0, 10).map((x) => `${x.id} ${x.low.toFixed(0)}->${x.high.toFixed(0)}`).join(", ")];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    const v = r.verdict;
    if (v && v.weighed) out.push(`  dip: base ${v.dip.base.toFixed(1)}, R silenced ${v.dip.R.toFixed(1)}, C silenced ${v.dip.C.toFixed(1)} Hz`);
    if (v) out.push("[h152] " + v.verdict);
    return out;
}
