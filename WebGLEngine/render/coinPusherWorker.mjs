// Coin pusher physics worker: runs render/coinPusherSim.mjs off the page's main thread at a fixed 60 Hz and posts the pieces' poses.
// The page (coin-pusher.html) draws whatever pose arrived last, so a slow physics step slows the machine down, never the drawing.
//
// in : { type: "init", seed, fill, prizes: [kind...] }   { type: "drop", x }   { type: "prize", kind, x }   { type: "tower", cols, cx, cz }   { type: "pause", on }
// out: { type: "ready" }   { type: "frame", coins, chunks, chunkColor, prizes (8 floats: kind index, x, y, z, quaternion), nCoins, nChunks, nPrizes, pusherZ, stats, events, ms }   { type: "error", message }
"use strict";
import { createCoinPusher } from "./coinPusherSim.mjs";

const MAX = 1600, DT = 1 / 60;
let sim = null, paused = false, last = 0, acc = 0, ms = 0;
const queue = [];

function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

async function init(seed, fill, prizes) {
    const Jolt = await (await import("../vendor/jolt/jolt-physics.wasm-compat.js")).default();
    sim = createCoinPusher(Jolt, { rand: mulberry(seed) });
    sim.fill(fill);
    const r = mulberry(seed ^ 0x5bd1e995);
    for (const kind of prizes || []) sim.placePrize(kind, (r() * 2 - 1) * 1.9, -0.9 + r() * 1.1, 0.25 + r() * 0.1);   // a few prizes already on the pile, as on a real machine
    sim.settle(3);
    postMessage({ type: "ready" });
    last = performance.now(); setTimeout(tick, 0);
}

function tick() {
    const now = performance.now(); acc = Math.min(acc + (now - last) / 1000, 3 * DT); last = now;   // at most 3 steps of catch-up, then the machine runs slow
    let n = 0;
    while (queue.length) { const m = queue.shift(); if (m.type === "drop") sim.drop(m.x); else if (m.type === "tower") sim.addTower(m.cols, m.cx, m.cz, 0.35); else if (m.type === "prize") sim.dropPrize(m.kind, m.x); }
    if (!paused) while (acc >= DT) { const a = performance.now(); sim.step(DT, 1); ms = 0.9 * ms + 0.1 * (performance.now() - a); acc -= DT; n++; }
    else acc = 0;
    if (n || paused) post();
    setTimeout(tick, Math.max(0, DT * 1000 - (performance.now() - now)));
}

function post() {
    const out = { maxCoins: MAX, maxChunks: MAX, maxPrizes: 128, coins: new Float32Array(MAX * 7), chunks: new Float32Array(MAX * 7), chunkColor: new Array(MAX), prizes: new Float32Array(128 * 8) };
    const r = sim.read(out);
    const col = new Float32Array(r.chunks * 3);
    for (let i = 0; i < r.chunks; i++) { const c = out.chunkColor[i]; col[i * 3] = c ? c[0] : -1; col[i * 3 + 1] = c ? c[1] : -1; col[i * 3 + 2] = c ? c[2] : -1; }
    const coins = out.coins.slice(0, r.coins * 7), chunks = out.chunks.slice(0, r.chunks * 7), prizes = out.prizes.slice(0, r.prizes * 8);
    postMessage({ type: "frame", coins, chunks, chunkColor: col, prizes, nCoins: r.coins, nChunks: r.chunks, nPrizes: r.prizes, pusherZ: r.pusherZ, stats: sim.stats(), events: sim.drainEvents(), ms },
        [coins.buffer, chunks.buffer, col.buffer, prizes.buffer]);
}

onmessage = (e) => {
    const m = e.data;
    try {
        if (m.type === "init") init(m.seed ?? 1, m.fill ?? 330, m.prizes).catch((err) => postMessage({ type: "error", message: String(err && err.stack || err) }));
        else if (m.type === "pause") paused = !!m.on;
        else queue.push(m);
    } catch (err) { postMessage({ type: "error", message: String(err && err.stack || err) }); }
};
