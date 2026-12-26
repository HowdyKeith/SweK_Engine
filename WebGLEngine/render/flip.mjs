// WebGLEngine/render/flip.mjs -- UNNUMBERED. LDR-FLIP, a perceptual difference between two pictures, in plain JavaScript.
//
// The method is Andersson, Nilsson, Akenine-Moller, Oskarsson, Astrom and Fairchild, "FLIP: A Difference Evaluator for Alternating Images" (2020): what an observer notices when two pictures are flipped back and forth
// in one place. The constants and the order of operations follow NVIDIA's reference implementation (NVlabs/flip, src/cpp/FLIP.h, BSD-3-Clause, Copyright (c) 2020-2025 NVIDIA CORPORATION & AFFILIATES), which was read
// and not copied; its separable form of the filters is used. The gate render/flip-selfcheck.mjs holds this file to the numbers NVIDIA's own flip-evaluator 1.7 gives on the same pictures.
//
// 0 is the same picture, 1 the most different; it is per pixel, and the mean is the usual single figure. Inputs are 8-bit sRGB, RGB or RGBA (alpha ignored).
"use strict";

export const PPD = 0.7 * (3840 / 0.7) * (Math.PI / 180);      // pixels per degree at the reference tool's default: a 0.7 m wide, 3840 pixel screen seen from 0.7 m -- about 67
const GQC = 0.7, GPC = 0.4, GPT = 0.95, GW = 0.082, GQF = 0.5;
const M = [10135552 / 24577794, 8788810 / 24577794, 4435075 / 24577794, 2613072 / 12288897, 8788810 / 12288897, 887015 / 12288897, 1425312 / 73733382, 8788810 / 73733382, 70074185 / 73733382];   // linear sRGB to XYZ
const I = [3.241003275, -1.537398934, -0.498615861, -0.969224334, 1.875930071, 0.041554224, 0.055639423, -0.204011202, 1.057148933];   // and back
const WX = M[0] + M[1] + M[2], WY = M[3] + M[4] + M[5], WZ = M[6] + M[7] + M[8];   // the white both spaces are relative to: linear (1, 1, 1)
const LIN = Float64Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const CUBE = (6 / 29) ** 3, FAC = 1 / (3 * (6 / 29) ** 2), T = 4 / 29, lab = (v) => (v > CUBE ? Math.cbrt(v) : FAC * v + T), clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Linear RGB to Hunt-adjusted CIELab, into o[0..2]. */
function huntLab(r, g, b, o) {
    const x = lab((M[0] * r + M[1] * g + M[2] * b) / WX), y = lab((M[3] * r + M[4] * g + M[5] * b) / WY), z = lab((M[6] * r + M[7] * g + M[8] * b) / WZ), L = 116 * y - 16;
    o[0] = L; o[1] = 0.01 * L * 500 * (x - y); o[2] = 0.01 * L * 200 * (y - z);
}
const CMAX = (() => { const a = [0, 0, 0], b = [0, 0, 0]; huntLab(0, 1, 0, a); huntLab(0, 0, 1, b); return (Math.abs(a[0] - b[0]) + Math.hypot(a[1] - b[1], a[2] - b[2])) ** GQC; })();

/** The one-dimensional filters at `ppd`: { cy, cx, z1, z2 } for contrast sensitivity and { g, d, dd } for edges and points. */
export function filters(ppd = PPD) {
    const P2 = Math.PI * Math.PI, R = Math.ceil(3 * Math.sqrt(0.04 / (2 * P2)) * ppd), at = (f) => Float64Array.from({ length: 2 * R + 1 }, (_, i) => f(((i - R) / ppd) ** 2)), sum = (a) => a.reduce((x, y) => x + y, 0);
    const G = (a, b) => at((x2) => a * Math.sqrt(Math.PI / b) * Math.exp(-P2 * x2 / b)), S = (a, b) => at((x2) => Math.sqrt(a * Math.sqrt(Math.PI / b)) * Math.exp(-P2 * x2 / b)), cy = G(1, 0.0047), cx = G(1, 0.0053), z1 = S(34.1, 0.04), z2 = S(13.5, 0.025);
    const n1 = sum(cy), n2 = sum(cx), nz = Math.hypot(sum(z1), sum(z2)), sd = 0.5 * GW * ppd, F = Math.ceil(3 * sd), line = (f) => Float64Array.from({ length: 2 * F + 1 }, (_, i) => f(i - F));
    const g = line((x) => Math.exp(-(x * x) / (2 * sd * sd))), d = line((x) => -x * Math.exp(-(x * x) / (2 * sd * sd))), dd = line((x) => (x * x / (sd * sd) - 1) * Math.exp(-(x * x) / (2 * sd * sd)));
    const each = (a) => { let p = 0, n = 0; for (const v of a) if (v > 0) p += v; else n -= v; return a.map((v) => v / (v > 0 ? p : n)); };
    return { R, F, cy: cy.map((v) => v / n1), cx: cx.map((v) => v / n2), z1: z1.map((v) => v / nz), z2: z2.map((v) => v / nz), g: g.map((v) => v / sum(g)), d: each(d), dd: each(dd) };
}

