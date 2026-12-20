// WebGLEngine/tools/ship/headToHead164.mjs -- Round H164 (brain/HEAD_TO_HEAD.md): Shiu et al.'s own Brian2 model (philshiu/
// drosophila_brain_model @ 91bdd1e7, MIT, Philip Shiu and Nico Spiller; run unmodified by headToHead164Brian2.py, never vendored) on
// three inputs, against our port's recorded means. The command is headToHead164Cmd.mjs.
import fs from "node:fs";

export const SHIU_COMMIT = "91bdd1e7dcf193f3e7ca5a8933497fcef63b7960", SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), HZ = 150, RUNAWAY_X = 5, SPIKES_X = 1.5, MN9_TOL = 0.2;
export const FOUND = Object.freeze({ sugar: 20, one: 21, alone: 12 }), ONE = "720575940629884119";
export const CONNECTOME_SHA256 = "efeb23fb99098e9c390f6869969b2a121a2ee92c833cfc45ecb2c1d8e1af0347";

/** Our port's recorded 10-seed means for the three arms (H162, H163). */
export function ours(f162 = new URL("../../brain/rig-results/head-to-head162.json", import.meta.url), f163 = new URL("../../brain/rig-results/head-to-head163.json", import.meta.url)) {
    const a = JSON.parse(fs.readFileSync(f162, "utf8")), b = JSON.parse(fs.readFileSync(f163, "utf8")), one = a.singles.find((s) => s.id === ONE);
    return { sugar: { spikes: a.base.spikes, shiu: a.base.shiu }, one: { spikes: one.spikes, shiu: one.shiu }, alone: { spikes: b.alone.spikes, shiu: b.alone.shiu } };
}

/** One Brian2 arm from the harness's JSON lines: seeds seen, input found, mean whole-brain spikes, mean MN9 rates (Hz over 1 s). */
export function summarize(lines) {
    const t = lines.map((l) => (typeof l === "string" ? JSON.parse(l) : l));
    const m = (k) => (t.length ? t.reduce((q, r) => q + r[k], 0) / t.length : NaN);
    return { seeds: t.map((r) => r.seed), found: t.length ? Math.min(...t.map((r) => r.found)) : 0, spikes: m("total"), shiu: m("right"), other: m("left"), trials: t };
}

export function checks(r, { sha = CONNECTOME_SHA256 } = {}) {
    return [
        { name: "1 the connectome Brian2 read has our pinned SHA-256; every input found (20, 21, 12)", ok: r.connectomeSha === sha && r.sugar.found === FOUND.sugar && r.one.found === FOUND.one && r.alone.found === FOUND.alone },
        { name: "2 every arm completed 10 trials (seeds 0-9)", ok: ["sugar", "one", "alone"].every((k) => r[k].seeds.join() === SEEDS.join()) },
    ];
}

export function verdictOf(r, cks, { mine = ours() } = {}) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const runs = r.alone.spikes > RUNAWAY_X * r.sugar.spikes, tips = r.one.spikes > RUNAWAY_X * r.sugar.spikes;
    const ratio = Object.fromEntries(["sugar", "one", "alone"].map((k) => [k, r[k].spikes / mine[k].spikes]));
    const off = Object.keys(ratio).filter((k) => !(ratio[k] >= 1 / SPIKES_X && ratio[k] <= SPIKES_X));
    const mn9 = mine.sugar.shiu > 0 ? Math.abs(r.sugar.shiu - mine.sugar.shiu) / mine.sugar.shiu : Infinity;
    if (mn9 > MN9_TOL) off.push("sugar MN9");
    return { weighed: true, runs, tips, ratio, mn9Diff: mn9, off,
             verdict: `${runs ? "BRIAN2 RUNS AWAY" : "BRIAN2 DOES NOT RUN AWAY"}; ${tips ? "ONE NEURON TIPS IT" : "ONE NEURON DOES NOT TIP IT"}; ${off.length ? "PORT DIFFERS (" + off.join(", ") + ")" : "PORT AGREES"}` };
}

export function report(r, { mine = ours() } = {}) {
    if (r.notRun) return ["[h164] NOT RUN: " + r.notRun];
    const out = [];
    for (const k of ["sugar", "one", "alone"]) out.push(`[h164] ${k}: Brian2 ${Math.round(r[k].spikes)} spikes/trial, Shiu's MN9 ${r[k].shiu.toFixed(1)} Hz, left ${r[k].other.toFixed(1)} Hz | ours ${Math.round(mine[k].spikes)}, ${mine[k].shiu.toFixed(1)} Hz`);
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}`);
    if (r.verdict && r.verdict.weighed) out.push(`  spike ratio Brian2/ours: ${JSON.stringify(Object.fromEntries(Object.entries(r.verdict.ratio).map(([k, v]) => [k, +v.toFixed(3)])))}; sugar MN9 differs by ${(100 * r.verdict.mn9Diff).toFixed(1)}%`);
    if (r.verdict) out.push("[h164] " + r.verdict.verdict);
    return out;
}
