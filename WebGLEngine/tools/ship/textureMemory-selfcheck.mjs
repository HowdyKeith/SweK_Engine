// WebGLEngine/tools/ship/textureMemory-selfcheck.mjs -- UNNUMBERED. Run: node tools/ship/textureMemory-selfcheck.mjs
// GATES tools/ship/textureMemory.mjs (the count behind `swek-texture-memory`, brain/TSNC_RIG_RUNSHEET.md) and its command takeTextureMemory.mjs: byte sizes by hand, the registered reading, and, in a browser, a page that
// makes textures of known sizes in WebGL2 and WebGPU, fills them each way, frees some, and must be counted to the byte.
// SABOTAGES (2026-12-22, each on an overlay copy, watched go red by name; reds in brackets): mips not counted [3]; deleted textures stay [2]; destroyed GPU textures stay [1]; the kind can go down [1]; a canvas is data [6]; cube faces
// overwrite one another [3]; samples not counted [2]; layers not counted [2]; renderbuffers not counted [2]; a sub-image leaves the kind [3]; WebGPU image copies not seen [3]; the peak follows the present [1]; BC1 at a whole byte [1];
// the 1 GB line includes itself, the 256 MB line at 512, a tie outweighs, failed pages count as opened [1 each]; the hook installed late [2]; one second for six [1]; only the top document read [1]; frames not added [2]; a worker's
// canvas not noticed [1]; a 2D context counts as drawing [1]; missing files not named [1]. The active texture slot ignored went 0 red at first (the cube sat on a different target); the two-slot row was added for it [1].
// FOUND BY THIS GATE while it was written: refilling level 0 dropped the generated mips from the count. FOUND BY READING THE FIRST RUN: only the top document was read, so a page that draws in a frame showed nothing.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as M from "./textureMemory.mjs";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0; const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; }, eq = (n, a, b) => ok(n, JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);

console.log("1. sizes by hand");
eq("WebGPU texels: rgba8 4, bgra8-srgb 4, r8 1, rg16float 4, rgba16float 8, rgba32float 16, r32float 4, rgb10a2 4, depth24plus 4, depth16 2, depth32float-stencil8 5", ["rgba8unorm", "bgra8unorm-srgb", "r8unorm", "rg16float", "rgba16float", "rgba32float", "r32float", "rgb10a2unorm", "depth24plus", "depth16unorm", "depth32float-stencil8"].map(M.gpuTexel), [4, 4, 1, 4, 8, 16, 4, 4, 4, 2, 5]);
eq("compressed: BC1 and BC4 half a byte, BC3 BC5 BC7 one, ETC2 RGB half, ASTC 4x4 one, ASTC 8x8 a quarter", ["bc1-rgba-unorm", "bc4-r-unorm", "bc3-rgba-unorm", "bc5-rg-unorm", "bc7-rgba-unorm-srgb", "etc2-rgb8unorm", "astc-4x4-unorm", "astc-8x8-unorm"].map(M.gpuTexel), [0.5, 0.5, 1, 1, 1, 0.5, 1, 0.25]);
eq("WebGL: RGBA8 4, SRGB8_ALPHA8 4, R8 1, RG8 2, RGB8 3, RGBA16F 8, RGBA32F 16, R32F 4, DEPTH24_STENCIL8 4, DXT1 half, DXT5 1", [0x8058, 0x8C43, 0x8229, 0x822B, 0x8051, 0x881A, 0x8814, 0x822E, 0x88F0, 0x83F1, 0x83F3].map((f) => M.glTexel(f)), [4, 4, 1, 2, 3, 8, 16, 4, 4, 0.5, 1]);
eq("WebGL unsized: RGBA bytes 4, RGBA float 16, RGB bytes 3, RGB 565 2, LUMINANCE 1, ALPHA half float 2", [M.glTexel(0x1908), M.glTexel(0x1908, 0x1406), M.glTexel(0x1907), M.glTexel(0x1907, 0x8363), M.glTexel(0x1909), M.glTexel(0x1906, 0x140B)], [4, 16, 3, 2, 1, 2]);
eq("a 4x4 RGBA8 chain is 64 + 16 + 4 bytes; six faces of it six times that; an 8x8x8 volume chain halves its depth too; four samples cost four times", [M.chainBytes(4, 4, 1, 3, 4), M.chainBytes(4, 4, 6, 3, 4), M.chainBytes(8, 8, 8, 4, 1, true), M.chainBytes(10, 10, 1, 1, 4, false, 4)], [84, 504, 512 + 64 + 8 + 1, 1600]);
eq("full chains: 1 -> 1, 256 -> 9, 300x20 -> 9", [M.fullLevels(1, 1), M.fullLevels(256, 256), M.fullLevels(300, 20)], [1, 9, 9]);

