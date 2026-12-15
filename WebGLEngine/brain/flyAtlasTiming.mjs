// WebGLEngine/brain/flyAtlasTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAtlas-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 31 (committed at ba8ed2222, before this file existed).
//
// THE SIX FACES IN ONE RENDER PASS. 30.3: each render pass costs a lone frame about 0.12 to 0.4 ms on the rig; the six faces' six passes are about 1 ms. Two ways of making 2m's full frame on its page:
//   (V2) 2m's: six draws (six scenes, six targets) deferred and submitted in one call, then the luminance batch and the gather in a second.
//   (A1) the atlas: render/gpuDriven.frameViews of the six scenes into ONE target 6S x S (face f at x = f S), ONE render pass, deferred; then, in the gather's own submit, six copyTextureToTexture (each face's region
//        into its old target, so the luminance batch reads what it always read), the batch, the gather -- the atlas frame `before` it. One call, two command buffers.
// Timed (3 warm-ups, 30): each way alone, hearing off and on; each way pipelined one frame in flight, hearing off. Counted: calls and command buffers for one lone frame. Correctness, untimed: A1's words against
// V2's, frame by frame. Pure: no node import. NOTHING IS ASSERTED ON TIME.
"use strict";
import { tailSummary } from "./flyRingTiming.mjs";

/** Register 31's configuration. */
export const ATLAS_REGISTERED = Object.freeze({ size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2 });
/** The thresholds of register 31. */
export const ATLAS_THRESHOLDS = Object.freeze({ offSaveMs: 0.6, onMs: 1.6, pipeMs: 1.0 });
/** The two ways and what each claims for one lone frame. */
export const ATLAS_WAYS = Object.freeze(["V2", "A1"]);
export const ATLAS_CLAIMS = Object.freeze({ V2: Object.freeze({ calls: 2, cbs: 7 }), A1: Object.freeze({ calls: 1, cbs: 2 }) });
/** The timed measurements, in the order they are run. */
export const ATLAS_TIMED = Object.freeze(["V2:off", "V2:on", "A1:off", "A1:on", "V2:pipe", "A1:pipe"]);

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));

/**
 * ADDED AFTER THE SWEEP AND THE SWIFTSHADER READ, BEFORE THE RIG REQUEST (31.1: V1 missed at size 256 and the registration promised the miss would print BY HOW MUCH; the code printed only same/differs).
 * Printed, not graded. How two gather outputs differ: the words that differ, of how many; the axes with any word different (3 words an axis: the cone average, the pixel count, the weight); the largest
 * difference of an eye value (word 3k) in percent of full scale (a luminance of 1); the largest difference of any word. Pure.
 */
export function diffWords(a, b) {
    if (!a || !b || a.length !== b.length) throw new Error("diffWords: two outputs of one length");
    let words = 0, valuesMax = 0, maxAbs = 0; const axes = new Set(), n = Math.floor((a.length - 3) / 3);
    for (let i = 0; i < a.length; i++) { if (Object.is(a[i], b[i])) continue; words++; const d = Math.abs(a[i] - b[i]); if (d > maxAbs) maxAbs = d; if (i < 3 * n) { axes.add(Math.floor(i / 3)); if (i % 3 === 0 && d > valuesMax) valuesMax = d; } }
    return { words, of: a.length, axes: axes.size, valuesMaxPct: 100 * valuesMax, maxAbs };
}

/** The six viewports of an atlas of face size S: face f at [f S, 0, S, S]. Pure. */
export function atlasViewports(S) { if (!Number.isInteger(S) || S < 1) throw new Error("atlasViewports: S " + S + " -- a whole number, at least 1"); return [0, 1, 2, 3, 4, 5].map((f) => [f * S, 0, S, S]); }

/**
 * The handle, from INJECTED pieces: gpu (the raw GPUDevice), device (gfx/device.js's), fields (flyMovingField.buildMovingFields, 6 scenes), batch, gather (ring >= 2, setHear, asks), flight, targets (six, S x S),
 * atlas (a render target 6S x S), size (S), near, far, background, faceViewProj, frameViews (render/gpuDriven.frameViews), yieldTask, counts(), now().
 * Returns { F, hearing(on), submitWay(w, k) -> ticket, collect(ticket), trip(w, k) -> { ms, raw }, countWay(w), flush(ticket) }.
 */
