// WebGLEngine/tools/ship/headToHead172.mjs -- Round H172 (brain/HEAD_TO_HEAD.md): H170's 46 arms on FlyWire v630 (the
// connectome Shiu's figures used), each seed's whole-brain spikes kept, plus Shiu's own code (Brian2) on the sugar 200 +
// Ir94e 200 arm on v783 and v630. Graded by headToHead172-selfcheck.mjs; run by headToHead172Cmd.mjs.
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as H170 from "./headToHead170.mjs";

const SHIU = "https://github.com/philshiu/Drosophila_brain_model/raw/91bdd1e7dcf193f3e7ca5a8933497fcef63b7960";
export const PINS_630 = Object.freeze({
    connectivity: Object.freeze({ file: "2023_03_23_connectivity_630_final.parquet", url: `${SHIU}/2023_03_23_connectivity_630_final.parquet`, bytes: 86630944, sha256: "94db8c650533bc36ffa3223f2e62325d5648b8d6bd31c3a4e1c804628c7557b3" }),
    completeness: Object.freeze({ file: "2023_03_23_completeness_630_final.csv", url: `${SHIU}/2023_03_23_completeness_630_final.csv`, bytes: 3057611, sha256: "e6b71e17671a9bdb05f55e4bc6774640a1418cb7a05125e0fc994ad40f9bfdfb" }),
});
export const FOUND_630 = Object.freeze({ SUGAR: 21, IR94E: 18, BITTER: 20, JO_CE: 69, JO_F: 60 });
export const BAR_FACTOR = 5, H170_BAR = H170.RUNAWAY, SEEDS = H170.SEEDS, STEPS = H170.STEPS;
export const RUNAWAY_ARM = "sugar200+ir94e200";
const BASE_ARM = "sugar200";
export const STRONG_IR = Object.freeze(["sugar100+ir94e200", "sugar140+ir94e200", "sugar200+ir94e200"]);
export const BRIAN2_ARMS = Object.freeze([
    { conn: "v783", name: BASE_ARM }, { conn: "v783", name: RUNAWAY_ARM }, { conn: "v630", name: BASE_ARM }, { conn: "v630", name: RUNAWAY_ARM }]);
/** The ids Shiu's code is driven with for a Brian2 arm (both drives are 200 Hz, so one Poisson set). */
export const brian2Ids = (name) => (name === RUNAWAY_ARM ? [...H170.LISTS.SUGAR, ...H170.LISTS.IR94E] : [...H170.LISTS.SUGAR]);

/** H170's runArm, keeping each seed's whole-brain spike total. */
export function runArm(graph, a, { seeds = SEEDS, steps = STEPS, step = L.stepCpuActive } = {}) {
    const n = graph.net.n, rate = new Float64Array(n);
    for (const [k, hz] of Object.entries(a.drive)) for (const id of H170.LISTS[k]) { const i = graph.index.get(id); if (i !== undefined) rate[i] = hz; }
    const inp = L.inputsOf(n, { rate }), at = graph.index.get(a.read), counts = [], perSeed = [];
    let finite = true;
    for (const s of seeds) {
        const st = L.makeState(n, 36); step(graph.net, inp, st, steps, { seed: s });
        for (let i = 0; i < n; i++) if (!Number.isFinite(st.v[i])) { finite = false; break; }
        perSeed.push(st.spikes.length); counts.push(at === undefined ? 0 : st.counts[at]);
    }
    const mean = (x) => x.reduce((p, q) => p + q, 0) / (x.length || 1);
    return { name: a.name, fig: a.fig, ref: a.ref, counts, perSeed, hz: mean(counts) * 1e4 / steps, spikes: mean(perSeed), finite };
}

export function readOn(graph, { seeds = SEEDS, steps = STEPS, step = L.stepCpuActive, log = null, only = null } = {}) {
    const found = Object.fromEntries(Object.entries(H170.LISTS).map(([k, v]) => [k, v.filter((id) => graph.index.has(id)).length]));
    const reads = { MN9: graph.index.has(H170.MN9), ABN1: graph.index.has(H170.ABN1) }, out = [];
    for (const a of H170.arms()) {
        if (only && !only(a)) continue;
        const r = runArm(graph, a, { seeds, steps, step }); out.push(r);
        if (log) log(`[h172] ${a.name}: ${r.hz.toFixed(1)} Hz (figure ${a.ref}), ${r.spikes.toFixed(0)} spikes/trial`);
    }
    return { n: graph.net.n, found, reads, arms: out };
}

/** Brian2 trials (shiuBrian2Harness.py lines, each tagged { conn, arm }) -> per arm { perSeed, mn9 } in BRIAN2_ARMS order. */
export function brian2Arms(lines) {
    return BRIAN2_ARMS.map(({ conn, name }) => {
        const t = lines.filter((l) => l.conn === conn && l.arm === name).sort((a, b) => a.seed - b.seed);
        return { conn, name, seeds: t.map((l) => l.seed), perSeed: t.map((l) => l.total), mn9: t.map((l) => l.right) };
    });
}

