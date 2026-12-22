// WebGLEngine/render/tsncMaterial.js -- a lit material whose three maps (albedo, normal, ARM) come from an Intel TSNC bundle in one of five ways, for measuring what decoding INSIDE the material shader costs.
// (Intel TSNC: github.com/intel/tsnc, MIT, Copyright (C) 2026 Intel Corporation -- the notice is in render/tsncDecode.js. The WGSL here is ours; see render/tsncGpu.js.)
//
// The five ways (WAYS):
//   flat       no maps: the shading alone, the floor every other way stands on
//   point      the maps decoded once at load into ordinary textures; one texel of mip 0 read per map
//   trilinear  the same textures with ordinary mip filtering: what a game does
//   generic    the bundle decoded in the fragment shader with render/tsncGpu.js's own network text (loops over sizes from a uniform, weights in a storage buffer)
//   packed     the same network with its sizes written into the shader and its weights packed four by four, so every step is a mat4x4 times a vec4
// point, generic and packed pick the SAME texel for a given uv, so their pictures must agree; that is how a caller knows they did the same work.
//
// A per-pixel decode here is ONE decode at ONE texel: no filtering. Filtering it as `trilinear` does would take several decodes, or noise and a temporal filter; neither is here.
"use strict";
import { mipFor } from "./tsncDecode.js";
import { TSNC_WGSL_BINDINGS, TSNC_WGSL_FUNCTIONS, TSNC_WGSL_NETWORK, paramWords } from "./tsncGpu.js";

export const WAYS = Object.freeze(["flat", "point", "trilinear", "generic", "packed"]);
export const SAME_TEXEL_WAYS = Object.freeze(["point", "generic", "packed"]);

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

