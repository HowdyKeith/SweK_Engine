#!/usr/bin/env node
// WebGLEngine/render/tsncDecode-selfcheck.mjs -- GATES render/tsncDecode.js (the TSNC bundle reader, the JavaScript decoder, the size arithmetic) and
// render/tsncGpu.js (the WGSL decoder), the logic behind tsnc-demo.html.
//
// Run: node render/tsncDecode-selfcheck.mjs      (exit 0 all-pass, 1 on any fail; browser rows SKIP, and say so, when no browser can be launched)
// Gated by tools/ship/selfchecks.mjs (auto-discovered).
//
// WHAT IS INTEL'S AND WHAT IS OURS. The file format is Intel's (github.com/intel/tsnc, docs/programming_guide/file_format.md, MIT, Copyright (C) 2026 Intel
// Corporation); the reader and both decoders here are written from that document and from the behaviour of Intel's decode shader, with no HLSL copied.
// So the first job of this gate is to hold OUR reading of Intel's layout to numbers that do not come from our own code:
//   - the 11,184,824 bytes of a 4096x4096 BC1 chain with 13 mips are from the arithmetic in the format document, and the two shipped test bundles
//     agree with it (their second latent starts 11,184,846 bytes after the first: 22 header bytes plus that chain);
//   - the weight layout is column-major (element (r, c) at c*rowStride + r). The expected values in this file are computed from a ROW-MAJOR
//     matrix W[r][c] written out by hand, a different index expression from the decoder's, with asymmetric weights so a transpose cannot hide.
//
// *** MEASURED ON INTEL'S OWN FILES (not part of this gate -- 28 MB bundles and 64 MB images are not in the tree; set SWEK_TSNC_DATA to a folder holding
//     test1.tsnc and default_mat_0_ref_{diff,norm,arm}.bmp to run section 9). Decoding test1.tsnc with decodeCpu at 4096x4096 against the three 4096x4096
//     references: PSNR 34.97 / 39.80 / 41.84 dB (30 s in JavaScript). At 1024 against the references box-filtered to 1024: 30.46 / 43.59 / 42.36 dB. The
//     (2026-12-22) test2.tsnc, 32 wide: 35.02 / 40.33 / 42.13 dB at 4096 from the WGSL decode too, 30.87 / 43.82 / 43.04 at 1024. Section 9 holds both files at 1024 and both WGSL forms at 256.
//     The first image is the albedo (a numbered-circle calibration pattern), the second the tangent-space normal, the third ARM. In a browser on SwiftShader the
//     WGSL decode of the same file differs from decodeCpu by at most 1 in 8 bits, at 9 to 73 values in a million.
//
// *** A FAULT THAT SHAPED THE WGSL (measured, Dawn on SwiftShader): a bc1-rgba-unorm texture sampled from a COMPUTE shader returns zeros (a 4x4 texture with
//     one red block: textureLoad and textureSampleLevel both 0), while the same texture in a FRAGMENT shader returns the red. The first WGSL was a compute
//     shader and gave a plausible-looking wrong answer (the normal image still scored 49 dB, because a normal map is nearly one flat colour and an
//     all-zero input decodes to it). The decoder is now a render pass, and section 8 compares it to the JavaScript decoder on a synthetic bundle.
//
// 2026-12-22: section 8 decodes with both forms of the network, on two bundles, and reads which shader was compiled, because the two forms' images agree and cannot show it. Its sabotages are G1 to G10 in
// tools/ship/tsncPackedDecode-selfcheck.mjs's header.
// SABOTAGES (each run, watched go red by name, restored):
//   S1  runNetwork indexed weights r*rowStride + c (row-major) ......... 3 red (sections 3 and 5, and the GPU parity row).
//   S2  mipFor off by one (>= became >) ................................ 2 red (section 4 and the GPU parity row).
//   S3  bc1Texel: the three-colour mode's index 3 returned the midpoint . 2 red (section 2 and the GPU parity row).
//   S4  tsncGpu.js: the weight index c*stride + r became r*stride + c ... 1 red (section 8, GPU parity).
//   S5  parseTsnc accepted a layer chain that does not join ............ 1 red (section 1).
//   S6  (found while writing, not a sabotage) readTexture needed the row length to be a multiple of 256 bytes; section 8 at output size 16 went red on it and it now pads.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./tsncDecode.js";
import { tsncWgsl, paramWords, weightFloats, decoderWgsl, NETS } from "./tsncGpu.js";
import { runInEngineOrigin, webgpuSkipReason } from "../tools/ship/webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (name, cond, detail = "") => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; };
const skip = (name, why) => console.log(`  SKIP  ${name}   ${why}`);

