// WebGLEngine/brain/flyDeliveryTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDelivery-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 25 (committed at 279d21090, before this file existed).
//
// WHEN THE PAGE HEARS. 24.3: the turn frame's steps ran 0.00 to 4.00 ms around about 0.45 ms of the card's work. Three round trips, each submitted and awaited ALONE (nothing else in flight):
//   (E) the empty round trip: queue.submit([]), then onSubmittedWorkDone().
//   (C) the tiny read-back: one command buffer copying 16 bytes into a staging buffer, then mapAsync.
//   (R) the turn frame (flyTurnTiming's, the cube captured once before), its panorama and gather passes STAMPED (flyPassClock); right after the submit both onSubmittedWorkDone() and the map are watched and the page's
//       clock read when EACH resolves (R-done, R-map); the card's time for the two passes (R-card) read after; R-wait = R-map - R-card, rep by rep.
// Correctness, untimed: (R)'s words with the clock on against off; every stamped rep's R-card above zero. Pure: no node import. NOTHING IS ASSERTED ON TIME.
"use strict";
import { tailSummary } from "./flyRingTiming.mjs";

/** Register 25's configuration. */
export const DELIVERY_REGISTERED = Object.freeze({ size: 256, reps: 40, warmup: 3, frames: 6, yawDeg: 90, ring: 2 });
/** The thresholds of register 25. */
export const DELIVERY_THRESHOLDS = Object.freeze({ doneSlackMs: 0.1, doneFirstShare: 0.9, emptyMs: 0.5, waitMs: 0.5, tinyOverMap: 0.6, emptySpreadMs: 1.0 });
/** The bytes the tiny read-back copies. */
export const TINY_BYTES = 16;

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));

/**
 * The handle, from INJECTED pieces: gpu (the raw GPUDevice), turn (flyTurnTiming.makeTurnHandle, its gather BUILT ON clock.device), gather (that gather), clock (flyPassClock.createPassClock(gpu)), now(), U, M.
 * Returns { F, empty(), tiny(), stamped(k), plain(k), capture(), destroy() }. stamped(k) -> { done, map, card, raw }: done and map are ms from just before the submit; card the stamps' pano + gather.
 */
export function makeDeliveryHandle(env) {
    const { gpu, turn, gather, clock, now = () => performance.now(), U = globalThis.GPUBufferUsage, M = globalThis.GPUMapMode } = env;
    if (!gpu || !gpu.queue || typeof gpu.queue.onSubmittedWorkDone !== "function") throw new Error("makeDeliveryHandle: gpu needs a queue with onSubmittedWorkDone");
    if (!turn || typeof turn.submitWay !== "function" || typeof turn.capture !== "function") throw new Error("makeDeliveryHandle: turn is flyTurnTiming's handle");
    if (!clock || !clock.supported) throw new Error("makeDeliveryHandle: the device has no timestamp-query -- R-card cannot be read");
    let src = null, dst = null;
    const tinyBufs = () => {
        if (!src) { src = gpu.createBuffer({ size: TINY_BYTES, usage: U.COPY_SRC | U.COPY_DST }); dst = gpu.createBuffer({ size: TINY_BYTES, usage: U.COPY_DST | U.MAP_READ }); }
        return { src, dst };
    };
    return {
        F: turn.F,
        capture: () => turn.capture(0),
        /** (E): ms from before an empty submit to onSubmittedWorkDone's resolution. */
        async empty() { const a = now(); gpu.queue.submit([]); await gpu.queue.onSubmittedWorkDone(); return now() - a; },
        /** (C): ms from before a 16-byte copy's submit to its map's resolution. */
        async tiny() {
            const b = tinyBufs(), a = now(), enc = gpu.createCommandEncoder();
            enc.copyBufferToBuffer(b.src, 0, b.dst, 0, TINY_BYTES); gpu.queue.submit([enc.finish()]);
            await b.dst.mapAsync(M.READ); const t = now() - a; b.dst.unmap(); return t;
        },
        /** (R) stamped: { done, map, card, raw }. The clock is on for this frame's two passes only. */
        async stamped(k) {
            clock.labels(["pano", "gather"]); clock.on();
            let ticket, a;
            try { a = now(); ticket = await turn.submitWay("R", k); } finally { clock.off(); }
            const done = gpu.queue.onSubmittedWorkDone().then(() => now() - a), map = Promise.resolve(ticket.mapped).then(() => now() - a);
            const [dn, mp] = await Promise.all([done, map]);
            const raw = await gather.collect(ticket), passes = await clock.read();
            return { done: dn, map: mp, card: (passes.pano ?? NaN) + (passes.gather ?? NaN), raw };
        },
        /** (R) with the clock off: its raw words. */
        async plain(k) { return gather.collect(await turn.submitWay("R", k)); },
        destroy() { for (const b of [src, dst]) { try { if (b) b.destroy(); } catch (e) { /* gone */ } } src = dst = null; },
    };
}

/** n timed runs of fn after `warmup` untimed ones; the values fn returns. */
async function loop(fn, reps, warmup) { const out = []; for (let i = 0; i < warmup + reps; i++) { const v = await fn(i); if (i >= warmup) out.push(v); } return out; }

