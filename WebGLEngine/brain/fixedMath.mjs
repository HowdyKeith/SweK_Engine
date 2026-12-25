// WebGLEngine/brain/fixedMath.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyPlume-selfcheck.mjs (pure).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 19 (committed at 81f543b47, before this file existed).
//
// FIXED ARITHMETIC: THE SAME BITS IN NODE AND IN THE BROWSER (19.2). Math.sin, Math.cos and Math.log may differ in their last bits between JavaScript engines (stage 8's ORIENT missed on such
// bits, 16.8), so the plume model takes its transcendentals from here.
//   * SIN AND COS IN DEGREES (sincosDeg, sincosDegInto, sinDeg, cosDeg): the angle is reduced to [0, 360), then to [-45, 45] about the nearest multiple of 90 (that subtraction is exact), turned to
//     radians by one product, and given to the kernels below.
//   * THE KERNELS (kernelSin, kernelCos): FreeBSD msun's __kernel_sin and __kernel_cos (lib/msun/src/k_sin.c, k_cos.c) with no tail (y = 0), on [-pi/4, pi/4].
//   * LOG (logFixed): FreeBSD msun's log (lib/msun/src/e_log.c), its words read and written through a DataView.
//   * THE STREAMS (splitmix32, xoshiro128ss, streamOf, recordingStream, replayStream): xoshiro128** (Blackman and Vigna's, public domain) seeded by a 32-bit splitmix; uniforms of 53 bits from two 32-bit
//     draws; normals by Marsaglia's polar method, with logFixed.
// Only + - * /, Math.sqrt, Math.floor, Math.abs, comparisons and 32-bit integer operations (Math.imul, shifts, xor, or, and): no Math.sin, cos, log, exp, pow, round or random. Pure: no import.
//
// The kernels and logFixed are ports of FreeBSD's lib/msun/src/k_sin.c, k_cos.c and e_log.c, which carry this notice:
// ====================================================
// Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
//
// Developed at SunSoft, a Sun Microsystems, Inc. business.
// Permission to use, copy, modify, and distribute this
// software is freely granted, provided that this notice
// is preserved.
// ====================================================
"use strict";

// ---- the kernels (k_sin.c, k_cos.c) ----------------------------------------------------------------------------------------------------------------------
const S1 = -1.66666666666666324348e-01, /* 0xBFC55555, 0x55555549 */
    S2 = 8.33333333332248946124e-03, /* 0x3F811111, 0x1110F8A6 */
    S3 = -1.98412698298579493134e-04, /* 0xBF2A01A0, 0x19C161D5 */
    S4 = 2.75573137070700676789e-06, /* 0x3EC71DE3, 0x57B1FE7D */
    S5 = -2.50507602534068634195e-08, /* 0xBE5AE5E6, 0x8A2B9CEB */
    S6 = 1.58969099521155010221e-10; /* 0x3DE5D93A, 0x5ACFD57C */
const C1 = 4.16666666666666019037e-02, /* 0x3FA55555, 0x5555554C */
    C2 = -1.38888888888741095749e-03, /* 0xBF56C16C, 0x16C15177 */
    C3 = 2.48015872894767294178e-05, /* 0x3EFA01A0, 0x19CB1590 */
    C4 = -2.75573143513906633035e-07, /* 0xBE927E4F, 0x809C52AD */
    C5 = 2.08757232129817482790e-09, /* 0x3E21EE9E, 0xBDB4B1C4 */
    C6 = -1.13596475577881948265e-11; /* 0xBDA8FAE9, 0xBE8838D4 */
/** The constants with the words their source gives them (the gate holds each double to its words). */
export const KERNEL_WORDS = Object.freeze([
    ["S1", S1, 0xBFC55555, 0x55555549], ["S2", S2, 0x3F811111, 0x1110F8A6], ["S3", S3, 0xBF2A01A0, 0x19C161D5], ["S4", S4, 0x3EC71DE3, 0x57B1FE7D], ["S5", S5, 0xBE5AE5E6, 0x8A2B9CEB],
    ["S6", S6, 0x3DE5D93A, 0x5ACFD57C], ["C1", C1, 0x3FA55555, 0x5555554C], ["C2", C2, 0xBF56C16C, 0x16C15177], ["C3", C3, 0x3EFA01A0, 0x19CB1590], ["C4", C4, 0xBE927E4F, 0x809C52AD],
    ["C5", C5, 0x3E21EE9E, 0xBDB4B1C4], ["C6", C6, 0xBDA8FAE9, 0xBE8838D4]]);

