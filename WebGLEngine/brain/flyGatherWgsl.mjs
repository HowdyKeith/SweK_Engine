// WebGLEngine/brain/flyGatherWgsl.mjs -- UNNUMBERED (the version is chosen at ship time). Pure: loads in node and in a page. Imports brain/flyEyeView.mjs and brain/flyEngineView.mjs and edits neither.
//
// STAGE 2 OF brain/FLY_ENGINE_VIEW_WIP.md (section 8, registered 2026-12-13 before this file existed): THE GATHER ON THE GPU. One WGSL compute pass that returns what
// flyEyeView.gatherDetail returns for the panorama flyEngineView.panoramaFromCube makes -- the fly's eye cells, from the engine's captured cube -- without building that panorama.
//
//   one thread per axis (workgroup 64). A thread runs gatherDetail's own loop for its axis (the same rows, the same columns, the same cone test, the same Gaussian weights times the row's exact
//   solid angle). Where the CPU reads a pixel of the finished panorama, the thread computes that pixel where it needs it: the mean of ss x ss sub-sample directions, each turned from the fly's frame
//   to the world by the pose rows, sent to a face and a texel by cubeBake.dirToFace's own rule (the same tie order) and floored the same way. No intermediate image, so one dispatch is enough.
//   Output, 3 f32 per axis: the cone average, the pixel count, the weight sum -- the CPU's { values, pixels, weight }.
//
//   NOT PORTED, and said so: the RGB-to-luminance step (the cube is handed in as luminance, from flyEngineView.cubeLuma). NOT TRUE of this file: that it runs inside gfx/device.js's own device; it runs
//   wherever the caller's `run` does (tools/ship/headlessGpu.mjs's runWgslComputeNative, a raw WebGPU device, in its gate). A COST THIS DESIGN CHOOSES: every panorama pixel is re-evaluated by each
//   cone that covers it (about 3), so it does roughly 7 times the lookups that building the panorama once does.
//
//   ONE DELIBERATE DIFFERENCE IN HOW A NUMBER IS WRITTEN, NONE IN WHAT IT IS: a row's solid angle is (2 pi / W)(sin(top) - sin(bottom)) on the CPU. Two near-equal sines subtracted in f32 lose about 5
//   digits, so the shader writes the same quantity as (2 pi / W) 2 cos(row centre) sin(half a row), an identity. Everything else is the CPU's expression.
//
//   THE SECOND KERNEL (GATHER_TABLES_WGSL, registered as H1 to H7 in FLY_ENGINE_VIEW_WIP.md 8.2 AFTER the first kernel's first read and BEFORE this code): the same loop with every trigonometric value taken out of the
//   kernel. The reason is the first read: on the device that gate runs on, sin and cos are good to an absolute 1.89e-4 (WGSL guarantees 2^-11) and atan2(-0, 1) is pi. The CPU computes in f64 and uploads the sine and
//   cosine of every pixel centre and sub-sample angle, each row's exact solid angle, and each axis's four loop bounds; the angle of a pixel from the axis is taken from s = 1 - dt by a series (no acos), so exp is the
//   only function the kernel calls. The first kernel is KEPT unchanged (its text is md5-pinned by the gate), so the comparison between the two is a row.
//
//   NO GPU NUMBER WAS READ WHEN THIS FILE WAS WRITTEN. What it does on a device is the gate's section 6 (brain/flyGatherWgsl-selfcheck.mjs), registered as G1 to G9.
"use strict";
import { EYE, gatherDetail } from "./flyEyeView.mjs";
import { panoramaFromCube, cubeLuma } from "./flyEngineView.mjs";

export const GATHER_WG = 64;
/** The uniform: 5 vec4 = 20 f32. [0] = (W, H, ss, N)  [1] = (fwhmDeg, cutFwhm, nAxes, 0)  [2] = f  [3] = l  [4] = u (the pose rows, fly frame to world). Integers travel as f32 (exact below 2^24). */
export const GATHER_UNIFORM_FLOATS = 20;
/** Binding numbers, shared with the runner: 0 out (read_write), 1 uniform, 2 axes (read), 3 cube luminance (read). */
export const GATHER_BINDINGS = Object.freeze({ out: 0, uniform: 1, axes: 2, luma: 3 });

