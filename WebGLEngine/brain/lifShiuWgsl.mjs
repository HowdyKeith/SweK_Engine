// WebGLEngine/brain/lifShiuWgsl.mjs -- 2026-12-17 (backlog lif-model-in-wgsl-from-shiu; Keith: "pick up the fly task")
//
// THE WHOLE-BRAIN FLY MODEL AS A WEBGPU KERNEL. Shiu et al. 2024 (Nature, doi:10.1038/s41586-024-07763-9; model code
// github.com/philshiu/Drosophila_brain_model, MIT) run the FlyWire connectome as a leaky integrate-and-fire network. This
// port follows pskeough/flysim's flysim/brain.py (MIT, Copyright (c) 2026 Patrick Keough), a step-by-step re-implementation
// of that model, line for line in its semantics:
//     dv/dt = (v_0 - v + g + I_ext) / t_mbr     dg/dt = -g / tau      (both frozen while refractory)
//     spike: v > v_th -> v = v_rst, g = 0, refractory t_rfc; each outgoing synapse adds w_syn x (signed synapse count) to the
//            target's g after t_dly
//     activation: a Poisson input at rate r adds w_syn x f_poi (68.75 mV) to v; an activated neuron has no refractory period
//     silencing: the neuron's outgoing synapses carry nothing
// integrated exactly over each 0.1 ms step (v <- rest + (v - rest) a + g b, g <- g c). Not ported: flysim's active-set skip
// (it snaps a neuron within 1e-6 mV of rest back to rest and stops integrating it; here every neuron is integrated every step), its background noise and its drug
// gains. NO CONNECTOME DATA lives here: the FlyWire files are fetched by whoever runs the model (brain/FLYSIM_REVIEW.md).
//
// Two choices make the GPU and the CPU reference below agree exactly on spikes:
//   * the delay ring holds SIGNED SYNAPSE COUNTS (i32, atomicAdd), turned into mV only when read: integer sums do not depend
//     on the order threads add them in, which float sums would;
//   * Poisson draws come from a counter hash of (seed, step, neuron), the same u32 arithmetic in WGSL and in JavaScript.
// And one makes it fast: a spike reaches its targets exactly L = 18 steps later, so a thread can run up to L steps in one
// dispatch with no barrier between neurons, provided the ring has M >= K + L slots (proved in the gate's header).
// DEFAULT RULE (H168, 2026-12-18): Brian2's -- Shiu's code drops every write to v and g while a neuron is refractory (H165), so input
// arriving then is lost. `rules: "port"` gives flysim's rule (input kept); brain/lifShiuPort.mjs is this library with that as the
// default, and every fly round recorded before H168 imports it so it reruns as recorded.
"use strict";

export const LIF_PARAMS = Object.freeze({ dt_ms: 0.1, v_0: -52.0, v_rst: -52.0, v_th: -45.0, t_mbr: 20.0, tau: 5.0, t_rfc: 2.2, t_dly: 1.8, w_syn: 0.275, f_poi: 250.0 });
export const WG = 64;

/** The integration constants, as flysim computes them (float64), and the step counts. */
export function constantsOf(p = LIF_PARAMS) {
    const a = Math.exp(-p.dt_ms / p.t_mbr), c = Math.exp(-p.dt_ms / p.tau), b = (p.tau / (p.tau - p.t_mbr)) * (c - a);
    return { a, b, c, L: Math.round(p.t_dly / p.dt_ms), rfc: Math.round(p.t_rfc / p.dt_ms), poiW: p.w_syn * p.f_poi };
}

/** A network in CSR form from synapse lists: pre[e], post[e], count[e] (signed: negative is inhibitory). */
export function buildNet(n, pre, post, count) {
    const E = pre.length, rowPtr = new Uint32Array(n + 1);
    for (let e = 0; e < E; e++) { if (!(pre[e] >= 0 && pre[e] < n && post[e] >= 0 && post[e] < n)) throw new Error("lifShiu: synapse " + e + " out of range"); rowPtr[pre[e] + 1]++; }
    for (let i = 0; i < n; i++) rowPtr[i + 1] += rowPtr[i];
    const at = rowPtr.slice(0, n), col = new Uint32Array(E), cnt = new Int32Array(E);
    for (let e = 0; e < E; e++) { const k = at[pre[e]]++; col[k] = post[e]; cnt[k] = count[e]; }
    return { n, E, rowPtr, col, cnt };
}