// ---- a tiny .tsnc writer, in this file only (the gate builds files; the library only reads them) ----
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
function toHalf(x) {
    f32[0] = x; const v = u32[0], s = (v >>> 16) & 0x8000; let e = ((v >>> 23) & 255) - 127 + 15, m = v & 0x7fffff;
    if (e <= 0) { if (e < -10) return s; m = (m | 0x800000) >> (1 - e); return s | ((m + 0x1000) >> 13); }
    if (e >= 31) return s | 0x7c00; return s | (e << 10) | ((m + 0x1000) >> 13);
}
/** layers: [{ width, height, weightsColMajor: number[], bias: number[] }] ; latents: [{ width, height, mips: Uint8Array[] }] */
function build({ layers, latents, activation = 0, valuesType = 1, version = 2 }) {
    const chunks = []; const w32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; }, w64 = (n) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(n)); return b; };
    const sz = valuesType ? 2 : 4, val = (x) => { const b = Buffer.alloc(sz); if (valuesType) b.writeUInt16LE(toHalf(x)); else b.writeFloatLE(x); return b; };
    const net = [w32(layers.length), Buffer.from([valuesType, activation])];
    for (const L of layers) { net.push(w32(L.width), w32(L.height)); if (version > 1) net.push(w32(L.weightsColMajor.length), w32(L.bias.length)); for (const x of L.weightsColMajor) net.push(val(x)); for (const x of L.bias) net.push(val(x)); }
    const netBuf = Buffer.concat(net), headLen = (version > 1 ? 25 : 17) + 8 * latents.length, netOff = headLen;
    const latBufs = latents.map((L) => Buffer.concat([w32(L.width), w32(L.height), w32(L.mips.length), w32(0xdeadbeef), w32(0x12345678), Buffer.from([0, 0]), ...L.mips.map((m) => Buffer.from(m))]));
    let off = netOff + netBuf.length; const offs = latBufs.map((b) => { const o = off; off += b.length; return o; });
    const head = [Buffer.from("TSNC"), Buffer.from([version])]; if (version > 1) head.push(w64(0x1122334455667788n)); head.push(w64(netOff), w32(latents.length), ...offs.map(w64));
    return new Uint8Array(Buffer.concat([...head, netBuf, ...latBufs]));
}
const colMajor = (W) => { const rows = W.length, cols = W[0].length, a = []; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) a.push(W[r][c]); return a; };   // from a ROW-MAJOR W[r][c]
const block = (c0, c1, idx) => [c0 & 255, c0 >> 8, c1 & 255, c1 >> 8, ...idx];   // idx: four bytes, two bits per texel, row by row
const RED = 0xF800, BLUE = 0x001F, GREEN = 0x07E0, WHITE = 0xFFFF;

