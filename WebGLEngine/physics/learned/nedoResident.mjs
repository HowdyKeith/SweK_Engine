// WebGLEngine/physics/learned/nedoResident.mjs -- H125
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S WHOLE STEP ON THE GPU, ONE READBACK PER STEP.
//
// H103's GPU path (nedoSolver.stepAsync with a WGSL network) runs the energy gradient and DAT's step projection in
// JavaScript and sends the gradient up, runs the network and reads its answer back once per ITERATION. This module
// keeps the whole step on the device: the inertial and gravity-adjusted target with pins placed, DAT's prepare rounds,
// then per iteration NeDO's "nedo" energy gradient (inertia, gravity, body contact and friction on the step's frozen
// planes, stretching, bending), H119's whole-card network (physics/learned/nedoWgslWide.mjs, its text unchanged), the
// update with pins placed, DAT's radius truncation with its snapshot refresh, and the history update -- all in one
// compute pass and one submission. The only read back is the step's displacement.
//
// THE SAME STEP AS nedoSolver's stepBody, line for line, with no self-contact (H107's pairs and H109's fractions are
// out of scope), in float32. Two choices keep float32 close to the float64 step:
//   - every position is held as d = x - X, the displacement from the step's start X (millimetres, so float32 keeps
//     ~1e-10 m of it), and X itself as a float32 pair (hi + lo). A difference of two positions is formed as
//     (Xhi_j - Xhi_i) + ((Xlo_j - Xlo_i) + (d_j - d_i)), so an edge vector keeps float32's relative precision instead of
//     inheriting the rounding of two absolute coordinates near 1 m.
//   - the per-face and per-hinge gradient terms are written to their own slots, then each vertex sums its slots
//     (a gather, no float atomics). The order of the sum differs from the float64 code's scatter; check 2 bounds what
//     that and float32 cost together.
// DAT's snapshot (state.reference) and the network's history stay on the device between steps; sync(state) reads
// them back into the state when the CPU path needs to take over.
//
// Credit for the step, the energy and the network is NeDO's (github.com/zhojyu/nedo, commit 5f9e94f, Apache-2.0 --
// see physics/learned/nedo/NOTICE). Reads nothing from disk.
// ---------------------------------------------------------------------------------------------------------------

import { WIDTH, layout, packTopology, uniformsFor } from "./nedoWgsl.mjs";
import { PHASES, nedoKernelWide, elementsOf, gridOf } from "./nedoWgslWide.mjs";
import { stretchingCoefficients, NEDO_PHYSICS } from "../xpbd/incrementalPotential.mjs";
import { NEDO_SOLVER, datRadius, maxLogScale } from "./nedoSolver.mjs";
import { CONTACT_WGSL, CONTACT_ENTRIES, CWG, packContact, contactUniforms } from "./nedoResidentContact.mjs";
import { pairConstants, withEdgeForm } from "./clothPairsWgsl.mjs";
import { nedoKernelTiled, packTiled, tiledGrid, scratchFloats, stateVec4s, TILED } from "./nedoWgslTiled.mjs";
import { TETS_WGSL, TETS_ENTRIES, TWG, packTets } from "./nedoResidentTets.mjs";
import { CHAIN_WGSL, CHAIN_ENTRIES, HWG, packChain, chainUniforms, chainWords, packStart } from "./nedoResidentChain.mjs";
import { nedoKernelFused, fusedGrid, extraFloats, FUSED } from "./nedoWgslFused.mjs";
import { timestampWrites, elapsedFrom } from "../../gfx/gpuTimer.mjs";

const TS_STRIDE = 256;   // resolveQuerySet's destination offset alignment
import { boxCount, pairsWgslBoxed, PAIRS_WGSL, PAIRS_ENTRIES, PWG, WK_HEAD, contactWgslOnDevice, packSearch, searchUniforms, searchPlan, prWords, wkWords } from "./nedoResidentPairs.mjs";

export const SWG = 64;
export const ARG_SLOTS = 32;   // distinct dispatch sizes one step can use (about 12)