/** A random sparse network (for scale and agreement tests, never the real connectome): n neurons, about `synapses` connections,
 *  counts 1..maxCount, a fraction `inhibitory` of senders inhibitory (all their synapses negative, as a transmitter class is). */
export function randomNet(n, synapses, { seed = 1, maxCount = 8, inhibitory = 0.2 } = {}) {
    let s = seed >>> 0 || 1; const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; };
    const inh = new Uint8Array(n); for (let i = 0; i < n; i++) inh[i] = r() / 4294967296 < inhibitory ? 1 : 0;
    const pre = new Uint32Array(synapses), post = new Uint32Array(synapses), count = new Int32Array(synapses);
    for (let e = 0; e < synapses; e++) { const a = r() % n; let b = r() % n; if (b === a) b = (b + 1) % n; pre[e] = a; post[e] = b; count[e] = (1 + (r() % maxCount)) * (inh[a] ? -1 : 1); }
    return buildNet(n, pre, post, count);
}

// The counter hash (PCG's output permutation over a mixed counter), u32 in and out; the WGSL below is the same arithmetic.
export function hash3(seed, t, i) {
    let x = (Math.imul(seed >>> 0, 0x9E3779B1) ^ Math.imul(t >>> 0, 0x85EBCA77) ^ Math.imul(i >>> 0, 0xC2B2AE3D)) >>> 0;
    x = (Math.imul(x, 747796405) + 2891336453) >>> 0;
    const w = Math.imul(((x >>> ((x >>> 28) + 4)) ^ x) >>> 0, 277803737) >>> 0;
    return ((w >>> 22) ^ w) >>> 0;
}
/** A Poisson rate (Hz) as the u32 threshold a draw must fall below in one step. */
export const thresholdOf = (rateHz, p = LIF_PARAMS) => Math.min(4294967295, Math.floor(Math.max(0, rateHz) * p.dt_ms * 1e-3 * 4294967296));

/** Per-neuron inputs: iExt (mV of steady depolarisation), rate (Hz of Poisson activation), silenced (no output). */
export function inputsOf(n, { iExt = null, rate = null, silenced = null } = {}, p = LIF_PARAMS) {
    const k = constantsOf(p), rest = new Float32Array(n), thr = new Uint32Array(n), rfc = new Uint32Array(n), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
        rest[i] = p.v_0 + (iExt ? iExt[i] || 0 : 0);
        thr[i] = rate ? thresholdOf(rate[i] || 0, p) : 0;
        rfc[i] = thr[i] > 0 ? 0 : k.rfc;   // as model.poi: activated neurons have no refractory period
        out[i] = silenced && silenced[i] ? 0 : 1;
    }
    return { rest, thr, rfc, out };
}

const f = Math.fround;
/** The CPU reference, in float32 like the kernel. state: { v, g, refr, ring (Int32Array M*n), counts, spikes: [[t, i]] }. */
export function makeState(n, M, p = LIF_PARAMS) {
    return { t: 0, v: new Float32Array(n).fill(p.v_0), g: new Float32Array(n), refr: new Uint32Array(n), ring: new Int32Array(M * n), counts: new Uint32Array(n), spikes: [], M };
}
export function stepCpu(net, inp, st, steps, { seed = 0, p = LIF_PARAMS, rules = "brian2" } = {}) {
    if (rules === "brian2") return stepCpuBrian2(net, inp, st, steps, { seed, p });
    if (rules !== "port") throw new Error("lifShiu: rules must be \"port\" or \"brian2\"");
    const k = constantsOf(p), a = f(k.a), b = f(k.b), c = f(k.c), poiW = f(k.poiW), wSyn = f(p.w_syn), vTh = f(p.v_th), vRst = f(p.v_rst), L = k.L, M = st.M, n = net.n;
    if (M < L + 1) throw new Error("lifShiu: the ring needs at least L + 1 slots");
    for (let s = 0; s < steps; s++) {
        const t = st.t + s, rd = (t % M) * n, wr = ((t + L) % M) * n;
        for (let i = 0; i < n; i++) {
            let v = st.v[i], g = st.g[i], r = st.refr[i];
            const ri = inp.rest[i];
            if (inp.thr[i] > 0 && hash3(seed, t, i) < inp.thr[i]) v = f(v + poiW);
            if (r > 0) r -= 1;
            else { v = f(f(ri + f(f(v - ri) * a)) + f(g * b)); g = f(g * c); }
            const gin = st.ring[rd + i];
            if (gin !== 0) { g = f(g + f(gin * wSyn)); st.ring[rd + i] = 0; }
            if (r === 0 && v > vTh) {
                v = vRst; g = 0; r = inp.rfc[i]; st.counts[i]++; st.spikes.push([t, i]);
                if (inp.out[i]) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) st.ring[wr + net.col[e]] += net.cnt[e];
            }
            st.v[i] = v; st.g[i] = g; st.refr[i] = r;
        }
    }
    st.t += steps;
    return st;
}