/** The texel lookup both kernels share: cubeBake.dirToFace's rule and tie order, then flyEngineView.cubeSampler's floor and clamp. */
const TEXEL_WGSL = `// (world direction) -> the luminance of the nearest texel: cubeBake.dirToFace's rule and tie order, then flyEngineView.cubeSampler's floor and clamp
fn texelLuma(w: vec3<f32>, n: i32) -> f32 {
    let a = abs(w);
    var face = 0;
    var u = 0.0;
    var v = 0.0;
    if (a.x >= a.y && a.x >= a.z) {
        if (w.x > 0.0) { face = 0; u = -w.z / a.x; v = -w.y / a.x; } else { face = 1; u = w.z / a.x; v = -w.y / a.x; }
    } else if (a.y >= a.x && a.y >= a.z) {
        if (w.y > 0.0) { face = 2; u = w.x / a.y; v = w.z / a.y; } else { face = 3; u = w.x / a.y; v = -w.z / a.y; }
    } else {
        if (w.z > 0.0) { face = 4; u = w.x / a.z; v = -w.y / a.z; } else { face = 5; u = -w.x / a.z; v = -w.y / a.z; }
    }
    let i = clamp(i32(floor((u + 1.0) * 0.5 * f32(n))), 0, n - 1);
    let j = clamp(i32(floor((v + 1.0) * 0.5 * f32(n))), 0, n - 1);
    return luma[u32(face * n * n + j * n + i)];
}`;

export const GATHER_WGSL = /* wgsl */ `
@group(0) @binding(0) var<storage, read_write> outv: array<f32>;
@group(0) @binding(1) var<uniform> prm: array<vec4<f32>, 5>;
@group(0) @binding(2) var<storage, read> axes: array<f32>;
@group(0) @binding(3) var<storage, read> luma: array<f32>;

const DEG: f32 = 0.017453292519943295;
const PI: f32 = 3.141592653589793;
const LN2: f32 = 0.6931471805599453;

${TEXEL_WGSL}

// one panorama pixel (column c, row r): the mean of ss x ss sub-sample centres, panoramaFromFunction's own positions, the fly's frame turned to the world by the pose rows
fn pixelValue(c: i32, r: i32, W: i32, H: i32, ss: i32, n: i32, f: vec3<f32>, l: vec3<f32>, up: vec3<f32>) -> f32 {
    let dAz = 360.0 / f32(W);
    let dEl = 180.0 / f32(H);
    var s = 0.0;
    for (var b = 0; b < ss; b++) {
        for (var a = 0; a < ss; a++) {
            let az = (-180.0 + (f32(c) + (f32(a) + 0.5) / f32(ss)) * dAz) * DEG;
            let el = (90.0 - (f32(r) + (f32(b) + 0.5) / f32(ss)) * dEl) * DEG;
            let ce = cos(el);
            let d = vec3<f32>(ce * cos(az), -ce * sin(az), sin(el));
            s += texelLuma(d.x * f + d.y * l + d.z * up, n);
        }
    }
    return s / f32(ss * ss);
}

@compute @workgroup_size(${GATHER_WG})
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let k = gid.x;
    if (k >= u32(prm[1].z)) { return; }
    let W = i32(prm[0].x);
    let H = i32(prm[0].y);
    let ss = i32(prm[0].z);
    let nn = i32(prm[0].w);
    let fwhm = prm[1].x;
    let cutF = prm[1].y;
    let f = prm[2].xyz;
    let l = prm[3].xyz;
    let up = prm[4].xyz;
    let ax = axes[3u * k];
    let ay = axes[3u * k + 1u];
    let az = axes[3u * k + 2u];
    let dAz = 360.0 / f32(W);
    let dEl = 180.0 / f32(H);
    let thMax = cutF * fwhm * DEG;
    let cosMax = cos(thMax);
    let K = 4.0 * LN2 / ((fwhm * DEG) * (fwhm * DEG));
    let el = asin(clamp(az, -1.0, 1.0));
    let polar = abs(el) + thMax >= 0.5 * PI;
    let rTop = max(0, i32(floor((90.0 - (el + thMax) / DEG) / dEl)));
    let rBot = min(H - 1, i32(ceil((90.0 - (el - thMax) / DEG) / dEl)));
    var c0 = 0;
    var nc = W;
    if (!polar) {
        let lam = atan2(-ay, ax) / DEG;
        let half = asin(min(1.0, sin(thMax) / cos(el))) / DEG;
        c0 = i32(floor((lam - half + 180.0) / dAz)) - 1;
        nc = min(W, i32(ceil((2.0 * half) / dAz)) + 3);
    }
    var sw = 0.0;
    var sl = 0.0;
    var np = 0;
    for (var r = rTop; r <= rBot; r++) {
        let eR = (90.0 - (f32(r) + 0.5) * dEl) * DEG;
        let ce = cos(eR);
        let se = sin(eR);
        let dO = (2.0 * PI / f32(W)) * 2.0 * ce * sin(0.5 * dEl * DEG);
        for (var q = 0; q < nc; q++) {
            let c = ((c0 + q) % W + W) % W;
            let aR = (-180.0 + (f32(c) + 0.5) * dAz) * DEG;
            let dt = ce * (ax * cos(aR) - ay * sin(aR)) + az * se;
            if (dt < cosMax) { continue; }
            let th = acos(min(dt, 1.0));
            let wgt = exp(-K * th * th) * dO;
            sw += wgt;
            sl += wgt * pixelValue(c, r, W, H, ss, nn, f, l, up);
            np++;
        }
    }
    var val = 0.0;
    if (sw > 0.0) { val = sl / sw; }
    outv[3u * k] = val;
    outv[3u * k + 1u] = f32(np);
    outv[3u * k + 2u] = sw;
}
`;

