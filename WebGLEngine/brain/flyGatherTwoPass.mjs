// WebGLEngine/brain/flyGatherTwoPass.mjs -- UNNUMBERED (the version is chosen at ship time). Pure: loads in node and in a page. Imports brain/flyGatherWgsl.mjs and brain/flyEngineView.mjs and edits neither.
//
// STAGE 2d OF brain/FLY_ENGINE_VIEW_WIP.md (section 14, registered 2026-12-13 before this file existed): THE GATHER IN TWO PASSES, THE PANORAMA ONCE AND THEN THE CONES.
// Section 9.6 read the rig's GPU: one dispatch of either gather kernel costs 22 to 25 ms, and both of them run one thread per axis (24 workgroups of 64 for 1515 axes), each thread walking its cone serially and
// recomputing every panorama pixel the cone covers (about 7 times the lookups that building the panorama once does). This file is the other shape, in three kernels that all take the table kernel's tables, loop bounds and uniform
// (flyGatherWgsl.packTables, packRanges, packUniformTables), so there is one copy of every number the CPU path's f64 wrote:
//
//   PASS 1, THE PANORAMA (PANO_WGSL)      one thread per panorama pixel, a 2D dispatch of (ceil(W / 64), H) workgroups: the mean of ss x ss sub-samples, each direction from the tables, turned to the world by the pose rows, sent to
//                                         a texel by the table kernel's own texelLuma (the text is cut out of GATHER_TABLES_WGSL at load, so it is one copy). Writes W x H f32, panoramaFromCube's pixel by pixel.
//   PASS 2, PARALLEL (GATHER2_PAR_WGSL)   one workgroup of 64 threads per axis (a dispatch of n workgroups: n at most 65535, refused beyond). Thread t takes rows rTop + t, rTop + t + 64, ...; each sums its rows' cone pixels
//                                         (the table kernel's cone test, series for the angle and Gaussian times the row's exact solid angle, the value read from pass 1's buffer), and a tree reduction in workgroup memory (a fixed order, so the
//                                         same words every run) gives the axis's value, pixel count and weight sum.
//   PASS 2, SERIAL (GATHER2_SER_WGSL)     the table kernel's loop, a thread per axis, reading the panorama in place of recomputing the pixel. It exists to separate the two things the parallel one changes: it has the fewer lookups and none of the
//                                         new threads.
//
// Output, 3 f32 per axis: the cone average, the pixel count, the weight sum (the CPU's { values, pixels, weight }), so flyGatherWgsl.unpackGather reads it; the caller asks for 3 spare words and no thread writes past the last axis.
//
// NOT HERE: a device (tools/ship/flyGatherTwoPass.mjs makes one and runs these), the RGB-to-luminance step (the cube comes in as luminance, as the other kernels take it), the 30 degree limit on a cone is the table kernel's and applies.
// NO GPU NUMBER WAS READ WHEN THIS FILE WAS WRITTEN. What it does on a device is the gate's (tools/ship/flyGatherTwoPass-selfcheck.mjs), registered as T1 to T8 and W1 to W8.
"use strict";
import * as G from "./flyGatherWgsl.mjs";
import * as V from "./flyEngineView.mjs";

/** The workgroup size of all three kernels, and the width of the parallel kernel's reduction. */
export const TWOPASS_WG = 64;
/** A dispatch has at most 65535 workgroups in one dimension; the parallel kernel is one per axis. */
export const TWOPASS_MAX_AXES = 65535;
/** Binding numbers of pass 1: the panorama it writes, the uniform, the cube's luminance and the tables. */
export const PANO_BINDINGS = Object.freeze({ pano: 0, uniform: 1, luma: 3, tab: 5 });
/** Binding numbers of pass 2 (either variant): the table kernel's, with the panorama it reads at 6. */
export const GATHER2_BINDINGS = Object.freeze({ out: 0, uniform: 1, axes: 2, range: 4, tab: 5, pano: 6 });
export const GATHER2_VARIANTS = Object.freeze(["parallel", "serial"]);