// The step kernels' WGSL. Offsets into every buffer are functions of n, F and H read from the uniform.
export const STEP_WGSL = `
struct SU { n: u32, F: u32, H: u32, planes: u32,
            dt: f32, g: f32, gStep: f32, r: f32, kc: f32, eps: f32, mu: f32, muS: f32,
            bulk: f32, slope: f32, radius: f32, refreshR: f32, capLog: f32, p0: f32, p1: f32, p2: f32 };
@group(0) @binding(0) var<storage, read_write> st: array<f32>;
@group(0) @binding(1) var<uniform> S: SU;
@group(0) @binding(2) var<storage, read> geo: array<f32>;
@group(0) @binding(3) var<storage, read> tp: array<u32>;
@group(0) @binding(4) var<storage, read_write> inp: array<f32>;
@group(0) @binding(5) var<storage, read> net: array<f32>;
@group(0) @binding(6) var<storage, read_write> fl: array<atomic<u32>>;
@group(0) @binding(7) var<storage, read_write> fg: array<f32>;
// The step's dispatch sizes (x, y, z per slot, read by dispatchWorkgroupsIndirect): a halt zeroes them all, so nothing after it runs.
// Bound only to k_pfinish and k_clear (group 1), which are dispatched directly: a buffer bound writable cannot also be a dispatch's
// indirect argument in the same dispatch.
@group(1) @binding(0) var<storage, read_write> ia: array<u32>;

// st: d | dNew | refD | inertial d | target d
fn oD() -> u32 { return 0u; }
fn oDN() -> u32 { return 3u * S.n; }
fn oRF() -> u32 { return 6u * S.n; }
fn oIN() -> u32 { return 9u * S.n; }
fn oTG() -> u32 { return 12u * S.n; }
// geo, per step: X hi | X lo | v | previous v | pin offsets | plane point hi | lo | normal | displacement | per face
// F_X0, F_X1, |F_X0|^2 - 1, |F_X1|^2 - 1, F_X0.F_X1 (the deformation gradient at the step's start, float64 on the host);
// then static.
fn gXH() -> u32 { return 0u; }
fn gXL() -> u32 { return 3u * S.n; }
fn gV() -> u32 { return 6u * S.n; }
fn gPV() -> u32 { return 9u * S.n; }
fn gPD() -> u32 { return 12u * S.n; }
fn gPH() -> u32 { return 15u * S.n; }
fn gPL() -> u32 { return 18u * S.n; }
fn gNM() -> u32 { return 21u * S.n; }
fn gDS() -> u32 { return 24u * S.n; }
fn gFX() -> u32 { return 27u * S.n; }
fn gMS() -> u32 { return 27u * S.n + 9u * S.F; }
fn gDM() -> u32 { return 28u * S.n + 9u * S.F; }
fn gAR() -> u32 { return 28u * S.n + 13u * S.F; }
fn gBW() -> u32 { return 28u * S.n + 14u * S.F; }
// tp: faces | hinges | pinned | face incidence rows | slots | hinge incidence rows | slots
fn tFA() -> u32 { return 0u; }
fn tHI() -> u32 { return 3u * S.F; }
fn tPN() -> u32 { return 3u * S.F + 4u * S.H; }
fn tFR() -> u32 { return tPN() + S.n; }
fn tFC() -> u32 { return tFR() + S.n + 1u; }
fn tHR() -> u32 { return tFC() + 3u * S.F; }
fn tHC() -> u32 { return tHR() + S.n + 1u; }

fn g3(o: u32, v: u32) -> vec3<f32> { return vec3<f32>(geo[o + 3u * v], geo[o + 3u * v + 1u], geo[o + 3u * v + 2u]); }
fn s3(o: u32, v: u32) -> vec3<f32> { return vec3<f32>(st[o + 3u * v], st[o + 3u * v + 1u], st[o + 3u * v + 2u]); }
fn put3(o: u32, v: u32, w: vec3<f32>) { st[o + 3u * v] = w.x; st[o + 3u * v + 1u] = w.y; st[o + 3u * v + 2u] = w.z; }
fn fg3(o: u32, w: vec3<f32>) { fg[o] = w.x; fg[o + 1u] = w.y; fg[o + 2u] = w.z; }
fn pinnedV(v: u32) -> bool { return tp[tPN() + v] != 0u; }
// x_j - x_i from the hi/lo start and the displacements.
fn rel(i: u32, j: u32) -> vec3<f32> { return (g3(gXH(), j) - g3(gXH(), i)) + ((g3(gXL(), j) - g3(gXL(), i)) + (s3(oD(), j) - s3(oD(), i))); }

@compute @workgroup_size(1)
fn k_reset() { atomicStore(&fl[0], 0u); atomicStore(&fl[1], 0u); atomicStore(&fl[2], 0u); atomicStore(&fl[3], 0u); }
// fl: refresh asked | prepare done | phases finished | halted (self-contact: the snapshot refreshed, the host re-detects
// its pairs and resumes) | DAT's fraction per vertex, as float bits (1 without pairs)
fn halted() -> bool { return atomicLoad(&fl[3]) != 0u; }
fn halt() { atomicStore(&fl[3], 1u); for (var i = 0u; i < ${3 * ARG_SLOTS}u; i++) { ia[i] = 0u; } }

// The snapshot moves with the step's start (refD -= last step's d), d starts at 0, and the targets are formed.
@compute @workgroup_size(${SWG})
fn k_init(@builtin(global_invocation_id) gid: vec3<u32>) {
    let v = gid.x; if (v >= S.n) { return; }
    put3(oRF(), v, s3(oRF(), v) - s3(oD(), v));
    put3(oD(), v, vec3<f32>(0.0));
    var inr = S.dt * g3(gV(), v);
    var tgt = inr;
    let dy = min(max((geo[gPV() + 3u * v + 1u] - geo[gV() + 3u * v + 1u]) * S.dt, 0.0), S.gStep);
    tgt.y = inr.y - dy;
    if (pinnedV(v)) { inr = g3(gPD(), v); tgt = inr; }
    put3(oIN(), v, inr); put3(oTG(), v, tgt);
    atomicStore(&fl[4u + v], 0x3f800000u);
}

// DAT's _apply_truncation (nedoSolver.datProject) with the vertex's fraction (fl[4 + v]: 1 without pairs, so the move is
// exactly prop - cur); raises fl[0] where the snapshot must refresh.
fn project(v: u32, prop: vec3<f32>, cur: vec3<f32>) -> vec3<f32> {
    let rf = s3(oRF(), v);
    let dd = (prop - cur) * bitcast<f32>(atomicLoad(&fl[4u + v])); let o = cur - rf;
    let a = dot(dd, dd); let b = 2.0 * dot(o, dd); let c = dot(o, o) - S.radius * S.radius;
    var budget = 1.0;
    if (length(o + dd) > S.radius && a > 0.0) {
        let disc = sqrt(max(b * b - 4.0 * a * c, 0.0));
        let root = select((-b + disc) / max(2.0 * a, 1e-30), -2.0 * c / max(b + disc, 1e-30), b >= 0.0);
        budget = min(max(root, 0.0), 1.0);
    }
    let out = cur + dd * budget;
    if (budget < 1.0 || length(out - rf) >= S.refreshR) { atomicOr(&fl[0], 1u); }
    return out;
}

@compute @workgroup_size(${SWG})
fn k_prep(@builtin(global_invocation_id) gid: vec3<u32>) {
    let v = gid.x; if (v >= S.n || halted()) { return; }
    put3(oDN(), v, project(v, s3(oTG(), v), s3(oD(), v)));
}
// The prepare round's candidate is taken, and the snapshot refreshed, until a round asks for no refresh (fl[1] done).
@compute @workgroup_size(${SWG})
fn k_pcommit(@builtin(global_invocation_id) gid: vec3<u32>) {
    let v = gid.x; if (v >= S.n || halted()) { return; }
    if (atomicLoad(&fl[1]) != 0u) { return; }
    let dn = s3(oDN(), v);
    put3(oD(), v, dn);
    if (atomicLoad(&fl[0]) != 0u) { put3(oRF(), v, dn); }
}
@compute @workgroup_size(1)
fn k_pfinish() {
    if (halted()) { return; }
    let committed = atomicLoad(&fl[1]) == 0u && atomicLoad(&fl[0]) != 0u;   // this round refreshed the snapshot
    if (atomicLoad(&fl[1]) == 0u && atomicLoad(&fl[0]) == 0u) { atomicStore(&fl[1], 1u); }
    atomicStore(&fl[0], 0u);
    atomicAdd(&fl[2], 1u);
    if (committed && S.p1 != 0.0) { halt(); }
}

// Stretching, one face: its three vertices' terms into fg[9f..9f+8].
// The float64 port forms P0 = A (mu F0 + 2 der q0) with der = (bulk (J - 1) - mu) / (2 J): near rest mu F0 and 2 der q0
// are both about mu = 10 and cancel to a strain-sized result, which float32 leaves with ~1e-7 of mu of rounding -- and
// the Dm inverse (~40) carries that into the force. Here the same quantity is formed from small numbers only:
//   F = F_X + F_d (F_X at the step's start from the host, F_d from the displacements), e0 = |F0|^2 - 1 and e1 = |F1|^2 - 1
//   and p = F0.F1 from the host's float64 parts plus small cross terms, J - 1 = (J^2 - 1) / (J + 1) with
//   J^2 - 1 = e0 + e1 + e0 e1 - p^2, and by F1 x (F0 x F1) = F0 |F1|^2 - F1 p:
//   P0 / A = mu (F0 ((J - 1) - e1) + F1 p) / J + bulk (J - 1) / J q0,   q0 = F0 (1 + e1) - F1 p   (and P1 by symmetry).
// The same numbers as the port, exactly, in real arithmetic. Below NeDO's clamp (J^2 < 1e-20) the port's formula is used.
@compute @workgroup_size(${SWG})
fn k_face(@builtin(global_invocation_id) gid: vec3<u32>) {
    let f = gid.x; if (f >= S.F) { return; }
    let i = tp[tFA() + 3u * f]; let j = tp[tFA() + 3u * f + 1u]; let k = tp[tFA() + 3u * f + 2u];
    let d00 = geo[gDM() + 4u * f]; let d01 = geo[gDM() + 4u * f + 1u]; let d10 = geo[gDM() + 4u * f + 2u]; let d11 = geo[gDM() + 4u * f + 3u];
    let da = s3(oD(), j) - s3(oD(), i); let db = s3(oD(), k) - s3(oD(), i);
    let Fd0 = da * d00 + db * d10; let Fd1 = da * d01 + db * d11;
    let o = gFX() + 9u * f;
    let FX0 = vec3<f32>(geo[o], geo[o + 1u], geo[o + 2u]); let FX1 = vec3<f32>(geo[o + 3u], geo[o + 4u], geo[o + 5u]);
    let e0 = geo[o + 6u] + (2.0 * dot(FX0, Fd0) + dot(Fd0, Fd0));
    let e1 = geo[o + 7u] + (2.0 * dot(FX1, Fd1) + dot(Fd1, Fd1));
    let p = geo[o + 8u] + ((dot(FX0, Fd1) + dot(Fd0, FX1)) + dot(Fd0, Fd1));
    let F0 = FX0 + Fd0; let F1 = FX1 + Fd1;
    let detm1 = e0 + e1 + e0 * e1 - p * p;
    let det = 1.0 + detm1;
    let A = geo[gAR() + f];
    var P0: vec3<f32>; var P1: vec3<f32>;
    if (det < 1e-20) {
        let c = cross(F0, F1);
        P0 = A * (S.muS * F0 + 2.0 * S.slope * cross(F1, c)); P1 = A * (S.muS * F1 + 2.0 * S.slope * cross(c, F0));
    } else {
        let J = sqrt(det);
        let jm1 = detm1 / (J + 1.0);
        let q0 = F0 * (1.0 + e1) - F1 * p; let q1 = F1 * (1.0 + e0) - F0 * p;
        let b = S.bulk * jm1 / J;
        P0 = A * (S.muS * (F0 * (jm1 - e1) + F1 * p) / J + b * q0);
        P1 = A * (S.muS * (F1 * (jm1 - e0) + F0 * p) / J + b * q1);
    }
    let g1 = P0 * d00 + P1 * d01; let g2 = P0 * d10 + P1 * d11;
    fg3(9u * f, -(g1 + g2)); fg3(9u * f + 3u, g1); fg3(9u * f + 6u, g2);
}

// Bending, one hinge: its four vertices' terms into fg[9F + 12h ..], zeros where NeDO skips the hinge.
@compute @workgroup_size(${SWG})
fn k_hinge(@builtin(global_invocation_id) gid: vec3<u32>) {
    let h = gid.x; if (h >= S.H) { return; }
    let o = 9u * S.F + 12u * h;
    let i0 = tp[tHI() + 4u * h]; let i1 = tp[tHI() + 4u * h + 1u]; let i2 = tp[tHI() + 4u * h + 2u]; let i3 = tp[tHI() + 4u * h + 3u];
    let a = rel(i0, i2); let b = rel(i0, i3); let c = rel(i1, i3); let d = rel(i1, i2); let e = rel(i2, i3);
    let f = cross(a, b); let s = cross(c, d);
    let al = length(f); let bl = length(s); let el = length(e);
    if (!(al >= 1e-6 && bl >= 1e-6 && el >= 1e-6)) {
        let z = vec3<f32>(0.0); fg3(o, z); fg3(o + 3u, z); fg3(o + 6u, z); fg3(o + 9u, z); return;
    }
    let n1 = f / al; let n2 = s / bl; let t = e / el;
    let cr = cross(n1, n2);
    let cosine = dot(n1, n2); let sine = dot(t, cr);
    // atan2(-0, x > 0) is -0 in IEEE and in the float64 port; SwiftShader returns pi (found building H125: every exactly flat
    // hinge whose sine came out -0 got a bending force of a half turn). A zero sine with a positive cosine is angle 0.
    let angle = select(atan2(sine, cosine), 0.0, sine == 0.0 && cosine > 0.0); let w = geo[gBW() + h];
    let scale = w * angle / (cosine * cosine + sine * sine);
    let dc = -sine * scale; let ds = cosine * scale;
    var u = dc * n2 + ds * cross(n2, t);
    let G1 = (u - n1 * dot(n1, u)) / al;
    u = dc * n1 + ds * cross(t, n1);
    let G2 = (u - n2 * dot(n2, u)) / bl;
    u = ds * cr;
    let GE = (u - t * dot(t, u)) / el;
    let ga = cross(b, G1); let gb = cross(G1, a); let gc = cross(d, G2); let gd = cross(G2, c);
    fg3(o, -ga - gb); fg3(o + 3u, -gc - gd); fg3(o + 6u, ga + gd - GE); fg3(o + 9u, gb + gc + GE);
}

// One vertex's "nedo" gradient: inertia and gravity, body contact and friction (the load held fixed), then its face and
// hinge slots. Written to the network's input.
@compute @workgroup_size(${SWG})
fn k_grad(@builtin(global_invocation_id) gid: vec3<u32>) {
    let v = gid.x; if (v >= S.n) { return; }
    let m = geo[gMS() + v];
    let d = s3(oD(), v);
    var gr = (m / (S.dt * S.dt)) * (d - s3(oIN(), v));
    gr.y = gr.y + S.g * m;
    if (S.planes != 0u) {
        let nm = g3(gNM(), v);
        let gap = dot((g3(gXH(), v) - g3(gPH(), v)) + ((g3(gXL(), v) - g3(gPL(), v)) + d), nm);
        let pen = max(S.r - gap, 0.0);
        let load = S.kc * (pen / S.r) * pen;
        if (load > 0.0) {
            gr = gr - load * nm;
            let rv = d - g3(gDS(), v);
            let tv = rv - dot(rv, nm) * nm;
            let dist = length(tv);
            let L = S.mu * load;
            let ratio = min(dist / S.eps, 1.0);
            var der = L;
            if (dist < S.eps) { der = L * ratio * (2.0 - ratio); }
            if (dist > 0.0) { var gf = der * tv / dist; gf = gf - dot(gf, nm) * nm; gr = gr + gf; }
            // H131: the "exact" gradient (S.p0 = 1) adds friction's work differentiated through the load -- the float64
            // port's term (incrementalPotential evaluate, mode "exact"): unit * d(mu load)/dgap along the normal.
            if (S.p0 != 0.0) {
                var unit = dist - S.eps / 3.0;
                if (dist < S.eps) { unit = dist * ratio * (1.0 - ratio / 3.0); }
                gr = gr + (-S.mu * unit * 2.0 * S.kc * pen / S.r) * nm;
            }
        }
    }
    for (var e = tp[tFR() + v]; e < tp[tFR() + v + 1u]; e++) { let s = tp[tFC() + e]; gr = gr + vec3<f32>(fg[3u * s], fg[3u * s + 1u], fg[3u * s + 2u]); }
    let hb = 9u * S.F;
    for (var e = tp[tHR() + v]; e < tp[tHR() + v + 1u]; e++) { let s = tp[tHC() + e]; gr = gr + vec3<f32>(fg[hb + 3u * s], fg[hb + 3u * s + 1u], fg[hb + 3u * s + 2u]); }
    inp[3u * v] = gr.x; inp[3u * v + 1u] = gr.y; inp[3u * v + 2u] = gr.z;
}

// candidate + update, pins placed, projected.
@compute @workgroup_size(${SWG})
fn k_upd(@builtin(global_invocation_id) gid: vec3<u32>) {
    let v = gid.x; if (v >= S.n || halted()) { return; }
    let d = s3(oD(), v);
    var prop = d + vec3<f32>(net[3u * v], net[3u * v + 1u], net[3u * v + 2u]);
    if (pinnedV(v)) { prop = g3(gPD(), v); }
    put3(oDN(), v, project(v, prop, d));
}
// The history (last gradient with pinned rows zero, the move, the capped log scale), the candidate, the snapshot.
@compute @workgroup_size(${SWG})
fn k_commit(@builtin(global_invocation_id) gid: vec3<u32>) {
    let v = gid.x; if (v >= S.n || halted()) { return; }
    let n = S.n; let dn = s3(oDN(), v); let d = s3(oD(), v);
    let mv = dn - d;
    let p = pinnedV(v);
    for (var q = 0u; q < 3u; q++) {
        inp[6u * n + 3u * v + q] = mv[q];
        inp[3u * n + 3u * v + q] = select(inp[3u * v + q], 0.0, p);
    }
    put3(oD(), v, dn);
    if (atomicLoad(&fl[0]) != 0u) { put3(oRF(), v, dn); }
    if (v == 0u) { for (var q = 0u; q < 3u; q++) { inp[9u * n + q] = min(net[3u * n + q], S.capLog); } }
}
@compute @workgroup_size(1)
fn k_clear() {
    if (halted()) { return; }
    let refreshed = atomicLoad(&fl[0]) != 0u;
    atomicStore(&fl[0], 0u);
    atomicAdd(&fl[2], 1u);
    if (refreshed && S.p1 != 0.0) { halt(); }
}
`;

