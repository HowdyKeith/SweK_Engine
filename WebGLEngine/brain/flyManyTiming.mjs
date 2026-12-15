// WebGLEngine/brain/flyManyTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyMany-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 34 (committed at f4ed87df8, before this file existed).
//
// A SCENE OF MANY OBJECTS. The one-pass atlas frame (A1 of 2v/2w: one frameViews of six views into the atlas, the six copies, the batch, the gather; hearing off) on fields of N bodies: motionFlight's moving
// ball as row 0, then N - 1 STILL balls, seeded, resting on the ground. The ladder N = 1, 16, 128, 1024 is ALTERNATED in rounds: each round runs every N in ascending order, a pipelined block (one frame in
// flight) and then a few LONE steps (submit, collect). Per N, pooled: median, p90, max. Counted: calls and command buffers of one lone frame. Correctness: each N's words repeat; the top N's differ from N 1's.
// Pure but for ./flyEngineView.mjs (makeScene, itself pure): no node import. NOTHING IS ASSERTED ON TIME.
"use strict";
import { makeScene } from "./flyEngineView.mjs";

/** Register 34's configuration. */
export const MANY_REGISTERED = Object.freeze({ size: 256, ladder: Object.freeze([1, 16, 128, 1024]), rounds: 3, reps: 10, warmup: 2, lone: 4, frames: 6, advance: 1.5, ring: 2 });
/** Register 34's still balls: the generator's seed, the half extent of their square (cm), the clearance around the eye's start (cm, horizontal), the radius range (cm). */
export const MANY_STILLS = Object.freeze({ seed: 12345, spread: 110, clear: 12, rMin: 0.5, rMax: 1.5 });
/** The thresholds of register 34. */
export const MANY_THRESHOLDS = Object.freeze({ oneLo: 0.8, oneHi: 1.4, fewOver: 0.2, topOverOne: 1.5, loneGrowth: 1.0, p90OverMedian: 2 });
/** What one lone frame claims at every N. */
export const MANY_CLAIM = Object.freeze({ calls: 1, cbs: 2 });

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
const q = (s, p) => s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)];

/**
 * `count` still balls { c: [x, y, z], r }, seeded: a linear congruential generator (Numerical Recipes' constants) from `seed`; per ball r, then x, then z drawn; a ball whose centre is within `clear` cm of
 * `eye` in x and z is drawn again. The first k of count are the same list for every count >= k. Pure.
 */
export function stillBalls(count, { eye, seed = MANY_STILLS.seed, spread = MANY_STILLS.spread, clear = MANY_STILLS.clear, rMin = MANY_STILLS.rMin, rMax = MANY_STILLS.rMax } = {}) {
    whole("stillBalls", "count", count, 0);
    if (!Array.isArray(eye) || eye.length !== 3 || !eye.every(Number.isFinite)) throw new Error("stillBalls: eye -- three finite numbers (the eye's start)");
    if (!(spread > clear && clear >= 0)) throw new Error(`stillBalls: spread ${spread} and clear ${clear} -- the square must be wider than the clearance`);
    if (!(rMax >= rMin && rMin > 0)) throw new Error(`stillBalls: radius ${rMin} to ${rMax} -- positive, the least first`);
    let s = seed >>> 0; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const out = [];
    while (out.length < count) {
        const r = rMin + (rMax - rMin) * rnd(), x = -spread + 2 * spread * rnd(), z = -spread + 2 * spread * rnd();
        if (Math.hypot(x - eye[0], z - eye[2]) < clear) continue;
        out.push({ c: [x, r, z], r });
    }
    return out;
}

/** The flight of N bodies: each frame of `flight` (motionFlight's) with its scene's moving ball as row 0 and the first N - 1 of `stills` after it. Pure. */
export function manyFlight(flight, N, stills) {
    whole("manyFlight", "N", N, 1);
    if (!Array.isArray(stills) || stills.length < N - 1) throw new Error(`manyFlight: ${N - 1} still balls needed, ${Array.isArray(stills) ? stills.length : "none"} given`);
    return flight.map((v) => Object.freeze({ ...v, scene: makeScene({ balls: [v.scene.balls[0], ...stills.slice(0, N - 1)] }) }));
}