/** The texel helper, cut out of the table kernel's text (from its comment to the function's closing brace) so there is one copy of the face rule. Throws at load if the text is not where it was. */
function texelText() {
    const src = G.GATHER_TABLES_WGSL, i0 = src.indexOf("// (world direction) -> the luminance of the nearest texel"), i1 = i0 < 0 ? -1 : src.indexOf("\n}", i0);
    if (i0 < 0 || i1 < 0 || !src.slice(i0, i1).includes("fn texelLuma(")) throw new Error("flyGatherTwoPass: the texel helper is not in GATHER_TABLES_WGSL where it was");
    return src.slice(i0, i1 + 2);
}
const TEXEL_WGSL = texelText();

export const PANO_WGSL = /* wgsl */ `
@group(0) @binding(0) var<storage, read_write> pano: array<f32>;
@group(0) @binding(1) var<uniform> prm: array<vec4<f32>, 5>;
@group(0) @binding(3) var<storage, read> luma: array<f32>;
@group(0) @binding(5) var<storage, read> tab: array<f32>;

${TEXEL_WGSL}

@compute @workgroup_size(${TWOPASS_WG})
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let W = i32(prm[0].x);
    let H = i32(prm[0].y);
    let c = i32(gid.x);
    let r = i32(gid.y);
    if (c >= W || r >= H) { return; }
    let ss = i32(prm[0].z);
    let nn = i32(prm[0].w);
    let f = prm[2].xyz;
    let l = prm[3].xyz;
    let up = prm[4].xyz;
    let uW = u32(W);
    let uH = u32(H);
    let uS = u32(ss);
    let oCaS = 2u * uW + 3u * uH;
    let oSaS = oCaS + uW * uS;
    let oCeS = oSaS + uW * uS;
    let oSeS = oCeS + uH * uS;
    var s = 0.0;
    for (var b = 0; b < ss; b++) {
        let ce = tab[oCeS + u32(r * ss + b)];
        let se = tab[oSeS + u32(r * ss + b)];
        for (var a = 0; a < ss; a++) {
            let d = vec3<f32>(ce * tab[oCaS + u32(c * ss + a)], -ce * tab[oSaS + u32(c * ss + a)], se);
            s += texelLuma(d.x * f + d.y * l + d.z * up, nn);
        }
    }
    pano[u32(r * W + c)] = s / f32(ss * ss);
}
`;

/** The bindings and constants both pass-2 variants share. */
const HEAD2_WGSL = `
@group(0) @binding(0) var<storage, read_write> outv: array<f32>;
@group(0) @binding(1) var<uniform> prm: array<vec4<f32>, 5>;
@group(0) @binding(2) var<storage, read> axes: array<f32>;
@group(0) @binding(4) var<storage, read> rng: array<f32>;
@group(0) @binding(5) var<storage, read> tab: array<f32>;
@group(0) @binding(6) var<storage, read> pano: array<f32>;

const DEG: f32 = 0.017453292519943295;
const LN2: f32 = 0.6931471805599453;
`;
/** What an axis's thread or workgroup reads before its loop: the axis, the Gaussian's constant, the loop bounds and the tables' offsets (the table kernel's own lines). */
const SETUP2_WGSL = `
    let W = i32(prm[0].x);
    let fwhm = prm[1].x;
    let cosMax = prm[1].w;
    let ax = axes[3u * k];
    let ay = axes[3u * k + 1u];
    let az = axes[3u * k + 2u];
    let K = 4.0 * LN2 / ((fwhm * DEG) * (fwhm * DEG));
    let rTop = i32(rng[4u * k]);
    let rBot = i32(rng[4u * k + 1u]);
    let c0 = i32(rng[4u * k + 2u]);
    let nc = i32(rng[4u * k + 3u]);
    let uW = u32(W);
    let uH = u32(prm[0].y);
    let oCosAz = 0u;
    let oSinAz = uW;
    let oCosEl = 2u * uW;
    let oSinEl = 2u * uW + uH;
    let oDO = 2u * uW + 2u * uH;
    var sw = 0.0;
    var sl = 0.0;
    var np = 0;`;
