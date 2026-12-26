// WebGLEngine/physics/learned/nedoRigidWgsl.mjs -- H194
// ---------------------------------------------------------------------------------------------------------------
// NEDO RIGID'S FORWARD PASS ON THE CARD. The same network as the cloth one (H98) at the rigid weights' size: 42 inputs a body, 192 channels,
// six outputs a body and two step scales a group, read from the manifest rather than fixed. The pass is SEVENTEEN DISPATCHES IN ONE SUBMISSION,
// one a stage, so that every workgroup of the card has work: H98's single workgroup is one multiprocessor, which would answer a question about the
// card with a twentieth of it (H119 split the cloth kernel for the same reason). One submission, so an iteration is still ONE round trip.
//
// WHAT THE HOST STILL DOES. The energy, its gradient, the contacts and the pose stay in JavaScript: the kernel is handed the gradient and the
// history ALREADY TURNED into each body's own frame, and answers with a direction in that frame and the two log scales. So an iteration is a
// round trip, and nedoRigid.mjs's rigidIterate is what turns the answer back into the world and moves the pose.
//
// WHAT IS DETERMINISTIC AND WHY. Every float sum that spans bodies is done by ONE invocation, walking the bodies in order:
//   - an object's RMS (its peak is a max, but its sum of squares is not order-free),
//   - a group's pooled hidden state.
// So one card gives the same bits every time, and the order is the float64 port's own. It is NOT bit-identical to the port: float32 against
// float64, and erf differs. H194 bounds the difference.
//
// Float32 throughout. Reads nothing from disk: the manifest and its bytes are handed in.
// ---------------------------------------------------------------------------------------------------------------

export const WG = 256;
export const TENSORS = Object.freeze([
    "input_encoder.0.weight", "input_encoder.0.bias", "input_encoder.2.weight", "input_encoder.2.bias",
    "blocks.0.norm1.weight", "blocks.0.norm1.bias", "blocks.0.projection.weight", "blocks.0.projection.bias",
    "blocks.0.norm2.weight", "blocks.0.norm2.bias", "blocks.0.mlp.0.weight", "blocks.0.mlp.0.bias",
    "blocks.0.mlp.2.weight", "blocks.0.mlp.2.bias", "output_norm.weight", "output_norm.bias",
    "direction_head.0.weight", "direction_head.0.bias", "direction_head.2.weight", "direction_head.2.bias",
    "scale_head.0.weight", "scale_head.0.bias", "scale_head.2.weight", "scale_head.2.bias"]);
const ident = (name) => "O_" + name.replace(/[^A-Za-z0-9]/g, "_");
export const tensorIdent = ident;

