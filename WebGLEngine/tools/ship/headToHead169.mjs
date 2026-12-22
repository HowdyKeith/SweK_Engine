// WebGLEngine/tools/ship/headToHead169.mjs -- Round H169 (brain/HEAD_TO_HEAD.md): Shiu et al. 2024's Ir94e prediction (Fig. 3b) and the
// antennal-grooming predictions (Fig. 5, 5g, S5c) on the v783 graph, on the port's default (Brian2's) refractory rule. The neuron lists are
// flysim's data/shiu_named_sets.json (MIT, Copyright (c) 2026 Patrick Keough; written from Shiu et al.'s figures.ipynb), commit 47b7efd5.
// The command is headToHead169Cmd.mjs.
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as F from "../../brain/flywireData.mjs";

export const IR94E_GRN = Object.freeze([
    "720575940614211295", "720575940638218173", "720575940628832256", "720575940626016017", "720575940621375231", "720575940612920386",
    "720575940614273292", "720575940628198503", "720575940626241636", "720575940619387814", "720575940624604560", "720575940615274425",
    "720575940610683315", "720575940627265265", "720575940624079544", "720575940629211607", "720575940615089369", "720575940631082124"]);
export const JON_CE = Object.freeze([
    "720575940619341105", "720575940630122015", "720575940611061526", "720575940615848788", "720575940628444667", "720575940627941431",
    "720575940632449619", "720575940650244342", "720575940631866508", "720575940638681845", "720575940628978450", "720575940609522461",
    "720575940621442224", "720575940602506208", "720575940629022149", "720575940627109991", "720575940630020111", "720575940615986459",
    "720575940618684481", "720575940620382889", "720575940630080071", "720575940626565455", "720575940630319671", "720575940602720940",
    "720575940630564179", "720575940637632419", "720575940615809349", "720575940626042149", "720575940637054835", "720575940602132509",
    "720575940614188149", "720575940616951124", "720575940628101126", "720575940629055721", "720575940616589878", "720575940622449388",
    "720575940614427195", "720575940625797617", "720575940638664437", "720575940618467195", "720575940621729757", "720575940613971485",
    "720575940627585688", "720575940629650997", "720575940630059847", "720575940608742409", "720575940614351477", "720575940633153375",
    "720575940622937528", "720575940604753437", "720575940611783464", "720575940618599872", "720575940609541917", "720575940637410869",
    "720575940630070343", "720575940621397417", "720575940614035485", "720575940610018266", "720575940634634606", "720575940614060829",
    "720575940624799290", "720575940641921421", "720575940623298559", "720575940625559358", "720575940629138959", "720575940621625597",
    "720575940625962568", "720575940632767383", "720575940624915230"]);
export const JON_F = Object.freeze([
    "720575940606239243", "720575940626956777", "720575940604973746", "720575940622222856", "720575940642517284", "720575940629719404",
    "720575940616613022", "720575940604299454", "720575940615473186", "720575940622217992", "720575940606800341", "720575940629267498",
    "720575940637366335", "720575940624224408", "720575940609543197", "720575940633364179", "720575940629502009", "720575940606431189",
    "720575940625733960", "720575940638529525", "720575940617524053", "720575940628935564", "720575940624308355", "720575940631170346",
    "720575940627704375", "720575940625885512", "720575940614929245", "720575940647493241", "720575940618888368", "720575940625087546",
    "720575940606657493", "720575940617273560", "720575940640591861", "720575940639410035", "720575940621532413", "720575940627523584",
    "720575940621521917", "720575940621097398", "720575940625915338", "720575940606222428", "720575940627868471", "720575940622179497",
    "720575940608297774", "720575940614026269", "720575940613012959", "720575940628100614", "720575940606611401", "720575940628649465",
    "720575940610008217", "720575940623791152", "720575940625571240", "720575940634923621", "720575940609530653", "720575940635968745",
    "720575940625703434", "720575940613105311", "720575940629386819", "720575940623077389", "720575940625763015", "720575940628359017"]);