const STEP_ENTRIES = ["k_reset", "k_init", "k_prep", "k_pcommit", "k_pfinish", "k_face", "k_hinge", "k_grad", "k_upd", "k_commit", "k_clear"];

// The static and topology arrays for a model: masses, Dm inverses, areas, bending weights; faces, hinges, pinned and the
// vertex-to-slot incidence lists (face slot 3f+s, hinge slot 4h+s), each vertex's list in ascending slot order.
export function packModel(model) {
    const n = model.n, F = model.faces.length / 3, H = model.hinges.length / 4;
    const fRow = new Uint32Array(n + 1), hRow = new Uint32Array(n + 1);
    for (let e = 0; e < 3 * F; e++) fRow[model.faces[e] + 1]++;
    for (let e = 0; e < 4 * H; e++) hRow[model.hinges[e] + 1]++;
    for (let v = 0; v < n; v++) { fRow[v + 1] += fRow[v]; hRow[v + 1] += hRow[v]; }
    const fCol = new Uint32Array(3 * F), hCol = new Uint32Array(4 * H), fAt = fRow.slice(0, n), hAt = hRow.slice(0, n);
    for (let e = 0; e < 3 * F; e++) fCol[fAt[model.faces[e]]++] = e;
    for (let e = 0; e < 4 * H; e++) hCol[hAt[model.hinges[e]]++] = e;
    const tp = new Uint32Array(3 * F + 4 * H + n + (n + 1) + 3 * F + (n + 1) + 4 * H);
    let at = 0;
    const put = (a) => { tp.set(a, at); at += a.length; };
    put(model.faces); put(model.hinges); put(Uint32Array.from(model.pinned, (p) => (p ? 1 : 0))); put(fRow); put(fCol); put(hRow); put(hCol);
    const stat = new Float32Array(n + 4 * F + F + H);
    stat.set(model.vertexMass, 0); stat.set(model.dmInv, n); stat.set(model.area, n + 4 * F); stat.set(model.bendingWeight, n + 5 * F);
    return { n, F, H, tp, stat };
}

// The per-step block of geo (27 n + 9 F floats) for a step starting at X: hi/lo of X, v, the previous v, the pin offsets
// (target - X on pinned rows), the planes (hi/lo point, normal, displacement; zeros without planes), and per face the
// deformation gradient at X with its two squared lengths less one and its dot product, formed in float64.
export function packStep(model, X, v, prev, ctx) {
    const n = model.n, F = model.faces.length / 3, b = new Float32Array(27 * n + 9 * F);
    for (let i = 0; i < 3 * n; i++) { const hi = Math.fround(X[i]); b[i] = hi; b[3 * n + i] = X[i] - hi; b[6 * n + i] = v[i]; b[9 * n + i] = prev[i]; }
    if (ctx.pinTargets) {
        let r = 0;
        for (let i = 0; i < n; i++) if (model.pinned[i]) { for (let q = 0; q < 3; q++) b[12 * n + 3 * i + q] = ctx.pinTargets[3 * r + q] - X[3 * i + q]; r++; }
    }
    if (ctx.planes) {
        const { points, normals, displacement } = ctx.planes;
        for (let i = 0; i < 3 * n; i++) { const hi = Math.fround(points[i]); b[15 * n + i] = hi; b[18 * n + i] = points[i] - hi; b[21 * n + i] = normals[i]; b[24 * n + i] = displacement[i]; }
    }
    const fa = model.faces, dm = model.dmInv;
    for (let f = 0; f < F; f++) {
        const i = 3 * fa[3 * f], j = 3 * fa[3 * f + 1], k = 3 * fa[3 * f + 2], o = 27 * n + 9 * f;
        const d00 = dm[4 * f], d01 = dm[4 * f + 1], d10 = dm[4 * f + 2], d11 = dm[4 * f + 3];
        let a2 = 0, b2 = 0, ab = 0;
        for (let q = 0; q < 3; q++) {
            const ea = X[j + q] - X[i + q], eb = X[k + q] - X[i + q];
            const f0 = ea * d00 + eb * d10, f1 = ea * d01 + eb * d11;
            b[o + q] = f0; b[o + 3 + q] = f1; a2 += f0 * f0; b2 += f1 * f1; ab += f0 * f1;
        }
        b[o + 6] = a2 - 1; b[o + 7] = b2 - 1; b[o + 8] = ab;
    }
    return b;
}

