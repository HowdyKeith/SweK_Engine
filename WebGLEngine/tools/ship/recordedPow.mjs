// WebGLEngine/tools/ship/recordedPow.mjs -- the Math.pow the recorded flights were flown with. IMPORTING THIS FILE PUTS IT IN PLACE of Math.pow for the rest of the process, so a gate imports it FIRST.
//
// WHY. Math.pow is the one function of Math whose last place is not the same on every node. Node 22 (V8 12.4) works it out itself, by fdlibm's e_pow; node 24 (V8 13.6) asks the operating system's own
// maths library, so Linux and Windows differ there too. A bomber fight asks it for the air's density (atmosphereISA) and the engines' thrust (flightModel6dof) every tick, and a last place grows: seed 15 ends
// otherwise. Thirty gates that hold a flight to what was seen when they were written read red on the rig (win32, node 24.15) at v4952 and green on node 22; 29 of the 30, and the sub's look-ahead gate, red on Linux's node 24 as well.
// The recorded numbers are node 22's, so this is node 22's function. The game does not use it: a page flies on its own browser's.
//
// WHAT IT IS. fdlibm's __ieee754_pow in doubles and words, with ONE GROUPING that is V8's and not Sun's: the last quotient is (z t1) / ((t1 - 2) - (w + z w)), where Sun has (z t1) / (t1 - 2) - (w + z w). With Sun's
// it differs from node 22 in 4.5 of 100 cases; with V8's in none of 6,000,180 (2026-12-24). Left to the host: what the standard fixes exactly (0, 1, infinities, NaN, a negative base with a broken power) and |y| over 2^31.
//
// The e_pow.c this follows carries this notice:
// ====================================================
// Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
//
// Developed at SunSoft, a Sun Microsystems, Inc. business.
// Permission to use, copy, modify, and distribute this
// software is freely granted, provided that this notice
// is preserved.
// ====================================================
"use strict";

/** The pow this process was started with. */
export const hostPow = Math.pow;

const F = new Float64Array(1), U = new Uint32Array(F.buffer);
const hi = (x) => { F[0] = x; return U[1] | 0; }, lo = (x) => { F[0] = x; return U[0]; }, words = (h, l) => { U[1] = h; U[0] = l; return F[0]; };
const cut = (x) => { F[0] = x; U[0] = 0; return F[0]; }, withHigh = (x, h) => { F[0] = x; U[1] = h; return F[0]; };
const BP = [1, 1.5], DP_H = [0, 5.84962487220764160156e-01], DP_L = [0, 1.35003920212974897128e-08], TWO53 = 9007199254740992, HUGE = 1e300, TINY = 1e-300;
const L1 = 5.99999999999994648725e-01, L2 = 4.28571428578550184252e-01, L3 = 3.33333329818377432918e-01, L4 = 2.72728123808534006489e-01, L5 = 2.30660745775561754067e-01, L6 = 2.06975017800338417784e-01;
const P1 = 1.66666666666666019037e-01, P2 = -2.77777777770155933842e-03, P3 = 6.61375632143793436117e-05, P4 = -1.65339022054652515390e-06, P5 = 4.13813679705723846039e-08;
const LG2 = 6.93147180559945286227e-01, LG2_H = 6.93147182464599609375e-01, LG2_L = -1.90465429995776804525e-09, OVT = 8.0085662595372944372e-17;
const CP = 9.61796693925975554329e-01, CP_H = 9.61796700954437255859e-01, CP_L = -7.02846165095275826516e-09;

/** x * 2^n for a result that may be subnormal, rounded once. */
function scaled(x, n) { let r = x; while (n < -1022) { r *= words(0x00100000, 0) * TWO53; n += 1022 - 53; } return r * words((0x3ff + n) << 20, 0); }

/** x to the power y, to the last place as node 22's Math.pow gives it. */
export function recordedPow(x, y) {
    x = +x; y = +y;
    if (x < 0 && Number.isInteger(y) && Number.isFinite(x) && x !== -1) { const r = recordedPow(-x, y); return y % 2 === 0 ? r : -r; }
    if (!(x > 0) || x === 1 || x === Infinity || !(Math.abs(y) <= 2147483648) || y === 0) return hostPow(x, y);
    if (y === 1) return x;
    if (y === -1) return 1 / x;
    if (y === 2) return x * x;
    if (y === 0.5) return Math.sqrt(x);
    // log2 of x as t1 + t2, t1 to 21 bits
    let ax = x, ix = hi(x), n = 0, k = 0;
    if (ix < 0x00100000) { ax *= TWO53; n -= 53; ix = hi(ax); }
    n += (ix >> 20) - 0x3ff;
    const m = ix & 0x000fffff; ix = m | 0x3ff00000;
    if (m > 0x3988e) { if (m < 0xbb67a) k = 1; else { n += 1; ix -= 0x00100000; } }
    ax = withHigh(ax, ix);
    let u = ax - BP[k], v = 1 / (ax + BP[k]);
    const ss = u * v, sh = cut(ss);
    let th = words(((ix >> 1) | 0x20000000) + 0x00080000 + (k << 18), 0), tl = ax - (th - BP[k]);
    const sl = v * ((u - sh * th) - sh * tl);
    let s2 = ss * ss, r = s2 * s2 * (L1 + s2 * (L2 + s2 * (L3 + s2 * (L4 + s2 * (L5 + s2 * L6)))));
    r += sl * (sh + ss); s2 = sh * sh;
    th = cut(3 + s2 + r); tl = r - ((th - 3) - s2);
    u = sh * th; v = sl * th + tl * ss;
    let ph = cut(u + v), pl = v - (ph - u);
    const zh = CP_H * ph, zl = CP_L * ph + pl * CP + DP_L[k], t1 = cut(((zh + zl) + DP_H[k]) + n), t2 = zl - (((t1 - n) - DP_H[k]) - zh);
    // y times that, as ph + pl
    const y1 = cut(y); pl = (y - y1) * t1 + y * t2; ph = y1 * t1;
    let z = pl + ph; const j = hi(z), i = lo(z), a = j & 0x7fffffff;
    if (j >= 0x40900000) { if (((j - 0x40900000) | i) !== 0 || pl + OVT > z - ph) return HUGE * HUGE; }
    else if (a >= 0x4090cc00) { if (((j - (0xc090cc00 | 0)) | i) !== 0 || pl <= z - ph) return TINY * TINY; }
    // two to that power
    let e = 0;
    if (a > 0x3fe00000) {
        const q = j + (0x00100000 >> ((a >> 20) - 0x3ff + 1)), kq = ((q & 0x7fffffff) >> 20) - 0x3ff;
        ph -= words(q & ~(0x000fffff >> kq), 0); e = ((q & 0x000fffff) | 0x00100000) >> (20 - kq); if (j < 0) e = -e;
    }
    const t = cut(pl + ph), uu = t * LG2_H, vv = (pl - (t - ph)) * LG2 + t * LG2_L;
    z = uu + vv;
    const w = vv - (z - uu), zz = z * z, c = z - zz * (P1 + zz * (P2 + zz * (P3 + zz * (P4 + zz * P5))));
    z = 1 - ((z * c) / ((c - 2) - (w + z * w)) - z);   // V8's grouping: see WHAT IT IS
    const h = hi(z) + (e << 20);
    return (h >> 20) <= 0 ? scaled(z, e) : withHigh(z, h);
}

Math.pow = recordedPow;