/** Steps (ms) as { n, median, p90, max, min }. Pure. */
export function manyStats(ms) {
    if (!Array.isArray(ms) || !ms.length) throw new Error("manyStats: no steps");
    const s = Float64Array.from(ms).sort(), n = s.length, mid = n >> 1;
    return { n, median: n % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2, p90: q(s, 0.9), max: s[n - 1], min: s[0] };
}

/**
 * The handle, from INJECTED pieces: gpu, device, ladder, fields { N: buildMovingFields of six }, flights { N: manyFlight }, batch, gather (ring >= 2), targets (six, S x S), atlas (6S x S), size, near, far,
 * background, faceViewProj, frameViews (render/gpuDriven.frameViews), counts(), now(). Returns { ladder, F, now, submit(N, k), collect(t), flush(t), raw(N, k), count(N) }.
 */
export function makeManyHandle(env) {
    const { gpu, ladder, fields, flights, batch, gather, targets, atlas, size, near, far, background, faceViewProj, frameViews, counts, device, now = () => performance.now() } = env;
    if (!Array.isArray(ladder) || !ladder.length) throw new Error("makeManyHandle: a ladder of at least one N");
    if (!Array.isArray(targets) || targets.length !== 6) throw new Error("makeManyHandle: six targets, one per face");
    for (const N of ladder) {
        if (!fields || !fields[N] || !Array.isArray(fields[N].scenes) || fields[N].scenes.length !== 6) throw new Error(`makeManyHandle: N ${N} needs a field of six scenes`);
        if (!flights || !Array.isArray(flights[N]) || !flights[N].length) throw new Error(`makeManyHandle: N ${N} needs a flight`);
        if (flights[N].length !== flights[ladder[0]].length) throw new Error(`makeManyHandle: N ${N}'s flight has ${flights[N].length} frames, N ${ladder[0]}'s ${flights[ladder[0]].length}`);
    }
    if (!atlas || (atlas.w ?? atlas.width) !== 6 * size || (atlas.h ?? atlas.height) !== size) throw new Error("makeManyHandle: the atlas must be " + 6 * size + " x " + size);
    if (!gather || !(gather.ring >= 2)) throw new Error("makeManyHandle: a gather with ring >= 2");
    if (typeof frameViews !== "function") throw new Error("makeManyHandle: frameViews (render/gpuDriven.frameViews)");
    if (typeof counts !== "function") throw new Error("makeManyHandle: counts() reads the device's submit calls and command buffers");
    const F = flights[ladder[0]].length;
    const view = (N, k) => {
        if (!fields[N]) throw new Error("makeManyHandle: N " + N + " -- one of " + ladder.join(", "));
        if (!Number.isInteger(k) || k < 0 || k >= F) throw new Error("makeManyHandle: frame " + k + " -- 0 to " + (F - 1));
        return flights[N][k];
    };
    const copies = (enc) => { for (let f = 0; f < 6; f++) enc.copyTextureToTexture({ texture: atlas.gpu, origin: { x: f * size, y: 0, z: 0 } }, { texture: targets[f].gpu }, [size, size, 1]); };
    const submit = (N, k) => {
        const v = view(N, k), fl = fields[N], list = []; fl.setScene(v.scene);
        frameViews(device, [0, 1, 2, 3, 4, 5].map((f) => ({ scene: fl.scenes[f], viewProj: faceViewProj(v.eye, f, { near, far }), eye: v.eye, viewport: [f * size, 0, size, size] })), { target: atlas, clear: background, defer: list });
        gather.setPose(v.P); return gather.submit({ prelude: (enc) => { copies(enc); batch.encode(enc); }, before: list });
    };
    return {
        ladder: [...ladder], F, now, gpu,
        submit,
        collect: (t) => gather.collect(t),
        async flush(t) { return t ? gather.collect(t) : null; },
        async raw(N, k) { return gather.collect(await submit(N, k)); },
        async count(N, k = 0) { const a = counts(); const t = await submit(N, k); const b = counts(); await gather.collect(t); return { calls: b.calls - a.calls, cbs: b.cbs - a.cbs }; },
    };
}