/** WGSL for the packed network of bundle b whose decoded image is N x N: bindings in `group`, and fn decodeMaps(X, Y) -> Maps. */
export function packedWgsl(b, N, group) {
    const k = packLayers(b), nIn = b.latents.length * 3, scal = [], lines = [];
    b.latents.forEach((L, i) => {
        const m = mipFor(L.width, L.nMips, N), w = L.mips[m].w, h = L.mips[m].h;
        lines.push(`  let c${i} = floor(textureLoad(tl${i}, vec2<u32>(min(${w - 1}u, ((2u * X + 1u) * ${w}u) / ${2 * N}u), min(${h - 1}u, ((2u * Y + 1u) * ${h}u) / ${2 * N}u)), ${m}).rgb * 255.0 + 0.5) / 255.0;`);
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
    const o = (i) => `v${k.layers.length}_${i >> 2}.${"xyzw"[i & 3]}`, img = (i) => `q83(vec3<f32>(${o(i * 3)}, ${o(i * 3 + 1)}, ${o(i * 3 + 2)}))`;
    return `struct PackedNet { mat: array<mat4x4<f32>, ${k.nMats}>, bias: array<vec4<f32>, ${k.nBias}> };
@group(${group}) @binding(0) var<uniform> w: PackedNet;
${b.latents.map((_, i) => `@group(${group}) @binding(${i + 1}) var tl${i}: texture_2d<f32>;`).join("\n")}
fn act4(x: vec4<f32>) -> vec4<f32> { return ${ACT4[b.activation]}; }
fn q83(v: vec3<f32>) -> vec3<f32> { return floor(clamp(v, vec3<f32>(0.0), vec3<f32>(1.0)) * 255.0 + 0.5) / 255.0; }
fn decodeMaps(X: u32, Y: u32) -> Maps {
${lines.join("\n")}
  return Maps(${img(0)}, ${img(1)}, ${img(2)});
}
`;
}

/** The whole shader for one way. Group 0 is the material's (uniform; then sampler and three textures where the way uses them); group 1 is the bundle's for the two decoding ways. */
export function materialWgsl(way, b, N) {
    if (!WAYS.includes(way)) throw new Error(`tsncMaterial: no way ${JSON.stringify(way)} (${WAYS.join(", ")})`);
    const tex = way === "point" || way === "trilinear";
    let src = "";
    if (tex) src = `${way === "trilinear" ? "@group(0) @binding(1) var smp: sampler;\n" : ""}@group(0) @binding(2) var tA: texture_2d<f32>;\n@group(0) @binding(3) var tN: texture_2d<f32>;\n@group(0) @binding(4) var tR: texture_2d<f32>;\n`;
    if (way === "generic") src = (TSNC_WGSL_BINDINGS + TSNC_WGSL_FUNCTIONS).replaceAll("@group(0)", "@group(1)") + `fn decodeMaps(X: u32, Y: u32) -> Maps {\n${TSNC_WGSL_NETWORK}  return Maps(vec3<f32>(q8(a[0]), q8(a[1]), q8(a[2])), vec3<f32>(q8(a[3]), q8(a[4]), q8(a[5])), vec3<f32>(q8(a[6]), q8(a[7]), q8(a[8])));\n}\n`;
    if (way === "packed") src = packedWgsl(b, N, 1);
    const texel = `let X = min(u32(fract(i.uv.x) * ${N}.0), ${N - 1}u); let Y = min(u32(clamp(i.uv.y, 0.0, 1.0) * ${N}.0), ${N - 1}u);`;
    const maps = { flat: "let m = Maps(vec3<f32>(0.7), vec3<f32>(0.5, 0.5, 1.0), vec3<f32>(1.0, 0.6, 0.0));",
        point: texel + " let m = Maps(textureLoad(tA, vec2<u32>(X, Y), 0).rgb, textureLoad(tN, vec2<u32>(X, Y), 0).rgb, textureLoad(tR, vec2<u32>(X, Y), 0).rgb);",
        trilinear: "let m = Maps(textureSample(tA, smp, i.uv).rgb, textureSample(tN, smp, i.uv).rgb, textureSample(tR, smp, i.uv).rgb);",
        generic: texel + " let m = decodeMaps(X, Y);", packed: texel + " let m = decodeMaps(X, Y);" }[way];
    return `struct Maps { alb: vec3<f32>, nrm: vec3<f32>, arm: vec3<f32> };
struct U { mvp: mat4x4<f32>, model: mat4x4<f32>, light: vec4<f32>, eye: vec4<f32> };
@group(0) @binding(0) var<uniform> u: U;
${src}struct V { @builtin(position) pos: vec4<f32>, @location(0) uv: vec2<f32>, @location(1) wp: vec3<f32>, @location(2) n: vec3<f32>, @location(3) t: vec3<f32> };
@vertex fn vs(@location(0) q: vec3<f32>, @location(1) uv: vec2<f32>) -> V {
  var o: V; o.pos = u.mvp * vec4<f32>(q, 1.0); o.uv = uv; o.wp = (u.model * vec4<f32>(q, 1.0)).xyz; o.n = normalize((u.model * vec4<f32>(q, 0.0)).xyz);
  o.t = (u.model * vec4<f32>(-q.z, 0.0, q.x, 0.0)).xyz; return o; }
@fragment fn fs(i: V) -> @location(0) vec4<f32> {
  ${maps}
  let alb = pow(m.alb, vec3<f32>(2.2)); let tn = m.nrm * 2.0 - 1.0; let ao = m.arm.r; let rough = clamp(m.arm.g, 0.04, 1.0); let metal = m.arm.b;
  let N0 = normalize(i.n); let T = normalize(i.t - N0 * dot(i.t, N0) + vec3<f32>(1e-6, 0.0, 0.0)); let N = normalize(T * tn.x + cross(N0, T) * tn.y + N0 * max(tn.z, 0.05));
  let V = normalize(u.eye.xyz - i.wp); let L = normalize(u.light.xyz); let H = normalize(V + L);
  let nl = max(dot(N, L), 0.0); let nv = max(dot(N, V), 1e-3); let nh = max(dot(N, H), 0.0); let vh = max(dot(V, H), 0.0);
  let r2 = rough * rough; let r4 = r2 * r2; let d = nh * nh * (r4 - 1.0) + 1.0; let D = r4 / (3.14159265 * d * d);
  let k = (rough + 1.0) * (rough + 1.0) / 8.0; let G = (nl / (nl * (1.0 - k) + k)) * (nv / (nv * (1.0 - k) + k));
  let F0 = mix(vec3<f32>(0.04), alb, metal); let F = F0 + (vec3<f32>(1.0) - F0) * pow(1.0 - vh, 5.0);
  let spec = D * G * F / max(4.0 * nl * nv, 1e-3); let diff = (1.0 - metal) * alb / 3.14159265 * (vec3<f32>(1.0) - F);
  let sky = mix(vec3<f32>(0.10, 0.09, 0.08), vec3<f32>(0.22, 0.28, 0.38), 0.5 + 0.5 * N.y);
  var c = (diff + spec) * nl * 3.2 + alb * sky * ao * (1.0 - 0.5 * metal) + F0 * sky * 0.4 * metal * ao;
  c = c / (c + vec3<f32>(1.0)); return vec4<f32>(pow(c, vec3<f32>(1.0 / 2.2)), 1.0); }
`;
}

/** A unit sphere: { vtx (x y z u v per vertex; u runs 0 to 2, so the set repeats twice round it), idx }. Its triangles run counter-clockwise seen from OUTSIDE, so culling back faces leaves the near side.
 *  (tsnc-demo.html had its own copy that ran the other way, and drew the unlit inside of the far half from 2026-12-20 until 2026-12-22; it uses this one now.) */
export function sphereMesh(seg = 96, ring = 48) {
    const vtx = [], idx = [];
    for (let y = 0; y <= ring; y++) for (let x = 0; x <= seg; x++) { const th = (y / ring) * Math.PI, ph = (x / seg) * 2 * Math.PI; vtx.push(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph), (x / seg) * 2, y / ring); }
    for (let y = 0; y < ring; y++) for (let x = 0; x < seg; x++) { const a = y * (seg + 1) + x, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    return { vtx: new Float32Array(vtx), idx: new Uint32Array(idx) };
}

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
/** The uniform (40 floats) for a camera `dist` from the sphere's centre: 0.7 rad high, the demo page's light and turn. At 1.4 the sphere fills a 16:9 frame; at 3.2 it stands in it. */
export function sceneUniform({ dist, aspect, yaw = 0.6, pitch = 0.25 }) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), f = 1 / Math.tan(0.35), n = 0.05, z = 20;
    const model = mul(new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]), new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]));
    const view = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -dist, 1]), proj = new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, z / (n - z), -1, 0, 0, z * n / (n - z), 0]);
    const u = new Float32Array(40); u.set(mul(proj, mul(view, model)), 0); u.set(model, 16); u.set([0.6, 0.55, 0.6, 0], 32); u.set([0, 0, dist, 0], 36); return u;
}