/** One row's cone pixels, summed (the table kernel's inner loop with the panorama's value read in place of pixelValue). */
const ROW2_WGSL = `
        let ce = tab[oCosEl + u32(r)];
        let se = tab[oSinEl + u32(r)];
        let dO = tab[oDO + u32(r)];
        for (var q = 0; q < nc; q++) {
            let c = ((c0 + q) % W + W) % W;
            let dt = ce * (ax * tab[oCosAz + u32(c)] - ay * tab[oSinAz + u32(c)]) + az * se;
            if (dt < cosMax) { continue; }
            let s1 = max(1.0 - dt, 0.0);
            let th2 = s1 * (2.0 + s1 * (1.0 / 3.0 + s1 * (4.0 / 45.0 + s1 * (1.0 / 35.0 + s1 * (16.0 / 1575.0)))));
            let wgt = exp(-K * th2) * dO;
            sw += wgt;
            sl += wgt * pano[u32(r * W + c)];
            np++;
        }`;

export const GATHER2_PAR_WGSL = /* wgsl */ `${HEAD2_WGSL}
var<workgroup> wsw: array<f32, ${TWOPASS_WG}>;
var<workgroup> wsl: array<f32, ${TWOPASS_WG}>;
var<workgroup> wnp: array<f32, ${TWOPASS_WG}>;

@compute @workgroup_size(${TWOPASS_WG})
fn main(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_index) t: u32) {
    let k = wid.x;${SETUP2_WGSL}
    for (var r = rTop + i32(t); r <= rBot; r += ${TWOPASS_WG}) {${ROW2_WGSL}
    }
    wsw[t] = sw;
    wsl[t] = sl;
    wnp[t] = f32(np);
    workgroupBarrier();
    for (var h = ${TWOPASS_WG / 2}u; h > 0u; h = h >> 1u) {
        if (t < h) {
            wsw[t] += wsw[t + h];
            wsl[t] += wsl[t + h];
            wnp[t] += wnp[t + h];
        }
        workgroupBarrier();
    }
    if (t == 0u) {
        var val = 0.0;
        if (wsw[0] > 0.0) { val = wsl[0] / wsw[0]; }
        outv[3u * k] = val;
        outv[3u * k + 1u] = wnp[0];
        outv[3u * k + 2u] = wsw[0];
    }
}
`;

export const GATHER2_SER_WGSL = /* wgsl */ `${HEAD2_WGSL}
@compute @workgroup_size(${TWOPASS_WG})
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let k = gid.x;
    if (k >= u32(prm[1].z)) { return; }${SETUP2_WGSL}
    for (var r = rTop; r <= rBot; r++) {${ROW2_WGSL}
    }
    var val = 0.0;
    if (sw > 0.0) { val = sl / sw; }
    outv[3u * k] = val;
    outv[3u * k + 1u] = f32(np);
    outv[3u * k + 2u] = sw;
}
`;

// ---- the settings, the inputs, the dispatch sizes ------------------------------------------------------------------------------------------------------------

