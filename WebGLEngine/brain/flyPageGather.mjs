// WebGLEngine/brain/flyPageGather.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWholeFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 17 (committed at b7bf704c1, before this file existed).
//
// THE TWO-PASS GATHER ON THE ENGINE'S OWN DEVICE. brain/flyGatherTwoPass.mjs holds the kernels (pass 1 the panorama, pass 2 the cone gather, one workgroup per axis) and tools/ship/flyGatherTwoPass.mjs
// runs them on a node-webgpu device. This is the same two kernels on ANY raw GPUDevice, so a page can run them on the device the engine already draws on, reading the luminance buffer that
// brain/flyLumaPass.mjs's pass writes (`lumaBuffer`: binding 3 of pass 1 is that buffer itself, so the render target's luminance is never copied). Built once: the three tables, the axes and each axis's loop bounds
// (uploaded), the panorama and output buffers, the 80-byte pose uniform, a staging buffer. Per frame: setPose(P) writes the uniform; frame() puts pass 1, pass 2 and the copy to the staging buffer in ONE command buffer,
// submits, awaits the map and returns the output's words (3 per axis: the cone average, the pixel count, the weight sum, then 3 spare words that no thread writes); unpack(raw) is flyGatherWgsl.unpackGather.
//
// WHAT IT IS NOT: it does not draw and does not make the luminance (the caller's luminance pass fills `lumaBuffer`); it does not run the serial variant or the first kernels (the parallel two-pass is the variant 15 timed);
// it takes no eye map: the axes are whatever flat list of unit vectors the caller hands in. Pure: no node import, so a page loads it (the engine's origin serves /brain/) and a gate loads it with node-webgpu.
// NO DEVICE NUMBER WAS READ WHEN THIS FILE WAS WRITTEN. What it does on a device is the gate's (tools/ship/flyWholeFrame-selfcheck.mjs), registered as W1 to W4 (any device) and W5 to W10 (a card).
"use strict";
import * as T from "./flyGatherTwoPass.mjs";
import * as G from "./flyGatherWgsl.mjs";
import { awaitHeard } from "../gfx/hearSooner.mjs";

/** The word every output word holds until a kernel writes it (a value the gather cannot make: a cone average is 0 to 1, a count and a weight are not negative). Exact in f32. */
export const PAGE_SENTINEL = -999999;
/** The bytes of the pose uniform (G.GATHER_UNIFORM_FLOATS f32). */
export const POSE_BYTES = G.GATHER_UNIFORM_FLOATS * 4;

const messageOf = (e) => String((e && e.message) || e).slice(0, 300);

/**
 * Builds the gather on `gpu` (a raw GPUDevice). `lumaBuffer` is the GPUBuffer of 6 * size * size f32 the luminance pass writes (it needs STORAGE usage and is only read here); `size` is the cube's size;
 * `axes` the flat unit vectors (3 numbers each, at least 1, at most TWOPASS_MAX_AXES of them); `P` the pose of the first frame; `settings` as flyGatherTwoPass.twoPassSettings (the CPU path's defaults: a 1024 x 512
 * panorama of 2 x 2 sub-samples). `U` and `M` are GPUBufferUsage and GPUMapMode (a page's globals by default; node-webgpu's own are handed in).
 * Returns { n, outWords, panoWords, settings, buildMs, uploadMs, setPose(P), resetOut(), frame(), unpack(raw), readPano(), destroy() }. Every refusal is a thrown Error naming the argument; a shader that does not compile
 * or a pipeline or bind group the device rejects is thrown too, with the device's own words (an empty read-back is not a measurement).
 */