/** One pipelined block at N, one frame in flight: warmup + reps steps, frame i mod F; the timed steps' ms; the last flushed, untimed. */
export async function pipeBlock(h, N, { reps, warmup }) {
    const each = []; let prev = null;
    try {
        for (let i = 0; i < warmup + reps; i++) { const a = h.now(); const t = await h.submit(N, i % h.F); if (prev) await h.collect(prev); prev = t; const b = h.now(); if (i >= warmup) each.push(b - a); }
    } finally { await h.flush(prev); prev = null; }
    return each;
}

/** `n` lone steps at N: each submits frame i mod F and collects it before the next; each step's ms. */
export async function loneSteps(h, N, n) {
    const each = [];
    for (let i = 0; i < n; i++) { const a = h.now(); await h.collect(await h.submit(N, i % h.F)); each.push(h.now() - a); }
    return each;
}

/**
 * The whole measurement: every N counted; every N's flight frames drawn twice (repeat); the ladder's top against its bottom per frame (seen); then `rounds` rounds, each running, for every N ascending, a
 * pipelined block and `lone` lone steps. Returns { ladder, rounds, reps, warmup, lone, frames, counted, repeat: { N: [bool] }, seen: [bool], pipe: { N: stats }, alone: { N: stats }, perRound: { N: [pipelined medians] } }.
 */
export async function runMany(h, { rounds = MANY_REGISTERED.rounds, reps = MANY_REGISTERED.reps, warmup = MANY_REGISTERED.warmup, lone = MANY_REGISTERED.lone } = {}) {
    whole("runMany", "rounds", rounds, 1); whole("runMany", "reps", reps, 1); whole("runMany", "warmup", warmup, 0); whole("runMany", "lone", lone, 1);
    const L = h.ladder, lo = L[0], hi = L[L.length - 1];
    const counted = {}; for (const N of L) counted[N] = await h.count(N, 0);
    const words = {}, repeat = {};
    for (const N of L) { words[N] = []; repeat[N] = []; for (let k = 0; k < h.F; k++) { const a = Float32Array.from(await h.raw(N, k)), b = Float32Array.from(await h.raw(N, k)); words[N].push(a); repeat[N].push(same(a, b)); } }
    const seen = words[lo].map((w, k) => !same(w, words[hi][k]));
    const pooled = Object.fromEntries(L.map((N) => [N, []])), alone = Object.fromEntries(L.map((N) => [N, []])), perRound = Object.fromEntries(L.map((N) => [N, []]));
    for (let r = 0; r < rounds; r++) for (const N of L) {
        const ms = await pipeBlock(h, N, { reps, warmup }); pooled[N].push(...ms); perRound[N].push(manyStats(ms).median);
        alone[N].push(...(await loneSteps(h, N, lone)));
    }
    return { ladder: [...L], rounds, reps, warmup, lone, frames: h.F, counted, repeat, seen, pipe: Object.fromEntries(L.map((N) => [N, manyStats(pooled[N])])), alone: Object.fromEntries(L.map((N) => [N, manyStats(alone[N])])), perRound };
}