// ---- 1. the reader ----
console.log("1. parseTsnc: header, network, latents, and what it refuses");
{
    // one latent 8x8 with 2 mips (a 2x2 block grid, then 1 block), network 3 -> 3 -> 3 -> 9 (identity, identity, then outputs)
    const mip0 = [...block(RED, BLUE, [0, 0, 0, 0]), ...block(GREEN, BLUE, [0, 0, 0, 0]), ...block(WHITE, 0, [0, 0, 0, 0]), ...block(BLUE, RED, [0, 0, 0, 0])], mip1 = block(RED, 0, [0, 0, 0, 0]);
    const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const L2 = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0, 0], [0, 0.5, 0], [0, 0, 0.5], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
    const layers = [{ width: 3, height: 3, weightsColMajor: colMajor(I3), bias: [0, 0, 0] }, { width: 3, height: 3, weightsColMajor: colMajor(I3), bias: [0, 0, 0] }, { width: 9, height: 3, weightsColMajor: colMajor(L2), bias: [0, 0, 0, 0, 0, 0, 1, 1, 1] }];
    const file = build({ layers, latents: [{ width: 8, height: 8, mips: [Uint8Array.from(mip0), Uint8Array.from(mip1)] }] });
    const b = T.parseTsnc(file);
    ok("magic, version, hash, one latent, three layers, nine outputs", b.version === 2 && b.hash === 0x1122334455667788n && b.latents.length === 1 && b.layers.length === 3 && b.outputs === 9 && b.images === 3);
    ok("latent geometry: 8x8, 2 mips, mip 0 = 32 bytes, mip 1 = 8 bytes", b.latents[0].width === 8 && b.latents[0].nMips === 2 && b.latents[0].mips[0].size === 32 && b.latents[0].mips[1].size === 8 && b.latents[0].mips[1].offset === 32);
    ok("the junk Intel's bundles hold in shiftX/shiftY is ignored (this file has 0xdeadbeef there and still reads)", b.latents[0].data.length === 40);
    ok("weights read column-major: layer 2 element (row 3, col 0) = 0.5, (row 0, col 3 absent) and rowStride 9", b.layers[2].rowStride === 9 && b.layers[2].weights[0 * 9 + 3] === 0.5 && b.layers[2].weights[1 * 9 + 4] === 0.5 && b.layers[2].weights[1 * 9 + 3] === 0);
    ok("float32 weights read the same as float16 (0.5, 1 are exact in both)", (() => { const f = build({ layers, latents: [{ width: 8, height: 8, mips: [Uint8Array.from(mip0), Uint8Array.from(mip1)] }], valuesType: 0 }); const c = T.parseTsnc(f); return c.valuesType === 0 && c.layers[2].weights[3] === 0.5; })());
    const bad = (name, fn, re) => { let m = ""; try { fn(); } catch (e) { m = String(e.message); } ok(name, re.test(m), m || "(no error)"); };
    bad("a wrong magic is refused", () => { const x = file.slice(); x[0] = 0x58; T.parseTsnc(x); }, /magic/);
    bad("a truncated file is refused", () => T.parseTsnc(file.subarray(0, file.length - 4)), /past the end/);
    bad("layers that do not chain are refused", () => T.parseTsnc(build({ layers: [layers[0], { ...layers[1], height: 2, weightsColMajor: [1, 0, 0, 1, 0, 0] }, layers[2]], latents: [{ width: 8, height: 8, mips: [Uint8Array.from(mip0), Uint8Array.from(mip1)] }] })), /chain/);
    bad("a latent count that does not give the first layer's inputs is refused", () => T.parseTsnc(build({ layers: [{ ...layers[0], height: 6, weightsColMajor: new Array(18).fill(0) }, layers[1], layers[2]], latents: [{ width: 8, height: 8, mips: [Uint8Array.from(mip0), Uint8Array.from(mip1)] }] })), /inputs/);
    bad("eleven outputs are refused (9 or 12 expected)", () => T.parseTsnc(build({ layers: [layers[0], layers[1], { width: 11, height: 3, weightsColMajor: new Array(33).fill(0), bias: new Array(11).fill(0) }], latents: [{ width: 8, height: 8, mips: [Uint8Array.from(mip0), Uint8Array.from(mip1)] }] })), /outputs/);
    globalThis.__bundleFile = file; globalThis.__layers = layers; globalThis.__mips = [mip0, mip1];
}

// ---- 2. BC1 texels ----
console.log("2. bc1Texel against hand-computed colours");
{
    const four = Uint8Array.from(block(RED, BLUE, [0b11100100, 0b11100100, 0b11100100, 0b11100100]));   // texels 0,1,2,3 of every row = index 0,1,2,3
    const c = (x) => Array.from(T.bc1Texel(four, 1, x, 0));
    ok("four-colour block (c0 > c1): index 0 red, 1 blue", c(0).join() === "255,0,0" && c(1).join() === "0,0,255");
    ok("index 2 = (2*red + blue) / 3 = 170,0,85 and index 3 = (red + 2*blue) / 3 = 85,0,170 (floor)", c(2).join() === "170,0,85" && c(3).join() === "85,0,170");
    const three = Uint8Array.from(block(BLUE, RED, [0b11100100, 0b11100100, 0b11100100, 0b11100100]));   // c0 <= c1 -> three-colour mode
    const d = (x) => Array.from(T.bc1Texel(three, 1, x, 0));
    ok("three-colour block (c0 <= c1): index 2 = midpoint 127,0,127; index 3 = transparent black 0,0,0", d(2).join() === "127,0,127" && d(3).join() === "0,0,0");
    ok("565 expansion: 0xFFFF is 255,255,255 and 0x07E0 is 0,255,0", Array.from(T.bc1Texel(Uint8Array.from(block(WHITE, 0, [0, 0, 0, 0])), 1, 0, 0)).join() === "255,255,255" && Array.from(T.bc1Texel(Uint8Array.from(block(GREEN, 0, [0, 0, 0, 0])), 1, 0, 0)).join() === "0,255,0");
    const two = Uint8Array.from([...block(RED, 0, [0, 0, 0, 0]), ...block(GREEN, 0, [0, 0, 0, 0])]);
    ok("blocks are row-major: texel (4,0) is the second block, texel (0,0) the first", Array.from(T.bc1Texel(two, 2, 4, 1)).join() === "0,255,0" && Array.from(T.bc1Texel(two, 2, 3, 3)).join() === "255,0,0");
}