console.log("2. the registered reading");
{
    const row = (page, image, data = 0, none = 0, more = {}) => ({ page, ok: true, missing: [], peak: { image: image * M.MB, data: data * M.MB, none: none * M.MB }, ...more });
    const r = M.read([row("a", 1025), row("b", 1024), row("c", 257, 0, 300), row("d", 256), row("e", 65, 10, 60), row("f", 0, 1), row("g", 0), { page: "h", ok: false }, row("i", 2, 2, 0, { missing: ["x.glb"] })]);
    eq("the registered lines are 1 GB and 256 MB", [M.SHORT, M.LOOK], [2 ** 30, 2 ** 28]);
    eq("over 1 GB is short, over 256 MB is a second look, and both lines are strict", [r.short, r.look], [["a"], ["a", "b", "c"]]);
    eq("over 64 MB; pages; opened; the one that failed; with textures; with images", [r.over64, r.pages, r.opened, r.failed, r.withTextures, r.withImages], [["a", "b", "c", "d", "e"], 9, 8, ["h"], 7, 6]);
    eq("pages that made a WebGL or WebGPU context (a 2D one is not that), and pages drawn by a worker", [M.read([row("a", 0, 0, 0, { ctx: { "2d": 1 } }), row("b", 0, 0, 0, { ctx: { webgl2: 1 } }), row("c", 0, 0, 0, { ctx: { gpudevice: 1 }, offscreen: 1 })])].map((q) => [q.drew, q.blind])[0], [2, ["c"]]);
    const m = (i, api, big) => ({ now: { none: 1, data: 2, image: i }, peak: { none: 1, data: 2, image: i }, peakTotal: 3 + i, count: { none: 1, data: 0, image: 1 }, made: 2, frames: i, api, ctx: { webgl2: 1 }, offscreen: 0, big, hookErrors: [] }), g = M.merge([m(5, ["webgl2"], [{ bytes: 5 }]), m(9, ["webgl2", "webgpu"], [{ bytes: 9 }])]);
    eq("frames of one page are added up", [g.now.image, g.peak.data, g.peakTotal, g.count.image, g.documents, g.api, g.ctx.webgl2, g.big.map((x) => x.bytes)], [14, 4, 20, 2, 2, ["webgl2", "webgpu"], 2, [9, 5]]);
    eq("pages where targets and data outweigh images (a tie is not that); pages with something missing; the top row", [r.othersOutweigh, r.missing, r.top[0].page, r.top[0].imageMB], [3, 1, "a", 1025]);
}

