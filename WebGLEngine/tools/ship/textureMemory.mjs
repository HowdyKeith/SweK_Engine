// WebGLEngine/tools/ship/textureMemory.mjs -- UNNUMBERED. How many bytes of texture a page keeps on the GPU, and where their contents came from.
// Registered as `swek-texture-memory` in brain/TSNC_RIG_RUNSHEET.md before it was written. Command: tools/ship/takeTextureMemory.mjs. Gate: tools/ship/textureMemory-selfcheck.mjs.
//
// HOOK runs in the page before the page's own scripts and wraps the calls that make, fill and free textures in WebGL, WebGL2 and WebGPU. Every texture is one of three kinds, and the kind only ever goes up:
//   none   nothing was ever uploaded: a render target, depth, storage. The GPU writes it. Renderbuffers and the page's own canvases' WebGPU textures: renderbuffers count here, canvas swap chains are not counted.
//   data   an array the page computed or fetched
//   image  an image element, bitmap, canvas, video or compressed blocks -- the only kind a texture codec could store
// It also counts the graphics contexts a page made (so "no textures" can be told from "drew nothing") and canvases handed to a worker: what a worker draws is NOT seen, and such a page is said to be blind.
// Bytes are the format's texel size times the texels of every level that exists; three-component formats are counted packed (drivers usually pad them), multisampled targets by their sample count.
"use strict";

/** Bytes per texel of a WebGPU format, or of a compressed one (bytes per texel, a fraction). Unknown: 4. Pure; also copied into the page by HOOK. */
export function gpuTexel(f) {
    const s = String(f);
    if (/^bc1-|^bc4-|^etc2-rgb8|^eac-r11/.test(s)) return 0.5;
    if (/^bc|^etc2-|^eac-/.test(s)) return 1;
    const a = /^astc-(\d+)x(\d+)/.exec(s); if (a) return 16 / (a[1] * a[2]);
    if (/^stencil8/.test(s)) return 1; if (/^depth16/.test(s)) return 2; if (/^depth32float-stencil8/.test(s)) return 5; if (/^depth/.test(s)) return 4;
    if (/^rgb10a2|^rg11b10|^rgb9e5/.test(s)) return 4;
    const m = /^(rgba|bgra|rg|r)(8|16|32)/.exec(s); return m ? ({ rgba: 4, bgra: 4, rg: 2, r: 1 })[m[1]] * m[2] / 8 : 4;
}
/** Bytes per texel of a WebGL internal format (sized or not) with the upload's type, or of a compressed one. Unknown: 4. Pure. */
export function glTexel(internal, type = 0x1401) {
    const sized = { 0x8229: 1, 0x8F94: 1, 0x8232: 1, 0x8231: 1, 0x822B: 2, 0x8F95: 2, 0x8238: 2, 0x8237: 2, 0x8051: 3, 0x8C41: 3, 0x8D62: 2, 0x8058: 4, 0x8C43: 4, 0x8F97: 4, 0x8D7C: 4, 0x8D8E: 4, 0x8057: 2, 0x8056: 2, 0x8059: 4, 0x906F: 4, 0x8C3A: 4, 0x8C3D: 4,
        0x822D: 2, 0x8234: 2, 0x8233: 2, 0x822F: 4, 0x823A: 4, 0x8239: 4, 0x881B: 6, 0x881A: 8, 0x8D76: 8, 0x8D88: 8, 0x822E: 4, 0x8236: 4, 0x8235: 4, 0x8230: 8, 0x823C: 8, 0x823B: 8, 0x8815: 12, 0x8814: 16, 0x8D70: 16, 0x8D82: 16,
        0x81A5: 2, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x8CAD: 8, 0x8D48: 1,
        0x83F0: 0.5, 0x83F1: 0.5, 0x83F2: 1, 0x83F3: 1, 0x8C4C: 0.5, 0x8C4D: 0.5, 0x8C4E: 1, 0x8C4F: 1, 0x8DBB: 0.5, 0x8DBC: 0.5, 0x8DBD: 1, 0x8DBE: 1, 0x8E8C: 1, 0x8E8D: 1, 0x8E8E: 1, 0x8E8F: 1, 0x9274: 0.5, 0x9275: 0.5, 0x9278: 1, 0x9279: 1, 0x93B0: 1, 0x93D0: 1, 0x8D64: 0.5 };
    if (sized[internal] !== undefined) return sized[internal];
    const n = { 0x1908: 4, 0x1907: 3, 0x190A: 2, 0x1909: 1, 0x1906: 1, 0x1902: 1, 0x84F9: 1 }[internal]; if (!n) return 4;
    if (type === 0x8363 || type === 0x8033 || type === 0x8034) return 2; if (type === 0x84FA) return 4;
    return n * ({ 0x1406: 4, 0x1405: 4, 0x1404: 4, 0x140B: 2, 0x8D61: 2, 0x1403: 2, 0x1402: 2 }[type] || 1);
}
/** Bytes of `levels` mips of a w x h x layers texture (volume: the depth halves too) at `texel` bytes. Pure. */
export function chainBytes(w, h, layers, levels, texel, volume = false, samples = 1) {
    let s = 0; for (let i = 0; i < levels; i++) s += Math.max(1, w >> i) * Math.max(1, h >> i) * (volume ? Math.max(1, layers >> i) : layers) * texel; return s * samples;
}
/** Levels of a full chain. Pure. */
export const fullLevels = (w, h, d = 1) => 1 + Math.floor(Math.log2(Math.max(w, h, d, 1)));

