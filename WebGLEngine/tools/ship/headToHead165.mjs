// WebGLEngine/tools/ship/headToHead165.mjs -- Round H165 (brain/HEAD_TO_HEAD.md): our port's step rule against Shiu et al.'s Brian2 one
// (philshiu/drosophila_brain_model @ 91bdd1e7, MIT, Philip Shiu and Nico Spiller; run by headToHead165Brian2.py, never vendored).
// stepBrian2 is the port's arithmetic with Brian2's two rules: integrate -> threshold -> inputs -> reset, and no write to v or g while
// refractory (Brian2's conditional write for "(unless refractory)" variables). It lives here, not in brain/: the port is unchanged.
// The command is headToHead165Cmd.mjs.
import fs from "node:fs";
import * as L from "../../brain/lifShiuPort.mjs";
import * as F from "../../brain/flywireData.mjs";
import { armOf } from "./headToHead151.mjs";

export const STEPS = 10000, HZ = 150, SUGAR_SEEDS = Object.freeze([...Array(30).keys()]), SEEDS = Object.freeze([...Array(10).keys()]);
export const ONE = "720575940629884119", FOUND = Object.freeze({ sugar: 20, one: 21, alone: 12 });
const RUNAWAY_X = 5;
export const REPRODUCED_HZ = 20;
export const SPIKES_TOL = 0.05, MN9_TOL = 0.10;
export const BRIAN2 = Object.freeze({ sugar: { spikes: 12754.4, shiu: 80.4 }, one: { spikes: 50701.5, shiu: 75.7, runaways: 2 }, alone: { spikes: 430639.8, shiu: 0 } });
export const TESTNET = Object.freeze({ n: 300, synapses: 6000, seed: 7, maxCount: 60, inhibitory: 0.2, driven: 15, hz: 150, steps: 5000, poissonSeed: 3 });

/** One step rule over `steps` steps. rules: "brian2" (Brian2's order and refractory writes) or "port" (stepCpu's own rule, for check 3);
 *  order / drop switch Brian2's two rules separately (reported only). f64 computes in float64 like Brian2, else float32 like the port. */
export function stepBrian2(net, inp, st, steps, { seed = 0, p = L.LIF_PARAMS, f64 = false, rules = "brian2", order = true, drop = true, generic = false } = {}) {
    if (!generic && !f64 && rules === "brian2" && order && drop) return stepBrian2F32(net, inp, st, steps, { seed, p });
    const F32 = Math.fround, R = f64 ? (x) => x : F32, k = L.constantsOf(p), n = net.n, M = st.M, Ld = k.L;
    const a = R(k.a), b = R(k.b), c = R(k.c), poiW = R(k.poiW), wSyn = R(p.w_syn), vTh = R(p.v_th), vRst = R(p.v_rst);
    if (M < Ld + 1) throw new Error("h165: the ring needs at least L + 1 slots");
    if (f64 && !(st.v instanceof Float64Array)) { st.v = Float64Array.from(st.v); st.g = Float64Array.from(st.g); }
    if (!st.last) { st.last = new Float64Array(n).fill(-1e9); st.nr = new Uint8Array(n).fill(1); }
    const v = st.v, g = st.g, last = st.last, nr = st.nr, ring = st.ring, port = rules === "port";
    for (let s = 0; s < steps; s++) {
        const t = st.t + s, rd = (t % M) * n, wr = ((t + Ld) % M) * n;
        for (let i = 0; i < n; i++) {
            const ri = inp.rest[i], kick = inp.thr[i] > 0 && L.hash3(seed, t, i) < inp.thr[i], gin = ring[rd + i];
            if (gin !== 0) ring[rd + i] = 0;
            let spike = false;
            if (port || !order) {                         // stepCpu's order: kick, integrate unless refractory, arrival, threshold
                let r = st.refr[i];
                if (kick && (port || !drop || r === 0)) v[i] = R(v[i] + poiW);
                if (r > 0) r -= 1; else { v[i] = R(R(ri + R(R(v[i] - ri) * a)) + R(g[i] * b)); g[i] = R(g[i] * c); }
                if (gin !== 0 && (port || !drop || r === 0)) g[i] = R(g[i] + R(gin * wSyn));
                if (r === 0 && v[i] > vTh) { spike = true; r = inp.rfc[i]; }
                st.refr[i] = r;
            } else {                                      // Brian2: integrate (if not refractory) -> threshold -> inputs -> reset
                if (nr[i]) { v[i] = R(R(ri + R(R(v[i] - ri) * a)) + R(g[i] * b)); g[i] = R(g[i] * c); }
                nr[i] = (t - last[i]) >= inp.rfc[i] ? 1 : 0;
                if (nr[i] && v[i] > vTh) { spike = true; last[i] = t; nr[i] = 0; }
                const ok = !drop || nr[i];
                if (ok && kick) v[i] = R(v[i] + poiW);
                if (ok && gin !== 0) g[i] = R(g[i] + R(gin * wSyn));
            }
            if (spike) {
                v[i] = vRst; g[i] = 0; st.counts[i]++; st.spikes.push([t, i]);
                if (inp.out[i]) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) ring[wr + net.col[e]] += net.cnt[e];
            }
        }
    }
    st.t += steps;
    return st;
}

