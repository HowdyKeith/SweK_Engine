// WebGLEngine/physics/learned/nedoResidentChain.mjs -- the next step's start, formed on the card (Round H190, brain/HEAD_TO_HEAD.md).
//
// nedoResident.packStep forms a step's block of numbers on the host, in float64, from where the last step ended; so the host had to wait for the
// last step's displacements before it could send the next one. These kernels form the same block on the card, in the same float64 arithmetic
// (gfx/float64Wgsl.mjs), to the same bits, so several steps can be sent without waiting. The host still reads every step's displacements back and
// does its own float64 sum: its state is what it always was, and the card's copy of it must agree to the last bit.
//   k_cvert: X + d (a pinned row: its target), the velocity, the hi/lo start, the pin offsets, the planes. k_cface: each face's deformation at the
//   new start. k_cnext: the count of steps formed, which picks the pin targets.
// A plane rule is what the scene's planesAt is a function of: null, { floor: true } (the plane under each vertex at y = 0, headToHead107's) or
// { sphere: { centre, radius } } (headToHead96's spherePlanes).
import { F64_WGSL, words64 } from "../../gfx/float64Wgsl.mjs";

export const HWG = 64;
export const CHAIN_ENTRIES = ["k_cvert", "k_cface", "k_cnext"];
const FREE = 0xffffffff;
export const CHAIN_WGSL = `
struct HU { n: u32, F: u32, P: u32, rule: u32, dt: vec2u, R: vec2u, cx: vec2u, cy: vec2u, cz: vec2u, pad: vec2u };
@group(0) @binding(0) var<uniform> Q: HU;
@group(0) @binding(1) var<storage, read> st: array<u32>;
@group(0) @binding(2) var<storage, read_write> geo: array<u32>;
@group(0) @binding(3) var<storage, read> tp: array<u32>;
@group(0) @binding(4) var<storage, read> cs: array<u32>;
@group(0) @binding(5) var<storage, read_write> cd: array<u32>;
${F64_WGSL}
// cs: each face's inverse rest matrix (4 float64) | each vertex's row among the pins. cd: steps formed | 0 | the start (float64) | the pins' targets, a step after a step
fn dm(f: u32, k: u32) -> vec2u { let o = 8u * f + 2u * k; return vec2u(cs[o], cs[o + 1u]); }
fn start(i: u32) -> vec2u { return vec2u(cd[2u + 2u * i], cd[3u + 2u * i]); }
fn target_(step: u32, row: u32, q: u32) -> vec2u { let o = 2u + 6u * Q.n + 6u * Q.P * step + 6u * row + 2u * q; return vec2u(cd[o], cd[o + 1u]); }
// A float64 as the pair of float32 the step reads: the nearest, and what that leaves.
fn split(a: vec2u) -> vec2u { let hi = dto(a); return vec2u(hi, dto(dsub(a, dfrom(hi)))); }

@compute @workgroup_size(${HWG})
fn k_cvert(@builtin(global_invocation_id) gid: vec3u) {
    let v = gid.x; if (v >= Q.n) { return; }
    let row = cs[8u * Q.F + v]; let held = row != ${FREE}u; let k = cd[0]; let n = Q.n;
    var y: array<vec2u, 3>;
    for (var q = 0u; q < 3u; q++) {
        let i = 3u * v + q; let x = start(i);
        if (held) { y[q] = target_(k, row, q); } else { y[q] = dadd(x, dfrom(st[i])); }
        geo[9u * n + i] = geo[6u * n + i];
        geo[6u * n + i] = dto(ddiv(dsub(y[q], x), Q.dt));
        let s = split(y[q]); geo[i] = s.x; geo[3u * n + i] = s.y;
        if (held) { geo[12u * n + i] = dto(dsub(target_(k + 1u, row, q), y[q])); }
        cd[2u + 2u * i] = y[q].x; cd[3u + 2u * i] = y[q].y;
        if (Q.rule == 1u && q != 1u) { geo[15u * n + i] = s.x; geo[18u * n + i] = s.y; }
    }
    if (Q.rule == 2u) {
        var c = array<vec2u, 3>(Q.cx, Q.cy, Q.cz); var e: array<vec2u, 3>;
        for (var q = 0u; q < 3u; q++) { e[q] = dsub(y[q], c[q]); }
        let d = dhyp3(e[0], e[1], e[2]);
        for (var q = 0u; q < 3u; q++) {
            let i = 3u * v + q; let u = ddiv(e[q], d); let s = split(dadd(c[q], dmul(Q.R, u)));
            geo[15u * n + i] = s.x; geo[18u * n + i] = s.y; geo[21u * n + i] = dto(u);
        }
    }
}
@compute @workgroup_size(${HWG})
fn k_cface(@builtin(global_invocation_id) gid: vec3u) {
    let f = gid.x; if (f >= Q.F) { return; }
    let o = 27u * Q.n + 9u * f; let i = 3u * tp[3u * f]; let j = 3u * tp[3u * f + 1u]; let k = 3u * tp[3u * f + 2u];
    let a = dm(f, 0u); let b = dm(f, 1u); let c = dm(f, 2u); let d = dm(f, 3u); let less = vec2u(0u, 0xbff00000u);
    var aa = vec2u(0u, 0u); var bb = aa; var ab = aa;
    for (var q = 0u; q < 3u; q++) {
        let p = start(i + q); let ea = dsub(start(j + q), p); let eb = dsub(start(k + q), p);
        let f0 = dadd(dmul(ea, a), dmul(eb, c)); let f1 = dadd(dmul(ea, b), dmul(eb, d));
        geo[o + q] = dto(f0); geo[o + 3u + q] = dto(f1);
        aa = dadd(aa, dmul(f0, f0)); bb = dadd(bb, dmul(f1, f1)); ab = dadd(ab, dmul(f0, f1));
    }
    geo[o + 6u] = dto(dadd(aa, less)); geo[o + 7u] = dto(dadd(bb, less)); geo[o + 8u] = dto(ab);
}
@compute @workgroup_size(1)
fn k_cnext() { cd[0] = cd[0] + 1u; }
`;
/** The parts that never change: each face's inverse rest matrix in float64, and each vertex's row among the pins. */
export function packChain(model) {
    const F = model.faces.length / 3, cs = new Uint32Array(8 * F + model.n); cs.set(words64(model.dmInv), 0);
    let r = 0; for (let v = 0; v < model.n; v++) cs[8 * F + v] = model.pinned[v] ? r++ : FREE;
    return { data: cs, pins: r };
}
export function chainUniforms(model, pins, dt, rule) {
    const u = new Uint32Array(16), s = rule && rule.sphere;
    if (rule && !s && !rule.floor) throw new Error("nedoResidentChain: a plane rule is null, { floor: true } or { sphere: { centre, radius } }");
    u.set([model.n, model.faces.length / 3, pins, s ? 2 : rule ? 1 : 0]); u.set(words64(s ? [dt, s.radius, ...s.centre] : [dt]), 4); return u;
}
/** The rule a scene's planes follow (headToHead96's sceneOf, headToHead107's foldScene): none, the sphere it names, or the plane under each vertex. */
export const planeRuleOf = (sc) => (!sc.planesAt(sc.rest) ? null : sc.sphere ? { sphere: sc.sphere } : { floor: true });
/** Words the moving part holds for so many steps sent together. */
export const chainWords = (n, pins, steps) => 2 + 6 * n + 6 * pins * steps;
/** The moving part as the first of the steps starts: none formed, the start, every step's pin targets. */
export function packStart(X, targets, pins) {
    const n = X.length / 3, cd = new Uint32Array(chainWords(n, pins, targets.length)); cd.set(words64(X), 2);
    targets.forEach((t, k) => { if (pins) cd.set(words64(t), 2 + 6 * n + 6 * pins * k); }); return cd;
}