/** The page-side half. Its result is read with window.__texmem(). */
export const HOOK = `(() => {
  const gpuTexel = ${gpuTexel}, glTexel = ${glTexel}, chainBytes = ${chainBytes}, fullLevels = ${fullLevels};
  const RANK = { none: 0, data: 1, image: 2 }, all = new Set(), now = { none: 0, data: 0, image: 0 }, peak = { none: 0, data: 0, image: 0 }, api = new Set(); let peakTotal = 0, made = 0, frames = 0;
  const bump = () => { for (const k in now) peak[k] = Math.max(peak[k], now[k]); peakTotal = Math.max(peakTotal, now.none + now.data + now.image); };
  const size = (r, bytes) => { now[r.kind] += bytes - r.bytes; r.bytes = bytes; bump(); };
  const rise = (r, kind) => { if (RANK[kind] > RANK[r.kind]) { now[r.kind] -= r.bytes; r.kind = kind; now[kind] += r.bytes; bump(); } };
  const rec = (what) => { const r = { kind: "none", bytes: 0, what, levels: null }; all.add(r); made++; return r; };
  const drop = (r) => { if (r && all.delete(r)) now[r.kind] -= r.bytes; };
  const srcKind = (s) => { if (!s) return null; const n = Object.prototype.toString.call(s); return /HTML(Image|Canvas|Video)Element|ImageBitmap|OffscreenCanvas|VideoFrame/.test(n) ? "image" : "data"; };
  const raf = window.requestAnimationFrame.bind(window), tick = () => { frames++; raf(tick); }; raf(tick);
  // ---- contexts, and what this hook cannot see
  const ctx = {}; let offscreen = 0; const more = (k) => { ctx[k] = (ctx[k] || 0) + 1; };
  for (const C of [window.HTMLCanvasElement, window.OffscreenCanvas]) if (C) { const g = C.prototype.getContext; C.prototype.getContext = function (t, ...a) { const c = g.call(this, t, ...a); if (c && !this.__texmemCtx) { try { this.__texmemCtx = 1; } catch {} more(String(t)); } return c; }; }
  if (window.HTMLCanvasElement && HTMLCanvasElement.prototype.transferControlToOffscreen) { const o = HTMLCanvasElement.prototype.transferControlToOffscreen; HTMLCanvasElement.prototype.transferControlToOffscreen = function () { offscreen++; return o.call(this); }; }
  if (window.GPUAdapter) { const q = GPUAdapter.prototype.requestDevice; GPUAdapter.prototype.requestDevice = function (...a) { more("gpudevice"); return q.apply(this, a); }; }
  // ---- WebGL and WebGL2
  const T2 = 0x0DE1, T3 = 0x806F, A2 = 0x8C1A, CUBE = 0x8513, isCube = (t) => t >= 0x8515 && t <= 0x851A;
  for (const P of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) { if (!P) continue; const p = P.prototype, W = new WeakMap(), state = new WeakMap();
    const st = (gl) => { let s = state.get(gl); if (!s) { s = { unit: 0, bound: new Map(), rb: null }; state.set(gl, s); api.add(P === window.WebGL2RenderingContext ? "webgl2" : "webgl"); } return s; };
    const wrap = (n, f) => { const o = p[n]; if (typeof o !== "function") return; p[n] = function (...a) { const r = o.apply(this, a); try { f(this, a, r); } catch (e) { (window.__texmemErr = window.__texmemErr || []).push(n + ": " + e.message); } return r; }; };
    const cur = (gl, target) => { const t = isCube(target) ? CUBE : target, s = st(gl), tex = s.bound.get(s.unit + ":" + t); return tex ? W.get(tex) : null; };
    const levelSet = (r, key, bytes) => { if (!r.levels) r.levels = new Map(); r.levels.set(key, bytes); let s = 0; for (const v of r.levels.values()) s += v; size(r, s); };
    wrap("createTexture", (gl, a, t) => { if (t) { st(gl); W.set(t, rec("tex")); } });
    wrap("deleteTexture", (gl, a) => { if (a[0]) drop(W.get(a[0])); });
    wrap("activeTexture", (gl, a) => { st(gl).unit = a[0] - 0x84C0; });
    wrap("bindTexture", (gl, a) => { const s = st(gl); s.bound.set(s.unit + ":" + a[0], a[1]); });
    wrap("texImage2D", (gl, a) => { const r = cur(gl, a[0]); if (!r) return; let w, h, src, fmt = a[2], type; if (a.length <= 6) { src = a[5]; type = a[4]; w = src.naturalWidth || src.videoWidth || src.displayWidth || src.width; h = src.naturalHeight || src.videoHeight || src.displayHeight || src.height; } else { w = a[3]; h = a[4]; type = a[7]; src = a[8]; }
      const texel = glTexel(fmt, type); r.dims = r.dims && a[1] ? r.dims : [w, h]; r.texel = texel; levelSet(r, a[0] + ":" + a[1], w * h * texel); const k = typeof src === "number" ? "data" : srcKind(src); if (k) rise(r, k); });
    wrap("texSubImage2D", (gl, a) => { const r = cur(gl, a[0]); if (!r) return; const src = a.length <= 7 ? a[6] : a[8], k = typeof src === "number" ? "data" : srcKind(src); if (k) rise(r, k); });
    wrap("texImage3D", (gl, a) => { const r = cur(gl, a[0]); if (!r) return; const texel = glTexel(a[2], a[8]); r.dims = r.dims && a[1] ? r.dims : [a[3], a[4], a[5], a[0] === T3]; r.texel = texel; levelSet(r, "" + a[1], a[3] * a[4] * a[5] * texel); const k = typeof a[9] === "number" ? "data" : srcKind(a[9]); if (k) rise(r, k); });
    wrap("texSubImage3D", (gl, a) => { const r = cur(gl, a[0]); if (!r) return; const k = typeof a[10] === "number" ? "data" : srcKind(a[10]); if (k) rise(r, k); });
    wrap("compressedTexImage2D", (gl, a) => { const r = cur(gl, a[0]); if (!r) return; levelSet(r, a[0] + ":" + a[1], typeof a[6] === "number" ? a[6] : a[6].byteLength); r.compressed = true; rise(r, "image"); });
    wrap("compressedTexSubImage2D", (gl, a) => { const r = cur(gl, a[0]); if (r) { r.compressed = true; rise(r, "image"); } });
    wrap("compressedTexImage3D", (gl, a) => { const r = cur(gl, a[0]); if (!r) return; levelSet(r, "" + a[1], typeof a[7] === "number" ? a[7] : a[7].byteLength); r.compressed = true; rise(r, "image"); });
    wrap("compressedTexSubImage3D", (gl, a) => { const r = cur(gl, a[0]); if (r) { r.compressed = true; rise(r, "image"); } });
    wrap("texStorage2D", (gl, a) => { const r = cur(gl, a[0]); if (r) { r.dims = [a[3], a[4]]; size(r, chainBytes(a[3], a[4], a[0] === CUBE ? 6 : 1, a[1], glTexel(a[2]))); } });
    wrap("texStorage3D", (gl, a) => { const r = cur(gl, a[0]); if (r) { r.dims = [a[3], a[4], a[5]]; size(r, chainBytes(a[3], a[4], a[5], a[1], glTexel(a[2]), a[0] === T3)); } });
    wrap("copyTexImage2D", (gl, a) => { const r = cur(gl, a[0]); if (r) { r.dims = [a[5], a[6]]; levelSet(r, a[0] + ":" + a[1], a[5] * a[6] * glTexel(a[2])); } });
    wrap("generateMipmap", (gl, a) => { const r = cur(gl, a[0]); if (r && r.levels && r.dims) { const [w, h, d, vol] = r.dims, n = fullLevels(w, h, vol ? d : 1), faces = a[0] === CUBE ? [0, 1, 2, 3, 4, 5].map((f) => 0x8515 + f + ":") : a[0] === T2 ? [T2 + ":"] : [""];
      for (let i = 1; i < n; i++) for (const f of faces) r.levels.set(f + i, chainBytes(Math.max(1, w >> i), Math.max(1, h >> i), vol ? Math.max(1, d >> i) : d || 1, 1, r.texel)); let s = 0; for (const v of r.levels.values()) s += v; size(r, s); } });
    const RB = new WeakMap(); wrap("createRenderbuffer", (gl, a, t) => { if (t) { st(gl); RB.set(t, rec("rb")); } }); wrap("deleteRenderbuffer", (gl, a) => { if (a[0]) drop(RB.get(a[0])); }); wrap("bindRenderbuffer", (gl, a) => { st(gl).rb = a[1]; });
    wrap("renderbufferStorage", (gl, a) => { const r = RB.get(st(gl).rb); if (r) { r.dims = [a[2], a[3]]; size(r, a[2] * a[3] * glTexel(a[1])); } });
    wrap("renderbufferStorageMultisample", (gl, a) => { const r = RB.get(st(gl).rb); if (r) { r.dims = [a[3], a[4]]; size(r, a[3] * a[4] * glTexel(a[2]) * Math.max(1, a[1])); } });
  }
  // ---- WebGPU
  if (window.GPUDevice) { const G = new WeakMap(), dp = GPUDevice.prototype, mk = dp.createTexture; dp.createTexture = function (d) { const t = mk.call(this, d); try { api.add("webgpu"); const s = d.size, w = s.width || s[0], h = (s.height || s[1]) || 1, l = (s.depthOrArrayLayers || s[2]) || 1, r = rec("tex"); r.dims = [w, h, l]; r.compressed = /^(bc|etc|eac|astc)/.test(d.format); G.set(t, r); size(r, chainBytes(w, h, l, d.mipLevelCount || 1, gpuTexel(d.format), d.dimension === "3d", d.sampleCount || 1)); } catch (e) { (window.__texmemErr = window.__texmemErr || []).push("createTexture: " + e.message); } return t; };
    const de = GPUTexture.prototype.destroy; GPUTexture.prototype.destroy = function () { drop(G.get(this)); return de.call(this); };
    const q = GPUQueue.prototype, wt = q.writeTexture, ce = q.copyExternalImageToTexture;
    q.writeTexture = function (d, ...r) { const g = G.get(d.texture); if (g) rise(g, g.compressed ? "image" : "data"); return wt.call(this, d, ...r); };
    q.copyExternalImageToTexture = function (s, d, z) { const g = G.get(d.texture); if (g) rise(g, "image"); return ce.call(this, s, d, z); };
    const cp = GPUCommandEncoder.prototype, bt = cp.copyBufferToTexture; cp.copyBufferToTexture = function (s, d, z) { const g = G.get(d.texture); if (g) rise(g, g.compressed ? "image" : "data"); return bt.call(this, s, d, z); };
  }
  window.__texmem = () => { const big = [...all].filter((r) => r.kind === "image" && r.bytes).sort((a, b) => b.bytes - a.bytes).slice(0, 5).map((r) => ({ dims: (r.dims || []).slice(0, 3).join("x"), bytes: r.bytes, compressed: !!r.compressed }));
    const n = { none: 0, data: 0, image: 0 }; for (const r of all) if (r.bytes) n[r.kind]++; return { now: { ...now }, peak: { ...peak }, peakTotal, count: n, made, frames, api: [...api], ctx: { ...ctx }, offscreen, big, hookErrors: (window.__texmemErr || []).slice(0, 5) }; };
})();`;

