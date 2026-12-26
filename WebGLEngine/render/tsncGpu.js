// WebGLEngine/render/tsncGpu.js -- the WGSL decoder for Intel TSNC bundles (browser, WebGPU with the texture-compression-bc feature).
// The same arithmetic as decodeCpu in render/tsncDecode.js, which is its oracle. Written from Intel's file-format document; no HLSL copied.
// (Intel TSNC: github.com/intel/tsnc, MIT, Copyright (C) 2026 Intel Corporation -- the notice is in render/tsncDecode.js.)
//
// A RENDER PASS, NOT A COMPUTE PASS -- AND THE REASON IS MEASURED. Under Dawn on SwiftShader (the only WebGPU adapter the build box has), a
// bc1-rgba-unorm texture sampled from a COMPUTE shader returns zeros (textureLoad and textureSampleLevel alike, on a 4x4 texture with one red
// block), while the same texture sampled in a FRAGMENT shader returns the red. A real GPU may well not have that fault; the fragment form works on
// both, so that is the one written. It also writes the decoded images straight into rgba8unorm textures (one colour attachment per image),
// which the sphere then samples with no read-back.
//
// Layout: four latent textures (bc1-rgba-unorm, full mip chains), one f32 buffer holding every layer's weights then biases, one uniform.
// Point sampling at the output pixel centre by integer arithmetic ((2x+1)*w / (2*outW)), each latent at its own resolution and the mip
// mipFor() picks; the 8-bit rounding Intel's decoder applies; saturate; quantise.
//
// TWO FORMS OF THE NETWORK (NETS). "packed", the default, is written for one bundle's sizes; "loops" is one shader for every bundle, what RESULTS 9 to 11 of brain/TSNC_RIG_RUNSHEET.md measured, kept as the reference.
// RESULT 13 (GTX 1080, 18 bundles, 2048): packed takes 0.84 ms of GPU time at low and 10.3 at high where loops takes 47.6 and 173.8, and no value of any image differs by more than one level. ITS PRICE IS THE COMPILE: 0.2 s
// at low and 0.7 s at high the first time, against 0.15 s, so a page that loads one high bundle once, with nothing cached, is 0.4 s slower. makeDecoder keeps the pipelines it has built, so more bundles of the shape do not pay again.
"use strict";
import { mipFor } from "./tsncDecode.js";

export const TSNC_GPU_FEATURE = "texture-compression-bc";

/** The decoder's WGSL in pieces, so that a material shader (render/tsncMaterial.js) runs THIS network and not a copy of it: the bindings (group 0, 0 to 6), the functions, and the
 *  network's body, which reads u32 X and Y (a texel of the outW x outH image) and leaves the raw outputs in `a`. tsncWgsl() below is these pieces and nothing else. */
