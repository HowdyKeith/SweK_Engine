// WebGLEngine/brain/flyLumaPass.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyCaptureCost-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 16 (committed at 740e30fc8, before this file existed).
//
// THE LUMINANCE OF THE ENGINE'S OWN RENDER TARGET, ON THE GPU. flyGatherWgsl.packLuma turns a captured cube (six faces of bytes that captureLiveCubemap read back, divided by 255) into the luminance
// buffer the gather reads, in JavaScript, and the buffer is then uploaded. This is the same arithmetic as ONE compute pass that reads the render target the engine drew a face into with textureLoad
// and writes the luminance into a storage buffer, so the cube is never read back and the luminance is never uploaded:
//     Y = 0.2126 R + 0.7152 G + 0.0722 B   (flyEngineView.lumaOf, on the STORED display-referred values, as the CPU has it)
//     the buffer is face-major, a face's texel (col, row) of the TARGET at  face * N * N + (N - 1 - row) * N + col   -- the row flip captureLiveCubemap does on the CPU (a readback's row 0 is the TOP
//     of the image; cubeBake's v increases upward), so the buffer is flyGatherWgsl.packLuma's layout and the gather reads it unchanged.
// A texture is read as (r, g, b, a) whatever its stored channel order (a bgra8unorm canvas format included), so no swizzle is written here.
//
// WHAT IT IS NOT: it does not draw (the caller draws a face into `target` and then calls run(face)); it does not run the gather; it is WebGPU only (webgl2 has no compute: the analogue there is a
// fragment pass into a float texture, not written). Pure: no node import, so a page loads it (the engine's own origin serves /brain/) and so does a gate with node-webgpu.
"use strict";

export const LUMA_WORKGROUP = 8;
/** The words of the luminance buffer of a cube of `size`: six faces. */
export const lumaWords = (size) => 6 * size * size;
/** The workgroups of one face's dispatch. */
export const lumaDispatch = (size) => ({ x: Math.ceil(size / LUMA_WORKGROUP), y: Math.ceil(size / LUMA_WORKGROUP) });

export const LUMA_WGSL = /* wgsl */ `
struct P { face: u32, n: u32, pad0: u32, pad1: u32 };
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var<storage, read_write> luma: array<f32>;
@group(0) @binding(2) var<uniform> p: P;
@compute @workgroup_size(${LUMA_WORKGROUP}, ${LUMA_WORKGROUP})
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
    if (g.x >= p.n || g.y >= p.n) { return; }
    let c = textureLoad(src, vec2<i32>(i32(g.x), i32(g.y)), 0);
    luma[p.face * p.n * p.n + (p.n - 1u - g.y) * p.n + g.x] = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}
`;

/**
 * The pass on one raw GPUDevice, for one render target of size x size (the engine's device.texture({ render: true }), which carries `view`).
 * `U` and `M` are GPUBufferUsage and GPUMapMode (the page's globals by default; a node-webgpu caller hands in its own).
 * Returns { size, words, buffer, run(face), readBack(), destroy() }: run(face) submits ONE compute pass that reads the target as it stands and writes face `face` of `buffer`; readBack() returns the buffer's words
 * as a Float32Array (a staging copy and a map; for a check, not for a frame).
 */
export async function createLumaPass({ gpu, target, size, U = globalThis.GPUBufferUsage, M = globalThis.GPUMapMode } = {}) {
    if (!gpu || typeof gpu.createShaderModule !== "function") throw new Error("createLumaPass: gpu is not a GPUDevice");
    if (!target || !target.view) throw new Error("createLumaPass: target needs a view (the engine's device.texture result)");
    if (!Number.isInteger(size) || size < 1) throw new Error("createLumaPass: size " + size + " -- a whole number, at least 1");
    if (!U || !M) throw new Error("createLumaPass: GPUBufferUsage and GPUMapMode are needed");
    const module = gpu.createShaderModule({ code: LUMA_WGSL });
    const info = await module.getCompilationInfo();
    const errors = info.messages.filter((m) => m.type === "error");
    if (errors.length) throw new Error("createLumaPass: the WGSL did not compile: " + errors.map((m) => `${m.lineNum}:${m.linePos} ${m.message}`).join(" | "));
    const pipeline = gpu.createComputePipeline({ layout: "auto", compute: { module, entryPoint: "main" } });
    const words = lumaWords(size), buffer = gpu.createBuffer({ size: words * 4, usage: U.STORAGE | U.COPY_SRC | U.COPY_DST });
    const faces = [0, 1, 2, 3, 4, 5].map((f) => {
        const ub = gpu.createBuffer({ size: 16, usage: U.UNIFORM | U.COPY_DST });
        gpu.queue.writeBuffer(ub, 0, new Uint32Array([f, size, 0, 0]));
        const bg = gpu.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: target.view }, { binding: 1, resource: { buffer } }, { binding: 2, resource: { buffer: ub } }] });
        return { ub, bg };
    });
    const groups = lumaDispatch(size);
    return {
        size, words, buffer,
        run(face) {
            if (!Number.isInteger(face) || face < 0 || face > 5) throw new Error("createLumaPass.run: face " + face + " -- 0 to 5");
            const enc = gpu.createCommandEncoder(), pass = enc.beginComputePass();
            pass.setPipeline(pipeline); pass.setBindGroup(0, faces[face].bg); pass.dispatchWorkgroups(groups.x, groups.y); pass.end();
            gpu.queue.submit([enc.finish()]);
        },
        async readBack() {
            const st = gpu.createBuffer({ size: words * 4, usage: U.MAP_READ | U.COPY_DST });
            const enc = gpu.createCommandEncoder(); enc.copyBufferToBuffer(buffer, 0, st, 0, words * 4); gpu.queue.submit([enc.finish()]);
            await st.mapAsync(M.READ);
            const out = new Float32Array(st.getMappedRange().slice(0)); st.unmap(); st.destroy();
            return out;
        },
        destroy() { try { buffer.destroy(); } catch { /* the device is going away */ } for (const f of faces) { try { f.ub.destroy(); } catch { /* same */ } } },
    };
}