/** Shiu et al.'s own rule, as Brian2 runs model.py (H165): each step integrate -> threshold -> inputs -> reset, and NO write to v or g
 *  while a neuron is refractory -- Brian2 makes every write to an "(unless refractory)" variable conditional on not_refractory, so a
 *  synaptic arrival during the refractory period, or a Poisson kick in the step a neuron fires, is dropped. Written with the port's
 *  refractory counter: r = max(rfc, 1) on a spike (a driven neuron, rfc 0, is frozen for the step after it fires, as in Brian2).
 *  H165 matched this rule to Brian2 spike for spike on a test net (float64) and within 3% on the connectome; H166 put it here. */
function stepCpuBrian2(net, inp, st, steps, { seed = 0, p = LIF_PARAMS } = {}) {
    const k = constantsOf(p), a = f(k.a), b = f(k.b), c = f(k.c), poiW = f(k.poiW), wSyn = f(p.w_syn), vTh = f(p.v_th), vRst = f(p.v_rst), L = k.L, M = st.M, n = net.n;
    if (M < L + 1) throw new Error("lifShiu: the ring needs at least L + 1 slots");
    for (let s = 0; s < steps; s++) {
        const t = st.t + s, rd = (t % M) * n, wr = ((t + L) % M) * n;
        for (let i = 0; i < n; i++) {
            let v = st.v[i], g = st.g[i], r = st.refr[i];
            const ri = inp.rest[i], gin = st.ring[rd + i];
            if (gin !== 0) st.ring[rd + i] = 0;
            if (r > 0) r -= 1;
            else { v = f(f(ri + f(f(v - ri) * a)) + f(g * b)); g = f(g * c); }
            const spike = r === 0 && v > vTh;
            if (spike) r = inp.rfc[i] > 0 ? inp.rfc[i] : 1;
            if (r === 0) {
                if (inp.thr[i] > 0 && hash3(seed, t, i) < inp.thr[i]) v = f(v + poiW);
                if (gin !== 0) g = f(g + f(gin * wSyn));
            }
            if (spike) {
                v = vRst; g = 0; st.counts[i]++; st.spikes.push([t, i]);
                if (inp.out[i]) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) st.ring[wr + net.col[e]] += net.cnt[e];
            }
            st.v[i] = v; st.g[i] = g; st.refr[i] = r;
        }
    }
    st.t += steps;
    return st;
}

/** The kernel: one thread per neuron runs `steps` (<= L) steps; the ring has M >= steps + L slots. */
/** flysim's active-set step (brain.py _run_numba): only neurons that are driven, refractory, have input in flight or are away from rest
 *  are integrated; a neuron that is none of these is snapped to rest (|v - rest| < eps and |g| < eps, nothing in flight) and left.
 *  Same arithmetic as stepCpu for the neurons it integrates. st gains act (Uint8Array), pending (Int32Array, the last arrival step)
 *  and activeSum (neuron-steps integrated). H143. */
