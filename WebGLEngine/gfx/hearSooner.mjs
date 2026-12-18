// WebGLEngine/gfx/hearSooner.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: gfx/hearSooner-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 29 (committed at c390bf587, before this file existed).
//
// HEAR A READ-BACK SOONER. Measured on the rig (nvidia pascal, Chrome, D3D12), brain/FLY_ENGINE_VIEW_WIP.md 25.3 to 28.3: a lone WebGPU trip whose map is simply awaited comes back about 3 ms after its submit
// however little the card does (27.3: flat at 3.00 to 3.10 ms while the card's work grows from 0.37 to 1.46 ms). Asking queue.onSubmittedWorkDone() -- NOT awaited -- on every turn of the event loop while the map
// is pending brought the same trip back in 0.90 ms (28.3: 0.70 to 1.10), with its answer unchanged. Yielding alone changed nothing (3.00), and SUBMITTING while waiting made it far worse (an empty submit each
// turn 17.9 ms, an empty compute pass 35.7 ms): this asks, it never submits. Why the ask brings the browser's check forward is NOT known (Chromium's internals not read); this is a measured behaviour on one
// browser, OS and card, said so.
//
// awaitHeard(promise, { queue, yieldTask, cap, counter }): until `promise` settles, each turn calls queue.onSubmittedWorkDone() (its rejection swallowed) and then awaits yieldTask(); resolves with the promise's
// value or rejects with its error. More than `cap` turns is refused by name (a map that never settles must not spin forever). `counter.asks` (when given) counts the asks.
// channelYield(): a yield through a MessageChannel -- setTimeout(0) is clamped to 4 ms once nested, which would defeat the purpose. Refused by name where there is no MessageChannel.
// THE COST IS NOT MEASURED: the loop keeps the main thread turning for the whole wait (about 32 turns in 28.3's 0.9 ms).
"use strict";

/** The most turns one wait may take before it is refused by name. */
export const HEAR_CAP = 100000;

/** A function returning a promise that resolves on a later turn of the event loop, through a MessageChannel. */
export function channelYield(MC = globalThis.MessageChannel) {
    if (typeof MC !== "function") throw new Error("hearSooner.channelYield: no MessageChannel here -- setTimeout(0) is clamped to 4 ms once nested, so it is not offered in its place");
    const ch = new MC(), waiting = [];
    ch.port1.onmessage = () => { const w = waiting.shift(); if (w) w(); };
    const y = () => new Promise((res) => { waiting.push(res); ch.port2.postMessage(0); });
    y.close = () => { try { ch.port1.close(); ch.port2.close(); } catch (e) { /* already closed */ } };
    return y;
}

/** Waits for `promise`, asking the queue "done?" on every turn. See the header. */
export async function awaitHeard(promise, { queue, yieldTask, cap = HEAR_CAP, counter = null } = {}) {
    if (!promise || typeof promise.then !== "function") throw new Error("hearSooner.awaitHeard: promise is not a promise (a pending map, typically)");
    if (!queue || typeof queue.onSubmittedWorkDone !== "function") throw new Error("hearSooner.awaitHeard: queue needs onSubmittedWorkDone (a GPUQueue)");
    if (typeof yieldTask !== "function") throw new Error("hearSooner.awaitHeard: yieldTask -- a function that yields to the event loop (channelYield())");
    if (!Number.isInteger(cap) || cap < 1) throw new Error("hearSooner.awaitHeard: cap " + cap + " -- a whole number, at least 1");
    let settled = false;
    promise.then(() => { settled = true; }, () => { settled = true; });
    await null;   // one microtask: a promise ALREADY settled has set the flag by now, so it costs no ask and no turn
    let turns = 0;
    while (!settled) {
        if (turns >= cap) throw new Error("hearSooner.awaitHeard: " + cap + " turns and the promise never settled");
        const asked = queue.onSubmittedWorkDone();
        if (asked && typeof asked.catch === "function") asked.catch(() => {});
        if (counter) counter.asks = (counter.asks || 0) + 1;
        await yieldTask();
        turns++;
    }
    return promise;
}