console.log("3. a page with textures of known size (browser)");
const why = webgpuSkipReason();
if (why) console.log("  SKIP  the browser half   " + why);
else {
    const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 90000, args: { hook: M.HOOK }, script: `async (a) => {
        (0, eval)(a.hook); const out = {}, snap = (n) => { const m = window.__texmem(); out[n] = [m.now.image, m.now.data, m.now.none]; };
        const cv = document.createElement("canvas"); cv.width = cv.height = 32; const c2 = cv.getContext("2d"); c2.fillRect(0, 0, 32, 32); const bm = await createImageBitmap(cv);
        const gl = document.createElement("canvas").getContext("webgl2"); if (gl) { const T = gl.TEXTURE_2D, tex = (t = T) => { const x = gl.createTexture(); gl.bindTexture(t, x); return x; };
            const one = tex(); gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); snap("canvas32"); gl.generateMipmap(T); snap("mips");
            tex(); gl.texImage2D(T, 0, gl.RGBA32F, 16, 8, 0, gl.RGBA, gl.FLOAT, new Float32Array(16 * 8 * 4)); snap("float16x8");
            const rt = tex(); gl.texStorage2D(T, 1, gl.RGBA16F, 64, 64); snap("target"); gl.texSubImage2D(T, 0, 0, 0, 32, 32, gl.RGBA, gl.UNSIGNED_BYTE === 0 ? 0 : gl.HALF_FLOAT, new Uint16Array(32 * 32 * 4)); snap("targetFilled");
            gl.activeTexture(gl.TEXTURE3); const cu = tex(gl.TEXTURE_CUBE_MAP); for (let i = 0; i < 6; i++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA8, 8, 8, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); snap("cube"); gl.activeTexture(gl.TEXTURE0);
            const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, 100, 10); snap("depth");
            gl.bindTexture(T, one); gl.texImage2D(T, 0, gl.RGBA, 32, 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4096)); snap("refilled"); gl.deleteTexture(one); gl.deleteTexture(rt); gl.deleteRenderbuffer(rb); snap("freed");
            const a0 = tex(); gl.activeTexture(gl.TEXTURE1); const b1 = tex(); gl.activeTexture(gl.TEXTURE0); gl.texImage2D(T, 0, gl.RGBA8, 8, 8, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.deleteTexture(b1); snap("unit0"); gl.deleteTexture(a0); snap("unit0gone"); }
        const g0 = window.__texmem().now, ad = navigator.gpu && await navigator.gpu.requestAdapter(); if (ad) { const dev = await ad.requestDevice(), U = GPUTextureUsage, d = (n) => { const m = window.__texmem().now; out[n] = [m.image - g0.image, m.data - g0.data, m.none - g0.none]; };
            const t1 = dev.createTexture({ size: [32, 32], format: "rgba8unorm", usage: U.TEXTURE_BINDING | U.COPY_DST | U.RENDER_ATTACHMENT }); d("gpuEmpty"); dev.queue.copyExternalImageToTexture({ source: bm }, { texture: t1 }, [32, 32]); d("gpuImage");
            const t2 = dev.createTexture({ size: { width: 16, height: 16, depthOrArrayLayers: 2 }, mipLevelCount: 2, format: "r32float", usage: U.TEXTURE_BINDING | U.COPY_DST }); dev.queue.writeTexture({ texture: t2 }, new Float32Array(256), { bytesPerRow: 64 }, [16, 16]); d("gpuData");
            const t3 = dev.createTexture({ size: [64, 64], format: "depth24plus", sampleCount: 4, usage: U.RENDER_ATTACHMENT }); d("gpuDepth4"); t1.destroy(); t3.destroy(); d("gpuFreed"); }
        const m = window.__texmem(); return { out, api: m.api, errs: m.hookErrors, peak: m.peak, peakTotal: m.peakTotal, big: m.big }; }` });
    if (r.skipped) console.log("  SKIP  the browser half   " + r.reason);
    else if (!r.ok) ok("the page ran", false, String(r.reason).slice(0, 200));
    else {
        const o = r.result.out, F = 16 * 8 * 16, RT = 64 * 64 * 8, CU = 6 * 8 * 8 * 4, chain = 4096 + 1024 + 256 + 64 + 16 + 4;
        eq("no wrapped call threw, and both APIs were seen", [r.result.errs, r.result.api], [[], ["webgl2", "webgpu"]]);
        eq("WebGL2, [image, data, none]: a 32x32 canvas is 4096 bytes of image; its mips add a third", [o.canvas32, o.mips], [[4096, 0, 0], [chain, 0, 0]]);
        eq("...a 16x8 float array is data; an empty 64x64 half-float target is neither, and is data once an array is written into it", [o.float16x8, o.target, o.targetFilled], [[chain, F, 0], [chain, F, RT], [chain, F + RT, 0]]);
        eq("...six empty faces bound on another unit, and a depth renderbuffer, are targets", [o.cube, o.depth], [[chain, F + RT, CU], [chain, F + RT, CU + 4000]]);
        eq("...an image texture refilled from an array stays an image; freed textures and renderbuffers leave the count", [o.refilled, o.freed], [[chain, F + RT, CU + 4000], [0, F, CU]]);
        eq("...with textures bound in two slots, an upload goes to the one in the active slot", [o.unit0, o.unit0gone], [[0, F, CU + 256], [0, F, CU]]);
        eq("WebGPU: empty, then an image copied in; an array written into two layers with two mips", [o.gpuEmpty, o.gpuImage, o.gpuData], [[0, 0, 4096], [4096, 0, 0], [4096, 2 * (1024 + 256), 0]]);
        eq("...four-sample depth costs four times; destroy takes textures out", [o.gpuDepth4, o.gpuFreed], [[4096, 2560, 65536], [0, 2560, 0]]);
        eq("the peak remembers what was freed", [r.result.peak.image, r.result.peak.none], [chain, Math.max(RT, CU + 65536)]);
    }
}