/** The network's size, read from the manifest: { C (channels), F (inputs a body), D (outputs a body), SC (scales a group), M (the MLP's width) }. */
export function sizeOf(manifest) {
    const by = new Map(manifest.tensors.map((t) => [t.name, t]));
    for (const name of TENSORS) if (!by.has(name)) throw new Error("nedoRigidWgsl: the manifest has no tensor " + name);
    const [C, F] = by.get("input_encoder.0.weight").shape, [D] = by.get("direction_head.2.weight").shape, [SC] = by.get("scale_head.2.weight").shape, [M] = by.get("blocks.0.mlp.0.weight").shape;
    if (by.get("input_encoder.2.weight").count !== C * C) throw new Error("nedoRigidWgsl: input_encoder.2 is not " + C + " x " + C);
    if (M % C) throw new Error(`nedoRigidWgsl: the MLP is ${M} wide, not a multiple of ${C}`);
    if (D % 3) throw new Error("nedoRigidWgsl: " + D + " outputs a body, not a multiple of 3");
    if (F !== D * (1 + 2 * ((F / D - 1) / 2)) || (F / D - 1) % 2) throw new Error(`nedoRigidWgsl: ${F} inputs do not divide into ${D} and pairs of ${D}`);
    return { C, F, D, SC, M, pairs: (F / D - 1) / 2 };
}
/** The scratch layout in floats, for n bodies, O objects and G groups. The kernel computes the same offsets from n, O and G. */
export function layout(n, O, G, manifest) {
    const { C, F, D, M } = sizeOf(manifest), o = {}; let at = 0;
    const put = (k, len) => { o[k] = at; at += len; };
    put("update", D * n); put("logScale", 2 * G); put("feat", F * n); put("h", C * n); put("a", C * n);
    put("b", Math.max(M, C) * n); put("pooled", C * G); put("s1", C * G); put("rms", 2 * O);
    o.total = at; return o;
}
/** inp: the local gradient, then each history pair's local gradient and local direction (D n each), then the log scales (2G). Float32. */
export function packInput(input, n, manifest) {
    const { D, pairs } = sizeOf(manifest);
    if (input.past.length !== pairs) throw new Error(`nedoRigidWgsl: ${input.past.length} history pairs, the kernel is built for ${pairs}`);
    const out = new Float32Array(D * n * (1 + 2 * pairs) + input.logScale.length);
    out.set(input.gradient, 0);
    input.past.forEach((h, i) => { out.set(h.gradient, D * n * (1 + 2 * i)); out.set(h.direction, D * n * (2 + 2 * i)); });
    out.set(input.logScale, D * n * (1 + 2 * pairs));
    return out;
}
/** topo: fixed (n) | object (n) | group (n) | CSR row starts (n+1) | the neighbour list, in the graph's own order. */
export function packTopology(fixed, object, group, graph) {
    const n = fixed.length; let m = 0; for (const l of graph) m += l.length;
    const t = new Uint32Array(3 * n + n + 1 + m);
    for (let v = 0; v < n; v++) { t[v] = fixed[v] ? 1 : 0; t[n + v] = object[v]; t[2 * n + v] = group[v]; }
    let at = 0;
    for (let v = 0; v < n; v++) { t[3 * n + v] = at; for (const u of graph[v]) t[4 * n + 1 + at++] = u; }
    t[4 * n] = at;
    return t;
}
/** The pass's stages in order, each with what it has an element of: "n" a body, "nC" a body and channel, "nM" a body and MLP output, "nD" a body and
 *  output, "CG" a channel and group, "SG" a scale and group, "rms" an (object, half) pair, "F" a feature. Each is one dispatch; the order is the text's. */
export const STAGES = Object.freeze([["s_rms", "rms"], ["s_feat0", "F"], ["s_feat", "n"], ["s_enc0", "nC"], ["s_enc2", "nC"], ["s_norm1", "n"], ["s_mean", "nC"],
    ["s_proj", "nC"], ["s_norm2", "n"], ["s_mlp0", "nM"], ["s_mlp2", "nC"], ["s_onorm", "n"], ["s_dir0", "nC"], ["s_pool", "CG"], ["s_dir2", "nD"], ["s_sca0", "CG"], ["s_sca2", "SG"]].map(Object.freeze));
/** How many elements a stage has. */
export function elementsOf(kind, n, O, G, manifest) {
    const { C, F, D, SC, M } = sizeOf(manifest);
    return { n, nC: n * C, nM: n * M, nD: n * D, CG: C * G, SG: SC * G, rms: 2 * O, F: F * n }[kind];
}
/** The workgroups a stage needs: [x, y], y > 1 only past 65,535. */
export function gridOf(elements) { const w = Math.ceil(elements / WG); if (w <= 65535) return [Math.max(1, w), 1]; const y = Math.ceil(w / 65535); return [Math.ceil(w / y), y]; }

/** The weights as one float32 array, at the manifest's own offsets. */
export function packWeights(manifest, bytes) {
    const src = new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)), by = new Map(manifest.tensors.map((t) => [t.name, t]));
    let end = 0; for (const name of TENSORS) { const t = by.get(name); end = Math.max(end, t.offset + t.count); }
    if (src.length < end) throw new Error(`nedoRigidWgsl: the file holds ${src.length} floats, the manifest reaches ${end}`);
    return src.subarray(0, end);
}


