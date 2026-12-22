// WebGLEngine/render/tsncDecode.js -- a reader and decoder for Intel TSNC (Texture Set Neural Compression) bundles.
//
// Written from Intel's published file-format document (docs/programming_guide/file_format.md in github.com/intel/tsnc, MIT,
// Copyright (C) 2026 Intel Corporation -- the notice is below) and their decode shader's behaviour (tools/tsnc_decoder:
// point-sample each BC1 latent at the output pixel centre, round to 8 bits, run the three-layer MLP, saturate and quantise).
// No HLSL is copied. Two decoders that must agree: decodeCpu (JavaScript, the oracle) and the WGSL in tsncDecodeWgsl().
//
// WHAT THE BUNDLE IS: up to four BC1 latent surfaces (3 channels each = the network's 12 inputs), then a 3-layer perceptron
// (width x height per layer; weights stored COLUMN-MAJOR: element (row r, column c) at c*rowStride + r), ReLU/SiLU/GELU between
// layers, 9 or 12 outputs = 3 or 4 RGB images. The per-latent shiftX/shiftY fields are NOT used by Intel's decoder and the
// two shipped test bundles hold garbage there; we ignore them as it does.
//
// Intel's licence, whole:
//
//   Copyright (C) 2026 Intel Corporation
//
//   Permission is hereby granted, free of charge, to any person obtaining a copy
//   of this software and associated documentation files (the "Software"),
//   to deal in the Software without restriction, including without limitation
//   the rights to use, copy, modify, merge, publish, distribute, sublicense,
//   and/or sell copies of the Software, and to permit persons to whom
//   the Software is furnished to do so, subject to the following conditions:
//
//   The above copyright notice and this permission notice shall be included
//   in all copies or substantial portions of the Software.
//
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
//   OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
//   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL
//   THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES
//   OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
//   ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE
//   OR OTHER DEALINGS IN THE SOFTWARE.
"use strict";

const f16 = (h) => {
    const s = (h & 0x8000) ? -1 : 1, e = (h >> 10) & 31, m = h & 1023;
    if (e === 0) return s * m * 2 ** -24;
    if (e === 31) return m ? NaN : s * Infinity;
    return s * (1 + m / 1024) * 2 ** (e - 15);
};

/** Byte size of each mip of a BC1 surface and the offsets of each: [{ w, h, bx, by, offset, size }]. */
export function bc1Mips(width, height, nMips) {
    const out = []; let off = 0;
    for (let m = 0; m < nMips; m++) {
        const w = Math.max(1, width >> m), h = Math.max(1, height >> m), bx = (w + 3) >> 2, by = (h + 3) >> 2, size = bx * by * 8;
        out.push({ w, h, bx, by, offset: off, size }); off += size;
    }
    return out;
}

/** Parse a .tsnc buffer (ArrayBuffer or Uint8Array). Throws a plain Error naming the first thing wrong. */
export function parseTsnc(input) {
    const u8 = input instanceof Uint8Array ? input : new Uint8Array(input), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (u8.length < 25) throw new Error("tsnc: file too short");
    if (String.fromCharCode(u8[0], u8[1], u8[2], u8[3]) !== "TSNC") throw new Error("tsnc: bad magic");
    const version = u8[4]; if (version !== 2 && version !== 1) throw new Error(`tsnc: unsupported version ${version}`);
    let o = 5; let hash = 0n;
    if (version > 1) { hash = dv.getBigUint64(o, true); o += 8; }
    const netOff = Number(dv.getBigUint64(o, true)); o += 8;
    const nLatents = dv.getUint32(o, true); o += 4;
    if (nLatents < 1 || nLatents > 4) throw new Error(`tsnc: ${nLatents} latents (1 to 4 expected)`);
    const latentOff = []; for (let i = 0; i < nLatents; i++) { latentOff.push(Number(dv.getBigUint64(o, true))); o += 8; }
    if (netOff >= u8.length) throw new Error("tsnc: network offset past the end");
    o = netOff; const nLayers = dv.getUint32(o, true), valuesType = u8[o + 4], activation = u8[o + 5]; o += 6;
    if (nLayers !== 3) throw new Error(`tsnc: ${nLayers} layers (this decoder reads the 3-layer network Intel's shader reads)`);
    if (valuesType > 1) throw new Error(`tsnc: unknown value type ${valuesType}`);
    if (activation > 2) throw new Error(`tsnc: unknown activation ${activation}`);
    const sz = valuesType ? 2 : 4, layers = [];
    for (let i = 0; i < nLayers; i++) {
        const width = dv.getUint32(o, true), height = dv.getUint32(o + 4, true); let wc = width * height, bc = width; o += 8;
        if (version > 1) { wc = dv.getUint32(o, true); bc = dv.getUint32(o + 4, true); o += 8; }
        if (o + (wc + bc) * sz > u8.length) throw new Error(`tsnc: layer ${i} runs past the end`);
        const rd = (n) => { const a = new Float32Array(n); for (let k = 0; k < n; k++) { a[k] = valuesType ? f16(dv.getUint16(o, true)) : dv.getFloat32(o, true); o += sz; } return a; };
        const weights = rd(wc), bias = rd(bc);
        const rowStride = Math.floor(wc / height);
        layers.push({ width, height, rowStride, weights, bias });
    }
    const latents = [];
    for (const L of latentOff) {
        if (L + 22 > u8.length) throw new Error("tsnc: latent header past the end");
        const width = dv.getUint32(L, true), height = dv.getUint32(L + 4, true), nMips = dv.getUint32(L + 8, true), format = u8[L + 20];
        if (format !== 0) throw new Error(`tsnc: latent format ${format} (BC1 = 0 expected)`);
        const mips = bc1Mips(width, height, nMips), total = mips.reduce((a, m) => a + m.size, 0);
        if (L + 22 + total > u8.length) throw new Error("tsnc: latent data runs past the end");
        latents.push({ width, height, nMips, mips, data: u8.subarray(L + 22, L + 22 + total) });
    }
    const L0 = layers[0], L1 = layers[1], L2 = layers[2];
    if (L0.height !== nLatents * 3) throw new Error(`tsnc: layer 0 takes ${L0.height} inputs but ${nLatents} latents give ${nLatents * 3}`);
    if (L1.height !== L0.width || L2.height !== L1.width) throw new Error("tsnc: layer sizes do not chain");
    if (L2.width !== 9 && L2.width !== 12) throw new Error(`tsnc: ${L2.width} outputs (9 or 12 expected)`);
    return { version, hash, valuesType, activation, layers, latents, outputs: L2.width, images: L2.width / 3, fileBytes: u8.length };
}