/** sin(x) for |x| <= pi/4 (k_sin.c with y = 0, iy = 0). */
export function kernelSin(x) {
    const z = x * x, w = z * z, r = S2 + z * (S3 + z * S4) + z * w * (S5 + z * S6), v = z * x;
    return x + v * (S1 + z * r);
}
/** cos(x) for |x| <= pi/4 (k_cos.c with y = 0). */
export function kernelCos(x) {
    const z = x * x, w = z * z, r = z * (C1 + z * (C2 + z * C3)) + w * w * (C4 + z * (C5 + z * C6)), hz = 0.5 * z, u = 1 - hz;
    return u + (((1 - u) - hz) + (z * r - x * 0));
}

// ---- sin and cos in degrees ------------------------------------------------------------------------------------------------------------------------------
const RAD = Math.PI / 180;
/** [sin, cos] of `deg` degrees, written into out (a Float64Array(2) or an array); returns out. */
export function sincosDegInto(deg, out) {
    const a = deg - 360 * Math.floor(deg / 360), q = Math.floor(a / 90 + 0.5), r = (a - 90 * q) * RAD, s = kernelSin(r), c = kernelCos(r);
    switch (q & 3) {
        case 0: out[0] = s; out[1] = c; break;
        case 1: out[0] = c; out[1] = -s; break;
        case 2: out[0] = -s; out[1] = -c; break;
        default: out[0] = -c; out[1] = s;
    }
    if (!(a === a)) { out[0] = NaN; out[1] = NaN; }   // a NaN or infinite angle
    return out;
}
/** [sin, cos] of `deg` degrees, as a new array. */
export const sincosDeg = (deg) => sincosDegInto(deg, [0, 0]);
const SC = new Float64Array(2);
/** sin of `deg` degrees. */
export const sinDeg = (deg) => sincosDegInto(deg, SC)[0];
/** cos of `deg` degrees. */
export const cosDeg = (deg) => sincosDegInto(deg, SC)[1];

// ---- log (e_log.c) ---------------------------------------------------------------------------------------------------------------------------------------
const ln2_hi = 6.93147180369123816490e-01, /* 3fe62e42 fee00000 */
    ln2_lo = 1.90821492927058770002e-10, /* 3dea39ef 35793c76 */
    two54 = 1.80143985094819840000e+16, /* 43500000 00000000 */
    Lg1 = 6.666666666666735130e-01, /* 3FE55555 55555593 */
    Lg2 = 3.999999999940941908e-01, /* 3FD99999 9997FA04 */
    Lg3 = 2.857142874366239149e-01, /* 3FD24924 94229359 */
    Lg4 = 2.222219843214978396e-01, /* 3FCC71C5 1D8E78AF */
    Lg5 = 1.818357216161805012e-01, /* 3FC74664 96CB03DE */
    Lg6 = 1.531383769920937332e-01, /* 3FC39A09 D078C69F */
    Lg7 = 1.479819860511658591e-01; /* 3FC2F112 DF3E5244 */
/** The log's constants with their words (the gate holds each double to its words). */
export const LOG_WORDS = Object.freeze([
    ["ln2_hi", ln2_hi, 0x3fe62e42, 0xfee00000], ["ln2_lo", ln2_lo, 0x3dea39ef, 0x35793c76], ["two54", two54, 0x43500000, 0x00000000], ["Lg1", Lg1, 0x3FE55555, 0x55555593],
    ["Lg2", Lg2, 0x3FD99999, 0x9997FA04], ["Lg3", Lg3, 0x3FD24924, 0x94229359], ["Lg4", Lg4, 0x3FCC71C5, 0x1D8E78AF], ["Lg5", Lg5, 0x3FC74664, 0x96CB03DE], ["Lg6", Lg6, 0x3FC39A09, 0xD078C69F],
    ["Lg7", Lg7, 0x3FC2F112, 0xDF3E5244]]);
const WORDS = new DataView(new ArrayBuffer(8));   // big-endian reads: offset 0 is the high word
/** A double's [high, low] 32-bit words (high signed, low unsigned, as e_log.c's EXTRACT_WORDS). */
export function wordsOf(x) { WORDS.setFloat64(0, x); return [WORDS.getInt32(0), WORDS.getUint32(4)]; }

