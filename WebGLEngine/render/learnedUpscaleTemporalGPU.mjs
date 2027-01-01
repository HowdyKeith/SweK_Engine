// WebGLEngine/render/learnedUpscaleTemporalGPU.mjs -- round 71 (pre-registration section 163): U_T on the device
//
// Section 162's U_T (render/learnedUpscaleTemporal.mjs) as five compute passes at full size, on a GPUDevice:
//   layers 0-3   brain/conv2d.mjs's fast kernel (r15's, the page's default), one per layer: 17 -> 32, 32 -> 32, 32 -> 32 (3 x 3, ReLU),
//                32 -> 3 (1 x 1) -- the denoiser's own kernel, generated for these shapes, held to conv2dCpu as the denoiser's are
//   the hold     HOLD_WGSL: y = A (1 + 0.5 tanh r), A the input's channels 0-2, r the head's output
// Used by the gate (render/denoiseLearnedUpscaleGPU-selfcheck.mjs, in a browser page or on the rig) and by path-tracer.html's
// temporal view. readH71 is section 163's rule over a realGpuRun report.
"use strict";
import { conv2dFastWgsl, packFastUniforms, fastShape, TILE } from "../brain/conv2d.mjs";
import { UT_CHANNELS, UT_SCALE, isHalfT, upHalf, scaleOfT, upQuarter } from "./learnedUpscaleTemporal.mjs";
import { readH63 } from "./denoiseFrameGenGPU.mjs";

const BU = Object.freeze({ MAP_READ: 0x1, COPY_SRC: 0x4, COPY_DST: 0x8, UNIFORM: 0x40, STORAGE: 0x80, QUERY_RESOLVE: 0x200 });
// tanh's argument clamped to +-15 on the device: some drivers' tanh overflows to NaN past ~44, and tanh(15) is 1 - 1.9e-13, so the
// clamp moves no value by more than that against the CPU's unclamped Math.tanh
export const HOLD_CLAMP = 15;
export const HOLD_WGSL = /* wgsl */`
struct HP { H: u32, W: u32, pad0: u32, pad1: u32 };
@group(0) @binding(0) var<storage, read_write> Y: array<f32>;   // H x W x 3
@group(0) @binding(1) var<uniform> U: HP;
@group(0) @binding(2) var<storage, read>       X: array<f32>;   // H x W x ${UT_CHANNELS}, A in channels 0-2
@group(0) @binding(3) var<storage, read>       R: array<f32>;   // H x W x 3, the head's residual
@compute @workgroup_size(${TILE}, ${TILE}, 1)
fn k_hold(@builtin(global_invocation_id) gid: vec3<u32>) {
    if (gid.x >= U.W || gid.y >= U.H) { return; }
    let p = gid.y * U.W + gid.x;
    for (var c = 0u; c < 3u; c = c + 1u) {
        let r = clamp(R[p * 3u + c], -${HOLD_CLAMP}.0, ${HOLD_CLAMP}.0);
        Y[p * 3u + c] = X[p * ${UT_CHANNELS}u + c] * (1.0 + ${UT_SCALE} * tanh(r));
    }
}
`;

// ---- ROUND 73 (section 167): U_TH's two passes of its own -- the input to half size, and the upsample with the hold -----------
/** The 17 channels averaged over 2 x 2: (W / 2) x (H / 2) x 17, as halfInput does. */
export const DOWN_WGSL = /* wgsl */`
struct DP { w: u32, h: u32, W: u32, pad: u32 };
@group(0) @binding(0) var<storage, read_write> Y: array<f32>;   // h x w x ${UT_CHANNELS}
@group(0) @binding(1) var<uniform> U: DP;
@group(0) @binding(2) var<storage, read>       X: array<f32>;   // H x W x ${UT_CHANNELS}
@compute @workgroup_size(${TILE}, ${TILE}, 1)
fn k_down(@builtin(global_invocation_id) gid: vec3<u32>) {
    if (gid.x >= U.w || gid.y >= U.h) { return; }
    let a = (2u * gid.y * U.W + 2u * gid.x) * ${UT_CHANNELS}u; let b = a + ${UT_CHANNELS}u; let c = a + U.W * ${UT_CHANNELS}u; let d = c + ${UT_CHANNELS}u;
    let o = (gid.y * U.w + gid.x) * ${UT_CHANNELS}u;
    for (var k = 0u; k < ${UT_CHANNELS}u; k = k + 1u) { Y[o + k] = (X[a + k] + X[b + k] + X[c + k] + X[d + k]) / 4.0; }
}
`;
/**
 * ROUND 74 (section 169): DOWN_WGSL's average, one thread per half-size VALUE -- pixel and channel -- in 256-thread groups along x, so
 * neighbouring threads read neighbouring floats and write in order. The same (a + b + c + d) / 4: held to DOWN_WGSL bit for bit.
 */
export const DOWN_FAST_GROUP = 256;
export const DOWN_FAST_WGSL = /* wgsl */`
struct DP { w: u32, h: u32, W: u32, pad: u32 };
@group(0) @binding(0) var<storage, read_write> Y: array<f32>;   // h x w x ${UT_CHANNELS}
@group(0) @binding(1) var<uniform> U: DP;
@group(0) @binding(2) var<storage, read>       X: array<f32>;   // H x W x ${UT_CHANNELS}
@compute @workgroup_size(${DOWN_FAST_GROUP}, 1, 1)
fn k_down_fast(@builtin(global_invocation_id) gid: vec3<u32>, @builtin(num_workgroups) nwg: vec3<u32>) {
    let i = gid.x + gid.y * nwg.x * ${DOWN_FAST_GROUP}u;
    if (i >= U.w * U.h * ${UT_CHANNELS}u) { return; }
    let k = i % ${UT_CHANNELS}u; let q = i / ${UT_CHANNELS}u; let x = q % U.w; let y = q / U.w;
    let a = (2u * y * U.W + 2u * x) * ${UT_CHANNELS}u + k; let b = a + ${UT_CHANNELS}u; let c = a + U.W * ${UT_CHANNELS}u; let d = c + ${UT_CHANNELS}u;
    Y[i] = (X[a] + X[b] + X[c] + X[d]) / 4.0;
}
`;
/** DOWN_FAST_WGSL's dispatch for an h x w half-size input: [x, y] groups, x at most 65535 (WebGPU's default), y as many rows as needed. */
export function downFastGroups(h, w) {
    const n = Math.ceil(h * w * UT_CHANNELS / DOWN_FAST_GROUP), x = Math.min(n, 65535);
    return [x, Math.ceil(n / x)];
}