// ---- 3. the network, against a row-major matrix written out by hand ----
console.log("3. runNetwork: column-major storage, bias, activation");
{
    // 3 inputs -> 2 -> 2 -> 9. W0 = [[1,2,3],[4,5,6]]: asymmetric so a transpose gives different numbers.
    const W0 = [[1, 2, 3], [4, 5, 6]], b0 = [0.5, -100], W1 = [[1, -1], [0.5, 2]], b1 = [0, 0.25];
    const W2 = Array.from({ length: 9 }, (_, r) => [r + 1, 0.5 * (r + 1)]), b2 = Array.from({ length: 9 }, (_, r) => r * 0.125);
    const lat = [{ width: 4, height: 4, mips: [Uint8Array.from(block(RED, 0, [0, 0, 0, 0]))] }];
    const f = build({ layers: [{ width: 2, height: 3, weightsColMajor: colMajor(W0), bias: b0 }, { width: 2, height: 2, weightsColMajor: colMajor(W1), bias: b1 }, { width: 9, height: 2, weightsColMajor: colMajor(W2), bias: b2 }], latents: lat, activation: 0 });
    const net = T.parseTsnc(f), x = [0.25, 0.5, 0.75];
    // by hand, row-major: h0 = relu(W0 x + b0) = relu([1*.25+2*.5+3*.75+.5, 4*.25+5*.5+6*.75-100]) = [4, 0]
    const h0 = [4, 0]; const h1 = [Math.max(0, W1[0][0] * h0[0] + W1[0][1] * h0[1] + b1[0]), Math.max(0, W1[1][0] * h0[0] + W1[1][1] * h0[1] + b1[1])];   // [4, 2.25]
    const want = Array.from({ length: 9 }, (_, r) => W2[r][0] * h1[0] + W2[r][1] * h1[1] + b2[r]);
    const got = T.runNetwork(net, x);
    ok("the hidden layers come out as hand-computed: relu clips the second unit of layer 0 (4*.25+5*.5+6*.75-100 < 0)", h0.join() === "4,0" && h1.join() === "4,2.25");
    ok("nine outputs equal the hand-computed row-major result to float32 precision", got.length === 9 && want.every((w, i) => Math.abs(w - got[i]) < 1e-5), `want[0]=${want[0]} got[0]=${got[0]}`);
    const transposed = T.runNetwork({ ...net, layers: net.layers.map((L, i) => i === 0 ? { ...L, weights: Float32Array.from(W0.flat()) } : L) }, x);   // the row-major array read as if column-major
    ok("a transposed reading would give a DIFFERENT first layer (so this check can see a layout mistake)", Math.abs(transposed[0] - got[0]) > 1e-3);
    const silu = T.parseTsnc(build({ layers: [{ width: 2, height: 3, weightsColMajor: colMajor(W0), bias: [0, 0] }, { width: 2, height: 2, weightsColMajor: colMajor(W1), bias: [0, 0] }, { width: 9, height: 2, weightsColMajor: colMajor(W2), bias: b2 }], latents: lat, activation: 1 }));
    ok("silu activation selected by the file's activation byte changes the result", Math.abs(T.runNetwork(silu, x)[0] - T.runNetwork({ ...silu, activation: 0 }, x)[0]) > 1e-3 && T.ACTIVATION_NAMES[silu.activation] === "silu");
}

// ---- 4. mips and sizes ----
console.log("4. mipFor and the byte arithmetic");
{
    ok("a 4096 latent read for a 1024 output uses mip 2; a 2048 latent uses mip 1; an output larger than the latent uses mip 0", T.mipFor(4096, 13, 1024) === 2 && T.mipFor(2048, 12, 1024) === 1 && T.mipFor(2048, 12, 4096) === 0);
    ok("mipFor stops at the last stored mip", T.mipFor(4096, 3, 16) === 2);
    ok("an output of exactly the latent's size uses mip 0", T.mipFor(256, 9, 256) === 0 && T.mipFor(4096, 13, 4096) === 0);
    const chain = T.bc1Mips(4096, 4096, 13), total = chain.reduce((a, m) => a + m.size, 0);
    ok("a 4096x4096 BC1 chain with 13 mips is 11,184,824 bytes (Intel's two bundles' latent offsets differ by 22 + this)", total === 11184824 && chain[0].size === 8388608 && chain[12].size === 8 && chain[11].w === 2);
    ok("non-power-of-two and tiny mips round up to whole blocks: 5x3 -> 2x1 blocks = 16 bytes; 1x1 -> 8 bytes", T.bc1Mips(5, 3, 3)[0].size === 16 && T.bc1Mips(5, 3, 3)[2].size === 8);
    const fake = { latents: [{ width: 4096, height: 4096, nMips: 13, mips: chain, data: new Uint8Array(0) }], layers: [{ weights: new Float32Array(10), bias: new Float32Array(4) }], valuesType: 1, images: 3, fileBytes: 0 };
    fake.latents[0].data = { length: total }; const r = T.sizeReport(fake);
    ok("plain BC7 + BC5 + BC1 at 4096x4096: 40 MiB without mips (Intel's own 40.0 MB figure), 55,924,120 bytes with 13 mips", r.plainSetNoMipsBytes === 41943040 && r.plainSetMipsBytes === 55924120, `${r.plainSetNoMipsBytes} / ${r.plainSetMipsBytes}`);
}

