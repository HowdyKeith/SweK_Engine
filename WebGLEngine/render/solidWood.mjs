// WebGLEngine/render/solidWood.mjs
//
// SOLID WOOD: A COLOUR FOR EVERY POINT IN SPACE, SO A CUT SHOWS THE GRAIN THAT WAS ALREADY THERE.
//
// The formula is `wood` from boytchev/tsl-textures 3.0.6 (MIT, Copyright (c) 2024 Pavel Boytchev; the notice is below), whose idea
// render/solidTexture.mjs took for concrete at v4243. That library is TSL for three.js; the engine draws through gfx/device.js, so the formula is
// written here three times -- JavaScript, WGSL, GLSL -- from one table of numbers:
//
//   perlin3(x, y, z)      the noise it stands on: MaterialX's 3D Perlin noise (Apache-2.0) as three.js ships it (mx_noise_float), whose hash is Bob
//                         Jenkins' lookup3 final mix (public domain)
//   woodMix(x, y, z, o)   0 = the light wood, 1 = the dark: rings (a slow noise read as a height, its contours drawn) and fibres (ten octaves, squashed
//                         along y), mixed by o.fibers
//   woodAt(x, y, z, o)    the colour: woodMix between o.color and o.background
//   WOOD_WGSL, WOOD_GLSL  fn woodMix(p, a, b) in each language; a = (scale, rings, lengths, tan of half the angle), b = (fibers, fibersDensity, seed, filter)
//   woodUniforms(o)       those two vec4s
//
// It reads a position and nothing else: no uv, no normal, no face. Give it the object's own coordinates and the grain moves with the object.
//
// TWO THINGS ARE NOT THE LIBRARY'S. (1) A phase is brought within one turn before its cosine: WGSL promises cos and sin only near zero, and these phases
// reach ninety. The value is the same. (2) `filter`: seen from far away the grain is finer than a pixel and glitters when anything moves. Each pattern is
// a cosine of a phase, so where that phase turns more than about half a turn between two pixels the cosine is faded to its own average, which is 0 for
// both. filter 0 is the library exactly; filter 1 is what the engine draws. JavaScript has no neighbouring pixel, so the twin is filter 0.
//
// HELD BY tools/ship/solidWood-selfcheck.mjs, against numbers the library's own shader gave (three r186, WebGPU, 48 points, two settings), not against
// a second reading of its source.
//
// THE ANGLE'S SINE AND COSINE ARE NOT ASKED OF THE CARD (2026-12-31). They were, and Keith's Intel card gave the wood of the second setting (turned by 30 degrees) 3.2e-3 off, where
// the first (not turned) was 9.9e-5 off: the tenth octave is so fine that four millionths in the turn move the wood that far, and WGSL lets a card's sine be off by 2^-11. So
// woodUniforms hands over the tangent of half the angle, and the shader has both from it by plain arithmetic: (1 - T T) / (1 + T T) and 2 T / (1 + T T).
//
// The licence of the ported formula, whole:
//
//   MIT License
//
//   Copyright (c) 2024 Pavel Boytchev
//
//   Permission is hereby granted, free of charge, to any person obtaining a copy
//   of this software and associated documentation files (the "Software"), to deal
//   in the Software without restriction, including without limitation the rights
//   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
//   copies of the Software, and to permit persons to whom the Software is
//   furnished to do so, subject to the following conditions:
//
//   The above copyright notice and this permission notice shall be included in all
//   copies or substantial portions of the Software.
//
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
//   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
//   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
//   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
//   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
//   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
//   SOFTWARE.
"use strict";

/** The library's defaults, plus the two names this file adds: `filter`, and `darken`, how `background` follows from a colour when a caller has only one. */
export const WOOD = Object.freeze({
    scale: 2.5, rings: 4.5, lengths: 1, angle: 0, fibers: 0.3, fibersDensity: 10, seed: 0,
    color: Object.freeze([0.8, 0.4, 0]), background: Object.freeze([0.4, 0.1, 0]),
    filter: 1, darken: Object.freeze([0.5, 0.42, 0.36]),
});