/** The head's half-size residual upsampled bilinearly (upHalf's taps), then the hold on A at full size. */
export const UPHOLD_WGSL = /* wgsl */`
struct UP { W: u32, H: u32, w: u32, h: u32 };
@group(0) @binding(0) var<storage, read_write> Y: array<f32>;   // H x W x 3
@group(0) @binding(1) var<uniform> U: UP;
@group(0) @binding(2) var<storage, read>       X: array<f32>;   // H x W x ${UT_CHANNELS}, A in channels 0-2
@group(0) @binding(3) var<storage, read>       R: array<f32>;   // h x w x 3, the head's half-size residual
@compute @workgroup_size(${TILE}, ${TILE}, 1)
fn k_uphold(@builtin(global_invocation_id) gid: vec3<u32>) {
    if (gid.x >= U.W || gid.y >= U.H) { return; }
    let u = clamp((f32(gid.x) + 0.5) / 2.0 - 0.5, 0.0, f32(U.w - 1u)); let v = clamp((f32(gid.y) + 0.5) / 2.0 - 0.5, 0.0, f32(U.h - 1u));
    let x0 = u32(floor(u)); let y0 = u32(floor(v)); let x1 = min(U.w - 1u, x0 + 1u); let y1 = min(U.h - 1u, y0 + 1u);
    let tx = u - f32(x0); let ty = v - f32(y0); let p = gid.y * U.W + gid.x;
    for (var c = 0u; c < 3u; c = c + 1u) {
        let r = (1.0 - tx) * (1.0 - ty) * R[(y0 * U.w + x0) * 3u + c] + tx * (1.0 - ty) * R[(y0 * U.w + x1) * 3u + c]
              + (1.0 - tx) * ty * R[(y1 * U.w + x0) * 3u + c] + tx * ty * R[(y1 * U.w + x1) * 3u + c];
        Y[p * 3u + c] = X[p * ${UT_CHANNELS}u + c] * (1.0 + ${UT_SCALE} * tanh(clamp(r, -${HOLD_CLAMP}.0, ${HOLD_CLAMP}.0)));
    }
}
`;

// ---- ROUND 88 (section 195): U_TQ's two passes of its own, by 4 -------------------------------------------------------------------
/** The 17 channels averaged over 4 x 4, one thread per quarter-size value in 256-thread groups along x (round 74's layout): the sixteen
 * summed row by row, then / 16, as quarterInput does. */
export const DOWN4_FAST_WGSL = /* wgsl */`
struct DP { w: u32, h: u32, W: u32, pad: u32 };
@group(0) @binding(0) var<storage, read_write> Y: array<f32>;   // h x w x ${UT_CHANNELS}
@group(0) @binding(1) var<uniform> U: DP;
@group(0) @binding(2) var<storage, read>       X: array<f32>;   // H x W x ${UT_CHANNELS}
@compute @workgroup_size(${DOWN_FAST_GROUP}, 1, 1)
fn k_down4_fast(@builtin(global_invocation_id) gid: vec3<u32>, @builtin(num_workgroups) nwg: vec3<u32>) {
    let i = gid.x + gid.y * nwg.x * ${DOWN_FAST_GROUP}u;
    if (i >= U.w * U.h * ${UT_CHANNELS}u) { return; }
    let k = i % ${UT_CHANNELS}u; let q = i / ${UT_CHANNELS}u; let x = q % U.w; let y = q / U.w;
    var s = 0.0;
    for (var dy = 0u; dy < 4u; dy = dy + 1u) { for (var dx = 0u; dx < 4u; dx = dx + 1u) { s = s + X[((4u * y + dy) * U.W + 4u * x + dx) * ${UT_CHANNELS}u + k]; } }
    Y[i] = s / 16.0;
}
`;
/** The head's quarter-size residual upsampled bilinearly by 4 (upQuarter's taps), then the hold on A at full size. */
export const UPHOLD4_WGSL = /* wgsl */`
struct UP { W: u32, H: u32, w: u32, h: u32 };
@group(0) @binding(0) var<storage, read_write> Y: array<f32>;   // H x W x 3
@group(0) @binding(1) var<uniform> U: UP;
@group(0) @binding(2) var<storage, read>       X: array<f32>;   // H x W x ${UT_CHANNELS}, A in channels 0-2
@group(0) @binding(3) var<storage, read>       R: array<f32>;   // h x w x 3, the head's quarter-size residual
@compute @workgroup_size(${TILE}, ${TILE}, 1)
fn k_uphold4(@builtin(global_invocation_id) gid: vec3<u32>) {
    if (gid.x >= U.W || gid.y >= U.H) { return; }
    let u = clamp((f32(gid.x) + 0.5) / 4.0 - 0.5, 0.0, f32(U.w - 1u)); let v = clamp((f32(gid.y) + 0.5) / 4.0 - 0.5, 0.0, f32(U.h - 1u));
    let x0 = u32(floor(u)); let y0 = u32(floor(v)); let x1 = min(U.w - 1u, x0 + 1u); let y1 = min(U.h - 1u, y0 + 1u);
    let tx = u - f32(x0); let ty = v - f32(y0); let p = gid.y * U.W + gid.x;
    for (var c = 0u; c < 3u; c = c + 1u) {
        let r = (1.0 - tx) * (1.0 - ty) * R[(y0 * U.w + x0) * 3u + c] + tx * (1.0 - ty) * R[(y0 * U.w + x1) * 3u + c]
              + (1.0 - tx) * ty * R[(y1 * U.w + x0) * 3u + c] + tx * ty * R[(y1 * U.w + x1) * 3u + c];
        Y[p * 3u + c] = X[p * ${UT_CHANNELS}u + c] * (1.0 + ${UT_SCALE} * tanh(clamp(r, -${HOLD_CLAMP}.0, ${HOLD_CLAMP}.0)));
    }
}
`;