export const TSNC_WGSL_BINDINGS = /* wgsl */ `
struct Layer { width: u32, height: u32, stride: u32, wOff: u32, bOff: u32, pad0: u32, pad1: u32, pad2: u32 };
struct P {
  outW: u32, outH: u32, nLatents: u32, images: u32,
  activation: u32, pad0: u32, pad1: u32, pad2: u32,
  mip: vec4<u32>,
  dim: array<vec4<u32>, 4>,   // per latent: x, y = that mip's width, height
  layers: array<Layer, 3>,
};
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> wts: array<f32>;
@group(0) @binding(2) var lat0: texture_2d<f32>;
@group(0) @binding(3) var lat1: texture_2d<f32>;
@group(0) @binding(4) var lat2: texture_2d<f32>;
@group(0) @binding(5) var lat3: texture_2d<f32>;
@group(0) @binding(6) var pt: sampler;
`;
export const TSNC_WGSL_FUNCTIONS = /* wgsl */ `fn act(x: f32) -> f32 {
  if (p.activation == 0u) { return max(x, 0.0); }
  if (p.activation == 1u) { return x / (1.0 + exp(-x)); }
  return 0.5 * x * (1.0 + tanh(0.7978845608 * (x + 0.044715 * x * x * x)));
}
fn q8(v: f32) -> f32 { return floor(clamp(v, 0.0, 1.0) * 255.0 + 0.5) / 255.0; }
fn fetch(i: u32, x: u32, y: u32) -> vec3<f32> {
  let w = p.dim[i].x; let h = p.dim[i].y;
  let tx = min(w - 1u, ((2u * x + 1u) * w) / (2u * p.outW));
  let ty = min(h - 1u, ((2u * y + 1u) * h) / (2u * p.outH));
  let uv = vec2<f32>((f32(tx) + 0.5) / f32(w), (f32(ty) + 0.5) / f32(h)); let m = f32(p.mip[i]);
  var v: vec4<f32>;
  if (i == 0u) { v = textureSampleLevel(lat0, pt, uv, m); } else if (i == 1u) { v = textureSampleLevel(lat1, pt, uv, m); }
  else if (i == 2u) { v = textureSampleLevel(lat2, pt, uv, m); } else { v = textureSampleLevel(lat3, pt, uv, m); }
  return vec3<f32>(floor(v.r * 255.0 + 0.5), floor(v.g * 255.0 + 0.5), floor(v.b * 255.0 + 0.5)) / 255.0;
}
`;
export const TSNC_WGSL_NETWORK = /* wgsl */ `  var a: array<f32, 64>; var b: array<f32, 64>;
  for (var i = 0u; i < p.nLatents; i = i + 1u) { let c = fetch(i, X, Y); a[i * 3u] = c.x; a[i * 3u + 1u] = c.y; a[i * 3u + 2u] = c.z; }
  for (var li = 0u; li < 3u; li = li + 1u) {
    let L = p.layers[li];
    for (var r = 0u; r < L.width; r = r + 1u) { b[r] = wts[L.bOff + r]; }
    for (var c = 0u; c < L.height; c = c + 1u) {
      let v = a[c]; let base = L.wOff + c * L.stride;
      for (var r = 0u; r < L.width; r = r + 1u) { b[r] = b[r] + wts[base + r] * v; }
    }
    for (var r = 0u; r < L.width; r = r + 1u) { if (li < 2u) { a[r] = act(b[r]); } else { a[r] = b[r]; } }
  }
`;

export function tsncWgsl(images) {
    const outs = Array.from({ length: images }, (_, i) => `  @location(${i}) o${i}: vec4<f32>,`).join("\n");
    const writes = Array.from({ length: images }, (_, i) => `  r.o${i} = vec4<f32>(q8(a[${i * 3}]), q8(a[${i * 3 + 1}]), q8(a[${i * 3 + 2}]), 1.0);`).join("\n");
    return TSNC_WGSL_BINDINGS + /* wgsl */ `struct Out {
${outs}
};
` + TSNC_WGSL_FUNCTIONS + /* wgsl */ `@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  var q = array<vec2<f32>, 3>(vec2<f32>(-1.0, -1.0), vec2<f32>(3.0, -1.0), vec2<f32>(-1.0, 3.0)); return vec4<f32>(q[i], 0.0, 1.0);
}
@fragment fn fs(@builtin(position) pos: vec4<f32>) -> Out {
  let X = u32(pos.x); let Y = u32(pos.y);
` + TSNC_WGSL_NETWORK + /* wgsl */ `  var r: Out;
${writes}
  return r;
}
`;
}

/**
 * The network's weights as 4x4 blocks: { data: Float32Array (every matrix column-major, then every bias as vec4), layers: [{ R, C, mat, bias }] (in matrices and in vec4s from the start of the biases), nMats, nBias }.
 * Matrix (r, c) of a layer sits at mat + r * C + c and holds rows r*4.. and inputs c*4..; sizes that are not a multiple of four are padded with zeros.
 */
export function packLayers(b) {
    let nMats = 0, nBias = 0;
    const layers = b.layers.map((L) => { const R = Math.ceil(L.width / 4), C = Math.ceil(L.height / 4), o = { R, C, mat: nMats, bias: nBias }; nMats += R * C; nBias += R; return o; });
    const data = new Float32Array(nMats * 16 + nBias * 4);
    b.layers.forEach((L, i) => {
        const { C, mat, bias } = layers[i];
        for (let c = 0; c < L.height; c++) for (let r = 0; r < L.width; r++) data[(mat + (r >> 2) * C + (c >> 2)) * 16 + (c & 3) * 4 + (r & 3)] = L.weights[c * L.rowStride + r];
        for (let r = 0; r < L.width; r++) data[nMats * 16 + (bias + (r >> 2)) * 4 + (r & 3)] = L.bias[r];
    });
    return { data, layers, nMats, nBias };
}

const ACT4 = ["max(x, vec4<f32>(0.0))", "x / (1.0 + exp(-x))", "0.5 * x * (1.0 + tanh(0.7978845608 * (x + 0.044715 * x * x * x)))"];