export const MB = 1048576, SHORT = 1024 * MB, LOOK = 256 * MB;   // the registered lines: 1 GB is short of texture memory, 256 MB is worth a second look
/** The answers of a page's frames as one: bytes, counts and contexts added (peaks too, so the peak of a page with frames is at most this), the five biggest images kept. Pure. */
export function merge(list) {
    const add = (k) => list.reduce((o, m) => { for (const [n, v] of Object.entries(m[k] || {})) o[n] = (o[n] || 0) + v; return o; }, {}), sum = (k) => list.reduce((s, m) => s + (m[k] || 0), 0);
    return { now: add("now"), peak: add("peak"), peakTotal: sum("peakTotal"), count: add("count"), made: sum("made"), frames: Math.max(...list.map((m) => m.frames)), documents: list.length, api: [...new Set(list.flatMap((m) => m.api))], ctx: add("ctx"), offscreen: sum("offscreen"), big: list.flatMap((m) => m.big).sort((a, b) => b.bytes - a.bytes).slice(0, 5), hookErrors: list.flatMap((m) => m.hookErrors).slice(0, 5) };
}
/** The registered reading of a list of page rows ({ page, ok, peak: { none, data, image }, ... }). Pure. */
export function read(rows) {
    const good = rows.filter((r) => r.ok), used = good.filter((r) => r.peak.none + r.peak.data + r.peak.image > 0), top = [...good].sort((a, b) => b.peak.image - a.peak.image);
    return { pages: rows.length, opened: good.length, failed: rows.filter((r) => !r.ok).map((r) => r.page), withTextures: used.length, drew: good.filter((r) => Object.keys(r.ctx || {}).some((k) => /webgl|gpu/.test(k))).length, blind: good.filter((r) => r.offscreen).map((r) => r.page), withImages: used.filter((r) => r.peak.image > 0).length,
        short: good.filter((r) => r.peak.image > SHORT).map((r) => r.page), look: good.filter((r) => r.peak.image > LOOK).map((r) => r.page), over64: good.filter((r) => r.peak.image > 64 * MB).map((r) => r.page),
        othersOutweigh: used.filter((r) => r.peak.none + r.peak.data > r.peak.image).length, missing: good.filter((r) => r.missing && r.missing.length).length,
        top: top.slice(0, 12).map((r) => ({ page: r.page, imageMB: +(r.peak.image / MB).toFixed(2), dataMB: +(r.peak.data / MB).toFixed(2), noneMB: +(r.peak.none / MB).toFixed(2), missing: (r.missing || []).length })) };
}
