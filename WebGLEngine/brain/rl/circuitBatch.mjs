// WebGLEngine/brain/rl/circuitBatch.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// EIGHT LIVES OF ONE CIRCUIT FLY AT ONCE, IN WEBASSEMBLY. A training scores each candidate fly on several lives with the same weights (brain/rl/dockPolicy.js evaluate), so those lives can be walked side by side
// and the circuit worked out for eight of them in one call (brain/rl/circuitBatch.cpp). The scenes stay JavaScript. The answers are the one-at-a-time answers to the bit: the sums are added and rounded in
// the same order, the read-out's tanh is still JavaScript's, and each life has its own scene. Where WebAssembly or its eight-wide numbers are missing everything here answers null and the caller goes on as before.
//
//   circuitBatch(policy)     { load(), act(obs, n) } for a MaskedCircuitPolicy, or null. load() takes the policy's weights as they are now; act writes nothing of its own: it returns n answers for obs[0..n - 1]
//   batchOf(policy)          the same, also through a ReflexStart (brain/rl/reflexStart.mjs: the rule's answer and the network's); null for any other policy
//   evaluateEight(opts)      { envFactory, policy } -> evaluateWith(flat, { episodes, seedBase, maxSteps }), which trainDockES and evaluate take as `evaluateWith`; null where batchOf is null.
//                            The policy and up to eight scenes are kept from call to call: a scene is set up whole by reset(seed), as evaluate() already relies on from life to life.
//   WASM_BASE64, SOURCE_SHA  the built file as text, and the first 16 hex digits of the sha-256 of the circuitBatch.cpp it was built from (tools/ship/circuitBatch-selfcheck.mjs compares)
//   useNative(addon | null)  from now on circuitBatch uses this addon in place of WebAssembly (tools/native/circuitNative.mjs builds and checks one); nativeInUse() is that addon or null; engineName() is "native", "wasm" or "none"
// BUILD (clang 18, from brain/rl; then put the base64 and the source's sha below):
//   clang++ --target=wasm32 -O3 -ffp-contract=off -msimd128 -mbulk-memory -fno-builtin -nostdlib -fno-exceptions -fno-rtti -Wl,--no-entry -Wl,--strip-all -Wl,--export=run -Wl,--export=blockAt -o circuitBatch.wasm circuitBatch.cpp
// Pure: no I/O, no clock, no Math.random.
"use strict";
import { MaskedCircuitPolicy } from "./maskedCircuitPolicy.mjs";
import { ReflexStart, GAIN } from "./reflexStart.mjs";
import { REC_STEPS } from "./paintCircuitPolicy.mjs";