/**
 * WGSL for the network of bundle b with everything that is known before the shader is built written into it: { head, body, image }. `head` declares the bindings in `group` (0 the weights, 1.. the latents) and two helpers;
 * `body` reads u32 X and Y (a texel of the outW x outH image) and leaves the raw outputs in vec4s; image(k) is the expression for image k's rgb, saturated and rounded to 8 bits.
 * Two bundles with the same layer sizes, latent sizes and activation give the same text for the same output size.
 */
export function packedNetwork(b, outW, outH, group) {
    const k = packLayers(b), nIn = b.latents.length * 3, scal = [], lines = [];
    b.latents.forEach((L, i) => {
        const m = mipFor(L.width, L.nMips, outW), w = L.mips[m].w, h = L.mips[m].h;
        lines.push(`  let c${i} = floor(textureLoad(tl${i}, vec2<u32>(min(${w - 1}u, ((2u * X + 1u) * ${w}u) / ${2 * outW}u), min(${h - 1}u, ((2u * Y + 1u) * ${h}u) / ${2 * outH}u)), ${m}).rgb * 255.0 + 0.5) / 255.0;`);
        scal.push(`c${i}.x`, `c${i}.y`, `c${i}.z`);
    });
    while (scal.length % 4) scal.push("0.0");
    for (let i = 0; i < Math.ceil(nIn / 4); i++) lines.push(`  let v0_${i} = vec4<f32>(${scal.slice(i * 4, i * 4 + 4).join(", ")});`);
    k.layers.forEach((L, li) => {
        for (let r = 0; r < L.R; r++) {
            const sum = `w.bias[${L.bias + r}]` + Array.from({ length: L.C }, (_, c) => ` + w.mat[${L.mat + r * L.C + c}] * v${li}_${c}`).join("");
            lines.push(`  let v${li + 1}_${r} = ${li < k.layers.length - 1 ? `act4(${sum})` : sum};`);
        }
    });
    const o = (i) => `v${k.layers.length}_${i >> 2}.${"xyzw"[i & 3]}`;
    return { body: lines.join("\n") + "\n", image: (i) => `q83(vec3<f32>(${o(i * 3)}, ${o(i * 3 + 1)}, ${o(i * 3 + 2)}))`, head: `struct PackedNet { mat: array<mat4x4<f32>, ${k.nMats}>, bias: array<vec4<f32>, ${k.nBias}> };
@group(${group}) @binding(0) var<uniform> w: PackedNet;
${b.latents.map((_, i) => `@group(${group}) @binding(${i + 1}) var tl${i}: texture_2d<f32>;`).join("\n")}
fn act4(x: vec4<f32>) -> vec4<f32> { return ${ACT4[b.activation]}; }
fn q83(v: vec3<f32>) -> vec3<f32> { return floor(clamp(v, vec3<f32>(0.0), vec3<f32>(1.0)) * 255.0 + 0.5) / 255.0; }
` };
}

/** The two decoders: "loops" is tsncWgsl (one text for every bundle, sizes read from a uniform); "packed" writes the bundle's sizes into the text and works in 4x4 matrices. */
export const NETS = Object.freeze(["loops", "packed"]);
/** The decode pass's shader for bundle b in one of NETS. */
export function decoderWgsl(b, outW, outH, net) {
    if (!NETS.includes(net)) throw new Error(`tsncGpu: no net ${JSON.stringify(net)} (${NETS.join(", ")})`);
    if (net === "loops") return tsncWgsl(b.images);
    const k = packedNetwork(b, outW, outH, 0), each = (f) => Array.from({ length: b.images }, (_, i) => f(i)).join("\n");
    return `${k.head}struct Out {
${each((i) => `  @location(${i}) o${i}: vec4<f32>,`)}
};
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  var q = array<vec2<f32>, 3>(vec2<f32>(-1.0, -1.0), vec2<f32>(3.0, -1.0), vec2<f32>(-1.0, 3.0)); return vec4<f32>(q[i], 0.0, 1.0);
}
@fragment fn fs(@builtin(position) pos: vec4<f32>) -> Out {
  let X = u32(pos.x); let Y = u32(pos.y);
${k.body}  var r: Out;
${each((i) => `  r.o${i} = vec4<f32>(${k.image(i)}, 1.0);`)}
  return r;
}
`;
}