// gradient: "nedo" (NeDO's, friction's load held fixed: the default) or "exact" (H131), carried in the spare slot p0.
export function uniformsOf(model, ctx, cfg = NEDO_SOLVER, gradient = "nedo") {
    if (gradient !== "nedo" && gradient !== "exact") throw new Error("nedoResident: no gradient " + gradient);
    const dt = ctx.dt, F = model.faces.length / 3, H = model.hinges.length / 4, { bulk, slope } = stretchingCoefficients(model.material);
    const buf = new ArrayBuffer(80), u = new Uint32Array(buf), f = new Float32Array(buf);
    u[0] = model.n; u[1] = F; u[2] = H; u[3] = ctx.planes ? 1 : 0;
    const radius = datRadius(cfg);
    [dt, ctx.gravity, ctx.gravity * dt * dt, ctx.bodyRadius ?? NEDO_PHYSICS.bodyRadius, ctx.bodyStiffness ?? NEDO_PHYSICS.bodyStiffness,
     (ctx.frictionEps ?? NEDO_PHYSICS.frictionEps) * dt, model.material.friction, model.material.triKe, bulk, slope, radius, radius * (1 - 1e-6), maxLogScale(cfg)]
        .forEach((x, k) => { f[4 + k] = x; });
    f[17] = gradient === "exact" ? 1 : 0;
    return u;
}