/** The natural log, as FreeBSD msun's log. */
export function logFixed(x) {
    WORDS.setFloat64(0, x);
    let hx = WORDS.getInt32(0), k = 0;
    const lx = WORDS.getUint32(4);
    if (hx < 0x00100000) {                       // x < 2**-1022
        if (((hx & 0x7fffffff) | lx) === 0) return -Infinity;   // log(+-0) = -inf
        if (hx < 0) return NaN;                  // log(-#) = NaN
        k -= 54; x *= two54;                     // subnormal number, scale up x
        WORDS.setFloat64(0, x); hx = WORDS.getInt32(0);
    }
    if (hx >= 0x7ff00000) return x + x;
    k += (hx >> 20) - 1023;
    hx &= 0x000fffff;
    let i = (hx + 0x95f64) & 0x100000;
    WORDS.setFloat64(0, x); WORDS.setInt32(0, hx | (i ^ 0x3ff00000)); x = WORDS.getFloat64(0);   // normalize x or x/2
    k += (i >> 20);
    const f = x - 1.0;
    if ((0x000fffff & (2 + hx)) < 3) {           // -2**-20 <= f < 2**-20
        if (f === 0) { if (k === 0) return 0; const dk = k; return dk * ln2_hi + dk * ln2_lo; }
        const R = f * f * (0.5 - 0.33333333333333333 * f);
        if (k === 0) return f - R;
        const dk = k; return dk * ln2_hi - ((R - dk * ln2_lo) - f);
    }
    const s = f / (2.0 + f), dk = k, z = s * s;
    i = hx - 0x6147a;
    const w = z * z, j = 0x6b851 - hx, t1 = w * (Lg2 + w * (Lg4 + w * Lg6)), t2 = z * (Lg1 + w * (Lg3 + w * (Lg5 + w * Lg7)));
    i |= j;
    const R = t2 + t1;
    if (i > 0) {
        const hfsq = 0.5 * f * f;
        if (k === 0) return f - (hfsq - s * (hfsq + R));
        return dk * ln2_hi - ((hfsq - (s * (hfsq + R) + dk * ln2_lo)) - f);
    }
    if (k === 0) return f - s * (f - R);
    return dk * ln2_hi - ((s * (f - R) - dk * ln2_lo) - f);
}

// ---- the streams -----------------------------------------------------------------------------------------------------------------------------------------
/** A 32-bit splitmix (the golden-ratio step, then a two-multiply finalizer): a function giving uint32s. Used only to seed xoshiro128**. */
export function splitmix32(seed) {
    let a = seed | 0;
    return () => {
        a = (a + 0x9e3779b9) | 0;
        let t = a ^ (a >>> 16);
        t = Math.imul(t, 0x21f0aaad); t ^= t >>> 15;
        t = Math.imul(t, 0x735a2d97); t ^= t >>> 15;
        return t >>> 0;
    };
}
/** xoshiro128** (Blackman and Vigna) from four 32-bit words, not all 0: a function giving uint32s. */
export function xoshiro128ss(s0, s1, s2, s3) {
    let a = s0 | 0, b = s1 | 0, c = s2 | 0, d = s3 | 0;
    if ((a | b | c | d) === 0) throw new Error("fixedMath.xoshiro128ss: the state may not be all 0");
    return () => {
        const m = Math.imul(b, 5), r = Math.imul((m << 7) | (m >>> 25), 9), t = b << 9;
        c ^= a; d ^= b; b ^= c; a ^= d; c ^= t; d = (d << 11) | (d >>> 21);
        return r >>> 0;
    };
}
/** A trial's stream from its seed (a whole number 0 .. 2^32 - 1): { u() in [0, 1) with 53 bits, z() a standard normal, next32() }. */
export function streamOf(seed) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new Error(`fixedMath.streamOf: a seed is a whole number 0 .. 2^32 - 1 (got ${seed})`);
    const sm = splitmix32(seed), next32 = xoshiro128ss(sm(), sm(), sm(), sm());
    const u = () => { const a = next32() >>> 5, b = next32() >>> 6; return (a * 67108864 + b) / 9007199254740992; };
    const z = () => { for (;;) { const p = 2 * u() - 1, q = 2 * u() - 1, s = p * p + q * q; if (s > 0 && s < 1) return p * Math.sqrt(-2 * logFixed(s) / s); } };
    return { u, z, next32 };
}
/** A stream that also keeps every u() and z() it gives, in order (the Octave cross-check's draws): { u, z, kept }. */
export function recordingStream(seed) {
    const s = streamOf(seed), kept = [];
    return { u: () => { const v = s.u(); kept.push(v); return v; }, z: () => { const v = s.z(); kept.push(v); return v; }, kept };
}
/** A stream that gives back `values` in order, u() and z() alike, and throws when they run out. */
export function replayStream(values) {
    let i = 0;
    const next = () => { if (i >= values.length) throw new Error("fixedMath.replayStream: the draws ran out"); return values[i++]; };
    return { u: next, z: next, used: () => i };
}
