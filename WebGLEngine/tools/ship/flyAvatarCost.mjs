#!/usr/bin/env node
// WebGLEngine/tools/ship/flyAvatarCost.mjs -- Round R (docs/fly-avatar-r.md, RD2 and RD3): how the fly painter's cost is read, and how that reading behaves over many runs on one host.
//
//   readCost({ FB, FP, now })           the reading the pure gate's QB4 row takes: per state, nine windows of twenty frames of 192 x 192, each window summarised by its MEDIAN, and the state's cost is the
//                                       SMALLEST window. Noise (another process, a garbage collection, a cold cache) only ever adds time, so the quietest window is the one nearest the cost. Beside it a fixed
//                                       REFERENCE, the same painter on a 64 x 64 rest picture, read the same way: if the host is slow the reference is slow too.
//   node tools/ship/flyAvatarCost.mjs [--runs N]   N readings in a row (default 30), one line each, then the tally: how many would have been red against the 6 ms limit, and how far the cost/reference
//                                       ratio of each state moves across the runs (largest over smallest).
//
// WHY THIS EXISTS: Round Q's QB4 read the median of 60 frames and read a state over the limit twice more. On a host the container had been restarted onto it read 3.0 to 6.3 ms for the same code and went red
// once in six. That was a flaky row; this is the same 6 ms limit read a different way, said so in the gate's header, and a spread of the new reading is measured here rather than argued.
// It does not call the painter's work counts: those are exact and are read by the gate (RD1).
"use strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";
import { parseOrExit } from "./cliArgs.mjs";

export const WINDOWS = 9, FRAMES = 20, LIMIT_MS = 6, SIZE = 192, REF_SIZE = 64;
export const DEFAULT_RUNS = 30, MAX_RUNS = 200;   // the registered spread is 30 consecutive readings; the tool takes 1 to 200
/** The number of readings to take for `--runs v` (undefined: the default), or null when v is not a whole number from 1 to MAX_RUNS. */
/** A reading is red when its worst state is OVER the limit (a reading of exactly the limit is not). */
export const isRed = (r) => r.worst > r.limit;
export const runsOf = (v) => { const r = v === undefined ? DEFAULT_RUNS : v; return Number.isInteger(r) && r >= 1 && r <= MAX_RUNS ? r : null; };

const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };

/** The cost of one picture, as the smallest of `WINDOWS` windows' medians; `frame(i)` paints once. Returns { ms, medians }. */
export function windowedCost(frame, now = () => performance.now(), windows = WINDOWS, frames = FRAMES) {
    const medians = [];
    for (let w = 0; w < windows; w++) { const ts = []; for (let i = 0; i < frames; i++) { const a = now(); frame(w * frames + i); ts.push(now() - a); } medians.push(median(ts)); }
    return { ms: Math.min(...medians), medians };
}

/** One reading of every state and of the reference. */
export function readCost({ FB, FP, now = () => performance.now() }) {
    FP.paintFly(FB.poseAt("rest", 0), FP.DEFAULT_CAM, SIZE, SIZE);   // the first call allocates the buffers and the rays
    FP.paintFly(FB.poseAt("rest", 0), FP.DEFAULT_CAM, REF_SIZE, REF_SIZE);
    const ref = windowedCost((i) => FP.paintFly(FB.poseAt("rest", 0.5 + i * 0.01), FP.DEFAULT_CAM, REF_SIZE, REF_SIZE), now).ms;
    const states = {};
    for (const s of FB.STATES) { FP.paintFly(FB.poseAt(s, 0), FP.DEFAULT_CAM, SIZE, SIZE); const c = windowedCost((i) => FP.paintFly(FB.poseAt(s, 0.5 + i * 0.01), FP.DEFAULT_CAM, SIZE, SIZE), now); states[s] = { ms: c.ms, medians: c.medians, ratio: c.ms / ref }; }
    return { ref, states, worst: Math.max(...FB.STATES.map((s) => states[s].ms)), limit: LIMIT_MS };
}

/** N readings and their tally (the spread). `read` is injected so the gate can drive it without timing anything. */
export function spread(read, runs) {
    const rows = [], per = {};
    for (let k = 0; k < runs; k++) {
        const r = read(); rows.push({ k: k + 1, worst: r.worst, ref: r.ref, red: isRed(r) });
        for (const [s, v] of Object.entries(r.states)) (per[s] = per[s] || []).push(v.ratio);
    }
    const ratios = Object.fromEntries(Object.entries(per).map(([s, a]) => [s, { min: Math.min(...a), max: Math.max(...a), over: Math.max(...a) / Math.min(...a) }]));
    return { rows, red: rows.filter((r) => r.red).length, ratios, worstOver: Math.max(...Object.values(ratios).map((r) => r.over)) };
}

const RUN = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (RUN) {
    const CLI = parseOrExit("flyAvatarCost", { values: { "--runs": "number" }, flags: [] });
    const runs = runsOf(CLI.values["--runs"]);
    if (runs === null) { console.error(`flyAvatarCost: --runs is a whole number from 1 to ${MAX_RUNS}`); process.exit(2); }
    const FB = await import("../../render/flyBody.mjs"), FP = await import("../../render/flyPaint.mjs");
    let n = 0;
    const out = spread(() => { const r = readCost({ FB, FP }); console.log(`run ${String(++n).padStart(2)}: ${r.worst.toFixed(2)} ms worst, reference ${r.ref.toFixed(3)} ms${isRed(r) ? "  RED" : ""}`); return r; }, runs);
    console.log(`[flyAvatarCost] ${out.red} of ${runs} readings red against ${LIMIT_MS} ms`);
    for (const [s, v] of Object.entries(out.ratios)) console.log(`  ${s.padEnd(8)} ratio to the reference ${v.min.toFixed(1)} to ${v.max.toFixed(1)}  (largest over smallest ${v.over.toFixed(3)})`);
    console.log(`[flyAvatarCost] the widest ratio spread over the nine states: ${out.worstOver.toFixed(3)}`);
}