/** U_T's layers as the device takes them: f32 weights, each on the fast kernel, refused by name if one does not fit it. */
export function deviceLayersT(net) {
    return net.layers.map((L, i) => {
        const D = { Cin: L.Cin, Cout: L.Cout, k: L.k, act: L.act ?? "none", W: Float32Array.from(L.W), b: Float32Array.from(L.b) };
        if (!fastShape(D).fits) throw new Error(`learnedUpscaleTemporalGPU: layer ${i} (${L.Cin} -> ${L.Cout}, k ${L.k}) does not fit the fast kernel`);
        return D;
    });
}

/**
 * Section 164: the largest buffer U_T binds at H x W -- a 32-channel layer's output, 265 MB at 1920 x 1080, over WebGPU's default
 * 128 MiB storage binding. The rig's first runs bound it on a default device and every pass failed; the device must be asked for more.
 */
export const temporalBytes = (H, W, half = false) => (half ? Math.max(H * W * UT_CHANNELS * 4, (H / 2) * (W / 2) * 16 * 4) : H * W * 32 * 4);
/** A device from `adapter` that can hold U_T at H x W: its storage limits raised to fit, timestamp queries when offered; null if the adapter cannot. */
export async function temporalDevice(adapter, H, W, half = false) {
    const bytes = Math.max(temporalBytes(H, W, half), H * W * UT_CHANNELS * 4), cap = Math.min(adapter.limits.maxStorageBufferBindingSize, adapter.limits.maxBufferSize);
    if (bytes > cap) return null;
    const want = Math.max(bytes, Math.min(cap, 134217728));
    return adapter.requestDevice({ requiredFeatures: ["timestamp-query"].filter((f) => adapter.features.has(f)), requiredLimits: { maxStorageBufferBindingSize: want, maxBufferSize: want } });
}

/**
 * U_T on `dev` (a GPUDevice) at H x W: run(x, { keep }) -> { y, r, acts?, ms }, time(x) -> { gpu, perPass, wall, timestamps, passes },
 * destroy(). x is temporalInput's 17 channels a pixel. Buffers and pipelines are built once.
 */