export function nedoRigidKernel(manifest) {
    const { C, F, D, SC, M, pairs } = sizeOf(manifest), by = new Map(manifest.tensors.map((t) => [t.name, t]));
    const consts = TENSORS.map((name) => `const ${ident(name)}: u32 = ${by.get(name).offset}u;`).join("\n");
    const T = (n) => ident(n), half = D / 2;
    const COUNT = { n: "n", nC: "n * C", nM: "n * M", nD: "n * D", CG: "C * U.groups", SG: "SC * U.groups", rms: "2u * U.objects", F: "F * n" };
    const stage = (name, kind, body) => `@compute @workgroup_size(${WG})
fn ${name}(@builtin(global_invocation_id) gid: vec3<u32>, @builtin(num_workgroups) nw: vec3<u32>) {
    let n = U.n; let k = (gid.y * nw.x * WG) + gid.x;
    if (k >= ${COUNT[kind]}) { return; }
${body}
}`;
    return `// NeDO rigid's forward pass (H194), ${STAGES.length} dispatches in one submission, generated from the weights' manifest:
// ${C} channels, ${F} inputs, ${D} outputs a body, ${SC} scales a group, an MLP ${M} wide, ${pairs} history pairs.
${consts}
const WG: u32 = ${WG}u;
const C: u32 = ${C}u;
const F: u32 = ${F}u;
const D: u32 = ${D}u;
const SC: u32 = ${SC}u;
const M: u32 = ${M}u;
const PAIRS: u32 = ${pairs}u;
const HALF: u32 = ${half}u;
const TINY: f32 = 1.1754944e-38;

struct Uniforms { n: u32, objects: u32, groups: u32, p3: u32 };
@group(0) @binding(0) var<storage, read_write> scr: array<f32>;
@group(0) @binding(1) var<uniform> U: Uniforms;
@group(0) @binding(2) var<storage, read> W: array<f32>;
@group(0) @binding(3) var<storage, read> inp: array<f32>;
@group(0) @binding(4) var<storage, read> topo: array<u32>;

fn tanh_(x: f32) -> f32 { let e = exp(-2.0 * abs(x)); let t = (1.0 - e) / (1.0 + e); return select(t, -t, x < 0.0); }
fn silu(v: f32) -> f32 { return v / (1.0 + exp(-v)); }
// erf in float32: the JavaScript port's all-positive series for exp(x^2) erf(x), as H98's kernel uses it.
fn erf_(x: f32) -> f32 {
    let a = abs(x);
    if (a >= 3.9) { return select(1.0, -1.0, x < 0.0); }
    let x2 = 2.0 * a * a;
    var term = a; var sum = a;
    for (var j = 1u; j < 60u; j++) { term *= x2 / f32(2u * j + 1u); sum += term; if (term < sum * 1e-8) { break; } }
    let y = min(1.1283791670955126 * exp(-a * a) * sum, 1.0);
    return select(y, -y, x < 0.0);
}
fn gelu(v: f32) -> f32 { return 0.5 * v * (1.0 + erf_(v * 0.70710678118654752)); }
fn softClip(v: f32) -> f32 { return 10.0 * tanh_(v / 10.0); }
// log1p in float32, accurate near zero: the cancellation in 1 + x taken out.
fn log1p_(x: f32) -> f32 { let u = 1.0 + x; if (u == 1.0) { return x; } return log(u) * x / (u - 1.0); }

fn L_update() -> u32 { return 0u; }
fn L_logScale() -> u32 { return D * U.n; }
fn L_feat() -> u32 { return L_logScale() + 2u * U.groups; }
fn L_h() -> u32 { return L_feat() + F * U.n; }
fn L_a() -> u32 { return L_h() + C * U.n; }
fn L_b() -> u32 { return L_a() + C * U.n; }
fn L_pooled() -> u32 { return L_b() + max(M, C) * U.n; }
fn L_s1() -> u32 { return L_pooled() + C * U.groups; }
fn L_rms() -> u32 { return L_s1() + C * U.groups; }
fn I_logScale() -> u32 { return D * U.n * (1u + 2u * PAIRS); }
fn T_fixed() -> u32 { return 0u; }
fn T_object() -> u32 { return U.n; }
fn T_group() -> u32 { return 2u * U.n; }
fn T_row() -> u32 { return 3u * U.n; }
fn T_col() -> u32 { return 4u * U.n + 1u; }

fn fixedAt(v: u32) -> bool { return topo[T_fixed() + v] != 0u; }
// One output of a linear layer: b[o] + sum_i x[xo + i] W[wo + o*I + i].
fn dot_(x: u32, I: u32, w: u32, o: u32, b: u32) -> f32 {
    var s = 0.0; let wo = w + o * I; for (var i = 0u; i < I; i++) { s += scr[x + i] * W[wo + i]; } return s + W[b + o];
}
// LayerNorm of C floats at src (body v) into dst, eps 1e-5.
fn layerNorm(src: u32, dst: u32, v: u32, w: u32, b: u32) {
    var mean = 0.0; for (var c = 0u; c < C; c++) { mean += scr[src + v * C + c]; } mean /= f32(C);
    var va = 0.0; for (var c = 0u; c < C; c++) { let d = scr[src + v * C + c] - mean; va += d * d; } va /= f32(C);
    let s = 1.0 / sqrt(va + 1e-5);
    for (var c = 0u; c < C; c++) { scr[dst + v * C + c] = (scr[src + v * C + c] - mean) * s * W[w + c] + W[b + c]; }
}

// 1. An object's RMS, one half at a time: the peak over its free bodies, then their sum of (g/peak)^2. One invocation an (object, half) pair,
//    walking the bodies in order, so the sum is in the float64 port's own order.
${stage("s_rms", "rms", `    let o = k / 2u; let p = k % 2u;
    var peak = 0.0; var free = 0.0;
    for (var b = 0u; b < n; b++) {
        if (topo[T_object() + b] != o || fixedAt(b)) { continue; }
        free += 1.0;
        for (var c = 0u; c < HALF; c++) { peak = max(peak, abs(inp[D * b + p * HALF + c])); }
    }
    let div = select(1.0, peak, peak > 0.0);
    var sq = 0.0;
    for (var b = 0u; b < n; b++) {
        if (topo[T_object() + b] != o || fixedAt(b)) { continue; }
        for (var c = 0u; c < HALF; c++) { let s = inp[D * b + p * HALF + c] / div; sq += s * s; }
    }
    scr[L_rms() + k] = max(peak * sqrt(max(sq / max(free * f32(HALF), 1.0), TINY)), TINY);`)}

// 2. The features: this iteration's gradient, then each (gradient, direction) pair, newest first. A fixed body's stay at zero.
${stage("s_feat0", "F", "    scr[L_feat() + k] = 0.0;")}
${stage("s_feat", "n", `    let v = k;
    if (fixedAt(v)) { return; }
    for (var c = 0u; c < D; c++) {
        let s = scr[L_rms() + 2u * topo[T_object() + v] + select(0u, 1u, c >= HALF)];
        scr[L_feat() + F * v + c] = softClip(inp[D * v + c] / s);
        for (var i = 0u; i < PAIRS; i++) {
            scr[L_feat() + F * v + D + 2u * D * i + c] = softClip(inp[D * n * (1u + 2u * i) + D * v + c] / s);
            scr[L_feat() + F * v + 2u * D + 2u * D * i + c] = softClip(inp[D * n * (2u + 2u * i) + D * v + c]);
        }
    }`)}

// 3. The encoder: F -> C SiLU into b, C -> C into h.
${stage("s_enc0", "nC", `    let v = k / C; let o = k % C;
    scr[L_b() + k] = silu(dot_(L_feat() + F * v, F, ${T("input_encoder.0.weight")}, o, ${T("input_encoder.0.bias")}));`)}
${stage("s_enc2", "nC", `    let v = k / C; let o = k % C;
    scr[L_h() + k] = dot_(L_b() + C * v, C, ${T("input_encoder.2.weight")}, o, ${T("input_encoder.2.bias")});`)}

// 4. The graph block: norm1 into a, the neighbour mean into b, h += projection(b).
${stage("s_norm1", "n", `    layerNorm(L_h(), L_a(), k, ${T("blocks.0.norm1.weight")}, ${T("blocks.0.norm1.bias")});`)}
${stage("s_mean", "nC", `    let v = k / C; let c = k % C;
    let r0 = topo[T_row() + v]; let r1 = topo[T_row() + v + 1u]; let len = f32(r1 - r0);
    var s = 0.0; for (var j = r0; j < r1; j++) { s += scr[L_a() + topo[T_col() + j] * C + c] / len; }   // each term divided, as rigidNetwork does
    scr[L_b() + k] = s;`)}
${stage("s_proj", "nC", `    let v = k / C; let o = k % C;
    scr[L_h() + k] += dot_(L_b() + C * v, C, ${T("blocks.0.projection.weight")}, o, ${T("blocks.0.projection.bias")});`)}

// norm2 into a; the MLP C -> M GELU into b; h += M -> C.
${stage("s_norm2", "n", `    layerNorm(L_h(), L_a(), k, ${T("blocks.0.norm2.weight")}, ${T("blocks.0.norm2.bias")});`)}
${stage("s_mlp0", "nM", `    let v = k / M; let o = k % M;
    scr[L_b() + k] = gelu(dot_(L_a() + C * v, C, ${T("blocks.0.mlp.0.weight")}, o, ${T("blocks.0.mlp.0.bias")}));`)}
${stage("s_mlp2", "nC", `    let v = k / C; let o = k % C;
    scr[L_h() + k] += dot_(L_b() + M * v, M, ${T("blocks.0.mlp.2.weight")}, o, ${T("blocks.0.mlp.2.bias")});`)}

// 5. The output norm into a; the direction head: C -> C SiLU into b, C -> D tanh into the update slot.
${stage("s_onorm", "n", `    layerNorm(L_h(), L_a(), k, ${T("output_norm.weight")}, ${T("output_norm.bias")});`)}
${stage("s_dir0", "nC", `    let v = k / C; let o = k % C;
    scr[L_b() + k] = silu(dot_(L_a() + C * v, C, ${T("direction_head.0.weight")}, o, ${T("direction_head.0.bias")}));`)}

// 6. Each group's pooled hidden state, over every body of that group, fixed or not -- reads a, which s_dir0 does not write.
${stage("s_pool", "CG", `    let g = k / C; let c = k % C;
    var size = 0.0;
    for (var v = 0u; v < n; v++) { if (topo[T_group() + v] == g) { size += 1.0; } }
    var s = 0.0;
    for (var v = 0u; v < n; v++) { if (topo[T_group() + v] == g) { s += scr[L_a() + v * C + c] / size; } }   // each term divided, as rigidNetwork does
    scr[L_pooled() + k] = s;`)}
${stage("s_dir2", "nD", `    let v = k / D; let o = k % D;
    scr[L_update() + k] = tanh_(dot_(L_b() + C * v, C, ${T("direction_head.2.weight")}, o, ${T("direction_head.2.bias")}));`)}
${stage("s_sca0", "CG", `    let g = k / C; let o = k % C;
    scr[L_s1() + k] = silu(dot_(L_pooled() + C * g, C, ${T("scale_head.0.weight")}, o, ${T("scale_head.0.bias")}));`)}

// 7. The scales: logScale + sign(s) log1p(log1p(|s|)), two a group.
${stage("s_sca2", "SG", `    let g = k / SC; let o = k % SC;
    let s2 = dot_(L_s1() + C * g, C, ${T("scale_head.2.weight")}, o, ${T("scale_head.2.bias")});
    scr[L_logScale() + k] = inp[I_logScale() + k] + sign(s2) * log1p_(log1p_(abs(s2)));`)}
`;
}
