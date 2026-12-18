// WebGLEngine/brain/flyPipelineTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyPipeline-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 20 (committed at 83f759f7f, before this file existed).
//
// THE FRAME'S OTHER 4.5 MS. 19.3 read the moving frame at 5.05 ms on the rig and the card's own work at 0.57. This itemizes the moving frame on the CPU's clock and times a PIPELINED read-back:
//   (M) THE MOVING FRAME     19's: the scene written, six draws and luminance passes from eye k, pose k, the gather submitted and its answer collected at once (flyPageGather's submit then collect: frame()'s order).
//   (I) THE ITEMIZED FRAME   (M) with the clock read between its steps: W the scene write, D the six draws' encode and submit, L the six luminance passes', G the pose and the gather's submit, R the wait for the
//                            read-back (collect), U the unpack; total. No step waits that (M) does not.
//   (P) THE PIPELINED FRAME  frame i draws flight frame i mod F and submits its gather, THEN collects frame i-1's answer and unpacks it (the gather built with ring >= 2). The last answer is collected after the loop.
//   CORRECTNESS (untimed): the flight run unpipelined and pipelined; frame k's pipelined words, collected at step k+1, against frame k's and frame k+1's unpipelined words, word for word.
// Pure: no node import. The handle is the one thing that touches a device (makePipeHandle, from injected pieces). NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
"use strict";
import { summarize } from "./flyCaptureTiming.mjs";

/** Register 20's configuration. */
export const PIPE_REGISTERED = Object.freeze({ size: 256, reps: 20, warmup: 3, frames: 6, advance: 1.5, ring: 2 });
/** The thresholds of register 20, in one place. */
export const PIPE_THRESHOLDS = Object.freeze({ pipedOverMoving: 0.6, pipedMs: 3, waitShare: 0.5, drawsMs: 1.0, itemizedTol: 0.15 });
/** The itemized frame's steps, in the order they run. */
export const ITEM_PARTS = Object.freeze(["W", "D", "L", "G", "R", "U"]);

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};

/**
 * The handle, from INJECTED pieces: field (flyMovingField.buildMovingField), pass (createLumaPass), gather (createPageGather with ring >= 2), flight (flyMovingField.motionFlight), near, far, background, target,
 * faceViewProj, now(). Refuses a gather without submit/collect, or a ring below 2 (the pipelined loop holds two tickets: the frame just submitted and the one it collects).
 */
export function makePipeHandle(env) {
    const { field, pass, gather, flight, near, far, background, target, faceViewProj, now = () => performance.now() } = env;
    if (!flight || !flight.length) throw new Error("makePipeHandle: a flight of at least one frame");
    if (!gather || typeof gather.submit !== "function" || typeof gather.collect !== "function") throw new Error("makePipeHandle: the gather needs submit() and collect() (flyPageGather, register 20)");
    if (!(gather.ring >= 2)) throw new Error("makePipeHandle: the gather's ring is " + gather.ring + " -- a pipelined read-back holds two tickets, so at least 2");
    const F = flight.length;
    const draw = (eye, f) => field.scene.frame({ viewProj: faceViewProj(eye, f, { near, far }), eye, clear: background, read: false, target });
    /** Draw frame k and submit its gather; returns the ticket. */
    const submitFrame = async (k) => { const v = flight[k]; field.setScene(v.scene); for (let f = 0; f < 6; f++) { draw(v.eye, f); pass.run(f); } gather.setPose(v.P); return gather.submit(); };
    return {
        F, n: gather.n, ring: gather.ring, now,
        /** (M): submit, then collect at once. Returns the unpacked answer. */
        async movingFrame(k) { return gather.unpack(await gather.collect(await submitFrame(k))); },
        /** (I): { W, D, L, G, R, U, total } in ms. The draws and the luminance passes alternate face by face, as in (M); D and L are each the sum of their six. */
        async itemizedFrame(k) {
            const v = flight[k], t0 = now();
            field.setScene(v.scene);
            const t1 = now(); let D = 0, L = 0;
            for (let f = 0; f < 6; f++) { const a = now(); draw(v.eye, f); const b = now(); pass.run(f); const c = now(); D += b - a; L += c - b; }
            const t2 = now();
            gather.setPose(v.P); const ticket = await gather.submit();
            const t3 = now(); const raw = await gather.collect(ticket);
            const t4 = now(); gather.unpack(raw);
            const t5 = now();
            return { W: t1 - t0, D, L, G: t3 - t2, R: t4 - t3, U: t5 - t4, total: t5 - t0 };
        },
        /** One pipelined step: draw frame k and submit it, then collect `prev` (when given) and unpack it. Returns { ticket, raw (prev's words, or null) }. */
        async pipeStep(k, prev) { const ticket = await submitFrame(k); let raw = null; if (prev) { raw = await gather.collect(prev); gather.unpack(raw); } return { ticket, raw }; },
        /** 2k (register 21): draw frame k and submit its gather, collecting nothing; the ticket. */
        submitOnly: (k) => submitFrame(k),
        /** 2k (register 21): collect a ticket and unpack it; its raw words. */
        async collectOne(ticket) { const raw = await gather.collect(ticket); gather.unpack(raw); return raw; },
        /** Collects a ticket left over (untimed). */
        async flush(ticket) { return ticket ? gather.collect(ticket) : null; },
        /** Frame k unpipelined, its raw words (for the correctness check). */
        async rawFrame(k) { return gather.collect(await submitFrame(k)); },
        pending: () => gather.pending(),
    };
}