// ---- 5. decodeCpu end to end on the tiny bundle ----
console.log("5. decodeCpu: sampling position, mip choice, 8-bit rounding, saturation");
{
    const b = T.parseTsnc(globalThis.__bundleFile);
    const px = (imgs, k, W, x, y) => Array.from(imgs[k].subarray((y * W + x) * 4, (y * W + x) * 4 + 4));
    const i8 = T.decodeCpu(b, 8);
    // latent mip 0: 8x8, blocks (0,0)=RED idx0, (1,0)=GREEN, (0,1)=WHITE, (1,1)=BLUE (c0 with index 0 everywhere)
    ok("output 8: pixel (1,1) is block (0,0) = red -> image 0 = 255,0,0; image 1 = half = 128,0,0 (0.5*255 rounds to 128); image 2 = bias 1 saturated = 255", px(i8, 0, 8, 1, 1).join() === "255,0,0,255" && px(i8, 1, 8, 1, 1).join() === "128,0,0,255" && px(i8, 2, 8, 1, 1).join() === "255,255,255,255");
    ok("output 8: pixel (5,2) is block (1,0) = green; pixel (2,6) is block (0,1) = white; pixel (6,7) is block (1,1) = blue", px(i8, 0, 8, 5, 2).join() === "0,255,0,255" && px(i8, 0, 8, 2, 6).join() === "255,255,255,255" && px(i8, 0, 8, 6, 7).join() === "0,0,255,255");
    const i4 = T.decodeCpu(b, 4);
    ok("output 4 reads mip 1 (one red block): every pixel is red", [[0, 0], [3, 0], [0, 3], [3, 3]].every(([x, y]) => px(i4, 0, 4, x, y).join() === "255,0,0,255"));
    const i16 = T.decodeCpu(b, 16);
    ok("output 16 (larger than the latent) point-samples mip 0: pixel (9,3) is texel (4,1) = block (1,0) = green; (3,12) is texel (1,6) = block (0,1) = white", px(i16, 0, 16, 9, 3).join() === "0,255,0,255" && px(i16, 0, 16, 3, 12).join() === "255,255,255,255");
    ok("alpha is 255 everywhere and there are three images", i8.length === 3 && [0, 1, 2].every((k) => { for (let i = 3; i < i8[k].length; i += 4) if (i8[k][i] !== 255) return false; return true; }));
}

// ---- 6. the BMP reader and PSNR ----
console.log("6. parseBmp and psnrRgb");
{
    const bmp = (w, h, bpp, topDown, rgb) => { const stride = ((w * bpp + 31) >> 5) << 2, off = 54, buf = Buffer.alloc(off + stride * h); buf.write("BM"); buf.writeUInt32LE(off, 10); buf.writeUInt32LE(40, 14); buf.writeInt32LE(w, 18); buf.writeInt32LE(topDown ? -h : h, 22); buf.writeUInt16LE(1, 26); buf.writeUInt16LE(bpp, 28);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const sy = topDown ? y : h - 1 - y, p = off + sy * stride + x * (bpp >> 3), [r, g, b2] = rgb(x, y); buf[p] = b2; buf[p + 1] = g; buf[p + 2] = r; if (bpp === 32) buf[p + 3] = 255; } return new Uint8Array(buf); };
    const px = (x, y) => [x * 10, y * 20, 7];
    for (const [bpp, td] of [[24, false], [24, true], [32, false], [32, true]]) { const r = T.parseBmp(bmp(3, 2, bpp, td, px)); ok(`${bpp}-bit ${td ? "top-down" : "bottom-up"} reads back pixel (2,1) as 20,20,7`, r.width === 3 && r.height === 2 && Array.from(r.rgba.subarray((1 * 3 + 2) * 4, (1 * 3 + 2) * 4 + 3)).join() === "20,20,7"); }
    const a = new Uint8Array(16).fill(100), b2 = new Uint8Array(16).fill(101);
    ok("PSNR of a constant error of 1 is 10*log10(255^2) = 48.13 dB; identical images are Infinity", Math.abs(T.psnrRgb(a, b2) - 48.1308) < 1e-3 && T.psnrRgb(a, a) === Infinity);
}

