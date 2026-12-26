#!/usr/bin/env node
// WebGLEngine/render/tsncMaterial-selfcheck.mjs -- GATES render/tsncMaterial.js (a lit material that gets its maps from a TSNC bundle in one of five ways) and the pieces of render/tsncGpu.js it is built from.
// Run: node render/tsncMaterial-selfcheck.mjs   (exit 0 all-pass, 1 on any fail; no browser: the shaders themselves are run by tools/ship/tsncSphere-selfcheck.mjs, which also compares their pictures)
// SABOTAGES (on overlay copies, watched go red by name): M1b matrix transposed ........ 2 red. M2 weights read by the layer's width, not its stride ........ 2. M3 bias dropped ........ 2. M5b always relu ........ 1. M6 activation on the last
// layer too ........ 1. M9 the winding tsnc-demo.html had until 2026-12-22 (inside out) ........ 1. G1 one word of the decoder's shader changed ........ 1. What needs a device (makeScene, the pictures) is sabotaged in the study's gate.
"use strict";
import crypto from "node:crypto";
import * as M from "./tsncMaterial.js";
import { TSNC_WGSL_BINDINGS, TSNC_WGSL_FUNCTIONS, TSNC_WGSL_NETWORK, tsncWgsl, packLayers, packedNetwork } from "./tsncGpu.js";

let fails = 0;
const ok = (name, cond, detail = "") => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; };
const attempt = (name, f) => { try { f(); } catch (e) { ok(name + " (it threw)", false, String(e.message).slice(0, 200)); } };
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
/** A layer as parseTsnc gives it (weights by column, rowStride apart). The stride is wider than the layer, so a packer that uses the width instead is wrong. */
const layer = (width, height, rowStride = width + 3) => ({ width, height, rowStride, weights: Float32Array.from({ length: rowStride * height }, () => rnd() - 0.5), bias: Float32Array.from({ length: width }, () => rnd() - 0.5) });
const bundle = (sizes, activation = 0) => ({ activation, images: 3, layers: sizes.map(([w, h]) => layer(w, h)), latents: [2048, 2048, 1024, 1024].map((s) => ({ width: s, height: s, nMips: 1, mips: [{ w: s, h: s }] })) });

console.log("1. packLayers: the packed matrices do what the plain loops do");
attempt("packLayers", () => {
    for (const sizes of [[[16, 12], [16, 16], [9, 16]], [[10, 12], [7, 10], [9, 7]]]) {
        const b = bundle(sizes), k = packLayers(b); let worst = 0;
        b.layers.forEach((L, li) => {
            const x = Array.from({ length: L.height }, () => rnd()), { R, C, mat, bias } = k.layers[li], pad = [...x, 0, 0, 0];
            for (let r = 0; r < L.width; r++) {
                let plain = L.bias[r]; for (let c = 0; c < L.height; c++) plain += L.weights[c * L.rowStride + r] * x[c];
                let packed = k.data[k.nMats * 16 + (bias + (r >> 2)) * 4 + (r & 3)];   // WGSL's m * v: the sum over columns of m[col] * v[col], a matrix stored column by column
                for (let q = 0; q < C; q++) for (let col = 0; col < 4; col++) packed += k.data[(mat + (r >> 2) * C + q) * 16 + col * 4 + (r & 3)] * pad[q * 4 + col];
                worst = Math.max(worst, Math.abs(plain - packed));
            }
            if (R !== Math.ceil(L.width / 4) || C !== Math.ceil(L.height / 4)) worst = Infinity;
        });
        ok(`sizes ${sizes.map((s) => s.join("x")).join(", ")}: every output of every layer agrees`, worst < 1e-9, "worst difference " + worst);
        ok("  and the blocks and biases are counted once each", k.data.length === k.nMats * 16 + k.nBias * 4 && k.nMats === k.layers.reduce((s, l) => s + l.R * l.C, 0) && k.nBias === k.layers.reduce((s, l) => s + l.R, 0), `${k.nMats} matrices, ${k.nBias} bias vectors`);
    }
});