export const LIVES = 8;
export const SOURCE_SHA = "43ee1c569def082f";
export const WASM_BASE64 = "AGFzbQEAAAABCwJgAAF/YAJ/fwF/AwMCAAEFAwEAAgYIAX8BQYCIBAsHGgMGbWVtb3J5AgAHYmxvY2tBdAAAA3J1bgABCtcIAg4AQYCIhIAAQT9qQUBxC8UIBg1/AXsCfwF7An8DeyAAIAAoAiRqIgIgACgCACIDQQV0aiEEIAAgACgCFGohBQJAAkACQCADQQFIDQAgACAAKAIgaiEGIAAgACgCEGohByAAIAAoAgRqIQggACgCHCEJIAAoAhghCiAAIAAoAgxqIQsgACAAKAIIaiEMQQAhDQNAIAcgDUECdCIOav0JAgAhDwJAAkAgCCANQQFqIhBBAnRqKAIAIhEgCCAOaigCACIOSg0AIA8hEgwBCyARIA5rIRMgCyAOQQN0aiERIAwgDkECdGohFCAPIRIDQCAR/QoDACIVIAYgFCgCAEEGdGoiDv0AAyD98gEgEv1f/fABIhb9IQC2/RMgFv0hAbb9IAEgFSAOQTBq/QADAP3yASASIBX9DQgJCgsMDQ4PAAECAwABAgP9X/3wASIS/SEAtv0gAiAS/SEBtv0gAyESIBUgDv0AAwD98gEgD/1f/fABIhb9IQC2/RMgFv0hAbb9IAEgFSAO/QADEP3yASAPIBX9DQgJCgsMDQ4PAAECAwABAgP9X/3wASIV/SEAtv0gAiAV/SEBtv0gAyEPIBFBCGohESAUQQRqIRQgE0F/aiITDQALCyACIA1BBXRqIg79DAAAAAAAAAAAAAAAAAAAAAAiFyAS/esB/QsCECAOIBcgD/3rAf0LAgAgECENIBAgA0YNAgwACwsgAiEQIAFBAUgNASACIRAgBSADQQJ0aigCAEUNASABQQdxIQ4CQCABQQhJDQAgAUF4cSERA0AgEUF4aiIRDQALCyACIRAgDkUNASACIREDQCAEIRAgESEEIBAhESAOQX9qIg4NAAwCCwsgAiEQIAFBAUgNACACIRAgBSADQQJ0aigCAEUNACAAIAlqIQggACAKaiEHQQAhACACIQ4DQCAEIRAgDiEEQQAhDgNAIAQgDkEFdCINaiIR/QACECEPIBH9AAIAIRICQCAFIA5BAWoiBkECdGooAgAiESAFIA5BAnRqKAIAIg5MDQAgESAOayETIAggDkEDdGohESAHIA5BAnRqIRQDQCAR/QoDACIVIAQgFCgCAEEFdGoiDv1dAgD9X/3yASAS/V/98AEiFv0hALb9EyAW/SEBtv0gASAVIA5BCGr9XQIA/V/98gEgEiAV/Q0ICQoLDA0ODwABAgMAAQID/V/98AEiEv0hALb9IAIgEv0hAbb9IAMhEiAVIA5BEGr9XQIA/V/98gEgD/1f/fABIhb9IQC2/RMgFv0hAbb9IAEgFSAOQRhq/V0CAP1f/fIBIA8gFf0NCAkKCwwNDg8AAQIDAAECA/1f/fABIhX9IQC2/SACIBX9IQG2/SADIQ8gEUEIaiERIBRBBGohFCATQX9qIhMNAAsLIBAgDWoiDiAXIA/96wH9CwIQIA4gFyAS/esB/QsCACAGIQ4gBiADRw0ACyAQIQ4gAEEBaiIAIAFHDQALCyAQIAJHCw==";

let native = null;
let built;   // undefined: not tried; null: cannot be had here
const moduleOf = () => {
    if (built !== undefined) return built;
    try { built = new WebAssembly.Module(Uint8Array.from(atob(WASM_BASE64), (c) => c.charCodeAt(0))); } catch { built = null; }
    return built;
};
/** A list's entries grouped by the unit they add to, each unit's own in the list's order: { at, order }. */
const grouped = (unit, units) => {
    const at = new Int32Array(units + 1); for (const u of unit) at[u + 1]++; for (let u = 0; u < units; u++) at[u + 1] += at[u];
    return { at, order: Int32Array.from(unit.keys()).sort((a, b) => unit[a] - unit[b] || a - b) };
};