export function makeAtlasHandle(env) {
    const { gpu, device, fields, batch, gather, flight, targets, atlas, size, near, far, background, faceViewProj, frameViews, yieldTask, counts, now = () => performance.now() } = env;
    if (!flight || !flight.length) throw new Error("makeAtlasHandle: a flight of at least one frame");
    if (!Array.isArray(targets) || targets.length !== 6) throw new Error("makeAtlasHandle: six targets, one per face");
    if (!fields || !Array.isArray(fields.scenes) || fields.scenes.length !== 6) throw new Error("makeAtlasHandle: six scenes, one per face");
    if (!atlas || (atlas.w ?? atlas.width) !== 6 * size || (atlas.h ?? atlas.height) !== size) throw new Error("makeAtlasHandle: the atlas must be " + 6 * size + " x " + size + " (six faces of " + size + " side by side)");
    if (!gather || !(gather.ring >= 2) || typeof gather.setHear !== "function") throw new Error("makeAtlasHandle: a gather with ring >= 2 and setHear (flyPageGather)");
    if (typeof frameViews !== "function") throw new Error("makeAtlasHandle: frameViews (render/gpuDriven.frameViews)");
    if (typeof yieldTask !== "function") throw new Error("makeAtlasHandle: yieldTask (gfx/hearSooner.channelYield())");
    if (typeof counts !== "function") throw new Error("makeAtlasHandle: counts() reads the device's submit calls and command buffers");
    const F = flight.length, vps = atlasViewports(size), hear = { yieldTask };
    const view = (k) => { if (!Number.isInteger(k) || k < 0 || k >= F) throw new Error("makeAtlasHandle: frame " + k + " -- 0 to " + (F - 1)); return flight[k]; };
    const copies = (enc) => { for (let f = 0; f < 6; f++) enc.copyTextureToTexture({ texture: atlas.gpu, origin: { x: f * size, y: 0, z: 0 } }, { texture: targets[f].gpu }, [size, size, 1]); };
    const ways = {
        V2: (k) => { const v = view(k), list = []; fields.setScene(v.scene);
            for (let f = 0; f < 6; f++) fields.scenes[f].frame({ viewProj: faceViewProj(v.eye, f, { near, far }), eye: v.eye, clear: background, read: false, target: targets[f], defer: list });
            gpu.queue.submit(list); gather.setPose(v.P); return gather.submit({ prelude: (enc) => batch.encode(enc) }); },
        A1: (k) => { const v = view(k), list = []; fields.setScene(v.scene);
            frameViews(device, fields.scenes.map((scene, f) => ({ scene, viewProj: faceViewProj(v.eye, f, { near, far }), eye: v.eye, viewport: vps[f] })), { target: atlas, clear: background, defer: list });
            gather.setPose(v.P); return gather.submit({ prelude: (enc) => { copies(enc); batch.encode(enc); }, before: list }); },
    };
    const pick = (w) => { if (!ways[w]) throw new Error("makeAtlasHandle: way " + w + " -- one of " + ATLAS_WAYS.join(", ")); return ways[w]; };
    return {
        F, now,
        hearing(on) { gather.setHear(on ? hear : null); },
        submitWay: (w, k) => pick(w)(k),
        collect: (t) => gather.collect(t),
        async flush(t) { return t ? gather.collect(t) : null; },
        async trip(w, k) { const go = pick(w); view(k); const a = now(); const t = await go(k); const raw = await gather.collect(t); return { ms: now() - a, raw }; },
        async countWay(w, k = 0) { const go = pick(w); const a = counts(); const t = await go(k); const b = counts(); await gather.collect(t); return { calls: b.calls - a.calls, cbs: b.cbs - a.cbs }; },
    };
}

/** Way w pipelined one frame in flight: submit frame i mod F, collect the one before; the clock per step; the last flushed, untimed. */
export async function pipeWay(h, w, { reps, warmup }) {
    checkRun("pipeWay", reps, warmup);
    const each = []; let prev = null;
    try {
        for (let i = 0; i < warmup + reps; i++) { const a = h.now(); const t = await h.submitWay(w, i % h.F); if (prev) await h.collect(prev); prev = t; const b = h.now(); if (i >= warmup) each.push(b - a); }
    } finally { await h.flush(prev); prev = null; }
    return tailSummary(each);
}

/**
 * The whole measurement: each way counted; A1's words against V2's per flight frame (hearing off); then ATLAS_TIMED in order. Hearing OFF at the end.
 * Returns { reps, warmup, frames, counted, sameAsV2: [bool], per: { "V2:off", ...: tailSummary } }.
 */