const mean = (x) => x.reduce((p, q) => p + q, 0) / (x.length || 1);
/** Runaway by the registered rule: mean above BAR_FACTOR x the same connectome's and simulator's sugar-200-alone mean. */
export function runaway(arm, base) {
    const bar = BAR_FACTOR * mean(base.perSeed);
    return { mean: mean(arm.perSeed), bar, runs: mean(arm.perSeed) > bar, seedsOver: arm.perSeed.filter((x) => x > bar).length };
}

export function checks(r) {
    const base = r.port.arms.find((a) => a.name === BASE_ARM);
    return [
        { name: "V1 on v630 every listed neuron found (21 sugar, 18 Ir94e, 20 bitter, 69 JO-CE, 60 JO-F; MN9, aBN1) and all 46 arms run",
          ok: Object.entries(FOUND_630).every(([k, v]) => r.port.found[k] === v) && r.port.reads.MN9 && r.port.reads.ABN1 && r.port.arms.length === 46 },
        { name: "V2 every voltage finite", ok: r.port.arms.every((a) => a.finite) },
        { name: "V3 all 40 Brian2 trials complete", ok: r.brian2.length === 4 && r.brian2.every((a) => a.perSeed.length === SEEDS.length && a.seeds.every((s, i) => s === SEEDS[i])) },
        { name: `V4 the port's sugar-200-alone arm on v630 is under H170's fixed bar (${H170_BAR})`, ok: !!base && base.spikes <= H170_BAR, detail: base ? base.spikes.toFixed(0) : "missing" },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const P = (nm) => r.port.arms.find((a) => a.name === nm), B = (c, nm) => r.brian2.find((a) => a.conn === c && a.name === nm);
    const port = runaway(P(RUNAWAY_ARM), P(BASE_ARM)), b783 = runaway(B("v783", RUNAWAY_ARM), B("v783", BASE_ARM)), b630 = runaway(B("v630", RUNAWAY_ARM), B("v630", BASE_ARM));
    const pbar = BAR_FACTOR * P(BASE_ARM).spikes;
    const ok = (a) => a.spikes <= pbar && H170.within(a.hz, a.ref);
    const f3 = r.port.arms.filter((a) => a.fig === "3"), f5 = r.port.arms.filter((a) => a.fig === "5g");
    const h3 = f3.filter(ok).length, h5 = f5.filter(ok).length, strong = STRONG_IR.filter((nm) => ok(P(nm))).length;
    const rw = (x) => (x.runs ? "RUNS AWAY" : "DOES NOT RUN AWAY");
    return { weighed: true, port, b783, b630, fig3: { hit: h3, of: f3.length }, fig5g: { hit: h5, of: f5.length }, strong,
             verdict: [`PORT v630 ${rw(port)}`, `BRIAN2 v783 ${rw(b783)} (${b783.seedsOver} of 10 seeds)`, `BRIAN2 v630 ${rw(b630)} (${b630.seedsOver} of 10 seeds)`,
                       h3 >= H170.FIG3_NEED ? "FIG 3 MATCHES" : "FIG 3 DIFFERS", h5 >= H170.FIG5_NEED ? "FIG 5G MATCHES" : "FIG 5G DIFFERS", `STRONG IR94E ${strong} OF 3`].join("; ") };
}

export function report(r) {
    const out = r.port.arms.map((a) => `[h172] ${a.name.padEnd(22)} port ${a.hz.toFixed(1).padStart(5)}  figure ${String(a.ref).padStart(5)}  ${H170.within(a.hz, a.ref) ? "ok" : "MISS"}  (${a.spikes.toFixed(0)} spikes/trial)`);
    for (const b of r.brian2) out.push(`[h172] brian2 ${b.conn} ${b.name.padEnd(18)} MN9 ${(mean(b.mn9)).toFixed(1)} Hz  spikes/trial ${mean(b.perSeed).toFixed(0)}  per seed ${b.perSeed.join(" ")}`);
    for (const c of r.checks || []) out.push(`[h172] ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? " -- " + c.detail : ""}`);
    const v = r.verdict;
    if (v && v.weighed) out.push(`[h172] fig. 3: ${v.fig3.hit}/${v.fig3.of}; fig. 5g: ${v.fig5g.hit}/${v.fig5g.of}; port v630 runaway arm ${v.port.mean.toFixed(0)} against bar ${v.port.bar.toFixed(0)} (${v.port.seedsOver} seeds over)`);
    if (v) out.push(`[h172] VERDICT: ${v.verdict}`);
    return out;
}