/** The default case (Brian2's rules, float32) as one monomorphic loop written like stepCpu: the general stepper above de-optimises in
 *  V8 after a few full-brain trials (measured: about 4x slower from the fourth trial on). Same arithmetic; the gate holds them equal. */
function stepBrian2F32(net, inp, st, steps, { seed = 0, p = L.LIF_PARAMS } = {}) {
    const f = Math.fround, k = L.constantsOf(p), n = net.n, M = st.M, Ld = k.L;
    const a = f(k.a), b = f(k.b), c = f(k.c), poiW = f(k.poiW), wSyn = f(p.w_syn), vTh = f(p.v_th), vRst = f(p.v_rst);
    if (M < Ld + 1) throw new Error("h165: the ring needs at least L + 1 slots");
    if (!st.last) { st.last = new Int32Array(n).fill(-1000000000); st.nr = new Uint8Array(n).fill(1); }
    const V = st.v, G = st.g, last = st.last, nr = st.nr, ring = st.ring, rest = inp.rest, thr = inp.thr, rfc = inp.rfc, out = inp.out, counts = st.counts;
    const rowPtr = net.rowPtr, col = net.col, cnt = net.cnt;
    for (let s = 0; s < steps; s++) {
        const t = st.t + s, rd = (t % M) * n, wr = ((t + Ld) % M) * n;
        for (let i = 0; i < n; i++) {
            let v = V[i], g = G[i], q = nr[i];
            const gin = ring[rd + i];
            if (gin !== 0) ring[rd + i] = 0;
            if (q === 1) { const ri = rest[i]; v = f(f(ri + f(f(v - ri) * a)) + f(g * b)); g = f(g * c); }
            q = (t - last[i]) >= rfc[i] ? 1 : 0;
            let spike = false;
            if (q === 1 && v > vTh) { spike = true; last[i] = t; q = 0; }
            if (q === 1) {
                if (thr[i] > 0 && L.hash3(seed, t, i) < thr[i]) v = f(v + poiW);
                if (gin !== 0) g = f(g + f(gin * wSyn));
            }
            if (spike) {
                v = vRst; g = 0; counts[i]++; st.spikes.push([t, i]);
                if (out[i]) for (let e = rowPtr[i]; e < rowPtr[i + 1]; e++) ring[wr + col[e]] += cnt[e];
            }
            V[i] = v; G[i] = g; nr[i] = q;
        }
    }
    st.t += steps;
    return st;
}