// ---- the settings, the packers, the unpacker --------------------------------------------------------------------------------------------------------

/** The settings both paths take, with the CPU path's own defaults (a 1024 x 512 panorama of 2 x 2 sub-samples, the eye's FWHM and cut). Validated: the GPU path cannot throw from inside a shader. */
export function gatherSettings({ width = 1024, height = 512, ss = 2, fwhmDeg = EYE.fwhmDeg, cutFwhm = EYE.cutFwhm } = {}) {
    if (!Number.isInteger(width) || width < 4 || width > 8192) throw new Error("gatherSettings: width " + width + " -- a whole number from 4 to 8192");
    if (!Number.isInteger(height) || height < 2 || height > 8192) throw new Error("gatherSettings: height " + height + " -- a whole number from 2 to 8192");
    if (!Number.isInteger(ss) || ss < 1 || ss > 8) throw new Error("gatherSettings: ss " + ss + " -- a whole number from 1 to 8");
    if (!(fwhmDeg > 0) || !(cutFwhm > 0)) throw new Error("gatherSettings: fwhm and cut must be positive");
    return { width, height, ss, fwhmDeg, cutFwhm };
}
/** The axes as f32 (flat x, y, z, ...). */
export function packAxes(axes) {
    if (!axes || axes.length === 0 || axes.length % 3) throw new Error("packAxes: " + (axes ? axes.length : "no") + " numbers -- a flat list of unit vectors, 3 each, at least one");
    return Float32Array.from(axes);
}
/** The cube's luminance, six faces end to end, each index j * size + i (cubeBake's texel convention), as f32. */
export function packLuma(cube) {
    const N = cube.size, Y = cubeLuma(cube), out = new Float32Array(6 * N * N);
    if (Y.length !== 6) throw new Error("packLuma: " + Y.length + " faces, wanted 6");
    for (let f = 0; f < 6; f++) out.set(Y[f], f * N * N);
    return out;
}
/** The uniform (see GATHER_UNIFORM_FLOATS). */
export function packUniform(cube, P, nAxes, settings) {
    const s = gatherSettings(settings), u = new Float32Array(GATHER_UNIFORM_FLOATS);
    if (!Number.isInteger(cube.size) || cube.size < 2) throw new Error("packUniform: cube size " + cube.size);
    u.set([s.width, s.height, s.ss, cube.size], 0); u.set([s.fwhmDeg, s.cutFwhm, nAxes, 0], 4);
    u.set([P.f[0], P.f[1], P.f[2], 0], 8); u.set([P.l[0], P.l[1], P.l[2], 0], 12); u.set([P.u[0], P.u[1], P.u[2], 0], 16);
    return u;
}
/** The kernel's output as gatherDetail's triple. `pad` is whatever sits past the last axis (the caller asks for 3 spare words, and a thread past the end must not have touched them). */
export function unpackGather(raw, n) {
    const values = new Float64Array(n), pixels = new Int32Array(n), weight = new Float64Array(n);
    for (let k = 0; k < n; k++) { values[k] = raw[3 * k]; pixels[k] = Math.round(raw[3 * k + 1]); weight[k] = raw[3 * k + 2]; }
    return { values, pixels, weight, pad: Array.from(raw.slice(3 * n, 3 * n + 3)) };
}