console.log("4. the command");
{ const s = fs.readFileSync(path.join(ENG, "tools", "ship", "takeTextureMemory.mjs"), "utf8"); ok("installs the hook before the page's own scripts, waits the registered six seconds by default, opens every page at the root, and has no exports", /addInitScript\(HOOK\)/.test(s) && /"--settle", "6000"/.test(s) && /readdirSync\(ROOT\)\.filter\(\(f\) => f\.endsWith\("\.html"\)\)/.test(s) && !/^export /m.test(s)); }

if (!why) {   // end to end, on three pages of its own: a texture in the page, one in a frame of it, and a canvas given to a worker
    const T = fs.mkdtempSync(path.join(os.tmpdir(), "swek-texmem-")), tex = (n) => `<script>const c = document.createElement("canvas"); c.width = c.height = ${n}; c.getContext("2d").fillRect(0, 0, 1, 1); const gl = document.createElement("canvas").getContext("webgl2"); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);</script>`;
    fs.writeFileSync(path.join(T, "a.html"), `<!doctype html>${tex(64)}<iframe src="in/b.html"></iframe><img src="gone.png">`); fs.mkdirSync(path.join(T, "in")); fs.writeFileSync(path.join(T, "in", "b.html"), `<!doctype html>${tex(32)}`); fs.writeFileSync(path.join(T, "c.html"), "<!doctype html><script>document.createElement('canvas').transferControlToOffscreen();</script>");
    const r = spawnSync(process.execPath, [path.join(ENG, "tools/ship/takeTextureMemory.mjs"), "--root", T, "--only", "a.html,c.html", "--settle", "500", "--jobs", "2", "--out", path.join(T, "o.json")], { encoding: "utf8", timeout: 60000 }), o = r.status === 0 ? JSON.parse(fs.readFileSync(path.join(T, "o.json"), "utf8")) : { rows: [{}, {}], reading: {} }, [a, c] = o.rows;
    eq("the command counts a page and its frame together, names what the page could not load, sees two contexts of each kind, and calls a worker's page blind", [r.status, a.peak && a.peak.image, a.documents, a.missing, a.ctx, o.reading.blind, c.ok], [0, 64 * 64 * 4 + 32 * 32 * 4, 2, ["gone.png"], { "2d": 2, webgl2: 2 }, ["c.html"], true]);
    fs.rmSync(T, { recursive: true, force: true });
}

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