console.log("2. the shaders' text");
attempt("materialWgsl", () => {
    const b = bundle([[16, 12], [16, 16], [9, 16]]);
    ok("five ways, and the three that read the same texel are point, generic and packed", JSON.stringify(M.WAYS) === '["flat","point","trilinear","generic","packed"]' && JSON.stringify(M.SAME_TEXEL_WAYS) === '["point","generic","packed"]');
    const src = Object.fromEntries(M.WAYS.map((w) => [w, M.materialWgsl(w, b, 2048)]));
    const lit = (s) => s.slice(s.indexOf("let alb = pow(")), first = lit(src.flat);
    ok("the shading after the maps is the same text in all five, so only the way of getting the maps differs", first.length > 500 && M.WAYS.every((w) => lit(src[w]) === first));
    const texel = "let X = min(u32(fract(i.uv.x) * 2048.0), 2047u); let Y = min(u32(clamp(i.uv.y, 0.0, 1.0) * 2048.0), 2047u);";
    ok("point, generic and packed choose the texel with the same text; flat and trilinear choose none", M.WAYS.every((w) => src[w].includes(texel) === M.SAME_TEXEL_WAYS.includes(w)));
    ok("generic runs render/tsncGpu.js's own network text", src.generic.includes(TSNC_WGSL_NETWORK) && src.generic.includes(TSNC_WGSL_FUNCTIONS) && !src.packed.includes(TSNC_WGSL_NETWORK));
    ok("trilinear samples with a sampler; no other way does so with the material's textures", src.trilinear.includes("textureSample(tA, smp, i.uv)") && !/textureSample\(t[ANR]/.test(src.point + src.packed + src.generic + src.flat));
    ok("flat reads no texture at all", !/texture/.test(src.flat));
    const act = [0, 1, 2].map((a) => M.packedWgsl({ ...b, activation: a }, 2048, 1).match(/fn act4.*\{ return (.*); \}/)[1]);
    ok("the packed activation follows the bundle's: relu, SiLU, GELU", /^max\(x/.test(act[0]) && /^x \/ \(1\.0 \+ exp\(-x\)\)$/.test(act[1]) && /tanh/.test(act[2]), act.join(" | "));
    const net = packedNetwork(b, 2048, 2048, 1);
    ok("packed runs render/tsncGpu.js's own packed network, bindings and body", src.packed.includes(net.head) && src.packed.includes(net.body) && net.body.length > 1000);
    ok("the last layer has no activation, the others have", /let v3_0 = w\.bias/.test(src.packed) && /let v1_0 = act4\(/.test(src.packed) && /let v2_0 = act4\(/.test(src.packed));
    let threw = ""; try { M.materialWgsl("nearest", b, 64); } catch (e) { threw = e.message; }
    ok("the pipeline culls back faces", /cullMode: "back"/.test(M.makeScene.toString()));
    ok("a way that does not exist is refused by name", /no way "nearest"/.test(threw), threw);
});

console.log("3. render/tsncGpu.js: cutting the decoder into pieces did not change its shader");
{
    const h = (n) => crypto.createHash("sha256").update(tsncWgsl(n)).digest("hex").slice(0, 16);
    ok("tsncWgsl for 3 and 4 images hashes to what it was before the cut (taken from the text of 20720b55)", h(3) === "137080258172a1de" && h(4) === "d2abf2ebc1cafa81", `${h(3)} ${h(4)}`);
    ok("and it is made of the three pieces", [TSNC_WGSL_BINDINGS, TSNC_WGSL_FUNCTIONS, TSNC_WGSL_NETWORK].every((p) => p.length > 100 && tsncWgsl(3).includes(p)));
}

console.log("4. the sphere and the camera");
attempt("the sphere and the camera", () => {
    const { vtx, idx } = M.sphereMesh(), at = (i) => [vtx[i * 5], vtx[i * 5 + 1], vtx[i * 5 + 2]];
    let r = 0, inward = 0, flat = 0; for (let i = 0; i < vtx.length / 5; i++) r = Math.max(r, Math.abs(Math.hypot(...at(i)) - 1));
    for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [at(idx[t]), at(idx[t + 1]), at(idx[t + 2])], e = b.map((x, k) => x - a[k]), f = c.map((x, k) => x - a[k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2]; if (Math.hypot(...n) < 1e-9) flat++; else if (d < 0) inward++; }
    ok("every vertex is on the unit sphere", r < 1e-6);
    ok("every triangle runs counter-clockwise seen from outside, so culling back faces leaves the near side, once", inward === 0 && flat === 192, `${inward} of ${idx.length / 3 - flat} run the other way, ${flat} empty at the poles`);
    const corner = (dist, aspect) => { const t = Math.tan(0.35), d = [aspect * t, t, -1], o2 = dist * dist, L = Math.hypot(...d), b = dist / L; return b * b - (o2 - 1) >= 0; };   // does the ray through a corner of the frame meet the unit sphere?
    ok("from 1.4 the sphere fills a 16:9 frame to its corners; from 3.2 it does not", corner(1.4, 16 / 9) && !corner(3.2, 16 / 9));
    const u = M.sceneUniform({ dist: 3.2, aspect: 1 }), clip = (p) => [0, 1, 2, 3].map((q) => u[q] * p[0] + u[4 + q] * p[1] + u[8 + q] * p[2] + u[12 + q]), c = clip([0, 0, 0]);
    ok("the uniform is 40 floats, the centre of the sphere is in the middle of the frame at the camera's distance, and the camera position is that distance", u.length === 40 && Math.abs(c[0]) < 1e-6 && Math.abs(c[1]) < 1e-6 && Math.abs(c[3] - 3.2) < 1e-5 && c[2] / c[3] > 0 && c[2] / c[3] < 1 && Math.abs(u[38] - 3.2) < 1e-6);
});

console.log("5. every export is named here");
{
    const held = ["WAYS", "SAME_TEXEL_WAYS", "packedWgsl", "materialWgsl", "sphereMesh", "sceneUniform", "makeScene"];   // makeScene needs a device: tools/ship/tsncSphere-selfcheck.mjs draws with it
    ok("the library exports these and nothing else", JSON.stringify(Object.keys(M).sort()) === JSON.stringify([...held].sort()), Object.keys(M).join(","));
}

console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
process.exitCode = fails ? 1 : 0;
