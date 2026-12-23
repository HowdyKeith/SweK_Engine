// WebGLEngine/gfx/float64Wgsl.mjs -- IEEE float64 arithmetic for WGSL, which has none, done on the numbers' bits in 32-bit integers.
//
// Every operation returns the bits JavaScript's own would, for any finite operands (zeros and subnormals included; a result too large is an
// infinity; NaN and infinite OPERANDS are not handled, the caller must not pass them). Integers are used because a shader compiler may reorder
// or fuse float arithmetic, which breaks the usual pairs-of-float32 methods; it may not change what an integer operation returns.
// A value is a vec2u: x the low word, y the high one, as a little-endian Float64Array lies in a Uint32Array (words64).
//   dadd dsub dmul ddiv dsqrt (sqrt of a value >= 0), dhyp3 (V8's Math.hypot of three), dfrom (float32 bits to float64), dto (float64 to float32 bits,
//   Math.fround). Gate: gfx/float64Wgsl-selfcheck.mjs, on the card against this engine's own doubles.
// 2026-12-23, built for Round H190 (brain/HEAD_TO_HEAD.md): the cloth's next step formed on the card exactly as the host forms it.

export const F64_WGSL = `
fn lt64(a: vec2u, b: vec2u) -> bool { return a.y < b.y || (a.y == b.y && a.x < b.x); }
fn add64(a: vec2u, b: vec2u) -> vec2u { let lo = a.x + b.x; return vec2u(lo, a.y + b.y + select(0u, 1u, lo < a.x)); }
fn sub64(a: vec2u, b: vec2u) -> vec2u { return vec2u(a.x - b.x, a.y - b.y - select(0u, 1u, a.x < b.x)); }
fn shl64(a: vec2u, s: u32) -> vec2u {
    if (s == 0u) { return a; }
    if (s >= 32u) { return vec2u(0u, a.x << (s - 32u)); }
    return vec2u(a.x << s, (a.y << s) | (a.x >> (32u - s)));
}
fn shr64(a: vec2u, s: u32) -> vec2u {
    if (s == 0u) { return a; }
    if (s >= 32u) { return vec2u(a.y >> (s - 32u), 0u); }
    return vec2u((a.x >> s) | (a.y << (32u - s)), a.y >> s);
}
// Shifted right with any bit lost kept as the last one, so a later rounding still knows it was there.
fn jam64(a: vec2u, s: u32) -> vec2u {
    if (s >= 64u) { return vec2u(select(0u, 1u, (a.x | a.y) != 0u), 0u); }
    let r = shr64(a, s); let back = shl64(r, s);
    return vec2u(r.x | select(0u, 1u, back.x != a.x || back.y != a.y), r.y);
}
fn lead64(a: vec2u) -> u32 { return select(countLeadingZeros(a.y), 32u + countLeadingZeros(a.x), a.y == 0u); }

// A nonzero value taken apart: its sign bit, its exponent and 53 bits whose first is at bit 52 (a subnormal is shifted up to it). m = 0: zero.
struct Parts { s: u32, e: i32, m: vec2u };
fn parts64(a: vec2u) -> Parts {
    let s = a.y & 0x80000000u; let e = i32((a.y >> 20u) & 0x7ffu); let m = vec2u(a.x, a.y & 0xfffffu);
    if (e != 0) { return Parts(s, e, vec2u(m.x, m.y | 0x100000u)); }
    if ((m.x | m.y) == 0u) { return Parts(s, 0, m); }
    let z = lead64(m) - 11u; return Parts(s, 1 - i32(z), shl64(m, z));
}
fn none(p: Parts) -> bool { return (p.m.x | p.m.y) == 0u; }
// Put together and rounded to the nearest, ties to even: m's first bit is at bit 62, so its last ten are the part rounded off.
fn pack64(s: u32, e: i32, m0: vec2u) -> vec2u {
    if (e > 2046) { return vec2u(0u, s | 0x7ff00000u); }
    var m = m0; var f = 0u;
    if (e < 1) { m = jam64(m, u32(min(1 - e, 64))); } else { f = u32(e - 1); }
    let off = m.x & 0x3ffu; var r = shr64(add64(m, vec2u(0x200u, 0u)), 10u);
    if (off == 0x200u) { r.x &= 0xfffffffeu; }
    return vec2u(r.x, (r.y + (f << 20u)) | s);
}
fn dadd(a: vec2u, b: vec2u) -> vec2u {
    let A = parts64(a); let B = parts64(b);
    if (none(A)) { if (none(B)) { return vec2u(0u, a.y & b.y); } return b; }
    if (none(B)) { return a; }
    var p = A; var q = B;
    if (A.e < B.e || (A.e == B.e && lt64(A.m, B.m))) { p = B; q = A; }
    let P = shl64(p.m, 10u); let Q = jam64(shl64(q.m, 10u), u32(min(p.e - q.e, 64)));
    if (p.s == q.s) {
        let m = add64(P, Q);
        if (m.y >= 0x80000000u) { return pack64(p.s, p.e + 1, jam64(m, 1u)); }
        return pack64(p.s, p.e, m);
    }
    let m = sub64(P, Q);
    if ((m.x | m.y) == 0u) { return vec2u(0u, 0u); }
    let z = lead64(m) - 1u; return pack64(p.s, p.e - i32(z), shl64(m, z));
}
fn dsub(a: vec2u, b: vec2u) -> vec2u { return dadd(a, vec2u(b.x, b.y ^ 0x80000000u)); }
fn mul32(a: u32, b: u32) -> vec2u {
    let a0 = a & 0xffffu; let a1 = a >> 16u; let b0 = b & 0xffffu; let b1 = b >> 16u;
    let ll = a0 * b0; let lh = a0 * b1; let hl = a1 * b0;
    let mid = (ll >> 16u) + (lh & 0xffffu) + (hl & 0xffffu);
    return vec2u((ll & 0xffffu) | (mid << 16u), a1 * b1 + (lh >> 16u) + (hl >> 16u) + (mid >> 16u));
}
fn dmul(a: vec2u, b: vec2u) -> vec2u {
    let A = parts64(a); let B = parts64(b); let s = (a.y ^ b.y) & 0x80000000u;
    if (none(A) || none(B)) { return vec2u(0u, s); }
    // 63 bits by 64: the product's upper 64 bits, and one more for whatever lies below them
    let x = shl64(A.m, 10u); let y = shl64(B.m, 11u);
    let ll = mul32(x.x, y.x); let lh = mul32(x.x, y.y); let hl = mul32(x.y, y.x); let hh = mul32(x.y, y.y);
    let mid = add64(add64(vec2u(ll.y, 0u), vec2u(lh.x, 0u)), vec2u(hl.x, 0u));
    var h = add64(add64(hh, vec2u(lh.y, 0u)), add64(vec2u(hl.y, 0u), vec2u(mid.y, 0u)));
    h.x |= select(0u, 1u, (ll.x | mid.x) != 0u);
    let e = A.e + B.e - 1022;
    if (h.y < 0x40000000u) { return pack64(s, e - 1, shl64(h, 1u)); }
    return pack64(s, e, h);
}
fn ddiv(a: vec2u, b: vec2u) -> vec2u {
    let A = parts64(a); let B = parts64(b); let s = (a.y ^ b.y) & 0x80000000u;
    if (none(A)) { return vec2u(0u, s); }
    if (none(B)) { return vec2u(0u, s | 0x7ff00000u); }
    var r = A.m; var e = A.e - B.e + 1023;
    if (lt64(r, B.m)) { r = shl64(r, 1u); e--; }
    var q = vec2u(0u, 0u);
    for (var i = 0u; i < 55u; i++) {
        q = shl64(q, 1u);
        if (!lt64(r, B.m)) { r = sub64(r, B.m); q.x |= 1u; }
        r = shl64(r, 1u);
    }
    q = shl64(q, 8u); q.x |= select(0u, 1u, (r.x | r.y) != 0u);
    return pack64(s, e, q);
}
// Bit by bit, as fdlibm does it: 54 bits of the root, and whether anything was left.
fn dsqrt(a: vec2u) -> vec2u {
    let A = parts64(a); if (none(A)) { return a; }
    let k = A.e - 1023;
    var x = shl64(A.m, 1u + u32(k & 1));
    var q = vec2u(0u, 0u); var s = vec2u(0u, 0u); var r = vec2u(0u, 0x00200000u);
    for (var i = 0u; i < 54u; i++) {
        let t = add64(s, r);
        if (!lt64(x, t)) { s = add64(t, r); x = sub64(x, t); q = add64(q, r); }
        x = shl64(x, 1u); r = shr64(r, 1u);
    }
    q = shl64(q, 9u); q.x |= select(0u, 1u, (x.x | x.y) != 0u);
    return pack64(0u, (k >> 1u) + 1023, q);
}
// V8's Math.hypot: each over the largest, squared, summed with Kahan's correction.
fn dhyp3(a: vec2u, b: vec2u, c: vec2u) -> vec2u {
    var v = array<vec2u, 3>(vec2u(a.x, a.y & 0x7fffffffu), vec2u(b.x, b.y & 0x7fffffffu), vec2u(c.x, c.y & 0x7fffffffu));
    var top = v[0]; if (lt64(top, v[1])) { top = v[1]; } if (lt64(top, v[2])) { top = v[2]; }
    if ((top.x | top.y) == 0u) { return top; }
    var sum = vec2u(0u, 0u); var lost = vec2u(0u, 0u);
    for (var i = 0u; i < 3u; i++) {
        let n = ddiv(v[i], top); let add = dsub(dmul(n, n), lost); let next = dadd(sum, add);
        lost = dsub(dsub(next, sum), add); sum = next;
    }
    return dmul(dsqrt(sum), top);
}
fn dfrom(u: u32) -> vec2u {
    let s = u & 0x80000000u; let e = (u >> 23u) & 0xffu; let f = u & 0x7fffffu;
    if (e != 0u) { return vec2u(f << 29u, s | ((e + 896u) << 20u) | (f >> 3u)); }
    if (f == 0u) { return vec2u(0u, s); }
    let z = countLeadingZeros(f) - 8u; let g = (f << z) & 0x7fffffu;
    return vec2u(g << 29u, s | ((897u - z) << 20u) | (g >> 3u));
}
fn dto(a: vec2u) -> u32 {
    let A = parts64(a); let s = a.y & 0x80000000u; if (none(A)) { return s; }
    let e = A.e - 896; if (e > 254) { return s | 0x7f800000u; }
    var m = jam64(A.m, 22u).x; var f = 0u;
    if (e < 1) { m = jam64(vec2u(m, 0u), u32(min(1 - e, 64))).x; } else { f = u32(e - 1); }
    var r = (m + 0x40u) >> 7u; if ((m & 0x7fu) == 0x40u) { r &= 0xfffffffeu; }
    return (r + (f << 23u)) | s;
}
`;
// A Float64Array's own words, low then high.
export function words64(values) {
    const v = values instanceof Float64Array ? values : Float64Array.from(values);
    if (new Uint32Array(Float64Array.of(1).buffer)[0] !== 0) throw new Error("float64Wgsl: this machine is not little-endian");
    return new Uint32Array(v.buffer, v.byteOffset, 2 * v.length);
}
