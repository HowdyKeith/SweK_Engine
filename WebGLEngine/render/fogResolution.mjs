// WebGLEngine/render/fogResolution.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHICH RESOLUTION THE FOG MARCHES AT, BY DEFAULT (Keith, 2026-11-29: "half-resolution fog by default on slow GPUs"). render/volumetricFog.mjs marches at full resolution or
// at half (one pixel in four, upsampled by depth). On the rig's Intel UHD 620 (render/lighting-cost-win32-x64-8c-8gb-fe8d9a-2026-11-29T15-05-58-420Z.json) half cut the
// WebGPU beams' fog pass from 316 ms to 97 ms and the frame from 174 to 100; on the GTX 1080 the full march already fits its frame for every variant but the beams'.
//
//   pickFogResolution({ query, adapter, renderer, software }) -> "full" | "half"
//     query     the page's ?fogres: "half" or "full" always wins; anything else (or none) is "auto"
//     adapter   WebGPU's adapter.info joined ("intel gen-9 ...") and/or renderer, WebGL2's UNMASKED_RENDERER ("ANGLE (Intel, Intel(R) UHD Graphics 620 ...)")
//     software  the page's own verdict that it runs on a CPU rasteriser
//   AUTO IS HALF ON AN INTEGRATED GPU (INTEGRATED below: Intel, Apple's, Arm Mali, Qualcomm Adreno, Imagination PowerVR, AMD's APU graphics) and FULL on anything else --
//   a discrete card, an unknown name, and EVERY SOFTWARE RENDERER: the gates' pictures are SwiftShader's at full resolution, and stay so.
// Pure.
"use strict";
export const INTEGRATED = Object.freeze([/\bintel\b/i, /\buhd graphics\b/i, /\biris\b/i, /\bapple\b/i, /\bmali\b/i, /\badreno\b/i, /\bpowervr\b/i, /\bradeon\(tm\) graphics\b/i, /\bvega \d+ graphics\b/i]);
export const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render|microsoft warp|software/i;

/** Is this adapter or renderer name an integrated GPU's? */
export const isIntegrated = (name) => !!name && !SOFTWARE.test(name) && INTEGRATED.some((re) => re.test(name));

export function pickFogResolution({ query = null, adapter = "", renderer = "", software = false } = {}) {
    if (query === "half" || query === "full") return query;
    if (software) return "full";
    return isIntegrated(`${adapter || ""} ${renderer || ""}`) ? "half" : "full";   // isIntegrated says no to every software renderer's name
}
/** The WebGL2 renderer's name, as UNMASKED_RENDERER_WEBGL gives it (or RENDERER without the extension). */
export function glRendererName(gl) {
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    return String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
}
/** A WebGPU adapter's name from adapter.info (vendor, architecture, description). */
export function gpuAdapterName(adapter) {
    const i = (adapter && adapter.info) || {};
    return [i.vendor, i.architecture, i.description || i.device].filter(Boolean).join(" ");
}