export async function createDeviceTemporal(dev, net, { H, W, down: downKind = "loop" }) {
    if (!["loop", "fast"].includes(downKind)) throw new Error(`learnedUpscaleTemporalGPU: the down pass is "loop" (round 73's) or "fast" (round 74's) -- got ${JSON.stringify(downKind)}`);
    // section 195 (round 88): U_TQ (scale 4) runs its layers at a quarter of the size, after DOWN4_FAST_WGSL, and ends with UPHOLD4_WGSL
    const sc = scaleOfT(net), quarter = sc === 4;
    if (quarter && downKind !== "fast") throw new Error("learnedUpscaleTemporalGPU: U_TQ's down pass is the coalesced one -- ask for down: \"fast\"");
    const half = isHalfT(net), layers = deviceLayersT(net), need = temporalBytes(H, W, half), lim = dev.limits ? Math.min(dev.limits.maxStorageBufferBindingSize, dev.limits.maxBufferSize) : Infinity;
    if (need > lim) throw new Error(`learnedUpscaleTemporalGPU: U_T at ${W} x ${H} binds ${need} bytes, over this device's ${lim} -- make it with temporalDevice (section 164)`);
    if (layers[0].Cin !== UT_CHANNELS || layers[layers.length - 1].Cout !== 3) throw new Error("learnedUpscaleTemporalGPU: U_T takes 17 channels and gives 3");
    const errors = [], build = async (code, entryPoint) => {
        const m = dev.createShaderModule({ code }), info = m.getCompilationInfo ? await m.getCompilationInfo() : { messages: [] };
        for (const g of info.messages.filter((g) => g.type === "error")) errors.push(`${entryPoint} ${g.lineNum}:${g.linePos} ${g.message}`);
        return dev.createComputePipeline({ layout: "auto", compute: { module: m, entryPoint } });
    };
    const pipes = [];
    for (const L of layers) pipes.push(await build(conv2dFastWgsl(L), "k_conv_fast"));
    const hold = quarter ? await build(UPHOLD4_WGSL, "k_uphold4") : half ? await build(UPHOLD_WGSL, "k_uphold") : await build(HOLD_WGSL, "k_hold");
    const down = quarter ? await build(DOWN4_FAST_WGSL, "k_down4_fast") : half ? (downKind === "fast" ? await build(DOWN_FAST_WGSL, "k_down_fast") : await build(DOWN_WGSL, "k_down")) : null;
    if (errors.length) throw new Error("learnedUpscaleTemporalGPU: WGSL did not compile: " + errors.join("; "));
    const owned = [], buffer = (bytes, usage, data = null) => { const b = dev.createBuffer({ size: Math.max(16, bytes), usage }); if (data) dev.queue.writeBuffer(b, 0, data); owned.push(b); return b; };
    // U_TH (round 73): the layers run at half size on the averaged input
    const h = H / sc, w = W / sc;
    if (!Number.isInteger(h) || !Number.isInteger(w)) throw new Error(`learnedUpscaleTemporalGPU: ${W} x ${H} does not divide by the net's scale ${sc}`);
    const S = BU.STORAGE | BU.COPY_DST | BU.COPY_SRC, xBuf = buffer(H * W * UT_CHANNELS * 4, S), xhBuf = half ? buffer(h * w * UT_CHANNELS * 4, S) : null;
    const outs = layers.map((L) => buffer(h * w * L.Cout * 4, S)), yBuf = buffer(H * W * 3 * 4, S);
    const groups = [Math.ceil(W / TILE), Math.ceil(H / TILE)], hgroups = [Math.ceil(w / TILE), Math.ceil(h / TILE)];
    const steps = [];
    if (half) steps.push({ p: down, wg: downKind === "fast" ? [...downFastGroups(h, w), 1] : [...hgroups, 1], bind: dev.createBindGroup({ layout: down.getBindGroupLayout(0), entries: [
        { binding: 0, resource: { buffer: xhBuf } }, { binding: 1, resource: { buffer: buffer(16, BU.UNIFORM | BU.COPY_DST, new Uint32Array([w, h, W, 0])) } }, { binding: 2, resource: { buffer: xBuf } }] }) });
    layers.forEach((L, i) => {
        const p = pipes[i], uni = packFastUniforms({ H: h, W: w, layer: L });
        steps.push({ p, wg: [...hgroups, fastShape(L).groups], bind: dev.createBindGroup({ layout: p.getBindGroupLayout(0), entries: [
            { binding: 0, resource: { buffer: outs[i] } }, { binding: 1, resource: { buffer: buffer(uni.byteLength, BU.UNIFORM | BU.COPY_DST, uni) } },
            { binding: 2, resource: { buffer: i ? outs[i - 1] : half ? xhBuf : xBuf } }] }) });
    });
    steps.push({ p: hold, wg: [...groups, 1], bind: dev.createBindGroup({ layout: hold.getBindGroupLayout(0), entries: [
        { binding: 0, resource: { buffer: yBuf } }, { binding: 1, resource: { buffer: buffer(16, BU.UNIFORM | BU.COPY_DST, half ? new Uint32Array([W, H, w, h]) : new Uint32Array([H, W, 0, 0])) } },
        { binding: 2, resource: { buffer: xBuf } }, { binding: 3, resource: { buffer: outs[outs.length - 1] } }] }) });
    const readBack = async (src, n) => {
        const rb = dev.createBuffer({ size: n * 4, usage: BU.COPY_DST | BU.MAP_READ }), enc = dev.createCommandEncoder();
        enc.copyBufferToBuffer(src, 0, rb, 0, n * 4); dev.queue.submit([enc.finish()]);
        await rb.mapAsync(BU.MAP_READ); const v = new Float32Array(rb.getMappedRange().slice(0)); rb.unmap(); rb.destroy(); return v;
    };
    const encode = (enc, ts = null) => steps.forEach((s, i) => {
        const pass = enc.beginComputePass(ts ? { timestampWrites: { querySet: ts, beginningOfPassWriteIndex: 2 * i, endOfPassWriteIndex: 2 * i + 1 } } : {});
        pass.setPipeline(s.p); pass.setBindGroup(0, s.bind); pass.dispatchWorkgroups(...s.wg); pass.end();
    });
    const now = () => (globalThis.performance ?? Date).now();
    return {
        layers,
        half, scale: sc, down: half ? downKind : null,
        passes: [...(half ? ["down"] : []), ...layers.map((L, i) => `layer ${i} (fast, ${L.Cin} -> ${L.Cout}, ${L.k} x ${L.k})`), half ? "upsample and hold" : "hold"],
        async run(x, { keep = false } = {}) {
            if (x.length !== H * W * UT_CHANNELS) throw new Error(`learnedUpscaleTemporalGPU: an input of ${x.length} values for ${H} x ${W} x ${UT_CHANNELS}`);
            const t0 = now();
            dev.queue.writeBuffer(xBuf, 0, Float32Array.from(x));
            const enc = dev.createCommandEncoder(); encode(enc); dev.queue.submit([enc.finish()]);
            const y = await readBack(yBuf, H * W * 3), ms = now() - t0, r = await readBack(outs[outs.length - 1], h * w * 3);
            const acts = keep ? await Promise.all(layers.map((L, i) => readBack(outs[i], h * w * L.Cout))) : null;
            const xh = keep && half ? await readBack(xhBuf, h * w * UT_CHANNELS) : null;
            return { y, r, acts, ms, ...(xh ? { xh } : {}) };
        },
        /** `warmup` untimed passes, then up to `reps` timed: the five passes on the device's clock where it has timestamp-query, else submit to done. */
        async time(x, { warmup = 2, reps = 9 } = {}) {
            dev.queue.writeBuffer(xBuf, 0, Float32Array.from(x));
            const ts = !!(dev.features && dev.features.has("timestamp-query")), n = steps.length;
            const qs = ts ? dev.createQuerySet({ type: "timestamp", count: 2 * n }) : null;
            const resolved = ts ? dev.createBuffer({ size: 16 * n, usage: BU.QUERY_RESOLVE | BU.COPY_SRC }) : null;
            const read = ts ? dev.createBuffer({ size: 16 * n, usage: BU.COPY_DST | BU.MAP_READ }) : null;
            const wall = [], gpu = [], perPass = [];
            try {
                for (let rep = 0; rep < warmup + reps; rep++) {
                    const enc = dev.createCommandEncoder(); encode(enc, qs);
                    if (ts) { enc.resolveQuerySet(qs, 0, 2 * n, resolved, 0); enc.copyBufferToBuffer(resolved, 0, read, 0, 16 * n); }
                    const t0 = now(); dev.queue.submit([enc.finish()]); await dev.queue.onSubmittedWorkDone(); const t = now() - t0;
                    let st = null; if (ts) { await read.mapAsync(BU.MAP_READ); st = new BigUint64Array(read.getMappedRange().slice(0)); read.unmap(); }
                    if (rep < warmup) continue;
                    wall.push(t);
                    if (st) { gpu.push(Number(st[2 * n - 1] - st[0]) / 1e6); perPass.push(steps.map((_, i) => Number(st[2 * i + 1] - st[2 * i]) / 1e6)); }
                }
            } finally { qs?.destroy(); resolved?.destroy(); read?.destroy(); }
            const med = (a) => { const s = [...a].sort((p, q) => p - q); return s[s.length >> 1]; };
            return { timestamps: ts, wall, gpu: ts ? gpu : null, perPass: ts ? perPass : null, ms: ts ? med(gpu) : med(wall), clock: ts ? "device" : "wall",
                     passMs: ts ? steps.map((_, i) => med(perPass.map((q) => q[i]))) : null };
        },
        destroy() { for (const b of owned) b.destroy(); owned.length = 0; },
    };
}

