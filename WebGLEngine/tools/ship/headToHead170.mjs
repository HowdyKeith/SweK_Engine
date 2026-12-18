// WebGLEngine/tools/ship/headToHead170.mjs -- Round H170 (brain/HEAD_TO_HEAD.md): the port against Shiu et al. 2024's own figure values,
// fig. 3b/3c (MN9 under sugar with bitter or Ir94e) and fig. 5g (aBN1 under JO-CE or JO-F), on the main library's default (Brian2's) rule.
// Reference values were read from the published figure images before any arm ran (see the registration). The command is headToHead170Cmd.mjs.
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as H169 from "./headToHead169.mjs";

export const STEPS = 10000, SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), RUNAWAY = 64239;
export const TOL_HZ = 10, TOL_FRAC = 0.25, FIG3_NEED = 23, FIG5_NEED = 15, SPARE_IR_MIN = 40, SPARE_BITTER_MAX = 25;
export const LISTS = Object.freeze({ SUGAR: F.SUGAR_GRN_630, IR94E: H169.IR94E_GRN, BITTER: F.BITTER_GRN, JO_CE: H169.JON_CE, JO_F: H169.JON_F });
export const FOUND = Object.freeze({ SUGAR: 20, IR94E: 18, BITTER: 20, JO_CE: 69, JO_F: 60 });
export const MN9 = F.MN9.right, ABN1 = H169.ABN1;
export const SUGAR_RATES = Object.freeze([60, 100, 140, 200]), SECOND_RATES = Object.freeze([40, 100, 200]), JO_RATES = Object.freeze([20, 40, 60, 80, 100, 120, 140, 160, 180]);
/** Read off the figures (registration): [sugar rate] -> value, and [second rate][sugar rate] -> value. */
export const FIG3 = Object.freeze({
    alone: { 60: 36.2, 100: 66.5, 140: 79.7, 200: 92.6 },
    IR94E: { 40: { 60: 6.7, 100: 54.2, 140: 73.8, 200: 88.8 }, 100: { 60: 1.2, 100: 16.6, 140: 53.1, 200: 77.5 }, 200: { 60: 1.0, 100: 3.7, 140: 25.7, 200: 63.1 } },
    BITTER: { 40: { 60: 10.8, 100: 44.6, 140: 65.3, 200: 78.7 }, 100: { 60: 1.0, 100: 4.2, 140: 23.4, 200: 54.2 }, 200: { 60: 0.5, 100: 1.0, 140: 1.2, 200: 11.2 } } });
export const FIG5G = Object.freeze({ JO_CE: { 20: 0, 40: 0, 60: 3.5, 80: 13.0, 100: 25.5, 120: 37.7, 140: 47.1, 160: 54.8, 180: 61.4 },
                                     JO_F: { 20: 0, 40: 0, 60: 0.3, 80: 0.7, 100: 1.0, 120: 0.9, 140: 1.0, 160: 1.4, 180: 2.1 } });

/** Every arm: name, drive {list -> Hz}, the neuron read, the figure's value. 28 fig. 3 arms then 18 fig. 5g arms. */
export function arms() {
    const out = [];
    for (const s of SUGAR_RATES) out.push({ name: `sugar${s}`, fig: "3", drive: { SUGAR: s }, read: MN9, ref: FIG3.alone[s] });
    for (const k of ["IR94E", "BITTER"]) for (const x of SECOND_RATES) for (const s of SUGAR_RATES)
        out.push({ name: `sugar${s}+${k.toLowerCase()}${x}`, fig: "3", drive: { SUGAR: s, [k]: x }, read: MN9, ref: FIG3[k][x][s] });
    for (const k of ["JO_CE", "JO_F"]) for (const x of JO_RATES) out.push({ name: `${k.toLowerCase()}${x}`, fig: "5g", drive: { [k]: x }, read: ABN1, ref: FIG5G[k][x] });
    return out;
}

export function runArm(graph, a, { seeds = SEEDS, steps = STEPS, step = L.stepCpuActive } = {}) {
    const n = graph.net.n, rate = new Float64Array(n);
    for (const [k, hz] of Object.entries(a.drive)) for (const id of LISTS[k]) { const i = graph.index.get(id); if (i !== undefined) rate[i] = hz; }
    const inp = L.inputsOf(n, { rate }), at = graph.index.get(a.read), counts = [];
    let finite = true, total = 0;
    for (const s of seeds) {
        const st = L.makeState(n, 36); step(graph.net, inp, st, steps, { seed: s });
        for (let i = 0; i < n; i++) if (!Number.isFinite(st.v[i])) { finite = false; break; }
        total += st.spikes.length; counts.push(at === undefined ? 0 : st.counts[at]);
    }
    return { name: a.name, fig: a.fig, ref: a.ref, counts, hz: counts.reduce((x, y) => x + y, 0) * 1e4 / steps / (seeds.length || 1), spikes: total / (seeds.length || 1), finite };
}