export function stepCpuActive(net, inp, st, steps, { seed = 0, eps = 1e-6, p = LIF_PARAMS, rules = "brian2" } = {}) {
    if (rules === "brian2") return stepCpuActiveBrian2(net, inp, st, steps, { seed, eps, p });
    if (rules !== "port") throw new Error("lifShiu: rules must be \"port\" or \"brian2\"");
    const k = constantsOf(p), a = f(k.a), b = f(k.b), c = f(k.c), poiW = f(k.poiW), wSyn = f(p.w_syn), vTh = f(p.v_th), vRst = f(p.v_rst), L = k.L, M = st.M, n = net.n;
    if (M < L + 1) throw new Error("lifShiu: the ring needs at least L + 1 slots");
    if (!st.act) {
        st.act = new Uint8Array(n); st.pending = new Int32Array(n).fill(-1); st.activeSum = 0;
        for (let i = 0; i < n; i++) st.act[i] = inp.thr[i] > 0 || st.v[i] !== inp.rest[i] || st.g[i] !== 0 || st.refr[i] !== 0 ? 1 : 0;
    }
    const act = st.act, pend = st.pending;
    for (let s = 0; s < steps; s++) {
        const t = st.t + s, rd = (t % M) * n, wr = ((t + L) % M) * n;
        for (let i = 0; i < n; i++) {
            if (!act[i]) continue;
            st.activeSum++;
            let v = st.v[i], g = st.g[i], r = st.refr[i];
            const ri = inp.rest[i], pinned = inp.thr[i] > 0;
            if (pinned && hash3(seed, t, i) < inp.thr[i]) v = f(v + poiW);
            if (r > 0) r -= 1;
            else { v = f(f(ri + f(f(v - ri) * a)) + f(g * b)); g = f(g * c); }
            const gin = st.ring[rd + i];
            if (gin !== 0) { g = f(g + f(gin * wSyn)); st.ring[rd + i] = 0; }
            if (r === 0 && v > vTh) {
                v = vRst; g = 0; r = inp.rfc[i]; st.counts[i]++; st.spikes.push([t, i]);
                if (inp.out[i]) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) { const j = net.col[e]; st.ring[wr + j] += net.cnt[e]; pend[j] = t + L; act[j] = 1; }
            } else if (r === 0 && !pinned && t >= pend[i] && Math.abs(g) < eps && Math.abs(v - ri) < eps) { v = ri; g = 0; act[i] = 0; }
            st.v[i] = v; st.g[i] = g; st.refr[i] = r;
        }
    }
    st.t += steps;
    return st;
}

/** stepCpuActive under Shiu's own rule (stepCpuBrian2's arithmetic; the same snap rule for neurons left at rest). H166. */
function stepCpuActiveBrian2(net, inp, st, steps, { seed = 0, eps = 1e-6, p = LIF_PARAMS } = {}) {
    const k = constantsOf(p), a = f(k.a), b = f(k.b), c = f(k.c), poiW = f(k.poiW), wSyn = f(p.w_syn), vTh = f(p.v_th), vRst = f(p.v_rst), L = k.L, M = st.M, n = net.n;
    if (M < L + 1) throw new Error("lifShiu: the ring needs at least L + 1 slots");
    if (!st.act) {
        st.act = new Uint8Array(n); st.pending = new Int32Array(n).fill(-1); st.activeSum = 0;
        for (let i = 0; i < n; i++) st.act[i] = inp.thr[i] > 0 || st.v[i] !== inp.rest[i] || st.g[i] !== 0 || st.refr[i] !== 0 ? 1 : 0;
    }
    const act = st.act, pend = st.pending;
    for (let s = 0; s < steps; s++) {
        const t = st.t + s, rd = (t % M) * n, wr = ((t + L) % M) * n;
        for (let i = 0; i < n; i++) {
            if (!act[i]) continue;
            st.activeSum++;
            let v = st.v[i], g = st.g[i], r = st.refr[i];
            const ri = inp.rest[i], pinned = inp.thr[i] > 0, gin = st.ring[rd + i];
            if (gin !== 0) st.ring[rd + i] = 0;
            if (r > 0) r -= 1;
            else { v = f(f(ri + f(f(v - ri) * a)) + f(g * b)); g = f(g * c); }
            const spike = r === 0 && v > vTh;
            if (spike) r = inp.rfc[i] > 0 ? inp.rfc[i] : 1;
            if (r === 0) {
                if (pinned && hash3(seed, t, i) < inp.thr[i]) v = f(v + poiW);
                if (gin !== 0) g = f(g + f(gin * wSyn));
            }
            if (spike) {
                v = vRst; g = 0; st.counts[i]++; st.spikes.push([t, i]);
                if (inp.out[i]) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) { const j = net.col[e]; st.ring[wr + j] += net.cnt[e]; pend[j] = t + L; act[j] = 1; }
            } else if (r === 0 && !pinned && t >= pend[i] && Math.abs(g) < eps && Math.abs(v - ri) < eps) { v = ri; g = 0; act[i] = 0; }
            st.v[i] = v; st.g[i] = g; st.refr[i] = r;
        }
    }
    st.t += steps;
    return st;
}

