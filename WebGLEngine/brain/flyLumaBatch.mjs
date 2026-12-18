// WebGLEngine/brain/flyLumaBatch.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySubmit-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 22 (committed at 3eb927f3d, before this file existed).
//
// THE LUMINANCE PASS OVER SIX TARGETS, IN ONE SUBMIT. brain/flyLumaPass.mjs reads ONE render target and is run once a face, each run its own submit (six a frame). This is the same pass -- its WGSL, its workgroup
// and its uniform layout, imported from flyLumaPass, not copied -- over SIX targets, one per face, writing faces 0..5 of ONE buffer: by default its own, or the caller's (`buffer`: here the single-target pass's,
// so one gather reads either). encode(enc) puts its six compute passes into the caller's encoder; run() encodes them in its own and submits once. Pure: no node import.
"use strict";
import { LUMA_WGSL, lumaWords, lumaDispatch } from "./flyLumaPass.mjs";

/**
 * createLumaBatch({ gpu, targets (six, each with a view), size, buffer?, U, M }) -> { size, words, buffer, encode(enc), run(), destroy() }. Refusals are thrown by name: no device, not six targets, a target
 * without a view, a bad size, a buffer smaller than 6 x size x size f32 words, a WGSL that does not compile. destroy() destroys what this made (not a buffer it was handed).
 */
export async function createLumaBatch({ gpu, targets, size, buffer = null, U = globalThis.GPUBufferUsage, M = globalThis.GPUMapMode } = {}) {
    if (!gpu || typeof gpu.createShaderModule !== "function") throw new Error("createLumaBatch: gpu is not a GPUDevice");
    if (!Array.isArray(targets) || targets.length !== 6) throw new Error("createLumaBatch: six targets, one per face (" + (Array.isArray(targets) ? targets.length : "none") + " given)");
    targets.forEach((t, f) => { if (!t || !t.view) throw new Error("createLumaBatch: target " + f + " needs a view (the engine's device.texture result)"); });
    if (!Number.isInteger(size) || size < 1) throw new Error("createLumaBatch: size " + size + " -- a whole number, at least 1");
    if (!U || !M) throw new Error("createLumaBatch: GPUBufferUsage and GPUMapMode are needed");
    const words = lumaWords(size);
    if (buffer && !(buffer.size >= words * 4)) throw new Error("createLumaBatch: the buffer holds " + buffer.size + " bytes; six faces of " + size + " x " + size + " need " + words * 4);
    const module = gpu.createShaderModule({ code: LUMA_WGSL });
    const info = await module.getCompilationInfo(), errors = info.messages.filter((m) => m.type === "error");
    if (errors.length) throw new Error("createLumaBatch: the WGSL did not compile: " + errors.map((m) => `${m.lineNum}:${m.linePos} ${m.message}`).join(" | "));
    const pipeline = gpu.createComputePipeline({ layout: "auto", compute: { module, entryPoint: "main" } });
    const owned = !buffer, out = buffer || gpu.createBuffer({ size: words * 4, usage: U.STORAGE | U.COPY_SRC | U.COPY_DST });
    const faces = targets.map((t, f) => {
        const ub = gpu.createBuffer({ size: 16, usage: U.UNIFORM | U.COPY_DST });
        gpu.queue.writeBuffer(ub, 0, new Uint32Array([f, size, 0, 0]));
        return { ub, bg: gpu.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: t.view }, { binding: 1, resource: { buffer: out } }, { binding: 2, resource: { buffer: ub } }] }) };
    });
    const groups = lumaDispatch(size);
    const encode = (enc) => { for (let f = 0; f < 6; f++) { const p = enc.beginComputePass(); p.setPipeline(pipeline); p.setBindGroup(0, faces[f].bg); p.dispatchWorkgroups(groups.x, groups.y); p.end(); } };
    return {
        size, words, buffer: out, encode,
        run() { const enc = gpu.createCommandEncoder(); encode(enc); gpu.queue.submit([enc.finish()]); },
        destroy() { if (owned) { try { out.destroy(); } catch { /* the device is going away */ } } for (const f of faces) { try { f.ub.destroy(); } catch { /* same */ } } },
    };
}