/**
 * The scene on a device: { draw(pass, way, times), setView(dist, aspect), destroy }. `up` is render/tsncGpu.js's uploadBundle, `maps` the three decoded textures (mip chains filled) of size N.
 * No depth buffer: a sphere seen from outside with its back faces culled never covers a pixel twice, so `times` instances shade every covered pixel exactly `times` times.
 */
export async function makeScene(device, b, up, maps, N, format = "rgba8unorm") {
    const mesh = sphereMesh(), buf = (data, usage) => { const x = device.createBuffer({ size: data.byteLength, usage: usage | GPUBufferUsage.COPY_DST }); device.queue.writeBuffer(x, 0, data); return x; };
    const vb = buf(mesh.vtx, GPUBufferUsage.VERTEX), ib = buf(mesh.idx, GPUBufferUsage.INDEX), ub = buf(new Float32Array(40), GPUBufferUsage.UNIFORM), pb = buf(paramWords(b, N), GPUBufferUsage.UNIFORM), kb = buf(packLayers(b).data, GPUBufferUsage.UNIFORM);
    const smp = device.createSampler({ magFilter: "linear", minFilter: "linear", mipmapFilter: "linear", addressModeU: "repeat", addressModeV: "clamp-to-edge" }), pt = device.createSampler({ magFilter: "nearest", minFilter: "nearest", mipmapFilter: "nearest" });
    const lat = (i) => (up.tex[i] || up.dummy).createView(), pipes = {};
    for (const way of WAYS) {
        const module = device.createShaderModule({ code: materialWgsl(way, b, N) });
        const pipe = await device.createRenderPipelineAsync({ layout: "auto", vertex: { module, entryPoint: "vs", buffers: [{ arrayStride: 20, attributes: [{ shaderLocation: 0, format: "float32x3", offset: 0 }, { shaderLocation: 1, format: "float32x2", offset: 12 }] }] },
            fragment: { module, entryPoint: "fs", targets: [{ format }] }, primitive: { cullMode: "back" } });
        const e0 = [{ binding: 0, resource: { buffer: ub } }];
        if (way === "trilinear") e0.push({ binding: 1, resource: smp });
        if (way === "point" || way === "trilinear") maps.forEach((t, i) => e0.push({ binding: 2 + i, resource: t.createView() }));
        const groups = [device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: e0 })];
        if (way === "generic") groups.push(device.createBindGroup({ layout: pipe.getBindGroupLayout(1), entries: [{ binding: 0, resource: { buffer: pb } }, { binding: 1, resource: { buffer: up.wbuf } }, ...[0, 1, 2, 3].map((i) => ({ binding: 2 + i, resource: lat(i) })), { binding: 6, resource: pt }] }));
        if (way === "packed") groups.push(device.createBindGroup({ layout: pipe.getBindGroupLayout(1), entries: [{ binding: 0, resource: { buffer: kb } }, ...b.latents.map((_, i) => ({ binding: 1 + i, resource: lat(i) }))] }));
        pipes[way] = { pipe, groups };
    }
    return {
        setView(dist, aspect) { device.queue.writeBuffer(ub, 0, sceneUniform({ dist, aspect })); },
        draw(pass, way, times = 1) { const p = pipes[way]; pass.setPipeline(p.pipe); p.groups.forEach((g, i) => pass.setBindGroup(i, g)); pass.setVertexBuffer(0, vb); pass.setIndexBuffer(ib, "uint32"); pass.drawIndexed(mesh.idx.length, times); },
        destroy() { for (const x of [vb, ib, ub, pb, kb]) x.destroy(); },
    };
}