// ---- 7. the WGSL's uniform packing against its struct ----
console.log("7. tsncGpu: the uniform words match the WGSL struct, the shader text follows the image count");
{
    const b = T.parseTsnc(globalThis.__bundleFile), w = paramWords(b, 8);
    ok("208 bytes = the struct P (32 header + 16 mip + 64 dim + 3 x 32 layers)", w.byteLength === 208 && /dim: array<vec4<u32>, 4>/.test(tsncWgsl(3)));
    ok("header: outW 8, outH 8, one latent, three images, activation 0", w[0] === 8 && w[1] === 8 && w[2] === 1 && w[3] === 3 && w[4] === 0);
    ok("latent 0 reads mip 0 at 8x8 (an 8-wide output on an 8-wide latent); dim lives at word 12 (vec4 stride)", w[8] === 0 && w[12] === 8 && w[13] === 8);
    ok("layer 2 record: width 9, height 3, rowStride 9, weight offset = layer 0 + layer 1 floats (9+3 + 9+3 = 24), bias offset 24 + 27", w[28 + 16] === 9 && w[28 + 17] === 3 && w[28 + 18] === 9 && w[28 + 19] === 24 && w[28 + 20] === 24 + 27);
    ok("the weight buffer holds every layer's weights then biases: 9+3+9+3+27+9 = 60 floats", weightFloats(b).length === 60);
    const s3 = tsncWgsl(3), s4 = tsncWgsl(4), s1 = tsncWgsl(1);
    ok("the fragment output struct has exactly one @location per image", (s3.match(/@location\(\d\) o\d:/g) || []).length === 3 && (s4.match(/@location\(\d\) o\d:/g) || []).length === 4 && (s1.match(/@location\(\d\) o\d:/g) || []).length === 1);
    ok("the shader samples with textureSampleLevel in a @fragment entry and never uses a compute entry (the compute form read zeros from BC1 under Dawn/SwiftShader)", /@fragment fn fs/.test(s3) && !/@compute/.test(s3) && /textureSampleLevel\(lat0/.test(s3));
    // the packed form: one text per bundle SHAPE
    const p = decoderWgsl(b, 8, 8, "packed"), other = { ...b, layers: b.layers.map((L) => ({ ...L, weights: L.weights.map((x) => x + 1) })) };
    ok("two forms of the network, loops and packed; loops is tsncWgsl's text, whatever the bundle", JSON.stringify(NETS) === '["loops","packed"]' && decoderWgsl(b, 8, 8, "loops") === s3);
    ok("packed: one output per image, no loop, no storage buffer; other weights in the same sizes give the same text, another output size or activation another", (p.match(/@location\(\d\) o\d:/g) || []).length === 3 && !/\bfor\b|storage/.test(p)
        && decoderWgsl(other, 8, 8, "packed") === p && decoderWgsl(b, 16, 16, "packed") !== p && decoderWgsl({ ...b, activation: 1 }, 8, 8, "packed") !== p);
    let threw = ""; try { decoderWgsl(b, 8, 8, "vector"); } catch (e) { threw = e.message; }
    ok("a form that does not exist is refused by name", /no net "vector"/.test(threw), threw);
}

// ---- 8. the WGSL decoder against decodeCpu, in a browser (SKIP when none can be launched) ----
console.log("8. the WGSL decoder against decodeCpu on a synthetic bundle (browser, SwiftShader or a GPU)");
{
    // 4 latents (64,64,32,32), random BC1 blocks, 12->16->16->9 with small random fp16 weights. Seeded.
    let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const lat = (w, h, nm) => ({ width: w, height: h, mips: T.bc1Mips(w, h, nm).map((m) => { const a = new Uint8Array(m.size); for (let i = 0; i < a.length; i++) a[i] = Math.floor(rnd() * 256); return a; }) });
    const mat = (r, c, s) => Array.from({ length: r }, () => Array.from({ length: c }, () => (rnd() - 0.5) * s));
    const L = [{ width: 16, height: 12, weightsColMajor: colMajor(mat(16, 12, 0.6)), bias: Array.from({ length: 16 }, () => rnd() * 0.3) }, { width: 16, height: 16, weightsColMajor: colMajor(mat(16, 16, 0.5)), bias: Array.from({ length: 16 }, () => rnd() * 0.3) }, { width: 9, height: 16, weightsColMajor: colMajor(mat(9, 16, 0.5)), bias: Array.from({ length: 9 }, () => 0.4 + rnd() * 0.2) }];
    const file = build({ layers: L, latents: [lat(64, 64, 7), lat(64, 64, 7), lat(32, 32, 6), lat(32, 32, 6)] });
    // and one whose sizes are no multiple of four and whose latents are two: 6->10->7->12, SiLU, four images (the packed form pads all of that with zeros)
    const odd = build({ activation: 1, latents: [lat(64, 64, 7), lat(32, 32, 6)], layers: [[10, 6, 0.6, 0.3], [7, 10, 0.5, 0.3], [12, 7, 0.5, 0]].map(([w, h, s, q]) => ({ width: w, height: h, weightsColMajor: colMajor(mat(w, h, s)), bias: Array.from({ length: w }, () => (q ? rnd() * q : 0.5)) })) });
    const why = webgpuSkipReason();
    if (why) skip("WGSL decode equals decodeCpu", why);
    else {
        const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, args: { files: [file, odd].map((f) => Buffer.from(f).toString("base64")), sizes: [64, 16, 128] }, script: `async (a) => {
            const T = await import("/render/tsncDecode.js"), G = await import("/render/tsncGpu.js");
            if (!navigator.gpu) return { skip: "no navigator.gpu" }; const ad = await navigator.gpu.requestAdapter(); if (!ad) return { skip: "no adapter" };
            if (!ad.features.has("texture-compression-bc")) return { skip: "adapter lacks texture-compression-bc" };
            const dev = await ad.requestDevice({ requiredFeatures: ["texture-compression-bc"] }); const errs = []; dev.onuncapturederror = (e) => errs.push(e.error.message.slice(0, 200));
            const texts = [], mk = dev.createShaderModule.bind(dev); dev.createShaderModule = (d) => { texts.push(d.code); return mk(d); };   // which form was really compiled
            const out = [], asked = [undefined, ...G.NETS.map((net) => ({ net }))];   // no options at all is the default
            for (const [f, b64] of a.files.entries()) { const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
            const b = T.parseTsnc(u8), up = G.uploadBundle(dev, b);
            for (const N of a.sizes) for (const o of asked) { texts.length = 0; const r = await G.decodeGpu(dev, b, up, N, N, o), ran = !texts.length || !/struct Out/.test(texts[0]) ? "kept" : texts[0].includes("PackedNet") ? "packed" : "loops", cpu = T.decodeCpu(b, N); for (let k = 0; k < b.images; k++) { const g = await G.readTexture(dev, r.tex[k], N); let mx = 0, over = 0; for (let i = 0; i < g.length; i++) { const d = Math.abs(g[i] - cpu[k][i]); if (d > mx) mx = d; if (d > 1) over++; } out.push({ f, net: o ? o.net : "default", ran, N, k, mx, over }); } } up.destroy(); }
            return { out, errs, keep: ad.features.size >= 0 }; }` });
        if (r.skipped) skip("WGSL decode equals decodeCpu", r.reason);
        else if (!r.ok) ok("the browser run completed", false, String(r.reason || "").slice(0, 200));
        else if (r.result && r.result.skip) skip("WGSL decode equals decodeCpu", r.result.skip);
        else {
            const res = r.result;
            ok("no GPU validation errors", res.errs.length === 0, res.errs.join("; "));
            const rows = res.out; ok(`all ${rows.length} comparisons ran: 64, 16 and 128 (an upsample past the 64 latents), three images of the first bundle and four of the second, by default and in each form`, rows.length === 63);
            // by default, then loops, then packed, at each size: what was compiled. The images agree, so they cannot show which form ran.
            const seq = [0, 1].map((f) => rows.filter((x) => x.f === f && x.k === 0).map((x) => x.ran).join(" "));
            ok("the default is packed (brain/TSNC_RIG_RUNSHEET.md RESULT 13), loops runs loops, and a text this device has compiled is not compiled again: packed once per bundle and size, loops once per image count", seq.every((q) => q === "packed loops kept packed kept kept packed kept kept"), seq.join(" | "));
            for (const net of ["default", ...NETS]) for (const f of [0, 1]) { const q = rows.filter((x) => x.net === net && x.f === f), worst = Math.max(...q.map((x) => x.mx)), over = q.reduce((a, x) => a + x.over, 0);
                ok(`${net}, ${f ? "6->10->7->12 SiLU, two latents, four images" : "12->16->16->9 ReLU, four latents"}: differs from decodeCpu by at most 1 in 8 bits on every pixel of every image (float32 against float64 rounding)`, q.length > 0 && worst <= 1 && over === 0, `worst ${worst}, values over 1: ${over}`); }
        }
    }
}