export const JON_D_M = Object.freeze([
    "720575940630834171", "720575940622892988", "720575940621289537", "720575940641395163", "720575940616064546", "720575940628978409",
    "720575940652566177", "720575940627493096", "720575940619085397", "720575940635545310", "720575940645728803", "720575940629141775",
    "720575940626557995", "720575940631098338", "720575940639904475", "720575940635067034"]);
export const THREE_INHIBITORY = Object.freeze([
    "720575940609957315", "720575940624986407"]);
export const ABN1 = "720575940630907434", ADN1 = "720575940616185531", ADN2 = "720575940629806974";

export const STEPS = 10000, SEEDS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), SHIU_MN9 = "720575940660219265";
/** H166's Brian2-rule sugar 150 Hz base arm, spikes per trial; an arm above RUNAWAY_X times it is a runaway. */
export const BASE_SPIKES = 12847.7, RUNAWAY_X = 5;
export const INHIBIT = 0.2, ALONE_MAX_HZ = 5, DRIVE_HZ = 10, WEAKER = 0.5, RELEASE_X = 1.5, RELEASE_HZ = 5;
/** The arms: drive (list name -> Hz), silenced list names, the neurons read. */
export const ARMS = Object.freeze({
    sugar100: { drive: { SUGAR: 100 }, read: "MN9" }, sugarIr100: { drive: { SUGAR: 100, IR94E_GRN: 100 }, read: "MN9" },
    sugarIr200: { drive: { SUGAR: 100, IR94E_GRN: 200 }, read: "MN9" }, ir200: { drive: { IR94E_GRN: 200 }, read: "MN9" },
    ce100: { drive: { JON_CE: 100 }, read: "ABN1" }, ce200: { drive: { JON_CE: 200 }, read: "ABN1" },
    f100: { drive: { JON_F: 100 }, read: "ABN1" }, f200: { drive: { JON_F: 200 }, read: "ABN1" },
    f200sil: { drive: { JON_F: 200 }, silence: ["THREE_INHIBITORY"], read: "ABN1" },
    jon200: { drive: { JON_CE: 200, JON_F: 200, JON_D_M: 200 }, read: "ADN" } });
export const LISTS = Object.freeze({ SUGAR: F.SUGAR_GRN_630, IR94E_GRN, JON_CE, JON_F, JON_D_M, THREE_INHIBITORY });
/** How many of each list v783 holds (SUGAR is the port's 21-id list, of which v783 holds 20, as since H142). */
export const SIZES = Object.freeze({ SUGAR: 20, IR94E_GRN: 18, JON_CE: 69, JON_F: 60, JON_D_M: 16, THREE_INHIBITORY: 2 });

/** One arm: Hz per trial at each read neuron, whole-brain spikes per trial, finiteness. */
export function arm(graph, spec, { seeds = SEEDS, steps = STEPS, step = L.stepCpuActive, readIds } = {}) {
    const n = graph.net.n, rate = new Float64Array(n), sil = new Uint8Array(n);
    for (const [k, hz] of Object.entries(spec.drive)) for (const id of LISTS[k]) { const i = graph.index.get(id); if (i !== undefined) rate[i] = hz; }
    for (const k of spec.silence || []) for (const id of LISTS[k]) { const i = graph.index.get(id); if (i !== undefined) sil[i] = 1; }
    const inp = L.inputsOf(n, { rate, silenced: sil }), idx = readIds.map((id) => graph.index.get(id)), trials = [];
    let finite = true, total = 0;
    for (const s of seeds) {
        const st = L.makeState(n, 36); step(graph.net, inp, st, steps, { seed: s });
        for (let i = 0; i < n; i++) if (!Number.isFinite(st.v[i])) { finite = false; break; }
        total += st.spikes.length; trials.push(idx.map((i) => (i === undefined ? 0 : st.counts[i])));
    }
    const hz = readIds.map((_, j) => trials.reduce((a, t) => a + t[j], 0) * 1e4 / steps / (trials.length || 1));
    return { read: readIds, trials, hz, spikes: total / (seeds.length || 1), finite };
}