// ---- the two paths -----------------------------------------------------------------------------------------------------------------------------------

/** THE TWIN: the CPU path, untouched. panoramaFromCube, then gatherDetail. `axes` is a flat list of unit vectors in the fly's frame. */
export function gatherCpu(cube, P, axes, settings = {}) {
    const s = gatherSettings(settings);
    const pano = panoramaFromCube(cube, P, { width: s.width, height: s.height, ss: s.ss });
    return gatherDetail(pano, axes, { fwhmDeg: s.fwhmDeg, cutFwhm: s.cutFwhm });
}
/** The GPU path through `run` (tools/ship/headlessGpu.mjs's runWgslComputeNative or a function with its signature: { code, outCount, uniforms, workgroups, inputs: [{ binding, data }] } -> { ok, values, errors, ... }).
 *  Returns { ok, reason, errors, values, pixels, weight, pad, raw, ms, adapter, wroteNothing }; on a refusal by the device `ok` is false and the arrays are empty. */
export async function gatherGpu(run, cube, P, axes, settings = {}) {
    const s = gatherSettings(settings), n = axes.length / 3, B = GATHER_BINDINGS;
    const inputs = [{ binding: B.axes, data: packAxes(axes) }, { binding: B.luma, data: packLuma(cube) }];
    const t0 = Date.now(), r = await run({ code: GATHER_WGSL, outCount: 3 * n + 3, uniforms: packUniform(cube, P, n, s), workgroups: Math.ceil(n / GATHER_WG), inputs });
    const ms = Date.now() - t0;
    if (!r || !r.ok) return { ok: false, reason: (r && r.reason) || "no result", errors: (r && r.errors) || [], values: new Float64Array(0), pixels: new Int32Array(0), weight: new Float64Array(0), pad: [], raw: [], ms, adapter: r && r.adapter, wroteNothing: false };
    const raw = Float32Array.from(r.values);
    return { ok: true, reason: "", errors: r.errors || [], ...unpackGather(raw, n), raw, ms, adapter: r.adapter, wroteNothing: !!r.wroteNothing };
}

// ============================================================================================================================================================
// THE SECOND KERNEL: no trigonometry in the shader. Registered (FLY_ENGINE_VIEW_WIP.md 8.2, H1 to H7) before this code existed.
// ============================================================================================================================================================

/** The widest cone (in degrees of cut x FWHM) the series for the angle is good for: its error is 9e-8 relative at 30 degrees and 1e-12 at 10. */
export const TABLES_MAX_CONE_DEG = 30;
/** Binding numbers of the second kernel: the first kernel's 0 to 3, then 4 the per-axis loop bounds (rTop, rBot, c0, nc as f32), 5 the tables. */
export const GATHER_TABLES_BINDINGS = Object.freeze({ out: 0, uniform: 1, axes: 2, luma: 3, range: 4, tab: 5 });