/** The CPU model with the GPU model's interface (makeLifGpu), on the active-set step: for a page with no WebGPU. run() is async
 *  only to match; it steps on the calling thread. setInputs mid-run wakes every neuron for one step so a newly driven or newly
 *  released one is integrated (each settles back to rest by the snap rule); the ring and the in-flight marks are kept. */
export function makeLifCpu(net, { p = LIF_PARAMS, cap = 1 << 16, seed = 0, eps = 1e-6, M = null, rules = "brian2" } = {}) {
    const k = constantsOf(p), slots = M == null ? 2 * k.L : M, n = net.n;
    let st = makeState(n, slots, p), inp = null, sd = seed;
    function setInputs(x) { inp = x; if (st.act) st.act.fill(1); }
    async function run(steps) {
        if (!inp) throw new Error("lifShiu: setInputs before run");
        st.counts.fill(0); st.spikes.length = 0;
        stepCpuActive(net, inp, st, steps, { seed: sd, eps, p, rules });
        const seen = st.spikes.length, spikes = seen > cap ? st.spikes.slice(0, cap) : st.spikes.slice();
        return { counts: st.counts.slice(), spikes, seen };
    }
    function reset(newSeed = sd) { sd = newSeed; st = makeState(n, slots, p); }
    const read = () => ({ t: st.t, v: new Float32Array(st.v), g: new Float32Array(st.g), refr: new Uint32Array(st.refr) });
    return { n, M: slots, rules, setInputs, run, read, reset, destroy() {}, get t() { return st.t; }, get seed() { return sd; }, get activeSum() { return st.activeSum || 0; } };
}

/** The kernel text. skipLoad: read the ring slot first and exchange it only when it holds something (an exact change: no other
 *  thread writes the slot being read in a dispatch, by the proof in the gate's header). eps: flysim's snap -- a neuron not
 *  refractory, not Poisson-driven, within eps mV of rest with |g| < eps is set exactly to rest (eps 0: never). H143. */
