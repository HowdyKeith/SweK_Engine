// WebGLEngine/tools/ship/headToHead144.mjs -- Round H144 (brain/HEAD_TO_HEAD.md): why the right MN9 fires faster than the left under sugar.
// The run (readOn: three arms on the CPU active-set step), the checks, the verdict and the report. The command is headToHead144Cmd.mjs.
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";

export const RATE = 150, TRIALS = 10, STEPS = 10000, EXPLAINED_HZ = 71, SUGAR_FOUND = 20;
export const R_EXTRA = Object.freeze(["720575940627099338", "720575940632252743"]);
export const L_INHIBITOR = Object.freeze(["720575940610677828"]);
export const ARMS = Object.freeze([{ id: "control", silence: [] }, { id: "rExtra", silence: R_EXTRA }, { id: "lInhibitor", silence: L_INHIBITOR }]);
/** H142's rig trials 0-9 (head-to-head142.json), MN9 [left, right] spikes per one-second trial: check 2's yardstick. */
export const RIG_H142 = Object.freeze([[60, 98], [59, 98], [69, 108], [62, 96], [61, 89], [57, 91], [57, 91], [57, 92], [60, 97], [60, 93]]);

const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);

/** graph: { ids, index, net } (flywireData.connectomeFrom). step: the CPU step to use (stepCpuActive by default). */
export function readOn(graph, { trials = TRIALS, steps = STEPS, arms = ARMS, step = L.stepCpuActive, sugarIds = F.SUGAR_GRN_630, mn9 = F.MN9 } = {}) {
    const n = graph.net.n, sugar = F.lookup(graph.index, sugarIds), ml = graph.index.get(mn9.left), mr = graph.index.get(mn9.right);
    const rate = new Float64Array(n); for (const i of sugar.found) rate[i] = RATE;
    const out = { n, sugar: { found: sugar.found.length, missing: sugar.missing }, mn9: { found: [ml, mr].filter((x) => x !== undefined).length }, arms: {} };
    for (const arm of arms) {
        const look = F.lookup(graph.index, arm.silence), silenced = new Uint8Array(n); for (const i of look.found) silenced[i] = 1;
        const inp = L.inputsOf(n, { rate, silenced }), rows = [];
        let finite = true;
        for (let s = 0; s < trials; s++) {
            const st = L.makeState(n, 36); step(graph.net, inp, st, steps, { seed: s });
            for (let i = 0; i < n; i++) if (!Number.isFinite(st.v[i])) { finite = false; break; }
            rows.push([st.counts[ml] ?? 0, st.counts[mr] ?? 0]);
        }
        out.arms[arm.id] = { silenced: look.found.length, missing: look.missing, trials: rows, finite, hz: [0, 1].map((k) => mean(rows.map((r) => r[k] * 1e4 / steps))) };
    }
    return out;
}

export function checks(r, { hashesOk = true, rig = RIG_H142 } = {}) {
    const c = r.arms.control, want = rig.slice(0, c ? c.trials.length : 0);
    return [
        { name: "1 the files match their pins; 20 sugar GRNs and both MN9 found; every arm's silenced neurons found", ok: hashesOk && r.sugar.found === SUGAR_FOUND && r.mn9.found === 2 && Object.values(r.arms).every((a) => a.missing.length === 0), detail: `${r.sugar.found} sugar, ${r.mn9.found} MN9` },
        { name: "2 the control's per-trial MN9 counts equal the rig's H142 trials exactly", ok: !!c && c.trials.length === TRIALS && c.trials.every((t, k) => t[0] === want[k][0] && t[1] === want[k][1]), detail: c ? JSON.stringify(c.trials) : "no control" },
        { name: "3 every voltage finite in every arm", ok: Object.values(r.arms).every((a) => a.finite) },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const right = r.arms.rExtra.hz[1];
    return { weighed: true, verdict: right <= EXPLAINED_HZ ? "EXPLAINED" : "NOT EXPLAINED", rightWithRExtraSilenced: right };
}

export function report(r) {
    if (r.notRun) return ["[h144] NOT RUN: " + r.notRun];
    const L = ["[h144] MN9 mean Hz [left, right] per arm:"];
    for (const [id, a] of Object.entries(r.arms)) L.push(`  ${id.padEnd(11)} ${a.hz.map((x) => x.toFixed(1)).join(" / ")}   (${a.silenced} silenced)`);
    for (const c of r.checks || []) L.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    if (r.verdict) L.push("[h144] " + r.verdict.verdict + (r.verdict.weighed ? `  (right MN9 with R-extra silenced: ${r.verdict.rightWithRExtraSilenced.toFixed(1)} Hz, bar ${EXPLAINED_HZ})` : ""));
    return L;
}
