// WebGLEngine/brain/flyPassClock.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyMotionFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 19 (committed at 924ebbbf6, before this file existed).
//
// GPU TIMESTAMPS FOR COMPUTE PASSES THE CALLER DOES NOT OWN. brain/flyLumaPass.mjs and brain/flyPageGather.mjs each take a raw GPUDevice and begin their own compute passes; neither takes timestampWrites. Rather than
// edit two gated modules, this wraps the device: `clock.device` is a Proxy of the GPUDevice whose createCommandEncoder returns an encoder whose beginComputePass, WHILE THE CLOCK IS ON, adds a begin and an end stamp
// (beginningOfPassWriteIndex / endOfPassWriteIndex -- spelled with Write: gfx/device.js's v4489 note records Chromium silently writing nothing for the other spelling) under the label set by `clock.labels(...)`.
// Off, every call passes through untouched (the same descriptor object). Hand `clock.device` to createLumaPass and createPageGather when they are BUILT; switch the clock on and off per frame.
// read() resolves the stamps taken since the last read into one buffer, in QUEUE ORDER after everything already submitted, maps it and returns milliseconds summed per label (render/gpuTimer.durationsOf).
// What a stamp is: the card's clock at a pass's start and end. Chromium may round it (gfx/gpuTimer.mjs: a floor of about 0.1 ms on SwiftShader); a pass that reads 0 is reported as 0, not hidden.
// Pure: no node import, so a page loads it and a gate drives it with a scripted device.
"use strict";
import { durationsOf } from "../render/gpuTimer.mjs";

/** The query set's size: 2 stamps a pass. A frame of the registered loop stamps 6 luminance passes, the panorama and the gather: 16 stamps; 256 leaves room for 16 such frames between reads. */
export const PASS_CLOCK_CAPACITY = 256;

const bindAll = (target, wrap) => new Proxy(target, { get(t, p) { if (wrap && Object.prototype.hasOwnProperty.call(wrap, p)) return wrap[p]; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });

/**
 * createPassClock(gpu, { capacity, U, M }) -> { supported, device, on(), off(), isOn(), labels(list), pending(), read(), destroy() }.
 * supported is false when the device has no "timestamp-query": then on() throws by name (a frame would otherwise be "timed" with nothing). labels(list): the next passes take these labels in order, the last repeating
 * (labels("luma") for six luminance passes; labels(["pano", "gather"]) for the gather's two). pending(): how many passes have stamps waiting. Over capacity: the pass that would overflow throws by name.
 */
export function createPassClock(gpu, { capacity = PASS_CLOCK_CAPACITY, U = globalThis.GPUBufferUsage, M = globalThis.GPUMapMode } = {}) {
    if (!gpu || typeof gpu.createCommandEncoder !== "function") throw new Error("createPassClock: gpu is not a GPUDevice");
    if (!Number.isInteger(capacity) || capacity < 2 || capacity % 2) throw new Error("createPassClock: capacity " + capacity + " -- an even whole number, at least 2");
    const supported = !!(gpu.features && typeof gpu.features.has === "function" && gpu.features.has("timestamp-query"));
    let qset = null, on = false, queue = ["compute"], next = 0, taken = [];
    const labelNow = () => { const l = queue[Math.min(next, queue.length - 1)]; next++; return l; };
    const wrapEncoder = (enc) => bindAll(enc, {
        beginComputePass(desc) {
            if (!on) return enc.beginComputePass(desc);
            const i = taken.length;
            if (2 * i + 2 > capacity) throw new Error("flyPassClock: " + (i + 1) + " stamped passes since the last read, and the clock holds " + capacity / 2 + " -- read() more often");
            taken.push(labelNow());
            return enc.beginComputePass({ ...(desc || {}), timestampWrites: { querySet: qset, beginningOfPassWriteIndex: 2 * i, endOfPassWriteIndex: 2 * i + 1 } });
        },
    });
    const device = bindAll(gpu, { createCommandEncoder: (d) => wrapEncoder(gpu.createCommandEncoder(d)) });
    return {
        supported, device,
        on() {
            if (!supported) throw new Error("flyPassClock: this device has no \"timestamp-query\" -- it cannot stamp a pass (ask for the feature when the device is made)");
            if (!qset) qset = gpu.createQuerySet({ type: "timestamp", count: capacity });
            on = true;
        },
        off() { on = false; },
        isOn: () => on,
        labels(list) { queue = Array.isArray(list) ? (list.length ? [...list] : ["compute"]) : [String(list)]; next = 0; },
        pending: () => taken.length,
        /** The stamps since the last read, as { label: ms } summed (and { } when there are none). Clears them. */
        async read() {
            const labels = taken; taken = [];
            if (!labels.length) return {};
            const bytes = labels.length * 16, res = gpu.createBuffer({ size: bytes, usage: U.QUERY_RESOLVE | U.COPY_SRC }), st = gpu.createBuffer({ size: bytes, usage: U.COPY_DST | U.MAP_READ });
            try {
                const enc = gpu.createCommandEncoder();
                enc.resolveQuerySet(qset, 0, 2 * labels.length, res, 0);
                enc.copyBufferToBuffer(res, 0, st, 0, bytes);
                gpu.queue.submit([enc.finish()]);
                await st.mapAsync(M.READ);
                const stamps = new BigUint64Array(st.getMappedRange().slice(0)); st.unmap();
                return durationsOf(Array.from(stamps), labels);
            } finally { try { res.destroy(); } catch (e) { /* gone */ } try { st.destroy(); } catch (e) { /* gone */ } }
        },
        /** 2q (register 26): the stamps since the last read as [{ label, begin, end }] in ms from the EARLIEST of them, in the order the passes were begun (so the gap between two passes, even in two
         *  submits, is a subtraction). Clears them, as read() does. A pass whose end is before its begin, or not a stamp, is { label, begin: NaN, end: NaN } (not dropped: a gap read from it is then NaN). */
        async readStamps() {
            const labels = taken; taken = [];
            if (!labels.length) return [];
            const bytes = labels.length * 16, res = gpu.createBuffer({ size: bytes, usage: U.QUERY_RESOLVE | U.COPY_SRC }), st = gpu.createBuffer({ size: bytes, usage: U.COPY_DST | U.MAP_READ });
            try {
                const enc = gpu.createCommandEncoder();
                enc.resolveQuerySet(qset, 0, 2 * labels.length, res, 0);
                enc.copyBufferToBuffer(res, 0, st, 0, bytes);
                gpu.queue.submit([enc.finish()]);
                await st.mapAsync(M.READ);
                const s = Array.from(new BigUint64Array(st.getMappedRange().slice(0))); st.unmap();
                const good = (i) => typeof s[2 * i] === "bigint" && typeof s[2 * i + 1] === "bigint" && s[2 * i + 1] >= s[2 * i];
                const ok = labels.map((_, i) => good(i)), base = labels.reduce((m, _, i) => (ok[i] && (m === null || s[2 * i] < m) ? s[2 * i] : m), null);
                return labels.map((label, i) => (ok[i] ? { label, begin: Number(s[2 * i] - base) / 1e6, end: Number(s[2 * i + 1] - base) / 1e6 } : { label, begin: NaN, end: NaN }));
            } finally { try { res.destroy(); } catch (e) { /* gone */ } try { st.destroy(); } catch (e) { /* gone */ } }
        },
        destroy() { on = false; if (qset) { try { qset.destroy(); } catch (e) { /* the device is going away */ } qset = null; } },
    };
}