/** (M). */
export async function timeMoving(h, { reps = PIPE_REGISTERED.reps, warmup = PIPE_REGISTERED.warmup } = {}) {
    checkRun("timeMoving", reps, warmup);
    const each = [];
    for (let i = 0; i < warmup + reps; i++) { const a = h.now(); await h.movingFrame(i % h.F); const b = h.now(); if (i >= warmup) each.push(b - a); }
    return summarize(each);
}
/** (I): each part summarized over the timed frames, and the total. */
export async function timeItemized(h, { reps = PIPE_REGISTERED.reps, warmup = PIPE_REGISTERED.warmup } = {}) {
    checkRun("timeItemized", reps, warmup);
    const rows = [];
    for (let i = 0; i < warmup + reps; i++) { const r = await h.itemizedFrame(i % h.F); if (i >= warmup) rows.push(r); }
    const out = {}; for (const p of [...ITEM_PARTS, "total"]) out[p] = summarize(rows.map((r) => r[p]));
    return out;
}
/** (P): frame i draws flight frame i mod F, submits, then collects frame i-1's answer; the clock per step. The last ticket is collected after the loop, untimed. */
export async function timePipelined(h, { reps = PIPE_REGISTERED.reps, warmup = PIPE_REGISTERED.warmup } = {}) {
    checkRun("timePipelined", reps, warmup);
    const each = []; let prev = null;
    try {
        for (let i = 0; i < warmup + reps; i++) { const a = h.now(); const s = await h.pipeStep(i % h.F, prev); const b = h.now(); prev = s.ticket; if (i >= warmup) each.push(b - a); }
    } finally { await h.flush(prev); }
    return summarize(each);
}

/**
 * CORRECTNESS, untimed: the flight unpipelined (each frame's words), then pipelined (the words collected at step k+1 are frame k's). Returns { frames: [{ k, collectedAt, sameAsOwn, sameAsNext (null for the last) }] }.
 * sameAsOwn: every word of the pipelined answer equals the unpipelined answer of frame k (Object.is: a NaN equals a NaN, -0 is not 0). sameAsNext: the same against frame k+1's.
 */
export async function measurePipeCorrectness(h) {
    const un = []; for (let k = 0; k < h.F; k++) un.push(Float32Array.from(await h.rawFrame(k)));
    const piped = new Array(h.F).fill(null), at = new Array(h.F).fill(-1); let prev = null;
    for (let k = 0; k < h.F; k++) { const s = await h.pipeStep(k, prev); if (s.raw) { piped[k - 1] = Float32Array.from(s.raw); at[k - 1] = k; } prev = s.ticket; }
    piped[h.F - 1] = Float32Array.from(await h.flush(prev)); at[h.F - 1] = h.F;
    const same = (a, b) => !!a && !!b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
    return { frames: piped.map((p, k) => ({ k, collectedAt: at[k], sameAsOwn: same(p, un[k]), sameAsNext: k + 1 < h.F ? same(p, un[k + 1]) : null })) };
}

/** The whole measurement: { size, ring, n, frames, moving, itemized, pipelined, correctness }. The order is fixed: correctness first (untimed), then (M), (I), (P). */
export async function runPipe(h, { size = PIPE_REGISTERED.size, reps = PIPE_REGISTERED.reps, warmup = PIPE_REGISTERED.warmup } = {}) {
    checkRun("runPipe", reps, warmup);
    const o = { reps, warmup }, correctness = await measurePipeCorrectness(h);
    const moving = await timeMoving(h, o), itemized = await timeItemized(h, o), pipelined = await timePipelined(h, o);
    return { size, ring: h.ring, n: h.n, frames: h.F, reps, warmup, moving, itemized, pipelined, correctness };
}