// 2026-12-14 (register 20, stage 2j) -- `ring` (default 1: nothing changes) and submit()/collect(): frame k's passes and copy go into staging slot k mod ring, the slot's map is STARTED and not awaited, and the
// ticket is collected later (a pipelined read-back: the next frame is drawn while this one's answer comes back). A slot whose ticket was not collected is refused by name before it is reused, and frame() is
// refused while any ticket is out (slot 0 is frame()'s own staging buffer). frame() itself is unchanged.
// 2026-12-14 (register 29, stage 2t) -- `hear` (default null: nothing changes): { yieldTask } makes frame() and collect() wait for their maps through gfx/hearSooner.awaitHeard, asking the queue "done?" on
// every turn (28.3: a lone trip 3.00 -> 0.90 ms on the rig). setHear(h) switches it; asks() counts the asks so far.
export async function createPageGather({ gpu, lumaBuffer, size, axes, P, settings = {}, ring = 1, hear = null, U = globalThis.GPUBufferUsage, M = globalThis.GPUMapMode, now = () => performance.now() } = {}) {
    if (!gpu || typeof gpu.createShaderModule !== "function") throw new Error("createPageGather: gpu is not a GPUDevice");
    if (!Number.isInteger(size) || size < 2) throw new Error("createPageGather: size " + size + " -- a whole number, at least 2");
    if (!lumaBuffer || !(lumaBuffer.size >= 4 * 6 * size * size)) throw new Error("createPageGather: lumaBuffer must hold 6 x " + size + " x " + size + " f32 words (" + (4 * 6 * size * size) + " bytes)");
    if (!axes || axes.length === 0 || axes.length % 3) throw new Error("createPageGather: axes need a flat list of 3 numbers each, at least one axis (" + (axes ? axes.length : "none") + " numbers)");
    if (!P || !P.f || !P.l || !P.u) throw new Error("createPageGather: P needs f, l and u (flyEngineView.makePose)");
    if (!U || !M) throw new Error("createPageGather: GPUBufferUsage and GPUMapMode are needed");
    const checkHear = (h) => { if (h !== null && (typeof h !== "object" || typeof h.yieldTask !== "function")) throw new Error("createPageGather: hear must be null or { yieldTask } (gfx/hearSooner.channelYield())"); return h; };
    checkHear(hear);   // refused before any buffer is made
    if (!Number.isInteger(ring) || ring < 1 || ring > 8) throw new Error("createPageGather: ring " + ring + " -- a whole number from 1 to 8 (staging buffers for a pipelined read-back)");
    const s = T.twoPassSettings(settings), n = axes.length / 3, outWords = 3 * n + 3, outBytes = outWords * 4, panoWords = T.panoWords(s), panoBytes = panoWords * 4;
    const dims = { pano: T.panoDispatch(s), gather: T.gather2Dispatch(n, "parallel") };   // refuses more axes than a workgroup each can carry
    const bufs = [];
    const mk = (bytes, usage) => { const b = gpu.createBuffer({ size: Math.max(16, bytes), usage }); bufs.push(b); return b; };
    const withData = (data, usage) => { const w = Float32Array.from(data), b = mk(w.byteLength, usage); gpu.queue.writeBuffer(b, 0, w); return b; };
    const sentinels = () => new Float32Array(outWords).fill(PAGE_SENTINEL);
    const uniform = (Pose) => Float32Array.from(T.packUniformTwoPass({ size }, Pose, n, s));

    // ---- built once: the pipelines (named errors) ----
    const t0 = now(), pipes = {}, code = { pano: T.PANO_WGSL, gather: T.gather2Code("parallel") };
    // no buffer has been made yet, so a failure here has nothing to clean up (the gate asserts `no buffer made`)
    for (const id of Object.keys(code)) {
        gpu.pushErrorScope("validation");
        const shader = gpu.createShaderModule({ code: code[id] });
        const ci = await shader.getCompilationInfo(), errs = ci.messages.filter((m) => m.type === "error").map((m) => `${m.lineNum}:${m.linePos} ${m.message}`);
        if (errs.length) { await gpu.popErrorScope(); throw new Error("createPageGather: the WGSL did not compile (" + id + "): " + errs.join("; ")); }
        pipes[id] = await gpu.createComputePipelineAsync({ layout: "auto", compute: { module: shader, entryPoint: "main" } });
        const v = await gpu.popErrorScope();
        if (v) throw new Error("createPageGather: the device rejected the " + id + " pipeline: " + messageOf(v));
    }
    const t1 = now();

    // ---- uploaded once: the inputs, the buffers and the bind groups ----
    const [axesIn, rangeIn, tabIn] = T.packGather2Inputs(axes, s);
    const tabBuf = withData(tabIn.data, U.STORAGE | U.COPY_DST), axesBuf = withData(axesIn.data, U.STORAGE | U.COPY_DST), rangeBuf = withData(rangeIn.data, U.STORAGE | U.COPY_DST);
    const outBuf = mk(outBytes, U.STORAGE | U.COPY_SRC | U.COPY_DST), readBuf = mk(outBytes, U.COPY_DST | U.MAP_READ);
    const slots = [readBuf]; for (let i = 1; i < ring; i++) slots.push(mk(outBytes, U.COPY_DST | U.MAP_READ));
    const panoBuf = mk(panoBytes, U.STORAGE | U.COPY_SRC | U.COPY_DST), panoRead = mk(panoBytes, U.COPY_DST | U.MAP_READ), uniBuf = mk(POSE_BYTES, U.UNIFORM | U.COPY_DST);
    gpu.queue.writeBuffer(outBuf, 0, sentinels());
    gpu.queue.writeBuffer(uniBuf, 0, uniform(P));
    const PB = T.PANO_BINDINGS, GB = T.GATHER2_BINDINGS;
    gpu.pushErrorScope("validation");
    const binds = {
        pano: gpu.createBindGroup({ layout: pipes.pano.getBindGroupLayout(0), entries: [{ binding: PB.pano, resource: { buffer: panoBuf } }, { binding: PB.uniform, resource: { buffer: uniBuf } }, { binding: PB.luma, resource: { buffer: lumaBuffer } }, { binding: PB.tab, resource: { buffer: tabBuf } }] }),
        gather: gpu.createBindGroup({ layout: pipes.gather.getBindGroupLayout(0), entries: [{ binding: GB.out, resource: { buffer: outBuf } }, { binding: GB.uniform, resource: { buffer: uniBuf } }, { binding: GB.axes, resource: { buffer: axesBuf } },
            { binding: GB.range, resource: { buffer: rangeBuf } }, { binding: GB.tab, resource: { buffer: tabBuf } }, { binding: GB.pano, resource: { buffer: panoBuf } }] }),
    };
    const bad = await gpu.popErrorScope();
    if (bad) { for (const b of bufs) { try { b.destroy(); } catch { /* already gone */ } } throw new Error("createPageGather: the device rejected a bind group: " + messageOf(bad)); }
    await gpu.queue.onSubmittedWorkDone();
    const t2 = now();

    let hearing = checkHear(hear);
    const heard = { asks: 0 };
    const waitMap = (p) => (hearing ? awaitHeard(p, { queue: gpu.queue, yieldTask: hearing.yieldTask, counter: heard }) : p);
    let checked = false, serial = 0;
    const out = new Array(ring).fill(null);   // the ticket each slot is holding, until it is collected
    const encodeFrame = (dst, prelude = null, before = null) => {
        const enc = gpu.createCommandEncoder();
        if (prelude) prelude(enc);   // 2l (register 22): the caller's passes first, in the same command buffer
        let cp = enc.beginComputePass(); cp.setPipeline(pipes.pano); cp.setBindGroup(0, binds.pano); cp.dispatchWorkgroups(...dims.pano); cp.end();
        cp = enc.beginComputePass(); cp.setPipeline(pipes.gather); cp.setBindGroup(0, binds.gather); cp.dispatchWorkgroups(...dims.gather); cp.end();
        enc.copyBufferToBuffer(outBuf, 0, dst, 0, outBytes);
        gpu.queue.submit(before ? [...before, enc.finish()] : [enc.finish()]);   // 2m (register 23): the caller's command buffers first, in the same call
    };
    return {
        n, outWords, panoWords, settings: s, buildMs: t1 - t0, uploadMs: t2 - t1,
        /** Writes the pose uniform (80 bytes). */
        setPose(Pose) {
            if (!Pose || !Pose.f || !Pose.l || !Pose.u) throw new Error("setPose: P needs f, l and u");
            gpu.queue.writeBuffer(uniBuf, 0, uniform(Pose));
        },
        /** 2q (register 26): the panorama pass, the gather pass and the output's copy into `copyTo` (a buffer of at least outWords * 4 bytes), each optional, into the CALLER'S encoder -- the frame taken apart.
         *  Nothing is submitted and no staging slot is touched. All three false is refused by name (an encoder with nothing in it is not a part). */
        encodeParts(enc, { pano = true, gather = true, copyTo = null } = {}) {
            if (!enc || typeof enc.beginComputePass !== "function") throw new Error("encodeParts: enc is not a command encoder");
            if (!pano && !gather && !copyTo) throw new Error("encodeParts: no part asked for (pano, gather and copyTo all off)");
            if (copyTo && !(copyTo.size >= outBytes)) throw new Error("encodeParts: copyTo holds " + (copyTo.size) + " bytes -- the output is " + outBytes);
            if (pano) { const cp = enc.beginComputePass(); cp.setPipeline(pipes.pano); cp.setBindGroup(0, binds.pano); cp.dispatchWorkgroups(...dims.pano); cp.end(); }
            if (gather) { const cp = enc.beginComputePass(); cp.setPipeline(pipes.gather); cp.setBindGroup(0, binds.gather); cp.dispatchWorkgroups(...dims.gather); cp.end(); }
            if (copyTo) enc.copyBufferToBuffer(outBuf, 0, copyTo, 0, outBytes);
        },
        /** Puts the sentinel back in every output word (so one frame's answer is not read for another's). */
        resetOut() { gpu.queue.writeBuffer(outBuf, 0, sentinels()); },
        /** One frame: pass 1, pass 2 and the copy in one command buffer, submitted, then the map. Returns the output's words as a Float32Array (a copy). The first call is wrapped in an error scope: a device that REJECTS it throws. */
        async frame() {
            if (out.some(Boolean)) throw new Error("frame: " + out.filter(Boolean).length + " pipelined ticket(s) not collected -- collect them first (frame() uses staging slot 0)");
            const first = !checked; checked = true;
            if (first) gpu.pushErrorScope("validation");
            const enc = gpu.createCommandEncoder();
            let cp = enc.beginComputePass(); cp.setPipeline(pipes.pano); cp.setBindGroup(0, binds.pano); cp.dispatchWorkgroups(...dims.pano); cp.end();
            cp = enc.beginComputePass(); cp.setPipeline(pipes.gather); cp.setBindGroup(0, binds.gather); cp.dispatchWorkgroups(...dims.gather); cp.end();
            enc.copyBufferToBuffer(outBuf, 0, readBuf, 0, outBytes);
            gpu.queue.submit([enc.finish()]);
            if (first) { const v = await gpu.popErrorScope(); if (v) throw new Error("the device REJECTED the first frame -- an empty read-back is not a measurement: " + messageOf(v)); }
            await waitMap(readBuf.mapAsync(M.READ));
            const raw = new Float32Array(readBuf.getMappedRange().slice(0)); readBuf.unmap();
            return raw;
        },
        /** Pipelined: the passes and the copy into staging slot (serial mod ring), submitted, and that slot's map STARTED (not awaited). Returns a ticket { serial, slot }.
         *  2l (register 22): `prelude(enc)`, when given, encodes into the same encoder BEFORE the two passes, so one submit carries both. Not a function: refused by name. */
        async submit({ prelude = null, before = null } = {}) {
            if (prelude !== null && typeof prelude !== "function") throw new Error("submit: prelude must be a function of the encoder");
            if (before !== null && !Array.isArray(before)) throw new Error("submit: before must be an array of command buffers (submitted in the same call, ahead of the gather's)");
            const slot = serial % ring;
            if (out[slot]) throw new Error("submit: staging slot " + slot + " still holds ticket " + out[slot].serial + " -- collect it first (ring " + ring + ")");
            const first = !checked; checked = true;
            if (first) gpu.pushErrorScope("validation");
            encodeFrame(slots[slot], prelude, before);
            // 2026-12-30: the slot is taken BEFORE the first frame's check is waited for. The rain garden sends a second frame while the first is out, and it was given the same slot: "Buffer already has an outstanding map pending", and the garden stopped.
            const check = first ? gpu.popErrorScope() : null, ticket = { serial: serial++, slot, mapped: slots[slot].mapAsync(M.READ) };
            out[slot] = ticket;
            if (check) { const v = await check; if (v) { ticket.mapped.catch(() => {}); out[slot] = null; throw new Error("the device REJECTED the first frame -- an empty read-back is not a measurement: " + messageOf(v)); } }
            return ticket;
        },
        /** Awaits a ticket's map and returns its words (a copy); the slot is free again. A ticket that is not the slot's current one is refused. */
        async collect(ticket) {
            if (!ticket || out[ticket.slot] !== ticket) throw new Error("collect: " + (ticket ? "ticket " + ticket.serial + " is not the one staging slot " + ticket.slot + " holds" : "no ticket"));
            await waitMap(ticket.mapped);
            const b = slots[ticket.slot], raw = new Float32Array(b.getMappedRange().slice(0)); b.unmap();
            out[ticket.slot] = null;
            return raw;
        },
        /** 2t (register 29): hearing on ({ yieldTask }) or off (null) for the waits that follow. */
        setHear(h) { hearing = checkHear(h); },
        /** The "done?" asks the waits have made so far. */
        asks: () => heard.asks,
        /** How many tickets are out. */
        pending: () => out.filter(Boolean).length,
        ring,
        /** The output's words as gatherDetail's triple (flyGatherWgsl.unpackGather). */
        unpack: (raw) => G.unpackGather(raw, n),
        /** The panorama pass 1 wrote, panoWords f32 (a check, not a frame). */
        async readPano() {
            const enc = gpu.createCommandEncoder(); enc.copyBufferToBuffer(panoBuf, 0, panoRead, 0, panoBytes); gpu.queue.submit([enc.finish()]);
            await panoRead.mapAsync(M.READ);
            const out = new Float32Array(panoRead.getMappedRange().slice(0)); panoRead.unmap();
            return out;
        },
        destroy() { for (const b of bufs) { try { b.destroy(); } catch { /* the device is going away */ } } },
    };
}