// gpu: a GPUDevice. Returns { bind(model, graph, opts) -> sim, destroy() }. One network pipeline set is shared by every
// model bound; each sim keeps its own buffers.
// opts.entries: the step kernels a gate may drop or reorder per iteration (default: the full list).
// edgeForm (H182): how the self-contact gradient writes the edge-edge closest point (clothPairsWgsl.mjs's EDGE_FORMS); "gram" is what H135 to H181 ran.
// network (H177): "passes" netCode and phases (H119's by default), "fused" nedoWgslFused.mjs's kernel, "tiled" nedoWgslTiled.mjs's.
export function makeNedoResident(gpu, { network = "passes", edgeForm = "gram", manifest, bytes, BufferUsage = globalThis.GPUBufferUsage, MapMode = globalThis.GPUMapMode, ShaderStage = globalThis.GPUShaderStage, stepCode = STEP_WGSL, netCode = null, phases = PHASES }) {
    const contactCode = withEdgeForm(CONTACT_WGSL, edgeForm);
    const tiled = network === "tiled", tw = tiled ? packTiled(manifest, bytes) : null;
    const fused = network === "fused";
    if (!["passes", "fused", "tiled"].includes(network)) throw new Error("nedoResident: no network " + network);
    if (tiled || fused) phases = tiled ? TILED : FUSED;
    const netModule = gpu.createShaderModule({ code: tiled ? nedoKernelTiled(manifest, tw.at) : fused ? nedoKernelFused(manifest) : netCode || nedoKernelWide(manifest) });
    const stModule = gpu.createShaderModule({ code: stepCode });
    const L = (type) => type === "uniform" ? { type } : { type };
    const entry = (b, type) => ({ binding: b, visibility: ShaderStage.COMPUTE, buffer: L(type) });
    const netBgl = gpu.createBindGroupLayout({ entries: tiled ? [entry(0, "storage"), entry(1, "uniform"), entry(3, "read-only-storage"), entry(4, "read-only-storage"), entry(5, "storage"), entry(6, "read-only-storage")]
        : [entry(0, "storage"), entry(1, "uniform"), entry(2, "read-only-storage"), entry(3, "read-only-storage"), entry(4, "read-only-storage")] });
    const stBgl = gpu.createBindGroupLayout({ entries: [entry(0, "storage"), entry(1, "uniform"), entry(2, "read-only-storage"), entry(3, "read-only-storage"), entry(4, "storage"), entry(5, "read-only-storage"), entry(6, "storage"), entry(7, "storage")] });
    const haltBgl = gpu.createBindGroupLayout({ entries: [entry(0, "storage")] });
    const netPipes = phases.map(([e, kind]) => ({ kind, pipe: gpu.createComputePipeline({ layout: gpu.createPipelineLayout({ bindGroupLayouts: [netBgl] }), compute: { module: netModule, entryPoint: e } }) }));
    const stLayout = gpu.createPipelineLayout({ bindGroupLayouts: [stBgl] });
    const haltLayout = gpu.createPipelineLayout({ bindGroupLayouts: [stBgl, haltBgl] }), HALTERS = ["k_pfinish", "k_clear"];
    const P = Object.fromEntries(STEP_ENTRIES.map((e) => [e, gpu.createComputePipeline({ layout: HALTERS.includes(e) ? haltLayout : stLayout, compute: { module: stModule, entryPoint: e } })]));
    // the self-contact kernels (nedoResidentContact.mjs), built on first use: their own layout, the same buffers
    let C = null;
    const contactPipes = () => {
        if (C) return C;
        const cModule = gpu.createShaderModule({ code: contactCode });
        const bgl = gpu.createBindGroupLayout({ entries: [entry(0, "uniform"), entry(1, "read-only-storage"), entry(2, "read-only-storage"), entry(3, "read-only-storage"), entry(4, "read-only-storage"),
                                                          entry(5, "storage"), entry(6, "read-only-storage"), entry(7, "storage"), entry(8, "uniform"), entry(9, "storage")] });
        const lay = gpu.createPipelineLayout({ bindGroupLayouts: [bgl] });
        return (C = { bgl, P: Object.fromEntries(CONTACT_ENTRIES.map((e) => [e, gpu.createComputePipeline({ layout: lay, compute: { module: cModule, entryPoint: e } })])) });
    };
    // H188: a soft body's tetrahedra (nedoResidentTets.mjs), built on first use
    let tetSet = null;
    const tetPipes = () => {
        if (tetSet) return tetSet;
        const m = gpu.createShaderModule({ code: TETS_WGSL }), bgl = gpu.createBindGroupLayout({ entries: ["uniform", "read-only-storage", "read-only-storage", "read-only-storage", "read-only-storage", "storage", "storage", "uniform"].map((t, b) => entry(b, t)) });
        const lay = gpu.createPipelineLayout({ bindGroupLayouts: [bgl] });
        return (tetSet = { bgl, P: TETS_ENTRIES.map((e) => gpu.createComputePipeline({ layout: lay, compute: { module: m, entryPoint: e } })) });
    };
    // H190: the kernels that form the next step's start (nedoResidentChain.mjs), built on first use
    let chainSet = null;
    const chainPipes = () => {
        if (chainSet) return chainSet;
        const m = gpu.createShaderModule({ code: CHAIN_WGSL }), bgl = gpu.createBindGroupLayout({ entries: ["uniform", "read-only-storage", "storage", "read-only-storage", "read-only-storage", "storage"].map((t, b) => entry(b, t)) });
        const lay = gpu.createPipelineLayout({ bindGroupLayouts: [bgl] });
        return (chainSet = { bgl, P: CHAIN_ENTRIES.map((e) => gpu.createComputePipeline({ layout: lay, compute: { module: m, entryPoint: e } })) });
    };
    // H177: the pair search, and the contact kernels reading the count it leaves on the device
    let onDev = null;
    const devicePipes = () => {
        if (onDev) return onDev;
        const mod = (code) => gpu.createShaderModule({ code }), set = (bgl, m, names) => { const layout_ = gpu.createPipelineLayout({ bindGroupLayouts: [bgl] }); return Object.fromEntries(names.map((e) => [e, gpu.createComputePipeline({ layout: layout_, compute: { module: m, entryPoint: e } })])); };
        const sBgl = gpu.createBindGroupLayout({ entries: ["uniform", "uniform", "read-only-storage", "read-only-storage", "read-only-storage", "read-only-storage", "storage", "storage", "storage", "storage"].map((t, b) => entry(b, t)) });
        const c = contactPipes();
        return (onDev = { sBgl, S: set(sBgl, mod(PAIRS_WGSL), PAIRS_ENTRIES), boxed: null, boxedPipes() { return (this.boxed ??= set(sBgl, mod(pairsWgslBoxed()), [...PAIRS_ENTRIES, "d_box"])); }, C: set(c.bgl, mod(contactWgslOnDevice(contactCode)), CONTACT_ENTRIES) });
    };
    const wbuf = gpu.createBuffer({ size: tiled ? tw.data.byteLength : bytes.byteLength, usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
    if (tiled) gpu.queue.writeBuffer(wbuf, 0, tw.data); else gpu.queue.writeBuffer(wbuf, 0, bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const size4 = (b) => Math.max(16, Math.ceil(b / 16) * 16);
    const sims = new Set();

    function bind(model, graph, opts = {}) {
        const cfg = opts.config || NEDO_SOLVER, pm = packModel(model), n = model.n, F = pm.F, H = pm.H, grad = opts.gradient || "nedo";
        uniformsOf(model, { dt: 1, gravity: 0 }, cfg, grad);   // refuses an unknown gradient at bind, not at the first step
        const mk = (bytesLen, usage) => gpu.createBuffer({ size: size4(bytesLen), usage });
        const S = BufferUsage.STORAGE, D = BufferUsage.COPY_DST, R = BufferUsage.COPY_SRC;
        const lay = layout(n), topoNet = packTopology(model.pinned, graph);
        // H190: opts.chain = { steps, planes, planesAt, together } gives the sim steps(): up to that many sent without waiting, the card forming each next
        // start itself. planes: the rule the scene's planes follow (nedoResidentChain.mjs), planesAt(x) the same on the host, for a start the host forms.
        // together: all in one submission; else each as soon as it is written.
        const chain = opts.chain || null, many = chain ? Math.floor(chain.steps) : 1, RW = 3 * n + WK_HEAD;   // RW: what one step sends back, in words
        if (!(many >= 1)) throw new Error("nedoResident: chain needs a number of steps");
        if (chain && chain.planes && !chain.planesAt) throw new Error("nedoResident: chain needs planesAt beside its plane rule");
        const B = {
            st: mk(4 * 15 * n, S | D | R), su: mk(80, BufferUsage.UNIFORM | D), geo: mk(4 * (27 * n + 9 * F + pm.stat.length), S | D | R),
            tp: mk(4 * pm.tp.length, S | D), inp: mk(4 * (9 * n + 4), S | D | R), scr: mk(4 * (tiled ? scratchFloats(n) : lay.total + (fused ? extraFloats(n) : 0)), S | R), fl: mk(4 * (4 + n), S | D | R),
            fg: mk(4 * (9 * F + 12 * H), S), nu: mk(16, BufferUsage.UNIFORM | D), topo: mk(4 * topoNet.length, S | D),
            read: mk(4 * Math.max(15 * n + 9 * n + 4, many * RW), BufferUsage.COPY_DST | BufferUsage.MAP_READ),
            args: mk(4 * 3 * ARG_SLOTS, S | D | BufferUsage.INDIRECT),
        };
        // self-contact (opts.selfContact: { faces, edges, detect(x) -> pairs }, as nedoSolver takes it): the pairs belong to the
        // snapshot, detected on the host whenever it refreshes; pair buffers grow to the largest count seen.
        const sc = opts.selfContact || null;
        let pairs = null, cap = 0, cBind = null;
        const contactFor = (list) => {
            const pk = packContact(list, sc.faces, sc.edges, n);
            if (pk.count > cap || !cBind) {
                if (B.pr) { B.pr.destroy(); B.pg.destroy(); }
                cap = Math.max(1024, 2 * pk.count);
                B.pr = mk(4 * (5 * cap + n + 1 + 4 * cap), S | D); B.pg = mk(4 * 12 * cap, S);
                if (!B.cu) B.cu = mk(32, BufferUsage.UNIFORM | D);
                const CP = contactPipes();
                cBind = gpu.createBindGroup({ layout: CP.bgl, entries: [B.su, B.st, B.geo, B.tp, B.scr, B.fl, B.pr, B.pg, B.cu, B.inp].map((buffer, binding) => ({ binding, resource: { buffer } })) });
            }
            if (pk.count) gpu.queue.writeBuffer(B.pr, 0, pk.data);
            return pk.count;
        };
        gpu.queue.writeBuffer(B.geo, 4 * (27 * n + 9 * F), pm.stat);
        gpu.queue.writeBuffer(B.tp, 0, pm.tp);
        gpu.queue.writeBuffer(B.nu, 0, uniformsFor(n));
        gpu.queue.writeBuffer(B.topo, 0, topoNet);
        const bg = (layout_, list) => gpu.createBindGroup({ layout: layout_, entries: list.map((buffer, binding) => ({ binding, resource: { buffer } })) });
        const stBind = bg(stBgl, [B.st, B.su, B.geo, B.tp, B.inp, B.scr, B.fl, B.fg]), haltBind = bg(haltBgl, [B.args]);
        if (tiled) B.hv = mk(16 * stateVec4s(n), S);
        const netBind = tiled ? gpu.createBindGroup({ layout: netBgl, entries: [[0, B.scr], [1, B.nu], [3, B.inp], [4, B.topo], [5, B.hv], [6, wbuf]].map(([binding, buffer]) => ({ binding, resource: { buffer } })) })
            : bg(netBgl, [B.scr, B.nu, wbuf, B.inp, B.topo]);
        const netGrids = netPipes.map((p) => (tiled ? tiledGrid(p.kind, n) : fused ? fusedGrid(p.kind, n) : gridOf(elementsOf(p.kind, n))));
        // H177: opts.devicePairs finds the pairs on the device (nedoResidentPairs.mjs), so nothing halts and every dispatch is direct;
        // opts.dispatch "direct" does the same for a sheet without self-contact ("indirect", H135's way, stays the default).
        // H183: opts.searchOnce is a TIMING PROBE -- only the forced search at load time runs, so the pair list is the first step's for the
        // whole run. On a sheet that never forms a pair it changes no step (H183 check 3 holds that on the card); on one that does, its
        // trajectory is wrong and it is read for time alone.
        const onDevice = !!(sc && opts.devicePairs), direct = onDevice || (!sc && opts.dispatch === "direct"), once = !!opts.searchOnce;
        // H188: a soft model (nedoSoftBody.softModel) brings tetrahedra and no faces or hinges
        const tets = model.tets ? packTets(model) : null; let tBind = null;
        if (tets && (sc || !direct)) throw new Error("nedoResident: a soft body needs the direct dispatch and has no self-contact here");
        if (tets) {
            for (const [k, data, u] of [["tt", tets.topo, S | D], ["tf", tets.rest, S | D], ["tu", tets.uniforms, BufferUsage.UNIFORM | D]]) { B[k] = mk(data.byteLength, u); gpu.queue.writeBuffer(B[k], 0, data); }
            B.tg = mk(4 * 12 * tets.T, S); tBind = bg(tetPipes().bgl, [B.su, B.st, B.geo, B.tt, B.tf, B.tg, B.inp, B.tu]);
        }
        if (opts.devicePairs && !sc) throw new Error("nedoResident: devicePairs needs selfContact");
        if (once && !onDevice) throw new Error("nedoResident: searchOnce needs devicePairs");
        if (opts.dispatch && !["direct", "indirect"].includes(opts.dispatch)) throw new Error("nedoResident: no dispatch " + opts.dispatch);
        if (sc && !onDevice && opts.dispatch === "direct") throw new Error("nedoResident: a step that can halt needs indirect dispatches; use devicePairs");
        // H186: opts.pairBoxes passes over blocks of faces and edges by their boxes (nedoResidentPairs.pairsWgslBoxed): the same pairs, fewer tests.
        // H186: opts.encodeAhead writes the next step's commands while the card runs this one (they hold no data, only which kernels run on which
        // buffers); a step that needs other commands writes its own. opts.hostClock keeps the last step's host times in stats.host (ms).
        const boxed = !!opts.pairBoxes, encodeAhead = !!opts.encodeAhead, clocked = !!opts.hostClock;
        if (boxed && !onDevice) throw new Error("nedoResident: pairBoxes needs devicePairs");
        if (encodeAhead && !direct) throw new Error("nedoResident: encodeAhead needs the direct dispatch (one pass a step)");
        if (clocked && !direct) throw new Error("nedoResident: hostClock needs the direct dispatch (one pass a step)");
        if (chain && (!direct || tets)) throw new Error("nedoResident: chain needs a sheet on the direct dispatch");
        let hBind = null, hGroups = null, pinRows = 0;
        if (chain) {
            const CP = chainPipes(), pc = packChain(model); pinRows = pc.pins;
            B.cs = mk(pc.data.byteLength, S | D); gpu.queue.writeBuffer(B.cs, 0, pc.data);
            B.hu = mk(64, BufferUsage.UNIFORM | D); B.cd = mk(4 * chainWords(n, pinRows, many), S | D);
            hBind = gpu.createBindGroup({ layout: CP.bgl, entries: [B.hu, B.st, B.geo, B.tp, B.cs, B.cd].map((buffer, binding) => ({ binding, resource: { buffer } })) });
            hGroups = [n, F, 1].map((c, i) => [CP.P[i], i === 2 ? 1 : Math.ceil(c / HWG)]);
        }
        let ahead = null, buffersMade = 0, searchKernels = null;
        let dcap = 0, dBind = null, sBind = null, plan = null, force = false, near = null;
        const deviceBuffers = (cap_) => {
            const DP = devicePipes(), first = !near;
            if (first) {
                near = packSearch(sc.edges, n);
                B.ed = mk(4 * near.data.length, S | D); gpu.queue.writeBuffer(B.ed, 0, near.data);
                B.wk = mk(4 * wkWords(n, near.E), S | D | R); B.ps = mk(12 * n + (boxed ? 24 * boxCount(F, near.E) : 0), S); searchKernels = boxed ? DP.boxedPipes() : DP.S; B.du = mk(32, BufferUsage.UNIFORM | D); B.cu = mk(32, BufferUsage.UNIFORM | D);
                B.bs = mk(4 * 15 * n * many, D | R); B.bi = mk(4 * (9 * n + 4) * many, D | R);   // each step's start, for a step taken again
            } else { B.pr.destroy(); B.pg.destroy(); }
            dcap = cap_;
            B.pr = mk(4 * prWords(n, dcap), S | D | R); B.pg = mk(4 * 12 * dcap, S);
            gpu.queue.writeBuffer(B.du, 0, searchUniforms(near.E, near.W, dcap));
            dBind = bg(contactPipes().bgl, [B.su, B.st, B.geo, B.tp, B.scr, B.fl, B.pr, B.pg, B.cu, B.inp]);
            sBind = bg(DP.sBgl, [B.su, B.du, B.st, B.geo, B.tp, B.ed, B.fl, B.pr, B.wk, B.ps]);
            buffersMade++;
            plan = searchPlan(n, near.E, dcap, boxed ? boxCount(F, near.E) : 0).map(([e, k]) => [searchKernels[e], Math.max(1, Math.ceil(k / PWG))]);
        };
        if (onDevice) deviceBuffers(opts.pairCapacity || 2048);
        // stampSteps (H184): hold the GPU's own clock around the step's one compute pass, for this many submissions. The query set is
        // resolved into a buffer inside the SAME command buffer, so no step waits on it: readStamps() maps it once, after the run.
        // Without it the step's time is wall clock around an awaited map, which includes waiting behind whatever else was submitted.
        const stampN = Math.max(0, Math.floor(opts.stampSteps || 0));
        if (stampN && !(gpu.features && gpu.features.has && gpu.features.has("timestamp-query"))) throw new Error("nedoResident: stampSteps needs a device with timestamp-query");
        if (stampN && !direct) throw new Error("nedoResident: stampSteps needs the direct dispatch (one pass a step)");
        const qs = stampN ? gpu.createQuerySet({ type: "timestamp", count: 2 * stampN }) : null;
        // resolveQuerySet's destination offset must be a multiple of 256 (measured 2026-12-23: Dawn refuses 16 by name), so each
        // step's pair of timestamps gets a 256-byte block and only its first 16 bytes are written.
        if (stampN) B.ts = mk(TS_STRIDE * stampN, BufferUsage.QUERY_RESOLVE | R);
        let stampAt = 0;
        const groups = (e) => Math.max(1, Math.ceil(e / SWG));
        let lastX = null, expected = null, loaded = false;

        const run = (pass, name, count) => { pass.setPipeline(P[name]); pass.setBindGroup(0, stBind); if (HALTERS.includes(name)) pass.setBindGroup(1, haltBind); pass.dispatchWorkgroups(count); };
        const network = (pass) => { pass.setBindGroup(0, netBind); netPipes.forEach((p, i) => { pass.setPipeline(p.pipe); pass.dispatchWorkgroups(netGrids[i][0], netGrids[i][1]); }); };
        const gradient = (pass) => {
            if (!tets) { run(pass, "k_face", groups(F)); run(pass, "k_hinge", groups(H)); }
            run(pass, "k_grad", groups(n));
            if (tets) { pass.setBindGroup(0, tBind); [tets.T, n].forEach((count, i) => { pass.setPipeline(tetPipes().P[i]); pass.dispatchWorkgroups(Math.ceil(count / TWG)); }); }
        };
        // The step's dispatches go through dispatchWorkgroupsIndirect: each distinct size gets a slot in B.args, written before the
        // submission, and a halt zeroes every slot, so the rest of the step's kernels (the network above all) do no work.
        const indirect = () => {
            const at = new Map(), list = [];
            const slot = (x, y = 1) => { const k = x + "," + y; if (!at.has(k)) { if (list.length >= ARG_SLOTS) throw new Error("nedoResident: more than " + ARG_SLOTS + " dispatch sizes"); at.set(k, list.length / 3); list.push(x, y, 1); } return 12 * at.get(k); };
            return { slot, write() { gpu.queue.writeBuffer(B.args, 0, Uint32Array.from(list)); } };
        };
        const irun = (pass, ix, name, count) => { pass.setPipeline(P[name]); pass.setBindGroup(0, stBind); pass.dispatchWorkgroupsIndirect(B.args, ix.slot(count)); };
        const crun = (pass, ix, name, count) => { pass.setPipeline(C.P[name]); pass.setBindGroup(0, cBind); pass.dispatchWorkgroupsIndirect(B.args, ix.slot(Math.max(1, Math.ceil(count / CWG)))); };
        const inetwork = (pass, ix) => { pass.setBindGroup(0, netBind); netPipes.forEach((p, i) => { pass.setPipeline(p.pipe); pass.dispatchWorkgroupsIndirect(B.args, ix.slot(netGrids[i][0], netGrids[i][1])); }); };
        // One phase of the step: a prepare round (k < rounds) or an iteration. np: the pairs on the device (0: none dispatched).
        const phase = (pass, ix, k, rounds, np) => {
            if (k < rounds) {
                if (np) { crun(pass, ix, "k_frinit", n); crun(pass, ix, "k_datPrep", np); }
                irun(pass, ix, "k_prep", groups(n)); irun(pass, ix, "k_pcommit", groups(n)); run(pass, "k_pfinish", 1);
                return;
            }
            irun(pass, ix, "k_face", groups(F)); irun(pass, ix, "k_hinge", groups(H)); irun(pass, ix, "k_grad", groups(n));
            if (np) { crun(pass, ix, "k_pairs", 12 * np); crun(pass, ix, "k_pgather", n); }
            inetwork(pass, ix);
            if (np) { crun(pass, ix, "k_frinit", n); crun(pass, ix, "k_datIter", np); }
            irun(pass, ix, "k_upd", groups(n)); irun(pass, ix, "k_commit", groups(n)); run(pass, "k_clear", 1);
        };
        // The same phase with every dispatch direct (H177); with pairs on the device their count lives in B.pr.
        const cdir = (pass, name, count) => { pass.setPipeline(onDev.C[name]); pass.setBindGroup(0, dBind); pass.dispatchWorkgroups(Math.max(1, Math.ceil(count / CWG))); };
        const searchPairs = (pass, flag) => { pass.setBindGroup(0, sBind); pass.setPipeline(searchKernels[flag]); pass.dispatchWorkgroups(1); for (const [pipe, g] of plan) { pass.setPipeline(pipe); pass.dispatchWorkgroups(g); } };
        const directPhase = (pass, k, rounds) => {
            if (k < rounds) {
                if (onDevice) { cdir(pass, "k_frinit", n); cdir(pass, "k_datPrep", dcap); }
                run(pass, "k_prep", groups(n)); run(pass, "k_pcommit", groups(n));
                if (onDevice && !once) searchPairs(pass, "d_prep");
                run(pass, "k_pfinish", 1);
                return;
            }
            gradient(pass);
            if (onDevice) { cdir(pass, "k_pairs", 12 * dcap); cdir(pass, "k_pgather", n); }
            network(pass);
            if (onDevice) { cdir(pass, "k_frinit", n); cdir(pass, "k_datIter", dcap); }
            run(pass, "k_upd", groups(n)); run(pass, "k_commit", groups(n));
            if (onDevice && !once) searchPairs(pass, "d_iter");
            run(pass, "k_clear", 1);
        };
        const stats = { submissions: 0, halts: 0, detections: 0, pairs: 0, retakes: 0, searches: 0, stamped: 0, ahead: 0, buffers: 0, host: null };
        // The direct step's commands. stamp: which pair of time stamps it writes (-1: none). Everything it depends on is in keyOf.
        // slot (H190): the step's place among those sent together, where its start is kept and its answer goes; chained: its start is formed here, by the
        // card, from where the step before it ended.
        const oneBuffer = !!(opts.chain && opts.chain.oneBuffer);
        if (oneBuffer && !(opts.chain && opts.chain.together)) throw new Error("nedoResident: chain.oneBuffer needs chain.together (one submission a batch)");
        // (no guard here for the direct dispatch: chain itself refuses the indirect one, "chain needs a sheet on the direct dispatch", so a oneBuffer guard for it could never fire -- H192's gate row 3c pins that.)
        // H192: a whole batch's commands are one buffer, so its key is the batch's, not a step's. stampAt is in it because a stamped run's query indices move with it.
        const oneKey = (from, K, total, rounds, forced, again) => [buffersMade, from, K, total, rounds, forced, again, stampAt].join();
        const keyOf = (total, rounds, forced, again, stamp, slot = 0, chained = false) => [buffersMade, total, rounds, forced, again, stamp, slot, chained].join();
        // H192: the step's commands written into an encoder somebody else owns, so a batch can put all of its steps in ONE command buffer. record()
        // is this with an encoder of its own, which is what every path before H192 did.
        const recordInto = (enc, total, rounds, forced, again, stamp, slot = 0, chained = false) => {
            const s1 = 4 * 15 * n, s2 = 4 * (9 * n + 4);
            if (onDevice) {
                if (again) { enc.copyBufferToBuffer(B.bs, slot * s1, B.st, 0, s1); enc.copyBufferToBuffer(B.bi, slot * s2, B.inp, 0, s2); }
                else { enc.copyBufferToBuffer(B.st, 0, B.bs, slot * s1, s1); enc.copyBufferToBuffer(B.inp, 0, B.bi, slot * s2, s2); }
            }
            const pass = enc.beginComputePass(stamp >= 0 ? { timestampWrites: timestampWrites(qs, 2 * stamp, 2 * stamp + 1) } : undefined);
            if (chained) { pass.setBindGroup(0, hBind); for (const [pipe, g] of hGroups) { pass.setPipeline(pipe); pass.dispatchWorkgroups(g); } }
            run(pass, "k_reset", 1); run(pass, "k_init", groups(n));
            if (onDevice && (forced || again)) searchPairs(pass, "d_force");
            for (let k = 0; k < total; k++) directPhase(pass, k, rounds);
            pass.end();
            if (stamp >= 0) enc.resolveQuerySet(qs, 2 * stamp, 2, B.ts, TS_STRIDE * stamp);
            enc.copyBufferToBuffer(B.st, 0, B.read, 4 * RW * slot, 4 * 3 * n);
            if (onDevice) enc.copyBufferToBuffer(B.wk, 0, B.read, 4 * (RW * slot + 3 * n), 4 * WK_HEAD);
        };
        const record = (...a) => { const enc = gpu.createCommandEncoder(); recordInto(enc, ...a); stats.buffers++; return enc.finish(); };
        const nextStamp = (k = 0) => (qs !== null && stampAt + k < stampN ? stampAt + k : -1), clock = clocked ? () => performance.now() : () => 0;

        async function readBack(copies, floats) {
            const enc = gpu.createCommandEncoder();
            let at = 0;
            for (const [buf, off, len] of copies) { enc.copyBufferToBuffer(buf, 4 * off, B.read, 4 * at, 4 * len); at += len; }
            gpu.queue.submit([enc.finish()]);
            await B.read.mapAsync(MapMode.READ);
            const out = new Float32Array(B.read.getMappedRange(0, size4(4 * floats)).slice(0));
            B.read.unmap();
            return out;
        }

        // Puts a state's snapshot and history on the device (d = 0). A fresh state gets refD = 0 (the snapshot is x) and
        // NeDO's initial history, as stepBody does on its first step.
        function load(state) {
            const X = state.positions, st0 = new Float32Array(15 * n);
            if (state.reference) for (let i = 0; i < 3 * n; i++) st0[6 * n + i] = state.reference[i] - X[i];
            gpu.queue.writeBuffer(B.st, 0, st0);
            const inp0 = new Float32Array(9 * n + 4), s = Math.log(cfg.initialScale);
            if (state.history) { inp0.set(state.history.lastGradient, 3 * n); inp0.set(state.history.lastUpdate, 6 * n); for (let q = 0; q < 3; q++) inp0[9 * n + q] = state.history.logScale[q]; }
            else for (let q = 0; q < 3; q++) inp0[9 * n + q] = s;
            gpu.queue.writeBuffer(B.inp, 0, inp0);
            lastX = Float64Array.from(X); expected = null; loaded = true;
            if (onDevice) { force = true; pairs = null; return; }   // the pairs are the snapshot's: searched at the next step's start
            if (sc) { pairs = state.pairs || sc.detect(state.reference || X); if (!state.pairs) stats.detections++; }
        }

        // A step's displacements taken into the host's state, in float64.
        function accept(state, ctx, d) {
            const X = state.positions, positions = new Float64Array(3 * n), velocity = new Float64Array(3 * n);
            for (let i = 0; i < 3 * n; i++) positions[i] = X[i] + d[i];
            // pins placed exactly (nedoSolver's placePins): X + float32(target - X) can miss the target by an ulp
            if (ctx.pinTargets) { let r = 0; for (let i = 0; i < n; i++) if (model.pinned[i]) { for (let q = 0; q < 3; q++) positions[3 * i + q] = ctx.pinTargets[3 * r + q]; r++; } }
            for (let i = 0; i < 3 * n; i++) velocity[i] = (positions[i] - X[i]) / ctx.dt;
            state.previousVelocity = state.velocity;
            state.velocity = velocity;
            state.positions = positions;
            state.reference = null; state.history = null; state.resident = true; if (sc) state.pairs = pairs;   // null with devicePairs: readPairs()
            lastX = Float64Array.from(X); expected = Float64Array.from(positions);
            return positions;
        }

        return {
            n, F, H, buffers: B, stats,
            load,
            get pairs() { return pairs; },
            // One step: state is nedoSolver's ({ positions, velocity, previousVelocity, ... }); ctx as nedoSolver.step's.
            async step(state, ctx, { iterations }) {
                if (!loaded) load(state);
                const host = { pack: 0, encode: 0, submit: 0, ahead: 0, wait: 0, post: 0 }; let at = clock();
                const lap = (k) => { const t = clock(); host[k] += t - at; at = t; };
                const X = state.positions, v = state.velocity, prev = state.previousVelocity || Float64Array.from(v);
                if (expected && expected.some((q, i) => q !== X[i])) throw new Error("nedoResident: the state moved outside this sim since its last step; load() it again");
                const uni = uniformsOf(model, ctx, cfg, grad);
                if (sc && !onDevice) new Float32Array(uni.buffer)[18] = 1;   // S.p1: halt at every snapshot refresh, so the host re-detects the pairs
                gpu.queue.writeBuffer(B.su, 0, uni);
                gpu.queue.writeBuffer(B.geo, 0, packStep(model, X, v, prev, ctx));
                const rounds = ctx.gravity * ctx.dt * ctx.dt !== 0 ? cfg.prepareRefreshes : 1, total = rounds + iterations;
                let np = sc && !onDevice ? contactFor(pairs) : 0;
                if (sc && !onDevice) gpu.queue.writeBuffer(B.cu, 0, contactUniforms(np, grad === "exact", pairConstants(ctx.dt, { friction: model.material.clothFriction ?? model.material.friction }), cfg.gamma));
                let from = 0, d = null;
                if (direct) {
                    const forced = force; let again = false;
                    for (;;) {
                        if (onDevice) {
                            gpu.queue.writeBuffer(B.cu, 0, contactUniforms(dcap, grad === "exact", pairConstants(ctx.dt, { friction: model.material.clothFriction ?? model.material.friction }), cfg.gamma));
                            gpu.queue.writeBuffer(B.wk, 0, new Uint32Array([forced || again ? 1 : 0, 0])); gpu.queue.writeBuffer(B.wk, 12, new Uint32Array([0]));
                        }
                        lap("pack");
                        const stamp = nextStamp(), key = keyOf(total, rounds, forced, again, stamp), ready = ahead && ahead.key === key ? ahead.commands : null;
                        ahead = null; if (ready) stats.ahead++;
                        const commands = ready || record(total, rounds, forced, again, stamp);
                        lap("encode");
                        gpu.queue.submit([commands]); stats.submissions++;
                        if (stamp >= 0) stats.stamped = ++stampAt;
                        lap("submit");
                        const mapped = B.read.mapAsync(MapMode.READ);
                        if (encodeAhead) { const next = nextStamp(); ahead = { key: keyOf(total, rounds, false, false, next), commands: record(total, rounds, false, false, next) }; lap("ahead"); }
                        await mapped;
                        lap("wait");
                        const raw = B.read.getMappedRange(0, size4(4 * (3 * n + WK_HEAD))).slice(0);
                        B.read.unmap();
                        d = new Float32Array(raw, 0, 3 * n);
                        if (!onDevice) break;
                        const w = new Uint32Array(raw, 4 * 3 * n, WK_HEAD); stats.pairs = w[2]; stats.searches = w[4];
                        if (w[3] <= dcap) break;
                        // a search found more than the buffer holds: the step is taken again from its start with room for it
                        deviceBuffers(2 * w[3]); stats.retakes++; again = true;
                    }
                    force = false;
                } else for (;;) {
                    const enc = gpu.createCommandEncoder(), pass = enc.beginComputePass(), ix = indirect();
                    if (from === 0) { run(pass, "k_reset", 1); run(pass, "k_init", groups(n)); }
                    else crun(pass, ix, "k_frinit", n);   // a resumed step: the new pairs' fractions start from 1 (the old ones may have cut)
                    for (let k = from; k < total; k++) phase(pass, ix, k, rounds, np);
                    pass.end();
                    ix.write();
                    enc.copyBufferToBuffer(B.st, 0, B.read, 0, 4 * 3 * n);
                    if (sc) { enc.copyBufferToBuffer(B.st, 4 * 6 * n, B.read, 4 * 3 * n, 4 * 3 * n); enc.copyBufferToBuffer(B.fl, 0, B.read, 4 * 6 * n, 16); }
                    gpu.queue.submit([enc.finish()]); stats.submissions++;
                    const words = sc ? 6 * n + 4 : 3 * n;
                    await B.read.mapAsync(MapMode.READ);
                    const raw = B.read.getMappedRange(0, size4(4 * words)).slice(0);
                    B.read.unmap();
                    d = new Float32Array(raw, 0, 3 * n);
                    if (!sc) break;
                    const flags = new Uint32Array(raw, 4 * 6 * n, 4);
                    if (!flags[3]) break;
                    // halted at a refreshed snapshot: its pairs are detected here (Solver._truncate), as stepBody's refreshTo does
                    stats.halts++; stats.detections++;
                    const refD = new Float32Array(raw, 4 * 3 * n, 3 * n);
                    pairs = sc.detect(Float64Array.from({ length: 3 * n }, (_, i) => X[i] + refD[i]));
                    if (flags[2] >= total) break;   // the last phase refreshed: the pairs are the next step's
                    np = contactFor(pairs);
                    gpu.queue.writeBuffer(B.cu, 0, contactUniforms(np, grad === "exact", pairConstants(ctx.dt, { friction: model.material.clothFriction ?? model.material.friction }), cfg.gamma));
                    gpu.queue.writeBuffer(B.fl, 0, new Uint32Array([0])); gpu.queue.writeBuffer(B.fl, 12, new Uint32Array([0]));
                    from = flags[2];
                }
                const positions = accept(state, ctx, d);
                if (clocked) { lap("post"); stats.host = host; }
                return { positions };
            },
            // H190: several steps (at most opts.chain.steps) sent without waiting for any of them. ctxs: one a step, as step()'s, less the planes. Ends where so many calls of step() end, bit for bit. A search that finds more pairs than the buffers hold
            // spoils its own step and those after it, never one before: the ones before are kept, the buffers grow as step() would grow them, and the rest are
            // sent again from the spoiled step's own start. Returns every step's { positions, velocity }.
            async steps(state, ctxs, { iterations }) {
                const K = ctxs.length, first = ctxs[0];
                if (!chain || K < 1 || K > many) throw new Error("nedoResident: steps needs opts.chain with room for " + K);
                if (ctxs.some((c) => c.dt !== first.dt || c.gravity !== first.gravity || (pinRows && !c.pinTargets))) throw new Error("nedoResident: steps sent together share dt and gravity, and each names its pins");
                if (!loaded) load(state);
                const host = { pack: 0, encode: 0, submit: 0, ahead: 0, wait: 0, post: 0 }; let at = clock();
                const lap = (k) => { const t = clock(); host[k] += t - at; at = t; };
                const rounds = first.gravity * first.dt * first.dt !== 0 ? cfg.prepareRefreshes : 1, total = rounds + iterations, taken = [], none = new Float64Array(0);
                gpu.queue.writeBuffer(B.hu, 0, chainUniforms(model, pinRows, first.dt, chain.planes));
                for (let done = 0, again = false; done < K;) {
                    const X = state.positions, v = state.velocity, ctx = { ...ctxs[done], planes: chain.planes ? chain.planesAt(X) : null };
                    if (expected && expected.some((q, i) => q !== X[i])) throw new Error("nedoResident: the state moved outside this sim since its last step; load() it again");
                    gpu.queue.writeBuffer(B.su, 0, uniformsOf(model, ctx, cfg, grad));
                    gpu.queue.writeBuffer(B.geo, 0, packStep(model, X, v, state.previousVelocity || Float64Array.from(v), ctx));
                    gpu.queue.writeBuffer(B.cd, 0, packStart(X, ctxs.slice(done).map((c) => (pinRows ? c.pinTargets : none)), pinRows));
                    if (onDevice) {
                        gpu.queue.writeBuffer(B.cu, 0, contactUniforms(dcap, grad === "exact", pairConstants(ctx.dt, { friction: model.material.clothFriction ?? model.material.friction }), cfg.gamma));
                        gpu.queue.writeBuffer(B.wk, 0, new Uint32Array([force || again ? 1 : 0, 0])); gpu.queue.writeBuffer(B.wk, 12, new Uint32Array([0]));
                    }
                    lap("pack");
                    const args = (k, forced, retaken) => [total, rounds, forced && k === done, retaken && k === done, nextStamp(k - done), k, k !== done], ready = ahead; ahead = null;
                    const batch = [];
                    if (oneBuffer) {
                        // H192: every step of the batch in one command buffer. The slots are still baked a step at a time inside it -- nothing moves to the card --
                        // so the answer is the same bit for bit; what is saved is one encoder and one finish() a batch instead of K.
                        const key = oneKey(done, K, total, rounds, force, again), kept = ready && ready.one && ready.one.key === key ? ready.one.commands : null;
                        if (kept) stats.ahead++;
                        let commands = kept;
                        if (!commands) { const enc = gpu.createCommandEncoder(); for (let k = done; k < K; k++) recordInto(enc, ...args(k, force, again)); stats.buffers++; commands = enc.finish(); }
                        lap("encode");
                        gpu.queue.submit([commands]); stats.submissions++; lap("submit");
                    } else {
                    for (let k = done; k < K; k++) {
                        const a = args(k, force, again), key = keyOf(...a), kept = ready && ready.batch && ready.batch[k] && ready.batch[k].key === key ? ready.batch[k].commands : null;
                        if (kept) stats.ahead++;
                        const commands = kept || record(...a); lap("encode");
                        if (chain.together) batch.push(commands); else { gpu.queue.submit([commands]); stats.submissions++; lap("submit"); }
                    }
                    if (chain.together) { gpu.queue.submit(batch); stats.submissions++; lap("submit"); }
                    }
                    if (qs !== null) stats.stamped = stampAt = Math.min(stampN, stampAt + K - done);
                    const mapped = B.read.mapAsync(MapMode.READ);
                    if (encodeAhead && oneBuffer) {
                        const enc = gpu.createCommandEncoder();
                        for (let k = 0; k < K; k++) recordInto(enc, total, rounds, false, false, nextStamp(k), k, k !== 0);
                        stats.buffers++; ahead = { one: { key: oneKey(0, K, total, rounds, false, false), commands: enc.finish() } }; lap("ahead");
                    } else if (encodeAhead) {
                        const next = []; for (let k = 0; k < K; k++) { const a = [total, rounds, false, false, nextStamp(k), k, k !== 0]; next.push({ key: keyOf(...a), commands: record(...a) }); }
                        ahead = { key: null, batch: next }; lap("ahead");
                    }
                    await mapped;
                    lap("wait");
                    const raw = B.read.getMappedRange(0, size4(4 * RW * K)).slice(0);
                    B.read.unmap(); force = false; again = false;
                    for (; done < K && !again; done += again ? 0 : 1) {
                        const w = new Uint32Array(raw, 4 * (RW * done + 3 * n), WK_HEAD);
                        if (onDevice) {
                            stats.pairs = w[2]; stats.searches = w[4];   // w[3]: the most any search so far needed, so the first step to pass the buffer is the one that spoiled
                            if (w[3] > dcap) { deviceBuffers(2 * w[3]); gpu.queue.writeBuffer(B.wk, 16, new Uint32Array([w[4]])); stats.retakes++; again = true; continue; }
                        }
                        const positions = accept(state, ctxs[done], new Float32Array(raw, 4 * RW * done, 3 * n)); taken.push({ positions, velocity: state.velocity });
                    }
                    lap("post");
                }
                if (clocked) stats.host = host;
                return { taken };
            },
            // The block the last step sent started from, as the card holds it: packStep's 27 n + 9 F float32, their bits.
            async readStart() {
                const words = 27 * n + 9 * F, buf = mk(4 * words, D | BufferUsage.MAP_READ), enc = gpu.createCommandEncoder();
                enc.copyBufferToBuffer(B.geo, 0, buf, 0, 4 * words); gpu.queue.submit([enc.finish()]);
                await buf.mapAsync(MapMode.READ); const data = new Uint32Array(buf.getMappedRange().slice(0, 4 * words)); buf.unmap(); buf.destroy(); return data;
            },
            // Reads the snapshot and the history back into the state, so nedoSolver.step can carry on from it.
            async sync(state) {
                const out = await readBack([[B.st, 0, 3 * n], [B.st, 6 * n, 3 * n], [B.inp, 3 * n, 6 * n + 4]], 12 * n + 4);
                const X = lastX;
                state.reference = Float64Array.from({ length: 3 * n }, (_, i) => X[i] + out[3 * n + i]);
                state.history = { lastGradient: Float64Array.from(out.subarray(6 * n, 9 * n)), lastUpdate: Float64Array.from(out.subarray(9 * n, 12 * n)), logScale: Array.from(out.subarray(12 * n, 12 * n + 3), Number) };
                if (sc) state.pairs = onDevice ? sc.detect(state.reference) : pairs;
                state.resident = false; loaded = false;
                return state;
            },
            // devicePairs: the packed pair buffer as the device holds it ({ count, cap, data }, packContact's layout at the capacity).
            // The GPU's own nanoseconds for each stamped step's pass, oldest first. One map, after the run, so it perturbs no step.
            async readStamps() {
                if (!qs) throw new Error("nedoResident: readStamps is for stampSteps");
                if (!stampAt) return [];
                const buf = mk(TS_STRIDE * stampAt, BufferUsage.COPY_DST | BufferUsage.MAP_READ), enc = gpu.createCommandEncoder();
                enc.copyBufferToBuffer(B.ts, 0, buf, 0, TS_STRIDE * stampAt); gpu.queue.submit([enc.finish()]);
                await buf.mapAsync(MapMode.READ);
                const raw = new BigUint64Array(buf.getMappedRange().slice(0, TS_STRIDE * stampAt)); buf.unmap(); buf.destroy();
                const out = [], per = TS_STRIDE / 8;
                for (let k = 0; k < stampAt; k++) out.push(elapsedFrom([raw[per * k], raw[per * k + 1]]));
                return out;
            },
            async readPairs() {
                if (!onDevice) throw new Error("nedoResident: readPairs is for devicePairs");
                const words = prWords(n, dcap), buf = mk(4 * words, D | BufferUsage.MAP_READ), enc = gpu.createCommandEncoder();
                enc.copyBufferToBuffer(B.pr, 0, buf, 0, 4 * words); gpu.queue.submit([enc.finish()]);
                await buf.mapAsync(MapMode.READ); const data = new Uint32Array(buf.getMappedRange().slice(0, 4 * words)); buf.unmap(); buf.destroy();
                return { count: data[9 * dcap + n + 1], cap: dcap, data };
            },
            // H125 check 1: the WGSL "nedo" gradient at x for an energy context { inertial, current, planes, dt, gravity }.
            async gradientAt(x, ctx) {
                const X = ctx.current, st0 = new Float32Array(15 * n);
                for (let i = 0; i < 3 * n; i++) { st0[i] = x[i] - X[i]; st0[9 * n + i] = ctx.inertial[i] - X[i]; }
                gpu.queue.writeBuffer(B.st, 0, st0);
                gpu.queue.writeBuffer(B.su, 0, uniformsOf(model, ctx, cfg, grad));
                gpu.queue.writeBuffer(B.geo, 0, packStep(model, X, new Float64Array(3 * n), new Float64Array(3 * n), { ...ctx, pinTargets: null }));
                const enc = gpu.createCommandEncoder(), pass = enc.beginComputePass();
                gradient(pass); pass.end();
                gpu.queue.submit([enc.finish()]);
                loaded = false;
                return Float64Array.from((await readBack([[B.inp, 0, 3 * n]], 3 * n)).subarray(0, 3 * n));
            },
            destroy() { for (const b of Object.values(B)) if (b) b.destroy(); if (qs) qs.destroy(); sims.delete(this); },
        };
    }
    return { bind, destroy() { wbuf.destroy(); } };
}