const rotl = (x, k) => (x << k) | (x >>> (32 - k));
/** The hash of a lattice point: lookup3's final mix over three copies of its seed for three words. */
export function latticeHash(X, Y, Z) {
    const s = (0xdeadbeef + (3 << 2) + 13) | 0;
    let a = (s + X) | 0, b = (s + Y) | 0, c = (s + Z) | 0;
    c ^= b; c = (c - rotl(b, 14)) | 0; a ^= c; a = (a - rotl(c, 11)) | 0; b ^= a; b = (b - rotl(a, 25)) | 0; c ^= b; c = (c - rotl(b, 16)) | 0;
    a ^= c; a = (a - rotl(c, 4)) | 0; b ^= a; b = (b - rotl(a, 14)) | 0; c ^= b; c = (c - rotl(b, 24)) | 0;
    return c >>> 0;
}
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
function grad(h, x, y, z) {
    h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return (h & 1 ? -u : u) + (h & 2 ? -v : v);
}
/** MaterialX's 3D Perlin noise, about -1 to 1. */
export function perlin3(x, y, z) {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = x - X, fy = y - Y, fz = z - Z, u = fade(fx), v = fade(fy), w = fade(fz);
    const at = (i, j, k) => grad(latticeHash(X + i, Y + j, Z + k), fx - i, fy - j, fz - k), mix = (a, b, t) => a * (1 - t) + b * t;
    return 0.982 * mix(mix(mix(at(0, 0, 0), at(1, 0, 0), u), mix(at(0, 1, 0), at(1, 1, 0), u), v), mix(mix(at(0, 0, 1), at(1, 0, 1), u), mix(at(0, 1, 1), at(1, 1, 1), u), v), w);
}

const OCTAVES = 10;
/** How dark the wood is at a point: 0 the light colour, 1 the dark one. */
export function woodMix(x, y, z, opts = {}) {
    const o = { ...WOOD, ...opts }, t = o.angle * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), px = x * c - y * s, py = x * s + y * c;
    const e = Math.exp(o.scale - 3), el = e / o.lengths;
    const h = (perlin3(px * el + o.seed, py * e * 4 + o.seed, z * el + o.seed) + 1) * 10 * o.rings, ring = 0.5 + 0.5 * Math.cos(h + Math.cos(h));
    let sum = 0, tot = 0, k = Math.exp(o.scale - 2), pow = 2;
    for (let i = 0; i < OCTAVES; i++) { sum += pow * perlin3(px * k + o.seed, py * k * o.fibersDensity + o.seed, z * k + o.seed); tot += pow; k *= 1.8; pow *= 0.6; }
    const fibre = 0.5 + 0.5 * Math.sin(50 * sum / tot);
    return ring * (1 - o.fibers) + fibre * o.fibers;
}
/** The colour of the wood at a point, [r, g, b]. */
export function woodAt(x, y, z, opts = {}) {
    const o = { ...WOOD, ...opts }, m = woodMix(x, y, z, o);
    return [0, 1, 2].map((i) => o.color[i] * (1 - m) + o.background[i] * m);
}

/** The two vec4s the shaders read, from options over WOOD. A length of 0 would divide by it and is refused. */
export function woodUniforms(opts = {}) {
    const o = { ...WOOD, ...opts }, a = [o.scale, o.rings, o.lengths, Math.tan(o.angle * Math.PI / 360)], b = [o.fibers, o.fibersDensity, o.seed, o.filter];
    if (![...a, ...b].every(Number.isFinite)) throw new Error("solidWood: every option is a finite number: " + JSON.stringify({ a, b }));
    if (!(o.lengths > 0)) throw new Error(`solidWood: lengths must be above 0, not ${o.lengths}`);
    return { a: Float32Array.from(a), b: Float32Array.from(b) };
}