/** The test net, its driven inputs and the Poisson kick list (step, neuron) the Brian2 run is fed. */
export function testNet(T = TESTNET) {
    const net = L.randomNet(T.n, T.synapses, { seed: T.seed, maxCount: T.maxCount, inhibitory: T.inhibitory });
    const rate = new Float64Array(T.n); for (let i = 0; i < T.driven; i++) rate[i] = T.hz;
    const inp = L.inputsOf(T.n, { rate }), kicks = [];
    for (let t = 0; t < T.steps; t++) for (let i = 0; i < T.driven; i++) if (L.hash3(T.poissonSeed, t, i) < inp.thr[i]) kicks.push([t, i]);
    const pre = [], post = [], cnt = [];
    for (let i = 0; i < T.n; i++) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) { pre.push(i); post.push(net.col[e]); cnt.push(net.cnt[e]); }
    return { net, inp, kicks, dump: { n: T.n, steps: T.steps, D: T.driven, pre, post, cnt, kicks } };
}
export function runTest(stepper, opts = {}, T = TESTNET) {
    const { net, inp } = testNet(T), st = L.makeState(T.n, 64);
    stepper(net, inp, st, T.steps, { seed: T.poissonSeed, ...opts });
    return st.spikes.map(([t, i]) => [t, i]);
}
/** Steps (0..steps-1) on which two spike lists differ. */
export function differingSteps(a, b, steps) {
    const key = (l) => { const m = new Map(); for (const [t, i] of l) { if (!m.has(t)) m.set(t, []); m.get(t).push(i); } for (const v of m.values()) v.sort((x, y) => x - y); return m; };
    const A = key(a), B = key(b), out = [];
    for (let t = 0; t < steps; t++) if ((A.get(t) || []).join() !== (B.get(t) || []).join()) out.push(t);
    return out;
}

/** The test-net part: Brian2's spikes (from headToHead165Brian2.py) against stepBrian2 float64, the port-rule check, and each rule alone. */
export function testPart(brian2, T = TESTNET) {
    const b2 = brian2.spikes, mine = runTest(stepBrian2, { f64: true }), port = runTest(L.stepCpu), portRule = runTest(stepBrian2, { rules: "port" });
    return { brian2: { spikes: b2.length, driven: brian2.driven, modelSha: brian2.modelSha, equations: brian2.equations },
             mine: mine.length, port: port.length, f32: runTest(stepBrian2).length,
             orderOnly: runTest(stepBrian2, { f64: true, drop: false }).length, dropOnly: runTest(stepBrian2, { f64: true, order: false }).length,
             differ: differingSteps(mine, b2, T.steps).length, portDiffer: differingSteps(portRule, port, T.steps).length };
}

/** The connectome part: three arms under Brian2's rules (float32), whole-brain spikes counted. */
export function readOn(graph, { rightLB3b, steps = STEPS, hz = HZ, sugarSeeds = SUGAR_SEEDS, seeds = SEEDS, step = stepBrian2, log = null } = {}) {
    const n = graph.net.n, ml = graph.index.get(F.MN9.left), mr = graph.index.get(F.MN9.right), sug = F.lookup(graph.index, F.SUGAR_GRN_630).found;
    const rB = rightLB3b.map((id) => graph.index.get(id)).filter((i) => i !== undefined), one = graph.index.get(ONE);
    const at = (list) => { const x = new Float64Array(n); for (const i of list) x[i] = hz; return x; };
    const arm = (name, list, sd) => {
        const per = [], t0 = Date.now();
        const a = armOf(graph, at(list), [], sd, { steps, step, ml, mr, onCounts: (cc) => { let t = 0; for (let i = 0; i < n; i++) t += cc[i]; per.push(t); if (log) log(`    ${name} trial ${per.length}: ${t} spikes, ${((Date.now() - t0) / 1000).toFixed(1)} s`); } });
        const spikes = per.reduce((q, x) => q + x, 0) / (per.length || 1), other = a.trials.reduce((q, t) => q + t[0], 0) * 1e4 / steps / (a.trials.length || 1);
        if (log) log(`  ${name} done: shiu ${a.shiu.toFixed(1)} Hz, spikes/trial ${spikes.toFixed(1)}`);
        return { found: list.length, trials: a.trials, perTrial: per, finite: a.finite, shiu: a.shiu, other, spikes };
    };
    const sugar = arm("sugar", sug, sugarSeeds);
    return { n, sugar, one: arm("one", one === undefined ? sug : [...sug, one], seeds), alone: arm("alone", rB, seeds) };
}