/** The hold on the CPU in f64, applied to a residual r the device gave: y = A (1 + 0.5 tanh r), as HOLD_WGSL does (the clamp included).
 * With `half`, r is the half-size head's, upsampled first (upHalf) as UPHOLD_WGSL does. */
export function holdCpu(x, r, H, W, half = false) {
    // section 195: `half` 4 is U_TQ's -- the quarter-size residual upsampled by 4 first (upQuarter), as UPHOLD4_WGSL does
    if (half === 4) r = upQuarter(r, W / 4, H / 4); else if (half) r = upHalf(r, W / 2, H / 2);
    const y = new Float64Array(H * W * 3);
    for (let p = 0; p < H * W; p++) for (let c = 0; c < 3; c++) y[p * 3 + c] = x[p * UT_CHANNELS + c] * (1 + UT_SCALE * Math.tanh(Math.min(HOLD_CLAMP, Math.max(-HOLD_CLAMP, r[p * 3 + c]))));
    return y;
}

/**
 * SECTION 163's RULE over a realGpuRun report: U, U_T's five passes at 1920 x 1080 (this gate's line), against T, section 103's chain
 * with its history (the denoiseUpscaleGPU line readH63 reads). A run counts when every gate is green with exit 0.
 */
export function readH71(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseLearnedUpscaleGPU-selfcheck.mjs");
    let U = null, clock = null;
    // section 164: a time of zero is a pass that did not run (the rig's first runs printed 0.000 for every pass), never a reading
    for (const l of (g && g.measured) || []) { const m = l.match(/^section 163: U_T at 1920 x 1080 ([\d.]+) ms \((device|wall)\)/); if (m && +m[1] > 0) { U = +m[1]; clock = m[2]; break; } }
    return { commit: base.commit, counts: base.counts, T: base.T, U, clock, ratio: U !== null && base.T !== null ? U / base.T : null };
}
export const H71_RATIO = 0.25;
/**
 * Section 172: where the chain runs U_TH after its history, by adapter key -- the 1080 class, decided by section 171 (0.154 of a traced
 * frame there); off elsewhere (the Intel measured 0.28-0.30, over budget; an unmeasured adapter is not assumed). Native keys are
 * "platform/vendor/architecture" from node, page keys the browser's ("Windows/..."), as render/denoiseDevice.mjs's tables are.
 */
export const UTH_BY_ADAPTER = Object.freeze({ "win32/nvidia/pascal": "section 171", "Windows/nvidia/pascal": "section 171",
    // section 200 (round 90): the Intel class runs a learned temporal upscaler too -- a quarter-size net (UT_NET_BY_ADAPTER says which)
    "win32/intel/gen-9": "section 200", "Windows/intel/gen-9": "section 200" });
export const uthFor = (key, table = UTH_BY_ADAPTER) => !!key && Object.hasOwn(table, key);
/**
 * SECTION 172's RULE (H75) over a realGpuRun report: the chain with its history and U_TH against the chain with its history, both off
 * the denoiseUpscaleGPU gate's section 172 line (one run, one page). A run counts as H63's: every gate green, exit 0.
 */
export function readH75(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs");
    let withUT = null, without = null;
    for (const l of (g && g.measured) || []) { const m = l.match(/^section 172: U_TH after the history -- .*with its history and U_TH ([\d.]+) ms, with its history ([\d.]+) ms/); if (m && +m[1] > 0 && +m[2] > 0) { withUT = +m[1]; without = +m[2]; break; } }
    return { commit: base.commit, counts: base.counts, withUT, without, ratio: withUT !== null ? withUT / without : null };
}
export const H75_RATIO = 1.25;
/** SECTION 174's RULE (H76): the chain with U_TH and the coalesced pack against the chain with its history, off the section 174 line; h75 is its verdict rule. */
export function readH76(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs");
    let withUT = null, without = null;
    for (const l of (g && g.measured) || []) { const m = l.match(/^section 174: the coalesced pack -- .*with its history and U_TH ([\d.]+) ms, with its history ([\d.]+) ms/); if (m && +m[1] > 0 && +m[2] > 0) { withUT = +m[1]; without = +m[2]; break; } }
    return { commit: base.commit, counts: base.counts, withUT, without, ratio: withUT !== null ? withUT / without : null };
}
export function h75(runs) {
    if (!runs.length || !runs.every((r) => r.counts && r.ratio !== null)) return "no verdict";
    return runs.every((r) => r.ratio <= H75_RATIO) ? "holds" : "fails";
}
/** Round 72's committed U_TH, the one the chain and the page run. */
export const UTH_NET = "render/upscale-net-r72.json";
/** Section 199 (round 90): round 87's committed U_TQ, which denoise.html's ?ut=q runs in the chain. */
export const UTQ_NET = "render/upscale-net-r87.json";
/** SECTION 199's RULE (H90): the chain with its history and U_TQ against the chain with its history, off the denoiseUpscaleGPU gate's section 199 line; h75 is its verdict rule. */
export function readH90(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs");
    let withUT = null, without = null;
    for (const l of (g && g.measured) || []) { const m = l.match(/^section 199: U_TQ in the chain -- .*with its history and U_TQ ([\d.]+) ms, with its history ([\d.]+) ms/); if (m && +m[1] > 0 && +m[2] > 0) { withUT = +m[1]; without = +m[2]; break; } }
    return { commit: base.commit, counts: base.counts, withUT, without, ratio: withUT !== null ? withUT / without : null };
}
/** Section 215 (round 97): round 95's committed U_TN (U_TH's shape on the crop-normalised loss), which denoise.html's ?ut=n runs in U_TH's place. */
export const UTN_NET = "render/upscale-net-r95n.json";
/** Section 219 (round 99): round 98's committed U_TQN (U_TQ's shape on the crop-normalised loss), which denoise.html's ?ut=qn runs in U_TQ's place. */
export const UTQN_NET = "render/upscale-net-r98.json";
/**
 * Which learned temporal upscaler each GPU class's chain runs: on the Intel class U_TQN since section 223 (H100 held; Keith said yes on
 * 2026-12-23), U_TQ before it (sections 196, 198, 200); on the 1080 class U_TN since
 * section 216 (H97 held; Keith said yes on 2026-12-20), U_TH before it (sections 171-175).
 * When the scene moves (section 225, 48 scenes): no harm to either family from either net. U_TN's gain over U_TH is shown with the lights moving (1.10 %)
 * and not shown at the 1 % rule with the objects moving (0.83 %); U_TQN's over U_TQ is shown under neither (0.40 % and -0.08 %). Every key of UTH_BY_ADAPTER has a net here.
 */