// ---- the forecasts of register 20, as code ------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 20: { id, text, held (true, false, or null for NOT READ), detail }. J1 and J2 on any device, J3 to J7 on a hardware one (r.software false). J8 is the gate's. */
export function forecastRows(r) {
    const th = PIPE_THRESHOLDS, soft = r.software !== false, rows = [], fr = r.correctness.frames;
    rows.push({ id: "J1", text: "the pipelined answer of every flight frame equals the unpipelined answer of the same frame, word for word", held: fr.length > 0 && fr.every((x) => x.sameAsOwn === true), detail: "word for word by frame " + fr.map((x) => (x.sameAsOwn ? "same" : "DIFFERS")).join(",") });
    rows.push({ id: "J2", text: "ONE FRAME LATE, EXACTLY: the words collected at step k+1 are frame k's and differ from frame k+1's, for every k", held: fr.length > 1 && fr.every((x) => x.collectedAt === x.k + 1 && x.sameAsOwn === true && (x.sameAsNext === null || x.sameAsNext === false)),
        detail: "collected at " + fr.map((x) => `${x.k}->${x.collectedAt}`).join(" ") + "; the same as the next frame's: " + fr.filter((x) => x.sameAsNext !== null).map((x) => (x.sameAsNext ? "YES" : "no")).join(",") });
    const no = { held: null, detail: "NOT READ: this adapter is software" }, hw = (id, text, fn) => rows.push({ id, text, ...(soft ? no : fn()) });
    const M = r.moving.median, P = r.pipelined.median, I = r.itemized;
    hw("J3", `(P) <= ${th.pipedOverMoving} x (M)`, () => ({ held: P <= th.pipedOverMoving * M, detail: `(P) ${f(P)} against (M) ${f(M)} ms, ratio ${(P / M).toFixed(3)}` }));
    hw("J4", `(P) <= ${th.pipedMs} ms`, () => ({ held: P <= th.pipedMs, detail: `${f(P)} ms` }));
    hw("J5", `in (I), the wait R is at least ${th.waitShare} of the total`, () => ({ held: I.R.median >= th.waitShare * I.total.median, detail: `R ${f(I.R.median)} of ${f(I.total.median)} ms, share ${(I.R.median / I.total.median).toFixed(3)}` }));
    hw("J6", `in (I), the six draws' encode and submit D is at least ${th.drawsMs} ms`, () => ({ held: I.D.median >= th.drawsMs, detail: `D ${f(I.D.median)} ms` }));
    hw("J7", `(I)'s total is within ${100 * th.itemizedTol} percent of (M)`, () => ({ held: Math.abs(I.total.median - M) <= th.itemizedTol * M, detail: `(I) ${f(I.total.median)} against (M) ${f(M)} ms, ratio ${(I.total.median / M).toFixed(3)}` }));
    return rows;
}

/** The report as lines: `----` for a measured number, the forecasts with HELD, MISSED or NOT READ. Pure. */
export function formatReport(r) {
    const L = [], s = (d) => `median ${f(d.median)} (min ${f(d.min)}, max ${f(d.max)}) ms`;
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}, ${r.n} axes, a ring of ${r.ring} staging buffers; a flight of ${r.frames} frames; ${r.warmup} warm-up and ${r.reps} timed frames each loop`);
    L.push(`  ----  (M) THE MOVING FRAME (submit, then collect at once) ${s(r.moving)}`);
    L.push(`  ----  (I) THE ITEMIZED FRAME: ` + ITEM_PARTS.map((p) => `${p} ${f(r.itemized[p].median)}`).join(", ") + ` ms (medians; W the scene write, D the six draws, L the six luminance passes, G the pose and the gather's submit, R the wait for the read-back, U the unpack); total ${s(r.itemized.total)}`);
    L.push(`  ----  (P) THE PIPELINED FRAME (submit this frame, then collect the last) ${s(r.pipelined)}`);
    L.push(`  ----  correctness: ` + r.correctness.frames.map((x) => `frame ${x.k} collected at step ${x.collectedAt}, ${x.sameAsOwn ? "its own words" : "NOT its own words"}${x.sameAsNext === null ? "" : x.sameAsNext ? ", THE NEXT FRAME'S TOO" : ""}`).join("; "));
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