export const GATHER_TABLES_WGSL = /* wgsl */ `
@group(0) @binding(0) var<storage, read_write> outv: array<f32>;
@group(0) @binding(1) var<uniform> prm: array<vec4<f32>, 5>;
@group(0) @binding(2) var<storage, read> axes: array<f32>;
@group(0) @binding(3) var<storage, read> luma: array<f32>;
@group(0) @binding(4) var<storage, read> rng: array<f32>;
@group(0) @binding(5) var<storage, read> tab: array<f32>;

const DEG: f32 = 0.017453292519943295;
const LN2: f32 = 0.6931471805599453;

${TEXEL_WGSL}

// one panorama pixel: the mean of ss x ss sub-samples, each direction read from the tables (cos/sin of the sub-sample azimuth and elevation) and turned to the world by the pose rows
fn pixelValue(c: i32, r: i32, ss: i32, n: i32, f: vec3<f32>, l: vec3<f32>, up: vec3<f32>, oCaS: u32, oSaS: u32, oCeS: u32, oSeS: u32) -> f32 {
    var s = 0.0;
    for (var b = 0; b < ss; b++) {
        let ce = tab[oCeS + u32(r * ss + b)];
        let se = tab[oSeS + u32(r * ss + b)];
        for (var a = 0; a < ss; a++) {
            let d = vec3<f32>(ce * tab[oCaS + u32(c * ss + a)], -ce * tab[oSaS + u32(c * ss + a)], se);
            s += texelLuma(d.x * f + d.y * l + d.z * up, n);
        }
    }
    return s / f32(ss * ss);
}

@compute @workgroup_size(${GATHER_WG})
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let k = gid.x;
    if (k >= u32(prm[1].z)) { return; }
    let W = i32(prm[0].x);
    let H = i32(prm[0].y);
    let ss = i32(prm[0].z);
    let nn = i32(prm[0].w);
    let fwhm = prm[1].x;
    let cosMax = prm[1].w;
    let f = prm[2].xyz;
    let l = prm[3].xyz;
    let up = prm[4].xyz;
    let ax = axes[3u * k];
    let ay = axes[3u * k + 1u];
    let az = axes[3u * k + 2u];
    let K = 4.0 * LN2 / ((fwhm * DEG) * (fwhm * DEG));
    let rTop = i32(rng[4u * k]);
    let rBot = i32(rng[4u * k + 1u]);
    let c0 = i32(rng[4u * k + 2u]);
    let nc = i32(rng[4u * k + 3u]);
    let uW = u32(W);
    let uH = u32(H);
    let uS = u32(ss);
    let oCosAz = 0u;
    let oSinAz = uW;
    let oCosEl = 2u * uW;
    let oSinEl = 2u * uW + uH;
    let oDO = 2u * uW + 2u * uH;
    let oCaS = 2u * uW + 3u * uH;
    let oSaS = oCaS + uW * uS;
    let oCeS = oSaS + uW * uS;
    let oSeS = oCeS + uH * uS;
    var sw = 0.0;
    var sl = 0.0;
    var np = 0;
    for (var r = rTop; r <= rBot; r++) {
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
            sl += wgt * pixelValue(c, r, ss, nn, f, l, up, oCaS, oSaS, oCeS, oSeS);
            np++;
        }
    }
    var val = 0.0;
    if (sw > 0.0) { val = sl / sw; }
    outv[3u * k] = val;
    outv[3u * k + 1u] = f32(np);
    outv[3u * k + 2u] = sw;
}
`;