const mn9Mean = (arm, steps = STEPS) => arm.trials.reduce((q, t) => q + t[0] + t[1], 0) * 1e4 / steps / (2 * (arm.trials.length || 1));
export const runaways = (arm, base) => arm.perTrial.filter((x) => x > RUNAWAY_X * base).length;
const rel = (x, ref) => Math.abs(x - ref) / ref;

export function checks(r) {
    const t = r.test, c = r.connectome;
    return [
        { name: "1 the test-net Brian2 run is Shiu's equations (model.py's sha recorded) with 15 driven neurons", ok: !!t && /unless refractory/.test(t.brian2.equations || "") && /^[0-9a-f]{64}$/.test(t.brian2.modelSha || "") && t.brian2.driven === TESTNET.driven, detail: t ? `driven ${t.brian2.driven}, model.py ${String(t.brian2.modelSha).slice(0, 12)}` : "no test part" },
        { name: "2 the arms find 20, 21 and 12 driven neurons; every voltage finite", ok: !!c && c.sugar.found === FOUND.sugar && c.one.found === FOUND.one && c.alone.found === FOUND.alone && c.sugar.finite && c.one.finite && c.alone.finite, detail: c ? `${c.sugar.found}/${c.one.found}/${c.alone.found}` : "no connectome part" },
        { name: "3 the stepper under the port's rules reproduces stepCpu exactly on the test net", ok: !!t && t.portDiffer === 0 && t.port > 0, detail: t ? `${t.portDiffer} differing steps; ${t.port} spikes` : "" },
    ];
}
export function verdictOf(r, cks) {
    if (!cks.every((x) => x.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const c = r.connectome, fails = [];
    if (!(rel(c.sugar.spikes, BRIAN2.sugar.spikes) <= SPIKES_TOL)) fails.push("sugar spikes");
    if (!(rel(c.sugar.shiu, BRIAN2.sugar.shiu) <= MN9_TOL)) fails.push("sugar MN9");
    if (!(rel(c.alone.spikes, BRIAN2.alone.spikes) <= SPIKES_TOL)) fails.push("alone spikes");
    const exact = r.test.differ === 0, h142 = mn9Mean(c.sugar) >= REPRODUCED_HZ;
    const verdict = [exact ? "EXACT" : "NOT EXACT", fails.length ? `NOT MATCHES (${fails.join(", ")})` : "MATCHES BRIAN2", h142 ? "H142 REPRODUCED" : "H142 NOT REPRODUCED"].join("; ");
    return { weighed: true, verdict, exact, matches: !fails.length, fails, h142, h142Hz: mn9Mean(c.sugar), oneRunaways: runaways(c.one, c.sugar.spikes) };
}
export function report(r) {
    const t = r.test, c = r.connectome, out = [];
    if (t) out.push(`[h165] test net: Brian2 ${t.brian2.spikes} spikes; Brian2 rules float64 ${t.mine} (${t.differ} differing steps of ${TESTNET.steps}), float32 ${t.f32}; port ${t.port}; order only ${t.orderOnly}, refractory drop only ${t.dropOnly}`);
    if (c) for (const k of ["sugar", "one", "alone"]) out.push(`[h165] ${k}: ${c[k].spikes.toFixed(1)} spikes/trial (Brian2 ${BRIAN2[k].spikes}), Shiu's MN9 ${c[k].shiu.toFixed(1)} Hz (Brian2 ${BRIAN2[k].shiu}), other MN9 ${c[k].other.toFixed(1)} Hz, ${c[k].trials.length} trials`);
    if (r.checks) for (const x of r.checks) out.push(`[h165] ${x.ok ? "ok  " : "FAIL"} ${x.name}${x.detail ? " -- " + x.detail : ""}`);
    if (r.verdict) out.push(`[h165] VERDICT: ${r.verdict.verdict}${r.verdict.weighed ? `; H142 MN9 ${r.verdict.h142Hz.toFixed(1)} Hz; one arm ran away on ${r.verdict.oneRunaways} of ${c.one.perTrial.length}` : ""}`);
    return out;
}