export function readOn(graph, { seeds = SEEDS, steps = STEPS, step = L.stepCpuActive, log = null, only = null } = {}) {
    const found = Object.fromEntries(Object.entries(LISTS).map(([k, v]) => [k, v.filter((id) => graph.index.has(id)).length]));
    const reads = { MN9: graph.index.has(MN9), ABN1: graph.index.has(ABN1) }, out = [];
    for (const a of arms()) { if (only && !only(a)) continue; const r = runArm(graph, a, { seeds, steps, step }); out.push(r); if (log) log(`[h170] ${a.name}: ${r.hz.toFixed(1)} Hz (figure ${a.ref}), ${r.spikes.toFixed(0)} spikes/trial`); }
    return { n: graph.net.n, found, reads, arms: out };
}

export const within = (port, fig) => Math.abs(port - fig) <= Math.max(TOL_HZ, TOL_FRAC * fig);

export function checks(r) {
    const run = r.arms.filter((a) => a.spikes > RUNAWAY).map((a) => a.name);
    return [
        { name: "V1 every listed neuron found (20 sugar, 18 Ir94e, 20 bitter, 69 JO-CE, 60 JO-F; MN9, aBN1) and all 46 arms run", ok: Object.entries(FOUND).every(([k, v]) => r.found[k] === v) && r.reads.MN9 && r.reads.ABN1 && r.arms.length === 46, detail: JSON.stringify(r.found) },
        { name: "V2 every voltage finite", ok: r.arms.every((a) => a.finite) },
        { name: `V3 no arm a runaway (whole-brain spikes per trial above ${RUNAWAY})`, ok: run.length === 0, detail: run.join(", ") || "none" },
    ];
}

function score(list) {
    const d = list.map((a) => a.hz - a.ref), hit = list.filter((a) => within(a.hz, a.ref)).length;
    const worst = list.reduce((w, a) => (Math.abs(a.hz - a.ref) > Math.abs(w.hz - w.ref) ? a : w), list[0]);
    return { hit, of: list.length, rms: Math.sqrt(d.reduce((s, x) => s + x * x, 0) / (d.length || 1)), worst: worst && { name: worst.name, port: worst.hz, fig: worst.ref } };
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const f3 = score(r.arms.filter((a) => a.fig === "3")), f5 = score(r.arms.filter((a) => a.fig === "5g"));
    const g = (nm) => r.arms.find((a) => a.name === nm).hz, ir = g("sugar200+ir94e200"), bi = g("sugar200+bitter200");
    const spare = ir >= SPARE_IR_MIN && bi <= SPARE_BITTER_MAX;
    return { weighed: true, fig3: f3, fig5g: f5, ir94e200: ir, bitter200: bi,
             verdict: [f3.hit >= FIG3_NEED ? "FIG 3 MATCHES" : "FIG 3 DIFFERS", f5.hit >= FIG5_NEED ? "FIG 5G MATCHES" : "FIG 5G DIFFERS", spare ? "IR94E SPARES STRONG SUGAR" : "NO SPARING"].join("; ") };
}

export function report(r) {
    const out = r.arms.map((a) => `[h170] ${a.name.padEnd(22)} port ${a.hz.toFixed(1).padStart(5)}  figure ${String(a.ref).padStart(5)}  ${within(a.hz, a.ref) ? "ok" : "MISS"}  (${a.spikes.toFixed(0)} spikes/trial)`);
    for (const c of r.checks || []) out.push(`[h170] ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? " -- " + c.detail : ""}`);
    const v = r.verdict;
    if (v && v.weighed) out.push(`[h170] fig. 3: ${v.fig3.hit}/${v.fig3.of} within, RMS ${v.fig3.rms.toFixed(1)} Hz; fig. 5g: ${v.fig5g.hit}/${v.fig5g.of} within, RMS ${v.fig5g.rms.toFixed(1)} Hz`);
    if (v) out.push(`[h170] VERDICT: ${v.verdict}`);
    return out;
}