const ACT = [(x) => (x > 0 ? x : 0), (x) => x / (1 + Math.exp(-x)), (x) => 0.5 * x * (1 + Math.tanh(0.7978845608 * (x + 0.044715 * x * x * x)))];
export const ACTIVATION_NAMES = ["relu", "silu", "gelu"];

/** The 565 colour BC1 stores -> 8-bit RGB. */
const c565 = (c) => { const r = (c >> 11) & 31, g = (c >> 5) & 63, b = c & 31; return [(r << 3) | (r >> 2), (g << 2) | (g >> 4), (b << 3) | (b >> 2)]; };

/** Decode one BC1 texel. data = the mip's bytes, (x, y) in texels, bx = blocks per row. Returns [r,g,b] 0..255 (alpha ignored). */
export function bc1Texel(data, bx, x, y) {
    const b = ((y >> 2) * bx + (x >> 2)) * 8, c0 = data[b] | (data[b + 1] << 8), c1 = data[b + 2] | (data[b + 3] << 8);
    const i = (data[b + 4 + (y & 3)] >> (2 * (x & 3))) & 3, a = c565(c0), z = c565(c1);
    if (i === 0) return a; if (i === 1) return z;
    if (c0 > c1) return i === 2 ? a.map((v, k) => Math.floor((2 * v + z[k]) / 3)) : a.map((v, k) => Math.floor((v + 2 * z[k]) / 3));
    return i === 2 ? a.map((v, k) => (v + z[k]) >> 1) : [0, 0, 0];
}

/** Mip of a latent used for an output of the given width: the largest reduction that still has at least outW texels. */
export function mipFor(latentWidth, nMips, outW) { let m = 0; while (m + 1 < nMips && (latentWidth >> (m + 1)) >= outW) m++; return m; }

/** The network on one pixel: inputs = array of 3*nLatents values in 0..1; returns the outputs (unclamped). */
export function runNetwork(b, inputs) {
    const act = ACT[b.activation]; let x = inputs;
    for (let li = 0; li < 3; li++) {
        const L = b.layers[li], y = new Float32Array(L.width);
        for (let r = 0; r < L.width; r++) y[r] = L.bias[r];
        for (let c = 0; c < L.height; c++) { const v = x[c], base = c * L.rowStride; for (let r = 0; r < L.width; r++) y[r] += L.weights[base + r] * v; }
        if (li < 2) for (let r = 0; r < L.width; r++) y[r] = act(y[r]);
        x = y;
    }
    return x;
}