export const UT_NET_BY_ADAPTER = Object.freeze({ "win32/nvidia/pascal": UTN_NET, "Windows/nvidia/pascal": UTN_NET, "win32/intel/gen-9": UTQN_NET, "Windows/intel/gen-9": UTQN_NET });
/** This GPU class's net, from UT_NET_BY_ADAPTER; null for a class with none. */
export const utNetFor = (key, table = UT_NET_BY_ADAPTER) => (key && Object.hasOwn(table, key) ? table[key] : null);
/**
 * Which GPU classes' chains relight their history (round 103), beside the class's own net: the 1080 class, where section 230 found it about 2.5 ms of a 38 ms
 * frame (Keith said yes on 2027-01-01). Not the Intel class: H103 holds there too (section 229), but it is about 42 ms of 486.
 */
export const RELIT_BY_ADAPTER = Object.freeze({ "win32/nvidia/pascal": "section 230", "Windows/nvidia/pascal": "section 230" });
export const relitFor = (key, table = RELIT_BY_ADAPTER) => !!key && Object.hasOwn(table, key);
/**
 * SECTION 215's RULE (H97) over a realGpuRun report, off the denoiseUpscaleGPU gate's two section 215 lines (one run): the chain with its history and
 * U_TN (the coalesced pack, the chain's default) against the chain with its history -- h75 is that half's rule -- and U_TN's parity on the device,
 * the packed input's and the image's worst relative errors against the CPU (within 1e-5 and 1e-4). `uth` is the chain with U_TH from the same run's
 * default drive where it ran (descriptive), else null. A run counts as H63's: every gate green, exit 0.
 */