export async function runAtlas(h, { reps = ATLAS_REGISTERED.reps, warmup = ATLAS_REGISTERED.warmup } = {}) {
    checkRun("runAtlas", reps, warmup);
    try {
        h.hearing(false);
        const counted = {}; for (const w of ATLAS_WAYS) counted[w] = await h.countWay(w, 0);
        const sameAsV2 = [], diffs = []; for (let k = 0; k < h.F; k++) { const v2 = Float32Array.from((await h.trip("V2", k)).raw), a1 = Float32Array.from((await h.trip("A1", k)).raw); sameAsV2.push(same(a1, v2)); diffs.push(diffWords(a1, v2)); }
        const per = {};
        for (const key of ATLAS_TIMED) {
            const [w, mode] = key.split(":");
            if (mode === "pipe") { h.hearing(false); per[key] = await pipeWay(h, w, { reps, warmup }); continue; }
            h.hearing(mode === "on"); const t = [];
            for (let i = 0; i < warmup + reps; i++) { const x = await h.trip(w, i % h.F); if (i >= warmup) t.push(x.ms); }
            per[key] = tailSummary(t);
        }
        return { reps, warmup, frames: h.F, counted, sameAsV2, diffs, per };
    } finally { h.hearing(false); }
}

// ---- the forecasts of register 31 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 31: V1 and V2 on any device, V3 to V6 on hardware (r.software false). V7 is the gate's. */
export function forecastRows(r) {
    const th = ATLAS_THRESHOLDS, soft = r.software !== false, rows = [], m = (k) => (r.per[k] ? r.per[k].median : NaN), S = r.sameAsV2 || [];
    rows.push({ id: "V1", text: "A1's words equal V2's in every flight frame, word for word", held: S.length > 0 && S.every((x) => x === true), detail: S.map((x, k) => `frame ${k} ${x ? "same" : "DIFFERS"}`).join(", ") });
    rows.push({ id: "V2", text: "one lone frame counted: V2 2 calls, 7 command buffers; A1 1 call, 2 command buffers", held: ATLAS_WAYS.every((w) => r.counted[w] && r.counted[w].calls === ATLAS_CLAIMS[w].calls && r.counted[w].cbs === ATLAS_CLAIMS[w].cbs), detail: ATLAS_WAYS.map((w) => `${w} ${r.counted[w] ? r.counted[w].calls + "/" + r.counted[w].cbs : "not counted"}`).join("; ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    hw("V3", `(A1) off <= (V2) off - ${th.offSaveMs} ms`, () => ({ held: m("A1:off") <= m("V2:off") - th.offSaveMs, detail: `${f(m("A1:off"))} against ${f(m("V2:off"))} ms` }));
    hw("V4", `(A1) on <= ${th.onMs} ms`, () => ({ held: m("A1:on") <= th.onMs, detail: `${f(m("A1:on"))} ms` }));
    hw("V5", "(A1) pipelined <= (V2) pipelined", () => ({ held: m("A1:pipe") <= m("V2:pipe"), detail: `${f(m("A1:pipe"))} against ${f(m("V2:pipe"))} ms` }));
    hw("V6", `(A1) pipelined <= ${th.pipeMs} ms`, () => ({ held: m("A1:pipe") <= th.pipeMs, detail: `${f(m("A1:pipe"))} ms` }));
    return rows;
}

const NAMES = Object.freeze({ "V2:off": "(V2) six passes, alone, hearing off", "V2:on": "(V2) six passes, alone, hearing ON", "A1:off": "(A1) the atlas, ONE pass, alone, hearing off", "A1:on": "(A1) the atlas, ONE pass, alone, hearing ON", "V2:pipe": "(V2) six passes, PIPELINED", "A1:pipe": "(A1) the atlas, PIPELINED" });

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; 2m's full frame two ways, six scenes; ${r.warmup} warm-up and ${r.reps} timed each`);
    L.push(`  ----  counted for one lone frame: ` + ATLAS_WAYS.map((w) => `${w} ${r.counted[w].calls} call(s) carrying ${r.counted[w].cbs} command buffer(s)`).join("; "));
    for (const k of ATLAS_TIMED) { const s = r.per[k]; L.push(`  ----  ${NAMES[k]}: median ${f(s.median)}, 90th percentile ${f(s.p90)} (min ${f(s.min)}, max ${f(s.max)}) ms`); }
    L.push(`  ----  A1 against V2, word for word: ${r.sameAsV2.map((x, k) => `frame ${k} ${x ? "the same" : "DIFFERS"}`).join("; ")}`);
    if (r.diffs) L.push(`  ----  BY HOW MUCH (added after the SwiftShader read, printed, not graded): ` + r.diffs.map((d, k) => `frame ${k} ${d.words} of ${d.of} words on ${d.axes} axes, eye value ${d.valuesMaxPct.toExponential(2)} percent of full scale`).join("; "));
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
