// WebGLEngine/physics/learned/nedoResidentTets.mjs -- H188
// ---------------------------------------------------------------------------------------------------------------
// The kernels the resident step (physics/learned/nedoResident.mjs) adds for a soft body of tetrahedra, on the same buffers, in their own
// pipeline layout: the gradient of nedoSoftBody.mjs's stable Neo-Hookean energy, added to what k_grad wrote (inertia, gravity, the floor).
//   k_tets     one per tetrahedron: its four vertices' terms, each in its own slot. F comes from edge vectors formed as the step forms them
//              (the start's hi/lo pair plus the displacements), and the stress as mu (F - C) + lambda (J - 1) C, C the cofactors: the same
//              number as mu F + lambda (J - 1 - mu/lambda) C without the two mu-sized parts that cancel at rest.
//   k_tgather  one per vertex: adds its slots through a host-built list (no float atomics, so the same input gives the same bits)
// A step needs the gradient only, never the energy. Reads nothing from disk.
// ---------------------------------------------------------------------------------------------------------------
export const TWG = 64;
export const TETS_ENTRIES = Object.freeze(["k_tets", "k_tgather"]);
export const TETS_WGSL = /* wgsl */ `
struct SU { n: u32, F: u32, H: u32, planes: u32,
            dt: f32, g: f32, gStep: f32, r: f32, kc: f32, eps: f32, mu: f32, muS: f32,
            bulk: f32, slope: f32, radius: f32, refreshR: f32, capLog: f32, p0: f32, p1: f32, p2: f32 };
struct TU { T: u32, mu: f32, lambda: f32, pad: f32 };
@group(0) @binding(0) var<uniform> S: SU;
@group(0) @binding(1) var<storage, read> st: array<f32>;
@group(0) @binding(2) var<storage, read> geo: array<f32>;
@group(0) @binding(3) var<storage, read> tt: array<u32>;             // 4 ids a tetrahedron | rows (n + 1) | slots (4 T, slot = 4 t + c)
@group(0) @binding(4) var<storage, read> tf: array<f32>;             // the rest inverse, 9 a tetrahedron by row | volumes
@group(0) @binding(5) var<storage, read_write> tg: array<f32>;
@group(0) @binding(6) var<storage, read_write> inp: array<f32>;
@group(0) @binding(7) var<uniform> TT: TU;
fn at3(o: u32, v: u32) -> vec3<f32> { return vec3<f32>(geo[o + 3u * v], geo[o + 3u * v + 1u], geo[o + 3u * v + 2u]); }
fn d3(v: u32) -> vec3<f32> { return vec3<f32>(st[3u * v], st[3u * v + 1u], st[3u * v + 2u]); }
fn rel(i: u32, j: u32) -> vec3<f32> { return (at3(0u, j) - at3(0u, i)) + ((at3(3u * S.n, j) - at3(3u * S.n, i)) + (d3(j) - d3(i))); }
fn put(o: u32, w: vec3<f32>) { tg[o] = w.x; tg[o + 1u] = w.y; tg[o + 2u] = w.z; }
@compute @workgroup_size(${TWG})
fn k_tets(@builtin(global_invocation_id) gid: vec3<u32>) {
    let t = gid.x; if (t >= TT.T) { return; }
    let i = tt[4u * t]; let e0 = rel(i, tt[4u * t + 1u]); let e1 = rel(i, tt[4u * t + 2u]); let e2 = rel(i, tt[4u * t + 3u]);
    let o = 9u * t; let V = tf[9u * TT.T + t];
    let r0 = vec3<f32>(tf[o], tf[o + 1u], tf[o + 2u]); let r1 = vec3<f32>(tf[o + 3u], tf[o + 4u], tf[o + 5u]); let r2 = vec3<f32>(tf[o + 6u], tf[o + 7u], tf[o + 8u]);
    let F0 = e0 * r0.x + e1 * r1.x + e2 * r2.x; let F1 = e0 * r0.y + e1 * r1.y + e2 * r2.y; let F2 = e0 * r0.z + e1 * r1.z + e2 * r2.z;
    let C0 = cross(F1, F2); let C1 = cross(F2, F0); let C2 = cross(F0, F1);
    let p = TT.lambda * (dot(F0, C0) - 1.0);
    let P0 = V * (TT.mu * (F0 - C0) + p * C0); let P1 = V * (TT.mu * (F1 - C1) + p * C1); let P2 = V * (TT.mu * (F2 - C2) + p * C2);
    let g1 = P0 * r0.x + P1 * r0.y + P2 * r0.z; let g2 = P0 * r1.x + P1 * r1.y + P2 * r1.z; let g3 = P0 * r2.x + P1 * r2.y + P2 * r2.z;
    put(12u * t, -(g1 + g2 + g3)); put(12u * t + 3u, g1); put(12u * t + 6u, g2); put(12u * t + 9u, g3);
}
@compute @workgroup_size(${TWG})
fn k_tgather(@builtin(global_invocation_id) gid: vec3<u32>) {
    let v = gid.x; if (v >= S.n) { return; }
    let rows = 4u * TT.T; var g = vec3<f32>(0.0);
    for (var e = tt[rows + v]; e < tt[rows + v + 1u]; e++) { let s = 3u * tt[rows + S.n + 1u + e]; g += vec3<f32>(tg[s], tg[s + 1u], tg[s + 2u]); }
    inp[3u * v] += g.x; inp[3u * v + 1u] += g.y; inp[3u * v + 2u] += g.z;
}
`;
/** A soft model's (nedoSoftBody.softModel's) buffers: { T, topo: Uint32Array, rest: Float32Array, uniforms: ArrayBuffer } */
export function packTets(model) {
    const T = model.volume.length, n = model.n, row = new Uint32Array(n + 1), topo = new Uint32Array(4 * T + n + 1 + 4 * T), rest = new Float32Array(10 * T);
    for (const v of model.tets) row[v + 1]++;
    for (let v = 0; v < n; v++) row[v + 1] += row[v];
    topo.set(model.tets, 0); topo.set(row, 4 * T);
    const next = row.slice(0, n); model.tets.forEach((v, e) => { topo[4 * T + n + 1 + next[v]++] = e; });
    rest.set(model.inv, 0); rest.set(model.volume, 9 * T);
    const uniforms = new ArrayBuffer(16); new Uint32Array(uniforms)[0] = T; new Float32Array(uniforms).set([model.mu, model.lambda], 1);
    return { T, topo, rest, uniforms };
}