export function readH97(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs");
    let withUT = null, without = null, uth = null, input = null, image = null;
    for (const l of (g && g.measured) || []) {
        const m = l.match(/^section 215: U_TN in the chain -- .*with its history and U_TN ([\d.]+) ms, with its history ([\d.]+) ms/);
        if (m && withUT === null && +m[1] > 0 && +m[2] > 0) { withUT = +m[1]; without = +m[2]; const u = l.match(/; with U_TH ([\d.]+) ms/); uth = u && +u[1] > 0 ? +u[1] : null; }
        const q = l.match(/^section 215: U_TN's parity -- the packed input ([\d.e+-]+), the image ([\d.e+-]+)$/);
        if (q && input === null) { input = +q[1]; image = +q[2]; }
    }
    const parity = input !== null && Number.isFinite(input) && Number.isFinite(image) ? input <= 1e-5 && image <= 1e-4 : null;
    return { commit: base.commit, counts: base.counts, withUT, without, ratio: withUT !== null ? withUT / without : null, uth, overUTH: withUT !== null && uth !== null ? withUT / uth : null, input, image, parity };
}
/** H97 over the runs that count (section 209 decides which): "holds" when every run's parity holds and its ratio is within H75_RATIO; "fails" otherwise; "no verdict" without a full reading. */
export function h97(runs) {
    if (!runs.length || !runs.every((r) => r.counts && r.ratio !== null && r.parity !== null)) return "no verdict";
    return runs.every((r) => r.parity === true && r.ratio <= H75_RATIO) ? "holds" : "fails";
}
/**
 * SECTION 219's RULE (H99) over a realGpuRun report, off the denoiseUpscaleGPU gate's two section 219 lines (one run): the chain with its history and
 * U_TQN against the chain with its history, and U_TQN's parity on the device, the packed quarter-size input's and the image's worst relative errors
 * against the CPU (within 1e-5 and 1e-4). h97 is its verdict rule, over the Intel's runs that count. `adds` is what U_TQN adds to its own drive's chain,
 * `addsUTQ` what U_TQ adds to its own in the same run's ?ut=q drive, `overUTQ` the first over the second (descriptive); null where U_TQ did not run.
 */
export function readH99(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs");
    let withUT = null, without = null, addsUTQ = null, ratioUTQ = null, input = null, image = null;
    for (const l of (g && g.measured) || []) {
        const m = l.match(/^section 219: U_TQN in the chain -- .*with its history and U_TQN ([\d.]+) ms, with its history ([\d.]+) ms/);
        if (m && withUT === null && +m[1] > 0 && +m[2] > 0) {
            withUT = +m[1]; without = +m[2];
            const u = l.match(/; with U_TQ ([\d.]+) ms over ([\d.]+) ms/); if (u && +u[1] > 0 && +u[2] > 0) { addsUTQ = +u[1] - +u[2]; ratioUTQ = +u[1] / +u[2]; }
        }
        const q = l.match(/^section 219: U_TQN's parity -- the packed input ([\d.e+-]+), the image ([\d.e+-]+)$/);
        if (q && input === null) { input = +q[1]; image = +q[2]; }
    }
    const parity = input !== null && Number.isFinite(input) && Number.isFinite(image) ? input <= 1e-5 && image <= 1e-4 : null, adds = withUT !== null ? withUT - without : null;
    return { commit: base.commit, counts: base.counts, withUT, without, ratio: withUT !== null ? withUT / without : null, adds, addsUTQ, ratioUTQ,
             overUTQ: adds !== null && addsUTQ !== null && addsUTQ > 0 ? adds / addsUTQ : null, input, image, parity };
}
/** Round 100 (section 222): the quarter pack's three shapes, in the order a tie is settled (section 222's fallback, tile, first). */
export const H100_SHAPES = Object.freeze(["tile", "pixel", "source"]);
/** H100's threshold for a run whose chain with its history takes `without` ms: H75_RATIO, and 1.22 under 450 ms, so a fast pair of runs leaves a slow one its 0.03. */
export function h100Limit(without) { return without < 450 ? 1.22 : H75_RATIO; }
/**
 * SECTION 222's RULE (H100) over a realGpuRun report, off the denoiseUpscaleGPU gate's section 222 lines: every quarter-size drive's four pack times and
 * its chain with its history and net under each ({ net, by, packs, withs, without }, `ref` the pack as round 90 wrote it), and each shape's parity on the
 * device with U_TQN's weights. `qn` is the ?ut=qn drive, H100's; `packSum` each shape's time summed over the three drives, null unless all three gave it.
 */
export function readH100(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs"), NAMES = { packQF: "ref", packQP: "pixel", packQS: "source", packQT: "tile" };
    const drives = [], parity = {};
    const four = (t) => { const o = {}; for (const m of t.matchAll(/(packQ[FPST]) ([\d.]+) ms/g)) if (+m[2] > 0) o[NAMES[m[1]]] = +m[2]; return Object.keys(o).length === 4 ? o : null; };
    for (const l of (g && g.measured) || []) {
        const m = l.match(/^section 222: the quarter pack, (U_TQN?) by (the default|\?ut=q|\?ut=qn) -- (.*); the half-size chain with its history and U_TQN? with (.*); with its history ([\d.]+) ms on /);
        if (m) { const packs = four(m[3]), withs = four(m[4]); if (packs && withs && +m[5] > 0 && !drives.some((d) => d.by === m[2])) drives.push({ net: m[1], by: m[2], packs, withs, without: +m[5] }); }
        const q = l.match(/^section 222: the packs' parity, U_TQN -- (.*)$/);
        if (q && !Object.keys(parity).length) for (const k of q[1].matchAll(/(packQ[PST]) input ([\d.e+-]+) image ([\d.e+-]+)/g)) parity[NAMES[k[1]]] = { input: +k[2], image: +k[3], holds: +k[2] <= 1e-5 && +k[3] <= 1e-4 };
    }
    const qn = drives.find((d) => d.by === "?ut=qn" && d.net === "U_TQN") || null;
    const packSum = drives.length === 3 ? Object.fromEntries(H100_SHAPES.map((k) => [k, drives.reduce((a, d) => a + d.packs[k], 0)])) : null;
    return { commit: base.commit, counts: base.counts, drives, qn, packSum, parity };
}
/** Section 222's choice, made on the warm-up's reading alone: the shape whose times over its three quarter-size drives sum least; tile without a full reading. */
export function chooseH100(w) { return w && w.packSum ? H100_SHAPES.reduce((a, k) => (w.packSum[k] < w.packSum[a] ? k : a)) : "tile"; }
/** H100 for `shape` over the runs that count: "holds" when in every run its parity holds and its ratio is within h100Limit of that run's chain; "no verdict" without a full reading. */
export function h100(runs, shape) {
    if (!runs.length || !H100_SHAPES.includes(shape) || !runs.every((r) => r.counts && r.qn && r.parity[shape])) return "no verdict";
    return runs.every((r) => r.parity[shape].holds && r.qn.withs[shape] / r.qn.without <= h100Limit(r.qn.without)) ? "holds" : "fails";
}
/** Section 228's limit: the chain with the relit history over the same chain without it. */
export const H103_RATIO = 1.1;
/**
 * SECTION 228's RULE (H103) over a realGpuRun report, off the denoiseUpscaleGPU gate's two section 228 lines: the class's chain with its net (`without`), relit
 * with the objects moving and with everything moving, each pass's time (`steps`), the chain with its history alone (`chain`, descriptive); and the parity
 * figures (`par`), which hold where the bounded pass is the plain one's within 1e-6, the ratios within 1e-4 off the edge pixels, those at most 2 %, each image at
 * least 99 % within 1e-4 with a mean difference of at most 1e-4, and the still sequence within 1e-6. `ratio` is the worse motion's.
 */
export function readH103(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseUpscaleGPU-selfcheck.mjs");
    let t = { net: null, without: null, objects: null, all: null, chain: null, key: null, steps: null }, par = null, parity = null;
    for (const l of (g && g.measured) || []) {
        const m = l.match(/^section 228: the relit history, (U_T\w+) -- (.*); the half-size chain with its history and U_T\w+ ([\d.]+) ms, relit with the objects moving ([\d.]+) ms, with everything moving ([\d.]+) ms; with its history ([\d.]+) ms on (.*)$/);
        if (m && t.net === null && [3, 4, 5, 6].every((i) => +m[i] > 0)) t = { net: m[1], without: +m[3], objects: +m[4], all: +m[5], chain: +m[6], key: m[7], steps: Object.fromEntries([...m[2].matchAll(/(\w+) ([\d.]+) ms \(/g)].map((x) => [x[1], +x[2]])) };
        // section 229: realGpuRun kept 400 characters of a line, and at 1920 x 1080 on the Intel that ends before the two relit chains. Each is the class's chain with the
        // tiled accumulations out and the relight pass and the relit accumulations in (render/denoiseUpscaleGPU-selfcheck.mjs holds the page to it), and all of those were kept.
        const cut = !m && t.net === null && l.length === 400 && l.match(/^section 228: the relit history, (U_T\w+) -- (.*); the half-size chain with its history and U_T\w+ ([\d.]+) ms, relit/);
        if (cut) {
            const s = Object.fromEntries([...cut[2].matchAll(/(\w+) ([\d.]+) ms \(/g)].map((x) => [x[1], +x[2]])), sum = (T) => +cut[3] - s.accumT - s.accumU + s["relit" + T] + s["accumR" + T] + s["accumRU" + T];
            if (+cut[3] > 0 && sum("O") > 0 && sum("A") > 0) t = { net: cut[1], without: +cut[3], objects: sum("O"), all: sum("A"), chain: null, key: null, steps: s, summed: true };
        }
        const q = l.match(/^section 228: the relit history's parity -- objects: (.*); all: (.*); still ([\d.e+-]+)$/);
        if (q && par === null) {
            const one = (s) => { const v = s.match(/^bounded ([\d.e+-]+) edge ([\d.]+) ratio ([\d.e+-]+) light ([\d.]+) ([\d.e+-]+) U_TN ([\d.]+) ([\d.e+-]+) U_TQN ([\d.]+) ([\d.e+-]+)$/); return v && { bound: +v[1], edge: +v[2], ratio: +v[3], light: { share: +v[4], mean: +v[5] }, nets: { U_TN: { share: +v[6], mean: +v[7] }, U_TQN: { share: +v[8], mean: +v[9] } } }; };
            const o = one(q[1]), a = one(q[2]);
            if (o && a) { par = { objects: o, all: a, still: +q[3] }; const im = (x) => x.share >= 0.99 && x.mean <= 1e-4;
                parity = par.still <= 1e-6 && [o, a].every((x) => x.bound <= 1e-6 && x.edge <= 0.02 && x.ratio <= 1e-4 && im(x.light) && im(x.nets.U_TN) && im(x.nets.U_TQN)); }
        }
    }
    return { commit: base.commit, counts: base.counts, ...t, ratios: t.without ? { objects: t.objects / t.without, all: t.all / t.without } : null, ratio: t.without ? Math.max(t.objects, t.all) / t.without : null, par, parity };
}
/** H103 for one GPU, whose class's net is `net`, over its runs that count: "holds" when in every run the parity holds and the worse motion's ratio is within H103_RATIO; "no verdict" without a full reading or on another net. */
export function h103(runs, net) {
    if (!runs.length || !runs.every((r) => r.counts && r.net === net && r.ratio !== null && r.parity !== null)) return "no verdict";
    return runs.every((r) => r.parity === true && r.ratio <= H103_RATIO) ? "holds" : "fails";
}
/** SECTION 169's RULE (H74): round 74's line, U_TH with the coalesced down pass, against the same T. */
export function readH74(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseLearnedUpscaleGPU-selfcheck.mjs");
    let U = null, clock = null;
    for (const l of (g && g.measured) || []) { const m = l.match(/^section 169: U_TH at 1920 x 1080 ([\d.]+) ms \((device|wall)\)/); if (m && +m[1] > 0) { U = +m[1]; clock = m[2]; break; } }
    return { commit: base.commit, counts: base.counts, T: base.T, U, clock, ratio: U !== null && base.T !== null ? U / base.T : null };
}
/** SECTION 195's RULE (H88): round 88's line, U_TQ, against the same T; h71 is its verdict rule. */
export function readH88(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseLearnedUpscaleGPU-selfcheck.mjs");
    let U = null, clock = null;
    for (const l of (g && g.measured) || []) { const m = l.match(/^section 195: U_TQ at 1920 x 1080 ([\d.]+) ms \((device|wall)\)/); if (m && +m[1] > 0) { U = +m[1]; clock = m[2]; break; } }
    return { commit: base.commit, counts: base.counts, T: base.T, U, clock, ratio: U !== null && base.T !== null ? U / base.T : null };
}
/** SECTION 190's RULE (H85): round 85's line, U_TH8 (8 wide) with the coalesced down pass, against the same T; h71 is its verdict rule. */
export function readH85(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseLearnedUpscaleGPU-selfcheck.mjs");
    let U = null, clock = null;
    for (const l of (g && g.measured) || []) { const m = l.match(/^section 190: U_TH8 at 1920 x 1080 ([\d.]+) ms \((device|wall)\)/); if (m && +m[1] > 0) { U = +m[1]; clock = m[2]; break; } }
    return { commit: base.commit, counts: base.counts, T: base.T, U, clock, ratio: U !== null && base.T !== null ? U / base.T : null };
}
/** SECTION 167's RULE (H73), readH71's for U_TH: its gate line, against the same T. h71 is the verdict rule for both. */
export function readH73(rep) {
    const base = readH63(rep), g = (rep.gates || []).find((x) => x.gate === "render/denoiseLearnedUpscaleGPU-selfcheck.mjs");
    let U = null, clock = null;
    for (const l of (g && g.measured) || []) { const m = l.match(/^section 167: U_TH at 1920 x 1080 ([\d.]+) ms \((device|wall)\)/); if (m && +m[1] > 0) { U = +m[1]; clock = m[2]; break; } }
    return { commit: base.commit, counts: base.counts, T: base.T, U, clock, ratio: U !== null && base.T !== null ? U / base.T : null };
}
/** The sizes the gate times U_T at: 1920 x 1080 on hardware (section 163's, the line readH71 reads), 240 x 136 on a software adapter. */
export const UT_TIMING = Object.freeze({ hw: Object.freeze([1920, 1080]), soft: Object.freeze([240, 136]) });
/** H71 over one GPU's runs: "holds" when every run counts and U / T <= 0.25 in each; "fails" when all count and one is over; else "no verdict". */
export function h71(runs) {
    if (!runs.length || !runs.every((r) => r.counts && r.ratio !== null)) return "no verdict";
    return runs.every((r) => r.ratio <= H71_RATIO) ? "holds" : "fails";
}