// ---- the forecasts of register 34 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 34: M1 to M3 on any device, M4 to M8 on hardware (r.software false). M9 is the gate's. */
export function forecastRows(r) {
    const th = MANY_THRESHOLDS, soft = r.software !== false, rows = [], L = r.ladder, lo = L[0], hi = L[L.length - 1], few = L[1];
    const pm = (N) => (r.pipe[N] ? r.pipe[N].median : NaN), am = (N) => (r.alone[N] ? r.alone[N].median : NaN);
    rows.push({ id: "M1", text: `at every N, one lone frame is ${MANY_CLAIM.calls} call and ${MANY_CLAIM.cbs} command buffers`, held: L.every((N) => r.counted[N] && r.counted[N].calls === MANY_CLAIM.calls && r.counted[N].cbs === MANY_CLAIM.cbs), detail: L.map((N) => `N ${N} ${r.counted[N] ? r.counted[N].calls + "/" + r.counted[N].cbs : "not counted"}`).join("; ") });
    rows.push({ id: "M2", text: "at every N, a flight frame drawn twice gives the same words", held: L.every((N) => Array.isArray(r.repeat[N]) && r.repeat[N].length > 0 && r.repeat[N].every((x) => x === true)), detail: L.map((N) => `N ${N} ${Array.isArray(r.repeat[N]) ? r.repeat[N].filter((x) => x === true).length + " of " + r.repeat[N].length : "not drawn"}`).join("; ") });
    rows.push({ id: "M3", text: `the ${hi}-body words differ from the ${lo}-body words in every flight frame`, held: Array.isArray(r.seen) && r.seen.length > 0 && r.seen.every((x) => x === true), detail: (r.seen || []).map((x, k) => `frame ${k} ${x ? "differs" : "THE SAME"}`).join(", ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    hw("M4", `pipelined median at N ${lo} is ${th.oneLo} to ${th.oneHi} ms`, () => ({ held: pm(lo) >= th.oneLo && pm(lo) <= th.oneHi, detail: f(pm(lo)) + " ms" }));
    hw("M5", `pipelined median at N ${few} <= N ${lo}'s + ${th.fewOver} ms`, () => ({ held: pm(few) <= pm(lo) + th.fewOver, detail: `${f(pm(few))} against ${f(pm(lo))} ms` }));
    hw("M6", `pipelined median at N ${hi} >= ${th.topOverOne} x N ${lo}'s`, () => ({ held: pm(hi) >= th.topOverOne * pm(lo), detail: `${f(pm(hi))} against ${f(pm(lo))} ms` }));
    hw("M7", `lone median at N ${hi} >= lone at N ${lo} + ${th.loneGrowth} ms`, () => ({ held: am(hi) >= am(lo) + th.loneGrowth, detail: `${f(am(hi))} against ${f(am(lo))} ms` }));
    hw("M8", `pipelined p90 at N ${hi} <= ${th.p90OverMedian} x its median`, () => ({ held: r.pipe[hi].p90 <= th.p90OverMedian * pm(hi), detail: `p90 ${f(r.pipe[hi].p90)}, median ${f(pm(hi))} ms` }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; the one-pass atlas frame at N = ${r.ladder.join(", ")} bodies, ALTERNATED in ${r.rounds} rounds: ${r.warmup} warm-up and ${r.reps} pipelined steps, then ${r.lone} lone, per N`);
    L.push(`  ----  counted for one lone frame: ` + r.ladder.map((N) => `N ${N} ${r.counted[N].calls}/${r.counted[N].cbs}`).join("; "));
    for (const N of r.ladder) {
        const p = r.pipe[N], a = r.alone[N];
        L.push(`  ----  N ${N}: pipelined median ${f(p.median)}, p90 ${f(p.p90)}, max ${f(p.max)} (min ${f(p.min)}) ms of ${p.n}; lone median ${f(a.median)}, p90 ${f(a.p90)}, max ${f(a.max)} ms of ${a.n}; round medians ${r.perRound[N].map(f).join(", ")}`);
    }
    L.push(`  ----  repeat, word for word: ` + r.ladder.map((N) => `N ${N} ${r.repeat[N].filter((x) => x === true).length} of ${r.repeat[N].length}`).join("; ") + `; N ${r.ladder[r.ladder.length - 1]} against N ${r.ladder[0]}: ${r.seen.map((x, k) => `frame ${k} ${x ? "differs" : "THE SAME"}`).join(", ")}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