/** src filtered along one axis with the edge pixels repeated: out[i] = sum k[j] * src[i + (j - r)]. */
function pass(src, w, h, k, horizontal, out) {
    const r = (k.length - 1) >> 1;
    if (horizontal) for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) { let s = 0; if (x >= r && x < w - r) for (let j = 0, p = o + x - r; j < k.length; j++, p++) s += k[j] * src[p]; else for (let j = 0; j < k.length; j++) { const q = x + j - r; s += k[j] * src[o + (q < 0 ? 0 : q >= w ? w - 1 : q)]; } out[o + x] = s; } }
    else for (let y = 0; y < h; y++) { const o = y * w; out.fill(0, o, o + w); for (let j = 0; j < k.length; j++) { const q = y + j - r, p = (q < 0 ? 0 : q >= h ? h - 1 : q) * w, c = k[j]; for (let x = 0; x < w; x++) out[o + x] += c * src[p + x]; } }
    return out;
}

/** Everything FLIP needs from one picture, so that a reference is worked out once: { w, h, ppd, lab: 3 planes, edge, point }. `ch` is 3 or 4. */
export function prepare(px, w, h, { ch = px.length / (w * h), ppd = PPD } = {}) {
    if (px.length !== w * h * ch || (ch !== 3 && ch !== 4)) throw new Error(`flip: ${px.length} values is not ${w}x${h} in RGB or RGBA`);
    const n = w * h, f = filters(ppd), Y = new Float32Array(n), X = new Float32Array(n), Z = new Float32Array(n), t = new Float32Array(n), mk = () => new Float32Array(n);
    for (let i = 0, p = 0; i < n; i++, p += ch) { const r = LIN[px[p]], g = LIN[px[p + 1]], b = LIN[px[p + 2]], x = (M[0] * r + M[1] * g + M[2] * b) / WX, y = (M[3] * r + M[4] * g + M[5] * b) / WY, z = (M[6] * r + M[7] * g + M[8] * b) / WZ; Y[i] = y; X[i] = x - y; Z[i] = y - z; }
    // edges and points, on luminance (0 to 1): first and second derivatives of a Gaussian across, the Gaussian along
    const edge = mk(), point = mk(), a = mk(), b = mk();
    pass(pass(Y, w, h, f.d, true, t), w, h, f.g, false, a); pass(Y, w, h, f.g, true, t); pass(t, w, h, f.d, false, b); for (let i = 0; i < n; i++) edge[i] = Math.hypot(a[i], b[i]);
    pass(t, w, h, f.dd, false, b); pass(pass(Y, w, h, f.dd, true, t), w, h, f.g, false, a); for (let i = 0; i < n; i++) point[i] = Math.hypot(a[i], b[i]);
    // contrast sensitivity: what is left of each opponent channel at this distance. The scales 116, 500, 200 and the offset -16 of YCxCz cancel, because every filter sums to one.
    const cy = pass(pass(Y, w, h, f.cy, true, t), w, h, f.cy, false, mk()), cx = pass(pass(X, w, h, f.cx, true, t), w, h, f.cx, false, mk());
    pass(pass(Z, w, h, f.z1, true, t), w, h, f.z1, false, a); pass(pass(Z, w, h, f.z2, true, t), w, h, f.z2, false, b);
    const o = [0, 0, 0];
    for (let i = 0; i < n; i++) { const y = cy[i], x = (y + cx[i]) * WX, z = (y - a[i] - b[i]) * WZ, yy = y * WY; huntLab(clamp01(I[0] * x + I[1] * yy + I[2] * z), clamp01(I[3] * x + I[4] * yy + I[5] * z), clamp01(I[6] * x + I[7] * yy + I[8] * z), o); cy[i] = o[0]; cx[i] = o[1]; Z[i] = o[2]; }
    return { w, h, ppd, lab: [cy, cx, Z], edge, point };
}

/** FLIP between two prepared pictures: { mean, map } (map only when asked for). */
export function flipOf(ref, test, { map = false } = {}) {
    if (ref.w !== test.w || ref.h !== test.h || ref.ppd !== test.ppd) throw new Error("flip: the two pictures differ in size or viewing distance");
    const n = ref.w * ref.h, out = map ? new Float32Array(n) : null, pc = GPC * CMAX, [L0, a0, b0] = ref.lab, [L1, a1, b1] = test.lab; let s = 0;
    for (let i = 0; i < n; i++) {
        let c = (Math.abs(L0[i] - L1[i]) + Math.hypot(a0[i] - a1[i], b0[i] - b1[i])) ** GQC; c = c < pc ? c * GPT / pc : GPT + ((c - pc) / (CMAX - pc)) * (1 - GPT);
        const e = (Math.max(Math.abs(ref.edge[i] - test.edge[i]), Math.abs(ref.point[i] - test.point[i])) * Math.SQRT1_2) ** GQF, v = c ** (1 - e); s += v; if (out) out[i] = v;
    }
    return { mean: s / n, map: out };
}
/** Mean FLIP of two 8-bit sRGB pictures. */
export const flip = (a, b, w, h, o = {}) => flipOf(prepare(a, w, h, o), prepare(b, w, h, o)).mean;