export function lifWgsl({ skipLoad = false, eps = 0, rules = "brian2" } = {}) { if (rules !== "port" && rules !== "brian2") throw new Error("lifShiu: rules must be \"port\" or \"brian2\""); const B2 = rules === "brian2"; return /* wgsl */`
struct U { t0: u32, steps: u32, n: u32, M: u32, L: u32, seed: u32, cap: u32, _p: u32, a: f32, b: f32, c: f32, poiW: f32, wSyn: f32, vTh: f32, vRst: f32, _q: f32 };
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read_write> V: array<f32>;
@group(0) @binding(2) var<storage, read_write> Gs: array<f32>;
@group(0) @binding(3) var<storage, read_write> R: array<u32>;
@group(0) @binding(4) var<storage, read_write> ring: array<atomic<i32>>;
@group(0) @binding(5) var<storage, read> rowPtr: array<u32>;
@group(0) @binding(6) var<storage, read> syn: array<vec2<i32>>;       // (target, signed count)
@group(0) @binding(7) var<storage, read> inp: array<vec4<u32>>;       // (rest bits, Poisson threshold, refractory steps, sends)
@group(0) @binding(8) var<storage, read_write> rec: array<atomic<u32>>; // [0] spikes seen, then (t, i) pairs, then per-neuron counts

fn hash3(seed: u32, t: u32, i: u32) -> u32 {
  var x = (seed * 0x9E3779B1u) ^ (t * 0x85EBCA77u) ^ (i * 0xC2B2AE3Du);
  x = x * 747796405u + 2891336453u;
  let w = ((x >> ((x >> 28u) + 4u)) ^ x) * 277803737u;
  return (w >> 22u) ^ w;
}

@compute @workgroup_size(${WG}) fn lifSteps(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.n) { return; }
  let q = inp[i];
  let ri = bitcast<f32>(q.x);
  var v = V[i]; var g = Gs[i]; var r = R[i];
  for (var s = 0u; s < u.steps; s++) {
    let t = u.t0 + s;
${B2 ? `    let slot = (t % u.M) * u.n + i;
    var gin = 0;
    ${skipLoad ? "if (atomicLoad(&ring[slot]) != 0) { gin = atomicExchange(&ring[slot], 0); }" : "gin = atomicExchange(&ring[slot], 0);"}
    if (r > 0u) { r = r - 1u; } else { v = (ri + (v - ri) * u.a) + g * u.b; g = g * u.c; }
    let spike = r == 0u && v > u.vTh;
    if (spike) { r = max(q.z, 1u); }
    if (r == 0u) {
      if (q.y > 0u && hash3(u.seed, t, i) < q.y) { v = v + u.poiW; }
      if (gin != 0) { g = g + f32(gin) * u.wSyn; }
    }
    if (spike) {` : `    if (q.y > 0u && hash3(u.seed, t, i) < q.y) { v = v + u.poiW; }
    if (r > 0u) { r = r - 1u; } else { v = (ri + (v - ri) * u.a) + g * u.b; g = g * u.c; }
${skipLoad ? `    let slot = (t % u.M) * u.n + i;
    if (atomicLoad(&ring[slot]) != 0) { let gin = atomicExchange(&ring[slot], 0); g = g + f32(gin) * u.wSyn; }` : `    let gin = atomicExchange(&ring[(t % u.M) * u.n + i], 0);
    if (gin != 0) { g = g + f32(gin) * u.wSyn; }`}
    if (r == 0u && v > u.vTh) {
      r = q.z;`}
      v = u.vRst; g = 0.0;
      atomicAdd(&rec[1u + 2u * u.cap + i], 1u);
      let k = atomicAdd(&rec[0], 1u);
      if (k < u.cap) { atomicStore(&rec[1u + 2u * k], t); atomicStore(&rec[2u + 2u * k], i); }
      if (q.w != 0u) {
        let base = ((t + u.L) % u.M) * u.n;
        for (var e = rowPtr[i]; e < rowPtr[i + 1u]; e++) { let sy = syn[e]; atomicAdd(&ring[base + u32(sy.x)], sy.y); }
      }
    }${eps > 0 ? ` else if (r == 0u && q.y == 0u && abs(g) < ${f32lit(eps)} && abs(v - ri) < ${f32lit(eps)}) { v = ri; g = 0.0; }` : ""}
  }
  V[i] = v; Gs[i] = g; R[i] = r;
}
`; }
const f32lit = (x) => { const t = String(Math.fround(x)); return /[.eE]/.test(t) ? t : t + ".0"; };
export const LIF_WGSL = lifWgsl();

/** The GPU model. gpu: a GPUDevice; net from buildNet/randomNet. Returns { setInputs(inp), run(steps), read(), destroy() }.
 *  chunk: steps per dispatch (1..L); cap: how many (t, i) spikes are recorded per run() (the counts are always kept). */
export function makeLifGpu(gpu, net, { p = LIF_PARAMS, chunk = null, cap = 1 << 16, seed = 0, skipLoad = false, eps = 0, rules = "brian2", BufferUsage = globalThis.GPUBufferUsage, MapMode = globalThis.GPUMapMode } = {}) {
    const k = constantsOf(p), K = chunk == null ? k.L : chunk, M = k.L + K, n = net.n;
    if (!(K >= 1 && K <= k.L)) throw new Error("lifShiu: chunk must be 1.." + k.L + " steps");
    const S = BufferUsage.STORAGE, CD = BufferUsage.COPY_DST, CS = BufferUsage.COPY_SRC;
    // The synapse list is the one large binding (8 bytes a synapse); the default 128 MiB holds 16.7 million, the fly's ~15 million fits.
    const lim = (gpu.limits && gpu.limits.maxStorageBufferBindingSize) || 134217728, need = Math.max(4 * M * n, 8 * Math.max(1, net.E));
    if (need > lim) throw new Error(`lifShiu: needs a ${need}-byte storage binding, over this device's ${lim}; request a raised maxStorageBufferBindingSize`);
    const buf = (size, usage) => gpu.createBuffer({ size: Math.max(16, Math.ceil(size / 4) * 4), usage });
    const vB = buf(4 * n, S | CD | CS), gB = buf(4 * n, S | CD | CS), rB = buf(4 * n, S | CD | CS), ringB = buf(4 * M * n, S | CD);
    const rowB = buf(4 * (n + 1), S | CD), synB = buf(8 * Math.max(1, net.E), S | CD), inB = buf(16 * n, S | CD), recB = buf(4 * (1 + 2 * cap + n), S | CD | CS);
    const uB = buf(64, BufferUsage.UNIFORM | CD);
    gpu.queue.writeBuffer(rowB, 0, net.rowPtr);
    const syn = new Int32Array(2 * Math.max(1, net.E)); for (let e = 0; e < net.E; e++) { syn[2 * e] = net.col[e]; syn[2 * e + 1] = net.cnt[e]; }
    gpu.queue.writeBuffer(synB, 0, syn);
    gpu.queue.writeBuffer(vB, 0, new Float32Array(n).fill(p.v_0));
    const module = gpu.createShaderModule({ code: skipLoad || eps > 0 || rules !== "brian2" ? lifWgsl({ skipLoad, eps, rules }) : LIF_WGSL });
    const pipe = gpu.createComputePipeline({ layout: "auto", compute: { module, entryPoint: "lifSteps" } });
    const bind = gpu.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [uB, vB, gB, rB, ringB, rowB, synB, inB, recB].map((b, i) => ({ binding: i, resource: { buffer: b } })) });
    let t = 0;
    const setInputs = (inp) => { const q = new Uint32Array(4 * n), rest = new Uint32Array(inp.rest.buffer, inp.rest.byteOffset, n); for (let i = 0; i < n; i++) { q[4 * i] = rest[i]; q[4 * i + 1] = inp.thr[i]; q[4 * i + 2] = inp.rfc[i]; q[4 * i + 3] = inp.out[i]; } gpu.queue.writeBuffer(inB, 0, q); };
    setInputs(inputsOf(n, {}, p));
    const uni = (t0, steps) => { const ab = new ArrayBuffer(64), U = new Uint32Array(ab), F = new Float32Array(ab); U.set([t0, steps, n, M, k.L, seed >>> 0, cap, 0]); F.set([k.a, k.b, k.c, k.poiW, p.w_syn, p.v_th, p.v_rst, 0], 8); return ab; };
    async function readBack(src, bytes) {
        const st = gpu.createBuffer({ size: bytes, usage: BufferUsage.MAP_READ | CD }), enc = gpu.createCommandEncoder();
        enc.copyBufferToBuffer(src, 0, st, 0, bytes); gpu.queue.submit([enc.finish()]);
        await st.mapAsync(MapMode.READ); const out = st.getMappedRange().slice(0); st.unmap(); st.destroy(); return out;
    }
    /** Runs `steps` steps; returns { counts (this run), spikes: [[t, i]] sorted (up to cap), seen (all spikes this run) }. */
    async function run(steps) {
        gpu.queue.writeBuffer(recB, 0, new Uint32Array(1 + 2 * cap + n));
        for (let s = 0; s < steps; s += K) {
            const m = Math.min(K, steps - s);
            gpu.queue.writeBuffer(uB, 0, uni(t + s, m));
            const enc = gpu.createCommandEncoder(), pass = enc.beginComputePass();
            pass.setPipeline(pipe); pass.setBindGroup(0, bind); pass.dispatchWorkgroups(Math.ceil(n / WG)); pass.end();
            gpu.queue.submit([enc.finish()]);
        }
        t += steps;
        const r = new Uint32Array(await readBack(recB, 4 * (1 + 2 * cap + n))), seen = r[0], spikes = [];
        for (let j = 0; j < Math.min(seen, cap); j++) spikes.push([r[1 + 2 * j], r[2 + 2 * j]]);
        spikes.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
        return { counts: r.slice(1 + 2 * cap, 1 + 2 * cap + n), spikes, seen };
    }
    async function read() {
        const [v, g, r] = await Promise.all([readBack(vB, 4 * n), readBack(gB, 4 * n), readBack(rB, 4 * n)]);
        return { t, v: new Float32Array(v), g: new Float32Array(g), refr: new Uint32Array(r) };
    }
    /** Back to rest at t = 0 (voltages at v_0, conductances, refractory counters and the ring cleared), optionally on a new seed;
     *  the network and the inputs stay. A run after reset() is the run of a fresh model with that seed. */
    function reset(newSeed = seed) {
        seed = newSeed >>> 0; t = 0;
        gpu.queue.writeBuffer(vB, 0, new Float32Array(n).fill(p.v_0)); gpu.queue.writeBuffer(gB, 0, new Float32Array(n)); gpu.queue.writeBuffer(rB, 0, new Uint32Array(n));
        gpu.queue.writeBuffer(ringB, 0, new Int32Array(M * n));
    }
    const destroy = () => { for (const b of [vB, gB, rB, ringB, rowB, synB, inB, recB, uB]) b.destroy(); };
    return { n, K, M, rules, setInputs, run, read, reset, destroy, get t() { return t; }, get seed() { return seed; } };
}