/** See the header. */
export function useNative(addon) {
    if (addon !== null && typeof (addon && addon.run) !== "function") throw new Error("circuitBatch.useNative: the addon has run(block, steps), or null to go back to WebAssembly");
    native = addon;
}
export const nativeInUse = () => native;
/** See the header. */
export const engineName = () => (native ? "native" : moduleOf() ? "wasm" : "none");
/** See the header. */
export function circuitBatch(policy) {
    if (!policy || policy.constructor !== MaskedCircuitPolicy) return null;   // not a kind of it: a class that changes its activity is not this circuit
    const mod = native ? null : moduleOf(); if (!native && !mod) return null;
    const { units, inDim, inUnit, inObs, to, from, out } = policy, I = grouped(inUnit, units), E = grouped(to, units), nIn = inUnit.length, nE = to.length, addon = native;
    let at = 64; const place = (bytes) => { const p = at; at += Math.ceil(bytes / 64) * 64; return p; };   // ten whole numbers, then the lists (circuitBatch.cpp's header)
    const L = [units, place(4 * (units + 1)), place(4 * nIn), place(8 * nIn), place(4 * units), place(4 * (units + 1)), place(4 * nE), place(8 * nE), place(8 * LIVES * inDim), place(2 * 4 * LIVES * units)];
    let M, base = 0, run;
    if (addon) { M = new ArrayBuffer(at); run = () => addon.run(M, REC_STEPS); }
    else { const X = new WebAssembly.Instance(mod).exports; base = X.blockAt(); const more = base + at - X.memory.buffer.byteLength; if (more > 0) X.memory.grow(Math.ceil(more / 65536)); M = X.memory.buffer; run = () => X.run(base, REC_STEPS); }
    const ints = (k, n) => new Int32Array(M, base + L[k], n), doubles = (k, n) => new Float64Array(M, base + L[k], n);
    new Int32Array(M, base, 10).set(L); ints(1, units + 1).set(I.at); ints(2, nIn).set(I.order.map((k) => inObs[k])); ints(5, units + 1).set(E.at); ints(6, nE).set(E.order.map((k) => from[k]));
    const wIn = doubles(3, nIn), bias = new Float32Array(M, base + L[4], units), wRec = doubles(7, nE), seen = doubles(8, LIVES * inDim), all = new Float32Array(M, base + L[9], 2 * LIVES * units), answers = new Float32Array(LIVES);
    return {
        load() { bias.set(policy.b1); for (let k = 0; k < nIn; k++) wIn[k] = policy.Win[I.order[k]]; for (let k = 0; k < nE; k++) wRec[k] = policy.Wrec[E.order[k]]; },
        act(obs, n) {
            for (let j = 0; j < n; j++) { const o = obs[j]; for (let i = 0; i < inDim; i++) seen[i * LIVES + j] = o[i]; }
            const h = run() * LIVES * units, Wout = policy.Wout, b = policy.b2[0];
            for (let j = 0; j < n; j++) { let acc = b; for (let k = 0; k < out.length; k++) acc += Wout[k] * all[h + out[k] * LIVES + j]; answers[j] = Math.tanh(acc); }
            return answers;
        },
    };
}
/** See the header. */
export function batchOf(policy) {
    if (!policy || policy.constructor !== ReflexStart) return circuitBatch(policy);
    const inner = batchOf(policy.inner); if (!inner) return null;
    const both = new Float64Array(LIVES);   // the wrapper's sum is not rounded to single precision, so it is not here
    return { load: inner.load, act(obs, n) { const net = inner.act(obs, n); for (let j = 0; j < n; j++) both[j] = GAIN * (policy.rule(obs[j])[0] > 0 ? 1 : -1) + net[j]; return both; } };
}
/** See the header. */
export function evaluateEight({ envFactory, policy }) {
    const batch = batchOf(policy); if (!batch) return null;
    const pools = new Map();
    return (flat, { episodes = 24, seedBase = 5000, maxSteps = 200 } = {}) => {
        policy.setParams(flat); batch.load();
        if (!pools.has(maxSteps)) pools.set(maxSteps, []);
        const pool = pools.get(maxSteps), ends = new Array(episodes), obs = [], live = []; let next = 0, act = [0];
        const begin = (env) => { const e = { env, k: next, t: 0, total: 0, crashes: 0 }; obs.push(env.reset(seedBase + next * 17)); live.push(e); next++; };
        while (next < Math.min(LIVES, episodes)) { if (!pool[next]) pool[next] = envFactory({ maxSteps }); begin(pool[next]); }
        while (live.length) {
            const a = batch.act(obs, live.length), free = [];
            for (let j = live.length - 1; j >= 0; j--) {
                const e = live[j]; act = [a[j]]; const r = e.env.step(act); e.total += r.reward; obs[j] = r.obs; if (r.info && r.info.crashed) e.crashes++; e.t++;
                if (r.done || e.t >= e.env.maxSteps) { ends[e.k] = { total: e.total, docked: r.done && !!(r.info && r.info.docked), dist: r.info ? r.info.dist : Infinity, crashes: e.crashes }; free.push(e.env); live.splice(j, 1); obs.splice(j, 1); }
            }
            for (const env of free) if (next < episodes) begin(env);
        }
        let ret = 0, docks = 0, dsum = 0, crashes = 0; for (const r of ends) { ret += r.total; if (r.docked) docks++; dsum += r.dist; crashes += r.crashes; }   // in the lives' order, as evaluate() adds them
        return { avgReturn: ret / episodes, dockRate: docks / episodes, avgDist: dsum / episodes, avgCrashes: crashes / episodes };
    };
}