/**
 * The whole measurement: the cube captured; the correctness (each flight frame's (R) words with the clock off, then on); (E), (C) and (R) stamped, in that order, each warmup + reps alone.
 * Returns { reps, warmup, frames, sameWords, cardPositive, doneFirst (the share of R reps whose done came no later than map + doneSlackMs), empty, tiny, rDone, rMap, rCard, rWait } (tailSummary each).
 */
export async function runDelivery(h, { reps = DELIVERY_REGISTERED.reps, warmup = DELIVERY_REGISTERED.warmup } = {}) {
    checkRun("runDelivery", reps, warmup);
    await h.capture();
    const sameWords = []; for (let k = 0; k < h.F; k++) { const off = Float32Array.from(await h.plain(k)); const on = Float32Array.from((await h.stamped(k)).raw); sameWords.push(same(on, off)); }
    const empty = await loop(() => h.empty(), reps, warmup);
    const tiny = await loop(() => h.tiny(), reps, warmup);
    const rs = await loop((i) => h.stamped(i % h.F), reps, warmup);
    const slack = DELIVERY_THRESHOLDS.doneSlackMs;
    return {
        reps, warmup, frames: h.F, sameWords,
        cardPositive: rs.every((r) => r.card > 0), doneFirst: rs.filter((r) => r.done <= r.map + slack).length / rs.length,
        empty: tailSummary(empty), tiny: tailSummary(tiny), rDone: tailSummary(rs.map((r) => r.done)), rMap: tailSummary(rs.map((r) => r.map)), rCard: tailSummary(rs.map((r) => r.card)), rWait: tailSummary(rs.map((r) => r.map - r.card)),
    };
}

// ---- the forecasts of register 25 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 25: O1 and O2 on any device, O3 to O6 on hardware (r.software false). O7 is the gate's. */
export function forecastRows(r) {
    const th = DELIVERY_THRESHOLDS, soft = r.software !== false, rows = [], W = r.sameWords || [];
    rows.push({ id: "O1", text: "the stamps change nothing: (R)'s words with the clock on equal them with it off; every stamped rep's R-card above zero", held: W.length > 0 && W.every((x) => x === true) && r.cardPositive === true, detail: `words ${W.map((x) => (x ? "same" : "DIFFER")).join(",")}; R-card above zero in every rep: ${r.cardPositive}` });
    rows.push({ id: "O2", text: `R-done resolves no later than R-map (to ${th.doneSlackMs} ms) in at least ${100 * th.doneFirstShare} percent of reps`, held: r.doneFirst >= th.doneFirstShare, detail: `${(100 * r.doneFirst).toFixed(1)} percent` });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    hw("O3", `(E)'s median >= ${th.emptyMs} ms`, () => ({ held: r.empty.median >= th.emptyMs, detail: `${f(r.empty.median)} ms` }));
    hw("O4", `R-wait's median >= ${th.waitMs} ms`, () => ({ held: r.rWait.median >= th.waitMs, detail: `${f(r.rWait.median)} ms (R-map ${f(r.rMap.median)}, R-card ${f(r.rCard.median)})` }));
    hw("O5", `(C)'s median >= ${th.tinyOverMap} x R-map's median`, () => ({ held: r.tiny.median >= th.tinyOverMap * r.rMap.median, detail: `${f(r.tiny.median)} against ${f(r.rMap.median)} ms, ratio ${(r.tiny.median / r.rMap.median).toFixed(3)}` }));
    hw("O6", `(E)'s p90 minus its min >= ${th.emptySpreadMs} ms`, () => ({ held: r.empty.p90 - r.empty.min >= th.emptySpreadMs, detail: `${f(r.empty.p90)} - ${f(r.empty.min)} = ${f(r.empty.p90 - r.empty.min)} ms` }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], line = (name, s) => `  ----  ${name}: median ${f(s.median)}, 90th percentile ${f(s.p90)} (min ${f(s.min)}, max ${f(s.max)}) ms`;
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; each round trip submitted and awaited alone; ${r.warmup} warm-up and ${r.reps} timed each; the turn frame over a flight of ${r.frames}`);
    L.push(line("(E) THE EMPTY ROUND TRIP (submit nothing, onSubmittedWorkDone)", r.empty));
    L.push(line(`(C) THE TINY READ-BACK (${TINY_BYTES} bytes, mapAsync)`, r.tiny));
    L.push(line("(R) THE TURN FRAME, R-done (onSubmittedWorkDone)", r.rDone));
    L.push(line("(R) THE TURN FRAME, R-map (the read-back's map)", r.rMap));
    L.push(line("(R) THE TURN FRAME, R-card (the card's stamps, panorama + gather)", r.rCard));
    L.push(line("(R) THE TURN FRAME, R-wait (R-map - R-card, rep by rep)", r.rWait));
    L.push(`  ----  R-done no later than R-map (to ${DELIVERY_THRESHOLDS.doneSlackMs} ms) in ${(100 * r.doneFirst).toFixed(1)} percent of reps; the clock on against off, word for word: ${r.sameWords.map((x, k) => `frame ${k} ${x ? "the same" : "DIFFERS"}`).join("; ")}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