/** The same settings, and the series' own limit: a cone wider than TABLES_MAX_CONE_DEG is refused. */
export function gatherSettingsTables(settings = {}) {
    const s = gatherSettings(settings);
    if (s.cutFwhm * s.fwhmDeg > TABLES_MAX_CONE_DEG) throw new Error("gatherSettingsTables: a cone of " + (s.cutFwhm * s.fwhmDeg) + " degrees -- the series for the angle is good to " + TABLES_MAX_CONE_DEG);
    return s;
}
/** Where each table starts in the tables buffer, in f32 words: cosAz[W] sinAz[W] cosEl[H] sinEl[H] dO[H] then, per sub-sample, cosAzS[W ss] sinAzS[W ss] cosElS[H ss] sinElS[H ss]. */
export function tableLayout(width, height, ss) {
    const W = width, H = height, o = { cosAz: 0, sinAz: W, cosEl: 2 * W, sinEl: 2 * W + H, dO: 2 * W + 2 * H, cosAzS: 2 * W + 3 * H };
    o.sinAzS = o.cosAzS + W * ss; o.cosElS = o.sinAzS + W * ss; o.sinElS = o.cosElS + H * ss; o.total = o.sinElS + H * ss;
    return o;
}
/** The tables, in f64 then rounded once to f32: the panorama's pixel-centre and sub-sample angles (flyEyeView's own formulas) and each row's exact solid angle (flyEyeView.tables' difference of sines). */
export function packTables(settings = {}) {
    const { width: W, height: H, ss } = gatherSettingsTables(settings), L = tableLayout(W, H, ss), out = new Float32Array(L.total), DEG = Math.PI / 180, dAz = 360 / W, dEl = 180 / H;
    for (let c = 0; c < W; c++) { const a = (-180 + (c + 0.5) * dAz) * DEG; out[L.cosAz + c] = Math.cos(a); out[L.sinAz + c] = Math.sin(a); for (let q = 0; q < ss; q++) { const b = (-180 + (c + (q + 0.5) / ss) * dAz) * DEG; out[L.cosAzS + c * ss + q] = Math.cos(b); out[L.sinAzS + c * ss + q] = Math.sin(b); } }
    for (let r = 0; r < H; r++) {
        const e = (90 - (r + 0.5) * dEl) * DEG; out[L.cosEl + r] = Math.cos(e); out[L.sinEl + r] = Math.sin(e);
        out[L.dO + r] = (2 * Math.PI / W) * (Math.sin((90 - r * dEl) * DEG) - Math.sin((90 - (r + 1) * dEl) * DEG));
        for (let q = 0; q < ss; q++) { const b = (90 - (r + (q + 0.5) / ss) * dEl) * DEG; out[L.cosElS + r * ss + q] = Math.cos(b); out[L.sinElS + r * ss + q] = Math.sin(b); }
    }
    return out;
}
/** Each axis's four loop bounds, flyEyeView.gatherDetail's own expressions in f64: [rTop, rBot, c0, nc] as f32 (exact: they are whole numbers well inside 2^24). */
export function packRanges(axes, settings = {}) {
    const { width: W, height: H, fwhmDeg, cutFwhm } = gatherSettingsTables(settings), n = axes.length / 3, out = new Float32Array(4 * n), DEG = Math.PI / 180, dEl = 180 / H, dAz = 360 / W, thMax = cutFwhm * fwhmDeg * DEG;
    const clamp1 = (x) => Math.max(-1, Math.min(1, x));
    for (let k = 0; k < n; k++) {
        const ax = axes[3 * k], ay = axes[3 * k + 1], az = axes[3 * k + 2], el = Math.asin(clamp1(az)), polar = Math.abs(el) + thMax >= Math.PI / 2;
        const rTop = Math.max(0, Math.floor((90 - (el + thMax) / DEG) / dEl)), rBot = Math.min(H - 1, Math.ceil((90 - (el - thMax) / DEG) / dEl));
        let c0 = 0, nc = W;
        if (!polar) { const lam = Math.atan2(-ay, ax) / DEG, half = Math.asin(Math.sin(thMax) / Math.cos(el)) / DEG; c0 = Math.floor((lam - half + 180) / dAz) - 1; nc = Math.min(W, Math.ceil((2 * half) / dAz) + 3); }
        out.set([rTop, rBot, c0, nc], 4 * k);
    }
    return out;
}
/** The uniform of the second kernel: the first's, with cos(cone radius) (in f64, then rounded once) in the slot the first kernel leaves 0. */
export function packUniformTables(cube, P, nAxes, settings) {
    const s = gatherSettingsTables(settings), u = packUniform(cube, P, nAxes, s);
    u[7] = Math.cos(s.cutFwhm * s.fwhmDeg * Math.PI / 180);
    return u;
}
/** The second kernel through `run`, as gatherGpu is the first: the same return shape. */
export async function gatherGpuTables(run, cube, P, axes, settings = {}) {
    const s = gatherSettingsTables(settings), n = axes.length / 3, B = GATHER_TABLES_BINDINGS;
    const inputs = [{ binding: B.axes, data: packAxes(axes) }, { binding: B.luma, data: packLuma(cube) }, { binding: B.range, data: packRanges(axes, s) }, { binding: B.tab, data: packTables(s) }];
    const t0 = Date.now(), r = await run({ code: GATHER_TABLES_WGSL, outCount: 3 * n + 3, uniforms: packUniformTables(cube, P, n, s), workgroups: Math.ceil(n / GATHER_WG), inputs });
    const ms = Date.now() - t0;
    if (!r || !r.ok) return { ok: false, reason: (r && r.reason) || "no result", errors: (r && r.errors) || [], values: new Float64Array(0), pixels: new Int32Array(0), weight: new Float64Array(0), pad: [], raw: [], ms, adapter: r && r.adapter, wroteNothing: false };
    const raw = Float32Array.from(r.values);
    return { ok: true, reason: "", errors: r.errors || [], ...unpackGather(raw, n), raw, ms, adapter: r.adapter, wroteNothing: !!r.wroteNothing };
}