// ---- the shaders. One body, two languages: they differ only in how a type, a variable and a function are spelled. ----
const body = (L) => `
${L.fn("woodRotl", "uint", [["x", "uint"], ["k", "uint"]])} { return (x << k) | (x >> (32u - k)); }
${L.fn("woodHash", "uint", [["q", "ivec3"]])} {
  ${L.v("uint", "a")} = 0xdeadbeefu + 25u + ${L.uint}(q.x); ${L.v("uint", "b")} = 0xdeadbeefu + 25u + ${L.uint}(q.y); ${L.v("uint", "c")} = 0xdeadbeefu + 25u + ${L.uint}(q.z);
  c = c ^ b; c = c - woodRotl(b, 14u); a = a ^ c; a = a - woodRotl(c, 11u); b = b ^ a; b = b - woodRotl(a, 25u); c = c ^ b; c = c - woodRotl(b, 16u);
  a = a ^ c; a = a - woodRotl(c, 4u); b = b ^ a; b = b - woodRotl(a, 14u); c = c ^ b; c = c - woodRotl(b, 24u);
  return c;
}
${L.fn("woodGrad", "float", [["q", "ivec3"], ["f", "vec3"]])} {
  ${L.c("uint", "h")} = woodHash(q) & 15u;
  ${L.c("float", "u")} = ${L.pick("h < 8u", "f.x", "f.y")}; ${L.c("float", "v")} = ${L.pick("h < 4u", "f.y", L.pick("h == 12u || h == 14u", "f.x", "f.z"))};
  return ${L.pick("(h & 1u) != 0u", "-u", "u")} + ${L.pick("(h & 2u) != 0u", "-v", "v")};
}
${L.fn("woodNoise", "float", [["p", "vec3"]])} {
  ${L.c("vec3", "g")} = floor(p); ${L.c("vec3", "f")} = p - g; ${L.c("ivec3", "q")} = ${L.ivec3}(g); ${L.c("vec3", "s")} = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const d = [i & 1, (i >> 1) & 1, i >> 2]; return `${L.c("float", "n" + i)} = woodGrad(q + ${L.ivec3}(${d.join(", ")}), f - ${L.vec3}(${d.map((x) => x + ".0").join(", ")}));`; }).join("\n  ")}
  return 0.982 * mix(mix(mix(n0, n1, s.x), mix(n2, n3, s.x), s.y), mix(mix(n4, n5, s.x), mix(n6, n7, s.x), s.y), s.z);
}
${L.fn("woodTurn", "float", [["x", "float"]])} { return x - 6.283185307 * floor(x / 6.283185307 + 0.5); }
${L.fn("woodMix", "float", [["p", "vec3"], ["a", "vec4"], ["b", "vec4"]])} {
  ${L.c("float", "t")} = 1.0 / (1.0 + a.w * a.w); ${L.c("float", "ct")} = (1.0 - a.w * a.w) * t; ${L.c("float", "st")} = 2.0 * a.w * t; ${L.c("vec3", "q")} = ${L.vec3}(p.x * ct - p.y * st, p.x * st + p.y * ct, p.z);
  ${L.c("float", "e")} = exp(a.x - 3.0);
  ${L.c("float", "h")} = (woodNoise(q * (e * ${L.vec3}(1.0 / a.z, 4.0, 1.0 / a.z)) + b.z) + 1.0) * 10.0 * a.y;
  ${L.v("float", "sum")} = 0.0; ${L.v("float", "tot")} = 0.0; ${L.v("vec3", "k")} = exp(a.x - 2.0) * ${L.vec3}(1.0, b.y, 1.0); ${L.v("float", "w")} = 2.0;
  for (${L.v("int", "i")} = 0; i < ${OCTAVES}; i++) { sum += w * woodNoise(q * k + b.z); tot += w; k *= 1.8; w *= 0.6; }
  ${L.c("float", "ph")} = 50.0 * sum / tot;
  ${L.c("float", "ringSeen")} = 1.0 - b.w * smoothstep(1.5, 4.0, fwidth(h)); ${L.c("float", "fibreSeen")} = 1.0 - b.w * smoothstep(1.5, 4.0, fwidth(ph));
  ${L.c("float", "ring")} = 0.5 + 0.5 * ringSeen * cos(woodTurn(woodTurn(h) + cos(woodTurn(h)))); ${L.c("float", "fibre")} = 0.5 + 0.5 * fibreSeen * sin(woodTurn(ph));
  return mix(ring, fibre, b.x);
}
`;
const W = { uint: "u32", int: "i32", float: "f32", ivec3: "vec3<i32>", vec3: "vec3<f32>", vec4: "vec4<f32>" };
/** fn woodMix(p: vec3<f32>, a: vec4<f32>, b: vec4<f32>) -> f32. It takes derivatives, so call it where every pixel of a draw reaches it. */
export const WOOD_WGSL = body({ uint: "bitcast<u32>", ivec3: W.ivec3, vec3: W.vec3, fn: (n, r, a) => `fn ${n}(${a.map(([k, t]) => `${k}: ${W[t]}`).join(", ")}) -> ${W[r]}`, v: (t, n) => `var ${n}: ${W[t]}`, c: (t, n) => `let ${n}: ${W[t]}`, pick: (c, a, b) => `select(${b}, ${a}, ${c})` });
/** float woodMix(vec3 p, vec4 a, vec4 b), GLSL ES 3.00. */
export const WOOD_GLSL = body({ uint: "uint", ivec3: "ivec3", vec3: "vec3", fn: (n, r, a) => `${r} ${n}(${a.map(([k, t]) => `${t} ${k}`).join(", ")})`, v: (t, n) => `${t} ${n}`, c: (t, n) => `${t} ${n}`, pick: (c, a, b) => `((${c}) ? (${a}) : (${b}))` });