/** The uniform contents for a bundle and an output size, as a Uint32Array (std layout: dim is vec4 per latent). */
export function paramWords(b, outW, outH = outW) {
    const u = new Uint32Array(8 + 4 + 16 + 24); u.set([outW, outH, b.latents.length, b.images, b.activation, 0, 0, 0], 0);
    let wOff = 0;
    b.latents.forEach((L, i) => { const m = mipFor(L.width, L.nMips, outW); u[8 + i] = m; u[12 + i * 4] = L.mips[m].w; u[13 + i * 4] = L.mips[m].h; });
    b.layers.forEach((L, i) => { const o = 28 + i * 8; u.set([L.width, L.height, L.rowStride, wOff, wOff + L.weights.length, 0, 0, 0], o); wOff += L.weights.length + L.bias.length; });
    return u;
}
export function weightFloats(b) { const parts = []; for (const L of b.layers) parts.push(L.weights, L.bias); const n = parts.reduce((a, x) => a + x.length, 0), f = new Float32Array(n); let o = 0; for (const x of parts) { f.set(x, o); o += x.length; } return f; }

/** Upload a bundle's latents and weights. Returns { tex, dummy, wbuf, destroy }. Needs a device made with the texture-compression-bc feature. */
export function uploadBundle(device, b) {
    const tex = b.latents.map((L) => {
        const t = device.createTexture({ size: [L.width, L.height], mipLevelCount: L.nMips, format: "bc1-rgba-unorm", usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST });
        L.mips.forEach((m, i) => device.queue.writeTexture({ texture: t, mipLevel: i }, L.data.subarray(m.offset, m.offset + m.size), { bytesPerRow: m.bx * 8, rowsPerImage: m.by }, [m.bx * 4, m.by * 4]));
        return t;
    });
    const dummy = device.createTexture({ size: [4, 4], format: "bc1-rgba-unorm", usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST });
    device.queue.writeTexture({ texture: dummy }, new Uint8Array(8), { bytesPerRow: 8, rowsPerImage: 1 }, [4, 4]);
    const w = weightFloats(b), wbuf = device.createBuffer({ size: Math.max(16, w.byteLength), usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(wbuf, 0, w);
    return { tex, dummy, wbuf, destroy() { tex.forEach((t) => t.destroy()); dummy.destroy(); wbuf.destroy(); } };
}

/** Make an rgba8unorm texture of size N with a full mip chain that can be rendered to and sampled. */
export function makeImageTexture(device, N) {
    const mips = Math.floor(Math.log2(N)) + 1;
    return { t: device.createTexture({ size: [N, N], mipLevelCount: mips, format: "rgba8unorm", usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT }), mips };
}
/** Fill mips 1.. of an rgba8unorm texture from mip 0 by repeated linear blits. */
export function genMips(device, t, mips) {
    const mod = device.createShaderModule({ code: `struct O { @builtin(position) p: vec4<f32>, @location(0) uv: vec2<f32> };
    @vertex fn vs(@builtin(vertex_index) i: u32) -> O { var q = array<vec2<f32>,3>(vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0)); var o: O; o.p = vec4<f32>(q[i], 0.0, 1.0); o.uv = vec2<f32>((q[i].x + 1.0) * 0.5, 1.0 - (q[i].y + 1.0) * 0.5); return o; }
    @group(0) @binding(0) var s: sampler; @group(0) @binding(1) var t: texture_2d<f32>;
    @fragment fn fs(i: O) -> @location(0) vec4<f32> { return textureSample(t, s, i.uv); }` });
    const pipe = device.createRenderPipeline({ layout: "auto", vertex: { module: mod, entryPoint: "vs" }, fragment: { module: mod, entryPoint: "fs", targets: [{ format: "rgba8unorm" }] } });
    const smp = device.createSampler({ minFilter: "linear", magFilter: "linear" }), enc = device.createCommandEncoder();
    for (let m = 1; m < mips; m++) {
        const bg = device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: smp }, { binding: 1, resource: t.createView({ baseMipLevel: m - 1, mipLevelCount: 1 }) }] });
        const pass = enc.beginRenderPass({ colorAttachments: [{ view: t.createView({ baseMipLevel: m, mipLevelCount: 1 }), loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 1] }] });
        pass.setPipeline(pipe); pass.setBindGroup(0, bg); pass.draw(3); pass.end();
    }
    device.queue.submit([enc.finish()]);
}