export function readOn(graph, { seeds = SEEDS, steps = STEPS, step = L.stepCpuActive, log = null } = {}) {
    const found = Object.fromEntries(Object.entries(LISTS).map(([k, v]) => [k, v.filter((id) => graph.index.has(id)).length]));
    const readsOf = { MN9: [SHIU_MN9], ABN1: [ABN1], ADN: [ADN1, ADN2] };
    const singles = Object.fromEntries([["MN9", SHIU_MN9], ["ABN1", ABN1], ["ADN1", ADN1], ["ADN2", ADN2]].map(([k, id]) => [k, graph.index.has(id)]));
    const arms = {};
    for (const [k, spec] of Object.entries(ARMS)) { arms[k] = arm(graph, spec, { seeds, steps, step, readIds: readsOf[spec.read] }); if (log) log(`[h169] ${k}: ${arms[k].hz.map((x) => x.toFixed(1)).join(" / ")} Hz, ${arms[k].spikes.toFixed(0)} spikes/trial`); }
    return { n: graph.net.n, found, singles, arms };
}

export function checks(r) {
    const runaways = Object.entries(r.arms).filter(([, a]) => a.spikes > RUNAWAY_X * BASE_SPIKES).map(([k]) => k);
    return [
        { name: "V1 every listed neuron found (20 sugar, 18 Ir94e, 69 + 60 + 16 JONs, both inhibitory; MN9, aBN1, aDN1, aDN2)", ok: Object.entries(SIZES).every(([k, v]) => r.found[k] === v) && Object.values(r.singles).every(Boolean), detail: JSON.stringify(r.found) },
        { name: "V2 every voltage finite", ok: Object.values(r.arms).every((a) => a.finite) },
        { name: `V3 no arm a runaway (whole-brain spikes per trial above ${RUNAWAY_X} x ${BASE_SPIKES})`, ok: runaways.length === 0, detail: runaways.join(", ") || "none" },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const A = r.arms, s = A.sugar100.hz[0], cut = (x) => (s > 0 ? 1 - x / s : 0), cuts = (x) => s > 0 && s - x >= INHIBIT * s;   // compared without the division, so 20% exactly passes
    const c100 = cut(A.sugarIr100.hz[0]), c200 = cut(A.sugarIr200.hz[0]), alone = A.ir200.hz[0];
    const irFail = [!cuts(A.sugarIr100.hz[0]) && "Ir94e 100 Hz", !cuts(A.sugarIr200.hz[0]) && "Ir94e 200 Hz", !(alone < ALONE_MAX_HZ) && "Ir94e alone"].filter(Boolean);
    const ce = A.ce200.hz[0], f = A.f200.hz[0], fs = A.f200sil.hz[0];
    const drives = ce >= DRIVE_HZ, weaker = f < WEAKER * ce, release = fs >= RELEASE_X * f && fs - f >= RELEASE_HZ;
    const dn = A.jon200.hz, fire = dn[0] >= DRIVE_HZ && dn[1] >= DRIVE_HZ;
    const parts = [irFail.length ? `IR94E DOES NOT INHIBIT (${irFail.join(", ")})` : "IR94E INHIBITS", drives ? "CE DRIVES aBN1" : "CE DOES NOT DRIVE aBN1",
                   weaker ? "F WEAKER" : "F NOT WEAKER", release ? "RELEASE" : "NO RELEASE", fire ? "GROOMING DNs FIRE" : "GROOMING DNs DO NOT FIRE"];
    return { weighed: true, cut100: c100, cut200: c200, irAlone: alone, ce, f, fSilenced: fs, aDN: dn, verdict: parts.join("; ") };
}

export function report(r) {
    const out = Object.entries(r.arms).map(([k, a]) => `[h169] ${k.padEnd(10)} ${a.hz.map((x) => x.toFixed(1)).join(" / ")} Hz  (${a.spikes.toFixed(0)} spikes/trial)`);
    for (const c of r.checks || []) out.push(`[h169] ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? " -- " + c.detail : ""}`);
    if (r.verdict) out.push(`[h169] VERDICT: ${r.verdict.verdict}`);
    return out;
}