/** The oracle: decode outW x outH. Returns one Uint8Array(outW*outH*4) RGBA per image. */
export function decodeCpu(b, outW, outH = outW) {
    const imgs = Array.from({ length: b.images }, () => new Uint8Array(outW * outH * 4)), inp = new Float32Array(b.latents.length * 3);
    const sel = b.latents.map((L) => { const m = mipFor(L.width, L.nMips, outW); return { m, info: L.mips[m], data: L.data }; });
    for (let y = 0; y < outH; y++) for (let x = 0; x < outW; x++) {
        for (let i = 0; i < sel.length; i++) {
            const s = sel[i], tx = Math.min(s.info.w - 1, Math.floor(((x + 0.5) / outW) * s.info.w)), ty = Math.min(s.info.h - 1, Math.floor(((y + 0.5) / outH) * s.info.h));
            const c = bc1Texel(s.data.subarray(s.info.offset, s.info.offset + s.info.size), s.info.bx, tx, ty);
            inp[i * 3] = c[0] / 255; inp[i * 3 + 1] = c[1] / 255; inp[i * 3 + 2] = c[2] / 255;
        }
        const out = runNetwork(b, inp), p = (y * outW + x) * 4;
        for (let k = 0; k < b.images; k++) for (let j = 0; j < 3; j++) imgs[k][p + j] = Math.floor(Math.min(1, Math.max(0, out[k * 3 + j])) * 255 + 0.5);
        for (let k = 0; k < b.images; k++) imgs[k][p + 3] = 255;
    }
    return imgs;
}

/**
 * Sizes in bytes: the bundle as stored, and the same set as plain BCn at the largest latent's size -- image 1 BC7 (16 B/block), image 2 BC5 (16),
 * image 3 BC1 (8), a fourth BC7 -- with the same mip count and without mips. That pairing is the set Intel's own example uses (BC7 + BC5 + BC1);
 * it is OUR arithmetic, not a measurement of any encoder, and says nothing about quality.
 */
export function sizeReport(b) {
    const w = Math.max(...b.latents.map((l) => l.width)), h = Math.max(...b.latents.map((l) => l.height)), n = Math.max(...b.latents.map((l) => l.nMips));
    const block = [16, 16, 8, 16], chain = bc1Mips(w, h, n), none = bc1Mips(w, h, 1);
    let setMips = 0, setNoMips = 0;
    for (let i = 0; i < b.images; i++) { setMips += chain.reduce((a, m) => a + m.bx * m.by * block[i], 0); setNoMips += none.reduce((a, m) => a + m.bx * m.by * block[i], 0); }
    const latentBytes = b.latents.reduce((a, l) => a + l.data.length, 0), latentMip0Bytes = b.latents.reduce((a, l) => a + l.mips[0].size, 0);
    const weightBytes = b.layers.reduce((a, L) => a + (L.weights.length + L.bias.length) * (b.valuesType ? 2 : 4), 0);
    return { width: w, height: h, mips: n, fileBytes: b.fileBytes, latentBytes, latentMip0Bytes, weightBytes, plainSetMipsBytes: setMips, plainSetNoMipsBytes: setNoMips,
        ratioWithMips: setMips / b.fileBytes, ratioNoMips: setNoMips / (latentMip0Bytes + weightBytes) };
}

/** BMP (BI_RGB, 24 or 32 bpp, either row order) -> { width, height, rgba: Uint8Array }. */
export function parseBmp(input) {
    const u8 = input instanceof Uint8Array ? input : new Uint8Array(input), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (u8[0] !== 0x42 || u8[1] !== 0x4d) throw new Error("bmp: bad magic");
    const dataOff = dv.getUint32(10, true), width = dv.getInt32(18, true); let height = dv.getInt32(22, true); const bpp = dv.getUint16(28, true), comp = dv.getUint32(30, true);
    if (comp !== 0 && comp !== 3) throw new Error(`bmp: compression ${comp} unsupported`);
    if (bpp !== 24 && bpp !== 32) throw new Error(`bmp: ${bpp} bpp unsupported`);
    const bottomUp = height > 0; height = Math.abs(height); const bytes = bpp >> 3, stride = ((width * bpp + 31) >> 5) << 2, rgba = new Uint8Array(width * height * 4);
    for (let y = 0; y < height; y++) { const sy = bottomUp ? height - 1 - y : y; let p = dataOff + sy * stride, q = y * width * 4;
        for (let x = 0; x < width; x++, p += bytes, q += 4) { rgba[q] = u8[p + 2]; rgba[q + 1] = u8[p + 1]; rgba[q + 2] = u8[p]; rgba[q + 3] = 255; } }
    return { width, height, rgba };
}

/** PSNR over RGB between two RGBA8 images of the same size; Infinity when identical. */
export function psnrRgb(a, b) {
    if (a.length !== b.length) throw new Error("psnr: sizes differ");
    let se = 0, n = 0; for (let i = 0; i < a.length; i += 4) for (let j = 0; j < 3; j++) { const d = a[i + j] - b[i + j]; se += d * d; n++; }
    return se === 0 ? Infinity : 10 * Math.log10(255 * 255 / (se / n));
}