/** The pipelines already built, per device, by their text. Bundles of one shape share a text, and building one can take longer than decoding with it. */
const built = new WeakMap();
function pipelineFor(device, code, images) {
    if (!built.has(device)) built.set(device, new Map());
    const kept = built.get(device);
    if (!kept.has(code)) {
        const module = device.createShaderModule({ code }), made = device.createRenderPipelineAsync({ layout: "auto", vertex: { module, entryPoint: "vs" },
            fragment: { module, entryPoint: "fs", targets: Array.from({ length: images }, () => ({ format: "rgba8unorm" })) } });
        kept.set(code, made); made.catch(() => kept.delete(code));
    }
    return kept.get(code);
}

/**
 * The decode pass for bundle b at outW x outH, ready to draw: { net, compileMs, draw(pass, times), destroy }. compileMs runs from the shader's text to the finished pipeline, and is next to nothing when this device has built that text before. draw covers every pixel of the pass's
 * b.images rgba8unorm targets `times` times. `code` compiles another text in place of the net's own; it must keep its bindings (the study tsnc-packed-decode uses it to defeat the compiler's caches).
 */
export async function makeDecoder(device, b, up, outW, outH = outW, { net = "packed", code = decoderWgsl(b, outW, outH, net) } = {}) {
    const t0 = performance.now(), pipeline = await pipelineFor(device, code, b.images);
    const compileMs = performance.now() - t0, words = net === "packed" ? packLayers(b).data : paramWords(b, outW, outH), lat = (i) => (up.tex[i] || up.dummy).createView();
    const ubuf = device.createBuffer({ size: words.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }); device.queue.writeBuffer(ubuf, 0, words);
    const entries = net === "packed" ? [{ binding: 0, resource: { buffer: ubuf } }, ...b.latents.map((_, i) => ({ binding: 1 + i, resource: lat(i) }))]
        : [{ binding: 0, resource: { buffer: ubuf } }, { binding: 1, resource: { buffer: up.wbuf } }, ...[0, 1, 2, 3].map((i) => ({ binding: 2 + i, resource: lat(i) })),
            { binding: 6, resource: device.createSampler({ magFilter: "nearest", minFilter: "nearest", mipmapFilter: "nearest" }) }];
    const bg = device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries });
    return { net, compileMs, draw(pass, times = 1) { pass.setPipeline(pipeline); pass.setBindGroup(0, bg); pass.draw(3, times); }, destroy() { ubuf.destroy(); } };
}

/** Decode on the GPU into one rgba8unorm texture (full mip chain) per image, with one of NETS. Returns { tex: GPUTexture[], mips, ms, compileMs } -- ms from submit to the queue draining. */
export async function decodeGpu(device, b, up, outW, outH = outW, { net = "packed" } = {}) {
    const dec = await makeDecoder(device, b, up, outW, outH, { net }), imgs = Array.from({ length: b.images }, () => makeImageTexture(device, outW)), enc = device.createCommandEncoder();
    const pass = enc.beginRenderPass({ colorAttachments: imgs.map((im) => ({ view: im.t.createView({ baseMipLevel: 0, mipLevelCount: 1 }), loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 1] })) });
    dec.draw(pass); pass.end();
    const t0 = performance.now(); device.queue.submit([enc.finish()]); await device.queue.onSubmittedWorkDone();
    const ms = performance.now() - t0; dec.destroy();
    for (const im of imgs) genMips(device, im.t, im.mips);
    return { tex: imgs.map((im) => im.t), mips: imgs[0].mips, ms, compileMs: dec.compileMs };
}

/** Read an rgba8unorm texture (mip 0, N x N) back as a Uint8Array of RGBA, tightly packed (copy rows are padded to 256 bytes, then unpacked). */
export async function readTexture(device, tex, N) {
    const bpr = Math.ceil(N * 4 / 256) * 256, rb = device.createBuffer({ size: bpr * N, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), enc = device.createCommandEncoder();
    enc.copyTextureToBuffer({ texture: tex }, { buffer: rb, bytesPerRow: bpr }, [N, N]); device.queue.submit([enc.finish()]);
    await rb.mapAsync(GPUMapMode.READ); const raw = new Uint8Array(rb.getMappedRange()), out = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) out.set(raw.subarray(y * bpr, y * bpr + N * 4), y * N * 4);
    rb.unmap(); rb.destroy(); return out;
}