/** The table kernel's settings (a cone wider than its series' limit is refused), and a number of axes the parallel dispatch can take. */
export function twoPassSettings(settings = {}) { return G.gatherSettingsTables(settings); }
/** Pass 1's inputs: the cube's luminance and the tables. */
export function packPanoInputs(cube, settings = {}) {
    const s = twoPassSettings(settings);
    return [{ binding: PANO_BINDINGS.luma, data: G.packLuma(cube) }, { binding: PANO_BINDINGS.tab, data: G.packTables(s) }];
}
/** Pass 2's inputs (the panorama is the device's own buffer, written by pass 1): the axes, each axis's loop bounds, the tables. Refuses more axes than a dispatch of one workgroup each can carry. */
export function packGather2Inputs(axes, settings = {}) {
    const s = twoPassSettings(settings), n = axes.length / 3;
    if (n > TWOPASS_MAX_AXES) throw new Error("packGather2Inputs: " + n + " axes -- the parallel kernel is one workgroup per axis, at most " + TWOPASS_MAX_AXES);
    return [{ binding: GATHER2_BINDINGS.axes, data: G.packAxes(axes) }, { binding: GATHER2_BINDINGS.range, data: G.packRanges(axes, s) }, { binding: GATHER2_BINDINGS.tab, data: G.packTables(s) }];
}
/** The one uniform both passes read: the table kernel's (cos of the cone radius in slot 7). */
export function packUniformTwoPass(cube, P, nAxes, settings = {}) { return G.packUniformTables(cube, P, nAxes, twoPassSettings(settings)); }
/** The pass-1 dispatch, in workgroups: a thread a column across, a row a workgroup down. */
export function panoDispatch(settings = {}) { const s = twoPassSettings(settings); return [Math.ceil(s.width / TWOPASS_WG), s.height, 1]; }
/** The number of f32 words the panorama buffer holds. */
export function panoWords(settings = {}) { const s = twoPassSettings(settings); return s.width * s.height; }
/** The pass-2 dispatch in workgroups: the parallel kernel one per axis, the serial one a thread per axis. */
export function gather2Dispatch(n, variant) {
    if (!Number.isInteger(n) || n < 1) throw new Error("gather2Dispatch: " + n + " axes -- a whole number, at least 1");
    if (variant === "parallel") { if (n > TWOPASS_MAX_AXES) throw new Error("gather2Dispatch: " + n + " axes -- at most " + TWOPASS_MAX_AXES + " for one workgroup each"); return [n, 1, 1]; }
    if (variant === "serial") return [Math.ceil(n / TWOPASS_WG), 1, 1];
    throw new Error("gather2Dispatch: variant " + JSON.stringify(variant) + " -- one of " + GATHER2_VARIANTS.join(", "));
}
/** The pass-2 kernel's text for a variant. */
export function gather2Code(variant) {
    if (variant === "parallel") return GATHER2_PAR_WGSL;
    if (variant === "serial") return GATHER2_SER_WGSL;
    throw new Error("gather2Code: variant " + JSON.stringify(variant) + " -- one of " + GATHER2_VARIANTS.join(", "));
}

// ---- the twins and the comparison ---------------------------------------------------------------------------------------------------------------------------

/** THE TWINS: the CPU path's panorama (f64) and its gather, untouched. */
export function panoramaCpu(cube, P, settings = {}) {
    const s = twoPassSettings(settings);
    return V.panoramaFromCube(cube, P, { width: s.width, height: s.height, ss: s.ss });
}
export const gatherCpu = G.gatherCpu;
/**
 * How pass 1's panorama sits against the CPU's, pixel by pixel: { n, over (the pixels differing by more than `thr`, absolute, luminance 0 to 1), maxDiff, worst (the index of the largest difference), overFrac }.
 * Refuses lists of different lengths. NaN in either is a difference of infinity (a kernel that wrote nothing must not read as agreeing).
 */
export function panoDifference(gpu, cpu, thr = 1e-5) {
    if (gpu.length !== cpu.length) throw new Error("panoDifference: " + gpu.length + " pixels against " + cpu.length);
    let over = 0, maxDiff = 0, worst = 0;
    for (let k = 0; k < gpu.length; k++) {
        const d = Math.abs(gpu[k] - cpu[k]), e = Number.isNaN(d) ? Infinity : d;
        if (e > thr) over++;
        if (e > maxDiff) { maxDiff = e; worst = k; }
    }
    return { n: gpu.length, over, overFrac: over / Math.max(1, gpu.length), maxDiff, worst };
}