// ---- 9. Intel's own files, when present ----
console.log("9. Intel's test bundles against its reference images (SWEK_TSNC_DATA)");
{
    const dir = process.env.SWEK_TSNC_DATA, N = 1024;
    if (!dir) skip("test1.tsnc and test2.tsnc against the three 4096x4096 references", "set SWEK_TSNC_DATA to a folder holding both bundles and default_mat_0_ref_{diff,norm,arm}.bmp (Git LFS files in intel/tsnc tests/data)");
    else {
        const box = (src, W) => { const f = W / N, out = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const s = [0, 0, 0]; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) { const p = ((y * f + j) * W + x * f + i) * 4; s[0] += src[p]; s[1] += src[p + 1]; s[2] += src[p + 2]; } const q = (y * N + x) * 4; out[q] = Math.round(s[0] / (f * f)); out[q + 1] = Math.round(s[1] / (f * f)); out[q + 2] = Math.round(s[2] / (f * f)); out[q + 3] = 255; } return out; };
        const names = ["diff", "norm", "arm"], refs = names.map((n) => { const bm = T.parseBmp(fs.readFileSync(path.join(dir, `default_mat_0_ref_${n}.bmp`))); return box(bm.rgba, bm.width); });
        for (const [file, h, bytes, want] of [["test1.tsnc", 16, 27963545, [30.46, 43.59, 42.36]], ["test2.tsnc", 32, 27965817, [30.87, 43.82, 43.04]]]) {
            const raw = fs.readFileSync(path.join(dir, file)), b = T.parseTsnc(raw), imgs = T.decodeCpu(b, N);
            ok(`${file}: 12 -> ${h} -> ${h} -> 9, relu, float16, four latents (4096, 4096, 2048, 2048), ${bytes.toLocaleString("en-US")} bytes`, b.layers.map((l) => l.height + ">" + l.width).join() === `12>${h},${h}>${h},${h}>9` && b.activation === 0 && b.valuesType === 1 && b.latents.map((l) => l.width).join() === "4096,4096,2048,2048" && b.fileBytes === bytes);
            want.forEach((db, k) => { const p = T.psnrRgb(imgs[k], refs[k]); ok(`${file} image ${k + 1} against ${names[k]} (box-filtered to 1024): ${p.toFixed(2)} dB, recorded ${db}`, Math.abs(p - db) < 0.05); });
            const why = webgpuSkipReason(); if (why) { skip(`${file}: WGSL equals decodeCpu at 256`, why); continue; }
            const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, args: { b64: raw.toString("base64") }, script: `async (a) => {
                const T = await import("/render/tsncDecode.js"), G = await import("/render/tsncGpu.js"); const ad = navigator.gpu && await navigator.gpu.requestAdapter(); if (!ad || !ad.features.has("texture-compression-bc")) return { skip: "no adapter with texture-compression-bc" };
                const dev = await ad.requestDevice({ requiredFeatures: ["texture-compression-bc"] }), errs = []; dev.onuncapturederror = (e) => errs.push(e.error.message.slice(0, 200));
                const bin = atob(a.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
                const b = T.parseTsnc(u8), up = G.uploadBundle(dev, b), cpu = T.decodeCpu(b, 256), out = {};
                for (const net of G.NETS) { const r = await G.decodeGpu(dev, b, up, 256, 256, { net }); let mx = 0; for (let k = 0; k < 3; k++) { const g = await G.readTexture(dev, r.tex[k], 256); for (let i = 0; i < g.length; i++) mx = Math.max(mx, Math.abs(g[i] - cpu[k][i])); } out[net] = mx; }
                return { out, errs }; }` });
            if (r.skipped || (r.result && r.result.skip)) skip(`${file}: WGSL equals decodeCpu at 256`, r.reason || r.result.skip);
            else ok(`${file}: both WGSL forms differ from decodeCpu by at most 1 in 8 bits at 256 (SwiftShader; a real GPU reads BC1 differently, RESULT 9)`, r.ok && !r.result.errs.length && NETS.every((n) => r.result.out[n] <= 1), r.ok ? JSON.stringify(r.result) : String(r.reason).slice(0, 160));
        }
    }
}

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
